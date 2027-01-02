"""Solar panel, wind turbine and drone access port: three looks each for the picker, and the water pump and water jacket refitted to new slots (user's shapes, Module shape editor, Jan 1 2027).
10 = one slot (1 m), x right, y forward, z up. Every look takes t: 0 shut (night, calm, no drone near), 1 open.
S solar: slots x -10..10, y -10..10, z 10..20 and the strip y -10..0, z 0..10; open it may rise over z 20 but never leaves the footprint. W wind: x, y -10..10, z 0..20. P port: x -10..10, y -5..5, z 0..10, front +y.
Pump and jacket (PU, JA) stand in the game's slot space 0..20; PO, JO are the ones in the game since v2.13.
Stills: python zt.py -- designs=looks.py extra=look.py out=/folder [only=SA,WB v=frame,open,shut px=560 spp=16]"""
_l = open(os.path.join(ROOT, 'lab/scripts/lab.py'), encoding='utf-8').read(); exec(compile(_l.split('# ---------- A: a scanner ring')[0], 'lab_head', 'exec'), globals())
M['yel'] = wear('yel', '#d9a91f', chip=.62); M['yel_e'] = wear('yel_e', '#d9a91f', steel='#b9bdbe', chip=.5)
M['cell'] = plain('cell', '#0b1c3a', .55, .16); M['cell2'] = plain('cell2', '#12294f', .6, .2); M['lampg'] = plain('cool_lampg', '#b8ffd0', 0, .4, 3)
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)}); TAU = math.tau
_f = dict(globals()); _s = open(os.path.join(ROOT, 'pipes/scripts/fluid.py'), encoding='utf-8').read().split('ITEMS = [')[0]


def turn(b, t, c, a, ax): bmesh.ops.transform(t.bm, matrix=Mx.Translation(c) @ Mx.Rotation(a*D2R, 4, ax), verts=t.bm.verts); return b.add(t.bm)
def aim(b, t, p, d): bmesh.ops.transform(t.bm, matrix=Mx.Translation(p) @ V(d).normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); return b.add(t.bm)


def shoes(b, z, h=1.8, r=9.5):       # clamps on the four posts of the frame
    for x in (-1, 1):
        for y in (-1, 1): b.hull([(x*(r-p), y*(r-q), z+w) for p, q in ((0, 0), (2.6, 0), (0, 2.6), (2.6, 1.2), (1.2, 2.6)) for w in (0, h)], 'steel', .22); b.bolts([(x*(r-1.2), y*(r-1.2), z+h)], r=.45, h=.35)
    return b


def spider(b, z, h, hub, m='steel'):       # four heavy arms from a hub to the shoes
    for k in range(4):
        u = V((C_(k*TAU/4+TAU/8), S1(k*TAU/4+TAU/8), 0)); sd = (-u.y, u.x, 0); horn(b, [u*hub*.7+V((0, 0, z)), u*8+V((0, 0, z)), u*11.6+V((0, 0, z))], (3.2, h*1.1), (2.2, h*.8), m, sd, n=24, e=6, k=4)
        horn(b, [u*(hub+.4)+V((0, 0, z+h*.52)), u*10+V((0, 0, z+h*.43))], (1.1, .3), (.8, .3), 'steel_e', sd, n=14, e=5, k=2)
    return b


def shell(b, c, r, th, a0, a1, zs, m, n=28, tw=0., edge=None, sq=0):       # a curved plate standing upright; angles in turns
    R = []; L = len(zs)-1
    for j, z in enumerate(zs):
        g = .22 if j in (0, L) else 0; T = [a0+(a1-a0)*i/n+tw*j/L for i in range(n+1)]; R.append([(c[0]+C_(t*TAU)*q, c[1]+S1(t*TAU)*q, z) for t, q in [(t, r-g) for t in T]+[(t, r-th+g) for t in T[::-1]]])
    return skin(b, R, lambda j, i: m if 0 < i < n-1 and 0 < j < L-1 else edge or m+'_e' if i <= n else 'gun')


def half(b, c, r, a0, a1, z, h, m='dark', n=28):       # the lid of a scoop
    P = [(c[0]+C_((a0+(a1-a0)*i/n)*TAU), c[1]+S1((a0+(a1-a0)*i/n)*TAU)) for i in range(n+1)]; s = lambda q: [(c[0]+(x-c[0])*q, c[1]+(y-c[1])*q) for x, y in P]
    return skin(b, [[(x, y, z+w) for x, y in s(q)] for w, q in ((0, r-.25), (.25, r), (h-.25, r), (h, r-.25))], lambda j, i: m if j == 1 else m+'_e')


def cells(b, x0, x1, y0, y1, z, nx, ny, g=.16):       # dark glass in rows, two shades, silver lines between
    b.box(x0-.2, x1+.2, y0-.2, y1+.2, z-.4, z-.05, 'steel_e', .05); w, d = (x1-x0)/nx, (y1-y0)/ny
    for i in range(nx):
        for j in range(ny): b.box(x0+i*w+g/2, x0+(i+1)*w-g/2, y0+j*d+g/2, y0+(j+1)*d-g/2, z-.2, z+.12, 'cell' if (i+j) % 2 else 'cell2', .07)
    return b


def belly(b, fins=9):       # the strip under the edge: where the current is gathered
    block(b, -9.2, 9.2, -9.2, -.9, .3, [(-.35, 0, ''), (0, .35, 'steel_e'), (0, 8.6, 'dark'), (-.4, 9.2, 'steel_e')], 9)
    return b


# ---------- Solar A: a strong box. Two armoured doors stand up and show cells on floor and doors ----------
def SA(t=1):
    b = belly(B())
    for k in range(7): horn(b, [(-7.8+k*1.5, -9.25, 1.6), (-7.8+k*1.5, -9.45, 4.6), (-7.8+k*1.5, -9.25, 7.6)], (.55, .5), (.55, .5), 'steel_e', n=12, e=5, k=3)
    for z in (2.2, 4.2, 6.2): b.lathe([(-9.0, 1.1, 'gun'), (-9.2, 1.0, 'steel_e'), (-9.5, .8, 'yel'), (-9.55, .3, 'copper_e')], ax='y', c=(5.6, 0, z+.5), seg=26)
    block(b, -9.5, 9.5, -9.5, 9.5, 10.1, [(-.4, 0, ''), (0, .4, 'steel_e'), (0, 3.2, 'steel'), (-.35, 3.6, 'steel_e'), (-1.2, 3.6, 'dark')], 12, 72)
    cells(b, -6.1, 6.1, -8.2, 8.2, 14.2, 4, 6)
    for y in (-1, 1): block(b, -9.3, 9.3, y*9.45-(.9 if y > 0 else 0), y*9.45+(0 if y > 0 else .9), 13.5, [(-.1, 0, ''), (0, .2, 'steel_e'), (0, 2.6, 'steel'), (-.2, 2.9, 'steel_e')], 8)
    for s in (-1, 1):
        for y in (-7.6, 0, 7.6): b.hull([(s*x, y+q, z) for q in (-.7, .7) for x, z in ((6.6, 13.5), (9.4, 13.5), (9.0, 16.6), (7.2, 17.0))], 'dark', .2); b.rod((s*7.9, y-1.0, 15.9), (s*7.9, y+1.0, 15.9), .55, 'steel_e', 18)
        d = B(); L = 7.7; block(d, 0, L, -8.3, 8.3, 0, [(-.3, 0, ''), (0, .3, 'steel_e'), (0, 1.1, 'steel'), (-.5, 1.5, 'steel_e')], 12, 64)       # a door, lying shut: x runs inward, armour up
        for y in (-5.2, 0, 5.2): horn(d, [(1.0, y, 1.45), (4, y, 1.6), (6.9, y, 1.45)], (2.7, .35), (2.1, .3), 'steel_e' if y else 'yel', (0, 1, 0), n=18, e=6, k=3)
        q = B(); cells(q, .7, L-.5, -7.8, 7.8, 0, 2, 6); bmesh.ops.transform(q.bm, matrix=Mx.Diagonal((1, 1, -1, 1)), verts=q.bm.verts); bmesh.ops.reverse_faces(q.bm, faces=q.bm.faces); d.add(q.bm)
        bmesh.ops.transform(d.bm, matrix=Mx.Translation((7.75, 0, 16.3)) @ Mx.Rotation(t*88*D2R, 4, 'Y') @ Mx.Scale(-1, 4, (1, 0, 0)), verts=d.bm.verts); bmesh.ops.reverse_faces(d.bm, faces=d.bm.faces)
        if s < 0: bmesh.ops.transform(d.bm, matrix=Mx.Rotation(math.pi, 4, 'Z'), verts=d.bm.verts)
        b.add(d.bm)
        if t > .5:
            for y in (-8.75, 8.75): ram(b, (s*3.6, y, 15.2), (s*7.3, y*.93, 20.6), .5, .55)
    return b


# ---------- Solar B: a round face on a jack that turns after the sun ----------
def SB(t=1):
    b = belly(B()); 
    for s in (-1, 1): b.lathe([(-9.1, 3.0, 'gun'), (-9.3, 2.9, 'steel_e'), (-9.45, 2.3, 'steel'), (-9.35, 1.9, 'copper_e'), (-9.45, 1.2, 'copper'), (-9.5, .5, 'steel_e')], ax='y', c=(s*4.6, 0, 4.9), seg=40)
    horn(b, [(-1.0, -9.3, 1.5), (-1.0, -9.3, 8.2)], (.0001+.9, .3), (.9, .3), 'yel', n=12, e=5, k=2)
    block(b, -9.5, 9.5, -9.5, 9.5, 10.1, [(-.4, 0, ''), (0, .4, 'steel_e'), (0, 2.0, 'steel'), (-.35, 2.4, 'steel_e'), (-1.6, 2.4, 'dark')], 12, 72)
    for x in (-1, 1):
        for y in (-1, 1): horn(b, [(x*8.4, y*8.4, 11.5), (x*8.5, y*8.5, 15), (x*8.3, y*8.3, 18.6)], (2.2, 2.2), (1.5, 1.5), 'steel', n=20, e=6, k=4)
    zc = 16.9+t*9.2; L = [(4.6, 12.2, 14.6), (3.7, 13.0, 15.0+t*3.2), (2.8, 14, 15.3+t*6.6)]
    for i, (r, z0, z1) in enumerate(L): b.lathe([(z0, r, 'gun'), (z0+.1, r, 'steel' if i == 0 else 'steel_e'), (z1-.9, r, 'steel_e'), (z1-.8, r+.35, 'steel_e'), (z1-.1, r+.35, 'steel'), (z1, r-.3, 'gun')], ax='z', seg=44)
    d = B(); R = 9.0; N = 12
    d.lathe([(-1.1, 2.6, 'gun'), (-1.0, 6.4, 'dark'), (-.5, R-.8, 'steel_e'), (0, R, 'steel_e'), (1.0, R, 'steel'), (1.35, R-.35, 'steel_e'), (1.35, R-1.0, 'steel_e'), (1.0, R-1.1, 'gun'), (.95, .1, 'steel_e')], ax='z', seg=72)
    for k in range(N):
        a = k*TAU/N; q = B(); horn(q, [(-1.5, R-.35, 1.2), (0, R-.15, 1.25), (1.5, R-.35, 1.2)], (.9, .5), (.9, .5), 'yel' if k % 6 == 0 else 'steel_e', (0, 1, 0), n=14, e=5, k=3); at(d, q, k*30)
    s = 1.3; H = s*math.sqrt(3)/2
    for i in range(-8, 9):
        for j in range(-8, 9):
            x, y = i*s*1.5, (j+(i % 2)/2)*2*H
            if math.hypot(x, y) < R-2.25: d.hull([(x+(s-.1)*C_(k*TAU/6), y+(s-.1)*S1(k*TAU/6), z) for k in range(6) for z in (.9, 1.22)], 'cell' if (i+2*j) % 3 else 'cell2', .07)
    if t > .5:
        for s_ in (-1, 1): b.hull([(s_*x, y, zc+z) for x in (2.7, 3.7) for y, z in ((-1.6, -3.6), (1.6, -3.6), (.9, .4), (-.9, .4))], 'steel', .25); joint_(b, (s_*3.2, 0, zc-.5), 1.1, .8)
        b.hull([(x, y, zc+z) for x in (-3.7, 3.7) for y in (-1.7, 1.7) for z in (-4.2, -3.2)], 'dark', .25); ram(b, (0, 1.2, zc-4.0), (0, 4.6, zc+1.2), .6, .55)
    return turn(b, d, (0, 0, zc), 30*t, 'X')


# ---------- Solar C: five heavy slats, armour on one side and cells on the other ----------
def SC(t=1):
    b = belly(B())
    horn(b, [(-7.6, -9.25, 2.4), (0, -9.4, 2.4), (7.6, -9.25, 2.4)], (1.3, .45), (1.3, .45), 'yel', (0, 0, 1), n=14, e=5, k=4)
    for k in range(4): horn(b, [(-7.6, -9.25, 4.6+k*1.15), (0, -9.4, 4.6+k*1.15), (7.6, -9.25, 4.6+k*1.15)], (.55, .5), (.55, .5), 'gun', (0, .3, .95), n=12, e=5, k=4)
    block(b, -9.5, 9.5, -9.5, 9.5, 10.1, [(-.4, 0, ''), (0, .4, 'steel_e'), (0, 2.4, 'steel'), (-.35, 2.8, 'steel_e'), (-1.4, 2.8, 'dark')], 12, 72); zc = 17.3
    for s in (-1, 1):
        block(b, s*8.6-.85, s*8.6+.85, -9.4, 9.4, 12.6, [(-.2, 0, ''), (0, .2, 'steel_e'), (0, 5.4, 'steel'), (-.3, 5.9, 'steel_e')], 9)
        for k in range(5): y = -7.3+k*3.65; b.lathe([(s*9.4, 1.1, 'gun'), (s*9.5, 1.0, 'steel_e'), (s*9.62, .6, 'steel_e')], ax='x', c=(0, y, zc-1.1), seg=28)
        b.rod((s*7.3, -8.2, 14.0), (s*7.3, 8.2, 14.0), .45, 'steel_e', 16)
    a = 180*(1-t)+t*28
    for k in range(5):
        y = -7.3+k*3.65; q = B(); w = 1.68
        horn(q, [(-7.5, 0, -.25), (0, 0, -.25), (7.5, 0, -.25)], (2*w, 1.05), (2*w, 1.05), 'steel', (0, 1, 0), n=28, e=4.5, k=3); cells(q, -7.1, 7.1, -w+.3, w-.3, .42, 8, 1)
        for x in (-4.4, 0, 4.4): horn(q, [(x-.9, 0, -.8), (x+.9, 0, -.8)], (2.3, .3), (2.3, .3), 'yel' if x == 0 and k == 2 else 'steel_e', (0, 1, 0), n=16, e=5, k=1)
        b.lathe([(-7.9, .75, 'gun'), (-7.4, .9, 'steel_e'), (7.4, .9, 'steel_e'), (7.9, .75, 'gun')], ax='x', c=(0, y, zc-.25), seg=24) if t > .5 else None; turn(b, q, (0, y, zc), a, 'X')
        if t > .5:
            for s in (-1, 1): b.rod((s*7.3, y, zc-.3), (s*7.3, y-.8, 14.0), .32, 'steel_e', 14)
    return b


# ---------- wind: common floor with the generator, and the bearing under the frame's top ----------
def house(b, r=5.2, m='yel', top='x'):
    shoes(b, .3); spider(b, 1.3, 1.9, r)
    b.lathe([(.2, r-.5, 'gun'), (.5, r, 'steel_e'), (1.5, r, 'steel'), (1.7, r-.25, 'gun'), (2.0, r-.25, m), (2.5, r-.3, m+'_e'), (2.7, r-.6, 'steel_e'), (3.2, r-1.4, 'steel'), (3.4, 1.6, 'gun')], ax='z', seg=56)
    shoes(b, 17.6)
    if top == 'x': spider(b, 18.7, 1.6, 2.6)
    if top == 'ring':       # a heavy hoop between the four posts, the bearing on three thin spokes
        ring(b, [(17.5, 8.3, 'gun'), (17.5, 9.4, 'steel_e'), (17.8, 9.5, 'steel'), (19.2, 9.5, 'steel_e'), (19.5, 9.2, 'steel_e'), (19.5, 8.3, 'steel'), (19.2, 8.0, 'steel_e'), (17.8, 8.0, 'dark')], 84)
        for k in range(3): u = V((C_(k*TAU/3+.9), S1(k*TAU/3+.9), 0)); horn(b, [u*2.0+V((0, 0, 18.5)), u*8.4+V((0, 0, 18.5))], (1.5, 1.1), (1.0, .9), 'steel_e', (-u.y, u.x, 0), n=16, e=5, k=2)
        for k in range(4): u = V((C_((k+.5)*TAU/4), S1((k+.5)*TAU/4), 0)); horn(b, [u*9.0+V((0, 0, 18.5)), u*11.9+V((0, 0, 18.5))], (4.6, 1.5), (2.8, 1.5), 'steel', (-u.y, u.x, 0), n=24, e=6, k=2)
    if top == 'cap':       # a closed armoured lid with four lugs
        b.lathe([(17.4, 6.0, 'gun'), (17.6, 8.3, 'steel_e'), (18.3, 8.5, 'steel'), (18.6, 8.2, 'steel_e'), (18.9, 6.2, 'steel'), (19.1, 5.9, 'steel_e'), (19.1, 5.4, 'yel'), (19.2, 4.6, 'yel_e'), (19.3, 4.4, 'steel_e')], ax='z', seg=72)
        for k in range(4): u = V((C_((k+.5)*TAU/4), S1((k+.5)*TAU/4), 0)); horn(b, [u*6.4+V((0, 0, 18.3)), u*9+V((0, 0, 18.4)), u*11.6+V((0, 0, 18.5))], (5.4, 1.9), (2.6, 1.7), 'steel', (-u.y, u.x, 0), n=24, e=6, k=3)
    return b.lathe([(17.6, 1.5, 'gun'), (17.8, 2.7, 'steel_e'), (19.3, 2.7, 'steel'), (19.55, 2.3, 'steel_e'), (19.6, .8, 'gun')], ax='z', seg=40)


def shaft_(b, r=.95): return b.lathe([(3.2, r, 'steel_e'), (17.8, r, 'steel_e')], ax='z', seg=28)


# ---------- Wind A: four half-round scoops, as in the user's picture ----------
def WA(t=1):
    b = shaft_(house(B()))
    for z in (4.2, 16.2): b.lathe([(z-.5, 1.4, 'gun'), (z-.4, 2.3, 'steel_e'), (z+.4, 2.3, 'steel'), (z+.5, 1.4, 'gun')], ax='z', seg=36)
    r = 3.45; D = 3.3+t*2.35
    for k in range(4):
        a = k/4+.06; c = (C_(a*TAU)*D, S1(a*TAU)*D); f = a+.25*t       # the way the back of the scoop looks: outward when shut, along its path when open
        zs = (4.1, 4.3, 7.5, 10.2, 13, 16.1, 16.3); shell(b, c, r, .42, f-.25, f+.25, zs, 'steel', 30)
        for z in (3.9, 15.9): half(b, c, r+.12, f-.25, f+.25, z, .7)
        shell(b, c, r+.14, .2, f-.25, f+.25, (9.0, 9.15, 11.2, 11.35), 'yel' if k % 2 == 0 else 'steel', 30)
        for z in (4.2, 16.2): u = V((C_(a*TAU), S1(a*TAU), 0)); horn(b, [u*1.6+V((0, 0, z)), u*D+V((0, 0, z))], (1.5, .55), (1.1, .5), 'steel_e', (-u.y, u.x, 0), n=14, e=5, k=2)
    return b


# ---------- Wind B: a twisted rotor behind a curtain of three sliding shields ----------
def WB(t=1):
    b = shaft_(house(B(), 6.6, top='ring'), 1.2); n = 20; K = 16
    for z in (3.7, 15.9): b.lathe([(z, 6.6, 'gun'), (z+.15, 7.5, 'steel_e'), (z+.5, 7.5, 'steel_e'), (z+.65, 7.2, 'gun')], ax='z', seg=60)
    for q in range(3):
        R = []
        for j in range(K+1):
            z = 4.2+j*11.8/K; w = j/K/3+q/3; P = []
            for i in range(n+1): u = i/n; rr = .9+6.3*u; a = w+.19*math.sin(u*math.pi*.5)**1.5; P.append((C_(a*TAU)*rr, S1(a*TAU)*rr))
            o = .2; P2 = []
            for i, (x, y) in enumerate(P): x1, y1 = P[min(i+1, n)]; x0, y0 = P[max(i-1, 0)]; L = math.hypot(x1-x0, y1-y0); P2.append((x-(y1-y0)/L*o*2, y+(x1-x0)/L*o*2))
            R.append([(x, y, z) for x, y in P+P2[::-1]])
        skin(b, R, lambda j, i: 'steel_e' if n-2 <= i <= n+1 else 'steel')
    for z in (3.6, 16.5): ring(b, [(z, 8.1, 'gun'), (z, 9.3, 'steel_e'), (z+.6, 9.3, 'steel'), (z+.6, 8.1, 'steel_e')], 72)
    for k in range(3):
        a = .30+(k/3 if t < .5 else k*.035); r = 9.15-k*.34; m = 'steel' if k else 'dark'
        shell(b, (0, 0), r, .26, a, a+.345, (4.25, 4.45, 8, 12, 16.2, 16.4), m, 30, edge='steel_e')
        for i in range(3): c = a+.05+i*.11; shell(b, (0, 0), r+.1, .14, c, c+.05, (5.4, 5.55, 15.0, 15.15), 'yel' if (k, i) in ((0, 0), (2, 1)) else m, 6, edge='steel_e')
    return b


# ---------- Wind C: a drum of eight armour blades that open like shutters, the generator inside ----------
def WC(t=1):
    b = house(B(), 5.6, top='cap'); R = 6.5
    b.lathe([(3.3, 2.6, 'gun'), (3.6, 3.3, 'steel_e')]+[q for k in range(6) for q in ((4.3+k*1.9, 3.3, 'steel'), (4.5+k*1.9, 2.9, 'copper_e'), (4.7+k*1.9, 3.15, 'copper'), (5.6+k*1.9, 3.15, 'copper_e'), (5.8+k*1.9, 2.9, 'gun'), (6.0+k*1.9, 3.3, 'steel_e'))]+[(16.4, 3.3, 'steel_e'), (16.8, 2.4, 'gun'), (17.7, 1.4, 'steel_e')], ax='z', seg=48)
    for z in (3.7, 16.4): ring(b, [(z, 3.2, 'gun'), (z, 7.4, 'steel_e'), (z+.3, 7.7, 'steel'), (z+.7, 7.7, 'steel_e'), (z+.9, 7.3, 'steel_e'), (z+.9, 3.2, 'gun')], 64)
    for k in range(8):
        a = k/8; q = B(); shell(q, (-R, 0), R+.45, .9, -.058, .058, (4.7, 4.95, 8, 12, 16.0, 16.25), 'steel', 12); shell(q, (-R, 0), R+.62, .25, -.032, .032, (6.2, 6.4, 14.5, 14.7), 'yel' if k % 4 == 0 else 'dark', 8)
        q.lathe([(4.5, .5, 'steel_e'), (16.5, .5, 'steel_e')], ax='z', seg=18); bmesh.ops.transform(q.bm, matrix=Mx.Rotation(a*TAU, 4, 'Z') @ Mx.Translation((R, 0, 0)) @ Mx.Rotation(52*t*D2R, 4, 'Z'), verts=q.bm.verts); b.add(q.bm)
    return b


# ---------- drone access port ----------
def mouth(b, cx, cz, hw, hh, prof, e=7, n=72):       # a moulded mouth in the front: prof = (growth, y, material), one closed walk from the back outside round to the back inside
    return skin(b, [[(cx+se(C_((i+.5)*TAU/n), e)*(hw+g), y, cz+se(S1((i+.5)*TAU/n), e)*(hh+g)) for i in range(n)] for g, y, _ in prof], lambda j, i: prof[j+1][2], cap=False)


def hull_(b, m='steel'):       # back and sides every port shares: a moulded tub, open to the front
    return mouth(b, 0, 5, 7.9, 3.3, [(1.3, -4.5, ''), (1.6, -4.2, 'steel_e'), (1.6, 2.6, m), (1.3, 2.9, 'steel_e'), (1.0, 2.9, 'dark')], 9)


def back(b): return b.box(-9.3, 9.3, -4.6, -4.0, .5, 9.5, 'dark', .2)


def PA(t=1):       # a roller shutter in a deep armoured frame, a bed of rollers behind it
    b = back(hull_(B())); mouth(b, 0, 5, 7.0, 2.5, [(1.9, 2.4, ''), (2.4, 2.7, 'steel_e'), (2.4, 3.9, 'steel'), (2.0, 4.4, 'steel_e'), (.9, 4.6, 'steel_e'), (.6, 4.4, 'green'), (.15, 4.1, 'green_e'), (0, 3.6, 'gun'), (0, -4, 'dark')], 8)
    for i in range(5): b.lathe([(-6.8, .5, 'gun'), (-6.7, .62, 'steel_e'), (6.7, .62, 'steel_e'), (6.8, .5, 'gun')], ax='x', c=(0, -3.0+i*1.5, 2.3), seg=22)
    for s in (-1, 1): horn(b, [(s*6.5, -3.6, 4), (s*6.5, 3.2, 4)], (.5, 1.3), (.5, 1.3), 'steel_e', n=14, e=5, k=2); b.box(s*3.2-1.6, s*3.2+1.6, -3.9, -3.6, 5.2, 5.7, 'lampg', .1)
    N = 7; sh = [(k, 7.3-k*.78) for k in range(N) if t < .5 or k < 2]
    for k, z in sh: horn(b, [(-6.95, 2.7, z), (0, 2.95, z), (6.95, 2.7, z)], (.84, .55), (.84, .55), 'steel' if k != N-1 else 'green', (0, 0, 1), n=16, e=4, k=3)
    b.bolts([(x, 4.35, z) for x in (-8.7, -3, 3, 8.7) for z in (1.3, 8.7)], (0, 1, 0), .34, .3); return b


def PB(t=1):       # two iris mouths, one to take and one to give
    b = back(hull_(B()))
    for s in (-1, 1):
        c = (s*4.7, 0, 5); r = 3.1
        ring(b, [(-4, r+.1, 'dark'), (1.5, r+.1, 'dark'), (2.2, r+.1, 'gun'), (3.0, r, 'green' if s > 0 else 'steel_e'), (3.9, r+.25, 'green_e' if s > 0 else 'steel_e'), (4.5, r+.75, 'steel_e'), (4.6, r+1.1, 'steel'), (4.1, 4.3, 'steel_e'), (2.8, 4.45, 'steel_e'), (-4, 4.45, 'dark')], 60, c=c, ax='y')
        n = 72; f = lambda g, y: [(c[0]+se(C_((i+.5)*TAU/n), 9)*(4.5+g), y, 5+se(S1((i+.5)*TAU/n), 9)*(4.45+g)) for i in range(n)]; o = lambda q, y: [(c[0]+C_((i+.5)*TAU/n)*q, y, 5+S1((i+.5)*TAU/n)*q) for i in range(n)]
        skin(b, [f(-.1, 1.0), f(.1, 1.3), f(.1, 2.9), f(-.15, 3.2), o(4.3, 3.3), o(4.2, 3.0)], lambda j, i: ('steel_e', 'steel', 'steel_e', 'steel', 'gun')[j], cap=False)
        for k in range(8): a = k*TAU/8+.2; b.bolts([(c[0]+C_(a)*3.98, 4.4, 5+S1(a)*3.98)], (0, 1, 0), .24, .3)
        for k in range(9):       # blades
            a = k/9; w = 1/9*.9; i0 = .1+t*2.55; q = [(i0, a-.01+t*.02), (i0+.05, a+.01+t*.02), (3.3, a+.06+w), (3.3, a+.06-w*.2)]
            b.hull([(c[0]+C_(u*TAU)*p, y+k*.035, 5+S1(u*TAU)*p) for p, u in q for y in (2.1, 2.4)], 'steel' if k % 3 else 'steel_e', .05)
        b.lathe([(-3.9, 2.9, 'steel_e'), (-3.5, 2.7, 'lampg'), (-3.45, 2.3, 'gun'), (-3.0, 1.9, 'steel_e'), (-2.9, .1, 'dark')], ax='y', c=c, seg=36)
    horn(b, [(0, 3.2, 2.4), (0, 3.5, 5), (0, 3.2, 7.6)], (.9, .5), (.9, .5), 'green', n=12, e=5, k=3)
    return b


def PC(t=1):       # a visor that rolls up over a cradle
    b = B(); b.box(-9.2, 9.2, -4.6, -3.9, 1.6, 6.4, 'dark', .2); R = 4.35
    for s in (-1, 1):
        b.lathe([(s*9.45, 4.0, 'gun'), (s*9.3, 4.5, 'steel_e'), (s*8.5, 4.6, 'steel'), (s*8.2, 4.3, 'steel_e'), (s*8.1, 3.6, 'gun')], ax='x', c=(0, 0, 5), seg=64); b.lathe([(s*9.3, 1.9, 'gun'), (s*9.5, 1.8, 'steel_e'), (s*9.62, 1.2, 'green'), (s*9.66, .5, 'steel_e')], ax='x', c=(0, 0, 5), seg=40)
    X = (-8.25, -8.05, -3, 3, 8.05, 8.25)
    def plate(r, th, a0, a1, m, xs=X, e='steel_e', n=24):       # a curved plate lying along x; angles in turns from +y up
        R_ = [[(x, C_((a0+(a1-a0)*i/n)*TAU)*q, 5+S1((a0+(a1-a0)*i/n)*TAU)*q) for i, q in [(i, r) for i in range(n+1)]+[(i, r-th) for i in range(n, -1, -1)]] for x in xs]; return skin(b, R_, lambda j, i: m if 1 < i < n-2 and 0 < j < len(xs)-2 else e if i <= n else 'gun')
    plate(3.7, .4, .5, .96, 'dark'); plate(3.85, .35, .17, .52, 'steel'); o = t*.23; plate(R, .45, -.10+o, .19+o, 'steel')
    for x in (-5.2, 0, 5.2): plate(R+.16, .25, -.06+o, .15+o, 'green' if x == 0 else 'steel_e', (x-1.3, x-1.2, x+1.2, x+1.3), n=12)
    plate(R+.1, .8, -.125+o, -.085+o, 'steel_e', n=6)
    b.hull([(x, y, z) for x in (-8.2, 8.2) for y, z in ((-4, .5), (4.5, .5), (4.5, 1.2), (3.4, 2.1), (-4, 2.1))], 'steel', .3)
    for x in (-6.2, -2.1, 2.1, 6.2): horn(b, [(x, -3.0, 4.6), (x, -2.0, 2.9), (x, 1.2, 2.5), (x, 3.3, 3.2)], (1.0, .7), (.8, .6), 'steel_e', n=14, e=4, k=5); horn(b, [(x, -1.6, 3.1), (x, .9, 2.95)], (.6, .3), (.6, .3), 'copper', n=10, e=4, k=2)
    for x in (-4.15, 4.15): b.box(x-1.3, x+1.3, -3.9, -3.55, 6.6, 7.1, 'lampg', .1)
    return b


# ---------- refits: the same pump and jacket in their new slots ----------
def old(*names):
    b = _f['B'](); g = _f
    if 'm_jacket' not in g: exec(compile(_s, 'fluid_head', 'exec'), g); ML[:] = g['ML']; M.update(g['M']); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})
    for n in names: b.add(g[n]().bm)
    return b


def PU():       # slots (0,0), (1,0), (0,1): both plungers stand in the long side, the manifold fills the short one
    old(); b = B(); g = _f; L = [(.5, .5), (19.5, .5), (19.5, 9.5), (9.5, 9.5), (9.5, 19.5), (.5, 19.5)]
    for x0, x1, y0, y1 in ((.5, 19.5, .5, 9.5), (.5, 9.5, .5, 19.5)): b.box(x0, x1, y0, y1, .1, 1.3, 'dark', .3)
    for y in (4.4, 15.6): b.lathe([(1.2, 3.4, 'steel_e'), (1.8, 3.4, 'steel'), (2.0, 2.8, 'pipe'), (5.2, 2.8, 'pipe_e'), (5.6, 3.2, 'blue'), (6.2, 3.0, 'blue_e'), (6.3, 1.25, 'steel_e'), (6.3, .95, 'black'), (5.4, .95, 'black')], seg=36, ax='z', c=(5.0, y, 0))
    for x in (3.2, 6.2): b.hull([(x+a, y, z) for a in (0, .7) for y, z in ((7.6, 1.2), (12.4, 1.2), (11, 8.6), (9, 8.6))], 'steel', .15)
    b.rod((2.8, 10, 8.0), (7.3, 10, 8.0), .8, 'gun', 18); b.hull([(x, y, z) for x in (4.1, 6.0) for y, z in ((3.4, 7.3), (16.6, 7.3), (16.6, 8.3), (3.4, 8.3), (10, 9.3))], 'blue', .2)
    for y in (4.4, 15.6): b.rod((5.05, y, 5.6), (5.05, y, 7.6), .6, 'steel_e', 18)
    sw = g['sweep']; sw(b, g['bend']([(6, 2.9, 2.9), (17.6, 2.9, 2.9), (17.6, 7.1, 2.9), (7, 7.1, 2.9)], 2, 6), 1.1, 'coil', 20); sw(b, g['bend']([(1.5, 15.6, 2.9), (1.5, 4.4, 2.9)], 1, 4), .8, 'coil', 18)
    b.box(10.6, 14.0, 1.2, 8.7, 1.2, 5.8, 'steel', .35); g['gauge'](b, (12.3, 8.6, 4.1), (0, 1, 0), .75); return g['lampb'](b, (18.4, 9.3, 1.0), (0, 1, 0))


def JA():       # the same coil plate; its foot slot (0,1,0) holds a header tank that feeds the coil
    b = old('m_jacket'); g = _f; sw = g['sweep']
    b.hull([(x, y, z) for x in (.6, 9.4) for y in (8.6, 19.4) for z in (.2, 1.4)], 'steel', .28)
    b.lathe([(1.3, 3.6, 'steel_e'), (1.8, 3.9, 'steel'), (2.2, 3.5, 'pipe'), (6.4, 3.5, 'pipe_e'), (6.6, 3.8, 'blue'), (7.3, 3.8, 'blue_e'), (7.5, 3.3, 'pipe'), (8.5, 2.2, 'pipe_e'), (8.9, 1.0, 'steel_e'), (9.5, .8, 'gun')], seg=48, ax='z', c=(5, 14.8, 0))
    sw(b, g['bend']([(5, 14.8, 8.6), (5, 14.8, 9.0), (5, 10.6, 8.6), (5, 8.4, 8.6)], .5, 4), .55, 'coil', 18) if False else None
    for x in (2.2, 7.8): sw(b, g['bend']([(x, 12.4, 3.2), (x, 10.2, 3.2), (x, 8.3, 3.2)], .6, 5), .75, 'coil', 18); b.lathe([(9.9, .8, 'pipe_e'), (10.0, 1.15, 'pipe'), (10.6, 1.15, 'pipe_e'), (10.7, .8, 'gun')], ax='y', c=(x, 0, 3.2), seg=20)
    for s in (-1, 1): b.hull([(5+s*x, y, z) for x, z in ((3.2, 1.3), (4.2, 1.3), (4.1, 4.6), (3.5, 4.6)) for y in (14.1, 15.5)], 'steel', .15)
    return g['gauge'](b, (5, 18.1, 4.4), (0, 1, 0), .75)


ITEMS = ['SA', 'SB', 'SC', 'WA', 'WB', 'WC', 'PA', 'PB', 'PC', 'PU', 'JA', 'PO', 'JO']; ITEMS = [k for k in ITEMS if k in opt.get('only', ','.join(ITEMS)).split(',')]
old()
FN = {}
for k_ in ITEMS:
    f_ = globals().get(k_)
    if k_[0] in 'SW' or k_ in ('PA', 'PB', 'PC'): FN[k_] = (lambda f: lambda: f(1))(f_); FN[k_+'0'] = (lambda f: lambda: f(0))(f_)
    else: FN[k_] = dict(PU=PU, JA=JA, PO=lambda: old('m_pump', 'm_pump1'), JO=lambda: old('m_jacket'))[k_]
ITEMS = list(FN)
for i_ in ITEMS: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN[i_]); RIG[i_] = lambda a, b, t: None
