"""Kit for the pop-up options: reads the game's own meshes, splits them into their loose pieces, and models new moving steel in Blender.
Units: 10 = one slot (1 m). x across, y along, z up, as in js/32-textured.js."""
import re, json, base64, os, math, sys
import numpy as np, bpy, bmesh
from mathutils import Matrix as Mx, Vector as V
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'))
C, S1, pi = math.cos, math.sin, math.pi


# ---------- game meshes ----------
def load(f):
    s = open(f'{REPO}/js/{f}').read(); i = s.index('{'); m, e = json.JSONDecoder().raw_decode(s[i:])
    return m, base64.b64decode(re.search(r'"([A-Za-z0-9+/=]{2000,})"', s[i+e:]).group(1))


def decode(raw, off, n, k=10):
    d = np.frombuffer(raw, np.uint8, n*16, off).reshape(-1, 16)
    return dict(p=d[:, :6].copy().view('<i2').reshape(-1, 3)/8192.*k, n=d[:, 8:11].copy().view('i1').reshape(-1, 3)/127., u=d[:, 12:16].copy().view('<u2').reshape(-1, 2)/65535.,
                l=(d[:, 6] > 0).astype(np.uint8), c=np.full((n, 3), 255, np.uint8))


def islands(g):
    k = np.unique(np.round(g['p']*200).astype(int), axis=0, return_inverse=True)[1].ravel(); par = np.arange(k.max()+1)
    def f(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for a, b, c in k.reshape(-1, 3):
        a, b, c = f(a), f(b), f(c); par[b] = a; par[f(c)] = a
    r = np.unique(np.array([f(x) for x in k[::3]]), return_inverse=True)[1]
    out = []
    for i in range(r.max()+1): m = np.repeat(r == i, 3); out.append({q: v[m] for q, v in g.items()})
    return out


class Src:      # one game mesh: its texture set and its loose pieces
    def __init__(s, tex, g): s.tex, s.all, s.i = tex, g, islands(g)
    def __call__(s, *ids, f=None):   # pieces by number, or by a rule on their centre
        L = [s.i[i] for i in ids] if ids else [g for g in s.i if f(g['p'].min(0)*.5+g['p'].max(0)*.5)]
        return (s.tex, join(L))


def join(L): return {k: np.concatenate([g[k] for g in L]) for k in L[0]}


def xf(geo, M=None, fn=None):      # move, scale or reshape a piece of geometry
    t, g = geo; g = dict(g)
    if fn: g['p'] = fn(g['p'].copy())
    if M is not None:
        M = np.array(M); g['p'] = g['p'] @ M[:3, :3].T+M[:3, 3]; n = g['n'] @ np.linalg.inv(M[:3, :3]); g['n'] = n/np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        if np.linalg.det(M[:3, :3]) < 0:
            for k in g: g[k] = g[k].reshape(-1, 3, *g[k].shape[1:])[:, ::-1].reshape(g[k].shape)
    return t, g


def cut(geo, ax, lo, hi):         # the part between two planes, closed again with flat caps
    t, g = geo; bm = bmesh.new(); uv = bm.loops.layers.uv.new('u'); vs = {}
    for a in range(0, len(g['p']), 3):
        L = []
        for j in range(3):
            k = tuple(np.round(g['p'][a+j], 3))
            if k not in vs: vs[k] = bm.verts.new(k)
            L.append(vs[k])
        if len(set(L)) < 3 or bm.faces.get(L): continue
        f = bm.faces.new(L)
        for j in range(3): f.loops[j][uv].uv = g['u'][a+j]
    nrm = V([1 if i == ax else 0 for i in range(3)])
    for co, s in ((lo, -1), (hi, 1)):
        if co is None: continue
        r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=nrm*co, plane_no=nrm*s, clear_outer=True)
        e = [x for x in r['geom_cut'] if isinstance(x, bmesh.types.BMEdge)]
        if e: bmesh.ops.contextual_create(bm, geom=e)
    return t, grab(bm, uv)


def grab(bm, uv=None, col=None):
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.normal_update(); p, n, u, c = [], [], [], []
    for f in bm.faces:
        for l in f.loops:
            p.append(l.vert.co[:]); n.append(f.normal[:]); u.append(l[uv].uv[:] if uv else (0, 0)); c.append(col[f.material_index] if col else (255, 255, 255))
    bm.free(); k = len(p); return dict(p=np.array(p).reshape(-1, 3), n=np.array(n).reshape(-1, 3), u=np.array(u).reshape(-1, 2) % 1.0001, l=np.zeros(k, np.uint8), c=np.array(c, np.uint8).reshape(-1, 3))


# ---------- new steel, modelled in Blender: bevelled, with burnished corners ----------
COL = dict(steel=(196, 200, 206), dark=(74, 80, 88), gun=(112, 119, 128), chrome=(226, 230, 236), red=(150, 16, 34), vio=(84, 34, 150), yel=(214, 168, 42), green=(92, 134, 14), org=(192, 92, 22), brass=(190, 146, 70))
COL.update(iron=(92, 97, 104), plate=(122, 127, 134), black=(46, 49, 54), rub=(38, 39, 42), worn=(150, 154, 160))
EDGE = (214, 217, 222); EDG = dict(iron=(138, 142, 148), plate=(160, 164, 169), black=(80, 84, 90), rub=(52, 53, 56), worn=(186, 189, 194))


def out(bm, m, bev=.18, smooth=False):
    if bev:
        for f in bm.faces: f.material_index = 0
        ed = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .6]
        bmesh.ops.bevel(bm, geom=ed, offset=bev, segments=1, affect='EDGES', material=1, clamp_overlap=True)
    bm.normal_update(); sm = {}; bm.faces.index_update(); bm.verts.index_update()
    if smooth:      # smooth over edges below 40 degrees
        for v in bm.verts:
            for f in v.link_faces:
                n = V((0, 0, 0))
                for h in v.link_faces:
                    if f.normal.dot(h.normal) > .77: n += h.normal*h.calc_area()
                sm[(f.index, v.index)] = n.normalized()[:] if n.length else f.normal[:]
    p, n, c, fn = [], [], [], []
    for f in bm.faces:
        L = f.loops[:]
        for a in range(1, len(L)-1):
            for l in (L[0], L[a], L[a+1]):
                p.append(l.vert.co[:]); fn.append(f.normal[:]); n.append(sm[(f.index, l.vert.index)] if smooth else f.normal[:]); c.append(EDG.get(m, EDGE) if f.material_index == 1 else COL[m])
    bm.free(); p, n, fn = np.array(p), np.array(n), np.array(fn); ax = np.abs(fn).argmax(1); r = np.arange(len(p)); u = np.stack([p[r, (ax+1) % 3], p[r, (ax+2) % 3]], 1)/12+.37
    return 'steel', dict(p=p, n=n, u=u, l=np.zeros(len(p), np.uint8), c=np.array(c, np.uint8))


def hull(pts, m='dark', bev=.22):
    bm = bmesh.new(); [bm.verts.new(q) for q in pts]; r = bmesh.ops.convex_hull(bm, input=bm.verts[:]); bmesh.ops.delete(bm, geom=list({v for v in r['geom_interior']+r['geom_unused'] if isinstance(v, bmesh.types.BMVert)}), context='VERTS')
    bmesh.ops.dissolve_limit(bm, angle_limit=.03, verts=bm.verts[:], edges=bm.edges[:]); return out(bm, m, bev)


def box(x0, x1, y0, y1, z0, z1, m='dark', bev=.22): return hull([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], m, bev)
def oct8(r, c, z0, z1, m='dark', bev=.22, cx=10, cy=10): return hull([(cx+x, cy+y, z) for z in (z0, z1) for x, y in ((r-c, r), (r, r-c), (r, c-r), (r-c, -r), (c-r, -r), (-r, c-r), (-r, r-c), (c-r, r))], m, bev)


def lathe(prof, m='steel', c=(10, 10, 0), ax='z', seg=28, bev=.12):      # profile = (height, radius), closed at both ends
    bm = bmesh.new(); R = []
    for h, r in prof: R.append([bm.verts.new((r*C(2*pi*i/seg), r*S1(2*pi*i/seg), h)) for i in range(seg)])
    for a, b in zip(R, R[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i+1) % seg], b[(i+1) % seg], b[i]))
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1])
    t, g = out(bm, m, bev, True); a = 2 if ax == 'z' else 1 if ax == 'y' else 0; M = {2: np.eye(3), 1: np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]]), 0: np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]])}[a]
    M4 = np.eye(4); M4[:3, :3] = M; M4[:3, 3] = c; return xf((t, g), M4)


def rod(a, b, r, m='steel', seg=18):
    a, b = V(a), V(b); q = (b-a).to_track_quat('Z', 'Y').to_matrix().to_4x4(); q.translation = a; return xf(lathe([(0, r), ((b-a).length, r)], m, (0, 0, 0), seg=seg), q)


def screw(z0, z1, r, m='steel', c=(10, 10), starts=2, pitch=2.4, deep=.45, seg=40):    # a real thread, wound round its core
    bm = bmesh.new(); N = int((z1-z0)/pitch*seg); G = lathe([(z0, r-deep), (z1, r-deep)], 'gun', (c[0], c[1], 0))[1]; L = [G]
    for s in range(starts):
        prev = None
        for i in range(N+1):
            a = 2*pi*(i/seg+s/starts); z = z0+(z1-z0-.6)*i/N+.3; w = pitch/starts*.27
            q = [bm.verts.new((c[0]+rr*C(a), c[1]+rr*S1(a), z+h)) for rr, h in ((r-deep-.1, -w), (r, -w*.55), (r, w*.55), (r-deep-.1, w))]
            if prev: [bm.faces.new((prev[j], q[j], q[j+1], prev[j+1])) for j in range(3)]
            prev = q
    L.append(out(bm, m, 0, True)[1]); return 'steel', join(L)


# ---------- transforms ----------
def T(x=0, y=0, z=0): m = np.eye(4); m[:3, 3] = (x, y, z); return m
def R(ax, a, c=(0, 0, 0)): return T(*c) @ np.array(Mx.Rotation(a, 4, 'XYZ'[ax])) @ T(*[-q for q in c])
def Sc(x, y=None, z=None, c=(0, 0, 0)): y = x if y is None else y; z = x if z is None else z; return T(*c) @ np.diag([x, y, z, 1.]) @ T(*[-q for q in c])
def ease(t): t = min(1, max(0, t)); return t*t*t*(t*(6*t-15)+10)
def seg(p, a, b): return ease((p-a)/(b-a))
I4 = np.eye(4)
