"""Pictures for the picker: every look alone from the front and the back, in a frame, and on the Dwarf's back. designs=weld.py extra=weld_look.py out=/folder [only=WA,MB px=560 spp=16 v=front,back,frame,drone]. Says OUTSIDE when a look leaves its slots."""
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
O_ = opt.get('out', '/tmp/weld'); os.makedirs(O_, exist_ok=True)
for k in ITEMS[:-1]:
    P = [v.co for v in PARTS[k]['m'].data.vertices]; hi = 14.9 if k[0] == 'W' else 4.9
    bad = [tuple(round(c, 2) for c in p) for p in P if abs(p.x) > 4.9 or p.y < -4.9 or p.y > (hi if p.z > 10 else 4.9) or p.z < 0 or p.z > 19.9]
    print('RES', k, [(round(min(p[i] for p in P), 2), round(max(p[i] for p in P), 2)) for i in range(3)], f'OUTSIDE {len(bad)} {bad[:3]}' if bad else 'ok', sum(len(p.vertices)-2 for p in PARTS[k]['m'].data.polygons))
fr = coll('frame'); glb(os.path.join(ROOT, 'modules/glb/frameD.glb'), fr, (-.5, 1.5, 0))       # one tile: x -.5..1.5, y -.5..1.5
bpy.context.view_layer.update(); print('RES frame', [[round(f((o.matrix_world @ v.co)[i] for o in fr.objects if o.type == 'MESH' for v in o.data.vertices), 2) for f in (min, max)] for i in range(3)])
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 16)); scn.cycles.use_denoising = True; scn.cycles.max_bounces = 5; scn.cycles.transparent_max_bounces = 8
scn.world = W_st; ST.hide_render = False; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.render.image_settings.color_mode = 'RGBA'; scn.render.resolution_x = scn.render.resolution_y = int(opt.get('px', 560)); cd.type = 'ORTHO'
for o in ST.objects: o['m0'] = [x for r in o.matrix_world for x in r]; o.data.energy *= .9
for k in opt.get('only', ','.join(ITEMS[:-1])).split(','):
    for name in opt.get('v', 'front,back,frame,drone').split(','):
        for n, c in COLS.items(): c.hide_render = n != k and not (n == 'DW' and name == 'drone')
        fr.hide_render = name != 'frame'; m = Mx.Scale(.1, 4)
        if name == 'frame': m = Mx.Translation((.5, .5, .05)) @ Mx.Scale(.94, 4) @ Mx.Translation((-.5, -.5, 0)) @ m
        if name == 'drone': PARTS['DW']['root'].matrix_world = Mx.Scale(.1, 4); m = Mx.Translation((0, -.2, .64)) @ Mx.Scale(.041, 4)
        PARTS[k]['root'].matrix_world = m; bpy.context.view_layer.update(); obs = [PARTS[k]['m']]+([PARTS['DW']['m']] if name == 'drone' else [])+([o for o in fr.objects if o.type == 'MESH'] if name == 'frame' else [])
        vs = [o.matrix_world @ v.co for o in obs for v in o.data.vertices]; s = -1 if name == 'back' else 1
        d = V((.95*s, .78*s, .52)).normalized(); q = (-d).to_track_quat('-Z', 'Y'); R = q.to_matrix().transposed(); p2 = [R @ v for v in vs]; mn = V([min(p[i] for p in p2) for i in range(3)]); mx = V([max(p[i] for p in p2) for i in range(3)])
        c = q @ ((mn+mx)/2); cd.ortho_scale = max(mx.x-mn.x, mx.y-mn.y)*1.08; cam.location = c+d*6; cam.rotation_euler = q.to_euler()
        for o in ST.objects: m0 = Mx([list(o['m0'])[i*4:i*4+4] for i in range(4)]); o.matrix_world = Mx.Translation(c) @ Mx.Rotation((-80 if s < 0 else 100)*D2R*-1, 4, 'Z') @ m0
        rend(f'{O_}/{k}_{name}.png')
print('RES look done')
