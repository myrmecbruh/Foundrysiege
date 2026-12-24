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
def tankb(m):       # a fat gas cylinder lying in a cradle, valve and guard at one end
    b = B(); z = 1.75
    b.lathe([(-2.0, .5, m), (-1.85, 1.05, m), (-1.4, 1.38, m+'_e'), (1.05, 1.38, m+'_e'), (1.45, 1.05, m), (1.6, .55, 'steel_e'), (1.75, .5, 'steel_e')], seg=14, c=(0, 0, z))
    for x in (-1.1, .75): b.lathe([(x-.2, 1.36, 'steel_e'), (x-.14, 1.56, 'steel'), (x+.14, 1.56, 'steel_e'), (x+.2, 1.36, 'steel')], seg=14, c=(0, 0, z)); b.hull([(x+a, y, q) for a in (-.24, .24) for y, q in ((-1.45, 0), (1.45, 0), (1.45, .25), (1.15, 1.1), (-1.15, 1.1), (-1.45, .25))], 'dark', .07)
    for y in (-1.0, 1.0): b.box(-1.5, 1.15, y-.16, y+.16, .02, .34, 'steel', .05)
    b.rod((1.7, 0, z), (2.15, 0, z), .34, 'copper', 8); b.lathe([(z+.2, .22, 'steel_e'), (z+.75, .22, 'steel_e')], seg=6, ax='z', c=(1.95, 0, 0)); b.lathe([(z+.72, .5, 'green_e'), (z+.95, .5, 'green')], seg=8, ax='z', c=(1.95, 0, 0)); return b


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
def m_burn():       # two slots wide, one deep, one high: a firebox with a barred mouth, heat pipes over the top
    b = B(); b.hull([(x, y, z) for x in (.5, 19.5) for y in (.6, 8.4) for z in (.3, 6.4)]+[(x, y, 7.6) for x in (1.6, 18.4) for y in (1.6, 7.2)], 'dark', .4)
    for x in (.3, 18.3): b.box(x, x+1.4, .9, 8.9, .2, 7.0, 'steel', .22)
    b.box(3.0, 13.4, 8.0, 8.7, 1.3, 6.2, 'fire', .1); b.hull([(x, y, z) for x in (2.4, 14.0) for y in (8.2, 9.5) for z in (.7, 1.5)], 'oran', .12); b.hull([(x, y, z) for x in (2.4, 14.0) for y in (8.2, 9.5) for z in (6.0, 6.9)], 'oran', .12)
    for x in (2.4, 13.1): b.box(x, x+.9, 8.2, 9.5, .7, 6.9, 'oran', .12)
    for i in range(5): b.box(4.4+i*1.75, 4.9+i*1.75, 8.6, 9.2, 1.4, 6.1, 'gun', .06)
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


def m_sep():        # full cube: a frosted cold column and a squat one, a compressor wheel in front (m_sep1)
    b = B(); b.hull([(x, y, z) for x in (.5, 19.5) for y in (.5, 19.5) for z in (.3, 2.8)], 'dark', .4)
    for x in (.7, 17.5):
        for y in (.7, 17.5): b.box(x, x+1.8, y, y+1.8, 2.4, 6.0, 'steel', .25)
    b.lathe([(2.6, 4.2, 'steel_e'), (3.0, 4.6, 'oxy'), (16.6, 4.6, 'oxy_e'), (18.4, 3.4, 'oxy'), (19.2, 1.4, 'steel_e')], seg=18, ax='z', c=(6.2, 6.4, 0))
    b.lathe([(2.6, 3.5, 'steel_e'), (3.0, 3.9, 'nit'), (11.6, 3.9, 'nit_e'), (13.0, 2.8, 'nit'), (13.6, 1.3, 'steel_e')], seg=18, ax='z', c=(14.6, 5.4, 0))
    for c, r, zs in (((6.2, 6.4, 0), 4.6, (4.2, 9.6, 15.4)), ((14.6, 5.4, 0), 3.9, (4.2, 10.4))):
        for z in zs: b.lathe([(z, r, 'steel'), (z+.12, r+.3, 'steel_e'), (z+.75, r+.3, 'steel'), (z+.88, r, 'steel')], seg=18, ax='z', c=c)
    sweep(b, bend([(6.2, 6.4, 18.8), (6.2, 6.4, 19.3), (14.6, 5.4, 19.3), (14.6, 5.4, 13.2)], 1.6, 4), .55, 'coil', 8)
    sweep(b, bend([(10.2, 8.6, 6.6), (13.0, 10.6, 6.6), (16.6, 10.6, 6.6), (16.6, 15.0, 6.6)], 1.2, 4), .75, 'coil', 8)
    b.box(8.0, 18.2, 10.6, 17.0, 2.6, 4.0, 'steel', .25); b.lathe([(11.0, 2.8, 'steel_e'), (11.4, 3.4, 'gun'), (15.8, 3.6, 'gun'), (16.2, 4.0, 'blue'), (18.0, 4.0, 'blue_e'), (18.2, 3.5, 'steel_e'), (16.6, 3.3, 'black')], seg=18, ax='y', c=(13.4, 0, 7.0))
    b.box(2.0, 6.6, 12.6, 18.4, 2.6, 7.6, 'gun', .3); b.box(2.7, 3.9, 18.3, 18.6, 3.6, 6.8, 'frost', .05); b.box(4.6, 5.8, 18.3, 18.6, 3.6, 6.8, 'frost', .05); return lampb(b, (18.2, 19.3, 1.5), (0, 1, 0))


def m_sep1():       # the compressor wheel, turning round the y axis at x 13.4, z 7.0
    b = B(); b.lathe([(16.8, 1.1, 'steel'), (17.8, 1.1, 'steel_e'), (18.5, .4, 'steel_e')], seg=10, ax='y', c=(13.4, 0, 7.0))
    for k in range(9):
        a = k*math.tau/9; u = V((C_(a), 0, S1(a))); w = V((-u.z, 0, u.x)); c = V((13.4, 0, 7.0))
        b.hull([c+u*r+w*(s*h+q)+V((0, y+s*.4, 0)) for r, h, q in ((.9, .25, 0), (3.2, .6, .3)) for s in (-1, 1) for y in (17.2, 17.45)], 'steel', 0)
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
