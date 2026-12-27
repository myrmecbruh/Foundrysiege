"""The second set's parts that stand in the game (user's picks, Dec 27), low poly, cut into the pieces the game moves; looks as in gear2.py and gear3.py.
On the Zapper, in its tool space (decimetres, x away from the player, z up): Wide welder C = wbase, wtor (one torch, five are hung on the fan's pivot at PIV); Arc splitter A = abase, ahorn (three, hinge at AH);
Harpoon A = hbase, hbolt (runs in the barrel, tip forward). In the world, decimetres, z up: gmine (Trap mine A), gclaw (Grapple winch C's claw, wrist at 0, along x), gfing (one finger, three hinge at GF).
Bake: python3 zt.py -- designs=../../equipment/scripts/heads.py extra=../../equipment/scripts/bit_bake.py out=bake_heads res=1024 views=x dev=CPU"""
_h2 = open(os.path.join(ROOT, 'equipment/scripts/gear2.py'), encoding='utf-8').read(); exec(compile(_h2.split("for g_ in ('gear3'")[0], 'gear2_head', 'exec'), globals())
K_ = .31; UPX = Mx.Rotation(90*D2R, 4, 'Y'); _la, _ro, _ho, _tu = B.lathe, B.rod, horn, sp_tube
CAP = [26]
B.lathe = lambda s, prof, m='steel', seg=8, **k: _la(s, prof, m, max(8, min(CAP[0], seg)), **k)
B.rod = lambda s, a, b, r, m='steel', seg=8: _ro(s, a, b, r, m, min(seg, 12))
horn = lambda b, P, z0, z1, m='steel', side=(1, 0, 0), n=10, e=3.2, k=3: _ho(b, P, z0, z1, m, side, n, e, k)
sp_tube = lambda b, P, r, m='copper', seg=6: _tu(b, P, r, m, 6)


def coil(b, R, r, z0, z1, turns, m): n = int(turns*14); return sp_tube(b, [(R*C_(i/14*P2), R*S1(i/14*P2), z0+(z1-z0)*i/n) for i in range(n+1)], r, m)


def lay(b, dz=0, k=K_): bmesh.ops.transform(b.bm, matrix=UPX @ Mx.Scale(k, 4) @ Mx.Translation((0, 0, dz)), verts=b.bm.verts); return b


def neck_(fam, z0=1.25): return B().lathe([(z0, 1.15, 'gun'), (z0+.05, 1.5, 'steel_e'), (1.75, 1.6, 'steel'), (1.85, 1.95, 'steel_e'), (2.0, 2.05, fam), (2.6, 2.05, fam+'_e'), (2.7, 1.8, 'steel_e'), (2.8, 1.2, 'gun')], ax='z')


# drawn upright (x, y, z) -> tool (z, y, -x): the fan spreads along y here
def w_base():
    b = neck_('weld'); b.lathe([(2.7, 1.5, 'gun'), (3.0, 1.6, 'steel_e'), (3.4, 1.5, 'dark'), (3.7, 1.0, 'dark_e')], ax='z'); P = lambda a, r: (r*S1(a*D2R), 4.0+r*C_(a*D2R))
    for x in (-.82, .62):
        A = [P(-62+i*12.4, 2.0) for i in range(11)]; b.hull([(x+d, y, z) for y, z in A+[(-.7, 3.6), (.7, 3.6)] for d in (0, .2)], 'steel', .05, 'gun', ins=.2, dep=-.05, minA=2)
    for i in range(10): p, q = P(-60+i*12, 1.92), P(-48+i*12, 1.92); b.hull([(x, 0+(y)*h, 4+(z-4)*h) for y, z in (p, q) for x in (-.62, .62) for h in (1, 1.07)], 'weld', 0) if i in (0, 9) else None
    return b.rod((-1.0, 0, 4.0), (1.0, 0, 4.0), .42, 'copper_e', 12)


def w_tor():      # pivot at 0, along z
    b = B(); r = .34; L = 3.4; b.lathe([(-.1, .3, 'gun'), (0, .42, 'steel_e'), (1.1, .4, 'steel'), (1.2, r*1.3, 'gun'), (1.3, r*1.6, 'steel_e'), (2.3, r*1.6, 'weld'), (2.45, r, 'copper'), (3.9, r*.8, 'copper_e'), (4.6, r*.5, 'copper_e'), (4.5, r*.3, 'hot'), (4.52, .02, 'hot')], ax='z', seg=14); return b.rod((-.75, 0, 1.75), (.75, 0, 1.75), .2, 'copper_e', 10)


def a_base():
    b = neck_('shoot'); [disc(b, 2.75+i*.42, 1.6-.12*i, .4) for i in range(5)]; b.lathe([(2.7, .7, 'gun'), (4.9, .7, 'steel_e'), (5.2, 1.1, 'steel'), (5.6, 1.0, 'steel_e'), (5.9, .5, 'copper'), (6.4, .3, 'copper_e'), (6.5, .05, 'hot')], ax='z')
    for k in range(3): t = B(); g_sym(t, [(.42, .6, 5.0), (.42, 1.25, 5.05), (.42, 1.25, 5.65), (.42, .6, 5.7)], 'steel', .07); put(b, t, rz=k*120+90)
    return b


def a_horn():      # hinge at 0 = (0, .8, 5.4) of the look, goes out along y
    b = B(); o = lambda P: [(x, y-.8, z-5.4) for x, y, z in P]; _ho(b, o([(0, .8, 5.4), (0, 2.2, 5.6), (0, 2.9, 7.0), (0, 2.2, 8.8)]), (.7, .6), (.26, .26), 'steel', (1, 0, 0), 10, 3.2, 5); _ho(b, o([(0, 1.7, 5.25), (0, 2.75, 5.9), (0, 3.15, 7.0)]), (.4, .14), (.26, .1), 'shoot', (1, 0, 0), 8, 3.2, 4)
    n = 7; b.lathe([(-.42*C_(math.pi*(i+.02)/(n+.04)), .42*S1(math.pi*(i+.02)/(n+.04)), 'hot' if i > 4 else 'copper_e') for i in range(n+1)], ax='z', c=(0, 1.3, 3.65), seg=16); return b.rod((-.5, 0, 0), (.5, 0, 0), .24, 'copper_e', 10)


def h_base():
    b = neck_('build'); L = 4.2; R = 1.0; z = lambda q: 2.6+q
    b.lathe([(z(0), R*.5, 'gun'), (z(.08), R*1.02, 'steel_e'), (z(.3), R*1.12, 'steel'), (z(.5), R, 'steel_e'), (z(L*.62), R, 'dark'), (z(L*.64), R*1.1, 'build'), (z(L*.76), R*1.1, 'build_e'), (z(L*.78), R, 'steel_e'), (z(L*.93), R, 'dark'), (z(L*.94), R*1.16, 'steel_e'), (z(L), R*1.16, 'steel'), (z(L)+.02, R*.8, 'steel_e'), (z(L*.72), R*.76, 'black'), (z(L*.72), .3, 'black')], ax='z', seg=26); coil(b, 1.2, .13, 3.2, 5.0, 5, 'steel_e')
    put(b, sp_drum(1.0, .45), (-2.3, 0, 4.1), rz=90); b.rod((-2.3, -1.0, 4.1), (-2.3, 1.0, 4.1), .26, 'copper_e', 12); [strut(b, (-.8, s*.85, 3.2), (-2.3, s*.85, 4.1), .22, .5, 'steel', .05) for s in (-1, 1)]
    return sp_tube(b, sp_curve((-2.3, 0, 5.1), (-2.2, 0, 6.6), (-1.5, 0, 7.6), (-.7, 0, 6.8), 12), .08)


def h_bolt():      # tip at 0
    b = B(); L = 5.0; r = .24; b.lathe([(-L, r, 'steel_e'), (-1.5, r, 'steel'), (-1.45, r*1.7, 'copper_e'), (-1.15, r*1.7, 'copper_e'), (-1.1, r*2.0, 'steel_e'), (0, .02, 'steel_e')], ax='z', seg=10); [put(b, horn(B(), [(0, r*.6, -.85), (0, r*2.6, -1.3), (0, r*4.0, -2.0)], (.24, .3), (.07, .05), 'steel_e', n=8), rz=k*120) for k in range(3)]; return b


def g_mine():
    b = B(); CAP[0] = 40; b.lathe([(0, 2.4, 'gun'), (.1, 2.9, 'steel_e'), (.5, 3.0, 'dark'), (1.2, 2.9, 'steel_e'), (1.4, 2.7, 'shoot'), (1.8, 2.5, 'shoot_e'), (1.9, 1.9, 'steel_e'), (1.8, 1.8, 'black'), (1.8, 1.65, 'black'), (2.2, 1.65, 'steel_e'), (2.5, 1.5, 'steel'), (2.6, .7, 'steel_e'), (2.75, .5, 'copper'), (2.9, .1, 'hot')], ax='z', seg=40); CAP[0] = 26
    for k in range(8): a = k*P2/8; u = V((C_(a), S1(a), 0)); b.lathe([(1.4, .3, 'steel_e'), (1.9, .28, 'steel'), (2.0, .16, 'copper'), (2.5, .1, 'copper_e'), (2.51, .01, 'copper_e')], ax='z', c=tuple(u*2.25), seg=9); t = B(); g_sym(t, [(.4, 2.75, .2), (.4, 3.2, .3), (.4, 3.2, .9), (.4, 2.75, 1.1)], 'steel', .07); put(b, t, rz=k*45+22.5)
    bmesh.ops.transform(b.bm, matrix=Mx.Scale(.4, 4), verts=b.bm.verts); return b      # drawn 2.5 times as big; small here so it takes less of the picture


def g_claw(): return lay(B().lathe([(5.6, .5, 'steel_e'), (6.4, .45, 'steel'), (6.5, .5, 'gun'), (6.6, .95, 'steel_e'), (7.1, 1.0, 'steel'), (7.4, .8, 'steel_e'), (7.6, .4, 'gun'), (7.65, .35, 'steel_e'), (8.0, .3, 'copper'), (8.1, .1, 'copper_e')], ax='z'), -5.6, .6)


def g_fing(): t = B(); joint_(t, (0, .05, 0), .32, .4); horn(t, [(0, 0, 0), (0, 1.3, .6), (0, 1.6, 2.0), (0, .5, 3.3)], (.7, .6), (.24, .16), 'steel', k=5); horn(t, [(0, 1.0, .15), (0, 1.72, .9), (0, 1.9, 2.0)], (.4, .14), (.28, .1), 'green', n=8); return lay(t, 0, .6)


FN = dict(wbase=lambda: lay(w_base(), -1.25), wtor=lambda: lay(w_tor()), abase=lambda: lay(a_base(), -1.25), ahorn=lambda: lay(a_horn()), hbase=lambda: lay(h_base(), -1.25), hbolt=lambda: lay(h_bolt()), gmine=g_mine, gclaw=g_claw, gfing=g_fing); LOOKS = ['Z']; ITEMS = list(FN)
for i_ in FN: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN[i_]); RIG[i_] = lambda a, b, t: None
