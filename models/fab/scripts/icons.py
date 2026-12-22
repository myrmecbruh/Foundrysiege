"""Pictures of every item for the product screens: designs=items.py extra=icons.py ; then screens.jsx puts them on one sheet in Photoshop."""
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
PICK = dict(fe='B', cu='B', arm='C', rod='C', gear='C', am='B', ic='B', wire='C', kit='C', motor='C'); O_ = os.path.join(os.path.dirname(BASE), 'icons'); os.makedirs(O_, exist_ok=True)
scn.world = W_st; ST.hide_render = False; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.render.image_settings.color_mode = 'RGBA'; scn.render.resolution_x = scn.render.resolution_y = 512
for o in ST.objects: o.data.energy *= .55
cd.type = 'ORTHO'; bpy.context.view_layer.update()


def snap(o, name):
    vs = [o.matrix_world @ v.co for v in o.data.vertices]; d = V((-.62, -.62, .62)).normalized(); q = (-d).to_track_quat('-Z', 'Y'); R = q.to_matrix().transposed(); p2 = [R @ v for v in vs]
    mn = V([min(p[i] for p in p2) for i in range(3)]); mx = V([max(p[i] for p in p2) for i in range(3)]); c = q @ ((mn+mx)/2); cd.ortho_scale = max(mx.x-mn.x, mx.y-mn.y)*1.12; cam.location = c+d*3; cam.rotation_euler = q.to_euler(); rend(f'{O_}/{name}.png'); print('RES', name, flush=True)


for k, l in PICK.items():
    for n, c in COLS.items(): c.hide_render = n != k+l
    PARTS[k+l]['root'].matrix_world = Mx.Rotation(.5 if k == 'rod' else 0, 4, 'Z') @ Mx.Scale(.1, 4); bpy.context.view_layer.update(); snap(PARTS[k+l]['m'], k)
for c in COLS.values(): c.hide_render = True
with bpy.data.libraries.load(opt['ores']) as (f_, t_): print('RES ore objects', f_.objects); t_.objects = [n for n in f_.objects if n in opt.get('orenames', '').split(',')]
for o in t_.objects:
    scn.collection.objects.link(o); o.parent = None; o.matrix_world = Mx.Scale(.5/max(o.dimensions), 4); o.hide_render = False; bpy.context.view_layer.update(); snap(o, 'ore_'+o.name); bpy.data.objects.remove(o)
