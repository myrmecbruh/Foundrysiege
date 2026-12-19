"""Stills of the mechanical Halo, plus a check that no plate, arm or the core pass through each other while it changes."""
from mathutils.bvhtree import BVHTree
n = 'halo2'; P = PARTS[n]


def tree(o): m = o.matrix_world; return BVHTree.FromPolygons([m @ v.co for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons])


if 'check' in opt:
    scn.world = W_st; P['root'].matrix_world = Mx.Identity(4); worst = {}
    for i, a in enumerate(ORDER):
        for b in ORDER:
            if a == b: continue
            for k in range(0, 25):
                setpose(n, a, b, k/24); bpy.context.view_layer.update(); T = {q: tree(P[q]) for q in [f'p{i}' for i in range(4)]+[f'arm{i}' for i in range(4)]+[f'lug{i}' for i in range(4)]+[q+str(i) for q in ('cyA', 'cyB', 'rdB') for i in range(4)]+['core', 'ring', 'noz3']}; hits = set()
                for x in range(4):
                    for y in range(4):
                        if x < y and T[f'p{x}'].overlap(T[f'p{y}']): hits.add('plate-plate')
                        if x < y and T[f'arm{x}'].overlap(T[f'arm{y}']): hits.add('arm-arm')
                        if x < y and T[f'lug{x}'].overlap(T[f'lug{y}']): hits.add('lug-lug')
                        if x != y and T[f'p{x}'].overlap(T[f'arm{y}']): hits.add('plate-arm')
                    for q in ('core', 'ring', 'noz3'):
                        if T[f'p{x}'].overlap(T[q]): hits.add('plate-'+q)
                    if T[f'p{x}'].overlap(T[f'arm{x}']): hits.add('plate-own arm')
                    for q in ('cyA', 'cyB'):
                        if T[f'p{x}'].overlap(T[f'{q}{x}']): hits.add('plate-'+q)
                for h in hits: worst.setdefault((a, b, h), []).append(k)
    print('RES clashes', worst or 'none'); L = []
    for i in range(0, 25):
        for a, b in zip(ORDER, ORDER[1:]+ORDER[:1]): setpose(n, a, b, i/24); L += [((V(P['cyA0'].location)-V(P['rdA0'].location)).length, (V(P['cyB0'].location)-V(P['rdB0'].location)).length)]
    print('RES piston lengths', [round(f(x[j] for x in L), 2) for j in (0, 1) for f in (min, max)])
for m in ms:
    if 'st' in views:
        show(n, m, 'st'); setpose(n, m); c, R = bounds(n); c.x -= .12; cam_st(c, max(R, .48), float(opt.get('az', 60)), 22); scn.render.resolution_x = scn.render.resolution_y = int(800*S_); rend(f'{OUT}/{n}_{m}_st.png')
    if 'bk' in views:
        show(n, m, 'st'); setpose(n, m); c, R = bounds(n); cam_st(c, .5, 150, 28); scn.render.resolution_x = scn.render.resolution_y = int(800*S_); rend(f'{OUT}/{n}_{m}_bk.png')
    if 'fp' in views: show(n, m, 'fp'); place_fp(n, m); bpy.context.view_layer.update(); setpose(n, m); effects(n, m); show(n, m, 'fp'); scn.render.resolution_x, scn.render.resolution_y = int(1600*S_), int(900*S_); rend(f'{OUT}/{n}_{m}_fp.png')
    print('RES', m, flush=True)
if 'close' in opt:
    m = 'weld'; show(n, m, 'fp'); place_fp(n, m); bpy.context.view_layer.update(); setpose(n, m); effects(n, m); show(n, m, 'fp'); T = V(TP['weld']); c = T.lerp(PARTS[n]['root'].matrix_world.translation, .55); cam.location = c+V((-.62, .62, .30)); cam.rotation_euler = (c-cam.location).to_track_quat('-Z', 'Y').to_euler(); cd.angle = 52*D2R; scn.render.resolution_x, scn.render.resolution_y = int(1600*S_), int(900*S_); rend(f'{OUT}/{n}_close_fp.png')
