"""Crafted belt items, three options each (A, B, C), built with the zapper's kit (zt.py).
Item space in decimetres: belt runs along +X, Z up, base at z=0, everything inside about 4.6 x 4.6."""
import math
C_, S1 = math.cos, math.sin
# copper wears to brighter copper, not to steel
M['copper'] = wear('cu', '#a8673c', steel='#e09a68', chip=.62, metal=.8, rough=.42); M['copper_e'] = wear('cu_e', '#c47c4a', steel='#f0b184', chip=.5, metal=.85, rough=.34)


def loft(b, rings, mats, closed=False, caps=(None, None)):
    """Skin a list of equal-length point loops; closed joins the last loop to the first (for rings with a hole)."""
    t = bmesh.new(); R = [[t.verts.new(p) for p in r] for r in rings]; n = len(R[0]); m = len(R)
    for j in range(m if closed else m-1):
        P, Q = R[j], R[(j+1) % m]
        for i in range(n): t.faces.new((P[i], P[(i+1) % n], Q[(i+1) % n], Q[i])).material_index = MI[mats[j % len(mats)]]
    for r, k in ((R[0], caps[0]), (R[-1], caps[1])):
        if k: t.faces.new(r).material_index = MI[k]
    bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(t)


def circ(r, n, z, a0=0): return [(r*C_(a0+i*math.tau/n), r*S1(a0+i*math.tau/n), z) for i in range(n)]


def teeth(ro, ri, n, z, d=0, f=.28, a0=0):
    """Gear outline, 4 points a tooth."""
    o = []
    for i in range(n):
        for k, r in ((-.5+f*.35, ri), (-f*.62, ro), (f*.62, ro), (.5-f*.35, ri)): a = a0+(i+k)*math.tau/n; o.append(((r-d)*C_(a), (r-d)*S1(a), z))
    return o


def gear(b, ro, ri, n, z0, z1, hole, m='steel', e='steel_e', ch=.12, a0=0, web=None):
    """Toothed ring with chamfered faces; web=(radius, depth) sinks the face between rim and hub."""
    N = 4*n; h = lambda r, z: [(r*C_(math.atan2(y, x)), r*S1(math.atan2(y, x)), z) for x, y, _ in teeth(ro, ri, n, z, 0, a0=a0)]
    T = lambda z, d: teeth(ro, ri, n, z, d, a0=a0)
    if web: w, d = web; R = [T(z0, ch), T(z0+ch, 0), T(z1-ch, 0), T(z1, ch), h(w, z1), h(w-.08, z1-d), h(hole, z1-d), h(hole, z0)]; mt = [e, m, e, m, e, 'gun', 'gun', m]
    else: R = [T(z0, ch), T(z0+ch, 0), T(z1-ch, 0), T(z1, ch), h(hole+.1, z1), h(hole, z1-.1), h(hole, z0)]; mt = [e, m, e, m, e, 'gun', m]
    return loft(b, R, mt, True)


def slab(b, w, d, z0, z1, cut, m, bev=.09, p=None, off=(0, 0), rot=0, **k):
    """Flat plate with cut corners."""
    q = [(-w, -d+cut), (-w+cut, -d), (w-cut, -d), (w, -d+cut), (w, d-cut), (w-cut, d), (-w+cut, d), (-w, d-cut)]; c, s = C_(rot*D2R), S1(rot*D2R)
    return b.hull([(x*c-y*s+off[0], x*s+y*c+off[1], z) for x, y in q for z in (z0, z1)], m, bev, p, **k)


# ---------- iron plate ----------
def feA():      # strapped stack of cut-corner slabs
    b = B()
    for i, (o, r) in enumerate((((0, 0), 0), ((.10, -.08), 3), ((-.06, .06), -2))): slab(b, 2.1, 1.6, .06+i*.46, .46+i*.46, .5, 'steel', .08, off=o, rot=r)
    for x in (-1.05, 1.05): b.box(x-.17, x+.17, -1.74, 1.74, 0, 1.52, 'gun', .05)
    return b


def feB():      # one thick plate with a pressed cross
    b = B(); slab(b, 2.15, 2.15, 0, .42, .75, 'steel', .12)
    for a in (45, -45): slab(b, 2.2, .26, .3, .68, .16, 'steel', .1, rot=a)
    b.lathe([(.4, .72, 'steel_e'), (.74, .6, 'steel_e'), (.82, .42, 'gun')], seg=8, ax='z')
    return b


def feC():      # interlocked corrugated sheets
    b = B()
    for k in range(3):
        z = k*.42; prof = []
        for i in range(5): x = -2.1+i*1.05; prof += [(x-.33, .0), (x-.19, .34), (x+.19, .34), (x+.33, .0)]
        up = [(x, zz+z+.26) for x, zz in prof]; dn = [(x, zz+z) for x, zz in prof][::-1]; o = up+dn; d = 1.7-.12*k
        loft(b, [[(x, y, zz) for x, zz in o] for y in (-d, d)], ['steel'], False, ('steel_e', 'steel_e'))
    return b


# ---------- copper plate ----------
def cuA():      # fanned thin sheets
    b = B()
    for i in range(4): slab(b, 2.0, 1.35, .02+i*.30, .26+i*.30, .22, 'copper', .06, rot=-21+i*14)
    b.lathe([(0, .5, 'gun'), (1.28, .5, 'steel_e'), (1.42, .36, 'gun')], seg=8, ax='z')
    return b


def cuB():      # stamped octagon dish
    b = B(); q = math.pi/8
    loft(b, [circ(r, 8, z, q) for r, z in ((1.95, 0), (2.3, .16), (2.3, .5), (2.1, .66), (1.55, .66), (1.3, .36), (.75, .36), (.55, .78))], ['copper_e', 'copper', 'copper_e', 'copper', 'copper_e', 'copper', 'copper_e'], False, ('copper', 'copper_e'))
    return b


def cuC():      # cathode sheets hung on a carry bar
    b = B()
    for y in (-.62, 0, .62):
        b.hull([(x, y+s*.18, z) for s in (-1, 1) for x, z in ((-1.9, .25), (-1.65, 0), (1.65, 0), (1.9, .25), (1.9, 1.75), (1.6, 2.0), (-1.6, 2.0), (-1.9, 1.75))], 'copper', .07)
        for x in (-1.15, 1.15): b.box(x-.28, x+.28, y-.12, y+.12, 1.9, 2.42, 'copper', .05)
    for x in (-1.15, 1.15): b.rod((x, -1.15, 2.2), (x, 1.15, 2.2), .15, 'steel_e', 6)
    return b


# ---------- rod ----------
def rodA():     # clamped bundle
    b = B()
    for y, z in ((-.84, .46), (0, .46), (.84, .46), (-.42, 1.19), (.42, 1.19)):
        b.lathe([(-2.3, .28, 'steel_e'), (-2.18, .40, 'steel'), (2.18, .40, 'steel_e'), (2.3, .28, 'steel_e')], seg=8, c=(0, y, z))
    for x in (-1.2, 1.2): b.hull([(x+s*.2, y, z) for s in (-1, 1) for y, z in ((-1.42, 0), (1.42, 0), (1.42, .8), (.72, 1.75), (-.72, 1.75), (-1.42, .8))], 'gun', .06)
    return b


def rodB():     # three hex bars with threaded ends, in a low cradle
    b = B()
    for y in (-1.0, 0, 1.0):
        pr = [(-2.3, .26, 'steel_e')]
        for i in range(4): pr += [(-2.2+i*.17, .36, 'steel_e'), (-2.12+i*.17, .28, 'gun')]
        pr += [(-1.45, .30, 'steel_e'), (-1.38, .45, 'steel'), (2.2, .45, 'steel_e'), (2.3, .34, 'steel_e')]
        b.lathe(pr, seg=6, c=(0, y, .62), a0=0)
    for x in (-.8, 1.4): b.box(x-.22, x+.22, -1.55, 1.55, 0, .5, 'gun', .08)
    return b


def rodC():     # one heavy stepped shaft on two blocks
    b = B(); b.lathe([(-2.35, .42, 'steel_e'), (-2.25, .52, 'steel'), (-1.7, .52, 'steel_e'), (-1.6, .78, 'steel'), (-.75, .78, 'gun'), (-.68, .62, 'steel'), (.68, .62, 'gun'), (.75, .78, 'steel'), (1.6, .78, 'steel_e'), (1.7, .52, 'steel'), (2.25, .52, 'steel_e'), (2.35, .42, 'steel_e')], seg=10, c=(0, 0, 1.0))
    for x in (-1.18, 1.18): b.hull([(x+s*.3, y, z) for s in (-1, 1) for y, z in ((-1.1, 0), (1.1, 0), (.85, .85), (-.85, .85))], 'gun', .07)
    return b


# ---------- gear ----------
def gearA():    # chunky spoked spur gear
    b = B(); gear(b, 2.3, 1.78, 10, .1, .95, 1.28)
    b.lathe([(0, .62, 'steel_e'), (.12, .72, 'steel'), (1.08, .72, 'steel_e'), (1.2, .6, 'gun')], seg=10, ax='z').lathe([(1.15, .34, 'black'), (1.21, .34, 'black')], seg=6, ax='z')
    for i in range(5): a = i*math.tau/5; u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0)); b.hull([u*r+w*s*.2+V((0, 0, z)) for r in (.6, 1.4) for s in (-1, 1) for z in (.25, .8)], 'gun', .05)
    return b


def gearB():    # two-step cluster gear
    b = B(); gear(b, 2.3, 1.85, 12, 0, .7, .5, web=(1.55, .22)); gear(b, 1.35, .98, 8, .45, 1.5, .5, a0=.2)
    b.lathe([(.1, .5, 'gun'), (1.68, .5, 'steel_e'), (1.78, .4, 'gun')], seg=8, ax='z'); return b


def gearC():    # bevel gear: deep teeth on a cone, with a collar
    b = B(); n = 10; T = lambda ro, ri, z: teeth(ro, ri, n, z); N = 4*n
    loft(b, [T(1.9, 1.45, 0), T(2.3, 1.62, .28), T(2.22, 1.5, .5), T(1.42, .98, 1.2), circ(.9, N, 1.2, -.5*math.tau/n)], ['steel_e', 'steel_e', 'steel', 'steel_e'], False, ('gun', 'gun'))
    b.lathe([(-.0, 1.5, 'gun'), (.3, 1.6, 'gun'), (1.1, .95, 'gun')], seg=10, ax='z')
    b.lathe([(1.1, .74, 'steel'), (1.65, .74, 'steel_e'), (1.77, .62, 'gun')], seg=10, ax='z').lathe([(1.7, .36, 'black'), (1.79, .36, 'black')], seg=6, ax='z'); return b


# ---------- wire ----------
def ridged(x0, x1, r, k, d=.09): s = (x1-x0)/k; return [q for i in range(k) for q in ((x0+(i+.1)*s, r-d, 'copper'), (x0+(i+.5)*s, r, 'copper_e'))]+[(x1, r-d, 'copper')]


def wireA():    # upright spool
    b = B(); f = lambda z: [(z, 1.75, 'steel_e'), (z+.1, 1.9, 'dark'), (z+.24, 1.9, 'steel_e'), (z+.34, 1.75, 'steel')]
    b.lathe(f(0)+ridged(.4, 1.75, 1.55, 5)+f(1.8), seg=10, ax='z').lathe([(2.1, .62, 'steel_e'), (2.3, .5, 'gun')], seg=8, ax='z')
    for i in range(4): a = i*math.pi/2+.78; b.box(*(lambda x, y: (x-.17, x+.17, y-.17, y+.17))(1.2*C_(a), 1.2*S1(a)), 2.08, 2.24, 'gun', .04)
    return b


def wireB():    # drum lying in a cradle with the free end out
    b = B(); z = 1.62
    for y in (-1.55, 1.55): b.lathe([(y-.17, 1.42, 'steel_e'), (y-.09, 1.55, 'dark'), (y+.09, 1.55, 'steel_e'), (y+.17, 1.42, 'dark')], seg=10, c=(0, 0, z), ax='y')
    b.lathe(ridged(-1.4, 1.4, 1.25, 7), seg=10, c=(0, 0, z), ax='y').rod((0, -1.95, z), (0, 1.95, z), .3, 'steel_e', 6)
    for s in (-1, 1): b.box(s*1.35-.28, s*1.35+.28, -1.9, 1.9, 0, .62, 'gun', .08)
    b.rod((1.0, .7, z+.72), (2.05, .7, .9), .1, 'copper_e', 6); return b


def wireC():    # bare coil bound with clamps
    b = B(); K = 11; R = []; mt = []      # K strands round the coil, each a ridge with a groove after it
    for j in range(2*K): a = j*math.pi/K; r = .80 if j % 2 else .66; R.append(circ(1.45+r*C_(a), 15, .80+r*S1(a))); mt.append('copper_e' if j % 2 else 'copper')
    loft(b, R, mt, True)
    for i in range(3):
        a = i*math.tau/3+.4; u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0)); b.hull([u*(1.45+x)+w*s*.24+V((0, 0, z)) for s in (-1, 1) for x, z in ((-.62, .0), (.62, 0), (.88, .3), (.88, 1.26), (.62, 1.6), (-.62, 1.6), (-.88, 1.26), (-.88, .3))], 'gun', .06)
    return b


# ---------- frame kit ----------
def kitA():     # frame posts bundled with their corner nodes
    b = B()
    for y in (-.85, .85):
        for z in (.55, 1.5):
            b.box(-1.75, 1.75, y-.3, y+.3, z-.3, z+.3, 'dark', .09)
            for x in (-1.95, 1.95): b.box(x-.38, x+.38, y-.44, y+.44, z-.45, z+.45, 'steel', .14)
    b.box(-.42, .42, -1.42, 1.42, .02, 2.05, 'gun', .1).box(-.28, .28, -.6, .6, 1.95, 2.18, 'build', .07); return b


def kitB():     # corner node with three stub beams
    b = B(); b.box(-1.75, -.25, -1.75, -.25, 0, 1.5, 'steel', .28, p='gun', ins=.2, minA=.6)
    b.box(-.4, 1.9, -1.45, -.55, .3, 1.2, 'dark', .1).box(-1.45, -.55, -.4, 1.9, .3, 1.2, 'dark', .1).box(-1.45, -.55, -1.45, -.55, 1.35, 2.9, 'dark', .1)
    b.box(1.65, 2.15, -1.6, -.4, .15, 1.35, 'steel', .12).box(-1.6, -.4, 1.65, 2.15, .15, 1.35, 'steel', .12).box(-1.6, -.4, -1.6, -.4, 2.6, 3.05, 'steel', .12)
    b.hull([(-.35, -.35, z) for z in (.45, 1.05)]+[(.75, -.5, z) for z in (.45, 1.05)]+[(-.5, .75, z) for z in (.45, 1.05)], 'build', .05); return b


def kitC():     # flat pack: folded frame in a carry tray
    b = B(); slab(b, 2.25, 1.75, 0, .4, .4, 'gun', .1)
    for y in (-1.3, 1.3): b.box(-2.0, 2.0, y-.27, y+.27, .32, .95, 'steel', .12)
    for x in (-1.6, 1.6): b.box(x-.27, x+.27, -1.2, 1.2, .32, .86, 'steel', .12)
    for s in (-1, 1): slab(b, 1.75, .2, .36+.24*(s > 0), .66+.24*(s > 0), .1, 'dark', .06, rot=s*36)
    b.lathe([(.4, .5, 'build'), (1.0, .5, 'build_e'), (1.1, .4, 'build')], seg=8, ax='z'); return b


# ---------- motor ----------
def motorA():   # finned barrel with shaft and feet
    b = B(); z = 1.4; pr = [(-1.75, .85, 'steel_e'), (-1.6, 1.1, 'steel'), (-1.25, 1.1, 'gun')]
    for i in range(5): x = -1.15+i*.4; pr += [(x, .95, 'dark'), (x+.05, 1.24, 'steel_e'), (x+.22, 1.24, 'dark'), (x+.27, .95, 'gun')]
    pr += [(.95, 1.1, 'steel'), (1.3, 1.1, 'steel_e'), (1.45, .8, 'gun'), (1.6, .42, 'gun')]
    b.lathe(pr, seg=10, c=(0, 0, z)).lathe([(1.5, .26, 'steel_e'), (2.2, .26, 'steel_e'), (2.3, .18, 'steel_e')], seg=6, c=(0, 0, z))
    for x in (-1.2, .95): b.hull([(x+s*.24, y, zz) for s in (-1, 1) for y, zz in ((-1.35, 0), (1.35, 0), (1.35, .25), (.75, .9), (-.75, .9), (-1.35, .25))], 'gun', .06)
    b.box(-.75, .45, -.5, .5, 2.45, 2.85, 'dark', .12); return b


def motorB():   # flat motor, copper windings showing round the rim
    b = B(); b.lathe([(0, 1.6, 'steel_e'), (.14, 1.8, 'dark'), (.42, 1.8, 'steel_e'), (.5, 1.5, 'gun'), (1.15, 1.5, 'steel_e'), (1.24, 1.8, 'dark'), (1.5, 1.8, 'steel_e'), (1.64, 1.55, 'steel'), (1.64, .9, 'steel_e'), (1.8, .75, 'gun')], seg=12, ax='z')
    for i in range(8): a = i*math.pi/4; u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0)); b.hull([u*r+w*s*.42+V((0, 0, zz)) for r in (1.3, 1.95) for s in (-1, 1) for zz in (.5, 1.16)], 'copper', .12)
    b.lathe([(1.75, .3, 'steel_e'), (2.35, .3, 'steel_e'), (2.45, .2, 'steel_e')], seg=6, ax='z'); return b


def motorC():   # open frame: big copper coils between two end plates
    b = B(); z = 1.3
    for x in (-1.45, 1.05): b.hull([(x+s*.2, y, zz) for s in (-1, 1) for y, zz in ((-1.45, 0), (1.45, 0), (1.45, 1.7), (.8, 2.5), (-.8, 2.5), (-1.45, 1.7))], 'steel', .1, p='gun', ins=.2)
    b.lathe(ridged(-1.25, .85, .98, 5, .16), seg=10, c=(0, 0, z))
    for y, zz in ((-1.2, .28), (1.2, .28), (-.72, 2.25), (.72, 2.25)): b.rod((-1.75, y, zz), (1.35, y, zz), .15, 'steel_e', 6)
    b.lathe([(1.2, .62, 'gun'), (1.5, .5, 'steel_e'), (1.5, .28, 'steel_e'), (2.2, .28, 'steel_e'), (2.3, .2, 'steel_e')], seg=8, c=(0, 0, z)); return b


# ---------- circuit ----------
def icA():      # armoured board with chip blocks and light traces
    b = B(); slab(b, 2.15, 1.7, .12, .42, .35, 'dark', .07)
    for x in (-1.75, 1.75): b.box(x-.3, x+.3, -1.45, 1.45, 0, .6, 'steel', .09)
    b.box(-.75, .65, -.7, .7, .36, .92, 'gun', .1).box(-.42, .32, -.37, .37, .88, .98, 'cool', 0)
    for y in (-1.2, 1.2): b.box(-1.1, .1, y-.24, y+.24, .38, .72, 'gun', .05).box(.4, 1.1, y-.2, y+.2, .38, .62, 'copper', .05)
    for y in (-.4, 0, .4): b.box(.65, 1.42, y-.05, y+.05, .42, .47, 'cool', 0).box(-1.42, -.75, y-.05, y+.05, .42, .47, 'cool', 0)
    return b


def icB():      # plug-in cartridge: finned shell, contact teeth, light slot
    b = B(); b.box(-1.5, 1.7, -1.35, 1.35, .1, 1.15, 'dark', .16)
    for i in range(5): x = -1.0+i*.52; b.box(x-.14, x+.14, -1.15, 1.15, 1.08, 1.52, 'steel', .05)
    for i in range(6): y = -1.05+i*.42; b.box(-2.2, -1.4, y-.13, y+.13, .42, .68, 'copper', .04)
    b.box(1.66, 1.76, -.9, .9, .5, .76, 'cool', 0)
    for s in (-1, 1): b.box(-.9, 1.1, s*1.4-.06, s*1.4+.06, .52, .68, 'cool', 0)
    return b


def icC():      # three stacked hex wafers on standoffs, lit from between
    b = B()
    for k in range(3): z = k*.62; r = 2.05-.22*k; loft(b, [circ(r-.1, 6, z), circ(r, 6, z+.1), circ(r, 6, z+.22), circ(r-.1, 6, z+.32)], ['steel_e', 'dark', 'steel_e'], False, ('gun', 'dark'))
    for k in range(2): z = .32+k*.62; b.lathe([(z, .95, 'cool'), (z+.3, .95, 'cool')], seg=6, ax='z', a0=0)
    for i in range(6): a = i*math.pi/3; b.rod((1.4*C_(a), 1.4*S1(a), .1), (1.4*C_(a), 1.4*S1(a), 1.68), .14, 'copper_e', 6)
    b.lathe([(1.5, .72, 'gun'), (1.82, .72, 'steel_e'), (1.92, .6, 'gun')], seg=6, ax='z', a0=0).lathe([(1.9, .3, 'cool'), (1.95, .3, 'cool')], seg=6, ax='z', a0=0); return b


# ---------- armour plate ----------
def armA():     # wedge-faced slab with a thick rim and big bolts
    b = B(); b.hull([(x, y, 0) for x in (-2.2, 2.2) for y in (-1.8, 1.8)]+[(x, y, .45) for x in (-2.2, 2.2) for y in (-1.8, 1.8)]+[(x, y, 1.05) for x in (-1.4, 1.4) for y in (-1.0, 1.0)], 'dark', .12, p='steel', ins=.18, minA=1.6)
    b.bolts([(x, y, .56) for x in (-1.88, 1.88) for y in (-1.48, 1.48)], (0, 0, 1), .22, .16); return b


def armB():     # layered hex tile
    b = B(); q = math.pi/6
    loft(b, [circ(r, 6, z, q) for r, z in ((2.05, 0), (2.3, .2), (2.3, .5), (2.1, .66), (1.75, .66), (1.62, .5), (1.5, .5), (1.5, .95), (1.3, 1.12))], ['steel_e', 'dark', 'steel_e', 'dark', 'gun', 'gun', 'dark', 'steel_e'], False, ('gun', 'dark'))
    b.lathe([(1.05, .55, 'steel_e'), (1.25, .45, 'gun')], seg=6, ax='z', a0=0)
    b.bolts([(1.9*C_(i*math.pi/3+q), 1.9*S1(i*math.pi/3+q), .66) for i in range(6)], (0, 0, 1), .16, .12); return b


def armC():     # angled chevron plate, ribbed behind
    b = B()
    for s in (-1, 1):
        b.hull([(x, s*y, z) for x in (-2.0, 2.0) for y, z in ((0, 1.1), (0, 1.6), (2.05, .0), (2.05, .5))], 'dark', .1, p='steel', ins=.2)
        for x in (-1.3, 1.3): b.hull([(x+d, s*y, z) for d in (-.17, .17) for y, z in ((.15, 0), (.15, 1.05), (1.75, 0), (1.75, .2))], 'gun', .04)
    b.hull([(x, y, z) for x in (-2.15, 2.15) for y, z in ((-.42, 1.32), (.42, 1.32), (.22, 1.85), (-.22, 1.85))], 'steel', .1); return b


# ---------- ammo ----------
def shell(b, c, L, r, ax='x', seg=8): b.lathe([(0, r*.82, 'copper_e'), (.08, r, 'copper'), (L*.56, r, 'copper_e'), (L*.62, r*.84, 'steel'), (L*.8, r*.7, 'steel_e'), (L, r*.2, 'steel_e')], seg=seg, c=c, ax=ax)


def amA():      # open ammo can, shells standing in rows
    b = B(); b.box(-1.9, 1.9, -1.25, 1.25, 0, 1.25, 'dark', .14, p='gun', ins=.2, minA=1.8)
    for i in range(4):
        for s in (-1, 1): shell(b, (-1.29+i*.86, s*.52, .75), 1.75, .36, 'z', 6)
    for s in (-1, 1): b.box(-1.95, 1.95, s*1.2-.12, s*1.2+.12, 1.0, 1.42, 'steel', .06)
    b.box(-2.05, -1.8, -.5, .5, .35, .95, 'shoot', .06).box(1.8, 2.05, -.5, .5, .35, .95, 'shoot', .06); return b


def amB():      # drum magazine, rounds ringed round a hub
    b = B(); b.lathe([(0, 1.7, 'steel_e'), (.12, 1.85, 'dark'), (.55, 1.85, 'steel_e'), (.65, 1.7, 'gun')], seg=10, ax='z')
    for i in range(8): a = i*math.pi/4; shell(b, (1.28*C_(a), 1.28*S1(a), .45), 1.75, .36, 'z', 6)
    b.lathe([(.5, .78, 'gun'), (1.35, .78, 'steel_e'), (1.45, .68, 'shoot'), (1.75, .68, 'shoot_e'), (1.85, .55, 'gun')], seg=8, ax='z'); return b


def amC():      # three heavy shells lying in a rack
    b = B()
    for y in (-1.12, 0, 1.12): shell(b, (-2.2, y, .82), 4.5, .5)
    for x in (-1.45, .35): b.box(x-.24, x+.24, -1.8, 1.8, 0, .82, 'gun', .09)
    b.box(-1.67, -1.23, -1.8, 1.8, 1.22, 1.5, 'shoot', .08)
    for s in (-1, 1): b.box(-1.65, -1.25, s*1.72-.12, s*1.72+.12, .5, 1.4, 'steel', .05)
    return b


ITEMS = ['fe', 'cu', 'rod', 'gear', 'wire', 'kit', 'motor', 'ic', 'arm', 'am']
for i_ in ITEMS:
    for o_ in 'ABC': CON[i_+o_] = (lambda f: lambda: part('m', f()))(globals()[i_+o_]); RIG[i_+o_] = lambda a, b, t: None
