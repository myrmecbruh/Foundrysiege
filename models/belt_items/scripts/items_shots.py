"""One studio still per option, all at the same scale, plus each option set riding a real belt. extra=items_shots.py"""
import json
print('RES', json.dumps({n: sum(len(p.vertices)-2 for p in PARTS[n]['m'].data.polygons) for n in names}), flush=True)
ex = {n: [round(max(v.co[i] for v in PARTS[n]['m'].data.vertices)-min(v.co[i] for v in PARTS[n]['m'].data.vertices), 2) for i in range(3)] for n in names}; print('RES size', json.dumps(ex))
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
FL = coll('floor'); me = bpy.data.meshes.new('fl'); me.from_pydata([(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)], [], [(0, 1, 2, 3)]); me.materials.append(plain('floor', '#5a6067', 0, .75)); FL.objects.link(bpy.data.objects.new('fl', me))
scn.world = W_st; ST.hide_render = False
for o in ST.objects: o.data.energy *= .42
only = opt.get('only', '').split(',') if 'only' in opt else names
if 'st' in views:
    for n in only:
        for k, c in COLS.items(): c.hide_render = k != n
        PARTS[n]['root'].matrix_world = Mx.Scale(.1, 4); cam_st(V((0, 0, .09)), .30, 128, 33); cd.lens = 78
        scn.render.resolution_x = scn.render.resolution_y = int(560*S_); rend(f'{OUT}/{n}.png')
if 'belt' in views:
    BL = coll('beltc')
    for j in range(2):
        for i in range(8): glb(TX+'beltD.glb', BL, (j*1.0-.5, -3.5+i, 0), 0)
    for L in 'ABC':
        for k, c in COLS.items(): c.hide_render = not k.endswith(L)
        for q, k in enumerate(ITEMS): j, i = q % 2, q//2; PARTS[k+L]['root'].matrix_world = Mx.Translation((j, 1.5-i*.8, .25)) @ Mx.Rotation(math.pi/2, 4, 'Z') @ Mx.Scale(.1, 4)
        cam.location = (2.9, -3.5, 2.7); cam.rotation_euler = (V((.45, -.15, .2))-cam.location).to_track_quat('-Z', 'Y').to_euler(); cd.lens = 42
        scn.render.resolution_x, scn.render.resolution_y = int(1600*S_), int(1000*S_); rend(f'{OUT}/belt_{L}.png')
