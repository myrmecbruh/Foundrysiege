"""Takes the old screw out of the drill's damaged meshes (js/59-wreck-data.js); the game puts the tricone bit there. Once, from the repo root; again after wreck_pack.py."""
import json, base64
import numpy as np
F = 'js/59-wreck-data.js'; s = open(F, encoding='utf-8').read(); i = s.index('const TXW=')+10; T, e = json.JSONDecoder().raw_decode(s[i:]); q = s.index('"', i+e)+1; r = s.index('"', q); D = np.frombuffer(base64.b64decode(s[q:r]), np.uint8).reshape(-1, 16).copy()
P = D[:, :6].copy().view('<i2')/8192
for v, (o, n) in T['drill'].items():
    a = o//16; p = P[a:a+n]; key = [tuple(x) for x in np.round(p*2000).astype(int)]; par = {k: k for k in key}
    def f(k):
        while par[k] != k: par[k] = par[par[k]]; k = par[k]
        return k
    for t in range(0, n, 3):
        for j in (1, 2): par[f(key[t])] = f(key[t+j])
    g = {}
    for j, k in enumerate(key): g.setdefault(f(k), []).append(j)
    old = [ix for ix in g.values() if len(ix) in (96, 474) and .8 < (p[ix].min(0)[0]+p[ix].max(0)[0])/2 < 1.2 and .8 < (p[ix].min(0)[1]+p[ix].max(0)[1])/2 < 1.2]
    if not old: continue
    bad = {j for ix in old for j in ix}; keep = [j for j in range(n) if j not in bad]; D[a:a+len(keep)] = D[a:a+n][keep]; T['drill'][v] = [o, len(keep)]; print(v, n, len(keep))
open(F, 'w', encoding='utf-8', newline='').write(s[:i]+json.dumps(T, separators=(',', ':'))+s[i+e:q]+base64.b64encode(D.tobytes()).decode()+s[r:])
