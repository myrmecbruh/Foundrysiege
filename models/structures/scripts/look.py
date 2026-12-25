"""Front and back pictures for the model picker. extra=look.py out=folder [part= parts= spp= px=]"""
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
O_ = opt['out']; os.makedirs(O_, exist_ok=True)
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 24)); scn.cycles.use_denoising = True; scn.cycles.max_bounces = 5; scn.render.threads_mode = 'FIXED'; scn.render.threads = 1; scn.render.use_persistent_data = True
scn.world = W_st; ST.hide_render = False; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.render.image_settings.color_mode = 'RGBA'; scn.render.resolution_x = int(opt.get('px', 640)); scn.render.resolution_y = scn.render.resolution_x*3//4
for o in ST.objects: o.data.energy *= .95; o['m0'] = [x for r in o.matrix_world for x in r]
bpy.context.view_layer.update()
for o in ST.objects: o['m0'] = [x for r in o.matrix_world for x in r]
cd.type = 'ORTHO'
for k in list(CON)[int(opt.get('part', 0))::int(opt.get('parts', 1))]:
    for n, c in COLS.items(): c.hide_render = n != k
    PARTS[k]['root'].matrix_world = Mx.Scale(1.0/(130 if k[:3] == 'set' else 80 if k[:4] == 'ramp' else 44), 4)
    bpy.context.view_layer.update(); vs = [PARTS[k]['m'].matrix_world @ v.co for v in PARTS[k]['m'].data.vertices]
    for vw, s in (('front', 1), ('back', -1)):
        d = V((-1.0, .25, .32) if k[:4] == 'ramp' and s < 0 else (-.62*s, -.9*s, .3 if k[:4] == 'wall' else .5)).normalized(); q = (-d).to_track_quat('-Z', 'Y'); R = q.to_matrix().transposed(); p2 = [R @ v for v in vs]
        mn = V([min(p[i] for p in p2) for i in range(3)]); mx = V([max(p[i] for p in p2) for i in range(3)]); c = q @ ((mn+mx)/2); cd.ortho_scale = max(mx.x-mn.x, (mx.y-mn.y)*4/3)*1.08; cam.location = c+d*4; cam.rotation_euler = q.to_euler()
        for o in ST.objects: m0 = Mx([list(o['m0'])[i*4:i*4+4] for i in range(4)]); o.matrix_world = Mx.Translation(c) @ Mx.Rotation(math.pi if s < 0 else 0, 4, 'Z') @ m0
        rend(f'{O_}/{k}_{vw}.png')
