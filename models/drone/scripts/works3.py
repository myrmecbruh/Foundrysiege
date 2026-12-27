"""Third round of the Droneworks (user, Dec 27: "Put door on other end. Arch hangar style, but futuristic. Have back be an angled extension of the arch with mechanics").
Same 14 slots, turned round: the door is in the flat end (-y). Ground part y -20..10, upper part (z over 10) y -20..20; the back is the arch leaning out over nothing, full of machinery.
Stills: designs=works3.py extra=works_look.py low=1 looks=A,B,C st=l views= m= px=600 spp=14 dn=1."""
_v = open(os.path.join(ROOT, 'drone/scripts/works2.py'), encoding='utf-8').read(); exec(compile(_v.split('# ---------- A: an open hall')[0], 'works2_head', 'exec'), globals())
W0, H0, E0 = 9.3, 18.3, 2.7
FAC = [(9.3, .8), (9.3, 7.6), (7.3, 14.2), (3.3, 18.9), (-3.3, 18.9), (-7.3, 14.2), (-9.3, 7.6), (-9.3, .8)]       # the angular arch of look C


def soft(t, g=0): a = t*math.pi; return (se(C_(a), E0)*(W0+g), .8+se(max(0, S1(a)), E0)*(H0+g))


def hard(t, g=0):       # the same walk along the angular arch, grown by g
    L = [math.dist(FAC[i], FAC[i+1]) for i in range(7)]; d = t*sum(L); i = 0
    while i < 6 and d > L[i]: d -= L[i]; i += 1
    q = d/L[i]; x = FAC[i][0]+(FAC[i+1][0]-FAC[i][0])*q; z = FAC[i][1]+(FAC[i+1][1]-FAC[i][1])*q; return (x*(1+g/9.3), .8+(z-.8)*(1+g/18.1))


def wide(z, g=0): return (W0+g)*max(0, 1-(max(0, z-.8)/(H0+g))**E0)**(1/E0)


def ts(f, t0, t1, n): 
    T = [t0+(t1-t0)*i/n for i in range(n+1)]
    if f is hard: L = [math.dist(FAC[i], FAC[i+1]) for i in range(7)]; T = sorted(set([t for t in T]+[sum(L[:i])/sum(L)+e for i in range(1, 7) for e in (-.002, .002) if t0 < sum(L[:i])/sum(L) < t1]))
    return T


def vault(b, y0, y1, g=0., th=.4, m='steel', f=soft, t0=0., t1=1., ch=.1, n=44):       # a piece of the arch from y0 to y1; either may be a function of the height, that is how the back leans
    T = ts(f, t0, t1, n); A_ = lambda y, z: y(z) if callable(y) else y; R = []
    for k, d in ((0, ch), (ch, 0), (-ch, 0), (0, ch)):
        i = 0 if len(R) < 2 else 1; O = [f(t, g-d) for t in T]; I = [f(t, g-th) for t in T[::-1]]
        R.append([(x, A_((y0, y1)[i], z)+k, z) for x, z in O+I])
    return skin(b, R, m)


def lean(z): return 10.1+max(0, z-10.0)*1.02 if z < 19.2 else 19.5       # the back edge: upright below, then out over nothing


def deck(b): return slab(b, -19.8, 9.8, 9.8, 0, [(-.2, 0, ''), (0, .25, 'steel_e'), (0, .75, 'steel'), (-.25, 1.0, 'steel_e'), (-.9, 1.0, 'steel_e'), (-1.05, .82, 'dark')], 11, 72)


def strip(b, x, z, y0=-17, y1=8, r=.16): return pipe(b, [(x, y0, z), (x, (y0+y1)/2, z), (x, y1, z)], r, 'charge', .3)


def ram(b, p, q, r=.55, part=.55):       # a hydraulic ram between two points, an eye at each end
    p, q = V(p), V(q); L = (q-p).length; t = B(); t.lathe([(0, r*.7, 'gun'), (.15, r, 'steel_e'), (L*part-.2, r, 'steel'), (L*part, r*1.15, 'green'), (L*part+.35, r*1.15, 'steel_e'), (L*part+.4, r*.5, 'steel_e'), (L, r*.5, 'steel_e')], ax='z', seg=28)
    bmesh.ops.transform(t.bm, matrix=Mx.Translation(p) @ (q-p).to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); b.add(t.bm)
    for c in (p, q): joint_(b, tuple(c), r*1.1, r*1.05)
    return b


def cog(b, c, r, h=1.0, k=18):       # a big gear on a cross shaft, with a dished web and holes
    t = B(); ring(t, [(-h*.5, r*.8, 'steel_e'), (-h*.5, r*.95, 'steel'), (h*.5, r*.95, 'steel_e'), (h*.5, r*.8, 'steel'), (h*.22, r*.74, 'gun'), (h*.22, r*.34, 'steel_e'), (h*.5, r*.3, 'steel'), (h*.5, r*.12, 'gun'), (-h*.5, r*.12, 'gun'), (-h*.5, r*.3, 'steel'), (-h*.22, r*.34, 'steel_e'), (-h*.22, r*.74, 'gun')], 56, ax='x')
    for i in range(k): q = B(); q.hull([(x, s*w, z) for x in (-h*.48, h*.48) for s in (-1, 1) for z, w in ((r*.9, r*math.pi/k*.62), (r*1.1, r*math.pi/k*.34))], 'steel_e', .04); at(t, q, i*360/k, ax='X')
    for i in range(6): a = i*math.tau/6; t.lathe([(-h*.3, r*.1, 'black'), (h*.3, r*.1, 'black'), (h*.32, r*.13, 'copper_e'), (h*.24, r*.14, 'copper_e')], ax='x', c=(0, C_(a)*r*.54, S1(a)*r*.54), seg=16)
    return put(b, t, 1, c)


def shaft(b, y, z, w, r=.42): return b.lathe([(-w, r*.7, 'gun'), (-w+.15, r*1.5, 'steel_e'), (-w+.7, r*1.5, 'steel'), (-w+.8, r, 'steel_e'), (w-.8, r, 'steel_e'), (w-.7, r*1.5, 'steel'), (w-.15, r*1.5, 'steel_e'), (w, r*.7, 'gun')], ax='x', c=(0, y, z), seg=28)


def inside(b, load, dy=-9.5, z=1.45):       # turntable, four arms and the drone, nose to the door
    b.lathe([(.7, 6.0, 'gun'), (1.0, 5.9, 'steel_e'), (1.35, 5.8, 'steel'), (1.4, 5.4, 'steel_e'), (1.3, 5.2, 'dark'), (1.3, 2.2, 'dark'), (1.4, 2.1, 'steel_e'), (1.42, .8, 'gun')], ax='z', c=(0, dy, 0), seg=64)
    for sx in (-1, 1):
        for e in (-1, 1): r = (sx*7.5, dy+e*4.6, 5.2); welder(b, r, (sx*6.7, dy+e*3.4, 9.6), (sx*3.6, dy+e*2.4, 6.7)); rail(b, [(sx*8.6, dy+e*4.6, 5.2), (sx*8.0, dy+e*4.6, 5.2), r], 1.2, 1.2, 'steel_e', (0, 0, 1), 2)
    if load: drone(b, z, .98, 180, dy)
    return b


# ---------- A: plated vault; the back is a hood of arches fanned out like a folding roof, a flywheel engine under it ----------
def a_w(load):
    b = inside(deck(B()), load); vault(b, -18.6, 9.4, -.45, .3, 'gun')
    Y = [-18.0, -11.2, -4.4, 2.4, 9.2]
    for i in range(4):
        for t0, t1, m in ((.0, .235, 'steel'), (.245, .755, 'steel'), (.765, 1., 'steel')): vault(b, Y[i]+.1, Y[i+1]-.1, 0, .5, m, t0=t0, t1=t1, ch=.16, n=24)
        vault(b, Y[i]+1.2, Y[i+1]-1.2, .1, .3, 'green', t0=.44, t1=.56, n=10)
    vault(b, -19.8, -18.0, .35, 1.5, 'steel_e', ch=.35); [vault(b, y-.35, y+.35, .16, .4, 'steel_e', ch=.1) for y in Y[1:4]]; vault(b, 8.6, 10.0, .3, 1.4, 'steel_e', ch=.3)
    for s in (-1, 1): strip(b, s*7.3, 11.6); strip(b, s*2.6, 17.2)
    for k in range(6): z = 12.6+k*.98; w = wide(z+.4, -1.2); horn(b, [(-w, -18.9+k*.12, z), (0, -19.0+k*.12, z), (w, -18.9+k*.12, z)], (1.0, .34), (1.0, .34), 'steel' if k else 'green', (0, 0, 1), k=3, e=6)       # the shutter, halfway up
    skin(b, [[(x, y, z) for x, z in [soft(i/40, -.5) for i in range(41)]] for y in (8.9, 9.5)], 'gun')
    # the hood: the arch above the hinge line, turned out step by step
    hz = 10.2; hy = 9.6; n = 40
    def bow(a, g, w, th, m):       # one arch of the fan, a degrees back from upright
        c, s = C_(a*D2R), S1(a*D2R); R = []
        for d, o in ((-w/2, .12), (-w/2+.12, 0), (w/2-.12, 0), (w/2, .12)):
            pts = [(se(C_(i*math.pi/n), 2.5)*(9.4+g-o), se(S1(i*math.pi/n), 2.5)*(9.0+g-o)) for i in range(n+1)]+[(se(C_(i*math.pi/n), 2.5)*(9.4+g-th), se(S1(i*math.pi/n), 2.5)*(9.0+g-th)) for i in range(n, -1, -1)]
            R.append([(x, hy+r*s+d*c, hz+r*c-d*s) for x, r in pts])
        return skin(b, R, m)
    for k, a in enumerate((14, 33, 52)): bow(a, -.25-.22*k, 3.0, .35, 'steel') if k != 1 else None; bow(a+9.5, .05-.22*k, .7, .8, 'steel_e'); bow(a, -.1-.22*k, .9, .3, 'green') if k == 0 else None
    bow(76, -.5, 1.1, 1.0, 'steel_e')
    for s in (-1, 1): b.lathe([(-.4, 1.0, 'gun'), (-.3, 1.35, 'steel_e'), (.25, 1.35, 'steel'), (.4, 1.0, 'steel_e'), (.42, .6, 'green'), (.6, .5, 'green_e'), (.62, .2, 'gun')] if s > 0 else [(-.62, .2, 'gun'), (-.6, .5, 'green_e'), (-.42, .6, 'green'), (-.4, 1.0, 'steel_e'), (-.25, 1.35, 'steel'), (.3, 1.35, 'steel_e'), (.4, 1.0, 'gun')], ax='x', c=(s*9.1, 9.0, 11.2), seg=36)
    for k in range(4): horn(b, [(-3.4, 9.55, 2.8+k*1.3), (0, 9.8, 2.8+k*1.3), (3.4, 9.55, 2.8+k*1.3)], (.55, .38), (.55, .38), 'steel', (0, .6, .8), k=3)
    shaft(b, 13.8, 13.2, 6.6); cog(b, (0, 13.8, 13.2), 2.9, 1.3, 18); cog(b, (2.0, 11.4, 16.0), 1.5, .8, 11); cog(b, (-3.4, 13.8, 13.2), 2.2, .7, 14); shaft(b, 11.4, 16.0, 4.0, .3)
    for s in (-1, 1): b.lathe([(-1.1, .8, 'gun'), (-1.0, 1.3, 'steel_e'), (1.0, 1.3, 'steel'), (1.1, .8, 'gun')], ax='y', c=(s*4.9, 11.6, 12.6), seg=30); pipe(b, [(s*4.9, 9.7, 12.6), (s*4.9, 12.7, 12.6), (s*4.6, 14.2, 13.4), (s*4.4, 15.2, 11.9), (s*2.0, 16.0, 11.4), (0, 16.0, 11.4)], .3, 'copper', .8); pipe(b, [(s*6.2, 9.7, 5.0), (s*6.2, 9.95, 8.8), (s*5.6, 11.4, 10.7), (s*5.0, 12.0, 11.6)], .26, 'copper' if s < 0 else 'black', .8)
    return b


# ---------- B: one smooth sleek shell with lines of light; its back is cut off slanting, a great turbine set into the slope ----------
def b_w(load):
    b = inside(deck(B()), load); L = lambda o: (lambda z: lean(z)-o)
    vault(b, -18.8, L(.6), -.75, .3, 'gun', n=60); vault(b, -18.0, L(1.6), -.35, .2, 'charge', n=60)       # what glows in the seams
    for t0, t1, m in ((0, .16, 'steel'), (.167, .36, 'steel'), (.367, .455, 'steel'), (.462, .538, 'green'), (.545, .633, 'steel'), (.64, .833, 'steel'), (.84, 1, 'steel')): vault(b, -18.2, L(1.2), .1, .7, m, t0=t0, t1=t1, ch=.14, n=20)
    vault(b, -19.8, -18.1, .4, 1.6, 'steel_e', ch=.5, n=60); vault(b, L(1.4), L(0), .4, 1.5, 'steel_e', ch=.35, n=60)
    for y in (-9.0, .4): vault(b, y-.6, y+.6, .3, .8, 'steel_e', ch=.25, n=60)
    for s in (-1, 1):       # two door leaves with toothed edges, slid apart
        Z = [1.2+i*1.0 for i in range(18)]; P = [(s*max(4.9+(.7 if i % 4 < 2 else 0), 0), z) for i, z in enumerate(Z) if wide(z, -1.2) > 5.8]; O = [(s*wide(z, -1.0), z) for z in [p[1] for p in P]]
        for (p, q), (o, r) in zip(zip(P, P[1:]), zip(O, O[1:])): t = B(); t.hull([(x, y, z) for (x, z) in (p, q, o, r) for y in (-18.9, -18.3)], 'steel', .06); b.add(t.bm)
        horn(b, [(s*4.85, -19.0, 1.2), (s*4.85, -19.0, 7.5), (s*4.85, -19.0, 14.0)], (.4, .5), (.4, .5), 'green', (1, 0, 0), k=2); strip(b, s*7.4, 11.8, r=.13)
    # the slope: a plate square to the lean, and the turbine in it
    p0 = V((0, 10.0, 9.4)); u = V((0, .7, .714)).normalized(); nrm = V((0, .714, -.7)).normalized(); c = V((0, 14.2, 13.9)); T = Mx.Translation(c) @ Mx([(1, 0, 0), tuple(u), tuple(nrm)]).transposed().to_4x4(); t = B()
    t.lathe([(-1.6, 5.7, 'gun'), (-.9, 5.8, 'steel_e'), (-.5, 5.6, 'steel'), (-.2, 5.2, 'steel_e'), (-.3, 4.9, 'green'), (-1.4, 4.7, 'black'), (-2.0, 1.4, 'charge'), (-2.0, .2, 'charge')], ax='z', seg=64)
    for k in range(14): q = B(); horn(q, [(0, 1.0, -.9), (.25, 2.6, -1.0), (.2, 4.55, -1.0)], (1.5, .16), (1.0, .1), 'steel_e', (.75, 0, .66), k=3); at(t, q, k*360/14)
    t.lathe([(-1.6, 1.3, 'gun'), (-.7, 1.35, 'steel_e'), (-.1, 1.0, 'steel'), (.35, .5, 'steel_e'), (.45, .1, 'gun')], ax='z', seg=40)
    for k in range(3): q = B(); horn(q, [(0, .7, -.25), (0, 2.8, .0), (0, 5.4, -.35)], (.55, .5), (.8, .5), 'steel', k=3); at(t, q, 90+k*120)
    bmesh.ops.transform(t.bm, matrix=T, verts=t.bm.verts); b.add(t.bm)
    vault(b, L(2.6), L(1.8), -.3, 9.5, 'gun', t0=.18, t1=.82, n=40)
    for s in (-1, 1):
        pipe(b, [(s*7.0, 9.9, 2.4), (s*7.0, 10.0, 7.5), (s*6.7, 11.2, 10.6), (s*5.9, 13.0, 12.2)], .36, 'copper', 1); pipe(b, [(s*5.6, 9.9, 2.4), (s*5.6, 10.0, 7.2), (s*4.9, 11.0, 10.4), (s*4.0, 12.0, 11.0)], .26, 'black', 1)
    skin(b, [[(x, y, z) for x, z in [(se(C_(i*math.tau/48), 6)*7.9, 5.4+se(S1(i*math.tau/48), 6)*4.2) for i in range(48)]] for y in (9.0, 9.7)], 'gun')
    for k in range(5): horn(b, [(-3.8, 9.75, 2.6+k*1.2), (0, 9.95, 2.6+k*1.2), (3.8, 9.75, 2.6+k*1.2)], (.5, .35), (.5, .35), 'steel', (0, .6, .8), k=3)
    return b


# ---------- C: an angular armoured arch; the back is its bare skeleton leaning out, with winch, gears and springs inside ----------
def c_w(load):
    b = inside(deck(B()), load); vault(b, -18.4, 9.2, -.5, .3, 'gun', hard)
    L = [math.dist(FAC[i], FAC[i+1]) for i in range(7)]; C = [0]+[sum(L[:i+1])/sum(L) for i in range(7)]
    for i in range(7):       # one thick plate per side of the arch and bay, sunk edges
        for j, (p, q) in enumerate(((-17.9, -9.2), (-8.6, .1), (.7, 9.0))): vault(b, p, q, .1 if i % 2 else 0, .7, 'green' if i == 3 and j != 1 else 'steel', hard, C[i]+.008, C[i+1]-.008, .22, 6)
    for y in (-8.9, .4): vault(b, y-.35, y+.35, .4, .9, 'steel_e', hard, ch=.12)
    vault(b, -19.8, -17.9, .4, 1.8, 'steel_e', hard, ch=.4); vault(b, 8.6, 10.0, .4, 1.7, 'steel_e', hard, ch=.3)
    for s in (-1, 1):
        for k in range(4): x = s*(8.0-k*.75); h = 11.2+k*1.4; horn(b, [(x, -18.9+(k % 2)*.35, 1.1), (x, -18.9+(k % 2)*.35, h/2), (x, -18.9+(k % 2)*.35, h)], (.7, .28), (.7, .28), 'steel' if k < 3 else 'green', (1, .45*(1 if k % 2 else -1), 0), k=2, e=6)       # folding door, bunched at the sides
        strip(b, s*7.0, 11.2); strip(b, s*2.8, 16.9)
    skin(b, [[(x, y, z) for x, z in [hard(i/60, -.6) for i in range(61)]] for y in (8.7, 9.3)], 'gun')
    # the skeleton: two bare angular arches, each further out and higher off the ground, tied by beams
    up = [t/200 for t in range(201) if hard(t/200)[1] > 10.6]
    for y, g, z0 in ((14.6, .1, 11.0), (19.0, -.3, 12.6)):
        P = [hard(t, g) for t in up if hard(t, g)[1] > z0]; K = [P[0]]+[(x*(1+g/9.3), .8+(z-.8)*(1+g/18.1)) for x, z in FAC[2:6]]+[P[-1]]
        for p, q in zip(K, K[1:]): horn(b, [(p[0], y, p[1]), ((p[0]+q[0])/2, y, (p[1]+q[1])/2), (q[0], y, q[1])], (1.2, 1.0), (1.2, 1.0), 'steel', (0, 1, 0), k=2, e=7)
        for x, z in K: b.lathe([(y-.8, .4, 'gun'), (y-.7, .85, 'steel_e'), (y+.7, .85, 'steel'), (y+.8, .4, 'gun')], ax='y', c=(x, 0, z), seg=8)
    for s in (-1, 1):
        horn(b, [(s*8.9, 9.6, 9.9), (s*8.6, 14.2, 10.9), (s*7.6, 19.0, 12.7)], (1.1, 1.3), (.9, .9), 'steel_e', (1, 0, 0), k=4, e=6)
        for x, z in ((7.35, 14.2), (3.3, 19.0)): horn(b, [(s*x, 9.8, z), (s*x*.99, 14.4, z), (s*x*.97, 19.0, z-.25)], (.8, .7), (.7, .6), 'steel', (1, 0, 0), k=3, e=6)
        ram(b, (s*6.9, 9.8, 12.2), (s*5.6, 18.6, 14.6), .45)
    for x0, x1, y0, y1 in ((-3.0, 3.0, 10.2, 14.0), (-3.0, 3.0, 15.2, 18.4)): t = B(); t.hull([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (18.7, 19.2)], 'green' if y0 < 12 else 'steel', .12); b.add(t.bm)
    b.lathe([(-4.4, 1.0, 'gun'), (-4.2, 2.3, 'steel_e'), (-3.7, 2.3, 'steel'), (-3.6, 1.7, 'steel_e')]+[(-3.5+k*.25, 1.75+.12*(k % 2), 'copper' if k % 2 else 'copper_e') for k in range(21)]+[(1.6, 1.7, 'steel_e'), (1.7, 2.3, 'steel'), (2.2, 2.3, 'steel_e'), (2.4, 1.0, 'gun')], ax='x', c=(0, 13.0, 14.6), seg=40)
    cog(b, (3.3, 13.0, 14.6), 2.6, .9, 16); cog(b, (3.3, 16.3, 13.2), 1.35, .9, 9); shaft(b, 13.0, 14.6, 6.4); shaft(b, 16.3, 13.2, 5.6, .35); b.lathe([(-4.6, .9, 'gun'), (-4.5, 1.6, 'steel_e'), (-1.2, 1.6, 'steel'), (-1.0, 1.75, 'green'), (-.4, 1.75, 'steel_e'), (-.3, 1.0, 'gun')], ax='x', c=(0, 16.3, 13.2), seg=36)
    for s in (-1, 1):
        pipe(b, [(s*5.0, 9.6, 3.0), (s*5.0, 9.9, 7.6), (s*4.6, 11.0, 11.0), (s*4.4, 12.0, 12.6)], .3, 'copper' if s > 0 else 'black', 1)
    for k in range(4): horn(b, [(-3.6, 9.4, 3.0+k*1.5), (0, 9.65, 3.0+k*1.5), (3.6, 9.4, 3.0+k*1.5)], (.6, .4), (.6, .4), 'steel', (0, .6, .8), k=3, e=6)
    return b


LOOKS = opt.get('looks', 'A,B,C').split(','); ITEMS = [f'works3{l}{q}' for q in LOOKS for l in opt.get('st', 'l')]
for i_ in ITEMS: CON[i_] = (lambda q, l: lambda: shade(part('m', globals()[f'{q.lower()}_w'](l))))(i_[-1], i_[6] == 'l'); RIG[i_] = lambda a, b, t: None
