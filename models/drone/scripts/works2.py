"""The Droneworks in the shape the user drew (Dec 26): 2 slots wide, 3 long on the ground and 4 long above, so the upper half hangs over the gate. 14 slots, 20 x 40 x 20 dm.
The gate looks to the front (-y): the ground part is y -10..20, the upper part (z over 10) y -20..20, and nothing stands on the ground in front of y -10. Three looks, with a Journeyman (look A, the user's pick) half built inside.
Stills: designs=works2.py extra=walker_look.py looks=A,B,C st=l views= m= px=600 spp=16 dn=1."""
_w = open(os.path.join(ROOT, 'drone/scripts/works.py'), encoding='utf-8').read(); exec(compile(_w.split('# ---------- A: an open arch')[0], 'works_head', 'exec'), globals())


def bare():       # a Journeyman on the stocks: the body, four of six wheels, two of four arms, no modules yet
    b = B(); S0 = [(-4.7, 3.4, .9, .7, .6, 2.6), (-4.2, 3.4, 1.6, 1.1, .95, 3.0), (-2.6, 3.4, 1.9, 1.3, 1.15, 3.4), (2.6, 3.4, 1.9, 1.3, 1.15, 3.4), (4.2, 3.4, 1.6, 1.1, .95, 3.0), (4.7, 3.4, .9, .7, .6, 2.6)]
    _, S = shell_(b, S0, (-3.9, 3.9)); [hoop(b, near_(S, y), .14, .09) for y in (-3.95, 0, 3.95)]; eye_(b, (0, 4.72, 3.5), .5)

    def side(t):
        for y in (-3.2, 0, 3.2):
            axle(t, 1.2, 2.4, y, 1.42, .42); joint_(t, (1.95, y, 2.6), .45, .3); horn(t, [(1.95, y, 2.6), (2.05, y-.2, 2.0), (2.1, y, 1.42)], (.4, .7), (.4, .6), 'steel')
            if y > -1: at(t, wheel3(1.35, .55, 6), 0, (2.75, y, 1.42))
        horn(t, [(2.75, 5.0, 2.2), (2.75, 4.2, 3.0), (2.75, 0, 3.18), (2.75, -4.2, 3.0), (2.75, -5.0, 2.2)], (1.2, .16), (1.2, .16), 'green')
    both(b, side); [slot(b, y, 4.85, 0, False) for y in (-2.0, 2.0)]
    for i, (s, q) in enumerate(((1, 1), (-1, 1), (1, -1), (-1, -1))):
        b.lathe([(4.1, .72, 'steel_e'), (4.3, .78, 'steel'), (4.55, .7, 'steel_e'), (4.6, .4, 'gun')], ax='z', c=(s*1.35, q*3.95, 0), seg=26)
        if q > 0: arm(b, [(s*1.35, 3.95, 4.8), (s*2.3, 4.9, 6.3), (s*2.6, 6.2, 5.1)], 45, False, i, .85)
    return b


def se(v, e): return math.copysign(abs(v)**(2/e), v)


def slab(b, y0, y1, w, z, m, e=8, n=64):       # a moulded plate from y0 to y1: m = (growth, height, material)
    c, d = (y0+y1)/2, (y1-y0)/2; return skin(b, [[(se(C_((i+.5)*math.tau/n), e)*(w+o), c+se(S1((i+.5)*math.tau/n), e)*(d+o), z+h) for i in range(n)] for o, h, _ in m], lambda j, i: m[j+1][2])


def floor_(b): return slab(b, -9.8, 19.8, 9.8, 0, [(-.2, 0, ''), (0, .25, 'steel_e'), (0, .75, 'steel'), (-.25, 1.0, 'steel_e'), (-.9, 1.0, 'steel_e'), (-1.05, .82, 'dark')], 11, 72)


def ramp_(b, z=1.0):       # two grooved plates that lead down to the ground, still inside the lower part
    for s in (-1, 1): horn(b, [(s*2.75, -5.5, z+.1), (s*2.75, -8.2, z+.05), (s*2.75, -9.7, .25)], (1.9, .3), (1.9, .2), 'steel_e')
    return b


def arch(b, y, w, h, m='steel', z0=.8, W=8.6, H=18.6, g=.36): rail(b, [(-W+.2, y, z0), (-W, y, 7.5), (-W+1.1, y, H-4.4), (-W+4.6, y, H-.7), (0, y, H), (W-4.6, y, H-.7), (W-1.1, y, H-4.4), (W, y, 7.5), (W-.2, y, z0)], w, h, m, (0, 1, 0), 6); return b


def trolley(b, y, z, zc, a=30):       # a winch on the roof rails with a claw on a rod
    b.lathe([(-2.4, .7, 'gun'), (-2.2, 1.2, 'steel_e'), (-.8, 1.2, 'steel'), (-.7, .95, 'copper'), (.7, .95, 'copper'), (.8, 1.2, 'steel_e'), (2.2, 1.2, 'steel'), (2.4, .7, 'gun')], ax='x', c=(0, y, z), seg=36); b.rod((0, y, z-.8), (0, y, zc), .17, 'steel_e', 16); t = B(); put(t, claw_(3, 1.28, 2.6, 0), 1, (0, 0, 0)); return at(b, t, a, (0, y, zc-.2))


def hang(b, y, z=16.6): b.lathe([(z-.75, .2, 'eye'), (z-.7, .55, 'eye'), (z-.45, .75, 'eye'), (z-.4, 1.0, 'steel_e'), (z-.1, 1.0, 'steel'), (z+.2, .5, 'gun')], ax='z', c=(0, y, 0), seg=30); return b


# ---------- A: an open hall of ribs; the last rib hangs out over the gate ----------
def a_w(load):
    b = ramp_(floor_(B())); b.lathe([(.7, 6.4, 'gun'), (1.0, 6.3, 'steel_e'), (1.35, 6.2, 'steel'), (1.4, 5.8, 'steel_e'), (1.3, 5.6, 'dark'), (1.3, 2.2, 'dark'), (1.4, 2.1, 'steel_e'), (1.42, .8, 'gun')], ax='z', c=(0, 6, 0), seg=64)
    for y, w in ((18.1, 2.4), (5.2, 2.0), (-8.2, 2.4)):
        arch(b, y, w, 1.7); [rail(b, [(s*8.45, y, .9), (s*8.55, y, 2.0), (s*8.6, y, 3.0)], w+.5, 2.1, 'steel_e', (0, 1, 0), 2) for s in (-1, 1)]
        for s in (-1, 1): pipe(b, [(s*7.45, y+.5, 2.0), (s*7.5, y+.5, 7.5), (s*6.6, y+.5, 13.4), (s*3.6, y+.5, 16.7)], .2, 'copper' if s > 0 else 'black', 1.2)
    # the rib over the gate has no legs: it is carried by two brackets and the roof
    rail(b, [(-8.35, -18.4, 10.7), (-8.1, -18.4, 13.4), (-6.2, -18.4, 16.9), (-3.4, -18.4, 18.2), (0, -18.4, 18.6), (3.4, -18.4, 18.2), (6.2, -18.4, 16.9), (8.1, -18.4, 13.4), (8.35, -18.4, 10.7)], 2.4, 1.7, 'steel', (0, 1, 0), 6)
    for s in (-1, 1): rail(b, [(s*8.55, -7.2, 10.7), (s*8.6, -12.5, 11.0), (s*8.4, -18.9, 11.3)], 1.25, 1.3, 'steel_e', (1, 0, 0), 5); rail(b, [(s*8.6, -8.0, 14.6), (s*8.4, -13.0, 13.9), (s*8.3, -17.6, 12.0)], .7, .8, 'steel', (1, 0, 0), 5)
    n = 28      # the roof: a bowed plate over the whole length, raised bands on every rib
    def roof(y0, y1, o, m, a0=50): R = [[(C_(a)*8.4*q, y, 9.4+S1(a)*(10.1+k)) for a, q, k in [((a0+(180-2*a0)*i/n)*D2R, .98, o) for i in range(n+1)]+[((180-a0-(180-2*a0)*i/n)*D2R, .96, o-.35) for i in range(n+1)]] for y in (y0, y0+.12, y1-.12, y1)]; return skin(b, R, m)
    roof(-19.7, 19.5, 0, 'steel'); [roof(y-1.0, y+1.0, .16, 'green', 49) for y in (18.1, 5.2, -8.2, -18.4)]
    for x in (-3.3, 3.3): rail(b, [(x, 18.6, 17.6), (x, 0, 17.6), (x, -19.2, 17.6)], .8, .8, 'steel_e')
    trolley(b, -13.2, 16.5, 13.8); trolley(b, 11.6, 16.3, 11.0, 0)
    for sx in (-1, 1):
        for y, z in ((12.4, 5.0), (-.6, 5.6)): e = 1 if y > 6 else -1; r = (sx*7.7, y, z); rail(b, [(sx*8.4, 17.0 if e > 0 else -7.0, z), (sx*8.3, y+e*2.4, z), r], 1.2, 1.2, 'steel', (0, 0, 1), 3); welder(b, r, (sx*6.8, y-e*1.2, 9.8), (sx*3.6, y-e*2.0, 6.6))
    if load: drone(b, 1.4, 1, 180, 6)
    return b


# ---------- B: the kiln: a long forge drum with a lens gate, and a hood that keeps the rain off what drives out ----------
def b_w(load):
    b = floor_(B()); zc = 10.2; ro = 8.9; ri = 7.5; D = -1.2
    prof = [(-7.9, ri, 'gun'), (-8.3, ri+.35, 'steel_e'), (-8.5, ro-.5, 'steel_e'), (-8.3, ro, 'steel_e'), (-7.2, ro+.15, 'steel'), (-6.9, ro-.2, 'steel_e'), (-6.7, ro-.35, 'steel'), (-2.4, ro-.35, 'steel_e'), (-2.2, ro+.1, 'green'), (.4, ro+.1, 'steel_e'), (.6, ro-.35, 'steel'), (8.4, ro-.35, 'steel_e'), (8.6, ro+.1, 'green'), (11.2, ro+.1, 'steel_e'), (11.4, ro-.35, 'steel'), (16.0, ro-.35, 'steel_e'), (16.2, ro+.1, 'steel'), (17.4, ro+.05, 'steel_e'), (18.4, ro-1.2, 'steel'), (19.2, ro-3.6, 'steel_e'), (19.4, ro-5.2, 'gun'), (19.4, 1.2, 'gun'), (18.0, 1.2, 'dark'), (17.8, ri, 'dark')]
    ring(b, prof, 64, c=(0, D, zc), ax='y'); b.lathe([(17.9, .5, 'gun'), (18.0, 1.6, 'steel_e'), (19.35, 1.6, 'steel_e'), (19.7, 1.5, 'steel_e'), (19.9, 1.1, 'steel'), (19.95, .5, 'gun')], ax='y', c=(0, 0, zc), seg=40); lampb(b, (0, 19.9, zc), (0, 1, 0))
    for k in range(10): a = k*36*D2R; pipe(b, [(C_(a)*ri*.97, 16.4, zc+S1(a)*ri*.97), (C_(a)*ri*.93, 5, zc+S1(a)*ri*.93), (C_(a)*ri*.97, -7.4, zc+S1(a)*ri*.97)], .2, 'charge', .6)
    for k in range(12): t = B(); horn(t, [(0, -8.25, ri+.5), (.9, -8.3, ri-.45), (2.3, -8.35, ri-1.25)], (.22, 1.9), (.18, .5), 'steel_e' if k % 2 else 'steel', (0, 1, 0)); at(b, t, k*30, (0, D, zc), 'Y')
    n = 40      # the hood: the upper half of the drum drawn out over the gate, its lower edges rolled
    def half(y0, y1, r, th, m, a0=4): R = [[(C_(a)*q, y, zc+S1(a)*q) for a, q in [((a0+(180-2*a0)*i/n)*D2R, r) for i in range(n+1)]+[((180-a0-(180-2*a0)*i/n)*D2R, r-th) for i in range(n+1)]] for y in (y0, y0+.15, y1-.15, y1)]; return skin(b, R, m)
    half(-19.2, -9.0, ro-.15, .5, 'steel'); half(-19.75, -18.3, ro+.2, 1.0, 'steel_e', 3); half(-14.8, -13.0, ro+.1, .4, 'green'); half(-10.4, -9.3, ro+.15, .8, 'steel_e', 3)
    for s in (-1, 1): rail(b, [(s*(ro-.4), -9.2, zc+.55), (s*(ro-.4), -14, zc+.55), (s*(ro-.4), -19.5, zc+.55)], .95, .8, 'steel_e', (1, 0, 0), 3)
    for x in (-3.6, 3.6): pipe(b, [(x, -10.2, zc+7.4), (x, -14, zc+7.4), (x, -18.2, zc+7.4)], .22, 'charge', .3)
    trolley(b, -14.6, 16.6, 14.4)
    for y in (-6.4, 4.0, 13.6):
        for s in (-1, 1): rail(b, [(s*3.0, y, 1.3), (s*6.4, y, 2.2), (s*8.5, y, 5.4), (s*8.9, y, 8.0)], 1.9, 1.1, 'steel', (0, 1, 0), 5); rail(b, [(s*8.6, y, 1.0), (s*8.8, y, 3.4), (s*9.0, y, 6.4)], 1.5, 1.0, 'steel_e', (0, 1, 0), 3)
    for s in (-1, 1):
        rail(b, [(s*2.75, 16, 3.3), (s*2.75, 4, 3.3), (s*2.75, -5.4, 3.3), (s*2.75, -8.0, 2.1), (s*2.75, -9.7, .3)], 1.8, .35, 'steel_e', k=5)
        flame(b, (s*3.4, 14.6, 19.0), .75, (0, 0, 1)); pipe(b, [(s*3.4, 14.6, 18.4), (s*3.4, 14.6, 17.6), (s*3.0, 14.6, 16.6)], .62, 'steel_e', .5); pipe(b, [(s*9.0, 17.4, .9), (s*9.1, 17.4, 4.5), (s*9.2, 16.6, 8.4), (s*8.2, 15.6, 9.6)], .34, 'copper', 1); b.lathe([(.9, .7, 'gun'), (1.05, .75, 'steel_e'), (1.5, .6, 'steel_e'), (1.55, .4, 'gun')], ax='z', c=(s*9.0, 17.4, 0), seg=26)
    if load: drone(b, 3.45, .92, 180, -1.6)
    return b


# ---------- C: the drop press on six columns, its top plate reaching out over the gate ----------
def c_w(load):
    b = ramp_(floor_(B())); slab(b, -6.6, 17.8, 5.6, 1.0, [(0, 0, ''), (0, .4, 'steel'), (-.3, .7, 'steel_e'), (-.9, .7, 'steel_e'), (-1.05, .55, 'dark')], 6)
    for sx in (-1, 1):
        for y in (18.0, 4.9, -8.1):
            c = (sx*8.1, y, 0); b.lathe([(.9, 1.6, 'gun'), (1.1, 1.65, 'steel_e'), (2.2, 1.5, 'steel'), (2.6, 1.1, 'steel_e'), (2.7, .85, 'steel_e'), (17.4, .85, 'steel_e'), (17.5, 1.3, 'gun'), (18.0, 1.3, 'steel_e'), (18.6, 1.1, 'steel'), (18.9, .7, 'steel_e'), (19.0, .4, 'gun')], ax='z', c=c, seg=36)
            N = 11*14; sweep(b, [(c[0]+C_(i*math.tau/14)*1.1, c[1]+S1(i*math.tau/14)*1.1, 2.9+6.6*i/N) for i in range(N+1)], .15, 'copper_e', 8); b.lathe([(9.6, 1.2, 'gun'), (9.7, 1.5, 'steel_e'), (10.0, 1.55, 'steel_e'), (13.2, 1.55, 'steel'), (13.6, 1.4, 'steel_e'), (13.7, 1.1, 'gun')], ax='z', c=c, seg=36)
        for z in (3.6, 6.4): rail(b, [(sx*8.7, 16.2, z), (sx*8.8, 5, z), (sx*8.7, -6.2, z)], .3, 1.5, 'steel', (1, 0, 0), 3)       # racks of spare parts
        for j, y in enumerate((14.6, 11.4, 8.2, 1.6, -1.6, -4.8)): at(b, wheel3(1.15, .32, 6), 0 if sx > 0 else 180, (sx*9.05, y, 5.0)) if j % 3 != 1 else at(b, gear_(B(), (0, 0, 0), 1.2, ax='x'), 0, (sx*9.0, y, 5.0))
        rail(b, [(sx*8.1, -8.6, 11.0), (sx*8.1, -11.6, 14.4), (sx*7.9, -16.6, 16.5)], 1.2, 1.5, 'steel', (1, 0, 0), 5); rail(b, [(sx*8.1, -9.4, 12.9), (sx*8.1, -11.7, 15.3), (sx*7.9, -15.6, 16.8)], .8, .3, 'green', (1, 0, 0), 5)       # brackets under the overhang
    H = [(-1.6, -.5, ''), (-1.4, -.6, 'gun'), (-.35, -.1, 'dark'), (0, .4, 'steel_e'), (0, 2.6, 'steel'), (-.25, 3.0, 'steel_e'), (-1.1, 3.2, 'steel_e'), (-1.3, 3.05, 'green'), (-3.0, 3.05, 'green'), (-3.15, 3.25, 'steel_e'), (-3.5, 3.25, 'steel')]
    slab(b, -7.0, 16.9, 7.9, 10.0, H); slab(b, -19.5, 19.5, 9.2, 16.6, [(-2.2, 0, ''), (-1.9, -.1, 'gun'), (-.5, 0, 'steel_e'), (0, .5, 'steel_e'), (0, 1.5, 'steel'), (-.4, 2.0, 'steel_e'), (-1.4, 2.1, 'steel_e'), (-1.55, 1.95, 'steel')], 9)
    for y in (12.0, -1.6): b.lathe([(12.8, 1.8, 'gun'), (13.2, 2.1, 'steel_e'), (13.9, 2.0, 'steel_e'), (14.0, 1.35, 'steel_e'), (16.4, 1.35, 'steel_e'), (16.5, 2.4, 'gun'), (18.6, 2.4, 'steel_e'), (19.0, 2.2, 'steel'), (19.6, 1.7, 'steel_e'), (19.8, 1.0, 'gun')], ax='z', c=(0, y, 0), seg=48)
    for s in (-1, 1): pipe(b, [(s*2.0, 12, 19.0), (s*3.6, 11, 19.2), (s*3.6, 5, 19.2), (s*3.6, -.6, 19.2), (s*2.0, -1.6, 19.0)], .28, 'copper', .9)
    slab(b, -18.0, -10.5, 4.6, 18.4, [(0, 0, ''), (0, .35, 'steel_e'), (-.3, .55, 'steel_e'), (-.5, .42, 'green')], 6)
    trolley(b, -14.2, 15.4, 13.0); [rail(b, [(x, -10.6, 16.5), (x, -14, 16.5), (x, -18.4, 16.5)], .7, .6, 'steel_e') for x in (-2.6, 2.6)]
    for s in (-1, 1): welder(b, (s*5.2, -2.6, 9.2), (s*6.2, -1.4, 7.4), (s*4.4, 0, 6.2)); welder(b, (s*5.2, 13.4, 9.2), (s*6.2, 12.4, 7.4), (s*4.4, 11.4, 6.2))
    if load: drone(b, 1.65, .95, 180, 1.2)
    return b


LOOKS = opt.get('looks', 'A,B,C').split(','); ITEMS = [f'works2{l}{q}' for q in LOOKS for l in opt.get('st', 'l')]
for i_ in ITEMS: CON[i_] = (lambda q, l: lambda: shade(part('m', globals()[f'{q.lower()}_w'](l))))(i_[-1], i_[6] == 'l'); RIG[i_] = lambda a, b, t: None
