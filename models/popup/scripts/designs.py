"""Three ways to pop up for each of the eight modules that stand under the open sky.
Everything stays inside the frame's footprint in every pose; tucked away it stays below the frame's top. Heads are the game's own models (user's picks), made smaller where they reached past the edge."""
from kit import *
M, r = load('31-textured-data.js'); G = {k+str(i): Src(k, decode(r, *q)) for k in ('gun', 'arc', 'dish', 'relay', 'frame') for i, q in enumerate(M[k]['m']) if q[1]}
for f, t, ks in (('97-flame-data.js', 'flame', ('flame0', 'flame1', 'flame2')), ('99-radar-data.js', 'radar', ('radar0', 'radar1')), ('97-drones-data.js', 'drone', ('d_body', 'd_duct', 'd_rot', 'd_leg', 'd_bay')), ('97-farm-data.js', 'farm', ('m_bed',))):
    M, r = load(f)
    for k in ks: G[k] = Src(t, decode(r, *M[k]))
UP, HOLD, LOOP = 2.0, 4.0, 9.0        # seconds: to rise, to work, the whole loop (1 s tucked away at the start)


class St:       # the state at time t: p = how far out, a = share of the working time, w = working strength
    def __init__(s, t): s.t = t; s.p = min(1, max(0, (t-1)/UP if t < 5 else 1-(t-1-UP-HOLD)/UP)); s.a = min(1, max(0, (t-1-UP)/HOLD)); s.w = min(1, max(0, s.a*8, 0), max(0, (1-s.a)*8)) if 0 < s.a < 1 else 0


OPTS = []
class Opt:
    def __init__(s, k, d, name, txt, fr='fr1', off=(0, 0, 10), arc=None): s.k, s.d, s.name, s.txt, s.fr, s.off, s.arc, s.N = k, d, name, txt, fr, off, arc, []; OPTS.append(s)
    def add(s, geo, fn=None):
        L = [g for g in (geo if isinstance(geo, list) else [geo])]
        for t in dict.fromkeys(t for t, _ in L): s.N.append((t, join([g for q, g in L if q == t]), fn))
        return s


# ---------- lifting gear ----------
def ram(o, x, y, z, r, L, n, ext, at=None, m='steel', spin=0, thread=False, bot='gun'):    # n sleeves, one inside the other; ext(s) = how far the top one is out
    at = at or (lambda s: I4)
    for i in range(n):
        q = r-i*r*.19; g = [lathe([(0, q), (L, q)], bot if i == 0 else 'chrome', (x, y, z), bev=.1)] if not thread or i == 0 else [screw(z, z+L, q, 'chrome', (x, y))]
        g.append(lathe([(L-.55, q+.32), (L, q+.32)], m, (x, y, z), bev=.12)) if i < n-1 else None
        o.add(g, lambda s, i=i: at(s) @ T(0, 0, ext(s)*i/(n-1)) @ R(2, spin*i*ext(s), (x, y, 0)))


def scissor(o, z, b, h0, E, ext, w=5.6, bar=1.05, cx=10, cy=10, m='steel', tip=None):      # one crossed pair on each side, joined by axles; its ends run in tracks
    def one(q):
        g = []
        for s in (-1, 1):
            x = cx+s*(w-q*1.35); g += [box(x-.6, x+.6, cy-b/2, cy+b/2, -bar/2, bar/2, m if q else 'gun', .14)]
            for y in (-b/2, 0, b/2): g.append(rod((x-.8, cy+y, 0), (x+.8, cy+y, 0), .8, 'chrome', 14))
        return g+[rod((cx-w, cy+y, 0), (cx+w, cy+y, 0), .45, 'chrome', 12) for y in (-b/2, b/2)]
    a = lambda s: math.asin((h0+ext(s))/b)
    for q, sg in ((0, 1), (1, -1)): o.add(one(q), lambda s, sg=sg: T(0, 0, z+(h0+ext(s))/2) @ R(0, sg*a(s), (0, cy, 0)))
    for s in (-1, 1): o.add(box(cx+s*w-1.6, cx+s*w+.7, cy-b/2-.6, cy+b/2+.6, z-.55, z-.25, 'dark', .1))


def knees(o, z, a, L, h0, ext, m='steel', wd=.8):        # four folding legs, each knee turns along its own side of the frame
    for k in range(4):
        Q = R(2, k*pi/2, (10, 10, 0)); hx, hy = 10+a, 10+a
        lo = [box(hx-wd, hx+wd, hy-L-.5, hy+.6, -.6, .6, 'gun', .16), rod((hx-wd-.25, hy, 0), (hx+wd+.25, hy, 0), .85, 'chrome', 16)]; up = [box(hx-wd*.6, hx+wd*.6, hy-L-.4, hy+.4, -.5, .5, m, .14), rod((hx-wd-.3, hy-L, 0), (hx+wd+.3, hy-L, 0), .7, 'chrome', 16)]
        ang = lambda s: math.asin(min(1, (h0+ext(s))/2/L))
        o.add(lo, lambda s, Q=Q: Q @ T(0, 0, z) @ R(0, -ang(s), (0, hy, 0))); o.add(up, lambda s, Q=Q: Q @ T(0, 0, z+h0+ext(s)) @ R(0, ang(s), (0, hy, 0)))


bed = lambda: oct8(9.4, 2.4, .3, 2.2, 'dark', .3)
lampb = lambda c: [rod((10, 19.2, 1.25), (10, 19.55, 1.25), .5, 'chrome', 12)]
swing = lambda s, A=.9: A*math.sin(2*pi*s.a)*(1 if 0 < s.a < 1 else 0)

# ---------- gun: 74% of its size, so its barrels stay over the frame when it turns ----------
def gunhead(o, z, base, ext):
    K = Sc(.74, .74, .74, (10, 9.6, 2.2)); t = lambda s: base(s) @ T(0, 0, z-2.2) @ R(2, swing(s, 1.35), (10, 10, 0))
    o.add([xf(('gun', G['gun1'].all), K)], t); rec = lambda s: -.55*max(0, math.sin(s.a*2*pi*11))**6*s.w
    for i, L in ((0, (0, 1, 2, 3, 4)), (1, (5, 6, 7, 8, 9))): o.add([xf(G['gun2'](*L), K)], lambda s, i=i: t(s) @ T(0, rec(s) if (math.floor(s.a*11+.25) % 2) == i else 0, 0))
    o.add(oct8(6.6, 2.4, z-.75, z-.05, 'gun', .2), base)


E = 7.6; ex = lambda s: E*seg(s.p, 0, 1)
o = Opt('gun', 'A', 'Ram lift', 'One thick telescopic ram pushes the turret straight up.'); o.add([('gun', G['gun0'].all)]); ram(o, 10, 10, .4, 4.4, 2.9, 4, ex); gunhead(o, 4.05, lambda s: T(0, 0, ex(s)), ex)
o = Opt('gun', 'B', 'Scissor lift', 'Two crossed arms close flat under the turret and open to lift it.'); o.add([bed()]); scissor(o, 2.75, 10.6, .55, E, ex); gunhead(o, 4.2, lambda s: T(0, 0, ex(s)), ex)
o = Opt('gun', 'C', 'Four knees', 'Four legs fold away along the sides and stand up at the knee.'); o.add([bed()]); knees(o, 2.75, 7.0, 5.2, .55, ex, 'red'); gunhead(o, 4.2, lambda s: T(0, 0, ex(s)), ex); o.add(box(2.4, 17.6, 2.4, 17.6, 3.25, 3.7, 'dark', .15), lambda s: T(0, 0, ex(s)))

# ---------- flamethrower ----------
def lance_y(p):         # 3 units cut out of the barrel, its mouth and hinge keep their shape
    y = p[:, 1]; p[:, 1] = np.where(y < 15, y, np.where(y > 22.6, y-3.6, 15+(y-15)*4/7.6)); return p
LANCE = [xf(G['flame2'](0, 4, 5, 6, 7, 8, 9, 10, 3), fn=lance_y)]
def lance(k, y, z): return [xf(g, T(0, y-11.5, z-11.6) @ Sc(k, k, k, (10, 11.5, 11.6))) for g in LANCE]
def cheeks(z, kz=.52, kx=.8, y=0): return [xf(G['flame1'](0, 1, 2, 10, 15, 17, 19), T(0, y, z-5.4) @ Sc(kx, .8, kz, (10, 11.2, 5.4)))]
def tank(k): return xf(G['flame1'](16, 18, 20, 11, 12, 13), Sc(k, k, k, (13.45, 4.9, 5.4)))
ptch = lambda s: .12*math.sin(6*pi*s.a)*s.w
E1 = 7.4; ef = lambda s: E1*seg(s.p, 0, .7)
o = Opt('flame', 'A', 'Tanks tip over', 'The turret you picked, with a short barrel. Its two tanks lie down on their sides to fit, and stand up again once they are out.')
o.add([bed()]); ram(o, 10, 10, .5, 4.2, 2.7, 4, ef, m='red'); t = lambda s: T(0, 0, ef(s)) @ R(2, swing(s), (10, 10, 0)); o.add([oct8(7.4, 3.2, 3.3, 4.1, 'dark', .2)]+cheeks(4.1), t); o.add(lance(.68, 11.0, 7.45), lambda s: t(s) @ R(0, ptch(s), (0, 11.0, 7.45)))
for sg in (-1, 1):
    g = tank(.56); g = xf(g, T(12.0-13.45, 4.3-4.9, 0)); g = g if sg > 0 else xf(g, np.array(T(20) @ np.diag([-1., 1, 1, 1])))
    o.add([g, box(10+sg*2-1.1, 10+sg*2+1.1, 3.2, 5.4, 4.0, 5.5, 'red', .18)], lambda s, sg=sg: t(s) @ T(0, 0, .35*(1-seg(s.p, .6, 1))) @ R(1, sg*pi/2*.985*(1-seg(s.p, .6, 1)), (10+sg*.8, 0, 5.4)))
o = Opt('flame', 'B', 'Tanks stay down', 'Two fat tanks lie fixed in the frame. Only the short nozzle rises, fed by two sliding pipes.')
o.add([bed()]); ram(o, 10, 10, .5, 3.6, 2.7, 4, ex, m='red')
for sg in (-1, 1):
    g = xf(tank(.8), T(10+sg*7.35, 5.2, 4.55) @ R(0, -pi/2) @ T(-13.45, -4.9, -5.4)); o.add([g]); o.add([box(10+sg*7.45-1.6, 10+sg*7.45+1.6, y, y+1, 1.8, 3.2, 'red', .15) for y in (6.6, 12)])
    ram(o, 10+sg*3.9, 4.6, 1.6, .62, 2.5, 4, ex, m='brass', bot='brass')
o.add([oct8(4.6, 1.6, 3.4, 4.1, 'dark', .2), box(5.4, 14.6, 3.8, 5.4, 3.5, 4.1, 'dark', .12)], lambda s: T(0, 0, ex(s))); t = lambda s: T(0, 0, ex(s)) @ R(2, swing(s), (10, 10, 0)); o.add(cheeks(4.1, .52, .68), t); o.add(lance(.68, 11.0, 7.45), lambda s, t=t: t(s) @ R(0, ptch(s), (0, 11.0, 7.45)))
o = Opt('flame', 'C', 'Cobra arm', 'A two-bar arm rears up and carries the nozzle, which stays level. One tank lies across the back as a counterweight.')
Lk = 8.2; an = lambda s: .02+1.13*seg(s.p, 0, 1); H0 = (4.4, 5.3); tw = lambda s: R(2, swing(s), (10, 10, 0))
o.add([('flame', G['flame0'](0, 5)[1])]); o.add([oct8(7.8, 3.4, 4.0, 4.6, 'dark', .2)]+[xf(tank(.68), T(6.25, 3.0, 6.4) @ R(1, pi/2) @ T(-13.45, -4.9, -5.4))]+[box(10+sg*2.9-.5, 10+sg*2.9+.5, 3.6, 5.6, 4.5, 6.2, 'red', .18) for sg in (-1, 1)], tw)
for dy, dz, m in ((0, 0, 'red'), (-1.0, 1.35, 'steel')):
    o.add([box(10+sg*2.9-.32, 10+sg*2.9+.32, H0[0]+dy-.5, H0[0]+dy+Lk+.5, H0[1]+dz-.42, H0[1]+dz+.42, m, .14) for sg in (-1, 1)]+[rod((6.4, H0[0]+dy+q, H0[1]+dz), (13.6, H0[0]+dy+q, H0[1]+dz), .42, 'chrome', 12) for q in (0, Lk)], lambda s, dy=dy, dz=dz: tw(s) @ R(0, an(s), (0, H0[0]+dy, H0[1]+dz)))
hd = lambda s: tw(s) @ T(0, Lk*(C(an(s))-1), Lk*S1(an(s))); o.add([box(7.6, 12.4, H0[0]+Lk-1.6, H0[0]+Lk+.8, 4.7, 7.2, 'dark', .2)], hd); o.add(lance(.58, H0[0]+Lk-.2, 7.2), lambda s: hd(s) @ R(0, ptch(s), (0, H0[0]+Lk, 7.2)))

# ---------- radar: the slab of eyes, narrower so that it turns over its own frame ----------
KX, KZ = .82, .86; RC = (10, 10, 14.0)
eyes = lambda f=lambda c: True: G['radar1'](f=lambda c: abs(c[0]-10) < 8 and 9 < c[2] < 18.6 and abs(abs(c[1]-10)-3) < .15 and f(c))
hulls = lambda lo=None, hi=None: [cut(G['radar1'](i), 2, lo, hi) for i in (59, 60, 61)]
sides = lambda lo=None, hi=None: [cut(G['radar1'](i), 2, lo, hi) for i in (0, 62)]
def slab(ky, *g): return [xf(q, Sc(KX, ky, KZ, RC)) for q in g]
E2 = 7.0; er = lambda s: E2*seg(s.p, 0, .55); full = lambda s: 2*pi*ease(s.a)
o = Opt('radar', 'A', 'Lie down and lower', 'Your idea: the slab turns square, tips onto its back and sinks into the frame. On the way up it slides to the middle, so it can spin.')
o.add([bed()]); ram(o, 10, 10, .5, 4.4, 2.6, 4, er, m='vio'); t = lambda s: T(0, 0, er(s)) @ R(2, full(s), (10, 10, 0)); o.add([oct8(8.2, 3.4, 3.2, 3.9, 'dark', .2)]+[box(10+sg*6.6-.5, 10+sg*6.6+.5, 3.4, 13.0, 3.8, 4.3, 'chrome', .12) for sg in (-1, 1)], t)
tp = lambda s: seg(s.p, .5, 1); zb = 14-7.2*KZ     # slab's lower edge
sl = lambda s: t(s) @ T(0, (3.95-10)*(1-tp(s)), 0); o.add([box(10+sg*6.6-1.1, 10+sg*6.6+1.1, 8.7, 11.3, 4.2, 5.0, 'vio', .18) for sg in (-1, 1)]+[rod((4.2, 10, 5.0), (15.8, 10, 5.0), .5, 'chrome', 14)], sl)
flat = lambda s: sl(s) @ T(0, 0, 1.85*(1-tp(s))) @ R(0, -pi/2*(1-tp(s)), (0, 10, 5.0)) @ T(0, 0, 5.3-zb)
o.add(slab(.66, *hulls(), *sides(), eyes()), flat); o.add([xf(G['radar1'](32), T(0, 0, -2.0) @ Sc(.8, .8, .8, (10, 10, 21)))], lambda s: flat(s) @ T(0, 0, -3.4*(1-seg(s.p, .85, 1))))
o = Opt('radar', 'B', 'Folds in half', 'The slab is hinged across its middle. The upper half swings over behind the lower one, then both sink.')
o.add([bed()]); ram(o, 10, 10, .5, 4.4, 2.6, 4, er, m='vio'); o.add([oct8(8.5, 4.0, 3.2, 3.8, 'dark', .2)], t); lo = lambda c: c[2] < 13.5; ky = .46; Z0 = 3.55-zb; fold = lambda s: t(s) @ T(0, 0, Z0) @ R(0, -pi*.985*(1-seg(s.p, .45, 1)), (0, HB[1], 13.75)); HB = (0, 10+2.3*ky*1.32, 14)
o.add(slab(ky, *hulls(None, 14.), *sides(None, 14.), eyes(lo))+[rod((3.5, HB[1], 13.75), (16.5, HB[1], 13.75), .45, 'chrome', 14)], lambda s: t(s) @ T(0, 0, Z0))
o.add(slab(ky, *hulls(14., None), *sides(14., None), eyes(lambda c: c[2] > 14.5)), lambda s: fold(s))
o.add([xf(G['radar1'](32), T(0, 0, -2.0) @ Sc(.8, .8, .8, (10, 10, 21)))], lambda s: fold(s) @ T(0, 0, -3.4*(1-seg(s.p, .85, 1))))
o = Opt('radar', 'C', 'Three sliding plates', 'The slab is split into three plates that stand one behind the other and slide up past each other.')
o.add([bed()]); ram(o, 10, 10, .5, 4.4, 2.6, 4, er, m='vio'); o.add([oct8(8.5, 4.0, 3.2, 3.8, 'dark', .2)], t); cz = (7.0, 11.9, 16.1, 21.2); ky = .36; dy = 2.4
for i in range(3):
    a, b = cz[i], cz[i+1]; h0 = 14+(a-14)*KZ if i else zb; up = lambda s, i=i: ((14+(cz[i]-14)*KZ-zb)-.7*i)*seg(s.p, .45, 1) if i else 0
    g = slab(ky, *hulls(a if i else None, b if i < 2 else None), *sides(a if i else None, b if i < 2 else None), eyes(lambda c, a=a, b=b: a <= c[2] < b))
    o.add([xf(q, T(0, (1-i)*dy, 3.9-h0)) for q in g]+([box(10+sg*7.4-.35, 10+sg*7.4+.35, 10+(1-i)*dy-.4, 10+(1-i)*dy+.4+dy, 4.0+q*1.2, 4.8+q*1.2, 'chrome', .1) for sg in (-1, 1) for q in (0, 1)] if i else []), lambda s, up=up: t(s) @ T(0, 0, up(s)))

# ---------- uplink dish ----------
DF = dict(fr='fr4', off=(0, 0, 0)); D = G['dish0']; trunk = D(21, 42); side = lambda q, f=lambda c: True: D(f=lambda c: c[2] > 31.4 and (c[0] < 9.7) == (q < 0) and abs(c[0]-10) > .6 and c[1] > 0 and f(c)); core = [D(f=lambda c: abs(c[0]-10) <= .6 and c[2] > 26)]
ed = lambda s: 9.6*seg(s.p, 0, .6); PV = (10, 0, 31.6); pg = lambda g: [xf(q, Sc(.93, .93, 1, (10, 15, 31.6))) for q in g]
def base(o, ext): o.add(trunk); ram(o, 10, 15, 14, 2.7, 10.6, 3, ext, m='vio'); o.add(core and pg(core), lambda s: T(0, 0, ext(s)))
o = Opt('dish', 'A', 'Opens like a book', 'The two panels close upwards against each other. Raised above the frame they open out flat to the sky.', **DF); base(o, ed)
for q in (-1, 1): o.add(pg([side(q)]), lambda s, q=q: T(0, 0, ed(s)) @ R(1, -q*(-.10+.62*(1-seg(s.p, .5, 1))+.07*math.sin(4*pi*s.a)*s.w), PV))
o = Opt('dish', 'B', 'Rises and tips to the sky', 'The head stays in one piece. It rises, leans back and follows a target, slowly nodding.', **DF); e2 = lambda s: 12.5*seg(s.p, 0, .7); o.add(trunk); ram(o, 10, 15, 13.6, 2.9, 11, 3, e2, m='vio')
hb = lambda s: T(0, 0, e2(s)) @ R(0, .5*seg(s.p, .6, 1)*(1-.45*(1-C(2*pi*s.a))*1.0), (0, 15, 29)); o.add(pg(core), hb)
for q in (-1, 1): o.add(pg([side(q)]), lambda s, q=q: hb(s) @ R(1, -q*(.46*(1-seg(s.p, .5, 1))), PV))
o = Opt('dish', 'C', 'Four petals', 'Each panel is cut in two. The four petals stand folded like a bud, then open into a bowl.', **DF); base(o, ed)
for q in (-1, 1):
    for e in (-1, 1):
        g = [cut(D(22 if q < 0 else 62), 1, None if e < 0 else 15., 15. if e < 0 else None), side(q, lambda c, e=e: (c[1] < 15.05) == (e < 0) and not (abs(c[1]-15) < .5 and abs(c[0]-(4.85 if q < 0 else 15.15)) < .15))]
        o.add(pg(g), lambda s, q=q, e=e: T(0, 0, ed(s)) @ R(0, e*.24*seg(s.p, .5, 1), (0, 15, 31.6)) @ R(1, -q*(.06+.50*(1-seg(s.p, .5, 1))), PV) @ T(0, e*.25, 0))

# ---------- arc emitter ----------
AF = dict(fr='fr2', off=(0, 0, 0)); A_ = G['arc0']; P1, P2 = (2, 4, 5, 8, 9, 11), (20, 22, 23, 24, 25, 26); a0 = [i for i in range(30) if i not in P1+P2]; ps = lambda ids, c: [xf(A_(*ids), Sc(.86, .86, 1, (*c, 0)))]
AC = (((5, 25), P1), ((15, 5), P2)); ea = lambda s: 9.6*seg(s.p, 0, 1); arcs = lambda e: [[5, 25, 18+e], [15, 5, 18+e]]
o = Opt('arc', 'A', 'Two rams', 'Both coil posts ride straight up on telescopic rams.', arc=arcs(9.6), **AF); o.add(A_(*a0))
for c, ids in AC: ram(o, *c, 5.6, 2.4, 4.6, 4, ea, m='red'); o.add(ps(ids, c), lambda s: T(0, 0, ea(s)))
o = Opt('arc', 'B', 'Coils stretch', 'The rings of each coil pull apart along a growing core, like a spring let go.', arc=arcs(10.6), **AF); o.add(A_(*a0)); eb = lambda s: 10.6*seg(s.p, 0, 1)
for c, (rs, hd_, sh) in zip(((5, 25), (15, 5)), (((4, 2, 11, 8), 5, 9), ((22, 25, 26, 23), 20, 24))):
    ram(o, *c, 6.0, 1.75, 9.4, 3, eb, m='brass'); o.add(ps((hd_,), c), lambda s: T(0, 0, eb(s)))
    for i, k in enumerate(rs): o.add(ps((k,), c), lambda s, i=i: T(0, 0, eb(s)*(i+.5)/4.6))
o = Opt('arc', 'C', 'Winding screws', 'Each post winds itself up on a thick two-stage screw, the two turning opposite ways.', arc=arcs(9.0), **AF); o.add(A_(*a0)); ec = lambda s: 9.0*seg(s.p, 0, 1)
for (c, ids), sg in zip(AC, (1, -1)): ram(o, *c, 5.2, 2.6, 5.0, 3, ec, m='red', spin=sg*.42, thread=True); o.add(ps(ids, c), lambda s, c=c, sg=sg: T(0, 0, ec(s)) @ R(2, sg*.84*ec(s), (*c, 0)))

# ---------- power relay ----------
L_ = G['relay0']; coil, clamps, bas = (3, 5, 6, 7, 8, 9, 10), (2, 4, 11, 12), (0, 1); kr = lambda ids, k=.8: [xf(L_(*ids), Sc(k, k, 1, (5, 5, 0)))]; RF = dict(off=(10, 10, 10)); el = lambda s: 9.4*seg(s.p, 0, 1)
fix = [i for i in range(13) if i not in coil]
o = Opt('relay', 'A', 'Mast', 'The coil rides up on a telescopic mast, out of its four clamps.', **RF); o.add(L_(*fix)); ram(o, 5, 5, .5, 2.3, 4.2, 4, el, m='yel'); o.add(kr(coil, .82), lambda s: T(0, 0, el(s)))
o = Opt('relay', 'B', 'Clamps climb along', 'The four clamps slide up halfway and hold the mast, the coil goes on to the top.', **RF); o.add(L_(0)); e5 = lambda s: 11.6*seg(s.p, 0, 1); ram(o, 5, 5, .5, 2.3, 4.4, 4, e5, m='yel'); o.add(kr(coil, .82), lambda s: T(0, 0, e5(s)))
o.add([xf(q, R(2, pi/4, (5, 5, 0))) for q in kr((2, 4, 11, 12), .66)]+[lathe([(6.6, 3.2), (7.4, 3.2)], 'gun', (5, 5, 0))], lambda s: T(0, 0, e5(s)*.52)); [ram(o, 5+x*3.5, 5+y*3.5, .9, .5, 3.6, 3, lambda s: 5.2*seg(s.p, 0, 1), bot='steel') for x, y in ((1, 0), (-1, 0), (0, 1), (0, -1))]
o = Opt('relay', 'C', 'Coil stretches', 'The rings pull apart along a growing core until the cap stands well above the frame.', **RF); o.add(L_(*[i for i in fix])); ram(o, 5, 5, .5, 1.9, 7.6, 3, el, m='yel'); o.add(kr((5, 7), .82), lambda s: T(0, 0, el(s)))
for i, k in enumerate((3, 9, 6, 10)): o.add(kr((k,), .82), lambda s, i=i: T(0, 0, el(s)*(i+.6)/4.6))

# ---------- drone bay ----------
B_ = G['d_bay']; pad = [i for i in range(25) if i not in (0, 1, 2, 3, 21, 22, 23, 24)]; still = [1, 2, 3, 21, 22, 23, 24]; kb = lambda g: [xf(q, Sc(.92, .92, .92, (10, 10, 3.0))) for q in g]
def drone(o, at, fly=5.0):
    lift = lambda s: fly*ease(min(1, max(0, min(s.a*3.2, (1-s.a)*3.2)))) if 0 < s.a < 1 else 0; k = .86; sq = lambda s: 1-seg(s.p, .3, 1); w = lambda s: at(s) @ T(10, 10, 4.0+lift(s)) @ Sc(k) @ T(0, 0, -1.15*sq(s)); o.add([('drone', G['d_body'].all)], w)
    for i in range(3):
        a = math.radians((30, 150, 270)[i]); c = T(5.15*C(a), 5.15*S1(a), 6.2); o.add([('drone', G['d_duct'].all)], lambda s, c=c: w(s) @ c); o.add([('drone', G['d_rot'].all)], lambda s, c=c, i=i: w(s) @ c @ R(2, (-1 if i else 1)*s.a*2*pi*30))
        o.add([('drone', G['d_leg'].all)], lambda s, i=i: w(s) @ R(2, math.radians(i*120-60)) @ T(0, 2.7, 4.0) @ R(0, .76*sq(s)))
o = Opt('bay', 'A', 'Scissor pad', 'The whole landing pad rises on a scissor lift. The drone starts from above the frame.'); o.add([B_(*still)]); eg = lambda s: 8.4*seg(s.p, 0, 1); scissor(o, 1.55, 11.4, .55, 8.4, eg, m='green'); o.add(kb([B_(*pad)]), lambda s: T(0, 0, eg(s))); drone(o, lambda s: T(0, 0, eg(s)))
o = Opt('bay', 'B', 'Four corner rams', 'Four slim rams at the edge of the pad lift it level, with the space below left open.'); o.add([B_(*still)]); [ram(o, 10+x*6.0, 10+y*6.0, .5, 1.15, 2.3, 5, eg, m='green') for x in (-1, 1) for y in (-1, 1)]; o.add(kb([B_(*pad)]), lambda s: T(0, 0, eg(s))); drone(o, lambda s: T(0, 0, eg(s)))
o = Opt('bay', 'C', 'Launch ramp', 'A central ram lifts the pad, then it leans forward so the drone leaves at a slant.'); o.add([B_(*still)]); eh = lambda s: 10.4*seg(s.p, 0, .75); ram(o, 10, 10, .5, 4.0, 2.2, 6, eh, m='green'); lean = lambda s: T(0, 0, eh(s)) @ R(0, -.34*seg(s.p, .7, 1), (10, 10, 2.6)); o.add(kb([B_(*pad)]), lean); drone(o, lean)

# ---------- grow bed ----------
F_ = G['m_bed']; bl = [0, 4, 5, 8, 9, 20, 21, 22, 23, 24]; lamps = [2, 3, 6, 7, 29, 30, 31, 32]; tray = [i for i in range(33) if i not in bl+lamps]; kt = lambda g, k=.80: [xf(q, Sc(k, k, 1, (10, 10, 0))) for q in g]; et = lambda s: 6.6*seg(s.p, 0, 1); LEG = F_(0, 5, 23, 24); lowb = [xf(F_(*[i for i in bl if i not in (0, 5, 23, 24)]), Sc(1, 1, .62))]
o = Opt('bed', 'A', 'Four corner rams', 'The whole tray and its lamps rise level on four rams.'); o.add(lowb+[LEG]); [ram(o, 10+x*5.8, 10+y*5.8, .6, 1.2, 2.9, 4, et, m='org') for x in (-1, 1) for y in (-1, 1)]; o.add(kt([F_(*tray), F_(*lamps)]), lambda s: T(0, 0, et(s)))
o = Opt('bed', 'B', 'Only the lamps rise', 'The tray stays where it is. The two lamp bars climb on rams and leave the plants room to grow tall.'); o.add([F_(*bl), F_(*tray)]); [ram(o, 10+x*7.4, 10+y*6.2, 1.0, .8, 4.6, 3, lambda s: 8*seg(s.p, 0, 1), m='org') for x in (-1, 1) for y in (-1, 1)]; o.add(kt([F_(*lamps)], .86)+[rod((2.9, 10+y*6.2, 7.6), (17.1, 10+y*6.2, 7.6), .4, 'chrome', 12) for y in (-1, 1)], lambda s: T(0, 0, 8*seg(s.p, 0, 1)))
o = Opt('bed', 'C', 'Follows the sun', 'A central ram lifts the tray, and it leans slowly from side to side after the light.'); o.add(lowb+[LEG]); en = lambda s: 9.4*seg(s.p, 0, .8); ram(o, 10, 10, .5, 3.8, 2.9, 5, en, m='org'); o.add(kt([F_(*tray), F_(*lamps)], .80)+[lathe([(3.3, 4.2), (4.0, 4.2)], 'gun')], lambda s: T(0, 0, en(s)) @ R(1, .3*math.sin(2*pi*s.a)*s.w, (10, 10, 3.6)))
