"""Flamethrower turret, three designs (A, B, C). Built with the zapper's kit (zt.py) and the helpers of gases/scripts/gases.py.
Slot space x 10: 20 x 20 x 10, front = far y end; the turret may stand above its slots. Each design has a fixed bed (0), a turntable (1, turns round x 10, y 10)
and a lance (2, tilts round the x axis through y HY, z HZ), all modelled pointing at the front."""
_g = open(os.path.join(ROOT, 'gases/scripts/gases.py'), encoding='utf-8').read(); exec(compile(_g.split('# ---------- items')[0], 'gases_head', 'exec'), globals())
pair('gun_', '#4a5054', '#6c7276', '#8d9297', .62, .7, .46)
pair('brass', '#8a6a34', '#b8924e', '#8d9297', .72, .85, .36); pair('blued', '#4a4660', '#8a6a5a', '#a08468', .60, .9, .30)
M['resin'] = plain('hot_resin', '#ff9a2a', 0, .3, 2.2); M['pilot'] = plain('hot_pilot', '#fff0b8', 0, .4, 5)
GLOW = GLOW+('hot_resin', 'hot_pilot'); ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})
HY, HZ = 11.5, 11.6
box8 = lambda x0, x1, y0, y1, z0, z1, c=1: [(x, y, z) for z in (z0, z1) for x, y in ((x0+c, y0), (x1-c, y0), (x1, y0+c), (x1, y1-c), (x1-c, y1), (x0+c, y1), (x0, y1-c), (x0, y0+c))]


def bed(b, m='dark'):       # chamfered plate that fits the frame's top, with a bearing ring
    b.hull(box8(.6, 19.4, .6, 19.4, .3, 2.3, 2.2), m, .35, 'gun', ins=.8, dep=-.2, minA=60)
    b.lathe([(2.2, 7.6, 'steel_e'), (2.7, 7.9, 'steel'), (3.7, 7.9, 'steel_e'), (4.1, 7.2, 'gun')], seg=24, ax='z', c=(10, 10, 0)); return b


# ---------- A: twin tanks and a long lance ----------
def A0():
    b = bed(B())
    for x, y in ((3.1, 3.1), (16.9, 3.1), (3.1, 16.9), (16.9, 16.9)): b.lathe([(2.0, 1.75, 'steel_e'), (2.3, 1.75, 'red'), (4.0, 1.75, 'red_e'), (4.5, 1.2, 'steel_e'), (4.9, .5, 'steel_e')], seg=12, ax='z', c=(x, y, 0))
    return lampb(b, (10, 19.2, 1.3), (0, 1, 0))


def A1():
    b = B(); b.lathe([(4.0, 6.9, 'gun'), (4.3, 7.1, 'dark'), (5.3, 7.1, 'dark_e'), (5.6, 6.6, 'dark')], seg=24, ax='z', c=(10, 10, 0))
    for s in (-1, 1):       # cheeks that carry the hinge
        b.hull([(10+s*x, y, z) for x in (3.7, 5.3) for y, z in ((6.4, 5.4), (15.2, 5.4), (15.0, 7.6), (13.2, 13.0), (10.0, 13.6), (7.4, 11.0))], 'red', .28, 'red', ins=.5, dep=-.16, minA=14)
        b.rod((10+s*5.1, HY, HZ), (10+s*6.0, HY, HZ), 1.35, 'steel_e', 16); b.rod((10+s*5.9, HY, HZ), (10+s*6.3, HY, HZ), .6, 'gun', 6)
        c = (10+s*3.45, 4.9, 0)     # resin tanks
        b.lathe([(5.4, 2.2, 'steel_e'), (6.0, 3.0, 'gun_'), (14.6, 3.0, 'gun__e'), (15.8, 2.1, 'gun_'), (16.3, .9, 'steel_e'), (16.9, .8, 'brass')], seg=18, ax='z', c=c)
        for z in (7.0, 12.8): b.lathe([(z, 3.0, 'steel'), (z+.1, 3.28, 'steel_e'), (z+.9, 3.28, 'steel'), (z+1.0, 3.0, 'steel')], seg=18, ax='z', c=c)
        b.box(10+s*3.45-.55, 10+s*3.45+.55, 1.5, 2.3, 8.4, 12.4, 'resin', .1)
        for z in (8.1, 12.4): b.box(10+s*3.45-.85, 10+s*3.45+.85, 1.35, 2.4, z, z+.4, 'steel', .08)
        sweep(b, bend([(10+s*3.45, 4.9, 16.6), (10+s*3.45, 4.9, 18.0), (10+s*1.3, 8.0, 18.0), (10+s*1.3, 9.6, 13.6)], 1.6, 5), .5, 'coil', 10)
    b.box(7.2, 12.8, 6.6, 9.4, 5.4, 9.2, 'dark', .3); return b


def A2():
    b = B(); b.hull(box8(6.9, 13.1, 8.6, 14.4, 9.7, 13.7, .8), 'dark', .25, 'gun', ins=.5, dep=-.15, minA=8); b.rod((5.6, HY, HZ), (14.4, HY, HZ), .95, 'steel', 14)
    c = (10, 0, HZ); b.lathe([(14.2, 2.1, 'steel_e'), (14.9, 2.1, 'steel'), (15.0, 1.55, 'gun'), (22.6, 1.45, 'gun'), (22.8, 1.8, 'steel_e'), (23.6, 1.9, 'blued'), (26.4, 2.7, 'blued_e'), (26.7, 2.6, 'blued'), (25.0, 1.5, 'black'), (24.2, .7, 'pilot')], seg=18, ax='y', c=c)
    for y in (16.2, 18.5, 20.8): b.lathe([(y, 1.5, 'steel'), (y+.1, 2.15, 'steel_e'), (y+.9, 2.15, 'steel'), (y+1.0, 1.5, 'steel')], seg=18, ax='y', c=c)
    b.hull([(x, y, z) for x, z in ((8.0, 14.0), (12.0, 14.0), (8.6, 14.9), (11.4, 14.9)) for y in (13.0, 21.6)], 'red', .18); b.hull([(10+s*x, y, z) for s in (-1, 1) for x, z in ((.3, 13.4), (.3, 14.2)) for y in (15, 21)], 'steel', .06)
    b.rod((10, 13.6, 8.9), (10, 25.4, 8.9), .5, 'brass', 10); b.rod((10, 25.2, 8.9), (10, 26.2, 9.3), .72, 'steel_e', 10); b.rod((10, 26.0, 9.2), (10, 26.5, 9.4), .4, 'pilot', 10)
    for y in (17.0, 22.4): b.box(9.4, 10.6, y, y+.7, 8.4, 10.4, 'steel', .1)
    return b


# ---------- B: a low armoured dome with a wide slot of a mouth, one drum across the back ----------
def B0():
    b = bed(B())
    for s in (-1, 1): b.hull([(10+s*x, y, z) for x, z in ((9.2, 2.0), (7.9, 2.0), (9.2, 3.8), (8.7, 4.2)) for y in (4.4, 15.6)], 'red', .2)
    return lampb(b, (10, 19.2, 1.3), (0, 1, 0))


def B1():
    b = B(); b.lathe([(4.0, 7.0, 'gun'), (4.4, 7.5, 'dark'), (6.4, 7.6, 'dark_e'), (9.6, 6.4, 'dark'), (12.0, 4.0, 'dark_e'), (12.6, 2.6, 'steel_e')], seg=10, ax='z', c=(10, 9.4, 0))
    for s in (-1, 1): b.hull([(10+s*x, y, z) for x in (4.7, 6.7) for y, z in ((9.0, 4.6), (17.0, 4.6), (17.6, 6.4), (15.2, 11.4), (9.0, 11.8))], 'red', .3, 'red', ins=.5, dep=-.18, minA=14)
    c = (0, 2.7, 9.2); b.lathe([(1.6, 1.6, 'steel_e'), (2.2, 2.9, 'gun_'), (17.8, 2.9, 'gun__e'), (18.4, 1.6, 'steel_e')], seg=14, c=c)
    for x in (4.2, 9.3, 14.4): b.lathe([(x, 2.9, 'steel'), (x+.1, 3.2, 'steel_e'), (x+1.3, 3.2, 'steel'), (x+1.4, 2.9, 'steel')], seg=14, c=c)
    for x0, x1 in ((6.2, 8.7), (11.3, 13.8)): b.box(x0, x1, -.5, .4, 8.7, 9.8, 'resin', .1)
    for s in (-1, 1): sweep(b, bend([(10+s*8.3, 2.7, 9.2), (10+s*9.6, 2.7, 9.2), (10+s*9.6, 10.6, 9.2), (10+s*6.4, 12.4, 8.6)], 1.6, 4), .6, 'coil', 8)
    return b


def B2():
    b = B(); w = 4.4; b.hull([(10+s*x, y, z) for s in (-1, 1) for x, y, zs in ((3.6, 9.6, (7.2, 11.6)), (w, 15.0, (7.4, 11.4)), (w+.6, 20.8, (8.2, 9.0))) for z in zs], 'gun', .25)
    b.hull([(10+s*x, y, z) for s in (-1, 1) for x, y, zs in ((w-.2, 14.0, (11.3, 12.5)), (w+1.3, 22.6, (10.3, 11.3))) for z in zs], 'red', .22, 'red', ins=.5, dep=-.14, minA=12)
    b.hull([(10+s*x, y, z) for s in (-1, 1) for x, y, zs in ((w-.4, 14.4, (6.0, 7.3)), (w+1.0, 23.4, (6.7, 7.6))) for z in zs], 'blued', .2)
    for i in range(6): x = 5.9+i*1.64; b.rod((x, 19.6, 9.0), (x, 22.0, 9.0), .55, 'brass', 8); b.rod((x, 21.9, 9.0), (x, 22.2, 9.0), .34, 'pilot', 8)
    return b


# ---------- C: a caged resin bulb over three short nozzles ----------
def C0():
    b = bed(B())
    for k in range(6): a = k*math.pi/3+math.pi/6; b.hull([(10+r*C_(a+w), 10+r*S1(a+w), z) for w in (-.13, .13) for r, z in ((8.0, 2.1), (9.2, 2.1), (8.0, 4.4), (8.5, 4.4))], 'red', .18)
    return lampb(b, (10, 19.2, 1.3), (0, 1, 0))


def C1():
    b = B(); b.lathe([(4.0, 7.0, 'gun'), (4.4, 7.2, 'steel'), (5.4, 7.2, 'steel_e'), (6.6, 5.0, 'dark'), (7.6, 4.6, 'dark_e')], seg=16, ax='z', c=(10, 9, 0))
    c = V((10, 6.4, 12.4)); R = 4.1; b.lathe([(c.z-R*C_(math.pi*(k+.35)/8), R*S1(math.pi*(k+.35)/8), 'resin') for k in range(8)], seg=14, ax='z', c=(c.x, c.y, 0))
    for k in range(6): a = k*math.pi/3+.2; sweep(b, [c+V((C_(a)*(R+.45)*S1(t), S1(a)*(R+.45)*S1(t), -(R+.45)*C_(t))) for t in [math.pi*(j+.6)/8 for j in range(8)]], .42, 'steel', 6)
    b.lathe([(c.z-.5, R+.2, 'dark'), (c.z-.45, R+.85, 'dark_e'), (c.z+.45, R+.85, 'dark'), (c.z+.5, R+.2, 'dark')], seg=16, ax='z', c=(c.x, c.y, 0)); b.lathe([(16.0, 1.9, 'steel_e'), (16.8, 1.9, 'red'), (17.6, 1.2, 'red_e'), (17.9, .6, 'brass')], seg=10, ax='z', c=(c.x, c.y, 0))
    for s in (-1, 1): b.hull([(10+s*x, y, z) for x in (4.9, 6.5) for y, z in ((9.0, 5.0), (15.4, 5.0), (14.2, 10.0), (12.0, 10.8), (10.2, 9.4))], 'red', .28)
    return b


def C2():
    b = B(); z0 = 8.6; b.rod((4.6, 12.6, z0), (15.4, 12.6, z0), 1.2, 'steel', 10); b.hull(box8(5.9, 14.1, 11.0, 15.0, 6.2, 11.4, 1.2), 'dark', .3, 'gun', ins=.6, dep=-.15, minA=10)
    for x, z in ((7.8, 7.6), (12.2, 7.6), (10, 10.6)):
        b.lathe([(14.8, 1.9, 'steel_e'), (15.6, 1.9, 'steel'), (15.7, 1.3, 'gun'), (18.2, 1.3, 'brass'), (18.4, 1.6, 'blued'), (21.6, 2.25, 'blued_e'), (21.9, 2.1, 'blued'), (19.8, 1.1, 'black'), (19.4, .5, 'pilot')], seg=12, ax='y', c=(x, 0, z))
        b.lathe([(16.4, 1.3, 'steel'), (16.5, 1.75, 'steel_e'), (17.2, 1.75, 'steel'), (17.3, 1.3, 'steel')], seg=10, ax='y', c=(x, 0, z))
    for s in (-1, 1): sweep(b, bend([(10+s*2.2, 11.3, 10.6), (10+s*4.6, 11.3, 12.4), (10+s*4.6, 16.6, 10.4), (10+s*3.0, 17.4, 8.2)], 1.4, 4), .42, 'coil', 8)
    return b


ITEMS = [d+p for d in 'ABC' for p in '012']; SMALL = ()
FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None


def smooth(me):     # round surfaces run smoothly, edges over 40 degrees stay crisp: every round part needs 10 sides or more
    for f in me.polygons: f.use_smooth = True
    me.set_sharp_from_angle(angle=40*D2R)
