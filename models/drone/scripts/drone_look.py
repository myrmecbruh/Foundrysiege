"""Stills of the drone and its bay: designs=drone.py extra=drone_look.py whole=1 looks=A,B,C [px=512]; the tri-copters: tri=1 looks=D,E,F [spp=24]."""
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
O_ = os.path.join(os.path.dirname(BASE), 'look'); os.makedirs(O_, exist_ok=True); PX = int(opt.get('px', 512))
print('RES', {n: [sum(len(p.vertices)-2 for p in PARTS[n]['m'].data.polygons)]+[tuple(round(f(v.co[i] for v in PARTS[n]['m'].data.vertices), 1) for f in (min, max)) for i in range(3)] for n in names})
scn.render.engine = 'CYCLES'; scn.cycles.samples = int(opt.get('spp', 24)); scn.cycles.use_denoising = False
scn.world = W_st; ST.hide_render = False; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.render.image_settings.color_mode = 'RGBA'; scn.render.resolution_x = scn.render.resolution_y = PX; cd.type = 'ORTHO'
for k in ITEMS:
    for n, c in COLS.items(): c.hide_render = n != k
    PARTS[k]['root'].matrix_world = Mx.Scale(.1, 4); bpy.context.view_layer.update(); o = PARTS[k]['m']; vs = [o.matrix_world @ v.co for v in o.data.vertices]
    for w, d in (dict(f=(-.62, .9, .62), b=(.8, -.9, .5)) if 'tri' not in opt or k[:4] == 'land' else dict(f=(-.5, .9, .25), b=(.8, -.9, .5))).items():
        d = V(d).normalized(); q = (-d).to_track_quat('-Z', 'Y'); R = q.to_matrix().transposed(); p2 = [R @ v for v in vs]; mn = V([min(p[i] for p in p2) for i in range(3)]); mx = V([max(p[i] for p in p2) for i in range(3)])
        c = q @ ((mn+mx)/2); cd.ortho_scale = max(mx.x-mn.x, mx.y-mn.y)*1.06; cam.location = c+d*5; cam.rotation_euler = q.to_euler(); rend(f'{O_}/{k}_{w}.png')
print('RES stills done')
