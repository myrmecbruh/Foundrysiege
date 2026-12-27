"""The Rock bit on the Zapper (Drill head, look B of gear.py, user's pick Dec 26), low poly, cut into the pieces the game moves. Tool space of the Zapper: decimetres, x away from the player.
bhead: collar and three arms, its back at 0. bcone: one toothed cone, turns about its own x axis; the game puts three at BIT (place and lean). bsh1, bsh2: the two tubes of the telescope that carries it, 0 to 1.9.
Bake: zt.py designs=../../equipment/scripts/bit.py extra=../../equipment/scripts/bit_bake.py looks=Z res=1024 views= m= dev=CPU"""
_g = open(os.path.join(ROOT, 'equipment/scripts/gear.py'), encoding='utf-8').read(); exec(compile(_g.split('# ---------- Stride drive')[0], 'gear_head', 'exec'), globals())
K_ = .31; UPX = Mx.Rotation(90*D2R, 4, 'Y')       # drawn upright like gear.py, then laid along x


def b_lay(b, k=K_, dz=0): bmesh.ops.transform(b.bm, matrix=UPX @ Mx.Scale(k, 4) @ Mx.Translation((0, 0, dz)), verts=b.bm.verts); return b


def b_head():
    b = B(); b.lathe([(1.25, 1.15, 'gun'), (1.3, 1.5, 'steel_e'), (1.75, 1.6, 'steel'), (1.85, 1.95, 'steel_e'), (2.0, 2.1, 'mine'), (2.7, 2.1, 'mine_e'), (2.85, 1.95, 'steel_e'), (3.0, 1.75, 'copper'), (3.3, 1.75, 'steel_e'), (3.45, 1.95, 'dark'), (3.8, 1.7, 'dark_e'), (4.2, .9, 'gun')], ax='z', seg=36); b.lathe([(4.1, .5, 'steel_e'), (4.9, .4, 'copper'), (5.0, .22, 'hot'), (4.95, .05, 'hot')], ax='z', seg=16)
    for k in range(3): t = B(); g_sym(t, [(.95, 1.0, 3.3), (1.05, 2.15, 3.3), (.8, 2.5, 4.2), (.7, 2.75, 5.8), (.55, 2.6, 6.5), (.55, 2.0, 6.5), (.7, 1.9, 4.8), (.8, 1.2, 4.2)], 'steel', .12, 'gun', ins=.2, dep=-.06, minA=1.4); t.rod((0, 2.0, 5.7), (0, 2.95, 5.2), .42, 'copper_e', 14); sp_put(b, t, a=k*120)
    return b_lay(b, dz=-1.25)


def b_cone():
    c = B(); c.lathe([(-.35, .5, 'steel_e'), (-.1, 1.5, 'steel_e'), (.15, 1.62, 'steel'), (.5, 1.55, 'gun'), (.62, 1.32, 'steel_e'), (.95, 1.22, 'steel'), (1.08, .98, 'gun'), (1.45, .84, 'steel_e'), (1.6, .58, 'steel'), (1.95, .3, 'steel_e'), (2.0, .1, 'steel')], ax='z', seg=30)
    for R, z, n, h in ((1.52, .33, 14, .34), (1.18, .8, 11, .3), (.8, 1.27, 8, .26)):
        for k in range(n): t = B(); t.hull([(s*x, y, w) for s in (-1, 1) for x, y in ((.17, R-.1), (.06, R+h)) for w in (z-.17, z+.17)], 'copper_e' if h > .33 else 'steel_e', 0); sp_put(c, t, a=k*360/n)
    return b_lay(c)


def b_tube(r, m): return B().lathe([(0, r*.8, 'gun'), (.02, r, 'steel_e'), (.12, r, m), (1.62, r, 'steel_e'), (1.66, r*1.12, 'steel'), (1.86, r*1.12, 'steel_e'), (1.9, r*.98, 'gun')], ax='x', seg=28)


def b_all():       # put together, for a look
    b = b_head(); bmesh.ops.transform(b.bm, matrix=Mx.Translation((1.8, 0, 0)), verts=b.bm.verts)
    for k in range(3): c = b_cone(); bmesh.ops.transform(c.bm, matrix=Mx.Translation((1.8, 0, 0)) @ Mx.Rotation(k*120*D2R, 4, 'X') @ Mx.Translation(((5.7-1.25)*K_, 0, 2.05*K_)) @ Mx.Rotation(62*D2R, 4, 'Y'), verts=c.bm.verts); b.add(c.bm)
    return b.add(b_tube(.34, 'steel').bm)


LOOKS = opt.get('looks', 'Z').split(','); FN = dict(bhead=b_head, bcone=b_cone, bsh1=lambda: b_tube(.42, 'dark'), bsh2=lambda: b_tube(.34, 'steel')) if 'all' not in opt else dict(ball=b_all); ITEMS = list(FN)
for i_ in FN: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN[i_]); RIG[i_] = lambda a, b, t: None
