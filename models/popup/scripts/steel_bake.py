"""Unwraps the new steel and bakes what only Blender knows: rounded edges, how near an edge is, corners full of shadow, where each dot of the picture lies.
Run in Blender 5.3: blender -b --factory-startup --python steel_bake.py -- FOLDER [size]   (FOLDER holds steel.npz; the results go to FOLDER/bake). Then steel_paint.py."""
import sys, os, math, numpy as np, bpy, bmesh
A_ = sys.argv[sys.argv.index('--')+1:]; F = A_[0].rstrip('/\\')+'/'; RES = int(A_[1]) if len(A_) > 1 else 2048; D = F+'bake/'; os.makedirs(D, exist_ok=True); Z = np.load(F+'steel.npz')
bpy.ops.wm.read_factory_settings(use_empty=True); scn = bpy.context.scene; ids = sorted({int(k.split('_')[0]) for k in Z.files}); obs = []
MATS = [(92, 97, 104), (122, 127, 134), (46, 49, 54), (38, 39, 42), (150, 154, 160), (226, 230, 236)]
mt = bpy.data.materials.new('m'); mt.use_nodes = True; nt = mt.node_tree
for n, i in enumerate(ids):       # far apart, so no part shades another
    p = Z[f'{i}_p'].astype(float); K = np.round(p*200).astype(int); u, inv = np.unique(K, axis=0, return_inverse=True); inv = inv.ravel(); v = np.zeros((len(u), 3)); v[inv] = p; T = inv.reshape(-1, 3)
    me = bpy.data.meshes.new(f'{i}'); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(len(inv)); me.loops.foreach_set('vertex_index', T.ravel().astype(np.int32)); me.polygons.add(len(T)); me.polygons.foreach_set('loop_start', np.arange(0, len(inv), 3, dtype=np.int32)); me.update(calc_edges=True)
    me.normals_split_custom_set([tuple(q/max(np.linalg.norm(q), 1e-9)) for q in Z[f'{i}_n'].astype(float)]); c = me.color_attributes.new('col', 'FLOAT_COLOR', 'CORNER'); c.data.foreach_set('color', np.concatenate([Z[f'{i}_c']/255., np.ones((len(inv), 1))], 1).astype(np.float32).ravel()); me.materials.append(mt)
    o = bpy.data.objects.new(f'{i}', me); scn.collection.objects.link(o); o.location = (60*n, 0, 0); obs.append(o)
bpy.context.view_layer.update()
def sel(): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]
sel(); [o.data.uv_layers.new(name='uv') for o in obs]; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0008, correct_aspect=False, scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin=.0008); bpy.ops.object.mode_set(mode='OBJECT')
uv = {}; ua = ar = 0
for i, o in zip(ids, obs):
    U = np.empty(len(o.data.loops)*2, np.float32); o.data.uv_layers[0].data.foreach_get('uv', U); uv[str(i)] = U = U.reshape(-1, 2); q = U.reshape(-1, 3, 2); a, b = q[:, 1]-q[:, 0], q[:, 2]-q[:, 0]; ua += np.abs(a[:, 0]*b[:, 1]-a[:, 1]*b[:, 0]).sum()/2; ar += sum(p.area for p in o.data.polygons)
np.savez(D+'uv.npz', **uv); s = RES*math.sqrt(ua/ar); open(D+'scale.txt', 'w').write(str(s)); print('RES fill %.2f, dots per 10 cm %.1f' % (ua, s), flush=True)
scn.render.engine = 'CYCLES'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices(); [setattr(d, 'use', d.type == 'OPTIX') for d in pr.devices]; scn.cycles.device = 'GPU' if any(d.use for d in pr.devices) else 'CPU'
except Exception as e: print('cpu', e)
scn.cycles.use_denoising = False; w = bpy.data.worlds.new('w'); scn.world = w; w.light_settings.distance = 3.5
N = lambda t, **k: [n := nt.nodes.new(t), [setattr(n, a, b) for a, b in k.items()]][0]; L = nt.links.new
im = N('ShaderNodeTexImage'); out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); em = N('ShaderNodeEmission'); geo = N('ShaderNodeNewGeometry')
bv = N('ShaderNodeBevel', samples=16); bv.inputs[0].default_value = .13; L(bv.outputs[0], bs.inputs['Normal'])
def edge(r): b = N('ShaderNodeBevel', samples=16); b.inputs[0].default_value = r; d = N('ShaderNodeVectorMath', operation='DOT_PRODUCT'); L(b.outputs[0], d.inputs[0]); L(geo.outputs['Normal'], d.inputs[1]); return d.outputs['Value']
E = N('ShaderNodeCombineXYZ'); [L(edge(r), E.inputs[k]) for k, r in enumerate((.16, .42, .62))]
tc = N('ShaderNodeTexCoord'); ca = N('ShaderNodeVertexColor', layer_name='col'); SRC = dict(col=ca.outputs[0], edge=E.outputs[0], pos=tc.outputs['Object'], fn=geo.outputs['True Normal'])
def bake(nm, ty, spp, margin=12, **kw):
    g = bpy.data.images.new(nm, RES, RES, float_buffer=True, alpha=False); g.colorspace_settings.name = 'Non-Color'; g.pixels.foreach_set(np.full(RES*RES*4, -999 if nm == 'pos' else 0, np.float32)); im.image = g; nt.nodes.active = im; sel(); scn.cycles.samples = spp
    bpy.ops.object.bake(type=ty, margin=margin, use_clear=False, **kw); Q = np.empty(RES*RES*4, np.float32); g.pixels.foreach_get(Q); np.save(D+nm+'.npy', Q.reshape(RES, RES, 4)[..., :3].astype(np.float32 if nm == 'pos' else np.float16)); bpy.data.images.remove(g); print('RES baked', nm, flush=True)
bake('normal', 'NORMAL', 24); bake('ao', 'AO', 96); L(em.outputs[0], out.inputs[0])
for nm, spp in (('col', 4), ('edge', 32), ('pos', 1), ('fn', 1)):
    for l in list(em.inputs[0].links): nt.links.remove(l)
    L(SRC[nm], em.inputs[0]); bake(nm, 'EMIT', spp, 0 if nm == 'pos' else 12)
print('RES done')
