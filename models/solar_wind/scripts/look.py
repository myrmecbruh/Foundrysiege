"""Pictures for the picker: in a frame (open), alone (open), alone (shut). Says OUTSIDE when a look leaves its slots. out=/folder v=frame,open,shut"""
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
O_ = opt.get('out', '/tmp/sw'); os.makedirs(O_, exist_ok=True); GS = ('PU', 'JA', 'JB', 'PO', 'JO'); E_ = .3
def okp(k, p):
    x, y, z = p
    if k in GS: 
        if not (-.01 <= x <= 20.01 and -.01 <= y <= 20.01 and -.01 <= z <= 20.01): return False
        return dict(PU=z <= 10 and not (x > 10 and y > 10), JA=y <= 10 or (x <= 10 and z <= 10), JB=y <= 10 or (x <= 10 and z <= 10)).get(k, True)
    if k[0] == 'P': return abs(x) <= 9.9 and abs(y) <= 4.95 and 0 <= z <= 10
    if abs(x) > 9.95 or abs(y) > 9.95 or z < 0: return False
    if k[0] == 'W': return z <= 20
    return (z <= 20 or k[-1] != '0') and (z >= 10 or y <= 0)
for k in ITEMS:
    me = PARTS[k]['m'].data; P = [v.co for v in me.vertices]; bad = [tuple(round(c, 1) for c in p) for p in P if not okp(k, p)]
    print('RES', k, [(round(min(p[i] for p in P), 1), round(max(p[i] for p in P), 1)) for i in range(3)], sum(len(p.vertices)-2 for p in me.polygons), f'OUTSIDE {len(bad)} {bad[:3]}' if bad else 'ok')
if 'check' in opt: raise SystemExit
fr = coll('frame'); glb(os.path.join(ROOT, 'modules/glb/frameD.glb'), fr, (0, 0, 0)); bpy.context.view_layer.update(); F = [o for o in fr.objects if o.type == 'MESH' and not o.name.startswith('Icosphere')]
fv = [o.matrix_world @ v.co for o in F for v in o.data.vertices]; lo = V([min(p[i] for p in fv) for i in range(3)]); hi = V([max(p[i] for p in fv) for i in range(3)]); print('RES frame', lo[:], hi[:])
FM = [(o, Mx.Translation(-V(((lo.x+hi.x)/2, (lo.y+hi.y)/2, lo.z))) @ o.matrix_world) for o in F]
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 16)); scn.cycles.use_denoising = True; scn.cycles.max_bounces = 5; scn.cycles.transparent_max_bounces = 8; scn.render.threads_mode = 'FIXED'; scn.render.threads = int(opt.get('th', 4)); scn.render.use_persistent_data = True
scn.world = W_st; ST.hide_render = False; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.render.image_settings.color_mode = 'RGBA'; scn.render.resolution_x = scn.render.resolution_y = int(opt.get('px', 560)); cd.type = 'ORTHO'
for o in ST.objects: o['m0'] = [x for r in o.matrix_world for x in r]; o.data.energy *= 1.5
for k in [q for q in ITEMS if not (q[-1] in '05')]:
    for vw in opt.get('v', 'frame,open,shut').split(','):
        q = k+'0' if vw == 'shut' else k+'5' if vw == 'half' else k
        if q not in ITEMS: continue
        for n, c in COLS.items(): c.hide_render = n != q
        fr.hide_render = vw != 'frame'; m = Mx.Scale(.1, 4)
        if k in GS: m = Mx.Scale(.1, 4) @ Mx.Translation((-10, -10, 0))
        if k[0] == 'S': m = m @ Mx.Rotation(math.pi, 4, 'Z')
        if vw == 'frame':
            m = Mx.Translation((0, 0, .06)) @ Mx.Scale(.93, 4) @ (Mx.Translation((0, .5, 0)) if k[0] == 'P' and k not in GS else Mx()) @ m
            for o, w in FM: o.matrix_world = w
        PARTS[q]['root'].matrix_world = m; bpy.context.view_layer.update(); obs = [PARTS[q]['m']]+(F if vw == 'frame' else []); ref = obs+([PARTS[k]['m']] if vw == 'shut' and k[0] != 'S' else [])
        PARTS[k]['root'].matrix_world = m; bpy.context.view_layer.update()
        vs = [o.matrix_world @ v.co for o in ref for v in o.data.vertices]; d = V((.5, -1 if vw == 'behind' else 1, .55)).normalized(); R_q = (-d).to_track_quat('-Z', 'Y'); R = R_q.to_matrix().transposed(); p2 = [R @ v for v in vs]; mn = V([min(p[i] for p in p2) for i in range(3)]); mx = V([max(p[i] for p in p2) for i in range(3)])
        c = R_q @ ((mn+mx)/2); cd.ortho_scale = max(mx.x-mn.x, mx.y-mn.y)*1.08; cam.location = c+d*9; cam.rotation_euler = R_q.to_euler()
        for o in ST.objects: m0 = Mx([list(o['m0'])[i*4:i*4+4] for i in range(4)]); o.matrix_world = Mx.Translation(c) @ Mx.Rotation((-100+(180 if vw == 'behind' else 0))*D2R, 4, 'Z') @ Mx.Scale(1.3, 4) @ m0
        rend(f'{O_}/{k}_{vw}.png')
print('RES look done')
