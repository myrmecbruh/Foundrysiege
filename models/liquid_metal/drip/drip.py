"""python3 drip.py <a|b|c|d> <output folder> [every nth frame]
Options for dropped liquid metal that drips upwards (Dec 30 note). Each one is a loop of Blender metaball meshes, so drops really pinch off and flow together.
Writes <option>.json + <option>.bin: one mesh a frame, the enemies' 20-byte corners (see lm.py)."""
import bpy, sys, json, math, numpy as np
K, out = sys.argv[1], sys.argv[2]; step = int(sys.argv[3]) if len(sys.argv) > 3 else 1
FPS = 24; SEC = dict(a=4, b=3, c=4, d=4)[K]; F = int(FPS*SEC); TRIS = dict(a=1300, b=1700, c=1700, d=1700)[K]
scn = bpy.context.scene; A = np.array; pi = math.pi
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
ss = lambda x: (lambda t: t*t*(3-2*t))(min(1, max(0, x)))
BASE = [((0, 0, .02), .62), ((.26, .1, .02), .46), ((-.3, -.08, 0), .44), ((.02, -.3, 0), .38), ((-.04, .3, 0), .36)]
BASE += [((r*math.cos(a), r*math.sin(a), 0), q) for r, a, q in ((.74, .5, .17), (.74, 2.2, .2), (.74, 3.7, .13), (.74, 5.2, .21), (1, 1.35, .12), (1, 4.5, .14), (1, 2.75, .09))]
def base(t, top=.38):   # the heap, breathing slowly; t = 0..1 round the loop
    w = math.sin(2*pi*t)*.015; return [((x*(1-w), y*(1-w), z), r*(1+w)) for (x, y, z), r in BASE]+[((.02, 0, .22+w), top)]
def drip(u, x, y, z0, R, H, lean=(0, 0), tail=1., up=.3):
    """one drop's life: swells out of the heap, draws up a neck, pinches off, speeds upwards as a teardrop hung tail down, thins to nothing"""
    u %= 1; h = up*ss(u/.5)+(H-up)*max(0, (u-.4)/.6)**1.7; g = ss(u/.3); r = R*g*(1-ss((u-.72)/.28)); o = []
    at = lambda q: (x+lean[0]*q*q, y+lean[1]*q*q, z0+q)
    if r > .035: o.append((at(h), r))
    hn = h if u < .52 else h*0+up*1.25*(1-ss((u-.52)/.2)); w = 1-.72*ss((u-.25)/.27)      # the nub left behind sinks back
    if hn > .02 and g > .05:
        for k in range(9): f = k/9; q = R*g*((1.15*(1-f)**1.5+.75*w*f+.34*(1-f)) if u < .52 else 1.3*(1-f)**1.2); o.append((at(f*hn), max(q, .05)))
    if u > .52:
        st = tail*min(1, (u-.5)*4)
        for j, q in enumerate((.74, .52, .34)):
            if r*q > .04: o.append((at(h-R*(.42+.42*j)*st*1.15), r*q))
    return o
def frame(t):
    if K == 'a':   # one heavy, slow drop at a time from the crest, with a small follower
        return base(t)+drip(t, .02, 0, .32, .27, 1.75, (.05, .03), 1.25, .42)+drip(t+.42, .03, .01, .36, .13, 1.25, (-.05, .04), 1, .3)
    if K == 'b':   # rain running backwards: many small beads, everywhere on the heap
        o = base(t, .34); ga = 2.39996
        for i in range(10):
            r = .1+.56*math.sqrt(i/9); a = i*ga; z = .36*(1-(r/.78)**2)+.02; o += drip(t+(i*.618)%1, r*math.cos(a), r*math.sin(a), z, .1+.04*((i*7)%3)/2, 1.0+.5*((i*5)%4)/3, tail=.9, up=.17)
        return o
    if K == 'c':   # threads drawn up like honey, which break into beads
        o = base(t, .36)
        for i, (x, y, z, H, R) in enumerate(((.03, 0, .36, 1.55, .15), (.3, .12, .2, 1.15, .125), (-.3, -.06, .2, 1.3, .13), (.0, -.31, .16, .95, .115), (-.08, .32, .16, 1.05, .115))):
            u = (t+(i*.618)) % 1; L = H*ss(u/.62)**1.25; br = ss((u-.5)/.16); go = max(0, (u-.55)/.45)**1.6*.75; fade = 1-ss((u-.74)/.26); n = 26
            for k in range(n+1):
                f = k/n; q = f*L; lump = .5+.5*math.cos(2*pi*(f*5+.5)); rr = R*(.5+.16*(1-ss(u/.5)))*ss(u/.08)*(1-br*(1-1.25*lump**1.5))+R*1.0*max(0, 1-f*5)**2*ss(u/.1)*(1-ss((u-.75)/.25))
                if f > .93: rr += R*.45*ss(u/.2)*(1-br*.4)
                rr *= fade if f > .1 else 1; zz = z+q+go*f*1.0
                if rr > .045: o.append(((x*(1+.25*f)+.05*f*math.sin(2*pi*t+f*5+i), y*(1+.25*f)+.05*f*math.cos(2*pi*t+f*4+i*2), zz), rr))
        return o
    # d: drops climb into a second pool that hangs in the air; when it is heavy enough it drips on upwards too
    o = base(t, .36); m = .5-.5*math.cos(2*pi*(t-.05)); P = 1.12+.03*math.sin(2*pi*t)
    for i in range(3):
        u = (t*2+i/3) % 1; x, y = .17*math.cos(i*2.1+.4), .17*math.sin(i*2.1+.4); d = drip(u*.72, x, y, .28, .17, 1.5, (-x*.6, -y*.6), 1, .26); o += [b for b in d if b[0][2] < P+.05]
    for x, y, r in ((0, 0, .36), (.24, .08, .25), (-.2, .13, .26), (-.05, -.22, .24)): a = 2*pi*t; o.append(((x+.02*math.sin(a+x*9), y+.02*math.cos(a+y*9), P+.02*math.sin(a+x*20)), r*(.86+.14*m)))
    return o+drip(t+.35, .02, .01, P+.08, .2, .85, (.03, .05), 1.2, .28)
def mesh(pts):
    mb = bpy.data.metaballs.new('h'); mb.resolution = mb.render_resolution = .035; mb.threshold = .12
    for p, r in pts: e = mb.elements.new(); e.co = p; e.radius = r
    o = bpy.data.objects.new('h', mb); scn.collection.objects.link(o); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); bpy.data.metaballs.remove(mb)
    o = bpy.data.objects.new('m', me); scn.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.bisect(plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); bpy.ops.object.mode_set(mode='OBJECT')
    n = sum(len(p.vertices)-2 for p in me.polygons); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, TRIS/n); d.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
    me = o.data; me.calc_loop_triangles(); P = A([v.co[:] for v in me.vertices]); T = A([t.vertices[:] for t in me.loop_triangles], '<u2'); N0 = A([v.normal[:] for v in me.vertices])
    # normals from the metaball field itself: reflections stay calm from frame to frame, whatever the triangles do
    C = A([p for p, r in pts]); R2 = A([r*r for p, r in pts]); D = P[:, None]-C[None]; q = np.clip(1-(D**2).sum(2)/R2, 0, None); N = (D*(q**2/R2)[:, :, None]).sum(1); l = np.linalg.norm(N, axis=1, keepdims=True); N = np.where(l > 1e-6, N/np.maximum(l, 1e-6), N0)
    bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return P, N, T
M = [mesh(frame(i/F)) for i in range(0, F, step)]; mx = max(float(np.abs(P).max()) for P, N, T in M)*1.02; B = bytearray(); fr = []; g = lambda q: np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1)
for P, N, T in M:
    V = np.zeros(len(P), dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('j', 'u1', 4), ('w', 'u1', 4)]); V['p'][:, :3] = np.round(g(P)*32767/mx); V['n'][:, :3] = np.round(g(N)*127); V['w'][:, 0] = 255
    v = len(B); B.extend(V.tobytes()); i = len(B); B.extend(T.tobytes()); B.extend(b'\0'*(-len(B) % 4)); fr.append(dict(v=v, nv=len(P), i=i, ni=int(T.size)))
json.dump(dict(scale=mx, sec=SEC, f=fr), open(f'{out}/{K}.json', 'w')); open(f'{out}/{K}.bin', 'wb').write(B); print(K, len(M), 'frames', len(B)//1024, 'KB, top', max(float(P[:, 2].max()) for P, N, T in M))
