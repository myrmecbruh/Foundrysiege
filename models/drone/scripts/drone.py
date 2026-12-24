"""The player's collector drone and its bay, three looks (A is in the game). Built with the zapper's kit (zt.py), the helpers of pipes/fluid.py and bottles/bottles.py.
Drone: decimetres, x right, y forward, z up, its feet at 0. Pieces: body, one duct and one rotor (used at every place in SPEC, their middle at 0), the probe (its hinge at 0, pointing down), the liquid in the tank (grows along y from its back end).
Bay: slot space x 10, two slots wide and deep, one high; the drone's feet stand at DECK. Bay piece 1 slides along y."""
import math
_b = open(os.path.join(ROOT, 'bottles/scripts/bottles.py'), encoding='utf-8').read(); exec(compile(_b.split('# ---------- modules')[0], 'bottles_head', 'exec'), globals())
M['lmet'] = plain('lmet', '#a99fc0', 1, .06); M['eye'] = plain('hot_eye', '#ffd98a', 0, .4, 4); M['strip'] = plain('cool_strip', '#cfeaff', 0, .4, 2)
GLOW = ('cool', 'hot', 'cool_water', 'cool_volt', 'hot_charge', 'hot_eye', 'cool_strip')
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})
DECK = 4.3


def ring(b, prof, seg=20, c=(0, 0, 0), ax='z'):
    """A turned shape with a hole: prof is a closed way of (along, radius, material)."""
    t = bmesh.new(); R = []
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


def b_bay1(): return B().lathe([(2.4, 1.2, 'steel'), (4.6, 1.2, 'steel_e'), (5.0, .8, 'copper_e'), (5.8, .7, 'copper')], seg=12, ax='z', c=(10, 10, 0))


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


# where the pieces go: ducts [x, y, z], hinge of the probe [x, y, z], how far it is folded up (degrees), back ends of the liquid
SPEC = dict(A=dict(ducts=[(-5.45, 0, 5.3), (5.45, 0, 5.3)], probe=(0, 5.6, 4.1), up=104, liq=[(0, -3.2, 2.7)]), B=dict(ducts=[(0, 0, 5.75)], probe=(0, 0, 2.2), up=0, liq=[(0, 0, 2.55)]), C=dict(ducts=[(s*5.3, y, 4.6) for s in (-1, 1) for y in (4.5, -4.5)], probe=(0, 6.2, 2.0), up=100, liq=[(-3.75, -1.6, 3.1), (3.75, -1.6, 3.1)]))
PART = ('body', 'duct', 'rot', 'probe', 'liq', 'bay', 'bay1')
LOOKS = opt.get('looks', 'A').split(','); ITEMS = [f'{q.lower()}_{p}' for q in LOOKS for p in PART]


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


if 'whole' in opt: ITEMS = [f'{k}{q}' for q in LOOKS for k in ('set', 'fly')]; FN = {**{f'set{q}': (lambda q: lambda: whole(q))(q) for q in LOOKS}, **{f'fly{q}': (lambda q: lambda: whole(q, False, False))(q) for q in LOOKS}}
else: FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
