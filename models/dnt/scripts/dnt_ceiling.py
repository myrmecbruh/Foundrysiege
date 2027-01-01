"""The picked look on the ceiling of the Anvil, which stands here as the game has it (meshes of js/37-hq-data.js with their pictures). designs=dnt.py extra=dnt_ceiling.py looks=D t=0,1 px=640 spp=24 [view=near|bay]"""
import re, json, base64
import numpy as np
for c in list(TG.values())+[WL, FX, VM, ST]: c.hide_render = True
O_ = opt.get('out', os.path.join(ROOT, 'dnt', 'look')); os.makedirs(O_, exist_ok=True); px = int(opt.get('px', 640)); G_ = os.path.dirname(ROOT)+'/'
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 24)); scn.cycles.use_denoising = True; scn.render.compositor_device = 'CPU'; scn.render.resolution_x = px; scn.render.resolution_y = int(px*.8); scn.view_settings.view_transform = 'AgX'; scn.view_settings.exposure = .6
s_ = open(G_+'js/37-hq-data.js').read(); HM = json.loads(re.search(r'const HQM=(\{.*?\}),HQB64', s_)[1]); HB = base64.b64decode(re.search(r'HQB64="([^"]+)"', s_)[1])


def pic(k):
    m = bpy.data.materials.new(k); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links.new; b = N['Principled BSDF']; t = {}
    for q in 'cnm': t[q] = N.new('ShaderNodeTexImage'); t[q].image = bpy.data.images.load(G_+f'tx/{k}_{q}.jpg'); t[q].image.colorspace_settings.name = 'sRGB' if q == 'c' else 'Non-Color'
    L(t['c'].outputs[0], b.inputs['Base Color']); sp = N.new('ShaderNodeSeparateColor'); L(t['n'].outputs[0], sp.inputs[0]); L(sp.outputs[2], b.inputs['Roughness']); sm = N.new('ShaderNodeSeparateColor'); L(t['m'].outputs[0], sm.inputs[0]); L(sm.outputs[0], b.inputs['Metallic']); L(t['c'].outputs[0], b.inputs['Emission Color'])
    mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 3; L(sm.outputs[1], mu.inputs[0]); L(mu.outputs[0], b.inputs['Emission Strength']); return m


def hq(k, i, flip, m):       # game x, y up, z south -> x, -z, y
    o, n = HM[k][i]; Q = np.frombuffer(HB, np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)]), n, o); p = Q['p']/4096; me = bpy.data.meshes.new(k); me.from_pydata([(a, -c*flip, d) for a, c, d in p], [], [(j, j+1, j+2) for j in range(0, n, 3)]); uv = me.uv_layers.new(name='uv'); uv.data.foreach_set('uv', (Q['u']/65535).astype(np.float32).ravel()); me.materials.append(m)
    ob = bpy.data.objects.new(k, me); scn.collection.objects.link(ob)


mh, mb = pic('hqhull'), pic('hqbay'); hq('hqhull', 0, 1, mh); hq('hqhull', 0, -1, mh); hq('hqbay', 0, 1, mb)
g = bpy.data.meshes.new('g'); g.from_pydata([(-200, -200, 0), (200, -200, 0), (200, 200, 0), (-200, 200, 0)], [], [(0, 1, 2, 3)]); g.materials.append(soil); scn.collection.objects.link(bpy.data.objects.new('g', g))
scn.world = W_fp; LC = coll('bl'); lamp(LC, 'k', 'AREA', (1.2, -1.6, 2.2), (0, -1.2, 3.5), 26, .6, (1, .93, .82)); lamp(LC, 'f', 'AREA', (-1.6, -3.0, 1.6), (0, -1.2, 3.4), 30, 1, (.85, .9, 1)); lamp(LC, 's', 'AREA', (0, -1, 3.95), (0, -.5, 0), 40, 2, (1, .92, .8))
AT_ = V((0, -1.2, 3.85)); DOWN = Mx(((-1, 0, 0, 0), (0, 1, 0, 0), (0, 0, -1, 0), (0, 0, 0, 1)))       # front (-y) looks out of the south side
k = 'D'; PARTS[k]['root'].matrix_world = T_(AT_) @ DOWN @ Mx.Scale(.1, 4); EYES = dict(near=((.75, -2.75, 1.86), (0, -1.1, 3.42), 46), bay=((1.3, -4.6, 1.86), (-.1, -.6, 2.5), 66))
for v in opt.get('view', 'near').split(','):
    for t in [float(x) for x in opt.get('t', '0,1').split(',')]:
        dnt_pose(k, t); e, q, a = EYES[v]; e, q = V(e), V(q); cd.type = 'PERSP'; cd.sensor_fit = 'VERTICAL'; cd.angle = a*D2R; cam.location = e; cam.rotation_euler = (q-e).to_track_quat('-Z', 'Y').to_euler(); rend(f'{O_}/D_{v}{int(t*10)}.png'); print('RES', v, t, flush=True)
