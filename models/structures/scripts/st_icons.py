"""Toolbar pictures of the structure pieces: zt.py -- designs=pieces.py extra=st_icons.py only=floorB,wallA,wallB,wallC,rampB,roofC views=no -> icons/raw/<name>.png, then st_icons.jsx. Light as in tool_icons/scripts/zapper_icon.py"""
for c in list(TG.values())+[WL, FX, VM, ST]: c.hide_render = True
d = V((.62, -.75, .62)).normalized(); q = d.to_track_quat('Z', 'Y'); R = q.to_matrix().transposed()
W_ = bpy.data.worlds.new('icon'); W_.use_nodes = True; W_.node_tree.nodes['Background'].inputs[0].default_value = (.62, .72, .9, 1); W_.node_tree.nodes['Background'].inputs[1].default_value = .85; scn.world = W_
for o in list(bpy.data.objects):
    if o.type == 'LIGHT': o.hide_render = True
for e, col, v in ((4.2, (1, .95, .87), (-.75, .85, .9)), (3.4, (.72, .86, 1), (.9, .75, -.25)), (1.1, (1, 1, 1), (.5, -.3, 1))): l = bpy.data.lights.new('i', 'SUN'); l.energy = e; l.color = col; l.angle = .2; o = bpy.data.objects.new('i', l); scn.collection.objects.link(o); o.rotation_euler = (q @ V(v)).to_track_quat('Z', 'Y').to_euler()
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get("spp", 96)); scn.cycles.use_denoising = True; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.view_settings.view_transform = 'Standard'; scn.view_settings.look = 'None'; scn.view_settings.exposure = 0
scn.render.image_settings.file_format = 'PNG'; scn.render.image_settings.color_mode = 'RGBA'; scn.render.resolution_x = scn.render.resolution_y = 512; scn.render.resolution_percentage = 100; OI = os.path.join(os.path.dirname(BASE), 'icons', 'raw'); os.makedirs(OI, exist_ok=True)
for k in list(CON):
    for n, c in COLS.items(): c.hide_render = n != k
    PARTS[k]['root'].matrix_world = Mx.Scale(.02, 4); bpy.context.view_layer.update()
    obs = [o for q in (COLS[k],) for o in q.all_objects if o.type == 'MESH']; d = V((.62, -.75, .62)).normalized(); q = d.to_track_quat('Z', 'Y'); R = q.to_matrix().transposed(); p2 = [R @ (o.matrix_world @ v.co) for o in obs for v in o.data.vertices]
    mn = V([min(p[i] for p in p2) for i in range(3)]); mx = V([max(p[i] for p in p2) for i in range(3)]); cd.type = 'ORTHO'; cd.ortho_scale = max(mx.x-mn.x, mx.y-mn.y)*1.03; cam.location = q @ ((mn+mx)/2)+d*4; cam.rotation_euler = q.to_euler()
    rend(OI+f'/{k}.png'); print('RES', k, flush=True)
