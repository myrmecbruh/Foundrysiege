"""Pictures for the picker: every look alone from the front and the back, and in its frame (two tiles of the game's frame). designs=lab.py extra=lab_look.py out=/folder [only=A px=560 spp=16]. Checks that no moving part leaves the slots."""
import json
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
O_ = opt.get('out', '/tmp/lab'); os.makedirs(O_, exist_ok=True); LIM = [(-9.5, 9.5), (-14.5, 14.5), (0, 19.5)]
def moved(k):       # the part in a few moments of its motion, points in slot space
    P = [v.co.copy() for v in PARTS[k]['m'].data.vertices]; mv = MOVE.get(k); c = {'A2': (0, -4.3), 'B1': (0, -5.4), 'B2': (0, -5.4), 'C2': (0, -5.4)}.get(k)
    if mv == 'slide': return [p+V((0, d, 0)) for p in P for d in (-4.5, 4.5)]
    if mv in ('turn', 'step'): return [Mx.Translation((*c, 0)) @ Mx.Rotation(a, 4, 'Z') @ Mx.Translation((-c[0], -c[1], 0)) @ p for a in (0, .5, 1, 1.5) for p in P]
    return P
for k in ITEMS:
    P = moved(k); r = [(round(min(p[i] for p in P), 2), round(max(p[i] for p in P), 2)) for i in range(3)]; bad = [i for i in range(3) if r[i][0] < LIM[i][0] or r[i][1] > LIM[i][1]]; print('RES', k, r, 'OUTSIDE' if bad else 'ok', sum(len(p.vertices)-2 for p in PARTS[k]['m'].data.polygons))
fr = coll('frame')
for y in (5, 25): glb(os.path.join(ROOT, 'modules/glb/frameD.glb'), fr, (-1, y*.1, 0))       # its corner is at x 0, y 0 and it runs to -y
bpy.context.view_layer.update(); print('RES frame', [[round(f((o.matrix_world @ v.co)[i] for o in fr.objects if o.type == 'MESH' for v in o.data.vertices), 2) for f in (min, max)] for i in range(3)])
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 16)); scn.cycles.use_denoising = True; scn.cycles.max_bounces = 5; scn.cycles.transparent_max_bounces = 8
scn.world = W_st; ST.hide_render = False; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.render.image_settings.color_mode = 'RGBA'; scn.render.resolution_x = scn.render.resolution_y = int(opt.get('px', 560)); cd.type = 'ORTHO'
for o in ST.objects: o['m0'] = [x for r in o.matrix_world for x in r]; o.data.energy *= .9
for d_ in opt.get('only', 'A,B,C').split(','):
    for n, c in COLS.items(): c.hide_render = n[0] != d_
    for q in '012': PARTS[d_+q]['root'].matrix_world = Mx.Scale(.1, 4)
    for name, s, inf in (('front', 1, 0), ('back', -1, 0), ('frame', 1, 1)):
        fr.hide_render = not inf; bpy.context.view_layer.update(); vs = [o.matrix_world @ v.co for o in ([PARTS[d_+q]['m'] for q in '012']+([o for o in fr.objects if o.type == 'MESH'] if inf else [])) for v in o.data.vertices]
        d = V((-.78*s, -.95*s, .62)).normalized(); q = (-d).to_track_quat('-Z', 'Y'); R = q.to_matrix().transposed(); p2 = [R @ v for v in vs]; mn = V([min(p[i] for p in p2) for i in range(3)]); mx = V([max(p[i] for p in p2) for i in range(3)])
        c = q @ ((mn+mx)/2); cd.ortho_scale = max(mx.x-mn.x, mx.y-mn.y)*1.05; cam.location = c+d*6; cam.rotation_euler = q.to_euler()
        for o in ST.objects: m0 = Mx([list(o['m0'])[i*4:i*4+4] for i in range(4)]); o.matrix_world = Mx.Translation(c) @ Mx.Rotation((-80 if s > 0 else 100)*D2R*-1, 4, 'Z') @ m0
        rend(f'{O_}/{d_}_{name}.png')
print('RES look done')
