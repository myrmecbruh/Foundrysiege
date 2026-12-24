"""Options B and C for the belt items of v2.02 (steel, the six region materials, their parts), for the model picker. Option A is region_items/scripts/mats.py."""
_g = open(os.path.join(ROOT, 'region_items/scripts/mats.py'), encoding='utf-8').read(); exec(compile(_g.split('# ---------- raw materials')[0], 'mats_head', 'exec'), globals())
M['lmet'] = plain('lmet', '#a99fc0', 1, .06); ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})
hexa = lambda r, n=6, a=0: [(r*C_(a+k*math.tau/n), r*S1(a+k*math.tau/n)) for k in range(n)]


def prism(b, pts, z0, z1, m, bev=.06, at=(0, 0, 0), rot=(0, 0, 0), top=None): return b.hull(turn([(x, y, z0) for x, y in pts]+[(x, y, z1) for x, y in (top or pts)], at, rot), m, bev)


def xtal(b, r, L, at, rot, m, tip=1.5, n=6, both=False): return b.hull(turn([(x, y, z) for x, y in hexa(r, n) for z in ((-L+r*tip if both else -.2), L-r*tip)]+[(r*.12, 0, L)]+([(-r*.1, 0, -L)] if both else []), at, rot), m, .045)


# ---------- raw ----------
def sap_B():        # a drip that set while it ran: a leaning spire over its own puddle
    b = B()
    for i in range(7): f = i/6; ball(b, (-.7+f*1.0, .3-f*.4, .5+f*2.5), 1.25*(1-f)**.7+.28, 1.05, 'sap')
    for c, r in (((.9, -.9, .1), .9), ((-1.3, -.9, .1), .75), ((1.2, .9, .05), .7), ((.1, 1.4, .05), .6)): ball(b, c, r, .6, 'sap')
    ball(b, (1.35, -.2, .8), .42, 1.6, 'sap'); return sit(b)


def sap_C():        # broken amber: flat clear shards
    b = B(); rr = random.Random(8)
    for i, (at, r, rot) in enumerate((((-.3, .1, .1), 1.9, (3, -4, 0)), ((.5, -.5, .8), 1.5, (-7, 9, 50)), ((-.5, .5, 1.45), 1.15, (10, 4, 20)), ((1.5, 1.1, .2), .8, (0, 28, 0)), ((-1.6, -1.2, .15), .7, (20, 0, 30)))):
        p = [(r*rr.uniform(.72, 1.08)*C_(k*math.tau/6), r*rr.uniform(.65, 1)*S1(k*math.tau/6)) for k in range(6)]; prism(b, p, 0, .68, 'sap', .12, at, rot, [(x*.82, y*.82) for x, y in p])
    return sit(b)


def shell_B():      # the tip of a coiled shell
    b = B(); n = 15
    for i in range(n):
        f = i/n; a = i*.62; R = 1.55*(1-f)**1.1; r = .95*(1-f)+.16; z = .8+f*2.1; b.hull([(R*C_(a)+r*C_(u)*S1(v)*(1.05), R*S1(a)+r*S1(u)*S1(v), z+r*C_(v)*.95) for u in [k*math.tau/7 for k in range(7)] for v in (.35, 1.1, 1.9, 2.7)], ('nacre', 'nacre2', 'nacre3')[i % 3], .05)
    return sit(b)


def shell_C():      # one great curved shard, ribbed, small ones leaning on it
    b = B()
    for j in range(5):
        a0 = -.85+j*.36
        b.hull([(x, r*S1(a), r*C_(a)-.6) for x in (-2.0+abs(j-2)*.28, 1.9-abs(j-2)*.42) for r in (2.25, 2.6) for a in (a0, a0+.345)], ('nacre', 'nacre3')[j % 2], .06)
    prism(b, [(-.9, -.5), (.8, -.7), (1.1, .2), (0, .7)], 0, .3, 'nacre2', .06, (.6, .2, 1.98), (4, 8, 20)); prism(b, [(-.7, -.5), (.6, -.5), (.7, .4), (-.4, .6)], 0, .3, 'nacre', .06, (-1.2, -1.95, .72), (16, 0, -20)); return sit(b)


def quartz_B():     # one big crystal, pointed at both ends, lying on two small ones
    b = B(); xtal(b, 1.15, 2.6, (0, 0, 1.35), (0, 80, 14), 'quartz', 1.3, both=True); xtal(b, .5, 1.9, (.2, -1.35, .55), (90, 0, 65), 'quartz', both=True); xtal(b, .42, 1.6, (-.3, 1.4, .5), (90, 0, 110), 'quartz', both=True); xtal(b, .36, 1.5, (-.6, .5, 1.8), (-32, -16, 0), 'quartz'); return sit(b)


def quartz_C():     # a slab of rock grown over with short points
    b = B(); rr = random.Random(6); prism(b, [(2.1*x, 1.75*y) for x, y in hexa(1, 7)], 0, .7, 'dark', .15)
    for i in range(24): a = i*2.4; r = .4*math.sqrt(i); xtal(b, rr.uniform(.26, .42), rr.uniform(1.2, 2.1)-r*.25, (r*C_(a), r*S1(a)*.85, .6), (-S1(a)*r*11, C_(a)*r*11, rr.uniform(0, 60)), 'quartz')
    return sit(b)


def salt_B():       # one stepped cube, its faces sunk in stairs
    b = B(); s = 1.7; b.box(-s, s, -s, s, 0, 2.4, 'salt', .08)
    for i in range(4):
        o_, i_ = 1.7-i*.38, 1.7-(i+1)*.38; z = 3.3-i*.28
        for sx in (-1, 1): b.box(min(sx*o_, sx*i_), max(sx*o_, sx*i_), -o_, o_, 2.2, z, 'salt_e' if i % 2 else 'salt', .05); b.box(-i_, i_, min(sx*o_, sx*i_), max(sx*o_, sx*i_), 2.2, z, 'salt_e' if i % 2 else 'salt', .05)
    for sx, sy in ((1, 0), (0, -1), (-1, 0), (0, 1)):
        for i in range(2): e = 1.25-i*.45; d = 1.7+.16*(i+1); c = 1.4; x0, x1 = (-e, e) if sx == 0 else sorted((sx*1.6, sx*d)); y0, y1 = (-e, e) if sy == 0 else sorted((sy*1.6, sy*d)); b.box(x0, x1, y0, y1, c-e*.75, c+e*.75, 'salt_e', .05)
    return b


def salt_C():       # thin plates of crust, stacked askew
    b = B(); rr = random.Random(12)
    for i in range(7): r = 2.1-i*.16; n = 5+i % 3; prism(b, [(r*rr.uniform(.75, 1.05)*C_(k*math.tau/n+i), r*rr.uniform(.7, .95)*S1(k*math.tau/n+i)) for k in range(n)], 0, .36, 'salt', .07, (rr.uniform(-.3, .3), rr.uniform(-.3, .3), i*.42), (rr.uniform(-6, 6), rr.uniform(-6, 6), 0))
    return sit(b)


def lode_B():       # a lump bristling with iron filings
    b = B(); n = 46; b.hull([(1.05*math.sqrt(1-u*u)*C_(k*2.4), 1.05*math.sqrt(1-u*u)*S1(k*2.4), 1.7+1.0*u) for k in range(22) for u in (1-2*(k+.5)/22,)], 'lode', .05)
    for k in range(n):
        u = 1-2*(k+.5)/n; w = math.sqrt(1-u*u); d = V((w*C_(k*2.4), w*S1(k*2.4), u)); L = 1.95+.25*math.sin(k*1.7); b.rod(V((0, 0, 1.7))+d*.8, V((0, 0, 1.7))+d*L, .27, 'lode_e' if k % 3 else 'lode', 5, .02)
    return sit(b)


def lode_C():       # stacked square plates that cling to each other, turned as they grew
    b = B()
    for i in range(6): r = 1.95-.2*i; b.hull(turn([(x*r, y*r*.86, z) for x in (-1, 1) for y in (-1, 1) for z in (0, .42)], (.12*i-.2, .1*i-.2, i*.47), (0, 0, i*17)), 'lode' if i % 2 else 'lode_e', .07)
    for at, s in (((1.9, -1.2, .45), .6), ((-1.7, 1.45, .4), .5)): b.hull(turn([(s, 0, 0), (-s, 0, 0), (0, s, 0), (0, -s, 0), (0, 0, s), (0, 0, -s)], at, (30, 20, 10)), 'lode', .04)
    return sit(b)


def ember_B():      # snapped hexagon columns, alight at the break
    b = B()
    for i, (x, y) in enumerate([(0, 0)]+hexa(1.32, 6, .52)): h = (3.2, 2.0, 2.7, 1.5, 2.3, 1.2, 2.9)[i]; prism(b, [(x+u, y+w) for u, w in hexa(.72)], 0, h, 'ember', .05); prism(b, [(x+u, y+w) for u, w in hexa(.52)], h-.1, h+.06, 'ember_e', 0)
    return b


def ember_C():      # a split stone, hot crystals inside
    b = B(); n = 9; P = lambda r, z, k: (r*C_(k*math.tau/n), r*.9*S1(k*math.tau/n), z)
    for k in range(n): b.hull([P(r, z, k+e) for e in (0, 1) for r, z in ((1.0, 0), (1.9, .7), (2.2, 1.7+.25*math.sin(k*2)), (1.75, 1.75+.25*math.sin(k*2)), (1.3, .7), (.4, .3))], 'dark', .06)
    prism(b, hexa(1.35, 8), .5, .8, 'ember_e', 0)
    for i in range(9): a = i*2.4; r = .33*math.sqrt(i); xtal(b, .30, 2.0-r*.4, (r*C_(a), r*S1(a), .6), (-S1(a)*r*22, C_(a)*r*22, 0), 'ember' if i % 3 else 'ember_e')
    return b


# ---------- made ----------
def steel_B():      # a coil of strip, strapped, on its side
    b = B(); z = 1.75
    for i in range(7): r = 1.74-i*.15; e = 1.34+i*.03; b.lathe([(-e, r-.06, 'blue_e'), (-e+.03, r, 'blue'), (e-.03, r, 'blue_e'), (e, r-.06, 'blue_e' if i % 2 == 0 else 'gun')], 'blue' if i % 2 == 0 else 'gun', 20, (0, 0, z))
    b.lathe([(-1.57, .62, 'black'), (1.57, .62, 'black')], seg=16, c=(0, 0, z))
    for a in (.6, 2.7, 4.8): u = V((0, C_(a), S1(a))); w = V((0, -S1(a), C_(a))); b.hull([V((x, 0, z))+u*r+w*h for x in (-1.62, 1.62) for r in (.7, 1.88) for h in (-.16, .16)], 'gun', .05)
    for y in (-1.2, 1.2): b.hull([(x, y+d, zz) for x in (-1.6, 1.6) for d, zz in ((-.4, 0), (.4, 0), (.25 if y > 0 else -.25, .75))], 'dark', .08)
    return b


def steel_C():      # three rolled beams
    b = B()
    for y, z in ((-1.15, 0), (1.15, 0), (0, 1.55)):
        b.box(-2.25, 2.25, y-.95, y+.95, z, z+.34, 'blue', .07); b.box(-2.25, 2.25, y-.95, y+.95, z+1.16, z+1.5, 'blue', .07); b.box(-2.22, 2.22, y-.2, y+.2, z+.3, z+1.2, 'blue_e', .03)
    return b


def resin_B():      # a bundle of cast sticks
    b = B()
    for y, z in ((-1.15, .6), (0, .6), (1.15, .6), (-.58, 1.6), (.58, 1.6)): b.lathe([(-2.2, .42, 'sap_e'), (-2.1, .55, 'sap'), (2.1, .55, 'sap'), (2.2, .42, 'sap_e')], seg=8, c=(0, y, z))
    for x in (-1.2, 1.2): b.hull([(x+a, y, z) for a in (-.24, .24) for y, z in ((-1.85, 0), (1.85, 0), (1.85, .95), (1.1, 2.3), (-1.1, 2.3), (-1.85, .95))], 'dark', .07)
    return b


def resin_C():      # flat briquettes on a steel tray
    b = B(); b.box(-2.1, 2.1, -1.7, 1.7, 0, .35, 'dark', .1)
    for i in range(3):
        for s in (-1, 1): x, y, w, d = (s*1.02, 0, .96, 1.5) if i % 2 == 0 else (0, s*.8, 1.9, .74); z = .38+i*.8; b.hull([(x+u*w*f, y+v*d*f, zz) for u in (-1, 1) for v in (-1, 1) for f, zz in ((1, z), (1, z+.5), (.84, z+.74))], 'sap', .09)
    for x in (-1.9, 1.9): b.box(x-.2, x+.2, -.5, .5, .2, 2.0, 'steel', .07)
    return b


def lam_B():        # curved plate tiled with pearl hexagons
    b = B(); q = 2.9
    for j in range(5): a0 = -.74+j*.296; b.hull([(x, r*S1(a), r*C_(a)-1.9) for x in (-2.15, 2.15) for r in (2.55, 2.85) for a in (a0, a0+.296)], 'dark', .05)
    n = 0
    for i in range(3):
        for j in range(3 if i % 2 else 4):
            a = (j-(1 if i % 2 else 1.5))*.37; x = (i-1)*1.3; u = V((0, S1(a), C_(a))); w = V((0, C_(a), -S1(a))); n += 1; b.hull([V((x+p*s_, 0, -1.9))+w*(v*s_)+u*r for p, v in hexa(.68, 6, .52) for r, s_ in ((2.8, 1), (3.0, 1), (3.12, .7))], ('nacre', 'nacre2', 'nacre3')[n % 3], .04)
    for x in (-2.15, 2.15): b.hull([(x+d, r*S1(a), r*C_(a)-1.9) for d in (-.15, .15) for r in (2.45, 3.05) for a in (-.76, -.4, 0, .4, .76)], 'steel', .06)
    return sit(b)


def lam_C():        # layers shown like a cut sample: steel, pearl, steel, pearl
    b = B()
    for i, m in enumerate(('dark', 'nacre', 'steel', 'nacre2', 'blue')): x1 = 2.2-i*.62; b.box(-2.2, x1, -1.8+.06*i, 1.8-.06*i, i*.46, i*.46+.44, m, .07)
    b.bolts([(-1.7, y, 2.3) for y in (-1.2, 0, 1.2)], (0, 0, 1), .26, .16)
    return b


def proc_B():       # a stack of quartz wafers in a comb of pins
    b = B(); slab(b, 1.9, 1.9, 0, .5, .4, 'dark', .1)
    for i in range(4): z = .75+i*.62; slab(b, 1.35, 1.35, z, z+.26, .3, 'quartz' if i % 2 == 0 else 'gun', .05); slab(b, .9, .9, z+.24, z+.40, .2, 'iris' if i < 3 else 'quartz_e', .03)
    for i in range(4):
        for s in (-1, 1): q = -.9+i*.6; b.box(q-.11, q+.11, s*1.6-.13, s*1.6+.13, .3, 3.0, 'copper', .04); b.box(s*1.6-.13, s*1.6+.13, q-.11, q+.11, .3, 3.0, 'copper', .04)
    for sx in (-1, 1):
        for sy in (-1, 1): b.box(sx*1.6-.22, sx*1.6+.22, sy*1.6-.22, sy*1.6+.22, .3, 3.3, 'steel', .07)
    return b


def proc_C():       # hexagon plate with three eyes and cooling fins
    b = B(); prism(b, hexa(2.2), 0, .55, 'dark', .1)
    for k in range(3):
        a = k*math.tau/3+.52; x, y = 1.12*C_(a), 1.12*S1(a); b.lathe([(.5, .82, 'steel'), (.85, .82, 'steel_e'), (.95, .66, 'iris'), (.95, .5, 'quartz_e')], seg=8, ax='z', c=(x, y, 0)); b.hull([(x+u, y+v, z) for u, v in hexa(.48) for z in (.8, 1.15)]+[(x, y, 1.65)], 'quartz', .04)
        a += math.pi/3
        for j in range(3): r = 1.0+j*.36; b.box(*(lambda cx, cy: (cx-.14, cx+.14, cy-.14, cy+.14))(r*C_(a), r*S1(a)), .5, 1.75-j*.2, 'copper', .04)
    prism(b, hexa(.45), .5, 1.95, 'steel', .08)
    for k in range(6): a = k*math.tau/6+.52; b.rod((1.75*C_(a), 1.75*S1(a), .25), (2.25*C_(a), 2.25*S1(a), .25), .16, 'copper', 6)
    return b


def servo_B():      # pancake: a flat ring of lodestones, shaft up
    b = B(); b.lathe([(0, 1.9, 'steel_e'), (.15, 2.15, 'dark'), (.6, 2.15, 'steel_e'), (.7, 1.5, 'gun')], seg=12, ax='z')
    for k in range(10): a = k*math.tau/10; u = V((C_(a), S1(a), 0)); w = V((-S1(a), C_(a), 0)); b.hull([u*r+w*s*h+V((0, 0, z)) for r, h in ((1.15, .26), (2.0, .48)) for s in (-1, 1) for z in (.6, 1.4)], 'lode' if k % 2 else 'lode_e', .07)
    b.lathe([(.6, .95, 'copper'), (1.7, .95, 'copper_e'), (1.85, 1.35, 'steel_e'), (2.15, 1.35, 'steel'), (2.25, .55, 'steel_e'), (3.2, .5, 'steel_e'), (3.35, .38, 'steel_e')], seg=12, ax='z'); return b.bolts([(1.0*C_(k*math.tau/6), 1.0*S1(k*math.tau/6), 2.15) for k in range(6)], (0, 0, 1), .16, .1)


def servo_C():      # a ram: lodestone slider on a rail
    b = B(); b.box(-2.25, 2.25, -1.2, 1.2, 0, .5, 'dark', .12)
    for x in (-2.0, 1.75): b.box(x-.25, x+.35, -1.3, 1.3, .3, 1.9, 'steel', .12)
    for y in (-.7, .7): b.rod((-2.1, y, 1.25), (2.1, y, 1.25), .28, 'steel_e', 10)
    for i in range(3): b.box(-1.0+i*.62, -.44+i*.62, -1.25, 1.25, .55, 2.3, 'lode' if i % 2 else 'lode_e', .09)
    b.box(-1.15, .95, -.5, .5, 2.2, 2.65, 'copper', .1); return b.bolts([(x, 0, 2.65) for x in (-.7, .5)], (0, 0, 1), .22, .14)


def core_B():       # ember held where two crossed rings meet it
    b = B(); z = 2.0; b.lathe([(0, 1.5, 'steel_e'), (.15, 1.7, 'dark'), (.5, 1.7, 'steel_e'), (.6, 1.0, 'gun'), (.9, .6, 'steel_e')], seg=10, ax='z')
    b.hull([(1.05*math.sqrt(1-u*u)*C_(k*2.4), 1.05*math.sqrt(1-u*u)*S1(k*2.4), z+1.05*u) for k in range(20) for u in (1-2*(k+.5)/20,)], 'ember', .035)
    for ax, m in (('x', 'nacre'), ('y', 'steel')): hoop(b, z, ax, m, *((1.45, 1.9, .3) if m == 'nacre' else (1.4, 1.78, .24)))
    for d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)): d = V(d); b.rod(V((0, 0, z))+d*.95, V((0, 0, z))+d*1.55, .26, 'copper', 6)
    return b


def hoop(b, z, ax, m, r0=1.45, r1=1.8, h=.28, n=18):
    t = bmesh.new(); R = []
    for a, r in ((-h, r0), (-h, r1), (h, r1), (h, r0)): R.append([t.verts.new(((a, r*C_(k*math.tau/n), z+r*S1(k*math.tau/n)) if ax == 'x' else (r*C_(k*math.tau/n), a, z+r*S1(k*math.tau/n)))) for k in range(n)])
    for j in range(4):
        for k in range(n): t.faces.new((R[j][k], R[j][(k+1) % n], R[(j+1) % 4][(k+1) % n], R[(j+1) % 4][k])).material_index = MI[m+('_e' if j in (0, 2) else '')]
    bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(t)


def core_C():       # reactor canister: ember rods between two pearl caps, liquid metal in the collar
    b = B()
    for x, s in ((-1.5, -1), (1.5, 1)): b.lathe([(x-s*.45, 1.35, 'steel_e'), (x-s*.35, 1.6, 'nacre'), (x+s*.25, 1.6, 'nacre_e'), (x+s*.65, 1.0, 'dark'), (x+s*.75, .5, 'copper')], seg=12, c=(0, 0, 1.75))
    for k in range(6): a = k*math.tau/6; b.lathe([(-1.15, .36, 'ember_e'), (-.4, .4, 'ember'), (.4, .4, 'ember_e'), (1.15, .36, 'ember')], seg=6, c=(0, .92*C_(a), 1.75+.92*S1(a)))
    b.lathe([(-.3, 1.36, 'steel_e'), (-.22, 1.52, 'lmet'), (.22, 1.52, 'steel_e'), (.3, 1.36, 'steel')], seg=14, c=(0, 0, 1.75))
    for y in (-1.15, 1.15): b.box(-2.0, 2.0, y-.22, y+.22, 0, .5, 'gun', .08)
    for x in (-1.6, 1.6): b.box(x-.22, x+.22, -1.35, 1.35, .1, .6, 'dark', .08)
    return b


ITEMS = [k+'_'+o for k in ('steel', 'resin', 'lam', 'proc', 'servo', 'core', 'sap', 'shell', 'quartz', 'salt', 'lode', 'ember') for o in 'BC']
if 'only' in opt: ITEMS = [k for k in ITEMS if any(k.startswith(o) for o in opt['only'].split(','))]
FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
