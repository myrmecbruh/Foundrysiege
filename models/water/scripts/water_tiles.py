# Seamless surface tiles of the game's liquids (js/97-water.js): waves (Blender's ocean), ferrofluid spikes, lava crust.
# blender -b --factory-startup -P water_tiles.py -- <out folder>
# Per tile: <k>_n.png = the slope x, z of the surface (red, green, 128 = flat), <k>_h.png = height, <k>_a.png = foam / spike tips / heat. Photoshop (water.jsx) grades h and a.
import bpy, sys, os
import numpy as np
OUT = sys.argv[sys.argv.index('--') + 1]
os.makedirs(OUT, exist_ok=True)
N, PAD = 1024, 8
rng = np.random.default_rng(7)

def save(name, *ch):
    a = np.ones((N, N, 4), np.float32)
    for i in range(3): a[..., i] = np.clip(ch[min(i, len(ch) - 1)], 0, 1)
    im = bpy.data.images.new(name, N, N, alpha=False, float_buffer=False)
    im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(a[::-1].ravel()); im.filepath_raw = os.path.join(OUT, name + '.png'); im.file_format = 'PNG'; im.save(); bpy.data.images.remove(im)

def mesh_normals(h, size):
    """the surface as a real mesh (wrapped round at the edges), its normals from Blender"""
    M = N + 2 * PAD; H = np.pad(h, PAD, mode='wrap'); s = size / N
    x, y = np.meshgrid(np.arange(M) * s, np.arange(M) * s)
    co = np.stack([x, y, H], -1).astype(np.float32).reshape(-1, 3)
    i = np.arange(M * M).reshape(M, M); f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1)
    me = bpy.data.meshes.new('t'); me.vertices.add(len(co)); me.vertices.foreach_set('co', co.ravel()); q = len(f) // 4
    me.loops.add(len(f)); me.loops.foreach_set('vertex_index', f.astype(np.int32)); me.polygons.add(q)
    me.polygons.foreach_set('loop_start', np.arange(0, len(f), 4, dtype=np.int32)); me.update(calc_edges=True)
    n = np.empty(M * M * 3, np.float32); me.vertex_normals.foreach_get('vector', n); bpy.data.meshes.remove(me)
    return n.reshape(M, M, 3)[PAD:-PAD, PAD:-PAD]

def out(k, h, size, a, gain):
    n = mesh_normals(h, size); lo, hi = np.percentile(h, [.2, 99.8])
    # slope the way the shader wants it: how fast the height rises along x and z
    g = -n[..., :2] / np.maximum(n[..., 2:3], .05)
    print(k, 'height', round(float(lo), 3), round(float(hi), 3), 'slope', np.percentile(np.abs(g), [50, 90, 99]).round(3))
    save(k + '_n', .5 + g[..., 0] * gain, .5 + g[..., 1] * gain, np.zeros((N, N))); save(k + '_h', (h - lo) / (hi - lo)); save(k + '_a', a)

def noise(cells, seed, oct=4):
    """smooth noise that repeats after the tile"""
    r = np.random.default_rng(seed); t = np.zeros((N, N)); w = 1; tot = 0
    for o in range(oct):
        c = cells * 2 ** o; g = r.random((c, c)); p = np.arange(N) * c / N; i = p.astype(int); f = p - i; f = f * f * (3 - 2 * f); j = (i + 1) % c
        a = g[np.ix_(i, i)] * (1 - f)[None] + g[np.ix_(i, j)] * f[None]; b = g[np.ix_(j, i)] * (1 - f)[None] + g[np.ix_(j, j)] * f[None]
        t += w * (a * (1 - f)[:, None] + b * f[:, None]); tot += w; w *= .5
    return t / tot

def cells(pts, wx=0, wy=0):
    """nearest and second nearest point, repeating: distance 1, distance 2, which"""
    u, v = np.meshgrid((np.arange(N) + .5) / N, (np.arange(N) + .5) / N); u = u + wx; v = v + wy
    d1 = np.full((N, N), 9.); d2 = d1.copy(); who = np.zeros((N, N), int)
    for i, (a, b) in enumerate(pts):
        x = u - a; y = v - b; x -= np.round(x); y -= np.round(y); d = np.hypot(x, y); m = d < d1
        d2 = np.where(m, d1, np.minimum(d2, d)); who[m] = i; d1 = np.where(m, d, d1)
    return d1, d2, who

# ---- waves ----
bpy.ops.mesh.primitive_plane_add(); ob = bpy.context.object; oc = ob.modifiers.new('o', 'OCEAN')
oc.geometry_mode = 'GENERATE'; oc.repeat_x = oc.repeat_y = 1; oc.resolution = oc.viewport_resolution = 32; oc.spatial_size = 32; oc.size = 1
oc.wave_scale = 1; oc.wind_velocity = 5.5; oc.wave_scale_min = .02; oc.choppiness = 0; oc.wave_alignment = .15; oc.wave_direction = .6; oc.damping = .3; oc.random_seed = 5; oc.depth = 40; oc.time = 3
me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); c = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', c); c = c.reshape(-1, 3)
side = int(round(len(c) ** .5)); print('ocean', len(c), side)
o = np.lexsort((c[:, 0].round(4), c[:, 1].round(4))); h = c[o, 2].reshape(side, side)[:side - 1 if side % 2 else side, :side - 1 if side % 2 else side]
if h.shape[0] != N:
    idx = np.arange(N) * h.shape[0] / N; i = idx.astype(int); f = idx - i; j = (i + 1) % h.shape[0]; h = h[i] * (1 - f)[:, None] + h[j] * f[:, None]; h = h[:, i] * (1 - f)[None] + h[:, j] * f[None]
h = h.astype(np.float64); sd = h.std(); lap = sum(np.roll(h, s, a) for s in (3, -3) for a in (0, 1)) / 4 - h # crests curve downwards
crest = np.clip(-lap / lap.std() * -1, 0, 4) / 4; foam = np.clip(crest * .75 + noise(24, 3) * .5 - .1, 0, 1)
out('waves', h, 32, foam, .5 / max(1e-6, np.percentile(np.abs(np.gradient(h, 32 / N)[0]), 99.5)))
# ---- ferrofluid: spikes on a six-sided lattice, each swelling out of its own foot ----
C, R = 14, 16; P = [((x + .5 * (y % 2) + rng.uniform(-.09, .09)) / C, (y + rng.uniform(-.09, .09)) / R) for y in range(R) for x in range(C)]
d1, d2, who = cells(P, (noise(4, 11) - .5) * .03, (noise(4, 12) - .5) * .03); tall = rng.uniform(.6, 1, len(P))[who]; t = np.clip(d1 / ((d1 + d2) * .5), 0, 1)
h = tall * (.75 * np.exp(-t * 3.1) * (1 - t * t) + .25 * (1 - t * t) ** 2); h -= .06 * np.exp(-((d2 - d1) * 90) ** 2)
out('ferro', h * .30, 4.8, np.clip(1 - t * 1.6, 0, 1), .16)
# ---- lava: plates of crust that pull apart, wrinkled into ropes, thinner ones between them ----
wx, wy = (noise(5, 21) - .5) * .11 + (noise(24, 23) - .5) * .018, (noise(5, 22) - .5) * .11 + (noise(24, 24) - .5) * .018
d1, d2, who = cells(rng.random((34, 2)), wx, wy); e1 = d2 - d1; b1, b2, w2 = cells(rng.random((190, 2)), wx * .8, wy * .8); e2 = b2 - b1
wide = .006 + .022 * noise(4, 25, 2); heat = np.clip(1 - e1 / wide, 0, 1) ** .7; heat = np.maximum(heat, np.clip(1 - e2 / .006, 0, 1) * np.clip(noise(6, 26) * 3 - 1.35, 0, 1) * .8)
heat = np.maximum(heat, np.clip(noise(5, 28, 5) * 5 - 3.3, 0, 1) * .75)
rope = np.sin((d1 * 230 + noise(7, 27) * 16)) * .5 + .5; lift = np.clip(e1 / .05, 0, 1) ** .5
h = (.55 * lift + .16 * rope * np.clip(e1 / .03, 0, 1) + .12 * rng.random(34)[who] + .09 * np.clip(e2 / .02, 0, 1) + .10 * noise(64, 29, 3)) * (1 - .75 * heat)
out('lava', h * .35, 11.8, heat, .2)
