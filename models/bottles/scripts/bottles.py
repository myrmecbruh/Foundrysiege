"""Bottles of water, the charged power cell, and the machines that fill, empty, charge and drain them. Built with the zapper's kit (zt.py), the materials and helpers of pipes/fluid.py.
Items: decimetres, x along the belt, z up, base at 0. Modules: slot space x 10, one slot wide and deep, two high, front = far y end."""
import math
_src = open(os.path.join(ROOT, 'pipes/scripts/fluid.py'), encoding='utf-8').read(); exec(compile(_src.split('# ---------- pipe pieces')[0]+_src[_src.index('def gauge'):_src.index('def m_port')], 'fluid_head', 'exec'), globals())
pair('yel', '#b98a1c', '#dcae3a', '#8d9297', .61, None, .46); pair('copper', '#b8683a', '#e09a68', '#e8b48c', .70, .9, .30)
M['aqua'] = plain('aqua', '#2f9fd6', 0, .10); M['glass'] = plain('glass', '#2a3a3c', 0, .12); M['volt'] = plain('cool_volt', '#ff9f80', 0, .5, 1.4); M['charge'] = plain('hot_charge', '#ffe88a', 0, .4, 3)
GLOW = ('cool', 'hot', 'cool_water', 'cool_volt', 'hot_charge')
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


# ---------- items ----------
def bottle(b, full, c=(0, 0, 0), s=1, flip=False):      # thick glass in a steel cage, valve on top
    t = B(); g = full if isinstance(full, str) else 'aqua' if full else 'glass'     # or the name of what is in it
    t.lathe([(0, 1.35, 'steel_e'), (.12, 1.6, 'dark'), (.5, 1.6, 'steel_e'), (.58, 1.42, g), (2.35, 1.42, g), (2.75, 1.05, g), (3.0, .62, 'steel_e'), (3.12, .8, 'green'), (3.5, .8, 'green_e'), (3.56, .55, 'steel_e'), (3.85, .5, 'steel_e')], seg=12, ax='z')
    for k in range(4):
        a = k*math.pi/2+math.pi/4; u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0)); t.hull([u*r+w*h*.17+V((0, 0, z)) for h in (-1, 1) for r, z in ((1.38, .3), (1.68, .3), (1.68, 2.25), (1.38, 2.25))], 'steel', .06)
    t.lathe([(1.5, 1.44, 'steel_e'), (1.55, 1.66, 'steel'), (1.8, 1.66, 'steel_e'), (1.85, 1.44, 'steel')], seg=12, ax='z')
    for v in t.bm.verts: v.co = V((c[0]+v.co.x*s, c[1]+v.co.y*(-s if flip else s), c[2]+v.co.z*(-s if flip else s)))
    return b.add(t.bm)


def bot(): return bottle(B(), False)


def botw(): return bottle(B(), True)


def celb(b, lit, c=(0, 0, 0), s=1):     # the power cell of region_items/mats.py; charged: hot rods and a yellow lid
    t = B(); slab_(t, 0, .5, 'dark'); slab_(t, 1.85, 2.3, 'yel' if lit else 'gun'); m = 'charge' if lit else 'volt'
    for x in (-1.15, 0, 1.15):
        for y in (-.62, .62): t.lathe([(.42, .52, 'copper_e'), (.62, .52, m), (1.72, .52, 'copper_e'), (1.92, .52, 'copper')], seg=8, c=(x, y, 0), ax='z')
    for x in (-1.82, 1.82):
        for y in (-1.25, 1.25): t.box(x-.2, x+.2, y-.2, y+.2, .3, 2.05, 'steel', .07)
    for x in (-1.05, 1.05): t.lathe([(2.2, .5, 'copper'), (2.6, .5, 'copper_e'), (2.7, .38, m if lit else 'copper_e')], seg=8, c=(x, 0, 0), ax='z')
    if lit: t.box(-.35, .35, -1.0, 1.0, 2.28, 2.42, 'charge', .04)
    for v in t.bm.verts: v.co = V((c[0]+v.co.x*s, c[1]+v.co.y*s, c[2]+v.co.z*s))
    return b.add(t.bm)


def slab_(b, z0, z1, m): return b.hull([(x*s, y*q, z) for x, y in ((2.05, 1.15), (1.7, 1.5)) for s in (-1, 1) for q in (-1, 1) for z in (z0, z1)], m, .1)


def celc(): return celb(B(), True)


# ---------- modules ----------
def base(b, m='dark'):
    b.hull([(x, y, z) for x in (.4, 9.6) for y in (.5, 9.5) for z in (.3, 2.6)], m, .35)
    for x in (.4, 8.4): b.box(x, x+1.2, .7, 2.4, 2.2, 19.2, 'steel', .22)
    return b


def m_fill():        # a bottle stands in the niche; the tank above pushes the filling head (m_fill1) down onto its valve
    b = base(B()); b.box(1.4, 8.6, .8, 3.0, 2.4, 12.4, 'gun', .25); b.box(1.9, 8.1, 3.2, 8.9, 2.5, 3.3, 'green', .25)
    bottle(b, True, (5, 6.0, 3.3), 1.55)
    b.lathe([(13.0, 3.4, 'steel_e'), (13.3, 4.1, 'pipe'), (18.0, 4.1, 'pipe_e'), (18.8, 3.4, 'pipe'), (19.3, 1.6, 'steel_e')], seg=14, ax='z', c=(5, 5.3, 0))
    for z in (14.2, 17.0): b.lathe([(z, 4.1, 'green'), (z+.1, 4.32, 'green'), (z+.55, 4.32, 'green_e'), (z+.65, 4.1, 'green')], seg=14, ax='z', c=(5, 5.3, 0))
    sweep(b, bend([(5, 1.6, 16), (5, .9, 16), (1.9, .9, 14), (1.9, .9, 3)], .9, 3), .6, 'coil', 8)
    gauge(b, (5, 9.0, 16.0), (0, 1, 0), .8); return lampb(b, (8.9, 9.2, 1.5), (0, 1, 0))


def m_fill1():       # filling head, at rest up under the tank
    b = B(); b.rod((5, 6.0, 9.9), (5, 6.0, 14.5), .55, 'steel_e', 8); return b.lathe([(9.5, 1.1, 'steel_e'), (9.7, 1.5, 'gun'), (10.6, 1.5, 'steel_e'), (11.2, .8, 'gun')], seg=10, ax='z', c=(5, 6.0, 0))


def m_drain():       # a bottle upside down in a funnel over the tank; the valve wheel in front (m_drain1) turns
    b = base(B()); b.hull([(x, y, z) for x in (1.0, 9.0) for y in (1.2, 8.4) for z in (2.4, 8.6)], 'pipe', .7, 'pipe_e', ins=.8, dep=-.2, minA=22)
    b.lathe([(8.4, 1.6, 'steel_e'), (9.2, 1.9, 'green'), (11.6, 3.7, 'green_e'), (12.0, 3.7, 'steel_e'), (12.0, 3.2, 'gun'), (10.0, 1.6, 'black')], seg=14, ax='z', c=(5, 5.2, 0))
    bottle(b, True, (5, 5.2, 16.0), 1.55, True)
    for s in (-1, 1): b.hull([(5+s*x, y, z) for x in (3.0, 3.7) for y in (4.3, 6.1) for z in (11.4, 17.2)], 'steel', .15)
    b.lathe([(16.0, 2.7, 'steel_e'), (16.2, 3.2, 'dark'), (17.0, 3.2, 'steel_e'), (17.3, 2.2, 'steel')], seg=12, ax='z', c=(5, 5.2, 0)); b.box(1.2, 8.8, .9, 2.4, 17.0, 18.8, 'steel', .2); b.box(4.0, 6.0, 1.6, 5.4, 17.1, 17.9, 'steel', .2)
    b.rod((5, 8.2, 5.4), (5, 9.0, 5.4), .7, 'steel_e', 8); gauge(b, (2.2, 8.3, 7.4), (0, 1, 0), .55); return lampb(b, (8.9, 9.2, 1.5), (0, 1, 0))


def m_drain1():      # wheel round (5, y, 5.4)
    b = B(); W = [V((5+2.0*C_(k*math.tau/16), 9.3, 5.4+2.0*S1(k*math.tau/16))) for k in range(17)]; sweep(b, W, .32, 'green', 6, caps=False)
    for k in range(3): a = k*math.tau/3; b.rod((5, 9.3, 5.4), (5+1.95*C_(a), 9.3, 5.4+1.95*S1(a)), .22, 'steel', 6)
    return b.rod((5, 8.9, 5.4), (5, 9.6, 5.4), .5, 'steel_e', 8)


def m_charg():       # copper jaws round a cell, a tall coil on top; the contact yoke (m_charg1) comes down on the cell [picked: option B]
    b = B(); b.box(.4, 9.6, .4, 9.6, .1, 1.8, 'dark', .3); celb(b, True, (5, 5, 1.9), 1.5)
    for x, s in ((.4, 1), (9.6, -1)): b.hull([(x+s*a, y, z) for a, z in ((0, 1.6), (1.4, 1.6), (1.4, 6.0), (0, 9.4), (2.0, 8.4)) for y in (2.2, 7.8)], 'copper', .22); b.box(min(x, x+s*1.9), max(x, x+s*1.9), 3.2, 6.8, 3, 4.6, 'yel', .2)
    b.hull([(x, y, z) for x in (.8, 9.2) for y in (1, 9) for z in (8.9, 10.4)], 'steel', .3); b.lathe([(10.4, 2.0, 'gun'), (17.6, 2.0, 'gun')], seg=12, ax='z', c=(5, 5, 0))
    for i in range(6): ring(b, (5, 5, 0), 'z', 1.9, 3.7, 10.7+i*1.17, 11.4+i*1.17, 'copper', 14)
    b.lathe([(17.6, 3.2, 'yel'), (18.6, 3.4, 'yel_e'), (19.6, 1.8, 'charge')], seg=12, ax='z', c=(5, 5, 0)); return lampb(b, (5, 9.0, 9.6), (0, 1, 0))


def m_charg1():      # yoke with two contacts, sliding 1.3 down along z
    b = B(); b.box(2.7, 7.3, 4.4, 5.6, 7.9, 8.7, 'yel', .18); b.rod((5, 5, 8.6), (5, 5, 10.2), .55, 'steel_e', 8)
    for x in (3.42, 6.58): b.lathe([(7.25, .6, 'copper_e'), (7.45, .8, 'copper'), (8.0, .8, 'copper_e')], seg=8, ax='z', c=(x, 5, 0))
    return b


def m_sock():        # the cell stands in a cup; two heavy cables climb over it into the back [picked: option C]
    b = B(); b.lathe([(.1, 4.6, 'steel_e'), (.5, 4.8, 'dark'), (3.0, 4.8, 'steel_e'), (3.4, 4.3, 'yel'), (4.2, 4.3, 'yel_e'), (4.3, 3.6, 'gun')], seg=8, ax='z', c=(5, 5, 0)); celb(b, True, (5, 5, 4), 1.75)
    b.hull([(x, y, z) for x in (.8, 9.2) for y, z in ((.4, 2), (2.0, 2), (2.0, 13), (7.6, 14.6), (7.6, 17.4), (3, 19.6), (.4, 19.6))], 'steel', .35)
    for x in (3.2, 6.8): sweep(b, bend([(x, 5, 8.6), (x, 5, 11.2), (x, 8.4, 11.2), (x, 8.4, 16), (x, 7, 16)], 1.3, 6), .65, 'gun', 8); b.lathe([(8.2, .95, 'copper_e'), (9.4, .95, 'copper')], seg=8, ax='z', c=(x, 5, 0))
    b.box(2.0, 8.0, 7.4, 8.0, 14.9, 17.0, 'yel', .15); return lampb(b, (5, 4.9, 18.7), (0, .75, .65))


ITEMS = ['bot', 'botw', 'celc', 'm_fill', 'm_fill1', 'm_drain', 'm_drain1', 'm_charg', 'm_charg1', 'm_sock']
SMALL = ('bot', 'botw', 'celc')
FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
