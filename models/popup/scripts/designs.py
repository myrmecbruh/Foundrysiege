"""Three ways to pop up for each of the eight modules that stand under the open sky.
Everything stays inside the frame's footprint in every pose; tucked away it stays below the frame's top. Heads are the game's own models (user's picks), made smaller where they reached past the edge."""
from machine import *
M, r = load('31-textured-data.js'); G = {k+str(i): Src(k, decode(r, *q)) for k in ('gun', 'arc', 'dish', 'relay', 'frame') for i, q in enumerate(M[k]['m']) if q[1]}
for f, t, ks in (('97-flame-data.js', 'flame', ('flame0', 'flame1', 'flame2')), ('99-radar-data.js', 'radar', ('radar0', 'radar1')), ('97-drones-data.js', 'drone', ('d_body', 'd_duct', 'd_rot', 'd_leg', 'd_bay')), ('97-farm-data.js', 'farm', ('m_bed',))):
    M, r = load(f)
    for k in ks: G[k] = Src(t, decode(r, *M[k]))
OPTS = []
class Opt:
    def __init__(s, k, d, name, txt, fr='fr1', off=(0, 0, 10), arc=None): s.k, s.d, s.name, s.txt, s.fr, s.off, s.arc, s.N = k, d, name, txt, fr, off, arc, []; OPTS.append(s)
    def add(s, geo, fn=None):
        L = [g for g in (geo if isinstance(geo, list) else [geo])]
        for t in dict.fromkeys(t for t, _ in L): s.N.append((t, join([g for q, g in L if q == t]), fn))
        return s


swing = lambda s, A=.9: A*math.sin(2*pi*s.a)*(1 if 0 < s.a < 1 else 0)
lift = lambda e, z=0: (lambda s: T(0, 0, e(s)+z))


# ---------- lifting gear ----------
def ram(o, x, y, z, r, L, n, ext, at_=None, m='steel', spin=0, thread=False, bot='gun', flange=True):    # n sleeves, one inside the other; ext(s) = how far the top one is out
    at_ = at_ or STILL
    for i in range(n):
        q = r-i*r*.19; g = [lathe([(0, q), (L, q)], bot if i == 0 else 'chrome', (x, y, z), bev=.1)] if not thread or i == 0 else [screw(z, z+L, q, 'chrome', (x, y))]
        if i < n-1: g += [lathe([(L-.5, q+.3), (L, q+.3)], m, (x, y, z), bev=.1)]
        if i == 0 and flange: g += [lathe([(0, q+.7), (.4, q+.7)], m, (x, y, z), bev=.1)]+bolts(q+.42, 10, z+.4, (x, y))
        o.add(g, lambda s, i=i: at_(s) @ T(0, 0, ext(s)*i/(n-1)) @ R(2, spin*i*ext(s), (x, y, 0)))


def knees(o, z, a, L, h0, ext, m='steel', wd=.8):        # four folding legs of open strut; a cylinder pushes each knee, geared quadrants keep both halves alike
    ang = lambda s: math.asin(min(1, (h0+ext(s))/2/L)); hx = hy = 10+a; ng = 12; rq = ng*.56/2/pi
    for k in range(4):
        Q = R(2, k*pi/2, (10, 10, 0)); half = lambda y0, y1, w, mm: [box(hx+sg*w-.17, hx+sg*w+.17, y0, y1, z_-.12, z_+.12, mm, .05) for sg in (-1, 1) for z_ in (-.33, .33)]+[bar((hx+sg*w, y0+(y1-y0)*i/5, .33*(1 if i % 2 else -1)), (hx+sg*w, y0+(y1-y0)*(i+1)/5, .33*(-1 if i % 2 else 1)), .2, m=mm, bev=0) for sg in (-1, 1) for i in range(5)]
        lo = half(hy-L, hy, wd, 'gun')+[rod((hx-wd-.3, hy+q, 0), (hx+wd+.3, hy+q, 0), .42, 'chrome', 14) for q in (0, -L)]; up = half(hy-L, hy, wd*.5, m)+[rod((hx-wd, hy+q, 0), (hx+wd, hy+q, 0), .36, 'chrome', 14) for q in (0, -L)]
        A = lambda s, Q=Q: Q @ T(0, 0, z) @ R(0, -ang(s), (0, hy, 0)); o.add(lo, A); o.add(up, lambda s, Q=Q: Q @ T(0, 0, z+h0+ext(s)) @ R(0, ang(s), (0, hy, 0)))
        o.add([box(hx-wd-.55, hx-wd-.25, hy-.5, hy+.5, .7, z+.45, 'red', .07), box(hx+wd+.25, hx+wd+.55, hy-.5, hy+.5, .7, z+.45, 'red', .07), box(hx-wd-.55, hx+wd+.55, hy-.5, hy+.5, .5, .95, 'red', .07), box(hx-.6, hx+.6, 7.6, 8.7, .5, z-.1, 'red', .08), bar((hx, 7.8, .7), (hx, hy, .7), 1.0, .4, 'gun')], lambda s, Q=Q: Q)
        pa = at(Q, (hx, 8.4, z-.1)); cyl(o, lambda s, pa=pa: pa, lambda s, A=A: at(A(s), (hx, hy-L*.62, 0)), .36, 'gun', Q[:3, 0])


# ---------- gun: 74% of its size, so its barrels stay over the frame when it turns ----------
def gunhead(o, z, base, pin=-pi/2, r=5.2):
    K = Sc(.74, .74, .74, (10, 9.6, 2.2)); an = lambda s: swing(s, 1.35); t = lambda s: base(s) @ T(0, 0, z-2.2) @ R(2, an(s), (10, 10, 0))
    o.add([xf(('gun', G['gun1'].all), K)], t); rec = lambda s: -.55*max(0, math.sin(s.a*2*pi*11))**6*s.w
    for i, L in ((0, (0, 1, 2, 3, 4)), (1, (5, 6, 7, 8, 9))): o.add([xf(G['gun2'](*L), K)], lambda s, i=i: t(s) @ T(0, rec(s) if (math.floor(s.a*11+.25) % 2) == i else 0, 0))
    slew(o, base, an, z-.52, r, pin=pin); o.add([lathe([(z-.3, r-.7), (z+.25, r-.7)], 'dark', bev=.08)], lambda s: base(s) @ R(2, an(s), (10, 10, 0)))


def twin(o, e, m, sides=(0, 2), c=0, zm=(.2, 4.05), p0=3.95): return [drive(o, k, c, (.3, 9.5), zm, p0, e, m) for k in sides]       # racks on two sides, bolted to truss and top rail


def slim(o, pts, e, z0, z1, r=.4, m='gun'):        # upright cylinders beside the main lift
    for x, y in pts: cyl(o, lambda s, x=x, y=y: arr(x, y, z0), lambda s, x=x, y=y: arr(x, y, z1+e(s)), r, m)


E = 7.6; ex = lambda s: E*seg(s.p, 0, 1); bx = lift(ex); D4 = [(10+x, 10+y) for x in (-3.6, 3.6) for y in (-3.6, 3.6)]
o = Opt('gun', 'A', 'Rack towers', 'Pinions climb racks bolted to the frame and push a second pair of racks up twice as fast. A big ram and four cylinders carry the weight in the middle.')
cradle(o, 'red', 5.2); o.add([ring(0.6, 5.2, .3, .75, 'dark')]); ram(o, 10, 10, .7, 2.4, 2.35, 5, ex, m='red'); slim(o, D4, ex, .95, 3.2); carriage(o, bx, 3.05, 5.6, twin(o, ex, 'red')); o.add([ring(.5, 5.2, 3.0, 3.35, 'dark')], bx); gunhead(o, 4.15, bx)
def lifttable(o, m, e, xo=6.7, y0=4.6, b=10.8, n=2, h0=.82, r=5.4, z0=1.9, tie=True, c=0):       # scissor lift on tracks, with its rack foot and cylinders
    cradle(o, m, kind='tracks', tx=xo-.55); s_ = scissor(o, y0, b, z0, h0, n, e, xo, m=m, t=.29); feet(o, xo, y0, y0+b*.99, z0, m=m); zt = z0+n*h0; toprail(o, s_, lift(e), xo, r, zt, m); return zt
o = Opt('gun', 'B', 'Scissor stack', 'Two storeys of crossed lattice arms. Cylinders push them open while a pinion on the rolling foot runs along its rack.')
zt = lifttable(o, 'red', ex); carriage(o, bx, zt-.45, 5.5, []); gunhead(o, 4.2, bx)
o = Opt('gun', 'C', 'Four knees', 'Four lattice legs lie folded along the sides. A cylinder at each one drives its knee until the leg stands.')
cradle(o, 'red', 4.6); knees(o, 1.75, 7.2, 5.6, .95, ex, 'red'); o.add([box(2.5+a, 3.1+a, 2.5, 17.5, 2.75, 3.2, 'red', .08) for a in (0, 14.4)]+[box(2.5, 17.5, 2.5+a, 3.1+a, 2.75, 3.2, 'red', .08) for a in (0, 14.4)], bx)
carriage(o, bx, 3.0, 5.6, [(3, 3), (17, 3), (3, 17), (17, 17)]); slim(o, [(10+3.3*C(a), 10+3.3*S1(a)) for a in (.5, .5+2.09, .5+4.19)], ex, .6, 3.1, .5); o.add([ring(.6, 4.6, .3, .7, 'dark')]); o.add([ring(2.6, 5.2, 3.0, 3.3, 'dark')], bx); gunhead(o, 4.2, bx)


# ---------- flamethrower ----------
def lance_y(p):         # 3 units cut out of the barrel, its mouth and hinge keep their shape
    y = p[:, 1]; p[:, 1] = np.where(y < 15, y, np.where(y > 22.6, y-3.6, 15+(y-15)*4/7.6)); return p
LANCE = [xf(G['flame2'](0, 4, 5, 6, 7, 8, 9, 10, 3), fn=lance_y)]
def lance(k, y, z): return [xf(g, T(0, y-11.5, z-11.6) @ Sc(k, k, k, (10, 11.5, 11.6))) for g in LANCE]
def cheeks(z, kz=.52, kx=.8, y=0): return [xf(G['flame1'](0, 1, 2, 10, 15, 17, 19), T(0, y, z-5.4) @ Sc(kx, .8, kz, (10, 11.2, 5.4)))]
def tank(k): return xf(G['flame1'](16, 18, 20, 11, 12, 13), Sc(k, k, k, (13.45, 4.9, 5.4)))
ptch = lambda s: .12*math.sin(6*pi*s.a)*s.w
E1 = 7.4; ef = lambda s: E1*seg(s.p, 0, .7); bf = lift(ef)
def pitchram(o, t, y=11.0, z=7.45, dx=1.0):       # two small cylinders tilt the lance
    for sg in (-1, 1): cyl(o, lambda s, sg=sg: at(t(s), (10+sg*dx, y-2.6, z-2.4)), lambda s, sg=sg: at(t(s) @ R(0, ptch(s), (0, y, z)), (10+sg*dx, y+1.9, z-.75)), .24, 'red')
o = Opt('flame', 'A', 'Tanks tip over', 'Rack towers lift the turret you picked, with a short barrel. Its two tanks lie on their sides to fit, and cylinders stand them up once they are out.')
cradle(o, 'red', 5.2); o.add([ring(.6, 5.2, .3, .75, 'dark')]); ram(o, 10, 10, .7, 2.3, 2.3, 5, ef, m='red'); slim(o, D4, ef, .95, 3.2); carriage(o, bf, 3.0, 5.6, twin(o, ef, 'red')); o.add([ring(.5, 5.2, 2.95, 3.3, 'dark')], bf); slew(o, bf, swing, 3.52, 5.2, pin=-pi/2)
t = lambda s: bf(s) @ R(2, swing(s), (10, 10, 0)); o.add([*spider(3.6, 7.2, 3.85, 4.15)]+cheeks(4.1), t); o.add(lance(.68, 11.0, 7.45), lambda s: t(s) @ R(0, ptch(s), (0, 11.0, 7.45))); pitchram(o, t)
for sg in (-1, 1):
    g = tank(.56); g = xf(g, T(12.0-13.45, 4.3-4.9, 0)); g = g if sg > 0 else xf(g, np.array(T(20) @ np.diag([-1., 1, 1, 1]))); tq = lambda s, sg=sg: t(s) @ T(0, 0, .35*(1-seg(s.p, .6, 1))) @ R(1, sg*pi/2*.985*(1-seg(s.p, .6, 1)), (10+sg*.8, 0, 5.4))
    o.add([g, box(10+sg*2-1.1, 10+sg*2+1.1, 3.2, 5.4, 4.0, 5.5, 'red', .18), box(10+sg*2-.3, 10+sg*2+.3, 5.2, 6.9, 7.2, 7.8, 'red', .1)], tq); cyl(o, lambda s, sg=sg: at(t(s), (10+sg*5.3, 6.75, 4.35)), lambda s, sg=sg, tq=tq: at(tq(s), (10+sg*2, 6.75, 7.5)), .28, 'gun', (0, 1, 0))
o = Opt('flame', 'B', 'Tanks stay down', 'Two fat tanks are strapped to the frame. A slim scissor stack between them lifts only the short nozzle, fed by two sliding pipes.')
XO = 3.9; cradle(o, 'red', kind='tracks', tx=XO-.55); s_ = scissor(o, 4.6, 10.8, 1.9, .82, 2, ex, XO, m='red', t=.29); feet(o, XO, 4.6, 4.6+10.8*.99, 1.9); toprail(o, s_, bx, XO, 3.4, 3.54, 'red')
P2 = twin(o, ex, 'red', (1, 3), 5.0); carriage(o, bx, 3.1, 4.4, P2)
for sg in (-1, 1):
    g = xf(tank(.66), T(10+sg*6.75, 5.6, 4.75) @ R(0, -pi/2) @ T(-13.45, -4.9, -5.4)); o.add([g]); x = 10+sg*6.75
    for y in (6.9, 11.2): o.add([box(x-1.9, x+1.9, y-.3, y+.3, .4, 2.9, 'red', .1), bar((10+sg*9.1, y, 2.0), (x, y, 2.4), .5), rod((x-2.35, y, 2.6), (x-2.35, y, 4.8), .2, 'chrome', 8), rod((x+2.35, y, 2.6), (x+2.35, y, 4.8), .2, 'chrome', 8), box(x-2.55, x+2.55, y-.3, y+.3, 2.3, 2.75, 'red', .08)])
    cyl(o, lambda s, sg=sg: arr(10+sg*2.0, 3.4, .75), lambda s, sg=sg: arr(10+sg*2.0, 3.4, 3.3+ex(s)), .4, 'brass'); o.add([bar((10+sg*2.0, 3.4, .55), (10+sg*2.0, .8, .55), .5), rod((10+sg*2, 3.4, 1.0), (10+sg*5.9, 5.8, 2.9), .3, 'brass', 10), bar((10+sg*2-.6, 3.4, .6), (10+sg*3.9, 5, .6), .4)]); o.add([bar((10+sg*2.0, 3.0, 3.35), (10+sg*2.0, 7.0, 3.35), .6)], bx)
slew(o, bx, swing, 3.6, 3.9, pin=pi/2+.8); t2 = lambda s: bx(s) @ R(2, swing(s), (10, 10, 0)); o.add(cheeks(4.1, .52, .68)+[ring(.8, 4.4, 3.95, 4.25, 'dark')], t2); o.add(lance(.68, 11.0, 7.45), lambda s: t2(s) @ R(0, ptch(s), (0, 11.0, 7.45))); pitchram(o, t2)
o = Opt('flame', 'C', 'Cobra arm', 'Two hydraulic cylinders rear up a lattice arm that carries the nozzle and keeps it level. It turns on a toothed ring, with one tank across the back as a counterweight.')
Lk = 8.2; an = lambda s: .02+1.13*seg(s.p, 0, 1); H0 = (4.4, 5.3); tw = lambda s: R(2, swing(s), (10, 10, 0)); cradle(o, 'red', 6.0); slew(o, STILL, swing, 2.3, 6.0, hgt=.7, pin=pi/2, p=.8); o.add([ring(3.4, 6.4, 1.9, 2.32, 'gun')])
o.add([ring(4.4, 6.9, 2.95, 3.4, 'dark'), *spider(3.0, 7.6, 4.1, 4.5, 12)]+[bar((10+5.6*C(a), 10+5.6*S1(a), 3.3), (10+5.6*C(a+.35), 10+5.6*S1(a+.35), 4.2), .35, m='red') for a in np.arange(12)*pi/6]+[xf(tank(.68), T(6.25, 3.0, 6.4) @ R(1, pi/2) @ T(-13.45, -4.9, -5.4))]+[box(10+sg*2.9-.5, 10+sg*2.9+.5, 3.6, 5.6, 4.3, 6.2, 'red', .18) for sg in (-1, 1)]+[box(10+sg*1.6-.45, 10+sg*1.6+.45, 9.6, 12.0, 4.1, 4.75, 'red', .08) for sg in (-1, 1)], tw)
AR = []
for dy, dz, m in ((0, 0, 'red'), (-1.0, 1.35, 'steel')):
    A = lambda s, dy=dy, dz=dz: tw(s) @ R(0, an(s), (0, H0[0]+dy, H0[1]+dz)); y0, z0 = H0[0]+dy, H0[1]+dz; g = []
    for sg in (-1, 1): x = 10+sg*2.9; g += [box(x-.28, x+.28, y0-.5, y0+Lk+.5, z0+q-.13, z0+q+.13, m, .06) for q in (-.36, .36)]+[bar((x, y0+Lk*i/7, z0+.36*(1 if i % 2 else -1)), (x, y0+Lk*(i+1)/7, z0+.36*(-1 if i % 2 else 1)), .22, m=m, bev=0) for i in range(7)]
    o.add(g+[rod((6.4, y0+q, z0), (13.6, y0+q, z0), .42, 'chrome', 12) for q in (0, Lk)]+([rod((7.0, y0+2.7, z0), (13.0, y0+2.7, z0), .34, 'chrome', 12)] if not dy else []), A)
    if not dy: AR.append(A)
for sg in (-1, 1): cyl(o, lambda s, sg=sg: at(tw(s), (10+sg*1.6, 11.4, 5.0)), lambda s, sg=sg: at(AR[0](s), (10+sg*1.6, H0[0]+2.7, H0[1])), .46, 'gun')
hd = lambda s: tw(s) @ T(0, Lk*(C(an(s))-1), Lk*S1(an(s))); o.add([box(7.6, 12.4, H0[0]+Lk-1.6, H0[0]+Lk+.8, 4.7, 7.2, 'dark', .2)], hd); o.add(lance(.58, H0[0]+Lk-.2, 7.2), lambda s: hd(s) @ R(0, ptch(s), (0, H0[0]+Lk, 7.2)))

# ---------- radar: the slab of eyes, narrower so that it turns over its own frame ----------
KX, KZ = .74, .86; RC = (10, 10, 14.0)
eyes = lambda f=lambda c: True: G['radar1'](f=lambda c: abs(c[0]-10) < 8 and 9 < c[2] < 18.6 and abs(abs(c[1]-10)-3) < .15 and f(c))
hulls = lambda lo=None, hi=None: [cut(G['radar1'](i), 2, lo, hi) for i in (59, 60, 61)]
sides = lambda lo=None, hi=None: [cut(G['radar1'](i), 2, lo, hi) for i in (0, 62)]
def slab(ky, *g): return [xf(q, Sc(KX, ky, KZ, RC)) for q in g]
E2 = 7.0; er = lambda s: E2*seg(s.p, 0, .55); full = lambda s: 2*pi*ease(s.a); br = lift(er); tr = lambda s: br(s) @ R(2, full(s), (10, 10, 0))
o = Opt('radar', 'A', 'Lie down and lower', 'Your idea: the slab turns square, slides back on its sled, and two cylinders lay it on its back while the rack towers sink it into the frame.')
cradle(o, 'vio', 5.2); o.add([ring(.6, 5.2, .3, .75, 'dark')]); ram(o, 10, 10, .7, 2.3, 2.1, 5, er, m='vio'); slim(o, D4, er, .95, 3.0); carriage(o, br, 2.8, 5.6, twin(o, er, 'vio')); o.add([ring(.5, 5.2, 2.75, 3.1, 'dark')], br); slew(o, br, full, 3.32, 5.2, pin=-pi/2)
o.add([ring(3.5, 5.4, 3.65, 3.9, 'dark')]+[box(10+sg*3.8-.4, 10+sg*3.8+.4, 3.2, 16.4, 3.75, 4.15, 'vio', .1) for sg in (-1, 1)]+[box(9.5, 10.5, 3.2, 16.4, 3.7, 4.0, 'dark', .08)]+[box(5.8, 14.2, 10+q-.4, 10+q+.4, 3.65, 3.9, 'vio', .08) for q in (-5.6, 0, 5.6)], tr)
tp = lambda s: seg(s.p, .5, 1); zb = 14-7.2*KZ; slide = lambda s: (3.95-10)*(1-tp(s)); sl = lambda s: tr(s) @ T(0, slide(s), 0)     # zb = slab's lower edge
o.add([box(10+sg*3.8-.6, 10+sg*3.8+.6, 8.9, 16.3, 4.1, 4.5, 'steel', .1) for sg in (-1, 1)]+[box(10+sg*3.8-.6, 10+sg*3.8+.6, 9.4, 10.6, 4.3, 5.4, 'vio', .12) for sg in (-1, 1)]+[box(5.6, 14.4, 15.4, 16.2, 4.1, 4.5, 'steel', .1), rod((4.8, 10, 5.0), (15.2, 10, 5.0), .45, 'chrome', 14)], sl)
rk = rack(4.2, 16, 9.95, .6, 1, .3, 'chrome', .56); o.add([xf(rk, T(10, 0, 4.12) @ np.array([[0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 0, 0], [0, 0, 0, 1.]]))], tr); o.add([xf(gear(7, .56, .16, 'steel', .56, False), R(0, -pi/2) @ R(2, pi/2)), rod((-4, 0, 0), (4, 0, 0), .2, 'chrome', 8)], lambda s: sl(s) @ T(10, 9.95, 4.75) @ R(0, -slide(s)/.624))
flat = lambda s: sl(s) @ T(0, 0, 1.85*(1-tp(s))) @ R(0, -pi/2*(1-tp(s)), (0, 10, 5.0)) @ T(0, 0, 5.3-zb)
o.add(slab(.66, *hulls(), *sides(), eyes()), flat); o.add([xf(G['radar1'](32), T(0, 0, -2.0) @ Sc(.8, .8, .8, (10, 10, 21)))], lambda s: flat(s) @ T(0, 0, -3.2*(1-seg(s.p, .85, 1))))
o.add([bar((10+sg*3.8, 10, 5.0+(zb-5.3)), (10+sg*3.8, 10, zb+1.6), .9, .9, 'vio') for sg in (-1, 1)], flat)
for sg in (-1, 1): cyl(o, lambda s, sg=sg: at(sl(s), (10+sg*3.8, 15.8, 4.75)), lambda s, sg=sg: at(flat(s), (10+sg*3.8, 11.6, zb+2.2)), .32, 'vio')
o = Opt('radar', 'B', 'Folds in half', 'The slab is hinged across its middle. Gears at the hinge swing the upper half over behind the lower one, then the scissor stack closes.')
zt = lifttable(o, 'vio', er, h0=.76, z0=1.7); carriage(o, br, zt-.5, 5.5, []); slew(o, br, full, zt-.02, 5.2, pin=-pi/2, hgt=.35); o.add(spider(1.4, 5.6, 3.4, 3.75), tr)
lo = lambda c: c[2] < 13.5; ky = .46; Z0 = 3.55-zb; HB = (0, 10+2.3*ky*1.32, 14); fa = lambda s: -pi*.985*(1-seg(s.p, .45, 1)); low = lambda s: tr(s) @ T(0, 0, Z0); fold = lambda s: low(s) @ R(0, fa(s), (0, HB[1], 13.75))
o.add(slab(ky, *hulls(None, 14.), *sides(None, 14.), eyes(lo))+[rod((2.75, HB[1], 13.75), (17.25, HB[1], 13.75), .4, 'chrome', 14)], low); o.add(slab(ky, *hulls(14., None), *sides(14., None), eyes(lambda c: c[2] > 14.5)), fold)
gA, gB = [xf(gear(n_, .5, h_, m_, .32, n_ > 8), R(2, pi/2)) for n_, h_, m_ in ((8, .14, 'chrome'), (18, .2, 'steel'))]; ra, rb = 8*.32/2/pi, 18*.32/2/pi; zi = 13.75-ra-rb; zm_ = zi-rb-ra
for x in (2.85, 17.15):
    o.add([xf(gA, T(x, HB[1], 13.75))], fold); o.add([lathe([(-.45, .32), (.45, .32)], 'dark', (x, HB[1], zi), 'x', 10, .04), box(*sorted((x, x+(1.1 if x < 10 else -1.1))), HB[1]-.45, HB[1]+.45, zm_-.45, zm_+.45, 'vio', .08), box(*sorted((x+(.3 if x < 10 else -.3), x+(.6 if x < 10 else -.6))), HB[1]-.3, HB[1]+.3, zm_, 13.75, 'vio', .06)], low)
    o.add([gB], lambda s, x=x: low(s) @ T(x, HB[1], zi) @ R(0, -fa(s)*8/18+pi/18)); o.add([gA], lambda s, x=x: low(s) @ T(x, HB[1], zm_) @ R(0, fa(s)))
o.add([xf(G['radar1'](32), T(0, 0, -2.0) @ Sc(.8, .8, .8, (10, 10, 21)))], lambda s: fold(s) @ T(0, 0, -3.2*(1-seg(s.p, .85, 1))))
o = Opt('radar', 'C', 'Three sliding plates', 'The slab is split into three plates, one behind the other. Pinions between them run up racks on their edges and stack them high.')
cradle(o, 'vio', 5.2); o.add([ring(.6, 5.2, .3, .75, 'dark')]); ram(o, 10, 10, .7, 2.3, 2.1, 5, er, m='vio'); slim(o, D4, er, .95, 3.0); carriage(o, br, 2.8, 5.6, twin(o, er, 'vio')); o.add([ring(.5, 5.2, 2.75, 3.1, 'dark')], br); slew(o, br, full, 3.32, 5.2, pin=-pi/2); o.add([*spider(1.5, 6.4, 3.68, 3.95), box(4, 16, 11.4, 13.4, 3.7, 4.1, 'vio', .1), box(4, 16, 9.4, 10.6, 3.7, 4.0, 'dark', .1), box(4, 16, 6.8, 8.2, 3.7, 4.0, 'dark', .1)], tr)
cz = (7.0, 11.9, 16.1, 21.2); ky = .36; dy = 2.4; ups = [lambda s, i=i: ((14+(cz[i]-14)*KZ-zb)-.7*i)*seg(s.p, .45, 1) if i else 0 for i in range(3)]
for i in range(3):
    a, b = cz[i], cz[i+1]; h0 = 14+(a-14)*KZ if i else zb; u_ = lambda s, i=i: tr(s) @ T(0, 0, ups[i](s)); yc = 10+(1-i)*dy
    g = slab(ky, *hulls(a if i else None, b if i < 2 else None), *sides(a if i else None, b if i < 2 else None), eyes(lambda c, a=a, b=b: a <= c[2] < b)); o.add([xf(q, T(0, (1-i)*dy, 3.9-h0)) for q in g], u_)
    for sg in (-1, 1):
        x = 10+sg*7.35; Q = T(x, yc) @ R(2, pi/2)       # local x runs along +y
        if i: o.add([xf(rack(4.0, 8.4, 7.9, .36, 1, .22, 'gun', .56), Q @ T(.45)), box(*sorted((x-sg*.6, x+sg*.18)), yc-.3, yc+.3, 4.3, 5.0, 'vio', .06), box(*sorted((x-sg*.6, x+sg*.18)), yc-.3, yc+.3, 7.3, 7.9, 'vio', .06)], u_)
        if i < 2: rl = lambda s, i=i: ups[i+1](s)-ups[i](s); r7 = 7*.56/2/pi; gy = yc-dy+.45+r7; o.add([xf(gear(7, .34, .14, 'steel', .56, False), R(2, pi/2) @ R(1, pi))], lambda s, u_=u_, x=x, gy=gy, rl=rl: u_(s) @ T(x, gy, 7.9) @ R(0, rl(s)/r7)); o.add([rod((x-sg*.7, gy, 7.9), (x+sg*.3, gy, 7.9), .15, 'chrome', 8), box(*sorted((x-sg*.65, x-sg*.3)), gy-.4, yc+.2, 7.6, 8.2, 'vio', .06)], u_)

# ---------- uplink dish ----------
DF = dict(fr='fr4', off=(0, 0, 0)); D = G['dish0']; trunk = D(21, 42); side = lambda q, f=lambda c: True: D(f=lambda c: c[2] > 31.4 and (c[0] < 9.7) == (q < 0) and abs(c[0]-10) > .6 and c[1] > 0 and f(c)); core = [D(f=lambda c: abs(c[0]-10) <= .6 and c[2] > 26)]
ed = lambda s: 9.6*seg(s.p, 0, .6); PV = (10, 0, 31.6); pg = lambda g: [xf(q, Sc(.93, .93, 1, (10, 15, 31.6))) for q in g]
def deck(o, e, ys=(5.0, 25.0), zm1=29.):       # strut deck between the frame's middle rails and posts, with rack towers up to the top rails
    o.add(trunk); L = []
    for y in (1.0, 8.9, 21.2, 29.0): L += truss((.55, y, 18.9), (19.45, y, 18.9), 1.6, 9, w=.55, m='vio' if y in (8.9, 21.2) else 'steel')
    for x in (.8, 19.2): L += truss((x, 1.0, 18.9), (x, 29.0, 18.9), 1.6, 12)
    for x in (9.4, 10.6): L += [bar((x, 1.0, 19.0), (x, 29.0, 19.0), .5), bar((x, 1.0, 20.4), (x, 29.0, 20.4), .5)]
    for y in (3.5, 7.0, 13.5, 16.5, 23.0, 26.5): L += [box(.38, 1.2, y-.5, y+.5, 18.7, 19.8, 'vio', .1), box(18.8, 19.62, y-.5, y+.5, 18.7, 19.8, 'vio', .1), bolt((1.15, y, 19.25), (1, 0, 0)), bolt((18.85, y, 19.25), (-1, 0, 0))]
    for x, sx in ((0, 1), (20, -1)):
        for y, sy in ((0, 1), (20, -1), (20, 1)): L += shoe(x, y, sx, sy, 20.1, 23.4, 'vio')
    for q in ((1.6, 1.6, 8.9), (18.4, 1.6, 8.9), (1.6, 28.4, 21.2), (18.4, 28.4, 21.2)): L.append(bar((q[0], q[1], 19.6), (10, q[2], 19.6), .5))
    o.add(L); P_ = []
    for x, sg in ((1.6, 1), (18.4, -1)):
        for y in ys: P_.append(drive(o, 0, 0, (18.6, 38.6), (20.2, zm1), 27.4, e, 'vio', foot=.1, head=39.2, inset=1.6, base=T(x, y) @ R(2, pi/2 if sg > 0 else -pi/2)))
    return P_
def headframe(o, base, pts, zc=25.0):         # open strut frame under the dish's head
    L = [bar((x, 4.0, zc), (x, 26.0, zc), .6, .7, 'vio') for x in (6.0, 14.0)]+[bar((6, y, zc), (14, y, zc), .5) for y in (4.0, 8.9, 15.0, 21.2, 26.0)]+[bar((6, 4, zc), (14, 15, zc), .35), bar((14, 4, zc), (6, 15, zc), .35), bar((6, 26, zc), (14, 15, zc), .35), bar((14, 26, zc), (6, 15, zc), .35)]
    for x, y in pts: L += [bar((x, y, zc), (6.0 if x < 10 else 14.0, y, zc), .7, .6, 'vio'), box(x-.38, x+.38, y-.38, y+.38, zc-.5, zc+.5, 'vio', .08)]
    o.add(L, base)
def panelrams(o, base, P_, ys=(8.5, 21.5)):        # one cylinder pair per panel, from the head's core to the panel's back
    for q in (-1, 1):
        for y in ys: cyl(o, lambda s, q=q, y=y: at(base(s), (10+q*5.6, y, 26.4)), lambda s, q=q, y=y: at(P_[q](s), (10+q*4.4, y, 32.6)), .36, 'vio', (0, 1, 0))
def dishbase(o): P_ = deck(o, ed); b_ = lift(ed); headframe(o, b_, P_); ram(o, 10, 15, 18.9, 1.9, 5.9, 4, ed, m='vio'); slim(o, [(10, 5.2), (10, 24.8), (8.6, 8.9), (11.4, 21.2)], ed, 20.6, 24.8, .5); o.add(pg(core), b_); return b_
def outr(o, b_): o.add([box(10+q*5.6-.5, 10+q*5.6+.5, y-.5, y+.5, 24.9, 26.7, 'vio', .1) for q in (-1, 1) for y in (8.5, 21.5)], b_)
o = Opt('dish', 'A', 'Opens like a book', 'Four rack towers climb from the middle rails to the top ones and raise the head. Cylinders then push both panels open, flat to the sky.', **DF); b_ = dishbase(o); outr(o, b_)
PP = {q: (lambda s, q=q: T(0, 0, ed(s)) @ R(1, -q*(-.10+.62*(1-seg(s.p, .5, 1))+.07*math.sin(4*pi*s.a)*s.w), PV)) for q in (-1, 1)}
for q in (-1, 1): o.add(pg([side(q)]), PP[q])
panelrams(o, b_, PP)
o = Opt('dish', 'B', 'Rises and tips to the sky', 'Rack towers raise the head in one piece. Two long cylinders then tip it back, and it follows a target, slowly nodding.', **DF); P_ = deck(o, ed); eb_ = lift(ed); headframe(o, eb_, P_, 24.2)
ram(o, 10, 15, 18.9, 1.9, 5.0, 4, ed, m='vio'); slim(o, [(10, 25.2), (10, 5.2), (11.4, 21.2), (8.6, 21.2)], ed, 20.6, 24.0, .5); nod = lambda s: .42*seg(s.p, .6, 1)*(1-.45*(1-C(2*pi*s.a))*1.0); PH = (0, 21.2, 25.6); hb = lambda s: eb_(s) @ R(0, -nod(s), PH)
o.add([box(10+q*4-.45, 10+q*4+.45, 20.4, 22.0, 24.1, 26.1, 'vio', .1) for q in (-1, 1)]+[rod((5.2, 21.2, 25.6), (14.8, 21.2, 25.6), .42, 'chrome', 14)]+[box(10+q*4-.5, 10+q*4+.5, 13.4, 14.6, 24.1, 24.9, 'vio', .1) for q in (-1, 1)], eb_); o.add(pg(core)+[box(10+q*4-.4, 10+q*4+.4, 5.4, 6.6, 25.2, 26.6, 'vio', .1) for q in (-1, 1)]+[box(10+q*2.6-.4, 10+q*2.6+.4, 4.6, 22.0, 25.2, 26.0, 'steel', .1) for q in (-1, 1)]+[box(5.6, 14.4, 5.5, 6.5, 25.4, 26.0, 'vio', .1)], hb)
for q in (-1, 1): cyl(o, lambda s, q=q: at(eb_(s), (10+q*4, 14, 24.8)), lambda s, q=q: at(hb(s), (10+q*4, 6, 25.4)), .5, 'vio')
PB = {q: (lambda s, q=q: hb(s) @ R(1, -q*(.46*(1-seg(s.p, .5, 1))), PV)) for q in (-1, 1)}
for q in (-1, 1): o.add(pg([side(q)]), PB[q])
outr(o, hb); panelrams(o, hb, PB)
o = Opt('dish', 'C', 'Four petals', 'Each panel is cut in two. The petals stand folded like a bud, and once the towers have raised them, four cylinders open them into a bowl.', **DF); b_ = dishbase(o); outr(o, b_)
for q in (-1, 1):
    for e in (-1, 1):
        g = [cut(D(22 if q < 0 else 62), 1, None if e < 0 else 15., 15. if e < 0 else None), side(q, lambda c, e=e: (c[1] < 15.05) == (e < 0) and not (abs(c[1]-15) < .5 and abs(c[0]-(4.85 if q < 0 else 15.15)) < .15))]
        pt = lambda s, q=q, e=e: T(0, 0, ed(s)) @ R(0, e*.24*seg(s.p, .5, 1), (0, 15, 31.6)) @ R(1, -q*(.06+.50*(1-seg(s.p, .5, 1))), PV) @ T(0, e*.25, 0); o.add(pg(g), pt); panelrams(o, b_, {q: pt, -q: pt}, ()); y = 15+e*6.5
        cyl(o, lambda s, q=q, y=y: at(b_(s), (10+q*5.6, y, 26.4)), lambda s, q=q, y=y, pt=pt: at(pt(s), (10+q*4.4, y, 32.6)), .36, 'vio', (0, 1, 0))

# ---------- arc emitter ----------
AF = dict(fr='fr2', off=(0, 0, 0)); A_ = G['arc0']; PA, PB_ = (2, 4, 5, 8, 9, 11), (20, 22, 23, 24, 25, 26); a0 = [i for i in range(30) if i not in PA+PB_]; ps = lambda ids, c: [xf(A_(*ids), Sc(.86, .86, 1, (*c, 0)))]
AC = (((5, 25), PA), ((15, 5), PB_)); ea = lambda s: 9.6*seg(s.p, 0, 1); arcs = lambda e: [[5, 25, 18+e], [15, 5, 18+e]]
def gantry(o, z=10.5, h=1.3):          # strut frame round both coils, clamped to the four posts and to the top rails
    L = [ring(3.62, 4.3, z-.2, z+.25, 'red', c) for c, _ in AC]+[ring(3.62, 4.3, z+h-.25, z+h+.2, 'red', c) for c, _ in AC]+[rod((c[0]+3.95*C(a), c[1]+3.95*S1(a), z), (c[0]+3.95*C(a+.26), c[1]+3.95*S1(a+.26), z+h), .2, 'gun', 8) for c, _ in AC for a in np.arange(12)*pi/6]
    for x, sx in ((0, 1), (20, -1)):
        L += truss((x+sx*.76, 2.3, z), (x+sx*.76, 29.2, z), h, 12)
        for y, sy in ((0, 1), (20, -1), (20, 1)): L += shoe(x, y, sx, sy, z-.4, z+3.4, 'red'); L += shoe(x, y, sx, sy, 5.3, 8.4, 'red', 1.0) if False else []
    L += truss((2.3, .76, z), (17.7, .76, z), h, 8)+truss((1.0, 29.2, z), (19.0, 29.2, z), h, 8)+truss((.8, 15, z), (19.2, 15, z), h, 9, m='red')
    for a, b in (((5, 21.2), (5, 15)), ((15, 8.8), (15, 15)), ((8.8, 25), (19.2, 25)), ((11.2, 5), (.8, 5)), ((7.7, 22.3), (15, 15)), ((12.3, 7.7), (5, 15))): L += truss((*a, z), (*b, z), h, 4, w=.45)
    o.add(L)
def coildrives(o, e, zm1=16.8):        # two rack towers per coil; stands tie their tops to the frame's top rails
    out_ = []
    for (c, ids), sg in zip(AC, (1, -1)):
        P_ = []; F = T(*c) @ R(2, 0 if sg > 0 else pi)       # coil's own axes: +x and -y face the open middle
        for a in (0, -pi/2):
            Q = F @ R(2, a) @ T(5.0, 0) @ R(2, pi/2+pi) @ T(-.95 if a else 0); P_.append(drive(o, 0, 0, (10.4, 19.6), (10.6, zm1), 15.2, e, 'red', foot=None, head=None, base=Q)); k = lambda *p: at(Q, p)
            o.add([bar(k(-2.3, .3, 10.6), k(-2.3, -1.4, 10.6), .8, .6, 'red'), bar(k(-2.3, .3, 11.6), k(-2.3, -1.4, 11.6), .8, .6, 'red')])
        o.add([bar((c[0]+sg*5.0, c[1]-sg*2.3, 19.25), (c[0]+sg*2.3, c[1]-sg*5.0, 19.25), .45, .4), bar((c[0]+sg*2.3, c[1]-sg*5.0, 19.25), (c[0]-sg*4.75, c[1]-sg*4.6, 19.25), .5, .45, 'red')]); out_.append(P_)
    return out_
o = Opt('arc', 'A', 'Rams and racks', 'Each coil post rides up on a telescopic ram, guided by two rack towers inside a strut frame that clamps to the posts.', arc=arcs(9.6), **AF); o.add(A_(*a0)); gantry(o); PD = coildrives(o, ea)
def collar(o, c, P_, base, z=13.0): o.add([ring(2.0, 3.45, z, z+.6, 'red', c)]+bolts(2.9, 12, z+.55, c, .2)+[bar((*p, z+.3), (c[0]+(p[0]-c[0])*.55, c[1]+(p[1]-c[1])*.55, z+.3), .8, .5, 'red') for p in P_], base)
for (c, ids), P_ in zip(AC, PD): ram(o, *c, 5.6, 2.2, 4.4, 4, ea, m='red'); o.add(ps(ids, c), lift(ea)); collar(o, c, P_, lift(ea))
o = Opt('arc', 'B', 'Coils stretch', 'Lazy tongs on both sides of each coil pull its rings evenly apart along a growing core, driven by the rack towers.', arc=arcs(10.2), **AF); o.add(A_(*a0)); gantry(o); eb = lambda s: 10.2*seg(s.p, 0, 1); PD = coildrives(o, eb, 17.2)
for (c, (rs, hd_, sh)), P_ in zip(zip(((5, 25), (15, 5)), (((4, 2, 11, 8), 5, 9), ((22, 25, 26, 23), 20, 24))), PD):
    ram(o, *c, 6.0, 1.75, 9.2, 3, eb, m='brass'); o.add(ps((hd_,), c), lift(eb)); collar(o, c, P_, lift(eb), 16.2)
    s_ = scissor(o, c[1]-2.1, 4.2, 10.55, 1.42, 4, eb, 2.95, c[0], 'red', .2, False, False); o.add([box(c[0]+q*2.75-.5, c[0]+q*2.75+.5, c[1]-2.7, c[1]+2.6, 9.8, 10.3, 'red', .08) for q in (-1, 1)]+[bar((c[0]+q*2.6, c[1]+j, 10.1), (c[0]+q*3.9, c[1]+j, 10.5), .5) for q in (-1, 1) for j in (-1, 1)])
    for i, k in enumerate(rs): u = lambda s, i=i: T(0, 0, eb(s)*(i+.5)/4); o.add(ps((k,), c)+[rod((c[0]-3.2, c[1], 11.26+1.42*i), (c[0]+3.2, c[1], 11.26+1.42*i), .22, 'chrome', 10), box(c[0]-2.4, c[0]+2.4, c[1]-.35, c[1]+.35, 10.4+1.5*i, 11.45+1.42*i, 'dark', .06)], u)
o = Opt('arc', 'C', 'Winding screws', 'Motors turn a big gear at the foot of each post, and it winds up on a thick two-stage screw. Three guide cylinders hold it upright.', arc=arcs(9.0), **AF); o.add(A_(*a0)); gantry(o); ec = lambda s: 9.0*seg(s.p, 0, 1)
for (c, ids), sg in zip(AC, (1, -1)):
    w_ = lambda s, sg=sg: sg*.84*ec(s); ram(o, *c, 5.2, 2.4, 5.0, 3, ec, m='red', spin=sg*.42, thread=True); o.add(ps(ids, c), lambda s, c=c, w_=w_: T(0, 0, ec(s)) @ R(2, w_(s), (*c, 0)))
    slew(o, STILL, w_, 9.35, 3.1, c=c, hgt=.6, pin=(-pi/4 if sg > 0 else 3*pi/4), p=.8); m_ = (c[0]+sg*2.9, c[1]-sg*2.9); o.add([lathe([(9.1, 3.3), (9.3, 3.3)], 'dark', (*c, 0)), lathe([(9.0, .9), (9.3, .9)], 'red', (*m_, 0)), lathe([(10.0, 1.0), (12.6, 1.0)], 'red', (*m_, 0), seg=18), lathe([(12.6, .6), (13.1, .6)], 'chrome', (*m_, 0), seg=14)])
    for a in (pi*.25, pi*.92, pi*1.58): a = a if sg > 0 else a+pi; p = (c[0]+3.95*C(a), c[1]+3.95*S1(a)); cyl(o, lambda s, p=p: arr(*p, 11.9), lambda s, p=p: arr(*p, 17.0+ec(s)), .3, 'gun')
    o.add([ring(3.2, 3.7, 16.8, 17.3, 'red', c)]+[bar((c[0]+3.4*C(a), c[1]+3.4*S1(a), 17.05), (c[0]+4.2*C(a), c[1]+4.2*S1(a), 17.05), .7, .5, 'red') for a in [(q if sg > 0 else q+pi) for q in (pi*.25, pi*.92, pi*1.58)]], lift(ec)); o.add([ring(2.2, 3.35, 16.9, 17.2, 'chrome', c)], lift(ec))

# ---------- power relay ----------
L_ = G['relay0']; coil, clamps = (3, 5, 6, 7, 8, 9, 10), (2, 4, 11, 12); kr = lambda ids, k=.8: [xf(L_(*ids), Sc(k, k, 1, (5, 5, 0)))]; RF = dict(off=(10, 10, 10)); el = lambda s: 9.0*seg(s.p, 0, 1); C5 = (5, 5)
def nook(o, m='yel'):          # base for one slot: clamped to its corner post, tied to both top rails
    L = shoe(10, 10, -1, -1, .06, 3.4, m, 2.1)+shoe(10, 10, -1, -1, 6.4, 8.4, m, 1.5); z0, h = .45, 1.2
    for a, b in (((.7, 9.25), (8.6, 9.25)), ((9.25, .7), (9.25, 8.6)), ((.7, .7), (9.25, .7)), ((.7, .7), (.7, 9.25))): L += truss((*a, z0), (*b, z0), h, 6, w=.4, web=.2)
    for a, b in (((.7, 9.3), (.7, 9.55)), ((9.3, .7), (9.55, .7))): L += truss((*a, .5), (a[0], a[1], 9.5), .01, 1, w=.4) if False else [bar((*a, .3), (*a, 9.4), .45, m=m), box(b[0]-.55, b[0]+.4, b[1]-.45, b[1]+.12, 8.8, 9.7, m, .08) if b[1] > 5 else box(b[0]-.45, b[0]+.12, b[1]-.4, b[1]+.55, 8.8, 9.7, m, .08)]
    L += [bar((.7, 9.3, 8.9), (4.6, 9.3, 1.7), .28, m='gun'), bar((9.3, .7, 8.9), (9.3, 4.6, 1.7), .28, m='gun')]+[bar((x, y, z0), (5+(x-5)*.45, 5+(y-5)*.45, z0), .45, m=m) for x in (.8, 9.2) for y in (.8, 9.2)]+[ring(1.7, 2.9, .3, .75, 'gun', C5)]+bolts(2.55, 10, .73, C5, .18)
    g = rod((8.0, .55, 1.0), (8.0, .2, 1.0), .3, 'chrome', 10); g[1]['l'][:] = 1; o.add(L); o.add([box(7.5, 8.5, .4, .95, .6, 1.4, 'dark', .08), g])
def rsides(o, e, zm1=8.0, p0=5.3, m='yel'):        # small racks on two sides
    return [drive(o, k, c, (.35, 9.4), (.5, zm1), p0, e, m, .62, (10, 10), 1.45, .3, 9.2) for k, c in ((2, 0), (3, 0))]
def rcollar(o, P_, base, z, r1=2.75, m='yel'): o.add([ring(1.5, r1, z, z+.4, m, C5)]+bolts(r1-.4, 10, z+.36, C5, .15)+[bar((*p, z+.2), (5+(p[0]-5)*.5, 5+(p[1]-5)*.5, z+.2), .5, .36, m) for p in P_], base)
o = Opt('relay', 'A', 'Mast', 'The coil rides up on a telescopic mast. Two small rack towers, bolted to the top rails, drive it.', **RF); nook(o); ram(o, 5, 5, .5, 1.75, 3.6, 4, el, m='yel'); P_ = rsides(o, el); o.add(kr(coil, .8), lift(el)); rcollar(o, P_, lift(el), 2.95)
slim(o, [(2.1, 2.1), (2.1, 7.9), (7.9, 2.1)], el, .75, 3.2, .3, 'yel'); o.add([bar((x, y, 3.15), (5+(x-5)*.5, 5+(y-5)*.5, 3.15), .4, m='yel') for x, y in ((2.1, 2.1), (2.1, 7.9), (7.9, 2.1))], lift(el))
o = Opt('relay', 'B', 'Clamps climb along', 'The four clamps ride up halfway on their own cylinders and hold the mast, while the racks drive the coil on to the top.', **RF); nook(o); e5 = lambda s: 10.4*seg(s.p, 0, 1); hf = lambda s: 5.2*seg(s.p, 0, 1); ram(o, 5, 5, .5, 1.75, 3.6, 5, e5, m='yel'); P_ = rsides(o, e5, 8.9, 6.4); o.add(kr(coil, .8), lift(e5)); rcollar(o, P_, lift(e5), 2.95)
q4 = [(5+a*2.1, 5+b*2.1) for a in (-1, 1) for b in (-1, 1)]; o.add([xf(q, T(0, 0, 1.0) @ Sc(1, 1, .72)) for q in kr(clamps, .56)]+[ring(2.7, 3.5, 4.4, 4.8, 'gun', C5, 32), ring(2.7, 3.5, 6.3, 6.7, 'gun', C5, 32)], lift(hf)); slim(o, q4, hf, .7, 3.2, .28, 'yel')
o = Opt('relay', 'C', 'Coil stretches', 'Lazy tongs pull the rings evenly apart along a growing core until the cap stands well above the frame.', **RF); nook(o); ram(o, 5, 5, .5, 1.5, 7.4, 3, el, m='yel'); P_ = rsides(o, el, 8.4, 5.2); o.add(kr((5, 7), .8), lift(el)); rcollar(o, P_, lift(el), 7.75)
s_ = scissor(o, 2.9, 4.2, 1.5, 1.55, 4, el, 2.9, 5, 'yel', .16, False, False); o.add([box(5+q*2.7-.4, 5+q*2.7+.4, 2.8, 7.2, .6, 1.25, 'yel', .08) for q in (-1, 1)])
for i, k in enumerate((3, 9, 6, 10)): o.add(kr((k,), .72)+[rod((1.9, 5, 2.28+1.55*i), (8.1, 5, 2.28+1.55*i), .17, 'chrome', 10)], lambda s, i=i: T(0, 0, el(s)*(i+.5)/4))

# ---------- drone bay ----------
def pump(o, f, m, z=.75):        # hydraulic power pack in the middle of the ring, with a pipe to every cylinder
    L = [box(7.2, 12.8, 8.7, 11.3, z-.45, z-.1, 'dark', .08), bar((3.6, 10, z-.3), (16.4, 10, z-.3), .5), bar((10, 3.6, z-.3), (10, 16.4, z-.3), .5), lathe([(7.4, .55), (9.6, .55)], m, (0, 10.6, z+.25), 'x', 16, .06), lathe([(9.6, .42), (11.0, .42)], 'dark', (0, 10.6, z+.25), 'x', 14, .06), box(11.0, 12.6, 9.0, 11.0, z-.2, z+.6, 'steel', .1)]
    L += [lathe([(7.5+i*1.15, .42), (8.45+i*1.15, .42)], 'gun', (0, 9.3, z+.2), 'x', 14, .08) for i in range(3)]+[ring(3.5, 3.75, z-.2, z+.05, 'brass', seg=32), rod((11.8, 9.2, z), (13.6, 9.2, z), .13, 'brass', 8)]
    for p in f: d_ = arr(p[0]-10, p[1]-10); n = np.linalg.norm(d_); L += [rod((10+d_[0]/n*3.6, 10+d_[1]/n*3.6, z-.08), (*p[:2], z-.08), .13, 'brass', 8)]
    o.add(L)
B_ = G['d_bay']; pad = [i for i in range(25) if i not in (0, 1, 2, 3, 21, 22, 23, 24)]; kb = lambda g: [xf(q, Sc(.81, .81, .92, (10, 10, 3.0))) for q in g]
def drone(o, at_, fly=5.0):
    up_ = lambda s: fly*ease(min(1, max(0, min(s.a*3.2, (1-s.a)*3.2)))) if 0 < s.a < 1 else 0; k = .86; sq = lambda s: 1-seg(s.p, .3, 1); w = lambda s: at_(s) @ T(10, 10, 4.0+up_(s)) @ Sc(k) @ T(0, 0, -1.15*sq(s)); o.add([('drone', G['d_body'].all)], w)
    for i in range(3):
        a = math.radians((30, 150, 270)[i]); c = T(5.15*C(a), 5.15*S1(a), 6.2); o.add([('drone', G['d_duct'].all)], lambda s, c=c: w(s) @ c); o.add([('drone', G['d_rot'].all)], lambda s, c=c, i=i: w(s) @ c @ R(2, (-1 if i else 1)*s.a*2*pi*30))
        o.add([('drone', G['d_leg'].all)], lambda s, i=i: w(s) @ R(2, math.radians(i*120-60)) @ T(0, 2.7, 4.0) @ R(0, .76*sq(s)))
eg = lambda s: 8.4*seg(s.p, 0, 1); bg = lift(eg)
def padarms(o, base, pts, z=1.75): o.add([bar((*p, z+.25), (10+(p[0]-10)*.72, 10+(p[1]-10)*.72, z+.25), .8, .5, 'green') for p in pts]+[box(p[0]-.38, p[0]+.38, p[1]-.38, p[1]+.38, z, z+.9, 'green', .08) for p in pts], base)
o = Opt('bay', 'A', 'Scissor pad', 'A wide scissor lift with lattice arms raises the whole pad. Four cylinders push it, and rack towers on two sides keep it level.')
cradle(o, 'green', kind='tracks', tx=5.6, h=1.3); s_ = scissor(o, 4.2, 11.6, 1.15, .42, 1, eg, 6.2, m='green', t=.2, rackfoot=False); feet(o, 6.2, 4.2, 4.2+11.6*.99, 1.15, .45, m='green'); s2 = scissor(o, 15.8, 11.6, 1.15, .42, 1, eg, 3.6, m='steel', t=.2, rackfoot=False, dirn=-1); o.add([bar((10+q*3.4, .8, .5), (10+q*3.4, 19.2, .5), 1.3, .5, 'green') for q in (-1, 1)]); feet(o, 3.6, 15.8, 15.8-11.6*.99, 1.15, .45, m='green')
padarms(o, bg, twin(o, eg, 'green', zm=(.2, 8.6), p0=4.6)); o.add([box(10+q*x-.4, 10+q*x+.4, 3.8, 16.2, 1.72, 2.0, 'steel', .08) for q in (-1, 1) for x in (3.4, 6.0)], bg); o.add(kb([B_(*pad)]), bg); drone(o, bg)
o = Opt('bay', 'B', 'Four rack towers', 'A rack tower on every side of the frame climbs with its pinion and lifts the pad level. The space below stays open.')
cradle(o, 'green', 5.6, h=1.0); padarms(o, bg, twin(o, eg, 'green', (0, 1, 2, 3), zm=(.2, 8.6), p0=4.6)); o.add([ring(5.0, 6.0, 1.72, 2.1, 'green')], bg); slim(o, [(10+x*3.95, 10+y*3.95) for x in (-1, 1) for y in (-1, 1)], eg, .5, 1.9, .3); o.add(kb([B_(*pad)]), bg); drone(o, bg)
o = Opt('bay', 'C', 'Launch ramp', 'Six crossed cylinders lift the pad and lean it forward, so the drone leaves at a slant. They can tip it any way.')
cradle(o, 'green', 6.6, h=1.0); eh = lambda s: 10.4*seg(s.p, 0, .75); lean = lambda s: T(0, 0, eh(s)) @ R(0, -.34*seg(s.p, .7, 1), (10, 10, 2.6)); f, g = hexa(o, lean, 6.6, 5.0, .95, 1.75, .55, 'green', a0=pi/2); pump(o, f, 'green')
o.add([box(p[0]-.5, p[0]+.5, p[1]-.5, p[1]+.5, .3, 1.0, 'green', .08) for p in f]); o.add([ring(4.4, 5.6, 1.85, 2.2, 'green')]+[box(p[0]-.4, p[0]+.4, p[1]-.4, p[1]+.4, 1.6, 2.1, 'green', .08) for p in g], lean); o.add(kb([B_(*pad)]), lean); drone(o, lean)

# ---------- grow bed ----------
F_ = G['m_bed']; bl = [0, 4, 5, 8, 9, 20, 21, 22, 23, 24]; lamps = [2, 3, 6, 7, 29, 30, 31, 32]; tray = [i for i in range(33) if i not in bl+lamps]; kt = lambda g, k=.74: [xf(q, Sc(k, k, 1, (10, 10, 0))) for q in g]; et = lambda s: 6.8*seg(s.p, 0, 1); be = lift(et)
def under(o, base, z=3.1, pts=(), w=6.6): o.add([bar((10-w, 10+y, z+.3), (10+w, 10+y, z+.3), .7, .6, 'org') for y in (-w+.3, 0, w-.3)]+[bar((10+x, 10-w, z+.3), (10+x, 10+w, z+.3), .5) for x in (-w+.3, 0, w-.3)]+[bar((*p, z+.3), (10+(p[0]-10)*.6, 10+(p[1]-10)*.6, z+.3), .8, .5, 'org') for p in pts]+[box(p[0]-.38, p[0]+.38, p[1]-.38, p[1]+.38, z-.2, z+.8, 'org', .08) for p in pts], base)
o = Opt('bed', 'A', 'Rack towers and scissors', 'A two-storey scissor stack lifts the tray with its lamps, and rack towers on two sides keep it level.')
zt = lifttable(o, 'org', et, 6.4, h0=.72, z0=1.75, r=5.6); under(o, be, 2.95, twin(o, et, 'org', zm=(.2, 7.6), p0=4.6)); o.add(kt([F_(*tray), F_(*lamps)]), be)
o = Opt('bed', 'B', 'Only the lamps rise', 'The tray stays bolted to the strut base. Four rack towers carry the two lamp bars up and leave the plants room to grow tall.')
cradle(o, 'org', 6.0); under(o, STILL, 3.05); o.add([box(10+x*5-.4, 10+x*5+.4, 10+y*5-.4, 10+y*5+.4, 1.9, 3.3, 'org', .1) for x in (-1, 1) for y in (-1, 1)]); o.add(kt([F_(*tray)])); e8 = lambda s: 8*seg(s.p, 0, 1); b8 = lift(e8)
P_ = [drive(o, k, c, (.3, 9.5), (.4, 8.8), 5.0, e8, 'org') for k in (0, 2) for c in (-4.7, 4.7)]; o.add(kt([cut(F_(*lamps), 2, 7.6, None)]), b8)
o.add([bar((p[0], p[1], 8.0), (p[0]+(.9 if p[0] < 10 else -.9), p[1], 8.0), .6, .5, 'org') for p in P_]+[bar((x, min(p[1] for p in P_ if abs(p[0]-x) < 4)-.3, 8.0), (x, max(p[1] for p in P_ if abs(p[0]-x) < 4)+.3, 8.0), .5, .6, 'org') for x in (3.0, 17.0)]+[rod((3.0, 10+y*5.33, 8.0), (17.0, 10+y*5.33, 8.0), .4, 'chrome', 12) for y in (-1, 1)], b8)
o = Opt('bed', 'C', 'Follows the sun', 'Six crossed cylinders lift the tray and lean it slowly from side to side after the light.'); cradle(o, 'org', 6.8); en = lambda s: 9.4*seg(s.p, 0, .8); sun = lambda s: T(0, 0, en(s)) @ R(1, .3*math.sin(2*pi*s.a)*s.w, (10, 10, 3.6)); f, g = hexa(o, sun, 6.8, 5.2, 2.35, 2.95, .6, 'org', a0=pi/2); pump(o, f, 'org', 1.2)
o.add([box(p[0]-.5, p[0]+.5, p[1]-.5, p[1]+.5, 1.7, 2.5, 'org', .08) for p in f]); under(o, sun, 3.05); o.add([ring(4.6, 5.8, 2.95, 3.4, 'org')], sun); o.add(kt([F_(*tray), F_(*lamps)]), sun)
