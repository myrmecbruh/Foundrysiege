"""Second round for the picker, after the user's notes of Dec 26: Salamander "Option B but trike" (fam=sal), Pig "Tank treads but no face" (fam=pig). Three looks each.
Same units, pieces and stills as tier2.py: designs=tier2b.py extra=walker_look.py fam=sal looks=A,B,C st=l views= m= px=600 spp=16 dn=1.
No face means no pair of lamps, nozzles or holes side by side on the front or the back, and no snout."""
_t = open(os.path.join(ROOT, 'drone/scripts/tier2.py'), encoding='utf-8').read(); exec(compile(_t.split("FAM = opt.get('fam'")[0], 'tier2_head', 'exec'), globals())


# ==================== Salamander: a trike ====================
def bigwheel(b, x, y, r, w, s=1):       # a spoked wheel with a hub on its outer side
    t = B(); at(t, wheel3(r, w, 5), 0, (0, 0, 0)); at(t, wheel3(r*.37, w*.2, 6), 0, (w, 0, 0)); return put(b, t, 1, (x, y, r+.05), 180 if s < 0 else 0)


def fork(b, y, r, P, w=.98):       # two legs that hold a wheel between them
    for s in (-1, 1): horn(b, [(s*p[0], p[1], p[2]) for p in P]+[(s*w, y, r+.05)], (.36, .95), (.3, .6), 'steel', (1, 0, 0))
    return axle(b, -w-.08, w+.08, y, r+.05, .42)


def lamp1(b, P, r=.52, a=8, n=1): horn(b, P, (1.0, .8), (.9, .9), 'steel'); t = B(); n and eyes_n(t, (0, 0, 0), r, (0, 1, 0), n); q = P[-1]; return at(b, t, a, (0, q[1]+.15, q[2]), 'X')


def rear(b, y, r, w, x, z0=4.0):       # the driven pair: a gearbox between the wheels on two arms from the body
    zc = r+.05; b.lathe([(-x+w+.1, .42, 'gun'), (-1.35, .5, 'steel_e'), (-1.2, .85, 'steel_e'), (-.62, 1.0, 'steel'), (-.5, 1.12, 'steel_e'), (-.3, 1.12, 'green'), (.3, 1.12, 'steel_e'), (.5, 1.0, 'steel'), (1.2, .85, 'steel_e'), (1.35, .5, 'steel_e'), (x-w-.1, .42, 'gun')], ax='x', c=(0, y, zc), seg=40)
    for s in (-1, 1):
        bigwheel(b, s*x, y, r, w, s); fender(b, s*x, y, zc, r+.4, w*2.15, 15, 125); horn(b, [(s*.8, y+2.7, z0), (s*1.12, y+1.5, z0-.25), (s*1.0, y, zc)], (.42, .95), (.36, .8), 'steel', (1, 0, 0)); horn(b, [(s*1.0, y-.2, zc+.6), (s*1.5, y-.3, r*2+.1), (s*(x-.1), y-.35, zc+r+.3)], (.34, .3), (.3, .2), 'steel_e', (0, 1, 0))
        pipe(b, [(s*.95, y+.35, zc+.9), (s*1.35, y+1.2, zc+1.1), (s*1.1, y+2.5, z0+.1)], .13, 'black' if s > 0 else 'copper')
    return b


def sal_a(load):       # closest to B: the same slung body and front fork, with a pair of big wheels behind
    b = B(); r = 2.45; S0 = [(-2.6, 3.8, .5, .5, .5, 2.3), (-2.0, 3.8, .95, .95, .9, 2.6), (-.6, 3.65, 1.25, 1.35, 1.35, 3.0), (1.0, 3.55, 1.2, 1.3, 1.4, 3.0), (2.2, 3.7, .9, .95, 1.0, 2.6), (2.7, 3.8, .5, .6, .6, 2.3)]
    _, S = shell_(b, S0, (-1.7, 1.75)); [hoop(b, near_(S, y), .12, .08) for y in (-1.8, 1.8)]
    at(b, wheel3(r, .62, 5), 0, (0, 4.4, r+.05)); fork(b, 4.4, r, [(.75, 1.7, 4.2), (1.05, 3.0, 4.05)]); both(b, lambda t: at(t, wheel3(.9, .12, 6), 0, (.62, 4.4, r+.05)) and None); fender(b, 0, 4.4, r+.05, r+.42, 1.35, 60, 165)
    lamp1(b, [(0, 1.9, 4.6), (0, 2.6, 5.3), (0, 3.2, 5.45)]); rear(b, -4.0, r, .62, 2.55)
    for s in (-1, 1): flame(b, (s*.55, -3.4, 5.35), .36, (0, -1, .35)); pipe(b, [(s*1.1, .6, 3.0), (s*1.45, -.4, 2.8), (s*1.3, -1.7, 3.9), (s*.55, -3.0, 5.2)], .2, 'copper', .6)
    slot(b, -.1, 5.25, 0, load)
    for s in (-1, 1): arm(b, [(s*1.15, .9, 4.0), (s*2.3, 1.3, 5.0), (s*3.3, 1.6, 4.2)], 0, load, 0 if s > 0 else 2, .9)
    return b


def sal_b(load):       # turned round: two wheels in front to steer, one great driven wheel behind
    b = B(); r = 2.8; S0 = [(-1.9, 4.0, .55, .55, .55, 2.3), (-1.4, 3.9, 1.0, 1.0, .95, 2.6), (0, 3.65, 1.35, 1.3, 1.3, 3.0), (1.8, 3.4, 1.3, 1.2, 1.2, 3.0), (3.4, 3.05, 1.0, .9, .9, 2.6), (4.5, 2.8, .65, .6, .55, 2.4), (4.9, 2.7, .35, .35, .35, 2.2)]
    _, S = shell_(b, S0, (-1.1, 2.9)); [hoop(b, near_(S, y), .12, .08) for y in (-1.2, 2.95)]; hoop(b, near_(S, .9), .1, .05, 'gun')
    at(b, wheel3(r, .95, 5), 0, (0, -4.2, r+.05)); fork(b, -4.2, r, [(.9, -.9, 4.1), (1.4, -2.3, 4.0)], 1.35); both(b, lambda t: at(t, wheel3(1.0, .12, 6), 0, (.95, -4.2, r+.05)) and None); fender(b, 0, -4.2, r+.05, r+.45, 2.0, 15, 125)

    def side(t):
        at(t, wheel3(1.75, .58, 6), 0, (2.85, 3.2, 1.8)); fender(t, 2.85, 3.2, 1.8, 2.1, 1.25, 30, 155)
        for z in (2.45, 3.6): horn(t, [(1.0, 3.0+(z-3)*.3, z+.1), (1.6, 3.1, z), (2.25, 3.2, 1.55 if z < 3 else 2.4)], (.5, .26), (.4, .24), 'steel', (0, 1, 0))
        N = 9*14; sweep(t, [(1.25+.9*i/N+C_(i*math.tau/14)*.26, 2.55, 4.3-1.6*i/N+S1(i*math.tau/14)*.26) for i in range(N+1)], .065, 'copper_e', 7); t.rod((1.1, 2.55, 4.45), (2.25, 2.55, 2.5), .12, 'steel_e', 14)
        horn(t, [(1.35, -1.9, 4.6), (1.6, -3.4, 5.6), (1.62, -4.6, 6.35)], (.3, .3), (.3, .3), 'copper', (1, 0, 0)); flame(t, (1.62, -4.85, 6.5), .3, (0, -1, .55))
    both(b, side); lamp1(b, [(0, 3.3, 3.8), (0, 3.9, 4.2), (0, 4.4, 4.25)], .46); slot(b, .1, 5.2, 0, load)
    for s in (-1, 1): arm(b, [(s*1.2, 2.2, 4.5), (s*1.8, 4.2, 6.1), (s*1.75, 6.7, 4.9)], 90, load, 0 if s > 0 else 1, .88)
    return b


def sal_c(load):       # low and stretched: a long raked fork, a fat pair behind, the module slung between them
    b = B(); r = 2.5; S0 = [(-4.6, 3.0, .7, .6, .6, 2.6), (-4.1, 3.0, 1.15, .95, .95, 2.8), (-2.4, 2.9, 1.3, 1.1, 1.05, 3.0), (-.4, 2.8, 1.35, 1.15, 1.05, 3.0), (1.4, 3.1, 1.05, .95, .95, 2.8), (2.7, 3.7, .7, .7, .7, 2.5), (3.2, 3.95, .4, .4, .4, 2.3)]
    _, S = shell_(b, S0, (-3.6, 1.9)); [hoop(b, near_(S, y), .12, .08) for y in (-3.7, 2.0)]; hoop(b, near_(S, .7), .1, .05, 'gun')
    R = 1.9; y = 6.6; at(b, wheel3(R, .5, 5), 0, (0, y, R+.05)); both(b, lambda t: at(t, wheel3(.7, .1, 6), 0, (.5, y, R+.05)) and None); axle(b, -.92, .92, y, R+.05, .36); fender(b, 0, y, R+.05, R+.36, 1.1, 55, 160)
    for s in (-1, 1): horn(b, [(s*.62, 2.5, 5.0), (s*.78, 4.4, 3.7), (s*.82, y, R+.05)], (.36, .42), (.32, .4), 'steel_e', (1, 0, 0))
    horn(b, [(-.95, 2.5, 5.0), (0, 2.45, 5.1), (.95, 2.5, 5.0)], (.5, .4), (.5, .4), 'steel', (0, 1, 0)); horn(b, [(-.98, 3.7, 4.2), (0, 3.6, 4.35), (.98, 3.7, 4.2)], (.45, .35), (.45, .35), 'steel', (0, 1, 0)); lamp1(b, [(0, 2.6, 4.4), (0, 3.2, 4.9), (0, 3.45, 4.95)], .01, 8, 0); b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.9, 3.2, 5.35), (1.25, 3.3, 5.5), (.5, 3.2, 4.45), (.85, 3.9, 5.3), (1.15, 3.8, 5.4), (.45, 3.9, 4.55))], 'steel', .1); [eye_o(b, (s*.62, 3.92, 4.98), (s*.12, 1, .05), .58, .3, s*32) for s in (-1, 1)]

    def side(t):
        q = B(); at(q, wheel3(r, .95, 5), 0, (0, 0, 0)); at(q, wheel3(.95, .2, 6), 0, (.95, 0, 0)); put(t, q, 1, (2.95, -3.0, r+.05)); axle(t, .9, 2.1, -3.0, r+.05, .75); fender(t, 2.95, -3.0, r+.05, r+.4, 1.95, 25, 150)
        for k in range(2): pipe(t, [(1.1, .9-k*.7, 3.2), (1.75, .7-k*.7, 3.0-k*.45), (1.75, -.2, 2.4-k*.45), (1.4, -2.0, 1.35-k*.3), (1.4, -4.6, 1.35-k*.3)], .19, 'copper', .5); flame(t, (1.4, -5.3, 1.35-k*.62), .27, (0, -1, .12))
    both(b, side); slot(b, -2.4, 4.2, 0, load)
    for s in (-1, 1): arm(b, [(s*1.1, 1.0, 3.8), (s*2.2, 1.7, 5.1), (s*2.75, 3.0, 4.35)], 45, load, 1 if s > 0 else 2, .88)
    return b


# ==================== Pig: on treads, without a face ====================
def loop(C, n):       # a band pulled tight round the circles (y, z, r): n places (y, z) at even steps
    P = sorted({(round(y+C_(a*D2R*4)*r, 4), round(z+S1(a*D2R*4)*r, 4)) for y, z, r in C for a in range(90)}); X = lambda o, a, c: (a[0]-o[0])*(c[1]-o[1])-(a[1]-o[1])*(c[0]-o[0])

    def half(Q):
        O = []
        for p in Q:
            while len(O) > 1 and X(O[-2], O[-1], p) <= 0: O.pop()
            O.append(p)
        return O[:-1]
    H = half(P)+half(P[::-1]); E = [(H[i], H[(i+1) % len(H)]) for i in range(len(H))]; L = [math.dist(*e) for e in E]; T = sum(L); O = []
    for k in range(n):
        d = T*k/n; i = 0
        while d > L[i]: d -= L[i]; i += 1
        (a, c), (e, f) = E[i]; q = d/L[i]; O.append((a+(e-a)*q, c+(f-c)*q))
    return O, H


def tread(b, x, C, w, n, rollers=()):       # a tread of any outline: links, a solid side frame, wheels at its corners and rollers below
    O, H = loop(C, n)
    for i, (y, z) in enumerate(O):       # the band runs anticlockwise, seen from +x
        p, q = O[i-1], O[(i+1) % n]; ty, tz = q[0]-p[0], q[1]-p[1]; a = math.degrees(math.atan2(-tz, -ty)); t = B(); t.hull([(s*w, u, h) for s in (-1, 1) for u in (-.23, .23) for h in (-.02, .12)], 'gun', .04); t.hull([(s*x_, u, h) for s in (-1, 1) for x_, u, h in ((w*.96, -.12, .1), (w*.96, .12, .1), (w*.9, -.06, .25), (w*.9, .06, .25))], 'black', .02); at(b, t, a, (x, y, z), 'X')
    cy = sum(p[0] for p in H)/len(H); cz = sum(p[1] for p in H)/len(H); I = lambda k: [(cy+(p[0]-cy)*(1-k/abs(max(1, math.hypot(p[0]-cy, p[1]-cz)))), cz+(p[1]-cz)*(1-k/max(1, math.hypot(p[0]-cy, p[1]-cz)))) for p in H]
    skin(b, [[(x+u, *p) for p in I(k)] for u, k in ((-w*.8, .5), (-w*.8, .16), (w*.55, .16), (w*.7, .24), (w*.7, .42), (w*.55, .5))], 'steel')
    for y, z, r in C: b.lathe([(-w*.8, r*.5, 'steel_e'), (-w*.78, r*.9, 'steel'), (w*.82, r*.9, 'steel_e'), (w*.86, r*.62, 'steel'), (w*.98, r*.5, 'green'), (w*1.12, r*.3, 'green_e'), (w*1.14, r*.1, 'gun')], ax='x', c=(x, y, z), seg=36)
    for y, z, r in rollers: b.lathe([(-w*.7, .2, 'gun'), (-w*.68, r, 'steel_e'), (w*.86, r, 'steel'), (w*.92, r*.6, 'steel_e'), (w*.95, r*.25, 'gun')], ax='x', c=(x, y, z), seg=28)
    return b


def studs(b, P, d, r=.16):       # round-headed rivets, all facing d
    for p in P: t = B(); t.lathe([(-.05, r, 'steel_e'), (.06, r*.95, 'steel_e'), (.13, r*.6, 'steel'), (.15, .02, 'steel')], ax='z', seg=16); bmesh.ops.transform(t.bm, matrix=Mx.Translation(p) @ V(d).to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); b.add(t.bm)
    return b


def hitch(b, y, z, s=1):       # a tow shackle in the middle, the only thing on the plate
    for x in (-.42, .42): horn(b, [(x, y-s*.35, z), (x, y+s*.1, z), (x, y+s*.5, z-.02)], (.24, .8), (.24, .5), 'steel_e')
    return b.lathe([(-.66, .1, 'gun'), (-.62, .19, 'copper_e'), (.62, .19, 'copper_e'), (.66, .1, 'gun')], ax='x', c=(0, y+s*.42, z-.02), seg=20)


def stack(b, x, y, z, h=1.6): b.lathe([(z-.2, .5, 'gun'), (z, .52, 'steel_e'), (z+.2, .36, 'steel'), (z+h*.75, .36, 'steel_e'), (z+h*.78, .46, 'copper_e'), (z+h, .5, 'copper'), (z+h, .36, 'black'), (z+h*.5, .3, 'black')], ax='z', c=(x, y, 0), seg=28); return b


def mast(b, x, y, z): b.lathe([(z-.1, .3, 'gun'), (z+.1, .34, 'steel_e'), (z+.3, .26, 'steel_e'), (z+.32, .22, 'eye'), (z+.72, .2, 'eye'), (z+.8, .26, 'steel_e'), (z+.95, .1, 'steel_e')], ax='z', c=(x, y, 0), seg=24); return b


def pig_a(load):       # the ingot again: one cast block, its nose a plain sloped plate
    b = B(); e = 7; S0 = [(-4.7, 3.6, 2.0, 1.2, 1.3, e), (-4.35, 3.6, 2.4, 1.65, 1.5, e), (-1, 3.6, 2.5, 1.75, 1.6, e), (2.0, 3.6, 2.5, 1.75, 1.6, e), (3.0, 3.4, 2.45, 1.5, 1.45, e), (4.6, 2.75, 2.3, .75, .95, e), (5.35, 2.4, 2.1, .32, .65, e), (5.5, 2.35, 1.95, .15, .45, e)]
    _, S = shell_(b, S0, (-3.6, 1.6)); [hoop(b, near_(S, y), .16, .1) for y in (-3.7, 1.75)]; hoop(b, near_(S, -.9), .1, .05, 'gun'); hitch(b, 5.55, 2.2); hitch(b, -4.75, 3.0, -1)
    def side(t):
        track(t, 3.55, -3.5, 3.3, 1.45, 1.0, 38); horn(t, [(3.55, 4.9, 2.4), (3.55, 4.0, 3.45), (3.55, 0, 3.6), (3.55, -4.2, 3.45), (3.55, -5.1, 2.4)], (2.1, .2), (2.1, .2), 'green'); axle(t, 2.0, 2.8, 1.9, 2.2, .5); axle(t, 2.0, 2.8, -1.9, 2.2, .5)
        studs(t, [(2.0, 3.2+k*.62, 4.93-k*.52) for k in range(4)], (0, .55, .85))
    both(b, side); slot(b, -.9, 5.55, 0, load, 2.7); stack(b, 1.85, -4.15, 5.0, 1.7); mast(b, -1.9, -4.15, 5.05)
    for s in (-1, 1): b.lathe([(4.5, .85, 'steel_e'), (4.75, .92, 'steel'), (5.1, .8, 'steel_e'), (5.15, .5, 'gun')], ax='z', c=(s*1.65, 2.75, 0), seg=28); arm(b, [(s*1.65, 2.75, 5.35), (s*2.3, 4.4, 6.7), (s*2.2, 6.7, 5.1)], 90, load, 1+(s > 0), 1.1)
    return b


def pig_b(load):       # a riveted boiler lying on wide treads, both ends plain domes
    b = B(); z = 3.95; S0 = [(-4.75, z, .5, .5, .5, 2), (-4.6, z, 1.2, 1.2, 1.2, 2), (-4.15, z, 1.95, 1.95, 1.8, 2), (-3.4, z, 2.35, 2.35, 2.1, 2), (0, z, 2.45, 2.45, 2.2, 2), (3.4, z, 2.35, 2.35, 2.1, 2), (4.15, z, 1.95, 1.95, 1.8, 2), (4.6, z, 1.2, 1.2, 1.2, 2), (4.75, z, .5, .5, .5, 2)]
    _, S = shell_(b, S0, (-3.1, 3.1)); [hoop(b, near_(S, y), .2, .12) for y in (-3.3, 3.3)]; [hoop(b, near_(S, y), .14, .08) for y in (-1.1, 1.1)]
    for q in (-1, 1): studs(b, [(C_(k*D2R*30+.26)*2.05, q*4.02, z+S1(k*D2R*30+.26)*(2.05 if S1(k*D2R*30+.26) > 0 else 1.9)) for k in range(12)], (0, q, 0), .17)
    for q in (-1, 1): horn(b, [(0, q*4.0, z+2.15), (0, q*4.7, z+1.1), (0, q*4.86, z), (0, q*4.7, z-1.1), (0, q*4.1, z-1.9)], (.7, .16), (.7, .16), 'steel_e'); hitch(b, q*4.75, 2.35, q)

    def side(t):
        tread(t, 3.6, [(-3.6, 1.7, 1.5), (3.6, 1.7, 1.5)], 1.05, 42, [(y, .92, .62) for y in (-2.1, -.7, .7, 2.1)]); horn(t, [(3.6, 5.2, 2.2), (3.6, 4.3, 3.35), (3.6, 0, 3.6), (3.6, -4.3, 3.35), (3.6, -5.2, 2.2)], (2.2, .2), (2.2, .2), 'green')
        for y in (-2.4, 2.4): horn(t, [(1.6, y, 2.4), (2.3, y, 2.0), (2.9, y, 1.7)], (.9, .8), (.8, .7), 'steel', (0, 1, 0))
        pipe(t, [(1.7, 2.3, 5.75), (2.35, 1.9, 5.1), (2.55, 0, 4.7), (2.35, -1.9, 5.1), (1.7, -2.3, 5.75)], .15)
    both(b, side); slot(b, -.2, 6.75, 0, load, 2.7); stack(b, 0, -3.75, 6.0, 1.9); mast(b, 0, 3.35, 6.45)
    for s in (-1, 1): arm(b, [(s*1.75, 2.6, 5.6), (s*2.8, 4.3, 6.4), (s*2.4, 6.4, 5.0)], 90, load, s > 0, 1.1)
    return b


def pig_c(load):       # treads as high as the drone itself, running right round it; the module sits down between them
    b = B(); S0 = [(-4.9, 2.7, 1.7, .5, .6, 5), (-4.5, 2.8, 2.1, 1.0, 1.1, 5), (-2, 2.8, 2.2, 1.15, 1.2, 5), (2.2, 2.8, 2.2, 1.15, 1.2, 5), (3.2, 2.75, 2.15, 1.0, 1.05, 5), (4.4, 2.4, 1.95, .5, .6, 5), (4.8, 2.3, 1.7, .2, .35, 5)]
    _, S = shell_(b, S0, (-9, -8)); [hoop(b, near_(S, y), .14, .08) for y in (-4.0, 3.0)]; hitch(b, 4.85, 2.2); hitch(b, -4.95, 2.6, -1)

    def side(t):
        C = [(4.3, 4.1, .95), (2.5, 1.25, 1.0), (-3.3, 1.25, 1.0), (-4.8, 2.9, 1.0), (-3.2, 4.6, .7)]
        tread(t, 3.35, C, 1.05, 48, [(y, .95, .6) for y in (-2.0, -.65, .75)]); horn(t, [(4.16, 2.7, 3.9), (4.2, 1.0, 3.75), (4.2, -1.6, 3.55), (4.16, -3.2, 3.3)], (.22, 1.0), (.2, .8), 'green', (1, 0, 0)); studs(t, [(4.3, y, 3.72-(1-y)*.06) for y in (2.2, .4, -1.2, -2.8)], (1, 0, 0), .15)
        horn(t, [(2.1, 3.0, 3.1), (2.25, 1.0, 4.0), (2.25, -2.0, 4.1), (2.1, -4.2, 3.2)], (.3, .9), (.3, .9), 'steel_e', (1, 0, 0))
    both(b, side); slot(b, -.9, 4.15, 0, load, 2.2); stack(b, .95, -4.0, 3.9, 2.1); mast(b, -1.1, -4.0, 3.9)
    for s in (-1, 1): b.lathe([(3.5, .85, 'steel_e'), (3.8, .92, 'steel'), (4.3, .75, 'steel_e'), (4.4, .5, 'gun')], ax='z', c=(s*1.2, 2.55, 0), seg=28); arm(b, [(s*1.2, 2.55, 4.7), (s*1.7, 4.4, 6.5), (s*1.75, 6.9, 5.0)], 90, load, 2*(s > 0), 1.05)
    return b


FAM = opt.get('fam', 'sal'); LOOKS = opt.get('looks', 'A,B,C').split(','); ITEMS = [f'{FAM}2{l}{q}' for q in LOOKS for l in opt.get('st', 'l')]
for i_ in ITEMS: CON[i_] = (lambda q, l: lambda: shade(part('m', globals()[f'{FAM}_{q.lower()}'](l))))(i_[-1], i_[4] == 'l'); RIG[i_] = lambda a, b, t: None
