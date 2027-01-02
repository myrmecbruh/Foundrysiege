"""New looks for the Ram, the tier 3 fighter (user, Jan 2: "I want to redesign ram"). It keeps its numbers: 15 m/s, so treads (strict ladder), four shutter claws, a medium and a small deck, three eyes for tier 3.
Decimetres, x right, y forward, z up, ground at 0. Stills: designs=ram2.py extra=walker_look.py looks=A,B,C,D,E,F st=wl views= m= px=600 spp=16 dn=1 set=battletech_chosen_set.blend."""
_q = open(os.path.join(ROOT, 'drone/scripts/ladder.py'), encoding='utf-8').read(); exec(compile(_q.split("\nFAMS = opt.get('fam'")[0], 'ladder_head', 'exec'), globals())


def decks(b, y, z, y2, z2, load): deck(b, y, z, MD, 'gunA' if load else None); deck(b, y2, z2, SM, 'cell' if load else None)


def ports(b, F, R, load):       # the front and the rear pair of claws: place, direction, size, for the right side
    for j, (p, d, w) in enumerate((F, R)): [port(b, (s*p[0], *p[1:]), (s*d[0], *d[1:]), w, j*2+(s > 0), load) for s in (-1, 1)]


def track(t, x, C, w=.9, n=40, rol=(), rr=(.7, .46)):       # a tread whose wheels are closed on the inside too
    tread(t, x, C, w, n, [(y, *rr) for y in rol]); [t.lathe([(-w*1.02, .05, 'steel'), (-w*1.0, q*.3, 'steel'), (-w*.86, q*.45, 'steel'), (-w*.82, q*.82, 'steel'), (-w*.55, q*.86, 'steel')], ax='x', c=(x, y, z), seg=28) for y, z, q in C]; return t


def rhorn(b, P, W, rib=1):       # a horn that grows out of the head: a smooth taper with growth rings
    P = [V(p) for p in P]; f, L, _ = path(P); D = [f(L*q/60) for q in range(61)]; horn(b, [tuple(p) for p in P], (W, W*1.05), (W*.16, W*.16), 'steel_e', (0, 1, 0), 20, 2.5, 5)
    for q in range(6, 46, 5) if rib else ():
        p, d = D[q][0], D[q][1]; w = W*.5*(1-.84*q/60)+.045; t = B(); t.lathe([(-.1, w*.9, 'steel'), (-.05, w*1.1, 'steel'), (.05, w*1.1, 'steel'), (.1, w*.9, 'steel')], ax='z', seg=24); bmesh.ops.transform(t.bm, matrix=Mx.Translation(p) @ V(d).to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); b.add(t.bm)
    return b


def eyebar(b, c, w, h, d=(0, 1, 0), roll=0):       # a slit eye: the round eye's socket drawn out to half width w, half height h
    X = Mx.Translation(c) @ V(d).to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Mx.Rotation(math.radians(roll), 4, 'Z'); L = w-h; M = ['gun', 'steel_e', 'steel', 'steel_e', 'black', 'black', 'eye', 'eye', 'eye']
    skin(b, [[X @ V(((L*min(1, k*1.05) if k > .2 else L*.8)*(1 if math.cos(a) >= 0 else -1)+h*k*math.cos(a), h*k*math.sin(a), z)) for a in [q*math.pi/12-math.pi/2+1e-4 for q in range(13)]+[q*math.pi/12+math.pi/2+1e-4 for q in range(13)]] for z, k in ((-.35, 1.1), (-.1, 1.45), (.16, 1.45), (.3, 1.25), (.22, 1.05), (.05, .98), (.05, .62), (.13, .4), (.14, .05))], lambda j, i: M[j]); return b


def ram2_a(load):       # the bighorn: all shoulders and horns in front on two tall treads, a narrow tail on one twin tread
    b = B(); S = cast(b, [(-7.0, 4.1, 1.0, .7, .7, 4), (-6.4, 4.1, 1.6, 1.15, 1.0, 5), (-3, 4.2, 1.75, 1.4, 1.1, 5), (1.4, 4.4, 2.6, 1.85, 1.7, 4.5), (3.3, 4.5, 2.6, 1.8, 1.8, 4), (4.6, 4.3, 2.1, 1.45, 1.6, 3.6), (5.1, 4.2, 1.6, 1.1, 1.2, 3)], 5, (-9, -8), (-6.2, -3.3, 2.7))
    H = mixs([(4.7, 4.1, 1.3, 1.2, 1.2, 3.4), (5.3, 4.1, 1.95, 1.65, 1.6, 4), (6.7, 3.95, 2.05, 1.7, 1.75, 4), (7.9, 3.4, 1.7, 1.15, 1.5, 3.6), (8.5, 3.05, 1.1, .65, .95, 3)], 6); skin(b, [sec(q) for q in H], lambda j, i: 'green' if 55 < (i+.5)*9 < 125 and H[j][0] < 7.4 else 'steel'); hoop(b, near_(H, 5.4), .16, .1); horn(b, [(-1.9, 7.1, 4.5), (0, 7.55, 4.75), (1.9, 7.1, 4.5)], (.75, .6), (.75, .6), 'steel_e', (0, 1, 0)); [eyebar(b, (x, y, 3.72), .4, .22, (x*.45, 1, .3), x*14) for x, y in ((-1.1, 8.33), (0, 8.6), (1.1, 8.33))]

    def side(t):
        rhorn(t, [(1.2, 6.1, 5.0), (2.5, 5.9, 6.2), (3.9, 5.5, 5.7), (4.45, 5.9, 4.3), (4.2, 7.3, 3.4), (4.0, 8.6, 3.9), (4.15, 9.0, 4.7)], 1.55); track(t, 3.85, [(1.3, 4.3, .8), (3.9, 1.15, 1.02), (-1.7, 1.15, 1.02)], .95, 38, (.1, 2.1)); axle(t, 1.9, 3.1, 1.3, 4.3, .75); horn(t, [(3.85, 3.3, 3.5), (3.85, 2.2, 5.0), (3.85, 1.3, 5.42), (3.85, .3, 5.0), (3.85, -1.0, 3.6)], (2.05, .22), (2.05, .22), 'green'); studs(t, [(4.5, 1.9, 5.42)], (0, .3, 1), .15)
        track(t, .88, [(-5.1, 2.15, .6), (-3.5, 1.0, .88), (-6.7, 1.0, .88)], .78, 26, (-5.1,), (.55, .42)); horn(t, [(1.5, -3.9, 3.9), (1.95, -4.4, 3.1), (1.9, -5.1, 2.15)], (1.2, .4), (.8, .35), 'steel', (0, 1, 0)); joint_(t, (1.85, -5.1, 2.15), .5, .3)
    both(b, side); ports(b, ((1.9, 2.9, 5.75), (.62, .3, .72), .8), ((1.15, -6.0, 5.05), (.5, -.35, .8), .74), load); decks(b, -.75, 6.5, -4.8, 5.75, load); return b


def ram2_b(load):       # the wedge: one flat arrowhead, a point in front and its full width at the back, the treads under its skirts
    b = B(); b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((3.1, 4.9, 2.75), (3.0, 4.9, 3.5), (5.0, -6.9, 2.75), (4.95, -6.9, 3.5), (3.0, 2.3, 5.55), (3.5, -6.5, 5.55))], 'steel', .22, 'steel_e', ins=.35, dep=-.04, minA=500)
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((2.55, 4.7, .9), (2.55, -6.6, 1.1), (2.55, 4.7, 2.9), (2.55, -6.6, 2.9))], 'gun', .1); b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((3.05, 4.85, 3.5), (3.1, 4.85, 1.0), (.25, 9.3, 1.0), (.2, 9.3, 1.35), (1.2, 4.9, 3.95))], 'steel', .12)
    for s in (-1, 1):
        b.hull([(s*x, y, z) for x, y, z in ((3.45, 4.5, 1.25), (3.45, 4.5, 1.75), (2.7, 4.6, 1.3), (2.7, 4.6, 1.8), (0, 9.75, .95), (0, 9.75, 1.25), (0, 9.1, 1.0), (0, 9.1, 1.5))], 'steel_e', .05)
        b.hull([(s*x, y, z+k) for k in (-.05, .09) for x, y, z in ((3.45, 1.9, 5.12), (4.72, -6.6, 3.72), (3.72, -6.35, 5.3))], 'green', .06); studs(b, [(s*4.3, -5.9, 4.5), (s*3.75, -.4, 4.75)], (s*.8, 0, .6), .16)
    for y, w in ((8.0, .45), (7.1, .8), (6.2, 1.15)): eyebar(b, (0, y, 1.35+(9.3-y)*.595), w, .2, (0, .51, .86))

    def side(t): track(t, 3.6, [(3.6, 1.15, 1.0), (-5.9, 1.15, 1.0)], .88, 36, (-4.0, -2.1, -.2, 1.7)); [axle(t, 2.3, 2.9, y, 1.9, .55) for y in (-4.4, 1.6)]
    both(b, side); ports(b, ((1.65, 3.6, 4.53), (0, .62, .78), .78), ((2.35, -6.72, 4.5), (0, -.98, .2), .78), load); decks(b, -.6, 5.75, -4.75, 5.75, load); return b


def ram2_c(load):       # the fork: two long treads reach ahead of the body like prongs, each ends in a tusk, a jaw between them
    b = B(); S = cast(b, [(-7.2, 3.9, 1.2, .8, .9, 4), (-6.6, 3.9, 2.0, 1.4, 1.3, 5), (-3, 4.0, 2.5, 1.6, 1.5, 5), (1.0, 4.0, 2.5, 1.6, 1.5, 5), (2.5, 3.9, 2.1, 1.35, 1.3, 4), (3.0, 3.8, 1.5, .9, .9, 3.4)], 5, (-9, -8), (-6.4, -3.2, 1.2))
    for z in (2.0, 3.3): horn(b, [(-2.9, 4.6, z), (-1.5, 3.3, z), (0, 2.85, z), (1.5, 3.3, z), (2.9, 4.6, z)], (.7, .55), (.7, .55), 'steel_e', (0, 0, 1))
    for x in (-1.9, -.65, .65, 1.9): b.hull([(x+k*w, y+(abs(x)*.42), z) for k in (-1, 1) for w, y, z in ((.3, 2.75, 1.7), (.3, 2.75, 3.6), (.12, 3.75, 2.2), (.12, 3.75, 3.1))], 'steel', .06)
    eye_(b, (0, 3.0, 4.35), .46, (0, 1, .25))

    def side(t):
        track(t, 3.85, [(6.3, 1.9, .75), (5.2, 1.1, .98), (-5.3, 1.1, .98), (-6.5, 2.1, .85)], .95, 46, (-4.0, -2.3, -.6, 1.1, 2.8)); [axle(t, 2.1, 2.9, y, 2.4, .6) for y in (-4.6, .2)]
        t.hull([(3.85+k*x, y, z) for k in (-1, 1) for x, y, z in ((1.0, -7.2, 3.3), (.7, -7.0, 4.2), (1.0, 5.6, 3.05), (.75, 4.9, 4.0), (1.0, -1, 3.3))], 'steel', .16, 'green', ins=.3, dep=-.05, minA=5); rhorn(t, [(3.85, 5.0, 3.45), (3.85, 6.8, 3.5), (3.75, 8.6, 3.75), (3.55, 10.0, 4.7)], 1.5, 0); t.lathe([(-.2, .7, 'steel'), (-.15, .88, 'steel_e'), (.15, .88, 'steel_e'), (.2, .7, 'steel')], ax='y', c=(3.85, 5.65, 3.48), seg=30); eye_(t, (3.85, 4.75, 4.15), .36, (0, .75, .65)); t.hull([(3.85+k*x, y, z) for k in (-1, 1) for x, y, z in ((.7, 4.1, 3.8), (.7, 4.9, 3.9), (.55, 4.1, 4.75), (.5, 4.55, 4.7))], 'steel', .1)
        horn(t, [(1.9, -1.0, 4.3), (2.7, -1.0, 4.1), (3.3, -1.0, 3.8)], (2.2, .7), (1.8, .6), 'steel', (0, 1, 0))
    both(b, side); ports(b, ((1.55, 2.3, 4.85), (.3, .5, .81), .74), ((1.25, -6.55, 4.8), (.35, -.8, .5), .78), load); decks(b, -1.35, 6.0, -5.45, 5.85, load); return b


def ram2_d(load):       # the rhino beetle: a domed shell on four small tread feet, a forked horn that lifts and throws
    b = B(); S = cast(b, [(-7.2, 4.0, 1.2, .8, .7, 2.6), (-6.3, 4.1, 2.5, 1.8, 1.2, 3), (-3, 4.2, 3.3, 2.0, 1.6, 3.2), (.6, 4.2, 3.4, 2.05, 1.6, 3.2), (2.9, 4.1, 2.9, 1.8, 1.5, 3), (3.5, 4.0, 2.3, 1.4, 1.2, 2.8)], 3, (-5.6, .2), (-5.8, .6))
    H = mixs([(3.0, 3.9, 1.6, 1.2, 1.1, 2.8), (3.7, 3.9, 2.5, 1.55, 1.35, 3), (5.3, 3.7, 2.2, 1.35, 1.3, 3), (6.5, 3.3, 1.4, .85, .95, 2.8), (6.9, 3.15, .8, .45, .55, 2.5)], 6); skin(b, [sec(q) for q in H], 'steel'); hoop(b, near_(H, 3.9), .14, .09)
    horn(b, [(0, 4.0, 4.9), (0, 5.6, 5.6), (0, 7.7, 5.9), (0, 9.6, 7.3)], (2.1, 1.5), (1.0, .85), 'steel_e', (1, 0, 0), 20, 2.6, 5); [horn(b, [(s*.1, 9.0, 6.7), (s*.95, 10.0, 7.5), (s*1.0, 10.4, 8.9)], (.85, .9), (.16, .16), 'steel_e', (1, 0, 0), 16, 2.6) for s in (-1, 1)]; horn(b, [(0, 5.2, 6.15), (0, 6.8, 6.5), (0, 8.2, 6.85)], (.9, .2), (.5, .16), 'green', (1, 0, 0))
    for s in (-1, 1): joint_(b, (s*1.5, 5.9, 2.9), .6, .5); horn(b, [(s*1.5, 5.9, 2.9), (s*2.6, 7.6, 2.6), (s*2.2, 9.3, 2.6), (s*.9, 10.1, 2.9)], (1.0, 1.0), (.22, .26), 'steel_e', (0, 0, 1), 16, 2.8)
    eye_(b, (0, 6.85, 3.3), .56, (0, 1, .12)); [eye_(b, (s*1.18, 6.72, 3.6), .3, (s*.55, 1, .2)) for s in (-1, 1)]

    def side(t):
        for q, y in ((1, 2.9), (-1, -4.4)):
            track(t, 4.1, [(y, 2.75, .62), (y+1.75, .85, .75), (y-1.75, .85, .75)], .75, 24, (y,), (.6, .38)); axle(t, 2.9, 3.5, y, 2.7, .6); horn(t, [(2.2, y-q*.9, 3.5), (3.1, y-q*.4, 3.5), (3.6, y, 2.75)], (1.3, .9), (.9, .7), 'steel', (0, 1, 0)); horn(t, [(4.1, y+1.5, 2.4), (4.1, y+.7, 3.45), (4.1, y-.7, 3.45), (4.1, y-1.5, 2.4)], (1.7, .2), (1.7, .2), 'green')
    both(b, side); ports(b, ((2.35, 2.5, 5.35), (.62, .35, .7), .78), ((1.9, -6.1, 4.9), (.5, -.6, .62), .78), load); decks(b, -.35, 6.75, -4.4, 6.35, load); return b


def ram2_e(load):       # the shield bearer: one broad twin tread runs right round its middle, saddle pods on both sides push a curved shield
    b = B()
    R = []; Z = [(6.5, 6.4, 2.9), (6.9, 6.2, 3.7), (7.15, 5.4, 4.35), (7.0, 4.0, 4.7), (7.1, 2.4, 4.7), (7.6, 1.2, 4.6), (8.1, .55, 4.4)]
    for y, z, w in mixs(Z, 5): R.append([(x*w, y-abs(x)**2.4*1.7+o, z) for x, o in [(k/10-1, 0) for k in range(21)]+[(1-k/10, -.5) for k in range(21)]])
    N = len(R); skin(b, R, lambda j, i: 'steel' if i < 20 else 'gun'); G = [[(x*w, y-abs(x)**2.4*1.7+d, z) for x, d in [(k/10*.36-.18*2, .09) for k in range(21)]+[(.36-k/10*.36, -.1) for k in range(21)]] for y, z, w in mixs(Z, 5)[4:21]]; skin(b, G, 'green')
    for x in (-.88, -.53, -.18, .18, .53, .88): y = 8.1-abs(x)**2.4*1.7; b.hull([(x*4.4+k*q, y+v, z) for k in (-1, 1) for v, z, q in ((-.75, 1.5, .42), (-.5, 1.6, .42), (.05, .9, .42), (-.35, .45, .42), (.95, .3, .2), (.9, .42, .2))], 'steel_e', .05)
    studs(b, [(s*x, 7.05-(x/4.6)**2.4*1.7, z) for s in (-1, 1) for x in (2.2, 3.7) for z in (2.4, 4.9)], (0, 1, 0), .18); [eye_(b, (0, y, z), .36, (0, 1, .02)) for y, z in ((7.12, 5.35), (7.02, 4.0), (7.2, 2.7))]
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((2.9, 2.3, 5.5), (2.7, 2.1, 5.85), (2.9, -6.8, 5.5), (2.7, -6.6, 5.85))], 'steel', .1)

    def side(t):
        track(t, 1.42, [(2.7, 3.9, 1.0), (3.5, 1.35, 1.15), (-5.9, 1.35, 1.15), (-6.3, 3.9, 1.0)], 1.34, 56, (-3.9, -1.9, .1, 1.8), (.8, .55))
        t.hull([(x, y, z) for x, y, z in ((3.0, 2.0, 1.7), (3.0, 2.6, 2.6), (3.0, 1.0, 5.0), (4.6, 1.8, 1.9), (4.7, 2.3, 2.6), (4.5, .9, 4.7), (3.0, -5.6, 1.7), (3.0, -6.2, 2.6), (3.0, -4.6, 5.0), (4.6, -5.4, 1.9), (4.7, -5.9, 2.6), (4.5, -4.5, 4.7))], 'steel', .2, 'green', ins=.35, dep=-.05, minA=9)
        for y in (-.3, -3.4): t.hull([(x, y+k*q, z) for k in (-1, 1) for x, z, q in ((2.85, 4.6, .8), (3.5, 4.7, .8), (2.85, 5.75, .6), (3.05, 5.75, .6))], 'steel_e', .08)
        for z0, z1 in ((3.1, 4.6), (2.2, 2.0)): p, q = V((3.75, 1.7, z0)), V((3.2, 5.35, z1)); t.rod(p, p.lerp(q, .62), .5, 'steel', 22); t.rod(p.lerp(q, .5), q, .28, 'copper_e', 18); joint_(t, tuple(q), .45, .5)
    both(b, side); ports(b, ((3.8, 1.66, 3.85), (.05, .83, .55), .7), ((3.8, -5.25, 3.85), (.05, -.83, .55), .7), load); decks(b, -.6, 6.05, -4.75, 6.05, load); return b


def ram2_f(load):       # the roller: a round armoured dome with a ring of blunt spikes, it hits the same from every side
    b = B(); b.lathe([(2.1, .1, 'gun'), (2.1, 4.9, 'gun'), (2.3, 5.2, 'steel_e'), (2.5, 5.55, 'steel_e'), (3.3, 5.55, 'steel'), (3.5, 5.25, 'gun'), (3.55, 5.1, 'steel'), (4.3, 4.95, 'steel'), (5.0, 4.55, 'steel'), (5.5, 3.9, 'steel_e'), (5.6, 3.7, 'steel'), (5.65, .1, 'steel')], ax='z', seg=72)
    for k in range(18):
        a = math.radians(k*20+10); c, s_ = math.cos(a), math.sin(a); b.hull([(c*r-s_*u*w, s_*r+c*u*w, z) for u in (-1, 1) for r, w, z in ((5.45, .62, 2.45), (5.45, .62, 3.35), (6.25, .2, 2.75), (6.25, .2, 3.05))], 'steel_e', .05)
    for a in (-90, 0, 180):
        for q in ((-9, 9),) if a else ((-9, 9),): G = [[(r*math.cos(math.radians(a+d))*k, r*math.sin(math.radians(a+d))*k, z) for d in [q[0]+e*(q[1]-q[0])/8 for e in range(9)]] for z, r, k in ((3.65, 5.12, 1.012), (4.3, 4.95, 1.014), (4.95, 4.6, 1.014), (5.4, 4.05, 1.014))]; skin(b, [g+[tuple(c*.97 for c in p) for p in g[::-1]] for g in G], 'green')
    for a in (-30, 0, 30): q = math.radians(a); d = (math.sin(q), math.cos(q), .22); b.hull([(math.sin(q)*r+math.cos(q)*u*w, math.cos(q)*r-math.sin(q)*u*w, z) for u in (-1, 1) for r, w, z in ((4.6, 1.0, 3.6), (5.15, .95, 3.65), (5.1, .95, 4.75), (4.2, .9, 5.1), (5.45, .75, 4.95))], 'steel', .12); eye_(b, (math.sin(q)*5.18, math.cos(q)*5.18, 4.2), .42, d)

    def side(t): track(t, 3.0, [(4.2, 1.6, .7), (3.2, 1.05, .93), (-3.2, 1.05, .93), (-4.2, 1.6, .7)], .95, 34, (-1.9, -.6, .7, 2.0), (.6, .45))
    both(b, side); ports(b, ((4.15, 2.15, 4.72), (.74, .38, .55), .74), ((4.15, -2.15, 4.72), (.74, -.38, .55), .74), load); decks(b, 1.75, 5.85, -2.4, 5.85, load); return b


LOOKS = opt.get('looks', 'A,B,C,D,E,F').split(','); ITEMS = [f'ram{l}{q}' for q in LOOKS for l in opt.get('st', 'l')]
for i_ in ITEMS: CON[i_] = (lambda q, l: lambda: shade(part('m', globals()[f'ram2_{q.lower()}'](l))))(i_[4], i_[3] == 'l'); RIG[i_] = lambda a, b, t: None
