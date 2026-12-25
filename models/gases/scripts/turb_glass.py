"""Glass panes of the steam turbine's drum (user, Dec 25: it was to have glass windows). python turb_glass.py bake|game   (Blender's Python: bpy, numpy)
bake: bent pane over the open part of the drum, streaked with condensed steam and grimy along its frames -> glass/in_dirt.png, in_wave.png, mesh.npy
turb_glass.jsx in Photoshop on the PC: glass/out_c.png (colour of the dirt), out_a.png (how dense it is), out_n.png (ripples of the glass)
game: glass/out_* -> glass/glass_c/n/m.jpg (to tx/) and glass/96-glass-data.js (to js/). Measures as in m_turb() in gases.py: axis along x at y 5, z 5.7, decimetres."""
import os, sys, math, json, base64
import numpy as np, bpy
G = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'glass')+'/'; os.makedirs(G, exist_ok=True); RES = 1024
X0, X1, A0, A1, R, NA, NX = 13.2, 18.4, -.50, math.pi+.50, 3.58, 48, 4; STAVES = [.16+(math.pi-.32)*k/3 for k in range(4)]+[A0, A1]
scn = bpy.context.scene; scn.view_settings.view_transform = 'Raw'


def save(p, X):
    X = np.clip(np.nan_to_num(X), 0, 1).astype(np.float32); X = np.repeat(X, 3, 2) if X.shape[2] == 1 else X; h, w = X.shape[:2]; im = bpy.data.images.new('x', w, h, alpha=False); im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(np.concatenate([X, np.ones((h, w, 1), np.float32)], 2).ravel()); im.filepath_raw = p; im.file_format = 'JPEG' if p.endswith('jpg') else 'PNG'; im.save(quality=90) if p.endswith('jpg') else im.save(); bpy.data.images.remove(im); print('RES', os.path.basename(p), w, flush=True)


def load(p): im = bpy.data.images.load(p); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; Q = np.empty(w*h*4, np.float32); im.pixels.foreach_get(Q); return Q.reshape(h, w, 4)[..., :3]


if 'bake' in sys.argv:
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    P = lambda i, j: (X0+(X1-X0)*i/NX, 5+R*math.cos(A0+(A1-A0)*j/NA), 5.7+R*math.sin(A0+(A1-A0)*j/NA)); vs = [P(i, j) for i in range(NX+1) for j in range(NA+1)]; I = lambda i, j: i*(NA+1)+j
    me = bpy.data.meshes.new('pane'); me.from_pydata(vs, [], [(I(i, j), I(i+1, j), I(i+1, j+1), I(i, j+1)) for i in range(NX) for j in range(NA)]); uv = me.uv_layers.new(name='uv').data
    for l in me.loops: i, j = divmod(l.vertex_index, NA+1); uv[l.index].uv = (i/NX, j/NA)
    for f in me.polygons: f.use_smooth = True
    o = bpy.data.objects.new('pane', me); scn.collection.objects.link(o); m = bpy.data.materials.new('g'); m.use_nodes = True; me.materials.append(m); N = m.node_tree.nodes; T = m.node_tree.links.new; [N.remove(n) for n in list(N)]
    out = N.new('ShaderNodeOutputMaterial'); em = N.new('ShaderNodeEmission'); T(em.outputs[0], out.inputs[0]); tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); T(tc.outputs['UV'], sx.inputs[0])

    def M(op, a, b=0, c=0):
        n = N.new('ShaderNodeMath'); n.operation = op
        for s, v in zip(n.inputs, (a, b, c)):
            if isinstance(v, (int, float)): s.default_value = v
            else: T(v, s)
        return n.outputs[0]

    def noise(scale, det, sc=(1, 1, 1), seed=0): q = N.new('ShaderNodeMapping'); q.inputs['Scale'].default_value = sc; q.inputs['Location'].default_value = (seed, seed*2, 0); T(tc.outputs['UV'], q.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = det; T(q.outputs[0], n.inputs[0]); return n.outputs[0]
    def ramp(v, a, b): n = N.new('ShaderNodeMapRange'); n.interpolation_type = 'SMOOTHSTEP'; T(v, n.inputs[0]); n.inputs[1].default_value = a; n.inputs[2].default_value = b; return n.outputs[0]
    W, H = X1-X0, R*(A1-A0); d = M('MULTIPLY', M('MINIMUM', sx.outputs[0], M('SUBTRACT', 1, sx.outputs[0])), W)      # decimetres to the nearest frame
    for a in STAVES: d = M('MINIMUM', d, M('MULTIPLY', M('ABSOLUTE', M('SUBTRACT', sx.outputs[1], (a-A0)/(A1-A0))), H))
    d = M('ADD', d, M('MULTIPLY', M('SUBTRACT', noise(9, 6), .5), .6)); edge = M('SUBTRACT', 1, ramp(d, .15, .62))
    streak = M('MULTIPLY', ramp(noise(22, 4, (1, .10, 1), 3), .54, .74), ramp(noise(3, 3, seed=5), .38, .62)); drops = M('MULTIPLY', ramp(noise(70, 1, (1, 1.8, 1), 9), .66, .72), ramp(noise(4, 2, seed=11), .45, .65))
    dirt = M('MINIMUM', M('ADD', M('ADD', M('MULTIPLY', edge, .6), M('MULTIPLY', streak, .32)), M('MULTIPLY', drops, .35)), 1); wave = M('ADD', M('MULTIPLY', noise(3, 1, seed=20), .8), M('MULTIPLY', drops, .3))
    scn.render.engine = 'CYCLES'; scn.cycles.samples = 16; o.select_set(True); bpy.context.view_layer.objects.active = o; tex = N.new('ShaderNodeTexImage'); N.active = tex
    for nm, v in (('in_dirt', dirt), ('in_wave', wave)):
        T(v, em.inputs[0]); im = bpy.data.images.new(nm, RES, RES, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'; tex.image = im; bpy.ops.object.bake(type='EMIT', margin=4); Q = np.empty(RES*RES*4, np.float32); im.pixels.foreach_get(Q); save(G+nm+'.png', Q.reshape(RES, RES, 4)[..., :1])
    me.calc_loop_triangles(); X = np.array([(*(c*.1 for c in vs[v]), 0, (vs[v][1]-5)/R, (vs[v][2]-5.7)/R, *uv[l].uv) for t in me.loop_triangles for v, l in zip(t.vertices, t.loops)], np.float32); np.save(G+'mesh.npy', X); print('RES tris', len(X)//3)
if 'game' in sys.argv:
    h = load(G+'out_n.png')[..., 0]; k = 3.0; n = np.stack([.5-k*(np.roll(h, -1, 1)-np.roll(h, 1, 1)), .5-k*(np.roll(h, -1, 0)-np.roll(h, 1, 0)), .06+.5*load(G+'out_a.png')[..., 0]], 2); a = load(G+'out_a.png')[..., :1]
    save(G+'glass_c.jpg', load(G+'out_c.png')); save(G+'glass_n.jpg', n); save(G+'glass_m.jpg', np.concatenate([a*0, a*0, a], 2)); X = np.load(G+'mesh.npy'); r = np.zeros(len(X), np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)]))
    r['p'] = np.round(X[:, :3]*8192); r['n'][:, :3] = np.round(X[:, 3:6]*127); r['u'] = np.round(np.clip(X[:, 6:], 0, 1)*65535)
    open(G+'96-glass-data.js', 'w', newline='\n').write('// glass panes of the steam turbine, made in Blender by models/gases/scripts/turb_glass.py: 16 bytes per corner, metres\nconst GLM='+json.dumps({'turb': [0, len(X)]}, separators=(',', ':'))+',GLB64="'+base64.b64encode(r.tobytes()).decode()+'";\n')
