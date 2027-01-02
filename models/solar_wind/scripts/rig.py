"""The two solar panels of round three as real moving parts, for the videos and later for the game. SG three petals, SH six petals.
The mast stands in the strip (the only place with depth: y -10..0, z 0..10) and reaches the middle with an arm. pose(k, rise, fold, tx, ty): rise 0..1, fold 0 shut..1 open, tx tilt toward the front/back, ty side to side (degrees).
python zt.py -- designs=rig.py extra=rig_film.py out=/folder only=SG part=0 parts=2 [check=1]"""
ONLYR = opt.get('only', 'SG,SH').split(',')
_k = open(os.path.join(BASE, 'looks3.py'), encoding='utf-8').read(); exec(compile(_k.split("\nold(); FN = {}\n")[0], 'looks3_head', 'exec'), globals())
YM = -5.0; RB = 8.4; Z0 = dict(SG=15.7, SH=11.62); RISE = dict(SG=11.5, SH=15.6); TR = lambda v: Mx.Translation(v); RX = lambda a: Mx.Rotation(a, 4, 'X'); RY = lambda a: Mx.Rotation(a, 4, 'Y')


def bowl(k):
    b = body(B(), 0 if k == 'SG' else 2, flare=3.1 if k == 'SG' else 1.8, well=k == 'SH'); z = 12.4 if k == 'SG' else 12.35
    b.hull([(x, y, z+w) for x, y in ((-1.9, 1.6), (1.9, 1.6), (1.9, -5), (-1.9, -5)) for w in (-.1, .12)], 'black', 0) if k == 'SG' else None       # the slot the arm sinks into
    if k == 'SH': b.hull([(x, y, v) for x in (-1.5, 1.5) for y, v in ((-5, 12.5), (-5, 11.2), (.5, 11.2), (.5, 11.25))], 'black', 0)
    b.lathe([(z-.3, 2.3, 'gun'), (z, 3.1, 'steel_e'), (z+.5, 3.0, 'steel'), (z+.7, 2.6, 'steel_e'), (z+.7, 2.2, 'gun')], ax='z', c=(0, YM, 0), seg=44); return b


def tube_(r, L): return B().lathe([(-L, r, 'gun'), (-L+.1, r, 'steel_e'), (-.9, r, 'steel_e'), (-.8, r+.22, 'steel'), (-.1, r+.22, 'steel_e'), (0, r-.25, 'gun')], ax='z', seg=36)


def arm_a():       # fixed swan neck of the three-petal one: 0 = top of the mast
    b = B(); horn(b, [(0, 0, -.6), (0, .3, .9), (0, 2.4, 2.1), (0, 5, 3.2)], (2.7, 2.7), (2.3, 1.6), 'steel', n=28, e=5, k=6); horn(b, [(0, .9, 2.25), (0, 2.8, 3.1), (0, 4.4, 3.75)], (.9, .25), (.7, .25), 'yel', n=14, e=5, k=3)
    b.lathe([(2.3, 1.6, 'gun'), (2.5, 2.0, 'steel_e'), (3.6, 2.0, 'steel'), (3.9, 1.4, 'steel_e')], ax='z', c=(0, 5, 0), seg=36); return b


def arm_b():       # swinging arm of the six-petal one, drawn lying along +y, 5 long
    b = B(); horn(b, [(0, 0, 0), (0, 2.5, 0), (0, 5, 0)], (2.5, .95), (1.7, .9), 'steel', n=24, e=6, k=3); joint_(b, (0, 0, 0), .55, 1.9); joint_(b, (0, 5, 0), .5, 1.15); return b


def hub_a(): R = 9.35; T = [hexv(R, k) for k in (0, 2, 4)]; h = plate_(B(), T, 1.0, ch=.8); tiles(h, T); h.lathe([(-2.1, .9, 'gun'), (-1.9, 1.3, 'steel_e'), (-1.3, 2.9, 'steel_e'), (-.9, 3.3, 'steel')], ax='z', seg=44); return h
def flap():       # one of three, drawn with x along its hinge, y outward
    R = 9.35; A_, C2, X = V((*hexv(R, 0), 0)), V((*hexv(R, 2), 0)), V((*hexv(R, 1), 0)); mid = (A_+C2)/2; Lh, H = (C2-A_).length/2, (X-mid).length; q = plate_(B(), [(-Lh, 0), (Lh, 0), (0, H)], .85)
    for s in (-1, 1): horn(q, [(s*.7, H*.84, -.85), (s*Lh*.52, H*.34, -.95), (s*Lh*.78, H*.12, -.85)], (.9, .35), (.45, .3), 'steel_e', (0, 1, 0), n=14, e=5, k=3)
    horn(q, [(0, H*.16, -.9), (0, H*.62, -.95)], (2.6, .35), (.8, .3), 'yel', n=14, e=5, k=2)
    for x in (-5, 0, 5): q.lathe([(x-.9, .3, 'gun'), (x-.8, .42, 'steel_e'), (x+.8, .42, 'steel_e'), (x+.9, .3, 'gun')], ax='x', c=(0, 0, -.42), seg=18)
    return q
def flapM(k):       # where flap k lies when open
    R = 9.35; A_, C2 = V((*hexv(R, 2*k), 0)), V((*hexv(R, 2*k+2), 0)); mid = (A_+C2)/2; ou = mid.normalized(); al = (C2-A_).normalized(); return Mx(((-al.x, ou.x, 0, mid.x), (-al.y, ou.y, 0, mid.y), (0, 0, 1, 0), (0, 0, 0, 1)))


def sector(k):       # one of six, x along its first seam
    R = RB; g = 1.5; c3 = math.sqrt(3)/2; pt = lambda r, s: (r*(1-.5*s), r*c3*s); q = plate_(B(), [pt(g, 0), pt(R, 0), pt(R, 1), pt(g, 1)], .6, ch=.42); m = 6; rr = [g+.15+(R-.3-g)*i/m for i in range(m+1)]
    for i in range(m):
        for j in range(i+2):
            n = i+2; P4 = [pt(rr[i], j/n), pt(rr[i+1], j/n), pt(rr[i+1], (j+1)/n), pt(rr[i], (j+1)/n)]; ce = [sum(v[a] for v in P4)/4 for a in (0, 1)]; q.hull([(ce[0]+(x-ce[0])*.93, ce[1]+(w-ce[1])*.93, v) for x, w in P4 for v in (-.05, .15)], 'cell' if (i+j) % 2 else 'cell2', .03)
    horn(q, [(*pt(R*.3, .5), -.68), (*pt(R*.93, .5), -.68)], (1.0, .3), (2.6, .3), 'yel' if k % 2 == 0 else 'steel_e', (-.5, c3, 0), n=14, e=5, k=2); q.lathe([(R*.25, .2, 'gun'), (R*.26, .3, 'steel_e'), (R*.94, .3, 'steel_e'), (R*.95, .2, 'gun')], ax='x', c=(0, 0, -.38), seg=12); return q
def hub_b(): return B().lathe([(-1.1, .8, 'gun'), (-.95, 1.25, 'steel_e'), (-.1, 1.4, 'steel'), (.12, 1.35, 'steel_e'), (.25, 1.2, 'yel'), (.35, .9, 'yel_e'), (.4, .05, 'cell')], ax='z', seg=40)
def rod_(L): return B().lathe([(0, .2, 'gun'), (.05, .32, 'steel_e'), (L*.55, .32, 'steel'), (L*.56, .2, 'steel_e'), (L, .2, 'steel_e')], ax='z', seg=16)


def build(k):
    P = PARTS[k]; add = lambda n, b: shade(part(n, b)); add('bowl', bowl(k))
    for i, r in enumerate((2.0, 1.55)): add(f'mast{i}', tube_(r, 8.9 if k == 'SH' else 8.8))
    if k == 'SG': add('arm', arm_a()); add('hub', hub_a()); tl = [flapM(i) for i in range(3)]
    if k == 'SG':
        for i in range(3):
            b = flap(); A_, X, C2 = hexv(9.35, 2*i), hexv(9.35, 2*i+1), hexv(9.35, 2*i+2); tiles(b, [A_, X, C2], tl[i].inverted()); add(f'p{i}', b)
    else:
        add('arm', arm_b()); add('hub', hub_b())
        for i in range(6): add(f'p{i}', sector(i))


def pose(k, rise, fold, tx=0, ty=0):
    P = PARTS[k]; zc = Z0[k]+RISE[k]*rise; S = lambda n, m: setattr(P[n], 'matrix_basis', m)
    if k == 'SG': top = zc-5.1; yc = 0; S('arm', TR((0, YM, top)))
    else:
        a = 46*D2R*min(1, max(0, (rise-.25)/.75)); yc = YM+5*C_(a); top = zc-1.0-5*S1(a)+0; S('arm', TR((0, YM, top)) @ RX(a))
    t0 = Z0[k]-(5.1 if k == 'SG' else 1.0); S('mast1', TR((0, YM, top))); S('mast0', TR((0, YM, t0+(top-t0)*.5-.35)))
    H = TR((0, yc, zc-(0 if k == 'SH' else 1.6))) @ RY(ty*D2R) @ RX(tx*D2R) @ TR((0, 0, 0 if k == 'SH' else 1.6)); S('hub', H)
    if k == 'SG':
        for i in range(3): S(f'p{i}', H @ flapM(i) @ TR((0, 0, .32)) @ RX((1-fold)*math.pi) @ TR((0, 0, -.32)))
        return
    al = 81*D2R*(1-fold); lo, hi = 0., 1.2
    for _ in range(50): be = (lo+hi)/2; lo, hi = (be, hi) if .5*C_(al)*C_(be)+S1(al)*S1(be) < .5 else (lo, be)
    if al < 1e-6: be = 0.
    o = 0; U = [V((C_(al)*C_(i*TAU/3+o), C_(al)*S1(i*TAU/3+o), S1(al))) for i in range(3)]; D_ = [V((C_(be)*C_((i+.5)*TAU/3+o), C_(be)*S1((i+.5)*TAU/3+o), S1(be))) for i in range(3)]
    for i in range(6):
        p, q = (U[i//2], D_[i//2]) if i % 2 == 0 else (D_[i//2], U[(i//2+1) % 3]); n = p.cross(q).normalized(); y = n.cross(p); S(f'p{i}', H @ Mx(((p.x, y.x, n.x, 0), (p.y, y.y, n.y, 0), (p.z, y.z, n.z, 0), (0, 0, 0, 1))))


for i_ in ONLYR: CON[i_] = (lambda k: lambda: build(k))(i_); RIG[i_] = lambda a, b, t: None
