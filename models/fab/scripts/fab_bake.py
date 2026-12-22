"""Bakes one set of the fab pieces: designs=fab.py extra=fab_bake.py set=fab res=2048 (or set=store res=1024) ; then fab_pack.py"""
import numpy as np
SET = opt['set']; KEEP = ['store'] if SET == 'store' else [n for n in names if n != 'store']; P = {k: PARTS[k]['m'] for k in KEEP}
D = os.path.join(os.path.dirname(BASE), 'bake', SET)+'/'; os.makedirs(D, exist_ok=True); RES = int(opt.get('res', 2048))
obs = [P[k] for k in KEEP]
for o in list(bpy.data.objects):
    if o not in obs: bpy.data.objects.remove(o, do_unlink=True)
for i, o in enumerate(obs):       # far apart, so no part leaves a shadow on another
    for c in list(o.users_collection): c.objects.unlink(o)
    scn.collection.objects.link(o); o.hide_render = False; o.parent = None; o.rotation_mode = 'XYZ'; o.matrix_world = Mx.Translation((0, 40*i, 0))
    me = o.data; q = bmesh.new(); q.from_mesh(me); bmesh.ops.triangulate(q, faces=q.faces); q.to_mesh(me); q.free()
    for f in me.polygons: f.use_smooth = True
    me.set_sharp_from_angle(angle=40*D2R); me.uv_layers.new(name='uv')
    bpy.context.view_layer.objects.active = o; w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 100
    with bpy.context.temp_override(object=o, active_object=o): bpy.ops.object.modifier_apply(modifier='w')


def sel_():
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]


sel_(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=60*D2R, island_margin=.001, correct_aspect=False, scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin=.002); bpy.ops.object.mode_set(mode='OBJECT')
ar = ua = 0; out = {}
for k, o in zip(KEEP, obs):
    me = o.data; cn = me.corner_normals; uv = me.uv_layers[0].data; X = np.zeros((len(me.loops), 9), np.float32)
    for l in me.loops: X[l.index, :8] = (*me.vertices[l.vertex_index].co, *cn[l.index].vector, *uv[l.index].uv)
    for f in me.polygons: X[list(f.loop_indices), 8] = f.material_index == MI['stat']
    out[k] = X; u = X[:, 6:8].reshape(-1, 3, 2); e1, e2 = u[:, 1]-u[:, 0], u[:, 2]-u[:, 0]; ua += np.abs(e1[:, 0]*e2[:, 1]-e1[:, 1]*e2[:, 0]).sum()/2; ar += sum(p.area for p in me.polygons)
if SET == 'store':      # its battered (A), torn (B) and burnt-out (C) versions, made the way models/wrecks/wreck_pack.py makes the others
    from mathutils import Vector, noise
    s_ = open(ROOT+'/wrecks/wreck_pack.py', encoding='utf-8').read(); exec(s_[s_.index('CFG='):s_.index('out={};blob')], globals()); src = obs[0].copy(); src.data = obs[0].data.copy(); src.data.transform(Mx.Scale(.1, 4))
    for vi, v in enumerate('ABC'):
        me = dmg_mesh(src, v, sum(map(ord, 'store'))*7+vi*101); me.calc_loop_triangles(); cn = me.corner_normals; uv = me.uv_layers[0].data; out['wreck'+v] = np.array([(*me.vertices[me.loops[l].vertex_index].co, *cn[l].vector, *uv[l].uv, 0) for t in me.loop_triangles for l in t.loops], np.float32)
np.savez(D+'meshes.npz', **out); print('RES tris', {k: len(v)//3 for k, v in out.items()}, 'fill', round(float(ua), 2), 'px per dm', round(RES*math.sqrt(ua/ar)), flush=True)
if 'count' in opt: sys.exit()
scn.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
scn.cycles.device = 'GPU'; scn.cycles.use_denoising = False; scn.world = W_st; W_st.light_settings.distance = 1.6; used = [m for m in M.values()]


def bake(nm, ty, spp, ms, **kw):
    im = bpy.data.images.new(nm, RES, RES, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'
    for m in ms: n = m.node_tree.nodes.get('BAKE') or m.node_tree.nodes.new('ShaderNodeTexImage'); n.name = 'BAKE'; n.image = im; m.node_tree.nodes.active = n
    sel_(); scn.cycles.samples = spp; bpy.ops.object.bake(type=ty, margin=10, use_clear=False, **kw); Q = np.empty(RES*RES*4, np.float32); im.pixels.foreach_get(Q); np.save(D+nm+'.npy', Q.reshape(RES, RES, 4)[..., :3].astype(np.float16)); bpy.data.images.remove(im); print('RES baked', nm, flush=True)


bake('normal', 'NORMAL', 8, used)
for what, spp in (('col', 16), ('rough', 8), ('metal', 8), ('glow', 4)):
    for m in used:
        nt = m.node_tree; o = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); q = nt.nodes['Principled BSDF']; e = nt.nodes.get('EM') or nt.nodes.new('ShaderNodeEmission'); e.name = 'EM'
        for l in list(e.inputs[0].links): nt.links.remove(l)
        if what == 'glow': v = float(m.name in ('cool', 'hot', 'stat')); e.inputs[0].default_value = (v, v, v, 1)
        else:
            s = q.inputs[dict(col='Base Color', rough='Roughness', metal='Metallic')[what]]
            if s.links: nt.links.new(s.links[0].from_socket, e.inputs[0])
            else: v = s.default_value; e.inputs[0].default_value = tuple(v) if what == 'col' else (v, v, v, 1)
        nt.links.new(e.outputs[0], o.inputs[0])
    bake(what, 'EMIT', spp, used)
bake('ao', 'AO', 64, used)
