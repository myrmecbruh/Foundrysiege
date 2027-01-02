"""Second round (user's notes, Jan 1 2027). Solar: rises above the roof, opens like a flower by day, follows the sun, and the bottom box flows into the body. Jacket: the pump hangs on the backplate, the coil shows on both sides.
Same space and same look.py as looks.py: python zt.py -- designs=looks2.py extra=look.py out=/folder [only=SD]"""
ONLY = opt.get('only', 'SD,SE,SF,JB').split(',')
_k = open(os.path.join(BASE, 'looks.py'), encoding='utf-8').read(); exec(compile(_k.split("ITEMS = ['SA'")[0], 'looks_head', 'exec'), globals())
HZ, TILT = 27.2, 34


def body(b, kind=0, lip=14.2, flare=3.1, well=False):       # one skin: the narrow foot swells out into the round-cornered bowl under the roof
    n = 88; e = 9; S = [(.3, -.35, 0, 'gun'), (.6, 0, 0, 'steel_e'), (1.6, .05, 0, 'dark'), (1.75, 0, 0, 'steel_e'), (6.0, 0, 0, 'steel'), (10.0, 0, 0, 'steel')]
    S += [(10.0+flare*S1(k/11*math.pi/2), 0, 1-C_(k/11*math.pi/2), 'steel') for k in range(1, 12)]+[(lip-.35, 0, 1, 'steel'), (lip, -.35, 1, 'steel_e'), (lip, -1.2, 1, 'steel_e'), (lip-.4, -1.5, 1, 'steel_e'), (12.4, -2.0, 1, 'gun')]
    if well: S[-1:] = [(12.7, -2.0, 1, 'dark'), (11.1, -6.3, 1, 'gun')]
    R = []
    for z, g, q, _ in S: y1 = -.6+(9.4+.6)*q; cy, hy = (y1-9.4)/2, (y1+9.4)/2; R.append([(se(C_((i+.5)*TAU/n), e)*(9.4+g), cy+se(S1((i+.5)*TAU/n), e)*(hy+g), z) for i in range(n)])
    skin(b, R, lambda j, i: S[j+1][3])
    for s in (-1, 1): horn(b, [(s*5.9, -9.35, 2.6), (s*5.9, -9.5, 6.5), (s*5.9, -9.5, 11), (s*5.9, -9.35, 13.2)], (2.4, .5), (3.4, .5), 'steel_e', n=18, e=5, k=4)
    if kind == 0:
        for k in range(5): horn(b, [(-3.4, -9.35, 3.0+k*1.0), (0, -9.5, 3.0+k*1.0), (3.4, -9.35, 3.0+k*1.0)], (.5, .4), (.5, .4), 'gun', (0, .3, .95), n=12, e=5, k=3)
    if kind == 1:
        for x in (-2.1, 2.1): b.lathe([(-9.2, 2.0, 'gun'), (-9.45, 1.9, 'steel_e'), (-9.6, 1.5, 'steel'), (-9.5, 1.2, 'copper_e'), (-9.6, .8, 'copper'), (-9.65, .3, 'steel_e')], ax='y', c=(x, 0, 5.4), seg=36)
    if kind == 2:
        for k in range(7): horn(b, [(-3.3+k*1.1, -9.3, 2.6), (-3.3+k*1.1, -9.55, 5.6), (-3.3+k*1.1, -9.3, 9.4)], (.45, .5), (.45, .5), 'steel_e', n=12, e=5, k=4)
    horn(b, [(-3.2, -9.35, 11.6), (0, -9.52, 11.6), (3.2, -9.35, 11.6)], (.9, .35), (.9, .35), 'yel', (0, 0, 1), n=12, e=5, k=3); return b


def stem(b, t, z1, r=3.1):       # three sleeves that slide out of the bowl
    z0 = 11.6; b.lathe([(12.3, r+2.2, 'gun'), (12.5, r+2.6, 'steel_e'), (13.0, r+2.5, 'steel'), (13.3, r+1.6, 'steel_e'), (13.4, r, 'gun')], ax='z', seg=56)
    for i in range(3):
        q = r-i*.65; a = z0+(z1-z0)*i/3.4*t; c = a+(z1-z0)/3.4*t+max(1.4, (z1-z0)*(1-t)*.9) if i < 2 else z1; c = min(c, z1); b.lathe([(a, q, 'gun'), (a+.1, q, 'steel' if i == 0 else 'steel_e'), (c-.8, q, 'steel_e'), (c-.7, q+.25, 'steel'), (c-.1, q+.25, 'steel_e'), (c, q-.3, 'gun')], ax='z', seg=40)
    return b


def petal(L, W, tip=.5, cup=.05, m='steel', rows=5, cols=2, yel=False, y0=0., th=.55):       # drawn along +y, hinge at 0, cells above, armour below
    b = B(); w = lambda u: max(.12, W*(min(1, .42+1.25*u) if u < .46 else (1-((u-.46)/.54)**2.2*(1-tip)))); R = []; N = 14; n = 12; zc = lambda x: cup*x*x
    for j in range(N+1):
        u = j/N; y = y0+(L-y0)*u; X = [-w(u)+2*w(u)*i/n for i in range(n+1)]; g = .12 if j in (0, N) else 0; R.append([(x, y, zc(x)-g) for x in X]+[(x*.96, y, zc(x)-th+g-(.25*(1-(x/w(u))**2))) for x in X[::-1]])
    skin(b, R, lambda j, i: 'steel_e' if i < n or i in (n, 2*n+1) else m)
    rib = [(0, y0+(L-y0)*u, -th-.3) for u in (.04, .5, .93)]; horn(b, rib, (1.3, .5), (.6, .35), 'yel' if yel else 'steel_e', n=14, e=5, k=4)
    for r in range(rows):
        for c in range(cols):
            P = []
            for dr, dc in ((.03, .03), (.03, .97), (.97, .97), (.97, .03)):
                u = .07+.87*(r+dr)/rows; f = (c+dc)/cols*2-1; x = f*(w(u)-.28); P += [(x, y0+(L-y0)*u, zc(x)+h) for h in (-.02, .17)]
            b.hull(P, 'cell' if (r+c) % 2 else 'cell2', .04)
    return b


def lift(b, t, a, r, z): bmesh.ops.transform(t.bm, matrix=Mx.Translation((0, 0, z)) @ Mx.Rotation(a*D2R, 4, 'Z') @ Mx.Translation((0, r, 0)), verts=t.bm.verts); return b.add(t.bm)
def up(t, a): bmesh.ops.transform(t.bm, matrix=Mx.Rotation(a*D2R, 4, 'X'), verts=t.bm.verts); return t
def knuckle(t, w=.7, r=.5): return t.lathe([(-w, r*.7, 'gun'), (-w+.08, r, 'steel_e'), (w-.08, r, 'steel_e'), (w, r*.7, 'gun')], ax='x', c=(0, 0, -.3), seg=20)


def neck(b, t, z):       # the fork the head turns in
    for s in (-1, 1): b.hull([(s*x, y, z+h) for x in (1.9, 2.6) for y, h in ((-1.2, -3.6), (1.2, -3.6), (.8, -.6), (-.8, -.6))], 'steel', .2); joint_(b, (s*2.3, 0, z-1.1), .95, .55)
    return b.lathe([(z-4.2, 2.3, 'gun'), (z-4.0, 2.9, 'steel_e'), (z-3.4, 2.9, 'steel'), (z-3.2, 2.4, 'steel_e')], ax='z', seg=40)


def heart(r, h=1.0, m='yel'):       # the middle of the flower
    return B().lathe([(-1.5, r*.5, 'gun'), (-1.3, r*.8, 'steel_e'), (-.5, r, 'steel'), (.1, r, 'steel_e'), (.25, r*.93, m), (.45, r*.84, m+'_e'), (.5, r*.78, 'gun'), (.45, r*.72, 'cell'), (h*.8, r*.45, 'cell2'), (h, .05, 'cell2')], ax='z', seg=48)


def head(b, h, t, z): turn(b, h, (0, 0, z-1.1*(1 if t > .5 else 0)), TILT*t, 'X'); return b


# ---------- Solar D: tulip. Eight broad petals, one layer; shut they stand as a bud ----------
def SD(t=1):
    z = HZ if t > .5 else 13.2; b = stem(body(B()), t, z-3.8 if t > .5 else 12.9); h = heart(2.9)
    if t > .5: neck(b, t, z)
    for k in range(8): lift(h, up(knuckle(petal(6.35, 2.35, .42, .045, yel=k % 4 == 0)), 9 if t > .5 else 97), k*45, 2.75, .1)
    return head(b, h, t, z)


# ---------- Solar E: lotus. Six wide outer petals, six narrow inner ones standing steeper ----------
def SE(t=1):
    z = HZ if t > .5 else 13.5; b = stem(body(B(), 1), t, z-3.8 if t > .5 else 12.8); h = heart(1.9, 1.3)
    if t > .5: neck(b, t, z)
    h.lathe([(-1.2, 2.2, 'gun'), (-1.0, 3.3, 'steel_e'), (-.4, 3.3, 'steel'), (-.2, 2.9, 'steel_e')], ax='z', seg=48)
    for k in range(6): lift(h, up(knuckle(petal(6.1, 3.05, .12, .05, rows=5, cols=3, yel=k % 3 == 0), .9), 4 if t > .5 else 92), k*60, 3.05, -.3)
    for k in range(6): lift(h, up(knuckle(petal(4.5, 1.65, .12, .07, m='dark', rows=4, cols=2)), 30 if t > .5 else 93), k*60+30, 1.85, .2)
    return head(b, h, t, z)


# ---------- Solar F: fan. Twelve blades lie stacked, then sweep round into a full disc ----------
def SF(t=1):
    z = HZ if t > .5 else 15.2; b = stem(body(B(), 2), t, z-3.8 if t > .5 else 13.6, 2.9); N = 12; h = B()
    if t > .5: neck(b, t, z)
    for k in range(N):
        q = B(); w = lambda y: y*math.tan(math.pi/N)*1.03; r0, r1 = 1.7, 9.15; o = [(x*w(r0), r0) for x in (-1, 1)]+[(C_(math.pi/2-a)*r1, S1(math.pi/2-a)*r1) for a in (math.pi/N*1.03*f for f in (1, .5, 0, -.5, -1))]
        q.hull([(x, y, v) for x, y in o for v in (-.1, .12)], 'steel_e', .05); horn(q, [(0, 1.6, -.22), (0, 8.8, -.2)], (.9, .25), (.5, .2), 'yel' if k % 6 == 0 else 'steel', n=12, e=5, k=2)
        for r in range(5):
            y0, y1 = 2.5+r*1.27, 2.5+(r+1)*1.27-.1
            for s in (-1, 1): q.hull([(s*x, y, v) for x, y in ((.07, y0), (w(y0)-.14, y0), (w(y1)-.14, y1), (.07, y1)) for v in (.1, .22)], 'cell' if (r+(s > 0)) % 2 else 'cell2', .03)
        lift(h, q, k*360/N if t > .5 else k*1.3-7, 0, (.0 if t > .5 else -1.9)+k*(.035 if t > .5 else .36))
    h.lathe([(-2.6, 1.2, 'gun'), (-2.3, 2.0, 'steel_e'), (-.6, 2.0, 'steel'), (-.5, 1.5, 'gun'), (2.5 if t < .5 else .7, 1.5, 'steel_e'), (2.7 if t < .5 else .9, 1.9, 'yel'), (3.1 if t < .5 else 1.3, 1.8, 'yel_e'), (3.4 if t < .5 else 1.6, 1.2, 'steel_e'), (3.5 if t < .5 else 1.7, .1, 'steel')], ax='z', seg=44)
    return head(b, h, t, z)


# ---------- the water jacket: an open frame, coil on both sides of a slim plate, the pump hung on that plate ----------
def JB():
    old(); b = B(); g = _f; sw, bend_ = g['sweep'], g['bend']; b.box(1.4, 18.6, 4.5, 5.5, 1.2, 18.8, 'dark', .15)
    for x in (.3, 18.1): b.box(x, x+1.6, 2.8, 7.2, .2, 19.7, 'steel', .28)
    for z in (.2, 18.4): b.box(1.6, 18.4, 3.0, 7.0, z, z+1.3, 'steel', .25)
    for y, s in ((7.0, 1), (3.0, -1)):
        zs = [3.2+i*2.7 for i in range(6)]; W = [(3.4, y, zs[0])]
        for i, z in enumerate(zs): a, c = (3.4, 16.6) if i % 2 == 0 else (16.6, 3.4); W += ([] if i == 0 else [(a, y, z)])+[(c, y, z)]
        sw(b, bend_(W, 1.3, 6), .82, 'coil', 20)
        for x in (6.4, 13.6) if s < 0 else (13.6,): b.box(x-.45, x+.45, min(y-s*1.6, y+s*1.1), max(y-s*1.6, y+s*1.1), 1.4, 18.6, 'blue', .14)
    for x in (3.4, 16.6): b.lathe([(2.9, 1.0, 'gun'), (3.1, 1.25, 'pipe_e'), (6.9, 1.25, 'pipe'), (7.1, 1.0, 'gun')], ax='y', c=(x, 0, 3.2 if x < 9 else 3.2), seg=22)
    for x in (1.9, 8.1):       # two brackets from the plate through the coil carry the pump, clear of the floor
        b.hull([(x+a, y, z) for a in (-.45, .45) for y, z in ((5.4, 1.6), (5.4, 9.0), (10.6, 8.3), (16.6, 6.0), (16.6, 5.0), (10.6, 2.6))], 'steel', .18); b.bolts([(x, 5.6, z) for z in ()], r=.3, h=.3)
    b.lathe([(9.2, 2.4, 'gun'), (9.4, 3.1, 'steel_e'), (10.2, 3.1, 'steel'), (10.4, 2.75, 'pipe'), (14.2, 2.75, 'pipe_e'), (14.4, 3.1, 'blue'), (15.3, 3.1, 'blue_e'), (15.5, 2.7, 'steel_e'), (17.3, 2.5, 'steel'), (17.9, 1.9, 'steel_e'), (18.1, 1.2, 'gun')], ax='y', c=(5, 0, 5.3), seg=48)
    for k in range(6): a = k*TAU/6; b.bolts([(5+2.85*C_(a), 15.45, 5.3+2.85*S1(a))], (0, 1, 0), .24, .3)
    sw(b, bend_([(5, 12.4, 7.6), (5, 12.4, 9.1), (5, 9.6, 9.1), (5, 7.4, 8.6)], .8, 6), .7, 'coil', 18)
    sw(b, bend_([(7.4, 13.0, 4.0), (9.1, 13.0, 3.2), (9.1, 9.4, 3.2), (9.1, 7.2, 3.2)], .8, 6), .7, 'coil', 18)
    b.box(8.2, 11.8, 6.0, 9.0, 17.0, 19.8, 'blue', .3); g['gauge'](b, (9.2, 8.9, 18.5), (0, 1, 0), .6); return g['lampb'](b, (11.0, 8.9, 18.5), (0, 1, 0))


old(); FN = {}
for k_ in ONLY:
    f_ = globals()[k_]
    if k_[0] == 'S': FN[k_] = (lambda f: lambda: f(1))(f_); FN[k_+'0'] = (lambda f: lambda: f(0))(f_)
    else: FN[k_] = f_
ITEMS = list(FN)
for i_ in ITEMS: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN[i_]); RIG[i_] = lambda a, b, t: None
