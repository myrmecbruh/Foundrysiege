"""Metal scraps thrown off machines when they are hit, taken apart or destroyed. Blender's Python: python models/bursts/scraps.py [still.png]
Writes js/79-scrap-data.js (layout of 63-hit-fx-data.js) and models/bursts/scraps.blend."""
import bpy, bmesh, sys, math, random, struct, base64, json, os
from mathutils import Vector as V, Matrix as M, noise
bpy.ops.wm.read_factory_settings(use_empty=True); R = random.Random(4); rr = R.uniform
def plate(sd):  # torn, buckled piece of armour sheet with one clean cut edge
    bm = bmesh.new(); n = 9; ring = []
    for i in range(n):
        a = i/n*math.tau; r = .5*rr(.62, 1.05); x, y = math.cos(a)*r, math.sin(a)*r*.72; ring.append(bm.verts.new((x, max(y, -.24) if sd % 2 else min(y, .22), 0)))
    f = bm.faces.new(ring); bmesh.ops.poke(bm, faces=[f]); bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if not e.is_boundary], cuts=1); bmesh.ops.triangulate(bm, faces=bm.faces)
    for v in bm.verts: v.co.z = .24*noise.noise(V((v.co.x*1.9+sd*3, v.co.y*1.9, sd)))+.34*v.co.x**2*(1 if sd % 2 else -1)
    bm.normal_update(); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.055); return bm
def tube(pts, w, h, n=4):  # bar swept along points
    bm = bmesh.new(); rings = []
    for i, p in enumerate(pts):
        d = (pts[min(i+1, len(pts)-1)]-pts[max(0, i-1)]).normalized(); s = d.cross(V((0, .3, 1))).normalized(); u = s.cross(d)
        rings.append([bm.verts.new(p+s*w*math.cos(a)+u*h*math.sin(a)) for a in [(k+.5)/n*math.tau for k in range(n)]])
    for a, b in zip(rings, rings[1:]):
        for k in range(n): bm.faces.new((a[k], a[(k+1) % n], b[(k+1) % n], b[k]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1]); return bm
def bar(sd): return tube([V((-.5+i/5, .22*math.sin(i/5*2.2+sd), .16*math.cos(i*1.1+sd))) for i in range(6)], .075, .05)
def bolt(sd):  # hex head bolt, shank slightly bent
    bm = tube([V((-.5, 0, 0)), V((-.28, 0, 0))], .23, .23, 6); b2 = tube([V((-.28, 0, 0)), V((.1, 0, .01)), V((.5, 0, .07))], .1, .1, 6); me = bpy.data.meshes.new('t'); b2.to_mesh(me); bm.from_mesh(me); return bm
def coil(sd): return tube([V((-.5+i/22, .2*math.cos(i*.95), .2*math.sin(i*.95))) for i in range(23)], .035, .035, 3)  # snapped spring
def link(sd):  # a belt blade's hinge: bent angle iron
    bm = bmesh.new(); P = [(-.5, 0), (-.05, .02), (0, .42), (.06, .42), (.03, -.05), (-.5, -.06)]; a = [bm.verts.new((x, -.2, z)) for x, z in P]; b = [bm.verts.new((x+.03, .2, z*1.1)) for x, z in P]
    bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(6): bm.faces.new((a[i], b[i], b[(i+1) % 6], a[(i+1) % 6]))
    return bm
blob, idx = b'', {}
for i, (k, fn, sd) in enumerate([('scrap0', plate, 1), ('scrap1', plate, 2), ('scrap2', bar, 1), ('scrap3', bolt, 1), ('scrap4', coil, 1), ('scrap5', link, 1), ('scrap6', plate, 5)]):
    bm = fn(sd); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.triangulate(bm, faces=bm.faces); lo = V([min(v.co[a] for v in bm.verts) for a in range(3)]); hi = V([max(v.co[a] for v in bm.verts) for a in range(3)])
    for v in bm.verts: v.co = (v.co-(lo+hi)/2)/max(hi-lo)
    bm.normal_update(); idx[k] = [len(blob), len(bm.faces)*3]
    for f in bm.faces:
        for v in f.verts: blob += struct.pack('<3h3b', *[round(x*16000) for x in (v.co.x, v.co.z, -v.co.y)], *[round(x*127) for x in (f.normal.x, f.normal.z, -f.normal.y)])
    me = bpy.data.meshes.new(k); bm.to_mesh(me); ob = bpy.data.objects.new(k, me); bpy.context.collection.objects.link(ob); ob.location = (i*1.4, 0, .5); print(k, len(bm.faces))
open('js/79-scrap-data.js', 'w', newline='\n').write("// metal scraps from Blender (models/bursts/scraps.py), used by 80-bursts.js\nconst SCPIDX="+json.dumps(idx, separators=(',', ':'))+",SCPB64='"+base64.b64encode(blob).decode()+"';\n")
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('models/bursts/scraps.blend'), compress=True)
if sys.argv[-1].endswith('.png'):
    sc = bpy.context.scene; mt = bpy.data.materials.new('m'); mt.use_nodes = True; b = mt.node_tree.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = .8; b.inputs['Roughness'].default_value = .4; b.inputs['Base Color'].default_value = (.35, .36, .38, 1)
    for o in bpy.data.objects: o.data.materials.append(mt)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.6, .65, .7, 1)
    bpy.ops.object.light_add(type='SUN', rotation=(.7, .4, 0)); bpy.context.object.data.energy = 4; bpy.ops.object.camera_add(location=(4.2, -8, 4)); c = bpy.context.object; c.data.type = 'ORTHO'; c.data.ortho_scale = 10; c.rotation_euler = (V((4.2, 0, .5))-c.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = c
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.render.resolution_x, sc.render.resolution_y = 1200, 260; sc.render.filepath = sys.argv[-1]; bpy.ops.render.render(write_still=True)
