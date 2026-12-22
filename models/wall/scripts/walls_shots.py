"""Each wall option as a run with a corner, a crossing and a lone tile, with a gun frame for scale. extra=walls_shots.py"""
import json
tri = lambda o: sum(len(p.vertices)-2 for p in o.data.polygons); print('RES tris', json.dumps({n: [tri(PARTS[n]['node']), tri(PARTS[n]['arm'])] for n in names}), flush=True)
for c in list(TG.values())+[WL, FX, VM, ST]: c.hide_render = True
FL = coll('floor'); me = bpy.data.meshes.new('fl'); me.from_pydata([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [], [(0, 1, 2, 3)]); me.materials.append(plain('floor', '#5a5f60', 0, .85)); FL.objects.link(bpy.data.objects.new('fl', me))
LT = coll('wl'); lamp(LT, 'sun', 'SUN', (4, -9, 11), (0, 0, 0), 3.0, .03, (1, .94, .85)); lamp(LT, 'fill', 'SUN', (-9, -4, 5), (0, 0, 0), .9, .3, (.75, .85, 1)); scn.world = W_st
CELLS = [(0, 0), (1, 0), (2, 0), (3, 0), (3, 1), (3, 2), (1, 1), (1, 2), (5, 0)]
for c in COLS.values(): c.hide_render = True
BLD = {}
for n in names:
    c = BLD[n] = coll('b_'+n)
    for x, y in CELLS:
        q = [('node', 0)]+[('arm', i) for i, (dx, dy) in enumerate(((1, 0), (0, 1), (-1, 0), (0, -1))) if (x+dx, y+dy) in CELLS]
        for k, i in q: o = bpy.data.objects.new(n+k, PARTS[n][k].data); c.objects.link(o); o.matrix_world = Mx.Translation((x*2, y*2, 0)) @ Mx.Rotation(i*math.pi/2, 4, 'Z') @ Mx.Scale(.1, 4)
G = coll('gun')
for f in ('frameD', 'gunA'): glb(TX+f+'.glb', G, (3.3, 6.2, 0) if f == 'frameD' else (3.3, 6.2, 1), 0)
def shot(p, eye, at, lens, w, h): cam.location = eye; cam.rotation_euler = (V(at)-V(eye)).to_track_quat('-Z', 'Y').to_euler(); cd.sensor_fit = 'HORIZONTAL'; cd.lens = lens; scn.render.resolution_x, scn.render.resolution_y = int(w*S_), int(h*S_); rend(p)
for n in names:
    for k, c in BLD.items(): c.hide_render = k != n
    shot(f'{OUT}/{n}_run.png', (-4.5, -9.5, 6.4), (4.6, 1.3, 1.2), 47, 1400, 900)
    shot(f'{OUT}/{n}_near.png', (.2, -5.4, 1.7), (3.6, 0, 1.45), 30, 1400, 900)
