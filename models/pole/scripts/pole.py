"""Module pole: a 1 x 1 m mast that carries one single-block module, its slot 2 to 3 m up. Three looks:
A armoured pedestal, B hydraulic jack, C twin girders with a screw lift between them.
Decimetres, z up, z 0 = the ground, the middle of the metre at 0, 0. Nothing may pass x or y +-5 (its own square metre). The slot is z 20 to 30; poleT, the user's pick, is A at twice the height: 40 to 50."""
sq = lambda r, z, c=0: [(x*r, y*(r-c), z) for x in (-1, 1) for y in (-1, 1)]+([(x*(r-c), y*r, z) for x in (-1, 1) for y in (-1, 1)] if c else [])
R4 = [(1, 1), (-1, 1), (-1, -1), (1, -1)]


def seat(b, m='steel', r=4.75, up=0):
    """What every look ends in: the plate the module is bolted to, with a locating lip and four corner dogs."""
    b.hull(sq(r, up+19.0, 1.0)+sq(r, up+19.85, 1.0), m, .14, 'dark', ins=.55, dep=-.14, minA=30)
    b.lathe([(up+19.7, 1.5), (up+20.0, 1.5), (up+20.0, 1.05, 'black'), (up+19.8, 1.0, 'black')], 'copper', 20, ax='z')


def dogs(b, r=4.9, h=22.2, up=0):
    for x, y in R4:
        b.hull([(x*a, y*c, up+z) for z in (18.6, h) for a, c in ((r, r-1.5), (r, r-.5), (r-.5, r), (r-1.5, r), (r-1.3, r-.45), (r-.45, r-1.3))], 'dark', .08)
        b.bolts([(x*(r-.35), y*(r-.35), up+z) for z in (19.5, 21.4)], (x*.7071, y*.7071, 0), .3, .3)


# ---------- A: armoured pedestal, a cast column with sloped plates ----------
def poleA():
    b = B(); b.hull(sq(4.85, -1.5, 1.2)+sq(4.85, .9, 1.2)+sq(3.7, 2.3, .9), 'steel', .18, 'dark', ins=.45, dep=-.12, minA=9)
    for x, y in R4: b.bolts([(x*3.9, y*3.9, 1.55)], (0, 0, 1), .5, .7)
    b.hull(sq(3.0, 2.0, .9)+sq(2.35, 9.2, .7), 'dark', .14, 'steel', ins=.5, dep=-.16, minA=14)
    b.hull(sq(2.95, 8.8, .9)+sq(3.1, 9.3, .9)+sq(3.1, 10.6, .9)+sq(2.95, 11.1, .9), 'steel', .12)
    b.hull(sq(2.3, 10.8, .7)+sq(2.55, 15.2, .8), 'dark', .14, 'steel', ins=.5, dep=-.16, minA=10)
    b.hull(sq(2.7, 14.6, .9)+sq(4.6, 18.1, 1.1)+sq(4.6, 19.2, 1.1), 'steel', .18, 'dark', ins=.5, dep=-.14, minA=9)
    for a, c in ((1, 0), (-1, 0)):      # a rib down two sides: a real buttress from foot to collar
        b.hull([(a*x, y, z) for y in (-.5, .5) for x, z in ((2.2, 1.8), (4.3, 1.8), (4.3, 2.8), (3.3, 8.2), (2.2, 8.9))], 'steel', .1)
        b.hull([(a*x, y, z) for y in (-.5, .5) for x, z in ((2.2, 10.9), (3.1, 11.0), (3.0, 15.0), (4.2, 18.0), (2.2, 18.0))], 'steel', .1)
    # the conduit, sunk between two saddles, feeds the seat from the foot
    for x in (-.75, .75): P_ = [(x, -3.5, 1.9), (x, -3.35, 8.0), (x, -3.5, 10), (x, -3.2, 13.8), (x, -4.0, 17.6)]; [b.rod(p, q, .42, 'gun', 10) for p, q in zip(P_, P_[1:])]
    for z, y in ((4.6, -3.35), (9.9, -3.5), (13.0, -3.25)): b.box(-1.5, 1.5, y-.55, y+1.0, z-.5, z+.5, 'steel', .12); b.bolts([(x, y-.55, z) for x in (-1.3, 1.3)], (0, -1, 0), .16, .2)
    seat(b); dogs(b); return b


# ---------- B: hydraulic jack, a thick barrel with a burnished ram ----------
def poleB():
    b = B(); b.hull(sq(4.7, -1.5, 1.9)+sq(4.7, .7, 1.9)+sq(4.2, 1.3, 1.8), 'dark', .16)
    b.lathe([(1.0, 4.0), (1.9, 4.0, 'steel_e'), (2.2, 3.6), (2.6, 3.3), (10.2, 3.3, 'steel_e'), (10.5, 3.7), (11.9, 3.7, 'steel_e'), (12.2, 3.35, 'gun'), (12.6, 2.6, 'gun'), (12.7, 2.15)], 'steel', 32, ax='z')
    for z in (4.2, 6.4, 8.6): b.lathe([(z-.3, 3.3), (z-.2, 3.62), (z+.2, 3.62), (z+.3, 3.3)], 'dark', 32, ax='z')
    b.lathe([(12.4, 2.05), (17.2, 2.05), (17.3, 2.9, 'dark'), (18.2, 3.9, 'dark'), (19.1, 4.2, 'dark')], 'steel_e', 28, ax='z')
    for k in range(4):      # gussets from the foot plate to the barrel
        a = k*90*D2R; c, s = round(math.cos(a)), round(math.sin(a)); b.hull([(c*r-s*w, s*r+c*w, z) for w in (-.42, .42) for r, z in ((3.0, 1.0), (4.6, 1.0), (4.6, 1.9), (3.55, 5.0), (3.0, 5.0))], 'steel', .1)
    for x, y in R4: b.bolts([(x*3.45, y*3.45, 1.3)], (0, 0, 1), .5, .7)
    for x, y in R4:         # guide rods: they keep the head from turning, clamped to the collar
        b.hull([(x*q, y*q, z) for z in (10.7, 11.7) for q in (2.0, 3.5)]+[(x*3.5, y*2.6, z) for z in (10.7, 11.7)]+[(x*2.6, y*3.5, z) for z in (10.7, 11.7)], 'dark', .1); b.rod((x*2.95, y*2.95, 10.2), (x*2.95, y*2.95, 19), .36, 'steel_e', 10)
    H = [(0, -3.2, 3.2), (0, -4.3, 3.2), (0, -4.45, 4.2), (0, -4.45, 9.2), (0, -4.3, 10.9), (0, -3.5, 11.2)]; [b.rod(p, q, .34, 'copper', 10) for p, q in zip(H, H[1:])]; b.box(-.8, .8, -4.8, -3.2, 5.9, 6.9, 'dark', .1)
    b.hull(sq(4.2, 17.9, 1.6)+sq(4.7, 18.5, 1.3)+sq(4.7, 19.1, 1.3), 'steel', .12); seat(b, 'steel', 4.7); dogs(b); return b


# ---------- C: twin girders, a screw lift and its gearbox between them ----------
def girder(b, x, z0, z1):
    for y in (-1, 1): b.hull([(x+i*1.35, y*q, z) for i in (-1, 1) for q in (2.15, 2.75) for z in (z0, z1)], 'steel', .1)
    b.hull([(x+i*.28, j*2.3, z) for i in (-1, 1) for j in (-1, 1) for z in (z0, z1)], 'dark', .05)


def poleC():
    b = B(); b.hull(sq(4.85, -1.5, .8)+sq(4.85, .8, .8), 'dark', .16, 'gun', ins=.6, dep=-.12, minA=30)
    for x in (-3.3, 3.3):
        girder(b, x, .6, 18.6); b.hull([(x+i*1.5, j*3.9, .7) for i in (-1, 1) for j in (-1, 1)]+[(x+i*1.5, j*2.9, 2.6) for i in (-1, 1) for j in (-1, 1)], 'steel', .12)
        b.bolts([(x, y, 1.9) for y in (-3.6, 3.6)], (0, 0, 1), .45, .6)
        for z in (5.2, 12.9): b.box(x-1.42, x+1.42, -2.95, 2.95, z-.35, z+.35, 'steel', .08)
    for z0, z1, s in ((2.9, 8.2, 1), (10.9, 17.4, -1)):      # braces, front and back, crossing the other way
        for y in (-2.45, 2.45): k = s if y < 0 else -s; b.hull([(k*x+d, y+w, z) for x, z in ((-3.0, z0), (3.0, z1)) for d, w in ((-.55, -.22), (.55, -.22), (-.55, .22), (.55, .22))], 'dark', .07)
    b.lathe([(1.0, 1.25), (1.6, .8)], 'steel', 20, ax='z'); z = 1.6
    while z < 17.8: b.lathe([(z, .6), (z+.28, .92), (z+.5, .92), (z+.8, .6)], 'steel_e', 12, ax='z'); z += .8
    b.box(-2.1, 2.1, -2.0, 2.0, 8.0, 11.2, 'steel', .2, 'dark', ins=.5, dep=-.14, minA=8); b.lathe([(-3.2, 1.0), (-2.9, 1.25), (-1.9, 1.25)], 'dark', 20, (0, 0, 9.6), 'y'); b.bolts([(x, -2.0, z) for x in (-1.7, 1.7) for z in (8.5, 10.8)], (0, -1, 0), .22, .25)
    b.hull([(x, y, z) for x in (-4.8, 4.8) for y, z in ((-2.9, 17.2), (2.9, 17.2), (-4.7, 18.5), (4.7, 18.5), (-4.7, 19.2), (4.7, 19.2))], 'steel', .18, 'dark', ins=.5, dep=-.14, minA=12)
    seat(b); dogs(b); return b


# ---------- the user's pick (Jan 1): A twice as tall, no wider. Slot z 40 to 50 ----------
def poleT():
    b = B(); U = 20; b.hull(sq(4.85, -1.5, 1.2)+sq(4.85, .9, 1.2)+sq(3.7, 2.3, .9), 'steel', .18, 'dark', ins=.45, dep=-.12, minA=9)
    for x, y in R4: b.bolts([(x*3.9, y*3.9, 1.55)], (0, 0, 1), .5, .7)
    b.hull(sq(3.0, 2.0, .9)+sq(2.45, 11.0, .7), 'dark', .14, 'steel', ins=.5, dep=-.16, minA=14)
    for z0, z1 in ((13.0, 23.6), (25.4, 35.2)): b.hull(sq(2.4, z0-.4, .7)+sq(2.4, z1, .7), 'dark', .14, 'steel', ins=.5, dep=-.16, minA=14)
    for z in (10.8, 23.1): b.hull(sq(2.95, z, .9)+sq(3.1, z+.5, .9)+sq(3.1, z+1.9, .9)+sq(2.95, z+2.4, .9), 'steel', .12)
    b.hull(sq(2.7, 34.6, .9)+sq(4.6, 38.1, 1.1)+sq(4.6, 39.2, 1.1), 'steel', .18, 'dark', ins=.5, dep=-.14, minA=9)
    for a in (1, -1):       # buttresses: foot to first collar, down from the second, up into the head
        for P in (((2.2, 1.8), (4.3, 1.8), (4.3, 2.8), (3.3, 10.0), (2.2, 10.9)), ((2.2, 13.0), (3.2, 13.1), (2.75, 17.2), (2.2, 17.6)), ((2.2, 18.8), (2.75, 19.2), (3.2, 23.0), (2.2, 23.2)), ((2.2, 30.5), (3.0, 31.5), (3.1, 35.0), (4.2, 38.0), (2.2, 38.0))):
            b.hull([(a*x, y, z) for y in (-.5, .5) for x, z in P], 'steel', .1)
    for x in (-.75, .75): P_ = [(x, -3.5, 1.9), (x, -3.35, 10), (x, -3.5, 12), (x, -3.2, 14.5), (x, -3.2, 21.5), (x, -3.5, 24.3), (x, -3.2, 27), (x, -3.2, 33.8), (x, -4.0, 37.6)]; [b.rod(p, q, .42, 'gun', 10) for p, q in zip(P_, P_[1:])]
    for z, y in ((5.0, -3.42), (11.9, -3.5), (18.0, -3.2), (24.2, -3.5), (30.5, -3.2)): b.box(-1.5, 1.5, y-.55, y+1.0, z-.5, z+.5, 'steel', .12); b.bolts([(x, y-.55, z) for x in (-1.3, 1.3)], (0, -1, 0), .16, .2)
    seat(b, up=U); dogs(b, h=22.2, up=U); return b


ITEMS = ['pole'+k for k in 'ABCT']
for i_ in ITEMS: CON[i_] = (lambda k: lambda: part('p', globals()['pole'+k]()))(i_[-1]); RIG[i_] = lambda a, b, t: None
SHAPES = {'pole': poleT}      # what the game gets: the user's pick goes here
