"""Burner, turbine, air separator, self-healing armour; gas tanks, a bottle of liquid metal, piercing rounds. Built with the zapper's kit (zt.py) and the helpers of pipes/fluid.py and bottles/bottles.py.
Items: decimetres, x along the belt, z up, base at 0. Modules: slot space x 10, front = far y end."""
import math
_b = open(os.path.join(ROOT, 'bottles/scripts/bottles.py'), encoding='utf-8').read(); exec(compile(_b.split('# ---------- modules')[0], 'bottles_head', 'exec'), globals())
pair('oran', '#b5560c', '#e07a1c', '#8d9297', .61, None, .46); pair('red', '#7c0c22', '#a81c38', '#8d9297', .61, None, .46); pair('oxy', '#a9d8e2', '#d4f0f4', '#8d9297', .66, None, .36); pair('nit', '#3d4bb0', '#6a78da', '#8d9297', .66, None, .36)
pair('nacre', '#aab0c4', '#cfcad6', '#bcd3e6', .95, .1, .34); pair('nacre2', '#bda6b2', '#d2c4ca', '#bcd3e6', .95, .1, .34); pair('nacre3', '#98b2b8', '#bfcfd2', '#bcd3e6', .95, .1, .34)
M['lmet'] = plain('lmet', '#a99fc0', 1, .06); M['fire'] = plain('hot_fire', '#fff0b8', 0, .4, 4); M['frost'] = plain('cool_frost', '#9fe8ff', 0, .4, 1.6)
GLOW = ('cool', 'hot', 'cool_water', 'cool_volt', 'hot_charge', 'hot_fire', 'cool_frost')
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


# ---------- items ----------
def tankb(m):       # a ball of gas, the square crate frame tight on it, so the ball bulges out of all six sides [picked: option C, frame tight to the ball]
    b = B(); r = 1.76; z = 1.78; c = 1.29; h = .15
    b.lathe([(r*S1(-math.pi/2+i*math.pi/12), r*C_(-math.pi/2+i*math.pi/12), m if 0 < i < 11 else m+'_e') for i in range(13)], seg=20, ax='z', c=(0, 0, z))
    for x in (-c, c):
        for y in (-c, c): b.box(x-h, x+h, y-h, y+h, 0, z+c+h, 'steel', .06)
    for q in (z-c, z+c):
        for s in (-1, 1): b.box(-c+h, c-h, s*c-h, s*c+h, q-h, q+h, 'dark', .05); b.box(s*c-h, s*c+h, -c+h, c-h, q-h, q+h, 'dark', .05)
    b.lathe([(z+r-.12, .42, 'steel_e'), (z+r+.07, .42, 'steel_e'), (z+r+.1, .62, 'green_e'), (z+r+.34, .62, 'green'), (z+r+.42, .5, 'green_e')], seg=10, ax='z'); return b


def tank(): return tankb('gun_')


def tanko(): return tankb('oxy')


def tankn(): return tankb('nit')


pair('gun_', '#4a5054', '#6c7276', '#8d9297', .62, .7, .46); ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


def botl(): return bottle(B(), 'lmet')


def amp():          # three heavy rounds in a clip, their points cast in liquid metal
    b = B(); b.box(-2.0, -1.3, -1.7, 1.7, .1, 1.35, 'dark', .1); b.box(-.35, .1, -1.75, 1.75, .02, .8, 'red', .08)
    for y in (-1.12, 0, 1.12): b.lathe([(-2.1, .46, 'copper_e'), (-1.95, .5, 'copper'), (.35, .5, 'copper_e'), (.55, .42, 'steel_e'), (.75, .42, 'lmet'), (1.35, .33, 'lmet'), (1.95, .16, 'lmet'), (2.2, .03, 'lmet')], seg=12, c=(0, y, .62))
    return b


# ---------- modules ----------
def m_burn():       # two slots wide, one deep, one high: a firebox with a round barred mouth, heat pipes over the top
    b = B(); b.hull([(x, y, z) for x in (.5, 19.5) for y in (.6, 8.4) for z in (.3, 6.4)]+[(x, y, 7.6) for x in (1.6, 18.4) for y in (1.6, 7.2)], 'dark', .4)
    for x in (.3, 18.3): b.box(x, x+1.4, .9, 8.9, .2, 7.0, 'steel', .22)
    b.lathe([(8.0, 3.65, 'dark'), (8.9, 3.65, 'oran_e'), (9.2, 3.5, 'oran'), (9.6, 3.2, 'oran_e'), (9.6, 2.75, 'gun'), (8.75, 2.6, 'fire')], seg=20, ax='y', c=(8.2, 0, 4.0))      # the round mouth [picked: option A with a round mouth]
    for q in (-1.65, -.55, .55, 1.65): h = math.sqrt(2.75**2-q*q); b.rod((8.2+q, 9.1, 4.0-h), (8.2+q, 9.1, 4.0+h), .2, 'gun', 8)
    b.bolts([(8.2+3.2*C_(k*math.pi/4+.39), 9.4, 4.0+3.2*S1(k*math.pi/4+.39)) for k in range(8)], (0, 1, 0), .24, .2)
    b.box(14.8, 18.0, 8.2, 9.3, 1.2, 6.4, 'gun', .2); b.box(15.4, 17.4, 9.2, 9.5, 2.2, 3.0, 'fire', .05); b.box(15.4, 17.4, 9.2, 9.5, 3.6, 4.4, 'fire', .05)
    for y in (2.6, 4.7, 6.8): sweep(b, bend([(2.2, y, 6.6), (2.2, y, 8.8), (17.8, y, 8.8), (17.8, y, 6.6)], 1.4, 4), .82, 'coil', 10)
    for x in (6.2, 13.0): b.box(x, x+1.1, 1.6, 7.8, 7.4, 9.85, 'steel', .15)
    return lampb(b, (16.4, 9.2, 5.5), (0, 1, 0))


def spin(t, c, ax, a):      # a part turned round an axis through c
    q = Mx.Translation(V(c)) @ Mx.Rotation(a, 4, ax) @ Mx.Translation(-V(c))
    for v in t.bm.verts: v.co = q @ v.co
    return t.bm


def m_turb():       # two slots wide, one deep, one high: a steam ball spinning over its pan drives the bladed wheels in the windowed drum (all that turns is m_turb1) [picked: second round, option A with the turbine visible in the cylinder]
    b = B(); b.box(.5, 19.5, .8, 9.2, .1, 1.3, 'dark', .3); z = 5.7
    b.lathe([(1.2, 3.7, 'steel_e'), (1.75, 4.0, 'pipe'), (2.05, 4.0, 'pipe_e'), (2.1, 3.65, 'steel_e'), (1.5, 3.5, 'black')], seg=20, ax='z', c=(6.4, 5, 0))
    for x in (.8, 10.4): b.hull([(x+a, y, q) for a in (0, 1.4) for y, q in ((1.8, 1.2), (8.2, 1.2), (6.4, 7.2), (3.6, 7.2))], 'steel', .3); b.lathe([(x-.25, 1.5, 'steel_e'), (x+1.65, 1.5, 'steel_e')], seg=14, c=(0, 5, z))
    c = (0, 5, z); ring(b, c, 'x', 3.25, 3.95, 12.4, 13.3, 'yel', 24); ring(b, c, 'x', 3.25, 3.95, 18.3, 19.2, 'steel', 24)
    b.lathe([(18.7, 3.4, 'gun'), (18.95, 3.3, 'gun'), (18.95, 1.3, 'steel_e'), (19.45, 1.1, 'steel_e')], seg=20, c=c); b.lathe([(18.3, 3.3, 'gun'), (18.31, .2, 'gun')], seg=20, c=c)
    arc = lambda a0, a1, n, r0, r1, m: [b.hull([(x, 5+r*C_(a), z+r*S1(a)) for x in (13.1, 18.5) for r in (r0, r1) for a in (a0+(a1-a0)*k/n, a0+(a1-a0)*(k+1)/n)], m, 0) for k in range(n)]
    arc(-2.62, -.52, 8, 3.3, 3.75, 'dark')      # the closed belly; above it five windows between staves
    for k in range(4): a = .16+(math.pi-.32)*k/3; b.hull([(x, 5+r*C_(a+w), z+r*S1(a+w)) for x in (13.1, 18.5) for r in (3.3, 3.85) for w in (-.075, .075)], 'steel', .08)
    b.hull([(x, y, q) for x in (13.0, 18.6) for y, q in ((2.4, 1.2), (7.6, 1.2), (6.6, 2.4), (3.4, 2.4))], 'steel', .2)
    return lampb(b, (9.0, 9.1, .75), (0, 1, 0))


def m_turb1():      # ball, nozzles, shaft and wheels, turning round the x axis at y 5, z 5.7
    b = B(); c = (6.4, 5, 5.7); O = (0, 5, 5.7); b.lathe([(6.4+2.6*S1(-1.4+i*.28), 2.6*C_(-1.4+i*.28), 'copper' if 0 < i < 10 else 'copper_e') for i in range(11)], seg=20, c=O); ring(b, c, 'x', 2.5, 2.85, -.38, .38, 'yel', 24)
    for k in range(2):
        t = B(); sweep(t, bend([(6.4, 5, 8.0), (6.4, 5, 8.85), (6.4, 6.4, 8.85)], .7, 6), .46, 'pipe', 10); t.lathe([(6.2, .46, 'steel_e'), (6.4, .7, 'steel'), (6.9, .7, 'steel_e'), (6.9, .42, 'black')], seg=10, ax='y', c=(6.4, 0, 8.85)); b.add(spin(t, c, 'X', k*math.pi+.9))
    b.rod((.7, 5, 5.7), (18.2, 5, 5.7), .55, 'steel_e', 10)
    for x0, n, m, tw in ((14.3, 14, 'copper', .42), (16.7, 14, 'steel_e', -.42)):
        b.lathe([(x0-.55, .8, 'steel_e'), (x0-.45, 1.15, 'yel'), (x0+.45, 1.15, 'yel_e'), (x0+.55, .8, 'steel_e')], seg=16, c=O)
        for k in range(n):
            a = k*math.tau/n; u = V((0, C_(a), S1(a))); w = V((0, -u.z, u.y)); b.hull([V((x0, 5, 5.7))+u*r+V((s*.55, 0, 0))+w*(s*tw*r/3+h) for r in (1.05, 3.05) for s in (-1, 1) for h in (-.06, .06)], m, 0)
    return b


def m_sep():        # full cube: two balls of different size on saddles, a heat exchanger behind, the compressor in front (its wheel is m_sep1) [picked: option C with the turbine of A]
    b = B(); b.box(.4, 19.6, .4, 19.6, .1, 1.8, 'dark', .4)
    for c, r, m in (((6.4, 6.6, 8.2), 6.0, 'nit'), ((14.4, 14.0, 6.2), 4.2, 'oxy')):
        b.lathe([(r*S1(-1.5+i*.25), r*C_(-1.5+i*.25), m if 0 < i < 11 else m+'_e') for i in range(13)], seg=18, ax='z', c=c); ring(b, c, 'z', r-.05, r+.4, -.5, .5, 'steel', 18)
        for k in range(4): a = k*math.pi/2+.785; b.hull([(c[0]+q*C_(a+w), c[1]+q*S1(a+w), z) for w in (-.12, .12) for q, z in ((r*.8, 1.6), (r*1.05, 1.6), (r*1.06, c[2]), (r*.96, c[2]))], 'steel', .18)
    b.box(12.2, 18.8, 1.2, 8.0, 1.6, 15.0, 'gun', .3); [b.box(11.9, 19.1, .9, 8.3, 3+i*1.9, 3.7+i*1.9, 'coil', .08) for i in range(6)]; b.box(11.8, 19.2, .8, 8.4, 14.6, 16, 'blue', .25)
    sweep(b, bend([(6.4, 6.6, 13.8), (6.4, 6.6, 18.4), (15.4, 4.6, 18.4), (15.4, 4.6, 15.8)], 1.8, 6), .8, 'pipe', 10); sweep(b, bend([(14.4, 14, 10.2), (14.4, 14, 13.4), (15.8, 5.6, 13.4)], 1.6, 6), .7, 'coil', 8)
    b.box(1.6, 8.4, 13.0, 18.6, 1.6, 2.9, 'steel', .25); b.lathe([(13.0, 2.6, 'steel_e'), (13.4, 3.2, 'gun'), (17.0, 3.4, 'gun'), (17.3, 3.75, 'blue'), (19.0, 3.75, 'blue_e'), (19.2, 3.3, 'steel_e'), (17.6, 3.1, 'black')], seg=18, ax='y', c=(5.0, 0, 6.2))
    sweep(b, bend([(8.0, 15.4, 6.2), (10.6, 15.4, 6.2)], 1, 3), .8, 'coil', 8); return lampb(b, (11.4, 19.4, 1.2), (0, 1, 0))


def m_sep1():       # the compressor wheel, turning round the y axis at x 5.0, z 6.2
    b = B(); b.lathe([(17.7, 1.0, 'steel'), (18.6, 1.0, 'steel_e'), (19.3, .4, 'steel_e')], seg=10, ax='y', c=(5.0, 0, 6.2))
    for k in range(9):
        a = k*math.tau/9; u = V((C_(a), 0, S1(a))); w = V((-u.z, 0, u.x)); c = V((5.0, 0, 6.2))
        b.hull([c+u*r+w*(s*h+q)+V((0, y+s*.35, 0)) for r, h, q in ((.8, .24, 0), (3.0, .56, .3)) for s in (-1, 1) for y in (18.15, 18.4)], 'steel', 0)
    return b


def m_harm():       # armour block two slots wide: one great domed pearl shield, broken once and mended: bright metal fills its cracks [picked: second round, option B]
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


ITEMS = ['tank', 'tanko', 'tankn', 'botl', 'amp', 'm_burn', 'm_turb', 'm_turb1', 'm_sep', 'm_sep1', 'm_harm']
SMALL = ('tank', 'tanko', 'tankn', 'botl', 'amp')
FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
