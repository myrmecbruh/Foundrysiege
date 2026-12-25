"""Looks to choose from for the picker page: ship, outpost, pod, each A (in the game), B, C. Pictures only.
blender -b --factory-startup -P looks.py -- OUTDIR SET 0 look B|C|A     (python looks.py -- ... with pip's bpy)   -> OUTDIR/SET/look_<name>_front.png, _back.png"""
import os, sys, math
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ruins.py'); SRC = open(P, encoding='utf8').read(); WHICH = sys.argv[-1]
HEAD, REST = SRC.split("if SET == 'wreck':", 1); LIGHT = REST.split('def light():', 1)[1].split("if LOOK == 'icons'")[0]
if WHICH == 'A': exec(SRC.split("import json; json.dump")[0])
else: exec(HEAD)
exec('def light():'+LIGHT)
up = V3((0, 0, 1))
def pol(a, r, z=0): return V3((math.cos(a)*r, math.sin(a)*r, z))
def shipB():    # a hauler: an open lattice spine, its drums still clamped to it, the engine block torn round and lying at the end
    m = Model('shipB'); m.T = M4.Translation((0, 0, 1.9)) @ rotm((6, 4, 0)); X = [-10+2.5*i for i in range(9)]; q = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    for y, z in q: m.tube('hull', [(x, y*1.05, z*1.05) for x in X], .17, 6)
    for i, x in enumerate(X):
        for k in range(4): a, b = q[k], q[(k+1) % 4]; m.tube('steel', [(x, a[0]*1.05, a[1]*1.05), (x, b[0]*1.05, b[1]*1.05)], .12, 6); (i < 8 and (i+k) % 5) and m.tube('dark', [(x, a[0]*1.05, a[1]*1.05), (X[i+1], b[0]*1.05, b[1]*1.05)], .08, 6)
    m.tube('steel', [(-10, 0, .2), (10, 0, .2)], .3, 10)
    for i, (x, s) in enumerate(((-6.2, 1), (-6.2, -1), (-1.2, 1), (-1.2, -1), (3.8, 1))):
        c = V3((x, s*2.75, .15)); m.turn([(-2.2, 0, 'dark'), (-2.2, .9, 'dark'), (-1.95, 1.5, 'hull'), (-1.2, 1.5, 'dark'), (-1.15, 1.58, 'stripe'), (-.8, 1.58, 'dark'), (-.75, 1.5, 'hull'), (.75, 1.5, 'dark'), (.8, 1.58, 'stripe'), (1.15, 1.58, 'dark'), (1.2, 1.5, 'hull'), (1.95, 1.5, 'hull'), (2.2, .9, 'dark'), (2.2, 0, 'dark')], c, (1, 0, 0), 18); [m.box('steel', (x+d, s*1.35, .1), (.35, .8, 1.5), .06) for d in (-1, 1)]
    for s in (-1, 1): m.hull([(9.6, 0, 1.7, 1.6), (11.2, 0, 2.3, 2.0), (13.2, -.1, 2.0, 1.7), (14.4, -.4, 1.1, .9)], OCT, 'hull', alt=lambda i, k: 'stripe' if i == 1 and k in (1, 3) else None) if s == 1 else None
    m.box('glass', (13.5, 0, .95), (1.2, 1.6, .25), .05, (0, 24, 0)); m.T = M4.Translation((-12.5, 1.8, 1.7)) @ rotm((-14, -20, 24)); m.hull([(-2.2, 0, 2.1, 1.7), (0, 0, 2.4, 1.9), (2, 0, 1.7, 1.4)], OCT, 'hull')
    for y, z in ((-1.1, .75), (1.1, .75), (0, -.9)): nozzle(m, (-2.1, y, z), (-1, 0, 0), .95, 1.9)
    m.T = M4.Identity(4); locker(m, (1.4, 4.9, 0), 20); plates(m, 9, 6, 10, 3); m.done(-.7)
def shipC():    # a flying wing that came down on its edge: one half in the ground, the other standing over you
    m = Model('shipC'); m.T = M4.Translation((0, 0, 3.0)) @ rotm((52, 6, 0)); W = [(1, 0), (.5, .7), (-.6, 1), (-1, .5), (-1, -.5), (-.6, -1), (.5, -.7)]
    def wing(s):
        b = bmesh.new(); st = [(0, 4.6, 1.15, 0), (2.6, 4.0, 1.0, .5), (5.4, 3.0, .7, 1.5), (8.2, 1.9, .42, 2.7), (10.2, 1.0, .2, 3.7)]; R = [[b.verts.new((p[0]*c-back, s*y, p[1]*h)) for p in W] for y, c, h, back in st]; F = []
        for i in range(4):
            for k in range(7):
                if (i, k) in ((3, 1), (2, 2)) and s < 0 or (i, k) == (1, 5): continue
                f = b.faces.new((R[i][k], R[i][(k+1) % 7], R[i+1][(k+1) % 7], R[i+1][k])); f.material_index = m.ix('stripe' if k in (0, 6) and i > 1 else 'hull'); F.append(f)
        F.append(b.faces.new(R[4])); bmesh.ops.recalc_face_normals(b, faces=F); g = bmesh.ops.solidify(b, geom=F, thickness=.14); ii = m.ix('in')
        for f in set(b.faces)-set(F): f.material_index = ii
        bmesh.ops.inset_individual(b, faces=[f for f in F if f.is_valid], thickness=.13, depth=-.06, use_even_offset=True); m.add(b, None)
        for i in range(1, 4): m.tube('dark', [(p[0]*st[i][1]*.92-st[i][3], s*st[i][0], p[1]*st[i][2]*.85) for p in W], .1, 4, True)
        m.box('hull', (-6.1, s*8.6, .9), (2.4, .22, 2.2), .06, (0, -18, 0), (.55, 1)); m.box('dark', (-4.6, s*4.6, .55), (2.2, 1.6, .5), .1, (0, 6, 0))
    for s in (-1, 1): wing(s); nozzle(m, (-4.2, s*1.5, 0), (-1, 0, 0), .8, 1.5); nozzle(m, (-3.9, s*3.4, 0), (-1, 0, 0), .6, 1.2)
    m.hull([(-3.6, .5, 1.3, 1.1), (0, .7, 1.6, 1.3), (3.0, .5, 1.3, 1.0), (4.9, .1, .6, .5)], OCT, 'hull'); m.box('glass', (3.3, 0, 1.35), (1.7, 1.5, .25), .05, (0, 16, 0))
    m.T = M4.Identity(4); m.tube('dark', [(-3, -1.5, 0), (-3.4, -3, 1.6), (-3.2, -4.6, .4), (-3.9, -6, .06)], .12, 8); locker(m, (1.2, -5.2, 0), 190); plates(m, 11, 5, 9.5, 8); m.done(-.7)
def outB():     # a round house sunk to its shoulders, its dome fallen in to the ribs, and a tank on legs beside it
    m = Model('outB'); m.turn([(-1, 6.0, 'conc'), (1.0, 5.8, 'conc'), (1.15, 6.1, 'steel'), (1.5, 6.1, 'hull'), (3.0, 5.7, 'hull'), (3.15, 5.95, 'stripe'), (3.5, 5.95, 'dark'), (3.55, 5.3, 'in'), (.3, 5.3, 'in'), (.3, 0, 'conc')], (0, 0, 0), up, 24, 0)
    for k in range(12):
        a = k/12*TAU; c = pol(a, 1); m.box('steel', tuple(pol(a, 5.95, 1.6)), (.5, .55, 3.4), .08, (0, 0, math.degrees(a)), (.7, 1)); full = k not in (2, 3, 7); T = [i/6*(1 if full else .45) for i in range(7)]; m.tube('dark', [c*5.5*math.cos(t*1.45)+V3((0, 0, 3.4+2.9*math.sin(t*1.45))) for t in T], .15, 6)
    m.ring('steel', (0, 0, 6.25), up, .85, .22, 20, 8)
    for i, k in enumerate((0, 4, 5, 8, 9, 10)):   # shells still hanging on
        a0, a1 = k/12*TAU, (k+1)/12*TAU; b = bmesh.new(); f = lambda a, t: b.verts.new(pol(a, 5.6*math.cos(t), 3.4+3.0*math.sin(t))); G = [[f(a0+(a1-a0)*u/2, .02+t*(.33 if i % 2 else .24)) for u in range(3)] for t in range(4)]; [b.faces.new((G[t][u], G[t][u+1], G[t+1][u+1], G[t+1][u])) for t in range(3) for u in range(2)]; bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); bmesh.ops.solidify(b, geom=b.faces[:], thickness=.1); m.add(b, 'hull')
    m.box('steel', (0, 6.05, 1.6), (3.4, .8, 3.0), .15); m.turn([(-.2, 1.25, 'dark'), (.3, 1.25, 'steel'), (.38, 1.05, 'stripe'), (.42, .5, 'dark'), (.6, .42, 'steel'), (.65, 0, 'steel')], (0, 6.3, 1.6), (0, 1, 0), 16); m.turn([(0, .3, 'dark'), (.1, .3, 'dark'), (.1, .2, 'lamp'), (.25, 0, 'lamp')], (0, 6.4, 3.25), (0, 1, 0), 12)
    m.T = M4.Translation((-8.6, -3.5, 0)) @ rotm((5, -7, 20)); L = [pol(k/4*TAU+.78, 1.9) for k in range(4)]
    for k, p in enumerate(L): m.tube('steel', [p*1.15+V3((0, 0, -.8)), p*.8+V3((0, 0, 6))], .2, 8); n = L[(k+1) % 4]; m.tube('dark', [p*1.05+V3((0, 0, 1.2)), n*.86+V3((0, 0, 4.6))], .08, 6); m.tube('dark', [n*1.05+V3((0, 0, 1.2)), p*.86+V3((0, 0, 4.6))], .08, 6)
    m.turn([(5.4, 0, 'dark'), (5.5, 1.4, 'steel'), (6.1, 2.2, 'hull'), (6.9, 2.2, 'dark'), (7.0, 2.3, 'stripe'), (7.3, 2.3, 'dark'), (7.4, 2.2, 'hull'), (8.6, 2.2, 'steel'), (9.3, 1.3, 'dark'), (9.4, .5, 'dark'), (9.9, .5, 'steel'), (9.9, 0, 'steel')], (0, 0, 0), up, 18); m.tube('steel', [(0, 0, 5.5), (0, 0, 2), (2.6, 1, .9), (4.5, 1.8, .8)], .22, 8); m.T = M4.Identity(4); plates(m, 6, 8, 10, 5); m.done(-.7)
def outC():     # a drill station: a leaning derrick over a shaft, with three low huts round it, one crushed
    m = Model('outC'); m.T = rotm((0, 8, 30)); B = [(-2, -2), (2, -2), (2, 2), (-2, 2)]; H = [0, 2.6, 5.0, 7.2, 9.2, 11]; w = lambda z: 1-.075*z
    for x, y in B: m.tube('steel', [(x*w(z), y*w(z), z-(1 if z == 0 else 0)) for z in H], .2, 6)
    for i, z in enumerate(H[1:]):
        for k in range(4): a, b = B[k], B[(k+1) % 4]; m.tube('hull', [(a[0]*w(z), a[1]*w(z), z), (b[0]*w(z), b[1]*w(z), z)], .13, 6); (i+k) % 6 and m.tube('dark', [(a[0]*w(H[i]), a[1]*w(H[i]), H[i]), (b[0]*w(z), b[1]*w(z), z)], .07, 6)
    m.turn([(-.5, .75, 'dark'), (-.5, .9, 'steel'), (.5, .9, 'stripe'), (.5, .75, 'dark')], (0, 0, 11), (0, 1, 0), 18); m.turn([(0, 0, 'steel'), (.2, .2, 'steel'), (6.8, .2, 'dark'), (7, .55, 'stripe'), (8.6, .55, 'dark'), (8.8, .15, 'steel'), (10.2, .12, 'steel')], (0, 0, .6), up, 12); m.T = M4.Identity(4)
    m.turn([(-1, 3.0, 'conc'), (.35, 2.9, 'conc'), (.5, 2.6, 'steel'), (.5, 1.2, 'dark'), (-.6, 1.1, 'in'), (-.6, 0, 'in')], (0, 0, 0), up, 20)
    def hut(at, rz, crushed=False):
        m.T = M4.Translation(at) @ rotm((4 if crushed else 0, 0, rz)); h = .55 if crushed else 1; pr = [(1, -1), (1, .1), (.72, .8), (0, 1), (-.72, .8), (-1, .1), (-1, -1)]
        m.hull([(-3, 1.2*h, 1.9, 1.6*h), (-1, 1.3*h, 2.1, 1.7*h), (1, 1.3*h, 2.1, 1.7*h), (3, 1.2*h, 1.9, 1.6*h)], pr, 'hull', gone=lambda i, k: crushed and (i, k) in ((1, 2), (1, 3), (2, 3)) or k == 6, alt=lambda i, k: 'stripe' if i == 1 and k in (1, 4) else None, ribs=(0, 1, 2, 3)); [m.box('conc', (x*2.95, 0, 1.0*h), (.3, 3.5, 2.7*h), .1, None, (1, .7)) for x in (-1, 1)]
        if not crushed: m.turn([(0, 1.0, 'dark'), (.3, 1.0, 'steel'), (.36, .8, 'stripe'), (.4, .3, 'dark'), (.55, .25, 'steel'), (.55, 0, 'steel')], (3.05, 0, 1.25), (1, 0, 0), 14); m.turn([(0, .22, 'dark'), (.08, .22, 'dark'), (.1, .15, 'lamp'), (.2, 0, 'lamp')], (3.05, 0, 2.6), (1, 0, 0), 12); m.turn([(0, .4, 'dark'), (.9, .4, 'steel'), (.95, .55, 'dark'), (1.2, .55, 'dark'), (1.3, 0, 'dark')], (-1.2, .4, 2.9), up, 12)
        m.T = M4.Identity(4)
    hut((1.0, 6.2, 0), 80); hut((-6.0, -1.8, 0), 200); hut((4.2, -5.0, 0), -50, True); m.tube('steel', [(-3.4, -.9, .6), (-2.0, -.6, 1.3), (-.8, -.4, .4)], .3, 10); m.tube('steel', [(.6, 3.4, .5), (.4, 2.6, 1.1), (.2, 1.2, .5)], .3, 10); plates(m, 7, 7, 10, 2); m.done(-.7)
def podB():     # a scorched ball that opened its four petals and rolled over
    m = Model('podB'); m.T = M4.Translation((0, 0, 1.0)) @ rotm((14, -8, 0)); m.turn([(-1.3, 0, 'dark'), (-1.25, .6, 'dark'), (-.9, 1.2, 'dark'), (-.45, 1.5, 'in'), (-.2, 1.55, 'steel'), (0, 1.62, 'stripe'), (.15, 1.62, 'steel'), (.2, 1.4, 'in'), (-.1, 1.3, 'in'), (-.3, 0, 'in')], (0, 0, 0), up, 24)
    for k in range(4):
        a0 = k/4*TAU+.12; b = bmesh.new(); op = (1.9, 1.5, .35, 1.75)[k]; am = a0+.665; T = M4.Translation(pol(am, 1.5, .15)) @ M4.Rotation(op, 4, V3((-math.sin(am), math.cos(am), 0))) @ M4.Translation(-pol(am, 1.5, .15)); G = [[b.verts.new(pol(a0+1.33*u/4, 1.55*math.cos(t*.25), .15+1.55*math.sin(t*.25))) for u in range(5)] for t in range(6)]
        [b.faces.new((G[t][u], G[t][u+1], G[t+1][u+1], G[t+1][u])).__setattr__('material_index', m.ix('stripe' if t == 1 else 'hull')) for t in range(5) for u in range(4)]; F = b.faces[:]; bmesh.ops.recalc_face_normals(b, faces=F); g = bmesh.ops.solidify(b, geom=F, thickness=.12); ii = m.ix('in')
        for f in set(b.faces)-set(F): f.material_index = ii
        m.add(b, None, T); m.box('steel', tuple(pol(am, 1.62, .15)), (.3, .6, .3), .05, (0, 0, math.degrees(am)))
    locker(m, (0, 0, -.15), 0, .85); m.T = M4.Identity(4); m.done(-.5)
def podC():     # a dart: a long canister driven into the ground on its nose, brakes spread at the top, a flap hanging open
    m = Model('podC'); m.T = M4.Translation((0, 0, -.4)) @ rotm((9, 12, 0)) @ rotm((0, 0, 62-math.degrees(math.atan2(*(lambda c: (c.y, c.x))(up.orthogonal().normalized().cross(up)))))); gap = lambda u: not .16 < u < .34
    m.turn([(-.6, 1.0, 'dark'), (.3, 1.05, 'dark'), (.35, 1.12, 'steel'), (.7, 1.12, 'steel'), (.75, 1.0, 'hull')], (0, 0, 0), up, 18); m.turn([(.75, 1.0, 'hull'), (2.6, 1.0, 'hull')], (0, 0, 0), up, 24, 0, gap); m.turn([(.75, .9, 'in'), (2.6, .9, 'in')], (0, 0, 0), up, 24, 0, gap)
    m.turn([(2.6, 0, 'in'), (2.6, 1.12, 'steel'), (2.9, 1.12, 'stripe'), (3.3, 1.12, 'steel'), (3.35, .85, 'dark'), (3.9, .7, 'dark'), (4.0, .4, 'steel'), (4.3, .4, 'steel'), (4.3, 0, 'dark')], (0, 0, 0), up, 20); m.turn([(.75, .95, 'in'), (.8, 0, 'in')], (0, 0, 0), up, 20)
    for k in range(5):
        a = k/5*TAU+.3; d = (0, 0, .5, 0, .2)[k]; m.box('hull', tuple(pol(a, 1.75, 3.75-d)), (1.7, .9, .1), .03, (0, -38+d*70, math.degrees(a))); m.tube('dark', [pol(a, .85, 3.2), pol(a, 1.6, 3.5-d)], .07, 6)
    c = up.orthogonal().normalized().cross(up); az = math.degrees(math.atan2(c.y, c.x)); locker(m, tuple(c*.12+V3((0, 0, .8))), az-90, .8); m.box('hull', tuple(c*1.75+V3((0, 0, .62))), (1.35, 1.7, .1), .04, (-14, 0, az-90)); m.T = M4.Identity(4); plates(m, 4, 2.2, 2.8, 6); m.done(-.5)
N = {'wreck': 'ship', 'post': None}[SET]
if WHICH != 'A':
    for f in ((shipB, shipC) if SET == 'wreck' else (outB, outC, podB, podC)): f.__name__[-1] == WHICH and f()
else: [o.__setattr__('name', {'wrA': 'shipA', 'wrB': 'shipA2', 'poA': 'outA', 'podA': 'podA'}[o.name]) for o in OBS]
light(); scn.cycles.samples = 40
bpy.ops.mesh.primitive_plane_add(size=400); g = bpy.context.object; gm = bpy.data.materials.new('g'); gm.use_nodes = True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.12, .095, .075, 1); gm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1; g.data.materials.append(gm)
for o in OBS:
    for x in OBS: x.hide_render = x is not o
    pod = o.name.startswith('pod'); at = (0, 0, 1.2) if pod else (0, 0, 4.5 if o.name in ('outC', 'shipA2') else 2.5); dist = 9.5 if pod else 31
    for nm, az in (('front', 62 if o.name != 'shipA' else 205), ('back', 235 if o.name != 'shipA' else 60)): shot(D+f'look_{o.name}_{nm}.png', at, dist, 4 if pod else 9, az, 480, 480, 50 if o.name not in ('shipC', 'outC') else 46)
