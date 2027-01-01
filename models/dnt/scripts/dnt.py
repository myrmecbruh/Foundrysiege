"""The DO NOT TOUCH button inside the Anvil, three looks for the picker. Built with the zapper's kit (drone/scripts/zt.py) and the helpers of pipes/fluid.py.
Decimetres, x right, y away from the player (front = -y), z up, stands on 0. No letters: stripes, a struck ring and claw marks do the warning.
LOOK[k] = pieces {name: (shape, pivot, parent)}; OPENS[k](t) = how the guard moves, t 0 shut to 1 open; the button goes down PRESS along its own axis."""
import math
_src = open(os.path.join(ROOT, 'pipes/scripts/fluid.py'), encoding='utf-8').read(); exec(compile(_src.split('# ---------- pipe pieces')[0], 'fluid_head', 'exec'), globals())
pair('yel', '#c08c10', '#dcae3a', '#8d9297', .63, None, .46); pair('ink', '#15171a', '#3a3f44', '#8d9297', .64, None, .5); pair('red', '#a80d10', '#d8282a', '#c9a9a0', .74, .05, .28); pair('pale', '#b9b2a2', '#d2ccbc', '#8d9297', .62, None, .5)
M['ember'] = plain('hot_ember', '#ff2a12', 0, .4, 5); GLOW = ('cool', 'hot', 'cool_water', 'hot_ember')
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})
RX = lambda a: Mx.Rotation(a*D2R, 4, 'X'); RZ = lambda a: Mx.Rotation(a*D2R, 4, 'Z'); RY = lambda a: Mx.Rotation(a*D2R, 4, 'Y'); T_ = Mx.Translation


def put(b, t, m): bmesh.ops.transform(t.bm, matrix=m, verts=t.bm.verts); return b.add(t.bm)


def stripe(b, w, h, d, n, m0='yel', m1='ink', lean=.8):
    """a striped bar: w long (x, round 0), h high (z), d deep, one solid piece; the stripes are cut into it, so nothing sticks out"""
    t = bmesh.new(); bv = min(h, d)*.16; P = [(-h/2+bv, -d/2), (h/2-bv, -d/2), (h/2, -d/2+bv), (h/2, d/2), (-h/2, d/2), (-h/2, -d/2+bv)]
    xs = [-w/2+w*i/n for i in range(n+1)]; R = []
    for i, x in enumerate(xs): R.append([t.verts.new((max(-w/2, min(w/2, x+(z*lean if 0 < i < n else 0))), y, z)) for z, y in P])
    for i, (a, c) in enumerate(zip(R, R[1:])):
        for k in range(6): t.faces.new((a[k], a[(k+1) % 6], c[(k+1) % 6], c[k])).material_index = MI[(m1 if i % 2 else m0)+('_e' if k in (1, 5) else '')]
    for e in (R[0], R[-1]): t.faces.new(e).material_index = MI['steel_e']
    bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(t)


def sign(b, m, r=1.15):        # struck ring: pale disc, red hoop and bar
    t = B(); t.lathe([(0, r*1.12, 'steel_e'), (.12, r*1.12, 'steel_e'), (.16, r, 'pale'), (.17, r*.98, 'pale')], seg=24, ax='z'); ring(t, (0, 0, 0), 'z', r*.74, r*.98, .1, .27, 'red', 28)
    put(t, B().box(-r*.8, r*.8, -r*.11, r*.11, .1, .25, 'red', .03), RZ(-45)); t.bolts([(r*1.05*C_(a), r*1.05*S1(a), .12) for a in (.8, 2.36, 3.93, 5.5)], r=.06, h=.06); return put(b, t, m)


def claws(b, m, s=1):        # a triangle plate with three torn slits that glow
    t = B(); t.hull([(C_(a)*1.5*s, S1(a)*1.5*s, z) for a in (math.pi/2, math.pi*7/6, math.pi*11/6) for z in (0, .2)], 'yel', .1)
    for i, x in enumerate((-.42, 0, .42)): h = (.62, .95, .62)[i]*s; t.hull([(x*s+o, y*h-.12*s, z) for o, y in ((-.09, -.35), (.09, -.3), (.16, .5), (0, .62)) for z in (.14, .25)], 'ember', 0)
    return put(b, t, m)


def mush(r, h, stem=1.2, m='red'):       # a mushroom button, its seat at 0, axis z
    p = [(-stem, r*.52, 'steel_e'), (-.05, r*.52, 'steel'), (0, r*.93, m+'_e'), (h*.12, r, m), (h*.45, r, m), (h*.66, r*.95, m), (h*.82, r*.84, m), (h*.92, r*.66, m), (h*.98, r*.4, m), (h, .12, m)]
    return B().lathe(p, seg=32, ax='z')


def collar(b, r, m, h=.55):       # lit gap, then a stepped steel ring the button sinks into
    t = B(); ring(t, (0, 0, 0), 'z', r+.06, r+.3, -.1, h*.55, 'ember', 32); ring(t, (0, 0, 0), 'z', r+.28, r+.62, -.1, h, 'steel', 32); ring(t, (0, 0, 0), 'z', r+.6, r+1.0, -.1, h*.5, 'dark', 32)
    return put(b, t.bolts([((r+.8)*C_(a), (r+.8)*S1(a), h*.5) for a in (k*math.tau/8+.2 for k in range(8))], r=.11, h=.1), m)


# ---------- A: console with a barred cage that flips up ----------
AT = T_((0, -.25, 10.2)) @ RX(24)
def a_body():
    b = B(); b.hull([(x*s, y, z) for s in (-1, 1) for x, y, z in ((3.3, -2.9, 0), (3.3, 3.1, 0), (3.3, -2.9, .7), (3.3, 3.1, .7), (2.7, -2.3, 1.3), (2.7, 2.7, 1.3))], 'dark', .16)
    b.hull([(x*s, y, z) for s in (-1, 1) for x, y, z in ((2.1, -1.7, 1.2), (2.1, 2.3, 1.2), (1.8, -1.35, 7.4), (1.8, 2.3, 7.4))], 'pale', .2, 'dark', ins=.3, dep=-.12)
    b.hull([(x*s, y, z) for s in (-1, 1) for x, y, z in ((1.9, -1.5, 7.0), (1.9, 2.4, 7.0), (3.1, -3.2, 8.3), (3.1, 2.8, 8.3), (3.1, -3.2, 8.9), (3.1, 2.8, 11.4))], 'dark', .18)
    for s in (-1, 1):
        b.hull([(s*x, y, z) for x in (1.9, 2.45) for y, z in ((-1.1, 1.2), (.5, 1.2), (.4, 7.6), (-.9, 7.6))], 'steel', .12); sweep(b, bend([(s*1.5, 2.3, 7.0), (s*1.5, 3.05, 6.6), (s*1.5, 3.05, 1.6), (s*1.5, 2.4, 1.0)], .6), .28, 'ink', 10)
    put(b, stripe(B(), 6.4, 1.15, .7, 9), T_((0, -3.15, 8.72)))
    for s in (-1, 1): put(b, stripe(B(), 5.9, .6, .5, 9), T_((s*3.05, -.2, 10.25)) @ RZ(90*s) @ RY(-24*s))
    sign(b, T_((0, -1.62, 4.7)) @ RX(90-3.2), 1.25); collar(b, 1.75, AT); return b.bolts([(s*2.95, y, .7) for s in (-1, 1) for y in (-2.5, 2.7)], r=.2, h=.16)


def a_cage():      # hinge at 0, bars reach forward (-y)
    b = B(); ring(b, (0, -2.75, .55), 'z', 2.15, 2.6, -.2, .25, 'yel', 32)
    for k in range(4):
        a = k*math.pi/4+math.pi/8; sweep(b, [V((C_(a)*2.37*C_(q), -2.75+S1(a)*2.37*C_(q), .7+2.25*S1(q))) for q in (i*math.pi/16 for i in range(17))], .17, 'steel', 8)
    b.lathe([(2.6, .5, 'steel_e'), (2.72, .72, 'yel_e'), (3.05, .72, 'yel_e'), (3.15, .4, 'steel_e')], seg=16, ax='z', c=(0, -2.75, 0))
    b.hull([(x, y, z) for x in (-1.1, 1.1) for y in (-.5, .15) for z in (.1, .65)], 'yel', .1); b.rod((-1.5, 0, .3), (1.5, 0, .3), .3, 'steel_e', 12); return b.hull([(x, y, z) for x in (-.5, .5) for y in (-5.75, -5.2) for z in (.35, .75)], 'red', .1)


# ---------- B: fat drum, two striped bars crossed over the button ----------
BT = T_((0, 0, 8.3)) @ RX(16)
def b_body():
    b = B(); b.lathe([(0, 4.0, 'dark_e'), (.5, 4.0, 'dark'), (.9, 3.5, 'dark_e'), (1.1, 3.0, 'pale'), (5.3, 2.75, 'pale_e'), (5.5, 2.9, 'steel_e'), (5.9, 2.9, 'dark')], seg=12, ax='z', a0=math.pi/12)
    for k in range(6): a = k*math.pi/3+math.pi/6; put(b, B().hull([(x, y, z) for x in (-.42, .42) for y, z in ((-3.75, .5), (-2.6, .5), (-3.25, 6.0), (-2.5, 6.0))], 'steel', .12), RZ(k*60+30))
    put(b, B().lathe([(-2.6, 2.7, 'dark'), (-1.5, 3.75, 'dark_e'), (-1.2, 3.95, 'dark'), (-.15, 3.95, 'steel_e'), (0, 3.75, 'dark')], seg=32, ax='z'), BT)
    for k in range(16): put(b, B().hull([(x+(.28 if z > -.7 else -.28), y, z) for x in (-.33, .33) for y in (-4.02, -3.8) for z in (-1.15, -.25)], 'yel' if k % 2 else 'ink', .03), BT @ RZ(k*22.5))
    for s in (-1, 1): put(b, B().hull([(s*3.05+x, y, z) for x in (-.62, .62) for y in (-3.35, -2.1) for z in (-.9, .95)], 'steel', .15), BT)
    sign(b, T_((0, -2.95, 3.3)) @ RX(90-3.3), 1.15); return collar(b, 2.35, BT, .6)


def b_bar(s):       # pivot at 0, lies along -s x / +y over the button
    b = B(); L = 8.3; put(b, stripe(B(), L, .95, .62, 11), RZ(s*-44.5) @ T_((-s*L/2+s*.4, 0, 0)) @ RX(-90)); b.lathe([(-.5, .72, 'steel_e'), (.42, .72, 'steel_e'), (.55, .6, 'dark'), (.6, .3, 'steel_e')], seg=18, ax='z'); return b


# ---------- D: the pick [gospel] (user, Jan 1): "Put the button on the ceiling. Console B, cage A, no pedestal" ----------
# Here z points DOWN into the room: 0 = underside of the middle roof beam (half width BEAM), front = where you come in
BEAM = 1.3; DT = T_((0, 0, 4.5)) @ RX(16)
def d_body():
    b = B(); b.hull([(x*s, y*q, z) for s in (-1, 1) for q in (-1, 1) for x, y in ((2.6, 1.9), (2.0, 2.5)) for z in (0, .6)], 'dark', .14)
    for s in (-1, 1):
        for q in (-1, 1): b.hull([(s*x, q*1.2+y, z) for x in (BEAM+.03, BEAM+.5) for y in (-.5, .5) for z in (-2.2, .3)], 'steel', .12); b.rod((s*(BEAM+.4), q*1.2, -1.4), (s*(BEAM+.72), q*1.2, -1.4), .24, 'steel_e', 6)
    b.bolts([(s*2.0, q*1.5, .6) for s in (-1, 1) for q in (-1, 1)], r=.24, h=.2)
    b.lathe([(.5, 2.0, 'steel_e'), (.8, 2.0, 'steel'), (1.0, 1.5, 'gun'), (2.6, 1.5, 'steel_e')], seg=24, ax='z')
    for s in (-1, 1): sweep(b, bend([(s*2.1, .4, .3), (s*2.9, .4, 1.3), (s*2.9, .4, 2.6), (s*2.3, .4, 3.0)], .7), .27, 'ink', 10)
    put(b, B().lathe([(-2.5, 1.6, 'dark'), (-2.2, 2.5, 'dark_e'), (-1.5, 3.75, 'dark_e'), (-1.2, 3.95, 'dark'), (-.15, 3.95, 'steel_e'), (0, 3.75, 'dark')], seg=32, ax='z'), DT)
    for k in range(16): put(b, B().hull([(x+(.28 if z > -.7 else -.28), y, z) for x in (-.33, .33) for y in (-4.02, -3.8) for z in (-1.15, -.25)], 'yel' if k % 2 else 'ink', .03), DT @ RZ(k*22.5))
    for s in (-1, 1): put(b, B().hull([(s*1.75+x, y, z) for x in (-.3, .3) for y in (3.1, 4.25) for z in (-.9, .75)], 'steel', .12), DT)
    return collar(b, 2.35, DT, .5)


def warn(r=1.5):      # "add warning triangle on cage" [gospel] (user, Jan 1): yellow plate, black rim and mark, round corners; apex +y, faces +z
    def tri(q, z0, z1, m, bev): return [(q*1.0*C_(a)+q*.2*C_(a+d), q*1.0*S1(a)+q*.2*S1(a+d), z) for a in (math.pi/2, math.pi*7/6, math.pi*11/6) for d in (-1.05, -.5, 0, .5, 1.05) for z in (z0, z1)], m, bev
    b = B(); b.hull(*tri(r, 0, .24, 'ink', .05)); b.hull(*tri(r*.76, .1, .3, 'yel', .03)); [b.box(x-.2, x+.2, -.5, .1, -.5, .05, 'steel', .06) for x in (-.72, .72)]     # two clamps hold it on the bars
    b.hull([(x, y, z) for x, y in ((-.17*r, .56*r), (.17*r, .56*r), (-.07*r, -.14*r), (.07*r, -.14*r)) for z in (.2, .37)], 'ink', .03); b.hull([(x*r, y*r, z) for x, y in ((0, -.22), (.12, -.34), (0, -.46), (-.12, -.34)) for z in (.2, .37)], 'ink', .03); return b


def d_cage():      # A's cage, grown to fit B's button; hinge at 0
    b = a_cage()
    for v in b.bm.verts: v.co.x *= 1.3; v.co.y *= 1.3; v.co.z *= 1.06
    e = 47*D2R; return put(b, warn(), T_((0, -3.575-3.2*C_(e), .74+2.5*S1(e))) @ RX(47) @ RZ(180))


# ---------- C: armoured bud, six petals fold down and the button rises ----------
def c_body():
    b = B(); b.lathe([(0, 3.4, 'dark_e'), (.5, 3.4, 'dark'), (1.0, 2.6, 'dark_e'), (1.3, 1.9, 'steel'), (1.9, 1.6, 'steel_e'), (2.1, 1.6, 'pale'), (5.6, 1.5, 'pale_e'), (5.9, 1.9, 'steel_e'), (6.6, 2.7, 'dark'), (7.3, 2.95, 'steel_e'), (7.6, 2.95, 'dark'), (7.7, 2.4, 'ink'), (7.3, 2.1, 'ink')], seg=12, ax='z', a0=math.pi/12)
    for k in range(3): a = k*120+60; put(b, B().hull([(x, y, z) for x in (-.5, .5) for y, z in ((-3.9, 0), (-1.4, 0), (-3.9, .7), (-2.0, 2.7), (-1.4, 2.7))], 'steel', .14), RZ(a)); sweep(b, [RZ(a+60) @ V(p) for p in bend([(0, -1.5, 5.4), (0, -2.3, 5.0), (0, -2.3, 2.4), (0, -1.7, 1.6)], .6)], .26, 'ink', 10)
    for k in range(18): put(b, B().hull([(x+(.22 if z > 7 else -.2), y-(.26 if z > 7 else 0), z) for x in (-.28, .28) for y in (-2.78, -2.5) for z in (6.68, 7.22)], 'yel' if k % 2 else 'ink', .03), RZ(k*20))
    for k in range(6): put(b, B().hull([(x, y, z) for x in (-.55, .55) for y in (-3.15, -2.5) for z in (7.3, 7.95)], 'steel', .1), RZ(k*60))
    claws(b, T_((0, -1.62, 4.0)) @ RX(90-1.7), .85); ring(b, (0, 0, 7.55), 'z', 1.75, 2.1, 0, .25, 'ember', 32); return b


def c_lift():       # the piston and seat, at 0 = shut
    b = B(); b.lathe([(-3, 1.0, 'steel'), (0, 1.0, 'steel_e'), (.15, 1.95, 'dark_e'), (.55, 1.95, 'steel_e'), (.7, 1.75, 'dark')], seg=24, ax='z'); return b


def c_petal():       # hinge at 0 on the front (-y), curves up and in to the middle at y 2.85, z 4.4
    b = B(); t = bmesh.new(); N = 9; rows = []
    for q in (0, 1):
        R = []
        for i in range(N+1):
            f = i/N; a = f*88*D2R; r, z = (2.72+.32*S1(math.pi*min(1, f*1.2)))*C_(a)**.72+.02, .3+4.3*S1(a)**.95; r -= q*.28*(1-.5*f); z -= q*.26*f; w = math.tan(29.2*D2R)*r; g = .36
            R.append([t.verts.new((x, 2.85-r*(1 if abs(x) < w*.9 else 1), z)) for x in (-w, -w*g, w*g, w)])
            for j in (0, 3): R[-1][j].co.y += .0
        rows.append(R)
    O, I = rows; fc = lambda v, m: setattr(t.faces.new(v), 'material_index', MI[m])
    for i in range(N):
        for j in range(3): m = ('yel' if (i//2) % 2 == 0 else 'ink') if j == 1 and 1 <= i < 7 else 'dark' if i < N-1 else 'steel_e'; fc((O[i][j], O[i][j+1], O[i+1][j+1], O[i+1][j]), m); fc((I[i][j+1], I[i][j], I[i+1][j], I[i+1][j+1]), 'gun')
        for j in (0, 3): fc((O[i][j], O[i+1][j], I[i+1][j], I[i][j]), 'steel_e')
    for i in (0, N):
        for j in range(3): fc((O[i][j], O[i][j+1], I[i][j+1], I[i][j]), 'steel_e')
    bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t); b.rod((-1.0, 0, 0), (1.0, 0, 0), .3, 'steel_e', 12); return b.hull([(x, y, z) for x in (-.5, .5) for y in (-.3, .3) for z in (-.1, 1.1)], 'steel', .1)


LOOK = dict(
 D=dict(m=(d_body, Mx()), btn=(lambda: mush(2.35, 1.5), DT @ T_((0, 0, .15))), cage=(d_cage, DT @ T_((0, 3.6, .3)))),
 A=dict(m=(a_body, Mx()), btn=(lambda: mush(1.75, 1.25), AT @ T_((0, 0, .25))), cage=(a_cage, AT @ T_((0, 2.75, .25)))),
 B=dict(m=(b_body, Mx()), btn=(lambda: mush(2.35, 1.5), BT @ T_((0, 0, .15))), barl=(lambda: b_bar(-1), BT @ T_((-3.05, -2.75, 1.95))), barr=(lambda: b_bar(1), BT @ T_((3.05, -2.75, 2.62)))),
 C=dict(m=(c_body, Mx()), lift=(c_lift, T_((0, 0, 7.5))), btn=(lambda: mush(1.6, 1.15), T_((0, 0, 8.3))), **{f'p{k}': (c_petal, RZ(k*60) @ T_((0, -2.85, 7.65))) for k in range(6)}))
OPENS = dict(D=lambda t: dict(cage=RX(-105*t)), A=lambda t: dict(cage=RX(-112*t)), B=lambda t: dict(barl=RZ(64*t), barr=RZ(-64*t)), C=lambda t: dict(lift=T_((0, 0, 1.7*t)), btn=T_((0, 0, 1.7*t)), **{f'p{k}': RX(80*t) for k in range(6)}))


def mk(k):
    def f():
        globals()['targets'] = lambda: None     # the zapper's landscape isn't needed
        for n, (g, at) in LOOK[k].items(): part(n, g())
        PARTS[k]['root'].scale = (.1,)*3
    return f


for k in opt.get('looks', 'ABC'): CON[k] = mk(k); POSE[k] = lambda m: {}; INFO[k] = {}


def dnt_pose(k, t=0, press=0):
    O = OPENS[k](t)
    for n, (g, at) in LOOK[k].items(): PARTS[k][n].matrix_local = at @ O.get(n, Mx()) @ T_((0, 0, -press if n == 'btn' else 0))
