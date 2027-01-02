"""The player's collector drone and its bay, six looks (D with the bay of B is in the game). Built with the zapper's kit (zt.py), the helpers of pipes/fluid.py and bottles/bottles.py.
Drone: decimetres, x right, y forward, z up, its feet at 0. Pieces: body, one duct and one rotor (used at every place in SPEC, their middle at 0), the probe (its hinge at 0, pointing down), the liquid in the tank (grows along y from its back end).
Bay: slot space x 10, two slots wide and deep, one high; the drone's feet stand at DECK. Bay piece 1 slides along y."""
import math
_b = open(os.path.join(ROOT, 'bottles/scripts/bottles.py'), encoding='utf-8').read(); exec(compile(_b.split('# ---------- modules')[0], 'bottles_head', 'exec'), globals())
M['lmet'] = plain('lmet', '#4a4163', 1, .08); M['eye'] = plain('hot_eye', '#ffd98a', 0, .4, 4); M['strip'] = plain('cool_strip', '#cfeaff', 0, .4, 2)
GLOW = ('cool', 'hot', 'cool_water', 'cool_volt', 'hot_charge', 'hot_eye', 'cool_strip')
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})
DECK = 4.3
_L, _R = B.lathe, B.rod       # turned shapes get enough sides to shade smoothly (user, Dec 24: "a lot of those need face smoothing")
B.lathe = lambda s, prof, m='steel', seg=8, **k: _L(s, prof, m, max(seg, 24), **k)
B.rod = lambda s, p, q, r, m='steel', seg=8, r2=None: _R(s, p, q, r, m, max(seg, 14), r2)


def shade(o, deg=32):       # smooth where faces meet at a small angle, crisp at every edge sharper than that
    for f in o.data.polygons: f.use_smooth = True
    o.data.set_sharp_from_angle(angle=deg*D2R); return o


def ring(b, prof, seg=20, c=(0, 0, 0), ax='z'):
    """A turned shape with a hole: prof is a closed way of (along, radius, material)."""
    t = bmesh.new(); R = []; seg = max(seg, 36)
    for a, r, _ in prof:
        R.append([t.verts.new(V(c)+V(dict(z=(r*C_(q), r*S1(q), a), y=(r*S1(q), a, r*C_(q)), x=(a, r*C_(q), r*S1(q)))[ax])) for q in ((k+.5)*math.tau/seg for k in range(seg))])
    for j in range(len(R)):
        for i in range(seg): t.faces.new((R[j][i], R[j][(i+1) % seg], R[(j+1) % len(R)][(i+1) % seg], R[(j+1) % len(R)][i])).material_index = MI[prof[j][2]]
    bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(t)


def mir(f):         # both sides
    for s in (-1, 1): f(s)


def strut(b, p, q, w, h, m='steel', bev=.06):     # a flat bar from p to q
    p, q = V(p), V(q); d = (q-p).normalized(); s = d.cross(V((0, 0, 1))); s = V((1, 0, 0)) if s.length < .1 else s.normalized(); u = s.cross(d); return b.hull([e+s*a*w/2+u*c*h/2 for e in (p, q) for a in (-1, 1) for c in (-1, 1)], m, bev)


def duct_(R, H, paint='green'):       # an armoured shroud, open right through, with a spider that carries the motor
    b = B(); ring(b, [(-H, R-.35, 'steel_e'), (-H, R, 'steel'), (-H*.55, R+.28, 'dark'), (H*.35, R+.28, 'dark_e'), (H*.5, R+.42, paint), (H*.92, R+.36, paint+'_e'), (H, R+.1, 'steel_e'), (H*.8, R-.3, 'gun'), (0, R-.42, 'gun')], 18)
    for k in range(4): a = k*math.pi/2+math.pi/4; u = V((C_(a), S1(a), 0)); strut(b, u*.4+V((0, 0, -H*.62)), u*(R-.25)+V((0, 0, -H*.62)), .28, .5, 'steel', .05)
    b.lathe([(-H*.95, .45, 'steel_e'), (-H*.8, .72, 'gun'), (-H*.1, .72, 'steel_e')], seg=10, ax='z'); return b


def rot_(R, n, m='steel'):         # hub and twisted blades
    b = B(); b.lathe([(-.1, .7, 'steel'), (.32, .66, 'steel_e'), (.75, .3, 'steel_e')], seg=10, ax='z')
    for k in range(n):
        a = k*math.tau/n; u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0))
        b.hull([u*r+w*s*c+V((0, 0, .2+s*z+q)) for r, c, z in ((.5, .3, .3), (R*.65, .48, .2), (R, .3, .1)) for s in (-1, 1) for q in (0, .07)], m, 0)
    return b


def probe_(L, m='green'):         # the sucking pipe: hinge, sleeve, bellows, a wide mouth
    b = B(); b.rod((-.75, 0, 0), (.75, 0, 0), .55, 'steel_e', 10); b.lathe([(0, .42, 'steel'), (-L*.42, .42, 'steel_e'), (-L*.45, .56, m), (-L*.58, .56, m+'_e')], seg=10, ax='z')
    for i in range(4): z = -L*(.60+i*.055); b.lathe([(z, .36, 'black'), (z-L*.012, .5, 'black'), (z-L*.036, .5, 'black'), (z-L*.05, .36, 'black')], seg=10, ax='z')
    b.lathe([(-L*.82, .38, 'copper'), (-L*.93, .52, 'copper_e'), (-L, .9, 'steel_e'), (-L*.99, .7, 'black')], seg=10, ax='z'); return b


def liq_(r, L): return B().lathe([(0, r*.8, 'lmet'), (L*.05, r, 'lmet'), (L*.95, r, 'lmet'), (L, r*.8, 'lmet')], seg=14, ax='y')


def tank_(b, c, r, L, seg=14):       # a cage round a dark core; the liquid piece fills the gap between them
    x, y, z = c; b.lathe([(y, r*.62, 'glass'), (y+L, r*.62, 'glass')], seg=10, ax='y', c=(x, 0, z))
    for y0, y1 in ((y-.55, y), (y+L, y+L+.55)): b.lathe([(y0, r*.8, 'steel_e'), (y0+.12, r*1.12, 'steel'), (y1-.12, r*1.12, 'steel_e'), (y1, r*.8, 'steel')], seg=seg, ax='y', c=(x, 0, z))
    for k in range(6): a = (k+.5)*math.tau/6; b.rod((x+C_(a)*r*1.06, y-.1, z+S1(a)*r*1.06), (x+C_(a)*r*1.06, y+L+.1, z+S1(a)*r*1.06), .14, 'steel_e', 6)
    return ring(b, [(y+L*.5-.2, r*.98, 'green'), (y+L*.5-.2, r*1.16, 'green'), (y+L*.5+.2, r*1.16, 'green_e'), (y+L*.5+.2, r*.98, 'green')], seg, (x, 0, z), 'y')


# ---------- A: a small gunship, two big ducts that tilt on their axles ----------
def a_body():
    b = B(); b.hull([(x*s, y, z) for s in (-1, 1) for x, y, z in ((1.0, 6.4, 4.3), (1.5, 6.0, 5.6), (2.0, 3.4, 6.8), (2.3, 3.2, 4.2), (2.3, -3.6, 4.2), (2.0, -3.8, 6.9), (1.3, -5.6, 6.3), (1.3, -5.6, 4.8))], 'dark', .22, 'gun', ins=.35, dep=-.12, minA=9)
    b.hull([(x*s, y, z) for s in (-1, 1) for x, y, z in ((1.2, 2.6, 6.7), (.9, 2.2, 7.6), (.9, -2.8, 7.7), (1.2, -3.4, 6.8))], 'steel', .16); b.hull([(x*s, y, z) for s in (-1, 1) for x, y, z in ((1.12, 1.9, 6.8), (.98, 1.7, 7.72), (.98, 1.1, 7.72), (1.16, 1.0, 6.8))], 'green', .06)
    b.hull([(x*s, y, z) for s in (-1, 1) for x, y, z in ((1.25, 6.9, 4.7), (1.25, 6.7, 5.5), (1.6, 5.2, 5.9), (1.6, 5.2, 4.5))], 'steel', .14); b.box(-.95, .95, 6.72, 6.98, 4.92, 5.28, 'eye', .04)
    for i in range(3): b.box(-.7, .7, -1.9+i*1.2, -1.2+i*1.2, 7.6, 7.85, 'gun', .06)

    def side(s):
        b.rod((s*1.9, 0, 5.3), (s*2.75, 0, 5.3), .85, 'steel_e', 10); b.hull([(s*x, y, z) for x in (2.0, 2.75) for y, z in ((-1.5, 4.4), (1.5, 4.4), (1.1, 6.4), (-1.1, 6.4))], 'steel', .14)
        for y in (-3.4, 3.3): strut(b, (s*1.7, y*.8, 4.4), (s*2.7, y, .5), .5, .42, 'steel', .08); b.box(s*2.7-.42, s*2.7+.42, y-.95, y+.95, 0, .42, 'gun', .1)
        strut(b, (s*1.0, -5.0, 6.0), (s*2.3, -7.4, 7.6), .3, 1.5, 'green', .08); b.rod((s*1.35, -3.6, 5.6), (s*1.35, -5.9, 5.6), .42, 'copper', 8)
    mir(side); tank_(b, (0, -3.2, 2.7), 1.5, 5.4)
    for y in (-3.4, 2.4): b.box(-.9, .9, y-.3, y+.3, 3.9, 4.5, 'steel', .08)
    return lampb(b, (0, -5.5, 5.6), (0, -1, 0))


def a_duct():
    b = duct_(2.55, 1.15); return b


def a_rot(): return rot_(2.1, 5)


def a_probe(): return probe_(4.6)


def a_liq(): return liq_(1.38, 5.4)


def feet_(b, X, Y):         # pads the drone's feet stand on
    for x in (-X, X):
        for y in (-Y, Y): b.box(10+x-1.0, 10+x+1.0, 10+y-1.5, 10+y+1.5, 3.6, DECK, 'steel', .12)


def a_bay():        # a steel deck with four guide posts; a dock at the back plugs into the tail (a_bay1)
    b = B(); b.hull([(x, y, z) for x in (.5, 19.5) for y in (.5, 19.5) for z in (.3, 2.4)], 'dark', .4)
    b.hull([(x, y, z) for x, y in ((2.0, 4.2), (4.2, 2.0), (15.8, 2.0), (18.0, 4.2), (18.0, 15.8), (15.8, 18.0), (4.2, 18.0), (2.0, 15.8)) for z in (2.2, 3.7)], 'gun', .25)
    for x in (4.4, 13.4): b.box(x, x+2.2, 3.0, 17.0, 3.5, 3.85, 'steel', .1); b.box(x+.7, x+1.5, 4.0, 16.0, 3.8, 3.95, 'green', .04)
    for i in range(5): b.box(8.2, 11.8, 4.0+i*2.6, 5.2+i*2.6, 3.6, 3.8, 'steel', .08)
    feet_(b, 2.7, 3.35)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = 10+sx*8.2, 10+sy*8.2; b.box(x-1.1, x+1.1, y-1.1, y+1.1, 2.0, 5.0, 'steel', .22); b.hull([(x+sx*a, y+sy*c, z) for a, c, z in ((-.7, .7, 4.8), (.7, -.7, 4.8), (.8, .8, 4.8), (.0, .9, 9.6), (.9, .0, 9.6), (.9, .9, 9.6), (-.5, -.5, 4.8))], 'steel', .14); b.hull([(x+sx*a, y+sy*c, z) for a, c, z in ((-.12, .95, 8.3), (.95, -.12, 8.3), (.95, .95, 8.3), (-.05, .95, 9.7), (.95, -.05, 9.7), (.95, .95, 9.7))], 'green', .06)
            b.box(x-.3-sx*.75, x+.3-sx*.75, y-.3-sy*.75, y+.3-sy*.75, 5.0, 6.6, 'strip', .05)
    b.box(6.8, 13.2, .8, 2.6, 2.2, 8.2, 'dark', .25); b.box(7.6, 9.2, 2.5, 2.8, 3.6, 7.4, 'copper', .1); b.box(10.8, 12.4, 2.5, 2.8, 3.6, 7.4, 'copper', .1)
    return lampb(b, (10, 19.3, 1.4), (0, 1, 0))


def a_bay1():       # the plug, slides toward the tail
    b = B(); b.box(8.9, 11.1, .9, 2.0, 9.0, 9.9, 'steel', .15); b.rod((10, 1.2, 9.9), (10, 3.6, 9.9), .62, 'copper_e', 10); b.box(9.3, 10.7, 1.0, 1.9, 7.8, 9.2, 'steel', .12); return b


# ---------- B: one great ring round a round tank, standing on three legs ----------
def b_body():
    b = B(); b.lathe([(1.7, 1.2, 'steel_e'), (2.0, 1.75, 'steel'), (2.5, 1.75, 'steel_e')], seg=14, ax='z'); b.lathe([(2.5, 1.1, 'glass'), (5.2, 1.1, 'glass')], seg=12, ax='z'); b.lathe([(5.2, 1.75, 'steel'), (5.7, 1.9, 'green'), (6.5, 1.8, 'green_e'), (7.0, 1.1, 'steel_e'), (7.4, .7, 'gun')], seg=14, ax='z')
    for k in range(6): a = k*math.tau/6; b.rod((C_(a)*1.65, S1(a)*1.65, 2.4), (C_(a)*1.65, S1(a)*1.65, 5.3), .13, 'steel_e', 6)
    ring(b, [(4.0, 6.6, 'steel_e'), (4.0, 7.0, 'steel'), (4.6, 7.5, 'dark'), (6.0, 7.5, 'dark_e'), (6.3, 7.6, 'green'), (6.9, 7.5, 'green_e'), (7.0, 7.1, 'steel_e'), (6.6, 6.7, 'gun'), (5.0, 6.5, 'gun')], 26)
    for k in range(3):
        a = k*math.tau/3+math.pi/2+math.pi/3; u = V((C_(a), S1(a), 0)); strut(b, u*1.6+V((0, 0, 4.6)), u*6.8+V((0, 0, 4.6)), .7, .8, 'steel', .12); strut(b, u*5.4+V((0, 0, 4.4)), u*4.6+V((0, 0, .3)), .6, .5, 'steel', .1); b.lathe([(0, .95, 'gun'), (.35, .95, 'steel_e'), (.6, .4, 'steel')], seg=8, ax='z', c=tuple(u*4.6))
    b.hull([(x*s, y, z) for s in (-1, 1) for x, y, z in ((1.1, 7.0, 4.2), (1.3, 7.2, 6.4), (.7, 8.3, 4.6), (.8, 8.3, 5.8))], 'steel', .15); b.box(-.55, .55, 8.2, 8.42, 4.95, 5.45, 'eye', .04); return lampb(b, (0, -7.4, 5.3), (0, -1, 0))


def b_duct(): b = B(); return ring(b, [(-.2, 1.5, 'steel_e'), (-.2, 1.95, 'steel'), (.25, 1.95, 'steel_e'), (.25, 1.5, 'gun')], 14)


def b_rot():
    b = B(); ring(b, [(-.15, 1.95, 'steel'), (-.15, 2.4, 'steel_e'), (.25, 2.4, 'steel_e'), (.25, 1.95, 'steel')], 14)
    for k in range(9): a = k*math.tau/9; u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0)); b.hull([u*r+w*s*c+V((0, 0, s*z+q)) for r, c, z in ((2.2, .5, .45), (6.3, .62, .18)) for s in (-1, 1) for q in (0, .07)], 'steel', 0)
    return b


def b_probe(): return probe_(3.2)


def b_liq(): return B().lathe([(0, 1.3, 'lmet'), (.1, 1.5, 'lmet'), (2.5, 1.5, 'lmet'), (2.6, 1.3, 'lmet')], seg=14, ax='z')


def b_bay():        # a round dish; the drone sits on its rim's three saddles, a hose stands ready under the tank
    b = B(); b.hull([(x, y, z) for x in (.5, 19.5) for y in (.5, 19.5) for z in (.3, 1.8)], 'dark', .4); c = (10, 10, 0)
    ring(b, [(1.6, 5.2, 'gun'), (1.6, 9.2, 'steel'), (4.6, 9.3, 'steel_e'), (5.2, 9.1, 'green'), (5.2, 8.6, 'steel_e'), (2.6, 5.6, 'gun')], 24, c); b.lathe([(1.6, 5.4, 'gun'), (2.4, 5.4, 'steel'), (2.6, 2.0, 'gun')], seg=20, ax='z', c=c)
    for k in range(3):
        a = k*math.tau/3+math.pi/2+math.pi/3; u = V((C_(a), S1(a), 0)); p = V(c)+u*4.6; b.lathe([(2.0, 1.5, 'steel'), (3.9, 1.3, 'steel_e'), (DECK, 1.1, 'green')], seg=10, ax='z', c=tuple(p)); strut(b, V(c)+u*8.9+V((0, 0, 4.0)), V(c)+u*8.6+V((0, 0, 9.4)), 1.4, .6, 'green', .14); b.add(B().box(-.01, .01, -.01, .01, 0, .01, 'gun', 0).bm)
    for k in range(9): a = k*math.tau/9; b.box(10+C_(a)*7.4-.35, 10+C_(a)*7.4+.35, 10+S1(a)*7.4-.35, 10+S1(a)*7.4+.35, 4.0, 4.6, 'strip', .05)
    for x in (.6, 17.6):
        for y in (.6, 17.6): b.box(x, x+1.8, y, y+1.8, 1.4, 5.6, 'steel', .22)
    return lampb(b, (18.5, 19.3, 3.4), (0, 1, 0))


def b_bay1(): return B().lathe([(.05, 1.0, 'steel_e'), (2.55, 1.0, 'steel_e'), (2.6, 1.2, 'steel'), (4.6, 1.2, 'steel_e'), (5.0, .8, 'copper_e'), (6.0, .7, 'copper')], seg=12, ax='z', c=(10, 10, 0))      # rises 2.5 into the parked drone's belly, so its foot reaches far down


# ---------- C: a flat beetle under plates, four small ducts, a tank on each flank, a scoop in front ----------
def c_body():
    b = B(); b.hull([(x*s, y, z) for s in (-1, 1) for x, y, z in ((1.6, 5.0, 2.6), (2.0, 4.4, 4.4), (2.6, 1.0, 5.2), (2.6, -3.0, 5.2), (1.8, -5.6, 4.2), (1.8, -5.4, 2.6), (2.6, 0, 2.2))], 'dark', .2)
    for i, (y0, y1, w, z) in enumerate(((3.9, 1.2, 2.3, 5.0), (1.4, -1.6, 2.7, 5.5), (-1.4, -4.6, 2.4, 5.2))): b.hull([(x*s, y, q) for s in (-1, 1) for x, y, q in ((w, y0, z-.5), (w, y1, z-.4), (w*.55, y0-.2, z+.55), (w*.55, y1+.1, z+.75))], 'green' if i == 1 else 'steel', .16)
    b.hull([(x*s, y, z) for s in (-1, 1) for x, y, z in ((2.2, 6.6, 1.5), (2.4, 6.8, 2.1), (1.8, 4.6, 3.4), (1.8, 4.6, 2.2))], 'steel', .15)
    for s in (-1, 1): b.box(s*1.35-.35, s*1.35+.35, 4.55, 4.95, 3.55, 4.0, 'eye', .05)

    def side(s):
        for y in (4.6, -4.6): strut(b, (s*2.0, y*.72, 3.8), (s*3.4, y*.9, 4.4), .9, .7, 'steel', .12); strut(b, (s*2.2, y*.6, 2.6), (s*3.0, y*.72, .4), .5, .45, 'steel', .08); b.box(s*3.0-.45, s*3.0+.45, y*.72-.7, y*.72+.7, 0, .4, 'gun', .1)
        tank_(b, (s*3.75, -1.6, 3.1), .92, 3.2, 12)
    mir(side); return lampb(b, (0, -5.4, 3.4), (0, -1, 0))


def c_duct(): return duct_(1.95, .85)


def c_rot(): return rot_(1.6, 4)


def c_probe(): return probe_(3.0)


def c_liq(): return liq_(.86, 3.2)


def c_bay():        # an open drawer with two rails, a ramped lip and side lockers
    b = B(); b.hull([(x, y, z) for x in (.5, 19.5) for y in (.5, 19.5) for z in (.3, 2.2)], 'dark', .4); b.box(4.0, 16.0, 1.4, 18.6, 2.0, 3.6, 'gun', .25)
    for x in (.6, 16.9): b.hull([(x, y, z) for x in (x, x+2.5) for y, z in ((1.0, 2.0), (19.0, 2.0), (17.2, 5.0), (2.8, 5.0))], 'steel', .25, 'gun', ins=.5, dep=-.18, minA=20)
    for x in (6.4, 12.0): b.box(x, x+1.6, 2.0, 18.4, 3.5, 3.9, 'steel', .12)
    feet_(b, 3.0, 3.3); b.box(4.6, 15.4, .8, 2.6, 2.0, 8.4, 'dark', .3); b.box(5.4, 14.6, 2.5, 2.8, 6.2, 7.2, 'strip', .06)
    for x in (5.6, 8.6, 11.6): b.box(x, x+2.2, 2.5, 2.9, 3.4, 5.6, 'copper', .12)
    b.hull([(x, y, z) for x in (4.4, 15.6) for y, z in ((18.2, 2.0), (19.4, 2.0), (18.2, 4.0))], 'green', .15); return lampb(b, (1.8, 19.2, 1.6), (0, 1, 0))


def c_bay1(): b = B(); b.box(8.6, 11.4, 1.0, 2.4, 7.0, 8.0, 'steel', .15); b.rod((10, 1.6, 7.5), (10, 3.8, 7.5), .6, 'copper_e', 10); return b


# ---------- D, E, F: tri-copters for bay B (user, Dec 24: "tri-copter with folding hybrid landing gear/pickup claw (no suction cup)") ----------
# Two rotors in front, one behind, over the bay's three saddles. The legs stand 4.6 out from the middle; folded in, they are the claw that holds the liquid metal.
# A leg piece has its hinge at 0, y points outward, and is drawn the way it stands; `shut` in SPEC says how far it turns inward (degrees).
A3 = [30, 150, 270]; U3 = [V((C_(a*D2R), S1(a*D2R), 0)) for a in A3]


def arc(b, c, R, th, a0, a1, w, m, n=8, k=9, e=None):
    """A piece of a hollow ball: from polar angle a0 (0 = down) to a1, w = half its width in degrees at both, th thick."""
    t = bmesh.new(); G = []; P = lambda r, p, q: t.verts.new(V(c)+V((r*S1(p)*S1(q), r*S1(p)*C_(q), -r*C_(p))))
    for r in (R, R-th): G.append([[P(r, (a0+(a1-a0)*i/n)*D2R, (w[0]+(w[1]-w[0])*i/n)*(2*j/k-1)*D2R) for j in range(k+1)] for i in range(n+1)])
    def f(v, mm): t.faces.new(v).material_index = MI[mm]
    for i in range(n):
        for j in range(k): f((G[0][i][j], G[0][i][j+1], G[0][i+1][j+1], G[0][i+1][j]), m); f((G[1][i][j], G[1][i+1][j], G[1][i+1][j+1], G[1][i][j+1]), 'gun')
        for j in (0, k): f((G[0][i][j], G[0][i+1][j], G[1][i+1][j], G[1][i][j]), 'steel_e')
    for i in (0, n):
        for j in range(k): f((G[0][i][j], G[0][i][j+1], G[1][i][j+1], G[1][i][j]), 'steel_e')
    bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(t)


def ball_(r): n = 12; return B().lathe([(r-r*C_(math.pi*(i+.02)/(n+.04)), r*S1(math.pi*(i+.02)/(n+.04)), 'lmet') for i in range(n+1)], seg=24, ax='z')     # stands on 0, so it grows upward


def at(b, t, a, loc=(0, 0, 0)): bmesh.ops.transform(t.bm, matrix=Mx.Translation(loc) @ Mx.Rotation((a-90)*D2R, 4, 'Z'), verts=t.bm.verts); return b.add(t.bm)     # a part drawn along +y, turned to look along angle a


def yoke_(b, r, z, w=1.0):      # hinge lugs for the three legs
    for a in A3:
        t = B()
        for s in (-1, 1): t.hull([(s*x, y, q) for x in (w, w+.32) for y, q in ((r-1.3, z+1.0), (r+.35, z+1.0), (r+.55, z+.1), (r+.2, z-.5), (r-.3, z-.5))], 'steel', .09)
        at(b, t, a)
    return b


def eyes_(b, y, z): b.hull([(x*s, y+q, z+h) for s in (-1, 1) for x, q, h in ((1.0, -1.0, -.5), (1.0, -1.0, .75), (.8, .1, -.35), (.8, .1, .45))], 'steel', .12); b.box(-.6, .6, y+.02, y+.2, z-.16, z+.24, 'eye', .04); return b


def poly_(P, o):       # a convex outline (anticlockwise), its edges moved out by o
    R = []
    for k in range(len(P)):
        a, b, c = (V((*P[(k+i) % len(P)], 0)) for i in (-1, 0, 1)); u, w = (b-a).normalized(), (c-b).normalized(); m = V((u.y+w.y, -u.x-w.x, 0)); R.append(b+m*(o/max(.2, 1+u.dot(w))))
    return R


def eye_s(b, c, d, P, rim=.13, up=None):       # (as in imp.py) an eye of any shape: P its outline as seen from in front, on a plane that looks along d
    X = Mx.Translation(c) @ V(d).to_track_quat('Z', 'Y').to_matrix().to_4x4(); t = bmesh.new(); L = [(-.35, rim, 'gun'), (-.1, rim, 'steel_e'), (.13, rim, 'steel'), (.2, rim*.5, 'steel_e'), (.15, .01, 'black'), (.03, -.01, 'black'), (.03, -.045, 'eye'), (.09, -.085, 'eye')]
    G = [[t.verts.new(X @ V((q.x, q.y, z))) for q in poly_(P, o)] for z, o, _ in L]; n = len(P)
    for (g, h), (_, _, m) in zip(zip(G, G[1:]), L[1:]):
        for k in range(n): t.faces.new((g[k], g[(k+1) % n], h[(k+1) % n], h[k])).material_index = MI[m]
    t.faces.new(G[-1]).material_index = MI['eye']; return b.add(t)


def eyes3_(b):       # the Moth's three eyes: cells of a honeycomb
    C6 = lambda r, a, c=(0, 0): [(c[0]+r*C_((a+60*i)*D2R), c[1]+r*S1((a+60*i)*D2R)) for i in range(6)]; P = [(0, .4), (-.69, -.4), (.69, -.4)]
    b.hull([(x, y, 5.72+z) for p in P for x, z in C6(.66, 90, (p[0], p[1]*1.5)) for y in (2.3, 3.3)], 'steel', .06)
    for x, z in P: eye_s(b, (x, 3.34, 5.72+z*1.5), (0, 1, 0), C6(.48, 90), .1)
    return b


def whip_(b, p):       # the antenna of tier3_game.py, for stills
    if 'ok' not in MI: M['ok'] = plain('tip_ok', '#12e028', 0, .4, 1.6); ML.append('ok'); MI['ok'] = len(ML)-1
    b.lathe([(z+p[2], r, m) for z, r, m in ((-.35, .34, 'gun'), (.02, .36, 'steel_e'), (.14, .36, 'steel'), (.2, .24, 'steel_e'), (.22, .15, 'gun'))]+[(p[2]+z/10, .19 if z % 2 else .13, 'copper_e') for z in range(3, 9)], ax='z', c=(p[0], p[1], 0), seg=16)
    Q = [V(p)+V((0, -.07*z*z, z)) for z in (.6, 1.2, 1.8, 2.4, 3.0, 3.6)]; [b.rod(a, c, .08, 'black', 10) for a, c in zip(Q, Q[1:])]; q = Q[-1]; return b.lathe([(q[2]+z, r, 'ok') for z, r in ((-.05, .1), (.07, .2), (.24, .23), (.4, .19), (.5, .08), (.52, .01))], ax='z', c=(q[0], q[1], 0), seg=16)


# D: a round hub with an orange-peel grab: three curved shells stand on their points and close into a bowl
def d_body():
    b = B(); b.lathe([(4.3, 1.5, 'steel_e'), (4.5, 2.3, 'gun'), (5.0, 2.75, 'steel_e'), (6.2, 2.75, 'dark'), (6.5, 2.6, 'green'), (6.9, 2.45, 'green_e'), (7.25, 2.0, 'steel_e'), (7.65, 1.1, 'steel'), (7.8, .5, 'gun')], ax='z')
    for a in A3:
        t = B(); t.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((1.0, 2.2, 5.4), (1.0, 2.2, 6.5), (.55, 3.6, 5.75), (.55, 3.6, 6.4))], 'steel', .12); t.rod((.95, 2.0, 7.0), (.55, 3.5, 6.55), .16, 'copper', 8); at(b, t, a)
    yoke_(b, 2.7, 4.0, 1.15); eyes3_(b); return lampb(b, (0, -2.85, 5.9), (0, -1, 0))


def d_duct(): return duct_(2.15, .95)


def d_rot(): return rot_(1.75, 5)


def d_leg():       # drawn shut round the bowl's middle, then turned out to where it stands
    b = B(); arc(b, (0, -2.7, -.9), 2.62, .22, 4, 78, (34, 57), 'steel'); arc(b, (0, -2.7, -.9), 2.72, .12, 34, 48, (50, 50), 'green', 2)
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.95, .25, .3), (.95, -.45, .3), (.7, -.02, -1.5), (.7, -.35, -1.5), (.95, .35, -.5))], 'dark', .1); b.rod((-1.5, 0, 0), (1.5, 0, 0), .42, 'steel_e', 14)
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.5, -2.05, -3.25), (.5, -2.0, -3.62), (.16, -2.75, -3.5), (.16, -2.7, -3.75))], 'steel_e', .05)
    bmesh.ops.transform(b.bm, matrix=Mx.Rotation(63*D2R, 4, 'X'), verts=b.bm.verts); return b


def d_liq(): return ball_(2.25)


d_bay, d_bay1 = b_bay, b_bay1       # the user's picks, Dec 24: this drone on bay B; both are in the game


# E: a slim hull with a nose and tail, three jointed talons with two hooked fingers each
def e_body():
    b = B(); b.hull([(x*s, y, z) for s in (-1, 1) for x, y, z in ((.8, 5.2, 4.9), (1.0, 4.9, 6.0), (1.7, 1.8, 7.2), (1.9, 1.8, 4.4), (1.7, -2.2, 4.4), (1.4, -2.4, 7.1), (.8, -4.0, 6.5), (.8, -4.0, 5.2))], 'dark', .2, 'gun', ins=.3, dep=-.1, minA=8)
    b.hull([(x*s, y, z) for s in (-1, 1) for x, y, z in ((1.0, 1.7, 7.1), (.7, 1.3, 7.9), (.7, -1.7, 7.9), (1.0, -2.2, 7.0))], 'steel', .14); b.hull([(x*s, y, z) for s in (-1, 1) for x, y, z in ((1.02, .9, 7.1), (.78, .8, 8.0), (.78, .2, 8.0), (1.04, .1, 7.1))], 'green', .06)
    b.hull([(x*s, y, z) for s in (-1, 1) for x, y, z in ((1.0, 5.6, 5.0), (.95, 5.5, 5.6), (1.15, 4.1, 6.15), (1.15, 4.1, 4.9))], 'steel', .12); b.box(-.7, .7, 5.45, 5.7, 5.12, 5.4, 'eye', .04)
    for a in A3: t = B(); t.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.8, .8, 5.6), (.8, .8, 6.7), (.45, 3.7, 6.2), (.45, 3.7, 6.75))], 'steel', .12); at(b, t, a)
    b.lathe([(3.7, 1.0, 'gun'), (4.0, 1.8, 'steel_e'), (4.6, 1.9, 'steel')], ax='z'); yoke_(b, 1.75, 4.55, .62)
    for s in (-1, 1): b.rod((s*.95, -2.0, 6.6), (s*.7, -3.9, 6.2), .3, 'copper', 10)
    return lampb(b, (0, -4.1, 5.8), (0, -1, 0))


def e_duct(): return duct_(2.1, 1.0)


def e_rot(): return rot_(1.7, 4)


def e_leg():       # thigh: hinge to knee, with its ram
    b = B(); b.rod((-.95, 0, 0), (.95, 0, 0), .4, 'steel_e', 14); b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.55, -.1, .5), (.55, 0, -.45), (.5, 2.6, -.6), (.5, 2.5, -1.35), (.5, 1.4, .25))], 'steel', .13)
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.36, .7, .5), (.36, 1.5, .32), (.36, 2.2, -.12), (.36, 2.0, -.4), (.36, .7, .1))], 'green', .06); b.rod((-.8, 2.65, -.95), (.8, 2.65, -.95), .46, 'steel_e', 14); return b


def e_claw():      # shin with two hooked fingers; the knee is at 0
    b = B(); b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.46, -.42, .1), (.46, .42, .15), (.72, .34, -1.5), (.72, -.35, -1.5))], 'dark', .1); b.rod((-1.0, .02, -1.5), (1.0, .02, -1.5), .36, 'steel_e', 14)
    for s in (-1, 1):
        W = [(.05, -1.3, .42), (.38, -2.1, .4), (.3, -2.85, .32), (0, -3.45, .16), (-.15, -3.62, .06)]
        for (y0, z0, r0), (y1, z1, r1) in zip(W, W[1:]): b.hull([(s*.72+q*w, y+h, z) for y, z, h0, w in ((y0, z0, r0, .24), (y1, z1, r1, .24 if r1 > .1 else .1)) for h in (-h0, h0) for q in (-1, 1)], 'steel', .06)
        b.hull([(s*.72+q*.3, y, z) for q in (-1, 1) for y, z in ((.82, -1.75), (.86, -2.5), (.62, -1.7), (.6, -2.55))], 'green', .05)
    return b


def e_liq(): return ball_(1.75)


# F: one armoured clover leaf, the rotors sunk into it; three ladles fold up flat under its belly
def f_body():
    b = B(); H = 5.7; R = 2.55; c = 4.75
    for u in U3: ring(b, [(H-.75, R-.3, 'steel_e'), (H-.75, R+.1, 'steel'), (H-.3, R+.45, 'dark'), (H+.55, R+.45, 'dark_e'), (H+.7, R+.5, 'green'), (H+1.0, R+.35, 'green_e'), (H+1.1, R+.05, 'steel_e'), (H+.85, R-.25, 'gun'), (H, R-.38, 'gun')], 36, tuple(u*c))
    for u in U3:
        for k in range(3): a = math.atan2(u.y, u.x)+k*math.tau/3; w = V((C_(a), S1(a), 0)); strut(b, u*c+w*.3+V((0, 0, H-.55)), u*c+w*(R-.2)+V((0, 0, H-.55)), .26, .45, 'steel', .05)
        b.lathe([(H-.9, .42, 'steel_e'), (H-.75, .68, 'gun'), (H-.1, .68, 'steel_e')], ax='z', c=tuple(u*c))
    b.lathe([(4.7, 1.6, 'gun'), (4.9, 2.1, 'steel_e'), (6.3, 2.1, 'dark'), (6.9, 1.95, 'steel_e'), (7.4, 1.5, 'steel'), (7.7, .8, 'steel_e'), (7.8, .3, 'gun')], ax='z')
    for a in (90, 210, 330): t = B(); t.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((1.7, 1.2, 4.9), (1.7, 1.2, 6.6), (2.1, 2.9, 5.0), (2.1, 2.9, 6.2), (1.2, 3.7, 5.2), (1.2, 3.7, 5.9))], 'steel', .18, 'dark', ins=.3, dep=-.1, minA=3); at(b, t, a)
    for a in A3:
        t = B()
        for s in (-1, 1): t.hull([(s*x, y, z) for x in (.5, .85) for y, z in ((4.7, 5.2), (6.4, 5.2), (6.2, 4.2), (5.4, 4.2))], 'steel', .08)
        at(b, t, a)
    eyes_(b, 4.4, 5.55); return lampb(b, (0, -3.0, 6.9), (0, 0, 1)) if False else b


def f_duct(): return B().lathe([(-.1, .5, 'steel'), (.1, .5, 'steel_e')], ax='z')


def f_rot(): return rot_(2.1, 6)


def f_leg():       # hinge out under the rotor, shank down, a deep ladle at the end that is also the foot
    b = B(); b.rod((-1.0, 0, 0), (1.0, 0, 0), .4, 'steel_e', 14); b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.42, .35, .1), (.42, -.35, .1), (.36, -.65, -2.6), (.36, -1.25, -2.4))], 'steel', .1); b.hull([(s*.47, y, z) for s in (-1, 1) for y, z in ((.28, -.9), (-.42, -.9), (-.5, -1.4), (.12, -1.4))], 'green', .05)
    t = B(); arc(t, (0, 0, 0), 1.45, .2, 1, 88, (180, 180), 'steel', 6, 24); ring(t, [(-.12, 1.2, 'gun'), (-.12, 1.56, 'steel'), (.12, 1.56, 'steel_e'), (.12, 1.2, 'steel_e')], 24)
    bmesh.ops.transform(t.bm, matrix=Mx.Translation((0, -1.35, -3.15)) @ Mx.Rotation(50*D2R, 4, 'X'), verts=t.bm.verts); b.add(t.bm); return b


def f_liq(): return ball_(1.05)


# where the pieces go: ducts [x, y, z], hinge of the probe [x, y, z], how far it is folded up (degrees), back ends of the liquid
SPEC = dict(A=dict(ducts=[(-5.45, 0, 5.3), (5.45, 0, 5.3)], probe=(0, 5.6, 4.1), up=104, liq=[(0, -3.2, 2.7)]), B=dict(ducts=[(0, 0, 5.75)], probe=(0, 0, 2.2), up=0, liq=[(0, 0, 2.55)]), C=dict(ducts=[(s*5.3, y, 4.6) for s in (-1, 1) for y in (4.5, -4.5)], probe=(0, 6.2, 2.0), up=100, liq=[(-3.75, -1.6, 3.1), (3.75, -1.6, 3.1)]))
TRI = dict(D=dict(r=5.15, z=6.2, hinge=(2.7, 4.0), shut=63, liq=(0, 0, .75)), E=dict(r=5.2, z=6.4, hinge=(1.75, 4.55), shut=36, knee=(2.65, -.95), curl=26, liq=(0, 0, .35)), F=dict(r=4.75, z=5.7, hinge=(5.8, 4.55), shut=50, liq=None))      # tri-copters: how far out and high the rotors are, the legs' hinge (out, up), angles
PART = ('body', 'duct', 'rot', 'probe', 'liq', 'bay', 'bay1')
LOOKS = opt.get('looks', 'A').split(','); ITEMS = [f'{q.lower()}_{p}' for q in LOOKS for p in (PART if q in SPEC else ('body', 'duct', 'rot', 'leg', 'liq', 'bay', 'bay1'))]


def whole(q, bay=True, fold=True):       # one look put together, for stills and the picker page
    S = SPEC[q]; f = lambda p: globals()[f'{q.lower()}_{p}'](); b = B()

    def put(p, loc=(0, 0, 0), ax=None, dg=0):
        t = f(p); m = Mx.Translation(loc)
        if ax: m = m @ Mx.Rotation(dg*D2R, 4, ax)
        bmesh.ops.transform(t.bm, matrix=m, verts=t.bm.verts); b.add(t.bm)
    o = V((10, 10, DECK)) if bay else V((0, 0, 0))
    put('body', o)
    for i, d in enumerate(S['ducts']): put('duct', o+V(d)); put('rot', o+V(d), 'Z', 20*i)
    put('probe', o+V(S['probe']), 'X', S['up'] if fold else 0)
    for l in S['liq']: put('liq', o+V(l))
    if bay: put('bay'); put('bay1')
    return b


def tri(q, grip=0., bay=True, load=1.):
    """A tri-copter put together. grip 0 = standing on its legs, 1 = claw shut round its load."""
    S = TRI[q]; f = lambda p: globals()[f'{q.lower()}_{p}'](); b = B(); o = Mx.Translation((10, 10, DECK) if bay else (0, 0, 0))
    def put(t, m): bmesh.ops.transform(t.bm, matrix=m, verts=t.bm.verts); b.add(t.bm)
    put(f('body'), o)
    for i, a in enumerate(A3):
        T = Mx.Rotation((a-90)*D2R, 4, 'Z'); d = o @ Mx.Translation(U3[i]*S['r']+V((0, 0, S['z']))); put(f('duct'), d); put(f('rot'), d @ Mx.Rotation(25*i*D2R, 4, 'Z'))
        L = o @ T @ Mx.Translation((0, *S['hinge'])) @ Mx.Rotation(-S['shut']*grip*D2R, 4, 'X'); put(f('leg'), L)
        if 'knee' in S: put(f('claw'), L @ Mx.Translation((0, *S['knee'])) @ Mx.Rotation(-S['curl']*grip*D2R, 4, 'X'))
        if load and grip and not S['liq']: put(f('liq'), L @ Mx.Translation((0, -1.35, -3.15)) @ Mx.Rotation(S['shut']*D2R, 4, 'X') @ Mx.Translation((0, 0, -1.15)))
    if load and grip and S['liq']: put(f('liq'), o @ Mx.Translation(S['liq']))
    if bay: put(b_bay(), Mx()); put(b_bay1(), Mx())
    return whip_(b, (10*bay+1.0, 10*bay-.95, DECK*bay+7.2)) if 'ant' in opt else b


if 'tri' in opt: ITEMS = [f'{k}{q}' for q in LOOKS for k in ('grip', 'stand', 'land')]; FN = {f'{k}{q}': (lambda q, g, h: lambda: tri(q, g, h))(q, g, h) for q in LOOKS for k, g, h in (('grip', 1, False), ('stand', 0, False), ('land', 0, True))}
elif 'whole' in opt: ITEMS = [f'{k}{q}' for q in LOOKS for k in ('set', 'fly')]; FN = {**{f'set{q}': (lambda q: lambda: whole(q))(q) for q in LOOKS}, **{f'fly{q}': (lambda q: lambda: whole(q, False, False))(q) for q in LOOKS}}
else: FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN[i_]); RIG[i_] = lambda a, b, t: None
