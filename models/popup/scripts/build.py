"""Builds every option: checks it against the footprint and the frame, writes meshes and movement for the viewer. usage: python build.py out-folder [module]"""
import sys; sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from designs import *; from mathutils.bvhtree import BVHTree
OUT = sys.argv[1]; only = sys.argv[2] if len(sys.argv) > 2 else None; os.makedirs(OUT, exist_ok=True); FPS = 20; N = int(LOOP*FPS)
FRS = dict(fr1=(1, 1), fr2=(2, 1), fr4=(2, 2)); F0 = G['frame0']


def frame(fr):      # inside a longer frame the crossbeam over a pop-up module is left out
    L, H = FRS[fr]; o = []
    for h in range(H):
        for j in range(L):
            skip = [i for i, g in enumerate(F0.i) if h == H-1 and g['p'][:, 2].min() > 18 and ((j < L-1 and g['p'][:, 1].min() > 19.4) or (j > 0 and g['p'][:, 1].max() < .6))]; o.append(xf(F0(*[i for i in range(len(F0.i)) if i not in skip]), T(0, 20*j, 20*h)))
            if not h: o.append(xf(('frame', G['frame1'].all), T(0, 20*j, 0)))
    return 'frame', join([g for _, g in o])


def pack(g): k = len(g['p']); d = np.zeros(k, np.dtype([('p', '<i2', 3), ('l', 'u1'), ('x', 'u1'), ('n', 'i1', 3), ('y', 'i1'), ('u', '<u2', 2), ('c', 'u1', 4)])); d['p'] = np.round(g['p']*400); d['l'] = g['l']; d['n'] = np.round(np.clip(g['n'], -1, 1)*127); d['u'] = np.round(np.clip(g['u'], 0, 1)*65535); d['c'][:, :3] = g['c']; return d.tobytes()


def bvh(p): return BVHTree.FromPolygons([tuple(q) for q in p], [(i, i+1, i+2) for i in range(0, len(p), 3)])
bad = 0; META = {}
FR_B = {k: bvh(frame(k)[1]['p']) for k in FRS}
for k in dict.fromkeys(o.k for o in OPTS):
    if only and k != only: continue
    blob = b''; meta = []; seen = {}
    def put(g):
        global blob
        b = pack(g); h = hash(b)
        if h not in seen: seen[h] = [len(blob), len(g['p'])]; blob += b
        return seen[h]
    for o in [o for o in OPTS if o.k == k]:
        L, H = FRS[o.fr]; W = (20, 20*L); top = 20*H; nodes = []; O = T(*o.off); side = 1e9; hit = {}; sh = 0; tri = 0; high = 0
        for ni, (tex, g, fn) in enumerate(o.N):
            tri += len(g['p'])//3; A = [O @ (fn(St(i/FPS)) if fn else I4) for i in range(N)]
            if np.ptp(np.array(A), axis=0).max() < 1e-6: A = A[:1]
            up = np.unique(np.round(g['p'], 3), axis=0)
            for i, m in enumerate(A):
                q = up @ m[:3, :3].T+m[:3, 3]; s = min(q[:, 0].min(), q[:, 1].min(), W[0]-q[:, 0].max(), W[1]-q[:, 1].max()); side = min(side, s)
                if s < -.02: hit.setdefault('side', set()).add((ni, round(float(s), 1)))
                if i == 0: sh = max(sh, q[:, 2].max())
                high = max(high, q[:, 2].max())
                if len(A) > 1 and i % 4 == 0 and i <= 80 and FR_B[o.fr].overlap(bvh(g['p'] @ m[:3, :3].T+m[:3, 3])): hit.setdefault('frame', set()).add((ni, i/FPS))
            nodes.append([tex, *put(g), np.round(np.array(A)[:, :3].reshape(-1), 4).tolist()])
        ok = not hit and sh <= top+.01; bad += not ok; print(k, o.d, 'ok ' if ok else 'BAD', 'tris', tri, 'edge gap %.2f' % side, 'tucked top %.1f of %d' % (sh, top), 'up to %.1f' % high, {a: sorted(b)[:9] for a, b in hit.items()} or '')
        meta.append(dict(d=o.d, name=o.name, txt=o.txt, fr=o.fr, arc=[[c+f for c, f in zip(q, o.off)] for q in o.arc] if o.arc else None, tri=tri, hi=round(float(high), 1), nodes=nodes))
    META[k] = meta; json.dump(dict(mesh=base64.b64encode(blob).decode(), opts=meta), open(f'{OUT}/{k}.json', 'w'), separators=(',', ':')); print('  ', len(blob)//1024, 'KB', os.path.getsize(f'{OUT}/{k}.json')//1024, 'KB')
if not only:
    b = b''; m = {}
    for f in FRS: g = frame(f)[1]; m[f] = [len(b), len(g['p']), FRS[f]]; b += pack(g)
    json.dump(dict(mesh=base64.b64encode(b).decode(), fr=m), open(OUT+'/frames.json', 'w'))
print('BAD', bad)
