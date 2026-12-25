"""Pictures of the toolbar's tools, rendered from the game's own models plus four small ones made here (rotate, flip, blueprint, disassemble).
blender -b battletech_textured.blend -P tools.py -- MODELS_DIR OUT_DIR [name,name]   ->  OUT_DIR/raw/<name>.png, tools.blend ; zapper: zapper_icon.py ; then tools.jsx in Photoshop"""
import bpy, bmesh, math, os, sys, numpy as np
from mathutils import Vector as V, Matrix as Mx, Quaternion
A = sys.argv[sys.argv.index('--')+1:]; SRC, OUT = A[0], A[1]; ONLY = A[2].split(',') if len(A) > 2 else None
os.makedirs(OUT+'/raw', exist_ok=True); sc = bpy.context.scene; TAU = math.tau
MOD = {k: bpy.data.objects['BTX_'+k] for k in ('beltD', 'frameD', 'routerD', 'juncD')}
for o in list(sc.objects): o.hide_render = True
C = bpy.data.collections.new('tools'); sc.collection.children.link(C)


# ---------- materials: painted steel with chipped, burnished corners; scratches only in the bump ----------
def steel(n, col, chip=.55, rough=.42, metal=0., bare=(.62, .65, .69)):
    m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']
    def nd(t, **k):
        x = N.new(t)
        for a, v in k.items(): setattr(x, a, v)
        return x
    tc = nd('ShaderNodeTexCoord'); bev = nd('ShaderNodeBevel', samples=8); bev.inputs['Radius'].default_value = .11; geo = nd('ShaderNodeNewGeometry')
    dot = nd('ShaderNodeVectorMath', operation='DOT_PRODUCT'); L.new(bev.outputs[0], dot.inputs[0]); L.new(geo.outputs['Normal'], dot.inputs[1])
    edge = nd('ShaderNodeMapRange'); edge.inputs['From Min'].default_value = .998; edge.inputs['From Max'].default_value = .94; L.new(dot.outputs['Value'], edge.inputs['Value'])
    no = nd('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 7; no.inputs['Detail'].default_value = 6; no.inputs['Roughness'].default_value = .7; L.new(tc.outputs['Object'], no.inputs['Vector'])
    ad = nd('ShaderNodeMath', operation='MULTIPLY_ADD'); L.new(edge.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = .32; L.new(no.outputs[0], ad.inputs[2])
    th = nd('ShaderNodeMapRange'); th.inputs['From Min'].default_value = 1.12-chip*.65; th.inputs['From Max'].default_value = 1.16-chip*.65; L.new(ad.outputs[0], th.inputs['Value'])
    for s, a, c in (('Base Color', (*col, 1), (*bare, 1)),):
        mx = nd('ShaderNodeMix', data_type='RGBA'); mx.inputs[6].default_value = a; mx.inputs[7].default_value = c; L.new(th.outputs[0], mx.inputs[0]); L.new(mx.outputs[2], b.inputs[s])
    for s, a, c in (('Metallic', metal, 1), ('Roughness', rough, .3)):
        mx = nd('ShaderNodeMix', data_type='FLOAT'); mx.inputs[2].default_value = a; mx.inputs[3].default_value = c; L.new(th.outputs[0], mx.inputs[0]); L.new(mx.outputs[0], b.inputs[s])
    st = nd('ShaderNodeMapping'); st.inputs['Scale'].default_value = (3, 60, 60); st.inputs['Rotation'].default_value = (.3, .5, .7); L.new(tc.outputs['Object'], st.inputs[0]); sn = nd('ShaderNodeTexNoise'); sn.inputs['Scale'].default_value = 1.5; L.new(st.outputs[0], sn.inputs['Vector'])
    bu = nd('ShaderNodeBump'); bu.inputs['Strength'].default_value = .16; bu.inputs['Distance'].default_value = .02; L.new(sn.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
    return m


def glow(n, col, e):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = e; return m


M = dict(steel=steel('t_steel', (.40, .43, .47), .75, .34, .8), dark=steel('t_dark', (.055, .062, .072), .5, .5, .3), amber=steel('t_amber', (.86, .31, .015), .62), red=steel('t_red', (.74, .05, .025), .62),
         sheet=steel('t_sheet', (.010, .065, .19), .12, .5), line=glow('t_line', (.22, .75, 1.), 2.6), blue=steel('t_blue', (.03, .26, .62), .62), brass=steel('t_brass', (.62, .38, .12), .6, .3, 1.))


# ---------- shapes ----------
def obj(n, bm, m, bev=0, seg=3):
    me = bpy.data.meshes.new(n); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(n, me); C.objects.link(o); me.materials.append(M[m])
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = .6; b.harden_normals = True
    for p in me.polygons: p.use_smooth = True
    if not bev: me.set_sharp_from_angle(angle=.7)
    return o


def prism(n, pts, z0, z1, m, bev=.03):
    """a flat outline (x, y) given thickness from z0 to z1"""
    bm = bmesh.new(); a = [bm.verts.new((x, y, z0)) for x, y in pts]; b = [bm.verts.new((x, y, z1)) for x, y in pts]; k = len(pts); bm.faces.new(a[::-1]); bm.faces.new(b)
    for i in range(k): bm.faces.new((a[i], a[(i+1) % k], b[(i+1) % k], b[i]))
    return obj(n, bm, m, bev)


def box(n, c, s, m, bev=.03): x, y, z = c; a, b, h = (q/2 for q in s); return prism(n, [(x-a, y-b), (x+a, y-b), (x+a, y+b), (x-a, y+b)], z-h, z+h, m, bev)


def rod(n, p, q, r, m, k=24, bev=.012):
    p, q = V(p), V(q); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=k, radius1=r, radius2=r, depth=(q-p).length); bmesh.ops.transform(bm, matrix=Mx.Translation((p+q)/2) @ (q-p).to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=bm.verts); return obj(n, bm, m, bev, 2)


def place(k, loc=(0, 0, 0), rz=0): o = bpy.data.objects.new('i_'+k, MOD[k].data); C.objects.link(o); o.matrix_world = Mx.Translation(loc) @ Mx.Rotation(rz, 4, 'Z'); return o


BK = {}
def baked(d, part, loc=(0, 0, 0), rz=0, s=1):
    """a model kept as baked maps + triangles (wall, pipes, zapper)"""
    D = f'{SRC}/{d}/bake/'
    if d not in BK:
        m = bpy.data.materials.new('b_'+d); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']; T = {}
        for k in ('col', 'normal', 'rough', 'metal', 'ao'):
            a = np.nan_to_num(np.load(D+k+'.npy').astype(np.float32)); h, w = a.shape[:2]; im = bpy.data.images.new(d+k, w, h, float_buffer=True, is_data=True); p = np.ones((h, w, 4), np.float32); p[..., :3] = a[..., :3]
            if k == 'col': p[..., :3] *= .45+.55*np.clip(np.nan_to_num(np.load(D+'ao.npy').astype(np.float32))[..., :1]*1.15, 0, 1)
            im.pixels.foreach_set(p.ravel()); im.update(); im.pack(); t = N.new('ShaderNodeTexImage'); t.image = im; T[k] = t.outputs[0]
        L.new(T['col'], b.inputs['Base Color']); L.new(T['rough'], b.inputs['Roughness']); L.new(T['metal'], b.inputs['Metallic']); nm = N.new('ShaderNodeNormalMap'); L.new(T['normal'], nm.inputs['Color']); L.new(nm.outputs[0], b.inputs['Normal']); BK[d] = m
    X = np.load(D+'meshes.npz')[part].astype(float); n = len(X); me = bpy.data.meshes.new(part); me.from_pydata(X[:, :3].tolist(), [], np.arange(n).reshape(-1, 3).tolist()); me.uv_layers.new(name='uv').data.foreach_set('uv', X[:, 6:8].astype(np.float32).ravel())
    for p in me.polygons: p.use_smooth = True
    me.normals_split_custom_set_from_vertices(X[:, 3:6].tolist()); me.materials.append(BK[d]); o = bpy.data.objects.new('i_'+part, me); C.objects.link(o); o.matrix_world = Mx.Translation(loc) @ Mx.Rotation(rz, 4, 'Z') @ Mx.Scale(s, 4); return o


# ---------- the tools ----------
def rotate(d):
    n = 44; a0, a1 = math.radians(62), math.radians(62-292); R, r = 1., .70; an = [a0+(a1-a0)*i/n for i in range(n+1)]
    # a clockwise arrow bent round, its head past the end of the arc
    e = a1; hd = [(R+.24, 0), ((R+r)/2, -.52), (r-.24, 0)]; H = [(math.cos(e)*x-math.sin(e)*y, math.sin(e)*x+math.cos(e)*y) for x, y in hd]
    prism('arrow', [(R*math.cos(a), R*math.sin(a)) for a in an]+H+[(r*math.cos(a), r*math.sin(a)) for a in an[::-1]], -.12, .12, 'steel', .045)
    # which way the next piece will face
    q = -d*TAU/4; P = [(.44, 0), (-.02, .42), (-.30, .42), (-.08, 0), (-.30, -.42), (-.02, -.42)]; prism('way', [(math.cos(q)*x-math.sin(q)*y, math.sin(q)*x+math.cos(q)*y) for x, y in P], -.12, .16, 'amber', .04)


def flip():
    for s, m in ((-1, 'steel'), (1, 'amber')): prism('w%d' % s, [(s*.24, -.78), (s*1.12, -.78), (s*.24, .86)], -.16, .16, m, .05)
    for y in (-.72, -.24, .24, .72): box('h', (0, y, 0), (.13, .30, .30), 'dark', .03)
    rod('pin', (0, -1.02, 0), (0, 1.02, 0), .045, 'brass')


def blueprint():
    # a sheet laid open with both ends still rolled
    W, H = 1.0, .82; pr = []
    for i in range(29): a = i/28*TAU*1.15; r = .17-.012*a/TAU*2; pr.append((-W-math.sin(a)*r, .17-math.cos(a)*r))
    pr = pr[::-1]+[(x/8*W, 0) for x in range(-7, 8)]+[(-x, z) for x, z in pr]; bm = bmesh.new(); g = [[bm.verts.new((x, y, z)) for y in (-H, H)] for x, z in pr]
    for a, b in zip(g, g[1:]): bm.faces.new((a[0], b[0], b[1], a[1]))
    o = obj('sheet', bm, 'sheet'); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .035; s.offset = 0
    # a frame drawn on it: outline of a box in glowing lines
    c, k = (-.04, -.02), .62; h = lambda a: (c[0]+k*math.cos(math.radians(a)), c[1]+k*math.sin(math.radians(a))); P = [h(a) for a in (90, 30, -30, -90, -150, 150)]; S = list(zip(P, P[1:]+P[:1]))+[(c, P[1]), (c, P[3]), (c, P[5])]
    for (x, y), (u, v) in S: rod('l', (x, y, .045), (u, v, .045), .042, 'line', 10, 0)
    for x, y in P+[c]: rod('j', (x, y, .01), (x, y, .085), .075, 'line', 16, 0)


def disassemble():
    # one machine block pulled in two along its bolts, an arrow on each side
    for s in (-1, 1):
        z = .0; box('half', (s*.62, 0, z), (.52, 1.0, 1.0), 'steel', .07); box('band', (s*.66, 0, z), (.20, 1.05, 1.05), 'dark', .04); box('lip', (s*.35, 0, z), (.10, .86, .86), 'dark', .03)
        P = [(1.62, 0), (1.22, .46), (1.22, .19), (.98, .19), (.98, -.19), (1.22, -.19), (1.22, -.46)]; o = prism('out', [(s*x, y) for x, y in P], -.14, .14, 'red', .045); o.matrix_world = Mx.Rotation(math.radians(58), 4, 'X')
    for y in (-.28, .28):
        for q in (-.28, .28): rod('bolt', (-.02-.32, y, q), (.17, y, q), .062, 'brass', 16); rod('nut', (.10, y, q), (.20, y, q), .10, 'brass', 6)


def arrow(n, at, a, m, l=.44, w=.30, t=.16, h=.07):
    """a solid arrow lying flat, its middle at `at`, pointing along angle a"""
    P = [(l/2, 0), (0, w), (0, t*.6), (-l/2, t*.6), (-l/2, -t*.6), (0, -t*.6), (0, -w)]; o = prism(n, P, -h, h, m, .025); o.matrix_world = Mx.Translation(at) @ Mx.Rotation(a, 4, 'Z'); return o
def bounds(): bpy.context.view_layer.update(); p = [o.matrix_world @ v.co for o in C.objects for v in o.data.vertices]; return [(min(q[i] for q in p), max(q[i] for q in p)) for i in range(3)]
def conveyor():
    for i in range(2): place('beltD', (0, i, 0))
    (x0, x1), (y0, y1), (z0, z1) = bounds()
    for i in (0, 1): c = prism('way', [(0, .30), (.36, -.02), (.36, -.26), (0, .06), (-.36, -.26), (-.36, -.02)], -.04, .04, 'amber', .02); c.matrix_world = Mx.Translation(((x0+x1)/2, y0+(y1-y0)*(.27+.46*i), z1+.0))
# router: in on one side, out on the other three; junction: two ways that cross
def ways(k, L):
    place(k); b = bounds(); cx, cy = sum(b[0])/2, sum(b[1])/2
    for d, out, m in L: a = d*TAU/4; r = .82; arrow('way', (cx+math.cos(a)*r, cy+math.sin(a)*r, .12), a+(0 if out else TAU/2), m)
def router(): ways('routerD', ((3, 0, 'steel'), (0, 1, 'amber'), (1, 1, 'amber'), (2, 1, 'amber')))
def junction(): ways('juncD', ((2, 0, 'blue'), (0, 1, 'blue'), (3, 0, 'amber'), (1, 1, 'amber')))
def frame(): place('frameD')
def wall(): baked('wall', 'end'); baked('wall', 'end', (2, 0, 0), math.pi)
def pipe(): baked('pipes', 'p_elbow', (0, 0, 0), 0, .1)


ISO = (.58, -.81, .55); HIGH = (.55, -.75, .95)       # where the camera stands: beside the game's build menu pictures, or nearly above
JOBS = {**{'rotate%d' % d: (lambda d=d: rotate(d), (0, -.42, 1), 1.02) for d in range(4)}, 'flip': (flip, (.12, -.42, 1), 1.02), 'conveyor': (conveyor, HIGH, 1.02), 'pipe': (pipe, (-.45, -.75, .95), 1.02), 'frame': (frame, ISO, 1.03), 'blueprint': (blueprint, (.22, -.62, 1), 1.02),
        'wall': (wall, (.42, -.95, .42), 1.02), 'router': (router, HIGH, 1.02), 'junction': (junction, HIGH, 1.02), 'disassemble': (disassemble, (.16, -1, .62), 1.02)}

# ---------- light, camera ----------
cd = bpy.data.cameras.new('t'); cd.type = 'ORTHO'; cam = bpy.data.objects.new('t', cd); sc.collection.objects.link(cam); sc.camera = cam
w = bpy.data.worlds.new('t'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .72, .9, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .85; sc.world = w
SUN = []
for n, e, a, col in (('key', 4.2, 9, (1, .95, .87)), ('rim', 3.4, 14, (.72, .86, 1)), ('fill', 1.1, 40, (1, 1, 1))): l = bpy.data.lights.new(n, 'SUN'); l.energy = e; l.angle = math.radians(a); l.color = col; o = bpy.data.objects.new(n, l); sc.collection.objects.link(o); SUN.append(o)
sc.render.engine = 'CYCLES'; sc.cycles.samples = 96; sc.cycles.use_denoising = True; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = 512; sc.render.resolution_percentage = 100
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0; sc.view_settings.gamma = 1; sc.render.use_compositing = False; sc.render.use_sequencer = False; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'


def shoot(name, d, pad):
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); d = V(d).normalized(); q = d.to_track_quat('Z', 'Y'); R = q.to_matrix().transposed(); lo = V((9e9,)*3); hi = -lo
    for o in C.objects:
        e = o.evaluated_get(dg)
        for v in e.data.vertices:
            p = R @ (o.matrix_world @ v.co)
            for i in range(3): lo[i] = min(lo[i], p[i]); hi[i] = max(hi[i], p[i])
    c = q @ ((lo+hi)/2); cd.ortho_scale = max(hi.x-lo.x, hi.y-lo.y)*pad; cam.location = c+d*20; cam.rotation_euler = q.to_euler(); cd.clip_end = 100
    for o, v in zip(SUN, ((-.75, .85, .9), (.9, .75, -.25), (.5, -.3, 1))): o.rotation_euler = (q @ V(v)).to_track_quat('Z', 'Y').to_euler()   # the light keeps its place in the picture
    sc.render.filepath = f'{OUT}/raw/{name}.png'; bpy.ops.render.render(write_still=True); print('RES', name, flush=True)


for n, (f, d, pad) in JOBS.items():
    if ONLY and n not in ONLY: continue
    for o in list(C.objects): bpy.data.objects.remove(o)
    f(); shoot(n, d, pad)
