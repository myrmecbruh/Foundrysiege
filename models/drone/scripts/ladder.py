"""The strict ladder (user, Dec 28: "legs, then tracks, then wheels", "strict ladder"): 10 m/s drones walk, 15 m/s drones run on treads. Three looks each for the picker.
fam=dwl Dwarf, fam=pgl Pig, fam=tnl Tinker on legs; fam=imt Imp, fam=jot Journeyman on treads. Bodies keep what the user picked before; claws are the picked shutters (tentacle D).
Decimetres, x right, y forward, z up, feet at 0. Stills: designs=ladder.py extra=walker_look.py fam=dwl looks=A,B,C views= m= px=600 spp=16 dn=1."""
_t = open(os.path.join(ROOT, 'drone/scripts/tier3t.py'), encoding='utf-8').read(); exec(compile(_t.split("\nFAMS = opt.get('fam'")[0], 'tier3t_head', 'exec'), globals())
_r = open(os.path.join(ROOT, 'drone/scripts/walker.py'), encoding='utf-8').read(); exec(compile(_r.split('# ---------- C: the rover')[1].split('def c_arm')[0].split('\n', 1)[1], 'rover_body', 'exec'), globals()); rover_body = c_body


def port(b, p, d, w, k, load=1):       # a picked claw mount, its opening cut into the hull, cargo at its mouth
    cut(b, p, d, w); return mount(b, p, d, w, 'h' if load else 'i', k)


def limb(b, P, W, m='steel', plate=True, pad=None):       # a leg of any number of links along P, W = width of each link; round joints, a green shin plate, a copper ram on the first link
    P = [V(p) for p in P]; f = P[-1]-P[0]; s = V((0, 0, 1)).cross(f); s = s.normalized() if s.length > .3 else V((1, 0, 0))
    for i, (p, q) in enumerate(zip(P, P[1:])):
        u = s.cross((q-p).normalized()); c = (p+q)/2; o = P[i+2] if i+2 < len(P) else P[i-1]; u = u if u.dot(c-o) > 0 else -u; w = W[i]; w2 = W[min(i+1, len(W)-1)]
        horn(b, [p, c+u*.12*w, q], (w, 1.2*w), (w2*.85, w2*.95), m, s)
        if plate and i < len(P)-2 or plate and len(P) == 3: horn(b, [p.lerp(q, .18)+u*.6*w, c+u*.78*w, p.lerp(q, .8)+u*.5*w2], (.75*w, .15), (.6*w2, .12), 'green', s)
        if i == 0: b.rod(p.lerp(q, .2)-u*.62*w, p.lerp(q, .6)-u*.6*w, .2*w, 'gun', 16); b.rod(p.lerp(q, .55)-u*.6*w, p.lerp(q, .9)-u*.42*w2, .12*w, 'copper_e', 14)
    for i, p in enumerate(P[:-1]): t = B(); w = W[min(i, len(W)-1)]; joint_(t, (0, 0, 0), .78*w, .68*w); bmesh.ops.transform(t.bm, matrix=Mx.Translation(p) @ s.to_track_quat('X', 'Z').to_matrix().to_4x4(), verts=t.bm.verts); b.add(t.bm)
    return b


def sole(b, x, y, r=.9, h=.8): return b.lathe([(0, r*.94, 'black'), (.16, r*1.06, 'black'), (.34, r*1.03, 'steel_e'), (.46, r*.8, 'steel'), (h, r*.4, 'steel_e'), (h+.05, .1, 'gun')], ax='z', c=(x, y, 0), seg=36)       # a round rubber foot


def toes(b, x, y, L=1.5, w=.62, A=(-32, 0, 32), h=.75):       # a foot with toes that spread, rubber underneath
    for a in A: t = B(); horn(t, [(0, -.1, h*.8), (0, L*.55, h*.62), (0, L, .26)], (w, h*.8), (w*.8, .36), 'steel'); t.hull([(s*w*.44, v, z) for s in (-1, 1) for v in (L*.35, L*1.02) for z in (0, .2)], 'black', .05); at(b, t, a, (x, y, 0))
    return b.lathe([(0, .6*w*1.4, 'black'), (.2, .7*w*1.4, 'black'), (h, .62*w*1.4, 'steel_e'), (h+.3, .4*w*1.4, 'steel')], ax='z', c=(x, y, 0), seg=26)


def eyes2(b, y, z, x=.95, w=.5, h=.2): return [b.hull([(q*x+s*(w+.14), v, z+k*(h+.13)) for s in (-1, 1) for k in (-1, 1) for v in (y-.3, y+.02)], 'steel_e', .05) and b.box(q*x-w, q*x+w, y, y+.09, z-h, z+h, 'eye', .05) for q in (-1, 1)]       # the Dwarf's two square lamps


def eyes1(b, y, z, w=.8, h=.3): b.hull([(s*(w+.16), v, z+k*(h+.15)) for s in (-1, 1) for k in (-1, 1) for v in (y-.3, y+.02)], 'steel_e', .05); return b.box(-w, w, y, y+.09, z-h, z+h, 'eye', .05)       # the Dwarf's one wide eye: tier 1


def mast2(b, x, y, z, h=3.6): b.rod((x, y, z), (x, y, z+h), .13, 'steel_e', 12); return b.lathe([(z+h-.1, .1, 'gun'), (z+h, .29, 'strip'), (z+h+.42, .29, 'strip'), (z+h+.52, .1, 'gun')], ax='z', c=(x, y, 0), seg=22)       # the Dwarf's signal lamp


# ==================== Dwarf: 10 m/s, one claw, one small module ====================
def dwl_a(load):       # the Dwarf as it is, its four wheel arms turned into four sprung legs
    b = B(); H = 1.5; put(b, rover_body(), 1, (0, 0, H)); port(b, (0, 3.9, 5.95+H), (0, 0, 1), 1.15, 0, load)

    def side(t):
        for q in (-1, 1): limb(t, [(3.6, q*1.6, 4.0+H), (4.05, q*5.0, 5.9), (4.15, q*4.75, .6)], (1.25, .95)); sole(t, 4.15, q*4.75, .95)
    both(b, side)
    if load: cell_(b, -2.0, 6.35+H)
    return b


def dwl_b(load):       # two stout legs under a barrel chest: a small heavy-set walker
    b = B(); z = 7.3; S0 = [(-3.4, z, 1.3, .9, .8, 3), (-3.0, z, 2.1, 1.5, 1.4, 3.4), (-1, z, 2.55, 1.75, 1.8, 3.6), (1.6, z, 2.55, 1.7, 1.9, 3.6), (3.0, z-.15, 2.2, 1.25, 1.55, 3.4), (3.6, z-.25, 1.6, .8, .95, 3)]
    _, S = shell_(b, S0, (-9, -8)); [hoop(b, near_(S, y), .16, .1) for y in (-2.7, 2.35)]; eyes1(b, 3.62, z-.2); lampb(b, (0, -3.45, z), (0, -1, 0))
    slot(b, -.95, z+1.85, 0, load, 1.9); port(b, (0, 2.3, z+1.28), (0, .42, .9), .95, 0, load); mast2(b, 1.75, -2.85, z+1.0, 2.6)
    b.lathe([(-2.2, .7, 'gun'), (-2.1, 1.05, 'steel_e'), (2.1, 1.05, 'steel'), (2.2, .7, 'gun')], ax='x', c=(0, -.2, z-1.9), seg=32)

    def side(t):
        limb(t, [(3.05, -.2, z-1.6), (3.35, 2.1, 4.1), (3.3, -1.5, 2.3), (3.3, .1, .75)], (1.55, 1.15, .95)); toes(t, 3.3, .1, 1.55, 1.0, (-24, 24), .85); toes(t, 3.3, 0, 1.0, .9, (180,), .8)
        horn(t, [(3.0, -1.9, z-.6), (3.35, -1.2, z+.25), (3.35, 1.0, z+.25), (3.0, 1.7, z-.6)], (1.6, .18), (1.6, .18), 'green', (1, 0, 0))
    both(b, side); return b


def dwl_c(load):       # a drill rig's tripod: three thick telescoping struts round a turned body
    b = B(); z = 5.0; b.lathe([(z-1.5, .9, 'gun'), (z-1.4, 1.7, 'gun'), (z-.9, 2.5, 'dark'), (z-.5, 2.9, 'steel_e'), (z-.3, 3.05, 'steel'), (z+.8, 3.05, 'steel'), (z+.95, 3.12, 'steel_e'), (z+1.15, 3.12, 'steel_e'), (z+1.25, 2.9, 'green'), (z+1.7, 2.45, 'green'), (z+1.8, 2.3, 'steel_e'), (z+1.85, 1.0, 'gun')], ax='z', seg=64)
    eyes2(b, 3.06, z+.25, .85, .46, .2); slot(b, -.2, z+1.95, 0, load, 1.95); b.box(-1.5, 1.5, -3.45, -2.6, z-.3, z+.8, 'steel', .16); lampb(b, (0, -3.5, z+.25), (0, -1, 0)); mast2(b, -1.35, -2.75, z+.9, 3.2)
    b.hull([(s*1.15, y, h) for s in (-1, 1) for y, h in ((2.2, z-1.1), (3.0, z-.75), (2.2, z-.4))], 'gun', .1); 
    for a in (20, 160, 270):
        t = B(); d = V((0, 1, 0)); p, f = V((0, 2.7, z+.35)), V((0, 5.6, .55)); e = (f-p).normalized(); L = (f-p).length
        for s in (-1, 1): t.hull([(s*x, y, h) for x in (.95, 1.25) for y, h in ((2.4, z-.5), (3.4, z-.5), (3.6, z+.6), (3.2, z+1.3), (2.4, z+1.2))], 'steel', .1)
        u = B(); u.lathe([(-1.1, .4, 'gun'), (-1.0, .74, 'steel_e'), (-.75, .88, 'steel'), (L*.42, .88, 'steel'), (L*.44, .98, 'green'), (L*.58, .98, 'green_e'), (L*.6, .74, 'steel_e'), (L*.62, .5, 'gun')], ax='z', seg=36); u.lathe([(L*.55, .48, 'copper_e'), (L*.95, .48, 'copper_e'), (L, .3, 'gun')], ax='z', seg=28); bmesh.ops.transform(u.bm, matrix=Mx.Translation(p+e*.3) @ e.to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=u.bm.verts); t.add(u.bm)
        t.rod((-1.35, *(p+e*.4)[1:]), (1.35, *(p+e*.4)[1:]), .42, 'steel_e', 24); sole(t, 0, 5.75, 1.15, 1.0); joint_(t, (0, 5.7, .95), .5, .55); at(b, t, a-90)
    port(b, (0, 2.85, z+1.5), (0, .72, .69), .8, 0, load); return b


# ==================== Pig: 10 m/s, two claws, one medium module, tough ====================
def ingot(b, dz, load, ports=True):       # the picked cast block, its sloped nose, chimney, mast and hitches
    e = 7; S0 = [(-4.7, 3.6, 2.0, 1.2, 1.3, e), (-4.35, 3.6, 2.4, 1.65, 1.5, e), (-1, 3.6, 2.5, 1.75, 1.6, e), (2.0, 3.6, 2.5, 1.75, 1.6, e), (3.0, 3.4, 2.45, 1.5, 1.45, e), (4.6, 2.75, 2.3, .75, .95, e), (5.35, 2.4, 2.1, .32, .65, e), (5.5, 2.35, 1.95, .15, .45, e)]
    t = B(); _, S = shell_(t, S0, (-3.6, 1.6)); [hoop(t, near_(S, y), .16, .1) for y in (-3.7, 1.75)]; hoop(t, near_(S, -.9), .1, .05, 'gun'); hitch(t, 5.55, 2.2); hitch(t, -4.75, 3.0, -1)
    both(t, lambda u: eye_(u, (1.35, 5.1, 2.95), .42, (.12, 1, .42)))       # two eyes: tier 2
    slot(t, -.95, 5.55, 0, load, 2.7); stack(t, 1.85, -4.15, 5.0, 1.7); mast(t, -1.9, -4.15, 5.05)
    for s in (-1, 1): port(t, (s*1.05, 3.55, 4.62), (0, .58, .82), .84, 1+(s > 0), load)
    return put(b, t, 1, (0, 0, dz))


def pgl_a(load):       # the ingot on four short pillars with cloven feet
    b = B(); dz = 1.9; ingot(b, dz, load)

    def side(t):
        for q, y in ((1, 2.6), (-1, -3.0)):
            joint_(t, (3.1, y, 4.9), 1.35, .75); limb(t, [(3.55, y, 4.9), (3.75, y+q*.55-.35, 2.9), (3.75, y, 1.0)], (1.75, 1.45), plate=False)
            horn(t, [(3.9, y-1.5, 4.6), (4.15, y-.9, 5.95), (4.15, y+.9, 5.95), (3.9, y+1.5, 4.6)], (1.5, .22), (1.5, .22), 'green', (1, 0, 0))
            for s in (-1, 1): t.hull([(3.75+s*.52+k*.46, y+v, z) for k in (-1, 1) for v, z in ((-.95, 0), (1.25, 0), (-.8, .7), (.75, .75), (-.5, 1.2), (.35, 1.2))], 'gun', .1); t.hull([(3.75+s*.52+k*.5, y+v, z) for k in (-1, 1) for v, z in ((-1.0, 0), (1.32, 0), (-1.0, .22), (1.28, .22))], 'black', .05)
    both(b, side); return b


def pgl_d(load): return pgl_b(load, False)       # the user's pick (Jan 1): "Option B but lose the center pylon thing": without the belly plate and its post


def pgl_b(load, post=True):       # it strides like a walking excavator: two long shoes swung round by cranks, a belly plate to stand on in between
    b = B(); dz = 1.75; ingot(b, dz, load)
    if post: b.lathe([(0, 2.2, 'black'), (.25, 2.35, 'steel_e'), (.6, 2.3, 'steel'), (.75, 1.5, 'gun'), (3.9, 1.4, 'gun')], ax='z', c=(0, -.4, 0), seg=48)
    for s, up, fw, a in ((1, 0, -.9, 205), (-1, .95, 1.0, 25)):
        t = B(); t.hull([(3.75+k*.95, y+fw, z+up) for k in (-1, 1) for y, z in ((-5.2, .5), (-4.5, 0), (4.5, 0), (5.3, .6), (4.9, .95), (-4.9, .95))], 'steel', .12, 'dark', ins=.3, dep=-.06, minA=4); t.hull([(3.75+k*.8, y+fw, z+up) for k in (-1, 1) for y, z in ((-4.4, -.0), (4.4, -.0), (4.3, .25), (-4.3, .25))], 'black', .05)
        for y in (-2.9, 2.5):
            c = V((0, y, 3.9)); e = c+V((0, C_(a*D2R), S1(a*D2R)))*1.15; t.lathe([(2.5, 1.2, 'gun'), (2.6, 1.95, 'steel_e'), (2.8, 2.05, 'steel'), (3.35, 2.05, 'steel_e'), (3.45, 1.9, 'green'), (3.6, 1.6, 'green_e'), (3.62, .6, 'gun')], ax='x', c=tuple(c), seg=52); t.lathe([(3.4, .55, 'steel_e'), (4.5, .55, 'steel_e'), (4.6, .3, 'gun')], ax='x', c=tuple(e), seg=28)
            g = (4.05, y+fw, 1.05+up); horn(t, [(4.05, e.y, e.z), (4.05, (e.y+g[1])/2, (e.z+g[2])/2), g], (.7, 1.15), (.7, 1.0), 'steel', (1, 0, 0)); joint_(t, g, .62, .62)
        if s < 0: bmesh.ops.transform(t.bm, matrix=Mx.Scale(-1, 4, (1, 0, 0)), verts=t.bm.verts); bmesh.ops.reverse_faces(t.bm, faces=t.bm.faces)
        b.add(t.bm)
    return b


def pgl_c(load):       # a boar: huge shoulders over thick forelegs, low hindquarters, the gun high on its hump
    b = B(); e = 5; S0 = [(-5.2, 4.4, 1.3, .8, .8, e), (-4.8, 4.4, 1.75, 1.25, 1.1, e), (-2.4, 4.9, 2.1, 1.6, 1.4, e), (0, 5.5, 2.6, 1.95, 1.8, e), (2.3, 5.5, 2.7, 1.95, 2.0, e), (3.9, 4.9, 2.35, 1.6, 1.7, e), (5.4, 3.9, 1.75, .95, 1.05, e), (6.0, 3.5, 1.4, .45, .6, e)]
    _, S = shell_(b, S0, (-9, -8)); [hoop(b, near_(S, y), .18, .11) for y in (-2.5, -.35, 3.0)]; hoop(b, near_(S, -4.4), .14, .09, 'green'); hitch(b, 6.0, 3.3); hitch(b, -5.25, 4.2, -1); slot(b, 1.25, 7.6, 0, load, 2.55)
    stack(b, .95, -2.9, 6.1, 1.9); mast(b, -.95, -2.9, 6.1); [port(b, (s*1.0, 4.45, 5.95), (s*.18, .72, .67), .8, 1+(s > 0), load) for s in (-1, 1)]

    def side(t):
        limb(t, [(3.4, 1.9, 5.5), (4.1, .9, 3.1), (4.0, 2.2, .9)], (2.1, 1.6), plate=False); toes(t, 4.0, 2.2, 2.0, 1.05, (-26, 26), 1.0); limb(t, [(2.6, -3.9, 4.3), (3.2, -2.9, 2.5), (3.1, -4.2, .7)], (1.3, 1.0), plate=False); toes(t, 3.1, -4.2, 1.4, .75, (-26, 26), .8)
        horn(t, [(3.45, -.35, 5.2), (3.6, .35, 6.75), (3.6, 1.9, 7.35), (3.6, 3.3, 6.75), (3.45, 4.0, 5.3)], (1.75, .28), (1.75, .28), 'green', (1, 0, 0)); studs(t, [(4.0, 1.9+math.sin(k*D2R)*1.95, 5.5+math.cos(k*D2R)*1.98) for k in (-45, 0, 45)], (0, 0, 1), .15)
    both(b, side); return b


# ==================== Tinker: 10 m/s, two claws, one small module that works 3 times faster ====================
def works_ring(b, Z, posts=(90, 210, 330), z0=3.3, R=3.15, tools=1):       # the picked toothed ring with its four tools, turning on three rollers
    t = B(); ring(t, [(-.28, R-.35, 'steel'), (-.28, R, 'steel_e'), (-.18, R+.12, 'steel_e'), (.18, R+.12, 'steel_e'), (.28, R, 'steel_e'), (.28, R-.35, 'steel')], 72)
    for k in range(40): put(t, B().hull([(s*w, y, z) for s in (-1, 1) for y, w in ((R+.08, .17), (R+.34, .1)) for z in (-.2, .2)], 'steel_e', .03), 1, (0, 0, 0), k*9)
    at(b, t, 0, (0, 0, Z))
    for a in posts: t = B(); horn(t, [(2.45, 0, z0), (3.5, 0, z0+1.1), (3.75, 0, Z-.8), (3.7, 0, Z-.2)], (.7, .4), (.5, .35), 'steel', (0, 1, 0)); t.lathe([(Z-.5, .3, 'gun'), (Z-.45, .42, 'copper_e'), (Z+.35, .42, 'copper_e'), (Z+.4, .2, 'gun')], ax='z', c=(3.82, 0, 0), seg=22); at(b, t, a)
    for a, kd in ((12, 'torch'), (102, 'drive'), (192, 'grip'), (282, 'torch')) if tools else (): d = V((C_(a*D2R), S1(a*D2R), 0)); t = B(); t.box(-.35, .35, R-.55, R+.1, .2, .65, 'green', .06); at(b, t, a-90, (0, 0, Z)); tool(b, [d*(R-.2)+V((0, 0, Z+.6)), d*(R-.25)+V((0, 0, Z+2.2)), d*1.75+V((0, 0, Z+2.0)), d*1.3+V((0, 0, Z+1.2))], kd, .44)
    return b


def drum_(b, dz, load, P=(1.72, 2.02), D=(.62, .76)):       # its round body with the clamp deck, two claws and a lamp
    t = B(); t.lathe([(1.5, .8, 'gun'), (1.6, 1.8, 'gun'), (2.2, 2.6, 'steel_e'), (2.4, 2.75, 'steel'), (3.3, 2.75, 'steel_e'), (3.4, 2.55, 'green'), (3.6, 2.3, 'steel_e'), (3.65, 1, 'gun')], ax='z', seg=56); one(t, 2.68, 2.85, .46); deck(t, 0, 4.0, SM, 'cell' if load else None); lampb(t, (0, -2.75, 2.85), (0, -1, 0))
    for s in (-1, 1): port(t, (s*P[0], P[1], 2.72), (s*D[0], D[1], .12), .74, s > 0, load)
    return put(b, t, 1, (0, 0, dz))


def tnl_a(load):       # the same Tinker, its three wheels swapped for three slim legs
    b = B(); dz = 1.1; drum_(b, dz, load); works_ring(b, 6.7+dz, (90, 210, 330), 3.3+dz)
    for a in (0, 180, 270):
        t = B(); limb(t, [(2.6, 0, 3.0+dz), (5.3, 0, 5.3), (5.9, 0, .55)], (.95, .7)); sole(t, 5.9, 0, .72, .7); at(b, t, a if a == 270 else a)
    return b


def tnl_b(load):       # a harvestman: the body hangs low between four long thin legs, their knees high above the work
    b = B(); dz = .1; drum_(b, dz, load, (1.27, 2.33), (.48, .87)); works_ring(b, 6.7+dz, (90, 210, 330), 3.3+dz, tools=0)       # user, Jan 1: "Option B but lose the decorative arms on the ring"
    # legs, claws and the ring's posts stand clear of each other
    for a in (30, 150, 232, 308):
        t = B(); limb(t, [(2.6, 0, 3.0+dz), (4.6, 0, 8.6), (6.9, 0, 4.1), (7.3, 0, .45)], (.72, .56, .42)); sole(t, 7.3, 0, .56, .55); at(b, t, a)
    return b


def tnl_c(load):       # no ring above: the toothed ring sits at its waist and carries the legs, and every knee holds a tool over the module
    b = B(); dz = 1.5; drum_(b, dz, load); R = 2.95; Z = 1.95+dz; t = B(); ring(t, [(-.3, R-.5, 'steel'), (-.3, R, 'steel_e'), (-.2, R+.1, 'steel_e'), (.2, R+.1, 'steel_e'), (.3, R, 'steel_e'), (.3, R-.5, 'steel')], 72)
    for k in range(40): put(t, B().hull([(s*w, y, z) for s in (-1, 1) for y, w in ((R+.05, .16), (R+.3, .1)) for z in (-.22, .22)], 'steel_e', .03), 1, (0, 0, 0), k*9)
    at(b, t, 0, (0, 0, Z))
    for a, kd in ((38, 'torch'), (142, 'drive'), (218, 'torch'), (322, 'grip')):
        t = B(); t.box(R-.3, R+.75, -.6, .6, Z-.45, Z+.5, 'green', .1); limb(t, [(R+.6, 0, Z+.1), (4.9, 0, 6.9), (5.5, 0, .6)], (1.0, .78)); sole(t, 5.5, 0, .8, .75); tool(t, [(4.8, 0, 7.2), (4.1, 0, 9.0), (2.3, 0, 8.9), (1.5, 0, 7.9)], kd, .5); at(b, t, a)
    return b


# ==================== Imp: 15 m/s, one claw on a scorpion's tail, no module ====================
def imp_body(b, dz=0, load=1):       # the picked Imp without its wheels; its tail is now the picked tentacle, so it can draw in
    S0 = [(-2.5, 3.0, .5, .5, .4, 2.2), (-2.2, 3.0, 1.15, 1.05, .8, 2.5), (-1.0, 3.0, 1.62, 1.55, 1.2, 2.8), (.6, 2.95, 1.66, 1.5, 1.2, 2.8), (2.0, 2.8, 1.4, 1.15, .95, 2.6), (2.75, 2.7, .95, .8, .7, 2.4)]
    t = B(); _, S = shell_(t, S0, (-.3, 1.5)); [hoop(t, near_(S, y), .13, .09) for y in (-.35, 1.55)]; eye_(t, (0, 2.72, 2.8), .6); horns_(t, (0, 1.2, 3.95), .85, .8); lampb(t, (0, -2.5, 2.85), (0, -1, 0)); p, d = V((0, -1.35, 4.35)), V((0, -.42, .9)).normalized(); cut(t, p, d, .82); mount(t, p, d, .82, 'x', 0)
    tent(t, [p-d*.3, p+d*1.1, V((0, -2.75, 7.0)), V((0, -1.2, 9.0)), V((0, 1.4, 9.0)), V((0, 2.9, 7.9)), V((0, 3.1, 7.0))], 'braid'); grip(t, (0, 3.1, 7.0), (0, 0, -1), 0, load); return put(b, t, 1, (0, 0, dz))


def imt_a(load):       # two three-cornered treads where its two wheels were
    b = B(); imp_body(b, .15, load)

    def side(t):
        tread(t, 2.5, [(.1, 3.35, .72), (1.95, .98, .74), (-1.95, .98, .74)], .55, 24, [(y, .68, .42) for y in (-.65, .65)]); axle(t, 1.4, 2.2, .1, 3.35, .62)
        horn(t, [(2.5, 2.5, 3.1), (2.5, 1.2, 4.25), (2.5, -.3, 4.55), (2.5, -1.7, 3.9), (2.5, -2.4, 2.9)], (1.25, .15), (1.25, .15), 'green')
    both(b, side); return b


def imt_b(load):       # slung between two tall lozenge treads that run right round its sides, so it can climb
    b = B(); imp_body(b, .1, load)

    def side(t):
        tread(t, 2.35, [(-1.5, 4.15, .6), (2.95, 2.9, .68), (1.3, .92, .68), (-2.3, .92, .68), (-3.1, 2.3, .62)], .5, 32, [(y, .66, .4) for y in (-1.1, .1)]); axle(t, 1.4, 2.0, .2, 2.7, .6)
        horn(t, [(2.95, 2.0, 2.9), (2.98, .2, 3.3), (2.95, -1.5, 3.5)], (.16, .7), (.16, .55), 'green', (1, 0, 0)); studs(t, [(3.03, y, 3.2-y*.13) for y in (1.3, .2, -.9)], (1, 0, 0), .1)
    both(b, side); return b


def imt_c(load):       # three small tread shoes: two in front on swing arms, one behind on a fork, so it turns on the spot
    b = B(); imp_body(b, 1.0, load)

    def pod(t, x, y, w=.5): tread(t, x, [(y, 1.95, .5), (y+1.25, .68, .46), (y-1.25, .68, .46)], w, 16, [(y, .5, .28)])
    def side(t): pod(t, 2.45, 1.35); horn(t, [(1.4, .3, 3.9), (2.3, .5, 3.7), (2.5, 1.35, 1.95)], (.9, .8), (.6, .6), 'steel', (0, 1, 0)); axle(t, 2.0, 2.3, 1.35, 1.95, .4); horn(t, [(2.45, 2.9, 2.0), (2.45, 1.9, 2.85), (2.45, .7, 2.85), (2.45, -.2, 2.0)], (1.15, .14), (1.15, .14), 'green'); spring(t, (1.45, 1.2, 3.1), (2.2, 1.35, 2.3), .2, 5, .05)
    both(b, side); pod(b, 0, -2.5, .55); [horn(b, [(s*.7, -1.4, 3.5), (s*.85, -2.1, 3.0), (s*.85, -2.5, 1.95)], (.3, .7), (.26, .55), 'steel') for s in (-1, 1)]; horn(b, [(0, -1.0, 2.1), (0, -1.9, 2.9), (0, -3.1, 2.9), (0, -4.0, 2.0)], (1.25, .14), (1.25, .14), 'green'); return b


# ==================== Journeyman: 15 m/s, four claws, two small modules ====================
def jbody(b, z, load, L=5.7):       # the picked long body, its four claws now in its four corners
    S0 = [(-L, z, .9, .7, .6, 2.6), (-L+.5, z, 1.7, 1.15, .95, 3.0), (-2.6, z, 1.95, 1.3, 1.15, 3.4), (2.6, z, 1.95, 1.3, 1.15, 3.4), (L-.5, z, 1.7, 1.15, .95, 3.0), (L, z, .9, .7, .6, 2.6)]
    _, S = shell_(b, S0, (-3.75, 3.75)); [hoop(b, near_(S, y), .14, .09) for y in (-3.8, 0, 3.8)]; eye_(b, (0, L+.02, z+.1), .5); lampb(b, (0, -L-.05, z+.1), (0, -1, 0)); [slot(b, y, z+1.45, i, load) for i, y in enumerate((-1.95, 1.95))]
    for i, (s, q) in enumerate(((1, 1), (-1, 1), (1, -1), (-1, -1))): port(b, (s*1.18, q*4.6, z+.82), (s*.66, q*.22, .72), .7, i, load)
    return b


def jot_a(load):       # the same long body on one long tread a side, both ends lifted
    b = B(); jbody(b, 3.5, load)

    def side(t):
        tread(t, 2.95, [(5.1, 2.05, .78), (3.5, .98, .74), (-3.5, .98, .74), (-5.1, 2.05, .78)], .68, 44, [(y, .72, .46) for y in (-2.2, -1.1, 0, 1.1, 2.2)]); [axle(t, 1.5, 2.5, y, 2.2, .45) for y in (-2.6, 0, 2.6)]
        horn(t, [(2.95, 6.1, 2.3), (2.95, 5.2, 3.15), (2.95, 3.2, 3.3), (2.95, 0, 3.3), (2.95, -3.2, 3.3), (2.95, -5.2, 3.15), (2.95, -6.1, 2.3)], (1.5, .16), (1.5, .16), 'green'); pipe(t, [(1.85, 2.3, 4.1), (2.15, 1.7, 3.85), (2.15, -1.7, 3.85), (1.85, -2.3, 4.1)], .13)
    both(b, side); return b


def band(b, x, C, w, n):       # only the links of a tread, light ones
    O, H = loop(C, n)
    for i, (y, z) in enumerate(O): p, q = O[i-1], O[(i+1) % n]; t = B(); t.hull([(s*w, u, h) for s in (-1, 1) for u in (-.2, .2) for h in (0, .09)], 'gun', .03); t.hull([(s*x_, u, h) for s in (-1, 1) for x_, u, h in ((w*.94, -.09, .08), (w*.94, .09, .08), (w*.85, -.05, .2), (w*.85, .05, .2))], 'black', .02); at(b, t, math.degrees(math.atan2(-(q[1]-p[1]), -(q[0]-p[0]))), (x, y, z), 'X')
    return b


def rim(b, x, y, z, r, w, sp=6):       # an open wheel: a thin rim on bent spokes
    t = B(); ring(t, [(-w, r*.84, 'steel'), (-w, r, 'steel_e'), (w, r, 'steel_e'), (w, r*.84, 'steel')], 40, ax='x')
    for k in range(sp): u = B(); horn(u, [(0, 0, r*.16), (w*.5, r*.12, r*.5), (0, 0, r*.9)], (.26, .1), (.26, .1), 'steel_e', (1, 0, 0)); at(t, u, k*360/sp, ax='X')
    t.lathe([(-w*1.05, r*.14, 'gun'), (-w, r*.24, 'steel_e'), (w*.9, r*.24, 'steel'), (w*1.1, r*.18, 'green'), (w*1.15, r*.07, 'gun')], ax='x', seg=24); return at(b, t, 0, (x, y, z))


def jot_d(load):       # the user's pick (Jan 1): "A but Lighter like mars rover rather than a tank": a thin body on rocker arms, high over two narrow open treads you can see through; a camera mast for its eye
    b = B(); z = 4.75; L = 5.2; S0 = [(-L, z, .95, .35, .3, 3.4), (-L+.35, z, 1.45, .6, .5, 3.8), (-2.6, z, 1.6, .66, .55, 4), (2.6, z, 1.6, .66, .55, 4), (L-.35, z, 1.45, .6, .5, 3.8), (L, z, .95, .35, .3, 3.4)]
    _, S = shell_(b, S0, (-3.7, 3.7)); [hoop(b, near_(S, y), .1, .07) for y in (-3.75, 0, 3.75)]; lampb(b, (0, -L-.02, z), (0, -1, 0)); [slot(b, y, z+.92, i, load, 1.6) for i, y in enumerate((-1.85, 1.85))]
    for i, (s, q) in enumerate(((1, 1), (-1, 1), (1, -1), (-1, -1))): port(b, (s*.88, q*4.42, z+.44), (s*.5, q*.2, .84), .62, i, load)
    b.lathe([(z+.2, .36, 'gun'), (z+.6, .34, 'steel_e'), (z+.8, .2, 'steel_e'), (z+2.7, .16, 'steel'), (z+2.75, .3, 'copper_e'), (z+3.0, .3, 'copper_e'), (z+3.05, .15, 'gun')], ax='z', c=(0, 4.75, 0), seg=24)       # the mast
    b.hull([(s*x, y, h) for s in (-1, 1) for x, y, h in ((.72, 4.5, z+3.05), (.72, 5.1, z+3.05), (.72, 5.1, z+3.6), (.66, 4.5, z+3.65))], 'steel', .08); b.box(-.3, .3, 4.5, 5.0, z+3.6, z+3.72, 'green', .04); [b.lathe([(5.05, .2, 'steel_e'), (5.28, .2, 'steel_e'), (5.28, .15, 'black'), (5.16, .14, 'eye'), (5.18, .02, 'eye')], ax='y', c=(s*.36, 0, z+3.33), seg=24) for s in (-1, 1)]

    def side(t):
        C = [(4.9, 1.75, .78), (3.3, .8, .74), (-3.3, .8, .74), (-4.9, 1.75, .78)]; band(t, 2.85, C, .44, 52)
        for y, h, r in C: rim(t, 2.85, y, h, r-.05, .3)
        for y in (-1.15, 1.15): rim(t, 2.85, y, .62, .56, .26, 5)
        rod = lambda *P: horn(t, P, (.24, .34), (.2, .28), 'steel', (1, 0, 0))       # the rail the wheels hang on, and the rockers that carry the body
        rod((3.28, 4.9, 1.75), (3.3, 3.3, .85), (3.3, 2.0, 1.2), (3.3, 0, 1.25)); rod((3.28, -4.9, 1.75), (3.3, -3.3, .85), (3.3, -2.0, 1.2), (3.3, 0, 1.25))
        for y in (-1.15, 1.15): t.rod((3.25, y, 1.2), (3.25, y, .62), .1, 'steel_e', 12)
        horn(t, [(2.05, .1, z-.15), (2.6, 1.6, 3.75), (2.85, 2.9, 2.95), (3.25, 3.0, .95)], (.36, .5), (.24, .34), 'steel', (1, 0, 0)); horn(t, [(2.05, -.1, z-.15), (2.6, -1.6, 3.75), (2.85, -2.9, 2.95), (3.25, -3.0, .95)], (.36, .5), (.24, .34), 'steel', (1, 0, 0))
        t.lathe([(1.4, .3, 'gun'), (1.5, .5, 'steel_e'), (2.2, .5, 'steel'), (2.35, .42, 'green'), (2.42, .15, 'gun')], ax='x', c=(0, 0, z-.15), seg=32); [joint_(t, (2.85, s*2.85, 2.95), .34, .26) for s in (-1, 1)]
        pipe(t, [(1.5, 1.2, z+.15), (2.1, 1.5, z-.3), (2.5, 2.3, 3.55), (2.8, 3.1, 2.4)], .07)
        for q in (-1, 1): horn(t, [(2.85, q*3.0, 2.85), (2.85, q*4.1, 2.95), (2.85, q*5.2, 2.78), (2.85, q*5.95, 2.1)], (.85, .08), (.85, .08), 'green')       # a short light mudguard at each end
    both(b, side); return b


def jot_e(load, und=None):       # his change to it (Jan 1): "Rotate body so the two slots are side-by-side with face in front like the Twinbot in Desynced": the same thin body crosswise on two shorter treads, a claw at each of its corners, its two eyes on a short neck in the middle of the front
    b = B(); z = 3.5 if und else 4.75; L = 5.0; X = 3.3; u = B(); S0 = [(-L, z, .95, .35, .3, 3.4), (-L+.35, z, 1.45, .6, .5, 3.8), (-2.6, z, 1.6, .66, .55, 4), (2.6, z, 1.6, .66, .55, 4), (L-.35, z, 1.45, .6, .5, 3.8), (L, z, .95, .35, .3, 3.4)]
    _, S = shell_(u, S0, (-3.55, 3.55)); [hoop(u, near_(S, y), .1, .07) for y in (-3.6, 0, 3.6)]; at(b, u, 90)
    for i, s in enumerate((-1, 1)): u = B(); slot(u, 0, z+.92, i, load, 1.6); at(b, u, 0, (s*1.85, 0, 0))
    for i, (s, q) in enumerate(((1, 1), (-1, 1), (1, -1), (-1, -1))): port(b, (s*4.25, q*.86, z+.44), (s*.22, q*.5, .84), .62, i, load)
    lampb(b, (0, -1.6, z), (0, -1, 0))
    b.hull([(s*x, y, h) for s in (-1, 1) for x, y, h in ((.95, 1.2, z-.45), (.95, 1.2, z+.45), (.7, 2.15, z-.3), (.7, 2.15, z+.3))], 'steel', .1); horn(b, [(0, 1.8, z+.1), (0, 2.45, z+.35), (0, 2.5, z+1.0)], (.5, .5), (.38, .38), 'steel_e', (1, 0, 0)); b.lathe([(z+.85, .3, 'gun'), (z+.9, .46, 'copper_e'), (z+1.12, .46, 'copper_e'), (z+1.16, .2, 'gun')], ax='z', c=(0, 2.5, 0), seg=24)       # a nose, a neck
    b.hull([(s*x, y, h) for s in (-1, 1) for x, y, h in ((1.12, 2.1, z+1.15), (1.12, 2.95, z+1.15), (1.12, 2.95, z+1.98), (1.02, 2.1, z+2.05))], 'steel', .1); b.box(-.45, .45, 2.15, 2.8, z+2.0, z+2.14, 'green', .05); [b.lathe([(2.9, .33, 'steel_e'), (3.22, .33, 'steel_e'), (3.22, .25, 'black'), (3.05, .23, 'eye'), (3.07, .02, 'eye')], ax='y', c=(s*.55, 0, z+1.57), seg=28) for s in (-1, 1)]

    I = 2.6       # the rail on the inner side: everything that carries stays between the treads (user, Jan 1: "The struts run through the upper side of the treads. Lots of room underneath for structure")
    def side(t):
        C = JTC; band(t, X, C, .44, 46); W = [(y, h) for y, h, r in C]+[(-.85, .62), (.85, .62)]
        for y, h, r in C: rim(t, X, y, h, r-.05, .3)
        for y in (-.85, .85): rim(t, X, y, .62, .56, .26, 5)
        rod = lambda *P: horn(t, P, (.26, .42), (.22, .34), 'steel', (1, 0, 0))
        for q in (1, -1): rod((I, q*4.1, 1.75), (I, q*2.7, 1.0), (I, q*1.5, 1.2), (I, 0, 1.25)); horn(t, [(X, q*2.3, 2.85), (X, q*3.35, 2.95), (X, q*4.4, 2.78), (X, q*5.1, 2.1)], (.85, .08), (.85, .08), 'green'); horn(t, [(I, q*3.5, 1.45), (I-.06, q*3.45, 2.4), (I+.02, q*3.35, 2.85), (X-.1, q*3.35, 2.98)], (.2, .26), (.16, .2), 'steel', (0, 1, 0))
        for y, h in W: t.rod((I-.16, y, h if h > 1 else .8), (X, y, h), .13, 'steel_e', 16)
        und(t, I)
    both(b, side)
    if und == _keel: b.lathe([(2.35, 1.3, 'gun'), (2.42, 1.4, 'steel_e'), (2.62, 1.4, 'steel_e'), (2.66, 1.2, 'copper_e'), (2.76, 1.2, 'copper_e'), (2.8, 1.45, 'steel_e'), (3.1, 1.5, 'steel')], ax='z', c=(0, 0, 0), seg=40)
    return b


def _rock(t, I):       # one big rocker a side: a hub under the body, two arms down to the rail
    t.rod((1.7, 0, 3.2), (1.7, 0, 2.3), .36, 'steel_e', 20); t.lathe([(1.0, .3, 'gun'), (1.1, .55, 'steel_e'), (2.3, .55, 'steel'), (2.45, .46, 'green'), (2.52, .15, 'gun')], ax='x', c=(0, 0, 2.3), seg=32)
    for q in (1, -1): horn(t, [(2.0, q*.2, 2.3), (2.1, q*1.4, 2.25), (2.35, q*2.3, 1.85), (I, q*2.6, 1.1)], (.44, .62), (.28, .4), 'steel', (1, 0, 0)); joint_(t, (I, q*2.6, 1.1), .36, .3)
    t.lathe([(0, .24, 'steel_e'), (1.2, .24, 'steel_e')], ax='x', c=(0, 0, 2.3), seg=20); pipe(t, [(1.0, .5, 3.1), (1.5, 1.2, 2.9), (1.9, 1.95, 2.6), (2.35, 2.9, 1.5)], .08)


def _keel(t, I):       # a low chassis between the treads, two cross beams, the body on a turret ring in the middle
    t.hull([(x, y, h) for y in (-2.7, 2.7) for x, h in ((0, 1.35), (.95, 1.35), (1.25, 1.7), (1.25, 2.1), (.9, 2.4), (0, 2.4))], 'steel', .1)
    for q in (1, -1): horn(t, [(.9, q*1.9, 1.9), (1.8, q*1.9, 1.75), (I+.05, q*1.9, 1.15)], (.7, .55), (.5, .4), 'steel', (0, 1, 0)); joint_(t, (I, q*1.9, 1.15), .34, .32); t.box(.3, .95, q*2.72-.04, q*2.72+.04, 1.65, 2.1, 'green', .03)
    pipe(t, [(1.0, 2.2, 2.2), (1.45, 1.9, 2.5), (1.6, 1.3, 2.75), (1.5, .9, 3.05)], .09)


def _coil(t, I):       # four struts with springs from the corners of the body down to the rails, a cross bar between the rails at either end
    for q in (1, -1):
        P = V((1.25, q*.9, 2.95)); Q = V((I-.1, q*2.75, 1.15)); D = Q-P; u = D.normalized(); a = u.orthogonal().normalized(); c = u.cross(a); t.rod(tuple(P), tuple(P+D*.5), .3, 'steel_e', 20); t.rod(tuple(P+D*.42), tuple(Q), .17, 'steel_e', 16)
        for f in (.3, .84): t.rod(tuple(P+D*f), tuple(P+D*(f+.05)), .44, 'green', 24)
        pipe(t, [tuple(P+D*(.35+.49*k/60)+(a*math.cos(k*.733)+c*math.sin(k*.733))*.35) for k in range(61)], .075, 'copper', .05); joint_(t, tuple(P), .36, .34); joint_(t, tuple(Q), .34, .34)
        horn(t, [(0, q*2.9, 1.75), (1.4, q*2.9, 1.6), (I, q*2.75, 1.05)], (.42, .34), (.34, .28), 'steel', (0, 1, 0))


def jot_f(load): return jot_e(load, _rock)
def jot_g(load): return jot_e(load, _keel)
def jot_h(load): return jot_e(load, _coil)


JTC = [(4.1, 1.75, .78), (2.6, .8, .74), (-2.6, .8, .74), (-4.1, 1.75, .78)]
def jot_b(load):       # two equal halves joined at a hinge, each with its own pair of treads, a module and two claws: it bends through corners
    b = B(); z = 3.5

    def half(i):
        t = B(); S0 = [(-2.75, z, 1.0, .7, .6, 2.8), (-2.35, z, 1.8, 1.15, .95, 3.2), (0, z, 2.0, 1.3, 1.15, 3.4), (2.35, z, 1.8, 1.15, .95, 3.2), (2.75, z, 1.0, .7, .6, 2.8)]; _, S = shell_(t, S0, (-2.0, .4)); [hoop(t, near_(S, y), .14, .09) for y in (-2.05, .5)]; slot(t, -.75, z+1.45, i, load, 1.7); eye_(t, (0, 2.78, z+.1), .5) if i else lampb(t, (0, 2.8, z+.1), (0, 1, 0))
        for s in (-1, 1): port(t, (s*1.12, 1.62, z+.95), (s*.6, .28, .75), .7, i*2+(s > 0), load)

        def side(u): tread(u, 2.95, [(1.95, 1.9, .72), (1.15, .92, .68), (-1.75, .92, .68), (-1.95, 2.1, .6)], .68, 24, [(y, .66, .42) for y in (-.8, .25)]); axle(u, 1.5, 2.5, 0, 2.3, .5); horn(u, [(2.95, 3.0, 2.0), (2.95, 2.3, 2.95), (2.95, 0, 3.2), (2.95, -2.1, 3.0), (2.95, -2.8, 2.2)], (1.5, .16), (1.5, .16), 'green')
        return both(t, side)
    at(b, half(1), -9, (.45, 3.55, 0)); at(b, half(0), 189, (.45, -3.55, 0)); b.lathe([(z-.9, .4, 'gun'), (z-.85, .68, 'steel_e'), (z+.85, .68, 'steel'), (z+.9, .4, 'gun')], ax='z', seg=30)
    for s in (-1, 1): pipe(b, [(s*.7, 1.3, z+.35), (s*1.05, .5, z+.25), (s*1.05, -.5, z+.25), (s*.7, -1.3, z+.35)], .13, 'copper' if s > 0 else 'black'); horn(b, [(0, 0, z), (.07, s*.6, z), (.2, s*1.3, z)], (.9, .9), (1.1, 1.1), 'steel_e')
    return b


def jot_c(load):       # two treads and four swinging flippers at its corners that lift it over belts and steps
    b = B(); jbody(b, 3.55, load)

    def side(t):
        tread(t, 2.8, [(3.3, 1.35, 1.1), (-3.3, 1.35, 1.1)], .6, 34, [(y, .8, .5) for y in (-1.5, 0, 1.5)]); [axle(t, 1.5, 2.4, y, 1.6, .5) for y in (-1.6, 1.6)]
        for q, a in ((1, 30), (-1, 24)): u = B(); tread(u, 0, [(3.5, 0, .5), (0, 0, .92)], .42, 20, [(1.25, -.28, .34), (2.3, -.2, .26)]); u.lathe([(.3, .8, 'steel_e'), (.5, .74, 'green'), (.62, .4, 'green_e'), (.66, .1, 'gun')], ax='x', c=(0, 0, 0), seg=32); T = Mx.Translation((3.95, q*3.3, 1.35)) @ Mx.Scale(q, 4, (0, 1, 0)) @ Mx.Rotation(a*D2R, 4, 'X'); bmesh.ops.transform(u.bm, matrix=T, verts=u.bm.verts); q < 0 and bmesh.ops.reverse_faces(u.bm, faces=u.bm.faces); t.add(u.bm); axle(t, 3.2, 3.7, q*3.3, 1.35, .5)
        horn(t, [(2.8, 3.9, 2.75), (2.8, 2.9, 3.05), (2.8, 0, 3.15), (2.8, -2.9, 3.05), (2.8, -3.9, 2.75)], (1.35, .16), (1.35, .16), 'green')
    both(b, side); return b


# ==================== Salamander: 20 m/s, it keeps its wheels and gets the picked claws (user, Dec 30: "older bots need the new claw visuals") ====================
def sll_a(load):
    b = sal_c(load)
    for s in (-1, 1): port(b, (s*.98, .95, 3.72), (s*.8, .2, .56), .62, s > 0, load)
    return b


FAMS = opt.get('fam', 'dwl').split(','); LOOKS = opt.get('looks', 'A,B,C').split(','); ITEMS = [f'{f}{l}{q}' for f in FAMS for q in LOOKS for l in opt.get('st', 'l')]
for i_ in ITEMS: CON[i_] = (lambda f, q, l: lambda: shade(part('m', globals()[f'{f}_{q.lower()}'](l))))(i_[:3], i_[4], i_[3] == 'l'); RIG[i_] = lambda a, b, t: None
