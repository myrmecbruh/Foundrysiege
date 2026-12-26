"""The tier 2 drones for the picker, three looks each (roles from Desynced: Dashbot, Twinbot, Cub; one visible item per claw, modules on their backs).
fam=sal Salamander (fast; 2 claws, 1 small slot), fam=jou Journeyman (4 claws, 2 small slots), fam=pig Pig (slow and tough; 2 claws, 1 medium slot).
Decimetres, x right, y forward, z up, feet at 0. <fam>w = empty, <fam>l = claws full and modules on. Stills: designs=tier2.py extra=walker_look.py fam=sal looks=A,B,C views= m= px=600 spp=16 dn=1."""
_i = open(os.path.join(ROOT, 'drone/scripts/imp.py'), encoding='utf-8').read(); exec(compile(_i.split('# ---------- B: a hopper')[0], 'imp_head', 'exec'), globals())


def both(b, f):      # the same on both sides: f(t) draws the right one
    for s in (1, -1):
        t = B(); f(t)
        if s < 0: bmesh.ops.transform(t.bm, matrix=Mx.Scale(-1, 4, (1, 0, 0)), verts=t.bm.verts); bmesh.ops.reverse_faces(t.bm, faces=t.bm.faces)
        b.add(t.bm)
    return b


def put(b, t, s=1., loc=(0, 0, 0), a=0, ax='Z'): bmesh.ops.transform(t.bm, matrix=Mx.Translation(loc) @ Mx.Rotation(a*D2R, 4, ax) @ Mx.Scale(s, 4), verts=t.bm.verts); return b.add(t.bm)


def goods(b, c, k):       # one item in a claw: a gear, a plate stack or a bar bundle, all of a size
    if k % 3 == 0: return gear_(b, c, 1.15)
    x, y, z = c
    if k % 3 == 1:
        for j in range(3): t = B(); t.hull([(p*u, q*v, h) for p in (-1, 1) for q in (-1, 1) for u, v, h in ((.95, .68, 0), (.95, .68, .2), (.88, .61, .28))], 'copper_e', .03); put(b, t, 1, (x, y, z-.45+j*.32), j*9-9)
        return b
    for p, q in ((-.36, -.3), (.36, -.3), (0, .32)): b.lathe([(-1.05, .2, 'gun'), (-1.0, .34, 'steel_e'), (1.0, .34, 'steel_e'), (1.05, .2, 'gun')], ax='y', c=(x+p, y, z+q), seg=16)
    return b


def arm(b, P, a, load, k=0, w=1., f=3):       # links along P (root, joints, last above the wrist), a round joint at each, and a claw that hangs; a turns the claw
    P = [V(p) for p in P]; n = len(P)-1; side = V((0, 0, 1)).cross(P[-1]-P[0]).normalized()
    for i in range(n):
        p, q = P[i], P[i+1]; m = (p+q)/2; u = side.cross((q-p).normalized()); u = u if u.z > 0 or abs(u.z) < .05 and u.dot(P[0]-m) < 0 else -u; v = w*(1-.12*i)
        horn(b, [p, m+u*.14, q], (.7*v, .8*v), (.58*v, .62*v), 'steel', side); horn(b, [p.lerp(q, .2)+u*.42*v, m+u*.55*v, p.lerp(q, .8)+u*.35*v], (.44*v, .13), (.38*v, .1), 'green', side)
        sweep(b, bend([tuple(p.lerp(q, .04)-u*.16+side*.42*v), tuple(m-u*.42*v+side*.44*v), tuple(p.lerp(q, .96)-u*.12+side*.36*v)], .5), .07, 'copper' if k % 2 else 'black')
    for i, p in enumerate(P):
        t = B(); joint_(t, (0, 0, 0), (.56-.05*i)*w, (.5-.04*i)*w); bmesh.ops.transform(t.bm, matrix=Mx.Translation(p) @ V(side).to_track_quat('X', 'Z').to_matrix().to_4x4(), verts=t.bm.verts); b.add(t.bm)
    q = P[-1]; W = q-V((0, 0, .8)); horn(b, [q, q-V((0, 0, .4)), W], (.5, .5), (.46, .46), 'steel_e'); at(b, claw_(f, 1.22, 2.45, 0 if load else -.14), a, W)
    if load: goods(b, tuple(W-V((0, 0, 1.6))), k)
    return b


def wheel3(r, w, sp=5):      # a tyre with bevelled lugs and a dished hub, outward along +x
    b = wheel2(r, w) if sp == 5 else B()
    if sp == 5: return b
    ring(b, [(-w, r*.62, 'gun'), (-w, r*.88, 'black'), (-w*.7, r, 'black'), (w*.7, r, 'black'), (w, r*.88, 'black'), (w, r*.62, 'gun'), (w*.5, r*.58, 'steel_e'), (-w*.5, r*.58, 'steel_e')], 48, ax='x')
    for k in range(18): t = B(); t.hull([(x, u, z) for x, u in ((-w*.98, -.2), (-w*.98, .08), (0, .2), (0, -.08), (w*.98, -.2), (w*.98, .08)) for z in (r*.95, r*1.05)], 'gun', .025); at(b, t, k*20, ax='X')
    b.lathe([(-w*.6, r*.6, 'gun'), (w*.35, r*.6, 'steel_e'), (w*.45, r*.52, 'steel'), (w*.1, r*.4, 'steel'), (w*.2, r*.26, 'steel_e'), (w*.95, r*.24, 'green'), (w*1.1, r*.16, 'green_e'), (w*1.12, r*.06, 'gun')], ax='x', seg=36)
    for k in range(sp): a = k*math.tau/sp; b.lathe([(w*.2, r*.05, 'steel_e'), (w*.42, r*.05, 'steel_e'), (w*.46, r*.03, 'gun')], ax='x', c=(0, C_(a)*r*.4, S1(a)*r*.4), seg=6)
    return b


def track(b, x, ya, yb, r, w, n=30, zc=None):       # one track band round two wheels, with side frame
    zc = r+.22 if zc is None else zc; per = 2*(yb-ya)+math.tau*r
    for k in range(n):
        d = per*k/n
        if d < yb-ya: p, a = (ya+d, zc-r), 180
        elif d < yb-ya+math.pi*r: q = (d-(yb-ya))/r; p, a = (yb+S1(q)*r, zc-C_(q)*r), 180+q/D2R
        elif d < 2*(yb-ya)+math.pi*r: p, a = (yb-(d-(yb-ya)-math.pi*r), zc+r), 0
        else: q = (d-2*(yb-ya)-math.pi*r)/r; p, a = (ya-S1(q)*r, zc+C_(q)*r), q/D2R
        t = B(); t.hull([(s*w, u, z) for s in (-1, 1) for u in (-.23, .23) for z in (-.02, .12)], 'gun', .04); t.hull([(s*x_, u, z) for s in (-1, 1) for x_, u, z in ((w*.96, -.12, .1), (w*.96, .12, .1), (w*.9, -.06, .25), (w*.9, .06, .25))], 'black', .02); at(b, t, a, (x, *p), 'X')
    for y in (ya, yb): b.lathe([(-w*.8, r*.5, 'steel_e'), (-w*.78, r*.92, 'steel'), (w*.78, r*.92, 'steel_e'), (w*.8, r*.62, 'steel'), (w*.95, r*.5, 'green'), (w*1.1, r*.3, 'green_e'), (w*1.12, r*.1, 'gun')], ax='x', c=(x, y, zc), seg=36)
    m = max(1, round((yb-ya)/1.5)-1)
    for k in range(m): y = ya+(yb-ya)*(k+1)/(m+1); b.lathe([(-w*.7, .2, 'gun'), (-w*.68, r*.42, 'steel_e'), (w*.86, r*.42, 'steel'), (w*.9, r*.2, 'gun')], ax='x', c=(x, y, zc-r*.52), seg=24)
    return b


def slot(b, y, z, kind, load, r=1.75):      # the clamp deck for a small module (kind 0) or a medium one (r 2.75), with a battery on it when loaded
    t = B(); deck_(t, 0, 0, 3.1); 
    if load: cell_(t, 0, 0) if kind != 1 else dish_(t)
    return put(b, t, r/3.1, (0, y, z))


def dish_(b):       # another module, so two slots can look different: a repair arm folded on a turntable
    b.lathe([(.1, 2.4, 'dark'), (.8, 2.4, 'steel'), (1.0, 2.1, 'steel_e'), (1.05, 1.5, 'gun'), (1.5, 1.4, 'steel'), (1.7, 1.1, 'steel_e')], ax='z', seg=40)
    for s in (-1, 1): horn(b, [(s*.75, .3, 1.5), (s*.75, .2, 2.6), (s*.7, 0, 3.5)], (.4, 1.3), (.4, .8), 'steel')
    joint_(b, (0, 0, 3.5), .75, 1.0); horn(b, [(0, 0, 3.5), (0, 1.1, 4.0), (0, 2.5, 3.2)], (.8, .8), (.5, .5), 'green'); b.lathe([(2.4, .4, 'steel_e'), (3.0, .34, 'steel'), (3.1, .2, 'copper_e'), (3.6, .12, 'copper')], ax='y', c=(0, 0, 3.2), seg=20); return b


def fender(b, x, y, z, r, w, a0=35, a1=150, m='green'):       # a curved mudguard over a wheel at (x, y, z)
    P = [(x, y+C_(a*D2R)*r, z+S1(a*D2R)*r) for a in [a0+(a1-a0)*i/5 for i in range(6)]]; return horn(b, P, (w, .16), (w, .16), m, k=3)


def pipe(b, P, r=.16, m='copper', rad=.5): return sweep(b, bend([tuple(p) for p in P], rad), r, m)


def vents(b, x, y0, z, n, w=.7, dy=.34, m='gun'):       # a row of raised louvres across the back
    for k in range(n): horn(b, [(x-w, y0+k*dy, z-.1), (x, y0+k*dy, z), (x+w, y0+k*dy, z-.1)], (.13, .17), (.13, .17), m, (0, 1, 0))
    return b


def flame(b, c, r=.5, d=(0, -1, 0)):        # an exhaust that glows inside
    t = B(); t.lathe([(-.7, r*.8, 'gun'), (-.5, r, 'steel_e'), (.25, r*1.15, 'steel'), (.42, r*1.25, 'copper_e'), (.45, r*1.05, 'copper'), (.1, r*.85, 'black'), (.05, r*.6, 'lampm')], ax='z', seg=30)
    bmesh.ops.transform(t.bm, matrix=Mx.Translation(c) @ V(d).to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); return b.add(t.bm)


def axle(b, x0, x1, y, z, r=.5): return b.lathe([(x0, r*.8, 'steel_e'), (x0+.12, r, 'steel'), (x1-.12, r, 'steel_e'), (x1, r*.7, 'gun')], ax='x', c=(0, y, z), seg=26)


# ==================== Salamander: the fast one, low and long, hot at the back ====================
def sal_a(load):       # a lizard: four splayed wheels, a long back, a curling tail that ends in the exhaust
    b = B(); S0 = [(-4.6, 2.7, .42, .4, .4, 2.2), (-3.8, 2.6, .85, .7, .6, 2.4), (-2.4, 2.5, 1.35, .95, .85, 2.8), (0, 2.5, 1.7, 1.0, .95, 3.0), (2.2, 2.5, 1.45, .95, .85, 2.8), (3.4, 2.55, 1.0, .75, .7, 2.6), (4.2, 2.5, 1.18, .8, .7, 2.6), (5.2, 2.35, 1.05, .65, .6, 2.5), (5.9, 2.2, .6, .42, .4, 2.3)]
    _, S = shell_(b, S0, (-3.6, 3.1)); [hoop(b, near_(S, y), .12, .08) for y in (-3.6, 3.15)]; hoop(b, near_(S, -2.2), .1, .06, 'gun'); hoop(b, near_(S, 2.1), .1, .06, 'gun')
    both(b, lambda t: eye_(t, (.82, 5.1, 2.72), .3, (.55, 1, .35)))
    P = [(0, -4.4, 2.7), (0, -5.6, 3.0), (0, -6.5, 4.1), (0, -6.4, 5.3)]; horn(b, P, (.95, .85), (.62, .6), 'steel'); horn(b, [(0, -4.9, 3.15), (0, -5.75, 3.5), (0, -6.2, 4.3)], (.5, .14), (.4, .12), 'green'); flame(b, (0, -6.3, 5.6), .44, (0, .15, 1))

    def side(t):
        for y, a in ((2.7, 1), (-2.4, -1)):
            horn(t, [(1.2, y-a*.5, 2.6), (2.0, y-a*.1, 3.1), (2.75, y+a*.2, 1.75)], (1.0, .6), (.6, .5), 'steel', (0, 1, 0)); at(t, wheel3(1.5, .5, 6), 0, (3.3, y+a*.2, 1.58)); fender(t, 3.3, y+a*.2, 1.58, 1.86, 1.02, 25, 150); joint_(t, (1.5, y-a*.4, 2.85), .5, .3)
        pipe(t, [(1.0, 1.2, 3.15), (1.55, .6, 2.9), (1.62, -1.0, 2.9), (1.1, -2.2, 3.0), (.45, -3.9, 3.1)], .13)
    both(b, side); slot(b, .1, 3.72, 0, load)
    for s in (-1, 1): arm(b, [(s*1.1, 3.5, 3.3), (s*1.75, 4.5, 4.75), (s*2.0, 6.4, 4.45)], 90, load, 0 if s > 0 else 1, .85)
    return b


def sal_b(load):       # two big wheels in line, a body slung between them, a claw on each flank
    b = B(); r = 2.45; S0 = [(-2.6, 3.7, .5, .5, .5, 2.3), (-2.0, 3.7, .95, .95, .9, 2.6), (-.6, 3.6, 1.25, 1.35, 1.35, 3.0), (1.0, 3.55, 1.2, 1.3, 1.4, 3.0), (2.2, 3.7, .9, .95, 1.0, 2.6), (2.7, 3.8, .5, .6, .6, 2.3)]
    _, S = shell_(b, S0, (-1.7, 1.75)); [hoop(b, near_(S, y), .12, .08) for y in (-1.8, 1.8)]
    for y, a in ((4.3, 1), (-4.3, -1)):
        at(b, wheel3(r, .62, 5), 0, (0, y, r+.05)); both(b, lambda t: at(t, wheel3(.9, .12, 6), 0, (.62, y, r+.05)) and None); axle(b, -1.05, 1.05, y, r+.05, .42)
        for s in (-1, 1): horn(b, [(s*.75, a*1.7, 4.2), (s*1.05, a*2.9, 4.05), (s*.98, y, r+.05)], (.34, .95), (.3, .62), 'steel', (1, 0, 0))
        fender(b, 0, y, r+.05, r+.42, 1.35, *((60, 165) if a > 0 else (15, 120)))
    t = B(); eye_(t, (0, 0, 0), .52); at(b, t, 8, (0, 3.35, 5.45), 'X'); horn(b, [(0, 1.9, 4.6), (0, 2.6, 5.3), (0, 3.2, 5.45)], (1.0, .8), (.9, .9), 'steel')
    for s in (-1, 1): flame(b, (s*.55, -3.2, 5.4), .36, (0, -1, .35)); pipe(b, [(s*1.1, .6, 3.0), (s*1.45, -.4, 2.7), (s*1.4, -1.6, 3.4), (s*.55, -2.8, 5.25)], .2, 'copper', .6)

    def side(t):       # folding foot, down when it stands
        horn(t, [(.8, -.4, 2.5), (1.5, -.7, 1.3), (1.75, -.8, .25)], (.4, .5), (.3, .3), 'steel_e', (0, 1, 0)); t.lathe([(0, .5, 'black'), (.12, .55, 'black'), (.25, .3, 'steel_e')], ax='z', c=(1.78, -.8, 0), seg=24)
    both(b, side); slot(b, -.1, 5.25, 0, load)
    for s in (-1, 1): arm(b, [(s*1.15, .9, 4.0), (s*2.3, 1.1, 5.0), (s*3.3, 1.3, 4.2)], 0, load, 0 if s > 0 else 2, .9)
    return b


def sal_c(load):       # a dragster: huge rear wheels, a needle nose on two small ones, six flaring exhausts
    b = B(); S0 = [(-2.9, 2.9, .8, .75, .6, 2.6), (-2.4, 2.9, 1.35, 1.15, .95, 2.9), (-.8, 2.8, 1.5, 1.2, 1.05, 3.0), (1.2, 2.35, 1.15, .95, .8, 2.8), (3.6, 1.9, .8, .62, .55, 2.6), (5.8, 1.6, .55, .42, .4, 2.4), (6.4, 1.55, .3, .25, .25, 2.2)]
    _, S = shell_(b, S0, (-2.0, 5.3)); [hoop(b, near_(S, y), .12, .08) for y in (-2.1, 1.3)]; hoop(b, near_(S, 5.3), .1, .06)
    both(b, lambda t: eye_(t, (.62, 5.3, 2.05), .3, (.25, 1, .2)))

    def side(t):
        at(t, wheel3(2.35, .85, 5), 0, (2.95, -2.2, 2.4)); axle(t, 1.2, 2.3, -2.2, 2.4, .8); fender(t, 2.95, -2.2, 2.4, 2.72, 1.75, 45, 160)
        at(t, wheel3(.95, .32, 6), 0, (2.0, 5.0, 1.0)); horn(t, [(.55, 4.6, 1.75), (1.2, 4.9, 1.85), (1.7, 5.0, 1.0)], (.55, .4), (.4, .4), 'steel', (0, 1, 0)); fender(t, 2.0, 5.0, 1.0, 1.2, .72, 40, 150)
        for k in range(3): pipe(t, [(1.0, .5-k*.62, 3.0), (1.75, .35-k*.62, 3.3), (1.85, -.3-k*.62, 4.4+k*.1)], .17, 'copper', .35); flame(t, (1.86, -.42-k*.62, 4.75+k*.1), .24, (.08, -.35, 1))
    both(b, side); slot(b, -1.15, 4.25, 0, load)
    for s in (-1, 1): arm(b, [(s*.95, 1.7, 2.9), (s*1.7, 2.3, 4.5), (s*2.1, 3.9, 4.35)], 90, load, 1 if s > 0 else 2, .85)
    return b


# ==================== Journeyman: a claw at every corner, two modules ====================
def jou_a(load):       # six wheels under one long body, an arm on each corner
    b = B(); S0 = [(-4.7, 3.4, .9, .7, .6, 2.6), (-4.2, 3.4, 1.6, 1.1, .95, 3.0), (-2.6, 3.4, 1.9, 1.3, 1.15, 3.4), (2.6, 3.4, 1.9, 1.3, 1.15, 3.4), (4.2, 3.4, 1.6, 1.1, .95, 3.0), (4.7, 3.4, .9, .7, .6, 2.6)]
    _, S = shell_(b, S0, (-3.9, 3.9)); [hoop(b, near_(S, y), .14, .09) for y in (-3.95, 0, 3.95)]; eye_(b, (0, 4.72, 3.5), .5); lampb(b, (0, -4.75, 3.5), (0, -1, 0))

    def side(t):
        for y in (-3.2, 0, 3.2): at(t, wheel3(1.35, .55, 6), 0, (2.75, y, 1.42)); axle(t, 1.2, 2.4, y, 1.42, .42); joint_(t, (1.95, y, 2.6), .45, .3); horn(t, [(1.95, y, 2.6), (2.05, y-.2, 2.0), (2.1, y, 1.42)], (.4, .7), (.4, .6), 'steel')
        horn(t, [(2.75, 5.0, 2.2), (2.75, 4.2, 3.0), (2.75, 0, 3.18), (2.75, -4.2, 3.0), (2.75, -5.0, 2.2)], (1.2, .16), (1.2, .16), 'green'); pipe(t, [(1.85, 2.2, 4.0), (2.15, 1.6, 3.7), (2.15, -1.6, 3.7), (1.85, -2.2, 4.0)], .14)
    both(b, side); [slot(b, y, 4.85, i, load) for i, y in enumerate((-2.0, 2.0))]
    for i, (s, q) in enumerate(((1, 1), (-1, 1), (1, -1), (-1, -1))): b.lathe([(4.1, .72, 'steel_e'), (4.3, .78, 'steel'), (4.55, .7, 'steel_e'), (4.6, .4, 'gun')], ax='z', c=(s*1.35, q*3.95, 0), seg=26); arm(b, [(s*1.35, q*3.95, 4.8), (s*2.3, q*4.9, 6.3), (s*3.3, q*6.0, 5.1)], 45, load, i, .85)
    return b


def jou_b(load):       # two equal halves joined at a hinge, each with two wheels, two claws and a module
    b = B()

    def half(t, i):
        S0 = [(.55, 3.3, .8, .7, .7, 2.6), (.9, 3.3, 1.55, 1.2, 1.1, 3.0), (2.4, 3.3, 1.85, 1.45, 1.3, 3.2), (3.8, 3.3, 1.6, 1.2, 1.1, 3.0), (4.5, 3.3, .95, .75, .7, 2.6)]
        _, S = shell_(t, S0, (1.2, 3.7)); [hoop(t, near_(S, y), .12, .08) for y in (1.15, 3.7)]
        eye_(t, (0, 4.5, 3.4), .5) if not i else lampb(t, (0, 4.55, 3.4), (0, 1, 0))
        def side(u): at(u, wheel3(2.0, .6, 5), 0, (2.75, 2.4, 2.05)); axle(u, 1.4, 2.4, 2.4, 2.05, .7); fender(u, 2.75, 2.4, 2.05, 2.36, 1.3, 30, 150)
        both(t, side); slot(t, 2.4, 4.98, i, load)
        for s in (-1, 1): arm(t, [(s*1.2, 3.9, 4.0), (s*2.0, 4.6, 5.5), (s*2.3, 6.2, 4.9)], 90, load, i*2+(s > 0), .85)
        return t
    b.add(half(B(), 0).bm); at(b, half(B(), 1), 180)
    b.lathe([(2.2, .5, 'gun'), (2.3, .72, 'steel_e'), (2.7, .72, 'steel'), (2.8, .5, 'gun'), (3.8, .5, 'gun'), (3.9, .72, 'steel_e'), (4.3, .72, 'steel'), (4.4, .4, 'gun')], ax='z', seg=30)       # the hinge and its hoses
    for s in (-1, 1): pipe(b, [(s*.75, .95, 3.6), (s*1.05, .3, 3.9), (s*1.05, -.3, 3.9), (s*.75, -.95, 3.6)], .15, 'copper' if s > 0 else 'black', .3); horn(b, [(0, s*.8, 2.5), (0, s*.4, 2.5), (0, 0, 2.5)], (.9, .3), (.7, .3), 'steel_e'); horn(b, [(0, s*.8, 4.1), (0, s*.4, 4.1), (0, 0, 4.1)], (.9, .3), (.7, .3), 'steel_e')
    return b


def jou_c(load):       # tracks below, a turning ring with four arms above, modules fore and aft
    b = B(); S0 = [(-4.0, 2.7, .9, .6, .6, 2.6), (-3.5, 2.7, 1.45, .95, .95, 3.0), (0, 2.7, 1.6, 1.05, 1.0, 3.4), (3.5, 2.7, 1.45, .95, .95, 3.0), (4.0, 2.7, .9, .6, .6, 2.6)]
    _, S = shell_(b, S0, (-3.2, 3.2)); [hoop(b, near_(S, y), .13, .08) for y in (-3.25, 3.25)]; both(b, lambda t: eye_(t, (.5, 4.0, 2.8), .32)); lampb(b, (0, -4.05, 2.8), (0, -1, 0))
    def side(t): track(t, 2.55, -2.9, 2.9, 1.2, .85, 32); horn(t, [(2.55, 4.0, 2.55), (2.55, 3.3, 3.05), (2.55, 0, 3.2), (2.55, -3.3, 3.05), (2.55, -4.0, 2.55)], (1.75, .16), (1.75, .16), 'green'); axle(t, 1.2, 2.0, 1.6, 1.9, .4); axle(t, 1.2, 2.0, -1.6, 1.9, .4)
    both(b, side); [slot(b, q*2.75, 3.95, i, load, 1.6) for i, q in enumerate((-1, 1))]
    b.lathe([(3.6, 1.2, 'gun'), (3.8, 1.2, 'steel_e'), (4.4, 1.0, 'steel'), (4.6, .85, 'steel_e'), (7.2, .8, 'steel'), (7.3, 1.25, 'steel_e'), (7.45, 1.35, 'steel_e'), (8.0, 1.35, 'green'), (8.15, 1.25, 'steel_e'), (8.5, .9, 'steel'), (8.7, .5, 'gun')], ax='z', seg=44)
    for k in range(4): a = (45+k*90)*D2R; d = V((C_(a), S1(a), 0)); arm(b, [d*1.35+V((0, 0, 7.7)), d*3.0+V((0, 0, 8.5)), d*4.4+V((0, 0, 7.2))], 45+k*90, load, k, .85)
    b.lathe([(8.6, .16, 'gun'), (9.3, .12, 'steel_e'), (9.35, .2, 'lampm'), (9.6, .16, 'lampm')], ax='z', seg=18); return b


# ==================== Pig: heavy, slow, hard to kill, one medium module ====================
def snout(b, y, z, r=.95):       # a blunt round nose with two nozzles
    b.lathe([(y-.5, r*.9, 'gun'), (y-.3, r*1.12, 'steel_e'), (y, r*1.12, 'steel'), (y+.18, r, 'steel_e'), (y+.12, r*.86, 'dark')], ax='y', c=(0, 0, z), seg=40)
    for s in (-1, 1): b.lathe([(y-.1, r*.3, 'gun'), (y+.2, r*.3, 'steel_e'), (y+.22, r*.2, 'steel_e'), (y+.02, r*.18, 'black')], ax='y', c=(s*r*.4, 0, z), seg=22)
    return b


def pig_a(load):       # a fat riveted barrel on four stub wheels
    b = B(); S0 = [(-4.7, 3.9, 1.0, 1.0, .95, 2.1), (-4.3, 3.9, 2.0, 1.75, 1.7, 2.3), (-3.0, 3.9, 2.65, 2.2, 2.15, 2.5), (0, 3.9, 2.85, 2.35, 2.3, 2.6), (2.6, 3.9, 2.55, 2.15, 2.1, 2.5), (3.9, 3.8, 1.9, 1.65, 1.6, 2.3), (4.6, 3.7, 1.25, 1.15, 1.1, 2.1), (5.0, 3.65, .95, .9, .9, 2.0)]
    _, S = shell_(b, S0, (-2.9, 2.5)); [hoop(b, near_(S, y), .16, .1) for y in (-3.0, 2.6)]; hoop(b, near_(S, 0), .12, .06, 'gun'); snout(b, 5.2, 3.6)
    both(b, lambda t: eye_(t, (1.05, 4.15, 4.75), .32, (.35, 1, .35)))

    def side(t):
        for y in (-2.6, 2.3): at(t, wheel3(1.6, .95, 6), 0, (3.35, y, 1.68)); axle(t, 1.6, 2.6, y, 1.8, .7); fender(t, 3.35, y, 1.68, 1.98, 1.95, 25, 155)
        horn(t, [(1.0, 3.7, 5.25), (1.5, 3.5, 5.75), (1.75, 3.3, 6.35)], (.95, .22), (.35, .1), 'gun', (0, 1, 0)); pipe(t, [(2.3, 1.6, 5.3), (2.75, .9, 5.0), (2.8, -1.2, 5.0), (2.3, -2.0, 5.3)], .16)
    both(b, side); slot(b, -.3, 6.4, 0, load, 2.7)
    pipe(b, [(0, -4.6, 4.4), (0, -5.2, 4.6), (.5, -5.4, 5.1), (0, -5.3, 5.6), (-.35, -5.1, 5.2), (0, -5.2, 4.9)], .13, 'copper', .3); lampb(b, (0, -4.75, 3.6), (0, -1, 0))
    for s in (-1, 1): arm(b, [(s*1.75, 3.2, 4.2), (s*2.9, 4.4, 5.2), (s*2.6, 6.2, 4.7)], 90, load, s > 0, 1.05)
    return b


def pig_b(load):       # a cast ingot on two tracks: sloped sides, a stepped nose
    b = B(); L = 4.6; e = 7
    S0 = [(-L, 3.6, 2.0, 1.2, 1.3, e), (-L+.35, 3.6, 2.4, 1.65, 1.5, e), (-1, 3.6, 2.5, 1.75, 1.6, e), (2.6, 3.6, 2.45, 1.7, 1.6, e), (L-.6, 3.35, 2.1, 1.25, 1.35, e), (L, 3.2, 1.8, .9, 1.05, e)]
    _, S = shell_(b, S0, (-3.6, 2.7)); [hoop(b, near_(S, y), .16, .1) for y in (-3.7, 2.8)]; hoop(b, near_(S, -.4), .1, .05, 'gun')
    snout(b, L+.15, 2.95, .8); both(b, lambda t: eye_(t, (1.25, L-.05, 3.45), .3))
    def side(t):
        track(t, 3.55, -3.5, 3.3, 1.45, 1.0, 38); horn(t, [(3.55, 4.9, 2.4), (3.55, 4.0, 3.45), (3.55, 0, 3.6), (3.55, -4.2, 3.45), (3.55, -5.1, 2.4)], (2.1, .2), (2.1, .2), 'green'); axle(t, 2.0, 2.8, 1.9, 2.2, .5); axle(t, 2.0, 2.8, -1.9, 2.2, .5)
        flame(t, (1.4, -4.6, 4.6), .4, (0, -1, .5))
    both(b, side); slot(b, -.6, 5.55, 0, load, 2.7); lampb(b, (0, -4.68, 3.4), (0, -1, 0))
    for s in (-1, 1): b.lathe([(4.7, .85, 'steel_e'), (4.95, .92, 'steel'), (5.25, .8, 'steel_e')], ax='z', c=(s*1.7, 3.3, 0), seg=28); arm(b, [(s*1.7, 3.3, 5.5), (s*2.2, 4.6, 6.6), (s*2.1, 6.4, 5.0)], 90, load, 1+(s > 0), 1.1)
    return b


def pig_c(load):       # a trough: the module sits deep between high armoured cheeks, on six small wheels
    b = B(); S0 = [(-5.0, 2.7, 1.6, .7, .8, 4), (-4.5, 2.7, 2.2, 1.0, 1.05, 4), (0, 2.7, 2.35, 1.0, 1.1, 4), (3.4, 2.75, 2.2, 1.05, 1.1, 4), (4.4, 2.8, 1.8, .95, .95, 3), (5.0, 2.8, 1.2, .75, .75, 2.6)]
    _, S = shell_(b, S0, (-9, -8)); snout(b, 5.2, 2.8, .85)
    H = [(2.6, 3.2, 1.0, .5, .5, 2.6), (3.2, 3.6, 1.7, 1.2, .9, 2.8), (4.0, 3.7, 1.55, 1.05, .9, 2.7), (4.75, 3.4, 1.1, .75, .7, 2.5)]; _, Sh = shell_(b, H, (3.0, 4.3)); both(b, lambda t: eye_(t, (.75, 4.55, 3.95), .32, (.25, 1, .25)))

    def side(t):
        for y in (-3.4, 0, 3.4): at(t, wheel3(1.25, .8, 6), 0, (3.35, y, 1.32)); axle(t, 1.8, 2.8, y, 1.4, .5)
        P = [(-5.2, 3.5, .34, .9, .8, 5), (-4.7, 3.7, .42, 1.6, 1.15, 5), (-2.5, 3.8, .5, 2.1, 1.3, 5), (1.2, 3.8, .5, 2.1, 1.3, 5), (3.0, 3.6, .45, 1.5, 1.15, 5), (3.7, 3.4, .32, .9, .8, 5)]
        u = B(); T = mixs(P, 6); skin(u, [sec(q, 0, 40) for q in T], lambda j, i: 'green' if 60 < (i+.5)*9 < 120 and -4.4 < T[j][0] < 2.8 else 'steel'); [hoop(u, near_(T, y), .12, .07) for y in (-3.6, -.6, 2.3)]; at(t, u, 0, (2.95, 0, 0))
        pipe(t, [(2.3, -4.6, 3.4), (2.2, -4.9, 4.4), (1.5, -5.0, 4.6)], .18); flame(t, (1.3, -5.0, 3.6), .36, (0, -1, .3))
    both(b, side); slot(b, -1.4, 3.85, 0, load, 2.35); lampb(b, (0, -5.05, 2.7), (0, -1, 0))
    for s in (-1, 1): arm(b, [(s*2.7, 3.1, 4.9), (s*2.9, 4.5, 6.0), (s*2.3, 6.3, 5.0)], 90, load, 2*(s > 0), 1.05)
    return b


FAM = opt.get('fam', 'sal'); LOOKS = opt.get('looks', 'A,B,C').split(','); ITEMS = [f'{FAM}{l}{q}' for q in LOOKS for l in opt.get('st', 'wl')]
for i_ in ITEMS: CON[i_] = (lambda q, l: lambda: shade(part('m', globals()[f'{FAM}_{q.lower()}'](l))))(i_[-1], i_[3] == 'l'); RIG[i_] = lambda a, b, t: None
