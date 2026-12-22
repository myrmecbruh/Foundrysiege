"""Pictures of the three ores for the product screens, cut from the mineral models. blender -b set3.blend -P ores.py"""
import bpy, math
from mathutils import Vector as V, Matrix as Mx
O_ = 'Z:/Claude_playground/foundry-siege-models/fab/icons/'; s = bpy.context.scene; bpy.context.view_layer.update()
dep = bpy.context.evaluated_depsgraph_get(); ms = [o for o in s.objects if o.type == 'MESH']; pick = {}
for k in ('io', 'co', 'coal'):
    L = [o for o in ms if o.name.split('.')[0] == k]; ctr = lambda o: sum((o.matrix_world @ V(c) for c in o.bound_box), V())/8; big = max(L, key=lambda o: o.dimensions.length); c = ctr(big); r = big.dimensions.length*.62
    pick[k] = sorted((o for o in L if (ctr(o)-c).length < r), key=lambda o: (ctr(o)-c).length)[:60]; print('RES', k, len(pick[k]), round(r, 2))
for o in list(s.objects):
    if o.type in ('LIGHT', 'CAMERA'): bpy.data.objects.remove(o)
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); s.collection.objects.link(cam); s.camera = cam; cd.type = 'ORTHO'
w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .4, .48, 1); s.world = w
for d_, e in (((-.3, .8, -1), 3.4), ((.9, .2, -.5), 1.8)):
    l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.angle = .3; o = bpy.data.objects.new('l', l); s.collection.objects.link(o); o.rotation_euler = V(d_).to_track_quat('-Z', 'Y').to_euler()
s.render.engine = 'BLENDER_EEVEE'; s.render.film_transparent = True; s.render.use_compositing = False; s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.view_settings.exposure = 0; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.resolution_x = s.render.resolution_y = 512; s.render.resolution_percentage = 100
for k, L in pick.items():
    for o in s.objects:
        if o.type not in ('LIGHT', 'CAMERA'): o.hide_render = o not in L
    d = V((-.62, -.62, .62)).normalized(); q = (-d).to_track_quat('-Z', 'Y'); R = q.to_matrix().transposed(); p = [R @ (o.matrix_world @ v.co) for o in L for v in o.data.vertices]
    mn = V([min(x[i] for x in p) for i in range(3)]); mx = V([max(x[i] for x in p) for i in range(3)]); c = q @ ((mn+mx)/2); S = (mx-mn).length; cd.ortho_scale = max(mx.x-mn.x, mx.y-mn.y)*1.12; cd.clip_end = S*9; cam.location = c+d*S*3; cam.rotation_euler = q.to_euler()
    s.render.filepath = O_+k+'.png'; bpy.ops.render.render(write_still=True); print('RES', k, 'done')
