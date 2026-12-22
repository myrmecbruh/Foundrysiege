import json
for c in COLS.values(): c.hide_render = True
LT = coll('wl'); [setattr(c, 'hide_render', True) for c in list(TG.values())+[WL, FX, VM, ST]]
FL = coll('floor'); me = bpy.data.meshes.new('fl'); me.from_pydata([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [], [(0, 1, 2, 3)]); me.materials.append(plain('floor', '#5a5f60', 0, .85)); FL.objects.link(bpy.data.objects.new('fl', me))
lamp(LT, 'sun', 'SUN', (4, -9, 11), (0, 0, 0), 3.0, .03, (1, .94, .85)); lamp(LT, 'fill', 'SUN', (-9, -4, 5), (0, 0, 0), .9, .3, (.75, .85, 1)); scn.world = W_st
CELLS = [(0, 0), (1, 0), (2, 0), (3, 0), (3, 1), (3, 2), (1, 1), (1, 2), (5, 0)]; BLD = {}; DIR = ((1, 0), (0, 1), (-1, 0), (0, -1))
for n in NM:
    c = BLD[n] = coll('b_'+n); ms = {}; f = globals()['tile'+n]
    for x, y in CELLS:
        k = sum(1 << d for d, (dx, dy) in enumerate(DIR) if (x+dx, y+dy) in CELLS)
        if k not in ms: me = ms[k] = bpy.data.meshes.new(f'{n}{k}'); [me.materials.append(M[q]) for q in ML]; b = f(k); b.bm.to_mesh(me); b.bm.free()
        o = bpy.data.objects.new('w', ms[k]); c.objects.link(o); o.matrix_world = Mx.Translation((x*2, y*2, 0)) @ Mx.Scale(.1, 4)
    print('RES tris', n, {k: sum(len(p.vertices)-2 for p in m.polygons) for k, m in ms.items()}, flush=True)
G = coll('gun')
for f in ('frameD', 'gunA'): glb(TX+f+'.glb', G, (3.3, 6.2, 0) if f == 'frameD' else (3.3, 6.2, 1), 0)
def shot(p, eye, at, lens, w, h): cam.location = eye; cam.rotation_euler = (V(at)-V(eye)).to_track_quat('-Z', 'Y').to_euler(); cd.sensor_fit = 'HORIZONTAL'; cd.lens = lens; scn.render.resolution_x, scn.render.resolution_y = int(w*S_), int(h*S_); rend(p)
for n in NM:
    for k, c in BLD.items(): c.hide_render = k != n
    shot(f'{OUT}/wall{n}_run.png', (-4.5, -9.5, 6.4), (4.6, 1.3, 1.2), 47, 1400, 900)
    shot(f'{OUT}/wall{n}_near.png', (.2, -5.4, 1.7), (3.6, 0, 1.45), 30, 1400, 900)
