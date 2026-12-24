"""Farming (v2.25): the grow bed, three crops (young and ripe) and their seeds. Built with the zapper's kit (zt.py) and the helpers of pipes/fluid.py and bottles/bottles.py.
Bed and crops: slot space x 10, front = far y end; a crop stands on the origin. Seeds: decimetres, x along the belt, z up, base at 0.
The plain names are what the game has; those ending in _A, _B, _C are looks that were not picked."""
import math
_b = open(os.path.join(ROOT, 'bottles/scripts/bottles.py'), encoding='utf-8').read(); exec(compile(_b.split('# ---------- items')[0], 'bottles_head', 'exec'), globals())
pair('oran', '#b5560c', '#e07a1c', '#8d9297', .61, None, .46)
for k_, c_, s_, r_ in (('soil', '#2b211b', '#5b4636', .92), ('leaf', '#526a36', '#65793c', .55), ('stem', '#3a4a26', '#4c5f30', .6), ('husk', '#4a382c', '#66503c', .7), ('verd', '#3f7a66', '#5f8a68', .5), ('need', '#3f8fac', '#7cc8da', .16)): M[k_] = wear('fa_'+k_, c_, steel=s_, chip=.52, metal=0, rough=r_)
M['cop'] = wear('fa_cop', '#b06a38', steel='#4f8a72', chip=.58, metal=.8, rough=.36)
M['pod'] = wear('g_pod', '#ee8420', steel='#ffb648', chip=.5, metal=0, rough=.24); M['podg'] = plain('podg', '#8a9a3a', 0, .4); M['tip'] = wear('g_tip', '#8fdcee', steel='#c4f6ff', chip=.5, metal=0, rough=.16); M['grow'] = plain('cool_grow', '#ffd9c0', 0, .4, 3)
GLOW = ('cool', 'hot', 'cool_water', 'cool_volt', 'hot_charge', 'g_pod', 'g_tip', 'cool_grow')
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})
TAU = math.tau


# ---------- smooth faces: whatever is turned, swept or grown shades as one round surface; blocks and glass keep crisp edges ----------
def soft(t):
    for f in t.faces: f.smooth = ML[f.material_index] not in ('need', 'tip')
    return t


def softly(fn):
    def g(b, *a, **k):
        n = len(b.bm.faces); q = fn(b, *a, **k); b.bm.faces.ensure_lookup_table()
        for f in b.bm.faces[n:]: f.smooth = ML[f.material_index] not in ('need', 'tip')
        return q
    return g


B.lathe = softly(B.lathe); B.rod = softly(B.rod); sweep = softly(sweep)


def smooth_(o):     # before triangulating: hard edges where a block or a rim turns, soft ones on round faces; then normals weighted by area
    me = o.data; q = bmesh.new(); q.from_mesh(me)
    for e in q.edges:
        L = e.link_faces; e.smooth = len(L) == 2 and L[0].normal.angle(L[1].normal, 0) < (75 if L[0].smooth and L[1].smooth else 40)*D2R
    for f in q.faces: f.smooth = True
    q.to_mesh(me); q.free(); bpy.context.view_layer.objects.active = o; w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 60
    with bpy.context.temp_override(object=o, active_object=o): bpy.ops.object.modifier_apply(modifier='w')


def shell(b, G, th, m):       # one closed skin over a grid of points, th = how much deeper the other side lies
    t = bmesh.new(); a = [[t.verts.new(V(p)) for p in r_] for r_ in G]; c = [[t.verts.new(V(p)+V(th)) for p in r_] for r_ in G]; n, k = len(G), len(G[0]); fs = []
    for i in range(n-1):
        for j in range(k-1): fs += [(a[i][j], a[i+1][j], a[i+1][j+1], a[i][j+1]), (c[i][j], c[i][j+1], c[i+1][j+1], c[i+1][j])]
    for i in range(n-1): fs += [(a[i][0], c[i][0], c[i+1][0], a[i+1][0]), (a[i][-1], a[i+1][-1], c[i+1][-1], c[i][-1])]
    for j in range(k-1): fs += [(a[0][j], a[0][j+1], c[0][j+1], c[0][j]), (a[-1][j], c[-1][j], c[-1][j+1], a[-1][j+1])]
    for f in fs: t.faces.new(f).material_index = MI[m]
    bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(soft(t))


def leaf(b, x0, z0):        # the wing of a seed, a little hollow, from x0 outwards
    G = []
    for i in range(9): q = i/8; k = math.sin(.15+q*2.8); lo, hi = -.12-1.15*k, .12+.68*k; G.append([(x0+2.3*q+.28*q*(1-w*w), lo+(hi-lo)*(w+1)/2, z0+.5*q*q+.13*w*w) for w in (-1, -.5, 0, .5, 1)])
    return shell(b, G, (0, 0, .1), 'leaf')


def rot_to(d): return V(d).normalized().to_track_quat('Z', 'Y').to_matrix()


def turned(b, prof, seg, at, d):     # a turned shape whose axis points along d; prof = (along, radius, material)
    t = B(); t.lathe(prof, seg=seg, ax='z'); R = rot_to(d)
    for v in t.bm.verts: v.co = R @ v.co+V(at)
    return b.add(soft(t.bm))


def ball(b, c, r, sz, m, seg=9, d=(0, 0, 1)): return turned(b, [(-r*sz, .02, m), (-r*sz*.72, r*.68, m), (-r*sz*.1, r, m), (r*sz*.55, r*.8, m), (r*sz, .05, m)], seg, c, d)


def coilw(b, c, r0, r1, z0, z1, turns, w0, w1, m, n=9, seg=5, a0=0):     # a tendril wound round the z axis
    N_ = max(6, int(turns*n)); P = []; R = []
    for i in range(N_+1): f = i/N_; a = a0+f*turns*TAU; r = r0+(r1-r0)*f; P.append((c[0]+r*C_(a), c[1]+r*S1(a), z0+(z1-z0)*f**.85)); R.append(w0+(w1-w0)*f)
    sweep(b, P, R, m, seg); return P[-1]


def earth(b, x0, x1, y0, y1, z, h=.7, n=9, seed=3):      # a lumpy patch of earth, low at the rim
    rr = random.Random(seed); t = bmesh.new(); G = []
    for i in range(n+1):
        row = []
        for j in range(n+1): u, v = i/n, j/n; e = min(u, 1-u, v, 1-v)*n; row.append(t.verts.new((x0+(x1-x0)*u, y0+(y1-y0)*v, z+(0 if e < .5 else h*(.55+.45*rr.random())))))
        G.append(row)
    for i in range(n):
        for j in range(n): t.faces.new((G[i][j], G[i+1][j], G[i+1][j+1], G[i][j+1])).material_index = MI['soil']
    bmesh.ops.recalc_face_normals(t, faces=t.faces)
    if t.faces[0].normal.z < 0: bmesh.ops.reverse_faces(t, faces=t.faces)
    return b.add(t)


# ---------- grow bed: 2 x 2 x 1 slots, earth at z 4.6 ----------
def m_bed():        # A: a deep steel trough, a drip line down the middle, lamp rails that lean in over both long sides
    b = B(); b.hull([(x, y, z) for x, z in ((1.6, .3), (18.4, .3), (19.3, 4.2), (.7, 4.2)) for y in (.8, 19.2)], 'dark', .35)
    for x in (.3, 18.4): b.box(x, x+1.3, .3, 19.7, 3.6, 5.6, 'steel', .22)
    for y in (.3, 18.4): b.box(1.5, 18.5, y, y+1.3, 3.6, 5.6, 'steel', .22)
    for x in (.35, 17.65):
        for y in (.35, 17.65): b.box(x, x+2, y, y+2, .1, 5.0, 'gun', .25)
    earth(b, 1.5, 18.5, 1.5, 18.5, 4.5); sweep(b, [(10, .9, 5.9), (10, 19.1, 5.9)], .62, 'coil', 12)
    for y in (3.6, 10, 16.4):
        b.lathe([(y-.55, .66, 'steel_e'), (y-.45, 1.0, 'steel'), (y+.45, 1.0, 'steel_e'), (y+.55, .66, 'steel')], seg=12, ax='y', c=(10, 0, 5.9))
        for s in (-1, 1): sweep(b, bend([(10+s*.6, y, 5.9), (10+s*3.0, y, 6.3), (10+s*3.2, y, 5.0)], .7, 2), .26, 'coil', 6)
    for s, x in ((-1, .9), (1, 19.1)):
        for y in (3.2, 16.8): b.hull([(x+a, y+c, z) for a in (-.35, .35) for c in (-.5, .5) for z in (5.4,)]+[(x-s*.5+a, y+c, 8.6) for a in (-.3, .3) for c in (-.4, .4)], 'steel', .1)
        b.hull([(x-s*q, y, z) for q, z in ((-.1, 8.3), (-.1, 9.5), (1.5, 9.7), (1.9, 9.0)) for y in (1.4, 18.6)], 'oran', .2)
        b.hull([(x-s*q, y, z) for q, z in ((.25, 8.05), (.35, 8.5), (1.75, 8.95), (1.75, 8.65)) for y in (2.2, 17.8)], 'grow', .04)
    b.box(7.6, 12.4, 18.9, 19.5, 1.2, 4.6, 'gun', .2); gauge(b, (8.9, 19.45, 2.9), (0, 1, 0), .6); return lampb(b, (11.2, 19.3, 2.9), (0, 1, 0))


def bed_B():        # four tubs in a frame, each under its own ring lamp
    b = B(); b.box(.4, 19.6, .4, 19.6, .2, 1.6, 'dark', .3)
    for i, (x, y) in enumerate(((5.2, 5.2), (14.8, 5.2), (5.2, 14.8), (14.8, 14.8))):
        b.lathe([(1.2, 3.2, 'steel_e'), (1.6, 3.7, 'gun'), (4.8, 4.4, 'steel'), (5.4, 4.5, 'steel_e'), (5.4, 3.9, 'steel_e'), (4.6, 3.8, 'soil'), (5.1, 1.6, 'soil')], seg=14, ax='z', c=(x, y, 0))
        for z in (2.4, 4.0): b.lathe([(z, 3.8, 'oran'), (z+.1, 4.45, 'oran_e'), (z+.6, 4.5, 'oran'), (z+.7, 3.8, 'oran')], seg=14, ax='z', c=(x, y, 0))
        P = [(x+4.1*C_(k*TAU/16), y+4.1*S1(k*TAU/16), 9.2) for k in range(17)]; sweep(b, P, .42, 'steel', 6, caps=False); sweep(b, [(p[0]*.96+x*.04, p[1]*.96+y*.04, 8.85) for p in P], .24, 'grow', 5, caps=False)
    b.lathe([(1.4, 1.9, 'steel_e'), (1.8, 1.6, 'pipe'), (8.6, 1.3, 'pipe_e'), (9.6, .8, 'steel_e')], seg=10, ax='z', c=(10, 10, 0))
    for sx in (-1, 1):
        for sy in (-1, 1): b.rod((10, 10, 8.6), (10+sx*1.95, 10+sy*1.95, 9.2), .4, 'steel', 6); sweep(b, bend([(10+sx*1.0, 10+sy*1.0, 6.6), (10+sx*2.6, 10+sy*2.6, 7.0), (10+sx*3.0, 10+sy*3.0, 5.2)], .7, 2), .28, 'coil', 6)
    return lampb(b, (10, 19.2, 1.0), (0, 1, 0))


def bed_C():        # three terraces, water running down from step to step, lamps under the lips
    b = B()
    for i in range(3):
        y0, y1, z = .5+i*6.4, 6.7+i*6.4, 6.6-i*2.2; b.hull([(x, y, q) for x in (.6, 19.4) for y, q in ((y0, .2), (y1, .2), (y0, z), (y1, z))], 'dark', .3)
        earth(b, 1.6, 18.4, y0+.7, y1-.9, z, .5, 7, 5+i); b.box(.4, 19.6, y1-.9, y1+.1, z-1.0, z+1.0, 'steel', .2)
        for x in (.3, 18.6): b.box(x, x+1.1, y0, y1, z-.8, z+1.0, 'steel', .18)
        b.box(1.4, 18.6, y1+.05, y1+.45, z-.9, z-.4, 'grow', .04)
        for x in (5, 15): b.hull([(x+a, y1+c, q) for a in (-.9, .9) for c, q in ((-1.1, z+.7), (.5, z+.5), (.5, z-.2), (-1.1, z+.2))], 'oran', .1)
    b.lathe([(.9, .5, 'steel_e'), (1.2, .85, 'pipe'), (18.8, .85, 'pipe_e'), (19.1, .5, 'steel_e')], seg=10, c=(0, 1.0, 8.2))
    for x in (4, 10, 16): sweep(b, bend([(x, 1.2, 8.2), (x, 2.4, 8.6), (x, 2.6, 7.2)], .6, 2), .28, 'coil', 6)
    return lampb(b, (18, 19.3, 1.2), (0, 1, 0))


# ---------- crops: young (0) and ripe (1), about 9 high ----------
def pod(ripe):      # lantern pods: a rosette of straps, stems that arch over and carry amber lanterns
    b = B(); rr = random.Random(4)
    for i in range(7):
        a = i*TAU/7+rr.uniform(-.2, .2); L = rr.uniform(2.6, 3.5); u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0)); q = [(0, .3, 0), (L*.45, .62, 1.35), (L*.85, .42, 1.2), (L, .06, .75)]
        shell(b, [[u*r+w*s*h+V((0, 0, z+.12*abs(s))) for s in (-1, 0, 1)] for r, h, z in q], (0, 0, .14), 'leaf')
    for i in range(4 if ripe else 3):
        a = i*TAU/4+.5; h = (8.6, 6.6, 7.7, 5.6)[i]; r = (1.7, 2.1, 2.3, 2.0)[i]; u = V((C_(a), S1(a), 0)); W = bend([V((0, 0, -.2)), V((0, 0, h*.55))+u*.3, V((0, 0, h))+u*r*.7, V((0, 0, h-1.1))+u*r], 2.4, 4); sweep(b, W, [.34-.2*k/(len(W)-1) for k in range(len(W))], 'stem', 5)
        e = W[-1]; s = 1.05 if ripe else .5; turned(b, [(-.1, .12, 'stem'), (.05, .5*s, 'husk'), (.35, .72*s, 'husk')], 9, e, (0, 0, -1)); ball(b, e+V((0, 0, -.3-s*1.05)), s, 1.15, 'pod' if ripe else 'podg', 10)
    return b


def moss(ripe):     # coil moss: tendrils of copper wound like springs, green with verdigris at the root
    b = B(); rr = random.Random(9); ball(b, (0, 0, .1), 1.5, .5, 'verd', 9)
    for i in range(5 if ripe else 3):
        a = i*2.4; d = 0 if i == 0 else 1.75; h = (7.8, 5.6, 6.4, 4.6, 5.2, 4.0)[i]; r = (1.0, .72, .8, .62, .7, .55)[i]; c = (d*C_(a), d*S1(a)); p = coilw(b, c, r*.35, r, 0, h, 3.2 if ripe else 2.6, .3, .16, 'cop' if ripe else 'verd', 7, 5, rr.uniform(0, 6))
        if ripe: ball(b, V(p)+V((0, 0, .2)), .52, 1, 'cop', 7)
    return b


def glass(ripe):    # glass needles: slim clear prisms out of a dark husk, lit at the points
    b = B(); turned(b, [(-.2, 1.5, 'husk'), (.5, 1.35, 'husk'), (1.1, .7, 'husk')], 8, (0, 0, 0), (0, 0, 1)); n = 11 if ripe else 6
    for i in range(n):
        a = i*2.4; t = .13+.047*i if i else 0; L = (8.9-.42*i) if ripe else 7.0-.6*i; w = .44-.012*i; d = V((S1(t)*C_(a), S1(t)*S1(a), C_(t))); o = V((.3*math.sqrt(i)*C_(a)*.7, .3*math.sqrt(i)*S1(a)*.7, .3))
        turned(b, [(0, w*.7, 'need'), (L*.3, w, 'need'), (L*.72, w*.8, 'tip' if ripe else 'need'), (L, .03, 'tip' if ripe else 'need')], 5, o, d)
    return b


def m_pod0(): return pod(0)
def m_pod1(): return pod(1)
def m_moss0(): return moss(0)
def m_moss1(): return moss(1)
def m_glass0(): return glass(0)
def m_glass1(): return glass(1)


# ---------- seeds ----------
def halfhusk(b, c, r, L, s, m='husk'):      # one valve of a pod, s = which side it opens to
    G = []
    for i in range(9): f = i/8; q = r*math.sin(math.pi*(.08+.84*f)); G.append([(c[0]-L/2+L*f, c[1]+s*q*S1(a)+s*.25, c[2]+q*C_(a)) for a in [math.pi*(k/6)*.9+.16 for k in range(7)]])
    return shell(b, G, (0, -s*.16, 0), m)


def sdp():          # in the game (picked Dec 24: "A's pod, C's leaf"): the split husk of A with the wing of C
    b = B(); c = (-.85, 0, 1.0); ball(b, c, .9, 1.55, 'pod', 14, (1, 0, 0)); halfhusk(b, c, 1.08, 3.1, 1); halfhusk(b, c, 1.08, 3.1, -1); b.rod((.45, 0, 1.0), (.95, 0, 1.08), .2, 'stem', 5)
    return leaf(b, .55, 1.0)


def sdp_A():        # A: an amber kernel in a split husk
    b = B(); ball(b, (0, 0, 1.0), .92, 1.75, 'pod', 10, (1, 0, 0)); halfhusk(b, (0, 0, 1.0), 1.1, 3.6, 1); halfhusk(b, (0, 0, 1.0), 1.1, 3.6, -1); return b.rod((-1.7, 0, 1.0), (-2.3, 0, 1.25), .18, 'stem', 5)


def sdp_B():        # three beads on a twig
    b = B(); sweep(b, bend([(-2.1, .3, .4), (0, -.5, .9), (2.0, .4, .5)], 1.4, 4), .2, 'stem', 6)
    for c, r in (((-1.25, .2, .85), .85), ((.15, -.35, 1.0), 1.0), ((1.45, .3, .8), .78)): ball(b, c, r, 1, 'pod', 10); turned(b, [(-.1, r*.75, 'husk'), (.2, r*.3, 'husk')], 8, V(c)+V((0, 0, r*.75)), (0, 0, 1))
    return b


def sdp_C():        # a winged seed
    b = B(); ball(b, (-1.1, 0, .72), .72, 1.35, 'pod', 10, (1, 0, 0)); b.lathe([(-1.5, .74, 'husk'), (-1.3, .86, 'husk'), (-.9, .86, 'husk'), (-.7, .74, 'husk')], seg=10, c=(0, 0, .72))
    for i in range(5): f = i/5; g = (i+1)/5; b.hull([(-.3+2.5*q, y, .7+.55*q*q+z) for q in (f, g) for y in (-.35-1.0*math.sin(q*2.6), .35+.45*math.sin(q*2.6)) for z in (0, .12)], 'leaf', .02)
    return b


def sdm_A():        # A: a tight copper spiral, like a rolled fern
    b = B(); P = []; R = []
    for i in range(37): f = i/36; a = f*TAU*2.6; r = 1.75*(1-f)**.8+.12; P.append((r*C_(a), r*S1(a), .5+f*.75)); R.append(.46*(1-f*.55))
    sweep(b, P, R, 'cop', 6); ball(b, P[-1], .42, 1, 'verd', 7); return ball(b, P[0], .5, 1, 'verd', 7)


def sdm_B():        # a ball of wound tendrils
    b = B(); c = V((0, 0, 1.35)); ball(b, c, .95, 1, 'verd', 9)
    for i in range(4):
        n_ = rot_to((C_(i*1.9), S1(i*1.9), .25+.4*i)); sweep(b, [c+n_ @ V(((1.08+.05*i)*C_(k*TAU/14), (1.08+.05*i)*S1(k*TAU/14), .3*S1(k*TAU/7))) for k in range(15)], .2, 'cop', 5, caps=False)
    return b


def sdm():          # C, in the game (picked Dec 24): a short spring on a mossy foot
    b = B(); ball(b, (0, 0, .4), 1.35, .4, 'verd', 14); coilw(b, (0, 0), 1.2, .5, .5, 2.4, 3, .3, .2, 'cop', 14, 7); return ball(b, (0, 0, 1.5), .4, 1.6, 'cop', 7)


def sdg():          # A: a burr, glass needles all round a dark core
    b = B(); c = V((0, 0, 1.35)); ball(b, c, .72, 1, 'husk', 8); n = 22
    for i in range(n):
        u = 1-2*(i+.5)/n; w = math.sqrt(1-u*u); d = V((w*C_(i*2.4), w*S1(i*2.4), u)); L = 1.35+.35*S1(i*1.7); L = min(L, 1.3/max(.01, -d.z)) if d.z < 0 else L; turned(b, [(.5, .2, 'need'), (L*.6, .17, 'need'), (L, .02, 'tip')], 4, c, d)
    return b


def sdg_B():        # one pointed crystal in a cup
    b = B(); turned(b, [(-1.9, .3, 'husk'), (-1.6, .8, 'husk'), (-.4, 1.05, 'husk'), (-.3, .8, 'husk')], 8, (0, 0, 1.05), (1, 0, 0)); turned(b, [(-1.0, .7, 'need'), (1.0, .78, 'need'), (2.4, .03, 'tip')], 6, (0, 0, 1.05), (1, 0, 0)); return b


def sdg_C():        # a fan of needles
    b = B(); ball(b, (-1.5, 0, .5), .55, 1, 'husk', 8)
    for i in range(7): a = (i-3)*.24; turned(b, [(0, .2, 'need'), (2.0, .26, 'need'), (3.6-abs(i-3)*.3, .02, 'tip')], 5, (-1.6, 0, .45+.07*(i % 2)), (C_(a), S1(a), .08))
    return b


SMALL = ('sdp', 'sdm', 'sdg'); ITEMS = list(SMALL)+['m_bed', 'm_pod0', 'm_pod1', 'm_moss0', 'm_moss1', 'm_glass0', 'm_glass1']
OLD = ['sdp_A', 'sdp_B', 'sdp_C', 'sdm_A', 'sdm_B', 'sdg_B', 'sdg_C']      # looks that were not picked
if 'all' in opt: ITEMS += ['bed_B', 'bed_C']+OLD; SMALL += tuple(OLD)
FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
