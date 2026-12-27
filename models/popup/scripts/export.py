"""The user's picks (Dec 27) for the game: parts that move alike become one mesh, equal parts share one, faces nobody can see go.
usage: python export.py OUT  -> OUT/steel.npz (the new steel, for steel_bake.py on the PC), OUT/art.npz (the old models, cut and resized) and OUT/nodes.json (what moves how); then game.py packs them."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import machine; SOCK = machine.socket; machine.socket = lambda *a, **k: []       # the shoes on the posts are separate meshes: the game sets one at every post a module really stands at
from designs import *; from mathutils.bvhtree import BVHTree; from mathutils.kdtree import KDTree
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); PICK = dict(gun='C', flame='A', radar='C', dish='B', arc='A', relay='B', bay='A', bed='B')
SKIP = ('gun',); WORK = 4.37; near = lambda A, B, e=2e-3: np.abs(np.asarray(A)-np.asarray(B)).max() < e      # the gun's turret is drawn from its old meshes; the drone by js/97-drones.js
P1 = lambda u: St(1+2*u); PROTO = []; NODES = {}; RISE = {}


def sym():      # the eight ways to turn and mirror something seen from above
    for m in (0, 1):
        for k in range(4): yield R(2, k*pi/2)[:3, :3] @ np.diag([-1. if m else 1., 1, 1])


def match(g, tex):      # is this an earlier mesh, turned, mirrored or moved?
    p = g['p']; c = p.mean(0)
    for i, (t, q) in enumerate(PROTO):
        if t != tex or len(q['p']) != len(p): continue
        qc = q['p'].mean(0); kd = KDTree(len(p)); [kd.insert(v, j) for j, v in enumerate(p)]; kd.balance()
        for S_ in sym():
            w = (q['p']-qc) @ S_.T+c
            if max(kd.find(v)[2] for v in w[::max(1, len(w)//200)]) < .012:
                if tex != 'steel' or np.abs(np.sort(q['c'][:, 0].astype(int))-np.sort(g['c'][:, 0].astype(int))).max() < 3: M_ = np.eye(4); M_[:3, :3] = S_; M_[:3, 3] = c-S_ @ qc; return i, M_
    return None


def keys(fn, p):        # as few poses as keep every corner within 0.03 of its path
    f = lambda u: np.array(fn(P1(u))) if fn else I4
    if near(f(0), f(1)) and near(f(.5), f(1)): return [f(1)]
    lo, hi = p.min(0), p.max(0); B = np.array([[x, y, z, 1] for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])])
    for n in (8, 16, 24, 32, 48, 64):
        K = [f(i/n) for i in range(n+1)]
        if max(np.abs((B @ ((K[i]+K[i+1])/2).T-B @ f((i+.5)/n).T)[:, :3]).max() for i in range(n)) < .03: return K
    return K


for o in [o for o in OPTS if PICK[o.k] == o.d]:
    s1, sw = P1(1), St(WORK); groups = {}; hosei = {}
    for n_, (tex, g, fn) in enumerate(o.N):
        if tex in SKIP or (tex == 'drone' and len(g['p']) != len(join([G['d_bay'].i[i] for i in pad])['p'])): continue
        M1 = np.array(fn(s1)) if fn else I4; D_ = (np.array(fn(sw)) if fn else I4) @ np.linalg.inv(M1); kind = ''; fr = 0
        if not near(D_, I4):
            yaw = {'gun': swing(sw, 1.35), 'flame': swing(sw), 'radar': full(sw)}.get(o.k, 0); E_ = R(2, -yaw, (10, 10, 0)) @ D_
            if o.k == 'dish': kind = 'p'
            elif near(E_, I4): kind = 'y'
            elif abs(E_[0, 0]-1) < 1e-6 and abs(np.linalg.det(E_[:3, :3])-1) < 1e-3 and near(E_, R(0, ptch(sw), (0, 11.0, 7.45+ef(s1)))): kind = 'p'
            else: kind = 'h'; hosei[n_] = 1
        A = np.array([np.array(fn(P1(i/40))) if fn else I4 for i in range(41)]); k_ = (tex, kind, n_ if kind == 'h' else -1, np.round(A, 3).tobytes()); groups.setdefault(k_, [fn, [], n_])[1].append(g)
    hs = sorted(hosei); NODES[o.k] = L = []
    for (tex, kind, hn, _), (fn, gs, n_) in groups.items():
        g = join(gs); K = keys(fn, g['p']); m = match(g, tex)
        if m is None: PROTO.append((tex, g)); m = (len(PROTO)-1, I4)
        if kind == 'h': run = [h for h in hs]; r = run.index(hn) % 5; kind = 'h%.3f' % ((r+.5)/5)      # the hose to the lance: 5 links, each follows more of its tilt
        L.append([m[0], tex, kind, [k @ m[1] for k in K]])
    print(o.k, 'meshes', len({n[0] for n in L}), 'nodes', len(L), 'kinds', sorted({n[2] for n in L}), 'tris', sum(len(PROTO[n[0]][1]['p'])//3 for n in L), flush=True)
at_ = lambda K, u: K[0] if len(K) == 1 else K[min(len(K)-2, int(u*(len(K)-1)))]*(1-(f_ := u*(len(K)-1)-min(len(K)-2, int(u*(len(K)-1)))))+K[min(len(K)-2, int(u*(len(K)-1)))+1]*f_
SHOE = {'big': SOCK(0, 0, 1, 1, .06, 3.3, 3.1), 'small': SOCK(0, 0, 1, 1, .06, 3.0, 1.75)}

# ---- faces nobody can see: from three spots on each, look out in 48 directions, in four poses
gold = np.array([(C(i*2.39996)*math.sqrt(1-z*z), S1(i*2.39996)*math.sqrt(1-z*z), z) for i in range(64) for z in [1-(i+.5)/64*1.72]])
see = [np.zeros(len(g['p'])//3, bool) for _, g in PROTO]
for k, L in NODES.items():
    for u in (0, .35, .7, 1):
        W = []; own = []
        for i, tex, kind, K in L: M_ = at_(K, u); W.append(PROTO[i][1]['p'] @ M_[:3, :3].T+M_[:3, 3])
        A = np.concatenate(W); bv = BVHTree.FromPolygons([tuple(q) for q in A], [(j, j+1, j+2) for j in range(0, len(A), 3)])
        for (i, *_), w in zip(L, W):
            T_ = w.reshape(-1, 3, 3); n = np.cross(T_[:, 1]-T_[:, 0], T_[:, 2]-T_[:, 0]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); mir = np.sum(n*0, 1)
            if np.linalg.det(at_([q for q in L if q[0] == i][0][3], u)[:3, :3]) < 0 and False: n = -n
            for t in np.nonzero(~see[i])[0]:
                for b in ((.34, .33, .33), (.8, .1, .1), (.1, .8, .1), (.1, .1, .8)):
                    p = b @ T_[t]
                    for sg in (1, -1) if PROTO[i][0] != 'steel' else (1,):
                        q = p+n[t]*.02*sg
                        if any(bv.ray_cast(V(q), V(d))[0] is None for d in gold[gold @ n[t]*sg > .08]): see[i][t] = True; break
                    if see[i][t]: break
b4 = sum(len(s) for s in see); PROTO = [(t, {q: v.reshape(-1, 3, *v.shape[1:])[s].reshape(-1, *v.shape[1:]) for q, v in g.items()}) for (t, g), s in zip(PROTO, see)]; print('triangles', b4, '->', sum(int(s.sum()) for s in see))
for k in NODES: NODES[k] = [n for n in NODES[k] if len(PROTO[n[0]][1]['p'])]
for k, L in NODES.items(): print(k, 'drawn triangles', sum(len(PROTO[n[0]][1]['p'])//3 for n in L), 'meshes', len({n[0] for n in L}))
for k, g in SHOE.items(): PROTO.append(('steel', join([q for _, q in g]))); NODES['shoe_'+k] = [[len(PROTO)-1, 'steel', '', [I4]]]
ar = lambda p: np.linalg.norm(np.cross(p[1::3]-p[::3], p[2::3]-p[::3]), axis=1).sum()/2; print('steel area', round(sum(ar(g['p']) for t, g in PROTO if t == 'steel')), 'tris', sum(len(g['p'])//3 for t, g in PROTO if t == 'steel'))
fr = G['frame0']; hi = [i for i, g in enumerate(fr.i) if g['p'][:, 2].min() > 18 and g['p'][:, 1].min() > 19.4]; lo = [i for i, g in enumerate(fr.i) if g['p'][:, 2].min() > 18 and g['p'][:, 1].max() < .6]      # frames without the beam across the top, for modules that rise there
for nm, sk in (('hi', hi), ('lo', lo), ('both', hi+lo)): assert sk; PROTO.append(fr(*[i for i in range(len(fr.i)) if i not in sk])); NODES['frame_'+nm] = [[len(PROTO)-1, 'frame', '', [I4]]]
for f, want in (('steel', True), ('art', False)): np.savez_compressed(f'{OUT}/{f}.npz', **{f'{i}_{q}': v.astype(np.float32) if v.dtype.kind == 'f' else v for i, (t, g) in enumerate(PROTO) if (t == 'steel') == want and len(g['p']) for q, v in g.items()})
json.dump({k: [[i, t, kd, np.round(np.array(K)[:, :3].reshape(len(K), 12), 4).tolist()] for i, t, kd, K in L] for k, L in NODES.items()}, open(OUT+'/nodes.json', 'w')); print(sorted(os.listdir(OUT)))
