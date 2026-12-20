"""Stills of the backpack: studio front/back, and first person. extra=bp_still.py m=closed,open views=st,bk,fp"""
n = 'pack'; P = PARTS[n]
if 'check' in opt:
    L = []
    for i in range(41): setpose(n, 'closed', 'open', i/40); L.append(round((V(P['cyL'].location)-V(P['rdL'].location)).length, 3))
    print('RES piston length', min(L), max(L), flush=True)
for m in ms:
    if 'st' in views: show(n, m, 'st'); setpose(n, m); c, R = bounds(n); setpose(n, m); cam_st(c, R, float(opt.get('az', 155)), 20); scn.render.resolution_x = scn.render.resolution_y = int(800*S_); rend(f'{OUT}/{n}_{m}_st.png')
    if 'bk' in views: show(n, m, 'st'); setpose(n, m); c, R = bounds(n); setpose(n, m); cam_st(c, R, 35, 22); scn.render.resolution_x = scn.render.resolution_y = int(800*S_); rend(f'{OUT}/{n}_{m}_bk.png')
    if 'fp' in views: show(n, m, 'fp'); place_fp(n, m); bpy.context.view_layer.update(); setpose(n, m); scn.render.resolution_x, scn.render.resolution_y = int(1600*S_), int(900*S_); rend(f'{OUT}/{n}_{m}_fp.png')
    print('RES', m, flush=True)
