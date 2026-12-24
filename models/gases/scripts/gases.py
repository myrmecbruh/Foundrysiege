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
    b.lathe([(z+r-.12, .42, 'steel_e'), (z+r+.12, .42, 'steel_e'), (z+r+.15, .62, 'green_e'), (z+r+.45, .62, 'green'), (z+r+.52, .5, 'green_e')], seg=10, ax='z'); return b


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


def m_turb():       # two slots wide, one deep, one high: a stepped casing on a bed; the open end shows the wheel (m_turb1)
    b = B(); b.box(.5, 19.5, 1.0, 9.0, .3, 1.8, 'dark', .3); z = 5.3
    for x in (3.4, 13.6): b.hull([(x+a, y, q) for a in (-.8, .8) for y, q in ((1.6, 1.6), (8.4, 1.6), (7.4, 4.2), (2.6, 4.2))], 'steel', .15)
    b.lathe([(1.0, 1.0, 'steel_e'), (1.1, 2.0, 'gun'), (2.4, 2.4, 'pipe'), (4.6, 2.5, 'pipe_e'), (5.0, 3.0, 'pipe'), (8.4, 3.2, 'pipe_e'), (8.8, 3.7, 'pipe'), (13.4, 4.0, 'pipe_e'), (15.2, 4.25, 'dark'), (18.6, 4.25, 'steel_e'), (18.8, 3.8, 'gun'), (15.8, 3.6, 'black')], seg=18, c=(0, 5, z))
    for x, r in ((4.75, 2.75), (8.6, 3.5), (14.4, 4.2)): b.lathe([(x-.4, r, 'yel'), (x-.32, r+.32, 'yel'), (x+.32, r+.32, 'yel_e'), (x+.4, r, 'yel')], seg=18, c=(0, 5, z))
    b.bolts([(14.85, 5+4.0*C_(k*math.pi/6), z+4.0*S1(k*math.pi/6)) for k in range(12)], (1, 0, 0), .24, .2)
    sweep(b, bend([(6.7, 8.0, 5.6), (6.7, 9.2, 5.6), (6.7, 9.2, 1.6)], .8, 3), .6, 'coil', 8); gauge(b, (11.0, 8.6, 5.8), (0, 1, 0), .6); return lampb(b, (17.6, 8.8, 1.1), (0, 1, 0))


def m_turb1():      # the wheel, turning round the x axis at y 5, z 5.3
    b = B(); b.lathe([(16.2, 1.2, 'steel'), (17.6, 1.2, 'steel_e'), (18.6, .5, 'steel_e'), (18.9, .15, 'steel_e')], seg=10, c=(0, 5, 5.3))
    for k in range(11):
        a = k*math.tau/11; u = V((0, C_(a), S1(a))); w = V((0, -u.z, u.y)); c = V((0, 5, 5.3))
        b.hull([c+u*r+w*(s*h+q)+V((x+s*.5, 0, 0)) for r, h, q in ((1.0, .22, 0), (3.45, .5, .25)) for s in (-1, 1) for x in (16.6, 16.85)], 'steel', 0)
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


def m_harm():       # armour block two slots wide: pearl scales on steel, liquid metal standing in the joints
    b = B(); b.box(.4, 19.6, 1.2, 7.4, .3, 9.7, 'dark', .4); b.box(1.2, 18.8, 6.8, 7.9, 1.0, 9.0, 'lmet', .3)
    n = 0
    for r in range(3):
        for i in range(5 if r % 2 else 4):
            w = 4.3; x0 = 1.0+(i*w if r % 2 == 0 else i*w-w/2); x0, x1 = max(1.0, x0+.18), min(19.0, x0+w-.18)
            if x1-x0 < 1: continue
            z0 = .95+r*2.75; z1 = z0+2.45; d = 1.25; n += 1
            b.hull([(x, 7.4, z) for x in (x0, x1) for z in (z0, z1)]+[(x, 7.4+d, z) for x in (x0+.4, x1-.4) for z in (z0+.35, z1-.6)], ('nacre', 'nacre2', 'nacre3')[(i+2*r+n) % 3], .14)
    for x in (.3, 18.5):
        for z in (.2, 8.6): b.box(x, x+1.2, 1.0, 9.4, z, z+1.2, 'red', .2)
    for x in (.3, 18.7): b.box(x, x+1.0, 1.4, 8.6, 1.2, 8.8, 'steel', .2)
    return b.bolts([(x, 9.4, z) for x in (.9, 19.1) for z in (.8, 9.2)], (0, 1, 0), .3, .22)


ITEMS = ['tank', 'tanko', 'tankn', 'botl', 'amp', 'm_burn', 'm_turb', 'm_turb1', 'm_sep', 'm_sep1', 'm_harm']
SMALL = ('tank', 'tanko', 'tankn', 'botl', 'amp')
FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
