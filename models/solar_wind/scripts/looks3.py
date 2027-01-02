"""Third round of the solar panel (user, Jan 2 2027): "Option A idea but with 3 or 6 petals that fold in efficiently and open to connect seams to absorb as much sunlight as possible".
SG: a hexagon is a triangle plus three flaps that are exactly as large as it, so the flaps fold flat onto it and tile it, and open they close the hexagon. SH: six triangles joined at their seams, folded like an umbrella (three seams go up, three stay down); rigid, no gap at any moment.
t 1 open, .5 half way, 0 shut. python zt.py -- designs=looks3.py extra=look.py out=/folder v=frame,open,half,shut"""
ONLY3 = opt.get('only', 'SG,SH').split(',')
_k = open(os.path.join(BASE, 'looks2.py'), encoding='utf-8').read().replace("ONLY = opt", "ONLY_ = opt"); exec(compile(_k.split("old(); FN = {}")[0], 'looks2_head', 'exec'), globals())


def clip(P, Q):       # the part of polygon P inside the convex polygon Q (both counter-clockwise)
    for i in range(len(Q)):
        a, c = Q[i-1], Q[i]; sd = lambda p: (c[0]-a[0])*(p[1]-a[1])-(c[1]-a[1])*(p[0]-a[0]); O = []
        for j in range(len(P)):
            p, q = P[j-1], P[j]; u, w = sd(p), sd(q)
            if (u >= 0) != (w >= 0): f = u/(u-w); O.append((p[0]+(q[0]-p[0])*f, p[1]+(q[1]-p[1])*f))
            if w >= 0: O.append(q)
        P = O
        if not P: return []
    return P


def tiles(b, T, inv=None, s=1.86, gap=.05, z=0., h=.16):       # one square grid of dark glass over the whole open hexagon, cut at the seams
    if sum(T[i-1][0]*T[i][1]-T[i-1][1]*T[i][0] for i in range(3)) < 0: T = T[::-1]
    for i in range(-6, 6):
        for j in range(-6, 6):
            x, y = i*s, j*s; P = clip([(x+gap, y+gap), (x+s-gap, y+gap), (x+s-gap, y+s-gap), (x+gap, y+s-gap)], T)
            if len(P) < 3 or abs(sum(P[k-1][0]*P[k][1]-P[k-1][1]*P[k][0] for k in range(len(P)))) < .25: continue
            c = (sum(p[0] for p in P)/len(P), sum(p[1] for p in P)/len(P)); P = [(c[0]+(p[0]-c[0])*.96, c[1]+(p[1]-c[1])*.96, 0) for p in P]; P = [tuple(inv @ V(p)) if inv else p for p in P]; b.hull([(p[0], p[1], w) for p in P for w in (z-.05, z+h)], 'cell' if (i+j) % 2 else 'cell2', 0)
    return b


def plate_(b, P, th=.75, m='steel', ch=.45):       # a flat plate, top at 0, its underside drawn in so that it can fold
    c = V((sum(p[0] for p in P)/len(P), sum(p[1] for p in P)/len(P), 0))
    def ins(d):
        O = []; n = len(P)
        for i in range(n):
            p, q, r = V((*P[i-1], 0)), V((*P[i], 0)), V((*P[(i+1) % n], 0)); u, w = (q-p).normalized(), (r-q).normalized(); nu, nw = V((-u.y, u.x, 0)), V((-w.y, w.x, 0)); k = (nu+nw); k = k/k.dot(nu); O.append(q+k*d)
        return O
    return skin(b, [[tuple(p+V((0, 0, z))) for p in ins(d)] for z, d in ((0, .03), (-.18, .03), (-th+.12, ch-.1), (-th, ch))], lambda j, i: 'steel_e' if j != 1 else m)


def hexv(R, k): return (R*C_(k*TAU/6+TAU/12), R*S1(k*TAU/6+TAU/12))


# ---------- Solar G: three petals that lie folded as a closed armour lid ----------
def SG(t=1):
    R = 9.35; zc = 15.6+(HZ-15.6)*min(1, t*1.6); b = stem(body(B()), min(1, t*1.6) if t else 0, zc-3.6 if t else 13.9); h = B(); T = [hexv(R, k) for k in (0, 2, 4)]
    if t: neck(b, t, zc)
    else: b.lathe([(13.0, 2.5, 'gun'), (14.6, 2.5, 'steel_e')], ax='z', seg=40)
    plate_(h, T, 1.0, ch=.8); h.lathe([(-1.9, 1.6, 'gun'), (-1.7, 3.4, 'steel_e'), (-.9, 3.6, 'steel')], ax='z', seg=48)
    tiles(h, T)
    for k in range(3):
        A_, C2, X = V((*T[k], 0)), V((*T[(k+1) % 3], 0)), V((*hexv(R, 2*k+1), 0)); mid = (A_+C2)/2; ou = mid.normalized(); al = (C2-A_).normalized(); q = B()       # drawn with x along the hinge, y outward
        Lh = (C2-A_).length/2; H = (X-mid).length; plate_(q, [(-Lh, 0), (Lh, 0), (0, H)][::1], .85);
        for s in (-1, 1): horn(q, [(s*.7, H*.84, -.85), (s*Lh*.52, H*.34, -.95), (s*Lh*.78, H*.12, -.85)], (.9, .35), (.45, .3), 'steel_e', (0, 1, 0), n=14, e=5, k=3)
        horn(q, [(0, H*.16, -.9), (0, H*.62, -.95)], (2.6, .35), (.8, .3), 'yel', n=14, e=5, k=2)
        for x in (-5, 0, 5): q.lathe([(x-.9, .3, 'gun'), (x-.8, .42, 'steel_e'), (x+.8, .42, 'steel_e'), (x+.9, .3, 'gun')], ax='x', c=(0, 0, -.42), seg=18)
        M_ = Mx((( -al.x, ou.x, 0, mid.x), (-al.y, ou.y, 0, mid.y), (0, 0, 1, 0), (0, 0, 0, 1))); tiles(q, [tuple(A_[:2]), tuple(X[:2]), tuple(C2[:2])], M_.inverted()); a = (1-t)*180; hz = .32
        bmesh.ops.transform(q.bm, matrix=M_ @ Mx.Translation((0, 0, hz)) @ Mx.Rotation(a*D2R, 4, 'X') @ Mx.Translation((0, 0, -hz)), verts=q.bm.verts); h.add(q.bm)
    return turn(b, h, (0, 0, zc), TILT*max(0, t*2-1), 'X')


# ---------- Solar H: six petals joined at their seams, folded like an umbrella ----------
def SH(t=1):
    R = 8.75; up_ = 82*(1-t)**.9 if t < 1 else 0; z0 = 11.15; lift_ = min(1, t*1.6); zc = z0+(HZ-z0)*lift_; b = body(B(), 2, flare=1.8, well=True); h = B(); al = up_*D2R
    if t:
        b.lathe([(11.1, 2.9, 'gun'), (11.3, 3.5, 'steel_e'), (12.9, 3.5, 'steel'), (13.2, 3.0, 'steel_e')], ax='z', seg=48)
        for i, (r, f) in enumerate(((2.6, .36), (2.05, .68), (1.5, 1.))): z1 = 12.6+(zc-2.0-12.6)*f; b.lathe([(11.4, r, 'steel_e'), (z1-.7, r, 'steel_e'), (z1-.6, r+.25, 'steel'), (z1-.05, r+.25, 'steel_e'), (z1, r-.3, 'gun')], ax='z', seg=36)
    lo_, hi_ = 0., 1.2       # how far the three low seams rise when the three high ones stand at al
    for _ in range(50): be = (lo_+hi_)/2; lo_, hi_ = (be, hi_) if .5*C_(al)*C_(be)+S1(al)*S1(be) < .5 else (lo_, be)
    if al == 0: be = 0.
    U = [V((C_(al)*C_(k*TAU/3+TAU/4), C_(al)*S1(k*TAU/3+TAU/4), S1(al))) for k in range(3)]; D_ = [V((C_(be)*C_((k+.5)*TAU/3+TAU/4), C_(be)*S1((k+.5)*TAU/3+TAU/4), S1(be))) for k in range(3)]; c3 = math.sqrt(3)/2; g = 1.5
    for k in range(6):
        p, q_ = (U[k//2], D_[k//2]) if k % 2 == 0 else (D_[k//2], U[(k//2+1) % 3]); n = p.cross(q_).normalized(); y = n.cross(p); q = B()
        pt = lambda r, s: (r*(1-s)+r*.5*s, r*c3*s); P = [pt(g, 0), pt(R, 0), pt(R, 1), pt(g, 1)]; plate_(q, P, .6, ch=.42)
        m = 6; ring_ = [g+.15+(R-.3-g)*i/m for i in range(m+1)]
        for i in range(m):
            r0, r1 = ring_[i], ring_[i+1]; nn = i+2
            for j in range(nn):
                P4 = [pt(r0, j/nn), pt(r1, j/nn), pt(r1, (j+1)/nn), pt(r0, (j+1)/nn)]; ce = (sum(v[0] for v in P4)/4, sum(v[1] for v in P4)/4); q.hull([(ce[0]+(x-ce[0])*.93, ce[1]+(w-ce[1])*.93, v) for x, w in P4 for v in (-.05, .15)], 'cell' if (i+j) % 2 else 'cell2', .03)
        a_, c_ = pt(R*.3, .5), pt(R*.93, .5); horn(q, [(*a_, -.68), (*c_, -.68)], (1.0, .3), (2.6, .3), 'yel' if k % 2 == 0 else 'steel_e', (-S1(TAU/12), C_(TAU/12), 0), n=14, e=5, k=2)
        q.lathe([(R*.25, .2, 'gun'), (R*.26, .3, 'steel_e'), (R*.94, .3, 'steel_e'), (R*.95, .2, 'gun')], ax='x', c=(0, 0, -.38), seg=12)
        bmesh.ops.transform(q.bm, matrix=Mx(((p.x, y.x, n.x, 0), (p.y, y.y, n.y, 0), (p.z, y.z, n.z, 0), (0, 0, 0, 1))), verts=q.bm.verts); h.add(q.bm)
    h.lathe([(-.0 if t == 0 else -1.9, 1.0, 'gun'), (.05 if t == 0 else -1.6, 1.5, 'steel_e'), (.1 if t == 0 else -.2, 1.5, 'steel'), (.12, 1.35, 'steel_e'), (.25, 1.2, 'yel'), (.35, .9, 'yel_e'), (.4, .05, 'cell')], ax='z', seg=40)
    if t:       # push rods from the collar to the three low seams, as in an umbrella
        h.lathe([(-3.1, 1.3, 'gun'), (-3.0, 1.9, 'steel_e'), (-2.2, 1.9, 'steel'), (-2.0, 1.3, 'steel_e')], ax='z', seg=36)
        for d in D_: e = d*5.0+V((0, 0, -.7)); u = V((d.x, d.y, 0)).normalized(); ram(h, tuple(u*1.6+V((0, 0, -2.6))), tuple(e), .36, .5)
    return turn(b, h, (0, 0, zc), TILT*max(0, t*2-1)*.95, 'X')


old(); FN = {}
for k_ in ONLY3:
    f_ = globals()[k_]
    for s_, t_ in (('', 1), ('5', .5), ('0', 0)): FN[k_+s_] = (lambda f, t: lambda: f(t))(f_, t_)
ITEMS = list(FN)
for i_ in ITEMS: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN[i_]); RIG[i_] = lambda a, b, t: None
