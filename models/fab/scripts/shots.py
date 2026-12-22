"""Studio stills: designs=fab.py extra=shots.py only=bench,store"""
for c in list(TG.values())+[WL, FX, VM]: c.hide_render = True
bpy.context.view_layer.update(); scn.world = W_st; ST.hide_render = False
def put_(n, X): o = PARTS[n]['m'].copy(); scn.collection.objects.link(o); o.parent = None; o.matrix_world = Mx.Scale(.1, 4) @ X; return o
for c in COLS.values(): c.hide_render = True
def link(base, tgt, tool, yawt=0):
    b = V(base); t = V(tgt); d = t-b; yaw = math.atan2(d.y, d.x); r = math.hypot(d.x, d.y); z = t.z+3-(b.z+2.6); L1, L2 = 7.2, 7.0; D = min(math.hypot(r, z), L1+L2-.01); a = math.atan2(z, r); c1 = math.acos((L1*L1+D*D-L2*L2)/(2*L1*D)); p1 = a+c1; ex, ez = L1*math.cos(p1), L1*math.sin(p1); p2 = math.atan2(z-ez, r-ex)
    X = Mx.Translation(b) @ Mx.Rotation(yaw, 4, 'Z'); put_('abase', X); put_('aup', X @ Mx.Translation((0, 0, 2.6)) @ Mx.Rotation(-p1, 4, 'Y')); put_('afo', X @ Mx.Translation((ex, 0, 2.6+ez)) @ Mx.Rotation(-p2, 4, 'Y')); W_ = Mx.Translation((t.x, t.y, t.z+3)) @ Mx.Rotation(yawt, 4, 'Z'); put_(tool, W_)
    if tool == 'agrip': put_('afing', W_ @ Mx.Translation((1.2, 0, 0))); put_('afing', W_ @ Mx.Rotation(math.pi, 4, 'Z') @ Mx.Translation((1.2, 0, 0)))
k = opt.get('only', 'bench')
if k == 'bench':
    put_('bench', Mx()); put_('table', Mx.Translation((0, -1, 10.05)))
    for i in range(3): put_('jaw', Mx.Translation((0, -1, 10.05)) @ Mx.Rotation(math.radians(90+120*i), 4, 'Z') @ Mx.Translation((2.4, 0, 0)))
    for i in range(10): put_('roller', Mx.Translation((5.9+1.02*i, -1, 9.95)))
    put_('pusher', Mx.Translation((-4.4, -1, 10.05))); link((-8, 4.4, 10.5), (-11.6, -2, 11), 'agrip'); link((7.5, 4.4, 10.5), (1.6, -2, 11), 'aweld')
    C, R = V((0, 0, 1.4)), 2.1; VS = ((262, 12), (235, 28))
elif k == 'store': put_('store', Mx.Translation((-10, -10, 0))); C, R = V((0, 0, .45)), 1.25; VS = ((250, 28), (215, 14))
else: put_('mast', Mx()); put_('head', Mx.Translation((0, 0, 2.6))); C, R = V((0, 0, .5)), .6; VS = ((240, 12), (60, 20))
for o in ST.objects: o.location *= R/.55; o.data.energy *= (R/.55)**2*.55; o.data.size *= R/.55
for i, (a, e) in enumerate(VS): cam_st(C, R, a, e); scn.render.resolution_x, scn.render.resolution_y = (1100, 760); rend(f'{OUT}/{k}_{i}.png')
