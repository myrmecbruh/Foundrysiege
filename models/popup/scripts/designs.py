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




# ---------- gun: 74% of its size, so its barrels stay over the frame when it turns ----------
def gunhead(o, z, base_):
    K = Sc(.74, .74, .74, (10, 9.6, 2.2)); an = lambda s: swing(s, 1.35); t = lambda s: base_(s) @ T(0, 0, z-2.2) @ R(2, an(s), (10, 10, 0))
    o.add([xf(('gun', G['gun1'].all), K)], t); rec = lambda s: -.55*max(0, math.sin(s.a*2*pi*11))**6*s.w
    for i, L in ((0, (0, 1, 2, 3, 4)), (1, (5, 6, 7, 8, 9))): o.add([xf(G['gun2'](*L), K)], lambda s, i=i: t(s) @ T(0, rec(s) if (math.floor(s.a*11+.25) % 2) == i else 0, 0))
    o.add([tub([(z-.4, 5.3), (z+.15, 5.3)], 'black')], base_)


E = 7.6; ex = lambda s: E*seg(s.p, 0, 1); bx = lift(ex)
o = Opt('gun', 'A', 'Armoured keep', 'A square tower of nested armour plate. Everything that moves is behind the walls.'); base(o, 'X')
for i, r in enumerate((6.6, 5.75, 4.9, 4.05)):
    z0, z1 = .3, 3.0+.1*i; g = [oct8(r, 1.5, z0, z1-.55, 'iron', .16), oct8(r+.22, 1.6, z1-.75, z1-.05*i, 'plate', .12)]
    if i < 3: g += [xf(plate(8.2-.9, 11.8+.9, 10-r-.16, 10-r+.1, z0+.45, z1-1.0, 'plate', 0), R(2, k*pi/2, (10, 10, 0))) for k in range(4)]
    if i == 3: g.append(oct8(5.6, 1.8, 3.3, 3.95, 'iron', .14))
    o.add(g, lambda s, i=i: T(0, 0, ex(s)*i/3))
gunhead(o, 4.2, bx)
o = Opt('gun', 'B', 'Crank wheels', 'Two heavy wheels, one on each side, make half a turn and carry the turret up on their pins.'); base(o, 'H', h=1.3); o.add([block(5.6, 14.4, 6.4, 13.6, .3, 1.65, 'iron', .9, .2), box(4.0, 16.0, 8.4, 11.6, .4, 1.45, 'plate', .14)]); cw = 4.72; pr = 3.8
def wheel(sg): return [lathe([(-.7, 4.1), (-.55, 4.5), (.55, 4.5), (.7, 4.1)], 'iron', (0, 0, 0), 'x', 24, 0), lathe([(-.8, 2.1), (.8, 2.1)], 'plate', (0, 0, 0), 'x', 16, 0), lathe([(-.86, .9), (.86, .9)], 'black', (0, 0, 0), 'x', 10, 0), hull([(x, y, z) for x in (-.8, .8) for y, z in ((-2.6, 2.4), (2.6, 2.4), (1.5, 3.7), (-1.5, 3.7))], 'plate', .1), lathe([(-.7, .75), (1.5, .75)], 'worn', (0, 0, -pr), 'x', 12, 0) if sg < 0 else lathe([(-1.5, .75), (.7, .75)], 'worn', (0, 0, -pr), 'x', 12, 0)]
for sg in (-1, 1):
    x = 10+sg*8.3; an = lambda s, sg=sg: sg*math.acos(max(-1, min(1, 1-ex(s)/pr))); o.add(wheel(sg), lambda s, x=x, an=an: T(x, 10, cw) @ R(0, an(s)))
    o.add([hull([(10+sg*a, y, z) for a in (9.05, 9.5) for y, z in ((6.6, .3), (13.4, .3), (11.2, 5.9), (8.8, 5.9))], 'plate', .12), boss(*sorted((10+sg*7.5, 10+sg*9.58)), 10, cw, .8), hull([(10+sg*a, y, z) for a in (7.05, 7.5) for y, z in ((13.8, .3), (17.8, .3), (17.6, 1.7), (15, 1.7))], 'iron', .1)])
o.add([block(3.0, 3.75, 5.0, 15.0, .35, 3.4, 'iron', .3), block(16.25, 17.0, 5.0, 15.0, .35, 3.4, 'iron', .3), box(3.3, 16.7, 6.6, 13.4, 2.3, 3.35, 'iron', .16), box(3.6, 16.4, 7.6, 12.4, 1.75, 2.6, 'plate', .12), oct8(5.5, 1.9, 3.2, 3.95, 'iron', .14)]+[box(x, x+.1, 5.6, 14.4, .55, 1.55, 'black', 0) for x in (2.93, 16.97)], bx); gunhead(o, 4.2, bx)
o = Opt('gun', 'C', 'Loader arms', 'Two thick slab arms swing the turret up, like the arms of a wheel loader, and links behind them keep it level.'); base(o, 'O'); Ld = 8.0; z0 = 4.0; y0 = 3.5
th = lambda s: math.asin((ex(s)-3.0)/Ld); tp_ = lambda s: T(0, Ld*C(th(s))-Ld*C(th(St(0))), ex(s))
for sg in (-1, 1):
    x = 10+sg*8.2; xx = sorted((x-sg*.75, x+sg*.75)); A = lambda s, y0=y0: T(0, y0, z0) @ R(0, th(s))
    o.add([hull([(q, y, z) for q in xx for y, z in ((-.9, -.75), (-.9, .75), (3.4, 1.15), (Ld+.8, .6), (Ld+.8, -.6), (3.4, -1.0))], 'iron', .18), hull([(q, y, z) for q in (xx[0]-.1, xx[1]+.1) for y, z in ((1.2, -.45), (1.2, .5), (3.4, .7), (6.4, .35), (6.4, -.35), (3.4, -.6))], 'plate', .06)]+[boss(xx[0]-.25, xx[1]+.25, q, 0, .62) for q in (0, Ld)], A)
    o.add([box(x-.4, x+.4, -.4, Ld+.4, -.33, .33, 'black', .1)]+[boss(x-.95, x+.95, q, 0, .3) for q in (0, Ld)], lambda s: T(0, y0, z0+1.75) @ R(0, th(s)))
    o.add([hull([(q, y, z) for q in (xx[0]-.3+.0, xx[0]+.05, xx[1]-.05, xx[1]+.3) for y, z in ((1.6, .3), (5.6, .3), (4.4, 6.3), (2.7, 6.3))], 'iron', .15)]) if False else o.add([hull([(q, y, z) for q in w for y, z in ((1.6, .3), (5.8, .3), (4.4, 6.4), (2.6, 6.4))], 'iron', .1) for w in ((xx[0]-.36, xx[0]-.06), (xx[1]+.06, xx[1]+.42))])
    o.add([hull([(q, y0+Ld*C(th(St(0)))+y, z) for q in w for y, z in ((-1.0, .4), (1.0, .4), (1.6, 3.7), (-1.6, 3.7))], 'plate', .1) for w in ((xx[0]-.3, xx[0]-.05), (xx[1]+.05, xx[1]+.42))], tp_); strut(o, lambda s, x=x: arr(x, 14.6, 1.4), lambda s, x=x, A=A: at(A(s), (x, 5.2, -.3)), .55)
    o.add([block(x-.8, x+.8, 13.8, 15.6, .3, 1.3, 'iron', .3)])
yt = y0+Ld*C(th(St(0))); o.add([box(2.6, 17.4, yt-1.5, yt+1.5, 2.2, 3.5, 'iron', .18), hull([(x, y, z) for z in (3.0, 3.95) for x, y in ((5, yt-5), (15, yt-5), (16, yt-3), (16, yt+3), (15, yt+4.6), (5, yt+4.6), (4, yt+3), (4, yt-3))], 'plate', .15)], tp_); gunhead(o, 4.2, lambda s: tp_(s) @ T(0, yt-10, 0))


# ---------- flamethrower: the tanks tip over in every option, hoses follow them ----------
def lance_y(p):         # 3 units cut out of the barrel, its mouth and hinge keep their shape
    y = p[:, 1]; p[:, 1] = np.where(y < 15, y, np.where(y > 22.6, y-3.6, 15+(y-15)*4/7.6)); return p
LANCE = [xf(G['flame2'](0, 4, 5, 6, 7, 8, 9, 10, 3), fn=lance_y)]
def lance(k, y, z): return [xf(g, T(0, y-11.5, z-11.6) @ Sc(k, k, k, (10, 11.5, 11.6))) for g in LANCE]
def cheeks(z, kz=.52, kx=.8, y=0): return [xf(G['flame1'](0, 1, 2, 10, 15, 17, 19), T(0, y, z-5.4) @ Sc(kx, .8, kz, (10, 11.2, 5.4)))]
def tank(k): return xf(G['flame1'](16, 18, 20, 11, 12, 13), Sc(k, k, k, (13.45, 4.9, 5.4)))
ptch = lambda s: .12*math.sin(6*pi*s.a)*s.w

E1 = 7.4; ef = lambda s: E1*seg(s.p, 0, .7); bf = lift(ef)
def flamer(o, zd=3.3):       # turret on a deck: tanks on their sides while tucked, upright once out, each with a hose to the burner
    t = lambda s: bf(s) @ R(2, swing(s), (10, 10, 0)); lf = lambda s: t(s) @ R(0, ptch(s), (0, 11.0, 7.45)); o.add([oct8(7.0, 3.0, zd+.35, 4.15, 'iron', .16)]+cheeks(4.1), t); o.add(lance(.68, 11.0, 7.45), lf); o.add([tub([(zd-.3, 5.2), (zd+.4, 5.2)], 'black')], bf)
    o.add([block(8.3, 11.7, 6.2, 8.2, 4.1, 5.6, 'plate', .4)], t)
    for sg in (-1, 1):
        g = tank(.56); g = xf(g, T(12.0-13.45, 4.3-4.9, 0)); g = g if sg > 0 else xf(g, np.array(T(20) @ np.diag([-1., 1, 1, 1]))); dn = lambda s: 1-seg(s.p, .6, 1); tq = lambda s, sg=sg: t(s) @ T(0, 0, .35*dn(s)) @ R(1, sg*pi/2*.985*dn(s), (10+sg*.8, 0, 5.4))
        o.add([g, box(10+sg*2-1.2, 10+sg*2+1.2, 3.0, 5.6, 3.95, 5.5, 'iron', .2)], tq); o.add([boss(*sorted((10+sg*2.2, 10+sg*3.4)), 7.1, 5.0, .55, 'iron')], t)
        rot = lambda M_, v: M_[:3, :3] @ arr(*v); hose(o, lambda s, sg=sg, tq=tq: at(tq(s), (10+sg*2.0, 5.9, 8.6)), lambda s, sg=sg: at(t(s), (10+sg*3.3, 7.2, 5.0)), lambda s, tq=tq: rot(tq(s), (0, 1, 0)), lambda s, sg=sg: rot(t(s), (sg*.9, -.1, .35)), .36, 8)
        hose(o, lambda s, sg=sg: at(t(s), (10+sg*1.2, 7.9, 5.2)), lambda s, sg=sg: at(lf(s), (10+sg*1.15, 12.6, 6.35)), lambda s: rot(t(s), (0, .6, .2)), lambda s: rot(lf(s), (0, -.5, -.6)), .26, 5)
o = Opt('flame', 'A', 'Two closed masts', 'The tank fold you liked, now with hoses. Two thick closed masts at the sides hide the lift, and the turret rides up between them.'); base(o, 'O')
for sg in (-1, 1):
    X = lambda a, b: sorted((10+sg*a, 10+sg*b)); x0, x1 = X(9.35, 7.55); o.add([block(x0, x1, 5.9, 14.1, .3, 9.0, 'iron', .5, .18), box(*X(9.5, 9.0), 7.0, 13.0, 2.4, 8.2, 'plate', .14), box(*X(7.6, 7.45), 7.6, 12.4, .8, 8.8, 'black', 0), box(*X(9.4, 7.5), 6.5, 13.5, 8.4, 9.3, 'plate', .16), box(*X(9.62, 9.3), 8.6, 11.4, 8.7, 9.7, 'iron', .1)]+[box(*X(9.56, 9.4), 7.8, 12.2, z, z+.35, 'black', 0) for z in (3.4, 4.3, 5.2)])
    o.add([box(*X(7.9, 6.9), 8.0, 12.0, .5, 3.95, 'plate', .14)], bf)
o.add([box(2.9, 17.1, 7.4, 12.6, 1.9, 3.1, 'iron', .22), box(4.5, 15.5, 6.6, 13.4, 2.6, 3.4, 'plate', .16)], bf); flamer(o)
o = Opt('flame', 'B', 'Twin knees', 'Two broad folding legs lie flat under the turret, side by side, and push it up as they straighten.'); base(o, 'H', h=1.1); LK = 6.6; hk = 1.2; zk = 1.35
kn = lambda s: math.asin((hk+ef(s))/2/LK)
for sg in (-1, 1):
    x0, x1 = (4.4, 9.7) if sg < 0 else (10.3, 15.6); yh = 10+sg*3.6; F = lambda y, sg=sg: -sg*y        # leg folds towards the middle and past it
    leg = lambda m, w, h: [hull([(q, y, z) for q in (x0+w, x1-w) for y, z in ((-.3, -h), (-.3, h), (LK*.5, h*1.15), (LK+.3, h*.9), (LK+.3, -h*.9), (LK*.5, -h*1.15))], m, .14), box(x0+w+.9, x1-w-.9, 1.4, LK-1.4, -h*1.15-.08, h*1.15+.08, 'plate', .06), boss(x0+w-.12, x1-w+.12, 0, 0, .62), boss(x0+w-.12, x1-w+.12, LK, 0, .62)]
    D_ = I4 if sg < 0 else np.diag([1, -1, 1, 1.]); Y = yh if sg < 0 else yh; o.add([xf(g, D_) for g in leg('iron', .0, .5)], lambda s, Y=Y, sg=sg: T(0, Y, zk) @ R(0, -sg*kn(s))); o.add([xf(g, D_) for g in leg('iron', .35, .46)], lambda s, Y=Y, sg=sg: T(0, Y, zk+hk+ef(s)) @ R(0, sg*kn(s)))
    o.add([hull([(q, yh+y, z) for q in w for y, z in ((-1.1, .4), (1.1, .4), (.6, 2.0), (-.6, 2.0))], 'iron', .1) for w in ((x0-.45, x0-.15), (x1+.13, x1+.27) if sg < 0 else (x1+.15, x1+.45))]); o.add([box(x0+.2, x1-.2, yh-.8, yh+.8, 2.55, 3.35, 'iron', .12)], bf)
o.add([box(4.6, 15.4, 5.6, 14.4, 2.95, 3.5, 'plate', .14)], bf); flamer(o)
o = Opt('flame', 'C', 'Drum column', 'A wide drum on the base pushes up one thick ribbed column. No joints show at all.'); base(o, 'X'); o.add([tub([(.3, 6.2), (.8, 6.5), (2.2, 6.5), (3.1, 5.9), (3.1, 5.0)], 'iron', seg=24), ring(4.75, 5.5, 2.95, 3.2, 'black', seg=24)]+[xf(block(8.4, 11.6, 2.9, 4.2, .5, 2.4, 'plate', .3), R(2, k*pi/3, (10, 10, 0))) for k in range(6)])
for i in range(1, 4): r = 4.75-.07*i; o.add([tub([(.38, r-.3), (.75, r), (1.2, r), (1.3, r-.35), (1.65, r-.35), (1.75, r), (2.2, r), (2.3, r-.35), (2.75, r-.35), (2.85, r), (3.1, r)], 'plate' if i == 3 else 'iron', seg=20)], lambda s, i=i: T(0, 0, ef(s)*i/3))
flamer(o)

# ---------- radar: three plates that slide up past each other, in every option ----------
KX, KZ = .74, .86; RC = (10, 10, 14.0)
eyes = lambda f=lambda c: True: G['radar1'](f=lambda c: abs(c[0]-10) < 8 and 9 < c[2] < 18.6 and abs(abs(c[1]-10)-3) < .15 and f(c))
hulls = lambda lo=None, hi=None: [cut(G['radar1'](i), 2, lo, hi) for i in (59, 60, 61)]
sides = lambda lo=None, hi=None: [cut(G['radar1'](i), 2, lo, hi) for i in (0, 62)]
def slab(ky, *g): return [xf(q, Sc(KX, ky, KZ, RC)) for q in g]

E2 = 7.0; er = lambda s: E2*seg(s.p, 0, .55); full = lambda s: 2*pi*ease(s.a); br = lift(er); tr = lambda s: br(s) @ R(2, full(s), (10, 10, 0))
def plates(o, zd=2.9):
    cz = (7.0, 11.9, 16.1, 21.2); ky = .36; dy = 2.4; o.add([tub([(zd-.2, 5.0), (zd+.45, 5.0)], 'black')], br); o.add([oct8(6.6, 2.6, zd+.3, 3.95, 'iron', .16), box(3.4, 16.6, 6.2, 13.7, 3.7, 4.15, 'plate', .12)], tr)
    for i in range(3):
        a, b = cz[i], cz[i+1]; h0 = 14+(a-14)*KZ if i else zb; u_ = lambda s, i=i: tr(s) @ T(0, 0, (((14+(cz[i]-14)*KZ-zb)-.7*i)*seg(s.p, .45, 1) if i else 0)); yc = 10+(1-i)*dy
        o.add([xf(q, T(0, (1-i)*dy, 3.9-h0)) for q in slab(ky, *hulls(a if i else None, b if i < 2 else None), *sides(a if i else None, b if i < 2 else None), eyes(lambda c, a=a, b=b: a <= c[2] < b))], u_)
        if i: o.add([box(10+sg*6.6-.65, 10+sg*6.6+.65, yc+.35, yc+dy-.35, 4.2, 5.6, 'iron', .14) for sg in (-1, 1)], u_)      # closed guide shoes to the plate in front
zb = 14-7.2*KZ
o = Opt('radar', 'A', 'Back mast', 'One massive closed mast at the back of the frame. The radar sits on a thick arm that rides up it, like the head of a drill press.'); base(o, 'O')
o.add([block(4.4, 15.6, .6, 3.6, .3, 9.0, 'iron', .8, .2), box(5.6, 14.4, .52, 1.0, 1.0, 7.6, 'plate', .14), box(7.2, 12.8, 3.5, 3.68, .7, 8.7, 'black', 0), block(4.1, 15.9, .55, 3.9, .3, 2.1, 'plate', .8, .16), box(7.0, 13.0, .4, 1.4, 8.6, 9.75, 'iron', .12)]+[box(x, x+.8, .44, .7, 2.6, 6.0, 'black', 0) for x in (6.6, 8.2, 11.0, 12.6)])
o.add([hull([(x, y, z) for x in (6.4, 13.6) for y, z in ((3.7, .5), (3.7, 3.4), (12.5, 3.4), (12.5, 2.4), (6.0, .6))], 'iron', .2), box(5.4, 14.6, 5.5, 14.2, 2.3, 3.2, 'plate', .18), box(7.5, 12.5, 2.6, 3.9, .7, 3.3, 'black', .1)], br); plates(o)
o = Opt('radar', 'B', 'Four corner posts', 'Thick square posts slide out of closed sleeves in the corners and lift the deck by its four horns.'); base(o, 'O', q=1.7)
for x, sx in ((0, 1), (20, -1)):
    for y, sy in ((0, 1), (20, -1)): M_ = T(x, y) @ np.diag([sx, sy, 1, 1.]); o.add([xf(g, M_) for g in (block(1.25, 4.75, 1.25, 4.75, .15, 8.2, 'iron', .6, .2), block(1.05, 4.95, 1.05, 4.95, .1, 2.2, 'plate', .7, .16), block(1.1, 4.9, 1.1, 4.9, 6.8, 8.0, 'plate', .7, .16), hull([(.4, .4, z) for z in (4.5, 7.4)]+[(1.9, .45, z) for z in (4.5, 7.4)]+[(.45, 1.9, z) for z in (4.5, 7.4)]+[(2.2, 2.2, z) for z in (4.5, 7.4)], 'iron', .1))]); o.add([xf(g, M_) for g in (block(2.45, 4.0, 2.45, 4.0, .6, 8.9, 'worn', .3, .12), block(2.42, 4.3, 2.42, 4.3, 8.3, 8.95, 'plate', .3, .1))], br); o.add([xf(beam((3.9, 3.9, 2.5), (8.0, 8.0, 2.5), 1.5, 1.1, 'iron', .2), M_)], br)
o.add([oct8(5.0, 2.0, 1.9, 3.1, 'iron', .2)], br); plates(o)
o = Opt('radar', 'C', 'Closing legs', 'Four thick legs lie flat along the diagonals. Their feet run inwards in closed channels until the legs stand steep.'); base(o, 'O', q=2.2); Lg = 7.8; rh = 2.5; zf = 1.35
la = lambda s: math.asin((.35+er(s))/Lg)
for k in range(4):
    Q = R(2, pi/4+k*pi/2, (10, 10, 0)) @ T(10, 10); o.add([box(rh+1.0, 11.4, -.95, .95, .3, .95, 'iron', .14), box(rh+1.0, 11.0, -1.2, -.7, .3, 1.5, 'plate', .12), box(rh+1.0, 11.0, .7, 1.2, .3, 1.5, 'plate', .12)], lambda s, Q=Q: Q)
    o.add([hull([(x, y, z) for x, w, h in ((-.3, .85, .45), (Lg*.45, 1.15, .62), (Lg+.35, .6, .42)) for y in (-w, w) for z in (-h, h)], 'iron', .16), box(1.2, Lg-2.2, -.7, .7, -.72, .72, 'plate', .1), xf(boss(-1.0, 1.0, 0, 0, .55), R(2, pi/2)), xf(boss(-.68, .68, 0, 0, .55), T(Lg) @ R(2, pi/2))], lambda s, Q=Q: Q @ T(rh, 0, zf+.35+er(s)) @ R(1, la(s)))
    o.add([box(rh-.9, rh+.8, -1.5, -1.05, 1.1, 2.6, 'iron', .1), box(rh-.9, rh+.8, 1.05, 1.5, 1.1, 2.6, 'iron', .1)], lambda s, Q=Q: br(s) @ Q)
o.add([oct8(4.4, 1.8, 2.25, 3.1, 'iron', .18), oct8(2.0, .7, 1.0, 2.5, 'plate', .16)], br); o.add([oct8(3.7, 1.5, .3, .95, 'plate', .14)]); plates(o)

# ---------- uplink dish ----------
DF = dict(fr='fr4', off=(0, 0, 0)); D = G['dish0']; trunk = D(21, 42); side = lambda q, f=lambda c: True: D(f=lambda c: c[2] > 31.4 and (c[0] < 9.7) == (q < 0) and abs(c[0]-10) > .6 and c[1] > 0 and f(c)); core = [D(f=lambda c: abs(c[0]-10) <= .6 and c[2] > 26)]
PV = (10, 0, 31.6); pg = lambda g: [xf(q, Sc(.93, .93, 1, (10, 15, 31.6))) for q in g]
ed = lambda s: 9.6*seg(s.p, 0, .6); bd = lift(ed)
def belt(o):       # thick girders round the cabinets, clamped to the posts and to the middle rails
    L = [g for x, sx in ((0, 1), (20, -1)) for y, sy in ((20, -1), (20, 1), (0, 1)) for g in socket(x, y, sx, sy, 20.05, 23.2, 2.4)]+[beam((.42, y, 19.5), (19.58, y, 19.5), 1.9, 2.1) for y in (8.9, 21.1)]+[box(*q, y-1.3, y+1.3, 18.6, 20.6, 'plate', .16) for q in ((.4, 1.9), (18.1, 19.6)) for y in (8.9, 21.1)]+[beam((x, 1.6, 20.7), (x, 9.0, 20.2), 1.2, 1.2) for x in (1.3, 18.7)]
    o.add(trunk); o.add(L)
def press(o, base_, P_, ys=(15,), r=.62):        # one fat cylinder under each panel
    for q in P_:
        for y in ys: strut(o, lambda s, q=q, y=y: at(base_(s), (10+(q > 0 or -1)*5.7, y, 26.2)), lambda s, q=q, y=y: at(P_[q](s), (10+(q > 0 or -1)*4.6, y, 32.4)), r, 'iron', (0, 1, 0)); o.add([box(*sorted((10+(q > 0 or -1)*4.0, 10+(q > 0 or -1)*6.5)), y-1.0, y+1.0, 25.5, 26.9, 'iron', .16)], base_)
PP = {q: (lambda s, q=q: bd(s) @ R(1, -q*(-.10+.62*(1-seg(s.p, .5, 1))+.07*math.sin(4*pi*s.a)*s.w), PV)) for q in (-1, 1)}
o = Opt('dish', 'A', 'The cabinets rise', 'Two thick slabs slide straight up out of the cabinets with the head on top. The panels open once they are clear.', **DF); belt(o)
for sg in (-1, 1): X = lambda a, b: sorted((10+sg*a, 10+sg*b)); o.add([block(*X(8.6, 2.2), 11.4, 17.5, 17.2, 27.9, 'iron', .8, .2), box(*X(8.72, 8.3), 12.6, 16.3, 18.5, 26.6, 'plate', .14), box(*X(7.4, 3.4), 11.28, 17.6, 18.5, 26.6, 'plate', .14)], bd); o.add([block(*X(9.3, 1.75), 10.6, 18.4, 26.6, 27.5, 'black', .9, .14)])
o.add([box(3.2, 16.8, 12.2, 17.8, 26.0, 27.8, 'iron', .2)], bd); o.add(pg(core), bd)
for q in (-1, 1): o.add(pg([side(q)]), PP[q])
press(o, bd, PP, (9.4, 20.6))
o = Opt('dish', 'B', 'Block chain', 'Two strings of thick steel blocks hang in a closed chute between the cabinets. They run up, lock together and stack into a column. The head then leans back and follows its target.', **DF); o.add(trunk)
# everything of the lift stays in the pedestal's own slots, y 10 to 20 (the user's drawn shape); it holds on to the posts at y = 20 and to the frame's side rails
for x, sx in ((0, 1), (20, -1)): o.add(socket(x, 20, sx, -1, 20.05, 23.2, 2.4)+socket(x, 20, sx, -1, .06, 3.3, 2.4)+[box(*sorted((x+sx*.36, x+sx*2.2)), 11.2, 17.0, 18.1, 20.9, 'iron', .2), box(*sorted((x+sx*.3, x+sx*2.4)), 12.4, 15.8, 17.6, 21.3, 'plate', .16)])
for sg in (-1, 1): Y = lambda a, b: sorted((15+sg*a, 15+sg*b)); o.add([hull([(x, 15+sg*y, z) for x in (7.2, 12.8) for y, z in ((.05, 8.6), (4.3, 8.6), (4.93, 9.4), (4.93, 20.6), (3.2, 22.9), (2.75, 22.9), (2.75, 20.5), (.05, 20.5))], 'iron', .16) if False else box(7.2, 12.8, *Y(4.93, 2.75), 8.6, 21.0, 'iron', .24), hull([(x, 15+sg*y, z) for x in (7.2, 12.8) for y, z in ((4.8, 20.6), (4.8, 21.4), (3.6, 23.1), (2.75, 23.1), (2.75, 20.6))], 'plate', .14)]+[box(7.0, 13.0, *Y(4.97, 3.0), z, z+1.5, 'plate', .16) for z in (10.2, 17.6)])
o.add([box(7.2, 8.0, 12.0, 18.0, 8.6, 23.0, 'iron', .1), box(12.0, 12.8, 12.0, 18.0, 8.6, 23.0, 'iron', .1), box(7.3, 12.7, 10.6, 19.4, 8.3, 9.2, 'iron', .1)])
BL = 2.15; zc = 23.3; dc = 1.55; hc = 3.6
def link(u, sg):        # u = how far the block has come past the place where the two strings meet
    q = min(1, max(0, -u/hc)); return T(10, 15+sg*(1.28+dc*ease(q)), zc+u) @ R(0, sg*math.atan(dc*6*q*(1-q)/hc))
for sg in (-1, 1):
    for k in range(6): o.add([box(-1.95, 1.95, -1.26, 1.26, -BL/2-.02, BL/2+.02, 'iron', .22), box(-2.07, 2.07, -.7, .7, -.6, .6, 'plate', .1)], lambda s, k=k, sg=sg: link(ed(s)-.4-k*BL, sg))
nod = lambda s: .36*seg(s.p, .6, 1)*(1-.45*(1-C(2*pi*s.a))); PH = (0, 18.6, 25.7); hb = lambda s: bd(s) @ R(0, -nod(s), PH)
o.add([block(6.2, 13.8, 11.0, 19.9, 23.9, 25.1, 'iron', .6, .2)]+[hull([(q, y, z) for q in w for y, z in ((16.6, 24.6), (19.9, 24.6), (19.7, 26.6), (17.5, 26.6))], 'plate', .12) for w in ((5.4, 6.6), (13.4, 14.6))]+[boss(5.0, 15.0, 18.6, 25.7, 1.15, 'iron', 16), boss(6.7, 13.3, 18.6, 25.7, 1.28, 'plate', 16)], bd); o.add(pg(core), hb); o.add([box(8.4, 11.6, 10.3, 18.6, 25.3, 26.4, 'iron', .14)], hb)
PB = {q: (lambda s, q=q: hb(s) @ R(1, -q*(.46*(1-seg(s.p, .5, 1))), PV)) for q in (-1, 1)}
for q in (-1, 1): o.add(pg([side(q)]), PB[q])
press(o, hb, PB)
o = Opt('dish', 'C', 'Great screw', 'One huge screw winds up out of a nut the size of a barrel. At the top, four petals open into a bowl.', **DF); belt(o)
o.add([oct8(4.6, 1.9, 18.7, 22.4, 'iron', .25, 10, 15), oct8(4.9, 2.0, 19.3, 20.4, 'plate', .16, 10, 15), oct8(4.0, 1.7, 22.3, 23.1, 'black', .12, 10, 15)])
for i, r in ((1, 3.4), (2, 2.65)): o.add([tub([(17.6, r-.5), (23.6 if i == 1 else 24.6, r-.5)], 'black', (10, 15), 16), helix(r-.7, r, 17.6, 23.4 if i == 1 else 24.4, 3.5 if i == 1 else 4.5, .8, 'worn', (10, 15), 14)]+([oct8(3.7, 1.5, 22.6, 23.8, 'iron', .16, 10, 15)] if i == 1 else []), lambda s, i=i: T(0, 0, ed(s)*i/2) @ R(2, -ed(s)*i*.42, (10, 15, 0)))
o.add([oct8(4.4, 1.6, 24.2, 25.6, 'iron', .2, 10, 15), box(5.6, 14.4, 7.5, 22.5, 24.7, 25.7, 'plate', .16)], bd); o.add(pg(core), bd)
for q in (-1, 1):
    for e in (-1, 1):
        g = [cut(D(22 if q < 0 else 62), 1, None if e < 0 else 15., 15. if e < 0 else None), side(q, lambda c, e=e: (c[1] < 15.05) == (e < 0) and not (abs(c[1]-15) < .5 and abs(c[0]-(4.85 if q < 0 else 15.15)) < .15))]
        pt = lambda s, q=q, e=e: bd(s) @ R(0, e*.24*seg(s.p, .5, 1), (0, 15, 31.6)) @ R(1, -q*(.06+.50*(1-seg(s.p, .5, 1))), PV) @ T(0, e*.25, 0); o.add(pg(g), pt); press(o, bd, {q: pt}, (15+e*6.2,), .5)

# ---------- arc emitter ----------
AF = dict(fr='fr2', off=(0, 0, 0)); A_ = G['arc0']; PA, PB_ = (2, 4, 5, 8, 9, 11), (20, 22, 23, 24, 25, 26); a0 = [i for i in range(30) if i not in PA+PB_]; ps = lambda ids, c: [xf(A_(*ids), Sc(.86, .86, 1, (*c, 0)))]
AC = (((5, 25), PA), ((15, 5), PB_)); ea = lambda s: 9.6*seg(s.p, 0, 1); arcs = lambda e: [[5, 25, 18+e], [15, 5, 18+e]]
def shoes(o): o.add(A_(*a0)); o.add([g for x, sx in ((0, 1), (20, -1)) for y, sy in ((0, 1), (20, -1), (20, 1)) for g in socket(x, y, sx, sy, 6.6, 9.95, 1.75 if (x, y) in ((20, 0), (0, 20)) and sy > 0 else 2.6)])
o = Opt('arc', 'A', 'Armour jackets', 'Each coil stands inside a jacket of thick armour with a coarse thread. The jackets turn as they screw themselves up out of their nuts, and the coils climb on out of them.', arc=arcs(9.6), **AF); shoes(o); JL = 4.6; hf = lambda s: JL*seg(s.p, 0, 1)
for (c, ids), sg in zip(AC, (1, -1)):
    jt = lambda s, c=c, sg=sg: T(0, 0, hf(s)) @ R(2, sg*2*pi*hf(s)/JL, (*c, 0)); L = [ring(3.2, 3.5, 9.45, 18.6, 'iron', c, 20), ring(3.15, 3.82, 17.4, 18.7, 'plate', c, 20, bev=.12), tub([(9.35, 3.5), (10.0, 3.5)], 'iron', c, 16)]
    L += [helix(3.4, 3.82, 9.6, 17.5, sg*7.9/JL, .9, 'worn', c, 14, k*pi) for k in (0, 1)]+[xf(box(*sorted((c[0]+3.5, c[0]+3.86)), c[1]-.8, c[1]+.8, 17.55, 18.55, 'black', .08), R(2, pi/4+k*pi/2, (*c, 0))) for k in range(4)]
    o.add(L, jt); o.add([ring(3.6, 4.4, 8.5, 9.95, 'iron', c, 20, bev=.12)]+[xf(box(c[0]+3.9, c[0]+4.72, c[1]-1.0, c[1]+1.0, 8.4, 9.9, 'plate', .12), R(2, k*pi/2, (*c, 0))) for k in range(4)])
    o.add(ps(ids, c)+[tub([(9.4, 1.9), (13.0, 1.9)], 'worn', c, 14)], lift(ea)); o.add([tub([(8.6, 2.95), (14.8, 2.95)], 'black', c, 16)]); o.add([tub([(9.3, 2.5), (14.9, 2.5)], 'iron', c, 16)], lift(hf))
o = Opt('arc', 'B', 'One mast, one yoke', 'A single thick mast in the middle lifts both coils together on one heavy crossbeam.', arc=arcs(9.6), **AF); shoes(o); Q = T(10, 15) @ R(2, math.atan2(-20, 10)); QF = lambda g: xf(g, Q)
o.add([QF(g) for sg in (-1, 1) for g in (block(-3.0, 3.0, *sorted((sg*1.35, sg*3.1)), 6.9, 18.6, 'iron', .5, .2), box(-2.0, 2.0, *sorted((sg*2.9, sg*3.3)), 9.0, 17.0, 'plate', .14), box(-3.3, 3.3, *sorted((sg*1.35, sg*3.4)), 6.9, 9.6, 'plate', .2))])
o.add([QF(block(-2.3, 2.3, -1.42, 1.42, 7.6, 18.4, 'worn', .4, .14))], lift(lambda s: ea(s)*.5)); o.add([QF(hull([(x, y, z) for x, h in ((-8.4, 1.0), (0, 1.9), (8.4, 1.0)) for y in (-1.2, 1.2) for z in (11.4-h, 12.4)], 'iron', .2)), QF(box(-2.6, 2.6, -1.3, 1.3, 12.0, 17.2, 'plate', .14))]+[ring(1.6, 3.62, 10.3, 12.5, 'iron', c, 16, bev=.14) for c, _ in AC], lift(ea))
for c, ids in AC: o.add(ps(ids, c), lift(ea))
o = Opt('arc', 'C', 'Great springs', 'Each coil sits on a spring of thick flat steel, wound tight like a clock. Let go, it stands up.', arc=arcs(9.6), **AF); shoes(o)
for (c, ids), sg in zip(AC, (1, -1)): o.add(ps(ids, c)+[tub([(9.2, 3.45), (10.1, 3.45), (10.4, 3.0)], 'iron', c, 16), tub([(5.0, 1.0), (10, 1.0)], 'black', c, 10)], lift(ea)); o.add([tub([(8.2, 3.6), (8.75, 3.6), (9.0, 3.3)], 'iron', c, 16), tub([(8.3, 1.45), (10.9, 1.45)], 'black', c, 12)]); o.add([helix(1.75, 3.3, 0, 1, sg*3.25, .21, 'plate', (0, 0), 16)], lambda s, c=c: T(*c, 8.85) @ np.diag([1, 1, .5+ea(s), 1.]))

# ---------- power relay ----------
L_ = G['relay0']; coil = (3, 5, 6, 7, 8, 9, 10); kr = lambda ids, k=.8: [xf(L_(*ids), Sc(k, k, 1, (5, 5, 0)))]; RF = dict(off=(10, 10, 10)); el = lambda s: 9.0*seg(s.p, 0, 1); C5 = (5, 5)
def nook(o, q=2.3):          # base for one slot: clamped to its corner post, hung from both top rails by thick straps
    L = socket(10, 10, -1, -1, .06, 3.0, q)+[beam(a, b, .95, 1.1) for a, b in (((.4, .95, .85), (9.0, .95, .85)), ((.95, .4, .85), (.95, 9.0, .85)), ((.4, 9.1, .85), (8.6, 9.1, .85)), ((9.1, .4, .85), (9.1, 8.6, .85)))]
    L += [hull([(x, y, z) for y in (8.8, 9.55) for x, z in ((.4, .3), (3.4, .3), (3.4, 1.5), (1.9, 3.6), (1.6, 9.4), (.4, 9.4))], 'iron', .12), hull([(x, y, z) for x in (8.8, 9.55) for y, z in ((.4, .3), (3.4, .3), (3.4, 1.5), (1.9, 3.6), (1.6, 9.4), (.4, 9.4))], 'iron', .12), box(.35, 1.65, 9.1, 9.62, 8.7, 9.75, 'plate', .1), box(9.1, 9.62, .35, 1.65, 8.7, 9.75, 'plate', .1), beam((1.5, 1.5, .8), (8.2, 8.2, .8), 1.6, .8, 'plate'), beam((1.5, 8.5, .8), (8.5, 1.5, .8), 1.6, .8, 'plate')]
    o.add(L); g = box(7.0, 7.8, .28, .5, .6, 1.1, 'chrome', 0); g[1]['l'][:] = 1; o.add([g])
o = Opt('relay', 'A', 'Corner rail', 'The coil climbs the frame post itself. A solid rail is clamped to the post, and two thick slides run up it one after the other.', **RF); nook(o); K5 = R(2, pi/4, (5, 5, 0))
o.add([hull([(x, y, z) for z in (.3, 8.85) for x, y in ((9.45, 9.45), (9.45, 7.6), (8.5, 6.65), (6.65, 8.5), (7.6, 9.45))], 'iron', .18), xf(box(8.2+.0, 8.9, 3.9, 6.1, 1.0, 8.6, 'black', 0), K5)])
o.add([xf(block(7.95, 8.75, 3.95, 6.05, .7, 8.7, 'worn', .2, .1), K5)], lift(lambda s: el(s)/2)); o.add([xf(block(7.2, 8.05, 3.6, 6.4, .7, 8.4, 'plate', .25, .12), K5), tub([(.95, 2.75), (1.75, 2.75)], 'iron', C5, 16), xf(box(5.5, 7.9, 3.7, 6.3, .9, 2.0, 'iron', .14), K5)]+kr(coil, .74), lift(el))
o = Opt('relay', 'B', 'Cam barrel', 'The coil stands inside a barrel with three thick spiral ribs. It turns as it climbs along them.', **RF); nook(o, 1.7); o.add([helix(2.85, 3.75, .7, 8.8, .5, 2.0, 'iron', C5, 14, k*2*pi/3) for k in range(3)]+[ring(2.85, 3.85, .5, 1.7, 'plate', C5, 16), ring(2.85, 3.85, 7.9, 8.85, 'plate', C5, 16)]); tw = lambda s: R(2, pi*seg(s.p, 0, 1), (5, 5, 0))
o.add([tub([(.5, 2.45), (4.6, 2.45)], 'black', C5, 14)]); o.add([tub([(.6, 2.2), (4.8, 2.2)], 'black', C5, 14)], lambda s: T(0, 0, el(s)/3)); o.add([tub([(.6, 1.95), (4.8, 1.95)], 'worn', C5, 14)], lambda s: T(0, 0, el(s)*2/3)); o.add(kr(coil, .78)+[xf(boss(2.0, 3.3, 0, 1.4, .5, 'worn'), T(5, 5) @ R(2, k*2*pi/3+.3)) for k in range(3)]+[tub([(1.0, 2.7), (1.8, 2.7)], 'iron', C5, 16)], lambda s: T(0, 0, el(s)) @ tw(s))
o = Opt('relay', 'C', 'Core stretch', 'The coil itself is the lift. Its rings are clamped to a thick fluted core and spread out along it as it grows.', **RF); nook(o); o.add([oct8(2.9, 1.1, .4, 1.5, 'iron', .16, 5, 5)])
for i, (r, m) in enumerate(((2.0, 'iron'), (1.72, 'plate'), (1.45, 'iron'))): o.add([oct8(r, r*.42, .6, 7.8, m, .1, 5, 5), oct8(r+.18, r*.45, 7.0, 7.75, 'black', .08, 5, 5)], lambda s, i=i: T(0, 0, el(s)*(i+.0)/2.0))
o.add(kr((5, 7), .8)+[oct8(2.4, .9, 7.6, 8.4, 'iron', .12, 5, 5)], lift(el))
for i, k in enumerate((3, 9, 6, 10)): o.add(kr((k,), .8)+[oct8(2.52, .95, 1.8+1.7*i, 2.75+1.7*i, 'iron', .1, 5, 5)], lambda s, i=i: T(0, 0, el(s)*(i+.5)/4.4))

# ---------- drone bay ----------
B_ = G['d_bay']; pad = [i for i in range(25) if i not in (0, 1, 2, 3, 21, 22, 23, 24)]; kb = lambda g: [xf(q, Sc(.81, .81, .92, (10, 10, 3.0))) for q in g]
def drone(o, at_, fly=5.0):
    up_ = lambda s: fly*ease(min(1, max(0, min(s.a*3.2, (1-s.a)*3.2)))) if 0 < s.a < 1 else 0; k = .86; sq = lambda s: 1-seg(s.p, .3, 1); w = lambda s: at_(s) @ T(10, 10, 4.0+up_(s)) @ Sc(k) @ T(0, 0, -1.15*sq(s)); o.add([('drone', G['d_body'].all)], w)
    for i in range(3):
        a = math.radians((30, 150, 270)[i]); c = T(5.15*C(a), 5.15*S1(a), 6.2); o.add([('drone', G['d_duct'].all)], lambda s, c=c: w(s) @ c); o.add([('drone', G['d_rot'].all)], lambda s, c=c, i=i: w(s) @ c @ R(2, (-1 if i else 1)*s.a*2*pi*30))
        o.add([('drone', G['d_leg'].all)], lambda s, i=i: w(s) @ R(2, math.radians(i*120-60)) @ T(0, 2.7, 4.0) @ R(0, .76*sq(s)))
eg = lambda s: 8.4*seg(s.p, 0, 1); bg = lift(eg)
o = Opt('bay', 'A', 'Lifting bags', 'Three flat bags of armoured rubber lie under the pad. They fill one on top of the other and raise it without a single joint.'); base(o, 'X', h=.9); o.add([tub([(.35, 6.6), (.95, 6.6)], 'iron', seg=20)])
o.add([lathe([(0, 4.9), (.05, 6.1), (.165, 6.5), (.28, 6.1), (.333, 5.0), (.385, 6.1), (.5, 6.5), (.615, 6.1), (.667, 5.0), (.72, 6.1), (.835, 6.5), (.95, 6.1), (1, 4.9)], 'rub', (10, 10, 0), seg=22, bev=0)], lambda s: T(0, 0, .9) @ np.diag([1, 1, .85+eg(s), 1.])); [o.add([ring(4.0, 6.05, -.09, .09, 'plate', seg=20)], lambda s, i=i: T(0, 0, .9+(.85+eg(s))*i/3)) for i in (1, 2)]
o.add([tub([(1.6, 5.4), (1.95, 5.4)], 'iron')], bg); o.add(kb([B_(*pad)]), bg); drone(o, bg)
o = Opt('bay', 'B', 'Slab scissors', 'One pair of crossed arms on each side, cut from solid plate as thick as a door, with a fat cylinder between them.'); base(o, 'O', h=1.0); bb = 11.8; h0 = .25; zz = 1.05; an = lambda s: math.asin((h0+eg(s))/bb)
def slabarm(xs, m, w=.62): return [g for x in xs for g in (hull([(q, y, z) for q in (x-w, x+w) for y, z in ((-.45, -.4), (-.45, .4), (bb/2-1.2, .62), (bb/2+1.2, .62), (bb+.45, .4), (bb+.45, -.4), (bb/2+1.2, -.62), (bb/2-1.2, -.62))], m, .13), box(x-w-.07, x+w+.07, 1.2, bb/2-1.4, -.28, .28, 'black', 0), box(x-w-.07, x+w+.07, bb/2+1.4, bb-1.2, -.28, .28, 'black', 0), boss(x-w-.12, x+w+.12, bb/2, 0, .6))]+[beam((xs[0], q, 0), (xs[1], q, 0), .6, .6, 'iron', .1) for q in (0, bb)]
YS = 4.1; o.add(slabarm((4.1, 15.9), 'iron'), lambda s: T(0, YS, zz) @ R(0, an(s))); o.add(slabarm((5.5, 14.5), 'plate'), lambda s: T(0, YS+bb*C(an(s)), zz) @ R(0, pi-an(s)))
o.add([box(x-1.6, x+1.6, 1.4, 18.6, .3, .62, 'iron', .1) for x in (4.8, 15.2)]+[box(x-1.5, x+1.5, YS-.7, YS+.7, .35, 1.1, 'plate', .12) for x in (4.8, 15.2)]); o.add([box(x-1.5, x+1.5, 4.2, 15.8, 1.55, 2.3, 'iron', .1) for x in (4.8, 15.2)], bg)
strut(o, lambda s: arr(10, YS+bb*.97, .95), lambda s: at(T(0, YS, zz) @ R(0, an(s)), (10, bb*.52, 0)), .5); o.add([beam((4.1, bb*.52, 0), (15.9, bb*.52, 0), .7, .6, 'iron', .1)], lambda s: T(0, YS, zz) @ R(0, an(s))); o.add([beam((3.4, YS+bb*.97, .6), (16.6, YS+bb*.97, .6), 1.4, .55)]); o.add(kb([B_(*pad)]), bg); drone(o, bg)
o = Opt('bay', 'C', 'Fork and trunnions', 'Two thick posts slide out of closed cases at the sides and carry the pad between them on heavy axles, so it can lean forward to launch.'); base(o, 'O', h=1.2); lean = lambda s: bg(s) @ R(0, -.34*seg(s.p, .7, 1), (10, 10, 2.9))
for sg in (-1, 1): X = lambda a, b: sorted((10+sg*a, 10+sg*b)); o.add([block(*X(9.35, 7.1), 7.0, 13.0, .3, 8.6, 'iron', .55, .2), box(*X(9.5, 9.0), 7.9, 12.1, 2.4, 7.4, 'plate', .14), block(*X(9.42, 7.03), 6.8, 13.2, 7.3, 9.0, 'plate', .6, .16), box(*X(7.2, 7.02), 9.1, 10.9, 1.8, 8.8, 'black', 0), box(*X(9.62, 9.2), 8.8, 11.2, 8.4, 9.7, 'iron', .1)]); o.add([block(*X(8.95, 7.45), 8.0, 12.0, .32, 9.2, 'worn', .35, .14), boss(*X(8.6, 6.0), 10, 2.9, .85, 'plate'), block(*X(9.1, 7.3), 7.8, 12.2, 8.75, 9.4, 'plate', .4, .1)], bg)
o.add(kb([B_(*pad)])+[tub([(1.45, 5.0), (1.95, 5.6)], 'iron')], lean); drone(o, lean)

# ---------- grow bed ----------
F_ = G['m_bed']; bl = [0, 4, 5, 8, 9, 20, 21, 22, 23, 24]; lamps = [2, 3, 6, 7, 29, 30, 31, 32]; tray = [i for i in range(33) if i not in bl+lamps]; kt = lambda g, k=.74: [xf(q, Sc(k, k, 1, (10, 10, 0))) for q in g]; et = lambda s: 6.8*seg(s.p, 0, 1); be = lift(et)
o = Opt('bed', 'A', 'Terraces', 'The bed is cut into three steps. Each stands on its own closed box, and they rise to different heights like a stair, so every row gets light.'); base(o, 'O'); cx_ = (3.0, 7.05, 12.95, 17.0); Hs = (6.8, 4.5, 2.2); pipe = list(range(10, 20)); soil = [i for i in tray if i not in pipe]
for i in range(3):
    x0, x1 = cx_[i], cx_[i+1]; u = lambda s, i=i: Hs[i]*seg(s.p, .12*(2-i), .76+.12*(2-i)); n = 3-i; g = [cut(q, 0, None if i == 0 else x0, None if i == 2 else x1) for q in kt([F_(*soil)])]+(kt([F_(*pipe)]) if i == 1 else [])+(kt([F_(2, 3, 6, 7)]) if i == 0 else [])+(kt([F_(29, 30, 31, 32)]) if i == 2 else [])
    o.add([box(x0-.1, x1+.1, 2.6, 17.4, .35, 2.75, 'iron', .2)]+[box(x0+.5, x1-.5, y, y+.2, .9, 2.2, 'plate', 0) for y in (2.5, 17.3)])
    for k in range(1, n+1): d_ = .13*k; o.add([box(x0+d_, x1-d_, 2.6+d_*2, 17.4-d_*2, .45, 2.9+.02*k, 'plate' if k % 2 else 'iron', .14), box(x0+d_-.06, x1-d_+.06, 2.6+d_*2-.06, 17.4-d_*2+.06, 2.3, 2.75, 'black', 0)], lambda s, k=k, u=u, n=n: T(0, 0, u(s)*k/n))
    o.add(g+[box(x0+.05, x1-.05, 2.7, 17.3, 2.95, 3.7, 'iron', .14)], lambda s, u=u: T(0, 0, u(s)))
o = Opt('bed', 'B', 'Crossed swing arms', 'The tray rides up on a stepped plinth of thick steel shells. Two thick arches lie across each other at its ends, swing up and hold the lamps high over the plants.'); base(o, 'O'); tl = lambda s: 5.2*seg(s.p, 0, .7); bt = lift(tl)
for i in range(3): r = 7.0-.3*i; o.add([block(10-r, 10+r, 10-r, 10+r, .3, 2.95+.04*i, 'iron', .7, .16), block(10-r-.12, 10+r+.12, 10-r-.12, 10+r+.12, 2.0, 2.7, 'plate', .7, .12)], (lambda s, i=i: T(0, 0, tl(s)*i/3)) if i else None)
o.add(kt([F_(*tray)])+[block(3.2, 16.8, 3.2, 16.8, 2.9, 3.8, 'iron', .6, .2)], bt)
for i, sg in enumerate((-1, 1)):
    piv = (10-sg*5.6, 0, 3.0); tip = (10+sg*6.05, 0, 9.0); th1 = sg*-.62; Y0 = 1.75+.0*i; w = .42; ys = [(1.85+i*.95-.45, 1.85+i*.95+.42), (18.15-i*.95-.42, 18.15-i*.95+.45)]
    arm = lambda ya, yb: hull([(x, y, z) for y in (ya, yb) for x, z in ((piv[0]-sg*.9, piv[2]-.6), (piv[0]-sg*.9, piv[2]+.7), (piv[0]+sg*3.0, piv[2]+2.6), (tip[0]+sg*.5, tip[2]-.1), (tip[0]+sg*.7, tip[2]-1.0), (piv[0]+sg*3.6, piv[2]+.4))], 'iron', .14)
    F2 = lambda s, piv=piv, th1=th1: bt(s) @ R(1, th1*seg(s.p, 0, 1), piv); lm = kt([cut(F_(*((2, 3, 6, 7) if sg < 0 else (29, 30, 31, 32))), 2, 7.9, None)])
    o.add(lm+[arm(*q) for q in ys]+[box(*sorted((tip[0]-sg*.2, tip[0]+sg*.75)), ys[0][0]+.1, ys[1][1]-.1, 8.25, 8.95, 'iron', .12)]+[xf(boss(q[0]-.12, q[1]+.12, 0, 0, .8, 'plate'), T(piv[0], 0, piv[2]) @ np.array([[0, -1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.]])) for q in ys], F2)
o.add([block(x-1.3, x+1.3, y0, y1, 1.0, 3.4, 'plate', .3, .12) for x in (4.4, 15.6) for y0, y1 in ((2.9, 3.6), (16.4, 17.1))]+[xf(boss(1.3, 3.6, 0, 0, .5), T(x, 0, 3.0) @ np.array([[0, -1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.]])) for x in (4.4, 15.6)]+[xf(boss(16.4, 18.7, 0, 0, .5), T(x, 0, 3.0) @ np.array([[0, -1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.]])) for x in (4.4, 15.6)], bt)
o = Opt('bed', 'C', 'Stepped cone and ball', 'Five heavy rings lie inside one another like a folding cup and rise into a cone. The tray leans on a big ball joint and follows the light.'); base(o, 'X'); en = lambda s: 9.4*seg(s.p, 0, .8); sun = lambda s: T(0, 0, en(s)) @ R(1, .3*math.sin(2*pi*s.a)*s.w, (10, 10, 2.6))
for i in range(6): r = 6.5-.66*i; o.add([tub([(.4, r+.15), (.7, r+.32), (1.1, r+.32), (1.25, r+.12), (2.45, r-.2), (2.6, r-.36)], 'plate' if i % 2 else 'iron', seg=20)], lambda s, i=i: T(0, 0, en(s)*i/5))
o.add([lathe([(2.6+2.2*S1(a), 2.2*C(a)) for a in np.linspace(-.9, .9, 7)], 'black', (10, 10, 0), seg=16, bev=0)], lambda s: T(0, 0, en(s))); o.add([tub([(3.2, 2.6), (3.75, 4.6)], 'iron'), box(2.95, 17.05, 8.6, 11.4, 3.3, 3.95, 'iron', .14), box(8.6, 11.4, 2.95, 17.05, 3.3, 3.95, 'iron', .14)]+kt([F_(*tray), F_(*lamps)]), sun)
