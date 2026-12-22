"""Look at the parts together: a frame and drill standing over a crystal."""
for c in COLS.values(): c.hide_render = True
LT = coll('wl'); [setattr(c, 'hide_render', True) for c in list(TG.values())+[WL, FX, VM, ST]]
FL = coll('floor'); me = bpy.data.meshes.new('fl'); me.from_pydata([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [], [(0, 1, 2, 3)]); me.materials.append(plain('floor', '#5a5f60', 0, .85)); FL.objects.link(bpy.data.objects.new('fl', me))
lamp(LT, 'sun', 'SUN', (4, -9, 11), (0, 0, 0), 3.0, .03, (1, .94, .85)); lamp(LT, 'fill', 'SUN', (-9, -4, 5), (0, 0, 0), .9, .3, (.75, .85, 1)); scn.world = W_st
MS = {}
for k in SHAPES: me = MS[k] = bpy.data.meshes.new(k); [me.materials.append(M[q]) for q in ML]; b = SHAPES[k](); b.bm.to_mesh(me); b.bm.free()
print('RES tris', {k: sum(len(p.vertices)-2 for p in m.polygons) for k, m in MS.items()}, flush=True)
def put(k, x, y, z, sx=1, sy=1): o = bpy.data.objects.new(k, MS[k]); FL.objects.link(o); o.matrix_world = Mx.Translation((x, y, z)) @ Mx.Diagonal((.1*sx, .1*sy, .1, 1))
for x, sx in ((0, 1), (2, -1)):
    for y, sy in ((0, 1), (2, -1)): put('leg', x, y, 0, sx, sy)
put('hatch', 0, 0, 3)
for i, k in enumerate(('t1', 't2', 't3')): put(k, 1, 1, 3-(i+1)*.45)
for f, z in (('frameD', 3), ('drillB', 3)): glb(TX+f+'.glb', FL, (0, 2, z), 0)
put('drum', 4, 0, 1)
rock(FL, (1, 1, 0), 1.2, 4, ore, 14, (.7, .7, 1.7))
def shot(p, eye, at, lens, w, h): cam.location = eye; cam.rotation_euler = (V(at)-V(eye)).to_track_quat('-Z', 'Y').to_euler(); cd.sensor_fit = 'HORIZONTAL'; cd.lens = lens; scn.render.resolution_x, scn.render.resolution_y = int(w*S_), int(h*S_); rend(p)
shot(f'{OUT}/stilts_a.png', (6.5, -7.5, 2.6), (1.2, .8, 2.4), 45, 1000, 1000)
shot(f'{OUT}/stilts_b.png', (3.4, -3.4, 1.5), (1.0, 1, 2.3), 30, 1000, 1000)
