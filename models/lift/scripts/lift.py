"""Conveyor lift for raised ports. Decimetres, z up; x across the lane (0-10), y away from the machine's face (0), so every part drops straight into a 1 m lane.
sec: 5 dm of mast (two guide rails and a brace). foot: the rails sweeping down onto the belt's own side rails (z 0 = ground). cap: rail ends of a mast that hangs over the lane.
hop: open hopper the blades sink into when no belt runs with the lift. head: rails bending into the port (z 0 = the port's floor). wheel: chain wheel, axis x. carr: carriage under one belt blade, centred on it."""
for m_ in M.values():
    for q_ in m_.node_tree.nodes:
        if q_.type == 'MAPPING': q_.inputs['Scale'].default_value = [v*.6 for v in q_.inputs['Scale'].default_value]

SIDES = ((lambda x: x), (lambda x: 10-x))


def rail(b, z0, z1, f, m='steel'):
    """One guide rail: outer plate and two flanges, open towards the blades so their rollers run inside."""
    X = lambda a, c: tuple(sorted((f(a), f(c))))
    b.box(*X(.3, .72), .35, 4.55, z0, z1, m, .1)
    b.box(*X(.6, 1.34), 3.75, 4.5, z0, z1, m, .12); b.box(*X(.6, 1.34), .4, 1.15, z0, z1, 'dark', .12)


def sec():
    b = B()
    for f in SIDES:
        X = lambda a, c: tuple(sorted((f(a), f(c))))
        rail(b, 0, 5, f)
        b.box(*X(.14, .4), 1.25, 3.55, .7, 4.3, 'dark', .1); b.box(*X(.04, .22), 1.75, 3.05, 1.5, 3.5, 'gun', .06)
        b.bolts([(f(.3), y, z) for y in (.85, 4.05) for z in (.8, 4.2)], (f(0)/5-1, 0, 0), r=.17, h=.14)
        for i in range(5): b.box(*X(1.2, 1.5), .55, 1.0, .25+i, .75+i, 'steel_e', 0)                      # rack teeth
    b.hull([(x, y, z) for x in (.9, 9.1) for y in (.15, .55) for z in (2.0, 3.0)], 'dark', .1, 'gun', ins=.15, dep=-.06, minA=3)
    return b


def foot():
    b = B()
    for f in SIDES:
        s = lambda P: [(f(x), y, z) for x, y, z in P]
        rail(b, 3.6, 5, f)
        b.hull(s([(x, y, z) for x in (.3, 1.4) for y, z in ((.3, 3.0), (.3, 4.4), (4.6, 4.4), (5.6, 3.75), (8.6, 3.4), (8.6, 3.1))]), 'steel', .12)          # shoe along the belt's side rail
        b.hull(s([(x, y, z) for x in (.12, .42) for y, z in ((.6, 1.0), (.6, 4.2), (4.2, 4.2), (6.8, 3.2), (6.8, 2.2), (4.6, 1.0))]), 'dark', .1, 'gun', ins=.2, dep=-.06, minA=3)
        b.box(*sorted((f(.0), f(.2))), 1.4, 3.6, 2.0, 3.6, 'build', .06)
        b.bolts(s([(.12, 5.5, 2.5), (.12, 1.1, 1.5), (.12, 4.2, 1.5)]), (f(0)/5-1, 0, 0), r=.2, h=.16)
        b.bolts(s([(.85, 6.4, 3.62), (.85, 7.8, 3.46)]), r=.2, h=.14)
    return b


def cap():
    b = B()
    for f in SIDES:
        s = lambda P: [(f(x), y, z) for x, y, z in P]
        b.hull(s([(x, y, z) for x in (.2, 1.4) for y, z in ((.3, 0), (4.6, 0), (3.9, -.7), (.3, -1.3))]), 'dark', .14)
    b.box(.8, 9.2, .1, .6, -1.1, -.1, 'steel', .12)
    return b


def hop():
    b = B()
    taper = lambda r0, z0, r1, z1, m, bev=.14, p=None, **k: b.hull([(x, y, z) for r, z in ((r0, z0), (r1, z1)) for x in r[:2] for y in r[2:]], m, bev, p, **k)
    taper((.7, 9.3, .4, 4.4), 0, (.4, 9.6, .2, 4.7), .5, 'dark')
    for y0, y1 in ((.1, .5), (4.45, 4.95)): taper((.4, 9.6, y0, y1), .3, (.2, 9.8, y0-.05, y1+.1), 3.2, 'steel', .12, 'dark', ins=.3, dep=-.08, minA=6)
    for f in SIDES:
        x = sorted((f(.2), f(1.35))); taper((*x, .3, 4.8), .3, (*x, .2, 4.9), 3.3, 'steel', .14)
        b.box(*sorted((f(.06), f(.26))), 1.5, 3.5, 1.0, 2.4, 'build', .06)
    b.box(1.2, 8.8, .4, 4.6, .45, .6, 'black', 0)
    return b


def head():
    b = B()
    for f in SIDES:
        s = lambda P: [(f(x), y, z) for x, y, z in P]
        b.hull(s([(x, y, z) for x in (.3, .75) for y, z in ((.05, -.02), (4.55, -.02), (4.55, 1.6), (3.3, 3.9), (.05, 4.3))]), 'steel', .12, 'dark', ins=.3, dep=-.08, minA=5)       # cheek
        b.hull(s([(x, y, z) for x in (.6, 1.34) for y, z in ((3.75, -.02), (4.5, -.02), (4.5, 1.5), (3.8, 1.5))]), 'steel', .1)
        b.hull(s([(x, y, z) for x in (.6, 1.34) for y, z in ((4.5, 1.4), (3.8, 1.4), (2.8, 3.2), (3.3, 3.8))]), 'steel', .1)
        b.hull(s([(x, y, z) for x in (.6, 1.34) for y, z in ((.05, 3.5), (.05, 4.2), (3.3, 3.8), (2.9, 3.15))]), 'steel', .1)
        b.bolts(s([(.3, .7, 3.6), (.3, 2.6, 3.4), (.3, 4.0, .7)]), (f(0)/5-1, 0, 0), r=.18, h=.14)
    b.hull([(x, y, z) for x in (.7, 9.3) for y, z in ((.05, 4.0), (.05, 4.55), (1.7, 4.45), (2.0, 3.95))], 'steel', .14, 'dark', ins=.3, dep=-.08, minA=5)                             # hood over the mouth
    b.box(3.6, 6.4, 1.85, 2.1, 4.05, 4.3, 'build', .05)
    return b


def wheel():
    b = B(); b.lathe([(-.16, 1.15), (-.16, 1.25), (.16, 1.25), (.16, 1.15)], 'steel', 14, (0, 0, 0), 'x'); b.lathe([(-.3, .3), (-.3, .5, 'steel_e'), (.3, .5), (.3, .3)], 'dark', 8, (0, 0, 0), 'x')
    for i in range(7):
        a = 2*math.pi*i/7; c, s = math.cos(a), math.sin(a); b.hull([(x, r*c-w*s, r*s+w*c) for x in (-.13, .13) for r, w in ((1.1, .28), (1.1, -.28), (1.62, .13), (1.62, -.13))], 'steel_e', 0)
    return b


def carr():
    b = B()
    b.hull([(x, y, z) for x, y, z in ((1.7, -1.1, 2.18), (8.3, -1.1, 2.18), (1.7, 1.1, 2.18), (8.3, 1.1, 2.18), (2.2, -.6, 1.55), (7.8, -.6, 1.55), (2.2, .6, 1.55), (7.8, .6, 1.55))], 'dark', .08)
    for f in SIDES:
        b.rod((f(2.2), 0, 1.85), (f(1.1), 0, 1.85), .2, 'steel_e', 8); b.lathe([(-.22, .3), (-.22, .5, 'steel_e'), (.22, .5), (.22, .3)], 'steel', 8, (f(1.02), 0, 1.85), 'x')
    b.box(4.2, 5.8, -.45, .45, 1.3, 1.6, 'build', .08)
    return b


SHAPES = dict(sec=sec, foot=foot, cap=cap, hop=hop, head=head, wheel=wheel, carr=carr)


def all_(): [part(k, SHAPES[k](), 'root', (i*1.2, 0, 0)) for i, k in enumerate(SHAPES)]


CON['lift'] = all_; INFO['lift'] = {}; RIG['lift'] = lambda a, b, t: None
