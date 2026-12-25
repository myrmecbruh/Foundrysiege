"""Foundation under a frame on bare ground: three looks (A clamped steel sled, B cast slab, C girder raft on ground screws).
Decimetres, z up, z 0 = the ground and the frame's floor. Game pieces, laid on the frame's own grid so any footprint works:
pad: one 2 x 2 m tile (0-20, 0-20), its top just under the frame's floor. lip: 1 m of edge (x 0-10), reaching out from y 0 to y -3; left out where a belt, port or machine is next door.
cnr: outer corner, from (0, 0) out to (-3, -3)."""
M['conc'] = wear('conc', '#8b857b', '#aaa396', .60, metal=0, rough=.88); M['conc_e'] = wear('conc_e', '#a19a8e', '#bdb6a9', .50, metal=0, rough=.85)
ML[:] = list(M); MI.update({k: i for i, k in enumerate(ML)})


# ---------- A: armoured skirt, sloped like a glacis, hooked clamps hold the frame down ----------
def padA():
    b = B(); b.box(0, 20, 0, 20, -2, .1, 'dark', .1)
    for x in (.7, 10.3):
        for y in (.7, 10.3): b.box(x, x+9, y, y+9, 0, .32, 'steel', .1, 'gun', ins=.7, dep=-.1, minA=20)
    return b


def lipA():
    b = B(); b.hull([(x, y, z) for x in (.12, 9.88) for y, z in ((.1, -.8), (-2.9, -.8), (-2.9, .25), (-1.1, 1.35), (.1, 1.35))], 'steel', .16, 'dark', ins=.5, dep=-.12, minA=9)
    b.hull([(x, y, z) for x in (3.4, 6.6) for y, z in ((-2.4, .3), (-2.4, 1.0), (-1.0, 2.3), (.7, 2.3), (.7, 1.5), (-.4, 1.2))], 'dark', .16)
    return b.bolts([(x, -1.75, 1.62) for x in (4.2, 5.8)], (0, -.68, .73), .34, .35)


def cnrA():
    b = B(); b.hull([(x, y, z) for x, y, z in ((.1, .1, -.8), (-2.9, .1, -.8), (.1, -2.9, -.8), (-2.9, -1.3, -.8), (-1.3, -2.9, -.8), (-2.9, .1, .3), (.1, -2.9, .3), (-2.9, -1.3, .3), (-1.3, -2.9, .3), (.1, .1, 1.6), (-1.1, .1, 1.6), (.1, -1.1, 1.6), (-1.1, -.7, 1.6), (-.7, -1.1, 1.6))], 'dark', .2)
    return b.bolts([(-1.55, -1.55, 1.15)], (-.45, -.45, .77), .5, .5)


# ---------- B: a slab cast on the spot, rough and chipped, steel shoes at the corners ----------
def rough_(b, seed, amt, keep):
    """Break the straight cast edges a little; points where keep(co) holds stay, so tiles still meet."""
    r = random.Random(seed); bmesh.ops.triangulate(b.bm, faces=b.bm.faces[:]); bmesh.ops.subdivide_edges(b.bm, edges=[e for e in b.bm.edges if e.calc_length() > 1.6], cuts=3, use_grid_fill=True)
    for v in b.bm.verts:
        if not keep(v.co): v.co += V((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-.6, .3)))*amt
    b.bm.normal_update(); return b


def padB():
    b = B()
    for x in (0, 10):
        for y in (0, 10): b.box(x+.08, x+9.92, y+.08, y+9.92, -2, .3, 'conc', .14)
    return b


def lipB():
    b = B(); b.hull([(x, y, z) for x in (0, 10) for y, z in ((.1, -2), (-2.95, -2), (-2.85, .9), (-2.3, 1.5), (.1, 1.5))], 'conc', .1)
    rough_(b, 5, .16, lambda c: c.x < .15 or c.x > 9.85 or c.y > -.1)
    for x in (2.5, 7.5): b.rod((x, -1.2, 1.3), (x, -1.2, 2.1), .3, 'steel', 10); b.bolts([(x, -1.2, 1.7)], r=.55, h=.4)
    b.box(1.5, 8.5, -1.9, -.5, 1.4, 1.6, 'dark', .06); return b


def cnrB():
    b = B(); b.hull([(x, y, z) for x, y, z in ((.1, .1, -2), (-2.7, .1, -2), (.1, -2.7, -2), (-2.7, -1.7, -2), (-1.7, -2.7, -2), (-2.6, .1, .7), (.1, -2.6, .7), (-2.6, -1.7, .7), (-1.7, -2.6, .7), (.1, .1, 1.2), (-2.0, .1, 1.2), (.1, -2.0, 1.2), (-2.0, -1.4, 1.2), (-1.4, -2.0, 1.2))], 'conc', .1); rough_(b, 9, .12, lambda c: c.x > -.1 or c.y > -.1)
    b.hull([(x, y, z) for z, k in ((-1, 0), (1.8, 0), (2.1, .3)) for x, y in ((.1, .1), (-3.2+k, .1), (.1, -3.2+k), (-3.2+k, -1.9), (-1.9, -3.2+k))], 'dark', .14); b.bolts([(-1.35, -1.35, 2.1)], r=.65, h=.5); return b


# ---------- C: open girders, held down by great ground screws ----------
def ibeam(b, p, q, w=.9, z0=-1.5, z1=.3, m='steel'):
    """I-beam between two points on the ground plan."""
    p, q = V((*p, 0)), V((*q, 0)); d = (q-p).normalized(); s = V((-d.y, d.x, 0))
    for a, c, k, mm in ((z0, z0+.35, w, m), (z1-.35, z1, w, m), (z0+.2, z1-.2, .22, 'dark')): b.hull([e+s*k*i+V((0, 0, z)) for e in (p, q) for i in (-1, 1) for z in (a, c)], mm, .06)


def screw(b, x, y, top=2.4):
    b.rod((x, y, -3), (x, y, top), .62, 'steel', 18); b.lathe([(0, 1.7), (.45, 1.7, 'steel_e'), (.6, 1.45), (1.5, 1.0)], 'dark', 24, (x, y, .3), 'z'); b.bolts([(x, y, top)], r=.95, h=.75, m='steel')
    n = 40; t = bmesh.new(); R = []
    for i in range(n+1): a = i/n*2.2*math.pi; z = -.9+i/n*1.1; R.append([t.verts.new((x+r*math.cos(a), y+r*math.sin(a), z+d)) for r, d in ((.6, .1), (2.1, .06), (2.1, -.06), (.6, -.1))])
    for p, q in zip(R, R[1:]):
        for j in range(4): t.faces.new((p[j], p[(j+1) % 4], q[(j+1) % 4], q[j])).material_index = MI['steel']
    t.faces.new(R[0]); t.faces.new(R[-1]); bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t)


def padC():
    b = B()
    for v in (1, 7, 13, 19): ibeam(b, (v, 0), (v, 20))
    for v in (4, 16): ibeam(b, (0, v), (20, v), .7, -1.3, .1, 'dark')
    return b


def lipC():
    b = B(); ibeam(b, (0, -1.0), (10, -1.0), 1.0, -1.2, 1.0)
    for x in (2.2, 7.8): b.hull([(x+d, y, z) for d in (-.35, .35) for y, z in ((-1.0, .9), (.6, .9), (.6, 1.9), (.1, 1.9), (-1.0, 1.2))], 'dark', .1)
    return b


def cnrC():
    b = B(); b.hull([(x, y, z) for z in (.2, 1.0) for x, y in ((.2, .2), (-2.2, .2), (.2, -2.2), (-2.2, -.9), (-.9, -2.2))], 'dark', .14); screw(b, -1.6, -1.6); return b


# ---------- a frame of 2 x 1 tiles standing on it, belt leaving at the front ----------
def lay(L, nx=4, ny=2, gaps=()):
    """Every piece where the game would put it; gaps = (side, metre) with a belt."""
    F = globals(); j = 0
    for i in range(0, nx, 2):
        for k in range(0, ny, 2): part(f'pad{j}', F['pad'+L](), 'root', (i*10, k*10, 0)); j += 1
    for sd, n, o, r in (('s', nx, (0, 0), 0), ('e', ny, (nx*10, 0), 90), ('n', nx, (nx*10, ny*10), 180), ('w', ny, (0, ny*10), 270)):
        for i in range(n):
            if (sd, i) in gaps: continue
            c, s = round(math.cos(r*D2R)), round(math.sin(r*D2R)); part(f'lip{j}', F['lip'+L](), 'root', (o[0]+c*i*10, o[1]+s*i*10, 0), (0, 0, r)); j += 1
        part(f'cnr{j}', F['cnr'+L](), 'root', (*o, 0), (0, 0, r)); j += 1


ITEMS = ['found'+k for k in 'ABC']
for i_ in ITEMS: CON[i_] = (lambda k: lambda: lay(k, gaps=(('s', 2),)))(i_[-1]); RIG[i_] = lambda a, b, t: None
SHAPES = {'lip': lipA, 'lipb': lipA, 'cnr': cnrA}      # in the game (user's pick, Dec 25): the same edge twice, so that each gets its own wear
