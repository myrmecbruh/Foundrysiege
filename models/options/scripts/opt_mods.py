"""Options B and C for the modules of v2.13, v2.14 and v2.19 and for bottles, tanks, cells and rounds, for the model picker. Option A is what the game has (fluid.py, bottles.py, gases.py)."""
import math
_g = open(os.path.join(ROOT, 'gases/scripts/gases.py'), encoding='utf-8').read(); exec(compile(_g.split("ITEMS = [")[0], 'gases_head', 'exec'), globals())
_f = open(os.path.join(ROOT, 'pipes/scripts/fluid.py'), encoding='utf-8').read(); exec(compile(_f[_f.index('# ---------- pipe pieces'):_f.index('def m_port')], 'pipe_head', 'exec'), globals())
_o = open(os.path.join(ROOT, 'bottles/scripts/bottles.py'), encoding='utf-8').read(); exec(compile(_o[_o.index('# ---------- items'):_o.index('# ---------- modules')], 'bot_head', 'exec'), globals())
M['coal'] = wear('op_coal', '#1c1a1a', steel='#3a2a22', chip=.6, metal=0, rough=.7); ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


def mv(t, at=(0, 0, 0), rot=(0, 0, 0), s=1):
    q = Mx.Translation(V(at)) @ Euler([r*D2R for r in rot]).to_matrix().to_4x4() @ Mx.Scale(s, 4)
    for v in t.bm.verts: v.co = q @ v.co
    return t.bm


def ring(b, c, ax, r0, r1, a0, a1, m, seg=16):       # a thick hoop along an axis
    t = bmesh.new(); pr = ((a0, r0), (a0, r1), (a1, r1), (a1, r0)); R = []
    for a, r in pr:
        row = []
        for k in range(seg): q = 2*math.pi*(k+.5)/seg; u, w = r*C_(q), r*S1(q); row.append(t.verts.new(V(c)+V(dict(x=(a, u, w), y=(w, a, u), z=(u, w, a))[ax])))
        R.append(row)
    for j in range(4):
        for k in range(seg): t.faces.new((R[j][k], R[j][(k+1) % seg], R[(j+1) % 4][(k+1) % seg], R[(j+1) % 4][k])).material_index = MI[m+'_e' if j in (0, 2) and m+'_e' in MI else m]
    bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(t)


def spigot(b, x=5):     # the pipe's mouth of a port, meeting the bore outside
    t = B(); sweep(t, [(6.4, 0, Z0), (10, 0, Z0)], R0, 'pipe', caps=False); flange(t, 10)
    for v in t.bm.verts: v.co = V((x-v.co.y, v.co.x, v.co.z))
    return b.add(t.bm)


# ---------- pipe port, one slot ----------
def pport_B():      # wellhead
    b = B(); b.box(.6, 9.4, .6, 8.6, .2, 1.3, 'dark', .25); spigot(b)
    b.lathe([(1.2, 3.3, 'steel_e'), (1.7, 3.3, 'steel'), (1.8, 2.7, 'pipe'), (5.4, 2.9, 'pipe_e'), (5.6, 3.5, 'steel_e'), (6.4, 3.5, 'steel'), (6.6, 2.4, 'pipe'), (7.6, 1.5, 'pipe_e'), (8.0, .9, 'steel_e')], seg=14, ax='z', c=(5, 4.2, 0))
    b.bolts([(5+3.05*C_(k*math.pi/4), 4.2+3.05*S1(k*math.pi/4), 6.4) for k in range(8)], (0, 0, 1), .32, .3); b.rod((5, 4.2, 7.8), (5, 4.2, 9.3), .4, 'steel_e', 8); ring(b, (5, 4.2, 0), 'z', 2.5, 3.2, 9.0, 9.6, 'green', 18)
    for k in range(4): a = k*math.pi/2; b.rod((5, 4.2, 9.3), (5+2.7*C_(a), 4.2+2.7*S1(a), 9.3), .24, 'steel', 6)
    for x in (.9, 7.7): b.hull([(x+a, y, z) for a in (0, 1.4) for y, z in ((1, 1.2), (7.6, 1.2), (5.4, 5), (3, 5))], 'green', .2)
    return lampb(b, (8.4, 7.7, 1.9), (0, 1, 0))


def pport_C():      # shackle: two forged half rings bolted round the pipe
    b = B(); b.hull([(x, y, z) for x in (.6, 9.4) for y in (.6, 4.4) for z in (.2, 6)]+[(x, y, 9.4) for x in (2.4, 7.6) for y in (.8, 3.2)], 'dark', .35, 'gun', ins=.7, dep=-.25, minA=12); spigot(b)
    ring(b, (5, 0, 3.0), 'y', 1.7, 2.8, 5.2, 8.2, 'steel', 14)
    for s in (-1, 1):
        b.hull([(5+s*x, y, z) for x in (2.5, 4.5) for y in (5.0, 8.4) for z in (2.1, 3.9)], 'green', .22); b.rod((5+s*3.7, 6.7, .8), (5+s*3.7, 6.7, 5.2), .5, 'steel_e', 6); b.rod((5+s*3.7, 6.7, 4.4), (5+s*3.7, 6.7, 5.0), .85, 'gun', 6)
        sweep(b, bend([(5+s*1.6, 2.4, 8.8), (5+s*1.6, 6.4, 8.8), (5+s*1.2, 6.4, 5.4)], 1.4, 4), .55, 'coil', 8)
    return lampb(b, (5, 4.3, 7.4), (0, 1, 0))


# ---------- water jacket, 2 x 1 x 2 ----------
def jacket_B():     # radiator: two header tanks and fins between
    b = B()
    for x in (2.6, 17.4): b.lathe([(.2, 1.4, 'steel_e'), (.5, 2.3, 'blue'), (18.9, 2.3, 'blue_e'), (19.7, 1.3, 'steel_e')], seg=10, ax='z', c=(x, 5, 0)); [ring(b, (x, 5, 0), 'z', 2.2, 2.65, z, z+.8, 'steel', 10) for z in (2.4, 9.6, 16.8)]
    for i in range(8): z = 1.9+i*2.2; b.box(4.4, 15.6, 2.2, 7.8, z, z+.7, 'coil', .12)
    for x in (7.4, 12.6): b.box(x-.5, x+.5, 1.4, 8.6, .4, 19.2, 'steel', .16)
    b.hull([(x, y, z) for x in (4.6, 15.4) for y in (1.2, 8.8) for z in (.2, 1.4)], 'dark', .2); b.rod((10, 5, 18), (10, 5, 19.6), 1.4, 'pipe_e', 10); return lampb(b, (17.4, 7.2, 13), (0, 1, 0))


def jacket_C():     # five upright water barrels in two belts
    b = B()
    for i in range(5): x = 2.4+i*3.8; b.lathe([(1.4, 1.2, 'pipe'), (1.8, 1.75, 'pipe_e'), (15.6, 1.75, 'pipe'), (16.4, 1.1, 'steel_e')], seg=10, ax='z', c=(x, 5, 0)); sweep(b, bend([(x, 5, 16), (x, 5, 18.2), (x, 6.6, 18.2)], .8, 3), .6, 'coil', 8)
    for z in (3.4, 11.8): b.box(.3, 19.7, 2.6, 7.4, z, z+2.2, 'blue', .3); b.bolts([(2.4+3.8*i+1.9, 7.4, z+1.1) for i in range(4)], (0, 1, 0), .4, .3)
    b.lathe([(.4, 1.0, 'steel_e'), (.6, 1.45, 'pipe'), (19.4, 1.45, 'pipe_e'), (19.6, 1.0, 'steel_e')], seg=10, c=(0, 7.4, 18.2)); b.box(.4, 19.6, 1.8, 8.2, .1, 1.6, 'dark', .25); return gauge(b, (10, 8.7, 18.2), (0, 1, 0), .7)


# ---------- condenser, 2 x 2 x 2 ----------
def cond_B():       # louvred cooling tower on a round tank
    b = B(); b.lathe([(.2, 9.2, 'steel_e'), (.6, 9.5, 'pipe'), (4.6, 9.5, 'pipe_e'), (5.2, 8.6, 'steel_e')], seg=16, ax='z', c=(10, 10, 0)); ring(b, (10, 10, 0), 'z', 9.3, 9.8, 2, 2.9, 'blue')
    b.lathe([(5, 5.0, 'gun'), (18, 3.6, 'gun')], seg=10, ax='z', c=(10, 10, 0))
    for i in range(7): z = 6+i*1.75; r = 8.4-i*.42; b.lathe([(z, r, 'steel_e'), (z+.25, r+.2, 'steel'), (z+1.0, r-1.6, 'steel'), (z+1.05, r-2.2, 'gun')], seg=10, ax='z', c=(10, 10, 0))
    b.lathe([(18.0, 4.4, 'blue_e'), (19.6, 5.2, 'blue'), (19.7, 4.6, 'black')], seg=10, ax='z', c=(10, 10, 0))
    for k in range(5): a = k*math.tau/5+.3; b.hull([(10+r*C_(a+w), 10+r*S1(a+w), z) for w in (-.07, .07) for r, z in ((8.0, 5), (9.4, 5), (5.6, 18.3), (6.6, 18.3))], 'dark', .15)
    b.box(8.2, 11.8, 18.6, 19.6, 1.4, 4.2, 'water', .1); return lampb(b, (15.6, 17.6, 3.6), (.5, .85, 0))


def cond_C():       # two finned wings standing open over a trough
    b = B(); b.hull([(x, y, z) for x, z in ((3.4, .2), (16.6, .2), (19, 5.4), (1, 5.4)) for y in (.8, 19.2)], 'dark', .35); b.box(3.2, 16.8, 2, 18, 5.0, 5.7, 'water', .05)
    for s in (-1, 1):
        t = B(); t.box(-.5, .5, -8.6, 8.6, 0, 14.4, 'gun', .15)
        for i in range(8): z = .9+i*1.75; t.box(-1.5, 1.5, -8.2, 8.2, z, z+.45, 'coil', .06)
        for y in (-8.9, 0, 8.9): t.box(-1.7, 1.7, y-.5, y+.5, -.2, 14.6, 'steel', .16)
        t.box(-1.9, 1.9, -9.4, 9.4, 13.6, 15.0, 'blue', .25); b.add(mv(t, (10+s*3.2, 10, 5.2), (0, s*18, 0)))
    b.box(8.4, 11.6, .5, 19.5, 5.4, 7.6, 'steel', .3); b.lathe([(18.2, 2.6, 'steel_e'), (19.4, 2.6, 'pipe'), (19.5, 1.7, 'black')], seg=12, ax='y', c=(10, 0, 3)); return lampb(b, (15.2, 19.1, 3.6), (0, 1, 0))


# ---------- pump, 2 x 2 x 1 ----------
def pump_B():       # two plungers and a rocking beam
    b = B(); b.box(.5, 19.5, .5, 19.5, .1, 1.3, 'dark', .3)
    for y in (4.4, 15.6): b.lathe([(1.2, 3.4, 'steel_e'), (1.8, 3.4, 'steel'), (2.0, 2.8, 'pipe'), (5.4, 2.8, 'pipe_e'), (5.8, 3.2, 'blue'), (6.4, 3.0, 'blue_e'), (6.6, 1.0, 'steel_e')], seg=14, ax='z', c=(12.4, y, 0)); b.rod((12.4, y, 6.2), (12.4, y, 8.2), .7, 'steel_e', 10)
    for x in (10.6, 13.6): b.hull([(x+a, y, z) for a in (0, .7) for y, z in ((7.4, 1.2), (12.6, 1.2), (11, 8.6), (9, 8.6))], 'steel', .15)
    b.hull([(x, y, z) for x in (11.5, 13.4) for y, z in ((3.4, 7.5), (16.6, 7.5), (16.6, 8.7), (3.4, 8.7), (10, 9.8))], 'blue', .2); b.rod((10.2, 10, 8.3), (14.7, 10, 8.3), .8, 'gun', 10)
    sweep(b, bend([(9.6, 4.4, 2.8), (5.6, 4.4, 2.8), (5.6, 15.6, 2.8), (9.6, 15.6, 2.8)], 2, 5), 1.2, 'coil', 10); b.box(1.4, 4.2, 7, 13, 1.2, 5.8, 'steel', .35); gauge(b, (5.6, 16.7, 2.8), (0, 1, 0), .6); return lampb(b, (17.6, 19.2, 1.0), (0, 1, 0))


def pump_C():       # water screw in an open trough
    b = B(); b.hull([(x, y, z) for x, z in ((4.0, .1), (16.0, .1), (18.4, 5.6), (1.6, 5.6)) for y in (4.6, 15.4)], 'dark', .3); b.box(3.0, 17.0, 5.0, 15.0, 5.4, 5.9, 'water', .02)
    b.lathe([(1, .9, 'steel_e'), (19, .9, 'steel')], seg=10, ax='y', c=(10, 0, 5.4)); t = bmesh.new(); P = []
    for i in range(49): a = i*math.tau/12; y = 4.8+i*.215; P.append([t.verts.new((10+r*C_(a), y+e, 5.4+r*S1(a))) for r, e in ((.8, -.2), (4.1, -.1), (4.1, .1), (.8, .2))])
    for p, q in zip(P, P[1:]):
        for j in range(4): t.faces.new((p[j], p[(j+1) % 4], q[(j+1) % 4], q[j])).material_index = MI['blue' if j == 1 else 'steel']
    bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t)
    for y in (.8, 15.4): b.hull([(x, yy, z) for yy in (y, y+3.8) for x, z in ((3, .1), (17, .1), (15, 7.6), (5, 7.6), (12, 9.7), (8, 9.7))], 'steel', .35)
    b.lathe([(18.8, 3.0, 'steel_e'), (19.7, 3.0, 'pipe'), (19.8, 2.0, 'black')], seg=14, ax='y', c=(10, 0, 4.4)); return lampb(b, (14.8, 19.1, 1.6), (0, 1, 0))


# ---------- pipes: a straight, a corner and a joint together ----------
def run_(pc, items):
    b = B()
    for f, at, rz in items: b.add(mv(f(), at, (0, 0, rz)))
    return b


def pipe_A(): return run_(0, ((p_str, (-10, 0, 0), 0), (p_joint, (0, 0, 0), 0), (p_arm, (0, 0, 0), 0), (p_arm, (0, 0, 0), 180), (p_arm, (0, 0, 0), 90), (p_elbow, (10, 0, 0), 180), (p_str, (10, 10, 0), 90)))


def duct(b, L, m='pipe'):      # armoured square duct along x
    b.hull([(x, y, z) for x in (-L, L) for y, z in ((-1.9, .8), (1.9, .8), (2.3, 1.6), (2.3, 3.4), (1.2, 4.4), (-1.2, 4.4), (-2.3, 3.4), (-2.3, 1.6))], m, .16, 'gun', ins=.45, dep=-.14, minA=6); return b


def pipe_B():
    def st(): b = duct(B(), 4.9); [b.hull([(x+a, y, z) for a in (-.5, .5) for y, z in ((-2.6, 0), (2.6, 0), (2.6, 3.6), (1.4, 4.7), (-1.4, 4.7), (-2.6, 3.6))], 'green' if x == 0 else 'steel', .14) for x in (-4.3, 0, 4.3)]; return b

    def hub(): b = B(); b.hull([(x*s, y*q, z) for x, y in ((5, 2.6), (2.6, 5)) for s in (-1, 1) for q in (-1, 1) for z in (0, 4.0)]+[(x, y, 5.4) for x in (-2, 2) for y in (-2, 2)], 'steel', .3, 'dark', ins=.6, dep=-.2, minA=9); return b.bolts([(x, y, 5.4) for x in (-1.2, 1.2) for y in (-1.2, 1.2)], (0, 0, 1), .35, .3)
    return run_(0, ((st, (-10, 0, 0), 0), (hub, (0, 0, 0), 0), (st, (10, 0, 0), 0), (hub, (20, 0, 0), 0), (st, (20, 10, 0), 90)))


def pipe_C():
    def lad(b, x): b.box(x-.45, x+.45, -2.4, 2.4, 0, .7, 'dark', .1); b.hull([(x+a, y, z) for a in (-.4, .4) for y, z in ((-2.3, .6), (2.3, .6), (2.3, 3.0), (1.6, 3.6), (-1.6, 3.6), (-2.3, 3.0))], 'steel', .12); b.box(x-.55, x+.55, -.5, .5, 3.3, 4.2, 'green', .12)

    def st():
        b = B()
        for y in (-1.15, 1.15): sweep(b, [(-5, y, 2.1), (5, y, 2.1)], .92, 'pipe' if y > 0 else 'coil', 10, caps=False)
        [lad(b, x) for x in (-3.3, 0, 3.3)]; return b

    def el():
        b = B()
        for y, m in ((-1.15, 'coil'), (1.15, 'pipe')): sweep(b, bend([(-5, y, 2.1), (-y, y, 2.1), (-y, 5, 2.1)], 3.0-y, 8), .92, m, 10, caps=False)
        return b

    def hub(): b = st(); b.hull([(x, y, z) for x in (-2.4, 2.4) for y in (-2.9, 2.9) for z in (0, 3.9)]+[(x, 0, 4.8) for x in (-1.4, 1.4)], 'dark', .3); b.lathe([(4.6, 1.0, 'steel_e'), (5.2, 1.0, 'green')], seg=10, ax='z'); return b
    return run_(0, ((st, (-10, 0, 0), 0), (hub, (0, 0, 0), 0), (el, (10, 0, 0), 0), (st, (10, 10, 0), 90)))


# ---------- containers ----------
def flask(b, g, c=(0, 0, 0), s=1):    # B: squat round flask with a carrying hoop
    t = B(); t.lathe([(0, 1.3, 'steel_e'), (.2, 1.6, 'dark'), (.45, 1.5, 'dark'), (.6, 1.65, g), (1.2, 2.0, g), (1.8, 1.95, g), (2.4, 1.3, g), (2.6, .9, 'steel_e'), (2.75, 1.0, 'green'), (3.15, 1.0, 'green_e'), (3.25, .6, 'steel_e')], seg=14, ax='z'); ring(t, (0, 0, 0), 'z', 1.94, 2.2, 1.25, 1.7, 'steel', 14)
    for s_ in (-1, 1): t.hull([(x, s_*y, z) for x in (-.3, .3) for y, z in ((1.95, 1.2), (2.25, 1.2), (2.25, 2.8), (1.2, 3.9), (1.0, 3.6), (1.9, 2.7))], 'steel', .07)
    t.box(-.32, .32, -1.2, 1.2, 3.55, 3.95, 'gun', .1); return b.add(mv(t, c, s=s))


def jerry(b, g, c=(0, 0, 0), s=1):    # C: square canister with windows
    t = B(); t.hull([(x, y, z) for x in (-1.3, 1.3) for y in (-1.75, 1.75) for z in (0, 2.9)]+[(x, y, 3.3) for x in (-.9, .9) for y in (-1.3, 1.3)], 'dark', .16)
    for sx in (-1, 1):
        for y in (-.85, .85): t.box(sx*1.33-.08, sx*1.33+.08, y-.5, y+.5, .55, 2.5, g, .03)
        for y in (-1.6, 0, 1.6): t.box(sx*1.36-.16, sx*1.36+.16, y-.2, y+.2, .1, 2.85, 'steel', .06)
    for sy in (-1, 1): t.box(-.55, .55, sy*1.78-.08, sy*1.78+.08, .55, 2.5, g, .03)
    t.lathe([(3.2, .62, 'steel_e'), (3.4, .75, 'green'), (3.8, .75, 'green_e'), (3.85, .5, 'steel_e')], seg=8, ax='z', c=(0, -.75, 0)); t.hull([(x, y, z) for x in (-.2, .2) for y, z in ((.3, 3.2), (.6, 3.2), (.6, 3.85), (1.5, 3.85), (1.2, 3.2))], 'steel', .06); return b.add(mv(t, c, s=s))


def tria(f, ks): b = B(); [f(b, k, ((i-1)*0, (1-i)*4.7, 0)) for i, k in enumerate(ks)]; return b


def bottle_A(): b = B(); [bottle(b, g, (0, (1-i)*4.3, 0)) for i, g in enumerate((False, 'aqua', 'lmet'))]; return b


def bottle_B(): return tria(flask, ('glass', 'aqua', 'lmet'))


def bottle_C(): return tria(jerry, ('glass', 'aqua', 'lmet'))


def tank_A(): b = B(); [b.add(mv(tankb(m), (0, (1-i)*4.2, 0))) for i, m in enumerate(('gun_', 'oxy', 'nit'))]; return b


def tk_up(b, m, c):       # B: two upright gas bottles in one collar
    t = B()
    for y in (-.9, .9): t.lathe([(.15, .7, 'steel_e'), (.3, .88, m), (2.5, .88, m+'_e'), (3.0, .5, m), (3.2, .3, 'steel_e'), (3.5, .42, 'green'), (3.8, .42, 'green_e')], seg=10, ax='z', c=(0, y, 0))
    for z in (.7, 1.9): t.hull([(x*s, y*q, zz) for x, y in ((1.05, 1.3), (.6, 1.95)) for s in (-1, 1) for q in (-1, 1) for zz in (z, z+.42)], 'dark', .07)
    t.box(-1.1, 1.1, -1.9, 1.9, 0, .3, 'steel', .08); return b.add(mv(t, c))


def tank_B(): return tria(tk_up, ('gun_', 'oxy', 'nit'))


def tk_ball(b, m, c):    # C: a ball in a square crate frame
    t = B(); t.lathe([(1.75+1.5*S1(a), 1.5*C_(a), m if k % 2 else m+'_e') for k, a in enumerate([-1.5+i*.5 for i in range(7)])], seg=14, ax='z')
    for x in (-1.5, 1.5):
        for y in (-1.5, 1.5): t.box(x-.22, x+.22, y-.22, y+.22, 0, 3.3, 'steel', .08)
    for z in (0, 2.95):
        for s in (-1, 1): t.box(-1.6, 1.6, s*1.5-.16, s*1.5+.16, z, z+.35, 'dark', .06); t.box(s*1.5-.16, s*1.5+.16, -1.6, 1.6, z, z+.35, 'dark', .06)
    t.lathe([(3.1, .4, 'steel_e'), (3.4, .6, 'green'), (3.75, .6, 'green_e')], seg=8, ax='z'); return b.add(mv(t, c))


def tank_C(): return tria(tk_ball, ('gun_', 'oxy', 'nit'))


def two(f): b = B(); f(b, False, (0, 2.4, 0)); f(b, True, (0, -2.4, 0)); return b


def pcell_A(): return two(celb)


def puck(b, lit, c):       # B: thick round cell with a ring of light
    m = 'charge' if lit else 'volt'; t = B(); t.lathe([(0, 1.8, 'steel_e'), (.2, 2.05, 'dark'), (.75, 2.05, 'steel_e'), (.85, 1.8, 'copper'), (.95, 1.8, m), (1.45, 1.8, 'copper'), (1.55, 1.8, 'steel_e'), (1.65, 2.05, 'yel' if lit else 'gun'), (2.2, 2.05, 'steel_e'), (2.4, 1.7, 'gun'), (2.4, .95, 'copper_e'), (2.8, .8, 'copper'), (2.85, .5, m if lit else 'gun')], seg=12, ax='z')
    for k in range(4): a = k*math.pi/2; u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0)); t.hull([u*r+w*h*.3+V((0, 0, z)) for h in (-1, 1) for r in (1.7, 2.2) for z in (.4, 2.0)], 'steel', .08)
    return b.add(mv(t, c))


def pcell_B(): return two(puck)


def twin(b, lit, c):       # C: two fat cells lying side by side, bridged by a copper strap
    m = 'charge' if lit else 'volt'; t = B()
    for y in (-.95, .95): t.lathe([(-2.1, .5, 'copper_e'), (-1.9, .85, 'steel_e'), (-1.7, .9, 'yel' if lit else 'gun'), (-.6, .9, 'steel_e'), (-.5, .78, m), (.5, .78, 'steel_e'), (.6, .9, 'dark'), (1.7, .9, 'steel_e'), (1.9, .5, 'copper'), (2.2, .45, 'copper_e')], seg=12, c=(0, y, 1.05))
    t.box(1.85, 2.15, -1.3, 1.3, .8, 1.3, 'copper', .06)
    for x in (-1.15, 1.15): t.hull([(x+a, y, z) for a in (-.25, .25) for y, z in ((-1.95, 0), (1.95, 0), (1.95, 1.4), (1.4, 2.15), (-1.4, 2.15), (-1.95, 1.4))], 'steel', .08)
    return b.add(mv(t, c))


def pcell_C(): return two(twin)


def rnd(b, r, L, at, rot, seg=12): t = B(); t.lathe([(0, r*.92, 'copper_e'), (.15*r, r, 'copper'), (L*.55, r, 'copper_e'), (L*.6, r*.84, 'steel_e'), (L*.66, r*.84, 'lmet'), (L*.82, r*.6, 'lmet'), (L*.95, r*.24, 'lmet'), (L, .03, 'lmet')], seg=seg); return b.add(mv(t, at, rot))


def amp_A(): return amp()


def amp_B():        # one great shell in a carrier
    b = B(); rnd(b, 1.0, 4.6, (-2.3, 0, 1.35), (0, 0, 0), 14)
    for x in (-1.6, .1): b.hull([(x+a, y, z) for a in (-.25, .25) for y, z in ((-1.4, 0), (1.4, 0), (1.3, 1.5), (.8, 2.5), (-.8, 2.5), (-1.3, 1.5))], 'red' if x > 0 else 'steel', .08)
    for y in (-1.2, 1.2): b.box(-2.0, .6, y-.18, y+.18, 0, .4, 'dark', .06)
    return b


def amp_C():        # drum of seven, points up
    b = B(); b.lathe([(0, 1.7, 'steel_e'), (.15, 1.9, 'dark'), (1.1, 1.9, 'steel_e'), (1.25, 1.7, 'gun')], seg=12, ax='z'); ring(b, (0, 0, 0), 'z', 1.78, 2.02, .4, .8, 'red', 12)
    for k in range(7): a = k*math.pi/3; r = 1.12 if k < 6 else 0; rnd(b, .46, 3.4, (r*C_(a), r*S1(a), .5), (0, -90, 0), 8)
    return b


# ---------- filler and emptier, 1 x 1 x 2 ----------
def fill_B():       # carousel: bottles hang round a column
    b = B(); b.lathe([(.1, 4.4, 'steel_e'), (.4, 4.7, 'dark'), (1.6, 4.7, 'steel_e'), (1.8, 4.2, 'gun')], seg=12, ax='z', c=(5, 5, 0)); b.lathe([(1.6, 1.0, 'steel'), (13.4, 1.0, 'steel_e')], seg=10, ax='z', c=(5, 5, 0))
    for k in range(4): a = k*math.pi/2+math.pi/2; bottle(b, k < 2, (5+3.0*C_(a), 5+3.0*S1(a), 2.1), .98); b.rod((5+3.0*C_(a), 5+3.0*S1(a), 6.0), (5+3.0*C_(a), 5+3.0*S1(a), 8.6), .5, 'copper_e', 8)
    b.lathe([(8.2, 4.2, 'steel_e'), (8.5, 4.6, 'green'), (10.2, 4.6, 'green_e'), (10.6, 3.6, 'pipe'), (16.6, 3.6, 'pipe_e'), (18.6, 2.2, 'pipe'), (19.4, 1.0, 'steel_e')], seg=12, ax='z', c=(5, 5, 0)); ring(b, (5, 5, 0), 'z', 3.5, 4.0, 13.2, 14.0, 'steel', 12); gauge(b, (5, 8.4, 12), (0, 1, 0), .8); return lampb(b, (5, 8.4, 15.4), (0, 1, 0))


def fill_C():       # a ram drives the bottle up onto a fixed nozzle; tank slung at the side
    b = B(); b.box(.4, 9.6, .4, 9.6, .1, 1.5, 'dark', .3); b.hull([(x, y, z) for x in (.6, 9.4) for y, z in ((.5, 1.4), (3.2, 1.4), (3.2, 15), (5.0, 19.6), (.5, 19.6))], 'steel', .35, 'dark', ins=.8, dep=-.25, minA=20)
    b.lathe([(1.4, 1.5, 'steel_e'), (3.4, 1.5, 'gun'), (3.6, .8, 'steel_e'), (5.4, .8, 'steel_e')], seg=10, ax='z', c=(5, 6.4, 0)); b.lathe([(5.4, 2.2, 'green_e'), (5.6, 2.5, 'green'), (6.2, 2.5, 'green_e')], seg=12, ax='z', c=(5, 6.4, 0)); bottle(b, True, (5, 6.4, 6.2), 1.25)
    b.lathe([(10.8, .8, 'copper_e'), (12.2, .8, 'copper'), (12.4, 2.6, 'steel_e'), (13.4, 3.1, 'pipe'), (17.8, 3.1, 'pipe_e'), (18.8, 2.0, 'steel_e')], seg=12, ax='z', c=(5, 6.4, 0))
    for x in (1.2, 8.0): b.box(x, x+.8, 3, 8.8, 9.2, 10.2, 'green', .15); b.rod((x+.4, 8.0, 1.4), (x+.4, 8.0, 12.6), .35, 'steel_e', 8)
    return gauge(b, (5, 9.3, 15.4), (0, 1, 0), .9)


def drain_B():      # tipper: the bottle hangs on its side in a fork over a funnel
    b = B(); b.box(.4, 9.6, .4, 9.6, .1, 1.4, 'dark', .3); b.lathe([(1.3, 2.4, 'steel_e'), (5.2, 2.6, 'pipe'), (5.8, 2.8, 'pipe_e'), (9.0, 4.5, 'steel_e'), (9.6, 4.6, 'green'), (9.7, 4.1, 'black')], seg=12, ax='z', c=(5, 5, 0))
    for x in (.5, 8.3): b.hull([(x+a, y, z) for a in (0, 1.2) for y, z in ((1, 1.4), (6, 1.4), (6.4, 16.6), (3.0, 16.6))], 'steel', .22)
    t = B(); bottle(t, True, (0, 0, -2), 1.45); b.add(mv(t, (5, 4.6, 14.8), (-140, 0, 0))); b.rod((.6, 4.8, 15), (9.4, 4.8, 15), .7, 'steel_e', 10); [b.rod((x, 4.8, 15), (x+.6, 4.8, 15), 1.7, 'green', 10) for x in (0.1, 9.2)]
    return gauge(b, (5, 7.4, 3.4), (0, 1, 0), .8)


def drain_C():      # two bottles head down on a shared tank
    b = B(); b.hull([(x, y, z) for x in (.4, 9.6) for y in (.6, 9.4) for z in (.1, 6.4)]+[(x, y, 7.6) for x in (1.4, 8.6) for y in (1.6, 8.4)], 'pipe', .4, 'dark', ins=.8, dep=-.25, minA=20); b.box(1.6, 8.4, 9.2, 9.6, 2.0, 4.2, 'water', .05)
    for x in (2.7, 7.3): b.lathe([(7.4, 1.2, 'green_e'), (7.7, 1.6, 'green'), (8.8, 1.6, 'green_e')], seg=10, ax='z', c=(x, 5, 0)); bottle(b, x < 5, (x, 5, 13.2), 1.18, True)
    b.hull([(x, y, z) for x in (.4, 9.6) for y in (.8, 2.4) for z in (6, 19.4)], 'steel', .3); b.box(.4, 9.6, 1.4, 7.8, 14.0, 15.4, 'dark', .25); b.box(.4, 9.6, 1.0, 8.6, 17.8, 19.4, 'steel', .3); [b.rod((x, 5, 15), (x, 5, 18), .8, 'copper_e', 10) for x in (2.7, 7.3)]; return lampb(b, (5, 8.5, 18.6), (0, 1, 0))


# ---------- charger and socket, 1 x 1 x 2 ----------
def charg_B():      # copper pincers close on a cell, a coil stands on top
    b = B(); b.box(.4, 9.6, .4, 9.6, .1, 1.8, 'dark', .3); celb(b, True, (5, 5, 1.9), 1.5)
    for x, s in ((.4, 1), (9.6, -1)): b.hull([(x+s*a, y, z) for a, z in ((0, 1.6), (1.4, 1.6), (1.4, 6.0), (0, 9.4), (2.0, 8.4)) for y in (2.2, 7.8)], 'copper', .22); b.box(min(x, x+s*1.9), max(x, x+s*1.9), 3.2, 6.8, 3, 4.6, 'yel', .2)
    b.hull([(x, y, z) for x in (.8, 9.2) for y in (1, 9) for z in (8.2, 10)], 'steel', .3); b.lathe([(10, 2.0, 'gun'), (17.6, 2.0, 'gun')], seg=12, ax='z', c=(5, 5, 0))
    for i in range(6): ring(b, (5, 5, 0), 'z', 1.9, 3.7, 10.5+i*1.2, 11.2+i*1.2, 'copper', 14)
    b.lathe([(17.6, 3.2, 'yel'), (18.6, 3.4, 'yel_e'), (19.6, 1.8, 'charge')], seg=12, ax='z', c=(5, 5, 0)); return lampb(b, (5, 9.0, 9.1), (0, 1, 0))


def charg_C():      # gun rack: three cells on a slant, a bus bar behind
    b = B(); b.box(.4, 9.6, .4, 9.6, .1, 1.4, 'dark', .3)
    for x in (.4, 8.4): b.hull([(x+a, y, z) for a in (0, 1.2) for y, z in ((.6, 1.2), (9.4, 1.2), (6.2, 19.6), (.6, 19.6))], 'steel', .25, 'gun', ins=.6, dep=-.2, minA=20)
    for i in range(3):
        t = B(); celb(t, i < 2, (0, 0, 0), 1.45); b.add(mv(t, (5, 6.0-i*1.0, 2.6+i*5.6), (-16, 0, 0))); b.box(1.4, 8.6, 1.6, 7.6-i*1.0, 2.0+i*5.6, 2.6+i*5.6, 'yel', .12)
    for x in (3.4, 6.6): b.rod((x, 1.4, 1.4), (x, 1.4, 19.2), .55, 'copper_e', 10)
    return lampb(b, (5, 6.6, 18.8), (0, 1, 0))


def sock_B():       # breech: the cell is rammed in and locked behind a round door
    b = B(); b.hull([(x, y, z) for x in (.5, 9.5) for y in (.6, 6.6) for z in (.1, 3)]+[(x, y, 17) for x in (1.2, 8.8) for y in (.6, 5.6)], 'dark', .35, 'gun', ins=.8, dep=-.25, minA=20); ring(b, (5, 0, 7.4), 'y', 3.0, 4.6, 5.6, 9.0, 'steel', 16); b.rod((5, 6.4, 7.4), (5, 7.4, 7.4), 3.1, 'charge', 16); ring(b, (5, 0, 7.4), 'y', 1.3, 2.0, 7.2, 8.2, 'copper', 12)
    b.bolts([(5+3.8*C_(k*math.pi/4+.4), 9.0, 7.4+3.8*S1(k*math.pi/4+.4)) for k in range(8)], (0, 1, 0), .4, .35); b.hull([(x, y, z) for x in (.6, 9.4) for y in (4.6, 8.2) for z in (11.9, 14.0)], 'yel', .3)
    for x in (2.8, 7.2): b.lathe([(14.6, 1.7, 'steel_e'), (15.2, 1.2, 'gun'), (15.8, 1.7, 'gun'), (16.4, 1.2, 'gun'), (17, 1.7, 'gun'), (17.6, 1.2, 'gun'), (18.2, 1.0, 'copper_e'), (19.6, .8, 'copper')], seg=10, ax='z', c=(x, 3.6, 0))
    return lampb(b, (5, 8.2, 13), (0, 1, 0))


def sock_C():       # the cell stands in a cup; two heavy cables climb over it
    b = B(); b.lathe([(.1, 4.6, 'steel_e'), (.5, 4.8, 'dark'), (3.0, 4.8, 'steel_e'), (3.4, 4.3, 'yel'), (4.2, 4.3, 'yel_e'), (4.3, 3.6, 'gun')], seg=8, ax='z', c=(5, 5, 0)); celb(b, True, (5, 5, 4), 1.75)
    b.hull([(x, y, z) for x in (.8, 9.2) for y, z in ((.4, 2), (2.0, 2), (2.0, 13), (7.6, 14.6), (7.6, 17.4), (3, 19.6), (.4, 19.6))], 'steel', .35)
    for x in (3.2, 6.8): sweep(b, bend([(x, 5, 8.6), (x, 5, 11.2), (x, 8.4, 11.2), (x, 8.4, 16), (x, 7, 16)], 1.3, 4), .65, 'gun', 8); b.lathe([(8.2, .95, 'copper_e'), (9.4, .95, 'copper')], seg=8, ax='z', c=(x, 5, 0))
    b.box(2.0, 8.0, 7.4, 8.0, 14.9, 17.0, 'yel', .15); return lampb(b, (5, 4.9, 18.7), (0, .75, .65))


# ---------- burner, 2 x 1 x 1 ----------
def burn_B():       # two blast barrels side by side, mouths alight
    b = B(); b.box(.4, 19.6, .8, 8.2, .1, 1.6, 'dark', .3)
    for x in (5.2, 14.8): b.lathe([(.6, 2.4, 'steel_e'), (1.0, 3.4, 'gun'), (6.4, 3.6, 'steel_e'), (6.8, 4.2, 'oran'), (9.4, 4.2, 'oran_e'), (9.5, 3.4, 'gun'), (8.0, 3.0, 'fire')], seg=14, ax='y', c=(x, 0, 5.3)); [ring(b, (x, 0, 5.3), 'y', 3.4, 3.95, y, y+.7, 'steel', 14) for y in (2, 4.4)]; [b.box(x-.25+q, x+.25+q, 8.6, 9.2, 2.6, 8.0, 'gun', .05) for q in (-1.5, 0, 1.5)]
    b.hull([(x, y, z) for x in (8.4, 11.6) for y in (1, 8.6) for z in (1.4, 7.4)]+[(x, y, 9.8) for x in (7.4, 12.6) for y in (1.4, 6.4)], 'steel', .3); sweep(b, bend([(5.2, 2.4, 8.4), (5.2, 2.4, 9.4), (14.8, 2.4, 9.4), (14.8, 2.4, 8.4)], .8, 3), .55, 'coil', 8); return lampb(b, (10, 8.5, 6.2), (0, 1, 0))


def burn_C():       # open hearth: a bed of glowing coal under a leaning hood
    b = B(); b.hull([(x, y, z) for y, z in ((.8, .1), (8.6, .1), (9.6, 3.2), (.6, 3.2)) for x in (.5, 19.5)], 'dark', .35); b.box(1.6, 18.4, 3.4, 9.0, 2.9, 3.5, 'fire', .05); rr = random.Random(3)
    for i in range(34): c = V((rr.uniform(2.2, 17.8), rr.uniform(4.0, 8.1), 3.6+rr.uniform(0, .5))); b.hull([c+V((rr.gauss(0, 1), rr.gauss(0, 1), rr.gauss(0, .8))).normalized()*rr.uniform(.5, .85) for _ in range(9)], 'coal' if i % 4 else 'fire', 0)
    b.hull([(x, y, z) for x in (.5, 19.5) for y, z in ((.6, 3), (2.6, 3), (3.4, 7.0), (7.6, 9.0), (7.0, 9.8), (.6, 9.8))], 'steel', .3, 'gun', ins=.8, dep=-.25, minA=16)
    for x in (.4, 9.4, 18.4): b.hull([(x+a, y, z) for a in (0, 1.2) for y, z in ((7.8, 2.6), (9.6, 2.6), (8.6, 9.2), (7.2, 9.2))], 'oran', .18)
    for x in (5.4, 14.6): b.box(x-2.6, x+2.6, 8.8, 9.6, .7, 2.3, 'gun', .15)
    return lampb(b, (10, 9.5, 5.6), (0, 1, 0))


# ---------- steam turbine, 2 x 1 x 1 ----------
def turb_B():       # snail casing
    b = B(); b.box(.5, 19.5, 1, 9, .1, 1.4, 'dark', .3); t = bmesh.new(); P = [(6.0+r*C_(a), 5.3+r*S1(a)) for a, r in ((k*math.tau/20, 3.2+1.3*(k/20)) for k in range(20))]; b.hull([(x, y, max(1.2, z)) for x, z in P for y in (3.2, 7.4)], 'pipe', .4); t.free()
    b.hull([(x, y, z) for x in (8.0, 10.6) for y in (3.4, 7.2) for z in (5.6, 9.8)], 'pipe', .3); ring(b, (6.0, 0, 5.2), 'y', 1.9, 3.0, 7.2, 8.6, 'yel', 16); b.rod((6.0, 7.0, 5.2), (6.0, 7.7, 5.2), 1.9, 'black', 14)
    for k in range(9): a = k*math.tau/9; u = V((C_(a), 0, S1(a))); w = V((-S1(a), 0, C_(a))); b.hull([V((6.0, y, 5.2))+u*r+w*(h+q) for r, q in ((.5, 0), (1.9, .4)) for h in (-.12, .12) for y in (7.6, 8.1)], 'steel_e', 0)
    b.lathe([(8.6, 1.0, 'steel_e'), (11.6, 1.0, 'steel_e'), (11.8, 3.2, 'steel_e'), (12.2, 3.7, 'dark'), (18.4, 3.7, 'steel_e'), (18.9, 3.0, 'steel')], seg=14, c=(0, 5, 5.0)); [ring(b, (0, 5, 5.0), 'x', 3.6, 4.0, x, x+.6, 'yel' if i == 1 else 'steel', 14) for i, x in enumerate((13, 15, 17))]; return lampb(b, (15.4, 8.8, .8), (0, 1, 0))


def turb_C():       # bare shaft with four bladed wheels under a half shell
    b = B(); b.box(.4, 19.6, .8, 9.2, .1, 1.8, 'dark', .35); z = 5.2; b.rod((.6, 5, z), (19.4, 5, z), .9, 'steel_e', 10)
    for i, (x, r) in enumerate(((3.6, 2.5), (7.2, 3.0), (10.8, 3.5), (14.4, 4.0))):
        b.lathe([(x-.7, 1.3, 'steel_e'), (x+.7, 1.3, 'steel')], seg=10, c=(0, 5, z))
        for k in range(14): a = k*math.tau/14; u = V((0, C_(a), S1(a))); w = V((0, -S1(a), C_(a))); b.hull([V((x+s*.55, 5, z))+u*q+w*(s*.3+h) for s in (-1, 1) for q in (1.2, r) for h in (-.07, .07)], 'steel', 0)
        ring(b, (0, 5, z), 'x', r-.05, r+.25, x-.35, x+.35, 'yel' if i == 3 else 'steel', 18)
    for x in (.5, 17.0): b.hull([(x+a, y, q) for a in (0, 2.4) for y, q in ((1.2, 1.6), (8.8, 1.6), (7.2, 7.4), (2.8, 7.4))], 'steel', .3)
    t = bmesh.new(); R = [[t.verts.new((x, 5+(r+e)*C_(a), z+(r+e)*S1(a))) for a in [1.0+j*.32 for j in range(8)]] for x, r in ((2.4, 3.1), (17.6, 4.4)) for e in (0, .35)]
    for p, q in ((0, 2), (1, 3), (0, 1), (2, 3)):
        for j in range(7): t.faces.new((R[p][j], R[p][j+1], R[q][j+1], R[q][j])).material_index = MI['pipe' if (p, q) != (0, 2) else 'gun']
    for j in (0, 7): t.faces.new((R[0][j], R[1][j], R[3][j], R[2][j])).material_index = MI['steel_e']
    bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t); return lampb(b, (18.2, 8.6, 3.2), (0, 1, 0))


# ---------- air separator, 2 x 2 x 2 ----------
def sep_B():        # one cold column wound with a coil, a ring of small bottles at its foot
    b = B(); b.hull([(10+9.6*C_(k*math.pi/4+.39)*1.03, 10+9.6*S1(k*math.pi/4+.39)*1.03, z) for k in range(8) for z in (.1, 2)], 'dark', .35); b.lathe([(1.8, 4.6, 'steel_e'), (2.2, 5.0, 'oxy'), (16.4, 5.0, 'oxy_e'), (18.4, 3.6, 'oxy'), (19.6, 1.6, 'steel_e')], seg=18, ax='z', c=(10, 10, 0))
    sweep(b, [(10+5.5*C_(i*math.tau/16), 10+5.5*S1(i*math.tau/16), 8.2+i*.105) for i in range(16*5)], .55, 'coil', 8)
    for k in range(8): a = k*math.pi/4+.39; m = 'nit' if k % 4 else 'oxy'; b.lathe([(1.9, 1.3, 'steel_e'), (2.2, 1.6, m), (6.2, 1.6, m+'_e'), (7.2, .8, m), (7.8, .5, 'steel_e')], seg=10, ax='z', c=(10+7.7*C_(a), 10+7.7*S1(a), 0))
    ring(b, (10, 10, 0), 'z', 9.1, 9.7, 3.6, 4.5, 'blue', 24); ring(b, (10, 10, 0), 'z', 4.9, 5.6, 16.8, 17.8, 'steel', 18); b.box(8.6, 11.4, 18.6, 19.6, .6, 3.4, 'steel', .2); return lampb(b, (10, 19.35, 2.2), (0, 1, 0))


def sep_C():        # two balls of different size on saddles, a heat exchanger between
    b = B(); b.box(.4, 19.6, .4, 19.6, .1, 1.8, 'dark', .4)
    for c, r, m in (((6.4, 6.6, 8.2), 6.0, 'nit'), ((14.4, 14.0, 6.2), 4.2, 'oxy')):
        b.lathe([(r*S1(-1.5+i*.375), r*C_(-1.5+i*.375), m if i % 2 else m+'_e') for i in range(9)], seg=18, ax='z', c=c); ring(b, c, 'z', r-.05, r+.4, -.5, .5, 'steel', 18)
        for k in range(4): a = k*math.pi/2+.785; b.hull([(c[0]+q*C_(a+w), c[1]+q*S1(a+w), z) for w in (-.12, .12) for q, z in ((r*.8, 1.6), (r*1.05, 1.6), (r*1.06, c[2]), (r*.96, c[2]))], 'steel', .18)
    b.box(12.2, 18.8, 1.2, 8.0, 1.6, 15.0, 'gun', .3); [b.box(11.9, 19.1, .9, 8.3, 3+i*1.9, 3.7+i*1.9, 'coil', .08) for i in range(6)]; b.box(11.8, 19.2, .8, 8.4, 14.6, 16, 'blue', .25)
    sweep(b, bend([(6.4, 6.6, 13.8), (6.4, 6.6, 18.4), (15.4, 4.6, 18.4), (15.4, 4.6, 15.8)], 1.8, 5), .8, 'pipe', 10); sweep(b, bend([(14.4, 14, 10.2), (14.4, 14, 13.4), (15.8, 5.6, 13.4)], 1.6, 5), .7, 'coil', 8)
    b.box(2.0, 8.6, 14.6, 19.2, 1.6, 5.6, 'steel', .35); b.lathe([(19.0, 1.7, 'blue_e'), (19.7, 1.7, 'blue')], seg=12, ax='y', c=(5.3, 0, 3.6)); return lampb(b, (10, 19.4, 1.2), (0, 1, 0))


# ---------- healing armour, 2 x 1 x 1 ----------
def harm_B():       # cords of liquid metal drawn between two clamps, ribs over them
    b = B(); b.box(.4, 19.6, .8, 4.6, .3, 9.7, 'dark', .35)
    for i in range(4): z = 1.7+i*2.2; b.lathe([(2.2, .7, 'lmet'), (5, 1.15, 'lmet'), (10, .95, 'lmet'), (15, 1.15, 'lmet'), (17.8, .7, 'lmet')], seg=10, c=(0, 5.9, z))
    for x in (.3, 16.9): b.hull([(x+a, y, z) for a in (0, 2.8) for y in (.6, 8.4) for z in (.2, 9.8)], 'red', .35)
    for x in (5.6, 9.2, 12.8): b.hull([(x+a, y, z) for a in (0, 1.6) for y, z in ((3.8, .2), (7.4, .2), (9.2, 2.6), (9.2, 7.4), (7.4, 9.8), (3.8, 9.8))], 'steel', .25)
    return b.bolts([(x, 8.4, z) for x in (1.7, 18.3) for z in (2, 8)], (0, 1, 0), .5, .35)


def harm_C():       # three great pearl shells lapped like a fan, bright metal in the seams
    b = B(); b.box(.4, 19.6, .8, 4.2, .3, 9.7, 'dark', .35); b.box(1.0, 19.0, 4.0, 5.6, .9, 9.1, 'lmet', .25)
    for i in range(3):
        t = B(); t.hull([(x, y, z) for x, y in ((-.2, 0), (.6, 2.0), (4.4, 2.7), (7.0, 1.6), (7.4, .6)) for z in (.4, 9.6)]+[(x, 3.1, z) for x in (2.2, 4.0) for z in (3, 7)], ('nacre', 'nacre2', 'nacre3')[i], .28); b.add(mv(t, (.7+i*5.7, 5.2, 0), (0, 0, 6)))
        b.hull([(.7+i*5.9+a, y, z) for a in (0, 1.1) for y in (4, 8.6) for z in (1.4, 8.6)], 'lmet', .3) if i else None
    for x in (.3, 18.1): [b.box(x-.15, x+1.75, .6, 8.8, z, z+2.4, 'red', .25) for z in (0, 7.6)]
    for z in (.1, 8.7): b.box(.3, 19.7, .8, 6.2, z, z+1.2, 'steel', .25)
    return b


ITEMS = [k+'_'+o for k in ('pport', 'jacket', 'cond', 'pump', 'fill', 'drain', 'charg', 'sock', 'burn', 'turb', 'sep', 'harm') for o in 'BC']+[k+'_'+o for k in ('pipe', 'bottle', 'tank', 'pcell', 'amp') for o in 'ABC']
SMALL = tuple(k for k in ITEMS if k[:-2] in ('pipe', 'bottle', 'tank', 'pcell', 'amp'))
if 'only' in opt: ITEMS = [k for k in ITEMS if any(k.startswith(o) for o in opt['only'].split(','))]
FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
