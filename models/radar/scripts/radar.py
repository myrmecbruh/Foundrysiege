"""Radar, three designs (A, B, C). Built with the zapper's kit (zt.py) and the helpers of gases/scripts/gases.py.
Slot space x 10: 20 x 20 x 10, front = far y end; the head may stand above its slots. Each design has a fixed bed (0) and a head (1) that turns round x 10, y 10, modelled looking at the front.
The head stays within 10.4 of its axis, so it clears whatever stands in the next slots."""
_g = open(os.path.join(ROOT, 'gases/scripts/gases.py'), encoding='utf-8').read(); exec(compile(_g.split('# ---------- items')[0], 'gases_head', 'exec'), globals())
pair('gun_', '#4a5054', '#6c7276', '#8d9297', .62, .7, .46); pair('vio', '#4a148a', '#6d2fb4', '#8d9297', .61, None, .46)
M['scan'] = plain('cool_scan', '#c79bff', 0, .4, 3); GLOW = GLOW+('cool_scan',); ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})
box8 = lambda x0, x1, y0, y1, z0, z1, c=1: [(x, y, z) for z in (z0, z1) for x, y in ((x0+c, y0), (x1-c, y0), (x1, y0+c), (x1, y1-c), (x1-c, y1), (x0+c, y1), (x0, y1-c), (x0, y0+c))]
P2 = lambda s, L: [(10+s*x, y, z) for x, y, z in L]


def bed(b, m='dark'):       # chamfered plate that fits the frame's top
    b.hull(box8(.6, 19.4, .6, 19.4, .3, 2.3, 2.2), m, .35, 'gun', ins=.8, dep=-.2, minA=60); return b


# ---------- A: a wide bowed grille on a yoke, its horn held out in front, a block of counterweight behind ----------
def A0():
    b = bed(B()); b.lathe([(2.2, 7.4, 'steel_e'), (2.7, 7.7, 'steel'), (3.7, 7.7, 'dark'), (4.1, 6.6, 'gun')], seg=28, ax='z', c=(10, 10, 0))
    for x, y in ((3, 3), (17, 3), (3, 17), (17, 17)): b.hull(box8(x-1.7, x+1.7, y-1.7, y+1.7, 2.0, 4.2, .7), 'vio', .25); b.rod((x, y, 4.1), (x, y, 4.7), .7, 'steel_e', 6)
    return lampb(b, (10, 19.2, 1.3), (0, 1, 0))


def A1():
    b = B(); b.lathe([(4.0, 6.2, 'gun'), (4.3, 6.4, 'dark'), (5.6, 6.4, 'dark'), (6.6, 4.4, 'dark'), (8.2, 3.6, 'dark_e'), (8.6, 3.2, 'steel_e')], seg=28, ax='z', c=(10, 10, 0))
    for s in (-1, 1): b.hull(P2(s, [(x, y, z) for x in (2.2, 3.8) for y, z in ((6.6, 7.2), (12.0, 7.2), (11.0, 14.6), (8.6, 14.6))]), 'vio', .28, 'vio', ins=.5, dep=-.15, minA=12); b.rod((10+s*3.7, 9.8, 13.4), (10+s*4.5, 9.8, 13.4), 1.0, 'steel_e', 16)
    b.rod((6, 9.8, 13.4), (14, 9.8, 13.4), .8, 'steel', 14)
    # the grille: slats bowed left to right, each a little further forward towards the top and bottom edge
    R = 13.0; N = 12; W_ = .78; cx, cy = 10, 19.2
    pt = lambda a, r, z, k=0: (cx+r*S1(a), cy-r*C_(a)+k, z)
    for j in range(9):
        z = 7.6+j*1.6; k = .055*(z-14)**2*.55; w = W_*(1-.10*abs(j-4)/4*(abs(j-4) > 2))
        for i in range(N):
            a, c = -w+2*w*i/N, -w+2*w*(i+1)/N; b.hull([pt(q, r, z+h, k) for q in (a, c) for r in (R-.35, R+.15) for h in (-.42, .42)], 'steel_e' if j in (0, 8) else 'steel', 0)
    for a in (-.78, -.52, -.26, 0, .26, .52, .78):     # ribs behind
        L = [(z, .055*(z-14)**2*.55) for z in (7.4, 9.6, 11.8, 14, 16.2, 18.4, 20.6)]; L = L if abs(a) < .7 else L[1:-1]
        for (z0, k0), (z1, k1) in zip(L, L[1:]): b.hull([pt(a+q, r, z, k) for q in (-.028, .028) for z, k in ((z0, k0), (z1, k1)) for r in (R+.1, R+.95)], 'dark', 0)
    b.hull([(10+s*x, y, z) for s in (-1, 1) for x in (2.6,) for y, z in ((7.4, 11.6), (7.4, 16.2), (9.4, 12.2), (9.4, 15.2))], 'dark', .25, 'gun', ins=.4, dep=-.12, minA=6)
    # the horn on its two booms
    for z in (10.2, 17.8): sweep(b, bend([(10, 7.4, z), (10, 13.0, z+(1.2 if z < 14 else -1.2)), (10, 17.4, 14)], 2.4, 5), .42, 'steel', 10)
    b.hull([(10+s*x, y, 14+t*h) for s in (-1, 1) for t in (-1, 1) for x, y, h in ((.8, 19.0, .8), (1.0, 17.4, 1.2), (1.9, 15.7, 2.0))], 'vio', .15); b.box(8.6, 11.4, 15.3, 15.72, 12.6, 15.4, 'scan', .1)
    # counterweight
    b.hull(box8(5.6, 14.4, 1.0, 4.4, 9.6, 14.6, .8), 'gun_', .35, 'gun', ins=.6, dep=-.15, minA=14)
    for x in (7.2, 10, 12.8): b.box(x-.7, x+.7, .7, 1.2, 10.4, 13.8, 'dark', .12)
    for s in (-1, 1): b.hull(P2(s, [(x, y, z) for x in (2.7, 3.7) for y, z in ((3.6, 10.4), (3.6, 12.0), (9.4, 12.6), (9.4, 14.2))]), 'steel', .15)
    return b


# ---------- B: a leaning slab of armour with a face of six-sided eyes on both sides ----------
def B0():
    b = bed(B()); b.hull(box8(2.6, 17.4, 2.6, 17.4, 2.0, 4.0, 3.2), 'gun_', .4); b.lathe([(3.8, 6.8, 'steel_e'), (4.6, 6.8, 'gun')], seg=28, ax='z', c=(10, 10, 0)); return lampb(b, (10, 19.2, 1.3), (0, 1, 0))


def B1():
    b = B(); b.lathe([(4.6, 6.4, 'dark'), (6.0, 6.4, 'dark_e'), (6.5, 5.6, 'dark')], seg=28, ax='z', c=(10, 10, 0))
    O = lambda u, v, d, s: (10+s*u, 10+s*(d+1.5+(5.2-v)*-.02), v)       # both faces upright, back to back
    H = [(-6.4, 6.8), (6.4, 6.8), (9.2, 10.2), (9.2, 17.6), (6.6, 21.2), (-6.6, 21.2), (-9.2, 17.6), (-9.2, 10.2)]
    b.hull([(10+x, 10+y, z) for x, z in H for y in (-2.3, 2.3)], 'dark', .45)
    for s in (-1, 1):
        b.hull([(10+x*.86, 10+s*y, 14+(z-14)*.86) for x, z in H for y in (2.2, 2.75)], 'gun', .15)
        for i in range(-3, 4):
            for j in range(-2, 3):
                x = i*2.28; z = 14+j*2.62+(1.31 if i % 2 else 0)
                if z > 19.2 or z < 9.4 or abs(i) == 3 and not 10 < z < 18: continue
                b.lathe([(10+s*2.7, 1.38, 'steel'), (10+s*3.1, 1.38, 'steel_e'), (10+s*3.25, 1.2, 'steel_e'), (10+s*3.27, .95, 'scan' if (i*2+j*3) % 5 == 0 else 'copper'), (10+s*3.12, .3, 'black')], seg=6, ax='y', c=(10+x, 0, z), a0=math.pi/2)
        for q in (-1, 1): b.hull([(10+q*x, 10+s*y, z) for x in (4.2, 6.0) for y, z in ((2.2, 6.4), (6.0, 6.4), (5.6, 7.6), (2.2, 11.4))], 'vio', .25)
    for q in (-1, 1):
        b.hull([(10+q*x, 10+y, z) for y in (-3.0, 3.0) for x, z in ((8.6, 10.4), (9.9, 11.2), (9.9, 16.6), (8.6, 17.4))], 'vio', .3)
        b.hull([(10+q*x, 10+y, z) for y in (-2.7, 2.7) for x, z in ((1.0, 20.9), (6.2, 20.9), (5.4, 22.3), (1.4, 22.3))], 'vio', .3)
    b.lathe([(21.0, .8, 'steel_e'), (24.2, .5, 'steel'), (24.4, .9, 'dark'), (25.0, .9, 'scan'), (25.3, .5, 'dark')], seg=12, ax='z', c=(10, 10, 0)); return b


# ---------- C: a great square ear trumpet, folded up from a drum that rolls on a ring of wheels ----------
def C0():
    b = bed(B(), 'gun_'); b.lathe([(2.2, 8.6, 'steel'), (2.6, 8.8, 'steel_e'), (3.2, 8.8, 'steel_e'), (3.3, 7.4, 'gun')], seg=32, ax='z', c=(10, 10, 0))
    for k in range(4): a = k*math.pi/2; b.hull([(10+C_(a)*r-S1(a)*w, 10+S1(a)*r+C_(a)*w, z) for w in (-2, 2) for r, z in ((8.7, 2.1), (9.3, 2.1), (8.7, 3.6), (9.0, 3.6))], 'vio', .2)
    return lampb(b, (10, 19.2, 1.3), (0, 1, 0))


def C1():
    b = B()
    for k in range(8): a = k*math.pi/4+.39; u = V((C_(a), S1(a), 0)); b.rod(V((10, 10, 4.1))+u*6.6, V((10, 10, 4.1))+u*8.4, .85, 'steel_e', 14)
    b.lathe([(4.4, 8.0, 'dark'), (5.6, 8.0, 'dark_e'), (6.0, 7.4, 'dark'), (6.1, 3.0, 'dark')], seg=32, ax='z', c=(10, 10, 0))
    z = 10.6      # the drum the trumpet grows from, lying left to right
    b.lathe([(4.8, 3.0, 'steel_e'), (5.2, 3.8, 'gun_'), (14.8, 3.8, 'gun__e'), (15.2, 3.0, 'steel_e')], seg=24, ax='x', c=(0, 6.2, z))
    for s in (-1, 1):
        b.hull(P2(s, [(x, y, w) for x in (5.4, 7.0) for y, w in ((2.6, 5.8), (12.6, 5.8), (8.4, 13.4), (4.4, 13.4))]), 'vio', .3, 'vio', ins=.6, dep=-.16, minA=16)
        b.rod((10+s*6.9, 6.2, z), (10+s*7.8, 6.2, z), 1.5, 'steel_e', 18); b.rod((10+s*7.7, 6.2, z), (10+s*8.1, 6.2, z), .7, 'gun', 6)
    # trumpet: four walls round an opening that looks forward and a little up
    ax = V((0, .82, .57)); up = V((0, -.57, .82)); o = V((10, 6.8, z+.6)); F = lambda t, x, h: o+ax*t+V((x, 0, 0))+up*h
    S_ = [(1.5, 2.2, 2.0), (5.0, 3.4, 2.9), (8.2, 5.2, 4.4), (10.6, 7.6, 6.2)]; S_ = [(t, w, h) for t, w, h in S_]
    for (t0, w0, h0), (t1, w1, h1) in zip(S_, S_[1:]):
        for s in (-1, 1):
            b.hull([F(t, x, s*h+d) for t, w, h in ((t0, w0, h0), (t1, w1, h1)) for x in (-w, w) for d in (0, s*.55)], 'steel', .1)
            b.hull([F(t, s*w+d, x) for t, w, h in ((t0, w0, h0), (t1, w1, h1)) for x in (-h, h) for d in (0, s*.55)], 'steel', .1)
    t, w, h = S_[-1]
    for s in (-1, 1): b.hull([F(t+d, x, s*h+e) for d in (-.5, .5) for x in (-w-1.0, w+1.0) for e in (-.1*s, s*1.0)], 'vio', .2); b.hull([F(t+d, s*w+e, x) for d in (-.5, .5) for x in (-h, h) for e in (-.1*s, s*1.0)], 'vio', .2)
    for t, w, h in S_[1:3]:
        for s in (-1, 1): b.hull([F(t+d, x, s*(h+.5)+e) for d in (-.3, .3) for x in (-w-.9, w+.9) for e in (0, s*.45)], 'dark', .08); b.hull([F(t+d, s*(w+.5)+e, x) for d in (-.3, .3) for x in (-h-.5, h+.5) for e in (0, s*.45)], 'dark', .08)
    b.hull([F(2.2+d, x, y) for d in (0, .5) for x in (-2.3, 2.3) for y in (-2.0, 2.0)], 'scan', .05)
    for s in (-1, 1): b.rod((10+s*5.6, 12.0, 6.2), F(8.4, s*6.2, -4.6), .55, 'steel_e', 12); b.rod((10+s*5.6, 12.0, 6.2), (10+s*5.6, 12.6, 9.0), .8, 'gun_', 12)
    return b


ITEMS = [d+p for d in 'ABC' for p in '01']; SMALL = ()
FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None


def smooth(me):
    for f in me.polygons: f.use_smooth = True
    me.set_sharp_from_angle(angle=40*D2R)
