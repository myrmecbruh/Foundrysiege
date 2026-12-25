"""The Zapper's toolbar picture. Lives beside zapper/scripts/zt.py: zt.py -- designs=halo2.py extra=icon.py  -> tool_icons/raw/zapper.png"""
n = 'halo2'; m = opt.get('pose', 'mine'); show(n, m, 'st'); bounds(n); setpose(n, m); bpy.context.view_layer.update()
P = PARTS[n]; O_ = os.path.join(os.path.dirname(os.path.dirname(BASE)), 'tool_icons', 'raw'); os.makedirs(O_, exist_ok=True)
for q in ST.objects:
    if q.type != 'LIGHT': q.hide_render = True
for q in list(scn.collection.all_objects):
    if q.type == 'MESH' and q.name.split('.')[0].find('cable') >= 0: q.hide_render = True
obs = [q for q in COLS[n].all_objects if q.type == 'MESH' and not q.hide_render]
Rw = P['root'].matrix_world.to_3x3().normalized(); d = (Rw @ V((.30, -.80, .52))).normalized(); q = d.to_track_quat('Z', 'Y'); R = q.to_matrix().transposed(); p2 = [R @ (o.matrix_world @ v.co) for o in obs for v in o.data.vertices]
mn = V([min(p[i] for p in p2) for i in range(3)]); mx = V([max(p[i] for p in p2) for i in range(3)]); cd.type = 'ORTHO'; cd.ortho_scale = max(mx.x-mn.x, mx.y-mn.y)*1.03; cam.location = q @ ((mn+mx)/2)+d*3; cam.rotation_euler = q.to_euler()
print('RES parts', [o.name for o in obs], cd.ortho_scale)
W_ = bpy.data.worlds.new('icon'); W_.use_nodes = True; W_.node_tree.nodes['Background'].inputs[0].default_value = (.62, .72, .9, 1); W_.node_tree.nodes['Background'].inputs[1].default_value = .85; scn.world = W_
for o in list(bpy.data.objects):
    if o.type == 'LIGHT': o.hide_render = True
for e, col, v in ((4.2, (1, .95, .87), (-.75, .85, .9)), (3.4, (.72, .86, 1), (.9, .75, -.25)), (1.1, (1, 1, 1), (.5, -.3, 1))): l = bpy.data.lights.new('i', 'SUN'); l.energy = e; l.color = col; l.angle = .2; o = bpy.data.objects.new('i', l); scn.collection.objects.link(o); o.rotation_euler = (q @ V(v)).to_track_quat('Z', 'Y').to_euler()
scn.render.engine = 'CYCLES'; scn.cycles.samples = 96; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.view_settings.view_transform = 'Standard'; scn.view_settings.look = 'None'; scn.view_settings.exposure = 0
scn.render.image_settings.file_format = 'PNG'; scn.render.image_settings.color_mode = 'RGBA'; scn.render.resolution_x = scn.render.resolution_y = 512; scn.render.resolution_percentage = 100; rend(O_+'/'+opt.get('name', 'zapper')+'.png'); print('RES zapper')
