"""How each liquid-metal enemy dies. Numpy only, so it runs inside Blender (death.py) and outside it.
Every chain of bones becomes a soft rope: it keeps its shape while the machine is alive, then the shape-keeping lets go limb by
limb and it falls, slaps the ground and melts flat. Output: one 3x4 matrix per bone per frame, in the game's axes (y up).
Blender axes here: forward +X, left +Y, up +Z, metres."""
import json, struct, math, numpy as np
A = np.array; FPS = 24
def glb_rest(path):
    """Bone order and rest heads (Blender axes) straight from the game's GLB."""
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); bn = 20+n+8; s = j['skins'][0]
    a = j['accessors'][s['inverseBindMatrices']]; v = j['bufferViews'][a['bufferView']]; o = bn+v.get('byteOffset', 0)+a.get('byteOffset', 0)
    m = np.frombuffer(b, '<f4', 16*a['count'], o).reshape(-1, 4, 4).transpose(0, 2, 1); names = [j['nodes'][i]['name'] for i in s['joints']]
    H = {}
    for k, q in zip(names, m): p = np.linalg.inv(q); H[k] = (A([p[0, 3], -p[2, 3], p[1, 3]]), A([p[0, 1], -p[2, 1], p[1, 1]]))     # head, bone direction (+Y of the bone)
    return names, H
ease = lambda x: np.clip(x, 0, 1)**2*(3-2*np.clip(x, 0, 1))
# chain radius from root to tip; when each chain lets go (s); per kind: length, ground height, melt start and end, final thickness, push
KIND = dict(
    stalker=dict(T=2.6, g=0., melt=(1.05, 2.45), flat=.07, wide=.75, v=(1.6, 0, .9), spin=(.5, -1.0, .35), mass=1.,
        rad=dict(Body=(.13, .19, .20, .15, .08, .05, .045, .04, .02), Claw=(.085, .03), Leg=(.075, .05, .03, .015), Orb=(.08,)),
        go=dict(LegF_L=.10, LegM_R=.14, LegR_L=.20, LegF_R=.30, LegM_L=.26, LegR_R=.38, Body=.30, Claw_L=.35, Claw_R=.42, Orb=.5)),
    wraith=dict(T=2.7, g=-4.85, melt=(1.35, 2.55), flat=.09, wide=.55, v=(3.2, 0, 1.1), spin=(2.6, .9, 1.4), mass=1.,
        rad=dict(Body=(.02, .09, .15, .16, .14, .09, .05, .03, .015), Wing=(.09, .07, .05, .03, .015), Fin=(.06, .015), Orb=(.12,)),
        go=dict(Wing_L=.05, Wing_R=.30, Body=.45, Fin_L=.3, Fin_R=.3, Orb=.9)),
    colossus=dict(T=4.6, g=0., melt=(2.5, 4.4), flat=.07, wide=.55, v=(.5, 0, .15), spin=(-.10, .10, 0), mass=1.,
        rad=dict(Body=(.85, 1.1, 1.12, .98, .75, .45, .15), Prong=(.38, .30, .05), Leg=(.62, .55, .46, .52), Orb=(.30,)),
        go=dict(LegF_R=.35, LegF_L=.75, LegR_R=1.05, LegR_L=1.45, Body=1.5, Prong_L=1.0, Prong_R=.7, Orb=1.6)),
    fabricator=dict(T=6.0, g=0., melt=(3.4, 5.8), flat=.10, wide=.35, v=(0, 0, 0), spin=(0, 0, 0), mass=1.,
        rad=dict(Pool=(1.,), Spire=(.5, .5, .42, .34, .26, .15, .05), Orb=(.78,), Drop=(.13,)),
        go=dict(Spire1=.55, Spire2=1.15, Spire3=1.8, Orb=.8, Drop1=.1, Drop2=.25, Drop3=.35, Drop4=.5, Pool=9.)))
def chains(names, H):
    C = {}
    for n in names:
        if n == 'Root': continue
        c, i = n.rsplit('_', 1); C.setdefault(c, []).append(n)
    P = {}
    for c, l in C.items():
        p = [H[n][0] for n in l]; L = np.linalg.norm(p[-1]-p[-2]) if len(p) > 1 else .1; p.append(p[-1]+H[l[-1]][1]*L); P[c] = A(p)
    return C, P
def simulate(kind, names, H, sub=40):
    K = KIND[kind]; C, P = chains(names, H); g = K['g']; idx = {}; X = []; R = []; REL = []
    for c, p in P.items():
        idx[c] = np.arange(len(X), len(X)+len(p)); r = next(v for k, v in K['rad'].items() if c.startswith(k)); X += list(p); R += list(np.interp(np.linspace(0, 1, len(p)), np.linspace(0, 1, len(r)), r) if len(r) > 1 else [r[0]]*len(p)); REL += [K['go'][c]]*len(p)
    X = A(X, float); R = A(R, float); REL = A(REL, float); R0 = R.copy(); LO = g+np.minimum(R*.8, X[:, 2]-g);          # feet start on the ground, thick parts come to rest on their skin
    n = len(X); I, J, D, S = [], [], [], []           # links: rest length, kind of link (0 bone, 1 bend, 2 joint)
    def link(a, b, k): I.append(a); J.append(b); D.append(np.linalg.norm(X[a]-X[b])); S.append(k)
    for c, ix in idx.items():
        for a, b in zip(ix, ix[1:]): link(a, b, 0)
        for s in (2, 3, 5):
            for a, b in zip(ix, ix[s:]): link(a, b, 1)
    bd = idx.get('Body', idx.get('Pool')); pin = np.zeros(n, bool)
    for c, ix in idx.items():
        if c in ('Body', 'Pool') or c.startswith('Drop'): continue
        if kind == 'fabricator':
            if c.startswith('Spire'): pin[ix[:2]] = True
            continue
        near = bd[np.argsort(np.linalg.norm(X[bd]-X[ix[0]], axis=1))[:4]]
        for b in near: link(ix[0], b, 2)
        for q in ix[1:4]:
            for b in near: link(q, b, 1)
    if 'Pool' in idx: pin[idx['Pool']] = True
    I, J, D, S = A(I), A(J), A(D), A(S); rest = X.copy(); com = X[bd].mean(0); w = A(K['spin'], float); V = A(K['v'], float)+np.cross(w, X-com); V[pin] = 0
    if kind == 'fabricator': V[:] = 0
    dt = 1/FPS/sub; F = int(round(K['T']*FPS))+1; out = []; go = np.maximum(REL[I], REL[J]); W = np.where(pin, 0., 1.); rng = np.random.RandomState(4)
    # both sides of a leg fall the same way unless something tips them: a small steady sideways push per chain
    push = np.zeros((n, 3)); 
    for c, ix in idx.items():
        a = rng.uniform(0, 6.283); push[ix] = A([math.cos(a), math.sin(a), 0])*1.2*np.linspace(0, 1, len(ix))[:, None]
        if c.startswith('Spire'): ctr = X[ix[0]]*A([1, 1, 0]); tg = A([-ctr[1], ctr[0], 0])/np.linalg.norm(ctr); push[ix] = (tg*2.6+ctr/np.linalg.norm(ctr)*(1.8 if c != 'Spire2' else -2.2))*np.linspace(0, 1, len(ix))[:, None]
    for f in range(F):
        out.append(X.copy())
        for s in range(sub):
            t = f/FPS+s*dt; free = ease((t-REL)/.18)             # 0 = still held up by its own power
            acc = push*(free*np.exp(-np.maximum(t-REL, 0)*1.2))[:, None]; acc[:, 2] -= 9.81*(np.maximum(free, .0) if kind in ('fabricator',) else 1)
            if kind == 'fabricator': V *= (1-(1-free)*.2)[:, None]
            V = V+acc*dt; V[pin] = 0; V *= 1-.25*dt; Q = X+V*dt
            hold = np.exp(-np.maximum(t-go, 0)*(9. if kind != 'fabricator' else 3.2)); stiff = np.where(S == 0, 1., np.where(S == 2, .9, .004+.75*hold))
            for it in range(5):
                d = Q[I]-Q[J]; L = np.linalg.norm(d, axis=1)+1e-9; wi, wj = W[I], W[J]; ws = np.maximum(wi+wj, 1e-9); e = stiff*(L-D)/L/ws
                if it == 0: cnt = np.bincount(I, minlength=n)+np.bincount(J, minlength=n)
                dx = np.zeros_like(Q); np.add.at(dx, I, -d*(e*wi)[:, None]); np.add.at(dx, J, d*(e*wj)[:, None]); Q += dx*np.minimum(1, 2.24/np.maximum(cnt, 1))[:, None]
                low = (Q[:, 2] < LO) & ~pin; Q[low, 2] = LO[low]
            nV = (Q-X)/dt; hit = (Q[:, 2] <= LO+1e-5) & ~pin; nV[hit, :2] *= math.exp(-9*dt); nV[hit, 2] = np.where(V[hit, 2] < -1.2, -.22*V[hit, 2], np.minimum(nV[hit, 2], .4)); sp = np.linalg.norm(nV, axis=1); m = sp > 14; nV[m] *= (14/sp[m])[:, None]; V = nV; X = Q
    return K, C, idx, A(out), R0, rest
def hits(K, idx, X, R, most=9):
    """When and where the body slaps the ground: [seconds, forward, left, force]. The game throws dust and droplets there."""
    H = []; V = np.diff(X[:, :, 2], axis=0)*FPS; nm = {i: c for c, ix in idx.items() for i in ix}
    for f in range(2, len(V)):
        for i in range(X.shape[1]):
            if V[f-1, i] < -2 and V[f, i] > V[f-1, i]*.45 and X[f, i, 2]-K['g'] < R[i]+.25: H.append([f/FPS, X[f, i, 0], X[f, i, 1], -V[f-1, i]*R[i]])
    H.sort(key=lambda h: -h[3]); out = []
    for h in H:
        if all(abs(h[0]-o[0]) > .14 or math.hypot(h[1]-o[1], h[2]-o[2]) > 6*R.mean() for o in out): out.append(h)
    return sorted([[round(float(v), 2) for v in h] for h in out[:most]])
def turn(a, b):
    a = a/np.linalg.norm(a); b = b/np.linalg.norm(b); v = np.cross(a, b); c = a@b
    if c < -.9999: return -np.eye(3)
    k = A([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3)+k+k@k/(1+c)
def bake(kind, names, H):
    K, C, idx, X, R, rest = simulate(kind, names, H); g = K['g']; F = len(X); out = np.zeros((F, len(names), 3, 4)); a, b = K['melt']; last = {}
    for f in range(F):
        t = f/FPS; out[f, 0, :, :3] = np.eye(3)
        for c, l in C.items():
            ix = idx[c]; lag = .22*(1-np.linspace(0, 1, len(ix)))*(b-a) if len(ix) > 2 else np.zeros(len(ix))     # thin tips melt first, thick roots last
            m = ease((t-a-lag)/(b-a-lag)); 
            if c == 'Pool': m = np.full(len(ix), float(ease((t-a)/(b-a))))
            k = 1-(1-K['flat'])*m; w = 1+K['wide']*m; p = X[f][ix].copy(); p[:, 2] = g+(p[:, 2]-g)*k
            for i, nme in enumerate(l):
                r0, r1 = rest[ix[i]], rest[ix[i+1]]; q0, q1 = X[f][ix[i]], X[f][ix[i+1]]; key = nme
                Rb = turn(r1-r0, q1-q0); prev = last.get(key)
                M = np.diag([w[i], w[i], k[i]])@Rb; out[f, names.index(nme), :, :3] = M; out[f, names.index(nme), :, 3] = p[i]-M@r0
    S = A([[1, 0, 0], [0, 0, 1], [0, -1, 0.]]); G = np.zeros_like(out); G[..., :3] = S@out[..., :3]@S.T; G[..., 3] = out[..., 3]@S.T
    return K, C, idx, X, R, out, G
if __name__ == '__main__':
    import sys
    for k in KIND:
        names, H = glb_rest(sys.argv[1]+'/'+k+'.glb'); K, C, idx, X, R, B, G = bake(k, names, H); bd = idx.get('Body', idx.get('Orb'))
        print(hits(K, idx, X, R)); print(k, len(names), X.shape, 'finite', np.isfinite(G).all(), 'max', round(np.abs(X).max(), 2), 'body z', [round(X[f][bd].mean(0)[2], 2) for f in range(0, len(X), 6)], 'x', round(X[-1][bd].mean(0)[0], 2))
        G.astype('<f2').tofile(sys.argv[2]+'/'+k+'.f16')
