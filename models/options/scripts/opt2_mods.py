"""Second round of looks for the steam turbine and the healing armour (all three of the first round were turned down on Dec 24). For the model picker."""
import math
_g = open(os.path.join(ROOT, 'gases/scripts/gases.py'), encoding='utf-8').read(); exec(compile(_g.split("ITEMS = [")[0], 'gases_head', 'exec'), globals())


def spin(t, c, ax, a):      # a part turned round an axis through c
    q = Mx.Translation(V(c)) @ Mx.Rotation(a, 4, ax) @ Mx.Translation(-V(c))
    for v in t.bm.verts: v.co = q @ v.co
    return t.bm


# ---------- steam turbine, 2 x 1 x 1 ----------
def turb2_A():      # a steam ball with two bent nozzles, spinning between two posts over its boiler pan
    b = B(); b.box(.5, 19.5, .8, 9.2, .1, 1.5, 'dark', .3); c = (7.4, 5, 5.7)
    b.lathe([(1.4, 3.6, 'steel_e'), (2.0, 4.0, 'pipe'), (2.6, 4.0, 'pipe_e'), (2.7, 3.4, 'black')], seg=20, ax='z', c=(7.4, 5, 0))
    b.lathe([(7.4+3.0*S1(-1.4+i*.28), 3.0*C_(-1.4+i*.28), 'copper' if 0 < i < 10 else 'copper_e') for i in range(11)], seg=20, c=(0, 5, 5.7)); ring(b, (7.4, 5, 5.7), 'x', 2.9, 3.3, -.4, .4, 'yel')
    for k in range(2):
        t = B(); sweep(t, bend([(7.4, 5, 8.4), (7.4, 5, 9.4), (7.4, 7.2, 9.4)], .8, 6), .55, 'pipe', 10); t.lathe([(7.0, .55, 'steel_e'), (7.3, .85, 'steel'), (7.9, .85, 'steel_e'), (7.9, .5, 'black')], seg=10, ax='y', c=(7.4, 0, 9.4)); b.add(spin(t, c, 'X', k*math.pi+.9))
    for x in (1.2, 12.0): b.hull([(x+a, y, z) for a in (0, 1.5) for y, z in ((1.8, 1.4), (8.2, 1.4), (6.4, 7.2), (3.6, 7.2))], 'steel', .3); b.lathe([(x-.3, 1.5, 'steel_e'), (x+1.8, 1.5, 'steel_e')], seg=14, c=(0, 5, 5.7))
    b.rod((1.0, 5, 5.7), (15.4, 5, 5.7), .6, 'steel_e', 10); b.lathe([(14.6, 2.6, 'steel_e'), (15.0, 3.3, 'yel'), (15.6, 3.3, 'yel_e'), (15.7, 3.1, 'dark'), (18.7, 3.1, 'steel_e'), (19.2, 2.4, 'steel')], seg=20, c=(0, 5, 5.0)); return lampb(b, (17, 9.1, .8), (0, 1, 0))


def turb2_B():      # a big cupped wheel standing upright in a slot, steam blown at its cups from the side; the generator lies behind
    b = B(); b.box(.5, 19.5, .8, 9.2, .1, 1.4, 'dark', .3); c = V((6.0, 6.0, 5.3)); ring(b, c, 'y', 2.7, 3.2, -.5, .5, 'steel', 24); b.lathe([(4.9, 1.0, 'steel_e'), (7.3, 1.0, 'steel_e'), (7.6, .6, 'yel_e')], seg=12, ax='y', c=(6.0, 0, 5.3))
    for k in range(5): a = k*math.tau/5; b.rod(c, c+V((2.9*C_(a), 0, 2.9*S1(a))), .34, 'steel', 8)
    for k in range(14):
        a = k*math.tau/14; t = B(); t.hull([(6.0+x, 6.0+y, 5.3+z) for x, z in ((3.1, -.5), (4.4, -.65), (4.5, .1), (3.1, .1)) for y in (-.95, .95)], 'copper', .12); b.add(spin(t, c, 'Y', a))
    for s in (3.2, 8.0): b.hull([(x, y, z) for y in (s, s+.8) for x, z in ((1.6, 1.3), (10.4, 1.3), (8.0, 5.6), (4.0, 5.6))], 'yel' if s > 5 else 'steel', .22)
    sweep(b, bend([(19.0, 7.6, 1.2), (19.0, 7.6, 8.8), (12.4, 6.0, 8.8), (10.6, 6.0, 7.4)], 1.4, 6), .75, 'pipe', 12); b.lathe([(12.0, 3.0, 'steel_e'), (12.4, 3.4, 'dark'), (17.2, 3.4, 'steel_e'), (17.7, 2.6, 'steel')], seg=20, c=(0, 4.4, 4.8)); ring(b, (14.8, 4.4, 4.8), 'x', 3.3, 3.7, -.5, .5, 'yel')
    b.rod((9.0, 4.4, 4.8), (12.2, 4.4, 4.8), .7, 'steel_e', 10); b.box(8.4, 10.0, 3.4, 5.4, 1.3, 6.2, 'gun', .2); return lampb(b, (14.8, 9.1, .8), (0, 1, 0))


def turb2_C():      # a cone of blades in an open cage of ribs: narrow where the steam comes in, wide where it leaves
    b = B(); b.box(.5, 19.5, 1.2, 8.8, .1, 1.3, 'dark', .3); z = 5.3; b.lathe([(1.6, .8, 'steel_e'), (3.0, 1.0, 'steel'), (17.0, 1.9, 'steel_e'), (18.2, .9, 'steel_e')], seg=16, c=(0, 5, z))
    for i in range(9):
        x = 4.0+i*1.55; r = 1.9+i*.24
        for k in range(12):
            a = k*math.tau/12+i*.2; u = V((0, C_(a), S1(a))); w = V((0, -S1(a), C_(a))); b.hull([V((x+s*.34, 5, z))+u*q+w*(s*.24+h) for s in (-1, 1) for q in (.9, r) for h in (-.05, .05)], 'steel_e' if i % 2 else 'copper', 0)
    for k in range(8): a = k*math.pi/4+.39; b.hull([V((x, 5, z))+V((0, C_(a+w), S1(a+w)))*q for w in (-.07, .07) for x, r in ((2.6, 2.0), (18.0, 4.1)) for q in (r+.15, r+.6)], 'dark', .08)
    for x, r, m in ((2.4, 2.1, 'steel'), (9.8, 3.15, 'yel'), (17.6, 4.15, 'steel')): ring(b, (0, 5, z), 'x', r, r+.5, x, x+.9, m, 24)
    b.lathe([(.4, .9, 'steel_e'), (.6, 1.3, 'pipe'), (1.8, 1.3, 'pipe_e'), (2.6, 2.2, 'pipe')], seg=16, c=(0, 5, z))
    for x in (2.2, 16.6): b.hull([(x+a, y, q) for a in (0, 1.6) for y, q in ((2.0, 1.2), (8.0, 1.2), (6.4, 2.6), (3.6, 2.6))], 'steel', .2)
    return lampb(b, (10, 8.7, .75), (0, 1, 0))


# ---------- healing armour, 2 x 1 x 1 ----------
def harm2_A():      # a steel honeycomb, liquid metal standing in every cell
    b = B(); b.box(.4, 19.6, .8, 6.4, .2, 9.8, 'dark', .35); b.box(1.2, 18.8, 6.0, 7.5, 1.0, 9.0, 'steel', .1); R = 1.72
    for i in range(7):
        for j in range(3 if i % 2 == 0 else 2):
            x = 2.2+i*2.6; z = 2.0+j*3.0+(1.5 if i % 2 else 0); t = bmesh.new(); L_ = [[t.verts.new((x+r*C_(k*math.pi/3), y, z+r*S1(k*math.pi/3))) for k in range(6)] for r, y in ((R, 6.2), (R, 8.9), (R-.12, 9.05), (R-.34, 9.05), (R-.46, 8.9), (R-.46, 6.2))]
            for q, (p, o) in enumerate(zip(L_, L_[1:])):
                for k in range(6): t.faces.new((p[k], p[(k+1) % 6], o[(k+1) % 6], o[k])).material_index = MI['steel_e' if q in (1, 2, 3) else 'steel' if q == 0 else 'gun']
            bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t); b.lathe([(8.1, 1.3, 'lmet'), (8.5, 1.12, 'lmet'), (8.85, .8, 'lmet'), (9.02, .4, 'lmet'), (9.06, .05, 'lmet')], seg=18, ax='y', c=(x, 0, z))
    for i in (1, 3, 5): x = 2.2+i*2.6; [b.box(x-1.0, x+1.0, 6.4, 8.8, z, z+.9, 'dark', .15) for z in (.5, 8.55)]
    for x in (.2, 18.5): b.box(x, x+1.3, .5, 9.6, .1, 9.9, 'red', .25)
    return b.bolts([(x, 9.6, z) for x in (.85, 19.15) for z in (1.6, 5, 8.4)], (0, 1, 0), .32, .25)


def harm2_B():      # one great domed pearl shield, broken once and mended: bright metal fills its cracks
    b = B(); b.box(.4, 19.6, .8, 4.6, .2, 9.8, 'dark', .35); rr = random.Random(12); P_ = [(2.6, 2.4), (3.4, 7.4), (7.4, 4.6), (8.2, 8.6), (9.6, 1.4), (12.2, 5.8), (15.0, 1.8), (16.0, 7.8), (18.2, 4.4)]
    f = lambda x, z: 5.0+3.6*math.sqrt(max(0, 1-((x-10)/10.4)**2))*math.sqrt(max(0, 1-((z-5)/6.2)**2))
    def shard(poly, d, m, skirt=0):     # a flat outline, cut into small squares, laid on the dome
        t = bmesh.new(); t.faces.new([t.verts.new((x, 0, z)) for x, z in poly])
        for n, lo, k, st in ((V((1, 0, 0)), 1.2, 16, 1.1), (V((0, 0, 1)), .7, 8, 1.0)):
            for i in range(1, k): bmesh.ops.bisect_plane(t, geom=t.verts[:]+t.edges[:]+t.faces[:], dist=.001, plane_co=n*(lo+i*st), plane_no=n)
        rim = [e for e in t.edges if e.is_boundary]
        for v in t.verts: v.co.y = f(v.co.x, v.co.z)+d
        for q in t.faces: q.material_index = MI[m]
        if skirt:
            r = bmesh.ops.extrude_edge_only(t, edges=rim)
            for g in r['geom']:
                if isinstance(g, bmesh.types.BMVert): g.co.y -= skirt
                elif isinstance(g, bmesh.types.BMFace): g.material_index = MI[m+'_e']
        bmesh.ops.recalc_face_normals(t, faces=t.faces)
        if sum(p.normal.y for p in t.faces) < 0: bmesh.ops.reverse_faces(t, faces=t.faces)
        b.add(t)
    box = [(1.2, .7), (18.8, .7), (18.8, 9.3), (1.2, 9.3)]; shard(box, 0, 'lmet')
    for n, (px, pz) in enumerate(P_):
        Q = box
        for k, (qx, qz) in enumerate(P_):
            if k == n: continue
            nx, nz = qx-px, qz-pz; L = math.hypot(nx, nz); nx /= L; nz /= L; h = nx*(px+qx)/2+nz*(pz+qz)/2-.17; o = []
            for (ax, az), (cx, cz) in zip(Q, Q[1:]+Q[:1]):
                da, dc = nx*ax+nz*az-h, nx*cx+nz*cz-h
                if da <= 0: o.append((ax, az))
                if da*dc < 0: w = da/(da-dc); o.append((ax+(cx-ax)*w, az+(cz-az)*w))
            Q = o
        shard(Q, .3, ('nacre', 'nacre2', 'nacre3')[n % 3], 1.8)
    for z in (.1, 8.8): b.box(.4, 19.6, 3.8, 6.0, z, z+1.1, 'red', .25)
    for x in (.3, 18.4): b.box(x, x+1.3, 3.4, 6.6, .2, 9.8, 'steel', .28)
    return b.bolts([(x, 6.6, z) for x in (.95, 19.05) for z in (1.6, 8.4)], (0, 1, 0), .36, .28)


def harm2_C():      # heavy slanted blades one over another, a bright vein of metal lying in each gap, fed from a trough on top
    b = B(); b.box(.4, 19.6, .8, 4.4, .2, 9.4, 'dark', .35); b.box(1.6, 18.4, 4.2, 5.6, .8, 8.6, 'gun', .1)
    for i in range(4): z = .45+i*2.1; b.hull([(x, y, z+q) for x in (1.5, 18.5) for y, q in ((4.6, 1.5), (4.6, 2.3), (8.5, .0), (9.2, .35), (9.0, .9))], 'steel', .14)
    for i in range(3): z = 2.35+i*2.1; b.lathe([(1.6, .62, 'lmet'), (18.4, .62, 'lmet')], seg=14, c=(0, 7.6, z))
    b.hull([(x, y, z) for x in (.8, 19.2) for y, z in ((1.6, 9.8), (6.6, 9.8), (6.0, 8.6), (2.2, 8.6))], 'steel', .2); b.box(1.8, 18.2, 2.6, 5.8, 9.6, 9.9, 'lmet', .06)
    for x in (.2, 18.3): b.hull([(x+a, y, z) for a in (0, 1.5) for y, z in ((.6, .1), (9.6, .1), (9.6, 1.6), (7.0, 9.9), (.6, 9.9))], 'red', .25)
    return b.bolts([(x, 9.6, 1.0) for x in (.95, 19.05)], (0, 1, 0), .32, .25)


ITEMS = [k+'_'+s for k in ('turb2', 'harm2') for s in 'ABC']; FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
SMALL = ()
