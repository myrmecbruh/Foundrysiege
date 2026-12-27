"""bake/ -> the game's three pictures of the new steel. Trim is drawn from the shape itself: a groove runs along inside every edge, a bolt sits in every corner of a broad plate, corners are burnished.
Scratches are only in the bump, as the user wants. usage: python steel_paint.py FOLDER ; writes FOLDER/out/{c,n,m}.png, then steel.jsx finishes them in Photoshop."""
import sys, os, math, numpy as np, struct, zlib
F = sys.argv[-1].rstrip('/\\')+'/'; D = F+'bake/'; os.makedirs(F+'out', exist_ok=True); L = lambda n: np.load(D+n+'.npy').astype(np.float32); Z = np.load(F+'steel.npz'); px = float(open(D+'scale.txt').read())      # px = dots per unit (10 cm)
pos, col, fn, ao, edge, nb = L('pos'), L('col'), L('fn'), L('ao')[..., 0], L('edge'), L('normal'); H, W = ao.shape; has = pos[..., 0] > -900; rng = np.random.default_rng(7); ss = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
def noise(p, lo):      # seamless cloud noise
    fy = np.fft.fftfreq(H)[:, None]*H; fx = np.fft.rfftfreq(W)[None]*W; f = np.hypot(fx, fy); s = np.fft.rfft2(rng.normal(size=(H, W)).astype(np.float32))*np.where(f > lo, 1/np.maximum(f, 1)**p, 0); a = np.fft.irfft2(s, s=(H, W)).astype(np.float32); return (a-a.mean())/a.std()
big, mid, fine = noise(1.5, H/200), noise(1.1, H/50), noise(.3, H/8)
e1, e2, e3 = (np.clip(1-edge[..., i], 0, 1) for i in range(3)); near1, near2, near3 = ss(.004, .05, e1), ss(.004, .03, e2), ss(.004, .025, e3)
lum = col.mean(2); rub = ss(.17, .15, lum)*has; blk = ss(.22, .19, lum)*(1-rub); metal = 1-rub
h = np.zeros((H, W), np.float32)
band = near3*(1-near2)*metal; h -= band*.055      # the groove along the edges
# bolts
BO = []
for k in sorted({q.split('_')[0] for q in Z.files}, key=int):
    p = Z[k+'_p'].astype(float).reshape(-1, 3, 3); c = Z[k+'_c'].reshape(-1, 3, 3)[:, 0]; n = np.cross(p[:, 1]-p[:, 0], p[:, 2]-p[:, 0]); a = np.linalg.norm(n, axis=1); n /= np.maximum(a, 1e-9)[:, None]; g = {}
    for i in range(len(p)):
        if a[i] > 1e-4 and 60 < c[i].mean() < 145: g.setdefault((*np.round(n[i], 2), round(float(p[i, 0] @ n[i]), 2)), []).append(i)
    for key, T in g.items():
        ed = {}
        for i in T:
            q = [tuple(np.round(v, 2)) for v in p[i]]
            for j in range(3): e = (q[j], q[(j+1) % 3]); ed[e] = ed.get(e, 0)+1
        bd = {a_: b_ for a_, b_ in ed if (b_, a_) not in ed}
        while bd:
            s0 = next(iter(bd)); lp = [s0]; b_ = bd.pop(s0)
            while b_ != s0 and b_ in bd: lp.append(b_); b_ = bd.pop(b_)
            if b_ != s0 or len(lp) < 4: continue
            P = np.array(lp); nn = np.array(key[:3]); nn /= np.linalg.norm(nn); d1 = P-np.roll(P, 1, 0); d2 = np.roll(P, -1, 0)-P; l1 = np.linalg.norm(d1, axis=1); keep = np.linalg.norm(np.cross(d1, d2), axis=1) > .05*l1*np.maximum(np.linalg.norm(d2, axis=1), 1e-6); P = P[keep]
            if not 4 <= len(P) <= 10: continue
            Q2 = np.roll(P, -1, 0); u = (Q2-P)/np.linalg.norm(Q2-P, axis=1)[:, None]; inn = np.cross(nn, u); mid_ = P.mean(0); dist = lambda x: ((x-P)*inn).sum(1); r_ = dist(mid_).min(); ln = np.linalg.norm(Q2-P, axis=1)
            if r_ < 1.0: continue
            ins = .82
            C_ = []
            for i in range(len(P)):      # one near each corner; the two corners of a cut edge share one
                i0 = (i-1) % len(P); M_ = np.stack([inn[i0], inn[i], nn]); 
                if abs(np.linalg.det(M_)) < .2: continue
                x = np.linalg.solve(M_, [inn[i0] @ P[i0]+ins, inn[i] @ P[i]+ins, nn @ P[i]])
                if dist(x).min() > ins-.02 and all(np.linalg.norm(x-y) > 1.3 for y in C_): C_.append(x)
            BO += [(int(k), x, nn) for x in C_]
yy, xx = np.nonzero(has); ps = pos[yy, xx]; fs = fn[yy, xx]; cell = np.floor(ps/.5).astype(int); hk = lambda c: (c[..., 0]*73856093 ^ c[..., 1]*19349663 ^ c[..., 2]*83492791) & 0xFFFFF; hs = hk(cell); od = np.argsort(hs, kind='stable'); hs = hs[od]; bolt = np.zeros((H, W), np.float32)
# which mesh a dot belongs to: from the unwrap
own = np.full((H, W), -1, np.int32); U = np.load(D+'uv.npz')
for k in U.files:
    t = U[k].reshape(-1, 3, 2)*[W, H]
    for tri in t:
        x0, y0 = np.floor(tri.min(0)).astype(int); x1, y1 = np.ceil(tri.max(0)).astype(int)+1; own[max(0, y0):y1, max(0, x0):x1] = np.where(own[max(0, y0):y1, max(0, x0):x1] < 0, int(k), -2) if False else int(k)
off = np.array([(a_, b_, c_) for a_ in (-1, 0, 1) for b_ in (-1, 0, 1) for c_ in (-1, 0, 1)])
for k, x, nn in BO:
    cs = hk(np.floor(x/.5).astype(int)+off); I = np.concatenate([od[np.searchsorted(hs, c, 'left'):np.searchsorted(hs, c, 'right')] for c in np.unique(cs)])
    if not len(I): continue
    d = np.linalg.norm(ps[I]-x, axis=1); ok = (d < .46) & (fs[I] @ nn > .97) & (own[yy[I], xx[I]] == k); I, d = I[ok], d[ok]; v = np.where(d < .28, .11*np.sqrt(np.clip(1-(d/.30)**2, 0, 1))+.03, -.05*np.clip((.42-d)/.12, 0, 1)); h[yy[I], xx[I]] = v; bolt[yy[I], xx[I]] = np.where(d < .28, 1, -np.clip((.44-d)/.14, 0, 1))
print('bolts', len(BO))
h += (big*.010+mid*.0035)*metal*(1-np.abs(bolt)); 
for _ in range(int(900*(W/2048)**0)):      # scratches
    x, y, t, l = rng.uniform(0, W), rng.uniform(0, H), rng.uniform(0, math.pi), rng.uniform(8, 70)*W/2048; r = int(l)+3; x0, x1, y0, y1 = max(0, int(x)-r), min(W, int(x)+r), max(0, int(y)-r), min(H, int(y)+r)
    if x1-x0 < 3 or y1-y0 < 3: continue
    Y, X = np.mgrid[y0:y1, x0:x1]; a_ = (X-x)*math.cos(t)+(Y-y)*math.sin(t); b_ = -(X-x)*math.sin(t)+(Y-y)*math.cos(t); h[y0:y1, x0:x1] -= rng.uniform(.008, .03)*np.exp(-(b_/.8)**2)*(np.abs(a_) < l/2)*metal[y0:y1, x0:x1]
gx = np.zeros_like(h); gy = np.zeros_like(h); gx[:, 1:-1] = (h[:, 2:]-h[:, :-2])*.5*px; gy[1:-1] = (h[2:]-h[:-2])*.5*px; hh = np.pad(has, 1); inn_ = hh[1:-1, 2:] & hh[1:-1, :-2] & hh[2:, 1:-1] & hh[:-2, 1:-1]; gx *= inn_; gy *= inn_
nx, ny, nz = (nb[..., i]*2-1 for i in range(3)); nz = np.maximum(nz, .25); sx, sy = nx/nz-gx, ny/nz-gy; q = 1/np.sqrt(1+sx*sx+sy*sy); ne = np.stack([sx*q*.5+.5, sy*q*.5+.5], 2)
aoc = np.clip(ao*1.12, 0, 1); lin = lambda c: np.where(c < .04045, c/12.92, ((c+.055)/1.055)**2.4); srgb = lambda c: np.where(c < .0031308, c*12.92, 1.055*np.maximum(c, 1e-6)**(1/2.4)-.055)
wear = np.clip(near1*ss(-.9, .8, mid+.6*fine+1.0*(aoc-.6)), 0, 1)*metal*(1-blk*.6); grime = np.clip((1-aoc)*1.25+.13*ss(.3, 1.8, big), 0, 1)*(.7+.3*ss(-1, 1, mid))
b = lin(np.clip(col, 0, 1)); flat = np.stack([lum]*3, 2); b = b*(1+.13*big+.07*mid+.05*fine)[..., None]*(1-.35*band)[..., None]
bare = np.array([.50, .505, .51]); b = b*(1-wear[..., None]*.72)+bare*wear[..., None]*.72; b = np.where((bolt > 0)[..., None], b*1.35+.02, b)*(1-.55*np.clip(-bolt, 0, 1))[..., None]
b = b*(1-grime[..., None]*.62)+np.array([.030, .026, .021])*grime[..., None]*.45
rough = np.clip(.50+.07*mid+.05*big+.18*grime-.20*wear+.05*fine, .2, 1); rough = np.where(rub > .5, .82+.04*mid, rough); met = np.clip(.80-.35*grime+.18*wear, 0, 1)*(1-rub)*(1-.35*blk)
def png(n, A):
    q = (np.clip(np.nan_to_num(A), 0, 1)*255+.5).astype(np.uint8)[::-1]; hh_, w = q.shape[:2]; raw = np.concatenate([np.zeros((hh_, 1), np.uint8), q.reshape(hh_, -1)], 1).tobytes(); ch = lambda t, d: struct.pack('>I', len(d))+t+d+struct.pack('>I', zlib.crc32(t+d))
    open(F+'out/'+n+'.png', 'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR', struct.pack('>IIBBBBB', w, hh_, 8, 2, 0, 0, 0))+ch(b'IDAT', zlib.compress(raw, 6))+ch(b'IEND', b''))
png('c', srgb(np.clip(b*(.45+.55*aoc)[..., None], 0, 1))); png('n', np.concatenate([ne, rough[..., None]], 2)); png('m', np.stack([met, np.zeros_like(met), aoc], 2)); print('RES painted', W)
