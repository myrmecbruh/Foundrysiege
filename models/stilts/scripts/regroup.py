"""Splits the drill and the gun in js/31-textured-data.js into three moving groups (they had two): drill still / shaft core / bit, gun base / head / barrels. Run from the repo root, after dev/togame.py."""
import re, json, base64
import numpy as np
F = 'js/31-textured-data.js'; s = open(F).read(); a = s.index('const TXM=')+10; b = s.index(',TXB64="'); T = json.loads(s[a:b]); e = s.index('"', b+8); D = np.frombuffer(base64.b64decode(s[b+8:e]), np.uint8).reshape(-1, 16).copy()
P = D[:, :6].copy().view('<i2')/8192
CORE = lambda lo, hi: hi[0]-lo[0] < .55
BARREL = lambda lo, hi: lo[1] > 1.1 and lo[2] > .3 and (hi[0] < .56 or lo[0] > 1.44)
for k, test in (('drill', lambda *q: not CORE(*q)), ('gun', BARREL)):
    if len(T[k]['m']) > 2: continue
    off, n = T[k]['m'][1]; i0 = off//16; p = P[i0:i0+n]; key = [tuple(q) for q in np.round(p*4000).astype(int)]; par = {q: q for q in key}
    def f(q):
        while par[q] != q: par[q] = par[par[q]]; q = par[q]
        return q
    for t in range(0, n, 3):
        for j in (1, 2): par[f(key[t])] = f(key[t+j])
    g = {}
    for i, q in enumerate(key): g.setdefault(f(q), []).append(i)
    A, B = [], []
    for ix in g.values(): q = p[ix]; mv = test(q.min(0), q.max(0)); (B if mv else A).extend(ix)
    A.sort(); B.sort(); D[i0:i0+n] = D[i0:i0+n][A+B]; T[k]['m'] = [T[k]['m'][0], [off, len(A)], [off+len(A)*16, len(B)]]; print(k, T[k]['m'])
open(F, 'w', newline='').write(s[:a]+json.dumps(T, separators=(',', ':'))+',TXB64="'+base64.b64encode(D.tobytes()).decode()+s[e:])
