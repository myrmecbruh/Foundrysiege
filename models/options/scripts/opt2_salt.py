"""Second round of looks for salt (all three of the first round were turned down on Dec 24). For the model picker."""
_g = open(os.path.join(ROOT, 'region_items/scripts/mats.py'), encoding='utf-8').read(); exec(compile(_g.split('ITEMS = [')[0], 'mats_head', 'exec'), globals())


def salt2_A():      # a salt rose: thin blades standing round one heart, none cutting through another
    b = B(); put = []; h = tree([(.5*C_(k*2.4)*math.sqrt(1-u*u), .5*S1(k*2.4)*math.sqrt(1-u*u), .45+.45*u) for k in range(14) for u in (1-2*(k+.5)/14,)]); n = 0
    for ring_, (N, el, r0, R) in enumerate(((3, 74, .16, .95), (6, 50, .55, 1.05), (8, 24, .95, 1.1))):
        for k in range(N):
            a = k*math.tau/N+ring_*.5; n += 1; s = 1.0
            q = Mx.Rotation(a, 4, 'Z') @ Mx.Translation((r0, 0, .32+.1*(2-ring_))) @ Mx.Rotation(-el*D2R, 4, 'Y') @ Mx.Rotation(.42, 4, 'X')
            while s > .3:
                P_ = [tuple(q @ V((R*(1+f*C_(w)), s*R*f*.95*S1(w), z))) for z, f in ((-.11, .88), (0, 1), (.11, .88)) for w in [j*math.tau/16 for j in range(16)]]; T = tree(P_)
                if not any(T.overlap(o) for o in put): break
                s *= .95
            put.append(T); b.hull(P_, 'salt' if n % 3 else 'salt_e', 0)
    return sit(b)


def salt2_B():      # salt pearls: smooth grains rolled round by the brine, lying in a heap; they touch, none cuts into another
    b = B(); put = []
    for i, (r, a, q) in enumerate(((1.02, 0, .1), (.8, .5, 1.62), (.72, 1.75, 1.55), (.84, 2.9, 1.6), (.7, 4.05, 1.55), (.78, 5.2, 1.65), (.6, 1.12, .95), (.56, 2.32, .95), (.6, 3.47, .95), (.56, 4.62, .95), (.62, 5.99, .95))):
        x, y, z = q*C_(a), q*S1(a), r
        while any((x-X)**2+(y-Y)**2+(z-Z)**2 < (r+R)**2 for X, Y, Z, R in put): z += .01
        put.append((x, y, z, r)); b.lathe([(z+r*S1(-1.571+k*math.pi/10), r*C_(-1.571+k*math.pi/10), 'salt' if i % 4 == 1 else 'salt_e') for k in range(11)], seg=16, ax='z', c=(x, y, 0))
    return sit(b)


def salt2_C():      # square pillars of different heights, grown side by side out of one bed
    b = B(); w = .78; rr = random.Random(3)
    for i in range(5):
        for j in range(5):
            x, y = (i-2)*w, (j-2)*w; d = math.hypot(x, y)
            if d > 1.9: continue
            z = max(.5, 3.1-d*1.05+rr.uniform(-.45, .35)); b.hull([(x+u*(w/2-.02), y+v*(w/2-.02), q) for u in (-1, 1) for v in (-1, 1) for q in (0, z)], 'salt', .07, 'salt_e', ins=.1, dep=-.05, minA=.3)
    for f in b.bm.faces:
        if f.material_index == MI['steel_e']: f.material_index = MI['salt']
    return sit(b)


ITEMS = ['salt2_A', 'salt2_B', 'salt2_C']; FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
SMALL = ITEMS
