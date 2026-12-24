"""Pictures for the model picker: every piece from the front and the back, on one grey. extra=opt_look.py out=folder [ren=old:new,...] [spp=] [px=]"""
import time
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
O_ = opt['out']; os.makedirs(O_, exist_ok=True); SM = globals().get('SMALL', () if 'm_port' in ITEMS or 'm_fill' in ITEMS else ITEMS); REN = dict(a.split(':') for a in opt.get('ren', '').split(',') if a); TWO = {'m_fill': 'm_fill1', 'm_drain': 'm_drain1', 'm_charg': 'm_charg1', 'm_cond': 'm_cond1', 'm_pump': 'm_pump1', 'm_turb': 'm_turb1', 'm_sep': 'm_sep1'}
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 24)); scn.cycles.use_denoising = True; scn.cycles.max_bounces = 4; scn.render.threads_mode = 'FIXED'; scn.render.threads = 2; scn.render.use_persistent_data = True
scn.world = W_st; ST.hide_render = False; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.render.image_settings.color_mode = 'RGBA'; scn.render.resolution_x = scn.render.resolution_y = int(opt.get('px', 560))
for o in ST.objects: o.data.energy *= .7
cd.type = 'ORTHO'
if 'smooth_' in globals(): [smooth_(PARTS[k]['m']) for k in ITEMS]
for k in (list(REN) if REN else ITEMS)[int(opt.get('part', 0))::int(opt.get('parts', 1))]:
    ks = [k]+([TWO[k]] if k in TWO else [])
    ks = [q for q in ks if q in PARTS]
    for n, c in COLS.items(): c.hide_render = n not in ks
    for q in ks: PARTS[q]['root'].matrix_world = Mx.Scale(.1, 4)
    bpy.context.view_layer.update(); vs = [o.matrix_world @ v.co for o in [PARTS[q]['m'] for q in ks] for v in o.data.vertices]
    for vw, s in (('front', 1), ('back', -1))[:int(opt.get('sides', 2))]:
        d = V((-.62*s, (-.62 if k in SM else .9)*s, .62)).normalized(); q = (-d).to_track_quat('-Z', 'Y'); R = q.to_matrix().transposed(); p2 = [R @ v for v in vs]
        mn = V([min(p[i] for p in p2) for i in range(3)]); mx = V([max(p[i] for p in p2) for i in range(3)]); c = q @ ((mn+mx)/2); cd.ortho_scale = max(mx.x-mn.x, mx.y-mn.y)*1.14; cam.location = c+d*4; cam.rotation_euler = q.to_euler()
        for o in ST.objects: pass
        ST_ = Mx.Rotation(math.pi if s < 0 else 0, 4, 'Z')
        for o in ST.objects:
            if 'm0' not in o: o['m0'] = [x for r in o.matrix_world for x in r]
            m0 = Mx([list(o['m0'])[i*4:i*4+4] for i in range(4)]); o.matrix_world = Mx.Translation(c) @ ST_ @ m0
        rend(f'{O_}/{REN.get(k, k)}_{vw}.png')
print('RES done', time.process_time())
print('TRIS', {n: sum(len(p.vertices)-2 for p in PARTS[n]['m'].data.polygons) for n in ITEMS})
print('EXT', {n: [round(max(abs(v.co[i]) for v in PARTS[n]['m'].data.vertices), 2) for i in range(3)] for n in ITEMS})
