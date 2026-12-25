"""Bakes one set of structure pieces: designs=st_game.py extra=st_bake.py set=stra|strb ; then st_pack.py. Copy of elev_bake.py; meshes are stored at a third of their size."""
import numpy as np
KEEP = list(SHAPES)
D = os.path.join(os.path.dirname(BASE), 'bake_'+opt.get('set', 'stra'))+'/'; os.makedirs(D, exist_ok=True); RES = int(opt.get('res', 2048))
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
obs = []; S01 = Mx.Scale(.1, 4)


def twins(bm):
    """Loose parts that are the same but for their place (or a half turn) share one spot in the picture. Keeps up to three of a kind, so that the wear varies, tags the faces kept and returns {tag: [matrix of each copy]} plus the copies as a mesh of their own, which only casts shade in the bake."""
    lay = bm.faces.layers.int.new('part'); seen = set(); G_ = {}; R_ = Mx.Rotation(math.pi, 4, 'Z')
    for v0 in bm.verts:
        if v0 in seen: continue
        st = [v0]; seen.add(v0); C = []
        while st:
            v = st.pop(); C.append(v)
            for e in v.link_edges:
                w = e.other_vert(v)
                if w not in seen: seen.add(w); st.append(w)
        F = {f for v in C for f in v.link_faces}; mats = tuple(sorted((f.material_index, len(f.verts)) for f in F))
        def key(M_): P = [M_ @ v.co for v in C]; o = V([min(p[a] for p in P) for a in range(3)]); return (mats, tuple(sorted(tuple(round((p[a]-o[a])*20+.137) for a in range(3)) for p in P))), o
        k0, o0 = key(Mx.Identity(4)); k1, o1 = key(R_); G_.setdefault(k0, None)
        if G_[k0] is None and k1 != k0 and G_.get(k1): G_.pop(k0); G_[k1].append((C, F, Mx.Translation(o1), True))
        else: G_[k0] = (G_[k0] or [])+[(C, F, Mx.Translation(o0), False)]
    REP = {}; dead = []; ext = bmesh.new(); t = 0
    for g in G_.values():
        n = len(g); keep = [0] if n < 5 else [0, n//3, 2*n//3]; keep = [i for i in keep if not g[i][3]] or [next(i for i in range(n) if not g[i][3])]; base = t+1
        for i in keep:
            t += 1; REP[t] = []
            for f in g[i][1]: f[lay] = t
        for i in range(n):
            if i in keep: continue
            q = i % len(keep); M_ = (R_ if g[i][3] else Mx.Identity(4)) @ g[i][2] @ g[keep[q]][2].inverted(); REP[base+q].append(M_); dead += g[i][0]
            for f in g[keep[q]][1]: ext.faces.new([ext.verts.new(M_ @ v.co) for v in f.verts]).material_index = f.material_index
    bmesh.ops.delete(bm, geom=dead, context='VERTS'); return REP, ext


REPS = {}


def mesh_(k):
    me = bpy.data.meshes.new(k); ex = bpy.data.meshes.new(k+'_x'); [m.materials.append(M[q]) for m in (me, ex) for q in ML]; b = SHAPES[k](); REPS[k], e = twins(b.bm); e.to_mesh(ex); e.free()
    bmesh.ops.triangulate(b.bm, faces=b.bm.faces[:]); b.bm.to_mesh(me); b.bm.free(); return me, ex


fl = bpy.data.meshes.new('fl'); fl.from_pydata([(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [], [(0, 1, 2, 3)]); fl.materials.append(plain('floor', '#5a5f60', 0, .85)); OCC = []
for i, k in enumerate(KEEP):
    me, ex = mesh_(k); SH = V((37*i, 11*i, 0)); me.transform(Mx.Translation(SH)); o = bpy.data.objects.new(k, me); scn.collection.objects.link(o); at = Mx.Translation((0, 14*i, 0)) @ S01; o.matrix_world = at @ Mx.Translation(-SH); obs.append(o); q = bpy.data.objects.new(k+'_x', ex); scn.collection.objects.link(q); q.matrix_world = at      # shifted so each tile gets its own wear

    for f in me.polygons: f.use_smooth = True
    me.set_sharp_from_angle(angle=31*D2R); me.uv_layers.new(name='uv'); bpy.context.view_layer.objects.active = o; w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 100
    with bpy.context.temp_override(object=o, active_object=o): bpy.ops.object.modifier_apply(modifier='w')


def sel_():
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]


def pick(gun):
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in obs: o.data.polygons.foreach_set('select', [(p.material_index == MI['gun']) == gun for p in o.data.polygons])
    bpy.ops.object.mode_set(mode='EDIT')


sel_(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE')
for g in (False, True): pick(g); bpy.ops.uv.smart_project(angle_limit=50*D2R, island_margin=.0005, correct_aspect=False, scale_to_bounds=False)
bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
for o in obs:                                                  # the dark core behind the plates needs little of the picture
    uv = o.data.uv_layers[0].data
    for p in o.data.polygons:
        if p.material_index == MI['gun']:
            for l in p.loop_indices: uv[l].uv = uv[l].uv*.25
for o in obs:                                                  # what is only seen from afar needs even less
    if o.name.endswith('f') and o.name != 'roof':
        for l in o.data.uv_layers[0].data: l.uv = l.uv*.2
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, margin=.0012); bpy.ops.object.mode_set(mode='OBJECT')
ar = ua = 0; out = {}
for i, (k, o) in enumerate(zip(KEEP, obs)):
    me = o.data; cn = me.corner_normals; uv = me.uv_layers[0].data; X = np.empty((len(me.loops), 8), np.float32); SH = V((37*i, 11*i, 0))
    for l in me.loops: X[l.index] = (*((me.vertices[l.vertex_index].co-SH)*.1/3), *cn[l.index].vector, *uv[l.index].uv)
    T_ = np.array([me.attributes['part'].data[p.index].value for p in me.polygons for _ in p.loop_indices]); Y = [X]
    for t, L_ in REPS[k].items():
        for M_ in L_:
            Z = X[T_ == t].copy(); A_ = np.array(M_); Z[:, :3] = Z[:, :3]@A_[:3, :3].T+A_[:3, 3]*.1/3; Z[:, 3:6] = Z[:, 3:6]@A_[:3, :3].T; Y.append(Z)
    out[k] = np.concatenate(Y); u = X[:, 6:].reshape(-1, 3, 2); e1, e2 = u[:, 1]-u[:, 0], u[:, 2]-u[:, 0]; ua += np.abs(e1[:, 0]*e2[:, 1]-e1[:, 1]*e2[:, 0]).sum()/2; ar += sum(p.area for p in me.polygons)/100
np.savez(D+'meshes.npz', **out); print('RES tris', {k: len(v)//3 for k, v in out.items()}, 'fill', round(float(ua), 2), 'px per m', round(RES*math.sqrt(ua/ar)), flush=True)
if 'count' in opt: sys.exit()
scn.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences
try: pr.compute_device_type = 'OPTIX'; pr.get_devices(); [setattr(d, 'use', d.type == 'OPTIX') for d in pr.devices]; scn.cycles.device = 'GPU'
except Exception: scn.cycles.device = 'CPU'
scn.cycles.use_denoising = False; scn.world = W_st; W_st.light_settings.distance = .6; used = [m for m in M.values()]


def bake(nm, ty, spp, ms, **kw):
    im = bpy.data.images.new(nm, RES, RES, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'
    for m in ms: n = m.node_tree.nodes.get('BAKE') or m.node_tree.nodes.new('ShaderNodeTexImage'); n.name = 'BAKE'; n.image = im; m.node_tree.nodes.active = n
    sel_(); scn.cycles.samples = spp; bpy.ops.object.bake(type=ty, margin=8, use_clear=False, **kw); Q = np.empty(RES*RES*4, np.float32); im.pixels.foreach_get(Q); np.save(D+nm+'.npy', Q.reshape(RES, RES, 4)[..., :3].astype(np.float16)); bpy.data.images.remove(im); print('RES baked', nm, flush=True)


bake('normal', 'NORMAL', 8, used)
for what, spp in (('col', 16), ('rough', 8), ('metal', 8), ('glow', 4), ('edge', 8)):      # edge = the cut corners, for the burnishing in Photoshop
    for m in used:
        nt = m.node_tree; o = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); q = nt.nodes['Principled BSDF']; e = nt.nodes.get('EM') or nt.nodes.new('ShaderNodeEmission'); e.name = 'EM'
        for l in list(e.inputs[0].links): nt.links.remove(l)
        if what == 'glow': v = float(m.name in ('cool', 'hot')); e.inputs[0].default_value = (v, v, v, 1)
        elif what == 'edge': v = float(m.name.endswith('_e')); e.inputs[0].default_value = (v, v, v, 1)
        else:
            s = q.inputs[dict(col='Base Color', rough='Roughness', metal='Metallic')[what]]
            if s.links: nt.links.new(s.links[0].from_socket, e.inputs[0])
            else: v = s.default_value; e.inputs[0].default_value = tuple(v) if what == 'col' else (v, v, v, 1)
        nt.links.new(e.outputs[0], o.inputs[0])
    bake(what, 'EMIT', spp, used)
bake('ao', 'AO', int(opt.get('ao', 64)), used)
