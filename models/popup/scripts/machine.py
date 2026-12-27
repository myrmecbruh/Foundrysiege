"""Working machinery for the pop-up options. Everything here bolts to something that ends at the frame's posts or rails:
open strut cradles, racks and pinions, hydraulic cylinders, scissor stages, slewing rings. Links follow their two ends, gears roll without slipping."""
from kit import *
P = .9                                      # pitch of the teeth
UP, HOLD, LOOP = 2.0, 4.0, 9.0        # seconds: to rise, to work, the whole loop (1 s tucked away at the start)


class St:       # the state at time t: p = how far out, a = share of the working time, w = working strength
    def __init__(s, t): s.t = t; s.p = min(1, max(0, (t-1)/UP if t < 5 else 1-(t-1-UP-HOLD)/UP)); s.a = min(1, max(0, (t-1-UP)/HOLD)); s.w = min(1, max(0, s.a*8, 0), max(0, (1-s.a)*8)) if 0 < s.a < 1 else 0


LOOPT = [i/20 for i in range(180)]; RISE = [St(t) for t in LOOPT[::4]]
arr = lambda *q: np.array(q, float)
cat = lambda L: ('steel', join([g for _, g in L]))
at = lambda M, p: (M @ np.array([*p, 1.]))[:3]
STILL = lambda s: I4


def aim(a, b, ref=(1, 0, 0)):               # z runs from a to b, x stays near ref
    a, b = np.asarray(a, float), np.asarray(b, float); z = (b-a)/np.linalg.norm(b-a); x = np.asarray(ref, float); x = x-z*(x@z); x /= np.linalg.norm(x); m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, np.cross(z, x), z, a; return m


def bar(a, b, w=.5, h=None, m='steel', ref=(0, 0, 1), bev=.07):      # square strut
    h = h or w; L = np.linalg.norm(np.subtract(b, a)); z = np.subtract(b, a)/L
    if abs(np.dot(z, ref)) > .97: ref = (1, 0, 0)
    return xf(box(-h/2, h/2, -w/2, w/2, 0, L, m, bev), aim(a, b, ref))


def truss(a, b, h, n, m='steel', w=.5, web=.24, wm='gun', up=(0, 0, 1)):      # two chords with a zigzag between them
    a, b, u = arr(*a), arr(*b), arr(*up)*h; o = [bar(a, b, w, m=m), bar(a+u, b+u, w, m=m)]
    for i in range(n): p, q = a+(b-a)*i/n, a+(b-a)*(i+1)/n; o.append(bar(p+(u if i % 2 else 0), q+(0 if i % 2 else u), web, m=wm, bev=0))
    return o


def ring(r0, r1, z0, z1, m='steel', c=(10, 10), seg=40, bev=.08):
    bm = bmesh.new(); R_ = [[bm.verts.new((c[0]+r*C(2*pi*i/seg), c[1]+r*S1(2*pi*i/seg), z)) for i in range(seg)] for r, z in ((r0, z0), (r1, z0), (r1, z1), (r0, z1))]
    for k in range(4):
        for i in range(seg): bm.faces.new((R_[k][i], R_[k][(i+1) % seg], R_[(k+1) % 4][(i+1) % seg], R_[(k+1) % 4][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); return out(bm, m, bev, True)


def bolts(r, n, z, c=(10, 10), s=.24, m='chrome', a0=0): return [lathe([(z-.1, s), (z+.2, s)], m, (c[0]+r*C(a0+2*pi*i/n), c[1]+r*S1(a0+2*pi*i/n), 0), seg=6, bev=0) for i in range(n)]
def bolt(p, d, s=.24): return rod(p, np.add(p, np.multiply(d, .22)), s, 'chrome', 6)


def gear(n, w, hole=.4, m='steel', p=P, web=True):       # axis along y, middle at 0; tooth 0 points at +x
    r = n*p/2/pi; bm = bmesh.new(); prof = []
    for i in range(n):
        for da, rr in ((-.36, r-.34*p), (-.17, r+.29*p), (.17, r+.29*p), (.36, r-.34*p)): prof.append(((i+da)/n*2*pi, rr))
    V_ = [[bm.verts.new((q*C(a), y, q*S1(a))) for a, q in L] for L, y in ((prof, -w/2), (prof, w/2), ([(a, hole) for a, _ in prof], w/2), ([(a, hole) for a, _ in prof], -w/2))]; k = len(prof)
    for j in range(4):
        for i in range(k): bm.faces.new((V_[j][i], V_[j][(i+1) % k], V_[(j+1) % 4][(i+1) % k], V_[(j+1) % 4][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); L = [out(bm, m, 0)]
    if web: L += [lathe([(-w*.72, r*.42), (w*.72, r*.42)], 'chrome', (0, 0, 0), 'y', 14, .06)]+[lathe([(-w*.6, r*.13), (w*.6, r*.13)], 'dark', (r*.62*C(a), 0, r*.62*S1(a)), 'y', 8, 0) for a in (0, 2.09, 4.19)]
    return cat(L)


def rack(z0, z1, gap, w, sg, back=.55, m='steel', p=P):       # upright, teeth towards sg*x, pitch line at x = 0, a gap at z = gap
    L = [box(*sorted((-sg*(.33*p+back), -sg*.30*p)), -w/2, w/2, z0, z1, m, .07)]; T0 = hull([(sg*x, y, z*p) for y in (-w/2, w/2) for x, z in ((-.36*p, -.34), (-.36*p, .34), (.27*p, .14), (.27*p, -.14))], 'chrome', 0)
    k = math.ceil((z0+.35*p-gap)/p-.5)
    while gap+(k+.5)*p < z1-.3*p: L.append(xf(T0, T(0, 0, gap+(k+.5)*p))); k += 1
    return cat(L)


def drive(o, k, c, zf, zm, p0, ext, m='steel', sc=1., S=(20, 20), inset=1.6, foot=.45, head=9.25, n=10, base=None):
    """Double rack: a pinion rolls up a rack fixed to the frame and pushes a second rack up twice as fast. k = side of the frame (quarter turns), c = place along it.
    zf, zm = reach of the fixed and of the moving rack, p0 = pinion's height when tucked away. Returns where the moving rack stands."""
    r = n*P/2/pi*sc; w = .8*sc; cx, cy = S[0]/2, S[1]/2; hx = cx if k % 2 == 0 else cy
    Q = base if base is not None else T(cx, cy) @ R(2, k*pi/2) @ T(inset-hx, c) @ R(2, pi/2)       # local x along the side, local y outwards
    K = Q @ np.diag([1, 1, 1, 1.]); f = lambda g, M=I4: xf(g, K @ M); a = inset-.45; pp = P*sc
    fx = [f(rack(*zf, p0, w, 1, .55*sc, 'gun', pp), T(-r)), f(box(-r-1.15*sc, -r-.7*sc, -w*.7, w*.7, zf[0], zf[1], 'dark', .08))]
    if foot is not None: fx += [f(box(-r-1.3*sc, -r-.35*sc, w*.3, a, zf[0]+foot, zf[0]+foot+1.3, m, .1))]
    if head: fx += [f(box(-r-1.3*sc, -r-.35*sc, w*.3, a+.12, head-.45, head+.4, m, .1))]+[f(bolt((-r-.8*sc, a-.12, head), (0, -1, 0)))]
    o.add(fx)
    q = lambda s: K @ T(0, 0, p0+ext(s)/2); o.add([gear(n, w*.95, .3*sc, 'steel', pp)], lambda s: q(s) @ R(1, -ext(s)/2/r))
    L = 1.15*sc; o.add([box(-r-1.3*sc, r+1.3*sc, w*.66, w*.98, z*.8*L-.22*sc, z*.8*L+.22*sc, m, .07) for z in (-1, 1)]+[box(x*(r+1.02*sc)-.26*sc, x*(r+1.02*sc)+.26*sc, w*.66, w*.98, -L, L, m, .07) for x in (-1, 1)]+[box(-.3*sc, .3*sc, w*.66, w*.98, -.8*L, .8*L, m, .06), rod((0, -w*.75, 0), (0, w*1.1, 0), .3*sc, 'chrome', 12)]
          +[rod((x*(r+1.06*sc), -w*.45, z*L*.72), (x*(r+1.06*sc), w*.9, z*L*.72), .27*sc, 'chrome', 10) for x in (-1, 1) for z in (-1, 1)], q)
    o.add([f(rack(*zm, p0, w, -1, .55*sc, 'steel', pp), T(r)), f(bolt((r+.6*sc, w*.4, zm[1]-.4), (0, 1, 0), .18))], lambda s: T(0, 0, ext(s)))
    return tuple(at(K, (r+.5*sc, -w*.5-.3*sc, 0))[:2])


def shoe(x, y, sx, sy, z0, z1, m='dark', w=2.7):      # clamps the angle iron of one post from the inside; x, y = the post's outer corner
    M_ = T(x, y) @ np.diag([sx, sy, 1, 1.]); n = max(2, int((z1-z0)/1.2)); zs = [z0+(z1-z0)*(i+.5)/n for i in range(n)]
    L = [box(.42, w, .38, .9, z0, z1, m, .1), box(.38, .9, .42, w, z0, z1, m, .1), hull([(q, r, z) for z in (z0+.35, z0+.75) for q, r in ((.6, .6), (w, .7), (.7, w))], 'steel', .08), hull([(q, r, z) for z in (z1-.95, z1-.6) for q, r in ((.6, .6), (w, .7), (.7, w))], 'steel', .08)]
    for z in zs: L += [bolt((w*.62+.1, .88, z), (0, 1, 0)), bolt((.88, w*.62+.1, z), (1, 0, 0))]
    return [xf(g, M_) for g in L]


def cradle(o, m='red', r=5.4, kind='ring', z=0, tx=6., W=(20, 20), h=1.55, c=(10, 10), lamp=True, hang=()):
    """Open strut base: four clamped shoes, a truss along every side, and struts to a ring (or two tracks) that carries the lift. hang = sides with a tie up to the top rail."""
    X, Y = W; z0 = z+.5; L = []
    for x, sx in ((0, 1), (X, -1)):
        for y, sy in ((0, 1), (Y, -1)): L += shoe(x, y, sx, sy, z+.06, z+3.5, m)
    for y in (.76, Y-.76): L += truss((2.3, y, z0), (X-2.3, y, z0), h, 8)
    for x in (.76, X-.76): L += truss((x, 2.3, z0), (x, Y-2.3, z0), h, 8)
    if kind == 'ring':
        L += [ring(r-.45, r+.45, z0-.2, z0+.25, 'steel', c), ring(r-.45, r+.45, z0+h-.3, z0+h+.15, 'steel', c)]+bolts(r, 16, z0+h+.12, c)
        for i in range(16): a = 2*pi*i/16; L.append(rod((c[0]+r*C(a), c[1]+r*S1(a), z0), (c[0]+r*C(a+2*pi/32*(1 if i % 2 else -1)), c[1]+r*S1(a+2*pi/32*(1 if i % 2 else -1)), z0+h), .2, 'gun', 8))
        for x, y in ((1.6, 1.6), (X-1.6, 1.6), (1.6, Y-1.6), (X-1.6, Y-1.6)):
            d = arr(c[0]-x, c[1]-y, 0); n = np.linalg.norm(d); e = arr(x, y, 0)+d*(1-r/n); L += truss((x, y, z0+.1), (e[0], e[1], z0+.1), h-.25, 4, w=.6, m=m)
        for x, y, ex_, ey in ((c[0], .8, c[0], c[1]-r), (c[0], Y-.8, c[0], c[1]+r), (.8, c[1], c[0]-r, c[1]), (X-.8, c[1], c[0]+r, c[1])): L += [bar((x, y, z0), (ex_, ey, z0), .4)]
    else:
        for sg in (-1, 1): x = c[0]+sg*tx; L += [bar((x+q, .8, z0), (x+q, Y-.8, z0), .42, .5, m) for q in (-.7, .7)]+[bar((x-.7, 1.6+i*1.2, z0), (x+.7, 1.6+i*1.2, z0), .3, .42, 'gun', bev=0) for i in range(15)]+[bar((x, y, z0), (X/2+sg*(X/2-.8), y+q, z0), .36) for y, q in ((4.2, -2), (Y-4.2, 2), (Y/2-2, 2), (Y/2+2, -2))]
        for y in (4.2, Y-4.2): L.append(bar((c[0]-tx, y, z0), (c[0]+tx, y, z0), .5))
        L += [bar((c[0]-tx, 4.2, z0), (c[0]+tx, Y-4.2, z0), .36), bar((c[0]-tx, Y-4.2, z0), (c[0]+tx, 4.2, z0), .36)]
    o.add(L)
    if lamp: g = rod((4.2, Y-.55, z0+h*.5), (4.2, Y-.2, z0+h*.5), .42, 'chrome', 12); g[1]['l'][:] = 1; o.add([box(3.6, 4.8, Y-.95, Y-.4, z0+h*.5-.6, z0+h*.5+.6, 'dark', .1), g])


def cyl(o, a, b, r=.42, m='gun', ref=(1, 0, 0), rodm='chrome', s0=None):       # hydraulic cylinder between two moving points; as many sleeves as its stroke needs
    ds = [np.linalg.norm(b(St(t))-a(St(t))) for t in LOOPT]; lo, hi = min(ds), max(ds); Lb = lo-.75*r-.25
    assert Lb > .5, f'cylinder too short: {lo:.2f}..{hi:.2f}'
    n = max(2, 1+math.ceil((hi-lo)/(Lb*.86))); A = lambda s: aim(a(s), b(s), ref); q = r*1.45
    f = [lathe([(.35*r, r), (Lb, r)], m, (0, 0, 0), seg=16, bev=.06), lathe([(Lb-.35, r*1.22), (Lb, r*1.22)], 'steel', (0, 0, 0), seg=16, bev=.05), lathe([(r*.6, r*1.18), (r*.6+.3, r*1.18)], 'steel', (0, 0, 0), seg=16, bev=.05), rod((-q, 0, 0), (q, 0, 0), r*.62, 'chrome', 10), box(-r*.5, r*.5, -r*.7, r*.7, -r*.7, r*.9, 'steel', .05),
         rod((0, r*1.25, Lb*.12+.2), (0, r*1.25, Lb-.2), r*.2, 'brass', 6), box(-r*.3, r*.3, r*.7, r*1.5, Lb*.12, Lb*.12+.35, 'brass', 0), box(-r*.3, r*.3, r*.7, r*1.5, Lb-.38, Lb-.05, 'brass', 0)]
    o.add(f, A)
    for i in range(1, n):
        t = r*(.74 if n == 2 else 1-.62*i/(n-1)); end = lo if i == n-1 else Lb; g = [lathe([(.4*r, t), (end, t)], rodm, (0, 0, 0), seg=14, bev=.03)]
        g += [lathe([(Lb-.05, t*1.3), (Lb+.12+.06*i, t*1.3)], 'steel', (0, 0, 0), seg=14, bev=.03)] if i < n-1 else [rod((-q, 0, lo), (q, 0, lo), r*.55, 'chrome', 10), box(-r*.5, r*.5, -r*.65, r*.65, lo-r*.8, lo+r*.65, 'steel', .05)]
        o.add(g, lambda s, i=i: A(s) @ T(0, 0, (np.linalg.norm(b(s)-a(s))-lo)*i/(n-1)))


def scissor(o, y0, b, z0, h0, n, ext, xo=6., cx=10., m='steel', t=.36, rackfoot=True, ram_=True, M_=None, dirn=1):
    """n crossed stages. The ends at y0 are hinged, the others roll; the foot roller carries a pinion on a rack, and a cylinder pushes the first crossing."""
    M_ = M_ or STILL; a = lambda s: math.asin((h0+ext(s)/n)/b); hh = lambda s: h0+ext(s)/n; dy = lambda s: b*C(a(s)); y_ = lambda q: y0+dirn*q
    def arm(xs, mm, wx=.34):
        L = []
        for x in xs:
            L += [box(x-wx/2, x+wx/2, 0, b, z-.12, z+.12, mm, .05) for z in (-t, t)]; k = max(4, int(b/1.5))
            L += [bar((x, b*i/k, t*(1 if i % 2 else -1)), (x, b*(i+1)/k, t*(-1 if i % 2 else 1)), .2, m=mm, bev=0) for i in range(k)]
            L += [lathe([(x-wx*.62, t+.2), (x+wx*.62, t+.2)], 'steel', (0, q, 0), 'x', 14, .05) for q in (0, b/2, b)]
        x0, x1 = min(xs)-.55, max(xs)+.55; L += [rod((x0, q, 0), (x1, q, 0), t*.55, 'chrome', 10) for q in (0, b)]
        return L
    XA, XB = (cx-xo, cx+xo), (cx-xo+.48, cx+xo-.48)
    for i in range(n):
        up = lambda s, i=i: a(s) if dirn > 0 else pi-a(s); dn = lambda s, i=i: pi-a(s) if dirn > 0 else a(s)
        o.add(arm(XA, m if i % 2 == 0 else 'steel'), lambda s, i=i, up=up: M_(s) @ T(0, y0, z0+i*hh(s)) @ R(0, up(s)))
        o.add(arm(XB, 'gun' if i % 2 == 0 else m)+[rod((cx-xo-.4, b/2, 0), (cx+xo+.4, b/2, 0), t*.5, 'chrome', 10)], lambda s, i=i, dn=dn: M_(s) @ T(0, y_(dy(s)), z0+i*hh(s)) @ R(0, dn(s)))
    if rackfoot:
        ng, pg = 7, .56; r = ng*pg/2/pi; ya, yb = sorted((y_(b*C(math.asin(max(h0+ext(q)/n for q in RISE)/b))-.8), y_(b*C(math.asin(h0/b))+.7)))
        for sg in (-1, 1):
            x = cx+sg*(xo-1.05); o.add([xf(rack(ya, yb, y_(b*C(math.asin(h0/b))), .5, 1, .3, 'gun', pg), T(x, 0, z0-r) @ np.array([[0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 0, 0], [0, 0, 0, 1.]]))])
            G_ = xf(gear(ng, .46, .16, 'steel', pg, False), R(2, pi/2)); y1 = y_(b*C(math.asin(h0/b))); o.add([xf(G_, R(0, -pi/2)), rod((-.8, 0, 0), (.9, 0, 0), .2, 'chrome', 10)], lambda s, x=x: M_(s) @ T(x, y_(dy(s)), z0) @ R(0, -(y_(dy(s))-y1)/r))
    if ram_:
        for sg in (-1, 1): x = cx+sg*(xo-1.75); cyl(o, lambda s, x=x: at(M_(s), (x, y_(b*.99), z0-.05)), lambda s, x=x: at(M_(s), (x, y_(dy(s)/2), z0+hh(s)/2)), .4 if xo > 3 else .26)
    return dict(top=lambda s: z0+n*hh(s), yfix=y0, yrun=lambda s: y_(dy(s)), feet=[(cx+sg*xo, y0) for sg in (-1, 1)])


def feet(o, xo, y0, y1, z0, zb=.6, cx=10, m='red', cy_=True):      # hinge blocks at y0, and the blocks the cylinders push from at y1
    L = []
    for sg in (-1, 1):
        x = cx+sg*xo; L += [box(*sorted((x+sg*.26, x+sg*.55)), y0-.55, y0+.55, zb, z0+.45, m, .07), box(*sorted((x-sg*.75, x-sg*1.0)), y0-.55, y0+.55, zb, z0+.45, m, .07), box(*sorted((x-sg*1.0, x+sg*.55)), y0-.55, y0+.55, zb-.1, zb+.4, m, .07)]
        if cy_: L += [box(*sorted((x-sg*2.2, x-sg*1.0)), y1-.5, y1+.5, zb-.15, z0-.35, m, .07)]
    o.add(L)


def toprail(o, sc, base, xo, r, z, m='steel', cx=10, cy=10):        # what a scissor carries: two rails for its upper ends, tied to the head's ring
    y0, y1 = sorted((sc['yfix'], sc['yrun'](RISE[0]))); L = []
    for sg in (-1, 1):
        x = cx+sg*(xo-.24); L += [box(x-.42, x+.42, y0-.6, y1+.6, z+.22, z+.55, m, .08)]
        for y in (cy-r*.55, cy+r*.55): L += [bar((x, y, z+.3), (cx+sg*(r*.83-.5), y, z+.3), .6, .42, m)]
        L += [box(x-.42, x-.27, y0-.5, y0+.5, z-.4, z+.3, m, .05), box(x+.42, x+.57, y0-.5, y0+.5, z-.4, z+.3, m, .05)]
    o.add(L, base)


def carriage(o, base, z, r, pts, m='steel', c=(10, 10), hgt=.5, wd=.8, w=.7):       # the rising ring that carries the head, with arms out to whatever lifts it
    L = [ring(r-wd, r, z, z+hgt, 'gun', c)]+bolts(r-wd/2, 14, z+hgt-.08, c, .2)
    for p in pts:
        d = arr(c[0]-p[0], c[1]-p[1]); n = np.linalg.norm(d); e = arr(*p)+d*(1-(r-wd*.4)/n); u = arr(-d[1], d[0])/n; q = arr(*p); zz = z+hgt*.5
        if n > r+.3: L += [bar((*(q-d/n*.35), zz), (*e, zz), w, hgt*.9, m)]
        elif n < r-wd: e = arr(c[0], c[1])-d/n*(r-wd*.5); L += [bar((*q, zz), (*e, zz), w, hgt*.9, m)]
        L += [box(q[0]-.38, q[0]+.38, q[1]-.38, q[1]+.38, z-.1, z+hgt+.1, m, .1)]
    o.add(L, base)


def spider(r0, r1, z0, z1, n=10, m='dark', c=(10, 10), hub=.8):      # open deck: a rim, a hub ring and spokes
    return [ring(r1-hub, r1, z0, z1, m, c), ring(r0, r0+hub, z0, z1, m, c)]+[bar((c[0]+(r0+.3)*C(a), c[1]+(r0+.3)*S1(a), (z0+z1)/2), (c[0]+(r1-.3)*C(a), c[1]+(r1-.3)*S1(a), (z0+z1)/2), .5, (z1-z0)*.8, 'steel') for a in (np.arange(n)+.5)*2*pi/n]


def slew(o, base, ang, z, r, n=None, m='steel', c=(10, 10), hgt=.5, pin=0., p=.7, motor=1.6):      # toothed slewing ring under the head, turned by a small pinion on the carriage
    n = n or round(2*pi*r/p); p = 2*pi*r/n; g = lambda k, h, H, web=False: xf(gear(k, h, H, 'steel', p, web), R(0, pi/2)); o.add([xf(g(n, hgt*.8, r-1.0), T(*c, z+hgt/2))], lambda s: base(s) @ R(2, ang(s), (*c, 0)))
    k = 8; rr = k*p/2/pi; d = r+rr; x, y = c[0]+d*C(pin), c[1]+d*S1(pin); off = pin*n/k+pi+pi/k*(1+0)
    o.add([g(k, hgt*.8, .15)], lambda s: base(s) @ T(x, y, z+hgt/2) @ R(2, off-ang(s)*n/k+pin)); o.add([lathe([(z-.35, rr+.25), (z+.02, rr+.25)], 'dark', (x, y, 0), seg=14, bev=.06), rod((x, y, z-.3), (x, y, z+hgt+.15), .2, 'chrome', 8), bar((x, y, z-.2), (c[0]+(r-.6)*C(pin), c[1]+(r-.6)*S1(pin), z-.2), .9, .3, 'gun')], base)


def hexa(o, M_, rb, rt, zb, zt, r=.45, m='gun', c=(10, 10), a0=0.):       # six cylinders, crossing in pairs: lifts and tips in every direction
    B, T_ = [], []
    for i in range(3):
        for sg in (-1, 1): B.append((a0+i*2*pi/3+sg*.16, i, sg)); T_.append((a0+i*2*pi/3+sg*(pi/3-.2), i, sg))
    f = []; g = []
    for (ab, *_), (at_, *_) in zip(B, T_):
        pb = arr(c[0]+rb*C(ab), c[1]+rb*S1(ab), zb); pt = arr(c[0]+rt*C(at_), c[1]+rt*S1(at_), zt); cyl(o, lambda s, pb=pb: pb, lambda s, pt=pt: at(M_(s), pt), r, m, (0, 0, 1)); f.append(pb); g.append(pt)
    return f, g

