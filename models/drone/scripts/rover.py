"""The ground drone in the game: look C of walker.py (user's pick, Dec 25), cut into the pieces the game moves, with a simpler set (names ending in f) for far away.
rbody; rarm (right front, left back when turned round) and rarmb (right back, left front), hinge at 0; rwheel (axle along x, its hub outward along +x). Baked by drone_bake.py with designs=rover.py looks=R."""
_w = open(os.path.join(ROOT, 'drone/scripts/walker.py'), encoding='utf-8').read(); exec(compile(_w.split("LOOKS = opt.get('looks'")[0], 'walker_head', 'exec'), globals())


def wheel(n, tread):
    b = B(); t = bmesh.new(); prof = [(-.85, 1.5, 'gun'), (-.85, 2.1, 'black'), (-.55, 2.38, 'black'), (.55, 2.38, 'black'), (.85, 2.1, 'black'), (.85, 1.5, 'gun'), (.25, 1.4, 'steel_e'), (-.25, 1.4, 'steel_e')]
    R = [[t.verts.new((a, r*C_(q), r*S1(q))) for q in ((k+.5)*math.tau/n for k in range(n))] for a, r, _ in prof]
    for j in range(8):
        for i in range(n): t.faces.new((R[j][i], R[j][(i+1) % n], R[(j+1) % 8][(i+1) % n], R[(j+1) % 8][i])).material_index = MI[prof[j][2]]
    bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t)
    for k in range(tread):
        a = k*math.tau/tread; q = B(); q.hull([(x, w, z) for x, w in ((-.8, -.3), (-.8, .06), (0, .3), (0, -.06), (.8, -.3), (.8, .06)) for z in (2.2, 2.46)], 'gun', 0); at(b, q, a/D2R, ax='X')
    for k in range(6 if tread else 3): a = k*math.tau/(6 if tread else 3); u = V((0, C_(a), S1(a))); strut(b, u*.4, u*1.5, .34, .4, 'steel', .05 if tread else 0)
    _L(b, [(-.5, .5, 'steel_e'), (.75, .72, 'steel'), (.95, .5, 'green_e'), (1.05, .2, 'gun')], seg=24 if tread else 8, ax='x'); return b


def armb():
    b = c_arm(); bmesh.ops.transform(b.bm, matrix=Mx.Scale(-1, 4, (0, 1, 0)), verts=b.bm.verts); bmesh.ops.reverse_faces(b.bm, faces=b.bm.faces); return b


def thin(o, k):       # far away: fewer triangles
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = k; m.use_collapse_triangulate = True; bpy.context.view_layer.objects.active = o
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me; return shade(o, 40)


LOOKS = opt.get('looks', 'R').split(','); FN = dict(rbody=c_body, rarm=c_arm, rarmb=armb, rwheel=lambda: wheel(32, 16)); ITEMS = [*FN, 'rbodyf', 'rarmf', 'rarmbf', 'rwheelf']
for i_ in FN: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN[i_]); RIG[i_] = lambda a, b, t: None
for i_, f_, k_ in (('rbodyf', c_body, .16), ('rarmf', c_arm, .15), ('rarmbf', armb, .15)): CON[i_] = (lambda f, k: lambda: thin(shade(part('m', f())), k))(f_, k_); RIG[i_] = lambda a, b, t: None
CON['rwheelf'] = lambda: shade(part('m', wheel(14, 0))); RIG['rwheelf'] = lambda a, b, t: None
