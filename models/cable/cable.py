"""Power cable: a braided steel hose in one-metre pieces, clamp collars and the gland where it plugs in.
blender -b --factory-startup -P cable.py -- OUTDIR   -> OUTDIR/ps/in_*.png (for cable_ps.jsx in Photoshop), OUTDIR/bake/*.npy, cable.blend, still.png
then: blender -b --factory-startup -P cable_pack.py -- OUTDIR   -> cable_c/n/m.jpg and 81-cable-data.js
Space: metres, y along the cable (0..1 for seg), z up. The braid repeats exactly once per piece, so pieces join without a seam."""
import bpy, bmesh, sys, os, math, numpy as np
D = sys.argv[sys.argv.index('--')+1].replace('\\', '/').rstrip('/')+'/'; RES = 1024
for d in ('bake', 'ps'): os.makedirs(D+d, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); scn = bpy.context.scene; TAU = math.tau
# ---- materials: every one has colour, metal, roughness; the hose adds its weave as bump ----
M = {}
def mat(k, c, me, ro, grain=.02):
    m = bpy.data.materials.new(k); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = me
    tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 38; n.inputs['Detail'].default_value = 5; nt.links.new(tc.outputs['Object'], n.inputs[0])
    r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[3].default_value = ro-.1; r.inputs[4].default_value = ro+.12; nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Roughness'])
    x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = (*[v*.72 for v in c], 1); x.inputs[7].default_value = (*[min(1, v*1.22) for v in c], 1); nt.links.new(n.outputs[0], x.inputs[0]); nt.links.new(x.outputs[2], b.inputs['Base Color'])
    if grain:
        s = nt.nodes.new('ShaderNodeTexNoise'); s.inputs['Scale'].default_value = 1; s.inputs['Detail'].default_value = 3; mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs[3].default_value = (260, 24, 260); nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], s.inputs[0])
        bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Distance'].default_value = .002; bu.inputs['Strength'].default_value = grain*10; nt.links.new(s.outputs[0], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal'])
    M[k] = m; return m
mat('steel', (.36, .37, .39), .9, .36); mat('dark', (.07, .072, .078), .5, .55); mat('yellow', (.72, .47, .05), .1, .5, .01); mat('hose', (.2, .205, .215), .75, .42, 0)
# the weave: two families of flat wire bands, 8 each way round the hose, crossing over and under, once round per metre-piece / 3
nt = M['hose'].node_tree; N = nt.nodes; b = N['Principled BSDF']; uv = N.new('ShaderNodeUVMap'); uv.uv_map = 'weave'; sp = N.new('ShaderNodeSeparateXYZ'); nt.links.new(uv.outputs[0], sp.inputs[0])
def ma(op, a, c=None, d=None):
    n = N.new('ShaderNodeMath'); n.operation = op
    for i, v in enumerate((a, c, d)):
        if v is None: continue
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        else: nt.links.new(v, n.inputs[i])
    return n.outputs[0]
U, W_ = sp.outputs[0], sp.outputs[1]; K = 6; L_ = 18   # bands round, bands per metre (whole numbers keep it seamless)
def band(sg): return ma('FRACT', ma('ADD', ma('MULTIPLY', U, K), ma('ADD', ma('MULTIPLY', W_, sg*L_), 50)))
def idx(sg): return ma('FLOOR', ma('ADD', ma('MULTIPLY', U, K), ma('ADD', ma('MULTIPLY', W_, sg*L_), 50)))
def prof(f): return ma('POWER', ma('SINE', ma('MULTIPLY', f, math.pi)), .45)
f1, f2 = band(1), band(-1); over = ma('FRACT', ma('MULTIPLY', ma('ADD', idx(1), idx(-1)), .5))   # 0 or .5: which family lies on top here
fine1, fine2 = [ma('MULTIPLY', ma('SINE', ma('MULTIPLY', f, TAU*5)), .09) for f in (f1, f2)]
h1, h2 = ma('ADD', prof(f1), fine1), ma('ADD', prof(f2), fine2); top = ma('GREATER_THAN', over, .25)
hh = ma('ADD', ma('MULTIPLY', h1, top), ma('MULTIPLY', h2, ma('SUBTRACT', 1, top)))
bu = N.new('ShaderNodeBump'); bu.inputs['Distance'].default_value = .006; bu.inputs['Strength'].default_value = 1; nt.links.new(hh, bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal'])
mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; nt.links.new(ma('MULTIPLY', hh, .95), mx.inputs[0]); mx.inputs[6].default_value = (.018, .018, .02, 1); nt.links.new(b.inputs['Base Color'].links[0].from_socket, mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
# ---- shapes ----
def lathe(me, prof_, n, smooth=True):
    """prof_: (y, radius, material) along the cable; weave UV on every face"""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('uv'); wv = bm.loops.layers.uv.new('weave'); mats = []
    rings = [[bm.verts.new((r*math.cos((k+.5)/n*TAU), y, r*math.sin((k+.5)/n*TAU))) for k in range(n)] for y, r, *_ in prof_]
    for i in range(len(prof_)-1):
        m = prof_[i][2]
        if m not in mats: mats.append(m); me.materials.append(M[m])
        for k in range(n):
            k2 = (k+1) % n; f = bm.faces.new((rings[i][k], rings[i+1][k], rings[i+1][k2], rings[i][k2])); f.material_index = mats.index(m); f.smooth = smooth
            for l, (a, j) in zip(f.loops, ((k, i), (k, i+1), (k+1, i+1), (k+1, i))): l[wv].uv = (a/n, prof_[j][0])
    return bm, mats
def box(bm, me, mats, m, c, s, bev=.006):
    if m not in mats: mats.append(m); me.materials.append(M[m])
    b2 = bmesh.new(); bmesh.ops.create_cube(b2, size=1); [setattr(v, 'co', v.co*1) for v in b2.verts]
    for v in b2.verts: v.co.x = v.co.x*s[0]+c[0]; v.co.y = v.co.y*s[1]+c[1]; v.co.z = v.co.z*s[2]+c[2]
    bmesh.ops.bevel(b2, geom=b2.edges[:], offset=bev, segments=1, affect='EDGES'); t = bpy.data.meshes.new('t'); b2.to_mesh(t); n0 = len(bm.faces); bm.from_mesh(t); bm.faces.ensure_lookup_table()
    for f in bm.faces[n0:]: f.material_index = mats.index(m); f.smooth = False
R0 = .042; out = {}
def seg(me): bm, _ = lathe(me, [(0, R0, 'hose'), (1, R0, 'hose')], 10); return bm
def segl(me): bm, _ = lathe(me, [(0, R0, 'hose'), (1, R0, 'hose')], 5); return bm
def collar(me):   # split clamp: two steel halves, a thin yellow power band, bolted ears
    P = [(-.085, .04, 'dark'), (-.085, .054, 'dark'), (-.07, .06, 'steel'), (-.018, .06, 'steel'), (-.014, .056, 'yellow'), (.014, .056, 'yellow'), (.018, .06, 'steel'), (.07, .06, 'dark'), (.085, .054, 'dark'), (.085, .04, 'dark')]
    bm, ms = lathe(me, P, 12)
    for s in (-1, 1): box(bm, me, ms, 'steel', (s*.069, 0, 0), (.034, .1, .036)); box(bm, me, ms, 'dark', (s*.072, .026, 0), (.016, .02, .056), .003); box(bm, me, ms, 'dark', (s*.072, -.026, 0), (.016, .02, .056), .003)
    return bm
def gland(me):    # y 0 = where it sits on the machine, the hose leaves at .42
    P = [(-.05, .1, 'dark'), (0, .115, 'steel'), (.07, .115, 'steel'), (.085, .1, 'steel'), (.09, .078, 'yellow'), (.115, .078, 'yellow'), (.12, .092, 'dark'), (.15, .092, 'dark'), (.155, .068, 'dark'), (.18, .085, 'dark'), (.205, .064, 'dark'), (.23, .077, 'dark'), (.255, .059, 'dark'), (.28, .069, 'dark'), (.305, .054, 'dark'), (.33, .061, 'dark'), (.355, .05, 'steel'), (.41, .05, 'steel'), (.42, .04, 'steel')]
    bm, ms = lathe(me, P, 12)
    for k in range(6): a = (k+.5)/6*TAU; c = (math.cos(a)*.105, .035, math.sin(a)*.105); box(bm, me, ms, 'dark', c, (.03, .042, .03), .005)
    return bm
obs = []
for i, (k, fn) in enumerate((('seg', seg), ('collar', collar), ('gland', gland), ('segl', segl))):
    me = bpy.data.meshes.new(k); bm = fn(me); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); o = bpy.data.objects.new(k, me); scn.collection.objects.link(o); o.location = (i*.6, 0, 0)
    me.set_sharp_from_angle(angle=math.radians(38)); obs.append(o)
# picture layout: the hose is one upright strip (full height, so it repeats end to end); the low version shares it; the rest is unwrapped beside it
S0, S1 = .012, .235
for o in (obs[0], obs[3]):
    a, w = o.data.uv_layers['uv'].data, o.data.uv_layers['weave'].data
    for i in range(len(a)): u = w[i].uv; a[i].uv = (S0+(S1-S0)*u[0], u[1])
for o in obs[1:3]:
    o.data.uv_layers.active = o.data.uv_layers['uv']; bpy.ops.object.select_all(action='DESELECT') if bpy.context.object else None
for o in obs: o.select_set(o in obs[1:3])
bpy.context.view_layer.objects.active = obs[1]; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.006); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, margin=.008); bpy.ops.object.mode_set(mode='OBJECT')
for o in obs[1:3]:
    for l in o.data.uv_layers['uv'].data: l.uv = (.25+l.uv[0]*.745, .003+l.uv[1]*.994)
for o in obs:
    me = o.data; cn = me.corner_normals; uv = me.uv_layers['uv'].data; me.calc_loop_triangles(); X = np.array([(*me.vertices[me.loops[l].vertex_index].co, *cn[l].vector, *uv[l].uv) for t in me.loop_triangles for l in t.loops], np.float32); out[o.name] = X
np.savez(D+'bake/meshes.npz', **out); print('RES tris', {k: len(v)//3 for k, v in out.items()}, flush=True)
# ---- bake ----
scn.render.engine = 'CYCLES'; scn.cycles.use_denoising = False
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices(); [setattr(d, 'use', d.type == 'OPTIX') for d in pr.devices]; scn.cycles.device = 'GPU'
except Exception: scn.cycles.device = 'CPU'
scn.world = bpy.data.worlds.new('w'); scn.world.light_settings.distance = .08; bk = obs[:3]
def bake(nm, ty, spp):
    im = bpy.data.images.new(nm, RES, RES, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'
    for m in M.values(): n = m.node_tree.nodes.get('BAKE') or m.node_tree.nodes.new('ShaderNodeTexImage'); n.name = 'BAKE'; n.image = im; m.node_tree.nodes.active = n
    for o in obs: o.select_set(o in bk); o.hide_render = o not in bk; o.data.uv_layers.active = o.data.uv_layers['uv']
    bpy.context.view_layer.objects.active = bk[0]; scn.cycles.samples = spp; bpy.ops.object.bake(type=ty, margin=6, use_clear=False); Q = np.empty(RES*RES*4, np.float32); im.pixels.foreach_get(Q); Q = Q.reshape(RES, RES, 4)[..., :3].copy(); np.save(D+'bake/'+nm+'.npy', Q); return Q
R = {'normal': bake('normal', 'NORMAL', 16), 'ao': bake('ao', 'AO', 96)}
for what, sk in (('col', 'Base Color'), ('rough', 'Roughness'), ('metal', 'Metallic')):
    for m in M.values():
        nt = m.node_tree; o = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); q = nt.nodes['Principled BSDF'].inputs[sk]; e = nt.nodes.get('EM') or nt.nodes.new('ShaderNodeEmission'); e.name = 'EM'
        for l in list(e.inputs[0].links): nt.links.remove(l)
        if q.links: nt.links.new(q.links[0].from_socket, e.inputs[0])
        else: v = q.default_value; e.inputs[0].default_value = tuple(v) if what == 'col' else (v, v, v, 1)
        nt.links.new(e.outputs[0], o.inputs[0])
    R[what] = bake(what, 'EMIT', 8)
for m in M.values(): nt = m.node_tree; nt.links.new(nt.nodes['Principled BSDF'].outputs[0], next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])
# worn edges for Photoshop: where the baked relief stands proud (bright shade) and the surface turns sharply
g = R['normal']; dx = np.abs(np.roll(g, 1, 1)-g).sum(2)+np.abs(np.roll(g, 1, 0)-g).sum(2); R['edge'] = np.repeat(np.clip((dx-.12)*1.6, 0, 1)[..., None], 3, 2)*(R['ao']**2)
sr = lambda c: np.where(c <= .0031308, c*12.92, 1.055*np.maximum(c, 1e-6)**(1/2.4)-.055); scn.view_settings.view_transform = 'Raw'
for k in ('col', 'ao', 'edge', 'rough'):
    X = np.clip(sr(np.clip(R[k], 0, 1)) if k == 'col' else R[k], 0, 1).astype(np.float32); im = bpy.data.images.new('x', RES, RES, alpha=False); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(np.concatenate([X, np.ones((RES, RES, 1), np.float32)], 2).ravel()); im.filepath_raw = D+f'ps/in_{k}.png'; im.file_format = 'PNG'; im.save()
bpy.ops.wm.save_as_mainfile(filepath=D+'cable.blend', compress=True); print('RES done', flush=True)
