"""The Lab in the game (user, Dec 27, on the picker): "Microscope arm from B. Coil column from A. Take sled column from A and extend the tunnel out further, and keep tunnel integrated with main box body".
lab0 fixed: the box whose left half is the tunnel, which runs on along the arm; the bow; the coil column. lab1 the sled (drawn at the loading end, y 34.5 in slot space). lab2 the wheel of lenses under the column, lab3 the head of the column, both round the tower's axis.
The find on the sled is the game's own artifact model. Slots and dm as in lab2.py; the baked parts are moved to the corner of the slots (x+10, y+20).
Stills and check: designs=lab_game.py extra=lab2_look.py out=/folder only=G [hi=1 rounder]. Bake: run_all.py"""
_l2 = open(os.path.join(ROOT, 'lab/scripts/lab2.py'), encoding='utf-8').read(); exec(compile(_l2.split('# ---------- A: the scanner. The find')[0], 'lab2_head', 'exec'), globals())
if not opt.get('hi'):       # fewer sides for the game
    _lt, _rd, _hu, _hn, _bl, _rg, _pi = B.lathe, B.rod, B.hull, horn, block, ring, pipe
    B.lathe = lambda s, prof, m='steel', seg=8, **k: _lt(s, prof, m, 6 if seg <= 6 else (lambda r: 6 if r < .45 else 8 if r < .9 else 12 if r < 1.6 else 14 if r < 3 else 20)(max(p[1] for p in prof)), **k)
    B.rod = lambda s, p, q, r, m='steel', seg=8, r2=None: _rd(s, p, q, r, m, 6 if r < .6 else 10, r2)
    B.hull = lambda s, pts, m='steel', bev=.12, *a, **k: _hu(s, pts, m, 0, *a, **k)
    def horn(b, P, z0, z1, m='steel', side=(1, 0, 0), n=8, e=3.2, k=2): return _hn(b, P, z0, z1, m, side, min(n, 14 if n > 24 else 6), e, min(k, 6 if n > 24 else 2))
    def block(b, x0, x1, y0, y1, z, m, e=9, n=56): return _bl(b, x0, x1, y0, y1, z, m, e, 20 if n > 48 else 12)
    def ring(b, prof, seg=20, c=(0, 0, 0), ax='z'): return _rg(b, prof, min(seg, 18), c, ax)
    def pipe(b, P, r, m='copper', rad=1.): return sweep(b, bend([V(p) for p in P], rad, 2), r, m, 6)
TZ, TR = 5.5, 3.35       # the bore: its middle height and radius
N_ = 48 if opt.get('hi') else 20
EXT = lambda a, g=0.: (AMX+se(C_(a), 7)*(4.4+g), 5.4+se(S1(a), 7)*(4.3+g))       # the outside of the tunnel, the same section as the box: x -9.4..-.6, z 1.1..9.7


def tun(b, y0, y1, arcs=None, m='steel', g=0., ch=.18, r=TR):       # a length of tunnel wall from y0 to y1, all round or only over some arcs (degrees)
    for a0, a1 in (arcs or [(0, 360)]):
        full = a1-a0 >= 360; k = N_ if full else max(3, round(N_*(a1-a0)/360)); T = [math.radians(a0+(a1-a0)*(i+(.5 if full else 0))/k) for i in range(k if full else k+1)]; R = []
        O = lambda y, d: [(EXT(a, g-d)[0], y, EXT(a, g-d)[1]) for a in T]; I = lambda y, d: [(AMX+C_(a)*(r+d), y, TZ+S1(a)*(r+d)) for a in T]
        if full: R = [O(y0, ch), O(y0+ch, 0), O(y1-ch, 0), O(y1, ch), I(y1, ch), I(y1-ch, 0), I(y0+ch, 0), I(y0, ch), O(y0, ch)]; M_ = ['steel_e', m, 'steel_e', 'steel_e', 'steel_e', 'gun', 'gun', 'steel_e']; skin(b, R, lambda j, i: M_[j], False)
        else: skin(b, [O(y, d)+I(y, d)[::-1] for y, d in ((y0, ch), (y0+ch, 0), (y1-ch, 0), (y1, ch))], m)
    return b


def G0():
    b = plinth(B())
    # the box: right half solid, left half the tunnel; both have the same top and the same chamfer
    block(b, -1.6, 9.4, -19.3, -.8, 1.1, [(-.2, 0, ''), (0, .25, 'steel_e'), (0, 8.35, 'steel'), (-.25, 8.6, 'steel_e'), (-1.1, 8.6, 'steel_e'), (-1.3, 8.4, 'dark')], 12)
    FL = [(-148, 148)]; UP_ = [(-218, 38)]; BO = [(32, 148), (212, 328)]
    tun(b, -19.3, -17.9); b.lathe([(-19.0, 3.5, 'gun'), (-18.6, 3.4, 'gun'), (-18.5, 2.8, 'scan'), (-18.5, 2.3, 'gun'), (-18.4, .1, 'gun')], ax='y', c=(AMX, 0, TZ), seg=40)
    tun(b, -17.9, -11.9, UP_, ch=.02); tun(b, -11.9, -9.7); tun(b, -9.7, -6.9, FL, ch=.02); tun(b, -6.9, -5.3); tun(b, -5.3, -2.5, FL, ch=.02); tun(b, -2.5, -.3)
    # and on along the arm, a third longer than the sketch: three windows on both sides
    tun(b, -.3, 1.4); tun(b, 1.4, 3.7, BO, ch=.02); tun(b, 3.7, 5.0); tun(b, 5.0, 7.3, BO, ch=.02); tun(b, 7.3, 8.6); tun(b, 8.6, 10.6, BO, ch=.02); tun(b, 10.6, 12.6, m='steel')
    ring(b, [(12.4, 3.4, 'gun'), (12.4, 4.25, 'steel_e'), (12.9, 4.25, 'vio'), (13.2, 3.9, 'steel_e'), (13.2, 3.5, 'scan'), (12.6, 3.3, 'scan')], 64, (AMX, 0, TZ), 'y')
    for y in (-8.3, -3.9, 2.55, 6.15, 9.6): ring(b, [(y-.35, 3.45, 'gun'), (y-.35, 3.95, 'copper'), (y+.35, 3.95, 'copper_e'), (y+.35, 3.45, 'gun'), (y+.2, 3.25, 'scan'), (y-.2, 3.25, 'scan')], 40, (AMX, 0, TZ), 'y')       # a coil stands in every window
    for y0, y1 in ((-11.4, -.9), (.2, 12.0)):       # ribs along the top, paint on the crown
        for x in (-7.2, -2.8): horn(b, [(x, y0, 9.6), (x, (y0+y1)/2, 9.65), (x, y1, 9.6)], (.7, .5), (.7, .5), 'steel_e', (1, 0, 0), k=1)
    for y in (-10.8, -6.1, -1.4, 4.35, 7.95, 11.6): horn(b, [(-6.6, y, 9.7), (-5, y, 9.72), (-3.4, y, 9.7)], (.9, .4), (.9, .4), 'vio' if y in (-1.4, 11.6) else 'gun', (0, 1, 0), k=1)
    # the track: through the tunnel and out to the end of the arm
    for s in (-1, 1):
        rail(b, [(AMX+s*2.0, -17.6, 2.65), (AMX+s*2.0, 0, 2.65), (AMX+s*2.0, 18.4, 2.65)], .7, .5, 'steel_e', *([] if opt.get('hi') else [(1, 0, 0), 1])); block(b, AMX+s*2.0-.75, AMX+s*2.0+.75, 13.1, 18.4, 1.2, [(-.1, 0, ''), (0, .1, 'steel_e'), (0, 1.1, 'steel'), (-.15, 1.25, 'steel_e')], 7)
        block(b, AMX+s*2.9-1.0, AMX+s*2.9+1.0, 17.6, 19.3, 1.2, SH(2.6, 'vio'), 6); b.lathe([(-1.0, .3, 'gun'), (-.9, .6, 'steel_e'), (.2, .6, 'gun'), (.3, .3, 'gun')], ax='y', c=(AMX+s*2.0, 17.6, 3.0), seg=20)
    pipe(b, [(-9.0, 13.0, 1.9), (-9.0, 15, 1.9), (-9.0, 18.0, 1.9)], .28, 'copper', .5); pipe(b, [(-1.0, 13.0, 1.9), (-1.0, 15, 1.9), (-1.0, 18.0, 1.9)], .28, 'black', .5)
    # the well over the place where the sled stops
    ring(b, [(9.2, 3.5, 'gun'), (9.2, 4.2, 'steel_e'), (9.9, 4.2, 'steel'), (10.1, 3.9, 'steel_e'), (10.0, 3.45, 'gun')], 48, (TWX, TWY, 0))
    # microscope arm: the bow from the right of the box up and over to the column, with its focus wheels
    horn(b, [(5.6, -14.4, 9.0), (6.2, -14.4, 12.0), (5.2, -14.6, 15.0), (2.4, -14.9, 17.0), (-1.4, -15, 17.4)], (8.6, 5.6), (7.0, 3.6), 'steel', (0, 1, 0), n=36, e=5, k=9)
    horn(b, [(8.7, -14.4, 10.0), (9.05, -14.4, 12.0), (8.0, -14.5, 15.4), (5.4, -14.8, 18.2)], (4.2, .7), (3.4, .5), 'vio', (0, 1, 0), n=20, e=5, k=8)
    for s in (-1, 1): horn(b, [(5.6, -14.4+s*4.35, 9.6), (6.2, -14.4+s*4.35, 12.0), (5.0, -14.6+s*4.0, 14.8), (2.6, -14.9+s*3.6, 16.5)], (.7, 2.0), (.5, 1.2), 'steel_e', (0, 1, 0), k=8, e=5)
    b.rod((5.9, -10.4, 13.0), (5.9, -7.6, 13.0), .8, 'steel_e', 24)
    for y, r, w, k in ((-8.4, 2.6, .8, 18), (-7.0, 1.6, .6, 12)):
        b.lathe([(-w, r*.8, 'gun'), (-w+.1, r, 'steel_e'), (w-.1, r, 'steel'), (w, r*.8, 'steel_e'), (w, r*.45, 'vio'), (w+.12, r*.35, 'steel_e'), (w+.12, .05, 'steel_e')], ax='y', c=(5.9, y, 13.0), seg=40)
        for i in range(k): a = i*math.tau/k; b.hull([(5.9+C_(a)*q-S1(a)*e*r*.07, y+d, 13.0+S1(a)*q+C_(a)*e*r*.07) for q in (r*.96, r*1.06) for e in (-1, 1) for d in (-w*.8, w*.8)], 'steel_e', .02)
    # the rest of the box: gauges, a grille, drawers, a lamp that lights the well
    for x, z, r in ((2.7, 6.9, 1.35), (6.6, 6.9, 1.35)): gauge(b, (x, -.95, z), (0, 1, 0), r)
    for k in range(3): horn(b, [(1.2, -.78, 2.6+k*.95), (4.7, -.68, 2.6+k*.95), (8.2, -.78, 2.6+k*.95)], (.5, .3), (.5, .3), 'vio' if k == 2 else 'gun', (0, 0, 1), k=1)
    for k in range(4): block(b, 1.6+k*1.8, 2.6+k*1.8, -6.2, -1.8, 9.4, SH(.8, 'gun'), 5)
    for x in (-4.9, 4.4): block(b, x-3.6, x+3.6, -19.6, -19.2, 2.2, [(-.08, 0, 'steel_e'), (0, .1, 'steel_e'), (0, 6.2, 'steel'), (-.08, 6.3, 'steel_e')], 12); horn(b, [(x-1.2, -19.55, 6.6), (x, -19.77, 6.6), (x+1.2, -19.55, 6.6)], (.4, .2), (.4, .2), 'vio' if x > 0 else 'gun', (0, 0, 1), k=2)
    for y in (-15.0, -5.6): block(b, 9.2, 9.6, y-3.6, y+3.6, 2.2, [(-.08, 0, 'steel_e'), (0, .1, 'steel_e'), (0, 6.2, 'steel'), (-.08, 6.3, 'steel_e')], 12); horn(b, [(9.55, y-1.2, 6.6), (9.77, y, 6.6), (9.55, y+1.2, 6.6)], (.4, .2), (.4, .2), 'gun', (0, 0, 1), k=2)
    horn(b, [(-1.6, -9.6, 9.5), (-1.2, -9.4, 12.0), (-2.0, -10.4, 13.6), (-2.8, -11.6, 13.6)], (.7, .7), (.55, .55), 'gun', k=5, e=2); t = B(); t.lathe([(0, .5, 'gun'), (.3, 1.0, 'steel_e'), (1.4, 1.3, 'vio'), (1.6, 1.2, 'steel_e'), (1.45, 1.0, 'eye'), (1.5, .05, 'eye')], ax='z', seg=30); aimed(b, t, (-2.8, -11.5, 13.7), (-2.2, -3.5, -3.6))
    pipe(b, [(3.4, -18.4, 9.4), (3.4, -18.4, 13.0), (2.0, -18.2, 17.2), (-1.6, -17.6, 18.6)], .32, 'copper', 1.4); pipe(b, [(2.2, -18.4, 9.4), (2.2, -18.4, 12.4), (.8, -18.2, 16.0), (-1.8, -17.6, 17.6)], .28, 'black', 1.4)
    # the column of coils round a glowing core, in the collar the bow holds
    b.lathe([(14.9, 3.4, 'gun'), (15.1, 4.1, 'steel_e'), (18.6, 4.2, 'steel'), (19.2, 4.4, 'steel_e'), (21.2, 4.4, 'steel'), (21.8, 3.9, 'steel_e'), (22.4, 3.2, 'gun'), (22.4, 1.5, 'gun'), (35.4, 1.5, 'gun')], ax='z', c=(TWX, TWY, 0), seg=60)
    for k in range(6):
        z = 23.4+k*2.0; r = 3.75-.2*k; ring(b, [(z-.7, 1.4, 'gun'), (z-.7, r-.35, 'copper_e'), (z-.45, r, 'copper'), (z+.45, r, 'copper_e'), (z+.7, r-.35, 'copper'), (z+.7, 1.4, 'gun')], 60, (TWX, TWY, 0)); b.lathe([(z+.7, r-1.0, 'scan'), (z+1.3, r-1.0, 'scan')], ax='z', c=(TWX, TWY, 0), seg=40)
    for k in range(4): a = (k+.5)*math.tau/4; c, s = C_(a), S1(a); horn(b, [(TWX+c*4.35, TWY+s*4.35, 19.4), (TWX+c*4.75, TWY+s*4.75, 24.0), (TWX+c*4.6, TWY+s*4.6, 30.0), (TWX+c*3.95, TWY+s*3.95, 35.9)], (1.3, 1.0), (1.0, .7), 'steel', (-s, c, 0), k=5, e=5)
    b.lathe([(35.0, 3.9, 'gun'), (35.3, 4.2, 'steel_e'), (36.2, 4.2, 'vio'), (36.5, 3.9, 'steel_e'), (37.2, 3.0, 'steel'), (37.4, 1.2, 'gun'), (38.4, 1.1, 'gun')], ax='z', c=(TWX, TWY, 0), seg=60)
    return b


SY = 14.5       # where the sled is drawn; it runs back to y -15
def G1():
    b = B(); y = SY; block(b, AMX-2.5, AMX+2.5, y-2.6, y+2.6, 2.95, [(-.15, 0, 'gun'), (0, .15, 'steel_e'), (0, .5, 'steel'), (-.15, .65, 'steel_e'), (-.7, .65, 'steel_e'), (-.8, .55, 'dark')], 7)
    for s in (-1, 1): horn(b, [(AMX+s*2.0, y, 3.4), (AMX+s*2.45, y, 4.4), (AMX+s*2.1, y, 5.3)], (1.2, .45), (.7, .3), 'vio', (0, 1, 0), k=3); b.rod((AMX+s*1.9, y-2.75, 3.25), (AMX+s*1.9, y+2.75, 3.25), .25, 'steel_e', 8)
    return b if opt.get('bake') else relic(b, (AMX, y, 5.7), .85)


def G2():       # the wheel of lenses
    b = B(); b.lathe([(15.1, 3.2, 'gun'), (14.8, 3.7, 'steel_e'), (14.2, 3.7, 'steel'), (13.8, 3.1, 'steel_e'), (13.6, 1.0, 'gun'), (13.6, .05, 'gun')], ax='z', c=(TWX, TWY, 0), seg=48)
    for k, L in enumerate((3.2, 2.6, 2.1)): a = k*120*D2R+math.pi/2; lens(b, (TWX+C_(a)*1.95, TWY+S1(a)*1.95, 14.1), 1.1-.1*k, L)
    return b


def G3():
    b = B(); b.lathe([(37.6, 1.6, 'gun'), (37.8, 2.0, 'steel_e'), (38.7, 2.0, 'steel'), (39.1, 1.5, 'steel_e'), (39.3, .1, 'steel')], ax='z', c=(TWX, TWY, 0), seg=40)
    for s in (-1, 1): horn(b, [(TWX+s*1.6, TWY, 38.3), (TWX+s*3.0, TWY, 38.3), (TWX+s*3.7, TWY, 37.6)], (1.1, .7), (.9, .5), 'vio', (0, 1, 0), k=5); b.lathe([(-.6, .3, 'gun'), (-.5, .55, 'steel_e'), (.5, .55, 'scan'), (.6, .3, 'gun')], ax='y', c=(TWX+s*3.75, TWY, 37.6), seg=20)
    return b


MOVE = {'G1': ('slide', 'y', -15-SY, 1.5), 'G2': ('step', 'z', (TWX, TWY, 0)), 'G3': ('turn', 'z', (TWX, TWY, 0))}
FN = {k: globals()[k] for k in ('G0', 'G1', 'G2', 'G3')}; ITEMS = [*FN]; SMALL = ()
LOOKS = ['G']
def corner(b):       # for the bake: from the middle to the corner of the slots
    if opt.get('bake'): bmesh.ops.transform(b.bm, matrix=Mx.Translation((10, 20, 0)), verts=b.bm.verts)
    return b


for i_ in ITEMS: CON[i_] = (lambda f: lambda: shade(part('m', corner(f()))))(FN[i_]); RIG[i_] = lambda a, b, t: None
