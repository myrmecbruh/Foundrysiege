"""The twelve wanderers as the game draws them: the looks of wanderers.py with fewer sides, in three pieces a look. wbody: everything but the arm; warm: the Zapper on its cable arm, its socket at 0, turned up and down by the game; wfar: all of it, simple, for far away.
Baked by wander_bake.py: designs=wander_game.py looks=A extra=wander_bake.py. whole=1 with extra=walker_look.py gives a still of the light model put together. n=9000 how many triangles the body may have."""
_w = open(os.path.join(ROOT, 'mates/scripts/wanderers.py'), encoding='utf-8').read(); exec(compile(_w.split('\nLOOKS =')[0], 'wander_head', 'exec'), globals())
GLOW = (*GLOW, 'cool_mate'); LAMP = 'lampm'
# ---------- the same shapes with fewer sides (_L, _R: before drone.py gave everything 24) ----------
g0_la, g0_ro, g0_hu, g0_tu, g0_cl, g0_sh, g0_za = _L, _R, B.hull, sp_tube, cloak, sheet, zap_
few = lambda n, k, lo: n if n <= lo else max(lo, round(n*k))
B.lathe = lambda s, prof, m='steel', seg=8, c=(0, 0, 0), ax='x', a0=None: g0_la(s, prof, m, seg=few(seg, .4 if max(p[1] for p in prof) > .6 else .3, 6), c=c, ax=ax, **({} if a0 is None else dict(a0=a0)))
B.rod = lambda s, p, q, r, m='steel', seg=8, r2=None: g0_ro(s, p, q, r, m, seg=4 if r < .08 else 5 if r < .14 else few(seg, .5, 6), r2=r2)
B.bolts = lambda s, *a, **k: s
B.hull = lambda s, pts, m='steel', bev=.12, p=None, ins=.16, dep=-.05, minA=.9: g0_hu(s, pts, m, bev if bev >= .08 and len(pts) > 8 else 0, p, ins, dep, minA)


def sp_tube(b, P, r, m='black', n=12):
    k = 2 if len(P) < 28 else 3; P = list(P); return g0_tu(b, P if len(P) < 10 else P[:1]+P[k:-1:k]+P[-1:], r, m, 4 if r < .12 else 5 if r < .2 else few(n, .55, 6))


def cloak(b, Z, R, m, folds=9, amp=.35, a0=0, a1=360, seed=1, hem=.0, off=(0, 0), th=.16, nz=26, na=220, lean=None): return g0_cl(b, Z, R, m, folds, amp, a0, a1, seed, hem, off, th, max(8, round(nz*.42)), few(na, .36, 64), lean)


def sheet(b, f, m, nu=10, nv=16, th=.12): return g0_sh(b, f, m, max(2, round(nu*.42)), max(2, round(nv*.42)), th)


ARM = {}


def zap_(b, root, out): ARM['at'] = root; ARM['out'] = out; return b


def thin(o, n):       # down to n triangles, where the shape misses them least
    t = sum(len(p.vertices)-2 for p in o.data.polygons)
    if t > n:
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = n/t; m.use_collapse_triangulate = True; bpy.context.view_layer.objects.active = o
        dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
    return shade(o, 40)


def seen(t, rays=36):       # leave out every face nobody can see from outside: linings, the inside of the core
    from mathutils.bvhtree import BVHTree
    t.normal_update(); T = BVHTree.FromBMesh(t); rnd = random.Random(1); D = []; bad = []
    while len(D) < rays:
        d = V((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(.25, 1))).normalized()
        if d.z > -.45: D.append(d)
    for f in t.faces:
        c = f.calc_center_median(); P = [c]+[c.lerp(v.co, .8) for v in f.verts]; n = f.normal
        if not any(T.ray_cast(p+n*s*.02, d)[0] is None for s in (1, -1) for d in D if d.dot(n)*s > .02 for p in P): bad.append(f)
    bmesh.ops.delete(t, geom=bad, context='FACES'); return len(bad)


LOOKS = opt.get('looks', 'A').split(','); L_ = LOOKS[0]; N_B = int(opt.get('n', 9000))
def g_body(): b = globals()['w_'+L_.lower()](); print('RES hidden', seen(b.bm), 'left', len(b.bm.faces)); return b
def g_arm(at=(0, 0, 0)): t = B(); r = V(ARM['at']); g0_za(t, tuple(r), ARM['out']); bmesh.ops.translate(t.bm, vec=V(at)-r, verts=t.bm.verts); return t
def g_all(): b = g_body(); return b.add(g_arm(ARM['at']).bm)


if opt.get('whole'): ITEMS = ['wander'+L_]; CON[ITEMS[0]] = lambda: thin(part('m', g_all()), N_B+1600)
else: ITEMS = ['wbody', 'warm', 'wfar']; CON['wbody'] = lambda: thin(part('m', g_body()), N_B); CON['warm'] = lambda: thin(part('m', g_arm()), 1600); CON['wfar'] = lambda: thin(part('m', g_all()), 1800)
for i_ in ITEMS: RIG[i_] = lambda a, b, t: None
