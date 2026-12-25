"""Pictures of the designs for the model picker, front and back: designs=radar.py extra=radar_look.py views=x. Same view and light as options/scripts/opt_look.py."""
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
O_ = opt.get('out', os.path.join(os.path.dirname(BASE), 'look')); os.makedirs(O_, exist_ok=True); import json
for k in ITEMS: smooth(PARTS[k]['m'].data)
print('RES', json.dumps({d: [sum(len(p.vertices)-2 for q in '01' for p in PARTS[d+q]['m'].data.polygons)]+[[round(f(v.co[i] for q in '01' for v in PARTS[d+q]['m'].data.vertices), 1) for f in (min, max)] for i in range(3)] for d in 'ABC'}))
scn.world = W_st; ST.hide_render = False; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.render.image_settings.color_mode = 'RGBA'; scn.render.resolution_x = scn.render.resolution_y = 560
for o in ST.objects: o.data.energy *= .34; o['m0'] = [x for r in o.matrix_world for x in r]
if 'cpu' in opt: scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = 16; scn.cycles.use_denoising = True; scn.cycles.max_bounces = 3; scn.render.resolution_x = scn.render.resolution_y = 560
cd.type = 'ORTHO'
for d_ in 'ABC':
    for n, c in COLS.items(): c.hide_render = n[0] != d_
    for q in '01': PARTS[d_+q]['root'].matrix_world = Mx.Scale(.1, 4)
    bpy.context.view_layer.update(); vs = [o.matrix_world @ v.co for o in [PARTS[d_+q]['m'] for q in '01'] for v in o.data.vertices]
    for vw, s in (('front', 1), ('back', -1)):
        d = V((-.62*s, .9*s, .62)).normalized(); q = (-d).to_track_quat('-Z', 'Y'); R = q.to_matrix().transposed(); p2 = [R @ v for v in vs]
        mn = V([min(p[i] for p in p2) for i in range(3)]); mx = V([max(p[i] for p in p2) for i in range(3)]); c = q @ ((mn+mx)/2); cd.ortho_scale = max(mx.x-mn.x, mx.y-mn.y)*1.14; cam.location = c+d*4; cam.rotation_euler = q.to_euler()
        for o in ST.objects: m0 = Mx([list(o['m0'])[i*4:i*4+4] for i in range(4)]); o.matrix_world = Mx.Translation(c) @ Mx.Rotation(math.pi if s < 0 else 0, 4, 'Z') @ m0
        rend(f'{O_}/{d_}_{vw}.png')
print('RES look done')
