"""Bakes the wall for the game: six tile shapes (every other neighbour pattern is one of these turned) plus a second straight one, one set of pictures.
designs=wall.py extra=wall_bake.py res=2048 ; then wall_pack.py"""
import numpy as np
SETS = dict(post=0, end=1, corner=3, run=5, run2=5, tee=7, cross=15); KEEP = list(SETS)
D = os.path.join(os.path.dirname(BASE), 'bake')+'/'; os.makedirs(D, exist_ok=True); RES = int(opt.get('res', 2048))
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
obs = []; S01 = Mx.Scale(.1, 4)


def mesh_(k, mask):
    me = bpy.data.meshes.new(k); [me.materials.append(M[q]) for q in ML]; b = tileE(mask); bmesh.ops.triangulate(b.bm, faces=b.bm.faces[:]); b.bm.to_mesh(me); b.bm.free(); return me


NB = {m: mesh_(f'nb{m}', m) for m in (5, 10)}                 # stand-in neighbours and a floor, only there to shade the joints and the foot
fl = bpy.data.meshes.new('fl'); fl.from_pydata([(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [], [(0, 1, 2, 3)]); fl.materials.append(plain('floor', '#5a5f60', 0, .85)); OCC = []
for i, (k, mask) in enumerate(SETS.items()):
    me = mesh_(k, mask); SH = V((37*i, 11*i, 0)); me.transform(Mx.Translation(SH)); o = bpy.data.objects.new(k, me); scn.collection.objects.link(o); at = Mx.Translation((0, 12*i, 0)) @ S01; o.matrix_world = at @ Mx.Translation(-SH); obs.append(o)      # shifted so each tile gets its own wear
    for d in range(4):
        if mask >> d & 1: q = bpy.data.objects.new('n', NB[5 if d % 2 == 0 else 10]); scn.collection.objects.link(q); q.matrix_world = at @ Mx.Translation((*rq(d, 20, 0), 0)); OCC.append(q)
    q = bpy.data.objects.new('f', fl); scn.collection.objects.link(q); q.matrix_world = at; OCC.append(q)
    for f in me.polygons: f.use_smooth = True
    me.set_sharp_from_angle(angle=30*D2R); me.uv_layers.new(name='uv'); bpy.context.view_layer.objects.active = o; w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 100
    with bpy.context.temp_override(object=o, active_object=o): bpy.ops.object.modifier_apply(modifier='w')


def sel_():
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]


def pick(gun):
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in obs: o.data.polygons.foreach_set('select', [(p.material_index == MI['gun']) == gun for p in o.data.polygons])
    bpy.ops.object.mode_set(mode='EDIT')


sel_(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE')
for g in (False, True): pick(g); bpy.ops.uv.smart_project(angle_limit=50*D2R, island_margin=.001, correct_aspect=False, scale_to_bounds=False)
bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
for o in obs:                                                  # the dark core behind the plates needs little of the picture
    uv = o.data.uv_layers[0].data
    for p in o.data.polygons:
        if p.material_index == MI['gun']:
            for l in p.loop_indices: uv[l].uv = uv[l].uv*.25
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, margin=.002); bpy.ops.object.mode_set(mode='OBJECT')
ar = ua = 0; out = {}
for i, (k, o) in enumerate(zip(KEEP, obs)):
    me = o.data; cn = me.corner_normals; uv = me.uv_layers[0].data; X = np.empty((len(me.loops), 8), np.float32); SH = V((37*i, 11*i, 0))
    for l in me.loops: X[l.index] = (*((me.vertices[l.vertex_index].co-SH)*.1), *cn[l.index].vector, *uv[l.index].uv)
    out[k] = X; u = X[:, 6:].reshape(-1, 3, 2); e1, e2 = u[:, 1]-u[:, 0], u[:, 2]-u[:, 0]; ua += np.abs(e1[:, 0]*e2[:, 1]-e1[:, 1]*e2[:, 0]).sum()/2; ar += sum(p.area for p in me.polygons)/100
np.savez(D+'meshes.npz', **out); print('RES tris', {k: len(v)//3 for k, v in out.items()}, 'fill', round(float(ua), 2), 'px per m', round(RES*math.sqrt(ua/ar)), flush=True)
if 'count' in opt: sys.exit()
scn.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
scn.cycles.device = 'GPU'; scn.cycles.use_denoising = False; scn.world = W_st; W_st.light_settings.distance = .6; used = [m for m in M.values()]


def bake(nm, ty, spp, ms, **kw):
    im = bpy.data.images.new(nm, RES, RES, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'
    for m in ms: n = m.node_tree.nodes.get('BAKE') or m.node_tree.nodes.new('ShaderNodeTexImage'); n.name = 'BAKE'; n.image = im; m.node_tree.nodes.active = n
    sel_(); scn.cycles.samples = spp; bpy.ops.object.bake(type=ty, margin=8, use_clear=False, **kw); Q = np.empty(RES*RES*4, np.float32); im.pixels.foreach_get(Q); np.save(D+nm+'.npy', Q.reshape(RES, RES, 4)[..., :3].astype(np.float16)); bpy.data.images.remove(im); print('RES baked', nm, flush=True)


bake('normal', 'NORMAL', 8, used)
for what, spp in (('col', 16), ('rough', 8), ('metal', 8), ('glow', 4)):
    for m in used:
        nt = m.node_tree; o = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); q = nt.nodes['Principled BSDF']; e = nt.nodes.get('EM') or nt.nodes.new('ShaderNodeEmission'); e.name = 'EM'
        for l in list(e.inputs[0].links): nt.links.remove(l)
        if what == 'glow': v = float(m.name in ('cool', 'hot')); e.inputs[0].default_value = (v, v, v, 1)
        else:
            s = q.inputs[dict(col='Base Color', rough='Roughness', metal='Metallic')[what]]
            if s.links: nt.links.new(s.links[0].from_socket, e.inputs[0])
            else: v = s.default_value; e.inputs[0].default_value = tuple(v) if what == 'col' else (v, v, v, 1)
        nt.links.new(e.outputs[0], o.inputs[0])
    bake(what, 'EMIT', spp, used)
bake('ao', 'AO', 64, used)
