"""Pictures of the looks on all four corners of the live Anvil, with cables plugged in. views=close,eye px=800 spp=24 out=/tmp/look"""
REPO = os.path.dirname(ROOT); exec(compile(open(ROOT+'/hqplug/scripts/anvil_live.py').read(), 'anvil_live', 'exec'), globals())
for c in list(TG.values())+[WL, FX, VM, ST]: c.hide_render = True
O_ = opt.get('out', '/tmp/look'); os.makedirs(O_, exist_ok=True); px = int(opt.get('px', 800))
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 24)); scn.cycles.use_denoising = True; scn.render.compositor_device = 'CPU'; scn.render.resolution_x = px; scn.render.resolution_y = int(px*.75); scn.view_settings.view_transform = 'AgX'; scn.view_settings.exposure = .35
anvil(scn.collection.objects.link); scn.world = W_fp; LC = coll('bl'); lamp(LC, 'sun', 'SUN', (9, -6, 14), (0, 0, 0), 3.4, .03, (1, .92, .8))
g = bpy.data.meshes.new('g'); g.from_pydata([(-300, -300, 0), (300, -300, 0), (300, 300, 0), (-300, 300, 0)], [], [(0, 1, 2, 3)]); g.materials.append(soil); scn.collection.objects.link(bpy.data.objects.new('g', g))
with bpy.data.libraries.load(ROOT+'/cable/cable.blend') as (a, b): b.objects = [n for n in a.objects if n in ('gland', 'collar')]
CO = {o.name.split('.')[0]: o for o in b.objects}; ROOF = (5.1, 2.68, 6.02)
CORNERS = {(1, -1): [(17, -8, 3.6), (9, -17, 3.4)], (1, 1): [(15, 14, 3.6)], (-1, -1): [(-9, -16, 3.4)], (-1, 1): [(-16, 9, 3.6)]}


def hang(C, p, u, q, name):       # cable from p, leaving along u, to q
    u = u.normalized(); L_ = (q-p).length; s = p+u*.42; n = 48; P = [p+u*.05, s]; c1 = s+u*min(1.4, L_*.16); c2 = q.lerp(p, .33)-V((0, 0, .09*L_))
    for i in range(1, n+1): t = i/n; P.append(s*(1-t)**3+c1*3*t*(1-t)**2+c2*3*t*t*(1-t)+q*t**3)
    b = sweep(B(), P, .05, 'gun', 10); me = bpy.data.meshes.new(name); [me.materials.append(M[k]) for k in ML]; b.bm.to_mesh(me); b.bm.free(); me.shade_smooth(); C.objects.link(bpy.data.objects.new(name, me))
    at = lambda p, d, k, r: (lambda o: (setattr(o, 'matrix_world', T_(p) @ d.to_track_quat('Y', 'Z').to_matrix().to_4x4() @ Mx.Scale(r, 4)), C.objects.link(o)))(bpy.data.objects.new(k, CO[k].data))
    at(p, u, 'gland', 1.25); j = 14; at(P[j], (P[j+1]-P[j]).normalized(), 'collar', 1.15)


SETS = {}
if 'P' in names: CORNERS = {(1, -1): [(17, -8, 3.6), (9, -17, 3.4)] if opt.get('t', '1') == '1' else [], (1, 1): [], (-1, -1): [(-9, -16, 3.4)], (-1, 1): []}
for k in names:
    COLS[k].hide_render = True; C = SETS[k] = coll('set'+k)
    for (sx, sy), tg in CORNERS.items():
        K = T_((sx*ROOF[0], sy*ROOF[1], ROOF[2])) @ Mx.Diagonal((sx*.1, sy*.1, .1, 1)); I = K.inverted(); D = [(I @ V(t)) for t in tg]; D = [V((d.x, d.y, 0)).normalized() for d in D]; R = TURN(k, D, float(opt['t']) if 't' in opt and (sx, sy) == (1, -1) else None) if k == 'P' else TURN(k, D)
        for n, (gf, at) in LOOK[k].items(): o = bpy.data.objects.new(n, PARTS[k][n].data); o.matrix_world = K @ at @ R.get(n, Mx()) if k != 'C' else K @ R.get(n, Mx()) @ at; C.objects.link(o)
        for d, t in zip(D, tg): p, u = PLUG[k](d, D); hang(C, K @ p, K.to_3x3() @ u, V(t), 'cab')
VIEW = dict(close=((10.1, -5.9, 7.7), (5.0, -2.9, 6.35), 36), eye=((14, -12.5, 1.8), (.9, 0, 3.9), 50), top=((11, -10, 13), (0, 0, 4), 50))
for k in names:
    for n, c in SETS.items(): c.hide_render = n != k
    for v in opt.get('views', 'close,eye').split(','):
        e, q, a = VIEW[v]; cd.type = 'PERSP'; cd.sensor_fit = 'HORIZONTAL'; cd.angle = a*D2R; cam.location = e; cam.rotation_euler = (V(q)-V(e)).to_track_quat('-Z', 'Y').to_euler(); rend(f'{O_}/{k}_{v}{opt.get('t', '')}.png'); print('RES', k, v, flush=True)
