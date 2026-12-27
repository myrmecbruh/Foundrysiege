"""The tier 2 drones in the game (user's picks, Dec 27): Salamander = look C of the second round (tier2b.py), Journeyman = A (tier2.py), Pig = A of the second round. One set of pictures for all three, fewer sides.
Pieces: sbody, jbody, pbody (chassis with the round shoulders and clamp decks); sfront (front wheel, middle at 0), srear and jwheel (hub outward along +x); plink (one tread link, outward +z, 1.0 half wide); alow, atop (the two links of every arm: joint at 0, 2 dm long along +y, the back up +z; the game stretches them); the Imp's claw hangs on them.
sfar, jfar, pfar: all of it but the wheels, in rest, for far away; sfrontf, srearf, jwheelf their wheels.
The rest poses of the arms are printed as RES ARMS. Baked by drone_bake.py with designs=tier2_game.py looks=S. whole=s, j or p gives one of them put together."""
_i = open(os.path.join(ROOT, 'drone/scripts/imp_game.py'), encoding='utf-8').read(); exec(compile(_i.split("LOOKS = ['I']")[0], 'imp_game_head', 'exec'), globals()); _l, _r = _L, _R
_t = open(os.path.join(ROOT, 'drone/scripts/tier2b.py'), encoding='utf-8').read(); exec(compile(_t.split('\nFAM = opt')[0], 'tier2b_head', 'exec'), globals()); _L, _R = _l, _r
jou = jou_a; REST = []; FAR = 0; _hull, _horn, _sweep, _bend = B.hull, horn, sweep, bend

# the same helpers with fewer sides; wheels and arms are pieces of their own, so inside a body they draw nothing
B.lathe = lambda s, prof, m='steel', seg=8, **k: _L(s, prof, m, 6 if seg <= 6 else 8 if max(p[1] for p in prof) < .35 else 12 if max(p[1] for p in prof) < .75 else 18, **k)
B.rod = lambda s, p, q, r, m='steel', seg=8, r2=None: _R(s, p, q, r, m, 8, r2)
B.hull = lambda s, pts, m='steel', bev=.12, *a, **k: _hull(s, pts, m, bev if bev > .08 else 0, *a, **k)
def horn(b, P, z0, z1, m='steel', side=(1, 0, 0), n=8, e=3.2, k=2): return _horn(b, P, z0, z1, m, side, min(n, 8), e, min(k, 2))
def sweep(b, P, r, m='copper', seg=6): return _sweep(b, P, r, m, 6)
def bend(P, rad, n=2): return _bend(P, rad, 2)
def hoop(b, s, w, h, m='steel_e'): return skin(b, [sec((s[0]+d,)+s[1:], o, 24) for d, o in ((-w, -.1), (-w*.8, h), (w*.8, h), (w, -.1))], m, False)
def wheel3(r, w, sp=5): return B()
def arm(b, P, a, load, k=0, w=1., f=3): REST.append([[round(c, 3) for c in p] for p in P]+[a, w]); return b
def slot(b, y, z, kind, load, r=1.75): t = B(); deck_(t, 0, 0, 3.1); return put(b, t, r/3.1, (0, y, z))


def shell_(b, S, green, m='steel', k=2):
    S = mixs(S, 2); n = 24; y0, y1 = green; R = [sec(s, 0, n) for s in S]
    def mat(j, i): a = (i+.5)*360/n; y = (S[j][0]+S[min(j+1, len(S)-1)][0])/2; return 'gun' if 205 < a < 335 else 'green' if y0 < y < y1 and 48 < a < 132 else m
    return skin(b, R, mat), S


def fender(b, x, y, z, r, w, a0=35, a1=150, m='green'): return _horn(b, [(x, y+C_(a*D2R)*r, z+S1(a*D2R)*r) for a in [a0+(a1-a0)*i/4 for i in range(5)]], (w, .16), (w, .16), m, n=8, k=3)


def links(ya, yb, r, zc, n):
    per = 2*(yb-ya)+math.tau*r
    for k in range(n):
        d = per*k/n
        if d < yb-ya: yield ya+d, zc-r, 180
        elif d < yb-ya+math.pi*r: q = (d-(yb-ya))/r; yield yb+S1(q)*r, zc-C_(q)*r, 180+q/D2R
        elif d < 2*(yb-ya)+math.pi*r: yield yb-(d-(yb-ya)-math.pi*r), zc+r, 0
        else: q = (d-2*(yb-ya)-math.pi*r)/r; yield ya-S1(q)*r, zc+C_(q)*r, q/D2R


def plink():
    b = B(); w = 1.0; b.hull([(s*w, u, z) for s in (-1, 1) for u in (-.23, .23) for z in (-.02, .12)], 'gun', 0)
    return b.hull([(s*x, u, z) for s in (-1, 1) for x, u, z in ((w*.96, -.12, .1), (w*.96, .12, .1), (w*.9, -.06, .25), (w*.9, .06, .25))], 'black', 0)


def track(b, x, ya, yb, r, w, n=30, zc=None):       # the wheels of a tread; the links only in the far version
    zc = r+.22 if zc is None else zc
    for y in (ya, yb): _L(b, [(-w*.8, r*.5, 'steel_e'), (-w*.78, r*.92, 'steel'), (w*.78, r*.92, 'steel_e'), (w*.8, r*.62, 'steel'), (w*.95, r*.5, 'green'), (w*1.1, r*.3, 'green_e'), (w*1.12, r*.1, 'gun')], ax='x', c=(x, y, zc), seg=20)
    m = max(1, round((yb-ya)/1.5)-1)
    for k in range(m): _L(b, [(-w*.7, .2, 'gun'), (-w*.68, r*.42, 'steel_e'), (w*.86, r*.42, 'steel'), (w*.9, r*.2, 'gun')], ax='x', c=(x, ya+(yb-ya)*(k+1)/(m+1), zc-r*.52), seg=12)
    if FAR:
        P = [(p[0], p[1]) for p in links(ya, yb, r, zc, 26)]; cy, cz = (ya+yb)/2, zc; g = lambda h: [(y+(y-max(ya, min(yb, y)))*h/r, z+(z-cz)*h/r) for y, z in P]
        R = [[(x+u, y, z) for y, z in g(h)] for u, h in ((-w, -.05), (-w, .16), (w, .16), (w, -.05))]; skin(b, R+[R[0]], 'gun', False)
    return b


def wheel(r, w, sp, n=26, tread=16, cap=None, both_=0):       # a tyre with a spoked (5) or a dished hub (6), outward along +x
    k_ = .72 if sp == 5 else .62; b = B(); t = bmesh.new(); prof = [(-w, r*k_, 'gun'), (-w, r*.89, 'black'), (-w*.7, r, 'black'), (w*.7, r, 'black'), (w, r*.89, 'black'), (w, r*k_, 'gun'), (w*.55, r*(k_-.04), 'steel_e'), (-w*.55, r*(k_-.04), 'steel_e')]
    R = [[t.verts.new((a, q_*C_(q), q_*S1(q))) for q in ((k+.5)*math.tau/n for k in range(n))] for a, q_, _ in prof]
    for j in range(8):
        for i in range(n): t.faces.new((R[j][i], R[j][(i+1) % n], R[(j+1) % 8][(i+1) % n], R[(j+1) % 8][i])).material_index = MI[prof[j][2]]
    bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t)
    for k in range(tread): t = B(); t.hull([(x, u, z) for x, u in ((-w*.98, -.24), (-w*.98, .08), (0, .24), (0, -.08), (w*.98, -.24), (w*.98, .08)) for z in (r*.95, r*1.045)], 'gun', 0); at(b, t, k*360/tread, ax='X')
    if sp == 5:
        for k in range(5): t = B(); _horn(t, [(0, .1, .35), (.05, .32, r*.38), (0, .12, r*.7)], (.3, .55), (.26, .42), 'steel', (1, 0, 0), 8 if tread else 4, 3.2, 2 if tread else 1); at(b, t, k*72, ax='X')
        if not both_: _L(b, [(-w*.9, .4, 'steel_e'), (w*.7, .62, 'steel'), (w*1.15, .5, 'green'), (w*1.3, .3, 'green_e'), (w*1.35, .12, 'gun')], 'steel', 14 if tread else 8, ax='x')
    else:
        _L(b, [(-w*.6, r*.6, 'gun'), (w*.35, r*.6, 'steel_e'), (w*.45, r*.52, 'steel'), (w*.1, r*.4, 'steel'), (w*.2, r*.26, 'steel_e'), (w*.95, r*.24, 'green'), (w*1.1, r*.16, 'green_e'), (w*1.12, r*.06, 'gun')], 'steel', 22 if tread else 10, ax='x')
        if tread: [_L(b, [(w*.2, r*.05, 'steel_e'), (w*.42, r*.05, 'steel_e'), (w*.46, r*.03, 'gun')], 'steel', 6, ax='x', c=(0, C_(k*math.tau/6)*r*.4, S1(k*math.tau/6)*r*.4)) for k in range(6)]
    if cap:       # a small dished disc on the hub
        x, q = cap
        for s in ((1, -1) if both_ else (1,)): _L(b, [(s*(x-.2), q*.5, 'gun'), (s*x, q, 'steel_e'), (s*(x+.08), q*.86, 'steel'), (s*(x+.05), q*.45, 'steel_e'), (s*(x+.28), q*.4, 'green'), (s*(x+.33), q*.2, 'gun')], 'steel', 16 if tread else 8, ax='x')
    return b


sfront = lambda n=26, tr=16: wheel(1.9, .5, 5, n, tr, (.5, .7), 1)
srear = lambda n=28, tr=18: wheel(2.5, .95, 5, n, tr, (1.0, .95))
jwheel = lambda n=22, tr=14: wheel(1.35, .55, 6, n, tr)


def alink(i):       # one link of an arm, 2 dm long along +y, its back up
    b = B(); L = 2.; v = 1-.12*i; horn(b, [(0, 0, 0), (0, L/2, .14), (0, L, 0)], (.7*v, .8*v), (.58*v, .62*v), 'steel'); horn(b, [(0, L*.2, .42*v), (0, L/2, .55*v), (0, L*.8, .35*v)], (.44*v, .13), (.38*v, .1), 'green')
    for s in (-1, 1): horn(b, [(s*.42*v, L*.04, -.16), (s*.44*v, L/2, -.42*v), (s*.36*v, L*.96, -.12)], (.14, .14), (.14, .14), 'copper' if s > 0 else 'black', n=6, e=2)
    ijoint(b, (0, 0, 0), .56-.05*i, .5-.04*i); return ijoint(b, (0, L, 0), .46, .42) if i else b


def lay(b, i, p, q, w):       # alink(i) from p to q, its back up
    p, q = V(p), V(q); d = q-p; L = d.length; y = d.normalized(); x = y.cross(V((0, 0, 1))).normalized(); z = x.cross(y); t = alink(i); M_ = Mx((x*w, y*L/2, z*w)).transposed().to_4x4(); M_.translation = p; bmesh.ops.transform(t.bm, matrix=M_, verts=t.bm.verts); return b.add(t.bm)


WD = .8       # the wrist hangs this far below the last joint
def arms(b, A):
    for *P, a, w in A:
        lay(b, 0, P[0], P[1], w); lay(b, 1, P[1], P[2], w); q = V(P[2]); c = B(); at(c, iclaw(), 0); [at(c, at(B(), ifing(), 0, FH), 60+k*120) for k in range(3)]; bmesh.ops.transform(c.bm, matrix=Mx.Translation((0, .35, -.85)), verts=c.bm.verts); put(b, c, .94, tuple(q), a)
    return b


def body(f): REST.clear(); return f(0)
ALL = {}
for k_, f_ in (('s', sal_c), ('j', jou), ('p', pig_a)): body(f_); ALL[k_] = [list(r) for r in REST]
print('RES ARMS', ALL)


def far(k, f):
    global FAR
    FAR = 1; b = arms(body(f), ALL[k]); FAR = 0; return b


def whole(k):
    b = arms(body(dict(s=sal_c, j=jou, p=pig_a)[k]), ALL[k])
    if k == 's': at(b, sfront(), 0, (0, 6.6, 1.95)); [at(b, srear(), 90-90*s, (s*2.95, -3.0, 2.55)) for s in (1, -1)]
    if k == 'j': [at(b, jwheel(), 90-90*s, (s*2.75, y, 1.42)) for s in (1, -1) for y in (-3.2, 0, 3.2)]
    if k == 'p': [at(b, plink(), a, (s*3.55, y, z), 'X') for s in (1, -1) for y, z, a in links(-3.5, 3.3, 1.45, 1.67, 38)]
    return b


LOOKS = ['S']; W_ = opt.get('whole')
if W_: ITEMS = ['t2'+q for q in W_]; [(CON.__setitem__('t2'+q, (lambda q: lambda: shade(part('m', whole(q))))(q)), RIG.__setitem__('t2'+q, lambda a, b, t: None)) for q in W_]
else:
    FN = dict(sbody=lambda: body(sal_c), jbody=lambda: body(jou), pbody=lambda: body(pig_a), sfront=sfront, srear=srear, jwheel=jwheel, plink=plink, alow=lambda: alink(0), atop=lambda: alink(1), sfrontf=lambda: sfront(12, 0), srearf=lambda: srear(12, 0), jwheelf=lambda: jwheel(10, 0)); FF = dict(sfar=('s', sal_c), jfar=('j', jou), pfar=('p', pig_a)); ITEMS = [*FN, *FF]
    for i_ in ITEMS: RIG[i_] = lambda a, b, t: None
    for i_ in FN: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN[i_])
    for i_ in FF: CON[i_] = (lambda q: lambda: thin(shade(part('m', far(*q))), .17))(FF[i_])
