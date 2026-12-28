"""The Welder and the Mender in the game (user, Dec 28, on the picker: Welder C, Mender A, "Picked but remember color coding"). Welder = Logistics green, Mender = Defence red, on the armour over the drum, the bottles, the torch; on the cap and the arms.
W0 body, W1 the head that turns on the y axis through x 0, z 14.7. M0 foot and mast, M1 the cap with its three arms, which turns on the z axis. Dm, 10 = a slot; the baked parts are moved to the corner of the slots (x+5, y+5).
Look and check: python zt.py -- designs=weld_game.py extra=weld_look.py out=/folder [hi=1]. Bake: lab_bake.py as in models/lab/README, then weld_pack.py."""
_g = open(os.path.join(ROOT, 'welder/scripts/weld.py'), encoding='utf-8').read(); _hd = _g.split('# ---------- Welder A: a crane')[0]; exec(compile(_hd, 'weld_head', 'exec'), globals())
HI = opt.get('hi')
M['lampm'] = plain('lampm', '#c8d0d0', 0, .4); ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})       # the status lamp: the game colours it
if not HI:       # fewer sides for the game
    _lt, _rd, _hu, _hn, _bl, _pi = B.lathe, B.rod, B.hull, horn, block, pipe
    B.lathe = lambda s, prof, m='steel', seg=8, **k: _lt(s, prof, m, 6 if seg <= 6 else (lambda r: 6 if r < .7 else 8 if r < 1.1 else 12 if r < 2.2 else 18 if r < 3.9 else 26)(max(p[1] for p in prof)), **k)
    B.rod = lambda s, p, q, r, m='steel', seg=8, r2=None: _rd(s, p, q, r, m, 6 if r < .6 else 10, r2)
    B.hull = lambda s, pts, m='steel', bev=.12, *a, **k: _hu(s, pts, m, 0, *a, **k)
    def horn(b, P, z0, z1, m='steel', side=(1, 0, 0), n=8, e=3.2, k=2): return _hn(b, P, z0, z1, m, side, min(n, 10 if n > 16 else 6), e, min(k, 4 if n > 16 else 2))
    def block(b, x0, x1, y0, y1, z, m, e=9, n=56): return _bl(b, x0, x1, y0, y1, z, m, e, 16)
    def pipe(b, P, r, m='copper', rad=1.): return sweep(b, bend([V(p) for p in P], rad, 2), r, m, 6)
    def joint_(b, c, r=.5, w=.55): return b.lathe([(-w, r*.6, 'gun'), (-w*.88, r, 'steel_e'), (w*.88, r, 'steel'), (w, r*.6, 'steel_e'), (w*1.01, .05, 'gun')], ax='x', c=c, seg=8)
    def ram(b, p, q, r=.55, part=.55): p, q = V(p), V(q); m = p.lerp(q, part); b.rod(p, m, r, 'steel', 8); b.rod(p.lerp(q, part*.72), p.lerp(q, part*.95), r*1.15, 'green', 8); return b.rod(m, q, r*.55, 'steel_e', 6)
ZC = 14.7


def W0():
    b = feet4(sill(B()))
    for s in (-1, 1):
        b.lathe([(1.5, 1.5, 'gun'), (1.7, 1.95, 'steel_e'), (4.2, 1.95, 'steel'), (4.3, 2.06, 'green_e'), (6.6, 2.06, 'green'), (6.7, 1.95, 'green_e'), (7.4, 2.05, 'steel'), (8.3, 1.6, 'steel_e'), (8.9, .8, 'steel'), (9.6, .6, 'copper_e')], ax='z', c=(s*2.25, 1.9, 0), seg=36)
        horn(b, [(s*4.2, -2.6, 1.4), (s*4.25, -2.4, 6), (s*4.1, -1.4, 10.6)], (1.0, 3.8), (1.0, 6.0), 'steel', n=20, e=6, k=5)
        pipe(b, [(s*2.25, 1.9, 9.4), (s*2.25, 4.2, 10.4), (s*2.9, 6.4, 11.4)], .36, 'copper' if s > 0 else 'black', .8)
    block(b, -3.9, 3.9, -4.4, -.6, 1.5, [(-.2, 0, ''), (0, .2, 'steel_e'), (0, 7.8, 'dark'), (-.3, 8.2, 'steel_e')], 8)
    for k in range(5): horn(b, [(-2.6, -4.5, 3.0+k*1.1), (0, -4.62, 3.0+k*1.1), (2.6, -4.5, 3.0+k*1.1)], (.55, .3), (.55, .3), 'gun', (0, .3, .95), k=1)
    horn(b, [(-4.2, 2.5, 6.0), (0, 4.35, 6.05), (4.2, 2.5, 6.0)], (.9, .4), (.9, .4), 'steel_e', (0, 0, 1), n=20, k=6)
    block(b, -4.6, 4.6, -4.5, 4.6, 9.5, [(-.35, 0, ''), (0, .35, 'steel_e'), (0, 1.5, 'steel'), (-.3, 1.8, 'steel_e')], 8)
    b.lathe([(-4.6, 2.8, 'gun'), (-4.5, 3.5, 'steel_e'), (-3.9, 4.2, 'steel'), (-1.2, 4.2, 'steel_e'), (-1.0, 3.8, 'gun'), (-.5, 3.8, 'gun'), (-.3, 4.45, 'steel_e'), (0, 4.6, 'steel'), (3.6, 4.6, 'steel_e'), (3.9, 4.45, 'steel'), (4.0, 3.9, 'gun'), (4.5, 3.9, 'gun'), (4.6, 4.3, 'steel_e'), (7.2, 4.3, 'steel'), (7.7, 3.9, 'steel_e'), (7.8, 3.3, 'gun')], ax='y', c=(0, 0, ZC), seg=64)
    for k in range(5):       # armour over the drum: the three middle plates carry the colour
        a0, a1 = (.09+k*.17)*math.pi, (.09+k*.17+.13)*math.pi; n = 8 if HI else 3; T = [a0+(a1-a0)*i/n for i in range(n+1)]; skin(b, [[(C_(t)*r, y, ZC+S1(t)*r) for t, r in [(t, 4.5) for t in T]+[(t, 4.82) for t in T[::-1]]] for y in (.4, 3.2)], 'green' if k in (1, 2, 3) else 'steel_e')
    b.lathe([(-4.5, .75, 'gun'), (-4.75, .7, 'steel_e'), (-4.76, .45, 'lampm'), (-4.86, .05, 'lampm')][::-1], ax='y', c=(0, 0, ZC), seg=20)
    return b


def W1():
    b = B(); b.lathe([(7.6, 3.4, 'gun'), (7.8, 4.1, 'steel_e'), (9.0, 4.1, 'steel'), (9.4, 3.7, 'steel_e'), (9.5, 1.0, 'steel'), (10.2, .9, 'steel_e'), (10.3, .1, 'gun')], ax='y', c=(0, 0, ZC), seg=56)
    for k in range(12): a = (k+.5)*math.tau/12; b.box(C_(a)*4.05-.25, C_(a)*4.05+.25, 7.9, 8.9, ZC+S1(a)*4.05-.25, ZC+S1(a)*4.05+.25, 'steel_e', .06 if HI else 0)
    q = lambda a, r=2.35: (C_(a*D2R)*r, 9.6, ZC+S1(a*D2R)*r); torch(b, q(270), (0, 1, 0), .95)
    x, y, z = q(30); b.lathe([(9.3, 1.35, 'gun'), (9.5, 1.5, 'steel_e'), (10.6, 1.5, 'steel'), (10.8, 1.0, 'steel_e'), (12.2, .8, 'steel'), (12.4, .5, 'copper_e'), (13.6, .22, 'copper'), (14.3, .1, 'copper_e')], ax='y', c=(x, 0, z), seg=28)
    x, y, z = q(150); b.lathe([(9.3, 1.35, 'gun'), (9.5, 1.5, 'steel_e'), (10.6, 1.5, 'steel'), (10.9, .1, 'steel_e')], ax='y', c=(x, 0, z), seg=28)
    for s in (-1, 1): horn(b, [(x+s*.5, 10.6, z), (x+s*1.15, 12.0, z), (x+s*.8, 13.4, z), (x+s*.22, 14.3, z)], (1.1, .6), (.7, .35), 'steel_e', (0, 0, 1), n=20, k=5, e=4)
    return b


def M0():
    b = feet4(sill(B()))
    b.lathe([(1.4, 3.4, 'gun'), (1.7, 3.7, 'steel_e'), (2.2, 3.7, 'steel'), (2.4, 3.3, 'steel_e'), (2.3, 2.9, 'melt'), (2.3, 2.5, 'melt'), (2.5, 2.3, 'steel_e'), (3.2, 1.9, 'steel'), (5.0, 1.4, 'steel_e'), (15.2, 1.3, 'steel_e')], ax='z', seg=52)
    for z in (6.4, 8.2): b.lathe([(z-.5, 1.4, 'gun'), (z-.4, 2.0, 'steel_e'), (z+.4, 2.0, 'steel'), (z+.5, 1.4, 'gun')], ax='z', seg=36)
    b.lathe([(4.3, .6, 'gun'), (4.6, .55, 'steel_e'), (4.62, .35, 'lampm'), (4.72, .05, 'lampm')], ax='y', c=(0, 0, .95), seg=20)
    return b


def M1():       # small round parts of the arms with few sides: there are three of everything
    b = B(); b.lathe([(15.0, 1.2, 'gun'), (15.02, 2.4, 'gun'), (15.3, 4.0, 'steel_e'), (15.9, 4.6, 'steel'), (17.3, 4.6, 'steel_e'), (17.5, 4.35, 'red'), (18.2, 4.0, 'red_e'), (18.35, 3.8, 'steel_e'), (19.2, 2.6, 'steel'), (19.6, 1.4, 'steel_e'), (19.65, .1, 'gun')], ax='z', seg=60)
    for k in range(3):
        t = B(); joint_(t, (0, 3.3, 14.9), 1.05, 1.35); horn(t, [(0, 3.3, 14.9), (0, 3.95, 12.6), (0, 3.6, 9.7)], (2.1, 1.7), (1.7, 1.4), 'steel', n=20, e=5, k=5); horn(t, [(0, 4.45, 13.9), (0, 4.75, 12.2), (0, 4.45, 10.5)], (1.3, .25), (1.05, .2), 'red', n=20, k=4); joint_(t, (0, 3.45, 9.3), .95, 1.2)
        horn(t, [(0, 3.45, 9.3), (0, 4.0, 7.4), (0, 3.6, 5.6)], (1.4, 1.2), (.95, .85), 'steel', n=20, e=5, k=5); g = B(); ram(g, (0, 2.1, 13.2), (0, 2.65, 9.6), .42, .55); [setattr(f, 'material_index', MI['red']) for f in g.bm.faces if f.material_index == MI['green']]; t.add(g.bm)
        aim(t, B().lathe([(0, .55, 'gun'), (.2, .72, 'steel_e'), (.8, .72, 'steel'), (.95, .5, 'copper_e'), (2.0, .3, 'copper'), (2.1, .16, 'arc'), (2.45, .02, 'arc')], ax='z', seg=24), (0, 3.6, 5.7), (0, -.22, -1)); at(b, t, k*120+60)
    return b


def WG(): b = W0(); b.add(W1().bm); return b
def MG(): b = M0(); b.add(M1().bm); return b


GLOW = ('hot_melt', 'hot_arc'); LAMP = 'lampm'; FN = {'W0': W0, 'W1': W1, 'M0': M0, 'M1': M1} if opt.get('bake') else {'WG': WG, 'MG': MG}
if not opt.get('bake'): FN['DW'] = lambda: DW_['c_all'](False)
ITEMS = [*FN]; SMALL = (); LOOKS = ['weld'] if opt.get('bake') else [*FN]
def corner(b):
    if opt.get('bake'): bmesh.ops.transform(b.bm, matrix=Mx.Translation((5, 5, 0)), verts=b.bm.verts)
    return b


for i_ in ITEMS: CON[i_] = (lambda f: lambda: shade(part('m', corner(f()))))(FN[i_]); RIG[i_] = lambda a, b, t: None
