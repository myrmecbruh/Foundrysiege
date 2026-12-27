"""Burning liquid fuel for the flamethrower's jet: a rope of liquid that breaks up, drops, and a puddle. Blender (Cycles), then fuel.jsx in Photoshop.
  python fuel.py OUTDIR [cpu]     or  blender -b --factory-startup --python fuel.py -- OUTDIR
fuel.png 1024 x 1024: rows 0 to 2 = the rope whole, uneven, broken (each repeats along x), row 3 = four loose gobs. pool.png 512 x 512 = a puddle from above.
Red = heat (where it burns brightest), green = the wet shine, blue = thickness; fuel_a.png and pool_a.png = the shape."""
import bpy, sys, math, os, random
A = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]; OUT = os.path.abspath(A[0]); os.makedirs(OUT, exist_ok=True); CPU = 'cpu' in A
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; L = 8.0; random.seed(11); U = random.uniform


def wave(seed, ks):     # smooth noise that repeats after L
    r = random.Random(seed); t = [(k, r.uniform(0, 6.283), r.uniform(.6, 1)) for k in ks]; n = sum(a for _, _, a in t)
    return lambda x: sum(a*math.sin(2*math.pi*k*x/L+p) for k, p, a in t)/n


NAMES = ['Aaa', 'Bbb', 'Ccc', 'Ddd', 'Eee', 'Fff']


def balls(i, B, res=.045, stiff=2.0):        # metaballs -> mesh; B = (x, y, z, r)
    d = bpy.data.metaballs.new(NAMES[i]); d.resolution = d.render_resolution = res; d.threshold = .6; o = bpy.data.objects.new(NAMES[i], d); sc.collection.objects.link(o)
    for x, y, z, r, *s_ in B:
        e = d.elements.new(); e.co = (x, y, z); e.radius = r; e.stiffness = stiff
        if s_: e.type = 'ELLIPSOID'; e.size_x, e.size_y, e.size_z = s_[0], .8, .8
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); q = bpy.data.objects.new('m'+NAMES[i], me); sc.collection.objects.link(q)
    for p in me.polygons: p.use_smooth = True
    return q


rep = lambda B: [(q[0]+k*L, *q[1:]) for q in B for x in q[:1] for k in (-1, 0, 1) if -L/2-1.2 < x+k*L < L/2+1.2]


def rope(row, z0, r0, amp, wob, ks, lig, drops):
    ra, oy, oz, ri = wave(row*7+1, ks), wave(row*7+2, (1, 2, 3, 5, 8, 13)), wave(row*7+3, (1, 2, 4, 5, 9, 14)), wave(row*7+4, (17, 21, 26, 31)); B = []; n = int(L/.1)
    for i in range(n):
        x = i*L/n-L/2; r = r0*(1+amp*ra(x)+(.05+.09*row)*ri(x))
        if r > .13: B.append((x, wob*oy(x), z0+wob*oz(x), r*1.5))
    for _ in range(lig):        # threads pulled off the surface, thinner towards their ends
        x, a, s = U(-L/2, L/2), U(0, 6.283), U(.5, 1); m = random.randint(8, 13)
        for j in range(m): t = j/(m-1); d = r0*.75+t*.45*s; B.append((x-t*1.5*s, d*math.sin(a), z0+wob*oz(x)+max(-.86, min(.86, d*math.cos(a))), (.17-.11*t)*1.4, 1.5))
    for _ in range(drops): B.append((U(-L/2, L/2), U(-.4, .4), z0+U(-.84, .84), U(.05, .13)*1.4, U(.8, 3.2)))
    return balls(row, rep(B))


O = [rope(0, 3, .46, .10, .07, (3, 5, 8, 11), 5, 3), rope(1, 1, .37, .42, .2, (3, 5, 7, 9, 12), 26, 26), rope(2, -1, .27, 1.15, .3, (4, 5, 7, 9, 12), 30, 60)]
B = []
for c in range(4):      # gobs: a heavy head and a torn tail
    x0 = -3+2*c; a = U(-.2, .2)
    for j in range(9): t = j/8; B.append((x0+.42-t*1.05, U(-.05, .05), -3+a*t+U(-.05, .05), (.36-.27*t)*U(.8, 1.15)*1.5))
    for j in range(5): B.append((x0+U(-.75, .3), U(-.2, .2), -3+U(-.5, .5), U(.07, .13)*1.4))
O.append(balls(3, B))
B = [(U(-1, 1)*.35, U(-1, 1)*.35, 0, .5) for _ in range(5)]
for i in range(26): a = i*2.4+U(-.3, .3); d = U(.45, 1.35)**1; B.append((d*math.cos(a), d*math.sin(a), 0, U(.24, .5)*(1.25-.45*d)*1.3))
for i in range(12): a = U(0, 6.283); d = U(1.25, 1.75); B.append((d*math.cos(a), d*math.sin(a), 0, U(.08, .16)*1.4))
pool = balls(4, B); pool.scale = (1, 1, .35); pool.location = (0, 0, 40)
N = lambda T, k: T.nodes.new('ShaderNode'+k)


def data_mat(flat):        # red: heat, tearing noise that repeats along x; blue: thickness
    m = bpy.data.materials.new('data'); m.use_nodes = True; T = m.node_tree; T.nodes.clear(); l = T.links.new; g = N(T, 'NewGeometry'); s = N(T, 'SeparateXYZ'); l(g.outputs['Position'], s.inputs[0])

    def M(op, a, b=0, c=None):
        n = N(T, 'Math'); n.operation = op
        for i, v in enumerate((a, b) if c is None else (a, b, c)): l(v, n.inputs[i]) if hasattr(v, 'links') else setattr(n.inputs[i], 'default_value', v)
        return n.outputs[0]
    v = N(T, 'CombineXYZ')
    if flat: l(g.outputs['Position'], v.inputs[0]) if False else None; w = s.outputs['Z']; l(s.outputs['X'], v.inputs[0]); l(s.outputs['Y'], v.inputs[1])
    else:
        a = M('MULTIPLY', s.outputs['X'], 2*math.pi/L); l(M('MULTIPLY', M('SINE', a), L/(2*math.pi)*.62), v.inputs[0]); l(M('MULTIPLY', M('COSINE', a), L/(2*math.pi)*.62), v.inputs[1]); l(s.outputs['Z'], v.inputs[2]); w = s.outputs['Y']
    n = N(T, 'TexNoise'); n.noise_dimensions = '4D'; l(v.outputs[0], n.inputs['Vector']); l(w, n.inputs['W']); n.inputs['Scale'].default_value = 1.5 if flat else 1.9; n.inputs['Detail'].default_value = 5; n.inputs['Roughness'].default_value = .62; n.inputs['Distortion'].default_value = 1.1
    lw = N(T, 'LayerWeight'); lw.inputs[0].default_value = .5; f = M('SUBTRACT', 1, lw.outputs['Facing']); h = M('MULTIPLY_ADD', M('SUBTRACT', n.outputs[0], .5), 2.5, .5); h = M('ADD', M('MULTIPLY', h, .75), M('MULTIPLY', f, .3))
    c = N(T, 'CombineXYZ'); l(h, c.inputs[0]); l(f, c.inputs[2]); e = N(T, 'Emission'); l(c.outputs[0], e.inputs[0]); o = N(T, 'OutputMaterial'); l(e.outputs[0], o.inputs[0]); return m


def wet_mat():
    m = bpy.data.materials.new('wet'); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (.16, .16, .16, 1); p.inputs['Roughness'].default_value = .16; p.inputs['Specular IOR Level'].default_value = .8; return m


sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.samples = 32; cy.use_denoising = True; sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'
if not CPU: pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices(); [setattr(d, 'use', d.type == 'OPTIX') for d in pr.devices]; cy.device = 'GPU'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = .12
c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(c); sc.camera = c; c.data.type = 'ORTHO'
for loc, e in (((0, -5, 9), 700), ((0, -7, -6), 160), ((0, -4, 48), 500), ((4, 3, 47), 200)):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = 9; l.shape = 'RECTANGLE'; l.size_y = 1.2; q = bpy.data.objects.new('l', l); sc.collection.objects.link(q); q.location = loc; t = (0, 0, 0) if loc[2] < 20 else (0, 0, 40); from mathutils import Vector as V; q.rotation_euler = (V(t)-V(loc)).to_track_quat('-Z', 'Y').to_euler()


def shot(name, objs, px, mt, raw):
    for o in O+[pool]: o.hide_render = o not in objs; o.data.materials.clear(); o.data.materials.append(mt)
    sc.view_settings.view_transform = 'Raw' if raw else 'Standard'; sc.render.resolution_x = sc.render.resolution_y = px; sc.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)


c.location = (0, -20, 0); c.rotation_euler = (math.pi/2, 0, 0); c.data.ortho_scale = L; wm = wet_mat()
shot('fuel_d', O, 1024, data_mat(False), True); shot('fuel_s', O, 1024, wm, False)
c.location = (0, 0, 60); c.rotation_euler = (0, 0, 0); c.data.ortho_scale = 4
shot('pool_d', [pool], 512, data_mat(True), True); shot('pool_s', [pool], 512, wm, False)
import numpy as np


def rd(n):
    im = bpy.data.images.load(f'{OUT}/{n}.png'); im.colorspace_settings.name = 'Non-Color'; im.alpha_mode = 'CHANNEL_PACKED'; w, h = im.size; q = np.empty(w*h*4, np.float32); im.pixels.foreach_get(q); return q.reshape(h, w, 4)


def wr(n, q):
    h, w = q.shape[:2]; im = bpy.data.images.new(n, w, h, alpha=False); im.colorspace_settings.name = 'Non-Color'; f = np.ones((h, w, 4), np.float32); f[..., :3] = q; im.pixels.foreach_set(f.ravel()); im.filepath_raw = f'{OUT}/{n}.png'; im.file_format = 'PNG'; im.save()


for n in ('fuel', 'pool'): d, s = rd(n+'_d'), rd(n+'_s'); wr(n, np.stack([d[..., 0], s[..., 1], d[..., 2]], 2)); wr(n+'_a', np.repeat(d[..., 3:], 3, 2))
print('fuel done', flush=True)
