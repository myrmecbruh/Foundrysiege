"""World markers: range ring dash, port sign (pad, post, arrow), warning plate of the invasion ring, corner clamp of the disassemble box.
blender -b --factory-startup -P markers.py -- OUTDIR  -> 81-marker-data.js, markers.blend, markers.png. Game axes in the data: x right, y up, z = -Blender y. Coloured by the game."""
import bpy, sys, os, math, json, struct, base64
from mathutils import Vector as V
D = sys.argv[sys.argv.index('--')+1].replace('\\', '/').rstrip('/')+'/'; os.makedirs(D, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); scn = bpy.context.scene; PARTS = {}; cur = None
def poly(pts, z0, z1, bev=.008, at=(0, 0, 0), tilt=None):
    a = sum(p[0]*q[1]-q[0]*p[1] for p, q in zip(pts, pts[1:]+pts[:1])); pts = pts if a > 0 else pts[::-1]; n = len(pts); me = bpy.data.meshes.new(cur)
    me.from_pydata([(x, y, z0) for x, y in pts]+[(x, y, z1) for x, y in pts], [], [tuple(reversed(range(n))), tuple(range(n, 2*n))]+[(i, (i+1) % n, (i+1) % n+n, i+n) for i in range(n)])
    if tilt: me.transform(tilt)
    o = bpy.data.objects.new(cur, me); o.location = at; scn.collection.objects.link(o); m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = 1; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(30); PARTS[cur].append(o); return o
def new(k): global cur; cur = k; PARTS[k] = []
rect = lambda x0, x1, y0, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
def rect_(x0, x1, y0, y1, c): return [(x0+c, y0), (x1-c, y0), (x1, y0+c), (x1, y1-c), (x1-c, y1), (x0+c, y1), (x0, y1-c), (x0, y0+c)]
# range dash, 2 m long, inner side = -y (game +z): a low armoured rail, a stepped cap, a barbed tick that points at the turret
new('dash'); poly([(-.9, .05), (-.8, .12), (.8, .12), (.9, .05), (.9, -.02), (.8, -.06), (-.8, -.06), (-.9, -.02)], 0, .05, .014)
for s in (-1, 1): poly(rect_(min(s*.22, s*.7), max(s*.22, s*.7), -.02, .085, .025), .05, .085, .012); poly(rect_(min(s*.76, s*.84), max(s*.76, s*.84), -.09, .15, .018), 0, .075, .012)
poly([(-.17, -.02), (-.07, -.08), (0, -.34), (.07, -.08), (.17, -.02), (.12, .1), (-.12, .1)], 0, .07, .016); poly([(-.07, 0), (0, -.17), (.07, 0), (.04, .05), (-.04, .05)], .07, .105, .012)
# port sign: pad = four corner clamps and the thin rails between them, 88 cm square
new('pad')
for sx in (-1, 1):
    for sy in (-1, 1): poly([(sx*a, sy*b) for a, b in ((.44, .2), (.44, .4), (.4, .44), (.2, .44), (.23, .385), (.34, .385), (.385, .34), (.385, .23))], 0, .06, .012); poly([(sx*a, sy*b) for a, b in ((.33, .39), (.39, .39), (.39, .33), (.41, .33), (.42, .4), (.4, .42), (.33, .41))], .06, .085, .008)
for s in (-1, 1): poly(rect(-.19, .19, s*.412-.012, s*.412+.012), 0, .03, .005); poly(rect(s*.412-.012, s*.412+.012, -.19, .19), 0, .03, .005)
# post in the middle of the lane, +x = towards the machine: foot, mast, head, and a guide rail that climbs 40 degrees to the machine (v1.89), so an arrow's
# direction shows from the front, the side and above alike: inputs climb into the machine, outputs slide down out of it. An open gate marks the machine's end
from mathutils import Matrix as Mx
SL = Mx.Translation((0, 0, 1.3)) @ Mx.Rotation(-math.radians(40), 4, 'Y')
new('post'); poly(rect_(-.09, .09, -.09, .09, .03), 0, .04, .012); poly(rect_(-.055, .055, -.055, .055, .02), .04, .14, .014); poly(rect_(-.022, .022, -.022, .022, .008), .14, 1.24, .003); poly(rect_(-.05, .05, -.045, .045, .014), 1.19, 1.27, .01)
poly(rect(-.56, .56, -.016, .016), -.016, .016, .005, tilt=SL); poly(rect_(-.09, .09, -.04, .04, .014), -.04, .022, .01, tilt=SL); poly(rect_(-.59, -.53, -.05, .05, .012), -.03, .035, .008, tilt=SL)
for t in (-1, 1): poly(rect_(.53, .59, min(t*.27, t*.33), max(t*.27, t*.33), .012), -.03, .3, .012, tilt=SL)
poly(rect_(.53, .59, -.33, .33, .012), -.045, .012, .01, tilt=SL); poly(rect_(.53, .59, -.33, .33, .012), .27, .32, .012, tilt=SL)
# solid arrow, points along +x, 50 cm long, middle at the origin; also the big arrow over a conveyor preview
new('arrow')
def solid(rings, bev):  # box rings (x, half width, half height) joined into one body
    n = len(rings); vs = [(x, a*w, b*h) for x, w, h in rings for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; fs = [(3, 2, 1, 0), tuple(4*n-4+q for q in range(4))]+[(4*r+q, 4*r+(q+1) % 4, 4*r+4+(q+1) % 4, 4*r+4+q) for r in range(n-1) for q in range(4)]
    me = bpy.data.meshes.new(cur); me.from_pydata(vs, [], fs); o = bpy.data.objects.new(cur, me); scn.collection.objects.link(o); m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = 1; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(30); PARTS[cur].append(o)
solid([(-.25, .075, .04), (.0, .075, .04), (-.03, .23, .11), (.25, .014, .012)], .009)
# warning plate of the invasion ring, points inwards (-y), 1.6 m wide
new('warn'); poly([(-.8, .2), (.8, .2), (.64, -.02), (.2, -.02), (0, -.5), (-.2, -.02), (-.64, -.02)], 0, .09, .025); poly([(-.13, .02), (.13, .02), (0, -.3)], .09, .14, .02)
for s in (-1, 1): poly([(s*a, b) for a, b in ((.3, .06), (.58, .06), (.67, .15), (.3, .15))], .09, .125, .014)
# corner clamp: three equal arms, 1 m, the corner itself at the origin, arms along +x, +y, +z
new('corner')
for T in (Mx(((1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1))), Mx(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1))), Mx(((0, 1, 0, 0), (0, 0, 1, 0), (1, 0, 0, 0), (0, 0, 0, 1)))):
    poly([(-.1, -.1), (.86, -.1), (1, .0), (.86, .05), (.34, .05), (.05, .34), (.05, .86), (0, 1), (-.1, .86)], -.1, -.02, .024, tilt=T)
    poly([(.42, -.07), (.8, -.07), (.86, -.02), (.8, .015), (.42, .015)], -.14, -.1, .012, tilt=T)
dg = bpy.context.evaluated_depsgraph_get(); idx = {}; blob = b''
for k, L in PARTS.items():
    n = 0; idx[k] = [len(blob), 0]
    for o in L:
        me = o.evaluated_get(dg).to_mesh(); me.calc_loop_triangles()
        for t in me.loop_triangles:
            if k in ('dash', 'pad', 'warn') and t.normal.z < -.3: continue      # undersides lie on the ground
            for v in t.vertices: c = me.vertices[v].co+o.location; blob += struct.pack('<3h3b', *[round(max(-2, min(2, q))*16000) for q in (c.x, c.z, -c.y)], *[round(q*127) for q in (t.normal.x, t.normal.z, -t.normal.y)]); n += 1
    idx[k][1] = n
open(D+'81-marker-data.js', 'w', newline='\n').write('// world markers from Blender (models/markers/markers.py), used by 83-markers.js\nconst MKIDX='+json.dumps(idx, separators=(',', ':'))+",MKB64='"+base64.b64encode(blob).decode()+"';\n"); print('RES tris', {k: v[1]//3 for k, v in idx.items()})
C = dict(dash=(1, .62, .08), pad=(.1, .45, 1), post=(.1, .45, 1), arrow=(.1, .45, 1), warn=(1, .06, .03), corner=(1, .08, .05)); P = dict(dash=(-1.6, 1, 0), pad=(.6, 1, 0), post=(.6, 1, 0), arrow=(-.3, .2, 1.3), warn=(2.2, 1, 0), corner=(-1.2, -1, .1))
for k, L in PARTS.items():
    m = bpy.data.materials.new(k); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*C[k], 1); b.inputs['Metallic'].default_value = .3; b.inputs['Roughness'].default_value = .4; b.inputs['Emission Color'].default_value = (*C[k], 1); b.inputs['Emission Strength'].default_value = .35
    for o in L: o.data.materials.append(m); o.location = P[k]
w = bpy.data.worlds.new('w'); scn.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.25, .28, .32, 1); bpy.ops.object.light_add(type='SUN', rotation=(.7, .3, 0)); bpy.context.object.data.energy = 3
bpy.ops.object.camera_add(location=(.6, -5.4, 3.6)); c = bpy.context.object; c.rotation_euler = (V((.4, .3, .5))-c.location).to_track_quat('-Z', 'Y').to_euler(); scn.camera = c; bpy.ops.wm.save_as_mainfile(filepath=D+'markers.blend', compress=True)
scn.render.engine = 'CYCLES'; scn.cycles.samples = 24; scn.cycles.use_denoising = False; scn.render.resolution_x, scn.render.resolution_y = 1100, 620; scn.render.filepath = D+'markers.png'; bpy.ops.render.render(write_still=True)
