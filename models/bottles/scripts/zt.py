"""Zapper concepts: one rig per concept, the same parts moved into four working shapes.
blender -b --factory-startup --python zt.py -- c=1,2 m=mine,weld views=fp,st scale=.5
Tool space is in decimetres: +X away from the player, +Y left, +Z up."""
import bpy, bmesh, math, random, os, sys
from mathutils import Matrix as Mx, Vector as V, Euler
BASE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(BASE)); OUT = os.path.join(os.path.dirname(BASE), 'wip'); os.makedirs(OUT, exist_ok=True)
A = sys.argv[sys.argv.index('--')+1:]; opt = dict(a.split('=', 1) for a in A if '=' in a); D2R = math.pi/180
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
scn = bpy.context.scene; scn.name = 'FS_Zapper'
MODES = ['mine', 'weld', 'shoot', 'build']; FAM = dict(mine='#fd8706', weld='#fdd343', shoot='#930027', build='#538200')
lin = lambda h: tuple((lambda c: ((c+.055)/1.055)**2.4 if c > .04 else c/12.92)(int(h[i:i+2], 16)/255) for i in (1, 3, 5))


# ---------- materials ----------
def wear(n, colr, steel='#8d9297', chip=.60, rough=.5, metal=None):
    """Painted or bare steel with chips, scuffs, dents; scratches live only in the bump, never in the colour."""
    m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links.new; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord').outputs['Object']; oi = N.new('ShaderNodeObjectInfo').outputs['Random']

    def noise(s, det=5, st=(1, 1, 1), ro=.6):
        mp = N.new('ShaderNodeMapping'); L(tc, mp.inputs[0]); mp.inputs['Scale'].default_value = st
        q = N.new('ShaderNodeTexNoise'); q.noise_dimensions = '4D'; q.inputs['Scale'].default_value = s; q.inputs['Detail'].default_value = det; q.inputs['Roughness'].default_value = ro
        mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 37; L(oi, mu.inputs[0]); L(mu.outputs[0], q.inputs['W']); L(mp.outputs[0], q.inputs['Vector']); return q.outputs[0]

    def ramp(x, a, c, lo=0, hi=1):
        r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'
        for i, v in zip((1, 2, 3, 4), (a, c, lo, hi)): r.inputs[i].default_value = v
        L(x, r.inputs[0]); return r.outputs[0]

    def mix(f, a, c, blend='MIX'):
        q = N.new('ShaderNodeMix'); q.data_type = 'RGBA'; q.blend_type = blend; i = [s for s in q.inputs if s.type == 'RGBA']
        if isinstance(f, (int, float)): q.inputs[0].default_value = f
        else: L(f, q.inputs[0])
        for s, v in zip(i, (a, c)):
            if isinstance(v, tuple): s.default_value = (*v, 1)
            else: L(v, s)
        return [s for s in q.outputs if s.type == 'RGBA'][0]

    def math_(op, a, c):
        q = N.new('ShaderNodeMath'); q.operation = op
        for s, v in zip(q.inputs, (a, c)):
            if isinstance(v, (int, float)): s.default_value = v
            else: L(v, s)
        return q.outputs[0]
    big, chips = noise(.9, 4), noise(3.2, 6, ro=.7); st = lin(steel); cl = lin(colr); ch = ramp(chips, chip, chip+.025)
    base = mix(ramp(big, .3, .7), tuple(c*.72 for c in cl), tuple(min(1, c*1.2) for c in cl)); stl = mix(ramp(big, .35, .65), tuple(c*.75 for c in st), tuple(min(1, c*1.45) for c in st)); col = mix(ch, base, stl)
    ao = N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .06; ao.samples = 8
    L(mix(1.0, col, ramp(ao.outputs['AO'], .25, .85, .25, 1), 'MULTIPLY'), b.inputs['Base Color'])
    if metal != 0: L(math_('MAXIMUM', .15 if metal is None else metal, math_('MULTIPLY', ch, .85)), b.inputs['Metallic'])
    L(math_('SUBTRACT', ramp(noise(2.2, 4), .3, .7, rough-.10, rough+.14), math_('MULTIPLY', ch, .2)), b.inputs['Roughness']); nr = None
    for x, s, d in ((ramp(noise(1.3, 1), .25, .42), .30, .12), (ramp(noise(2.2, 2, (.35, 9, 9)), .66, .72, 1, 0), .16, .02), (ramp(noise(2.0, 2, (8, .4, 5)), .68, .73, 1, 0), .16, .02), (ch, -.12, .02)):
        bp = N.new('ShaderNodeBump'); bp.invert = s < 0; bp.inputs['Strength'].default_value = abs(s); bp.inputs['Distance'].default_value = d*.1; L(x, bp.inputs['Height'])
        if nr: L(nr, bp.inputs['Normal'])
        nr = bp.outputs[0]
    L(nr, b.inputs['Normal']); return m


def plain(n, c, me_=0, ro=.6, em=0, alpha=1):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin(c), 1); b.inputs['Metallic'].default_value = me_; b.inputs['Roughness'].default_value = ro
    if em: b.inputs['Emission Color'].default_value = (*lin(c), 1); b.inputs['Emission Strength'].default_value = em
    if alpha < 1: b.inputs['Alpha'].default_value = alpha; m.surface_render_method = 'BLENDED'
    return m


M = {}
for k, c, ch, me_ in (('steel', '#8d9297', .58, .72), ('dark', '#3b4248', .605, None), ('gun', '#25292d', .66, .4), ('copper', '#a8673c', .9, .8)):
    M[k] = wear(k, c, chip=ch, metal=me_, rough=.42 if k != 'dark' else .55); M[k+'_e'] = wear(k+'_e', c, steel='#b9bdbe', chip=.45, metal=me_, rough=.36)
for k, c in FAM.items(): M[k] = wear('fam_'+k, c, chip=.62); M[k+'_e'] = wear('fam_'+k+'_e', c, steel='#b9bdbe', chip=.50)
M['black'] = plain('black', '#08090a', 0, .7); M['cool'] = plain('cool', '#bfe6ff', 0, .5, 5); M['hot'] = plain('hot', '#ffe2a0', 0, .5, 7); M['glass'] = plain('glass', '#0c2026', .1, .06, 0, .55)
ML = list(M); MI = {k: i for i, k in enumerate(ML)}


# ---------- shapes ----------
def fine(seg, r):
    """Round things get enough sides for their size (r in dm) to look smooth; six sides or fewer stay as they are (nuts, bolts, spikes)."""
    return seg if seg <= 6 else max(seg, 10 if r < .4 else 14 if r < .85 else 18 if r < 1.7 else 24 if r < 3.2 else 32)


class B:
    def __init__(s): s.bm = bmesh.new()

    def add(s, t):
        mp = {v: s.bm.verts.new(v.co) for v in t.verts}
        for f in t.faces: n = s.bm.faces.new([mp[v] for v in f.verts]); n.material_index = f.material_index; n.smooth = f.smooth
        t.free(); return s

    def hull(s, pts, m='steel', bev=.12, p=None, ins=.16, dep=-.05, minA=.9):
        """Solid block round some points: burnished cut corners, and sunk panels of material p on the big faces."""
        t = bmesh.new(); [t.verts.new(q) for q in pts]; r = bmesh.ops.convex_hull(t, input=t.verts)
        bmesh.ops.delete(t, geom=list({v for v in r['geom_interior']+r['geom_unused'] if isinstance(v, bmesh.types.BMVert)}), context='VERTS'); bmesh.ops.dissolve_limit(t, angle_limit=2*D2R, verts=t.verts, edges=t.edges)
        for f in t.faces: f.material_index = MI[m]
        if bev:
            r = bmesh.ops.bevel(t, geom=list(t.edges), offset=bev, segments=1, affect='EDGES', profile=.5, clamp_overlap=True)
            if m+'_e' in MI:
                for f in r['faces']: f.material_index = MI[m+'_e']
        bmesh.ops.recalc_face_normals(t, faces=t.faces); big = [f for f in t.faces if f.calc_area() > minA and f.material_index == MI[m]] if p else []
        if big:
            bmesh.ops.inset_individual(t, faces=big, thickness=ins, depth=0); r = bmesh.ops.inset_individual(t, faces=big, thickness=abs(dep)*.8, depth=dep)
            for f in r['faces']: f.material_index = MI['steel_e' if m != 'steel' else 'gun']
            for f in big: f.material_index = MI[p]
        return s.add(t)

    def box(s, x0, x1, y0, y1, z0, z1, m='steel', bev=.08, p=None, **k): return s.hull([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], m, bev, p, **k)

    def lathe(s, prof, m='steel', seg=8, c=(0, 0, 0), ax='x', a0=None):
        """Turned shape; prof holds (along, radius[, material])."""
        if a0 is None: seg = fine(seg, max(q[1] for q in prof))
        t = bmesh.new(); a0 = math.pi/seg if a0 is None else a0; R = []

        def P(a, r, i): q = a0+2*math.pi*i/seg; u, w = r*math.cos(q), r*math.sin(q); return V(c)+V(dict(x=(a, u, w), y=(w, a, u), z=(u, w, a))[ax])
        for q in prof: R.append([t.verts.new(P(q[0], max(q[1], .001), i)) for i in range(seg)])
        mt = lambda q: MI[q[2] if len(q) > 2 else m]
        for j in range(len(R)-1):
            for i in range(seg): t.faces.new((R[j][i], R[j][(i+1) % seg], R[j+1][(i+1) % seg], R[j+1][i])).material_index = mt(prof[j])
        t.faces.new(R[0]).material_index = mt(prof[0]); t.faces.new(R[-1]).material_index = mt(prof[-1])
        bmesh.ops.recalc_face_normals(t, faces=t.faces); return s.add(t)

    def rod(s, p, q, r, m='steel', seg=8, r2=None):
        seg = fine(seg, max(r, r2 or 0)); p, q = V(p), V(q); d = q-p; t = bmesh.new(); bmesh.ops.create_cone(t, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=d.length, matrix=Mx.Translation((p+q)/2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4())
        for f in t.faces: f.material_index = MI[m]
        return s.add(t)

    def bolts(s, pts, d=(0, 0, 1), r=.09, h=.07, m='steel_e'):
        for p in pts: s.rod(V(p)-V(d)*h*.5, V(p)+V(d)*h, r, m, 6)
        return s


COLS = {}; PARTS = {}; cur = None


def coll(n): c = bpy.data.collections.new(n); scn.collection.children.link(c); return c


def root(n):
    global cur; cur = n; COLS[n] = coll(n); e = bpy.data.objects.new(n+'_root', None); COLS[n].objects.link(e); PARTS[n] = {'root': e}


def part(name, b=None, parent='root', loc=(0, 0, 0), rot=(0, 0, 0)):
    me = None
    if b: me = bpy.data.meshes.new(name); [me.materials.append(M[k]) for k in ML]; b.bm.to_mesh(me); b.bm.free(); [setattr(f, 'use_smooth', True) for f in me.polygons]; me.set_sharp_from_angle(angle=40*D2R)     # curved faces smooth, edges crisp
    o = bpy.data.objects.new(f'{cur}_{name}', me); COLS[cur].objects.link(o); o.parent = PARTS[cur][parent]; o.location = loc; o.rotation_euler = [r*D2R for r in rot]; PARTS[cur][name] = o; return o


def flag(parent, loc, rot=(0, 0, 0), L=1.3, W=.5):
    """Four painted tabs stacked in one slot; the tab for the working shape pops up."""
    part('flaghub', None, parent, loc, rot)
    for m in MODES: part('flag_'+m, B().box(-L/2, L/2, -W/2, W/2, -.25, .16, m, .06), 'flaghub')


def flagpose(m): return {'flag_'+k: ((0, 0, .12 if k == m else -.22), (0, 0, 0)) for k in MODES}


CON = {}; POSE = {}; INFO = {}; RIG = {}; DF = opt.get('designs', 'designs.py')
exec(compile(open(BASE+'/'+DF, encoding='utf-8').read(), DF, 'exec'), globals())


def setpose(n, a, b=None, t=0):
    """Pose a concept in shape a, or part-way from a to b."""
    if n in RIG: return RIG[n](a, b or a, t)
    P = PARTS[n]; pa = POSE[n](a); pb = POSE[n](b) if b else pa
    for k in pa: (la, ra), (lb, rb) = pa[k], pb[k]; P[k].location = V(la).lerp(V(lb), t); P[k].rotation_euler = [(x+(y-x)*t)*D2R for x, y in zip(ra, rb)]


# ---------- stage ----------
for e in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: scn.render.engine = e; break
    except Exception: pass
scn.view_settings.view_transform = 'Standard'; scn.eevee.taa_render_samples = int(opt.get('spp', 48))
try: scn.eevee.use_raytracing = True
except Exception: pass
t = bpy.data.node_groups.new('ZBloom', 'CompositorNodeTree'); t.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); r_ = t.nodes.new('CompositorNodeRLayers'); gl = t.nodes.new('CompositorNodeGlare'); ou = t.nodes.new('NodeGroupOutput')
for k, v in (('Type', 'Bloom'), ('Quality', 'High'), ('Threshold', 1.2), ('Strength', .45), ('Size', .45)): gl.inputs[k].default_value = v
t.links.new(r_.outputs['Image'], gl.inputs['Image']); t.links.new(gl.outputs['Image'], ou.inputs[0]); scn.compositing_node_group = t; scn.render.use_compositing = True
cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); scn.collection.objects.link(cam); scn.camera = cam; cd.clip_start = .02; cd.clip_end = 900


def world(n, stops):
    w = bpy.data.worlds.new(n); w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links.new; g = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L(g.outputs['Generated'], sp.inputs[0])
    r = N.new('ShaderNodeValToRGB'); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; L(sp.outputs[2], mr.inputs[0]); L(mr.outputs[0], r.inputs[0]); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for q, (p, c) in zip(e, stops): q.position = p; q.color = (*lin(c), 1)
    bg = next(x for x in N if x.type == 'BACKGROUND'); L(r.outputs[0], bg.inputs[0]); return w


W_fp = world('W_fp', [(0, '#3a3634'), (.49, '#6d655f'), (.505, '#d9c3a8'), (.56, '#a9b0b4'), (.75, '#5f7488'), (1, '#33445c')]); W_st = world('W_st', [(0, '#3b4046'), (.45, '#6c737b'), (.62, '#aeb6c0'), (1, '#7d8794')])


def lamp(c, n, ty, loc, tgt, e, size, colr):
    d = bpy.data.lights.new(n, ty); d.energy = e; d.color = colr
    if ty == 'AREA': d.size = size
    elif ty == 'SUN': d.angle = size
    else: d.shadow_soft_size = size
    o = bpy.data.objects.new(n, d); o.location = loc; o.rotation_euler = (V(tgt)-V(loc)).to_track_quat('-Z', 'Y').to_euler(); c.objects.link(o); return o


ST = coll('studio'); lamp(ST, 'k', 'AREA', (-1.4, 1.8, 2.6), (0, 0, 0), 75, 1.2, (1, .95, .88)); lamp(ST, 'f', 'AREA', (-1.5, -2.6, 1), (0, 0, 0), 34, 2, (.8, .88, 1)); lamp(ST, 'r', 'AREA', (2.6, -.6, 1.8), (0, 0, 0), 60, 1, (.85, .92, 1))
WL = coll('land'); lamp(WL, 'sun', 'SUN', (0, 0, 10), (7, -6, 0), 3.2, .02, (1, .90, .76)); VM = coll('vmlight'); EYE = V((0, 0, 1.7)); PITCH = 7
lamp(VM, 'vm1', 'AREA', EYE+V((.1, .9, .8)), EYE+V((.9, -.2, -.3)), 7, .5, (1, .95, .88)); lamp(VM, 'vm2', 'AREA', EYE+V((.2, -1.2, .1)), EYE+V((.9, -.2, -.3)), 3.5, .6, (.8, .9, 1))
TX = ROOT+'/battletech_textured/glb/'; TG = {m: coll('t_'+m) for m in MODES}; FX = coll('fx')
ghost = plain('ghost', '#8fe8c0', 0, .4, .9, .20); stone = wear('stone', '#5d544c', '#80705f', .52, metal=0, rough=.85); ore = wear('ore', '#b4622f', '#e8a06c', .5, metal=.5, rough=.35); soil = wear('soil', '#75695c', '#8b7c6a', .55, metal=0, rough=.85)


def glb(path, c, loc, rz=0, sc=1, mat_=None):
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=path); new = [o for o in bpy.data.objects if o not in old]; e = bpy.data.objects.new('h_'+os.path.basename(path), None); c.objects.link(e); e.location = loc; e.rotation_euler = (0, 0, rz*D2R); e.scale = (sc,)*3
    for o in new:
        for q in list(o.users_collection): q.objects.unlink(o)
        c.objects.link(o)
        if not o.parent: o.parent = e
        if mat_ and o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(mat_)
        if o.name.startswith('Icosphere'): o.hide_render = True
    return e


def rock(c, loc, R, seed, m, n=26, sq=(1, 1, .8)):
    rr = random.Random(seed); t = bmesh.new()
    for _ in range(n): v = V((rr.gauss(0, 1), rr.gauss(0, 1), rr.gauss(0, 1))).normalized()*rr.uniform(.8, 1); t.verts.new((v.x*R*sq[0], v.y*R*sq[1], v.z*R*sq[2]))
    r = bmesh.ops.convex_hull(t, input=t.verts); bmesh.ops.delete(t, geom=list({v for v in r['geom_interior']+r['geom_unused'] if isinstance(v, bmesh.types.BMVert)}), context='VERTS')
    me = bpy.data.meshes.new('rock'); t.to_mesh(me); t.free(); me.materials.append(m); o = bpy.data.objects.new('rock', me); o.location = loc; c.objects.link(o); return o


def targets():
    g = bmesh.new(); rnd = random.Random(5); bmesh.ops.create_grid(g, x_segments=90, y_segments=90, size=60)
    for v in g.verts: v.co.z = rnd.uniform(-.05, .03)
    me = bpy.data.meshes.new('ground'); g.to_mesh(me); g.free(); me.materials.append(soil); o = bpy.data.objects.new('ground', me); WL.objects.link(o); o.location = (40, 0, 0); rr = random.Random(3)
    for p in me.polygons: p.use_smooth = True
    for i in range(22): a = rr.uniform(-.8, .8); d = rr.uniform(16, 55); rock(WL, (d*math.cos(a), d*math.sin(a), .1), rr.uniform(.4, 2.2)*d/30, i, stone)
    for n, x, y, rz in (('frameD', 13, 5.5, 20), ('furnaceA', 13.0, 5.5, 20), ('batteryD', 16, 2.2, 0), ('gencoreE', 19, -6, 35)): glb(TX+n+'.glb', WL, (x, y, 0), rz)
    for i in range(6): glb(TX+'beltD.glb', WL, (10.6, 6.6+i, 0), 0)
    c = TG['mine']; rock(c, (3.3, .1, .15), .85, 2, stone); rock(c, (4.0, -.9, .1), .7, 9, stone)
    for i in range(9): a = rr.uniform(0, 6.28); o = rock(c, (3.2+.45*math.cos(a), .1+.55*math.sin(a), .55+rr.uniform(-.1, .25)), rr.uniform(.16, .34), 40+i, ore, 9, (.7, .7, 1.7)); o.rotation_euler = (rr.uniform(-.6, .6), rr.uniform(-.6, .6), a)
    for n in ('frameD', 'furnaceA'): glb(TX+n+'.glb', TG['weld'], (2.35, 1.1, 0), 0)
    glb(ROOT+'/enemies/v2/glb/stalker.glb', TG['shoot'], (5.0, .3, 0), 205, 1)
    for n in ('frameD', 'drillB'): glb(TX+n+'.glb', TG['build'], (3.2, 1.0, 0), 0, 1, ghost)


TP = dict(mine=(2.75, .05, .85), weld=(2.37, .0, 1.15), shoot=(4.5, .25, 1.0), build=(4.0, 0, 1.0))
fxm = dict(mine=plain('b_mine', '#d8f0ff', 0, .5, 9), weld=plain('b_weld', '#fff0c8', 0, .5, 14), shoot=plain('b_shoot', '#c4e4ff', 0, .5, 10), build=plain('b_build', '#8fe8c0', 0, .5, .5, .10), spark=plain('b_spark', '#ffc65a', 0, .5, 9), laser=plain('b_laser', '#cfeaff', 0, .5, 5), seam=plain('b_seam', '#ff9a3c', 0, .5, 5))


def tube(c, pts, r, m, seg=6):
    b = B(); [b.rod(p, q, r, 'cool', seg) for p, q in zip(pts, pts[1:])]
    me = bpy.data.meshes.new('fx'); b.bm.to_mesh(me); b.bm.free(); me.materials.append(m); [setattr(p, 'material_index', 0) for p in me.polygons]; o = bpy.data.objects.new('fx', me); o.visible_shadow = False; c.objects.link(o)


def effects(n, m):
    for o in list(FX.objects): bpy.data.objects.remove(o, do_unlink=True)
    if m == 'idle': return
    if n == 'halo2' and m == 'weld': return fine_lasers(n)
    bpy.context.view_layer.update(); rr = random.Random(globals().get('FXS', 11)); R = PARTS[n]['root'].matrix_world; mz = INFO[n]['muzzle'][m]; mz = mz if isinstance(mz[0], tuple) else (mz,); T = V(TP[m])
    for q in mz:
        S = R @ V(q)
        if m == 'mine': tube(FX, [S, T], .022, fxm[m])
        if m in ('shoot', 'weld'):
            for k in range(1 if m == 'shoot' else 2):
                N_ = 13; tube(FX, [S.lerp(T, i/N_)+(V((0, rr.gauss(0, 1), rr.gauss(0, 1)))*(.045 if m == 'shoot' else .03)*(0 < i < N_)) for i in range(N_+1)], .011 if m == 'shoot' else .006, fxm[m], 5)
        if m == 'build':
            me = bpy.data.meshes.new('cone'); me.from_pydata([S]+[V((3.2, y, z)) for y, z in ((1.0, 0), (-1.0, 0), (-1.0, 2), (1.0, 2))], [], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1)]); me.materials.append(fxm[m]); o = bpy.data.objects.new('cone', me); o.visible_shadow = False; FX.objects.link(o)
    if m != 'build':
        for i in range(46 if m != 'shoot' else 18): d = V((-abs(rr.gauss(0, 1)), rr.gauss(0, 1), rr.gauss(.4, .9))).normalized(); a = rr.uniform(.04, .55); tube(FX, [T+d*a, T+d*(a+rr.uniform(.02, .12))-V((0, 0, .03))], .005, fxm['spark'], 4)
        lamp(FX, 'hit', 'POINT', T-V((.25, 0, 0)), T, dict(mine=18, weld=45, shoot=25)[m], .08, (1, .85, .6) if m != 'shoot' else (.7, .85, 1))
    for q in mz: lamp(FX, 'mz', 'POINT', R @ V(q), T, 1.2 if m != 'build' else .6, .05, (.8, .92, 1) if m != 'weld' else (1, .88, .65))


def fine_lasers(n):
    """Four hair-thin beams from the plate tips meeting in one small bright bead, with a short glowing seam behind it."""
    bpy.context.view_layer.update(); rr = random.Random(globals().get('FXS', 11)); T = V(TP['weld']); g = globals().get('SEAM', .6); T = T+V((0, .16-.32*g, 0))
    for i in range(4): S = PARTS[n][f'p{i}'].matrix_world @ V((3.58, 0, .10)); tube(FX, [S, T], .0016, fxm['laser'], 6); lamp(FX, 'tip', 'POINT', S, T, .05, .01, (.75, .9, 1))
    if g > .02: tube(FX, [V(TP['weld'])+V((0, .16, 0)), T], .006, fxm['seam'], 6)
    tube(FX, [T-V((.008, 0, 0)), T+V((.008, 0, 0))], .011, fxm['weld'], 8)
    for i in range(12): d = V((-abs(rr.gauss(0, 1)), rr.gauss(0, 1), rr.gauss(.5, .9))).normalized(); a = rr.uniform(.02, .16); tube(FX, [T+d*a, T+d*(a+rr.uniform(.008, .03))], .0016, fxm['spark'], 4)
    lamp(FX, 'hit', 'POINT', T-V((.10, 0, 0)), T, 5, .03, (1, .88, .7))


def show(n, m, view):
    for k, c in COLS.items(): c.hide_render = k != n
    fp = view == 'fp'; [setattr(o, 'visible_shadow', not fp) for o in COLS[n].objects]; ST.hide_render = fp; WL.hide_render = FX.hide_render = VM.hide_render = not fp; scn.world = W_fp if fp else W_st
    for k, c in TG.items(): c.hide_render = not (fp and k == m)


R_ = Mx.Rotation(PITCH*D2R, 4, 'Y')


def place_fp(n, m=None):
    f = dict(INFO[n]); f['at'], f['rot'] = m if isinstance(m, tuple) else f.get('by', {}).get(m, (f['at'], f.get('rot', (0, 0, 0)))); PARTS[n]['root'].matrix_world = Mx.Translation(EYE) @ R_ @ Mx.Translation(V(f['at'])*.1) @ Euler([x*D2R for x in f.get('rot', (0, 0, 0))]).to_matrix().to_4x4() @ Mx.Scale(f.get('k', .1), 4)
    cam.matrix_world = Mx.Translation(EYE) @ R_ @ Mx(((0, 0, -1, 0), (-1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1))); cd.sensor_fit = 'VERTICAL'; cd.angle = 70*D2R


def bounds(n):
    PARTS[n]['root'].matrix_world = Mx.Scale(.1, 4); bpy.context.view_layer.update(); ps = [o.matrix_world @ v.co for o in COLS[n].objects if o.type == 'MESH' for v in o.data.vertices if 'cable' not in o.name and ('tail' not in o.name or v.co.x > -5)]
    mn = V([min(p[i] for p in ps) for i in range(3)]); mx = V([max(p[i] for p in ps) for i in range(3)]); return (mn+mx)/2, (mx-mn).length/2


def cam_st(c, R, az=142, el=24):
    d = V((math.cos(az*D2R)*math.cos(el*D2R), math.sin(az*D2R)*math.cos(el*D2R), math.sin(el*D2R))); cd.sensor_fit = 'AUTO'; cd.lens = 70; cam.location = c+d*R*4.3; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()


S_ = float(opt.get('scale', 1)); scn.render.image_settings.file_format = 'PNG'; names = list(CON)
for n in names: root(n); CON[n]()
print('RES tris', {n: sum(len(p.vertices)-2 for o in COLS[n].objects if o.type == 'MESH' for p in o.data.polygons) for n in names})
sel = [names[int(i)-1] for i in opt.get('c', ','.join(str(i+1) for i in range(len(names)))).split(',')]; ms = opt.get('m', ','.join(MODES)).split(','); views = opt.get('views', 'fp,st').split(',')
if 'fp' in views or 'extra' in opt: targets()


def rend(p): scn.render.filepath = p; bpy.ops.render.render(write_still=True)


if 'extra' in opt: exec(compile(open(BASE+'/'+opt['extra'], encoding='utf-8').read(), opt['extra'], 'exec'), globals())
else:
    for n in sel:
        for m in ms:
            setpose(n, m)
            if 'st' in views: c, R = bounds(n); setpose(n, m); cam_st(c, R, float(opt.get('az', 142))); show(n, m, 'st'); scn.render.resolution_x = scn.render.resolution_y = int(800*S_); rend(f'{OUT}/{n}_{m}_st.png')
            if 'fp' in views: place_fp(n); setpose(n, m); effects(n, m); show(n, m, 'fp'); scn.render.resolution_x, scn.render.resolution_y = int(1600*S_), int(900*S_); rend(f'{OUT}/{n}_{m}_fp.png')
            print('RES', n, m, flush=True)
