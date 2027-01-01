"""Claws on retracting tentacles (user, Dec 28: "The claws are getting crazy busy hanging out like that so I think we need them to be on retracting tentacles that suck into the mounts when idle or holding. Show me 6 options on the mule").
Six looks on the Mule's train of three carts. Mechanical all through: hoses, vertebrae, tendon discs, scales, telescopes. m<look>i idle (drawn in), m<look>h holding (drawn in, cargo at the mount), m<look>r reaching (some are out).
Decimetres, x right, y forward, z up. Stills: designs=tentacle.py extra=walker_look.py looks=A,B,C,D,E,F st=ihr views= m= px=600 spp=16 dn=1 set=battletech_chosen_set.blend."""
_t = open(os.path.join(ROOT, 'drone/scripts/tier3.py'), encoding='utf-8').read(); exec(compile(_t.split("\nFAM = opt.get('fam'")[0], 'tier3_head', 'exec'), globals())


def ori(b, t, pos, d, turn=0): bmesh.ops.transform(t.bm, matrix=Mx.Translation(V(pos)) @ V(d).to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Mx.Rotation(turn*D2R, 4, 'Z'), verts=t.bm.verts); return b.add(t.bm)       # local +z looks along d


def flip(t): bmesh.ops.transform(t.bm, matrix=Mx.Rotation(math.pi, 4, 'X'), verts=t.bm.verts); return t


def bud(b, pos, d):       # the claw folded shut, as it sits in its mount
    t = B(); t.lathe([(-.4, .5, 'gun'), (-.1, .62, 'steel_e'), (.15, .6, 'steel'), (.3, .4, 'steel_e')], ax='z', seg=28)
    for k in range(3): u = B(); horn(u, [(0, .42, .1), (0, .7, .65), (0, .52, 1.25), (0, .1, 1.7)], (.62, .4), (.2, .16), 'steel'); horn(u, [(0, .72, .3), (0, .88, .7), (0, .7, 1.2)], (.34, .1), (.2, .07), 'green'); at(t, u, k*120)
    return ori(b, t, pos, d, 30)


def grip(b, pos, d, k=0, load=1, turn=30):       # the claw round an item; it opens along d
    ori(b, flip(claw_(3, 1.22, 2.45, 0 if load else .22)), pos, d, turn); return goods(b, tuple(V(pos)+V(d).normalized()*1.62), k) if load else b


def path(P, n=90):       # evenly spaced places and directions along a smooth way
    Q = [V(p) for p in mixs([tuple(p) for p in P], 24)]; L = [0]; [L.append(L[-1]+(q-p).length) for p, q in zip(Q, Q[1:])]

    def f(s):
        s = max(0, min(L[-1]-1e-5, s)); i = next(j for j in range(len(L)-1) if L[j+1] > s); return Q[i].lerp(Q[i+1], (s-L[i])/(L[i+1]-L[i])), (Q[min(i+2, len(Q)-1)]-Q[max(i-1, 0)]).normalized()
    return f, L[-1], Q


def tent(b, P, kind):       # the tentacle itself
    f, L, Q = path(P); tap = lambda s: 1-.35*s/L

    def beads(step, prof, every=None, alt=None):
        for i in range(int(L/step)+1): s = i*step; p, d = f(s); r = tap(s); t = B(); t.lathe([(a, q*r, m) for a, q, m in (alt if every and i % every == 1 else prof)], ax='z', seg=24); ori(b, t, p, d)
    if kind == 'rib': sweep(b, [tuple(q) for q in Q], .3, 'black', 14); beads(.34, [(-.1, .3, 'gun'), (-.07, .5, 'steel_e'), (.07, .5, 'steel_e'), (.1, .3, 'gun')], 6, [(-.13, .3, 'gun'), (-.1, .58, 'green'), (.1, .58, 'green'), (.13, .3, 'gun')])
    if kind == 'bone': beads(.62, [(-.34, .26, 'gun'), (-.24, .42, 'steel_e'), (-.12, .56, 'steel'), (.12, .56, 'steel_e'), (.2, .44, 'gun'), (.32, .26, 'gun')], 4, [(-.34, .26, 'gun'), (-.24, .42, 'steel_e'), (-.12, .58, 'green'), (.12, .58, 'green_e'), (.2, .44, 'gun'), (.32, .26, 'gun')])
    if kind == 'disc':
        for a in range(3):
            R = []
            for i in range(61): p, d = f(L*i/60); u = d.cross(V((0, 1, .01))).normalized(); w = d.cross(u); c = a*math.tau/3; R.append(tuple(p+(u*C_(c)+w*S1(c))*.3*tap(L*i/60)))
            sweep(b, R, .075, 'copper_e', 8)
        sweep(b, [tuple(q) for q in Q], .13, 'gun', 10); beads(.6, [(-.07, .15, 'gun'), (-.06, .5, 'steel_e'), (.06, .5, 'steel_e'), (.07, .15, 'gun')])
    if kind == 'braid': sweep(b, [tuple(q) for q in Q], .34, 'dark', 20); beads(1.25, [(-.16, .3, 'gun'), (-.14, .46, 'copper_e'), (.14, .46, 'copper_e'), (.16, .3, 'gun')])
    if kind == 'scale': beads(.36, [(-.2, .3, 'gun'), (-.18, .58, 'steel_e'), (-.1, .6, 'steel'), (.34, .4, 'steel_e'), (.36, .2, 'gun')], 5, [(-.2, .3, 'gun'), (-.18, .6, 'green_e'), (-.1, .62, 'green'), (.34, .42, 'green_e'), (.36, .2, 'gun')])
    if kind == 'tele':
        N = 6
        for i in range(N):
            a, z = L*i/N, L*(i+1)/N; r = .62-.07*i; sweep(b, [tuple(f(a+(z-a)*j/8)[0]) for j in range(9)], r, 'steel' if i % 2 else 'steel_e', 22)
            p, d = f(z); t = B(); t.lathe([(-.2, r*.9, 'gun'), (-.18, r*1.16, 'green' if i % 2 else 'steel_e'), (.04, r*1.16, 'steel_e'), (.1, r*.7, 'gun')], ax='z', seg=26); ori(b, t, p, d)
    return b


def socket(b, pos, d, r=1.05, m='steel', lip='steel_e', dep=.55):       # the round mouth a claw is drawn into
    t = B(); t.lathe([(-dep-.3, r*.8, 'gun'), (-.25, r*1.08, m), (.05, r*1.14, lip), (.18, r*1.04, lip), (.16, r*.84, 'gun'), (-dep, r*.74, 'black'), (-dep, .02, 'black')], ax='z', seg=44); return ori(b, t, pos, d)


def axles(b, x, r, w, z, sp=5, xb=1.):       # a cart's two wheels with their struts
    def side(t): at(t, wheel3(r, w, sp), 0, (x, 0, r+.05)); axle(t, .2, x-w, 0, r+.05, .36); fender(t, x, 0, r+.05, r+.26, w*2+.25, 40, 140); [horn(t, [(xb, q*1.0, z), (xb+.05, q*.6, (z+r)/2), (xb, 0, r+.05)], (.3, .55), (.28, .45), 'steel', (1, 0, 0)) for q in (-1, 1)]
    return both(b, side)


Y4 = [(s, q) for q in (1, -1) for s in (-1, 1)]       # the four places of a cart: left front, right front, left back, right back


# Every look: cart(b, st) draws the body and gives its four mounts (place, direction); reach(s) the way a tentacle goes out from its mount
def ten_a(b, st):       # round ports in the flanks
    z = 4.75; cast(b, [(-2.75, z, .7, .6, .6, 2.8), (-2.3, z, 1.25, 1.05, 1.05, 3.6), (0, z, 1.4, 1.2, 1.2, 4), (2.3, z, 1.25, 1.05, 1.05, 3.6), (2.75, z, .7, .6, .6, 2.8)], 4, (-1.9, 1.9), (-2.05, 0, 2.05)); axles(b, 1.75, 1.6, .38, 3.9)
    M_ = [(V((s*1.5, q*1.32, z)), V((s, 0, 0))) for s, q in Y4]; [socket(b, p, d) for p, d in M_]; return M_, 'rib', z


def ten_b(b, st):       # a cluster of cups on top
    z = 4.0; cast(b, [(-2.75, z, 1.7, .5, .6, 4), (-2.4, z, 2.35, .8, .9, 5), (0, z, 2.55, .85, 1.0, 5), (2.4, z, 2.35, .8, .9, 5), (2.75, z, 1.7, .5, .6, 4)], 5, (-9, -8), (-2.1, 2.1)); axles(b, 3.2, 1.85, .36, 3.6, 5, 2.1)
    M_ = [(V((s*1.36, q*1.32, 5.05)), V((0, 0, 1))) for s, q in Y4]; [socket(b, p, d, 1.05, 'green') for p, d in M_]; return M_, 'bone', z


def ten_c(b, st):       # four winches; the claw hangs at the mouth of its winch
    z = 5.3; cast(b, [(-2.75, z, .4, .4, .4, 2.6), (-2.3, z, .62, .62, .6, 3), (2.3, z, .62, .62, .6, 3), (2.75, z, .4, .4, .4, 2.6)], 3, (-.25, .25), (-2.3, 0, 2.3)); axles(b, .72, 1.6, .3, 4.9, 5, .3); M_ = []
    for s, q in Y4:
        c = (s*1.62, q*1.32, z+.25); w = .9; r = .62 if st == 'r' and s < 0 and q > 0 else .95
        b.lathe([(-w, .25, 'gun'), (-w, 1.12, 'steel_e'), (-w+.14, 1.12, 'steel'), (-w+.16, .5, 'gun'), (w-.16, .5, 'gun'), (w-.14, 1.12, 'steel_e'), (w, 1.12, 'steel'), (w+.02, .55, 'green'), (w+.14, .5, 'green'), (w+.16, .15, 'gun')], ax='y', c=c, seg=44)
        N = 5*22; sweep(b, [(c[0]+C_(i*math.tau/22)*r*.8, c[1]-w+.36+(2*w-.72)*i/N, c[2]+S1(i*math.tau/22)*r*.8) for i in range(N+1)], .17, 'copper_e', 8)
        beam(b, (0, c[1], z+.1), (s*.9, c[1], z+.2), .5, .6, 'steel'); p = V((s*2.55, q*1.32, z-.75)); horn(b, [(s*1.7, c[1], z+1.45), (s*2.7, c[1], z+1.0), (s*2.85, c[1], z-.2)], (1.5, .16), (1.3, .16), 'green', (0, 1, 0)); socket(b, p, (0, 0, -1), .8, 'steel', 'steel_e', .4); M_.append((p, V((0, 0, -1))))
    return M_, 'disc', z


def iris(b, p, d, r=1.0):       # a closed shutter of six blades
    t = B(); t.lathe([(-.3, r*1.1, 'gun'), (-.05, r*1.16, 'steel_e'), (.1, r*1.05, 'steel_e'), (.06, r*.98, 'gun'), (.0, r*.96, 'gun')], ax='z', seg=44)
    for k in range(6): a = k*60*D2R; c = a+75*D2R; u = B(); u.hull([(C_(e)*q, S1(e)*q, h) for e, q in ((a, r*.94), (a+30*D2R, r*.94), (a+60*D2R, r*.94), (a+62*D2R, r*.1), (a, r*.1)) for h in (0, .1+.03*(k % 2))], 'steel' if k % 2 else 'steel_e', .03); t.add(u.bm)
    t.lathe([(.05, .16, 'gun'), (.16, .14, 'copper_e'), (.18, .05, 'gun')], ax='z', seg=16); return ori(b, t, p, d)


def cut(b, p, d, w, r=1.0, floor=-.62):       # a real opening in the hull behind a mount, so no plating comes up through it
    M_ = Mx.Translation(V(p)) @ V(d).normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Mx.Scale(w, 4); I = M_.inverted(); P = [V((C_(k*math.tau/16)*r, S1(k*math.tau/16)*r, 0)) for k in range(16)]

    def near(): return [f for f in b.bm.faces if (lambda Q: min(q.z for q in Q) < 1.5 and max(q.z for q in Q) > floor and all(min(q[i] for q in Q) < r and max(q[i] for q in Q) > -r for i in (0, 1)))([I @ v.co for v in f.verts])]
    for c, n in [(q, q) for q in P]+[(V((0, 0, floor)), V((0, 0, 1)))]:
        F = near(); E = {e for f in F for e in f.edges}; bmesh.ops.bisect_plane(b.bm, geom=F+list(E)+list({v for e in E for v in e.verts}), plane_co=M_ @ c, plane_no=(M_.to_3x3() @ n).normalized(), dist=1e-5)
    in_ = lambda q: floor < q.z < 1.5 and math.hypot(q.x, q.y) < r*.995
    bmesh.ops.delete(b.bm, geom=[f for f in near() if in_(I @ f.calc_center_median())], context='FACES'); return b


def ten_d(b, st):       # shutters on the shoulders of a smooth hull: idle claws are gone from sight
    z = 4.4; S = cast(b, [(-2.8, z, .8, .8, .7, 2.3), (-2.35, z, 1.7, 1.45, 1.2, 2.5), (-1, z, 2.1, 1.75, 1.4, 2.6), (1, z, 2.1, 1.75, 1.4, 2.6), (2.35, z, 1.7, 1.45, 1.2, 2.5), (2.8, z, .8, .8, .7, 2.3)], 2.6, (-9, -8), (-2.4, 2.4)); hoop(b, near_(S, 0), .16, .08, 'green'); axles(b, 2.75, 1.85, .36, 3.6, 5, 1.7)
    M_ = [(V((s*1.64, q*1.42, z+1.45)), V((s*.73, q*.1, .68)).normalized()) for s, q in Y4]; [cut(b, p, d, 1.) for p, d in M_]
    for p, d in M_: iris(b, p, d) if st == 'i' else socket(b, p, d, .98, 'steel', 'steel_e', .35)
    return M_, 'braid', z


def ten_e(b, st):       # a cargo box with four wells: claws and cargo sit down inside its walls
    z = 3.4; h = 2.9; b.hull([(sx*(h-.25*k), sy*(h-.25*k), zz) for sx in (-1, 1) for sy in (-1, 1) for zz, k in ((2.9, 1), (3.3, 0), (3.6, 0))], 'steel', .1)
    for s in (-1, 1):
        for A_, B_ in (((s*h, -h, 0), (s*h, h, 0)), ((-h, s*h, 0), (h, s*h, 0))):
            n = V((s, 0, 0)) if A_[0] == B_[0] else V((0, s, 0)); P = [V(A_), V(B_)]; b.hull([p-n*k+V((0, 0, zz)) for p in P for k in (0, .22) for zz in (3.5, 5.3)], 'steel', .06, 'dark', ins=.35, dep=-.05); b.hull([p-n*k+V((0, 0, zz)) for p in P for k in (-.1, .34) for zz in (5.2, 5.5)], 'green', .06)
        [b.box(s*(h-.05)-.24, s*(h-.05)+.24, q*(h-.05)-.24, q*(h-.05)+.24, 3.1, 5.7, 'steel_e', .1) for q in (-1, 1)]
    b.box(-.09, .09, -h+.2, h-.2, 3.5, 5.0, 'gun', .03); b.box(-h+.2, h-.2, -.09, .09, 3.5, 5.0, 'gun', .03); axles(b, 3.5, 1.75, .34, 3.3, 5, 2.5)
    M_ = [(V((s*1.42, q*1.42, 3.95)), V((0, 0, 1))) for s, q in Y4]; [socket(b, p, d, .95, 'dark', 'steel_e', .3) for p, d in M_]; return M_, 'scale', 4.0


def ten_f(b, st):       # flared trumpets that fan out from a slim spine; the telescope folds into its trumpet
    z = 4.5; cast(b, [(-2.75, z, .45, .45, .45, 2.4), (-2.2, z, .8, .8, .75, 2.6), (0, z, .95, .95, .9, 3), (2.2, z, .8, .8, .75, 2.6), (2.75, z, .45, .45, .45, 2.4)], 3, (-9, -8), (-2.2, 2.2)); axles(b, 1.75, 1.6, .34, 4.1, 5, .7); M_ = []
    for s, q in Y4:
        d = V((s*.86, q*.12, .5)).normalized(); o = V((s*.45, q*1.2, z+.2)); t = B(); t.lathe([(0, .55, 'gun'), (.1, .7, 'steel_e'), (.9, .66, 'steel'), (1.3, .74, 'steel'), (1.65, .98, 'green'), (1.9, 1.3, 'green_e'), (1.98, 1.34, 'steel_e'), (1.96, 1.2, 'steel_e'), (1.6, .82, 'gun'), (1.25, .6, 'black'), (1.25, .02, 'black')], ax='z', seg=44); ori(b, t, o, d); M_.append((o+d*1.55, d))
    return M_, 'tele', z


# which tentacles are out in the third picture: cart, place, what the claw does, where (x, y beside the cart's middle, height of the wrist)
OUT = {(0, 0): ('take', (-6.6, 3.4, 2.95)), (0, 1): ('hold', (4.6, 4.4, 8.6)), (1, 0): ('open', (-7.4, .6, 4.6)), (2, 2): ('hold', (-6.4, -1.4, 6.4))}


def mule(look, st):
    b = B(); fn = globals()['ten_'+look.lower()]; W = [(.55, 6.45, 10), (0, 0, 0), (.55, -6.45, -10)]
    for i, (x, y, a) in enumerate(W):
        t = B(); M_, kind, z = fn(t, st)
        for j, (p, d) in enumerate(M_):
            o = OUT.get((i, j)) if st == 'r' else None; k = i*4+j+(i > 0)
            if st == 'i':
                if look != 'D': bud(t, p-d*(.55 if look != 'F' else .3), d)
            elif not o: grip(t, p+d*(.12 if look != 'E' else -.25), d, k)
            else:
                w = V(o[1]); q = p+d*.1; up = max(q.z, w.z)+2.0; H = (w-q); m = q+d*1.5; g = V((0, 0, -1))
                if look in 'C': m = q+V((d.x+math.copysign(.5, w.x), 0, -1.1))
                top = V((q.x+H.x*.62, q.y+H.y*.55, up)); tent(t, [q-d*.3, q+d*.55, m*.6+top*.4+d*.4, top, w+V((-H.x*.02, 0, 1.25)), w], kind); grip(t, w, g, k, o[0] != 'open')
                if o[0] == 'open': goods(t, (w.x, w.y, .95), 0)
        if i == 0: one(t, 2.75, z, .5) if look not in 'E' else one(t, 2.95, 4.3, .5)
        if i == 2: lampb(t, (0, -2.85 if look != 'E' else -3.0, z), (0, -1, 0))
        at(b, t, -a, (x, y, 0))
    zc = {'A': 4.75, 'B': 4.0, 'C': 5.3, 'D': 4.4, 'E': 3.35, 'F': 4.5}[look]
    for q in (-1, 1):       # the couplings between the carts
        pipe(b, [(0, q*2.6, zc), (.03, q*3.2, zc), (.14, q*3.85, zc)], .24, 'steel_e', .3); b.lathe([(zc-.5, .3, 'gun'), (zc-.45, .48, 'steel_e'), (zc+.45, .48, 'steel'), (zc+.5, .3, 'gun')], ax='z', c=(.05, q*3.22, 0), seg=24)
    return b


LOOKS = opt.get('looks', 'A,B,C').split(','); ITEMS = [f'm{q}{s}l' for q in LOOKS for s in opt.get('st', 'ihr')]
for i_ in ITEMS: CON[i_] = (lambda q, s: lambda: shade(part('m', mule(q, s))))(i_[1], i_[2]); RIG[i_] = lambda a, b, t: None
