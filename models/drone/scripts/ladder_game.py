"""The speed ladder's drones in the game (user's picks, Jan 1: Dwarf B, Pig B without its post, Imp A, Journeyman A "but lighter like mars rover"), and the Salamander with the picked claws. One set of pictures, looks=L; built from ladder.py with the low poly helpers of tier3_game.py.
Pieces: dwbody, dwleg1, dwleg2, dwleg3 (each from its upper joint at 0 along +y, its back +z), dwfoot (0 = the ground under its ankle); pgbody, pgdisc (the crank on a right-hand side, its middle at 0, the pin up at PIN along +z), pgrod (from the pin along +y), pgshoe (0 = the ground under its middle); imbody; jybody, jyrim (an open wheel, hub outward along +x); sabody; tlink (one light tread link, half width 1, outward +z);
shut, blade, hose as in tier3_game.py. <body>far: all of it, for far away. Mounts, treads and joints are printed as RES LD. Baked by drone_bake.py with designs=ladder_game.py looks=L (mm=FRACTION). whole=dw (pg im jy sa) st=i gives one put together."""
_g = open(os.path.join(ROOT, 'drone/scripts/tier3_game.py'), encoding='utf-8').read(); exec(compile(_g.split("\nLOOKS = [opt.get('looks'")[0], 'tier3_game_head', 'exec'), globals())
_keep = {k: globals()[k] for k in ('tread', 'put_o')}
_t = open(os.path.join(ROOT, 'drone/scripts/ladder.py'), encoding='utf-8').read(); exec(compile('def port('+_t.split('\ndef port(')[1].split("\nFAMS = opt.get('fam'")[0], 'ladder_body', 'exec'), globals()); globals().update(_keep)
sfront = lambda: _wheel(1.9, .5, 5, 26, 16, (.5, .7), 1); srear = lambda: _wheel(2.5, .95, 5, 28, 18, (1.0, .95))       # the Salamander's wheels stay in the tier 2 set
LM = {}; CUR = ['']; REST3 = 0       # LM: the mounts of each body, [place, direction, size]
_limb, _toes, _band, _rim = limb, toes, band, rim


def port(b, p, d, w, k, load=1): LM[CUR[0]].append([V(p), V(d).normalized(), w]); cut(b, p, d, w); return put_o(b, p, d, w)
def mount(b, p, d, w, st, k, o=None): LM[CUR[0]].append([V(p), V(d).normalized(), w]); return put_o(b, p, d, w)
def tent(b, *a, **k): return b
def grip(b, *a, **k): return b
def limb(b, *a, **k): return b
def toes(b, *a, **k): return b
def rim(b, *a, **k): return b


def band(b, x, C, w, n):
    O, H = loop(C, JN); TR['jy'] = [[round(c/10, 4) for c in p] for p in O]
    if FAR: skin(b, [[(x+u, *p) for p in Q] for u, Q in ((-w, H), (-w, out_(H, .2)), (w, out_(H, .2)), (w, H), (-w, H))], 'gun', False)
    return b


def out_(H, h): cy = sum(p[0] for p in H)/len(H); cz = sum(p[1] for p in H)/len(H); return [(y+(y-cy)/math.hypot(y-cy, z-cz)*h, z+(z-cz)/math.hypot(y-cy, z-cz)*h) for y, z in H]


JN = 35; IN = 24; PIN = 1.15; SHIFT = dict(im=.15, pg=1.75)
def body(k):
    CUR[0] = k; LM[k] = []; b = dict(dw=lambda: dwl_b(0), pg=lambda: ingot(B(), 1.75, 0), im=lambda: imt_a(0), jy=lambda: jot_g(0), sa=lambda: sll_a(0))[k](); dz = SHIFT.get(k, 0)
    for m in LM[k]: m[0] = m[0]+V((0, 0, dz))
    if k == 'im': TR['im'] = [[round(c/10, 4) for c in p] for p in loop([(.1, 3.35, .72), (1.95, .98, .74), (-1.95, .98, .74)], IN)[0]]
    return b


# ---------- the Dwarf's leg: hip, knee, hock, ankle ----------
DL = [V((3.05, -.2, 5.7)), V((3.35, 2.1, 4.1)), V((3.3, -1.5, 2.3)), V((3.3, .1, .75))]; DN = [(q-p).length for p, q in zip(DL, DL[1:])]
def dwleg(i):
    L = DN[i]; w, w2 = ((1.55, 1.15), (1.15, .95), (.95, .8))[i]; s = (1, 0, 0); b = B(); horn(b, [(0, 0, 0), (0, L/2, .12*w), (0, L, 0)], (w, 1.2*w), (w2*.85, w2*.95), 'steel', s)
    if i < 2: horn(b, [(0, L*.18, .6*w), (0, L/2, .78*w), (0, L*.8, .5*w2)], (.75*w, .15), (.6*w2, .12), 'green', s)
    if i == 0: b.rod((0, L*.2, -.62*w), (0, L*.6, -.6*w), .2*w, 'gun'); b.rod((0, L*.55, -.6*w), (0, L*.9, -.42*w2), .12*w, 'copper_e')
    return joint_(b, (0, 0, 0), .78*w, .68*w)


def dwfoot(): b = B(); _toes(b, 0, 0, 1.55, 1.0, (-24, 24), .85); return _toes(b, 0, 0, 1.0, .9, (180,), .8)


# ---------- the Pig's cranks and shoes ----------
def pgdisc(): b = B(); _L(b, [(-.9, 1.2, 'gun'), (-.8, 1.95, 'steel_e'), (-.6, 2.05, 'steel'), (-.05, 2.05, 'steel_e'), (.05, 1.9, 'green'), (.2, 1.6, 'green_e'), (.22, .6, 'gun')], ax='x', seg=28); return _L(b, [(0, .55, 'steel_e'), (1.1, .55, 'steel_e'), (1.2, .3, 'gun')], ax='x', c=(0, 0, PIN), seg=14)
def pgrod(): b = B(); horn(b, [(0, 0, 0), (0, 1, 0), (0, 2, 0)], (.7, 1.1), (.7, 1.0), 'steel', (1, 0, 0)); return b


def pgshoe():       # its links' pins at SH
    b = B(); b.hull([(k*.95, y, z) for k in (-1, 1) for y, z in ((-5.2, .5), (-4.5, 0), (4.5, 0), (5.3, .6), (4.9, .95), (-4.9, .95))], 'steel', .12, 'dark', ins=.3, dep=-.06, minA=4); b.hull([(k*.8, y, z) for k in (-1, 1) for y, z in ((-4.4, -.04), (4.4, -.04), (4.3, .25), (-4.3, .25))], 'black', 0)
    for y in (-2.9, 2.5): joint_(b, (0, y, 1.05), .62, .62)
    return b


def jyrim(far=0):
    b = B(); w, r = .3, .73
    if far: return _L(b, [(-w, .3, 'gun'), (-w, r, 'steel_e'), (w, r, 'steel_e'), (w, .3, 'gun')], ax='x', seg=8)
    _ring(b, [(-w, r*.84, 'steel'), (-w, r, 'steel_e'), (w, r, 'steel_e'), (w, r*.84, 'steel')], 20, ax='x')
    for k in range(5): u = B(); horn(u, [(0, 0, r*.16), (w*.5, r*.12, r*.5), (0, 0, r*.9)], (.28, .1), (.28, .1), 'steel_e', (1, 0, 0), 6, 3.2, 1); at(b, u, k*72, ax='X')
    return _L(b, [(-w*1.05, r*.14, 'gun'), (-w, r*.26, 'steel_e'), (w*.9, r*.26, 'steel'), (w*1.1, r*.18, 'green'), (w*1.15, r*.07, 'gun')], ax='x', seg=10)


def tlink(): b = B(); b.hull([(s, u, h) for s in (-1, 1) for u in (-.2, .2) for h in (0, .1)], 'gun', 0); return b.hull([(s*x, u, h) for s in (-1, 1) for x, u, h in ((.95, -.1, .08), (.95, .1, .08), (.87, -.05, .22), (.87, .05, .22))], 'black', 0)


RIMS = [(4.1, 1.75, 1), (2.6, .8, .95), (-2.6, .8, .95), (-4.1, 1.75, 1), (-.85, .62, .77), (.85, .62, .77)]
def feet(b, k, lk=1):       # what moves, in rest
    def mirror(f):
        for s in (1, -1):
            t = f()
            if s < 0: bmesh.ops.transform(t.bm, matrix=Mx.Scale(-1, 4, (1, 0, 0)), verts=t.bm.verts); bmesh.ops.reverse_faces(t.bm, faces=t.bm.faces)
            b.add(t.bm)
    def dw(): t = B(); [span(t, dwleg(i), DL[i], DL[i+1], DN[i], (1, 0, 0) if i != 1 else (-1, 0, 0)) for i in range(3)]; return at(t, dwfoot(), 0, (3.3, .1, 0))
    def pg():
        t = B(); at(t, pgshoe(), 0, (3.75, 0, 0))
        for y in (-2.9, 2.5): at(t, pgdisc(), 180, (3.4, y, 3.9), 'X'); span(t, pgrod(), (4.05, y, 3.9-PIN), (4.05, y, 1.05), 2, (1, 0, 0))
        return t
    def links(O, x, w):
        t = B()
        for i, (y, z) in enumerate(O): u, v = O[i-1], O[(i+1) % len(O)]; q = tlink(); bmesh.ops.transform(q.bm, matrix=Mx.Diagonal((w, 1, 1, 1)), verts=q.bm.verts); at(t, q, math.degrees(math.atan2(-(v[1]-u[1]), -(v[0]-u[0]))), (x, y*10, z*10), 'X')
        return t
    if k == 'dw': mirror(dw)
    if k == 'pg': mirror(pg)
    if k == 'im' and lk: mirror(lambda: links(TR['im'], 2.5, .55))
    if k == 'jy':
        if lk: mirror(lambda: links(TR['jy'], 3.3, .44))
        def rims():
            t = B(); [put(t, jyrim(1-lk), q, (3.3, y, z)) for y, z, q in RIMS]; return t
        mirror(rims)
    if k == 'sa' and lk: at(b, sfront(), 0, (0, 6.6, 1.95)); [at(b, srear(), 90-90*s, (s*2.95, -3.0, 2.55)) for s in (1, -1)]
    return b


def shutall(b, k):
    for p, d, w in LM[k]: t = shut(); bmesh.ops.transform(t.bm, matrix=OM(p, d, w), verts=t.bm.verts); b.add(t.bm)
    return b


def farL(k):
    global FAR
    FAR = 1; b = shutall(body(k), k); FAR = 0; return feet(b, k, 0)


KS = ('dw', 'pg', 'im', 'jy', 'sa'); LOOKS = [opt.get('looks', 'L')]; W_ = opt.get('whole')
if W_: ITEMS = W_.split(','); [(CON.__setitem__(i, (lambda k: lambda: shade(part('m', antenna(feet(shutall(body(k), k), k), k))))(i)), RIG.__setitem__(i, lambda a, b, t: None)) for i in ITEMS]
else:
    FN_ = {k+'body': (lambda k: lambda: body(k))(k) for k in KS}; FN_.update(dwleg1=lambda: dwleg(0), dwleg2=lambda: dwleg(1), dwleg3=lambda: dwleg(2), dwfoot=dwfoot, pgdisc=pgdisc, pgrod=pgrod, pgshoe=pgshoe, jyrim=jyrim, tlink=tlink, shut=shut, blade=blade, hose=hose, antfoot=antfoot, antw=antw, anttip=lambda: anttip('lampm')); FF = {k+'bodyfar': k for k in KS}; ITEMS = [*FN_, *FF]
    for i_ in ITEMS: RIG[i_] = lambda a, b, t: None
    for i_ in FN_: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN_[i_])
    for i_ in FF: CON[i_] = (lambda q: lambda: thin(shade(part('m', farL(q))), .2))(FF[i_])
    [body(k) for k in KS]; print('RES LD', __import__('json').dumps(dict(mt={k: [[[round(c/10, 4) for c in p], [round(c, 3) for c in d], w] for p, d, w in v] for k, v in LM.items()}, tr={k: TR[k] for k in ('im', 'jy')}, dn=[round(x/10, 4) for x in DN])))
