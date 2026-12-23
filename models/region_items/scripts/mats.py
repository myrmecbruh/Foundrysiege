"""Steel, the six region materials and the parts made from them, as belt items. Built with the zapper's kit (zt.py) and the helpers of belt_items/items.py.
Item space in decimetres: belt runs along +X, Z up, base at z=0, everything inside about 4.6 x 4.6."""
import math
C_, S1 = math.cos, math.sin
_src = open(os.path.join(ROOT, 'belt_items/scripts/items.py'), encoding='utf-8').read().split('# ---------- iron plate')[0]; exec(compile(_src, 'items_head', 'exec'), globals())


def pair(k, c, e, steel, chip, metal, rough, erough=None): M[k] = wear('mt_'+k, c, steel=steel, chip=chip, metal=metal, rough=rough); M[k+'_e'] = wear('mt_'+k+'_e', e, steel=steel, chip=chip-.06, metal=metal, rough=erough or rough)


pair('sap', '#ea8014', '#f59a2a', '#ffc052', .95, 0, .20)
pair('nacre', '#aab0c4', '#cfcad6', '#bcd3e6', .95, .1, .34); pair('nacre2', '#bda6b2', '#d2c4ca', '#bcd3e6', .95, .1, .34); pair('nacre3', '#98b2b8', '#bfcfd2', '#bcd3e6', .95, .1, .34)
pair('quartz', '#8fdccb', '#d2f7ec', '#c4f2e6', .95, 0, .18)
pair('salt', '#e8b9ae', '#f8ddd4', '#fff0ea', .95, 0, .42)
pair('lode', '#5557bd', '#989cec', '#9fb0f0', .95, .85, .24)
pair('blue', '#71839a', '#b4c4d6', '#c3cfda', .60, .85, .28)
M['ember'] = wear('mt_ember', '#6b5416', steel='#a8842a', chip=.55, metal=.5, rough=.32); M['ember_e'] = plain('hot_ember', '#ffb84a', 0, .5, 3); M['volt'] = plain('cool_volt', '#ff9f80', 0, .5, 1.4); M['iris'] = plain('cool_iris', '#7dffd8', 0, .5, 1.6)
GLOW = ('cool', 'hot', 'hot_ember', 'cool_volt', 'cool_iris')
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


def ball(b, c, r, sq, m, sub=2):
    t = bmesh.new(); bmesh.ops.create_icosphere(t, subdivisions=sub, radius=1)
    for v in t.verts:
        q = 1+.05*math.sin(v.co.x*3+c[0]*5)*math.cos(v.co.y*4+c[1]*3); v.co = V((c[0]+v.co.x*r*q, c[1]+v.co.y*r*q, max(0, c[2]+v.co.z*r*sq*q)))
    bmesh.ops.remove_doubles(t, verts=t.verts, dist=.02)
    bmesh.ops.dissolve_degenerate(t, edges=t.edges, dist=.01)
    for f in t.faces: f.material_index = MI[m]; f.smooth = True
    return b.add(t)


def turn(pts, at, rot): q = Mx.Translation(V(at)) @ Euler([r*D2R for r in rot]).to_matrix().to_4x4(); return [tuple(q @ V(p)) for p in pts]


def sit(b):     # lowest point down to the belt
    z = min(v.co.z for v in b.bm.verts)
    for v in b.bm.verts: v.co.z -= z
    return b


# ---------- raw materials ----------
def sap():      # set drops, run together
    b = B()
    for c, r, s in (((-.45, .25, .25), 1.35, .95), ((1.05, -.55, .15), 1.05, .9), ((.75, 1.05, .1), .8, .85), ((-1.35, -.95, .1), .78, .85), ((.0, -1.45, .05), .62, .8), ((-1.6, .95, .05), .5, .8)): ball(b, c, r, s, 'sap')
    return b


def shell():    # loose stack of mother-of-pearl tablets
    b = B(); rr = random.Random(4)
    for i in range(6):
        n = 6+i % 2; a0 = rr.uniform(0, 6); R = 1.95-.17*i; z = i*.34; o = (rr.uniform(-.32, .32), rr.uniform(-.28, .28)); p = [(R*rr.uniform(.8, 1.08)*C_(a0+k*math.tau/n), .82*R*rr.uniform(.85, 1.08)*S1(a0+k*math.tau/n)) for k in range(n)]
        b.hull(turn([(x, y, zz) for x, y in p for zz in (0, .30)], (o[0], o[1], z), (rr.uniform(-4, 4), rr.uniform(-5, 5), 0)), ('nacre', 'nacre2', 'nacre3')[i % 3], .07)
    b.hull(turn([(x, y, z) for x, y in ((-.9, -.5), (.8, -.65), (1.0, .3), (.1, .75), (-.8, .5)) for z in (0, .26)], (1.35, -1.25, .22), (14, 24, 30)), 'nacre', .06); return sit(b)


def quartz():   # six-sided points fanning out of one foot
    b = B()
    for at, rot, r, L in (((0, 0, .5), (8, 12, 0), .58, 2.7), ((.5, -.3, .4), (28, 34, 10), .46, 2.3), ((-.5, .2, .4), (-20, -38, 0), .50, 2.2), ((.1, .5, .3), (-46, 14, 20), .42, 2.0), ((-.2, -.5, .3), (50, -18, 0), .40, 2.0), ((.7, .4, .3), (-26, 62, 0), .34, 1.8), ((-.7, -.3, .3), (24, -66, 0), .34, 1.7)):
        b.hull(turn([(r*C_(k*math.pi/3), r*S1(k*math.pi/3), z) for k in range(6) for z in (-.3, L-r*1.5)]+[(r*.12, 0, L)], at, rot), 'quartz', .05)
    b.hull([(1.15*C_(k*math.tau/7), 1.05*S1(k*math.tau/7), z) for k in range(7) for z in (.0, .42)], 'quartz', .1); return sit(b)


def salt():     # grown-together cubes with sunken faces
    b = B()
    for s, at, rot in ((.95, (-.35, .2, .95), (3, -4, 12)), (.72, (1.1, -.45, .72), (0, 5, 38)), (.62, (-1.35, -.95, .62), (4, 0, -20)), (.55, (.75, 1.15, .55), (0, 0, 25)), (.46, (.25, -.45, 2.0), (12, 16, 30)), (.40, (-.35, -1.45, .4), (0, 0, 8)), (.36, (1.75, .75, .36), (0, 0, 60))):
        b.hull(turn([(x, y, z) for x in (-s, s) for y in (-s, s) for z in (-s, s)], at, rot), 'salt', .07, 'salt_e', ins=.2, dep=-.07, minA=.55)
    for f in b.bm.faces:
        if f.material_index == MI['steel_e']: f.material_index = MI['salt']
    return sit(b)


def lode():     # sharp eight-sided iron crystals
    b = B()
    for s, at, rot in ((1.45, (-.2, .1, 1.0), (24, 10, 20)), (1.05, (1.15, -.7, .7), (50, 20, 50)), (.95, (-1.3, -.85, .62), (12, 40, 0)), (.8, (.85, 1.1, .55), (30, 60, 10)), (.62, (-1.35, .95, .45), (70, 10, 30))):
        b.hull(turn([(s, 0, 0), (-s, 0, 0), (0, s, 0), (0, -s, 0), (0, 0, s), (0, 0, -s)], at, rot), 'lode', .05)
    return sit(b)


def ember():    # dark cells with the heat showing in the seams
    b = B()
    for i, (s, at) in enumerate(((1.35, (-.35, .15, 1.2)), (.95, (1.15, -.55, .85)), (.85, (-1.0, -1.2, .75)), (.75, (.65, 1.15, .7)), (.55, (.45, -1.5, .5)))):
        rr = random.Random(20+i); pts = []
        for k in range(15): u = 1-2*(k+.5)/15; a = k*2.4+i; w = math.sqrt(1-u*u); q = s*rr.uniform(.9, 1.05); pts.append((at[0]+q*w*C_(a), at[1]+q*w*S1(a), at[2]+q*u*1.02))
        b.hull(pts, 'ember', .032)
    return sit(b)


# ---------- made ----------
def steel():    # three cast bars, strapped
    b = B(); bar = lambda y, z: b.hull([(x*f, y+s*w, zz) for x in (-2.2, 2.2) for f, w, zz in ((1, .72, z), (1, .72, z+.18), (.93, .5, z+.78)) for s in (-1, 1)], 'blue', .08, 'blue_e', ins=.14, dep=-.05, minA=1.4)
    bar(-.8, 0); bar(.8, 0); bar(0, .82)
    for x in (-1.25, 1.25): b.hull([(x+s*.15, y, z) for s in (-1, 1) for y, z in ((-1.62, 0), (1.62, 0), (1.6, .25), (.66, 1.70), (-.66, 1.70), (-1.6, .25))], 'gun', .05)
    return b


def resin():    # cast amber fuel block in a steel cage
    b = B(); q = math.pi/8
    b.lathe([(0, 1.7, 'steel_e'), (.12, 1.9, 'dark'), (.42, 1.9, 'steel_e'), (.52, 1.7, 'gun')], seg=8, ax='z', a0=q)
    b.lathe([(.45, 1.42, 'sap'), (.95, 1.62, 'sap_e'), (1.65, 1.62, 'sap'), (2.15, 1.42, 'sap')], seg=16, ax='z')
    b.lathe([(2.05, 1.7, 'steel_e'), (2.15, 1.9, 'dark'), (2.42, 1.9, 'steel_e'), (2.54, 1.7, 'dark'), (2.54, .8, 'steel_e'), (2.4, .7, 'sap_e')], seg=8, ax='z', a0=q)
    for i in range(4): a = i*math.pi/2+math.pi/4; u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0)); b.hull([u*r+w*s*.24+V((0, 0, z)) for r in (1.55, 1.98) for s in (-1, 1) for z in (.2, 2.35)], 'steel', .07)
    return b


def lam():      # pearl scales riveted over a steel plate
    b = B(); slab(b, 2.25, 1.95, 0, .42, .45, 'dark', .1)
    for r in range(3):
        for i in range(3 if r % 2 == 0 else 2):
            y = (i-(1 if r % 2 == 0 else .5))*1.18; x = 1.15-r*1.15
            b.hull(turn([(-.95, -.5, 0), (-.95, .5, 0), (.35, -.6, 0), (.35, .6, 0), (.85, -.28, 0), (.85, .28, 0), (-.95, -.5, .24), (-.95, .5, .24), (.35, -.6, .3), (.35, .6, .3), (.85, -.28, .26), (.85, .28, .26)], (x, y, .62), (0, 13, 0)), ('nacre', 'nacre2', 'nacre3')[(i+2*r) % 3], .07)
    for y in (-1.78, 1.78): b.box(-2.1, 2.1, y-.16, y+.16, .3, .78, 'steel', .07)
    b.bolts([(x, y, .78) for x in (-1.6, 0, 1.6) for y in (-1.78, 1.78)], (0, 0, 1), .15, .10); return b


def cell():     # glowing salt rods between two terminals
    b = B(); slab(b, 2.05, 1.5, 0, .5, .35, 'dark', .1); slab(b, 2.05, 1.5, 1.85, 2.3, .35, 'dark', .1, p='gun', ins=.22)
    for x in (-1.15, 0, 1.15):
        for y in (-.62, .62): b.lathe([(.42, .52, 'copper_e'), (.62, .52, 'volt'), (1.72, .52, 'copper_e'), (1.92, .52, 'copper')], seg=8, c=(x, y, 0), ax='z')
    for x in (-1.82, 1.82):
        for y in (-1.25, 1.25): b.box(x-.2, x+.2, y-.2, y+.2, .3, 2.05, 'steel', .07)
    for x in (-1.05, 1.05): b.lathe([(2.2, .5, 'copper'), (2.6, .5, 'copper_e'), (2.7, .38, 'copper_e')], seg=8, c=(x, 0, 0), ax='z')
    return b


def proc():     # quartz eye in an armoured socket, pins all round
    b = B(); slab(b, 1.8, 1.8, .22, .72, .4, 'dark', .1)
    for i in range(5):
        for s in (-1, 1):
            q = -1.1+i*.55; b.box(q-.13, q+.13, s*1.92-.32, s*1.92+.32, 0, .5, 'copper', .04).box(s*1.92-.32, s*1.92+.32, q-.13, q+.13, 0, .5, 'copper', .04)
    b.lathe([(.6, 1.5, 'steel'), (.95, 1.5, 'steel_e'), (1.12, 1.3, 'gun'), (1.0, 1.02, 'iris'), (1.0, .9, 'quartz_e')], seg=8, ax='z')
    b.hull([(.88*C_(k*math.pi/4+.39), .88*S1(k*math.pi/4+.39), z) for k in range(8) for z in (.9, 1.2)]+[(.42*C_(k*math.pi/4), .42*S1(k*math.pi/4), 1.72) for k in range(8)], 'quartz', .05)
    for sx in (-1, 1):
        for sy in (-1, 1): b.box(sx*1.42-.24, sx*1.42+.24, sy*1.42-.24, sy*1.42+.24, .6, .98, 'steel', .07)
    return b


def servo():    # fat drum with lodestone magnets round the rim
    b = B(); z = 1.75
    b.lathe([(-1.5, 1.2, 'steel_e'), (-1.35, 1.42, 'dark'), (1.0, 1.42, 'steel_e'), (1.15, 1.2, 'steel'), (1.15, .75, 'gun'), (1.4, .62, 'gun')], seg=12, c=(0, 0, z))
    for i in range(8): a = i*math.pi/4+math.pi/8; u = V((0, C_(a), S1(a))); w = V((0, -u.z, u.y)); b.hull([V((x, 0, z))+u*r+w*s*h for x in (-.95, .6) for r, h in ((1.25, .44), (1.72, .36)) for s in (-1, 1)], 'lode', .09)
    for x in (-1.3, .95): b.lathe([(x-.14, 1.58, 'steel_e'), (x-.06, 1.70, 'steel'), (x+.06, 1.70, 'steel_e'), (x+.14, 1.58, 'steel')], seg=12, c=(0, 0, z))
    b.lathe([(1.3, .40, 'steel_e'), (2.2, .40, 'steel_e'), (2.32, .3, 'steel_e')], seg=8, c=(0, 0, z)).lathe([(-2.0, .45, 'copper_e'), (-1.9, .6, 'copper'), (-1.45, .6, 'copper')], seg=8, c=(0, 0, z))
    for s in (-1, 1): b.hull([(x, s*y, zz) for x in (-1.6, 1.25) for y, zz in ((.55, 0), (1.75, 0), (1.75, .3), (1.25, .85), (.75, .5))], 'gun', .08)
    return b


def core():     # ember crystal held in claws over a pearl ring
    b = B(); b.lathe([(0, 1.75, 'steel_e'), (.12, 1.95, 'dark'), (.45, 1.95, 'steel_e'), (.6, 1.7, 'nacre'), (.95, 1.35, 'nacre_e'), (1.05, 1.1, 'gun'), (.85, .8, 'ember_e')], seg=12, ax='z')
    pts = []
    for k in range(18): u = 1-2*(k+.5)/18; a = k*2.4; w = math.sqrt(1-u*u); pts.append((1.12*w*C_(a), 1.12*w*S1(a), 2.02+1.2*u))
    b.hull(pts, 'ember', .035)
    for i in range(3):
        a = i*math.tau/3+.5; u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0)); P_ = ((1.5, .4), (1.9, .55), (1.95, 2.0), (1.3, 3.15), (.78, 3.45), (.85, 3.1), (1.42, 1.95))
        for p, q, r, s in ((0, 1, 2, 6), (6, 2, 3, 5), (5, 3, 4, 4)): b.hull([u*P_[j][0]+w*h*.24+V((0, 0, P_[j][1])) for j in {p, q, r, s} for h in (-1, 1)], 'steel', .06)
        b.box(*(lambda x, y: (x-.2, x+.2, y-.2, y+.2))(1.78*C_(a), 1.78*S1(a)), .42, .72, 'copper', .05)
    return b


ITEMS = ['sap', 'shell', 'quartz', 'salt', 'lode', 'ember', 'steel', 'resin', 'lam', 'cell', 'proc', 'servo', 'core']
FN = {k: globals()[k] for k in ITEMS}      # taken now: the kit reuses some of these names (ore, shell...)
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
