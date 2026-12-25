"""Three looks for the indicator light on belts that a belt motor drives (user, Dec 25). For the model picker.
Decimetres. One lamp stands on the rail at the origin, z 0 = the rail's top, y along the belt; put() sets a pair on every driven metre, x 1.15 and 8.85.
python zt.py -- designs=opt_lamp.py extra=opt_drive_look.py lanes=5 out=/folder"""
import math
_g = open(os.path.join(ROOT, 'gases/scripts/gases.py'), encoding='utf-8').read(); exec(compile(_g.split("# ---------- items")[0], 'gases_head', 'exec'), globals())
M['cool_go'] = plain('cool_go', '#a8ff62', 0, .4, 5); M['cool_go2'] = plain('cool_go2', '#e2ffc4', 0, .4, 7)
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)}); DRIVEN = (-1, 0, 1)


def lamp_A():       # a round bead of light in a steel collar, two bars bent over it
    b = B(); b.lathe([(-.15, .95, 'dark'), (.12, .95, 'steel_e'), (.22, .82, 'steel'), (.34, .8, 'steel_e'), (.40, .66, 'gun')], seg=20, ax='z')
    b.lathe([(.34, .62, 'cool_go'), (.62, .57, 'cool_go'), (.85, .42, 'cool_go2'), (.98, .22, 'cool_go2'), (1.02, .02, 'cool_go2')], seg=20, ax='z')
    for a in (0, math.pi/2): sweep(b, [(.74*C_(t)*C_(a), .74*C_(t)*S1(a), .3+.92*S1(t)) for t in [math.pi*i/12 for i in range(13)]], .085, 'steel_e', 8)
    return b


def lamp_B():       # a long low bar of light lying on the rail in two steel clamps
    b = B(); b.hull([(x, y, z) for y in (-3.4, 3.4) for x, z in ((-.62, -.12), (.62, -.12), (.62, .12), (-.62, .12))], 'dark', .06)
    b.lathe([(-3.1, .30, 'cool_go'), (-3.0, .36, 'cool_go'), (3.0, .36, 'cool_go'), (3.1, .30, 'cool_go')], seg=14, ax='y', c=(0, 0, .44))
    for y in (-3.05, 3.05): b.hull([(x, y+s, z) for s in (-.42, .42) for x, z in ((-.66, 0), (.66, 0), (.52, .74), (.3, .92), (-.3, .92), (-.52, .74))], 'steel', .08)
    b.hull([(x, s, z) for s in (-.16, .16) for x, z in ((-.56, 0), (.56, 0), (.46, .72), (-.46, .72))], 'steel_e', .04); return b.bolts([(0, y, .92) for y in (-3.05, 3.05)], (0, 0, 1), .16, .1)


def lamp_C():       # a short leaning marker post, a slot of light down both faces, seen from far along the line
    b = B(); b.box(-.7, .7, -.8, .8, -.15, .2, 'dark', .08)
    b.hull([(x, y, z) for x in (-.36, .36) for y, z in ((-.62, .15), (.62, .15), (.86, 2.75), (.5, 3.1), (.02, 3.1), (-.1, 2.75))], 'green', .1)
    for s in (-1, 1): b.hull([(s*q, y, z) for q in (.3, .44) for y, z in ((-.2, .7), (.32, .7), (.62, 2.55), (.16, 2.55))], 'cool_go', .05)
    b.hull([(x, y, z) for x in (-.44, .44) for y, z in ((-.02, 2.86), (.8, 2.86), (.62, 3.2), (.08, 3.2))], 'steel', .06); return b.bolts([(x, y, .2) for x in (-.5, .5) for y in (-.62, .62)], (0, 0, 1), .13, .1)


def put(f):
    b = B()
    for n in DRIVEN:
        for x in (1.15, 8.85):
            t = f(); [setattr(v, 'co', v.co+V((x, 5+10*n, 3.3))) for v in t.bm.verts]; b.add(t.bm)
    return b


ITEMS = ['lamp_'+s for s in 'ABC']; FN = {k: (lambda f: lambda: put(f))(globals()[k]) for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
SMALL = ()
