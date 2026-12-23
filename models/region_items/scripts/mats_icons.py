"""One transparent still of each item, for the screens and the backpack: designs=mats.py extra=mats_icons.py ; then mats_icons.jsx in Photoshop."""
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
O_ = os.path.join(os.path.dirname(BASE), 'icons'); os.makedirs(O_, exist_ok=True); import json
print('RES', json.dumps({n: [sum(len(p.vertices)-2 for p in PARTS[n]['m'].data.polygons)]+[round(max(v.co[i] for v in PARTS[n]['m'].data.vertices)-min(v.co[i] for v in PARTS[n]['m'].data.vertices), 2) for i in range(3)]+[round(max(abs(c) for v in PARTS[n]['m'].data.vertices for c in v.co), 2)] for n in names}))
scn.world = W_st; ST.hide_render = False; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.render.image_settings.color_mode = 'RGBA'; scn.render.resolution_x = scn.render.resolution_y = 512
for o in ST.objects: o.data.energy *= .55
cd.type = 'ORTHO'; only = opt['only'].split(',') if 'only' in opt else ITEMS
for k in only:
    for n, c in COLS.items(): c.hide_render = n != k
    PARTS[k]['root'].matrix_world = Mx.Scale(.1, 4); bpy.context.view_layer.update(); o = PARTS[k]['m']
    vs = [o.matrix_world @ v.co for v in o.data.vertices]; d = V((-.62, -.62, .62)).normalized(); q = (-d).to_track_quat('-Z', 'Y'); R = q.to_matrix().transposed(); p2 = [R @ v for v in vs]
    mn = V([min(p[i] for p in p2) for i in range(3)]); mx = V([max(p[i] for p in p2) for i in range(3)]); c = q @ ((mn+mx)/2); cd.ortho_scale = max(mx.x-mn.x, mx.y-mn.y)*1.12; cam.location = c+d*3; cam.rotation_euler = q.to_euler(); rend(f'{O_}/{k}.png')
print('RES icons done')
