"""Backpack, mechanical, same kit as the Halo zapper (zt.py materials and shapes).
Pack space in decimetres: +X away from the player, +Y left, +Z up. The open face looks at the player (-X).
Two armoured doors on side hinges swing open on pistons, then the 5x4 bay rack slides out."""
import math
HX, HY, DW = -1.25, 3.0, 2.95            # hinge line x, hinge |y|, door width
PA, PB = (.3, 2.3, 2.6), 1.5             # piston anchor on the body (|y|), piston pin along the door from the hinge
COLS_, ROWS_, BW, BH = 5, 4, 1.08, 1.05  # bays
OPEN = 118


def door(s):
    Y = lambda y: s*y; b = B()
    b.box(-.20, .12, min(Y(-.30), Y(-DW)), max(Y(-.30), Y(-DW)), -2.35, 2.35, 'dark', .10, p='gun', ins=.22, dep=-.06)
    for z0, z1 in ((1.15, 1.55), (-1.55, -1.15)): b.box(-.34, -.18, min(Y(-.55), Y(-2.70)), max(Y(-.55), Y(-2.70)), z0, z1, 'steel', .06)
    b.box(-.30, -.16, min(Y(-.44), Y(-.52)), max(Y(-.44), Y(-.52)), -1.0, 1.0, 'build', .02)          # thin green trim by the hinge
    b.box(-.36, -.10, min(Y(-2.62), Y(-2.94)), max(Y(-2.62), Y(-2.94)), -.55, .55, 'gun', .05)         # latch block
    b.rod((-.50, Y(-2.66), -.42), (-.50, Y(-2.66), .42), .07, 'steel_e', 6).rod((-.36, Y(-2.66), -.42), (-.50, Y(-2.66), -.42), .06, 'steel_e', 6).rod((-.36, Y(-2.66), .42), (-.50, Y(-2.66), .42), .06, 'steel_e', 6)
    for z0, z1 in ((-1.9, -1.2), (-.3, .3), (1.2, 1.9)): b.lathe([(z0, .21, 'gun'), (z0+.06, .24, 'steel_e'), (z1-.06, .24, 'steel_e'), (z1, .21, 'gun')], seg=10, ax='z').box(-.12, .10, min(Y(0), Y(-.36)), max(Y(0), Y(-.36)), z0+.05, z1-.05, 'gun', .03)
    b.box(-.14, .14, min(Y(-PB+.22), Y(-PB-.22)), max(Y(-PB+.22), Y(-PB-.22)), 2.3, 2.62, 'gun', .04).rod((0, Y(-PB+.24), 2.6), (0, Y(-PB-.24), 2.6), .08, 'steel_e', 6)
    b.bolts([(-.21, Y(-y), z) for y in (.8, 2.4) for z in (-2.05, 2.05)], (-1, 0, 0), .07, .05)
    return b


def pack():
    b = B()
    b.box(-1.15, 1.45, -3.05, 3.05, 2.10, 2.45, 'dark', .12, p='gun').box(-1.15, 1.45, -3.05, 3.05, -2.45, -2.10, 'dark', .12, p='gun')
    for s in (1, -1): b.box(-1.15, 1.45, min(s*2.70, s*3.05), max(s*2.70, s*3.05), -2.12, 2.12, 'dark', .08, p='gun')
    b.box(.9, 1.45, -2.72, 2.72, -2.12, 2.12, 'gun', .04)
    b.hull([(x, y, z) for x, r in ((1.45, 1.0), (1.78, .86)) for y in (-2.8*r, 2.8*r) for z in (-2.2*r, 2.2*r)], 'dark', .10, p='steel', ins=.2)   # back armour
    for s in (1, -1):    # shoulder rails and their clamps
        b.rod((1.95, s*1.55, -2.0), (1.95, s*1.55, 2.0), .13, 'steel_e', 8)
        for z in (-1.7, 1.7): b.box(1.7, 2.12, s*1.55-.26, s*1.55+.26, z-.22, z+.22, 'gun', .04)
    for s in (1, -1): b.box(-.22, .22, s*1.45-.16, s*1.45+.16, 2.40, 3.25, 'gun', .05).rod((0, s*1.25, 3.25), (0, s*1.65, 3.25), .30, 'steel_e', 10)   # carry handle posts: the zapper's claw grips this bar
    b.lathe([(-1.40, .38, 'steel_e'), (-1.30, .44, 'gun'), (-1.16, .44, 'black'), (1.16, .44, 'black'), (1.30, .44, 'gun'), (1.40, .38, 'steel_e')], seg=12, c=(0, 0, 3.25), ax='y')
    for y in (-.7, 0, .7): b.lathe([(y-.05, .45), (y+.05, .45)], 'gun', 12, c=(0, 0, 3.25), ax='y')
    for s in (1, -1):    # piston lugs on the top
        b.box(PA[0]-.18, PA[0]+.18, s*PA[1]-.2, s*PA[1]+.2, 2.40, 2.72, 'gun', .04).rod((PA[0], s*PA[1]-.22, PA[2]), (PA[0], s*PA[1]+.22, PA[2]), .08, 'steel_e', 6)
    for s in (1, -1):    # body hinge knuckles and pins
        for z0, z1 in ((-2.35, -1.95), (-1.15, -.35), (.35, 1.15), (1.95, 2.35)): b.lathe([(z0, .21, 'gun'), (z0+.05, .23, 'steel'), (z1-.05, .23, 'steel'), (z1, .21, 'gun')], seg=10, c=(HX, s*HY, 0), ax='z')
        b.rod((HX, s*HY, -2.45), (HX, s*HY, 2.45), .09, 'steel_e', 6)
    for i in range(5): b.box(.0+i*.26, .14+i*.26, 3.05, 3.2, -1.1, 1.1, 'gun', .03)                 # vents on the left
    b.lathe([(-1.0, .34, 'steel_e'), (-.9, .42, 'gun'), (-.25, .42, 'copper'), (-.18, .45, 'steel_e'), (.02, .45, 'cool'), (.1, .45, 'steel_e'), (.7, .42, 'copper'), (.95, .42, 'gun'), (1.05, .30, 'steel_e')], seg=12, c=(.25, -3.45, 0), ax='z')   # power cell on the right
    for z in (-.85, .85): b.box(-.05, .55, -3.4, -3.02, z-.12, z+.12, 'gun', .03)
    for s in (1, -1): b.box(-1.0, 1.3, s*2.0-.3, s*2.0+.3, -2.75, -2.42, 'gun', .05)                 # skids
    b.box(-1.22, -1.12, -.35, .35, 2.18, 2.34, 'cool', 0)                                                # status lamp
    part('body', b)
    r = B()
    for c in range(1, COLS_): y = 2.70-BW*c; r.box(-1.05, .9, y-.05, y+.05, -2.1, 2.1, 'steel', .02)
    for k in range(1, ROWS_): z = 2.10-BH*k; r.box(-1.05, .9, -2.7, 2.7, z-.05, z+.05, 'steel', .02)
    for c in range(COLS_):
        for k in range(ROWS_):
            y0, y1, z0 = 2.70-BW*(c+1), 2.70-BW*c, 2.10-BH*(k+1); r.box(-1.05, -.85, y0+.14, y1-.14, z0+.02, z0+.14, 'gun', .02).box(-1.02, -.95, y1-.26, y1-.12, z0+BH-.2, z0+BH-.12, 'cool', 0)
    r.box(.72, .9, -2.7, 2.7, -2.1, 2.1, 'dark', 0).box(-1.08, -1.0, -2.72, 2.72, -2.14, -2.06, 'steel_e', 0).box(-1.08, -1.0, -2.72, 2.72, 2.06, 2.14, 'steel_e', 0)
    part('rack', r)
    for s, k in ((1, 'L'), (-1, 'R')):
        part('door'+k, door(s), 'root', (HX, s*HY, 0))
        part('cy'+k, B().lathe([(-.08, .12), (.10, .15), (1.55, .15), (1.62, .11)], 'gun', 8)); part('rd'+k, B().lathe([(-.06, .10), (.06, .10), (.08, .065), (1.72, .065)], 'steel_e', 8))


def aim(o, p, q): o.location = p; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (V(q)-V(p)).to_track_quat('X', 'Z')


SS = lambda t: (lambda t: t*t*(3-2*t))(min(1, max(0, t)))
win = lambda t, a, b: SS((t-a)/(b-a))
OP = dict(closed=0, open=1, half=.45)


def rig(a, b, t):
    P = PARTS['pack']; o = OP[a]+(OP[b]-OP[a])*t; ang = OPEN*win(o, .12, .72)
    P['rack'].location = (-.7*win(o, .6, 1), 0, 0)
    for s, k in ((1, 'L'), (-1, 'R')):
        q = -s*ang*D2R; P['door'+k].rotation_euler = (0, 0, q); ly = -PB*s
        A = V((PA[0], s*PA[1], PA[2])); Bp = V((HX-ly*math.sin(q), s*HY+ly*math.cos(q), PA[2])); aim(P['cy'+k], A, Bp); aim(P['rd'+k], Bp, A)
    bpy.context.view_layer.update()


CON['pack'] = pack; RIG['pack'] = rig; INFO['pack'] = dict(at=(10.5, .5, -1.3), rot=(0, -16, -6), k=.1, muzzle={})
