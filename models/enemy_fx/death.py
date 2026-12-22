"""blender -b --factory-startup --python death.py -- <folder with the game GLBs> <output folder>
Keys the death of every enemy on its own rig (deaths.blend), models the puddle each one leaves and the droplets it throws,
and packs everything for the game (enemy_deaths.json + enemy_deaths.bin). Puddles are metaballs laid along the fallen body, so each fits its own fall."""
import bpy, sys, os, json, math, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
from deathsim import *
from mathutils import Matrix, Vector
src, out = sys.argv[sys.argv.index('--')+1:][:2]; os.makedirs(out, exist_ok=True); scn = bpy.context.scene; scn.render.fps = FPS
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def metal():
    m = bpy.data.materials.new('LiquidMetal'); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (.09, .09, .11, 1); b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = .055; return m
MET = metal(); BIN = bytearray(); HEAD = {'anim': {}, 'mesh': {}}
def pack_mesh(o, nm):
    """Same 20-byte corner as the enemies: position + material, normal, bones, weights. Game axes."""
    me = o.data; me.calc_loop_triangles(); P = A([v.co[:] for v in me.vertices]); N = A([v.normal[:] for v in me.vertices]); mx = np.abs(P).max()*1.02; T = A([t.vertices[:] for t in me.loop_triangles], '<u2')
    V = np.zeros(len(P), dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('j', 'u1', 4), ('w', 'u1', 4)]); g = lambda q: np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1)
    V['p'][:, :3] = np.round(g(P)*32767/mx); V['n'][:, :3] = np.round(g(N)*127); V['w'][:, 0] = 255; a = len(BIN); BIN.extend(V.tobytes()); BIN.extend(b'\0'*(-len(BIN) % 4)); b = len(BIN); BIN.extend(T.tobytes()); BIN.extend(b'\0'*(-len(BIN) % 4))
    HEAD['mesh'][nm] = dict(scale=float(mx), v=a, nv=len(P), i=b, ni=int(T.size)); print('MESH', nm, len(T), 'tris', P.min(0).round(2), P.max(0).round(2))
def balls(nm, pts, res, tris, flat, cut=True, at=(0, 0, 0)):
    mb = bpy.data.metaballs.new(nm); mb.resolution = mb.render_resolution = res; mb.threshold = .35; o = bpy.data.objects.new(nm, mb); scn.collection.objects.link(o)
    for p, r in pts: e = mb.elements.new(type='BALL'); e.co = p; e.radius = r*1.7; e.stiffness = 2
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); q = bpy.data.objects.new(nm, me); scn.collection.objects.link(q)
    for x in bpy.context.selected_objects: x.select_set(False)
    q.select_set(True); bpy.context.view_layer.objects.active = q
    if cut:                                          # only the part above the ground, pressed into a film with a round lip
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.bisect(plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); bpy.ops.object.mode_set(mode='OBJECT')
        H = max(v.co.z for v in me.vertices)
        for v in me.vertices: v.co.z = flat*(1-(1-min(1, v.co.z/H*1.6))**2.2)
    n = sum(len(p.vertices)-2 for p in me.polygons)
    if n > tris: d = q.modifiers.new('d', 'DECIMATE'); d.ratio = tris/n; bpy.ops.object.modifier_apply(modifier='d')
    q.data.materials.append(MET); q.data.polygons.foreach_set('use_smooth', [True]*len(q.data.polygons)); q.data.update(); q.location = at; return q
off = 0
for kind in KIND:
    names, H = glb_rest(f'{src}/{kind}.glb'); K, C, idx, X, R, B, G = bake(kind, names, H); F = len(X)
    HEAD['anim'][kind] = dict(F=F, nb=len(names), b=len(BIN), T=K['T'], melt=K['melt'], ground=K['g'], hits=hits(K, idx, X, R)); BIN.extend(G.astype('<f2').tobytes())
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{src}/{kind}.glb'); new = [o for o in bpy.data.objects if o not in old]; arm = next(o for o in new if o.type == 'ARMATURE'); co = bpy.data.collections.new('Death_'+kind); scn.collection.children.link(co)
    for o in new:
        for c in o.users_collection: c.objects.unlink(o)
        co.objects.link(o)
        if o.type == 'MESH' and 'LOD0' not in o.name and (not o.parent or 'LOD0' not in o.parent.name): o.hide_render = True; o.hide_set(True)
    arm.animation_data_create(); act = bpy.data.actions.new(kind.capitalize()+'_Death'); arm.animation_data.action = act; W = arm.matrix_world.to_3x3().to_4x4(); Wi = W.inverted()
    for pb in arm.pose.bones: pb.rotation_mode = 'QUATERNION'
    order = [b.name for b in arm.data.bones]
    for f in range(0, F, 2):                           # the rig carries the same poses for looking at and changing in Blender
        full = {n: Wi@Matrix([*[list(r) for r in B[f, names.index(n)]], [0, 0, 0, 1]])@W@arm.data.bones[n].matrix_local for n in order}
        for n in order:
            pb = arm.pose.bones[n]; b = arm.data.bones[n]; L = b.matrix_local if not b.parent else b.parent.matrix_local.inverted()@b.matrix_local; pm = full[b.parent.name] if b.parent else Matrix(); pb.matrix_basis = L.inverted()@(pm.inverted()@full[n] if b.parent else full[n])
            for ch in ('location', 'rotation_quaternion', 'scale'): pb.keyframe_insert(ch, frame=f+1)
    arm.location.x = off
    # the puddle: where the body ended up
    rng = np.random.RandomState(7); pts = []; sz = dict(stalker=1.7, wraith=1.7, colossus=.86, fabricator=.95)[kind]; last = X[-1]; r0 = dict(stalker=.30, wraith=.30, colossus=.42, fabricator=.42)[kind]
    for c, ix in idx.items():
        for a, b in zip(ix, ix[1:]):
            for u in np.linspace(0, 1, 3 if len(ix) > 2 else 2):
                p = last[a]*(1-u)+last[b]*u; r = max(r0*.55, (R[a]*(1-u)+R[b]*u)*sz); q = p[:2]+rng.normal(0, r*.18, 2); pts.append(((q[0], q[1], 0), r*rng.uniform(.85, 1.25)))
    if kind == 'fabricator':
        for i in range(26): a = i/26*6.283; d = rng.uniform(2.5, 3.3); pts.append(((d*math.cos(a), d*math.sin(a), 0), rng.uniform(.7, 1.05)))
        pts += [((x, y, 0), 1.5) for x in (-1.3, 0, 1.3) for y in (-1.3, 0, 1.3)]
    P2 = A([p[0][:2] for p in pts]); c0 = P2.mean(0); ext = np.linalg.norm(P2-c0, axis=1).max()
    for i in range(16): a = rng.uniform(0, 6.283); d = ext*rng.uniform(.55, 1.15); pts.append(((c0[0]+d*math.cos(a), c0[1]+d*math.sin(a), 0), r0*rng.uniform(.22, .5)))
    o = balls('puddle_'+kind, pts, dict(stalker=.035, wraith=.04, colossus=.09, fabricator=.13)[kind], dict(stalker=900, wraith=1000, colossus=1500, fabricator=2000)[kind], dict(stalker=.045, wraith=.05, colossus=.12, fabricator=.16)[kind], at=(off, 9, 0)); pack_mesh(o, 'puddle_'+kind); off += 9
# droplets thrown by a splash: a bead, a pulled drop, a twisted string
DR = [[((0, 0, 0), .8), ((.25, .1, .1), .55)], [((0, 0, 0), .72), ((.5, 0, .05), .48), ((.92, 0, .12), .28), ((1.2, 0, .2), .16)], [((-.75, 0, .1), .42), ((-.3, .15, 0), .34), ((.1, .05, -.1), .26), ((.5, -.1, 0), .38), ((.95, -.05, .15), .3)]]
for i, d in enumerate(DR): pack_mesh(balls(f'drop{i}', d, .12, 150, 0, cut=False, at=(i*3, 14, 0)), f'drop{i}')
json.dump(HEAD, open(out+'/enemy_deaths.json', 'w')); open(out+'/enemy_deaths.bin', 'wb').write(BIN); scn.frame_start, scn.frame_end = 1, 146; bpy.ops.wm.save_as_mainfile(filepath=out+'/deaths.blend', compress=True); print('DONE', len(BIN)//1024, 'KB')
