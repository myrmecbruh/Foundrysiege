"""Open power plug: what hangs at the corner post of a frame that gets no power. A socket box clamped to the post with its lid open and
its contacts bare, a signal lamp on top, and a short braided hose with the plug pulled out.
blender -b --factory-startup -P plug.py -- OUTDIR  (cable.py of models/cable beside this file: materials, weave, lathe, box and bake come from there)
  -> OUTDIR/ps/in_*.png for cable_ps.jsx, OUTDIR/bake/*, plug.blend, still.png; then plug_pack.py
Space: metres, x into the frame along its side (0 = the frame's corner), y out of the side, z up, origin on the post at the socket's middle."""
import os
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cable.py'), encoding='utf8').read()
exec(SRC.split('R0 = .042; out = {}')[0])
import mathutils; V3 = mathutils.Vector; out = {}
mat('brass', (.62, .4, .14), .95, .3); mat('rubber', (.03, .031, .034), 0, .62); mat('lamp', (.8, .8, .8), 0, .25, 0)
me = bpy.data.meshes.new('plug'); bm = bmesh.new(); uv = bm.loops.layers.uv.new('uv'); wv = bm.loops.layers.uv.new('weave'); mats = []
def idx_(m):
    if m not in mats: mats.append(m); me.materials.append(M[m])
    return mats.index(m)
def frame_at(d, side=V3((1, 0, 0))):
    d = d.normalized(); a = (side-d*side.dot(d)).normalized(); return a, d, a.cross(d)
def turned(prof_, at, d, n=16, side=V3((1, 0, 0)), hose=False):
    """a round part: prof_ = (along, radius, material) from `at` in direction d, closed where the radius is 0"""
    a, d, c = frame_at(V3(d), side); at = V3(at); rings = []
    for y, r, *_ in prof_: rings.append([bm.verts.new(at+d*y+(a*math.cos(k/n*TAU)+c*math.sin(k/n*TAU))*r) for k in range(n)] if r > 1e-6 else [bm.verts.new(at+d*y)])
    skin(rings, [p[2] for p in prof_], n)
def skin(rings, ms, n, vs=None):
    for i in range(len(rings)-1):
        A, B = rings[i], rings[i+1]
        for k in range(n):
            q = [A[k % len(A)], A[(k+1) % len(A)], B[(k+1) % len(B)], B[k % len(B)]]; u = [k, k+1, k+1, k]; w = [i, i, i+1, i+1]; keep = [j for j in range(4) if q[j] not in q[:j]]
            if len(keep) < 3: continue
            f = bm.faces.new([q[j] for j in keep]); f.material_index = idx_(ms[i]); f.smooth = True
            for l, j in zip(f.loops, keep): l[wv].uv = (u[j]/n, vs[w[j]] if vs else 0)
def slab(m, c, s, bev=.006, rot=None, piv=None):
    b2 = bmesh.new(); bmesh.ops.create_cube(b2, size=1)
    for v in b2.verts: v.co = V3((v.co.x*s[0]+c[0], v.co.y*s[1]+c[1], v.co.z*s[2]+c[2]))
    bmesh.ops.bevel(b2, geom=b2.edges[:], offset=bev, segments=2, affect='EDGES')
    if rot: bmesh.ops.rotate(b2, cent=V3(piv), matrix=mathutils.Matrix.Rotation(math.radians(rot[1]), 3, rot[0]), verts=b2.verts)
    t = bpy.data.meshes.new('t'); b2.to_mesh(t); n0 = len(bm.faces); bm.from_mesh(t); bm.faces.ensure_lookup_table(); i = idx_(m)
    for f in bm.faces[n0:]: f.material_index = i; f.smooth = True
# clamp round the post, two bolted straps
for z in (-.1, .1):
    slab('dark', (.06, .012, z), (.19, .05, .045)); turned([(0, .017, 'steel'), (.014, .017, 'steel'), (.02, .011, 'steel'), (.02, 0, 'steel')], (.135, .036, z), (0, 1, 0), 12)
# the box: back, four walls, so the inside is really hollow; contacts on an insulating block
X, W, H, Y0, Y1, T = .075, .23, .29, .035, .15, .02
slab('steel', (X, Y0+.01, 0), (W, .02, H)); [slab('steel', (X+s*(W/2-T/2), (Y0+Y1)/2, 0), (T, Y1-Y0, H)) for s in (-1, 1)]; [slab('steel', (X, (Y0+Y1)/2, s*(H/2-T/2)), (W, Y1-Y0, T)) for s in (-1, 1)]
slab('yellow', (X, Y1-.012, H/2+.004), (W+.012, .018, .012), .003); slab('yellow', (X, Y1-.012, -H/2-.004), (W+.012, .018, .012), .003)
slab('rubber', (X, .072, 0), (.17, .045, .22), .01)
for dx, dz in ((-.042, .045), (.042, .045), (0, -.045)): turned([(0, .03, 'brass'), (.012, .03, 'brass'), (.014, .022, 'brass'), (.004, .02, 'dark'), (.002, 0, 'dark')], (X+dx, .094, dz), (0, 1, 0), 16)
# lid, swung open on the side away from the corner
hx = X+W/2+.004; slab('steel', (hx-W/2, Y1+.012, 0), (W, .02, H), .007, ('Z', -118), (hx, Y1+.004, 0)); slab('dark', (hx-W/2, Y1-.001, 0), (W-.06, .008, H-.06), .003, ('Z', -118), (hx, Y1+.004, 0))
for z in (-.085, .085): turned([(-.03, 0, 'dark'), (-.03, .013, 'dark'), (.03, .013, 'dark'), (.03, 0, 'dark')], (hx, Y1+.004, z), (0, 0, 1), 14)
# signal lamp in a guard ring
turned([(0, .056, 'dark'), (.018, .056, 'dark'), (.026, .048, 'steel'), (.03, .042, 'steel')], (X, .092, H/2), (0, 0, 1), 20)
turned([(.02, .04, 'lamp'), (.05, .039, 'lamp'), (.068, .032, 'lamp'), (.08, .019, 'lamp'), (.084, 0, 'lamp')], (X, .092, H/2), (0, 0, 1), 20)
# hose: out of the box's floor, a lazy bend, hanging clear of the frame, the plug turned a little towards you
turned([(-.004, .062, 'steel'), (.03, .062, 'steel'), (.036, .052, 'dark'), (.06, .056, 'rubber'), (.075, .047, 'rubber'), (.09, .053, 'rubber'), (.105, .044, 'rubber'), (.118, .049, 'rubber'), (.13, .036, 'rubber')], (X, .092, -H/2), (0, 0, -1), 18)
P = [V3(p) for p in ((X, .092, -.25), (X-.004, .096, -.34), (X+.015, .125, -.46), (X+.065, .17, -.57), (X+.1, .2, -.68), (X+.09, .225, -.78))]
def cr(t):
    i = min(int(t), len(P)-2); f = t-i; a, b, c, d = P[max(0, i-1)], P[i], P[i+1], P[min(len(P)-1, i+2)]; return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
N = 22; pts = [cr(i*(len(P)-1)/N) for i in range(N+1)]; ln = [0]; rings = []; n = 14; side = V3((1, 0, 0))
for i in range(N): ln.append(ln[-1]+(pts[i+1]-pts[i]).length)
for i, p in enumerate(pts):
    a, d, c = frame_at(pts[min(N, i+1)]-pts[max(0, i-1)], side); side = a; rings.append([bm.verts.new(p+(a*math.cos(k/n*TAU)+c*math.sin(k/n*TAU))*.04) for k in range(n)])
skin(rings, ['hose']*N, n, ln); nh = N*n
E_ = pts[-1]; D_ = (pts[-1]-pts[-2]).normalized()
turned([(-.05, .043, 'rubber'), (-.03, .056, 'rubber'), (-.012, .046, 'rubber'), (.004, .06, 'rubber'), (.02, .05, 'steel'), (.025, .074, 'steel'), (.1, .08, 'steel'), (.108, .073, 'steel'), (.11, .078, 'yellow'), (.13, .078, 'yellow'), (.134, .07, 'dark'), (.185, .07, 'dark'), (.188, .062, 'dark'), (.15, .058, 'rubber'), (.15, 0, 'rubber')], E_, D_, 20, side)
a, d, c = frame_at(D_, side)
for k in range(3): q = E_+a*math.cos(k/3*TAU+.5)*.032+c*math.sin(k/3*TAU+.5)*.032; turned([(.14, .013, 'brass'), (.215, .013, 'brass'), (.226, .008, 'brass'), (.228, 0, 'brass')], q, D_, 12, side)
for s in (-1, 1): q = E_+d*.062+a*s*.082; turned([(-.03, 0, 'dark'), (-.03, .012, 'dark'), (.03, .012, 'dark'), (.03, 0, 'dark')], q, D_, 10, side)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); me.set_sharp_from_angle(angle=math.radians(42)); o = bpy.data.objects.new('plug', me); scn.collection.objects.link(o); obs = [o]
# picture layout as the cable's: the hose is an upright strip on the left, the rest is unwrapped beside it
hose_ = mats.index('hose'); bpy.context.view_layer.objects.active = o; o.select_set(True); me.uv_layers.active = me.uv_layers['uv']
for p in me.polygons: p.select = p.material_index != hose_
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.004); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, margin=.005); bpy.ops.object.mode_set(mode='OBJECT')
ud, wd = me.uv_layers['uv'].data, me.uv_layers['weave'].data
for p in me.polygons:
    for l in p.loop_indices:
        if p.material_index == hose_: ud[l].uv = (.012+.223*wd[l].uv[0], .004+.992*wd[l].uv[1]/ln[-1])
        else: ud[l].uv = (.25+ud[l].uv[0]*.745, .003+ud[l].uv[1]*.994)
cn = me.corner_normals; me.calc_loop_triangles(); lamp = mats.index('lamp'); X_ = np.array([(*me.vertices[me.loops[l].vertex_index].co, *cn[l].vector, *ud[l].uv, t.material_index == lamp) for t in me.loop_triangles for l in t.loops], np.float32)
np.savez(D+'bake/plug.npz', plug=X_); print('RES tris', len(X_)//3, flush=True); RES = 1024
exec(SRC.split('# ---- bake ----')[1].replace('cable.blend', 'plug.blend'))
# a look at it
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); scn.collection.objects.link(cam); cam.data.lens = 60; cam.location = (.85, 2.3, .25); cam.rotation_euler = (V3((.1, .1, -.32))-cam.location).to_track_quat('-Z', 'Y').to_euler(); scn.camera = cam
for loc, e in (((2, 3, 2), 160), ((-2, 2, 1), 60)): L_o = bpy.data.objects.new('l', bpy.data.lights.new('l', 'AREA')); L_o.data.energy = e; L_o.data.size = 1.5; L_o.location = loc; L_o.rotation_euler = (V3((0, 0, -.3))-L_o.location).to_track_quat('-Z', 'Y').to_euler(); scn.collection.objects.link(L_o)
scn.view_settings.view_transform = 'AgX'; scn.world.use_nodes = True; scn.world.node_tree.nodes['Background'].inputs[0].default_value = (.35, .4, .45, 1); scn.render.resolution_x = 700; scn.render.resolution_y = 900; scn.cycles.samples = 64; scn.render.filepath = D+'still.png'; bpy.ops.render.render(write_still=True)
