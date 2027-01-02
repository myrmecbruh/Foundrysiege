"""The game's parts put together as the code does it: solar open, half open and shut, wind open and shut, port open and shut, pump, jacket. only=solar1,wind1 px= spp="""
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
O_ = opt.get('out', '/tmp/gl'); os.makedirs(O_, exist_ok=True); T_ = lambda *v: Mx.Translation(v)
def solar(r, f, tx, ty):
    zc = 15.7+11.5*r; top = zc-5.1; t0 = 10.6; H = T_(10, 10, zc-1.6) @ RY(ty*D2R) @ RX(tx*D2R) @ T_(0, 0, 1.6)
    return [('solar0', Mx()), ('solarn', T_(10, 5, top)), ('solarm', T_(10, 5, t0+(top-t0)*.5-.35)), ('solara', T_(10, 5, top)), ('solarh', H)]+[('solarp', H @ Mx.Rotation(i*TAU/3, 4, 'Z') @ flapM(0) @ T_(0, 0, .32) @ RX((1-f)*math.pi) @ T_(0, 0, -.32)) for i in range(3)]
def wind(t, a): D = T_(10, 10, 0) @ Mx.Rotation(a, 4, 'Z'); return [('wind0', Mx()), ('windr', D)]+[('windy' if k % 4 == 0 else 'windb', D @ Mx.Rotation(k*TAU/8, 4, 'Z') @ T_(6.5, 0, 0) @ Mx.Rotation(52*t*D2R, 4, 'Z')) for k in range(8)]
SC_ = dict(solar1=lambda: solar(1, 1, 8, -30), solar5=lambda: solar(1, .45, 0, 0), solar0=lambda: solar(0, 0, 0, 0), wind1=lambda: wind(1, .3), wind0=lambda: wind(0, 0), port1=lambda: [('access0', Mx()), ('accessv', T_(10, 5, 5) @ RX(.23*TAU))], port0=lambda: [('access0', Mx()), ('accessv', T_(10, 5, 5))], pump=lambda: [('pump0', Mx()), ('pump1', T_(0, 10, 8))], jacket=lambda: [('jacket0', Mx())])
if 'check' in opt:       # the open panel at the ends of its swing: inside the footprint, clear of the frame's top and of its own neck
    for tx in (-34, -20, 0, 12):
        for ty in (-38, 0, 38):
            w = [[(m @ v.co)[:] for v in PARTS[n]['m'].data.vertices] for n, m in solar(1, 1, tx, ty)[4:]]; w = [p for q in w for p in q]; arm = [(m @ v.co) for n, m in solar(1, 1, 0, 0)[3:4] for v in PARTS[n]['m'].data.vertices]; I = (T_(10, 10, 25.6) @ RY(ty*D2R) @ RX(tx*D2R) @ T_(0, 0, 1.6)).inverted(); low = max((I @ p).z for p in arm if (I @ p).xy.length > 3.4)
            print('RES', tx, ty, 'x', round(min(p[0] for p in w), 1), round(max(p[0] for p in w), 1), 'y', round(min(p[1] for p in w), 1), round(max(p[1] for p in w), 1), 'zmin', round(min(p[2] for p in w), 1), 'neck', round(low, 2))
    raise SystemExit
scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 8)); scn.cycles.use_denoising = True; scn.render.threads_mode = 'FIXED'; scn.render.threads = int(opt.get('th', 2)); scn.world = W_st; ST.hide_render = False; scn.render.film_transparent = True; scn.render.use_compositing = False; scn.render.image_settings.color_mode = 'RGBA'; scn.render.resolution_x = scn.render.resolution_y = int(opt.get('px', 400)); cd.type = 'ORTHO'
for c in COLS.values(): c.hide_render = True
c0 = V((1, 1, 1.3)); d = V((.5, -1, .6)).normalized(); cam.location = c0+d*9; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); cd.ortho_scale = 4.2
for o in ST.objects: o.data.energy *= 1.6; o.matrix_world = T_(*c0) @ Mx.Rotation(80*D2R, 4, 'Z') @ Mx.Scale(1.3, 4) @ o.matrix_world
W_ = coll('show')
for k in opt.get('only', ','.join(SC_)).split(','):
    if k not in SC_: continue
    for o in list(W_.objects): bpy.data.objects.remove(o)
    for n, m in SC_[k](): o = bpy.data.objects.new(n, PARTS[n]['m'].data); W_.objects.link(o); o.matrix_world = Mx.Scale(.1, 4) @ (Mx.Rotation(math.pi, 4, 'Z') if 0 else Mx()) @ m
    if k[:4] in ('port', 'jack', 'pump'):
        for o in W_.objects: o.matrix_world = T_(1, 1, .4) @ Mx.Rotation(math.pi, 4, 'Z') @ T_(-1, -1, 0) @ o.matrix_world
    bpy.context.view_layer.update(); rend(f'{O_}/{k}.png')
print('RES look done')
