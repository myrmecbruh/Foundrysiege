"""Pictures for the picker: every look alone from the front and the back, and in its frame (1 x 2 tiles, two high). designs=lab2.py extra=lab2_look.py out=/folder [only=A px=560 spp=16]. Checks every point of every part, in motion too, against the Lab's own slots."""
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
O_ = opt.get('out', '/tmp/lab'); os.makedirs(O_, exist_ok=True); ON = opt.get('only', 'A,B,C').split(',')
SLOTS = [((-10, 10), (-20, 0), (0, 20)), ((-10, 0), (-20, -10), (0, 40)), ((-10, 0), (-20, 20), (0, 10))]; IN = lambda p, e: any(all(l+e <= p[i] <= h-e for i, (l, h) in enumerate(q)) for q in SLOTS)
def moved(k):
    P = [v.co.copy() for v in PARTS[k]['m'].data.vertices]; mv = MOVE.get(k)
    if not mv: return P
    if mv[0] == 'slide': i = 'xyz'.index(mv[1]); return [p+V([d if j == i else 0 for j in range(3)]) for d in mv[2:] for p in P]
    c = V(mv[2]); return [c+Mx.Rotation(a, 3, mv[1].upper()) @ (p-c) for a in (0, .4, .8, 1.2, 1.6, 2.4, 3.2, 4.4) for p in P]
for k in ITEMS:
    if k[0] not in ON: continue
    P = moved(k); bad = [p for p in P if not IN(p, 0)]; near = [p for p in P if not IN(p, .15)]; r = [(round(min(p[i] for p in P), 1), round(max(p[i] for p in P), 1)) for i in range(3)]
    print('RES', k, r, 'tris', sum(len(p.vertices)-2 for p in PARTS[k]['m'].data.polygons), f'OUTSIDE {len(bad)} e.g. {[round(c, 1) for c in bad[0]]} {[round(c, 1) for c in bad[-1]]}' if bad else 'ok', f'close {len(near)}' if near else '')
fr = coll('frame')
for y in (0, 2):
    for z in (0, 2): glb(os.path.join(ROOT, 'modules/glb/frameD.glb'), fr, (-1, y, z))
bpy.context.view_layer.update()
for o in [o for o in fr.objects if o.type == 'MESH']:       # the game draws a floor in the lowest storey only
    if min((o.matrix_world @ v.co).z for v in o.data.vertices) < 1: continue
    m = bmesh.new(); m.from_mesh(o.data); seen = set(); drop = []; W_ = o.matrix_world
    bmesh.ops.remove_doubles(m, verts=m.verts, dist=1e-5)
    for v in list(m.verts):
        if v in seen: continue
        L = [v]; seen.add(v); q = [v]
        while q:
            for e in q.pop().link_edges:
                for u in e.verts:
                    if u not in seen: seen.add(u); L.append(u); q.append(u)
        c = [W_ @ u.co for u in L]
        if max(a.z for a in c)-2 < .3 and max(a.x for a in c)-min(a.x for a in c) > 1.2 and max(a.y for a in c)-min(a.y for a in c) > 1.2: drop += L
    print('RES floor', o.name, len(drop), 'of', len(m.verts)); bmesh.ops.delete(m, geom=drop, context='VERTS'); m.to_mesh(o.data); m.free()
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 16)); scn.cycles.use_denoising = True; scn.cycles.max_bounces = 5; scn.cycles.transparent_max_bounces = 8
scn.world = W_st; ST.hide_render = False; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.render.image_settings.color_mode = 'RGBA'; scn.render.resolution_x = scn.render.resolution_y = int(opt.get('px', 560)); cd.type = 'ORTHO'
for o in ST.objects: o['m0'] = [x for r in o.matrix_world for x in r]; o.data.energy *= .9
for d_ in ON:
    for n, c in COLS.items(): c.hide_render = n[0] != d_
    for q in '0123': PARTS[d_+q]['root'].matrix_world = Mx.Scale(.1, 4)
    for name, dr, inf in [q for q in (('front', (-.92, .85, .62), 0), ('back', (.85, -.95, .62), 0), ('frame', (-.92, .85, .62), 1)) if q[0] in opt.get('st', 'front,back,frame')]:
        fr.hide_render = not inf; bpy.context.view_layer.update(); vs = [o.matrix_world @ v.co for o in ([PARTS[d_+q]['m'] for q in '0123']+([o for o in fr.objects if o.type == 'MESH'] if inf else [])) for v in o.data.vertices]
        d = V(dr).normalized(); q = (-d).to_track_quat('-Z', 'Y'); R = q.to_matrix().transposed(); p2 = [R @ v for v in vs]; mn = V([min(p[i] for p in p2) for i in range(3)]); mx = V([max(p[i] for p in p2) for i in range(3)])
        c = q @ ((mn+mx)/2); cd.ortho_scale = max(mx.x-mn.x, mx.y-mn.y)*1.05; cam.location = c+d*9; cam.rotation_euler = q.to_euler(); turn = math.atan2(dr[1], dr[0])-math.atan2(-.95, -.78)+80*D2R
        for o in ST.objects: m0 = Mx([list(o['m0'])[i*4:i*4+4] for i in range(4)]); o.matrix_world = Mx.Translation(c) @ Mx.Rotation(turn, 4, 'Z') @ m0
        rend(f'{O_}/{d_}_{name}.png')
print('RES look done')
