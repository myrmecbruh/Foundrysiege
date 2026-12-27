"""Normal and shine pictures for the effects and the machine screens that had none (v2.98). Baked in Blender's Cycles on a flat plane:
red + green = normal (x right, y up), blue = shine (effects) or roughness (screens).
  blender -b --factory-startup --python models/surface_maps/scripts/maps.py -- [scorch stain dust kick smoke screens]      (or python maps.py with bpy)
Then make_maps.ps1 (Photoshop) turns out/*.png into the game's tx/*.jpg. The effects' relief follows their own picture in tx/, plus procedural noise."""
import bpy, os, sys
import numpy as np
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TX = os.path.join(H, '..', '..', 'tx'); OUT = os.path.join(H, 'out'); os.makedirs(OUT, exist_ok=True)
WANT = [a for a in sys.argv[1:] if a in ('scorch', 'stain', 'dust', 'kick', 'smoke', 'screens')] or ['scorch', 'stain', 'dust', 'kick', 'smoke', 'screens']


def load(p):        # rows from the bottom up, as Blender keeps them; values as stored in the file
    i = bpy.data.images.load(p); i.colorspace_settings.name = 'Non-Color'; i.alpha_mode = 'CHANNEL_PACKED'; w, h = i.size; a = np.empty(w*h*4, np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(h, w, 4)


def blur(a, s):     # Gaussian by repeated box, edges repeat
    r = max(1, int(round(s*.9)))
    for _ in range(3):
        for ax in (0, 1):
            p = np.concatenate([np.repeat(a.take([0], ax), r+1, ax), a, np.repeat(a.take([-1], ax), r, ax)], ax); c = np.cumsum(p, ax, dtype=np.float64); n = a.shape[ax]
            a = ((c.take(range(2*r+1, 2*r+1+n), ax)-c.take(range(0, n), ax))/(2*r+1)).astype(np.float32)
    return a


def image(name, a):
    h, w = a.shape; i = bpy.data.images.new(name, w, h, float_buffer=True); i.colorspace_settings.name = 'Non-Color'; q = np.ones((h, w, 4), np.float32); q[..., :3] = a[..., None]; i.pixels.foreach_set(q.ravel()); i.update(); return i


class Mat:
    """one plane, 2 units wide, uv 0..1; heights in units"""
    def __init__(s, res):
        bpy.ops.wm.read_factory_settings(use_empty=True); s.res = res; bpy.ops.mesh.primitive_plane_add(size=2); s.o = bpy.context.object; s.m = bpy.data.materials.new('m'); s.m.use_nodes = True; s.o.data.materials.append(s.m)
        s.t = s.m.node_tree; s.t.nodes.clear(); s.out = s.t.nodes.new('ShaderNodeOutputMaterial'); s.uv = s.t.nodes.new('ShaderNodeTexCoord').outputs['UV']
        c = bpy.context.scene; c.render.engine = 'CYCLES'; c.cycles.device = 'CPU'; c.cycles.use_denoising = False; s.c = c

    def n(s, k, **a): x = s.t.nodes.new(k); [setattr(x, q, v) for q, v in a.items()]; return x

    def link(s, v, i):
        if isinstance(v, (int, float)): i.default_value = v
        elif isinstance(v, tuple): i.default_value = v
        else: s.t.links.new(v, i)

    def math(s, op, a, b=0., c=None):
        x = s.n('ShaderNodeMath', operation=op); s.link(a, x.inputs[0]); s.link(b, x.inputs[1])
        if c is not None: s.link(c, x.inputs[2])
        return x.outputs[0]

    def ramp(s, v, a, b, lo=0., hi=1.):
        x = s.n('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP')
        for i, q in enumerate((v, a, b, lo, hi)): s.link(q, x.inputs[i])
        return x.outputs[0]

    def vec(s, scale=(1, 1, 1), loc=(0, 0, 0), rot=0., src=None):
        x = s.n('ShaderNodeMapping'); s.link(src or s.uv, x.inputs[0]); x.inputs['Location'].default_value = loc; x.inputs['Rotation'].default_value = (0, 0, rot); x.inputs['Scale'].default_value = scale; return x.outputs[0]

    def noise(s, scale, detail=6., rough=.55, v=None, dist=0.):
        x = s.n('ShaderNodeTexNoise'); s.link(v or s.uv, x.inputs['Vector']); x.inputs['Scale'].default_value = scale; x.inputs['Detail'].default_value = detail; x.inputs['Roughness'].default_value = rough; x.inputs['Distortion'].default_value = dist; return x.outputs[0]

    def crack(s, scale, v=None, rnd=1.):        # distance to the edge between two cells
        x = s.n('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); s.link(v or s.uv, x.inputs['Vector']); x.inputs['Scale'].default_value = scale; x.inputs['Randomness'].default_value = rnd; return x.outputs[0]

    def pic(s, a): x = s.n('ShaderNodeTexImage', interpolation='Cubic', extension='EXTEND'); x.image = image('src', a); s.link(s.uv, x.inputs[0]); return x.outputs[0]

    def add(s, *L):
        r = L[0]
        for q in L[1:]: r = s.math('ADD', r, q)
        return r

    def mul(s, a, b): return s.math('MULTIPLY', a, b)

    def bake(s, height, shine):                 # -> res x res x 3
        R = s.res; im = bpy.data.images.new('bake', R, R, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; t = s.n('ShaderNodeTexImage'); t.image = im; s.t.nodes.active = t; r = np.empty((R, R, 3), np.float32); q = np.empty(R*R*4, np.float32)
        b = s.n('ShaderNodeBump'); b.inputs['Distance'].default_value = 1; b.inputs['Strength'].default_value = 1; s.link(height, b.inputs['Height']); p = s.n('ShaderNodeBsdfDiffuse'); s.t.links.new(b.outputs[0], p.inputs['Normal']); s.t.links.new(p.outputs[0], s.out.inputs[0])
        s.c.cycles.samples = 16; bpy.ops.object.bake(type='NORMAL', margin=0); im.pixels.foreach_get(q); r[..., :2] = q.reshape(R, R, 4)[..., :2]
        e = s.n('ShaderNodeEmission'); s.link(shine if not isinstance(shine, float) else (shine, shine, shine, 1), e.inputs[0]); s.t.links.new(e.outputs[0], s.out.inputs[0]); s.c.cycles.samples = 4; bpy.ops.object.bake(type='EMIT', margin=0); im.pixels.foreach_get(q); r[..., 2] = q.reshape(R, R, 4)[..., 0]; return r


def save(name, a):
    h, w = a.shape[:2]; i = bpy.data.images.new(name, w, h); i.colorspace_settings.name = 'Non-Color'; q = np.ones((h, w, 4), np.float32); q[..., :3] = np.clip(a, 0, 1); i.pixels.foreach_set(q.ravel()); i.filepath_raw = os.path.join(OUT, name+'.png'); i.file_format = 'PNG'; i.save()
    t = np.degrees(np.arctan(np.hypot(a[..., 0]*2-1, a[..., 1]*2-1))); print('RES', name, a.shape, 'tilt mean %.1f p95 %.1f, blue %.2f' % (t.mean(), np.percentile(t, 95), a[..., 2].mean()), flush=True)


def scorch():       # a shallow bowl blown into the soil, a raised crumbly rim, thrown streaks, a middle fused to cracked black glass
    a = load(os.path.join(TX, 'fx_scorch.png')); al = a[..., 3]; dark = al*(1-a[..., :3].mean(2)); m = Mat(512); S = m.pic(blur(al, 9)); K = m.pic(al-blur(al, 5)); s = al.shape[0]; yy, xx = np.mgrid[:s, :s]/(s-1)*2-1; r = np.hypot(xx, yy); mid = m.pic(np.clip(1-r/.42, 0, 1).astype(np.float32))
    melt = m.ramp(m.add(mid, m.mul(m.add(m.noise(9), -.5), .55)), .22, .5); cr = m.ramp(m.crack(15, m.vec(loc=(.3, .1, 0))), 0, .075); rim = m.pic(np.exp(-((r-.47)/.12)**2).astype(np.float32)*blur(al, 3))
    grit = m.mul(m.add(m.noise(42, 8, .7), -.5), m.math('SUBTRACT', 1, m.mul(melt, .85)))
    h = m.add(m.mul(mid, -.05), m.mul(rim, .035), m.mul(K, -.035), m.mul(m.mul(grit, S), .055), m.mul(m.mul(m.add(cr, -1), melt), .012), m.mul(m.mul(m.noise(7, 2), melt), .03))
    save('fx_scorch_n', m.bake(h, m.add(m.mul(m.mul(melt, cr), .85), .05)))


def stain():        # a thin film of dried metal: tide lines stand up, the middle has shrunk and curls at its cracks
    a = load(os.path.join(TX, 'fx_stain.png')); al = a[..., 3]; lum = a[..., :3].mean(2)*al; m = Mat(512); E = m.pic(blur(al, 3)); T = m.pic(np.clip((lum-blur(lum, 6))*9, 0, 1)); D = m.pic(blur(al, 14)); film = m.ramp(E, .25, .6)
    c = m.crack(11, m.vec(loc=(.7, .2, 0), src=None)); curl = m.mul(m.ramp(c, .10, .0), film); gap = m.ramp(c, 0, .022)
    h = m.add(m.mul(film, .010), m.mul(T, .010), m.mul(curl, .014), m.mul(m.mul(m.add(m.noise(16, 5), -.5), film), .035), m.mul(m.mul(m.add(gap, -1), film), .008))
    save('fx_stain_n', m.bake(h, m.mul(m.mul(film, gap), m.ramp(m.noise(6, 4), .35, .65, .35, .95))))


def puff(al, lum, m, k, fluff):     # height of a cloud seen from the side: thick where it is dense, its own lit lumps standing out
    s = al.shape[0]; d = np.sqrt(np.clip(blur(al, s*.05), 0, 1)); det = (lum-blur(lum, s*.05))*np.clip(al*2, 0, 1); H_ = m.pic((d*k+blur(det, s*.014)*k*.8).astype(np.float32)); return m.add(H_, m.mul(m.mul(m.add(m.noise(6, 2, .45), -.5), m.pic(blur(al, s*.02))), fluff))


def dust():
    a = load(os.path.join(TX, 'fx_dust.png')); m = Mat(256); save('fx_dust_n', m.bake(puff(a[..., 3], a[..., :3].mean(2), m, .42, .10), 0.))


def kick():
    a = load(os.path.join(TX, 'fx_kick.png')); m = Mat(256); save('fx_kick_n', m.bake(puff(a[..., 3], a[..., :3].mean(2), m, .36, .09), 0.))


def smoke():        # 36 frames of the gas simulation, each its own relief. The noise stays put from frame to frame, so nothing flickers
    a = load(os.path.join(TX, 'fx_smoke.webp')); f = a.shape[0]//6; R = np.empty((f*6, f*6, 3), np.float32)
    for j in range(6):
        for i in range(6): q = a[j*f:(j+1)*f, i*f:(i+1)*f]; R[j*f:(j+1)*f, i*f:(i+1)*f] = Mat(f).bake_puff(q)
    save('fx_smoke_n', R)


Mat.bake_puff = lambda m, q: m.bake(puff(q[..., 3], q[..., :3].mean(2), m, .40, .05), 0.)


def screens():      # the glass in front of the sixteen pictures of a sheet: wiped smears, fingerprints' grease, dust in the corners, hairline scratches. Blue = roughness
    N = 256; R = np.empty((N*4, N*4, 3), np.float32); g = np.linspace(-1, 1, N); X, Y = np.meshgrid(g, g); ed = np.maximum(abs(X), abs(Y))
    for c in range(16):
        m = Mat(N); o = (c*3.7, c*1.9, 0); rot = .5+c*.83; w = m.vec((1.3, 9, 1), o, rot); smear = m.ramp(m.noise(2.2, 5, .6, w, .4), .47, .68); grease = m.ramp(m.noise(3.2, 3, .5, m.vec(loc=o)), .52, .7); edge = m.pic(np.clip((ed-.72)/.28, 0, 1).astype(np.float32)**2); dirt = m.mul(edge, m.ramp(m.noise(22, 6, .7, m.vec(loc=o)), .35, .65))
        sc = 0.
        for k in range(3): L = m.crack(1.7+k*.6, m.vec((1, .16, 1), (o[0]+k*5, o[1], 0), rot+k*1.1)); sc = m.add(sc, m.mul(m.ramp(L, .0035, 0), m.ramp(m.noise(4, 2, .5, m.vec(loc=(k*9, o[0], 0))), .5, .62)))
        h = m.add(m.mul(sc, -.0035), m.mul(m.noise(2.4, 1, .5, m.vec(loc=o)), .02), m.mul(smear, .0008), m.mul(dirt, .002))
        q = m.bake(h, m.math('MINIMUM', m.add(.10, m.mul(smear, .16), m.mul(grease, .14), m.mul(dirt, .5), m.mul(sc, .3)), .9)); j, i = divmod(c, 4); R[j*N:(j+1)*N, i*N:(i+1)*N] = q
    save('scr_n', R)


for w in WANT: globals()[w]()
