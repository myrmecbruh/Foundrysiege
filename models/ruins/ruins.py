"""Ruins of the player's own kind and what lies in them: two crashed ships, an outpost with a fallen mast, a supply pod; six artifacts and three ship parts.
blender -b --factory-startup -P ruins.py -- OUTDIR SET RES [look|icons]     SET: wreck | post | relic | wreck2 | post2 (these two: more.py)
  -> OUTDIR/SET/ps/in_*.png for cable_ps.jsx (models/cable) in Photoshop, OUTDIR/SET/bake/*, SET.blend; with `look` only still pictures, no bake; `icons`: OUTDIR/SET/icons/*.png for icons.jsx
Also runs with pip's bpy. Space: metres, z up, the ground at z 0, middle of what blocks at the origin. Hatch places (where you search) are printed and go into the data file.
No letters or numbers on anything, and nothing that shows how the player's kind is built (no chairs, no doors cut to a body)."""
import bpy, bmesh, sys, os, math, random, numpy as np
from mathutils import Vector as V3, Matrix as M4
A_ = sys.argv[sys.argv.index('--')+1:]; SET = A_[1]; RES = int(A_[2]); LOOK = A_[3] if len(A_) > 3 else ''; D = A_[0].replace('\\', '/').rstrip('/')+'/'+SET+'/'
for d in ('bake', 'ps'): os.makedirs(D+d, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); scn = bpy.context.scene; TAU = math.tau; BIG = SET != 'relic'
# ---- materials: paint chipped to bare steel, rust run down it, scratches (relief only), and the soil of the place blown on from below and lying on top ----
M = {}
def mat(k, c, me, ro, chip=0, dust=1, scale=1.):
    m = bpy.data.materials.new(k); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    def ma(op, a, c=None, clamp=False):
        n = N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, v in enumerate((a, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]
    tc = N.new('ShaderNodeTexCoord').outputs['Object']
    def noise(s, det=5, stretch=(1, 1, 1), off=0):
        mp = N.new('ShaderNodeMapping'); mp.inputs[1].default_value = (off, off*.7, off*.3); mp.inputs[3].default_value = [v*s for v in stretch]; L.new(tc, mp.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1; n.inputs['Detail'].default_value = det; L.new(mp.outputs[0], n.inputs[0]); return n.outputs[0]
    def ramp(x, a, z): n = N.new('ShaderNodeMapRange'); n.interpolation_type = 'SMOOTHSTEP'; n.inputs[1].default_value = a; n.inputs[2].default_value = z; L.new(x, n.inputs[0]); return n.outputs[0]
    def mix(f, a, z):
        n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'; L.new(f, n.inputs[0])
        for i, v in ((6, a), (7, z)):
            if isinstance(v, tuple): n.inputs[i].default_value = (*v, 1)
            else: L.new(v, n.inputs[i])
        return n.outputs[2]
    def val(f, a, z):
        r = N.new('ShaderNodeMapRange'); L.new(f, r.inputs[0])
        for i, v in ((3, a), (4, z)):
            if isinstance(v, (int, float)): r.inputs[i].default_value = v
            else: L.new(v, r.inputs[i])
        return r.outputs[0]
    s = scale; tone = noise(1.3*s, 6); col = mix(tone, tuple(v*.66 for v in c), tuple(min(1, v*1.25) for v in c)); rough = val(tone, ro-.1, ro+.12); metal = val(tone, me, me)
    if chip:
        a = ramp(ma('ADD', ma('MULTIPLY', noise(.9*s, 12, off=3), .7), ma('MULTIPLY', noise(5*s, 8, off=9), .3)), .60-chip*.09, .615-chip*.09); col = mix(a, col, (.23, .225, .22)); rough = val(a, rough, .5); metal = val(a, metal, .85)
    if BIG:
        r = ramp(ma('MULTIPLY', noise(1.7, 6, (1, 1, .16), 5), ma('ADD', noise(.5, 3, off=2), .55)), .52, .72); r = ma('MULTIPLY', r, .8); col = mix(r, col, (.145, .062, .028)); rough = val(r, rough, .9); metal = val(r, metal, .1)
    if dust:
        g = N.new('ShaderNodeNewGeometry'); z = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'], z.inputs[0]); p = N.new('ShaderNodeSeparateXYZ'); L.new(tc, p.inputs[0]); n = noise(2.2*s, 8, off=7)
        if BIG: low = ma('SUBTRACT', 1, ramp(ma('ADD', p.outputs[2], ma('MULTIPLY', n, -1.6)), -.9, .9)); top = ma('MULTIPLY', ramp(z.outputs[2], .35, .95), ramp(n, .36, .62)); a = ma('MAXIMUM', low, ma('MULTIPLY', top, .85))
        else: a = ma('MULTIPLY', ramp(n, .5, .72), .45)
        col = mix(a, col, (.17, .135, .105)); rough = val(a, rough, .95); metal = val(a, metal, 0)
    L.new(col, b.inputs['Base Color']); L.new(rough, b.inputs['Roughness']); L.new(metal, b.inputs['Metallic'])
    bu = N.new('ShaderNodeBump'); bu.inputs['Distance'].default_value = .02/s; bu.inputs['Strength'].default_value = .55; h = ma('ADD', ma('MULTIPLY', noise(11*s, 6), .35), ma('ADD', ma('MULTIPLY', ramp(noise(2.5*s, 2, (.35, 9, 6), 4), .62, .70), -.5), ma('MULTIPLY', noise(1.1*s, 2, off=8), 1.5))); L.new(h, bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
    M[k] = m
q = 1. if BIG else 9.
mat('hull', (.40, .405, .39), .25, .55, 1, 1, q); mat('steel', (.30, .305, .315), .85, .42, .4, 1, q); mat('dark', (.06, .062, .068), .5, .6, .3, 1, q); mat('in', (.085, .08, .075), .3, .75, .5, 1, q)
mat('stripe', (.36, .30, .19), .15, .6, 1.2, 1, q); mat('conc', (.25, .24, .225), 0, .9, .2, 1, q); mat('glass', (.012, .016, .02), .1, .14, 0, .5, q); mat('lamp', (.8, .8, .8), 0, .25, 0, 0, q)
if not BIG:
    mat('brass', (.58, .39, .15), .95, .3, 0, 1, q); mat('copper', (.62, .26, .12), .95, .32, 0, 1, q); mat('white', (.62, .61, .57), .05, .4, .8, 1, q); mat('red', (.34, .045, .035), .1, .45, .9, 1, q); mat('orange', (.6, .2, .03), .1, .45, .9, 1, q); mat('blue', (.05, .16, .36), .1, .45, .9, 1, q); mat('green', (.1, .26, .1), .1, .45, .9, 1, q); mat('yellow', (.62, .42, .06), .1, .45, .9, 1, q)
# ---- shapes: everything is added to the current model in the space T ----
class Model:
    def __init__(s, name): s.name = name; s.me = bpy.data.meshes.new(name); s.bm = bmesh.new(); s.mats = []; s.T = M4.Identity(4); s.r = random.Random(name)
    def ix(s, m):
        if m not in s.mats: s.mats.append(m); s.me.materials.append(M[m])
        return s.mats.index(m)
    def add(s, b, m, T=None, smooth=True):
        """takes in a small bmesh; m: one material, or None if its faces carry their own numbers already"""
        b.transform(s.T @ (T or M4.Identity(4))); t = bpy.data.meshes.new('t'); b.to_mesh(t); b.free(); n = len(s.bm.faces); s.bm.from_mesh(t); s.bm.faces.ensure_lookup_table()
        for f in s.bm.faces[n:]:
            if m: f.material_index = s.ix(m)
            f.smooth = smooth
    def box(s, m, c, z, bev=.05, rot=None, taper=None):
        """a slab: middle c, size z, turned by rot (degrees, x y z), its top narrowed to the shares `taper`"""
        b = bmesh.new(); bmesh.ops.create_cube(b, size=1)
        for v in b.verts:
            k = taper if taper and v.co.z > 0 else (1, 1); v.co = V3((v.co.x*z[0]*k[0], v.co.y*z[1]*k[1], v.co.z*z[2]))
        if bev: bmesh.ops.bevel(b, geom=b.edges[:], offset=min(bev, min(z)*.3), segments=1, affect='EDGES')
        s.add(b, m, M4.Translation(V3(c)) @ (rotm(rot) if rot else M4.Identity(4)))
    def turn(s, prof, at, d, n=20, a0=0., keep=None):
        """a round part: prof = (along, radius, material) from `at` in direction d; keep(k) leaves out sides"""
        d = V3(d).normalized(); a = d.orthogonal().normalized(); c = a.cross(d); at = V3(at); b = bmesh.new()
        R = [[b.verts.new(at+d*y+(a*math.cos((k/n+a0)*TAU)+c*math.sin((k/n+a0)*TAU))*r) for k in range(n)] if r > 1e-6 else [b.verts.new(at+d*y)] for y, r, *_ in prof]
        for i in range(len(R)-1):
            for k in range(n):
                if keep and not keep(k/n): continue
                g = [R[i][k % len(R[i])], R[i][(k+1) % len(R[i])], R[i+1][(k+1) % len(R[i+1])], R[i+1][k % len(R[i+1])]]; g = [v for j, v in enumerate(g) if v not in g[:j]]
                if len(g) > 2: b.faces.new(g).material_index = s.ix(prof[i][2])
        s.add(b, None)
    def ring(s, m, at, d, R, r, n=28, k=8, arc=1.):
        """a torus or a piece of one"""
        d = V3(d).normalized(); a = d.orthogonal().normalized(); c = a.cross(d); at = V3(at); P = [at+(a*math.cos(i/n*TAU*arc)+c*math.sin(i/n*TAU*arc))*R for i in range(n+(arc < 1))]; s.tube(m, P, r, k, arc == 1)
    def tube(s, m, P, r, n=8, closed=False):
        """a pipe through the points P"""
        P = [V3(p) for p in P]; b = bmesh.new(); R = []; side = None; N = len(P)
        for i, p in enumerate(P):
            d = (P[(i+1) % N if closed else min(N-1, i+1)]-P[i-1 if closed else max(0, i-1)]).normalized(); side = (side-d*side.dot(d)).normalized() if side else d.orthogonal().normalized(); c = d.cross(side); R.append([b.verts.new(p+(side*math.cos(k/n*TAU)+c*math.sin(k/n*TAU))*r) for k in range(n)])
        if closed:   # turn the last ring so that it meets the first
            j = min(range(n), key=lambda j: (R[-1][j].co-R[0][0].co).length)
        for i in range(N if closed else N-1):
            A, B = R[i], R[(i+1) % N]; o = (-j if closed and i == N-1 else 0)
            for k in range(n): b.faces.new((A[(k-o) % n], A[(k+1-o) % n], B[(k+1) % n], B[k]))
        if not closed: b.faces.new(R[0][::-1]); b.faces.new(R[-1])
        s.add(b, m)
    def hull(s, st, prof, m, gone=lambda i, k: False, thick=.22, inset=.09, deep=.05, alt=None, ribs=None):
        """an armoured body along x: st = (x, z, half width, half height, how far each corner sticks out over the end), prof = corners of the cross-section. Panels are set in, gone ones show the ribs"""
        n = len(prof); b = bmesh.new(); X = [[b.verts.new((x+(j[k] if j else 0), p[0]*w, z+p[1]*h)) for k, p in enumerate(prof)] for x, z, w, h, *e in st for j in [e[0] if e else None]]; F = []; ia, ii = s.ix(m), s.ix('in')
        for i in range(len(st)-1):
            for k in range(n):
                if gone(i, k): continue
                f = b.faces.new((X[i][k], X[i][(k+1) % n], X[i+1][(k+1) % n], X[i+1][k])); f.material_index = s.ix(alt(i, k) or m) if alt else ia; F.append(f)
        bmesh.ops.recalc_face_normals(b, faces=F); mid = V3((0, 0, st[len(st)//2][1])); out = sum((1 if f.normal.dot(V3((0, f.calc_center_median().y, f.calc_center_median().z-mid.z))) > 0 else -1) for f in F)
        if out < 0: bmesh.ops.reverse_faces(b, faces=F)
        g = bmesh.ops.solidify(b, geom=F, thickness=thick); new = set(b.faces)-set(F)
        for f in new: f.material_index = ii
        bmesh.ops.inset_individual(b, faces=F, thickness=inset, depth=-deep, use_even_offset=True); s.add(b, None, smooth=True)
        for i in ribs or ():
            x, z, w, h = st[i][:4]; s.tube('dark', [(x, p[0]*w*.93, z+p[1]*h*.93) for p in prof], .16, 4, True)
    def done(s, cut=None, sharp=35):
        if cut is not None: bmesh.ops.bisect_plane(s.bm, geom=s.bm.verts[:]+s.bm.edges[:]+s.bm.faces[:], plane_co=(0, 0, cut), plane_no=(0, 0, -1), clear_outer=True)
        bmesh.ops.triangulate(s.bm, faces=s.bm.faces[:]); s.bm.to_mesh(s.me); s.me.uv_layers.new(name='uv'); s.me.set_sharp_from_angle(angle=math.radians(sharp)); o = bpy.data.objects.new(s.name, s.me); scn.collection.objects.link(o); OBS.append(o); print('RES', s.name, len(s.me.polygons), 'tris, reach', [round(max(abs(v.co[i]) for v in s.me.vertices), 1) for i in range(3)], flush=True); return o
def rotm(r): return M4.Rotation(math.radians(r[2]), 4, 'Z') @ M4.Rotation(math.radians(r[1]), 4, 'Y') @ M4.Rotation(math.radians(r[0]), 4, 'X')
OBS = []; HATCH = {}
OCT = [(1, -.45), (1, .4), (.62, 1), (-.62, 1), (-1, .4), (-1, -.45), (-.6, -1), (.6, -1)]
def nozzle(m, at, d, R, L, n=20, dent=0):
    m.turn([(-.3*L, 0, 'dark'), (-.3*L, .55*R, 'dark'), (-.05*L, .55*R, 'steel'), (0, .42*R, 'steel'), (.12*L, .5*R, 'steel'), (.45*L, .82*R, 'steel'), (.92*L, R, 'stripe'), (L, 1.03*R, 'dark'), (L, .95*R, 'in'), (.45*L, .74*R, 'in'), (.1*L, .36*R, 'in'), (.1*L, 0, 'in')], at, d, n)
def nacelle(m, at, d, R, L):
    m.turn([(0, 0, 'dark'), (0, .5*R, 'steel'), (.12*L, .86*R, 'hull'), (.2*L, .86*R, 'dark'), (.215*L, R, 'hull'), (.52*L, R, 'stripe'), (.58*L, R, 'hull'), (.8*L, R, 'dark'), (.82*L, .88*R, 'steel'), (.9*L, .7*R, 'dark'), (.95*L, .6*R, 'dark')], at, d, 12); nozzle(m, V3(at)+V3(d).normalized()*L*.95, d, .8*R, .42*L)
def locker(m, c, rz=0, s=1.):
    """what you search: a stout strongbox with a lamp"""
    T = m.T; m.T = T @ M4.Translation(V3(c)) @ rotm((0, 0, rz)) @ M4.Scale(s, 4)
    m.box('steel', (0, 0, .55), (1.7, 1.05, 1.1), .09); m.box('stripe', (0, .5, .62), (1.3, .12, .74), .04); m.box('dark', (0, .56, .62), (1.05, .06, .5), .03); [m.box('dark', (x, 0, .55), (.16, 1.15, 1.2), .04) for x in (-.62, .62)]
    m.turn([(0, .16, 'dark'), (.06, .16, 'dark'), (.06, .11, 'lamp'), (.14, .09, 'lamp'), (.17, 0, 'lamp')], (0, 0, 1.1), (0, 0, 1), 14); m.T = T
def plates(m, n, r0, r1, seed):
    """torn hull plates stuck in the ground round it"""
    r = random.Random(seed)
    for i in range(n): a = TAU*(i+r.random()*.7)/n; R = r0+(r1-r0)*r.random(); w = .8+1.4*r.random(); m.box('hull' if i % 3 else 'steel', (math.cos(a)*R, math.sin(a)*R, .1+.25*r.random()), (w, .14, 1.+1.5*r.random()), .04, (r.uniform(-60, 60), r.uniform(-25, 25), r.uniform(0, 180)))
if SET == 'wreck':
    # A: a hull that slid in on its belly and broke in two; the front half lies here, torn open behind
    m = Model('wrA'); r = random.Random(4); m.T = M4.Translation((0, 0, 1.35)) @ rotm((9, 3.5, 0)); J = [[r.uniform(-1.9, .5) for _ in OCT]]
    st = [(-7.2, 0, 4., 3.0, J[0]), (-5.2, 0, 4., 3.0), (-2.6, 0, 4.05, 3.05), (0, 0, 4.05, 3.05), (2.6, 0, 4., 3.), (5.2, -.15, 3.7, 2.75), (8.2, -.6, 2.8, 1.95), (10.6, -1.05, 1.7, 1.1), (11.2, -1.1, 1.0, .6)]
    miss = {(0, 2), (0, 1), (1, 2), (2, 3), (0, 5), (3, 1)}; m.hull(st, OCT, 'hull', lambda i, k: (i, k) in miss, alt=lambda i, k: 'stripe' if i == 4 and k in (0, 1, 3, 4) else 'steel' if k == 6 or (i*7+k*3) % 11 == 0 else None, ribs=(1, 2, 3, 4)); m.box('dark', (11.3, 0, -1.1), (.5, 1.9, 1.1), .12)
    m.box('in', (-2, 0, -2.15), (10.5, 5.2, .22), .03); [m.box('dark', (x, 0, -1.98), (.25, 5.3, .16), .03) for x in (-6, -4, -2, 0)]
    for y in (-1.15, 0, 1.15): m.box('dark', (6.75, y, 2.0), (2.3, .98, .3), .07, (0, 15, 0)); m.box('glass', (6.8, y, 2.13), (1.8, .72, .2), .03, (0, 15, 0))
    m.box('steel', (-1.2, 0, 3.15), (6.6, 1.5, .5), .16); m.box('dark', (1.1, 0, 3.55), (1.5, 1.1, .6), .12)
    for s in (-1, 1): m.box('steel', (-1.2, s*4.5, .7), (3.2, 1.5, 1.0), .16); m.box('dark', (-1.2, s*5.1, .7), (1.8, .5, 1.3), .1); m.box('steel', (3.6, s*3.95, -.9), (2.4, .5, .9), .1)
    nacelle(m, (1.4, 6.35, .7), (-1, 0, .02), 1.45, 4.3)
    for k, (y, z) in enumerate(((-2.6, 1.6), (1.4, 2.3), (2.9, .2), (-3.2, -.6))): m.tube('dark', [(-6.2, y, z), (-7.3, y*1.03, z-.15), (-8.0, y*1.05, z-.9), (-8.2, y*1.1, z-1.7)], .075, 6)
    locker(m, (-4.7, .2, -2.03), 90)
    m.T = M4.Translation((-3.5, -8.2, .55)) @ rotm((0, 0, 24)); nacelle(m, (2.2, 0, .1), (-1, 0, -.09), 1.4, 4.1)
    m.T = M4.Identity(4); m.tube('steel', [(3.2, -4.2, -.3), (3.6, -5.2, 1.6)], .2, 8); m.box('dark', (3.7, -5.4, 1.9), (1.3, .9, .3), .08, (60, 10, 20)); plates(m, 11, 6.5, 10.5, 2); HATCH['wrA'] = [-5.3, .2, 1.4]; m.done(-.7)
    # B: a tail that came down end first and still stands, its engines to the sky
    m = Model('wrB'); r = random.Random(9); m.T = M4.Translation((0, 0, -1.9)) @ rotm((10, -76, 0)); J = [r.uniform(-.4, 1.6) for _ in OCT]
    st = [(-1, 0, 3.0, 2.5), (1.8, 0, 3.4, 2.8), (4.4, 0, 3.5, 2.9), (7.0, 0, 3.5, 2.9), (9.6, 0, 3.3, 2.75), (11.4, 0, 2.7, 2.2)]
    miss = {(0, 2), (1, 2), (2, 3), (1, 1), (3, 5)}; m.hull(st, OCT, 'hull', lambda i, k: (i, k) in miss, alt=lambda i, k: 'stripe' if i == 3 and k not in (2, 6) else 'steel' if (i*5+k*3) % 9 == 0 else None, ribs=(1, 2, 3)); m.box('dark', (11.3, 0, 0), (.7, 4.8, 3.9), .3)
    for y, z in ((-1.5, -.9), (1.5, -.9), (0, 1.15)): nozzle(m, (11.6, y, z), (1, 0, 0), 1.25, 2.5)
    for s in (-1, 1): m.box('hull', (8.2, s*4.9, -.3), (3.6, 3.4, .42), .12, (s*8, 0, s*14)); m.box('stripe', (8.0, s*6.7, -.05), (3.0, .5, .75), .12, (s*8, 0, s*14))
    m.box('steel', (6.8, 0, 3.3), (5.6, 1.2, .9), .2); m.box('hull', (9.0, 0, 4.6), (2.6, .4, 2.6), .12, (0, 24, 0))
    m.T = M4.Identity(4); locker(m, (-3.9, -1.5, -.12), 100); [m.tube('dark', [(-1.9, y, 4.2), (-2.9, y*1.2, 3.2), (-3.1, y*1.3, 1.6)], .08, 6) for y in (-.9, .6)]; plates(m, 12, 4.8, 8.2, 5); HATCH['wrB'] = [-3.9, -1.5, .9]; m.done(-.7)
elif SET == 'post':
    # an outpost: a bunker of cast blocks, armoured corners, a round strong door; its mast has come down over it
    m = Model('poA'); m.box('conc', (0, 0, 1.9), (10.5, 8, 4.6), .35, None, (.84, .82)); m.box('conc', (0, 0, 4.35), (8, 5.8, .55), .14); m.box('steel', (0, 0, 4.7), (7.2, 5, .3), .08)
    for x in (-1, 1):
        for y in (-1, 1): m.box('steel', (x*4.75, y*3.5, 1.8), (1.7, 1.6, 4.9), .2, (y*7, -x*6, 0), (.75, .75)); m.box('dark', (x*4.95, y*3.7, .1), (2.1, 2.0, 1.0), .15)
    for x in (-3.3, 3.3): m.box('conc', (x, 4.1, 1.5), (1.2, 1.6, 3.9), .18, (12, 0, 0), (.9, .5)); m.box('conc', (x, -4.1, 1.5), (1.2, 1.6, 3.9), .18, (-12, 0, 0), (.9, .5))
    m.box('steel', (0, 3.85, 1.75), (4.3, 1.1, 3.9), .2, (8, 0, 0)); C = (0, 4.25, 1.65); m.turn([(0, 1.7, 'dark'), (.28, 1.7, 'dark'), (.28, 1.5, 'steel'), (.12, 1.42, 'dark'), (.12, 1.3, 'hull'), (.34, 1.2, 'hull'), (.34, .8, 'stripe'), (.4, .74, 'stripe'), (.4, .5, 'dark'), (.55, .42, 'steel'), (.62, .2, 'steel'), (.62, 0, 'steel')], C, (0, 1, .1), 28)
    for k in range(6): a = k/6*TAU+.3; m.box('dark', (math.cos(a)*1.0, 4.68-math.sin(a)*.1, 1.7+math.sin(a)*1.0), (.75, .2, .2), .05, (0, -math.degrees(a), 0))
    m.box('dark', (0, 4.35, 3.78), (1.1, .5, .4), .08); m.turn([(0, .17, 'dark'), (.08, .17, 'dark'), (.08, .13, 'lamp'), (.18, .1, 'lamp'), (.21, 0, 'lamp')], (0, 4.6, 3.78), (0, 1, 0), 14)
    # roof: stump of the mast, vents, a torn corner with its rods showing
    m.turn([(0, 1.3, 'dark'), (.4, 1.3, 'steel'), (.5, 1., 'steel'), (.9, .9, 'steel'), (.95, .55, 'dark'), (.95, 0, 'dark')], (-1.6, -.4, 4.8), (0, 0, 1), 16); [m.box('dark', (2.2, y, 5.1), (1.7, .9, .7), .1) for y in (-1.3, .1)]; m.turn([(0, .5, 'steel'), (1.3, .5, 'steel'), (1.35, .62, 'dark'), (1.6, .62, 'dark'), (1.6, 0, 'dark')], (2.6, 1.6, 4.7), (.1, 0, 1), 12)
    # the mast: four rails and their braces, broken off its stump, lying over the roof's edge down to the soil
    a, b = V3((-1.3, -.9, 5.6)), V3((-3.6, -12.6, .35)); d = (b-a).normalized(); s1 = d.cross(V3((0, 0, 1))).normalized(); s2 = s1.cross(d); n = 9; L = (b-a).length; w = lambda t: .72-.3*t
    P = lambda i, k: a+d*L*i/n+(s1*(1, 1, -1, -1)[k % 4]+s2*(1, -1, -1, 1)[k % 4])*w(i/n)-V3((0, 0, .5*math.sin(math.pi*i/n)))
    for k in range(4): m.tube('steel', [P(i, k) for i in range(n+1)], .1, 5)
    for i in range(n+1):
        for k in range(4):
            m.tube('steel', [P(i, k), P(i, k+1)], .055, 4)
            if i < n: m.tube('dark', [P(i, k), P(i+1, k+1)] if (i+k) % 2 else [P(i, k+1), P(i+1, k)], .045, 4)
    # its dish, face up on the ground beside, a bite out of it
    c = b+V3((.9, -1.6, .35)); dv = V3((.45, -.25, .85)); bite = lambda k: not .08 < k < .24
    m.turn([(0, .35, 'dark'), (.05, .5, 'steel'), (.35, 1.6, 'hull'), (.75, 2.5, 'stripe'), (.95, 2.8, 'dark'), (1.0, 2.8, 'hull'), (.8, 2.45, 'hull'), (.42, 1.55, 'hull'), (.13, .45, 'dark'), (.13, 0, 'dark')], c, dv, 24, 0, bite); m.tube('steel', [c, c+dv.normalized()*2.1], .08, 6); m.turn([(0, .16, 'dark'), (.4, .26, 'steel'), (.5, 0, 'dark')], c+dv.normalized()*1.9, dv, 10); m.box('dark', tuple(c-dv*.3), (1.1, 1.1, .8), .1, (20, 25, 10))
    # what is left of a wall round it, fallen blocks
    r = random.Random(3)
    for i, (x, y, rz, h) in enumerate(((7.6, 3.4, 82, 2.1), (7.9, -.4, 95, 1.3), (6.4, 6.9, 30, 1.7), (-7.4, 4.4, 98, 2.3), (-7.8, .6, 86, .9), (4.4, -7.0, 6, 1.6), (8.0, -4.2, 70, .7))): m.box('conc', (x, y, h/2-.35), (3.0, .9, h+.7), .14, (r.uniform(-9, 9), r.uniform(-7, 7), rz), (.96, .6)); m.box('steel', (x, y, h-.02), (1.1, .5, .3), .06, (0, 0, rz))
    for i in range(12): a = r.uniform(0, TAU); R = r.uniform(6.4, 9.4); z = r.uniform(.5, 1.1); m.box('conc', (math.cos(a)*R, math.sin(a)*R, z*.15), (z*1.3, z, z*.8), .1, [r.uniform(-30, 30) for _ in 'xyz'])
    for i in range(7): x = 3.2+i*.28; m.tube('dark', [(x, -3.05, 4.3), (x+r.uniform(-.1, .1), -3.35, 4.9), (x+r.uniform(-.2, .2), -3.75+r.uniform(-.2, .2), 5.2+r.uniform(-.2, .3))], .04, 4)
    HATCH['poA'] = [0, 4.9, 1.7]; m.done(-.7)
    def pod(m):
        """a supply pod that came down on its corner"""
        m.box('hull', (0, 0, 1.15), (3.7, 2.2, 2.0), .28); [m.box('steel', (x, 0, 1.15), (.34, 2.36, 2.16), .1) for x in (-1.25, 0, 1.25)]; [m.box('dark', (0, y, .08), (4.0, .32, .3), .08) for y in (-.8, .8)]
        for x in (-1, 1):
            for y in (-1, 1): m.box('stripe', (x*1.7, y*.95, 1.15), (.5, .5, 2.2), .1)
        m.box('dark', (0, 1.1, 1.2), (.95, .2, 1.3), .06); m.box('steel', (0, 1.2, 1.2), (.7, .12, 1.0), .05); m.box('steel', (0, 0, 2.2), (1.4, 1.2, .22), .08); m.ring('steel', (0, 0, 2.3), (0, 1, 0), .32, .07, 14, 6, .5)
        m.turn([(0, .13, 'dark'), (.06, .13, 'dark'), (.06, .1, 'lamp'), (.13, .08, 'lamp'), (.15, 0, 'lamp')], (0, 1.19, 1.85), (0, 1, 0), 12)
        for x, y, rz in ((-2.6, 1.7, 30), (2.4, -1.9, 70)): m.box('hull', (x, y, .12), (1.3, .9, .1), .03, (14, -9, rz))
    m = Model('podA'); m.T = M4.Translation((0, 0, -.32)) @ rotm((7, -9, 0)); pod(m); HATCH['podA'] = [0, 1.45, 1.2]; m.done(-.45)
elif SET == 'relic':
    # everything small is built in decimetres and brought to size at the end
    def small(name, fn, k=.1): m = Model(name); m.T = M4.Scale(k, 4); fn(m); o = m.done(); return o
    def coil(m):    # ship: the drive coil, a wound ring in four clamps on a cradle
        m.ring('dark', (0, 0, 2.6), (0, 1, 0), 1.75, .5, 36, 10); [m.ring('copper', (0, y, 2.6), (0, 1, 0), 1.78, .56-.1*abs(y)*2, 36, 8) for y in (-.32, 0, .32)]
        for k in range(4): a = math.radians(45+90*k); m.box('steel', (math.cos(a)*1.78, 0, 2.6+math.sin(a)*1.78), (.75, 1.75, 1.35), .1, (0, 90-math.degrees(a), 0)); m.box('orange', (math.cos(a)*2.35, 0, 2.6+math.sin(a)*2.35), (.4, 1.1, .2), .05, (0, 90-math.degrees(a), 0))
        m.box('dark', (0, 0, .25), (3.6, 2.0, .5), .12); [m.box('steel', (x, 0, .7), (.5, 1.6, .9), .1) for x in (-1.2, 1.2)]
    def nav(m):     # ship: the navigation core, a ball in two rings that turn in each other
        m.turn([(-1.15, 0, 'dark'), (-1.05, .45, 'dark'), (-.8, .82, 'white'), (-.4, 1.08, 'white'), (-.12, 1.15, 'glass'), (.12, 1.15, 'white'), (.4, 1.08, 'white'), (.8, .82, 'dark'), (1.05, .45, 'dark'), (1.15, 0, 'dark')], (0, 0, 2.45), (.35, .2, 1), 24)
        m.ring('steel', (0, 0, 2.45), (.8, 0, .55), 1.45, .15, 32, 8); m.ring('brass', (0, 0, 2.45), (0, 1, 0), 1.85, .19, 36, 8); [m.turn([(-.2, .26, 'steel'), (.32, .26, 'steel'), (.32, 0, 'dark')], (s*1.75, 0, 2.45), (s, 0, 0), 12) for s in (-1, 1)]
        [m.box('steel', (s*2.05, 0, 1.4), (.42, .9, 2.5), .1) for s in (-1, 1)]; m.box('dark', (0, 0, .25), (4.6, 2.6, .5), .14); m.box('blue', (0, 1.32, .27), (2.4, .12, .24), .04); m.turn([(0, .2, 'dark'), (.1, .15, 'lamp'), (.2, 0, 'lamp')], (1.5, .7, .5), (0, 0, 1), 10)
    def noz(m):     # ship: a thrust nozzle on its turning ring
        nozzle(m, (0, 0, 3.6), (0, 0, -1), 1.75, 3.5, 28); m.ring('steel', (0, 0, 3.0), (0, 0, 1), 1.35, .2, 28, 8); m.ring('orange', (0, 0, .75), (0, 0, 1), 1.7, .1, 28, 6)
        for k in range(3): a = k/3*TAU; c = V3((math.cos(a), math.sin(a), 0)); m.tube('dark', [c*1.5+V3((0, 0, 3.0)), c*1.75+V3((0, 0, 2.0))], .2, 10); m.tube('brass', [c*1.75+V3((0, 0, 2.0)), c*1.72+V3((0, 0, 1.15))], .11, 8); m.box('steel', tuple(c*1.72+V3((0, 0, 1.05))), (.5, .5, .4), .08, (0, 0, math.degrees(a)))
        m.turn([(0, .75, 'steel'), (.5, .75, 'steel'), (.55, .5, 'dark'), (.85, .5, 'brass'), (.9, .3, 'dark'), (.9, 0, 'dark')], (0, 0, 4.4), (0, 0, 1), 20)
    def drill(m):   # artifact: a governor, three weights swung out from a spindle over toothed wheels
        m.turn([(0, 1.7, 'dark'), (.4, 1.7, 'orange'), (.55, 1.5, 'steel'), (.9, .5, 'steel'), (1.1, .42, 'steel'), (3.9, .3, 'brass'), (4.0, .5, 'brass'), (4.4, .5, 'dark'), (4.5, 0, 'dark')], (0, 0, 0), (0, 0, 1), 24)
        for k in range(18): a = k/18*TAU; m.box('steel', (math.cos(a)*1.62, math.sin(a)*1.62, .72), (.34, .26, .34), .05, (0, 0, math.degrees(a)))
        for k in range(3): a = k/3*TAU+.4; c = V3((math.cos(a), math.sin(a), 0)); m.tube('steel', [c*.4+V3((0, 0, 3.8)), c*1.45+V3((0, 0, 2.6))], .11, 8); m.tube('steel', [c*.45+V3((0, 0, 1.4)), c*1.45+V3((0, 0, 2.6))], .09, 8); m.turn([(-.5, 0, 'brass'), (-.42, .3, 'brass'), (0, .52, 'brass'), (.42, .3, 'brass'), (.5, 0, 'brass')], c*1.5+V3((0, 0, 2.6)), (0, 0, 1), 14)
    def sight(m):   # artifact: a rangefinder, one long bar with an eye at each end
        m.turn([(-2.6, 0, 'dark'), (-2.6, .5, 'red'), (-1.7, .5, 'steel'), (-1.6, .38, 'steel'), (1.6, .38, 'steel'), (1.7, .5, 'red'), (2.6, .5, 'dark'), (2.6, 0, 'dark')], (0, 0, 2.5), (1, 0, 0), 16)
        for s in (-1, 1): m.turn([(0, .62, 'steel'), (.75, .62, 'steel'), (.85, .72, 'dark'), (1.05, .72, 'dark'), (1.05, .56, 'dark'), (.8, .54, 'glass'), (.88, .3, 'glass'), (.9, 0, 'glass')], (s*2.1, 0, 2.5), (0, 1, 0), 20)
        m.turn([(0, .34, 'dark'), (.7, .34, 'steel'), (.75, .46, 'dark'), (1.0, .46, 'dark'), (1.0, 0, 'glass')], (0, -.2, 2.5), (0, -1, .15), 14); m.turn([(0, 1.1, 'dark'), (.3, 1.1, 'steel'), (.45, .5, 'steel'), (2.2, .4, 'steel')], (0, 0, 0), (0, 0, 1), 16); m.box('steel', (0, 0, 3.0), (1.2, .5, .3), .08)
    def torch(m):   # artifact: a welding head with three tips round a drum of wire
        m.turn([(-.9, 0, 'dark'), (-.9, 1.3, 'dark'), (-.7, 1.35, 'yellow'), (-.55, 1.35, 'dark'), (-.5, .95, 'copper'), (.5, .95, 'copper'), (.55, 1.35, 'yellow'), (.7, 1.35, 'dark'), (.9, 1.3, 'dark'), (.9, 0, 'dark')], (-.9, 0, 1.6), (0, 1, 0), 22); m.box('steel', (.6, 0, 1.6), (1.5, 1.5, 1.6), .15); m.box('dark', (-.6, 0, .15), (2.8, 1.9, .3), .08)
        for k in range(3): a = k/3*TAU+TAU/4; c = V3((0, math.cos(a), math.sin(a)))*.42; m.turn([(0, .24, 'steel'), (.8, .24, 'brass'), (1.2, .15, 'brass'), (1.7, .06, 'copper'), (1.75, 0, 'copper')], V3((1.3, 0, 1.6))+c, V3((1, 0, 0))-c*.12, 12)
        m.tube('dark', [(.4, .5, 2.4), (.2, .4, 3.1), (-.5, .1, 3.3), (-1.0, 0, 2.9)], .13, 8)
    def dyn(m):     # artifact: a rotor with its windings bare
        m.turn([(-2.6, 0, 'steel'), (-2.6, .3, 'steel'), (-1.7, .3, 'dark'), (-1.65, 1.2, 'steel'), (-1.4, 1.2, 'dark'), (-1.4, .9, 'dark'), (1.4, .9, 'dark'), (1.4, 1.2, 'steel'), (1.65, 1.2, 'dark'), (1.7, .3, 'brass'), (2.2, .3, 'brass'), (2.25, .22, 'steel'), (2.7, .22, 'steel'), (2.7, 0, 'steel')], (0, 0, 1.7), (1, 0, 0), 20)
        for k in range(8): a = k/8*TAU; m.box('copper' if k % 2 else 'yellow', (0, math.cos(a)*1.02, 1.7+math.sin(a)*1.02), (2.7, .46, .5), .14, (math.degrees(a)-90, 0, 0))
        [m.box('steel', (x, 0, .75), (.35, 1.4, 1.5), .1) for x in (-2.1, 2.45)]; m.box('dark', (.15, 0, .12), (5.4, 1.9, .24), .06)
    def lens(m):    # artifact: a survey glass over a round table
        m.turn([(0, 1.9, 'dark'), (.25, 1.9, 'steel'), (.3, 1.7, 'white'), (.36, 1.2, 'steel'), (.42, .5, 'dark'), (.6, .4, 'brass'), (.62, 0, 'brass')], (0, 0, 0), (0, 0, 1), 28); m.ring('green', (0, 0, .3), (0, 0, 1), 1.55, .07, 32, 6)
        for k in range(3): a = k/3*TAU+.5; m.tube('steel', [(math.cos(a)*1.7, math.sin(a)*1.7, .2), (math.cos(a)*1.45, math.sin(a)*1.45, 1.6), (math.cos(a)*1.05, math.sin(a)*1.05, 2.9)], .12, 8)
        m.turn([(-.35, 1.2, 'dark'), (.35, 1.2, 'brass'), (.4, 1.05, 'brass'), (.2, 1.0, 'glass'), (.34, .55, 'glass'), (.4, 0, 'glass')], (0, 0, 2.9), (0, 0, 1), 26); m.turn([(0, 1.18, 'dark'), (.02, .9, 'glass'), (.12, 0, 'glass')], (0, 0, 2.55), (0, 0, -1), 26)
    def fly(m):     # artifact: a spring flywheel in its yoke
        m.turn([(-.45, 0, 'dark'), (-.45, .4, 'steel'), (-.25, .5, 'dark'), (-.2, 1.35, 'steel'), (-.4, 1.4, 'steel'), (-.4, 1.95, 'blue'), (.4, 1.95, 'steel'), (.4, 1.4, 'steel'), (.2, 1.35, 'dark'), (.25, .5, 'steel'), (.45, .4, 'dark'), (.45, 0, 'dark')], (0, 0, 2.3), (0, 1, 0), 30)
        m.tube('brass', [(math.cos(t*.42)*(.5+t*.026), -.38, 2.3+math.sin(t*.42)*(.5+t*.026)) for t in range(32)], .07, 6); [m.box('steel', (0, s*.85, 1.35), (.7, .22, 2.6), .08) for s in (-1, 1)]; m.turn([(-1.05, 0, 'dark'), (-1.05, .22, 'brass'), (1.05, .22, 'dark'), (1.05, 0, 'dark')], (0, 0, 2.3), (0, 1, 0), 14); m.box('dark', (0, 0, .15), (2.6, 2.4, .3), .1)
    for k, f in (('shcoil', coil), ('shnav', nav), ('shnoz', noz), ('ardrill', drill), ('argun', sight), ('arweld', torch), ('arpow', dyn), ('armap', lens), ('arrun', fly)): small(k, f)
if SET in ('wreck2', 'post2'): exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'more.py'), encoding='utf8').read()); [f() for f in ((wrC, wrD) if SET == 'wreck2' else (poB, poC, podB, podC))]
import json; json.dump(HATCH, open(D+'bake/hatch.json', 'w'))
def light():
    scn.render.engine = 'CYCLES'; scn.cycles.samples = 24; scn.cycles.use_denoising = False; scn.world = bpy.data.worlds.new('look'); scn.world.use_nodes = True; scn.world.node_tree.nodes['Background'].inputs[0].default_value = (.42, .46, .58, 1); scn.world.node_tree.nodes['Background'].inputs[1].default_value = .8
    s = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy = 3.2; s.data.color = (1, .9, .78); s.data.angle = .02; s.rotation_euler = (math.radians(52), 0, math.radians(130)); scn.collection.objects.link(s); scn.view_settings.view_transform = 'AgX'
def shot(path, at, dist, h, az, w=900, hh=560, lens=38):
    c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); scn.collection.objects.link(c); c.data.lens = lens; c.data.clip_end = 500; at = V3(at); c.location = at+V3((math.cos(math.radians(az))*dist, math.sin(math.radians(az))*dist, h)); c.rotation_euler = (at-c.location).to_track_quat('-Z', 'Y').to_euler(); scn.camera = c; scn.render.resolution_x = w; scn.render.resolution_y = hh; scn.render.filepath = path; bpy.ops.render.render(write_still=True)
if LOOK == 'icons':   # the small things as they lie in the backpack, the big ones from straight above for the map
    light(); os.makedirs(D+'icons', exist_ok=True); scn.render.film_transparent = True; scn.cycles.samples = 64; scn.world.node_tree.nodes['Background'].inputs[1].default_value = 1.5
    for o in OBS:
        for x in OBS: x.hide_render = x is not o
        P = [o.matrix_world @ v.co for v in o.data.vertices]; lo = V3([min(p[i] for p in P) for i in range(3)]); hi = V3([max(p[i] for p in P) for i in range(3)]); c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); scn.collection.objects.link(c); c.data.type = 'ORTHO'; scn.camera = c; mid = (lo+hi)/2; R = (hi-lo).length
        d = V3((0, -.001, 1)) if BIG else V3((-.45, -1, .55)).normalized(); c.location = mid+d*(R+1); c.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); m3 = c.rotation_euler.to_matrix(); u = [m3.col[0].dot(p-mid) for p in P]; v = [m3.col[1].dot(p-mid) for p in P]
        c.location += m3.col[0]*(max(u)+min(u))/2+m3.col[1]*(max(v)+min(v))/2; c.data.ortho_scale = max(max(u)-min(u), max(v)-min(v))*1.06; c.data.clip_end = 500; scn.render.resolution_x = scn.render.resolution_y = 256; scn.render.filepath = D+f'icons/{o.name}.png'; bpy.ops.render.render(write_still=True)
    sys.exit()
if LOOK:
    light()
    if BIG:
        bpy.ops.mesh.primitive_plane_add(size=400); g = bpy.context.object; gm = bpy.data.materials.new('g'); gm.use_nodes = True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.12, .095, .075, 1); gm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1; g.data.materials.append(gm)
        for o in OBS:
            for x in OBS: x.hide_render = x is not o
            for i, az in enumerate((205, 60) if o.name[0] == 'w' else (62, 250)): shot(D+f'look_{o.name}{i}.png', (0, 0, {'wrB': 6, 'podA': 1}.get(o.name, 2.5)), 9 if o.name == 'podA' else 26, 5, az)
    else:
        for i, o in enumerate(OBS): o.location = ((i % 5)*.62, -(i//5)*.7, 0)
        shot(D+'look_items.png', (1.24, -.3, .15), 3.4, 1.7, 270, 1300, 700, 45)
    sys.exit()
# ---- picture layout: big faces get their share, one picture for the whole set ----
bpy.ops.object.select_all(action='DESELECT')
for o in OBS: o.select_set(True)
bpy.context.view_layer.objects.active = OBS[0]; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0, area_weight=.3); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale()
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, margin=.0015, margin_method='FRACTION'); bpy.ops.object.mode_set(mode='OBJECT')
out = {}
for o in OBS:
    me = o.data; cn = me.corner_normals; uv = me.uv_layers['uv'].data; me.calc_loop_triangles(); lamp = me.materials.find('lamp'); out[o.name] = np.array([(*me.vertices[me.loops[l].vertex_index].co, *cn[l].vector, *uv[l].uv, t.material_index == lamp) for t in me.loop_triangles for l in t.loops], np.float32)
np.savez(D+'bake/meshes.npz', **out)
# ---- bake. Each model on its own, so that they don't shade each other; the big ones stand on ground ----
scn.render.engine = 'CYCLES'; scn.cycles.use_denoising = False
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices(); [setattr(d, 'use', d.type == 'OPTIX') for d in pr.devices]; scn.cycles.device = 'GPU'
except Exception: scn.cycles.device = 'CPU'
scn.world = bpy.data.worlds.new('w'); scn.world.light_settings.distance = 2.5 if BIG else .12
if BIG: bpy.ops.mesh.primitive_plane_add(size=200); G = bpy.context.object; G.data.materials.append(M['conc']); G.select_set(False)   # still selected, it would be baked over the whole picture
def bake(nm, ty, spp):
    im = bpy.data.images.new(nm, RES, RES, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'
    for m in M.values(): n = m.node_tree.nodes.get('BAKE') or m.node_tree.nodes.new('ShaderNodeTexImage'); n.name = 'BAKE'; n.image = im; m.node_tree.nodes.active = n
    scn.cycles.samples = spp
    for i, o in enumerate(OBS):
        for x in OBS: x.select_set(x is o); x.hide_render = x is not o
        bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type=ty, margin=5, use_clear=False)
    Q = np.empty(RES*RES*4, np.float32); im.pixels.foreach_get(Q); Q = Q.reshape(RES, RES, 4)[..., :3].copy(); np.save(D+'bake/'+nm+'.npy', Q); print('RES baked', nm, flush=True); return Q
R = {'normal': bake('normal', 'NORMAL', 16), 'ao': bake('ao', 'AO', 128)}
for what, sk in (('col', 'Base Color'), ('rough', 'Roughness'), ('metal', 'Metallic')):
    for m in M.values():
        nt = m.node_tree; o = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); e = nt.nodes.get('EM') or nt.nodes.new('ShaderNodeEmission'); e.name = 'EM'
        for l in list(e.inputs[0].links): nt.links.remove(l)
        nt.links.new(nt.nodes['Principled BSDF'].inputs[sk].links[0].from_socket, e.inputs[0]); nt.links.new(e.outputs[0], o.inputs[0])
    R[what] = bake(what, 'EMIT', 8)
g = R['normal']; dx = np.abs(np.roll(g, 1, 1)-g).sum(2)+np.abs(np.roll(g, 1, 0)-g).sum(2); R['edge'] = np.repeat(np.clip((dx-.14)*1.5, 0, 1)[..., None], 3, 2)*(R['ao']**2)
sr = lambda c: np.where(c <= .0031308, c*12.92, 1.055*np.maximum(c, 1e-6)**(1/2.4)-.055); scn.view_settings.view_transform = 'Raw'
for k in ('col', 'ao', 'edge', 'rough'):
    X = np.clip(sr(np.clip(R[k], 0, 1)) if k == 'col' else R[k], 0, 1).astype(np.float32); im = bpy.data.images.new('x', RES, RES, alpha=False); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(np.concatenate([X, np.ones((RES, RES, 1), np.float32)], 2).ravel()); im.filepath_raw = D+f'ps/in_{k}.png'; im.file_format = 'PNG'; im.save()
for m in M.values(): nt = m.node_tree; nt.links.new(nt.nodes['Principled BSDF'].outputs[0], next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])
bpy.ops.wm.save_as_mainfile(filepath=D+SET+'.blend', compress=True); print('RES done', flush=True)
