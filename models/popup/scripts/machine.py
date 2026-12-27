"""Heavy lifting gear for the pop-up options: few, thick, mostly closed parts in plain steel. Everything stands on a strut base that is clamped to the frame's posts.
Budget: a lift with its base stays under about 2,000 triangles and as few moving parts as it can."""
from kit import *
UP, HOLD, LOOP = 2.0, 4.0, 9.0        # seconds: to rise, to work, the whole loop (1 s tucked away at the start)


class St:       # the state at time t: p = how far out, a = share of the working time, w = working strength
    def __init__(s, t): s.t = t; s.p = min(1, max(0, (t-1)/UP if t < 5 else 1-(t-1-UP-HOLD)/UP)); s.a = min(1, max(0, (t-1-UP)/HOLD)); s.w = min(1, max(0, s.a*8, 0), max(0, (1-s.a)*8)) if 0 < s.a < 1 else 0


LOOPT = [i/20 for i in range(180)]
arr = lambda *q: np.array(q, float)
at = lambda M, p: (M @ np.array([*p, 1.]))[:3]
STILL = lambda s: I4


def aim(a, b, ref=(1, 0, 0)):               # z runs from a to b, x stays near ref
    a, b = np.asarray(a, float), np.asarray(b, float); z = (b-a)/np.linalg.norm(b-a); x = np.asarray(ref, float); x = x-z*(x@z); x /= np.linalg.norm(x); m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, np.cross(z, x), z, a; return m


def beam(a, b, w, h, m='iron', bev=.18, up=(0, 0, 1)):       # thick box beam, w wide and h high
    L = np.linalg.norm(np.subtract(b, a)); z = np.subtract(b, a)/L; up = (1, 0, 0) if abs(z[2]) > .97 else up; return xf(box(-h/2, h/2, -w/2, w/2, 0, L, m, bev), aim(a, b, up))
def block(x0, x1, y0, y1, z0, z1, m='iron', c=.45, bev=.16):       # upright block with cut corners
    return hull([(x, y, z) for z in (z0, z1) for x, y in ((x0+c, y0), (x1-c, y0), (x1, y0+c), (x1, y1-c), (x1-c, y1), (x0+c, y1), (x0, y1-c), (x0, y0+c))], m, bev)
def plate(x0, x1, y0, y1, z0, z1, m='plate', bev=.09): return box(x0, x1, y0, y1, z0, z1, m, bev)
def tub(prof, m='iron', c=(10, 10), seg=20, bev=0, z=0): return lathe(prof, m, (*c, z), seg=seg, bev=bev)       # turned part


def ring(r0, r1, z0, z1, m='iron', c=(10, 10), seg=20, a0=0., a1=2*pi, bev=0, r1b=None):       # ring or part of one
    full = a1-a0 > 6.28; bm = bmesh.new(); n = seg if full else seg+1; r1b = r1b or r1
    Q = [[bm.verts.new((c[0]+r*C(a0+(a1-a0)*i/seg), c[1]+r*S1(a0+(a1-a0)*i/seg), z)) for i in range(n)] for r, z in ((r0, z0), (r1b, z0), (r1, z1), (r0, z1))]
    for k in range(4):
        for i in range(seg): bm.faces.new((Q[k][i], Q[k][(i+1) % n], Q[(k+1) % 4][(i+1) % n], Q[(k+1) % 4][i]))
    if not full: bm.faces.new([Q[k][0] for k in range(4)]); bm.faces.new([Q[k][-1] for k in range(4)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); return out(bm, m, bev, True)


def helix(r0, r1, z0, z1, turns, h, m='iron', c=(10, 10), n=14, a0=0.):       # thick square-section strip wound round an axis; h = its height
    bm = bmesh.new(); N = max(3, int(abs(turns)*n)); prev = None; zz = lambda i: z0+(z1-z0-h)*i/N
    for i in range(N+1):
        a = a0+2*pi*turns*i/N; q = [bm.verts.new((c[0]+r*C(a), c[1]+r*S1(a), zz(i)+u)) for r, u in ((r0, 0), (r1, 0), (r1, h), (r0, h))]
        if prev: [bm.faces.new((prev[j], q[j], q[(j+1) % 4], prev[(j+1) % 4])) for j in range(4)]
        else: bm.faces.new(q)
        prev = q
    bm.faces.new(prev); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); return out(bm, m, 0, True)


def boss(x0, x1, y, z, r, m='worn', seg=12): return lathe([(x0, r*.86), (x0+.12, r), (x1-.12, r), (x1, r*.86)], m, (0, y, z), 'x', seg, 0)


def strut(o, a, b, r=.6, m='iron', ref=(1, 0, 0), boot=True):       # one fat closed cylinder between two moving points
    ds = [np.linalg.norm(b(St(t))-a(St(t))) for t in LOOPT[::2]]; lo, hi = min(ds), max(ds); assert hi < 2*lo-r*.8, f'stroke too long: {lo:.2f}..{hi:.2f}'; A = lambda s: aim(a(s), b(s), ref)
    o.add([lathe([(-r*.7, r*.8), (0, r), (lo-r*.9, r), (lo-r*.6, r*.8)], m, (0, 0, 0), seg=12, bev=0), boss(-r*1.2, r*1.2, 0, 0, r*.7)], A)
    o.add([lathe([(r*.4-0, r*.62), (lo, r*.62)], 'worn', (0, 0, 0), seg=10, bev=0), boss(-r*1.1, r*1.1, 0, lo, r*.72)], lambda s: A(s) @ T(0, 0, np.linalg.norm(b(s)-a(s))-lo))


def socket(x, y, sx, sy, z0, z1, q=2.9, m='iron'):      # solid shoe that fills the angle of one post; x, y = the post's outer corner
    M_ = T(x, y) @ np.diag([sx, sy, 1, 1.]); c = q*.42; L = [hull([(a, b, z) for z in (z0, z1) for a, b in ((.38, .38), (q, .38), (q, c+.25), (c+.25, q), (.38, q))], m, .16)]
    if q > 2: L.append(hull([(a, b, z) for z in (z0+.7, z1-.7) for a, b in ((q*.62, c+.2), (q+.12, c+.3), (c+.3, q+.12), (c+.2, q*.62))], 'plate', .08))
    return [xf(g, M_) for g in L]


def base(o, kind, lamp=True, h=1.75, q=3.1):
    """Strut base: four solid shoes on the posts, joined by thick beams. X = beams to the middle, H = two girders with cross ties, O = a frame round the edge only."""
    z = .3+h/2; L = [g for x, sx in ((0, 1), (20, -1)) for y, sy in ((0, 1), (20, -1)) for g in socket(x, y, sx, sy, .06, 3.3, q)]
    for y, i_ in ((1.3, 1), (18.7, -1)): L += [beam((2.2, y, z), (17.8, y, z), 1.75, h, bev=.24), box(5.2, 8.6, y-.98, y+.98, .22, h+.42, 'plate', .16), box(11.4, 14.8, y-.98, y+.98, .22, h+.42, 'plate', .16), box(9.3, 10.7, y-.9, y+.9, .5, h+.05, 'black', 0)]
    for x in (1.3, 18.7): L += [beam((x, 2.2, z), (x, 17.8, z), 1.75, h, bev=.24)]+[box(x-.98, x+.98, y-.8, y+.8, .22, h+.42, 'plate', .16) for y in (4.6, 15.4)]
    if kind == 'X':
        for x in (2, 18):
            for y in (2, 18): L.append(beam((x, y, z), (10+(x-10)*.4, 10+(y-10)*.4, z), 2.1, h*.85, 'plate', .24))
    if kind == 'H':
        for x in (5.2, 14.8): L.append(beam((x, .9, z-.2), (x, 19.1, z-.2), 2.2, h*.7, 'plate', .2))
    o.add(L)
    if lamp: g = box(16.0, 17.0, 19.4, 19.78, z-.3, z+.3, 'chrome', 0); g[1]['l'][:] = 1; o.add([box(15.5, 17.4, 19.2, 19.6, z-.55, z+.55, 'black', 0), g])


def hose(o, a, b, ta, tb, r=.32, n=8, m='rub', lift=1.):      # bends between two moving ends; ta, tb = the way it leaves each end. One bent shape in the game, short links here
    K = [np.linspace(0, 1, n+1)[i] for i in range(n+1)]; tag = object()
    def pts(s): p0, p3 = a(s), b(s); d = np.linalg.norm(p3-p0)*.45*lift+.5; p1, p2 = p0+ta(s)*d, p3+tb(s)*d; return [(1-u)**3*p0+3*u*(1-u)**2*p1+3*u*u*(1-u)*p2+u**3*p3 for u in K]
    unit = lathe([(-.06, r), (.5, r*1.1), (1.06, r)], m, (0, 0, 0), seg=8, bev=0)
    for i in range(n):
        def f(s, i=i): P_ = pts(s); q = P_[i+1]-P_[i]; L = np.linalg.norm(q); return aim(P_[i], P_[i+1], (1, .01, .02) if abs(q[0]/L) < .95 else (0, 1, 0)) @ np.diag([1, 1, L, 1.])
        o.add([unit], f)
    o.hoses = getattr(o, 'hoses', 0)+1; o.hosen = getattr(o, 'hosen', 0)+n
