"""The tier 3 ground drones in the game (user's picks, Dec 28: Porter A, Ram B, Mule C, the crab Golem (gol_d), Pilot A, Tinker C, Overseer B; claws: shutters, "Just do D"). Two sets of pictures, fewer sides: looks=T holds Porter, Ram, Mule and what all share, looks=U the Golem, Pilot and Overseer, looks=V the Tinker on its four legs (tnl_b of ladder.py: user, Jan 1, "Option B but lose the decorative arms on the ring"). Built from tier3t.py with the low poly helpers of tier2_game.py.
Pieces: oneb (Porter), twob (Ram), mfront, mcart, mlink (the Mule's first cart, the others, a coupling), gbody, gthigh, gshin (joint at 0, along +y), pbody, tbody, tring (the Tinker's toothed ring, middle at 0), thip, tshin, tfoot (the links of its legs, joint at 0, along +y), tsole (its rubber foot, on the ground at 0), obody;
wheels wpor wmul wpil wove (hub outward along +x); rlink (one tread link, outward +z); shut (a closed shutter, outward +z), blade (one of its six, hinge at 0), hose (.2 m of tentacle along +y). The claws are the Imp's.
<body>far: all of it but the wheels, for far away; <wheel>f their wheels. Joints and mounts are printed as RES T3. Baked by drone_bake.py with designs=tier3_game.py looks=T, then U (mm=FRACTION). whole=por (ram mul gol pil tin ove) st=i gives one put together."""
_g = open(os.path.join(ROOT, 'drone/scripts/tier2_game.py'), encoding='utf-8').read(); exec(compile(_g.split('jou = jou_a')[0], 'tier2_game_load', 'exec'), globals()); _l, _r = _L, _R
_t = open(os.path.join(ROOT, 'drone/scripts/tier3t.py'), encoding='utf-8').read(); exec(compile(_t.split("\nFAMS = opt")[0], 'tier3t_head', 'exec'), globals()); _L, _R = _l, _r; _mix, _ring, _horn3 = mixs, ring, horn
exec(compile('jou = jou_a'+_g.split('jou = jou_a')[1].split('\nsfront = ')[0], 'tier2_game_low', 'exec'), globals()); _wheel = wheel
def arm(b, *a, **k): return b


def ring(b, prof, seg=20, c=(0, 0, 0), ax='z'): return _ring(b, prof, min(seg, 40), c, ax)


def studs(b, P, d, r=.16):
    for p in P: t = B(); t.lathe([(-.05, r, 'steel_e'), (.08, r*.85, 'steel_e'), (.15, .02, 'steel')], ax='z', seg=6); bmesh.ops.transform(t.bm, matrix=Mx.Translation(p) @ V(d).to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); b.add(t.bm)
    return b


def spring(b, p, q, r=.3, n=5, w=.08):
    p, q = V(p), V(q); d = (q-p).normalized(); u = d.orthogonal().normalized(); v = d.cross(u); L = (q-p).length; N = n*7; b.rod(p, q, r*.45, 'steel_e')
    return _sweep(b, [tuple(p+d*L*(.12+.76*i/N)+(u*C_(i*math.tau/7)+v*S1(i*math.tau/7))*r) for i in range(N+1)], w, 'copper_e', 4)


def slab(b, y0, y1, z, w, h, e=8, green=None):
    S = [(y0, z, w*.93, h*.6, h*.6, e), (y0+.4, z, w, h, h, e), (y1-.4, z, w, h, h, e), (y1, z, w*.93, h*.6, h*.6, e)]; skin(b, [sec(q, 0, 32) for q in S], lambda j, i: 'gun' if 205 < (i+.5)*11.25 < 335 else 'steel'); return S


TR = {}


def tread(b, x, C, w, n, rollers=()):       # the frame and wheels; the links only in the far version
    O, H = loop(C, n); TR[round(C[0][0]+C[1][0], 1)] = [[round(c/10, 4) for c in p] for p in O]; cy = sum(p[0] for p in H)/len(H); cz = sum(p[1] for p in H)/len(H); H = H[::max(1, len(H)//18)]; I = lambda k: [(cy+(p[0]-cy)*(1-k/max(1, math.hypot(p[0]-cy, p[1]-cz))), cz+(p[1]-cz)*(1-k/max(1, math.hypot(p[0]-cy, p[1]-cz)))) for p in H]
    skin(b, [[(x+u, *p) for p in I(k)] for u, k in ((-w*.8, .16), (w*.55, .16), (w*.7, .24), (w*.7, .42), (w*.55, .5))], 'steel')
    if FAR: skin(b, [[(x+u, *p) for p in I(k)] for u, k in ((-w, 0), (-w, -.22), (w, -.22), (w, 0), (-w, 0))], 'gun', False)
    for y, z, r in C: _L(b, [(-w*.8, r*.5, 'steel_e'), (-w*.78, r*.9, 'steel'), (w*.82, r*.9, 'steel_e'), (w*.86, r*.62, 'steel'), (w*.98, r*.5, 'green'), (w*1.12, r*.3, 'green_e'), (w*1.14, r*.1, 'gun')], ax='x', c=(x, y, z), seg=18)
    for y, z, r in rollers: _L(b, [(-w*.7, .2, 'gun'), (-w*.68, r, 'steel_e'), (w*.86, r, 'steel'), (w*.95, r*.25, 'gun')], ax='x', c=(x, y, z), seg=12)
    return b


# ---------- mounts ----------
SK = [(-1.3, .8, 'gun'), (-1.1, .98, 'steel'), (-.2, 1.1, 'steel')]
def socket(b, pos, d, r=1.05, m='steel', lip='steel_e', dep=.55, skirt=0):
    t = B(); skirt and _L(t, SK, seg=20, ax='z'); _L(t, [(-dep-.3, r*.8, 'gun'), (-.25, r*1.08, m), (.05, r*1.14, lip), (.18, r*1.04, lip), (.16, r*.84, 'gun'), (-dep, r*.74, 'black'), (-dep, .02, 'black')], ax='z', seg=20); return ori(b, t, pos, d)


def blade(n=1):       # drawn with the shutter's middle at 0, as the first of six
    a = 0; r = .96; u = B(); q = lambda k: 0; P = [(C_(e*D2R)*k, S1(e*D2R)*k) for e, k in ((0, r*.9), (30, r*.9), (60, r*.9), (62, r*.1), (0, r*.1))]; u.hull([(*p, h) for p in P for h in (0, .1)], 'steel', 0); return u


def shut():
    b = B()
    for k in range(6): u = B(); P = [(C_(e*D2R)*q, S1(e*D2R)*q) for e, q in ((0, .864), (30, .864), (60, .864), (62, .096), (0, .096))]; u.hull([(*p, h) for p in P for h in (0, .1+.03*(k % 2))], 'steel' if k % 2 else 'steel_e', 0); at(b, u, k*60)
    return _L(b, [(.05, .16, 'gun'), (.16, .14, 'copper_e'), (.18, .05, 'gun')], ax='z', seg=8)


def hose(n=10):       # a length of tentacle, 2 dm along +y
    b = B(); _L(b, [(-.06, .34, 'dark'), (.86, .34, 'dark'), (.88, .44, 'copper_e'), (1.12, .44, 'copper_e'), (1.14, .34, 'dark'), (2.06, .34, 'dark')], ax='y', seg=n); return b


def mouths(b, L): [socket(b, (0, 0, 0), (0, 0, 1)) for _ in ()]; [cut(b, p, d, w) for p, d, w, _ in L]; [put_o(b, p, d, w) for p, d, w, _ in L]; return b


def put_o(b, p, d, w):
    t = B(); socket(t, (0, 0, 0), (0, 0, 1), .98, 'steel', 'steel_e', .35, 1); bmesh.ops.transform(t.bm, matrix=OM(p, d, w), verts=t.bm.verts); return b.add(t.bm)


def OM(p, d, w): return Mx.Translation(V(p)) @ V(d).normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Mx.Scale(w, 4)


# ---------- the Mule's carts ----------
def cart(i):
    b = B(); M_, _, z = ten_d(b, 'h'); MT['mul'] = [(tuple(p), tuple(d), 1., None) for p, d in M_]
    if i == 0: one(b, 2.75, z, .5, n=4)
    else: lampb(b, (0, -2.85, z), (0, -1, 0))
    return b


def mlink(): b = B(); pipe(b, [(0, -1.3, 0), (0, 0, 0), (0, 1.3, 0)], .24, 'steel_e', .3); return _L(b, [(-.5, .3, 'gun'), (-.45, .48, 'steel_e'), (.45, .48, 'steel'), (.5, .3, 'gun')], ax='z', seg=12)


# ---------- the Golem: a crab. Its hip barrels belong to the body; a thigh and a bowed shin with its tip move ----------
GL1, GL2 = 3.4, 9.15       # hip to knee, knee to the point of the foot
BOWL = [(3.2, .5), (3.25, 1.7), (3.55, 2.9), (4.15, 4.0), (5.0, 4.85), (6.0, 5.4), (7.0, 5.62), (7.4, 5.64)]


def crabhull(b):
    return _L(b, [(z, r, 'gun' if z < 3.5 else 'steel') for z, r in mixs(BOWL, 1 if FAR else 2)[1:]]+[(7.42, 5.8, 'steel_e'), (7.8, 5.9, 'steel_e'), (7.92, 5.78, 'green'), (7.98, 5.3, 'steel_e'), (7.84, 5.2, 'dark'), (7.84, .5, 'dark')], ax='z', seg=22 if FAR else 44)


def crableg(b, h, f):       # only the barrel
    H, A = polar(h, 4.6, 5.9), polar(h, 6.25, 6.1); L = (A-H).length; t = B(); _L(t, [(0, 1.15, 'gun'), (.5, 1.2, 'steel_e'), (.75, 1.2, 'steel'), (.95, .92, 'gun'), (L-.35, .88, 'steel'), (L, .8, 'steel_e')], ax='z', seg=16); return ori(b, t, H, A-H)


def gthigh():       # from the hip along +y, its back +z
    L = GL1; b = B(); s = (1, 0, 0); horn(b, [(0, 0, -.1), (0, L/2, .42), (0, L, 0)], (1.6, 1.8), (1.15, 1.35), 'steel', s); horn(b, [(0, L*.16, 1.1), (0, L/2, 1.33), (0, L*.86, .86)], (1.15, .18), (.85, .14), 'green', s); b.rod((0, L*.1, -.95), (0, L*.62, -.62), .17, 'copper_e'); b.rod((0, L*.02, -1.0), (0, L*.36, -.8), .27, 'gun')
    joint_(b, (0, 0, 0), 1.05, .95); return joint_(b, (0, L, 0), .95, .88)


def gshin():       # from the knee to the point of its foot, its outer side +z
    L = GL2; N = (0, 6.42, .86); b = B(); s = (1, 0, 0); horn(b, [(0, 0, 0), (0, 1.45, .8), (0, 3.25, 1.3), N], (1.35, 1.7), (.95, 1.05), 'steel', s); horn(b, [(0, .75, 1.22), (0, 3.3, 2.04), (0, 5.5, 1.62)], (.42, .34), (.24, .2), 'steel_e', s)
    horn(b, [(0, 6.3, .87), (0, 7.7, .6), (0, L, 0)], (.92, 1.1), (.2, .2), 'gun', s); horn(b, [(0, 6.35, 1.22), (0, 7.55, .95), (0, 8.6, .4)], (.5, .2), (.18, .12), 'steel_e', s); return joint_(b, N, .62, .62)


def knee(a, f):       # where the knee is for a hip at a and a foot at f
    d = f-a; D = max(GL2-GL1+.01, d.length); u = d.normalized(); q = V((d.x, d.y, 0)).normalized(); n = (V((0, 0, 1))-u*u.z).normalized() if abs(u.z) < .999 else q; n = n if n.dot(q) > 0 or n.z > 0 else -n; c = (GL1**2-GL2**2+D*D)/2/D; return a+u*c+n*math.sqrt(max(0, GL1**2-c*c))


def span(b, t, p, q, L, side):       # a link of length L laid from p to q
    p, q = V(p), V(q); y = (q-p).normalized(); x = V(side); x = (x-y*x.dot(y)).normalized(); z = x.cross(y); M_ = Mx((x, y*(q-p).length/L, z)).transposed().to_4x4(); M_.translation = p; bmesh.ops.transform(t.bm, matrix=M_, verts=t.bm.verts); return b.add(t.bm)


def legs(b):
    for h, f in CLEG:
        for s in (1, -1): a, p = polar(s*h, 6.25, 6.1), polar(s*f, 8.55, 0); k = knee(a, p); side = V((0, 0, 1)).cross(p-a).normalized(); span(b, gthigh(), a, k, GL1, -side); span(b, gshin(), k, p, GL2, -side)
    return b


# ---------- the Tinker: a harvestman, its body low between four long legs ----------
MT['tin'] = pairs(((1.27, 2.33, 2.82), (.48, .87, .12), .74, None))
TNA = (30, 150, 232, 308); TNP = [V((2.6, 0, 3.1)), V((4.6, 0, 8.6)), V((6.9, 0, 4.1)), V((7.3, 0, .45))]; TNL = [(q-p).length for p, q in zip(TNP, TNP[1:])]       # hip, knee, ankle, sole


def tbody():
    b = B(); _L(b, [(1.6, .8, 'gun'), (1.7, 1.8, 'gun'), (2.3, 2.6, 'steel_e'), (2.5, 2.75, 'steel'), (3.4, 2.75, 'steel_e'), (3.5, 2.55, 'green'), (3.7, 2.3, 'steel_e'), (3.75, 1, 'gun')], ax='z', seg=30); b.hull([(x, y, 4.85+z) for x, z in ngon_(1.35, 4) for y in (3.9, 4.25)], 'steel_e', .05); [eye_s(b, (x, 4.27, 4.85+z), (0, 1, 0), ngon_(.44, 4), .1) for x, z in ngon_(.72, 4)]; deck(b, 0, 4.1, SM); lampb(b, (0, -2.75, 2.95), (0, -1, 0))
    for a in (90, 210, 330): t = B(); horn(t, [(2.45, 0, 3.4), (3.5, 0, 4.5), (3.75, 0, 6.0), (3.7, 0, 6.6)], (.7, .4), (.5, .35), 'steel', (0, 1, 0)); _L(t, [(6.3, .3, 'gun'), (6.35, .42, 'copper_e'), (7.15, .42, 'copper_e'), (7.2, .2, 'gun')], ax='z', c=(3.82, 0, 0), seg=12); at(b, t, a)
    return b


def tlink(i):       # one link along +y, its outer side +z
    L = TNL[i]; w, w2 = ((.72, .56), (.56, .42), (.42, .42))[i]; b = B(); s = (1, 0, 0); horn(b, [(0, 0, 0), (0, L/2, .12*w), (0, L, 0)], (w, 1.2*w), (w2*.85, w2*.95), 'steel', s); joint_(b, (0, 0, 0), .78*w, .68*w)
    if i < 2: horn(b, [(0, L*.18, .6*w), (0, L/2, .78*w), (0, L*.8, .5*w2)], (.75*w, .15), (.6*w2, .12), 'green', s)
    if i == 0: b.rod((0, L*.2, -.62*w), (0, L*.6, -.6*w), .2*w, 'gun'); b.rod((0, L*.55, -.6*w), (0, L*.9, -.42*w2), .12*w, 'copper_e')
    return b


def tsole(): return _L(B(), [(0, .53, 'black'), (.16, .59, 'black'), (.34, .58, 'steel_e'), (.44, .45, 'steel'), (.55, .22, 'steel_e'), (.6, .1, 'gun')], ax='z', seg=16)


def tlegs(b):
    for a in TNA:
        t = B(); [span(t, tlink(i), TNP[i], TNP[i+1], TNL[i], (0, -1, 0)) for i in range(3)]; put(t, tsole(), 1, (7.3, 0, 0)); at(b, t, a)
    return b


def tring():
    b = B(); R = 3.15; ring(b, [(-.28, R-.35, 'steel'), (-.28, R, 'steel_e'), (-.18, R+.12, 'steel_e'), (.18, R+.12, 'steel_e'), (.28, R, 'steel_e'), (.28, R-.35, 'steel')], 40)
    for k in range(40): put(b, B().hull([(s*w, y, z) for s in (-1, 1) for y, w in ((R+.08, .17), (R+.34, .1)) for z in (-.2, .2)], 'steel_e', 0), 1, (0, 0, 0), k*9)
    return b


# ---------- wheels: name, radius, half width, hub ----------
WH = dict(wpor=(2.05, .72, 5), wmul=(1.85, .36, 5), wpil=(1.85, 1.0, 6), wove=(1.7, .5, 5))
PL = dict(por=('wpor', [(3.35, y, 2.1) for y in (4.3, -4.1)]), mul=('wmul', [(2.75, 0, 1.9)]), pil=('wpil', [(3.8, y, 1.9) for y in (5.4, -5.4)]), ove=('wove', [(4.85, y, 1.75) for y in (6.0, -6.0)]))
BODY = dict(oneb=lambda: mouths(por_a(0), MT['por']), twob=lambda: mouths(ram_b(0), MT['ram']), mfront=lambda: cart(0), mcart=lambda: cart(1), gbody=lambda: mouths(gol_d(0), MT['gol']), pbody=lambda: mouths(pil_a(0), MT['pil']), tbody=lambda: mouths(tbody(), MT['tin']), obody=lambda: mouths(ove_b(0), MT['ove']))
KEY = dict(por='oneb', ram='twob', mul='mfront', gol='gbody', pil='pbody', tin='tbody', ove='obody')


def closed(b, L):
    for p, d, w, _ in L: t = shut(); bmesh.ops.transform(t.bm, matrix=OM(p, d, w), verts=t.bm.verts); b.add(t.bm)
    return b


def far(k):
    global FAR
    FAR = 1; b = closed(BODY[k](), MT[next((q for q, v in KEY.items() if v == k), 'mul')]); FAR = 0
    if k == 'gbody': legs(b)
    if k == 'tbody': at(b, tring(), 0, (0, 0, 6.8)); tlegs(b)
    return b


def low(b, p, d, w, st, k, o):       # a mount's moving parts, as the game draws them
    if st == 'i': return closed(b, [(p, d, w, 0)])
    def claw(t): at(t, iclaw(), 0); [at(t, at(B(), ifing(), 0, FH), 60+j*120) for j in range(3)]; return goods(t, (0, 0, -1.6), k)
    if st == 'h' or not o: t = claw(B()); u = B(); put(u, t, .94, (0, 0, 0)); bmesh.ops.transform(u.bm, matrix=OM(p, d, w) @ Mx.Translation((0, 0, .12)) @ Mx.Rotation(math.pi, 4, 'X') @ Mx.Rotation(30*D2R, 4, 'Z'), verts=u.bm.verts); return b.add(u.bm)
    p, d, e = V(p), V(d).normalized(), V(o); r = (e-p).length; A = [p-d*.3, p+d*r*.55, e+V((0, 0, r*.62)), e]; Q = [sum((c*k_ for c, k_ in zip(A, ((1-q)**3, 3*q*(1-q)**2, 3*q*q*(1-q), q**3))), V((0, 0, 0))) for q in (i/8 for i in range(9))]
    for a, c in zip(Q, Q[1:]): t = hose(); g = B(); put(g, t, w, (0, 0, 0)); span(b, g, a, c, 2*w, (1, 0, 0) if abs((c-a).normalized().x) < .9 else (0, 1, 0))
    return put(b, claw(B()), .94*w, e)


def whole(n, st):
    if n == 'mul':
        b = B()
        for i, (x, y, a) in enumerate([(.55, 6.45, 10), (0, 0, 0), (.55, -6.45, -10)]):
            t = cart(min(i, 1)); [at(t, _wheel(1.85, .36, 5), 90-90*s, (s*2.75, 0, 1.9)) for s in (1, -1)]
            for j, (p, d, w, _) in enumerate(MT['mul']): o = OUT.get((i, j)) if st == 'r' else None; low(t, p, d, w, st, i*4+j, o and o[1])
            if i == 2: antenna(t, 'mul')
            at(b, t, -a, (x, y, 0))
        [at(b, mlink(), -q*5, (.05, q*3.22, 4.4)) for q in (1, -1)]; return b
    b = BODY[KEY[n]]()
    if n in PL: q, L = PL[n]; [at(b, _wheel(*WH[q]), 90-90*s, (s*x, y, z)) for x, y, z in L for s in (1, -1)]
    if n == 'gol': legs(b)
    if n == 'tin': at(b, tring(), 0, (0, 0, 6.8)); tlegs(b)
    if n == 'ram':
        for O in TR.values():
            for i, (y, z) in enumerate(O): u, v = O[i-1], O[(i+1) % len(O)]; [put(b, plink(), 1, (0, 0, 0)) if 0 else at(b, slim(plink()), math.degrees(math.atan2(-(v[1]-u[1]), -(v[0]-u[0]))), (s*3.55, y*10, z*10), 'X') for s in (1, -1)]
    if st != 'n': [low(b, p, d, w, st, k, o) for k, (p, d, w, o) in enumerate(MT[n])]
    return b


def slim(t): bmesh.ops.transform(t.bm, matrix=Mx.Diagonal((.95, 1, 1, 1)), verts=t.bm.verts); return t


# ---------- the antenna on every drone's back (user, Jan 2): flexible, its tip lit green in the network, yellow on battery, red when dead ----------
for n_, c_ in dict(ok='#12e028', low='#ffa000', dead='#ff1408').items():
    if 'tip_'+n_ not in M: M['tip_'+n_] = plain('tip_'+n_, c_, 0, .4, 1.6); ML.append('tip_'+n_); MI['tip_'+n_] = len(ML)-1
ANT = dict(dw=(1.5, -3.0), pg=(-1.9, -4.15), im=(.95, -1.9), jy=(0, -1.0), sa=(.55, -4.2), por=(1.25, -5.35), ram=(1.0, -5.6), mul=(0, -2.3), gol=(1.6, -5.0), pil=(.0, -3.2), tin=(-3.3, -1.9), ove=(1.0, -4.35))       # right, forward; its height is what it stands on
def antfoot(): b = B(); _L(b, [(-.35, .34, 'gun'), (.02, .36, 'steel_e'), (.14, .36, 'steel'), (.2, .24, 'steel_e'), (.22, .15, 'gun')], ax='z', seg=16); return _L(b, [(z/10, .19 if i % 2 else .13, 'copper_e') for i, z in enumerate(range(2, 9))], ax='z', seg=14)
def antw(): return B().lathe([(0, .1, 'black'), (1, .1, 'black')], ax='y', seg=8)       # a length of the whip, 1 dm along +y; the game strings them together, thinner towards the tip
def anttip(m='tip_ok'): return _L(B(), [(-.1, .07, 'gun'), (0, .16, 'steel_e'), (.07, .2, m), (.24, .23, m), (.4, .19, m), (.5, .08, m), (.52, .01, m)], ax='z', seg=16)
def antat(b, k):
    from mathutils.bvhtree import BVHTree
    x, y = ANT[k]; h = BVHTree.FromBMesh(b.bm).ray_cast(V((x, y, 30)), V((0, 0, -1)))[0]; print('RES ANT', k, [round(c/10, 4) for c in h]); return h
def antenna(b, k, st=None):
    p = antat(b, k); st = st or opt.get('tip', 'ok'); t = antfoot(); P = [(0, 0, .6), (0, -.12, 1.7), (0, -.45, 2.8), (0, -1.05, 3.7)]; horn(t, P, (.16, .16), (.08, .08), 'black', (1, 0, 0)); u = anttip('tip_'+st); bmesh.ops.transform(u.bm, matrix=Mx.Translation(P[-1]) @ Mx.Rotation(33*D2R, 4, 'X'), verts=u.bm.verts); t.add(u.bm)
    bmesh.ops.transform(t.bm, matrix=Mx.Translation(p), verts=t.bm.verts); return b.add(t.bm)


LOOKS = [opt.get('looks', 'T')]; W_ = opt.get('whole')
if W_: ITEMS = [n+q for n in W_.split(',') for q in opt.get('st', 'i')]; [(CON.__setitem__(i, (lambda n, q: lambda: shade(part('m', whole(n, q) if n == 'mul' else antenna(whole(n, q), n))))(i[:3], i[3])), RIG.__setitem__(i, lambda a, b, t: None)) for i in ITEMS]
else:
    FN_ = dict(BODY, mlink=mlink, gthigh=gthigh, gshin=gshin, tring=tring, thip=lambda: tlink(0), tshin=lambda: tlink(1), tfoot=lambda: tlink(2), tsole=tsole, rlink=lambda: slim(plink()), shut=shut, blade=blade, hose=hose, **{k: (lambda a: lambda: _wheel(*a, 26, 16))(a) for k, a in WH.items()}, **{k+'f': (lambda a: lambda: _wheel(*a, 12, 0))(a) for k, a in WH.items()})
    FF = [k+'far' for k in BODY]; SET_T = 'oneb twob mfront mcart mlink rlink shut blade hose wpor wmul wporf wmulf onebfar twobfar mfrontfar mcartfar'.split(); SET_V = 'tbody tring thip tshin tfoot tsole tbodyfar'.split(); ITEMS = [k for k in [*FN_, *FF] if ('T' if k in SET_T else 'V' if k in SET_V else 'U') == LOOKS[0]]; FN_ = {k: f for k, f in FN_.items() if k in ITEMS}; FF = [k for k in FF if k in ITEMS]
    for i_ in ITEMS: RIG[i_] = lambda a, b, t: None
    for i_ in FN_: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN_[i_])
    for i_ in FF: CON[i_] = (lambda q: lambda: thin(shade(part('m', far(q))), .2))(i_[:-3])
    cart(0); BODY['twob'](); print('RES T3', dict(mt={k: [[[round(c/10, 4) for c in p], [round(c, 3) for c in V(d).normalized()], w] for p, d, w, _ in v] for k, v in MT.items()}, tr=TR))
