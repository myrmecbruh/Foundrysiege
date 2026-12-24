"""Steel, the six region materials and the parts made from them, as belt items. Built with the zapper's kit (zt.py) and the helpers of belt_items/items.py.
Item space in decimetres: belt runs along +X, Z up, base at z=0, everything inside about 4.6 x 4.6."""
import math
from mathutils.bvhtree import BVHTree
C_, S1 = math.cos, math.sin
_src = open(os.path.join(ROOT, 'belt_items/scripts/items.py'), encoding='utf-8').read().split('# ---------- iron plate')[0]; exec(compile(_src, 'items_head', 'exec'), globals())


def pair(k, c, e, steel, chip, metal, rough, erough=None): M[k] = wear('mt_'+k, c, steel=steel, chip=chip, metal=metal, rough=rough); M[k+'_e'] = wear('mt_'+k+'_e', e, steel=steel, chip=chip-.06, metal=metal, rough=erough or rough)


pair('sap', '#ea8014', '#f59a2a', '#ffc052', .95, 0, .20)
pair('nacre', '#aab0c4', '#cfcad6', '#bcd3e6', .95, .1, .34); pair('nacre2', '#bda6b2', '#d2c4ca', '#bcd3e6', .95, .1, .34); pair('nacre3', '#98b2b8', '#bfcfd2', '#bcd3e6', .95, .1, .34)
pair('quartz', '#8fdccb', '#d2f7ec', '#c4f2e6', .95, 0, .18)
def clear(n, lo, hi, rough):
    """Clear salt without real transparency: dim and glassy in the middle of a face, bright towards its edges, a little cloud inside."""
    m = plain(n, hi, 0, rough); N = m.node_tree.nodes; L = m.node_tree.links.new; b = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord').outputs['Object']
    def mth(op, x, y): q = N.new('ShaderNodeMath'); q.operation = op; [L(v, q.inputs[i]) if hasattr(v, 'links') else setattr(q.inputs[i], 'default_value', v) for i, v in enumerate((x, y))]; return q.outputs[0]
    ao = N.new('ShaderNodeAttribute'); ao.attribute_name = 'tint'      # 1 at the edges of a block, 0 in the middle of a face: see terrace()
    z = N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = .9; z.inputs['Detail'].default_value = 3; L(tc, z.inputs['Vector']); x = mth('ADD', ao.outputs['Fac'], mth('MULTIPLY', mth('SUBTRACT', z.outputs[0], .5), .55))
    r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs[1].default_value = -.1; r.inputs[2].default_value = 1.05; L(x, r.inputs[0]); c = N.new('ShaderNodeMix'); c.data_type = 'RGBA'; c.inputs[6].default_value = (*lin(lo), 1); c.inputs[7].default_value = (*lin(hi), 1); L(r.outputs[0], c.inputs[0]); L(c.outputs[2], b.inputs['Base Color']); return m


M['salt'] = clear('mt_salt', '#7f99a4', '#fbfdfd', .06); M['salt_e'] = clear('mt_salt_e', '#e3ebee', '#ffffff', .12)
pair('lode', '#5557bd', '#989cec', '#9fb0f0', .95, .85, .24)
pair('blue', '#71839a', '#b4c4d6', '#c3cfda', .60, .85, .28)
M['ember'] = wear('mt_ember', '#6b5416', steel='#a8842a', chip=.55, metal=.5, rough=.32); M['ember_e'] = plain('hot_ember', '#ffb84a', 0, .5, 3); M['volt'] = plain('cool_volt', '#ff9f80', 0, .5, 1.4); M['iris'] = plain('cool_iris', '#7dffd8', 0, .5, 1.6)
GLOW = ('cool', 'hot', 'hot_ember', 'cool_volt', 'cool_iris')
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


def ball(b, c, r, sq, m, sub=2):
    t = bmesh.new(); bmesh.ops.create_icosphere(t, subdivisions=sub, radius=1)
    for v in t.verts:
        q = 1+.05*math.sin(v.co.x*3+c[0]*5)*math.cos(v.co.y*4+c[1]*3); v.co = V((c[0]+v.co.x*r*q, c[1]+v.co.y*r*q, max(0, c[2]+v.co.z*r*sq*q)))
    bmesh.ops.remove_doubles(t, verts=t.verts, dist=.02)
    bmesh.ops.dissolve_degenerate(t, edges=t.edges, dist=.01)
    for f in t.faces: f.material_index = MI[m]; f.smooth = True
    return b.add(t)


def turn(pts, at, rot): q = Mx.Translation(V(at)) @ Euler([r*D2R for r in rot]).to_matrix().to_4x4(); return [tuple(q @ V(p)) for p in pts]


def sit(b):     # lowest point down to the belt
    z = min(v.co.z for v in b.bm.verts)
    for v in b.bm.verts: v.co.z -= z
    return b


def tree(pts):
    t = bmesh.new(); [t.verts.new(p) for p in pts]; r = bmesh.ops.convex_hull(t, input=t.verts); bmesh.ops.delete(t, geom=list({v for v in r['geom_interior']+r['geom_unused'] if isinstance(v, bmesh.types.BMVert)}), context='VERTS')
    q = BVHTree.FromBMesh(t); t.free(); return q


def pile(b, L):
    """Crystals let down one after the other until they rest on the belt or on those before: they touch, none reaches into another. L = (points, x, y, material, bevel)."""
    put = []
    for pts, x, y, m, bev in L:
        P_ = [V(p) for p in pts]; z = -min(p.z for p in P_); P_ = [p+V((x, y, z)) for p in P_]
        while any(tree(P_).overlap(q) for q in put): P_ = [p+V((0, 0, .015)) for p in P_]
        put.append(tree(P_)); b.hull([tuple(p) for p in P_], m, bev)
    return b


def melt(b, balls, m, vox=.075, tris=1500):
    """Balls run together into one skin without seams or hidden faces: (centre, radius, squash)."""
    t = B(); [ball(t, c, r, s, m) for c, r, s in balls]; me = bpy.data.meshes.new('melt'); t.bm.to_mesh(me); t.bm.free(); o = bpy.data.objects.new('melt', me); scn.collection.objects.link(o)
    q = o.modifiers.new('r', 'REMESH'); q.mode = 'VOXEL'; q.voxel_size = vox; q = o.modifiers.new('s', 'SMOOTH'); q.factor = .6; q.iterations = 24; q = o.modifiers.new('r2', 'REMESH'); q.mode = 'VOXEL'; q.voxel_size = .13; q = o.modifiers.new('s2', 'SMOOTH'); q.factor = .6; q.iterations = 10     # wide smoothing, or steps and dents show in the gloss
    n = len(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.polygons)*2; q = o.modifiers.new('d', 'DECIMATE'); q.ratio = min(1, tris/n)
    t = bmesh.new(); t.from_mesh(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data); bpy.data.objects.remove(o, do_unlink=True)
    for f in t.faces: f.material_index = MI[m]; f.smooth = True
    return b.add(t)


hexa = lambda r, n=6, a=0: [(r*C_(a+k*math.tau/n), r*S1(a+k*math.tau/n)) for k in range(n)]


# ---------- raw materials ----------
def sap():      # a drip that set while it ran: a leaning spire over its own puddle [picked: option B]
    L = [((-.7+f*1.0, .3-f*.4, .5+f*2.5), 1.25*(1-f)**.7+.28, 1.05) for f in [i/14 for i in range(15)]]+[((.9, -.9, .1), .9, .6), ((-1.3, -.9, .1), .75, .6), ((1.2, .9, .05), .7, .6), ((.1, 1.4, .05), .6, .6), ((1.35, -.2, .8), .42, 1.6)]
    return sit(melt(B(), L, 'sap'))


def shell():    # loose stack of mother-of-pearl tablets
    b = B(); rr = random.Random(4)
    for i in range(6):
        n = 6+i % 2; a0 = rr.uniform(0, 6); R = 1.95-.17*i; z = i*.34; o = (rr.uniform(-.32, .32), rr.uniform(-.28, .28)); p = [(R*rr.uniform(.8, 1.08)*C_(a0+k*math.tau/n), .82*R*rr.uniform(.85, 1.08)*S1(a0+k*math.tau/n)) for k in range(n)]
        b.hull(turn([(x, y, zz) for x, y in p for zz in (0, .30)], (o[0], o[1], z), (rr.uniform(-4, 4), rr.uniform(-5, 5), 0)), ('nacre', 'nacre2', 'nacre3')[i % 3], .07)
    b.hull(turn([(x, y, z) for x, y in ((-.9, -.5), (.8, -.65), (1.0, .3), (.1, .75), (-.8, .5)) for z in (0, .26)], (1.35, -1.25, .22), (14, 24, 30)), 'nacre', .06); return sit(b)


def quartz():   # one big crystal, pointed at both ends, lying on small ones; none grows through another [picked: option B, no clipping]
    def xt(r, L, rot): return turn([(x, y, z) for x, y in hexa(r) for z in (-L+r*1.4, L-r*1.4)]+[(r*.12, 0, L), (-r*.1, 0, -L)], (0, 0, 0), rot)
    return sit(pile(B(), [(xt(.5, 1.85, (90, 0, 82)), -.15, -.95, 'quartz', .045), (xt(.46, 1.65, (90, 0, 97)), .25, .92, 'quartz', .045), (xt(1.05, 2.35, (0, 83, 6)), 0, 0, 'quartz', .05), (xt(.3, 1.0, (90, 0, 64)), -1.0, -1.95, 'quartz', .04), (xt(.34, 1.1, (90, 0, 118)), 1.0, 1.95, 'quartz', .04)]))


def terrace(b, c, h, steps, rot=0):
    """A clear block with low growth steps on its faces, as salt grows. c = middle of its foot, h = half sizes (x, y) and height. The tint of a corner says how near it is to an edge."""
    x, y, z0 = c; hx, hy, H = h; t = bmesh.new(); T_ = t.verts.layers.float.new('tint'); mid = V((0, 0, H/2)); D_ = V((hx, hy, H/2)); e = .03
    def new(v, g): q = t.verts.new(mid+v); q[T_] = g; return q
    def sq(ax, s, off, ins, g):     # a square ring of corners on face (ax, s), ins in from its edges, off out of it
        u, w = [i for i in range(3) if i != ax]; o = []
        for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1)): v = V((0, 0, 0)); v[ax] = s*(D_[ax]+off); v[u] = p*(D_[u]-ins); v[w] = q*(D_[w]-ins); o.append(new(v, g))
        return o
    for ax, s in ((0, -1), (0, 1), (1, -1), (1, 1), (2, 1), (2, -1)):
        low = min(D_[i] for i in range(3) if i != ax); R = [sq(ax, s, 0, e, 1)]
        if not (ax == 2 and s < 0):
            if steps: R += [sq(ax, s, 0, low*.17, .62), sq(ax, s, -.03, low*.17+.03, .8)]
            if steps > 1: R += [sq(ax, s, -.03, low*.40, .28), sq(ax, s, -.055, low*.40+.025, .42)]
            R.append(sq(ax, s, -.055 if steps > 1 else -.03 if steps else 0, low*.66, 0))
        for p, q in zip(R, R[1:]):
            for k in range(4): t.faces.new((p[k], p[(k+1) % 4], q[(k+1) % 4], q[k])).material_index = MI['salt']
        t.faces.new(R[-1]).material_index = MI['salt']
    P_ = {}         # bright cut edges and corners between the six faces
    for s in ((sx, sy, sz) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)):
        for ax in range(3): P_[s, ax] = new(V([s[i]*(D_[i]-(0 if i == ax else e)) for i in range(3)]), 1)
        t.faces.new([P_[s, ax] for ax in range(3)]).material_index = MI['salt_e']
    for ax in range(3):
        u, w = [i for i in range(3) if i != ax]
        for su in (-1, 1):
            for sw in (-1, 1): k = [0]*3; k[u] = su; k[w] = sw; lo, hi = ((*k[:ax], g, *k[ax+1:]) for g in (-1, 1)); t.faces.new((P_[lo, u], P_[hi, u], P_[hi, w], P_[lo, w])).material_index = MI['salt_e']
    bmesh.ops.remove_doubles(t, verts=t.verts, dist=.001); bmesh.ops.recalc_face_normals(t, faces=t.faces); q = Mx.Translation((x, y, z0)) @ Mx.Rotation(rot*D2R, 4, 'Z')
    L_ = b.bm.verts.layers.float.get('tint') or b.bm.verts.layers.float.new('tint'); mp = {}
    for v in t.verts: mp[v] = b.bm.verts.new(q @ v.co); mp[v][L_] = v[T_]
    for f in t.faces: b.bm.faces.new([mp[v] for v in f.verts]).material_index = f.material_index
    t.free(); return b


def salt():     # clear cubes of table salt, grown side by side, with low growth steps on their faces [the user's reference: grown table salt crystals]
    b = B(); L = [((-.35, .3, 0), (1.0, .92, 1.75), 2), ((1.12, .02, 0), (.47, .72, 1.15), 1), ((-.62, -1.12, 0), (.62, .5, 1.05), 2), ((.36, -.98, 0), (.36, .36, .62), 0), ((-.72, .62, 1.75), (.52, .5, .72), 1), ((.2, .1, 1.75), (.4, .44, .4), 0), ((1.02, .3, 1.15), (.34, .36, .55), 0), ((.75, 1.02, 0), (.34, .3, .5), 0), ((-1.63, .5, 0), (.28, .42, .8), 0), ((-.78, -1.1, 1.05), (.3, .32, .38), 0)]
    for q in L: terrace(b, *q)
    for x, y, r, w in ((1.55, -1.25, .4, 28), (.45, -1.85, .27, 55), (-1.72, -.75, .3, 38), (1.75, .98, .24, 12)): terrace(b, (x, y, 0), (r, r*.9, r*1.8), 0, w)
    return sit(b)


def lode():     # a lump bristling with iron filings [picked: option B]
    b = B(); n = 46; b.hull([(1.05*math.sqrt(1-u*u)*C_(k*2.4), 1.05*math.sqrt(1-u*u)*S1(k*2.4), 1.7+1.0*u) for k in range(22) for u in (1-2*(k+.5)/22,)], 'lode', .05)
    for k in range(n):
        u = 1-2*(k+.5)/n; w = math.sqrt(1-u*u); d = V((w*C_(k*2.4), w*S1(k*2.4), u)); L = 1.95+.25*math.sin(k*1.7); b.rod(V((0, 0, 1.7))+d*.8, V((0, 0, 1.7))+d*L, .27, 'lode_e' if k % 3 else 'lode', 5, .02)
    for v in b.bm.verts: v.co *= .88       # inside the 4 dm the game's data can hold
    return sit(b)


def ember():    # dark cells with the heat showing in the seams, lying against each other; none reaches into another [picked: option A, no clipping]
    L = []
    for i, (s, x, y) in enumerate(((1.18, -.72, .42), (.9, 1.27, .1), (.78, -.35, -1.45), (.66, .72, 1.5), (.5, .98, -1.28), (.62, .3, -.35))):
        rr = random.Random(20+i); pts = []
        for k in range(15): u = 1-2*(k+.5)/15; a = k*2.4+i; w = math.sqrt(1-u*u); q = s*rr.uniform(.9, 1.05); pts.append((q*w*C_(a), q*w*S1(a), q*u*1.02))
        L.append((pts, x, y, 'ember', .032))
    return sit(pile(B(), L))


# ---------- made ----------
def steel():    # three rolled beams [picked: option C]
    b = B()
    for y, z in ((-1.15, 0), (1.15, 0), (0, 1.55)):
        P = [(.95, 0), (.95, .26), (.32, .36), (.2, .5), (.2, 1.0), (.32, 1.14), (.95, 1.24), (.95, 1.5)]; o = [(y+a, z+q) for a, q in P]+[(y-a, z+q) for a, q in P[::-1]]
        loft(b, [[(x, yy, zz) for yy, zz in o] for x in (-2.25, 2.25)], ['blue'], caps=('blue_e', 'blue_e'))
    return b


def resin():    # flat briquettes on a steel tray [picked: option C]
    b = B(); b.box(-2.1, 2.1, -1.7, 1.7, 0, .35, 'dark', .1)
    for i in range(3):
        for s in (-1, 1): x, y, w, d = (s*1.02, 0, .96, 1.5) if i % 2 == 0 else (0, s*.8, 1.9, .74); z = .38+i*.8; b.hull([(x+u*w*f, y+v*d*f, zz) for u in (-1, 1) for v in (-1, 1) for f, zz in ((1, z), (1, z+.5), (.84, z+.74))], 'sap', .09)
    for x in (-1.9, 1.9): b.box(x-.2, x+.2, -.5, .5, .2, 2.0, 'steel', .07)
    return b


def lam():      # curved plate tiled with pearl hexagons [picked: option B]
    def arch(x0, x1, r0, r1, w, m, n=14): A_ = [-w+2*w*k/n for k in range(n+1)]; return loft(b, [[(x, r1*S1(a), r1*C_(a)-1.9) for a in A_]+[(x, r0*S1(a), r0*C_(a)-1.9) for a in A_[::-1]] for x in (x0, x0+.06, x1-.06, x1)], [m], caps=(m, m))
    b = B(); arch(-2.1, 2.1, 2.55, 2.85, .74, 'dark'); n = 0
    for i in range(3):
        for j in range(3 if i % 2 else 4):
            a = (j-(1 if i % 2 else 1.5))*.37; x = (i-1)*1.3; u = V((0, S1(a), C_(a))); w = V((0, C_(a), -S1(a))); n += 1; b.hull([V((x+p*s_, 0, -1.9))+w*(v*s_)+u*r for p, v in hexa(.68, 6, .52) for r, s_ in ((2.8, 1), (3.0, 1), (3.12, .7))], ('nacre', 'nacre2', 'nacre3')[n % 3], .04)
    for x in (-2.15, 2.15): arch(x-.15, x+.15, 2.45, 3.05, .77, 'steel_e')
    return sit(b)


def cell():     # glowing salt rods between two terminals
    b = B(); slab(b, 2.05, 1.5, 0, .5, .35, 'dark', .1); slab(b, 2.05, 1.5, 1.85, 2.3, .35, 'dark', .1, p='gun', ins=.22)
    for x in (-1.15, 0, 1.15):
        for y in (-.62, .62): b.lathe([(.42, .52, 'copper_e'), (.62, .52, 'volt'), (1.72, .52, 'copper_e'), (1.92, .52, 'copper')], seg=8, c=(x, y, 0), ax='z')
    for x in (-1.82, 1.82):
        for y in (-1.25, 1.25): b.box(x-.2, x+.2, y-.2, y+.2, .3, 2.05, 'steel', .07)
    for x in (-1.05, 1.05): b.lathe([(2.2, .5, 'copper'), (2.6, .5, 'copper_e'), (2.7, .38, 'copper_e')], seg=8, c=(x, 0, 0), ax='z')
    return b


def proc():     # quartz eye in an armoured socket, pins all round
    b = B(); slab(b, 1.8, 1.8, .22, .72, .4, 'dark', .1)
    for i in range(5):
        for s in (-1, 1):
            q = -1.1+i*.55; b.box(q-.13, q+.13, s*1.92-.32, s*1.92+.32, 0, .5, 'copper', .04).box(s*1.92-.32, s*1.92+.32, q-.13, q+.13, 0, .5, 'copper', .04)
    b.lathe([(.6, 1.5, 'steel'), (.95, 1.5, 'steel_e'), (1.12, 1.3, 'gun'), (1.0, 1.02, 'iris'), (1.0, .9, 'quartz_e')], seg=8, ax='z')
    b.hull([(.88*C_(k*math.pi/4+.39), .88*S1(k*math.pi/4+.39), z) for k in range(8) for z in (.9, 1.2)]+[(.42*C_(k*math.pi/4), .42*S1(k*math.pi/4), 1.72) for k in range(8)], 'quartz', .05)
    for sx in (-1, 1):
        for sy in (-1, 1): b.box(sx*1.42-.24, sx*1.42+.24, sy*1.42-.24, sy*1.42+.24, .6, .98, 'steel', .07)
    return b


def servo():    # fat drum with lodestone magnets round the rim
    b = B(); z = 1.75
    b.lathe([(-1.5, 1.2, 'steel_e'), (-1.35, 1.42, 'dark'), (1.0, 1.42, 'steel_e'), (1.15, 1.2, 'steel'), (1.15, .75, 'gun'), (1.4, .62, 'gun')], seg=12, c=(0, 0, z))
    for i in range(8): a = i*math.pi/4+math.pi/8; u = V((0, C_(a), S1(a))); w = V((0, -u.z, u.y)); b.hull([V((x, 0, z))+u*r+w*s*h for x in (-.95, .6) for r, h in ((1.25, .44), (1.72, .36)) for s in (-1, 1)], 'lode', .09)
    for x in (-1.3, .95): b.lathe([(x-.14, 1.58, 'steel_e'), (x-.06, 1.70, 'steel'), (x+.06, 1.70, 'steel_e'), (x+.14, 1.58, 'steel')], seg=12, c=(0, 0, z))
    b.lathe([(1.3, .40, 'steel_e'), (2.2, .40, 'steel_e'), (2.32, .3, 'steel_e')], seg=8, c=(0, 0, z)).lathe([(-2.0, .45, 'copper_e'), (-1.9, .6, 'copper'), (-1.45, .6, 'copper')], seg=8, c=(0, 0, z))
    for s in (-1, 1): b.hull([(x, s*y, zz) for x in (-1.6, 1.25) for y, zz in ((.55, 0), (1.75, 0), (1.75, .3), (1.25, .85), (.75, .5))], 'gun', .08)
    return b


def core():     # ember crystal held in claws over a pearl ring
    b = B(); b.lathe([(0, 1.75, 'steel_e'), (.12, 1.95, 'dark'), (.45, 1.95, 'steel_e'), (.6, 1.7, 'nacre'), (.95, 1.35, 'nacre_e'), (1.05, 1.1, 'gun'), (.85, .8, 'ember_e')], seg=12, ax='z')
    pts = []
    for k in range(18): u = 1-2*(k+.5)/18; a = k*2.4; w = math.sqrt(1-u*u); pts.append((1.12*w*C_(a), 1.12*w*S1(a), 2.02+1.2*u))
    b.hull(pts, 'ember', .035)
    for i in range(3):
        a = i*math.tau/3+.5; u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0)); P_ = ((1.5, .4), (1.9, .55), (1.95, 2.0), (1.3, 3.15), (.78, 3.45), (.85, 3.1), (1.42, 1.95))
        for p, q, r, s in ((0, 1, 2, 6), (6, 2, 3, 5), (5, 3, 4, 4)): b.hull([u*P_[j][0]+w*h*.24+V((0, 0, P_[j][1])) for j in {p, q, r, s} for h in (-1, 1)], 'steel', .06)
        b.box(*(lambda x, y: (x-.2, x+.2, y-.2, y+.2))(1.78*C_(a), 1.78*S1(a)), .42, .72, 'copper', .05)
    return b


ITEMS = ['sap', 'shell', 'quartz', 'salt', 'lode', 'ember', 'steel', 'resin', 'lam', 'cell', 'proc', 'servo', 'core']
FN = {k: globals()[k] for k in ITEMS}      # taken now: the kit reuses some of these names (ore, shell...)
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
