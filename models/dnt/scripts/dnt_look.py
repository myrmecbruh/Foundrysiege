"""Pictures of the looks: standing in the Anvil's bay (bay=1) or alone. designs=dnt.py extra=dnt_look.py t=0,1 px=640 spp=32"""
for c in list(TG.values())+[WL, FX, VM, ST]: c.hide_render = True
O_ = opt.get('out', os.path.join(ROOT, 'dnt', 'look')); os.makedirs(O_, exist_ok=True); px = int(opt.get('px', 640))
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 32)); scn.cycles.use_denoising = True; scn.render.compositor_device = 'CPU'; scn.render.use_compositing = 'nobloom' not in opt; scn.render.resolution_x = px; scn.render.resolution_y = int(px*1.15); scn.view_settings.view_transform = 'AgX'; scn.view_settings.exposure = .55
at = V((2.85, -2.72, .16)); turn = -90
with bpy.data.libraries.load(ROOT+'/hq/hq_ship.blend') as (a, b): b.materials = [m for m in a.materials if m in ('main', 'dark', 'pale', 'second', 'metal', 'deck', 'copper', 'orange', 'glass', 'glow', 'soft', 'green')]
HM = {m.name.split('.')[0]: m for m in b.materials}
with bpy.data.libraries.load(ROOT+'/hq/hq_game.blend') as (a, b): b.objects = [n for n in a.objects if n == 'bay']
bay = b.objects[0]; scn.collection.objects.link(bay); bay.matrix_world = Mx()
for s in bay.material_slots: s.material = HM.get(s.material.name.split('.')[0], s.material)
g = bpy.data.meshes.new('g'); g.from_pydata([(-200, -200, 0), (200, -200, 0), (200, 200, 0), (-200, 200, 0)], [], [(0, 1, 2, 3)]); g.materials.append(soil); go = bpy.data.objects.new('g', g); scn.collection.objects.link(go)
scn.world = W_fp; LC = coll('bl'); lamp(LC, 'k', 'AREA', (0.3, -1.2, 3.6), (2.8, -2.7, .9), 110, .7, (1, .93, .82)); lamp(LC, 'r', 'AREA', (2.2, -5.5, 2.4), (2.85, -2.7, 1), 90, 1.4, (.75, .82, 1)); lamp(LC, 'f', 'AREA', (-1.5, -4.2, 1.4), (2.8, -2.7, .8), 35, 1.5, (.85, .85, 1))
for k in names:
    for n, c in COLS.items(): c.hide_render = n != k
    PARTS[k]['root'].matrix_world = T_(at) @ RZ(turn) @ Mx.Scale(.1, 4)
    for t in [float(x) for x in opt.get('t', '0,1').split(',')]:
        dnt_pose(k, t); q = at+V((0, 0, .72)); e = at+V((-2.05, -.95, 1.5)); cd.type = 'PERSP'; cd.sensor_fit = 'VERTICAL'; cd.angle = 41*D2R; cam.location = e; cam.rotation_euler = (q-e).to_track_quat('-Z', 'Y').to_euler(); rend(f'{O_}/{k}{int(t*10)}.png'); print('RES', k, t, flush=True)
