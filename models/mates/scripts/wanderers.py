"""Twelve cloaked wanderers, the looks players choose from in co-op. Uses the helpers and the first Wanderer of mates.py; same units and rules.
[gospel] "Make 12 variations like C: cloaked wanderers. Players can choose their look." The anatomy stays ambiguous: no face, arms, legs or hands, and lenses never sit as a pair side by side.
[slop] the twelve designs. Every one shows the player's colour ('mate', 'clothm') from all sides and carries the Zapper and the backpack."""
_m = open(os.path.join(ROOT, 'mates/scripts/mates.py'), encoding='utf-8').read(); exec(compile(_m.split('\nLOOKS =')[0], 'mates_head', 'exec'), globals())
for n_, c_ in dict(soot='#33333a', ochre='#8a6a3c', rust='#6e4230', bone_='#a89c84', moss='#56603f', moss2='#3f4a34', slate='#4c5358', plum='#4d3f47', sand='#9a835c', tar='#25282b', clay='#7d5b48', ash='#77756e').items(): M['c_'+n_] = cloth_mat('c_'+n_, c_)
M['c_tar'].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .42       # oilskin
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


# ---------- cloth in pieces ----------
def sheet(b, f, m, nu=10, nv=16, th=.12):      # a piece of cloth: f(u, v) gives the place, u across and v along, both 0 to 1
    t = bmesh.new(); P = [[V(f(i/nu, j/nv)) for i in range(nu+1)] for j in range(nv+1)]; S = [[], []]
    for j in range(nv+1):
        r0, r1 = [], []
        for i in range(nu+1):
            n = (P[j][min(i+1, nu)]-P[j][max(i-1, 0)]).cross(P[min(j+1, nv)][i]-P[max(j-1, 0)][i]); n = n.normalized() if n.length > 1e-6 else V((0, 0, 1)); r0.append(t.verts.new(P[j][i]+n*th/2)); r1.append(t.verts.new(P[j][i]-n*th/2))
        S[0].append(r0); S[1].append(r1)
    q = lambda *v: setattr(t.faces.new(v), 'material_index', MI[m])
    for G in S:
        for j in range(nv):
            for i in range(nu): q(G[j][i], G[j][i+1], G[j+1][i+1], G[j+1][i])
    for j in (0, nv):
        for i in range(nu): q(S[0][j][i], S[0][j][i+1], S[1][j][i+1], S[1][j][i])
    for i in (0, nu):
        for j in range(nv): q(S[0][j][i], S[0][j+1][i], S[1][j+1][i], S[1][j][i])
    bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(t)


def polar(r, a, z): return V((r*S1(a*D2R), r*C_(a*D2R), z))


def core(b, m='c_soot', R=4.9, top=2.4, folds=11, amp=.5, seed=3): b.lathe([(.3, R-1.5, 'black'), (6, 3.0, 'black'), (12, 2.0, 'black'), (13.6, 1.4, 'black')], ax='z', seg=40); return cloak(b, (.12, 11.5), lambda u: R-(R-top)*u**.8, m, folds, amp, seed=seed, hem=.12)


def rag(n, d, seed, g=None):      # a torn hem, for cloak's lean
    rnd = random.Random(seed); T = [rnd.random()**1.6*d for _ in range(n)]

    def f(x, y, z, u):
        w = (math.atan2(x, y)/math.tau % 1)*n; i = int(w) % n; k = w-int(w); h = T[i]*(1-k)+T[(i+1) % n]*k
        if g: x, y, z = g(x, y, z, u)
        return x, y, z+h*max(0, 1-u*2.2)
    return f


def hood(b, m, H=4.7, R=2.35, op=47, point=0, back=0, z=13.2, fwd=.9, y=.1, seed=21, rim=None, sx=.92):      # cloth over a hoop, open ahead; point: 0 round, 1 a peak that falls back by `back`
    def rr(u):
        q = max(u-.32, 0)/.68; o = math.sqrt(max(1-q*q, .004)); p = max(1-q**1.05, .03); return R*(o*(1-point)+p*point)+.12*(1-u)
    ln = lambda x, y_, k, u: (x*sx, y_*1.12+fwd*min(u, .55)*(1-point*max(0, u-.5)*2)-back*max(0, u-.45)**2*3.3, k-back*.35*max(0, u-.7)**2*11)
    t = B(); cloak(t, (0, H), rr, m, 7, .14, op, 360-op, seed=seed, th=.22, nz=34, lean=ln)
    if rim:       # an edge in the player's colour round the opening
        for s in (-1, 1): sp_tube(t, [V(ln(*(polar(rr(u)-.1+.14*(1-u), s*(op+.5), H*u)), u)) for u in (i/26 for i in range(25))], .17, rim, 10)
    sp_put(b, t, (0, y, z)); return b


def dark(b, z=13.0, H=3.6, r=1.7, y=.1): return b.lathe([(z, r, 'black'), (z+H*.6, r, 'black'), (z+H*.9, r*.65, 'black'), (z+H, .1, 'black')], ax='z', seg=40, c=(0, y, 0))


def lens(b, c, r, L, m, d=(0, 1, 0)):       # one barrel with its glass, from c along d
    t = B(); t.lathe([(-.3, r*.9, 'gun'), (0, r*1.1, 'steel_e'), (L-.25, r*1.1, 'dark'), (L-.2, r*1.28, 'steel_e'), (L, r*1.28, 'steel_e'), (L+.02, r, 'black'), (L-.15, r*.92, m), (L-.06, .02, m)], ax='z', seg=30); return along(b, t, c, d)


def clasp(b, c=(0, 3.45, 11.6), d=(0, 1, .2), r=.95):
    t = B(); t.lathe([(-.6, r*.8, 'gun'), (-.1, r, 'gun'), (.12, r, 'steel_e'), (.27, r*.74, 'mate'), (.37, r*.32, 'copper_e'), (.39, .02, 'copper_e')], ax='z', seg=36); return along(b, t, c, d)


def lantern(b, c, s=1., m='matel'):       # c: where it hangs from
    t = B(); t.lathe([(.35, .1, 'steel_e'), (0, .16, 'steel_e'), (-.1, .55, 'steel'), (-.35, .7, 'steel_e'), (-.4, .5, m), (-1.3, .5, m), (-1.35, .7, 'steel_e'), (-1.6, .6, 'steel'), (-1.7, .2, 'gun')], ax='z', seg=30)
    for k in range(4): a = (k+.5)*math.pi/2; t.rod((.6*C_(a), .6*S1(a), -1.4), (.6*C_(a), .6*S1(a), -.25), .07, 'steel_e', 10)
    bmesh.ops.transform(t.bm, matrix=Mx.Scale(s, 4), verts=t.bm.verts); return sp_put(b, t, c)


def frame(b, top=19.0, w=2.3, y=-3.5, bars=(5.2, 12.4), out=0.):      # two uprights behind, straps over the front
    for s in (-1, 1):
        sp_tube(b, sp_curve((s*w, y+.2, 4.6), (s*w, y-.2, 9), (s*w, y-.1, top-4), (s*(w-.2), y+.5, top), 26), .2, 'steel_e', 14)
        o = 1+out; sp_tube(b, [(s*w, y-.1, 12.6), (s*w, y+.9, 13.6), (s*2.1*o, -1.2*o, 13.75), (s*1.95*o, .8*o, 13.2), (s*1.4*o, 2.6*o, 12.1), (s*.7*o, 3.4*o, 11.6)], .2, 'cloth2', 10)
    for z in bars+(top-.05,): b.rod((-w, y-.1 if z < top-.1 else y+.5, z), (w, y-.1 if z < top-.1 else y+.5, z), .17, 'steel_e', 14)
    return b


def roll(b, c, L=3.2, r=1.1, m='cloth2', s='mate'): return b.lathe([(-L, r*.45, m), (-L+.05, r*.9, m), (-L*.55, r, m), (-L*.54, r*1.06, s), (-L*.42, r*1.06, s), (-L*.41, r, m), (L*.41, r, m), (L*.42, r*1.06, s), (L*.54, r*1.06, s), (L*.55, r, m), (L-.05, r*.9, m), (L, r*.45, m)], ax='x', c=c, seg=40)


def sack(b, c, r, h, m, tie='mate', seed=1):       # a full bundle, tied at the neck
    rnd = random.Random(seed); p = [rnd.uniform(0, 6.3) for _ in range(4)]; f = lambda a, v: V(c)+polar(r*(max(.0004, 1-(2*v/.87-1)**2)**.42*(1+.05*S1(a*3*D2R+p[0]+v*5)+.05*S1(a*5*D2R+p[1])*v) if v < .86 else r*(.2+1.5*(v-.86))*(1+.16*S1(a*9*D2R))), a, h*v)
    f2 = lambda u, v: f(u*360, .02+v*.97); sheet(b, f2, m, 48, 30, .08); t = B(); ring(t, [(-.2, r*.2, tie), (-.12, r*.33, tie), (.12, r*.33, tie), (.2, r*.2, tie)], 30); return sp_put(b, t, V(c)+V((0, 0, h*.85)))


def cape(b, z, m, edge='clothm', R=4.75, top=1.8, folds=7, amp=.26, a=20, seed=5, hem=.3, d=.95):       # a shoulder cape over a second one in the player's colour, which shows as its hem
    cloak(b, (z[0]-d, z[1]-.3), lambda u: R-.3-(R-top-.1)*u**1.3, edge, folds, amp, a+2, 358-a, seed=seed, hem=hem, th=.14); return cloak(b, z, lambda u: R-(R-top)*u**1.3, m, folds, amp, a, 360-a, seed=seed, hem=hem, th=.2)


# ---------- the twelve ----------
def w_a():      # the Lamplighter: a peaked hood that falls back, a yoke of lanterns
    b = core(B(), 'c_soot'); cloak(b, (1.4, 13.0), lambda u: 5.0-3.1*u**1.05, 'c_ochre', 9, .5, 16, 344, seed=8, hem=.2, lean=rag(46, 1.7, 4)); cape(b, (9.4, 14.0), 'c_ochre'); hood(b, 'c_ochre', 5.7, 2.4, 46, .5, 2.2, rim='clothm'); dark(b, H=3.4)
    lens(b, (.3, .9, 15.5), .5, 1.2, 'matel'); lens(b, (-.45, .9, 14.7), .3, .9, 'visor'); lens(b, (.55, .9, 14.45), .2, .8, 'matel'); clasp(b); frame(b, 16.4); pack_(b, -3.75, 5.6, 2.3, 5.6, 2.0)
    b.rod((0, -3.3, 12), (0, -3.0, 21.3), .22, 'steel_e', 16); b.lathe([(21.2, .22, 'gun'), (21.3, .4, 'mate'), (21.6, .4, 'mate_e'), (21.9, .05, 'steel_e')], ax='z', c=(0, -3.0, 0), seg=24); b.rod((-3.6, -3.0, 20.6), (3.6, -3.0, 20.6), .15, 'steel_e', 14)
    for s in (-1, 1): b.rod((0, -3.05, 18.8), (s*2.3, -3.0, 20.6), .11, 'steel', 12)
    for x, l, s in ((-3.5, 1.5, 1.05), (3.5, .7, 1.05), (2.1, 2.6, .8)): b.rod((x, -3.0, 20.6), (x, -3.0, 20.6-l), .05, 'steel_e', 8); lantern(b, (x, -3.0, 20.35-l), s)
    return zap_(b, (3.4, 1.4, 9.6), (1, .35, .1))


def w_b():      # the Drover: a wide cone of metal laths over a four-cornered poncho
    b = core(B(), 'c_clay')
    def pon(k): return lambda x, y, z, u: (lambda a, q: (x*(1+q), y*(1+q), z-3.3*q*(1-u)*3.2))(math.atan2(x, y), .22*(1-u)*abs(S1(math.atan2(x, y)*2+math.pi/2))**3)
    cloak(b, (4.6, 13.9), lambda u: 4.75-3.1*u**1.25, 'clothm', 8, .22, seed=15, lean=pon(0), th=.14); cloak(b, (5.4, 14.0), lambda u: 4.85-3.1*u**1.25, 'c_sand', 8, .22, seed=15, lean=pon(0), th=.2)
    dark(b, 13, 4.9, 1.6); cloak(b, (12.3, 14.3), lambda u: 2.4-.35*u, 'c_clay', 6, .22, seed=4, hem=.1, th=.25)      # a scarf wound round, then the hat
    H = B(); H.lathe([(0, 3.9, 'gun'), (.1, 4.35, 'steel_e'), (.3, 4.35, 'steel_e'), (2.3, 1.35, 'dark'), (3.0, .5, 'dark'), (3.2, .5, 'mate'), (3.45, .42, 'mate_e'), (3.6, .05, 'copper_e')], ax='z', seg=56)
    for k in range(28): a = k*360/28; H.rod(polar(4.33, a, .36), polar(.62, a, 2.98), .1, 'steel_e' if k % 7 else 'mate_e', 8, .05)
    for q in (.28, .62): r = 4.35-(4.35-1.35)*q; ring(H, [(.3+2.0*q-.02, r-.05, 'copper'), (.3+2.0*q+.14, r+.1, 'copper_e'), (.3+2.0*q+.26, r-.12, 'copper')], 56)
    sp_put(b, H, (0, .0, 16.7), 9, 'X')
    for x, z, r, m in ((-.75, 15.2, .34, 'matel'), (-.05, 15.75, .22, 'visor'), (.62, 15.3, .5, 'visor')): lens(b, (x, 1.0, z), r, .9, m)
    frame(b, 14.0, bars=(5.2,), out=.2); pack_(b, -3.75, 6.8, 2.3, 5.2, 2.0); roll(b, (0, -4.5, 5.6), 3.0, 1.05, 'c_clay')
    b.hull([(s*x, y, z) for s in (1,) for x in (-4.9, -3.6) for y, z in ((-1.4, 5.2), (1.2, 5.2), (1.3, 7.8), (-1.5, 7.8))], 'c_clay', .3); b.hull([(x, y, z) for x in (-5.05, -3.6) for y, z in ((-1.6, 6.9), (1.4, 6.9), (1.4, 8.0), (-1.6, 8.0))], 'c_sand', .15); b.box(-5.2, -5.0, -.35, .15, 6.6, 7.2, 'copper', .04); sp_tube(b, sp_curve((-4.3, 0, 7.9), (-3.6, .3, 10.5), (-2.5, .8, 12.6), (-1.2, 1.4, 13.6), 20), .16, 'cloth2', 10)
    return zap_(b, (3.6, 1.4, 9.6), (1, .35, .1))


def w_c():      # the Keeper: a flat hat with a mesh veil down to the shoulders, a dim lamp inside
    b = core(B(), 'c_ash'); cloak(b, (.9, 13.7), lambda u: 5.0-3.2*u**.95, 'c_bone_', 13, .3, 9, 351, seed=31, hem=.12); cape(b, (10.4, 14.0), 'c_bone_', R=4.3, folds=9, amp=.2, hem=.1)
    b.lathe([(13.4, 1.6, 'black'), (14.4, 1.6, 'black'), (14.7, .5, 'black'), (17.8, .5, 'black')], ax='z', seg=36, c=(0, .1, 0)); q = B()
    for z, r in ((0, 2.55), (1.35, 2.7), (2.7, 2.6), (4.05, 2.45)): ring(q, [(z-.09, r, 'steel_e'), (z, r+.1, 'steel_e'), (z+.09, r, 'steel_e'), (z, r-.1, 'steel_e')], 56)
    for k in range(30):
        for s in (-1, 1): sp_tube(q, [polar(2.55+.15*S1(math.pi*v)-.1*v, k*360/30+s*32*v, 4.05*v) for v in (i/9 for i in range(10))], .035, 'gun', 5)
    q.lathe([(1.1, .3, 'steel_e'), (1.2, 1.5, 'steel_e'), (1.35, 1.5, 'steel'), (1.4, 1.25, 'matel'), (2.7, 1.25, 'matel'), (2.75, 1.5, 'steel'), (2.9, 1.5, 'steel_e')], ax='z', seg=36)
    q.lathe([(4.0, 2.4, 'gun'), (3.85, 4.1, 'steel_e'), (4.0, 4.25, 'steel_e'), (4.2, 4.1, 'c_bone_'), (4.45, 2.5, 'c_bone_'), (4.5, 2.35, 'mate'), (5.2, 2.2, 'mate'), (5.25, 2.1, 'c_bone_'), (5.9, 1.9, 'c_bone_'), (6.05, 1.5, 'c_bone_'), (6.1, .05, 'c_bone_')], ax='z', seg=56); sp_put(b, q, (0, .1, 13.45))
    clasp(b, (0, 3.3, 12.0)); frame(b, 14.2, bars=(3.9,)); pack_(b, -3.75, 4.6, 2.3, 4.8, 2.0)
    for k in range(3): z = 10.8+k*1.75; b.box(-2.0+k*.1, 2.0-k*.1, -5.5, -3.7, z, z+1.6, ('dark', 'mate', 'dark')[k], .1, 'gun', ins=.25); b.box(-.7, .7, -5.65, -5.45, z+.65, z+.95, 'copper', .04)
    for s in (-1, 1): b.box(s*1.35-.12, s*1.35+.12, -5.6, -3.6, 10.7, 16.15, 'steel', .04)
    return zap_(b, (3.4, 1.4, 9.4), (1, .35, .1))


def w_d():      # the Ragpicker: rows of torn strips, a full sack over the pack
    b = core(B(), 'c_soot', 4.6); rnd = random.Random(12); mm = ['c_rust', 'c_plum', 'c_clay', 'c_soot', 'c_ochre', 'clothm']
    for row, (z1, r1, L, n) in enumerate(((6.4, 4.0, 5.6, 30), (8.9, 3.55, 5.6, 28), (11.2, 2.9, 5.4, 25), (13.3, 2.0, 4.6, 21))):
        for k in range(n):
            a = (k+rnd.uniform(-.25, .25))*360/n; w = rnd.uniform(.5, .74); l = L*rnd.uniform(.78, 1.1); m = rnd.choice(mm[:5]) if rnd.random() > .11 else 'clothm'; ph = rnd.uniform(0, 6); q = rnd.uniform(.05, .25); cut = rnd.uniform(-.5, .5)
            if row > 1 and abs((a+180) % 360-180) < 9: continue
            def f(u, v, a=a, w=w, l=l, ph=ph, q=q, cut=cut): r = r1+(4.95-r1+.0)*min(1, (l/(z1+1.2))*1.25)*v**.75+q+.14*S1(v*7+ph)*v+.1*S1(u*5+ph)*v; p = polar(r, a, max(.1+.1*u, z1-l*v+cut*(u-.5)*v**4*2)); x = V((C_(a*D2R), -S1(a*D2R), 0)); return p+x*(u-.5)*2*w*(1+.2*S1(v*5+ph))
            sheet(b, f, m, 5, 14, .1)
    hood(b, 'c_plum', 4.8, 2.4, 46, .25, .6, seed=9); dark(b); lens(b, (.1, .9, 15.4), .62, 1.0, 'visor'); lens(b, (-.75, .9, 14.6), .24, 1.2, 'matel'); lens(b, (.6, .9, 14.3), .18, .9, 'matel')
    sheet(b, lambda u, v: polar(2.42+.0*v, 95+u*38, 14.2+v*1.7), 'clothm', 8, 8, .3)       # a patch on the hood
    frame(b, 15.8, out=.14); pack_(b, -3.75, 5.4, 2.3, 5.2, 2.0); sack(b, (0, -4.7, 11.4), 2.75, 6.6, 'c_rust', seed=5)
    for a in (35, -35): sp_tube(b, [V((0, -4.7, 14.3))+Mx.Rotation(a*D2R, 3, 'Y') @ polar(2.86, t, 0) for t in range(0, 361, 10)], .1, 'cloth2', 8)
    return zap_(b, (3.5, 1.4, 9.6), (1, .35, .1))


def w_e():      # the Stormcoat: oilskin with a tall collar, a periscope standing out of it
    b = core(B(), 'c_soot'); cloak(b, (.7, 13.4), lambda u: 5.05-3.0*u**1.1, 'c_tar', 6, .4, 5, 372, seed=17, hem=.05, th=.2, lean=lambda x, y, z, u: (x*(1+.0*u), y, z)); cape(b, (8.8, 13.9), 'c_tar', folds=6, amp=.2, a=10, hem=.08, R=4.8)
    C = B(); col = lambda q: lambda u: 1.95+q+1.15*u**1.3; cloak(C, (0, 4.4), col(0), 'c_tar', 4, .05, 26, 334, seed=2, th=.24, lean=lambda x, y, z, u: (x, y-.5*u, z+(.9*u*(-y/3)))); cloak(C, (.1, 4.15), col(-.26), 'clothm', 4, .05, 27, 333, seed=2, th=.12, lean=lambda x, y, z, u: (x, y-.5*u, z+(.9*u*(-y/3)))); sp_put(b, C, (0, .1, 13.2))
    for k in range(3): z = 12.7-k*1.75; r = 3.0+k*.55; t = B(); t.lathe([(-.3, .3, 'gun'), (.15, .34, 'copper'), (.25, .2, 'copper_e'), (.26, .02, 'copper_e')], ax='z', seg=20); along(b, t, polar(r, 7, z), (.1, 1, .2))
    b.lathe([(13, 1.6, 'black'), (14.6, 1.6, 'gun'), (14.8, 1.45, 'steel_e'), (15.0, 1.2, 'dark'), (15.1, .75, 'gun'), (15.2, .62, 'steel'), (17.2, .62, 'steel'), (17.25, .74, 'steel_e'), (17.5, .74, 'mate'), (17.8, .74, 'steel_e')], ax='z', seg=40, c=(.25, -.1, 0))      # a turning ring, and the periscope on it
    sp_tube(b, [(.25, -.1+1.0*(1-C_(a)), 17.75+1.0*S1(a)) for a in (i*math.pi/2/12 for i in range(13))]+[(.25, 1.3, 18.75)], .62, 'steel', 28); lens(b, (.25, 1.2, 18.75), .66, .75, 'matel')
    b.rod((-.75, .5, 14.9), (-.75, .5, 16.4), .22, 'steel_e', 14); lens(b, (-.75, .4, 16.4), .3, .6, 'visor'); frame(b, 14.2, bars=(5.2,)); pack_(b, -3.75, 5.4, 2.3, 5.2, 2.0)
    for s in (-1, 1): b.lathe([(11.7, .5, 'gun'), (11.9, .95, 'steel_e'), (12.4, 1.05, 'dark' if s < 0 else 'mate'), (14.9, 1.05, 'dark' if s < 0 else 'mate'), (15.5, .7, 'steel_e'), (15.7, .32, 'copper'), (16.2, .3, 'copper_e'), (16.25, .05, 'copper_e')], ax='z', c=(s*1.15, -4.7, 0), seg=32)
    b.box(-2.3, 2.3, -5.2, -3.4, 13.2, 13.6, 'steel', .08); sp_tube(b, sp_curve((1.15, -4.7, 16.1), (1.6, -4.7, 18), (2.9, -3, 16.5), (2.3, -1.6, 14.6), 24), .16, 'black', 12); return zap_(b, (3.5, 1.4, 9.4), (1, .35, .1))


def w_f():      # the Warden: cloth on one side, a fan of armour plates over the other
    b = core(B(), 'c_soot'); cloak(b, (2.2, 13.2), lambda u: 4.9-2.95*u**1.1, 'c_slate', 9, .42, 12, 348, seed=28, hem=.35); cloak(b, (7.65, 13.7), lambda u: 4.45-2.85*u**1.3, 'clothm', 7, .26, 16, 226, seed=6, hem=.3, th=.14); cloak(b, (8.6, 14.0), lambda u: 4.75-2.95*u**1.3, 'c_slate', 7, .26, 14, 228, seed=6, hem=.3, th=.2)
    for k in range(5):       # plates down one side, each hung on the one above
        z1 = 14.3-k*2.0; r1 = 2.5+k*.66; r0 = r1+.95; w = 62-k*3
        for q, m, th, d in ((0, ('dark', 'steel', 'dark', 'steel', 'dark')[k], .3, 0), (.13, 'mate_e' if k in (0, 2, 4) else 'steel_e', .22, .84)): sheet(b, lambda u, v: polar((r1+(r0-r1)*(d+v*(1-d))**.6)+q-.12*k*0, -90-w+2*w*u, z1-(d+(1-d)*v)*2.55+.9*abs(2*u-1)**2.4*(d+v*(1-d))), m, 26, 6 if not d else 2, th)
        for u in (.12, .5, .88): t = B(); t.lathe([(-.1, .19, 'steel_e'), (.17, .19, 'steel_e'), (.26, .08, 'steel_e')], ax='z', seg=14); p = polar(r1+.62, -90-w+2*w*u, z1-1.0+.3*abs(2*u-1)**2.4); along(b, t, p, (p.x, p.y, 1))
    hood(b, 'c_slate', 4.5, 2.3, 50, seed=14); dark(b); B2 = B(); B2.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((1.5, .9, -.5), (1.5, .9, .5), (1.25, 1.75, -.4), (1.25, 1.75, .4))], 'dark', .12)       # a bar with four lenses, no two alike
    for x, r, m in ((-1.0, .24, 'matel'), (-.42, .17, 'visor'), (.12, .17, 'matel'), (.78, .34, 'visor')): lens(B2, (x, 1.6, 0), r, .5, m)
    sp_put(b, B2, (0, .3, 15.3), -9, 'Y'); clasp(b, (.25, 3.4, 11.6)); frame(b, 14.2, bars=(5.2,)); pack_(b, -3.75, 5.6, 2.3, 5.6, 2.0); roll(b, (0, -4.4, 13.7), 2.7, 1.0, 'c_plum'); return zap_(b, (3.4, 1.4, 9.6), (1, .35, .1))


def w_g():      # the Tinker: a low hood under a rack hung with pans, coils and tools
    b = core(B(), 'c_rust'); cloak(b, (3.0, 12.6), lambda u: 4.8-2.8*u**1.15, 'c_ash', 8, .4, 15, 345, seed=41, hem=.5); cape(b, (8.8, 13.9), 'c_rust', seed=11); hood(b, 'c_rust', 4.0, 2.4, 52, seed=33, fwd=1.1, rim='clothm'); dark(b, H=3.0)
    lens(b, (-.2, .8, 14.8), .42, 1.2, 'visor'); sp_tube(b, sp_curve((1.2, 1.0, 14.0), (1.5, 2.0, 14.1), (1.3, 2.9, 14.3), (.75, 2.85, 14.6), 16), .1, 'steel_e', 10); t = B(); t.lathe([(-.14, .95, 'copper'), (.14, .95, 'copper_e'), (.14, .8, 'copper'), (.03, .78, 'visor'), (.1, .02, 'visor')], ax='y', seg=36); sp_put(b, t, (-.1, 2.85, 14.85)); lens(b, (.7, .9, 14.3), .2, .7, 'matel')      # a magnifying glass on an arm before one lens
    frame(b, 18.4, 2.3); pack_(b, -3.75, 5.6, 2.3, 5.6, 2.0)
    for z, w in ((18.3, 4.4), (14.9, 3.6)): b.rod((-w, -3.1 if z > 16 else -3.7, z), (w, -3.1 if z > 16 else -3.7, z), .16, 'steel_e', 14)
    def hang(x, z, y=-3.1): b.rod((x, y, z), (x, y, z-.55), .06, 'steel_e', 8); return V((x, y, z-.5))
    for x, r, m in ((-3.9, .95, 'copper'), (3.7, .8, 'dark')):       # pans
        c = hang(x, 18.3); b.box(x-.13, x+.13, c.y-.08, c.y+.08, c.z-1.5, c.z, 'steel_e', .03); b.lathe([(-.35, r*.8, m), (-.3, r*.86, m), (.3, r, m+'_e' if m == 'copper' else 'steel_e'), (.3, r*.9, 'gun'), (-.2, r*.75, 'gun'), (-.2, .02, 'gun')], ax='y', c=(x, c.y, c.z-1.4-r), seg=36)
    for x, r, m, n in ((-1.9, .85, 'mate', 3), (1.7, .75, 'black', 4)):      # coils of cable
        c = hang(x, 18.3)
        for k in range(n): sp_tube(b, [(x+r*(1-.05*k)*S1(a*D2R), c.y+(k-(n-1)/2)*.2, c.z-r-.05*k+r*(1.15+.03*k)*C_(a*D2R)) for a in range(0, 361, 12)], .13, m, 10)
    c = hang(-.1, 18.3); b.rod(c, c+V((0, 0, -2.2)), .16, 'copper', 12); b.box(-.75, .55, c.y-.3, c.y+.3, c.z-2.8, c.z-2.1, 'steel', .1)      # a hammer
    c = hang(3.3, 14.9, -3.7); b.box(3.12, 3.48, c.y-.1, c.y+.1, c.z-2.0, c.z, 'steel', .05); b.hull([(3.3+s*x, c.y+q, z) for s in (-1, 1) for q in (-.12, .12) for x, z in ((.5, c.z-2.0), (.5, c.z-2.7), (.2, c.z-1.7))], 'steel_e', .05); c = hang(-3.3, 14.9, -3.7); lantern(b, c, .85)
    b.lathe([(15.0, .9, 'dark'), (15.1, 1.0, 'steel_e'), (16.7, 1.0, 'dark'), (16.8, 1.08, 'steel_e'), (17.0, .9, 'steel_e'), (17.05, .1, 'steel')], ax='z', c=(-1.0, -4.4, 0), seg=32); b.box(.3, 2.0, -5.2, -3.6, 14.95, 16.4, 'mate', .1, 'gun', ins=.25); b.box(-2.3, 2.3, -5.3, -3.5, 14.75, 14.98, 'steel', .05); return zap_(b, (3.4, 1.4, 9.4), (1, .35, .1))


def w_h():      # the Hermit: one unbroken mantle of heavy folds from the ground over the top, round and blunt; a tall slit with a stack of lamps
    b = B(); b.lathe([(.3, 3.6, 'black'), (8, 2.6, 'black'), (15, 1.7, 'black'), (17, .5, 'black')], ax='z', seg=40); T = 18.4
    def R(u): z = u*T; return 5.2-2.55*(z/12.5)**.85 if z < 12.5 else 2.65*math.sqrt(max(.001, 1-((z-12.5)/(T-12.45))**2.6))
    ln = lambda x, y, z, u: (x, y+.75*u, z); t = B(); cloak(t, (.12, T), R, 'c_plum', 12, .55, 9, 351, seed=52, hem=.1, th=.3, nz=80, na=300, lean=ln)
    for i, f in enumerate(t.bm.faces):
        if i < 2*80*300 and i//300 % 80 in (11, 12, 13, 14, 17): f.material_index = MI['clothm']      # woven bands, whole rows of the cloth
    b.add(t.bm); q = lambda z: R(z/T)+.75*z/T
    for z, r, m in ((15.7, .24, 'visor'), (14.7, .46, 'matel'), (13.55, .34, 'visor'), (12.6, .2, 'matel')): lens(b, (0, q(z)-1.0, z), r, .85, m)
    for s in (-1, 1): sp_tube(b, [(s*.62, q(z)-.75, z) for z in (11.9+.4*i for i in range(11))], .11, 'steel_e', 10); sp_tube(b, [(s*2.3, -3.6, 11.0), (s*2.6, -2.5, 12.6), (s*2.95, -.6, 12.6), (s*2.4, 1.9, 11.9), (s*.6, 3.5, 11.3)], .2, 'cloth2', 10)
    for z in (11.2, 9.0): clasp(b, (0, q(z)+.35, z), (0, 1, .25), .85)
    t = B(); P = [polar(R(8.2/T)+.5+.12*S1(a*.2), a, 8.2-.9*C_(a*D2R)) for a in range(0, 361, 6)]
    for i, p in enumerate(P[:-1]): t.lathe([(-.2, .02, 'copper'), (-.14, .17, 'copper'), (0, .23, 'copper_e' if i % 5 else 'mate'), (.14, .17, 'copper'), (.2, .02, 'copper')], ax='z', c=tuple(p+V((0, .33, 0))), seg=12)
    sp_tube(t, [p+V((0, .33, 0)) for p in P], .07, 'cloth2', 8); b.add(t.bm)      # a string of beads round it
    pack_(b, -3.75, 5.6, 2.3, 5.6, 2.0); roll(b, (0, -4.3, 12.95), 2.4, .9, 'c_soot'); b.box(-1.6, 1.6, -4.3, -2.6, 9.0, 9.8, 'gun', .06)
    return zap_(b, (3.5, 1.2, 9.4), (1, .35, .1))


def w_i():      # the Parasol: a great patched canopy on a mast
    b = core(B(), 'c_ash'); cloak(b, (3.2, 12.6), lambda u: 4.8-2.8*u**1.15, 'c_clay', 9, .42, 14, 346, seed=61, hem=.4); cape(b, (9.0, 14.0), 'c_sand', seed=62); hood(b, 'c_sand', 4.4, 2.3, 48, seed=63); dark(b, H=3.2)
    lens(b, (.35, .9, 15.2), .55, 1.0, 'visor'); lens(b, (-.6, .9, 15.0), .22, .9, 'matel'); lens(b, (-.3, .9, 14.3), .3, .8, 'visor'); clasp(b); frame(b, 14.2, bars=(5.2,)); pack_(b, -3.75, 5.6, 2.3, 5.6, 2.0); roll(b, (0, -4.4, 13.6), 2.7, .95, 'c_clay')
    P = B(); n = 10; R = 6.2; prof = lambda v: (R*v, 2.5*(1-v**1.9))      # radius, height
    for k in range(n):
        a0 = k*360/n; m = 'clothm' if k % 5 == 0 else ('c_sand', 'c_bone_', 'c_clay')[k % 3]
        def f(u, v, a0=a0):
            r, z = prof(.05+.95*v); s = S1(math.pi*u); return polar(r*(1-.07*s*v**2), a0+u*360/n, z-.32*s*v)
        sheet(P, f, m, 10, 16, .1); sp_tube(P, [polar(prof(v)[0], a0, prof(v)[1]-.09) for v in (.05+.96*i/14 for i in range(15))], .09, 'steel_e', 8); v = .52; P.rod(polar(prof(v)[0], a0, prof(v)[1]-.12), (0, 0, -.6), .06, 'steel', 8); P.lathe([(-.35, .12, 'copper_e'), (-.1, .16, 'copper_e'), (.1, .1, 'copper_e')], ax='z', c=polar(R*1.0, a0, 0), seg=12)
    P.lathe([(-1.0, .4, 'gun'), (-.9, .55, 'steel_e'), (-.4, .55, 'copper'), (-.3, .3, 'steel_e'), (2.35, .3, 'steel_e'), (2.5, .75, 'steel'), (2.65, .6, 'mate'), (3.0, .3, 'copper_e'), (3.5, .04, 'copper_e')], ax='z', seg=28)
    sp_put(b, P, (0, -1.9, 19.7), -7, 'X'); sp_tube(b, sp_curve((0, -3.5, 11.5), (0, -3.7, 15), (0, -2.6, 17), (0, -1.85, 19.5), 22), .27, 'steel_e', 16); lantern(b, (2.6, -.3, 20.0), .75); b.rod((2.6, -.3, 20.2), (2.6, -.3, 21.4), .05, 'steel_e', 8)
    return zap_(b, (3.4, 1.4, 9.6), (1, .35, .1))


def w_j():      # the Signaller: two poles with long pennants, a small dish, a ring of lamps in the hood
    b = core(B(), 'c_moss2'); cloak(b, (2.0, 13.2), lambda u: 4.95-3.0*u**1.05, 'c_slate', 10, .45, 28, 332, seed=71, hem=.3); cape(b, (7.6, 14.0), 'c_moss', a=26, R=4.9, seed=72, hem=.5); hood(b, 'c_moss', 4.7, 2.35, 47, .15, .4, seed=73, rim='clothm'); dark(b)
    t = B(); t.lathe([(.4, 1.1, 'gun'), (.7, 1.3, 'steel_e'), (.95, 1.3, 'dark'), (1.0, 1.0, 'dark'), (.9, .5, 'visor'), (1.0, .02, 'visor')], ax='y', seg=40)
    for k in range(7): a = k*math.tau/8+.5; t.lathe([(.9, .17, 'steel_e'), (1.15, .17, 'steel_e'), (1.17, .12, 'matel' if k in (0, 1, 4) else 'visor'), (1.17, .01, 'matel' if k in (0, 1, 4) else 'visor')], ax='y', c=(1.12*C_(a), 0, 1.12*S1(a)), seg=16)
    sp_put(b, t, (.05, .55, 15.2)); clasp(b); frame(b, 14.4); pack_(b, -3.75, 5.6, 2.3, 5.6, 2.0)
    for s, h, L in ((-1, 23.0, 8.0), (1, 21.4, 6.0)):       # hanging straight down from a short yard, so they hold on to something
        b.rod((s*2.3, -3.65, 10), (s*2.6, -3.9, h), .15, 'steel_e', 14, .1); b.lathe([(h-.1, .1, 'copper'), (h+.1, .24, 'copper_e'), (h+.35, .2, 'copper_e'), (h+.6, .02, 'copper_e')], ax='z', c=(s*2.6, -3.9, 0), seg=16); b.rod((s*2.4, -3.9, h-.4), (s*4.4, -3.9, h-.4), .1, 'steel_e', 10)
        sheet(b, lambda u, v: V((s*(2.75+1.5*u), -3.9+(.32*S1(v*6+u*1.5)+.12*S1(u*6))*v**.7, h-.45-L*v+(.9*abs(2*u-1)*-1+.9 if v > .97 else 0)*1.0)), 'clothm', 10, 34, .07)
        for v in (.25, .4): sheet(b, lambda u, w: V((s*(2.75+1.5*u), -3.9+(.32*S1(v*6+u*1.5)+.12*S1(u*6))*v**.7, h-.45-L*(v+.05*w))), 'c_bone_', 10, 2, .16)
    D = B(); D.lathe([(0, .3, 'gun'), (.1, .5, 'steel_e'), (.25, 1.0, 'steel'), (.75, 1.75, 'steel_e'), (.82, 1.7, 'steel_e'), (.4, 1.0, 'dark'), (.25, .1, 'dark')], ax='z', seg=44); D.rod((0, 0, .2), (0, 0, 1.4), .08, 'copper_e', 10); D.lathe([(1.35, .1, 'copper'), (1.5, .22, 'matel'), (1.7, .05, 'matel')], ax='z', seg=16); along(b, D, (0, -3.6, 17.2), (-.35, .55, .75)); b.rod((0, -3.6, 14.3), (0, -3.6, 17.25), .18, 'steel', 14); b.box(-1.5, 1.5, -5.0, -3.3, 12.9, 14.6, 'dark', .1, 'gun', ins=.25); b.box(-.9, .3, -5.15, -4.9, 13.4, 14.1, 'matel', .03)
    return zap_(b, (3.5, 1.4, 9.4), (1, .35, .1))


def w_k():      # the Thicket: a coat of overlapping cloth leaves
    b = core(B(), 'c_moss2', 4.6); rnd = random.Random(81); rows = 11
    def leaf(p, a, w, l, m, tilt, ph, bk=b):
        o = V((S1(a*D2R), C_(a*D2R), 0)); x = V((C_(a*D2R), -S1(a*D2R), 0)); d = (V((0, 0, -1))*C_(tilt)+o*S1(tilt))
        def f(u, v): s = 2*u-1; ww = w*(math.sin(math.pi*min(1, .12+.88*v**.75))**.7+.02); return p+d*l*v+x*s*ww+o*(-.22*s*s+.3*v*v*(1+.3*S1(ph)))+V((0, 0, .25*v**3))
        sheet(bk, f, m, 6, 8, .08)
    for r_ in range(rows):
        u = r_/(rows-1); z = 3.0+10.9*u; r = 4.55-2.75*u**1.35; n = round(r*6.6)
        for k in range(n):
            a = (k+(r_ % 2)/2)*360/n+rnd.uniform(-2, 2)
            if abs((a+180) % 360-180) < 5 and 3 < r_ < 10: continue
            leaf(polar(r, a, z+rnd.uniform(-.15, .15)), a, .52, rnd.uniform(2.4, 3.1), 'clothm' if rnd.random() < .13 or r_ == 7 and k % 2 else rnd.choice(('c_moss', 'c_moss', 'c_moss2', 'c_ochre')), rnd.uniform(.28, .5), rnd.uniform(0, 6))
    hood(b, 'c_moss2', 4.6, 2.2, 48, seed=83); dark(b)
    for r_ in range(6):
        z = 14.6+r_*.68; q = min(1, max(0, (z-14.7)/3.35)); r = 2.32*math.sqrt(max(.02, 1-q*q)); n = max(4, round(r*6))
        for k in range(n):
            a = (k+(r_ % 2)/2)*360/n
            if abs((a+180) % 360-180) < 50 and z < 17.6: continue
            p = polar(r, a, z); leaf(V((p.x*.92, p.y*1.1+.65, p.z)), a, .5, 1.9, rnd.choice(('c_moss', 'c_moss2', 'c_ochre', 'clothm') if r_ % 2 else ('c_moss', 'c_moss2')), .3+q*.75, rnd.uniform(0, 6))
    lens(b, (.2, .9, 15.3), .36, 1.5, 'matel'); lens(b, (-.5, .9, 14.7), .5, .9, 'visor'); lens(b, (.75, .9, 14.5), .2, 1.0, 'visor'); frame(b, 16.6); pack_(b, -4.0, 5.6, 2.3, 5.6, 2.0)
    for x, h, bend in ((-1.7, 6.0, -1.1), (-.7, 7.2, -.2), (.5, 6.4, .5), (1.6, 7.6, 1.3)):       # cut stalks strapped to the frame, as cover
        P = sp_curve((x, -4.2, 11.6), (x, -4.3, 13.5), (x+bend*.4, -4.4, 15), (x+bend, -4.6, 11.6+h), 20); sp_tube(b, P, .13, 'copper', 10)
        for i in range(8, 21, 2): leaf(P[i], 90+i*137, .3, 1.5, 'c_moss' if i % 3 else 'c_ochre', 1.5, i)
    for z in (13.0, 14.8): b.rod((-2.2, -4.55, z), (2.2, -4.55, z), .1, 'cloth2', 10); b.rod((-2.2, -4.55, z), (-2.2, -3.5, z), .1, 'cloth2', 10); b.rod((2.2, -4.55, z), (2.2, -3.5, z), .1, 'cloth2', 10)
    return zap_(b, (3.4, 1.5, 9.4), (1, .35, .1))


def w_l():      # the Wound One: long bands wound round and round, one gap left open
    b = core(B(), 'c_bone_', 4.8); PR = lambda z: 4.7-2.55*min(1, max(0, (z-1)/12.6))**1.25 if z < 13.6 else 2.15+.35*math.sin(min(1, (z-13.6)/2.4)*math.pi) if z < 16 else 2.15*math.sqrt(max(.0, 1-((z-16)/2.35)**2))
    rnd = random.Random(91); mm = ['c_bone_', 'c_ash', 'c_bone_', 'c_sand', 'c_ash']
    for k in range(24):       # each band leans its own way and lies on the one below
        z = 1.6+k*.73; tl = rnd.uniform(.5, 1.25)*rnd.choice((-1, 1)) if z < 12 else rnd.uniform(-.3, .3); ph = rnd.uniform(0, 360); w = rnd.uniform(.6, .85); m = 'clothm' if k in (4, 13, 18) else mm[k % 5]; gap = 14.3 < z < 16.0; q = .1+.09*(k % 3)
        def f(u, v, z=z, tl=tl, ph=ph, w=w, q=q, gap=gap):
            a = (46+268*u if gap else 360*u); zz = z+tl*S1((a+ph)*D2R)+(v-.5)*2*w; r = PR(max(1, zz))+q+.16*(1-v)+.05*S1(a*5*D2R+k)+(.12*S1((a*3+zz*60)*D2R)); return polar(max(r, .05), a, zz)
        sheet(b, f, m, 72, 6, .12)
    b.lathe([(18.0, 1.3, 'c_bone_'), (18.5, .7, 'clothm'), (18.7, .75, 'clothm'), (18.8, .3, 'copper_e'), (18.95, .02, 'copper_e')], ax='z', seg=32); dark(b, 13.4, 3.6, 1.75, 0)
    t = B(); t.lathe([(-1.5, .34, 'steel_e'), (-1.4, .42, 'steel_e'), (1.4, .42, 'steel_e'), (1.5, .34, 'steel_e')], ax='x', seg=24); sp_put(b, t, (0, 1.35, 15.15)); lens(b, (.55, 1.4, 15.15), .46, .8, 'matel'); lens(b, (-.35, 1.4, 15.15), .2, .7, 'visor'); lens(b, (-.95, 1.3, 15.15), .28, .55, 'visor')
    for a, L, m, s in ((-128, 9.5, 'clothm', 1.15), (-112, 7.0, 'c_sand', .9), (118, 6.0, 'clothm', .9)):       # loose ends hanging from the neck
        def f(u, v): z = 13.6-L*v; return polar(PR(max(1, z))+.65+.18*S1(v*8+a), a+S1(v*5)*3, z)+V((C_(a*D2R), -S1(a*D2R), 0))*(u-.5)*s*1.3
        sheet(b, f, m, 6, 26, .1)
    frame(b, 14.4, bars=(5.2,), out=.17); pack_(b, -3.9, 5.6, 2.3, 5.6, 2.0); b.lathe([(-2.4, .9, 'steel_e'), (-2.3, 1.05, 'dark'), (-.9, 1.05, 'dark'), (-.85, 1.13, 'mate'), (.85, 1.13, 'mate'), (.9, 1.05, 'dark'), (2.3, 1.05, 'dark'), (2.4, .9, 'steel_e'), (2.45, .3, 'copper'), (2.8, .28, 'copper_e'), (2.82, .02, 'copper_e')], ax='x', c=(0, -4.6, 13.75), seg=36); lantern(b, (-2.75, -4.6, 13.2), .8); return zap_(b, (3.4, 1.4, 9.4), (1, .35, .1))


LOOKS = opt.get('looks', ','.join('ABCDEFGHIJKL')).split(','); ITEMS = ['wander'+q for q in LOOKS]
for i_ in ITEMS: CON[i_] = (lambda f: lambda: shade(part('m', f())))(globals()['w_'+i_[-1].lower()]); RIG[i_] = lambda a, b, t: None
