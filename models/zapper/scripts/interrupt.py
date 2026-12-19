"""Clash check for changes that are interrupted half way and sent to another pose, as happens in the game."""
from mathutils.bvhtree import BVHTree
P = PARTS['halo2']; P['root'].matrix_world = Mx.Identity(4); scn.world = W_st; rr = random.Random(4); bad = {}; N = 0
tree = lambda o: BVHTree.FromPolygons([o.matrix_world @ v.co for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons])
for _ in range(150):
    a, b, c = rr.sample(ORDER, 3); cut = rr.uniform(.1, .9); SH['mid'] = joints(a, b, cut); bv = list(SH[c]); bv[0] += 180*round((SH['mid'][0]-bv[0])/180); SH['dst'] = tuple(bv); N += 1
    J0 = joints
    for k in range(13):
        t = k/12; hold = globals()['joints']; globals()['joints'] = lambda x, y, q, i=0: J0('mid', 'dst', t) if c != 'shoot' or t == 0 else J0('mid', 'dst', t)[:4]+(SH['mid'][4]+(SH['dst'][4]-SH['mid'][4])*win(t, .55, .95),)+J0('mid', 'dst', t)[5:]
        rig('idle', 'mine', t); globals()['joints'] = J0; bpy.context.view_layer.update(); T = {q: tree(P[q]) for q in [x+str(i) for x in ('p', 'arm', 'lug') for i in range(4)]+['core', 'ring', 'noz3']}
        for x in range(4):
            for y in range(4):
                if x < y and (T[f'p{x}'].overlap(T[f'p{y}']) or T[f'arm{x}'].overlap(T[f'arm{y}'])): bad.setdefault('plate-plate', []).append((a, b, c, round(cut, 2), k))
                if T[f'p{x}'].overlap(T[f'arm{y}']): bad.setdefault('plate-arm', []).append((a, b, c, round(cut, 2), k))
            for q in ('core', 'ring', 'noz3'):
                if T[f'p{x}'].overlap(T[q]): bad.setdefault('plate-'+q, []).append((a, b, c, round(cut, 2), k))
print('RES interrupted', N, {k: (len(v), len({q[:4] for q in v}), v[:6]) for k, v in bad.items()} or 'no clashes')
