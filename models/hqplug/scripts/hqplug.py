"""Power connector for the four roof corners of the Anvil, three looks. Built with the zapper's kit (zt.py) and the helpers of pipes/fluid.py.
Decimetres, origin on the roof at (5.1, 2.68) m, x outwards along the Anvil, y outwards to the open side, z up. The roof's edge runs at y 6.4, its end at x 6; the roof's old fitting ends at x -5; beyond the edge the side falls by 1.65 per step.
LOOK[k] = pieces {name: (shape, place)}; PLUG[k](direction in the ground plane) -> [(place of a cable's end, way it leaves)], TURN[k](direction) -> how the pieces turn towards the cable."""
import math
_src = open(os.path.join(ROOT, 'pipes/scripts/fluid.py'), encoding='utf-8').read(); exec(compile(_src.split('# ---------- pipe pieces')[0], 'fluid_head', 'exec'), globals())
pair('yel', '#b98d12', '#dcb23a', '#8d9297', .62, None, .46); pair('pale', '#a9a79d', '#cdc9bc', '#8d9297', .64, None, .42); pair('hull', '#7f868c', '#b4babd', '#a3abae', .6, .6, .44); pair('ink', '#15171a', '#3a3f44', '#8d9297', .7, None, .5)
M['lamp'] = plain('hot_lamp', '#ffd34a', 0, .4, 6); GLOW = ('cool', 'hot', 'cool_water', 'hot_lamp')
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})
RX = lambda a: Mx.Rotation(a*D2R, 4, 'X'); RZ = lambda a: Mx.Rotation(a*D2R, 4, 'Z'); RY = lambda a: Mx.Rotation(a*D2R, 4, 'Y'); T_ = Mx.Translation
CUT = V((0, 1, -1.65)).normalized(); OUTN = V((0, 1.65, 1)).normalized(); EDGE = V((0, 6.4, 0))


def put(b, t, m): bmesh.ops.transform(t.bm, matrix=m, verts=t.bm.verts); return b.add(t.bm)


def claw(b, x, w=.9, L=5.5, m='steel'):       # strap bolted to the roof that hooks over the edge and lies on the sloping side
    b.hull([(x+a, y, z) for a in (-w, w) for y, z in ((1, -.1), (1, .9), (6.6, .9), (6.2, -.3))], m, .14)
    p = lambda s, h: EDGE+CUT*s+OUTN*h
    b.hull([(x+a*(1 if s < L else .7), *p(s, h)[1:]) for a in (-w, w) for s, h in ((-.5, -.2), (-.3, .95), (L, .95), (L+.6, -.2))], m, .14)
    n = OUTN; return b.bolts([(x, *p(s, .95)[1:]) for s in (1.6, L-.8)], n, .3, .22)


def socket(b, m, r=1.15, d=1.5):       # round plug hole along +z of m: collar, dark bore, lit ring at the bottom
    t = B(); ring(t, (0, 0, 0), 'z', r*.72, r*1.3, -.3, d*.35, 'steel', 24); ring(t, (0, 0, 0), 'z', r*.72, r*1.05, d*.3, d, 'yel', 24); ring(t, (0, 0, 0), 'z', r*.5, r*.74, .1, .35, 'lamp', 24)
    t.lathe([(-.3, r*.55, 'ink'), (.12, r*.55, 'ink')], seg=20, ax='z'); t.bolts([(r*1.17*C_(a), r*1.17*S1(a), d*.35) for a in (k*math.tau/6 for k in range(6))], r=.11, h=.1); return put(b, t, m)


# ---------- A: insulator post ----------
def a_post():
    b = B(); q = [(x*s, y*u, z) for s in (-1, 1) for u in (-1, 1) for x, y, z in ((4.3, 2.4, -.1), (2.4, 4.3, -.1), (4.3, 2.4, .7), (2.4, 4.3, .7), (3.3, 1.9, 1.5), (1.9, 3.3, 1.5))]; b.hull(q, 'dark', .16)
    b.bolts([(s*3.3, u*3.3, .95) for s in (-1, 1) for u in (-1, 1)], r=.36, h=.3); b.lathe([(1.4, 2.5, 'steel_e'), (1.9, 2.5, 'steel'), (2.5, 1.9, 'steel_e'), (2.8, 1.7, 'dark')], seg=24, ax='z')
    pr = [(2.7, 1.25, 'pale')]
    for i in range(4): z = 3.0+i*1.55; w = 2.55-.17*i; pr += [(z, 1.25, 'pale'), (z+.12, w*.93, 'pale_e'), (z+.3, w, 'pale'), (z+.48, w*.94, 'pale'), (z+1.0, 1.35, 'pale'), (z+1.3, 1.25, 'pale')]
    b.lathe(pr+[(9.3, 1.25, 'pale')], seg=32, ax='z')
    b.lathe([(9.1, 1.7, 'steel_e'), (9.5, 2.05, 'yel'), (10.3, 2.05, 'steel_e'), (10.55, 1.8, 'dark'), (12.5, 1.8, 'steel_e'), (12.8, 2.05, 'steel'), (13.2, 2.05, 'steel_e'), (13.7, 1.3, 'steel'), (14.0, .7, 'lamp'), (14.35, .55, 'lamp')], seg=32, ax='z')
    for k in range(8): socket(b, RZ(k*45+22.5) @ T_((1.7, 0, 11.55)) @ RY(90), .55, .75)
    claw(b, 0, 1.0, 5.0); return b


def a_plug(d, dirs=0): a = round((math.degrees(math.atan2(d[1], d[0]))-22.5)/45)*45+22.5; u = RZ(a) @ V((1, 0, 0)); return u*2.3+V((0, 0, 11.55)), u


# ---------- B: armoured junction block hooked over the edge, three ports with flip lids ----------
B_AT = [(RZ(0) @ T_((5.35, -.6, 3.1)) @ RY(90), 0), (RZ(45) @ T_((6.35, 0, 3.1)) @ RY(90), 45), (RZ(90) @ T_((5.75, .6, 3.1)) @ RY(90), 90)]
def b_block():
    b = B(); f = [(-4.4, -5), (4.3, -5), (5.3, -4), (5.3, 3.0), (3.0, 5.5), (-3.4, 5.5), (-4.4, 4.5)]
    b.hull([(x*(1.05 if z < 1 else 1), y*(1.05 if z < 1 else 1), z) for x, y in f for z in (-.1, .8)], 'dark', .14)
    b.hull([(x, y, z) for x, y in f for z in (.7, 5.2)]+[(x*.82, y*.82, 6.3) for x, y in f], 'hull', .22, 'dark', ins=.45, dep=-.14, minA=14)
    for x in (-2.9, .9): claw(b, x, 1.0, 6.5)
    for y in (-2.9, 2.9): b.hull([(x, y+w, z) for w in (-.45, .45) for x, z in ((-4.75, 0), (-4.75, 5.3), (-3.5, 6.75), (3.2, 6.75), (3.2, 6.1), (-3.8, 6.1))], 'steel', .12)
    for m, a in B_AT: socket(b, m, 1.5, 1.0)
    for k in range(5): b.hull([(-2.4+k*1.15+w, y, z) for w in (-.3, .3) for y in (-1.7, 1.7) for z in (6.2, 6.75)], 'ink', .1)
    return b


def b_lid():       # hinge at 0 along y, hangs down (-z) in front of a port that looks to +x
    b = B(); b.lathe([(.05, 1.75, 'steel_e'), (.2, 1.9, 'yel_e'), (.55, 1.9, 'yel'), (.75, 1.6, 'yel_e'), (.8, .8, 'dark')], seg=28, ax='x', c=(0, 0, -2.2)); b.hull([(x, y, z) for x in (.1, .7) for y in (-.7, .7) for z in (-.9, .25)], 'yel', .1); return b.rod((.3, -1.25, 0), (.3, 1.25, 0), .28, 'steel_e', 12)


def b_plug(d, dirs=0): a = math.degrees(math.atan2(d[1], d[0])); k = min(range(3), key=lambda i: abs(B_AT[i][1]-a)); m = B_AT[k][0]; return m @ V((0, 0, 1.0)), (m.to_3x3() @ V((0, 0, 1)))


# ---------- C: swivelling arm that holds the cable out towards where it goes ----------
def c_base():
    b = B(); b.lathe([(-.1, 4.3, 'dark_e'), (.6, 4.3, 'dark'), (1.1, 3.7, 'dark_e'), (1.3, 3.0, 'steel'), (1.9, 3.0, 'steel_e')], seg=12, ax='z', a0=math.pi/12); b.bolts([(3.95*C_(a), 3.95*S1(a), .8) for a in (k*math.pi/3 for k in range(6))], r=.3, h=.25)
    for k in range(24): put(b, B().hull([(x, y, z) for x in (2.85, 3.25) for y in (-.2, .2) for z in (1.35, 1.85)], 'steel', .05), RZ(k*15))
    return claw(b, 0, 1.1, 5.5)


NOZ = (-52, 0, 52); HD = V((4.6, 0, 11.9))
def c_arm():      # turns round z, reaches to +x
    b = B(); b.lathe([(1.9, 2.75, 'dark_e'), (2.3, 2.75, 'dark'), (2.7, 2.3, 'dark_e')], seg=28, ax='z')
    for s in (-1, 1): b.hull([(x, s*y, z) for y in (1.05, 1.7) for x, z in ((-2.0, 2.5), (1.4, 2.5), (-.7, 5.0), (-1.9, 4.6))], 'hull', .14)
    sh = V((-1.0, 0, 4.0)); b.rod(sh+V((0, -2.0, 0)), sh+V((0, 2.0, 0)), .62, 'steel_e', 16)
    def beam(p, q, w0, w1, h0, h1, m, pan=None):
        u = (q-p).normalized(); n = V((-u.z, 0, u.x)); b.hull([c+V((0, s*w, 0))+n*o*h for c, w, h in ((p-u*.8, w0, h0*.7), (p, w0, h0), (q, w1, h1), (q+u*.6, w1, h1*.7)) for s in (-1, 1) for o in (-1, 1)], m, .16, pan, ins=.25, dep=-.1, minA=3)
    beam(sh, HD, 1.0, .85, 1.55, 1.1, 'hull', 'dark'); m = sh.lerp(HD, .62); u = (HD-sh).normalized(); n = V((-u.z, 0, u.x))
    b.hull([m+u*a+V((0, s*1.1, 0))+n*o*1.5 for a in (-.55, .55) for s in (-1, 1) for o in (-1, 1)], 'yel', .1)
    r0, r1 = V((1.75, 0, 3.0)), sh.lerp(HD, .7)-n*1.2; b.rod(r0, r0.lerp(r1, .58), .52, 'dark', 14); b.rod(r0.lerp(r1, .5), r1, .3, 'steel_e', 12); b.rod(r0+V((0, -.9, 0)), r0+V((0, .9, 0)), .42, 'steel_e', 12)
    for s in (-1, 1): b.hull([(x, s*y, z) for y in (.75, 1.15) for x, z in ((1.0, 2.5), (2.3, 2.5), (2.15, 3.4), (1.35, 3.4))], 'steel', .1)
    for s in (-1, 1): b.hull([HD+V((x, y, s*z)) for z in (1.25, 1.9) for x, y in ((-1.5, -.9), (-1.5, .9), (.3, 1.75), (1.6, 1.3), (1.6, -1.3), (.3, -1.75))], 'steel', .16); b.lathe([(s*1.85, 1.0, 'yel_e'), (s*2.2, 1.0, 'yel'), (s*2.35, .7, 'lamp'), (s*2.5, .5, 'lamp')], seg=20, ax='z', c=HD)
    b.lathe([(-1.35, 1.5, 'dark'), (1.35, 1.5, 'dark')], seg=24, ax='z', c=HD)
    for a in NOZ: put(b, B().lathe([(.8, .95, 'dark'), (1.7, .95, 'yel_e'), (1.9, 1.05, 'yel'), (2.5, 1.05, 'yel_e'), (2.65, .8, 'lamp'), (2.75, .75, 'ink')], seg=20, ax='x'), T_(HD) @ RZ(a))
    sweep(b, bend([(-1.7, 0, 2.6), (-3.0, 0, 3.4), (-2.6, 0, 7.2), HD+V((-2.2, 0, 1.6)), HD+V((-.5, 0, .5))], 1.6), .38, 'ink', 10); return b


ang = lambda d: math.degrees(math.atan2(d[1], d[0]))
def c_mean(dirs): return ang(sum((V(d).normalized() for d in dirs), V()))
def c_plug(d, dirs): a = c_mean(dirs); f = lambda q: (ang(q)-a+180) % 360-180; r = f(d); n = 0 if len(dirs) < 2 else min(NOZ, key=lambda q: abs(q-r)) if len(dirs) > 2 else math.copysign(52, r); u = RZ(a+n) @ V((1, 0, 0)); return RZ(a) @ HD+u*2.7, u


# ---------- P: the one in the game. Look A, but the post sinks into the roof behind two hinged lids while no cable hangs on it (user, Jan 1) ----------
DROP = 12.6       # how far it sinks, decimetres
def sock(b, m, r, d): t = B(); ring(t, (0, 0, 0), 'z', r*.7, r*1.25, -.2, d, 'yel', 14); t.lathe([(-.2, r*.72, 'lamp'), (d*.35, r*.72, 'lamp')], seg=12, ax='z'); t.lathe([(0, r*.45, 'ink'), (d*.6, r*.45, 'ink')], seg=10, ax='z'); return put(b, t, m)
def p_base():
    b = B(); q = [(x*s, y*u, z) for s in (-1, 1) for u in (-1, 1) for x, y, z in ((4.3, 2.4, -.1), (2.4, 4.3, -.1), (4.3, 2.4, .7), (2.4, 4.3, .7), (3.4, 2.0, 1.5), (2.0, 3.4, 1.5))]; b.hull(q, 'dark', .16); b.bolts([(s*3.3, u*3.3, .95) for s in (-1, 1) for u in (-1, 1)], r=.36, h=.3)
    b.lathe([(1.4, 2.8, 'ink'), (1.55, 2.8, 'ink')], seg=28, ax='z'); ring(b, (0, 0, 0), 'z', 2.72, 3.15, 1.35, 2.0, 'steel', 28)
    for s in (-1, 1):
        for y in (-1.15, 1.15): b.hull([(s*x, y+w, z) for w in (-.28, .28) for x, z in ((3.0, 1.2), (3.75, 1.0), (3.7, 2.35), (3.2, 2.55))], 'steel', .1)
    return claw(b, 0, 1.0, 5.0)
def p_post():
    b = B(); b.lathe([(1.0, 2.45, 'dark'), (1.7, 2.5, 'steel_e'), (1.95, 2.5, 'steel'), (2.5, 1.9, 'steel_e'), (2.8, 1.7, 'dark')], seg=24, ax='z'); pr = [(2.7, 1.25, 'pale')]
    for i in range(4): z = 3.0+i*1.55; w = 2.5-.17*i; pr += [(z, 1.25, 'pale'), (z+.14, w*.95, 'pale_e'), (z+.38, w, 'pale'), (z+1.0, 1.35, 'pale'), (z+1.3, 1.25, 'pale')]
    b.lathe(pr+[(9.3, 1.25, 'pale')], seg=24, ax='z')
    b.lathe([(9.1, 1.7, 'steel_e'), (9.5, 2.05, 'yel'), (10.3, 2.05, 'steel_e'), (10.55, 1.8, 'dark'), (12.5, 1.8, 'steel_e'), (12.8, 2.05, 'steel'), (13.2, 2.05, 'steel_e'), (13.7, 1.3, 'steel'), (14.0, .7, 'lamp'), (14.35, .55, 'lamp')], seg=24, ax='z')
    for k in range(8): sock(b, RZ(k*45+22.5) @ T_((1.7, 0, 11.55)) @ RY(90), .58, .6)
    return b
def p_lid():       # half a round lid, its hinge along y at 0, reaches to -x 3.25; the other one is turned round
    b = B(); A_ = [math.pi/2+i*math.pi/12 for i in range(13)]; b.hull([(-3.22+2.95*abs(C_(a)), 2.95*S1(a), z) for a in A_ for z in (-.2, .18)]+[(-3.22+2.4*abs(C_(a)), 2.4*S1(a), .5) for a in A_], 'hull', .1)
    b.hull([(x, y, z) for y in (-.75, .75) for x, z in ((-2.6, .35), (-.1, -.05), (-.1, .45), (-2.5, .78))], 'yel', .1); return b.rod((0, -1.6, 0), (0, 1.6, 0), .27, 'steel_e', 10)
HX, HZ, LID = 3.35, 2.2, 122
ease = lambda t: (lambda q: q*q*(3-2*q))(max(0, min(1, t)))
def P_AT(t):       # t 0 = shut, 1 = up
    a = ease(t/.4)*LID; return dict(post=T_((0, 0, -DROP*(1-ease((t-.25)/.75)))), lid0=T_((HX, 0, HZ)) @ RY(a), lid1=RZ(180) @ T_((HX, 0, HZ)) @ RY(a))


LOOK = dict(P=dict(base=(p_base, Mx()), post=(p_post, Mx()), lid0=(p_lid, Mx()), lid1=(p_lid, Mx())), A=dict(post=(a_post, Mx())), B=dict(block=(b_block, Mx()), **{f'lid{i}': (b_lid, RZ(a) @ T_(RZ(-a) @ m @ V((0, 0, .95))+V((.1, 0, 2.35)))) for i, (m, a) in enumerate(B_AT)}), C=dict(base=(c_base, Mx()), arm=(c_arm, Mx())))
PLUG = dict(P=a_plug, A=a_plug, B=b_plug, C=c_plug)
def TURN(k, dirs, t=None):
    if k == 'P': return P_AT((1 if dirs else 0) if t is None else t)
    if k == 'C': return dict(arm=RZ(c_mean(dirs)) if dirs else RZ(45))
    if k == 'B': return {f'lid{i}': RY(-118) if any((b_plug(d)[1]-(m.to_3x3() @ V((0, 0, 1)))).length < .1 for d in dirs) else Mx() for i, (m, a) in enumerate(B_AT)}
    return {}


def mk(k):
    def f():
        globals()['targets'] = lambda: None
        for n, (g, at) in LOOK[k].items(): part(n, g())
        PARTS[k]['root'].scale = (.1,)*3
    return f


for k in opt.get('looks', 'ABC'): CON[k] = mk(k); POSE[k] = lambda m: {}; INFO[k] = {}
