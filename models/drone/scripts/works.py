"""The drone works for the picker, three looks: the machine that builds every drone of tier 2 and up, the counterpart of Desynced's Robotics Assembler. A module of 2 x 2 x 2 slots, 20 dm a side, its gate to the front (-y), where the finished drone drives out.
workl = with a Salamander half built inside. Stills: designs=works.py extra=walker_look.py looks=A,B,C views= m= px=600 spp=16 dn=1."""
_t = open(os.path.join(ROOT, 'drone/scripts/tier2.py'), encoding='utf-8').read(); exec(compile(_t.split("FAM = opt.get('fam'")[0], 'tier2_head', 'exec'), globals())


def bare():       # a Salamander on the stocks: body, wheels and one arm; the tail, second arm and module still to come
    b = B(); S0 = [(-3.8, 2.6, .85, .7, .6, 2.4), (-2.4, 2.5, 1.35, .95, .85, 2.8), (0, 2.5, 1.7, 1.0, .95, 3.0), (2.2, 2.5, 1.45, .95, .85, 2.8), (3.4, 2.55, 1.0, .75, .7, 2.6), (4.2, 2.5, 1.18, .8, .7, 2.6), (5.2, 2.35, 1.05, .65, .6, 2.5), (5.9, 2.2, .6, .42, .4, 2.3)]
    _, S = shell_(b, S0, (-9, -8)); [hoop(b, near_(S, y), .12, .08) for y in (-3.6, 3.15)]; both(b, lambda t: eye_(t, (.82, 5.1, 2.72), .3, (.55, 1, .35)))

    def side(t):
        for y, a in ((2.7, 1), (-2.4, -1)): horn(t, [(1.2, y-a*.5, 2.6), (2.0, y-a*.1, 3.1), (2.75, y+a*.2, 1.75)], (1.0, .6), (.6, .5), 'steel', (0, 1, 0)); at(t, wheel3(1.5, .5, 6), 0, (3.3, y+a*.2, 1.58))
    both(b, side); slot(b, .1, 3.72, 0, False); return arm(b, [(1.1, 3.5, 3.3), (1.75, 4.5, 4.75), (2.0, 6.4, 4.45)], 90, False, 0, .85)


def drone(b, z, s=.98, a=180, y=.2): return put(b, bare(), s, (0, y, z), a)


def rail(b, P, w, h, m='steel', side=(1, 0, 0), k=5): return horn(b, P, (w, h), (w, h), m, side, k=k, e=4)


def welder(b, root, el, tip, m='green'):       # a jointed arm that ends in a hot tip
    P = [V(root), V(el), V(tip)]; sd = V((0, 0, 1)).cross(P[2]-P[0]).normalized()
    for i, (w, h) in enumerate(((1.0, 1.15), (.8, .85))):
        p, q = P[i], P[i+1]; mm = (p+q)/2; u = sd.cross((q-p).normalized()); u = u if u.z > 0 else -u; horn(b, [p, mm+u*.15, q], (w, h), (w*.75, h*.7), 'steel', sd); horn(b, [p.lerp(q, .2)+u*h*.5, mm+u*h*.62, p.lerp(q, .8)+u*h*.4], (w*.6, .16), (w*.5, .12), m, sd)
        pipe(b, [tuple(p.lerp(q, .05)+sd*w*.55), tuple(mm+sd*w*.62-u*.5), tuple(p.lerp(q, .95)+sd*w*.45)], .1, 'copper')
    for p, r in zip(P[:2], (.85, .65)): t = B(); joint_(t, (0, 0, 0), r, r*.95); bmesh.ops.transform(t.bm, matrix=Mx.Translation(p) @ V(sd).to_track_quat('X', 'Z').to_matrix().to_4x4(), verts=t.bm.verts); b.add(t.bm)
    t = B(); t.lathe([(-.4, .3, 'gun'), (-.3, .5, 'steel_e'), (.2, .46, 'steel'), (.5, .24, 'copper_e'), (1.0, .14, 'copper'), (1.02, .12, 'eye'), (1.2, .05, 'eye')], ax='z', seg=22); d = (P[2]-P[1]+V((0, 0, -1.5))).normalized(); bmesh.ops.transform(t.bm, matrix=Mx.Translation(P[2]) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); return b.add(t.bm)


def base(b, z=1.0, m='gun'):       # a moulded floor plate with a dished rim and a ramp at the gate
    n = 48; e = 9; R = [(9.6, 0, 'gun'), (9.8, .25, 'steel_e'), (9.8, z-.25, 'steel'), (9.55, z, 'steel_e'), (8.9, z, 'steel_e'), (8.75, z-.18, 'dark')]
    f = lambda v: math.copysign(abs(v)**(2/e), v); skin(b, [[(f(C_((i+.5)*math.tau/n))*r, f(S1((i+.5)*math.tau/n))*r, h) for i in range(n)] for r, h, _ in R], lambda j, i: R[j+1][2]); return b


def lampset(b, x, y, z): b.lathe([(z, .4, 'gun'), (z+.15, .5, 'steel_e'), (z+.3, .42, 'steel_e'), (z+.32, .34, 'eye'), (z+.75, .3, 'eye'), (z+.85, .12, 'steel_e')], ax='z', c=(x, y, 0), seg=24); return b


# ---------- A: an open arch with four welding arms round a turntable ----------
def a_w(load):
    b = base(B()); b.lathe([(.8, 6.6, 'gun'), (1.0, 6.5, 'steel_e'), (1.35, 6.4, 'steel'), (1.4, 5.9, 'steel_e'), (1.3, 5.7, 'dark'), (1.3, 2.2, 'dark'), (1.4, 2.1, 'steel_e'), (1.42, .8, 'gun')], ax='z', seg=64)
    for y, w in ((6.2, 2.6), (-6.2, 2.2)):       # two moulded ribs, one behind and one over the gate
        rail(b, [(-8.4, y, .8), (-8.7, y, 7.5), (-7.6, y, 14.2), (-4.0, y, 17.9), (0, y, 18.6), (4.0, y, 17.9), (7.6, y, 14.2), (8.7, y, 7.5), (8.4, y, .8)], w, 1.7, 'steel', (0, 1, 0), 6); rail(b, [(-7.5, y, 15.6), (-4.2, y, 18.75), (0, y, 19.55), (4.2, y, 18.75), (7.5, y, 15.6)], w*.62, .4, 'green', (0, 1, 0), 6)
        for s in (-1, 1): b.lathe([(.8, 1.9, 'gun'), (1.0, 2.0, 'steel_e'), (2.1, 1.8, 'steel'), (2.3, 1.5, 'steel_e')], ax='z', c=(s*8.0, y, 0), seg=32) if 0 else rail(b, [(s*8.45, y, .9), (s*8.6, y, 2.0), (s*8.65, y, 3.0)], w+.5, 2.15, 'steel_e', (0, 1, 0), 2); pipe(b, [(s*7.5, y+.6, 2.0), (s*7.6, y+.6, 7.5), (s*6.7, y+.6, 13.4), (s*3.6, y+.6, 16.8)], .22, 'copper' if s > 0 else 'black', 1.2)
    for x in (-3.4, 3.4): rail(b, [(x, 6.3, 17.7), (x, 0, 18.1), (x, -6.3, 17.7)], .9, .9, 'steel_e')
    b.lathe([(-2.2, .7, 'gun'), (-2.0, 1.3, 'steel_e'), (2.0, 1.3, 'steel'), (2.2, .7, 'gun')], ax='x', c=(0, 1.0, 17.2), seg=34); b.rod((0, 1.0, 16), (0, 1.0, 9.6 if load else 12), .16, 'steel_e', 14); t = B(); put(t, claw_(3, 1.28, 2.6, 0), 1, (0, 0, 0)); at(b, t, 30, (0, 1.0, 9.4 if load else 11.8))
    for i, (sx, sy) in enumerate(((1, 1), (-1, 1), (1, -1), (-1, -1))):
        r = (sx*7.7, sy*3.3, 4.6 if sy > 0 else 5.6); rail(b, [(sx*8.4, sy*5.6, r[2]), (sx*8.2, sy*4.4, r[2]), r], 1.3, 1.3, 'steel', (0, 0, 1), 3); welder(b, r, (sx*6.9, sy*2.2, 9.6), (sx*3.5, sy*1.9, 6.6 if sy > 0 else 6.0))
    [lampset(b, s*3.0, -6.2, 19.0) for s in (-1, 1)]
    if load: drone(b, 1.4)
    return b


# ---------- B: a kiln, a round forge drum with an iris gate; the drone comes out of the fire ----------
def b_w(load):
    b = base(B()); zc = 10.2; ro = 8.9; ri = 7.5; n = 64
    prof = [(-7.9, ri, 'gun'), (-8.3, ri+.35, 'steel_e'), (-8.5, ro-.5, 'steel_e'), (-8.3, ro, 'steel_e'), (-7.2, ro+.15, 'steel'), (-6.9, ro-.2, 'steel_e'), (-6.7, ro-.35, 'steel'), (-2.4, ro-.35, 'steel_e'), (-2.2, ro+.1, 'green'), (.4, ro+.1, 'steel_e'), (.6, ro-.35, 'steel'), (5.4, ro-.35, 'steel_e'), (5.6, ro+.1, 'steel'), (6.8, ro+.05, 'steel_e'), (7.8, ro-1.2, 'steel'), (8.6, ro-3.6, 'steel_e'), (8.8, ro-5.2, 'gun'), (8.8, 1.2, 'gun'), (7.4, 1.2, 'dark'), (7.2, ri, 'dark')]
    ring(b, prof, n, c=(0, 0, zc), ax='y')
    b.lathe([(7.3, .5, 'gun'), (7.4, 1.6, 'steel_e'), (8.75, 1.6, 'steel_e'), (9.1, 1.5, 'steel_e'), (9.3, 1.1, 'steel'), (9.35, .5, 'gun')], ax='y', c=(0, 0, zc), seg=40); lampb(b, (0, 9.3, zc), (0, 1, 0))
    for k in range(10): a = k*36*D2R; pipe(b, [(C_(a)*ri*.97, 6.6, zc+S1(a)*ri*.97), (C_(a)*ri*.93, 0, zc+S1(a)*ri*.93), (C_(a)*ri*.97, -6.4, zc+S1(a)*ri*.97)], .2, 'charge', .6)       # glowing heaters
    for k in range(12):       # the gate: twelve curved blades, drawn back into the rim
        t = B(); horn(t, [(0, -8.25, ri+.5), (.9, -8.3, ri-.45), (2.3, -8.35, ri-1.25)], (.22, 1.9), (.18, .5), 'steel_e' if k % 2 else 'steel', (0, 1, 0)); at(b, t, k*30, (0, 0, zc), 'Y')
    for k in range(12): a = (k*30+15)*D2R; b.lathe([(-8.75, .2, 'steel_e'), (-8.5, .34, 'steel_e'), (-8.3, .36, 'gun')], ax='y', c=(C_(a)*(ro-.35), 0, zc+S1(a)*(ro-.35)), seg=6)
    for y in (-4.4, 3.2):       # saddles
        for s in (-1, 1): rail(b, [(s*3.0, y, 1.3), (s*6.4, y, 2.2), (s*8.5, y, 5.4), (s*8.9, y, 8.0)], 1.9, 1.1, 'steel', (0, 1, 0), 5); rail(b, [(s*8.6, y, 1.0), (s*8.8, y, 3.4), (s*9.0, y, 6.4)], 1.5, 1.0, 'steel_e', (0, 1, 0), 3)
    for s in (-1, 1):       # rails the drone rolls out on
        rail(b, [(s*3.25, 6.2, 3.55), (s*3.25, 0, 3.55), (s*3.25, -7.6, 3.55), (s*3.25, -9.2, 2.6), (s*3.25, -9.7, 1.0)], 1.5, .35, 'steel_e', k=4); [b.lathe([(1.0, .5, 'gun'), (1.2, .4, 'steel_e'), (3.4, .4, 'steel'), (3.5, .6, 'steel_e')], ax='z', c=(s*3.25, y, 0), seg=20) for y in (-7.4,)]
        flame(b, (s*3.4, 5.6, 19.0), .75, (0, 0, 1)); pipe(b, [(s*3.4, 5.6, 18.4), (s*3.4, 5.6, 17.6), (s*3.0, 5.6, 16.6)], .62, 'steel_e', .5); pipe(b, [(s*9.0, 6.4, .9), (s*9.1, 6.4, 4.5), (s*9.2, 6.2, 8.4), (s*8.2, 6.0, 9.6)], .34, 'copper', 1); b.lathe([(.9, .7, 'gun'), (1.05, .75, 'steel_e'), (1.5, .6, 'steel_e'), (1.55, .4, 'gun')], ax='z', c=(s*9.0, 6.4, 0), seg=26)
    lampset(b, 0, -7.2, 19.2)
    if load: drone(b, 3.72, .95, 180, .3)
    return b


# ---------- C: a drop press: four guide columns, a heavy head that comes down on the drone, parts racks at the back ----------
def c_w(load):
    b = base(B()); n = 56; e = 6; f = lambda v: math.copysign(abs(v)**(2/e), v)

    def slab(z, w, d, m, y=0): return skin(b, [[(f(C_((i+.5)*math.tau/n))*(w+o), y+f(S1((i+.5)*math.tau/n))*(d+o), z+h) for i in range(n)] for o, h, _ in m], lambda j, i: m[j+1][2])
    slab(1.0, 6.4, 7.2, [(0, 0, ''), (0, .5, 'steel'), (-.3, .8, 'steel_e'), (-.9, .8, 'steel_e'), (-1.05, .65, 'dark')])
    for sx in (-1, 1):
        for sy in (-1, 1):
            c = (sx*7.7, sy*7.0, 0); b.lathe([(.9, 1.7, 'gun'), (1.1, 1.75, 'steel_e'), (2.2, 1.6, 'steel'), (2.6, 1.15, 'steel_e'), (2.7, .85, 'steel_e'), (17.4, .85, 'steel_e'), (17.5, 1.3, 'gun'), (18.0, 1.3, 'steel_e'), (18.6, 1.1, 'steel'), (18.9, .7, 'steel_e'), (19.0, .4, 'gun')], ax='z', c=c, seg=36)
            N = 11*14; sweep(b, [(c[0]+C_(i*math.tau/14)*1.12, c[1]+S1(i*math.tau/14)*1.12, 2.9+6.6*i/N) for i in range(N+1)], .15, 'copper_e', 8)
            b.lathe([(9.6, 1.25, 'gun'), (9.7, 1.55, 'steel_e'), (10.0, 1.6, 'steel_e'), (13.2, 1.6, 'steel'), (13.6, 1.45, 'steel_e'), (13.7, 1.1, 'gun')], ax='z', c=c, seg=36)
    slab(10.0, 7.5, 6.9, [(-1.6, -.5, ''), (-1.4, -.6, 'gun'), (-.35, -.1, 'dark'), (0, .4, 'steel_e'), (0, 2.6, 'steel'), (-.25, 3.0, 'steel_e'), (-1.1, 3.2, 'steel_e'), (-1.3, 3.05, 'green'), (-3.4, 3.05, 'green'), (-3.55, 3.25, 'steel_e'), (-3.9, 3.25, 'steel')])
    slab(16.6, 8.3, 7.7, [(-2.2, 0, ''), (-1.9, -.1, 'gun'), (-.5, 0, 'steel_e'), (0, .5, 'steel_e'), (0, 1.5, 'steel'), (-.4, 2.0, 'steel_e'), (-1.6, 2.1, 'steel')]) 
    b.lathe([(12.8, 2.0, 'gun'), (13.2, 2.3, 'steel_e'), (13.9, 2.2, 'steel_e'), (14.0, 1.45, 'steel_e'), (16.4, 1.45, 'steel_e'), (16.5, 2.6, 'gun'), (18.7, 2.6, 'steel_e'), (19.0, 2.4, 'steel'), (19.6, 1.9, 'steel_e'), (19.8, 1.2, 'gun')], ax='z', seg=48)
    for s in (-1, 1):
        pipe(b, [(s*2.2, -.6, 18.9), (s*4.4, -1.2, 19.3), (s*6.0, -3.0, 18.4), (s*6.2, -4.0, 16.4), (s*5.8, -4.6, 13.0)], .28, 'copper', .9); welder(b, (s*4.7, -3.4, 9.0), (s*5.7, -2.6, 7.3), (s*4.4, -1.4, 5.8))
        for z in (3.4, 6.2): rail(b, [(s*8.2, 4.8, z), (s*8.3, 0, z), (s*8.2, -4.6, z)], .3, 1.7, 'steel', (1, 0, 0), 3)       # side racks with spare parts
        for j, y in enumerate((-2.9, 0, 2.9)): at(b, wheel3(1.15, .32, 6), 0 if s > 0 else 180, (s*8.75, y, 4.9)) if j != 1 else at(b, gear_(B(), (0, 0, 0), 1.2, ax='x'), 0, (s*8.7, y, 4.9))
    both(b, lambda t: eye_(t, (3.4, -7.0, 11.4), .5, (0, -1, 0))); [lampset(b, s*7.7, -7.0, 19.0) for s in (-1, 1)]
    if load: drone(b, 1.75, .95)
    return b


LOOKS = opt.get('looks', 'A,B,C').split(','); ITEMS = [f'work{l}{q}' for q in LOOKS for l in opt.get('st', 'l')]
for i_ in ITEMS: CON[i_] = (lambda q, l: lambda: shade(part('m', globals()[f'{q.lower()}_w'](l))))(i_[-1], i_[4] == 'l'); RIG[i_] = lambda a, b, t: None
