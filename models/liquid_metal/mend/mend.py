"""python3 mend.py <out.js>: threads of liquid metal that stretch over from x = 0, snap into beads and run on into x = 1 (js/99-moods.js, healing).
The same idea as ../drip option c, "Threads that snap", lying down: the game turns and scales it between two places. s = short and fat (from the ground into a body), l = long and thin (from a healer to another). Needs pip install bpy.
Three looks: a = thick threads (s, l), b = many fine threads (t rises out of a body that heals itself, m to another; picked Jan 1), c = drops that pinch off and climb (u, n). python3 mend.py <out.js> [letters of the kinds to keep]"""
import bpy, sys, json, base64, math, numpy as np
F = 30; A = lambda a, t='<f4': np.array(a, dtype=t); ss = lambda x: (lambda x: x*x*(3-2*x))(min(1, max(0, x)))
bpy.ops.wm.read_factory_settings(use_empty=True); scn = bpy.context.scene
def frame(t, R, beads, arch):
    u = t; tip = ss(u/.5); tail = ss((u-.34)/.5)*.86; br = ss((u-.40)/.12); n = beads*6; o = []
    for k in range(n+1):
        f = k/n; x = tail+(tip-tail)*f if u < .5 else tail+(1-tail)*f; lump = .5+.5*math.cos(2*math.pi*(f*beads+.5)); r = R*(.62+.3*ss(u/.3)*0)*(1-br*(1-1.9*lump**1.6)); r *= min(1, .25+5*min(1, (1-x)/.10+.05)) if x > .9 else 1
        if f > .92: r += R*.5*(1-br)*ss(u/.15)           # a drop at the tip
        if x < .1: r += R*.9*(1-x/.1)**2*(1-ss((u-.3)/.2))*ss(u/.06) # where it leaves
        r *= ss(u/.05)*(1-ss((u-.9)/.1)); y = arch*4*x*(1-x)+.012*math.sin(x*9+t*6.28)
        if r > R*.28: o.append(((x, .010*math.sin(x*13+t*6.28+1), y), r))
    return o or [((.02, 0, 0), R*.5)]
def rise(t, R, beads, arch):
    # stands up out of a body at x = 0, lets go, snaps into beads that go on rising and shrink away by x = 1
    u = t; tip = .66*ss(u/.45); off = 1.05*max(0, u-.36)**1.25; br = ss((u-.38)/.16); n = beads*6; o = []
    for k in range(n+1):
        f = k/n; x = off+tip*f*(1+.35*br); lump = .5+.5*math.cos(2*math.pi*(f*beads+.5)); r = R*.68*(1-br*(1-1.9*lump**1.6))
        if f > .9: r += R*.55*(1-br)*ss(u/.15)                                   # a drop at the tip
        r += R*1.1*max(0, 1-x/.12)**2*(1-ss((u-.34)/.1))                         # the foot it leaves the body from
        r *= ss(u/.05)*(1-ss((x-.55)/.45)); y = arch*math.sin(x*5+t*3)*x
        if r > R*.22: o.append(((x, .018*math.sin(x*11+t*6.28+1)*min(1, x*5), y), r))
    return o or [((.02, 0, 0), R*.4)]
def climb(t, R, beads, arch):
    # drops pinch off a swelling at x = 0 and travel to x = 1 one behind the other; the loop is seamless
    o = [((0, 0, .0), R*1.15)]
    for b in range(beads):
        u = (b+t)/beads; x = u**1.25 if beads > 1 else u; pin = 1-ss((x-.0)/.16); r = R*(.55+.45*ss(x/.12))*(1-ss((x-.93)/.07)*.9); c = lambda q: (q, .012*math.sin(q*11+b), arch*4*q*(1-q))
        o.append((c(x), r))
        for k in range(1, 9):                              # the neck behind it, until it snaps, then a short tail
            L = min(x, .24*(1-ss((x-.14)/.16))+.055); q = x-L*k/8; s = r*(1-k/8)**.8*.75+R*.30*pin
            if s > R*.16: o.append((c(max(0, q)), s))
    return o
def mesh(pts, res, tris):
    mb = bpy.data.metaballs.new('h'); mb.resolution = mb.render_resolution = res; mb.threshold = .12
    for p, r in pts: e = mb.elements.new(); e.co = p; e.radius = r*1.5
    o = bpy.data.objects.new('h', mb); scn.collection.objects.link(o); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); bpy.data.metaballs.remove(mb); o = bpy.data.objects.new('m', me); scn.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    n = sum(len(p.vertices)-2 for p in me.polygons); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, tris/max(1, n)); d.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
    me = o.data; me.calc_loop_triangles(); P = A([v.co[:] for v in me.vertices]); T = A([t.vertices[:] for t in me.loop_triangles], '<u2')
    C = A([p for p, r in pts]); R2 = A([(r*1.5)**2 for p, r in pts]); D = P[:, None]-C[None]; q = np.clip(1-(D**2).sum(2)/R2, 0, None); N = (D*(q**2/R2)[:, :, None]).sum(1); l = np.linalg.norm(N, axis=1, keepdims=True); N0 = A([v.normal[:] for v in me.vertices]); N = np.where(l > 1e-6, N/np.maximum(l, 1e-6), N0)
    bpy.data.objects.remove(o); return P, N, T
H = {}; raw = b''; g = lambda q: np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1)
for k, fn, a, res, tris in [q for q in (('s', frame, (.048, 5, .16), .016, 640), ('l', frame, (.030, 8, .13), .011, 760), ('t', rise, (.022, 7, .035), .009, 480), ('m', frame, (.013, 11, .10), .006, 520),
                                         ('u', climb, (.060, 2, .08), .018, 460), ('n', climb, (.036, 5, .13), .012, 760)) if len(sys.argv) < 3 or q[0] in sys.argv[2]]:
    M = [mesh(fn((i+.5)/F, *a), res, tris) for i in range(F)]; mx = max(float(np.abs(P).max()) for P, N, T in M)*1.02
    raw += b''.join(np.round(g(P)*32767/mx).astype('<i2').tobytes() for P, N, T in M)+b''.join(np.round(g(N)*127).astype('i1').tobytes() for P, N, T in M); raw += b'\0'*(len(raw) % 2)+b''.join(T.tobytes() for P, N, T in M)
    H[k] = dict(scale=round(mx, 5), f=[[len(P), int(T.size)] for P, N, T in M]); print(k, [len(T) for P, N, T in M])
open(sys.argv[1], 'w').write('// threads of liquid metal that snap into beads on their way into a body: made by models/liquid_metal/mend/mend.py, unpacked in 99-moods.js\nconst MO_HEAD='+json.dumps(H, separators=(',', ':'))+',MO_B64="'+base64.b64encode(raw).decode()+'";\n'); print(len(raw)//1024, 'KB')
