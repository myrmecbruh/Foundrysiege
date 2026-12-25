"""Pictures of the belt motors for the model picker, each on three metres of the game's own belt. extra=opt_drive_look.py out=folder [lanes=3|5] [spp=] [px=]"""
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
O_ = opt['out']; os.makedirs(O_, exist_ok=True); BL = coll('belts'); GL = os.path.join(ROOT, 'modules/glb/')
NL = int(opt.get('lanes', 3))
for i in range(NL): glb(GL+'beltD.glb', BL, (0, i-(NL-3)//2, 0))
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 24)); scn.cycles.use_denoising = True; scn.cycles.max_bounces = 4; scn.render.threads_mode = 'FIXED'; scn.render.threads = 2; scn.render.use_persistent_data = True
scn.world = W_st; ST.hide_render = False; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.render.image_settings.color_mode = 'RGBA'; scn.render.resolution_x = scn.render.resolution_y = int(opt.get('px', 560))
cd.type = 'ORTHO'
for k in ITEMS:
    for n, c in COLS.items(): c.hide_render = n != k
    PARTS[k]['root'].matrix_world = Mx.Scale(.1, 4); c = V((.5, .5, .48)); cd.ortho_scale = 1.75 if NL < 4 else 2.9; bpy.context.view_layer.update()
    print(k, 'faces', sum(len(p.vertices)-2 for p in PARTS[k]['m'].data.polygons), [[round(f((PARTS[k]['m'].matrix_world @ v.co)[i] for v in PARTS[k]['m'].data.vertices), 3) for f in (min, max)] for i in range(3)])
    for vw, s in (('front', 1), ('back', -1)):
        d = V((-.72*s, .8*s, .62)).normalized(); q = (-d).to_track_quat('-Z', 'Y'); cam.location = c+d*4; cam.rotation_euler = q.to_euler(); R = Mx.Rotation(math.pi if s < 0 else 0, 4, 'Z')
        for o in ST.objects:
            if 'm0' not in o: o['m0'] = [x for r in o.matrix_world for x in r]
            m0 = Mx([list(o['m0'])[i*4:i*4+4] for i in range(4)]); o.matrix_world = Mx.Translation(c) @ R @ m0
        for o in ST.objects:
            if 'e0' not in o: o['e0'] = o.data.energy; o.data.energy *= .7
        rend(f'{O_}/{k}_{vw}.png')
