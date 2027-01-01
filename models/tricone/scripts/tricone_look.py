"""Pictures of the three tricone looks. extra=.../tricone_look.py out=folder [do=check,close,mod,frame,roll] [k=ABC] [spp=] [px=]"""
import time; from mathutils.bvhtree import BVHTree
for c in list(TG.values())+[WL, FX, VM, ST]+list(COLS.values()): c.hide_render = True
O_ = opt['out']; os.makedirs(O_, exist_ok=True); DO = opt.get('do', 'check,close').split(','); KS = opt.get('k', 'ABC'); GL = os.path.join(ROOT, 'modules/glb/'); MS = {}; SH = {}
def mesh(n, b): me = bpy.data.meshes.new(n); [me.materials.append(M[q]) for q in ML]; b.bm.to_mesh(me); b.bm.free(); [setattr(f, 'use_smooth', True) for f in me.polygons]; me.set_sharp_from_angle(angle=38*D2R); return round_(me) if n[0] == 'B' else me
def round_(me):      # the buttons are round: no crisp edges within them
    E = {}
    for p in me.polygons:
        for e in p.edge_keys: E.setdefault(e, []).append(p.material_index == MI['carb'])
    at = me.attributes['sharp_edge'].data
    for e in me.edges:
        if all(E[tuple(sorted(e.vertices))]) and len(E[tuple(sorted(e.vertices))]) > 1: at[e.index].value = False
    return me
for n, f in FN.items():
    if n[0] in KS: MS[n] = mesh(n, f())
tri = lambda me: sum(len(p.vertices)-2 for p in me.polygons)
for k in KS: o = LOOK[k]; print('RES', k, 'tris', {n: tri(MS[n]) for n in MS if n[0] == k}, 'all', sum(tri(MS[n]) for n in MS if n[0] == k), 'reach', round(o['G'], 2), 'height', round(o['H'], 2), flush=True)
ROLL = -1.5      # turns of a cone for one turn of the bit; minus: a cone rolls back over the rock while its leg goes forward (speed at the foot = 0)
if 'check' in DO:      # do the cones, the legs and each other touch while they roll?
    for k in KS:
        tr = lambda me, X: BVHTree.FromPolygons([X @ v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons]); bd = tr(MS[k+'_b'], Mx()); cc, cb = {}, {}; rmax = zmin = 0
        for s in range(12):
            T = [tr(MS[f'{k}_c{i}'], cone_mx(k, i, s*.37)) for i in range(3)]
            for i in range(3):
                j = (i+1) % 3; cc[(i, j)] = max(cc.get((i, j), 0), len(T[i].overlap(T[j]))); cb[i] = max(cb.get(i, 0), len(T[i].overlap(bd)))
                vs = [cone_mx(k, i, s*.37) @ v.co for v in MS[f'{k}_c{i}'].vertices]; rmax = max(rmax, max(math.hypot(v.x, v.y) for v in vs)); zmin = min(zmin, min(v.z for v in vs))
        for i in range(3):      # which row reaches into which neighbour
            for s, n in LOOK[k]['rows'][i]:
                for j in (1, 2):
                    I = cone_mx(k, (i+j) % 3).inverted() @ cone_mx(k, i); rt = core(s)+hi(k, s)+.02; worst = 9; at = 0
                    for ds in (-.3, 0, .3):
                        for a in range(0, 360, 3):
                            p = I @ V((rt*C_(a), rt*S1(a), s+ds)); d = math.hypot(p.x, p.y)
                            for s2, n2 in LOOK[k]['rows'][(i+j) % 3]:
                                R2 = core(s2)+hi(k, s2)
                                if abs(p.z-s2) < .33 and d-R2 < worst: worst = d-R2; at = s2
                    if worst < 0 and n > 1: print('RES  clash', k, f'cone {i} row {s} with cone {(i+j)%3} row {at}: {worst:.2f}')
        rb = max(math.hypot(v.co.x, v.co.y) for v in MS[k+'_b'].vertices); print('RES', k, 'cone/cone', cc, 'cone/body', cb, 'reach', round(rmax, 2), round(rb, 2), 'low', round(zmin, 2), flush=True)
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 24)); scn.cycles.use_denoising = True; scn.cycles.max_bounces = 4; scn.render.threads_mode = 'FIXED'; scn.render.threads = int(opt.get('thr', 4)); scn.render.use_persistent_data = True; scn.render.use_compositing = False
scn.world = W_st; LT = coll('tl'); lamp(LT, 'front', 'SUN', (-1, -8, .5), (0, 0, 0), 1.1, .3, (1, .97, .92)); lamp(LT, 'key', 'SUN', (-5, -7, 9), (0, 0, 0), 3.2, .06, (1, .95, .86)); lamp(LT, 'low', 'SUN', (-6, -7, -3), (0, 0, 0), 1.6, .3, (.85, .9, 1)); lamp(LT, 'rim', 'SUN', (7, 5, 3), (0, 0, 0), 2.2, .1, (.8, .88, 1))
def aim(eye, at, sc=None, lens=50): cam.location = eye; cam.rotation_euler = (V(at)-V(eye)).to_track_quat('-Z', 'Y').to_euler(); cd.type = 'ORTHO' if sc else 'PERSP'; cd.lens = lens; cd.ortho_scale = sc or 1; cd.sensor_fit = 'AUTO'
def bit(k, c, X):      # X: metres, the bit's foot in the world
    obs = []
    for n in ('b', 'c0', 'c1', 'c2'): o = bpy.data.objects.new(k+n, MS[f'{k}_{n}']); c.objects.link(o); obs.append(o)
    def pose(a):
        for o, n in zip(obs, range(-1, 3)): o.matrix_world = X @ Mx.Rotation(a, 4, 'Z') @ Mx.Scale(.1, 4) @ (Mx() if n < 0 else cone_mx(k, n, a*ROLL))
    pose(.35); return pose
def size(w, h=None): scn.render.resolution_x = w; scn.render.resolution_y = h or w
PX = int(opt.get('px', 560))
def housing(c, loc):      # the drill as it is in the game, without its screw
    e = glb(GL+'drillB.glb', c, loc, 0)
    for o in c.objects:
        if o.type == 'MESH' and 'drillB' in o.name:
            t = bmesh.new(); t.from_mesh(o.data); w = o.matrix_world; [v.select_set(False) for v in t.verts]; seen = set(); pos = {}
            for v in t.verts: pos.setdefault(tuple(round(x, 4) for x in v.co), []).append(v)
            for v in list(t.verts):
                if v in seen: continue
                st = [v]; seen.add(v); g = []
                while st:
                    a = st.pop(); g.append(a)
                    for b in [e_.other_vert(a) for e_ in a.link_edges]+pos[tuple(round(x, 4) for x in a.co)]:
                        if b not in seen: seen.add(b); st.append(b)
                u = {tuple(round(x, 4) for x in q.co) for q in g}
                if len(u) in (81, 24): [q.select_set(True) for q in g]
            bmesh.ops.delete(t, geom=[v for v in t.verts if v.select], context='VERTS'); t.to_mesh(o.data); t.free()
    return e
for k in KS:
    H = LOOK[k]['H']*.1
    if 'close' in DO or 'roll' in DO:
        c = coll('cl'+k); pose = bit(k, c, Mx()); aim((-3.2, -4.6, -3.6), (0, 0, .36), 1.32); scn.render.film_transparent = True; scn.render.image_settings.color_mode = 'RGBA'; size(PX)
        if 'close' in DO: rend(f'{O_}/{k}_close.png')
        if 'roll' in DO:
            for q in range(int(opt.get('part', 0)), int(opt.get('n', 48)), int(opt.get('parts', 1))): pose(-q/int(opt.get('n', 48))*math.tau+.35); rend(f'{O_}/roll/{k}_{q:02d}.png')
        c.hide_render = True
    if 'mod' in DO:
        c = coll('mo'+k); housing(c, (0, 0, 0)); bit(k, c, Mx.Translation((1, -1, .78-H))); scn.render.film_transparent = True; size(PX); aim((1-1.6, -1-7, -2.3), (1, -1, .46), 2.3); rend(f'{O_}/{k}_mod.png'); c.hide_render = True
if 'frame' in DO:      # the whole drill on its legs over a crystal, the bit run out
    _s = open(os.path.join(ROOT, 'stilts/scripts/stilts.py'), encoding='utf-8').read(); exec(compile('def taper'+_s.split('def taper')[1].split("CON['stilts']")[0], 'stilts', 'exec'), globals())
    FL = coll('fl'); me = bpy.data.meshes.new('g'); me.from_pydata([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [], [(0, 1, 2, 3)]); me.materials.append(plain('floor', '#3c3a37', 0, .9)); FL.objects.link(bpy.data.objects.new('g', me))
    SM = {n: mesh('S'+n, SHAPES[n]()) for n in ('leg', 'hatch', 't1', 't2', 't3')}
    def put(c, n, x, y, z, sx=1, sy=1): o = bpy.data.objects.new(n, SM[n]); c.objects.link(o); o.matrix_world = Mx.Translation((x, y, z)) @ Mx.Diagonal((.1*sx, .1*sy, .1, 1))
    for x, sx in ((0, 1), (2, -1)):
        for y, sy in ((0, 1), (2, -1)): put(FL, 'leg', x, y, 0, sx, sy)
    put(FL, 'hatch', 0, 0, 3); glb(GL+'frameD.glb', FL, (0, 2, 3), 0); housing(FL, (0, 2, 3))
    for a, d, r, q in ((0, 0, .75, 3), (2.2, .75, .5, 8), (4.1, .8, .42, 5)): rock(FL, (1+d*math.cos(a), 1+d*math.sin(a), .1), r, q, ore, 22, (1, 1, 1.1))
    scn.render.film_transparent = False; lamp(FL, 'fill', 'AREA', (-4, -5, .8), (1, 1, 1.6), 260, 2, (.9, .94, 1))
    for k in KS:
        H = LOOK[k]['H']*.1; c = coll('fr'+k); top = 3.78; z = .72; e = top-z-H; bit(k, c, Mx.Translation((1, 1, z)))
        for j in range(1, 4): put(c, f't{j}', 1, 1, top-.72-(e)*j/4)
        aim((-1.1, -7.4, 1.0), (1, 1, 2.3), None, 43); cd.sensor_fit = 'VERTICAL'; size(PX); rend(f'{O_}/{k}_frame.png'); c.hide_render = True
if 'old' in DO: c = coll('old'); glb(GL+'drillB.glb', c, (0, 0, 0), 0); scn.render.film_transparent = True; size(PX); aim((1-1.6, -1-7, -2.3), (1, -1, .46), 2.3); rend(f'{O_}/old_mod.png')      # the drill of today, to compare
print('RES done', time.process_time())
