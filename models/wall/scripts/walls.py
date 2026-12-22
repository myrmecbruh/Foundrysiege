"""Wall options. A wall tile is 2 x 2 m and 3 m high: a post in the middle plus an arm to each neighbouring wall, so runs, corners and
crossings all join up. Decimetres: tile centre at 0,0, the arm reaches +X to the tile edge (x=10), base at z=0."""
import math
for m_ in M.values():      # wear sized for a 3 m wall, not a hand tool
    for q_ in m_.node_tree.nodes:
        if q_.type == 'MAPPING': q_.inputs['Scale'].default_value = [v*.32 for v in q_.inputs['Scale'].default_value]


def ext(b, prof, x0, x1, m, bev=.25, p=None, **k):
    """Convex (y, z) outline stretched along X."""
    return b.hull([(x, y, z) for x in (x0, x1) for y, z in prof], m, bev, p, **k)


def sym(pr): return pr+[(-y, z) for y, z in pr]


def octo(r, z, c=.42): return [(sx*(r if q else r*c), sy*(r*c if q else r), z) for sx in (-1, 1) for sy in (-1, 1) for q in (0, 1)]


def ringb(b, r0, r1, z0, z1, m, bev=.3, p=None, **k): return b.hull(octo(r0, z0)+octo(r1, z1), m, bev, p, **k)


# A: bastion. Heavy sloped slabs between eight-sided buttresses.
def nodeA():
    b = B(); ringb(b, 7.6, 7.0, 0, 3.2, 'gun', .4); ringb(b, 6.7, 4.9, 3.0, 24.5, 'dark', .5, 'steel', ins=.7, dep=-.35, minA=30); ringb(b, 5.7, 5.7, 24.2, 27.4, 'steel', .5)
    ringb(b, 4.6, 3.6, 27.2, 30, 'gun', .4); ringb(b, 5.0, 5.0, 25.2, 26.4, 'gun', .1)
    b.box(-1.5, 1.5, -1.5, 1.5, 29.8, 30.6, 'shoot', .3); return b


def armA():
    b = B(); ext(b, sym([(5.6, 0), (5.2, 3.0)]), 0, 10, 'gun', .3); ext(b, sym([(4.6, 2.8), (4.6, 7), (2.7, 23.5)]), 0, 10, 'dark', .35, 'steel', ins=.8, dep=-.4, minA=40)
    ext(b, sym([(3.6, 23.2), (3.6, 25.2), (2.6, 26.4)]), 0, 10, 'steel', .35); return b


# B: scales. Courses of overlapping armour plates leaning out, held by a stepped post.
def nodeB():
    b = B()
    for i in range(4): z = i*6.8; b.hull([(x, y, z) for x in (-5.6, 5.6) for y in (-5.6, 5.6)]+[(x, y, z+7.4) for x in (-4.3, 4.3) for y in (-4.3, 4.3)], 'dark' if i % 2 else 'steel', .5)
    b.box(-4.9, 4.9, -4.9, 4.9, 27.0, 28.6, 'gun', .4).box(-3.2, 3.2, -3.2, 3.2, 28.4, 30, 'steel', .5)
    for a in range(4): q = Mx.Rotation(a*math.pi/2, 4, 'Z'); b.hull([q @ V((x, y, z)) for x, z in ((5.0, 21.5), (5.9, 21.5), (4.4, 26.6), (5.3, 26.6)) for y in (-1.1, 1.1)], 'shoot', .2)
    return b


def armB():
    b = B(); ext(b, sym([(2.2, 0), (2.2, 25.5)]), 0, 10, 'gun', .2)
    for i in range(4):
        z = i*6.3
        for s in (-1, 1): b.hull([(x, s*y, zz) for x in (0, 9.9) for y, zz in ((5.2, z+.2), (4.2, z+.1), (1.9, z+7.3), (2.8, z+7.5))], 'steel' if i % 2 else 'dark', .25); b.bolts([(x, s*(3.75), z+5.0) for x in (7.0, 9.0)], (0, s, .3), .4, .5)
    ext(b, sym([(3.0, 25.2), (3.0, 27.0), (1.8, 27.8)]), 0, 10, 'gun', .3); return b


# C: tank trap. Crossed girders with an armoured skirt below and rams on top; you can see through the upper half.
def nodeC():
    b = B(); ringb(b, 7.4, 5.0, 0, 5, 'gun', .4)
    for a in range(4): q = Mx.Rotation(a*math.pi/2+math.pi/4, 4, 'Z'); b.hull([q @ V(p) for p in ((8.6, -1.3, 0), (8.6, 1.3, 0), (5.4, -1.3, 0), (5.4, 1.3, 0), (3.0, -1.1, 21), (3.0, 1.1, 21), (.6, -1.1, 21), (.6, 1.1, 21))], 'dark', .3, 'steel', ins=.45, dep=-.25, minA=20)
    b.box(-3.4, 3.4, -3.4, 3.4, 19, 24, 'steel', .7, 'gun', ins=.8, minA=10); b.hull([(x, y, 23.8) for x in (-2.4, 2.4) for y in (-2.4, 2.4)]+[(x, y, 30) for x in (-.7, .7) for y in (-.7, .7)], 'dark', .3)
    b.box(-2.7, 2.7, -2.7, 2.7, 24, 25.2, 'shoot', .25); return b


def armC():
    b = B(); ext(b, sym([(5.0, 0), (5.0, 1.5), (2.0, 11.5)]), 0, 10, 'dark', .35, 'steel', ins=.8, dep=-.4, minA=30)
    for z, r in ((21.2, 1.35), (12.4, 1.1)): ext(b, sym([(r, z-r), (r, z+r)]), 0, 10, 'steel', .3)
    for s in (-1, 1): b.hull([(x+d, s*.9+e, z) for x, z in ((2.2 if s > 0 else 9.6, 12.4), (9.6 if s > 0 else 2.2, 21.2)) for d in (-.7, .7) for e in (-.45, .45)], 'gun', .15)
    for s in (-1, 1): b.hull([(9.1, s*1.0, 21.0), (9.1, s*1.0, 23.0), (6.9, s*1.0, 21.0), (6.9, s*1.0, 23.0), (8.4, s*6.4, 25.8), (7.6, s*6.4, 25.8), (8.4, s*6.0, 25.2), (7.6, s*6.0, 25.2)], 'steel', .2)
    return b


# D: blast shutter. Round piston posts with deep ribbed plate between them.
def nodeD():
    b = B(); b.lathe([(0, 7.2, 'gun'), (2.2, 7.2, 'steel_e'), (3.0, 6.2, 'dark'), (8.5, 6.2, 'steel_e'), (9.2, 5.2, 'steel'), (19.5, 5.2, 'steel_e'), (20.2, 6.2, 'dark'), (25.4, 6.2, 'steel_e'), (26.4, 5.2, 'gun'), (28.0, 5.2, 'steel_e'), (28.6, 4.2, 'steel'), (30, 3.4, 'gun')], seg=12, ax='z')
    b.lathe([(22.2, 6.3, 'shoot_e'), (22.35, 6.45, 'shoot'), (23.1, 6.45, 'shoot_e'), (23.25, 6.3, 'shoot')], seg=12, ax='z')
    for i in range(4): a = math.pi/4+i*math.pi/2; b.box(*(lambda x, y: (x-1.1, x+1.1, y-1.1, y+1.1))(4.7*math.cos(a), 4.7*math.sin(a)), 8.2, 20.6, 'gun', .3)
    return b


def armD():
    b = B(); ext(b, sym([(4.4, 0), (4.4, 2.6), (3.6, 3.4)]), 0, 10, 'gun', .3); ext(b, sym([(1.7, 3), (1.7, 24)]), 0, 10, 'dark', .1)
    for x in (6.1, 8.9):
        for s in (-1, 1): b.hull([(x+d*w, s*y, z) for d in (-1, 1) for w, y, z in ((1.25, 1.6, 3.2), (1.25, 1.6, 23.6), (.7, 3.5, 4.4), (.7, 3.5, 22.4))], 'steel', .22)
    for z in (9.5, 17.0):
        for s in (-1, 1): b.box(0, 10, min(s*2.6, s*4.0), max(s*2.6, s*4.0), z, z+1.5, 'gun', .25)
    ext(b, sym([(3.9, 23.2), (3.9, 25.8), (2.6, 27.0)]), 0, 10, 'steel', .35); return b


for o_ in 'ABCD': CON['wall'+o_] = (lambda o: lambda: (part('node', globals()['node'+o]()), part('arm', globals()['arm'+o]())))(o_); RIG['wall'+o_] = lambda a, b, t: None
