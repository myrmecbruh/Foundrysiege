"""The last four's parts that stand in the game (user's picks, Dec 27), low poly, cut into the pieces the game moves; looks as in gear4.py.
Decoy C, the one-machine band: dbody (drum with eyes, hips at 0 0 4.4), dhorn (its pipe leaves the drum at 0, one each side, turned half round for the other), darm (arm with its cymbal, hinge at 0 on the lid), dkey (turns about y), dthigh and dshin (hang down -z from their joint), dfoot (ankle at 0).
Glider A, the dragonfly: gwfore and gwhind (hinge at 0, spar along x, the chord runs to -y, z up). z up, +y ahead; units of the look times KD and KW.
Bake: python3 zt.py -- designs=../../equipment/scripts/band.py extra=../../equipment/scripts/bit_bake.py out=bake_band res=1536 views=x dev=CPU"""
_h3 = open(os.path.join(ROOT, 'equipment/scripts/heads.py'), encoding='utf-8').read(); exec(compile(_h3.split('# drawn upright')[0], 'heads_head', 'exec'), globals())
exec(compile(open(os.path.join(ROOT, 'equipment/scripts/gear4.py'), encoding='utf-8').read(), 'gear4', 'exec'), globals())
KD, KW = .3, .16; CAP[0] = 24; sc = lambda b, k: (bmesh.ops.transform(b.bm, matrix=Mx.Scale(k, 4), verts=b.bm.verts), b)[1]
HIP, KNEE, THIGH, SHIN = (0, .9, 4.4), 0, 2.15, 2.1


def d_body():      # the lid's hinges at (+-.5, 0, 7.3), the horns' pipes at (+-1.4, 0, 5.9), the key's axle at (0, -1.55, 5.7): all minus 4.4 here
    b = B(); CAP[0] = 32; b.lathe([(4.3, .6, 'gun'), (4.4, 1.5, 'steel_e'), (4.7, 1.7, 'steel'), (4.8, 1.55, 'shoot'), (6.6, 1.55, 'shoot_e'), (6.7, 1.75, 'steel_e'), (7.0, 1.7, 'steel'), (7.1, 1.2, 'steel_e'), (7.4, .6, 'copper'), (7.8, .5, 'copper_e')], ax='z', seg=32); CAP[0] = 24
    for k in range(10): a = k*P2/10; strut(b, (1.6*C_(a), 1.6*S1(a), 4.75), (1.6*C_(a+.31), 1.6*S1(a+.31), 6.7), .12, .12, 'copper_e', 0)
    [eye_(b, (s*.62, 1.5, 6.1), .46) for s in (-1, 1)]; [joint_(b, (s*.5, 0, 7.3), .34, .3) for s in (-1, 1)]
    for a in (60, -60, 180): t = B(); joint_(t, HIP, .5, .38); put(b, t, rz=a)
    bmesh.ops.transform(b.bm, matrix=Mx.Translation((0, 0, -4.4)), verts=b.bm.verts); return sc(b, KD)


def d_horn():
    P = [V(p)-V((1.4, 0, 5.9)) for p in ((1.4, 0, 5.9), (2.4, 0, 5.8), (2.6, .2, 6.8), (3.0, .7, 7.9))]; C = sp_curve(*P, 9); b = B(); sp_tube(b, C, .24, 'copper'); d = C[-1]-C[-2]; t = B(); n, L, R = 7, 2.0, 1.35
    t.lathe([(L*i/n, .26+(R-.35)*(i/n)**2.4, 'copper_e') for i in range(n)]+[(L, R-.05, 'steel_e'), (L+.12, R+.1, 'shoot'), (L+.3, R+.05, 'shoot_e'), (L+.25, R-.15, 'copper')]+[(L*i/n, .16+(R-.42)*(i/n)**2.4, 'dark') for i in (6, 4, 3)]+[(.5, .01, 'black')], ax='z', seg=24); return sc(aim_(b, t, C[-1], d), KD)


def d_arm():      # drawn for the +x side, the cymbal's face to the middle
    b = B(); o = lambda p: (p[0]-.5, p[1], p[2]-7.3); _ho(b, [o(p) for p in ((.5, 0, 7.3), (1.9, 0, 8.4), (2.3, 0, 10.0), (1.2, 0, 11.0))], (.36, .36), (.26, .26), 'steel', (0, 1, 0), 9, 3.2, 3); t = B()
    t.lathe([(.2, .05, 'copper'), (.1, .85, 'copper'), (-.06, 1.68, 'copper'), (0, 1.73, 'copper_e'), (.05, 1.7, 'copper_e'), (.26, .85, 'copper'), (.34, .54, 'copper_e'), (.66, .34, 'copper'), (.74, .1, 'steel_e'), (1.0, .02, 'steel_e')], ax='z', seg=26); return sc(aim_(b, t, o((.55, 0, 11.1)), (1, 0, -.12)), KD)


def d_key(): return sc(key_(B(), (0, 0, 0), (0, -1, 0), 1.2), KD)


def d_thigh(): b = B(); _ho(b, [(0, 0, 0), (0, .08, -THIGH/2), (0, 0, -THIGH)], (.5, .55), (.4, .4), 'steel', (1, 0, 0), 9, 3.2, 2); return sc(joint_(b, (0, 0, -THIGH), .46, .4) or b, KD)


def d_shin(): b = B(); _ho(b, [(0, 0, 0), (0, 0, -SHIN/2), (0, 0, -SHIN)], (.4, .4), (.3, .3), 'dark', (1, 0, 0), 8, 3.2, 1); return sc(joint_(b, (0, 0, -SHIN), .32, .32) or b, KD)


def d_foot():      # the sole at z -.6
    b = B(); p = .7; b.hull([V((x*p, y, z)) for x, y in ((-.5, -.55), (.5, -.55), (-1, 1.3), (1, 1.3), (-.5, 1.75), (.5, 1.75)) for z in (-.6, -.38)]+[V((x, y, -.12)) for x in (-.22, .22) for y in (-.25, .3)], 'shoot', .08); return sc(b, KD)


def wing(L, w, veins):
    b = B(); lead = bell(.45, .5); trail = lambda u: w*(1.1+1.5*math.sin(math.pi*min(1, .12+u*.86))**.7); n, k = 14, 5
    P = lambda u, v: V((L*u, lead(u)-(lead(u)+trail(u))*v, .35*4*v*(1-v)*(1-.5*u))); G = [[P(.04+.96*i/n, j/k) for j in range(k+1)] for i in range(n+1)]; sheet(b, G, 'film', .05)
    T = B(); r = .3; q = []
    for i in range(4): a, e, v = L*.97*i/4, L*.97*(i+1)/4, r*(1-.18*i); q += [(a, v, 'steel_e'), (a+.1, v, 'steel'), (e-.45, v, 'steel'), (e-.43, v*1.3, 'steel_e'), (e-.12, v*1.34, 'green'), (e-.02, v*1.1, 'steel_e')]
    T.lathe([(0, .15, 'gun')]+q+[(L*.97, .03, 'steel_e')], ax='z', seg=9); aim_(b, T, (0, 0, .05), (1, 0, 0)); _tu(b, [g[0] for g in G]+[g[-1] for g in G[::-1]], .1, 'steel_e', 4)
    for i in range(1, veins+1): u = .06+.88*i/(veins+1); _tu(b, [P(min(1, u+.05*v), v) for v in (0, .25, .5, .75, 1)], .085, 'gun', 4)
    for v in (.3, .62): _tu(b, [P(.05+.93*i/9, v) for i in range(10)], .1, 'gun', 4)
    return sc(hinge(b, (0, 0, 0), .75, (0, 0, 1)) or b, KW)


FN = dict(dbody=d_body, dhorn=d_horn, darm=d_arm, dkey=d_key, dthigh=d_thigh, dshin=d_shin, dfoot=d_foot, gwfore=lambda: wing(14.4, 1.0, 11), gwhind=lambda: wing(12.9, 1.15, 11)); LOOKS = ['Z']; ITEMS = list(FN)
for i_ in FN: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN[i_]); RIG[i_] = lambda a, b, t: None
