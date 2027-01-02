import numpy as np
"""Frames for the videos of rig.py. check=1: only measures every vertex through the whole motion against the module's slots."""
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
O_ = opt.get('out', '/tmp/film'); os.makedirs(O_, exist_ok=True); FPS = 15; es = lambda x: (lambda u: u*u*u*(u*(6*u-15)+10))(min(1, max(0, x)))
def at_(f):       # frame -> pose: rise 1.8 s, unfold 1.8 s, then a whole day of sun
    s = f/FPS; r = es(s/1.8); o = es((s-1.5)/1.9); d = (s-3.4)/3.4; a = es((s-3.3)/.8)
    return r, o, 9*a*(1 if k != 'SH' else -.6), (-34*a if s < 4.1 else -34+68*es((s-4.1)/2.9))
NF = int(7.1*FPS)+1
if 'check' in opt:
    for k in ONLYR:
        w = {}; worst = 0
        for f in range(0, NF, 3):
            p = at_(f); pose(k, *p); bpy.context.view_layer.update()
            for n, o in PARTS[k].items():
                if o.type != 'MESH': continue
                v = np.empty(len(o.data.vertices)*3, 'f'); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3); m = np.array(o.matrix_basis); v = v @ m[:3, :3].T+m[:3, 3]
                bad = (np.abs(v[:, :2]).max(1) > 9.95) | (v[:, 2] < 0) | ((v[:, 2] < 10) & (v[:, 1] > 0)) | ((v[:, 2] > 20) & (f == 0)); worst = max(worst, float(np.abs(v[:, :2]).max()))
                if bad.any(): w.setdefault(n, []).append((f, int(bad.sum()), [round(float(q), 1) for q in v[bad][0]]))
        print('RES', k, 'reach', round(worst, 2), {n: (len(q), q[0], q[-1]) for n, q in w.items()} or 'always inside', 'tris', sum(len(p.vertices)-2 for o in COLS[k].objects if o.type == 'MESH' for p in o.data.polygons))
    raise SystemExit
fr = coll('frame'); glb(os.path.join(ROOT, 'modules/glb/frameD.glb'), fr, (0, 0, 0)); bpy.context.view_layer.update(); F = [o for o in fr.objects if o.type == 'MESH' and not o.name.startswith('Icosphere')]
for o in F: w = Mx.Translation((-1, 1, 0)) @ o.matrix_world; o.parent = None; o.matrix_world = w
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 6)); scn.cycles.use_denoising = True; scn.cycles.max_bounces = 3; scn.render.threads_mode = 'FIXED'; scn.render.threads = 1; scn.render.use_persistent_data = True; scn.cycles.seed = 1
scn.world = W_st; ST.hide_render = False; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.render.image_settings.color_mode = 'RGBA'; px = int(opt.get('px', 400)); scn.render.resolution_x = px; scn.render.resolution_y = int(px*1.2); cd.type = 'ORTHO'
c = V((0, 0, 1.52)); d = V((.5, 1, .5)).normalized(); cam.location = c+d*9; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); cd.sensor_fit = 'VERTICAL'; cd.ortho_scale = 3.95
for o in ST.objects: o.data.energy *= 1.6; o.matrix_world = Mx.Translation(c) @ Mx.Rotation(-100*D2R, 4, 'Z') @ Mx.Scale(1.3, 4) @ o.matrix_world
import time; t0 = time.time()
for k in ONLYR:
    for q, cc in COLS.items(): cc.hide_render = q != k
    for f in ([int(x) for x in opt['f'].split(',')] if 'f' in opt else range(NF)[int(opt.get('part', 0))::int(opt.get('parts', 1))]):
        pose(k, *at_(f))
        for fv in opt.get('v', 'frame,alone').split(','):
            p = f'{O_}/{k}_{fv}_{f:03d}.png'
            if os.path.exists(p): continue
            fr.hide_render = fv != 'frame'; m = Mx.Scale(.1, 4) @ Mx.Rotation(math.pi, 4, 'Z'); PARTS[k]['root'].matrix_world = (Mx.Translation((0, 0, .06)) @ Mx.Scale(.93, 4) if fv == 'frame' else Mx()) @ m; rend(p)
print('RES film', round(time.time()-t0), 's', NF, 'frames')
