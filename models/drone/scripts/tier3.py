"""The tier 3 ground drones for the picker, three looks each (user, Dec 28: "I'm steady to pick later drone models"; roles in the design doc).
fam=por Porter (fast carrier; 4 claws, 1 medium slot), fam=ram Ram (fighter; 4 claws, 1 medium and 1 small), fam=mul Mule (pure cargo, fast, fragile; 12 claws, no slot),
fam=gol Golem (heavy platform; 8 claws, 1 large), fam=pil Pilot (explorer; 4 claws, 1 small), fam=tin Tinker (its module works 3 times faster; 2 claws, 1 small), fam=ove Overseer (best at everything; 4 claws, 1 medium).
Decimetres, x right, y forward, z up, feet at 0. The modules on the decks are the game's own models, from the blend file given as set=.
Stills: designs=tier3.py extra=walker_look.py fam=por looks=A,B,C st=l views= m= px=600 spp=16 dn=1 set=battletech_chosen_set.blend."""
_t = open(os.path.join(ROOT, 'drone/scripts/tier2b.py'), encoding='utf-8').read(); exec(compile(_t.split("\nFAM = opt.get('fam'")[0], 'tier2b_head', 'exec'), globals())
M['lens'] = plain('lens', '#7fb6c4', .1, .08, .35); ML.append('lens'); MI['lens'] = len(ML)-1; RED, ORA = 'shoot', 'mine'; MODF = dict(gunA=RED, storeA='green', furnaceA=ORA, batteryA='weld', powerC='weld', beaconD='green'); _set = {}


def module(b, n, w, loc, rot=0):       # one of the game's modules, w wide, standing on loc
    if n not in _set:
        with bpy.data.libraries.load(opt['set']) as (src, dst): dst.objects = [o for o in src.objects if o in (n+'_Body', n+'_Glow')]
        _set[n] = [o for o in dst.objects if o and o.data and len(o.data.polygons)]; bpy.context.view_layer.update()
    P = [(o, v.co) for o in _set[n] for v in o.data.vertices]; W = [o.matrix_basis.to_3x3() @ c for o, c in P]; lo = [min(p[i] for p in W) for i in range(3)]; hi = [max(p[i] for p in W) for i in range(3)]; s = w/max(hi[0]-lo[0], hi[1]-lo[1])
    X = Mx.Translation(loc) @ Mx.Rotation(rot*D2R, 4, 'Z') @ Mx.Scale(s, 4) @ Mx.Translation((-(lo[0]+hi[0])/2, -(lo[1]+hi[1])/2, -lo[2])); G = dict(main='steel', second='steel', metal='steel_e', dark='gun', glow='charge', hot='lampm', cool='charge', rubber='black', plate='dark', copper='copper', item='copper')
    for o in _set[n]:
        t = bmesh.new(); t.from_mesh(o.data); ms = [m.name.split('.')[0] if m else '' for m in o.data.materials]
        for f in t.faces: q = ms[f.material_index][3:] if ms else 'main'; f.material_index = MI[MODF.get(n, 'green') if q.startswith('fam') else G.get(q, 'steel')]
        bmesh.ops.transform(t, matrix=X @ o.matrix_basis.to_3x3().to_4x4(), verts=t.verts); b.add(t)
    return b


SM, MD, LG = 1.75, 2.7, 3.7       # half the width of a small, a medium and a large deck


def deck(b, y, z, r, n=None, rot=180, x=0):       # a clamp deck, with a module on it (the modules' fronts look at -y)
    t = B(); deck_(t, 0, 0, 3.1); put(b, t, r/3.1, (x, y, z))
    if n == 'cell': t = B(); cell_(t, 0, 0); put(b, t, r/3.1, (x, y, z))
    elif n: module(b, n, r*1.86, (x, y, z+.02), rot)
    return b


def cast(b, S0, e, green=(-99, -98), hoops=()):       # a shell with bands
    _, S = shell_(b, S0, green); [hoop(b, near_(S, y), .15, .09) for y in hoops]; return S


def leg(b, hip, knee, foot, w=1., pad=.75):       # thigh, shin, a ram beside the shin, a round foot
    H, K, F = V(hip), V(knee), V(foot); s = V((0, 0, 1)).cross(K-H); s = s.normalized() if s.length > .1 else V((0, 1, 0)); u = s.cross((K-H).normalized()); u = u if u.z > 0 else -u; A = F+V((0, 0, .75*w))
    horn(b, [H, (H+K)/2+u*.2*w, K], (1.05*w, 1.25*w), (.8*w, .9*w), 'steel', s); horn(b, [H.lerp(K, .15)+u*.66*w, (H+K)/2+u*.86*w, H.lerp(K, .85)+u*.52*w], (.8*w, .16), (.6*w, .12), 'green', s)
    horn(b, [K, K.lerp(A, .5)+(K-H).normalized()*.18*w, A], (.8*w, .95*w), (.5*w, .5*w), 'steel', s); b.rod(H.lerp(K, .55)-u*.45*w, K.lerp(A, .45)-(K-H).normalized()*.42*w, .15*w, 'copper_e', 14); b.rod(K.lerp(A, .3)-(K-H).normalized()*.45*w, K.lerp(A, .75)-(K-H).normalized()*.3*w, .22*w, 'gun', 16)
    for p, r in ((H, .8), (K, .68), (A, .42)): t = B(); joint_(t, (0, 0, 0), r*w, .66*w); bmesh.ops.transform(t.bm, matrix=Mx.Translation(p) @ s.to_track_quat('X', 'Z').to_matrix().to_4x4(), verts=t.bm.verts); b.add(t.bm)
    return b.lathe([(0, pad*w*.96, 'black'), (.14*w, pad*w*1.1, 'black'), (.3*w, pad*w*1.06, 'steel_e'), (.42*w, pad*w*.8, 'steel'), (.7*w, pad*w*.4, 'steel_e')], ax='z', c=(F.x, F.y, 0), seg=32)


def one(b, y, z, r=.55, x=0, d=(0, 1, 0), n=3): return eyes_n(b, (x, y, z), r*.8, d, n)       # its eyes


def ped(b, x, y, z, r=.85): return b.lathe([(z-.6, r, 'gun'), (z-.4, r*1.06, 'steel_e'), (z-.1, r*1.06, 'steel'), (z+.1, r*.85, 'steel_e'), (z+.12, r*.5, 'gun')], ax='z', c=(x, y, 0), seg=28)       # an arm's turntable


def spring(b, p, q, r=.3, n=7, w=.075):       # a coil over a damper
    p, q = V(p), V(q); d = (q-p).normalized(); u = d.orthogonal().normalized(); v = d.cross(u); L = (q-p).length; N = n*14; b.rod(p, q, r*.45, 'steel_e', 14)
    return sweep(b, [tuple(p+d*L*(.12+.76*i/N)+(u*C_(i*math.tau/14)+v*S1(i*math.tau/14))*r) for i in range(N+1)], w, 'copper_e', 7)


def beam(b, p, q, w=.6, h=.8, m='steel', side=None, w1=None, h1=None):
    p, q = V(p), V(q); d = (q-p).normalized(); s = side or ((1, 0, 0) if abs(d.x) < .7 else (0, 1, 0)); return horn(b, [p, (p+q)/2, q], (w, h), (w1 or w, h1 or h), m, s, e=5)


# ==================== Porter: carries a lot, and fast ====================
def por_a(load):       # a low runner on four big wheels, cargo held in the gap between them like saddlebags
    b = B(); S = cast(b, [(-6.0, 3.1, .8, .6, .6, 2.6), (-5.4, 3.1, 1.6, 1.0, .95, 3.2), (-3, 3.1, 2.0, 1.15, 1.1, 4), (1.4, 3.1, 1.9, 1.15, 1.1, 4), (4.2, 2.9, 1.6, .95, .95, 3.2), (6.2, 2.5, 1.2, .6, .7, 2.6), (6.9, 2.35, .7, .35, .4, 2.4)], 4, (-.4, 5.2), (-5.3, -.5, 5.3))
    one(b, 6.75, 2.5, .5); vents(b, .8, .5, 4.3, 5, .7, .36)

    def side(t):
        for y in (4.3, -4.1): at(t, wheel3(2.05, .72, 5), 0, (3.35, y, 2.1)); axle(t, 1.2, 2.7, y, 2.1, .6); fender(t, 3.35, y, 2.1, 2.42, 1.55, 25, 155); horn(t, [(1.2, y-1.6, 2.9), (1.9, y-1.0, 2.8), (2.35, y, 2.1)], (.4, .8), (.35, .6), 'steel', (1, 0, 0))
        for k in range(2): pipe(t, [(1.7, -1.0-k*.5, 3.4), (2.2, -1.3-k*.5, 3.2), (2.25, -3.6, 4.35+k*.42), (1.9, -5.9, 4.6+k*.42)], .17, 'copper', .5); flame(t, (1.85, -6.3, 4.64+k*.44), .23, (0, -1, .1))
        ped(t, 1.35, 5.0, 3.85, .6)
    both(b, side); deck(b, -2.9, 4.75, MD, 'storeA' if load else None)
    for s in (-1, 1): arm(b, [(s*1.35, 5.0, 4.1), (s*1.8, 6.5, 5.5), (s*1.75, 8.6, 4.9)], 90, load, s > 0, .95); arm(b, [(s*1.75, .9, 3.9), (s*3.0, .5, 5.6), (s*4.5, .1, 4.7)], 0, load, 2 if s > 0 else 0, .95)
    return b


def por_b(load):       # a gantry on four tall legs: the cargo hangs beneath, the module rides on top
    b = B(); Z = 8.6

    def side(t):
        x = 4.1; S = mixs([(-6.2, Z, .4, .4, .45, 4), (-5.8, Z, .75, .75, .8, 4), (0, Z+.15, .8, .85, .8, 4), (5.8, Z, .75, .75, .8, 4), (6.2, Z, .4, .4, .45, 4)], 6); u = B(); skin(u, [sec(q) for q in S], lambda j, i: 'green' if 40 < (i+.5)*9 < 140 and -5 < S[j][0] < 5 else 'steel'); [hoop(u, near_(S, y), .13, .08) for y in (-5.1, 0, 5.1)]; at(t, u, 0, (x, 0, 0))
        for y, a in ((4.6, 1), (-4.6, -1)):
            horn(t, [(x, y-a*.4, Z-.2), (x, y+a*.1, 5.4), (x, y+a*.2, 3.6)], (.95, 1.5), (.8, 1.0), 'steel'); horn(t, [(x+.52, y-a*.3, Z-1.1), (x+.56, y+a*.1, 6.0), (x+.5, y+a*.2, 4.4)], (.1, .95), (.1, .6), 'green'); t.lathe([(3.1, .72, 'gun'), (3.2, .8, 'steel_e'), (3.6, .8, 'steel_e'), (3.7, .6, 'gun')], ax='z', c=(x, y+a*.2, 0), seg=28)
            for s in (-1, 1): horn(t, [(x+s*.55, y+a*.2, 3.35), (x+s*.78, y+a*.15, 2.6), (x+s*.72, y+a*.1, 1.6)], (.26, 1.0), (.24, .7), 'steel_e')
            at(t, wheel3(1.55, .5, 6), 0, (x, y+a*.1, 1.6)); axle(t, x-.88, x+.88, y+a*.1, 1.6, .3); fender(t, x, y+a*.1, 1.6, 1.86, 1.0, 100 if a < 0 else 20, 160 if a < 0 else 80)
            pipe(t, [(x-.6, y-a*.6, Z-.5), (x-.75, y-a*.35, 6.4), (x-.62, y+a*.1, 3.8)], .12, 'copper' if a > 0 else 'black')
    both(b, side)
    for y in (-3.1, 0, 3.1): S = mixs([(-4.0, Z+.25, .55, .5, .45, 4), (0, Z+.5, .6, .5, .5, 4), (4.0, Z+.25, .55, .5, .45, 4)], 6); u = B(); skin(u, [sec(q) for q in S], 'steel'); at(b, u, 90, (0, y, 0))
    deck(b, 0, Z+1.45, MD, 'storeA' if load else None); lamp1(b, [(0, 3.2, Z+.4), (0, 4.0, Z+.3), (0, 4.5, Z+.2)], .5)
    for i, (s, q) in enumerate(((1, 1), (-1, 1), (1, -1), (-1, -1))):
        c = (s*1.62, q*3.1, Z-.15); b.lathe([(-.95, .4, 'steel_e'), (-.9, .55, 'steel'), (-.2, .55, 'steel_e'), (-.15, .7, 'steel_e'), (.15, .7, 'gun')], ax='z', c=c, seg=26); b.rod((c[0], c[1], Z-2.6), (c[0], c[1], Z-1), .26, 'steel_e', 20); at(b, claw_(3, 1.22, 2.45, 0 if load else -.14), 30+60*(s > 0), (c[0], c[1], Z-2.6)); b.lathe([(-2.6, .42, 'copper_e'), (-2.35, .42, 'copper_e'), (-2.3, .3, 'gun')], ax='z', c=c, seg=22)
        if load: goods(b, (c[0], c[1], Z-4.2), i)
    return b


def por_c(load):       # two giant wheels side by side, everything slung between them, claws before and behind
    b = B(); R = 3.9; S = cast(b, [(-4.1, 3.5, .6, .6, .6, 2.4), (-3.6, 3.5, 1.3, 1.1, 1.1, 2.8), (-2.0, 3.6, 2.1, 1.5, 1.5, 3.2), (2.0, 3.6, 2.1, 1.5, 1.5, 3.2), (3.6, 3.5, 1.3, 1.1, 1.1, 2.8), (4.1, 3.5, .6, .6, .6, 2.4)], 3, (-9, -8), (-2.9, 2.9)); one(b, 4.0, 3.5, .6); lampb(b, (0, -4.15, 3.5), (0, -1, 0))

    def side(t):
        at(t, wheel3(R, .62, 5), 0, (3.9, 0, R+.05)); at(t, wheel3(1.3, .12, 6), 0, (4.35, 0, R+.05)); axle(t, 1.7, 3.5, 0, R+.05, .95); fender(t, 3.9, 0, R+.05, R+.42, 1.45, 50, 130)
        for q in (-1, 1): horn(t, [(1.9, q*1.6, 4.4), (2.7, q*2.2, 6.3), (3.75, q*1.9, R*2+.22)], (.5, .3), (.4, .25), 'steel_e', (0, 1, 0)); horn(t, [(.9, q*3.0, 2.5), (1.0, q*4.1, 1.5), (1.0, q*4.4, .65)], (.5, .4), (.35, .3), 'steel_e'); t.lathe([(-.22, .3, 'gun'), (-.2, .55, 'black'), (.2, .55, 'black'), (.22, .3, 'gun')], ax='x', c=(1.0, q*4.4, .55), seg=26)
        pipe(t, [(1.5, 1.8, 4.6), (2.15, 1.2, 4.7), (2.15, -1.2, 4.7), (1.5, -1.8, 4.6)], .16)
    both(b, side); deck(b, 0, 5.75, MD, 'storeA' if load else None); i = 0
    for q in (-1, 1):
        for s in (-1, 1): ped(b, s*1.0, q*3.0, 4.75, .6); arm(b, [(s*1.0, q*3.0, 5.0), (s*1.7, q*4.7, 6.4), (s*1.95, q*6.9, 5.3)], 90, load, i, .95); i += 1
    return b


# ==================== Ram: the fighter ====================
def coil(b, s, c, R, w, m='steel', turns=1.15, out=1.5, a0=100):       # a curled horn: a tapering bar wound beside the head, ribbed
    P = []; N = 16
    for i in range(N+1): q = i/N; a = (a0+turns*360*q)*D2R; r = R*(1-.62*q); P.append((s*(c[0]+out*q**.6), c[1]+C_(a)*r, c[2]+S1(a)*r))
    P[0] = (s*(c[0]-.35), P[0][1]+.1, P[0][2]-w*.8); horn(b, P, (w, w*1.05), (w*.14, w*.14), m, (1, 0, 0), 20, 2.6, 4)
    for i in range(1, N-1): q = i/N; p, d = V(P[i]), (V(P[i+1])-V(P[i-1])).normalized(); t = B(); r = w*.56*(1-.78*q)+.03; t.lathe([(-.09, r*.9, 'steel_e'), (-.05, r*1.1, 'steel_e'), (.05, r*1.1, 'steel_e'), (.09, r*.9, 'steel_e')], ax='z', seg=22); bmesh.ops.transform(t.bm, matrix=Mx.Translation(p) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); b.add(t.bm)
    return b


def ram_a(load):       # four big wheels behind a cast brow with two curled horns
    b = B(); S = cast(b, [(-6.6, 3.5, 1.3, .8, .9, 4), (-6.1, 3.5, 1.9, 1.25, 1.25, 5), (-2, 3.5, 2.15, 1.35, 1.4, 5), (2.6, 3.5, 2.1, 1.35, 1.4, 5), (4.2, 3.6, 1.7, 1.3, 1.3, 4), (4.8, 3.6, 1.3, 1.1, 1.1, 3)], 5, (-9, -8), (-6.0, 3.0))
    H = [(4.4, 3.7, 1.5, 1.5, 1.5, 3.5), (4.9, 3.75, 2.1, 1.9, 1.9, 4), (5.9, 3.75, 2.1, 1.85, 2.0, 4), (6.8, 3.55, 1.7, 1.4, 1.7, 3.6), (7.25, 3.4, 1.15, .9, 1.2, 3)]; u = mixs(H, 6); skin(b, [sec(q) for q in u], lambda j, i: 'green' if 50 < (i+.5)*9 < 130 and u[j][0] < 6.6 else 'steel'); hoop(b, near_(u, 4.95), .16, .1); studs(b, [(x, 5.7, 5.62) for x in (-1.1, 0, 1.1)], (0, .15, 1), .2); one(b, 5.35, 5.95, .36)

    def side(t):
        coil(t, 1, (1.4, 5.75, 4.5), 1.95, 1.25, 'copper', 1.3, 2.3, 60)
        for y in (2.7, -4.0): at(t, wheel3(2.15, .9, 6), 0, (3.7, y, 2.2)); axle(t, 1.6, 2.9, y, 2.2, .75); fender(t, 3.7, y, 2.2, 2.55, 1.95, 60 if y > 0 else 25, 155); spring(t, (1.9, y-1.1, 4.0), (2.7, y-.4, 2.3), .32)
        horn(t, [(2.35, .9, 3.1), (2.65, -.7, 3.3), (2.35, -2.2, 3.1)], (.25, 1.9), (.25, 1.9), 'dark'); studs(t, [(2.74, y, z) for y in (-1.4, 0) for z in (2.6, 3.9)], (1, 0, 0), .14)
    both(b, side); deck(b, -.05, 5.35, MD, 'gunA' if load else None); deck(b, -4.55, 5.25, SM, 'cell' if load else None)
    for s in (-1, 1): ped(b, s*1.5, 2.95, 4.95, .55); arm(b, [(s*1.5, 2.95, 5.2), (s*3.7, 3.4, 7.9), (s*5.9, 4.3, 6.5)], 90, load, s > 0, .95); arm(b, [(s*1.6, -5.9, 4.4), (s*2.1, -7.2, 5.9), (s*1.95, -8.9, 4.9)], 90, load, 2 if s > 0 else 0, .95)
    return b


def ram_b(load):       # a hydraulic ram on four short treads: the whole front is the hammer
    b = B(); z = 4.0; b.lathe([(-6.2, 1.0, 'gun'), (-6.0, 1.7, 'steel_e'), (-5.7, 1.95, 'steel'), (-4.9, 1.95, 'steel_e'), (-4.8, 1.8, 'steel'), (-1.7, 1.8, 'steel'), (-1.6, 1.98, 'steel_e'), (-1.2, 1.98, 'steel_e'), (-1.1, 1.8, 'steel'), (2.6, 1.8, 'steel_e'), (2.7, 2.1, 'steel_e'), (3.6, 2.1, 'green'), (3.75, 1.9, 'steel_e'), (3.8, 1.25, 'gun'), (3.9, 1.15, 'copper_e'), (5.5, 1.15, 'copper_e'), (5.55, 1.6, 'steel_e'), (5.8, 2.3, 'steel_e'), (6.0, 2.42, 'steel'), (7.7, 2.42, 'steel_e'), (8.0, 2.2, 'steel_e'), (8.15, 1.7, 'gun'), (8.2, .3, 'gun')], ax='y', c=(0, 0, z), seg=56)
    studs(b, [(C_(k*30*D2R)*2.0, 3.72, z+S1(k*30*D2R)*2.0) for k in range(12)], (0, 1, 0), .13)

    def side(t):
        for y in (2.0, -4.1): tread(t, 3.55, [(y-1.35, 1.05, .85), (y+1.35, 1.05, .85), (y, 2.9, .75)], .95, 24, [(y, .72, .42)]); axle(t, 1.7, 2.8, y, 2.7, .8); fender(t, 3.55, y, 2.4, 1.72, 2.0, 50, 130)
        b_ = [(1.55, 3.2, 5.2), (1.85, 4.5, 5.35), (1.75, 5.9, 5.3)]; pipe(t, b_, .17, 'black'); beam(t, (1.95, 3.0, 3.0), (1.95, -5.0, 3.0), .35, .75, 'steel_e'); pipe(t, [(1.4, -5.6, 5.4), (1.95, -5.0, 5.1), (2.05, -2.6, 5.05), (1.5, -1.9, 5.3)], .17)
    both(b, side); [horn(b, [(-1.9, y, 4.7), (0, y, 5.95), (1.9, y, 4.7)], (.7, .4), (.7, .4), 'steel', (0, 1, 0)) for y in (-1.6, 1.6)]
    deck(b, .1, 6.45, MD, 'gunA' if load else None); deck(b, -4.55, 6.3, SM, 'cell' if load else None); lamp1(b, [(0, 2.6, 5.7), (0, 3.1, 6.35), (0, 3.4, 6.9)], .4, 8, 3)
    for s in (-1, 1): arm(b, [(s*1.75, 3.1, 4.9), (s*3.3, 4.4, 6.9), (s*3.6, 6.6, 5.9)], 90, load, s > 0, .95); arm(b, [(s*1.75, -5.3, 4.7), (s*2.6, -6.6, 6.2), (s*2.4, -8.4, 5.0)], 90, load, 2 if s > 0 else 0, .95)
    return b


def ram_c(load):       # a charger on four legs, head down behind a sloped shield
    b = B(); S = cast(b, [(-5.6, 6.0, 1.0, .8, .8, 2.8), (-5.0, 6.0, 1.75, 1.2, 1.2, 3.2), (-2.5, 6.1, 2.1, 1.35, 1.35, 3.6), (1.4, 6.3, 2.2, 1.45, 1.6, 3.6), (3.4, 6.1, 2.05, 1.5, 1.7, 3.2), (4.8, 5.5, 1.5, 1.2, 1.3, 3), (5.3, 5.2, 1.0, .8, .9, 2.6)], 3, (-9, -8), (-4.9, 2.9))
    P = [(5.0, 6.9), (6.2, 5.9), (6.9, 4.4), (6.9, 2.9)]; W = [1.7, 2.5, 2.3, 1.2]; R = []
    for (y, z, w) in mixs([(p[0], p[1], q) for p, q in zip(P, W)], 5): R.append([(x*w, y-abs(x)**2.2*.9+d, z+d*.4) for x, d in [(k/8-1, 0) for k in range(17)]+[(1-k/8, -.42) for k in range(17)]])
    skin(b, R, lambda j, i: 'green' if 5 <= i <= 10 and 3 < j < 12 else 'steel' if i < 16 else 'gun'); studs(b, [(s*x, y, z) for s in (-1, 1) for x, y, z in ((1.75, 5.75, 5.6), (1.8, 6.2, 4.4))], (0, .8, .4), .17); one(b, 5.7, 7.05, .4, 0, (0, 1, .1)); horn(b, [(0, 3.8, 6.9), (0, 4.8, 7.2), (0, 5.5, 7.05)], (.8, .7), (.7, .7), 'steel')

    def side(t):
        coil(t, 1, (1.3, 5.1, 6.05), 1.75, 1.1, 'copper', 1.3, 2.2, 60)
        leg(t, (2.1, 2.6, 6.1), (3.6, 3.9, 4.0), (3.5, 3.3, 0), 1.25, .85); leg(t, (2.0, -4.2, 6.0), (3.5, -5.2, 4.1), (3.4, -4.3, 0), 1.25, .85); pipe(t, [(2.0, 1.3, 7.0), (2.4, .3, 6.6), (2.35, -2.4, 6.5), (1.9, -3.2, 6.8)], .16)
    both(b, side); deck(b, .1, 8.15, MD, 'gunA' if load else None); deck(b, -4.5, 7.75, SM, 'cell' if load else None)
    for s in (-1, 1): arm(b, [(s*1.9, 2.6, 7.2), (s*4.1, 3.3, 9.0), (s*6.1, 5.0, 7.4)], 90, load, s > 0, .95); arm(b, [(s*1.5, -5.2, 6.4), (s*2.0, -6.9, 7.6), (s*1.9, -8.6, 6.2)], 90, load, 2 if s > 0 else 0, .95)
    return b


# ==================== Mule: twelve claws and nothing else ====================
def hang(b, P, k, load, w=.72): return arm(b, P, 90 if abs(P[-1][1]-P[0][1]) > abs(P[-1][0]-P[0][0]) else 0, load, k, w)


def mul_a(load):       # a pack saddle: one long spine on four thin wheels, two rows of claws down each side
    b = B(); z = 6.6; S = cast(b, [(-8.6, 5.6, .35, .35, .35, 2.4), (-7.6, 6.0, .7, .65, .6, 2.6), (-5, z, .85, .75, .7, 3), (5, z, .85, .75, .7, 3), (7.6, 6.0, .7, .65, .6, 2.6), (8.6, 5.5, .4, .4, .4, 2.4)], 3, (-4.4, 4.4), (-4.6, -1.5, 1.5, 4.6)); one(b, 8.55, 5.5, .46); lampb(b, (0, -8.65, 5.6), (0, -1, 0))

    def side(t):
        for y in (-6.7, 6.7): at(t, wheel3(2.55, .3, 5), 0, (2.0, y, 2.6)); axle(t, -.1, 1.85, y, 2.6, .3); horn(t, [(.35, y*.93, 6.1), (1.1, y*.96, 4.8), (1.15, y, 2.6)], (.3, .8), (.26, .5), 'steel', (1, 0, 0)); fender(t, 2.0, y, 2.6, 2.85, .75, 50, 130); spring(t, (.5, y*.86, 5.9), (1.15, y*.95, 3.5), .26)
        for y in (-3.05, 0, 3.05): ped(t, .55, y, 7.4, .4)
    both(b, side); k = 0
    for s in (-1, 1):
        for y in (-3.05, 0, 3.05): hang(b, [(s*.55, y, 7.5), (s*1.3, y, 9.4), (s*2.4, y, 9.1)], k, load); hang(b, [(s*.75, y, 6.4), (s*2.7, y, 6.6), (s*4.3, y, 5.0)], k+1, load); k += 1
    return b


def mul_b(load):       # a carousel: two turning rings on a mast, six claws on each, three wheels below
    b = B(); b.lathe([(1.5, 1.1, 'gun'), (1.6, 1.7, 'steel_e'), (2.0, 1.9, 'steel'), (2.7, 1.9, 'steel_e'), (2.8, 2.0, 'green'), (3.1, 1.7, 'green'), (3.3, 1.1, 'steel_e'), (3.6, .75, 'steel'), (5.4, .7, 'steel_e'), (5.5, 1.3, 'steel_e'), (5.7, 1.45, 'steel'), (6.3, 1.45, 'steel_e'), (6.4, 1.1, 'gun'), (6.6, .6, 'steel_e'), (6.7, .55, 'copper_e'), (9.3, .52, 'copper_e'), (9.4, 1.0, 'steel_e'), (9.6, 1.15, 'steel'), (10.2, 1.15, 'green'), (10.5, .85, 'green'), (10.6, .4, 'steel_e'), (11.2, .3, 'steel_e'), (11.25, .34, 'lampm'), (11.6, .3, 'lampm'), (11.7, .1, 'steel_e')], ax='z', seg=48)
    for a in (90, 210, 330): t = B(); horn(t, [(1.5, 0, 2.3), (2.9, 0, 2.6), (3.9, 0, 1.75)], (.9, .9), (.6, .6), 'steel', (0, 1, 0)); q = B(); at(q, wheel3(1.7, .42, 6), 90, (0, 0, 0)); put(t, q, 1, (4.0, .0, 1.75)); [horn(t, [(3.0, s*.55, 2.5), (3.5, s*.72, 2.2), (4.0, s*.66, 1.75)], (.22, .7), (.2, .5), 'steel_e', (0, 1, 0)) for s in (-1, 1)]; at(b, t, a)
    one(b, 1.95, 2.35, .42)
    for i in range(6):
        for a, r, z, q in ((i*60, 4.75, 5.4, 0), (i*60+30, 3.0, 9.2, 1)): d = V((C_(a*D2R), S1(a*D2R), 0)); u = d*(1.3-q*.25); arm(b, [u+V((0, 0, z+.55)), d*(r*.62)+V((0, 0, z+1.25)), d*r+V((0, 0, z))], a, load, i+q, .72)
    return b


def mul_c(load):       # a string of three light carts, each with four claws, that follow each other like a train
    b = B()

    def cart(i):
        t = B(); S = cast(t, [(-2.5, 3.5, .5, .45, .45, 2.6), (-2.0, 3.5, 1.0, .75, .75, 3), (0, 3.5, 1.2, .85, .9, 3.2), (2.0, 3.5, 1.0, .75, .75, 3), (2.5, 3.5, .5, .45, .45, 2.6)], 3, (-1.5, 1.5), (-1.55, 1.55)); at(t, B(), 0)

        def side(u): at(u, wheel3(1.95, .32, 5), 0, (2.05, 0, 2.0)); axle(u, .6, 1.8, 0, 2.0, .4); horn(u, [(.9, .9, 3.6), (1.3, .5, 2.9), (1.4, 0, 2.0)], (.3, .7), (.26, .5), 'steel', (1, 0, 0)); fender(u, 2.05, 0, 2.0, 2.24, .8, 50, 130)
        both(t, side); j = 0
        for q in (-1, 1):
            for s in (-1, 1): ped(t, s*.55, q*.9, 4.3, .38); hang(t, [(s*.55, q*.9, 4.4), (s*1.5, q*1.15, 6.6), (s*3.0, q*1.42, 5.75)], i+j, load); j += 1
        return t
    Q = [(0, 6.3, -10), (0, 0, 0), (.0, -6.3, 10)]; Q = [(.55, 6.2, 10), (0, 0, 0), (.55, -6.2, -10)]
    for i, (x, y, a) in enumerate(Q): at(b, cart(i), -a, (x, y, 0))
    for q in (-1, 1): pipe(b, [(0, q*2.3, 3.5), (.02, q*3.1, 3.5), (.12, q*3.9, 3.5)], .24, 'steel_e', .3); b.lathe([(3.0, .3, 'gun'), (3.05, .52, 'steel_e'), (3.95, .52, 'steel'), (4.0, .3, 'gun')], ax='z', c=(.05, q*3.1, 0), seg=24); [pipe(b, [(s*.35, q*2.3, 3.8), (s*.5+.05, q*3.1, 4.25), (s*.35+.15, q*4.0, 3.8)], .09, 'copper' if s > 0 else 'black', .4) for s in (-1, 1)]
    t = B(); one(t, 2.55, 3.55, .5); at(b, t, -10, (.55, 6.2, 0)); t = B(); lampb(t, (0, -2.55, 3.5), (0, -1, 0)); at(b, t, 10, (.55, -6.2, 0)); return b


# ==================== Golem: the heavy platform ====================
def slab(b, y0, y1, z, w, h, e=8, green=None):       # a wide cast platform with a moulded rim
    S = mixs([(y0, z, w*.93, h*.6, h*.6, e), (y0+.4, z, w, h, h, e), (0, z, w, h, h, e), (y1-.4, z, w, h, h, e), (y1, z, w*.93, h*.6, h*.6, e)], 6); skin(b, [sec(q, 0, 64) for q in S], lambda j, i: 'gun' if 205 < (i+.5)*5.625 < 335 else 'steel'); return S


def gol_a(load):       # a crawler: a broad platform on four pairs of treads, one at each corner
    b = B(); S = slab(b, -6.8, 6.8, 5.0, 5.4, .95); [hoop(b, near_(S, y), .16, .09) for y in (-5.9, 5.9)]; one(b, 6.75, 5.0, .55); lampb(b, (0, -6.85, 5.0), (0, -1, 0)); deck(b, 0, 6.35, LG, 'furnaceA' if load else None)

    def side(t):
        for q in (-1, 1):
            t.lathe([(2.4, 1.3, 'gun'), (2.5, 1.55, 'steel_e'), (3.4, 1.55, 'steel'), (3.5, 1.3, 'steel_e'), (4.2, 1.2, 'steel'), (6.0, 1.5, 'steel_e'), (6.15, 1.5, 'green'), (6.35, 1.2, 'green'), (6.4, .6, 'steel_e')], ax='z', c=(4.9, q*5.4, 0), seg=40)
            for x in (3.75, 6.05): tread(t, x, [(q*5.4-1.9, 1.25, 1.05), (q*5.4+1.9, 1.25, 1.05)], .82, 26, [(q*5.4+k, .72, .42) for k in (-.7, .7)])
            horn(t, [(4.9, q*5.4+3.3, 1.6), (4.9, q*5.4+2.3, 2.6), (4.9, q*5.4, 2.78), (4.9, q*5.4-2.3, 2.6), (4.9, q*5.4-3.3, 1.6)], (4.1, .22), (4.1, .22), 'green')
        horn(t, [(5.45, 3.2, 5.0), (5.6, 0, 5.0), (5.45, -3.2, 5.0)], (.3, 1.5), (.3, 1.5), 'dark'); studs(t, [(5.72, y, z) for y in (-2.6, 2.6) for z in (4.6, 5.4)], (1, 0, 0), .15); pipe(t, [(4.7, 3.9, 6.05), (4.95, 2.6, 6.15), (4.95, -2.6, 6.15), (4.7, -3.9, 6.05)], .2)
    both(b, side); k = 0
    for s in (-1, 1):
        for q in (-1, 1): ped(b, s*2.4, q*6.0, 6.35, .7); arm(b, [(s*2.4, q*6.0, 6.6), (s*2.7, q*7.9, 8.4), (s*2.5, q*9.9, 7.0)], 90, load, k, 1.05); ped(b, s*4.75, q*1.7, 6.35, .7); arm(b, [(s*4.75, q*1.7, 6.6), (s*6.5, q*1.75, 8.3), (s*8.2, q*1.8, 6.6)], 0, load, k+1, 1.05); k += 2
    return b


def gol_b(load):       # six thick legs under an iron slab: it walks
    b = B(); S = slab(b, -6.6, 6.6, 6.6, 4.4, 1.15, 5); [hoop(b, near_(S, y), .18, .1) for y in (-5.6, 5.6)]; one(b, 6.55, 6.6, .6); lampb(b, (0, -6.65, 6.6), (0, -1, 0)); deck(b, 0, 8.15, LG, 'furnaceA' if load else None)
    b.lathe([(4.6, 1.6, 'gun'), (4.7, 2.2, 'steel_e'), (5.2, 2.6, 'steel'), (5.6, 2.8, 'gun')], ax='z', seg=44)

    def side(t):
        for y, d in ((5.0, 1.1), (0, 0), (-5.0, -1.1)): leg(t, (4.2, y, 6.4), (6.9, y+d, 6.9), (7.2, y+d*1.3, 0), 1.55, 1.0); t.lathe([(-.7, 1.35, 'gun'), (-.5, 1.6, 'steel_e'), (.3, 1.6, 'steel'), (.45, 1.3, 'steel_e')], ax='x', c=(4.2, y, 6.5), seg=36)
        pipe(t, [(3.9, 4.2, 7.85), (4.35, 3.4, 7.7), (4.35, -3.4, 7.7), (3.9, -4.2, 7.85)], .2)
    both(b, side); k = 0
    for s in (-1, 1):
        for q in (-1, 1): ped(b, s*1.4, q*5.7, 8.0, .65); arm(b, [(s*1.4, q*5.7, 8.2), (s*1.5, q*7.9, 9.4), (s*1.45, q*9.9, 7.6)], 90, load, k, 1.0); ped(b, s*3.7, q*4.9, 8.0, .65); arm(b, [(s*3.7, q*4.9, 8.2), (s*4.8, q*7.0, 10.0), (s*5.0, q*9.4, 8.6)], 90, load, k+1, 1.0); k += 2
    return b


def drum(b, y, r, w, n=16):       # a road roller's drum with sunk ends and cast ribs
    b.lathe([(-w+.5, r*.2, 'gun'), (-w+.5, r*.72, 'dark'), (-w, r*.82, 'steel_e'), (-w, r*.97, 'steel_e'), (-w+.12, r, 'steel'), (w-.12, r, 'steel_e'), (w, r*.97, 'steel_e'), (w, r*.82, 'steel_e'), (w-.5, r*.72, 'dark'), (w-.5, r*.2, 'gun')], ax='x', c=(0, y, r), seg=72)
    for s in (-1, 1):
        for k in range(6): a = k*60*D2R; beam(b, (s*(w-.32), y+C_(a)*r*.2, r+S1(a)*r*.2), (s*(w-.32), y+C_(a)*r*.8, r+S1(a)*r*.8), .4, .5, 'steel')
        b.lathe([(-.2, .9, 'steel_e'), (.3, .9, 'green'), (.5, .6, 'green_e'), (.55, .2, 'gun')] if s > 0 else [(-.55, .2, 'gun'), (-.5, .6, 'green_e'), (-.3, .9, 'green'), (.2, .9, 'steel_e')], ax='x', c=(s*w, y, r), seg=30)
    return b


BOWL = [(3.2, .5), (3.25, 1.7), (3.55, 2.9), (4.15, 4.0), (5.0, 4.85), (6.0, 5.4), (7.0, 5.62), (7.4, 5.64)]       # the crab's hull: height, radius
CLEG = [(75, 60), (114, 108), (153, 154)]       # its legs on one side: where the hip sits and where the foot stands, in degrees from straight ahead


def polar(a, r, z): return V((S1(a*D2R)*r, C_(a*D2R)*r, z))


def crableg(b, h, f):       # a barrel out of the hull, a thigh up over the rim, a long bowed shin, a pointed tip
    H, A, K, N, F = polar(h, 4.6, 5.9), polar(h, 6.25, 6.1), polar((h+f)/2, 7.75, 9.1), polar(f, 9.0, 2.7), polar(f, 8.55, 0); s = V((0, 0, 1)).cross(K-A).normalized(); u = s.cross((K-A).normalized()); u = u if u.z > 0 else -u; o = polar(f, 1, 0)
    t = B(); L = (A-H).length; t.lathe([(0, 1.15, 'gun'), (.5, 1.2, 'steel_e'), (.75, 1.2, 'steel'), (.95, .92, 'gun'), (L-.35, .88, 'steel'), (L, .8, 'steel_e')], ax='z', seg=36); ori(b, t, H, A-H)
    horn(b, [A-u*.1, (A+K)/2+u*.42, K], (1.6, 1.8), (1.15, 1.35), 'steel', s); horn(b, [A.lerp(K, .16)+u*1.1, (A+K)/2+u*1.33, A.lerp(K, .86)+u*.86], (1.15, .18), (.85, .14), 'green', s); b.rod(A.lerp(K, .1)-u*.95, A.lerp(K, .62)-u*.62, .17, 'copper_e', 14); b.rod(A.lerp(K, .02)-u*1.0, A.lerp(K, .36)-u*.8, .27, 'gun', 16)
    M_ = K.lerp(N, .5)+o*.85; horn(b, [K, K.lerp(N, .22)+o*.62, M_, N], (1.35, 1.7), (.95, 1.05), 'steel', s); horn(b, [K.lerp(N, .1)+o*1.16, M_+o*.74, N.lerp(K, .14)+o*.72], (.42, .34), (.24, .2), 'steel_e', s)       # the shin with a ridge down its outer side
    horn(b, [N+V((0, 0, .15)), N.lerp(F, .45)+o*.12, F], (.92, 1.1), (.2, .2), 'gun', s); horn(b, [N+V((0, 0, .1))+o*.34, N.lerp(F, .4)+o*.42, N.lerp(F, .82)+o*.16], (.5, .2), (.18, .12), 'steel_e', s)
    for p, r, w in ((A, 1.05, .95), (K, .95, .88), (N, .62, .62)): t = B(); joint_(t, (0, 0, 0), r, w); bmesh.ops.transform(t.bm, matrix=Mx.Translation(p) @ s.to_track_quat('X', 'Z').to_matrix().to_4x4(), verts=t.bm.verts); b.add(t.bm)
    return b


def ori(b, t, pos, d): bmesh.ops.transform(t.bm, matrix=Mx.Translation(V(pos)) @ V(d).to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); return b.add(t.bm)


def crabhull(b): return b.lathe([(z, r, 'gun' if z < 3.5 else 'steel') for z, r in mixs(BOWL, 4)]+[(7.42, 5.8, 'steel_e'), (7.5, 5.9, 'steel_e'), (7.8, 5.9, 'steel_e'), (7.92, 5.78, 'green'), (7.98, 5.45, 'green'), (7.98, 5.3, 'steel_e'), (7.84, 5.2, 'dark'), (7.84, .5, 'dark')], ax='z', seg=96, a0=0)


def gol_d(load):       # a crab after the user's sketch (Dec 28): a deep bowl with a flat top, two clusters of four ports in front, six legs that arch up over the rim
    b = B(); crabhull(b); deck(b, 0, 8.3, LG, 'furnaceA' if load else None)
    for a in (9, 94.5, 133.5, 172): [sweep(b, [tuple(polar(s*a, r+.0, z)) for z, r in mixs(BOWL, 4)[3:]], .085, 'gun', 8) for s in (-1, 1)]       # the seams between its plates
    b.lathe([(2.75, .4, 'gun'), (2.85, 1.3, 'steel_e'), (3.15, 1.5, 'steel'), (3.4, 1.9, 'gun')], ax='z', seg=44)
    [eye_s(b, polar(a, 5.72, 6.95), polar(a, 1, -.05), box_(.13, .5, .5), .11) for a in (-11, -5.5, 0, 5.5, 11)]
    for s in (-1, 1): [crableg(b, s*h, s*f) for h, f in CLEG]
    return b


def gol_c(load):       # a road roller: two great drums, the platform hung low between them
    b = B(); r = 2.9; Y = 6.9; S = slab(b, -4.4, 4.4, 4.2, 4.3, 1.35, 6); [hoop(b, near_(S, y), .18, .1) for y in (-3.8, 3.8)]; deck(b, 0, 6.0, LG, 'furnaceA' if load else None)
    for q in (-1, 1):
        drum(b, q*Y, r, 4.1)
        for s in (-1, 1): horn(b, [(s*4.2, q*3.4, 4.3), (s*4.95, q*4.9, 4.6), (s*4.95, q*Y, r)], (.6, 1.8), (.55, 1.3), 'steel', (1, 0, 0)); horn(b, [(s*5.3, q*4.4, 4.9), (s*5.32, q*5.4, 4.6), (s*5.3, q*6.4, 3.7)], (.12, 1.2), (.12, .8), 'green', (1, 0, 0))
        P = [(0, q*Y+q*C_(a*D2R)*(r+.42), r+S1(a*D2R)*(r+.42)) for a in (30, 55, 80, 105, 130)]; horn(b, P, (7.6, .2), (7.6, .2), 'green', k=4); horn(b, [(-3.9, q*3.9, 4.9), (0, q*3.95, 5.1), (3.9, q*3.9, 4.9)], (.8, .6), (.8, .6), 'steel_e', (0, 1, 0))
        b.box(-3.7, 3.7, q*(Y+r+.05)-.12, q*(Y+r+.05)+.12, 1.2, 1.55, 'gun', .05); [horn(b, [(s*4.95, q*Y, r), (s*4.6, q*(Y+2.4), 2.1), (s*3.6, q*(Y+r+.1), 1.4)], (.35, .5), (.3, .3), 'steel_e', (0, 0, 1)) for s in (-1, 1)]
    lamp1(b, [(0, Y-.4, r*2+.5), (0, Y+.4, r*2+.9), (0, Y+1.0, r*2+.95)], .5)
    both(b, lambda t: (stack(t, 3.6, -3.4, 5.5, 2.2), pipe(t, [(4.1, 2.6, 5.4), (4.45, 1.8, 5.0), (4.45, -1.6, 5.0), (3.9, -2.8, 5.4)], .2))); k = 0
    for s in (-1, 1):
        for y, d in ((3.2, 1.0), (1.05, .35), (-1.05, -.35), (-3.2, -1.0)): u = 1 if abs(y) > 2 else 0; ped(b, s*4.35, y*.62, 5.55, .45); arm(b, [(s*4.35, y*.62, 5.6), (s*(5.9-u*.1), y*.95, 8.2 if u else 6.6), (s*(7.6-u*1.1), y*1.25, 8.0 if u else 5.2)], 0, load, k, .95); k += 1
    return b


# ==================== Pilot: goes where nobody has been ====================
def pil_a(load):       # four balloon wheels on long arching arms, a lamp on a tall mast
    b = B(); S = cast(b, [(-3.6, 5.5, .6, .5, .5, 2.4), (-3.0, 5.5, 1.3, .9, .9, 2.8), (0, 5.6, 1.7, 1.05, 1.05, 3.2), (2.6, 5.5, 1.3, .9, .9, 2.8), (3.3, 5.4, .7, .5, .5, 2.4)], 3, (.9, 2.4), (-2.6, .8, 2.5)); lampb(b, (0, -3.65, 5.5), (0, -1, 0))

    def side(t):
        for q in (-1, 1):
            horn(t, [(1.5, 0, 5.7), (2.7, q*1.6, 6.9), (3.5, q*4.0, 6.0), (3.55, q*5.3, 3.8)], (.75, .8), (.6, .65), 'steel'); horn(t, [(2.3, q*1.0, 7.05), (3.0, q*2.4, 7.35), (3.55, q*4.3, 6.45)], (.55, .14), (.5, .12), 'green'); horn(t, [(3.55, q*5.3, 4.1), (2.6, q*5.4, 3.5), (2.55, q*5.4, 1.95)], (.6, .6), (.5, .5), 'steel', (0, 1, 0)); at(t, wheel3(1.85, 1.0, 6), 0, (3.8, q*5.4, 1.9)); axle(t, 2.3, 3.0, q*5.4, 1.9, .5); spring(t, (3.4, q*3.6, 6.0), (2.75, q*5.1, 3.1), .27)
        joint_(t, (1.75, 0, 5.75), .95, .55); pipe(t, [(1.6, -.6, 6.4), (2.6, -1.8, 6.75), (3.2, -4.0, 5.7), (3.0, -5.2, 3.6)], .1, 'copper')
    both(b, side); deck(b, -1.1, 7.05, SM, 'beaconD' if load else None)
    b.lathe([(6.2, .6, 'steel_e'), (6.6, .5, 'steel'), (6.7, .28, 'steel_e'), (10.9, .22, 'steel_e'), (11.0, .4, 'steel_e'), (11.3, .4, 'gun')], ax='z', c=(0, 1.9, 0), seg=26); t = B(); eyes_n(t, (0, .75, 0), .5, (0, 1, 0), 2); t.lathe([(-.7, .3, 'gun'), (-.6, .6, 'steel_e'), (.4, .82, 'green'), (.5, .75, 'steel_e')], ax='y', seg=32); at(b, t, -4, (0, 1.9, 11.8), 'X')
    for s in (-1, 1): arm(b, [(s*.8, 2.8, 5.4), (s*1.5, 4.6, 6.6), (s*1.5, 6.6, 5.4)], 90, load, s > 0, .85); arm(b, [(s*.8, -3.0, 5.4), (s*1.5, -4.8, 6.6), (s*1.5, -6.7, 5.4)], 90, load, 2 if s > 0 else 0, .85)
    return b


def pil_b(load):       # three long thin legs, a round hull high above the ground
    b = B(); H = 8.4; b.lathe([(H-1.5, .7, 'gun'), (H-1.3, 1.4, 'gun'), (H-.7, 2.1, 'dark'), (H-.25, 2.35, 'steel_e'), (H-.2, 2.5, 'steel_e'), (H+.15, 2.5, 'steel_e'), (H+.2, 2.35, 'steel'), (H+.9, 2.1, 'steel_e'), (H+.95, 2.12, 'green'), (H+1.2, 1.85, 'green'), (H+1.3, 1.5, 'steel_e')], ax='z', seg=56); one(b, 2.25, H+.35, .72, 0, (0, 1, -.08)); deck(b, 0, H+1.75, SM, 'beaconD' if load else None)
    for a in (30, 150, 270):
        t = B(); leg(t, (2.4, 0, H-.1), (5.2, 0, H+1.9), (6.4, 0, 0), .95, .95); at(b, t, a)
    k = 0
    for a in (62, 118, 215, 325): d = V((C_(a*D2R), S1(a*D2R), 0)); arm(b, [d*1.7+V((0, 0, H-.75)), d*3.1+V((0, 0, H-.7)), d*(3.9 if a < 180 else 3.6)+V((0, 0, H-2.1))], a, load, k, .82); k += 1
    horns_(b, (0, -1.2, H+1.25), .9, 1.45); return b


def screw(b, x, y0, y1, r, z):       # a pontoon with a blade wound round it: it drills itself forward through mud, sand and water
    b.lathe([(y0, .2, 'gun'), (y0+.25, r*.55, 'steel_e'), (y0+1.0, r*.95, 'steel'), (y0+1.3, r, 'steel_e'), (y1-2.6, r, 'steel'), (y1-1.4, r*.82, 'steel'), (y1-.4, r*.4, 'steel_e'), (y1, .1, 'steel_e')], ax='y', c=(x, 0, z), seg=48); s = 1 if x > 0 else -1; N = 200; T = 5.0; R = []
    for i in range(N+1):
        q = i/N; y = y0+.7+(y1-y0-2.0)*q; f = r*(1 if y < y1-2.6 else 1-.18*(y-y1+2.6)/1.2 if y < y1-1.4 else .7); g = min(1, q*12, (1-q)*9); a = s*T*math.tau*q; d = V((C_(a), 0, S1(a))); c = V((x, y, z)); R.append([c+d*(f-.12)+V((0, -.16, 0)), c+d*(f+.62*g+.02)+V((0, -.05, 0)), c+d*(f+.62*g+.02)+V((0, .05, 0)), c+d*(f-.12)+V((0, .16, 0))])
    return skin(b, R, lambda j, i: 'steel_e' if i == 1 else 'gun')


def pil_c(load):       # a mud boat: it rides on two great turning screws and crosses land, swamp and water
    b = B(); S = cast(b, [(-4.3, 4.5, .9, .6, .6, 2.6), (-3.7, 4.5, 1.5, 1.0, .95, 3), (0, 4.5, 1.7, 1.1, 1.05, 3.2), (2.8, 4.5, 1.4, 1.0, .95, 2.8), (4.6, 4.7, .9, .7, .7, 2.4), (5.6, 4.9, .4, .35, .35, 2.2)], 3, (.8, 4.2), (-3.6, .7, 4.3)); lampb(b, (0, -4.4, 4.5), (0, -1, 0)); lamp1(b, [(0, 2.6, 5.3), (0, 3.1, 6.1), (0, 3.6, 6.3)], .52)

    def side(t):
        screw(t, 3.1, -6.0, 7.0, 1.2, 1.85)
        for y in (-4.6, 3.3): horn(t, [(1.2, y*.62, 4.6), (2.4, y*.85, 4.55), (3.1, y, 3.6)], (.9, .55), (.8, .5), 'steel', (0, 1, 0)); t.lathe([(y-.45, 1.3, 'gun'), (y-.4, 1.5, 'steel_e'), (y+.4, 1.5, 'steel_e'), (y+.45, 1.3, 'gun')], ax='y', c=(3.1, 0, 1.85), seg=44) if y < -9 else t.lathe([(3.3, .5, 'gun'), (3.4, .7, 'steel_e'), (3.9, .7, 'steel'), (4.0, .4, 'gun')], ax='z', c=(3.1, y, 0), seg=26)
        horn(t, [(3.1, 5.0, 3.75), (3.1, 3.3, 3.95), (3.1, -4.6, 3.95), (3.1, -5.9, 3.5)], (2.5, .2), (2.5, .2), 'green'); [horn(t, [(3.1, y, 3.8), (3.1, y+s*.2, 2.9), (3.1, y+s*.3, 1.85)], (.5, .4), (.4, .4), 'steel_e') for y, s in ((-6.2, 0),)]; pipe(t, [(1.4, 1.6, 5.1), (1.95, .9, 4.9), (1.95, -2.0, 4.9), (1.4, -2.8, 5.1)], .14)
    both(b, side); deck(b, -1.3, 5.95, SM, 'beaconD' if load else None)
    for s in (-1, 1): arm(b, [(s*1.1, 2.9, 5.0), (s*1.9, 4.6, 6.6), (s*1.75, 6.9, 5.8)], 90, load, s > 0, .85); arm(b, [(s*1.2, -3.2, 5.0), (s*2.0, -4.8, 6.5), (s*1.8, -6.9, 5.3)], 90, load, 2 if s > 0 else 0, .85)
    return b


# ==================== Tinker: its module works three times as fast ====================
def tool(b, P, kind, w=.42):       # a slim service arm that works on the module; P root .. tip
    P = [V(p) for p in P]; side = V((0, 0, 1)).cross(P[-1]-P[0]); side = side.normalized() if side.length > .05 else V((1, 0, 0))
    for p, q in zip(P, P[1:]): horn(b, [p, (p+q)/2, q], (w, w*1.1), (w*.75, w*.8), 'steel', side)
    for p in P[:-1]: t = B(); joint_(t, (0, 0, 0), w*.78, w*.62); bmesh.ops.transform(t.bm, matrix=Mx.Translation(p) @ side.to_track_quat('X', 'Z').to_matrix().to_4x4(), verts=t.bm.verts); b.add(t.bm)
    t = B(); d = (P[-1]-P[-2]).normalized()
    if kind == 'lens': t.lathe([(-.12, .78, 'gun'), (-.1, .98, 'steel_e'), (.14, .98, 'steel_e'), (.16, .8, 'copper_e'), (.02, .76, 'lens'), (.1, .45, 'lens'), (.13, .1, 'lens')], ax='z', seg=40)
    elif kind == 'torch': t.lathe([(-.1, .22, 'steel_e'), (.35, .26, 'copper_e'), (.8, .15, 'copper'), (.95, .07, 'lampm'), (1.12, .03, 'lampm')], ax='z', seg=20)
    elif kind == 'drive': t.lathe([(-.1, .24, 'steel_e'), (.5, .28, 'green'), (.55, .1, 'steel_e'), (1.15, .08, 'steel_e')], ax='z', seg=20)
    else: t.lathe([(-.1, .2, 'steel_e'), (.2, .26, 'gun')], ax='z', seg=18); [horn(t, [(s*.12, 0, .15), (s*.34, 0, .5), (s*.05, 0, 1.0)], (.12, .2), (.06, .08), 'steel_e', (0, 1, 0)) for s in (-1, 1)]
    bmesh.ops.transform(t.bm, matrix=Mx.Translation(P[-1]) @ (d if kind != 'lens' else V((-.3, .8, .6))).to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); return b.add(t.bm)


def cog(b, c, r, h, n, ax='x', m='steel', sp=5):       # an open gear wheel
    t = B(); ring(t, [(-h/2, r*.72, 'gun'), (-h/2, r*.9, 'steel_e'), (h/2, r*.9, 'steel_e'), (h/2, r*.72, 'gun')], 56); [put(t, B().hull([(s*w, y, z) for s in (-1, 1) for y, w in ((r*.86, r*math.pi/n*.62), (r*1.06, r*math.pi/n*.36)) for z in (-h/2, h/2)], 'steel_e', .035), 1, (0, 0, 0), k*360/n) for k in range(n)]
    for k in range(sp): u = B(); horn(u, [(0, r*.1, 0), (0, r*.45, 0), (0, r*.8, 0)], (r*.2, h*.7), (r*.16, h*.7), m, (1, 0, 0)); at(t, u, k*360/sp)
    t.lathe([(-h*.8, r*.12, 'gun'), (-h*.75, r*.22, 'steel_e'), (h*.75, r*.22, 'copper_e'), (h*.8, r*.1, 'gun')], ax='z', seg=26); bmesh.ops.transform(t.bm, matrix=Mx.Translation(c) @ Mx.Rotation({'z': 0, 'x': 90, 'y': 90}[ax]*D2R, 4, 'Y' if ax == 'x' else 'X'), verts=t.bm.verts); return b.add(t.bm)


def tin_a(load):       # a work bench on treads: a big loupe and three fine tools bend over the module
    b = B(); S = slab(b, -4.0, 4.0, 3.5, 2.6, .9, 5); [hoop(b, near_(S, y), .14, .09) for y in (-3.3, 3.3)]; one(b, 4.0, 3.5, .46); lampb(b, (0, -4.05, 3.5), (0, -1, 0))

    def side(t):
        track(t, 2.95, -2.7, 2.7, 1.15, .8, 30); horn(t, [(2.95, 3.9, 2.2), (2.95, 3.1, 2.8), (2.95, 0, 2.9), (2.95, -3.1, 2.8), (2.95, -3.9, 2.2)], (1.65, .16), (1.65, .16), 'green')
        for k in range(3): t.lathe([(3.9, .22, 'gun'), (4.6, .26, ('green', 'copper', 'yel')[k]), (4.95, .16, 'steel_e'), (5.6, .08, 'steel_e')], ax='z', c=(2.25, -.8+k*.75, 0), seg=16)
        beam(t, (2.25, -1.4, 4.45), (2.25, 1.3, 4.45), .7, .3, 'steel_e')
    both(b, side); deck(b, -.6, 4.85, SM, 'cell' if load else None); [ped(b, x, y, 4.5, .5) for x, y in ((-1.7, -3.1), (1.7, -3.1), (0, -3.3))]
    tool(b, [(0, -3.3, 4.7), (0, -3.6, 8.0), (0, -1.9, 9.6), (0, .15, 9.0)], 'lens', .55); tool(b, [(1.7, -3.1, 4.7), (2.7, -2.4, 6.9), (1.6, -1.2, 8.0), (.95, -.75, 7.75)], 'torch'); tool(b, [(-1.7, -3.1, 4.7), (-2.7, -2.3, 6.9), (-2.3, -1.2, 7.3), (-1.95, -.7, 6.4)], 'drive')
    for s in (-1, 1): ped(b, s*1.6, 2.7, 4.5, .6); arm(b, [(s*1.6, 2.7, 4.7), (s*2.0, 4.2, 6.1), (s*1.9, 6.2, 5.0)], 90, load, s > 0, .9)
    return b


def tin_b(load):       # clockwork: open gears on both flanks, a winding key behind, the module sits in the works
    b = B(); S = cast(b, [(-3.9, 3.6, .7, .6, .6, 2.6), (-3.3, 3.6, 1.35, 1.05, 1.0, 3), (0, 3.6, 1.6, 1.2, 1.2, 3.2), (3.3, 3.6, 1.35, 1.05, 1.0, 3), (3.9, 3.6, .7, .6, .6, 2.6)], 3, (-9, -8), (-3.0, 3.0)); one(b, 3.9, 3.6, .52)

    def side(t):
        cog(t, (2.1, .1, 4.1), 2.3, .42, 28, 'x', 'steel', 5); cog(t, (2.1, 3.05, 5.2), .85, .42, 11, 'x', 'copper', 4); cog(t, (2.55, -2.75, 4.3), 1.0, .4, 13, 'x', 'copper', 4); cog(t, (2.55, -1.25, 6.1), 1.1, .34, 14, 'x', 'green', 4)
        for y in (3.0, -3.0): at(t, wheel3(1.6, .5, 6), 0, (3.35, y, 1.65)); axle(t, 1.0, 2.9, y, 1.9, .42); fender(t, 3.35, y, 1.65, 1.92, 1.1, 30, 150)
        for y, z in ((.1, 4.1), (3.05, 5.2), (-2.75, 4.3), (-1.25, 6.1)): t.rod((1.0, y, z), (2.95, y, z), .2, 'steel_e', 18)
        horn(t, [(1.35, 3.0, 4.0), (1.5, 3.05, 5.2), (1.4, 0, 6.05), (1.5, -1.25, 6.1), (1.35, -2.9, 4.1)], (.3, .55), (.3, .55), 'steel', (1, 0, 0))
    both(b, side); deck(b, 0, 6.35, SM, 'cell' if load else None); b.rod((0, -3.8, 3.9), (0, -5.3, 3.9), .3, 'copper_e', 22)
    for s in (-1, 1): t = B(); ring(t, [(-.18, .55, 'copper'), (-.18, .95, 'copper_e'), (.18, .95, 'copper_e'), (.18, .55, 'copper')], 40); bmesh.ops.transform(t.bm, matrix=Mx.Translation((s*.98*C_(60*D2R), -5.55, 3.9+s*.98*S1(60*D2R))) @ Mx.Rotation(math.pi/2, 4, 'X'), verts=t.bm.verts); b.add(t.bm)
    b.lathe([(-5.8, .2, 'gun'), (-5.75, .42, 'copper_e'), (-5.3, .42, 'copper_e'), (-5.25, .3, 'gun')], ax='y', c=(0, 0, 3.9), seg=26)
    for s in (-1, 1): arm(b, [(s*1.0, 3.1, 4.6), (s*1.7, 4.4, 6.3), (s*1.75, 6.4, 5.1)], 90, load, s > 0, .9)
    return b


def tin_c(load):       # a lathe on three wheels: a toothed ring turns round the module and four tools ride on it
    b = B(); b.lathe([(1.7, 1.2, 'gun'), (1.8, 2.0, 'gun'), (2.3, 2.6, 'steel_e'), (2.5, 2.7, 'steel'), (3.3, 2.7, 'steel_e'), (3.4, 2.5, 'green'), (3.6, 2.3, 'steel_e')], ax='z', seg=56); one(b, 2.6, 2.75, .5); deck(b, 0, 4.0, SM, 'cell' if load else None)
    for a in (90, 210, 330): t = B(); horn(t, [(2.3, 0, 2.7), (3.4, 0, 3.0), (4.1, 0, 1.5)], (.9, .8), (.6, .6), 'steel', (0, 1, 0)); q = B(); at(q, wheel3(1.4, .38, 6), 90, (0, 0, 0)); put(t, q, 1, (4.3, 0, 1.45)); [horn(t, [(3.2, s*.5, 2.6), (3.8, s*.64, 2.2), (4.3, s*.58, 1.45)], (.2, .6), (.18, .45), 'steel_e', (0, 1, 0)) for s in (-1, 1)]; at(b, t, a)
    t = B(); Z = 6.7; R = 3.15; ring(t, [(-.28, R-.35, 'steel'), (-.28, R, 'steel_e'), (-.18, R+.12, 'steel_e'), (.18, R+.12, 'steel_e'), (.28, R, 'steel_e'), (.28, R-.35, 'steel')], 72)
    for k in range(40): put(t, B().hull([(s*w, y, z) for s in (-1, 1) for y, w in ((R+.08, .17), (R+.34, .1)) for z in (-.2, .2)], 'steel_e', .03), 1, (0, 0, 0), k*9)
    at(b, t, 0, (0, 0, Z))
    for a in (30, 150, 270): t = B(); horn(t, [(2.45, 0, 3.3), (3.5, 0, 4.4), (3.75, 0, 5.9), (3.7, 0, 6.5)], (.7, .4), (.5, .35), 'steel', (0, 1, 0)); t.lathe([(6.2, .3, 'gun'), (6.25, .42, 'copper_e'), (7.05, .42, 'copper_e'), (7.1, .2, 'gun')], ax='z', c=(3.82, 0, 0), seg=22); at(b, t, a)
    for a, kd in ((0, 'torch'), (90, 'drive'), (180, 'grip'), (270, 'torch')): d = V((C_((a+12)*D2R), S1((a+12)*D2R), 0)); t = B(); t.box(-.35, .35, R-.55, R+.1, .2, .65, 'green', .06); at(b, t, a+12-90, (0, 0, Z)); tool(b, [d*(R-.2)+V((0, 0, Z+.6)), d*(R-.25)+V((0, 0, Z+2.2)), d*1.75+V((0, 0, Z+2.0)), d*1.3+V((0, 0, Z+1.2))], kd, .44)
    for s in (-1, 1): ped(b, s*1.75, 2.0, 3.6, .5); arm(b, [(s*2.3, 1.6, 3.2), (s*3.6, 3.7, 5.0), (s*3.1, 5.9, 4.4)], 90, load, s > 0, .88)
    return b


# ==================== Overseer: the best of them ====================
def crown(b, y, z, r=.9, x=0, lit='eye'):       # a lit band of lamps all round: it sees every way
    return b.lathe([(z-.5, r*.7, 'gun'), (z-.3, r*1.05, 'steel_e'), (z, r*1.1, 'steel_e'), (z+.05, r*.92, lit), (z+.5, r*.92, lit), (z+.55, r*1.1, 'steel_e'), (z+.8, r*1.05, 'green'), (z+1.15, r*.6, 'green'), (z+1.2, r*.25, 'steel_e'), (z+1.9, r*.12, 'steel_e')], ax='z', c=(x, y, 0), seg=40)


def ove_a(load):       # a long command car: a sweeping hull over four tall wheels, a lit crown up front
    b = B(); S = cast(b, [(-7.2, 4.4, .8, .5, .6, 2.6), (-6.4, 4.2, 1.7, 1.0, 1.1, 3), (-3.6, 3.9, 2.2, 1.4, 1.4, 3.6), (.5, 3.9, 2.25, 1.45, 1.4, 3.6), (3.4, 3.8, 2.0, 1.5, 1.3, 3.2), (5.6, 3.4, 1.5, 1.05, 1.0, 2.8), (7.2, 2.9, .9, .55, .6, 2.4), (7.7, 2.75, .4, .25, .3, 2.2)], 3, (1.4, 6.4), (-6.2, 1.3, 6.4))
    crown(b, 3.1, 6.1, .95); horn(b, [(0, 4.4, 4.9), (0, 5.8, 4.55), (0, 7.2, 3.4)], (.5, .5), (.2, .3), 'steel_e'); one(b, 7.45, 2.8, .4)

    def side(t):
        for y, r in ((4.5, 2.2), (-4.4, 2.5)): at(t, wheel3(r, .75, 5), 0, (3.75, y, r+.05)); at(t, wheel3(r*.36, .15, 6), 0, (4.45, y, r+.05)); axle(t, 1.5, 3.0, y, r+.05, .7); fender(t, 3.75, y, r+.05, r+.38, 1.75, 20, 150); horn(t, [(1.6, y-1.3, 4.6), (2.4, y-.8, 4.2), (2.8, y, r+.05)], (.4, .8), (.35, .6), 'steel', (1, 0, 0))
        S2 = [(3.1, 2.6, 2.5), (3.3, .4, 2.2), (3.1, -1.6, 2.5)]; horn(t, S2, (.4, 1.6), (.4, 1.6), 'steel', (1, 0, 0)); horn(t, [(3.35, 2.0, 2.6), (3.54, .4, 2.3), (3.35, -1.1, 2.6)], (.1, .9), (.1, .9), 'green', (1, 0, 0)); beam(t, (1.6, .4, 3.2), (3.2, .4, 2.4), .8, .6)
        for k in range(3): pipe(t, [(1.6, -1.9-k*.55, 4.8), (2.3, -2.3-k*.5, 5.0+k*.12), (2.4, -5.4, 5.35+k*.3), (2.0, -6.7, 5.5+k*.35)], .15, 'copper', .4); flame(t, (1.97, -7.05, 5.55+k*.37), .2, (0, -1, .15))
    both(b, side); deck(b, -1.75, 5.85, MD, 'gunA' if load else None)
    for s in (-1, 1): arm(b, [(s*1.55, 4.3, 4.7), (s*2.3, 6.3, 6.3), (s*2.0, 8.7, 5.2)], 90, load, s > 0, 1.0); arm(b, [(s*1.5, -5.6, 5.1), (s*2.0, -7.4, 6.8), (s*1.9, -9.5, 5.4)], 90, load, 2 if s > 0 else 0, 1.0)
    return b


def ove_b(load):       # stands tall on four legs that end in wheels: it rolls on roads and steps over the rest
    b = B(); H = 7.0; S = cast(b, [(-4.8, H, .8, .7, .6, 2.6), (-4.2, H, 1.7, 1.15, 1.1, 3), (-1.5, H, 2.2, 1.35, 1.35, 3.6), (1.6, H+.1, 2.2, 1.4, 1.35, 3.6), (3.8, H+.1, 1.7, 1.25, 1.2, 3), (4.9, H, 1.1, .85, .85, 2.6), (5.3, H, .7, .5, .5, 2.4)], 3, (2.0, 4.4), (-4.0, 1.9, 4.4)); crown(b, 3.55, H+2.0, .8, 0, 'black'); b.lathe([(4.9, .9, 'gun'), (5.25, 1.3, 'steel_e'), (5.35, 1.25, 'steel'), (5.4, .2, 'gun')], ax='y', c=(0, 0, H-.45), seg=36); [eye_s(b, (0, 5.36, H-.45), (0, 1, 0), wedge_(.42, 1.0, a*60+30, 21), .07) for a in range(6)]; lampb(b, (0, -4.9, H), (0, -1, 0)); b.lathe([(H-1.9, .9, 'gun'), (H-1.7, 1.3, 'steel_e'), (H-1.2, 1.6, 'gun')], ax='z', seg=36)

    def side(t):
        for q in (-1, 1):
            h, k, w = V((2.1, q*2.9, H)), V((4.0, q*5.0, H-.8)), V((3.9, q*6.0, 1.75)); horn(t, [h, (h+k)/2+V((0, 0, .5)), k], (1.35, 1.5), (1.0, 1.15), 'steel', (0, 0, 1)); horn(t, [h.lerp(k, .1)+V((0, 0, .9)), (h+k)/2+V((0, 0, 1.2)), h.lerp(k, .95)+V((0, 0, .62))], (1.2, .16), (.9, .14), 'green', (.7, -q*.7, 0))
            horn(t, [k, (k+w)/2+V((.1, q*.5, .3)), w+V((-.0, 0, 0))], (.9, 1.25), (.6, .8), 'steel', (1, 0, 0)); joint_(t, h, 1.0, .75); joint_(t, k, .85, .78); spring(t, h.lerp(k, .45)-V((0, 0, .3)), k.lerp(w, .42)-V((0, q*.1, 0)), .3); [t.lathe([(-.42, .2, 'gun'), (-.38, .4, 'steel_e'), (.38, .4, 'steel_e'), (.42, .2, 'gun')], ax='x', c=tuple(c_), seg=22) for c_ in (h.lerp(k, .45)-V((0, 0, .62)), k.lerp(w, .42)-V((0, q*.42, 0)))]; at(t, wheel3(1.7, .5, 5), 0, (4.85, q*6.0, 1.75)); axle(t, 3.4, 4.5, q*6.0, 1.75, .5); horn(t, [(4.6, q*4.95, H-1.0), (4.72, q*5.85, 4.6), (4.6, q*6.2, 3.7)], (.12, .95), (.12, .6), 'green', (1, 0, 0))
        pipe(t, [(1.9, 1.4, H+1.05), (2.35, .7, H+.7), (2.35, -1.6, H+.7), (1.9, -2.4, H+.95)], .16)
    both(b, side); deck(b, -.75, H+1.85, MD, 'gunA' if load else None)
    for s in (-1, 1): arm(b, [(s*1.2, 4.2, H+.7), (s*2.1, 6.2, H+1.7), (s*1.8, 8.3, H+.1)], 90, load, s > 0, 1.0); arm(b, [(s*1.2, -4.2, H+.5), (s*2.0, -6.2, H+1.6), (s*1.8, -8.2, H)], 90, load, 2 if s > 0 else 0, 1.0)
    return b


def ove_c(load):       # a foreman: a turning torso with four arms on a tracked base, the module on its back
    b = B(); S = cast(b, [(-6.4, 2.9, 1.3, .7, .8, 3), (-5.8, 2.9, 2.0, 1.1, 1.05, 4), (0, 2.9, 2.2, 1.2, 1.15, 5), (3.6, 2.9, 2.0, 1.1, 1.05, 4), (4.6, 2.8, 1.3, .6, .7, 3)], 4, (-9, -8), (-5.6, 3.5)); one(b, 4.6, 2.85, .4)

    def side(t):
        tread(t, 3.35, [(-5.0, 1.25, 1.05), (2.9, 1.25, 1.05), (4.3, 2.4, .8)], 1.0, 44, [(y, .82, .55) for y in (-3.5, -2.2, -.9, .4, 1.6)]); horn(t, [(3.35, 5.4, 3.6), (3.35, 4.2, 3.72), (3.35, 0, 2.95), (3.35, -5.0, 2.72), (3.35, -6.3, 1.9)], (2.1, .2), (2.1, .2), 'green'); axle(t, 1.8, 2.7, -3, 2.0, .5); axle(t, 1.8, 2.7, 1.2, 2.0, .5)
    both(b, side); deck(b, -3.0, 4.75, MD, 'gunA' if load else None)
    b.lathe([(3.8, 1.7, 'gun'), (3.95, 1.85, 'steel_e'), (4.5, 1.7, 'steel'), (4.7, 1.2, 'steel_e'), (5.6, 1.05, 'gun'), (5.8, 1.3, 'steel_e'), (6.2, 1.45, 'steel_e')], ax='z', c=(0, 2.0, 0), seg=44)
    T = [(5.9, 2.0, 1.4, 1.1, 1.0, 2.6), (6.6, 2.05, 1.9, 1.35, 1.2, 3), (8.0, 2.1, 2.35, 1.4, 1.3, 3.2), (9.2, 2.05, 2.3, 1.25, 1.2, 3), (9.8, 2.0, 1.5, .9, .9, 2.6)]; R = mixs(T, 6); K = [[(p[0], z_[1]+(p[2]-z_[1]), z_[0]) for p in sec((0, z_[1], z_[2], z_[3], z_[4], z_[5]))] for z_ in R]; skin(b, K, lambda j, i: 'green' if 45 < (i+.5)*9 < 135 and 7 < R[j][0] < 9.3 else 'steel')
    b.lathe([(9.7, .9, 'gun'), (9.9, 1.0, 'steel_e'), (10.1, .8, 'gun')], ax='z', c=(0, 2.0, 0), seg=32); crown(b, 2.0, 10.5, .85)
    k = 0
    for s in (-1, 1):
        for z, r in ((8.9, 1), (7.1, 0)): t = B(); joint_(t, (s*2.35, 2.05, z), .85-.12*(1-r), .5); b.add(t.bm); arm(b, [(s*2.5, 2.1, z), (s*(4.0 if r else 3.2), 3.6, z+(.8 if r else -.7)), (s*(4.1 if r else 1.75), 6.0 if r else 6.6, z-(.5 if r else 1.4))], 90, load, k, 1.0); k += 1
    return b


FAM = opt.get('fam', 'por'); LOOKS = opt.get('looks', 'A,B,C').split(','); ITEMS = [f'{FAM}{l}{q}' for q in LOOKS for l in opt.get('st', 'l')]
for i_ in ITEMS: CON[i_] = (lambda q, l: lambda: shade(part('m', globals()[f'{FAM}_{q.lower()}'](l))))(i_[-1], i_[3] == 'l'); RIG[i_] = lambda a, b, t: None
