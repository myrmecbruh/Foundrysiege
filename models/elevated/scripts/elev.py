"""Elevated belts: what carries a belt above the ground. Decimetres, z up; every part sits in a 1 m lane (x across 0-10, y along 0-10).
keel: 1 m of girder under a straight belt (z 0 = the belt's floor; the game shears it for ramps). keelc: the same under a corner, bending round (10, 10).
mast: 1 m of support, stacks upwards from z 0. foot: its base on the ground. head: the saddle on top (z 0 = the belt's floor). knee: hinge where a ramp meets a level belt (y 0 = the joint).
look=A twin-post trestle, B one heavy pylon, C three-legged lattice. Round parts have 14 sides or more: the bake shades edges under 30 degrees smooth and keeps the rest crisp (nuts and bolts stay six-sided). girder= gives keel, keelc and knee another look than the support."""
for m_ in M.values():
    for q_ in m_.node_tree.nodes:
        if q_.type == 'MAPPING': q_.inputs['Scale'].default_value = [v*.6 for v in q_.inputs['Scale'].default_value]
LOOK = opt.get('look', 'A'); GIRDER = opt.get('girder', LOOK); SIDES = ((lambda x: x), (lambda x: 10-x))
X = lambda f, a, c: tuple(sorted((f(a), f(c))))


# ---------- A: twin-post trestle ----------
def keelA():
    b = B()
    for f in SIDES:
        b.box(*X(f, 1.0, 1.7), 0, 10, -1.9, -.02, 'steel', .1); b.box(*X(f, .72, 1.95), 0, 10, -2.2, -1.8, 'dark', .08)
        for y in (1.1, 4.4, 7.7): b.box(*X(f, .8, 1.1), y, y+1.2, -1.75, -.2, 'dark', .06)
    for y in (2.1, 7.1): b.box(1.6, 8.4, y, y+.8, -1.5, -.6, 'dark', .1)
    return b


def keelcA(): return corner_(lambda b, seg: [seg(b, 1.0, 1.7, -1.9, -.02, 'steel'), seg(b, 8.3, 9.0, -1.9, -.02, 'steel'), seg(b, .72, 1.95, -2.2, -1.8, 'dark'), seg(b, 8.05, 9.28, -2.2, -1.8, 'dark')], ((1.6, 8.4, -1.5, -.6, 'dark'),))


def mastA():
    b = B()
    for f in SIDES:
        b.box(*X(f, 1.5, 2.9), 3.9, 6.1, 0, 10, 'steel', .16, 'dark', ins=.3, dep=-.1, minA=12)
        b.box(*X(f, 1.3, 3.1), 3.7, 6.3, 4.5, 5.5, 'dark', .12)
        b.bolts([(f(1.3), y, 5) for y in (4.2, 5.8)], (f(0)/5-1, 0, 0), r=.18, h=.14)
    b.hull([(x, y, z) for x, z in ((2.7, .5), (2.7, 1.5), (7.3, 8.5), (7.3, 9.5)) for y in (4.7, 5.3)], 'dark', .08)
    b.hull([(x, y, z) for x, z in ((7.3, .5), (7.3, 1.5), (2.7, 8.5), (2.7, 9.5)) for y in (4.5, 5.1)], 'dark', .08)
    b.lathe([(-.65, .95), (.65, .95)], 'steel', 16, (5, 4.95, 5), 'y')
    return b


def footA():
    b = B()
    for f in SIDES:
        b.hull([(x, y, z) for x, y0, y1, z in ((f(.7), 2.6, 7.4, 0), (f(3.7), 2.6, 7.4, 0), (f(.7), 2.6, 7.4, .5), (f(3.7), 2.6, 7.4, .5), (f(1.3), 3.6, 6.4, 1.5), (f(3.1), 3.6, 6.4, 1.5)) for y in (y0, y1)], 'dark', .14, 'gun', ins=.25, dep=-.06, minA=3)
        b.bolts([(f(x), y, .5) for x in (1.2, 3.2) for y in (3.0, 7.0)], r=.26, h=.3)
    b.box(3.4, 6.6, 4.3, 5.7, .15, .8, 'dark', .12)
    return b


def headA():
    b = B()
    for f in SIDES:
        b.hull([(f(x), y, z) for x, z in ((.5, -1.7), (.5, -2.6), (1.3, -4.4), (3.1, -4.4), (3.1, -1.7)) for y in (3.4, 6.6)], 'steel', .14, 'dark', ins=.3, dep=-.08, minA=5)
        b.box(*X(f, .3, .8), 3.9, 6.1, -2.4, -.5, 'steel', .1); b.box(*X(f, .2, .36), 4.3, 5.7, -2.0, -1.0, 'build', .05)
    b.box(2.9, 7.1, 4.0, 6.0, -3.6, -2.0, 'dark', .14)
    return b


def kneeA():
    b = B()
    for f in SIDES:
        s = f(0)/5-1
        b.lathe([(s*.45, 1.5), (s*.45, 1.75, 'steel_e'), (-s*.35, 1.75), (-s*.35, 1.5)], 'steel', 20, (f(.62), 0, -.95), 'x')
        b.lathe([(s*.66, .55), (s*.66, .75, 'steel_e'), (0, .75)], 'dark', 6, (f(.62), 0, -.95), 'x')
    b.rod((1.0, 0, -.95), (9.0, 0, -.95), .5, 'dark', 14)
    return b


# ---------- B: one heavy pylon ----------
def keelB():
    b = B()
    b.hull([(x, y, z) for x, z in ((1.0, -.02), (9.0, -.02), (1.0, -.7), (9.0, -.7), (3.2, -2.6), (6.8, -2.6)) for y in (0, 10)], 'steel', .14, 'dark', ins=.45, dep=-.12, minA=12)
    for y in (0.9, 8.1): b.hull([(x, y+d, z) for x, z in ((.8, -.1), (9.2, -.1), (.8, -.85), (9.2, -.85), (3.05, -2.8), (6.95, -2.8)) for d in (0, 1.0)], 'dark', .1)
    return b


def keelcB(): return corner_(lambda b, seg: [seg(b, 1.0, 9.0, -.7, -.02, 'steel'), seg(b, 3.0, 7.0, -2.6, -.6, 'dark')], ((.8, 9.2, -.85, -.1, 'dark'),))


def mastB():
    b = B(); b.lathe([(0, 1.75), (3.9, 1.75, 'steel_e'), (4.1, 2.15, 'dark'), (5.9, 2.15, 'steel_e'), (6.1, 1.75), (10, 1.75)], 'steel', 16, (5, 5, 0), 'z')
    for i in range(4): a = math.pi/2*i; c, s = math.cos(a), math.sin(a); b.hull([(5+c*r-s*w, 5+s*r+c*w, z) for r in (1.5, 2.0) for w in (-.42, .42) for z in (.5, 3.4)], 'dark', .08); b.hull([(5+c*r-s*w, 5+s*r+c*w, z) for r in (1.5, 2.0) for w in (-.42, .42) for z in (6.6, 9.5)], 'dark', .08)
    return b


def footB():
    b = B(); b.lathe([(0, 4.2), (.7, 4.2, 'steel_e'), (.95, 3.9), (2.4, 2.2)], 'dark', 16, (5, 5, 0), 'z')
    for i in range(4): a = math.pi/2*i+math.pi/4; c, s = math.cos(a), math.sin(a); b.hull([(5+c*r-s*w, 5+s*r+c*w, z) for r, z in ((1.6, .6), (3.7, .6), (3.7, 1.2), (1.6, 3.6)) for w in (-.45, .45)], 'steel', .1); b.bolts([(5+c*3.0-s*1.3, 5+s*3.0+c*1.3, .95)], r=.3, h=.3)
    return b


def headB():
    b = B(); b.hull([(x, y, z) for x, z in ((3.2, -5.2), (6.8, -5.2), (1.2, -2.9), (8.8, -2.9), (1.2, -2.2), (8.8, -2.2)) for y in (3.2, 6.8)], 'steel', .18, 'dark', ins=.4, dep=-.1, minA=5)
    for f in SIDES: b.hull([(f(x), y, z) for x, z in ((.3, -.6), (1.0, -.6), (.6, -2.9), (2.4, -2.9), (2.4, -2.2)) for y in (3.9, 6.1)], 'steel', .12); b.box(*X(f, .2, .4), 4.3, 5.7, -1.8, -.9, 'build', .05)
    return b


def kneeB():
    b = B()
    for f in SIDES: b.hull([(f(x), y, z) for x in (.35, 1.1) for y, z in ((-1.8, -.3), (1.8, -.3), (1.2, -2.2), (-1.2, -2.2))], 'dark', .14); b.bolts([(f(.35), y, -.9) for y in (-1.0, 1.0)], (f(0)/5-1, 0, 0), r=.3, h=.25)
    b.rod((1.0, 0, -1.2), (9.0, 0, -1.2), .7, 'steel', 14)
    return b


# ---------- C: three-legged lattice ----------
TRI = [(5+3.1*math.cos(math.pi/2+i*2*math.pi/3), 5+3.1*math.sin(math.pi/2+i*2*math.pi/3)) for i in range(3)]


def keelC():
    b = B()
    for x, z in ((1.3, -.45), (8.7, -.45), (5, -2.7)): b.rod((x, 0, z), (x, 10, z), .42, 'steel', 6)
    for y in (0, 5):
        for x in (1.3, 8.7): b.rod((x, y+.3, -.45), (5, y+2.5, -2.7), .22, 'dark', 5); b.rod((5, y+2.5, -2.7), (x, y+4.7, -.45), .22, 'dark', 5)
    b.rod((1.3, 5, -.45), (8.7, 5, -.45), .3, 'dark', 6)
    return b


def keelcC(): return corner_(lambda b, seg: [seg(b, .9, 1.7, -.85, -.05, 'steel'), seg(b, 8.3, 9.1, -.85, -.05, 'steel'), seg(b, 4.6, 5.4, -3.1, -2.3, 'steel')], ((1.5, 8.5, -.7, -.3, 'dark'), (4.7, 5.3, -2.5, -.5, 'dark')))


def mastC():
    b = B()
    for i, (x, y) in enumerate(TRI):
        u, w = TRI[(i+1) % 3]; b.rod((x, y, 0), (x, y, 10), .45, 'steel', 6); b.lathe([(4.6, .7), (5.4, .7)], 'dark', 6, (x, y, 0), 'z')
        b.rod((x, y, .3), (u, w, 5), .24, 'dark', 5); b.rod((u, w, 5), (x, y, 9.7), .24, 'dark', 5)
    return b


def footC():
    b = B()
    for x, y in TRI: b.lathe([(0, 1.35), (.45, 1.35, 'steel_e'), (.6, 1.15), (1.5, .6)], 'dark', 8, (x, y, 0), 'z')
    for i in range(3): b.rod((*TRI[i], .5), (*TRI[(i+1) % 3], .5), .3, 'steel', 6)
    return b


def headC():
    b = B()
    b.hull([(x, y, z) for x, y in TRI for z in (-4.2, -3.6)]+[(x+(5-x)*-.18, y+(5-y)*-.18, -3.9) for x, y in TRI], 'dark', .12)
    for f in SIDES:
        for y in (3.6, 6.4): b.rod((5+(f(0)/5-1)*1.6, y, -3.8), (f(.9), y, -.8), .34, 'steel', 6)
        b.box(*X(f, .5, 1.3), 3.0, 7.0, -1.2, -.3, 'steel', .12); b.box(*X(f, .38, .54), 4.3, 5.7, -1.0, -.5, 'build', .04)
    return b


def kneeC():
    b = B()
    for f in SIDES: b.lathe([(-.4, 1.0), (.4, 1.0)], 'steel', 8, (f(1.2), 0, -.5), 'x'); b.lathe([(-.55, .45), (.55, .45)], 'dark', 6, (f(1.2), 0, -.5), 'x')
    b.rod((1.3, 0, -.5), (8.7, 0, -.5), .3, 'dark', 6); b.rod((5, -1, -2.7), (5, 1, -2.7), .6, 'dark', 6)
    return b


def corner_(rails, ties, n=8):
    """Rails and ties bent round the corner at (10, 10); x across counts from the outside of the bend. A rail is one skin, so that it shades as one curve."""
    b = B()

    def seg(b, x0, x1, z0, z1, m):
        t = bmesh.new(); R = []
        for i in range(n+1):
            a = math.pi+math.pi/2*i/n; R.append([t.verts.new((10+(10-x)*math.cos(a), 10+(10-x)*math.sin(a), z)) for x, z in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))])
        for p, q in zip(R, R[1:]):
            for j in range(4): t.faces.new((p[j], p[(j+1) % 4], q[(j+1) % 4], q[j]))
        t.faces.new(R[0]); t.faces.new(R[-1])
        for f in t.faces: f.material_index = MI[m]
        bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t)
    rails(b, seg)
    for x0, x1, z0, z1, m in ties:
        for q in (.25, .75):
            a = math.pi+math.pi/2*q; c, s = math.cos(a), math.sin(a); b.hull([(10+(10-x)*c-w*s, 10+(10-x)*s+w*c, z) for x in (x0, x1) for w in (-.4, .4) for z in (z0, z1)], m, .08)
    return b


SHAPES = {k: globals()[k+(GIRDER if k in ('keel', 'keelc', 'knee') else LOOK)] for k in ('keel', 'keelc', 'mast', 'foot', 'head', 'knee')}


def all_(): [part(k, SHAPES[k](), 'root', (i*1.2, 0, 0)) for i, k in enumerate(SHAPES)]


CON['elev'] = all_; INFO['elev'] = {}; RIG['elev'] = lambda a, b, t: None
