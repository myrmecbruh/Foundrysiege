"""blender -b --factory-startup --python lm.py -- <output folder>
The liquid metal a destroyed drone leaves behind: one heap for the game (lm.json + lm.bin, the enemies' 20-byte corners) and its
backpack picture (lm_render.png, finished in Photoshop by lm_icon.jsx). A heavy bead that has gathered itself up, with a crest still settling and stray beads round it."""
import bpy, sys, json, math, numpy as np
from mathutils import Vector
out = sys.argv[sys.argv.index('--')+1]; scn = bpy.context.scene; A = np.array
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def metal():
    m = bpy.data.materials.new('LiquidMetal'); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (.32, .31, .36, 1); b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = .05; return m
MET = metal()
# heap: broad foot, shoulder, a crest that leans and curls over
pts = [((0, 0, .02), .62), ((.26, .1, .02), .46), ((-.3, -.08, 0), .44), ((.02, -.3, 0), .38), ((-.04, .3, 0), .36), ((.02, 0, .26), .42), ((-.04, .03, .46), .31), ((-.02, .05, .62), .23), ((.05, .06, .75), .17), ((.14, .06, .83), .13)]
pts += [((.74*math.cos(a), .74*math.sin(a), .0), r) for a, r in ((.5, .17), (2.2, .2), (3.7, .13), (5.2, .21))]      # beads being drawn in
pts += [((1.0*math.cos(a), 1.0*math.sin(a), .0), r) for a, r in ((1.35, .12), (4.5, .14), (2.75, .09))]
def heap(res, pts=pts):
    mb = bpy.data.metaballs.new('h'); mb.resolution = mb.render_resolution = res; mb.threshold = .12
    for p, r in pts: e = mb.elements.new(); e.co = p; e.radius = r
    o = bpy.data.objects.new('h', mb); scn.collection.objects.link(o); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    o = bpy.data.objects.new('liquid_metal', me); scn.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    # cut flat where it lies on the ground
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.bisect(plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); bpy.ops.object.mode_set(mode='OBJECT')
    me.materials.clear(); me.materials.append(MET)
    for p in me.polygons: p.use_smooth = True
    return o
o = heap(.045); n = sum(len(p.vertices)-2 for p in o.data.polygons)
d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, 900/n); d.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
me = o.data; me.calc_loop_triangles(); P = A([v.co[:] for v in me.vertices]); N = A([v.normal[:] for v in me.vertices]); mx = float(np.abs(P).max()*1.02); T = A([t.vertices[:] for t in me.loop_triangles], '<u2')
V = np.zeros(len(P), dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('j', 'u1', 4), ('w', 'u1', 4)]); g = lambda q: np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1)
V['p'][:, :3] = np.round(g(P)*32767/mx); V['n'][:, :3] = np.round(g(N)*127); V['w'][:, 0] = 255; B = bytearray(V.tobytes()); B.extend(b'\0'*(-len(B) % 4)); i = len(B); B.extend(T.tobytes()); B.extend(b'\0'*(-len(B) % 4))
json.dump(dict(scale=mx, v=0, nv=len(P), i=i, ni=int(T.size)), open(out+'/lm.json', 'w')); open(out+'/lm.bin', 'wb').write(B); print('MESH', len(T), 'tris', P.min(0).round(2), P.max(0).round(2))
# picture: the same heap, fine, under two soft windows and a magenta strip
o.hide_render = True; f = heap(.02, pts[:-3])  # without the far beads: it has to read at 48 pixels
def light(loc, size, e, col):
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = e; l.color = col; q = bpy.data.objects.new('l', l); q.location = loc; q.rotation_euler = (Vector((0, 0, .3))-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); scn.collection.objects.link(q)
light((-2.4, -2.6, 3.4), (2.2, 1.2), 260, (1, 1, 1)); light((3, -1, 2.2), (.7, 2.6), 170, (.8, .88, 1)); light((1.5, 3, 1.2), (3, .5), 260, (1, .12, .62)); light((-3, .8, .9), (.4, 2.4), 110, (1, .2, .7)); light((0, -3.6, .5), (3, .35), 45, (.75, .8, 1))
w = bpy.data.worlds.new('w'); scn.world = w; w.use_nodes = True; bg = next(x for x in w.node_tree.nodes if x.type == 'BACKGROUND'); bg.inputs[0].default_value = (.2, .2, .25, 1); bg.inputs[1].default_value = 1
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 1.95; k = bpy.data.objects.new('c', c); k.location = (0, -4, 3); k.rotation_euler = (Vector((0, 0, .27))-k.location).to_track_quat('-Z', 'Y').to_euler(); scn.collection.objects.link(k); scn.camera = k
scn.render.engine = 'CYCLES'; scn.cycles.samples = 96; scn.render.film_transparent = True; scn.render.resolution_x = scn.render.resolution_y = 512; scn.view_settings.view_transform = 'Standard'
scn.render.filepath = out+'/lm_render.png'; bpy.ops.wm.save_as_mainfile(filepath=out+'/liquid_metal.blend', compress=True); bpy.ops.render.render(write_still=True); print('DONE')
