"""The ground drone (the walker), three looks for the picker (user, Dec 25: "Desynced style. Ground pathing till upper tiers [...] module(s) on their backs"). Uses the helpers of drone.py.
Decimetres, x right, y forward, z up, feet at 0. Pieces are drawn at their joint so the game can move them: body, upper leg (hinge at 0), lower leg (knee at 0), wheel (axle at 0).
Every look: about 1.3 m long, lifts its feet over a belt (.25 m), a bed for goods in front, a clamp deck for one small module on its back."""
_d = open(os.path.join(ROOT, 'drone/scripts/drone.py'), encoding='utf-8').read(); exec(compile(_d.split('# ---------- A: a small gunship')[0], 'drone_head', 'exec'), globals())


def at(b, t, a=0, loc=(0, 0, 0), ax='Z'): bmesh.ops.transform(t.bm, matrix=Mx.Translation(loc) @ Mx.Rotation(a*D2R, 4, ax), verts=t.bm.verts); return b.add(t.bm)


def seg_(b, p, q, w0, h0, w1, h1, m='steel', bev=.1):       # a tapered limb in the plane x = const, from (y, z) p to q
    P, Q = V((0, *p)), V((0, *q)); d = (Q-P).normalized(); u = V((0, -d.z, d.y)); return b.hull([e+V((s*w/2, 0, 0))+u*c*h/2 for e, w, h in ((P, w0, h0), (Q, w1, h1)) for s in (-1, 1) for c in (-1, 1)], m, bev)


def deck_(b, y, z, r=3.1):      # the back: a plate with a plug in the middle and four clamps that hold a module
    b.hull([(sx*x, y+sy*w, q) for sx in (-1, 1) for sy in (-1, 1) for x, w in ((r, r-.7), (r-.7, r)) for q in (z-.45, z)], 'gun', .1); b.lathe([(z, 1.0, 'steel_e'), (z+.12, 1.0, 'steel'), (z+.14, .62, 'copper_e'), (z+.1, .4, 'black')], ax='z', c=(0, y, 0))
    for sx in (-1, 1):
        for sy in (-1, 1): t = B(); t.hull([(s*.42, q, h) for s in (-1, 1) for q, h in ((.1, -.4), (.55, -.3), (.55, .75), (.2, 1.05), (-.15, .95), (.12, .6))], 'steel', .07); t.box(-.43, .43, .5, .6, .1, .5, 'green', .03); at(b, t, math.atan2(sy, sx)/D2R-90, (sx*(r-.5), y+sy*(r-.5), z))
    return b


def goods_(b, x, y, z, n=3):        # a load of ingots
    for k in range(n):
        for j in range(2 if k < 2 else 1):
            c = x+(j-.5 if k < 2 else 0)*1.75; b.hull([(c+s*w, y+t*l, z+k*.62+h) for s in (-1, 1) for t in (-1, 1) for w, l, h in ((.8, 1.25, 0), (.62, 1.05, .56))], 'copper' if (k+j) % 2 else 'copper_e', .06)
    return b


def cell_(b, y, z):       # a battery on the clamp deck, the way a frame's battery looks: a fat drum in a cradle
    b.hull([(sx*x, y+sy*w, z+h) for sx in (-1, 1) for sy in (-1, 1) for x, w, h in ((2.4, 2.4, .1), (2.4, 2.4, .8), (2.1, 2.1, 1.0))], 'dark', .12)
    b.lathe([(z+.9, 1.7, 'steel_e'), (z+1.1, 2.05, 'steel'), (z+1.7, 2.05, 'steel_e'), (z+1.75, 1.85, 'charge'), (z+2.0, 1.85, 'charge'), (z+2.05, 2.05, 'yel'), (z+4.0, 2.05, 'yel_e'), (z+4.05, 1.85, 'charge'), (z+4.3, 1.85, 'charge'), (z+4.35, 2.05, 'steel_e'), (z+4.9, 1.95, 'steel'), (z+5.2, 1.3, 'gun')], ax='z', c=(0, y, 0))
    for s in (-1, 1): b.rod((s*.75, y, z+5.1), (s*.75, y, z+5.7), .34, 'copper_e', 12)
    for k in range(4): a = (k+.5)*math.pi/2; b.box(C_(a)*2.1-.24, C_(a)*2.1+.24, y+S1(a)*2.1-.24, y+S1(a)*2.1+.24, z+.6, z+4.7, 'steel', .07)
    return b


# ---------- A: the mule, four jointed legs, an armoured box with goods on both flanks ----------
def a_body():
    b = B(); b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((2.0, 5.4, 5.6), (2.5, 4.9, 7.4), (2.9, 3.4, 8.1), (2.9, -4.6, 8.1), (2.4, -5.6, 7.3), (2.4, -5.4, 5.6), (2.2, 0, 4.9))], 'dark', .24, 'gun', ins=.35, dep=-.12, minA=9)
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((1.5, 5.2, 7.2), (1.9, 3.4, 8.3), (1.5, 3.1, 8.9), (1.2, 4.5, 8.2))], 'steel', .14)       # neck
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((1.1, 7.9, 6.7), (1.2, 7.7, 7.6), (1.7, 6.0, 8.3), (1.7, 5.4, 6.4), (1.2, 7.0, 6.1))], 'steel', .16, 'dark', ins=.25, dep=-.08, minA=2.5); b.box(-.85, .85, 7.72, 7.98, 6.98, 7.32, 'eye', .04)
    for s in (-1, 1): b.rod((s*1.35, 5.2, 7.9), (s*1.35, 3.6, 8.3), .22, 'copper', 10)

    def side(s):
        for y in (3.5, -3.7): b.rod((s*2.4, y, 6.7), (s*3.35, y, 6.7), 1.05, 'steel_e', 20); b.rod((s*3.3, y, 6.7), (s*3.45, y, 6.7), .7, 'gun', 20)
        b.hull([(s*x, y, z) for x, z in ((2.7, 5.0), (4.5, 5.0), (4.7, 7.2), (2.8, 7.2)) for y in (-1.95, 1.75)], 'steel', .14); b.box(min(s*2.95, s*4.4), max(s*2.95, s*4.4), -1.65, 1.45, 7.0, 7.24, 'black', .05)       # pannier
        b.box(min(s*4.55, s*4.78), max(s*4.55, s*4.78), -1.5, 1.3, 6.2, 6.7, 'green', .06)
    mir(side); deck_(b, -1.2, 8.55); b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((1.9, -4.6, 8.0), (1.9, -5.7, 7.0), (1.4, -5.9, 7.6), (1.4, -5.0, 8.5))], 'green', .1); return lampb(b, (0, -5.7, 6.4), (0, -1, 0))


def a_leg():        # thigh, hinge at 0
    b = B(); b.rod((-.6, 0, 0), (.6, 0, 0), .95, 'steel_e', 20); seg_(b, (0, .1), (-1.7, -2.1), 1.05, 1.7, .85, 1.1, 'steel', .16); seg_(b, (-.1, .75), (-1.35, -.95), .7, .5, .6, .4, 'green', .08); b.rod((-.65, -1.7, -2.1), (.65, -1.7, -2.1), .66, 'steel_e', 18); b.rod((0, .75, -.5), (0, -.7, -2.1), .2, 'copper', 10); return b


def a_shin():       # knee at 0
    b = B(); seg_(b, (0, 0), (1.0, -3.7), .8, 1.05, .6, .6, 'dark', .1); seg_(b, (.05, -.35), (.75, -2.7), .95, .55, .8, .45, 'steel', .08); b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.75, .15, -4.6), (.75, 2.0, -4.6), (.5, .5, -3.9), (.5, 1.4, -3.85), (.62, 1.9, -4.25))], 'gun', .1); b.rod((-.45, 1.0, -3.75), (.45, 1.0, -3.75), .42, 'steel_e', 16); return b


def a_all(load):
    b = a_body()
    for s in (-1, 1):
        for y, g in ((3.5, 6), (-3.7, -7)):
            f = -1 if False else 1; t = B(); t.add(a_leg().bm); k = a_shin(); at(t, k, 0, (0, -1.7, -2.1)); at(b, t, g*s, (s*4.15, y, 6.7), 'X')
    if load: cell_(b, -1.2, 8.55); [goods_(b, s*3.7, -.1, 6.4, 3) for s in (-1, 1)]
    return b


# ---------- B: the crab, a round turret hull on six bent legs, two short arms hold the goods in front ----------
LB = [30, 90, 150]       # legs, both sides


def b_body():
    b = B(); b.lathe([(4.0, 1.6, 'gun'), (4.2, 3.0, 'steel_e'), (5.0, 3.9, 'dark'), (6.0, 4.1, 'dark_e'), (6.4, 4.0, 'green'), (6.8, 3.85, 'green_e'), (7.2, 3.5, 'steel'), (7.5, 3.2, 'steel_e'), (7.55, 1, 'gun')], ax='z')
    for a in (0, 60, 120, 180, 240, 300): t = B(); t.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.8, 3.3, 4.6), (.8, 3.3, 6.3), (.65, 4.6, 4.9), (.65, 4.6, 5.9))], 'steel', .12); at(b, t, a+90 if False else a-90+0)
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((1.6, 3.4, 5.0), (1.6, 3.4, 7.0), (1.2, 4.9, 5.3), (1.2, 4.7, 6.7))], 'steel', .16); b.box(-.95, .95, 4.78, 4.98, 6.0, 6.3, 'eye', .04)
    for s in (-1, 1): b.lathe([(4.7, .34, 'eye'), (4.95, .34, 'eye')], ax='y', c=(s*.62, 0, 5.62))
    for s in (-1, 1):       # arms and the tray
        seg = [(s*2.0, 3.4, 4.7), (s*2.5, 5.4, 4.0), (s*2.1, 6.6, 3.3)]; strut(b, seg[0], seg[1], .7, .8, 'steel', .12); b.lathe([(-.45, .5, 'steel_e'), (.45, .5, 'steel_e')], ax='x', c=seg[1]); strut(b, seg[1], seg[2], .5, .6, 'dark', .1)
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((2.2, 5.6, 2.6), (2.2, 8.4, 2.6), (2.4, 5.5, 3.2), (2.4, 8.6, 3.2))], 'gun', .12)
    for s in (-1, 1): b.box(min(s*2.2, s*2.5), max(s*2.2, s*2.5), 5.5, 8.6, 2.9, 3.9, 'steel', .07)
    b.box(-2.4, 2.4, 8.45, 8.7, 2.9, 3.7, 'green', .07); deck_(b, 0, 7.95, 2.95); return lampb(b, (0, -4.05, 5.6), (0, -1, 0))


def b_leg():        # rises from the hull to a high knee; hinge at 0, y points outward
    b = B(); b.rod((-.65, 0, 0), (.65, 0, 0), .62, 'steel_e', 18); seg_(b, (0, 0), (2.5, 2.3), .8, 1.05, .62, .8, 'steel', .14); seg_(b, (.1, .75), (1.9, 2.4), .56, .4, .5, .35, 'green', .06); b.rod((-.52, 2.5, 2.3), (.52, 2.5, 2.3), .56, 'steel_e', 18); b.rod((0, .7, -.35), (0, 2.3, 1.45), .18, 'copper', 10); return b


def b_shin():
    b = B(); seg_(b, (0, 0), (1.05, -3.2), .62, .95, .5, .72, 'dark', .1); seg_(b, (.42, -.2), (1.25, -2.7), .7, .4, .55, .35, 'steel', .07); seg_(b, (1.05, -3.2), (1.0, -7.0), .5, .72, .22, .22, 'steel', .07); b.lathe([(-7.05, .3, 'gun'), (-6.8, .55, 'steel_e'), (-6.4, .4, 'gun')], ax='z', c=(0, 1.0, 0)); return b


def b_all(load):
    b = b_body(); H = 4.85
    for i, a in enumerate((8, 60, 118, 172, 242, 298)):      # none straight ahead: the arms are there
        if i == 1 or i == 2: a = (38, 142)[i-1]
        elif i == 0: a = -4
        elif i == 3: a = 184
        t = B(); at(t, b_leg()); at(t, b_shin(), 0, (0, 2.5, 2.3)); at(b, t, a-90, (C_(a*D2R)*3.9, S1(a*D2R)*3.9, H-.1))
    if load: cell_(b, 0, 7.95); goods_(b, 0, 7.05, 3.25, 3)
    return b


# ---------- C: the rover, a low sled on four wheels; each wheel sits on a swinging arm that lifts it over a belt ----------
def c_body():
    b = B(); b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((2.3, 6.6, 3.2), (2.6, 6.2, 4.6), (2.9, 1.0, 5.0), (2.9, -5.6, 5.4), (2.4, -6.5, 4.8), (2.4, -6.3, 3.2), (2.2, 0, 2.6))], 'dark', .22, 'gun', ins=.3, dep=-.1, minA=9)
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((2.0, 7.4, 3.0), (2.2, 7.2, 4.4), (2.5, 5.9, 4.9), (2.5, 5.9, 3.0))], 'steel', .16)
    for s in (-1, 1): b.box(s*1.35-.5, s*1.35+.5, 7.25, 7.48, 3.55, 3.95, 'eye', .05)
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((2.5, 5.6, 4.7), (2.5, 2.2, 4.8), (2.7, 5.7, 5.9), (2.7, 2.1, 5.9))], 'steel', .1); b.box(-2.3, 2.3, 2.5, 5.3, 5.7, 5.95, 'black', .04)       # goods bed
    for s in (-1, 1): b.box(min(s*2.62, s*2.86), max(s*2.62, s*2.86), 2.6, 5.2, 5.2, 5.65, 'green', .05)
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((2.6, 1.6, 4.9), (2.2, 1.4, 5.9), (2.6, -5.4, 5.2), (2.2, -5.0, 6.0))], 'steel', .14)

    def side(s):
        for y in (1.6, -1.6): b.rod((s*2.5, y, 4.0), (s*3.5, y, 4.0), .95, 'steel_e', 20)
        b.hull([(s*x, y, z) for x in (2.6, 3.3) for y, z in ((-1.0, 3.3), (1.0, 3.3), (.7, 4.9), (-.7, 4.9))], 'gun', .1); strut(b, (s*2.3, -5.2, 5.6), (s*2.3, -6.6, 6.6), .22, .8, 'green', .07)
    mir(side); deck_(b, -2.0, 6.35); b.rod((1.9, -6.0, 5.2), (1.9, -6.0, 9.6), .14, 'steel_e', 10); b.lathe([(9.5, .1, 'gun'), (9.6, .3, 'strip'), (10.0, .3, 'strip'), (10.1, .1, 'gun')], ax='z', c=(1.9, -6.0, 0)); return lampb(b, (0, -6.45, 4.2), (0, -1, 0))


def c_arm():        # hinge at 0, runs forward to the axle
    b = B(); b.rod((-.35, 0, 0), (.35, 0, 0), .8, 'steel_e', 20); seg_(b, (0, 0), (3.1, -1.6), .6, 1.5, .55, 1.0, 'steel', .14); seg_(b, (.5, .5), (2.5, -.55), .45, .3, .4, .25, 'green', .06); b.rod((-.4, 3.1, -1.6), (1.1, 3.1, -1.6), .5, 'steel_e', 18); return b


def c_wheel():      # axle along x
    b = B(); ring(b, [(-.85, 1.55, 'gun'), (-.85, 2.1, 'black'), (-.6, 2.35, 'black'), (.6, 2.35, 'black'), (.85, 2.1, 'black'), (.85, 1.55, 'gun'), (.3, 1.4, 'steel_e'), (-.3, 1.4, 'steel_e')], 40, ax='x')
    for k in range(18):
        a = k*math.tau/18; t = B(); t.hull([(x, w, z) for x, w in ((-.8, -.28), (-.8, .05), (0, .28), (0, -.05), (.8, -.28), (.8, .05)) for z in (2.25, 2.42)], 'gun', .03); at(b, t, a/D2R, ax='X')
    for k in range(6): a = k*math.tau/6; u = V((0, C_(a), S1(a))); strut(b, u*.4, u*1.5, .34, .4, 'steel', .05)
    b.lathe([(-.5, .5, 'steel_e'), (.75, .72, 'steel'), (.95, .5, 'green_e'), (1.05, .2, 'gun')], ax='x'); return b


def c_all(load):
    b = c_body()
    for s in (-1, 1):
        for y, f in ((1.6, 1), (-1.6, -1)):
            t = B(); at(t, c_arm()); at(t, c_wheel(), 0, (1.25, 3.1, -1.6))
            if s < 0: bmesh.ops.transform(t.bm, matrix=Mx.Scale(-1, 4, (1, 0, 0)), verts=t.bm.verts)
            if f < 0: bmesh.ops.transform(t.bm, matrix=Mx.Scale(-1, 4, (0, 1, 0)), verts=t.bm.verts)
            if s*f < 0: bmesh.ops.reverse_faces(t.bm, faces=t.bm.faces)
            at(b, t, 0, (s*3.6, y, 4.0))
    if load: cell_(b, -2.0, 6.35); goods_(b, 0, 3.9, 5.8, 3)
    return b


LOOKS = opt.get('looks', 'A,B,C').split(','); ITEMS = [f'{k}{q}' for q in LOOKS for k in ('walk', 'load')]
for i_ in ITEMS: CON[i_] = (lambda q, l: lambda: shade(part('m', globals()[f'{q.lower()}_all'](l))))(i_[-1], i_[:4] == 'load'); RIG[i_] = lambda a, b, t: None
