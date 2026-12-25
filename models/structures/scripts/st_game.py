"""The structure pieces that are in the game (user's picks, Dec 25: floor B, ramp B, roof C, all three walls), in two sets of pictures. designs=st_game.py extra=st_bake.py set=stra|strb
Stored at a third of their size (the game's vertex format ends at 4 m, a ramp is 10 m); js/99-structures.js draws them at 3. Decimetres here, as in pieces.py."""
exec(compile(open(BASE+'/pieces.py', encoding='utf-8').read(), 'pieces.py', 'exec'), globals())
_rod = B.rod
B.rod = lambda s, p, q, r, m='steel', n=12: _rod(s, p, q, r, m, max(n, 12))          # 12 sides or more shade smooth
SETS = {}


def deck():                                                   # floorB without its edge girders
    b = B()
    for x0, x1, y0, y1 in ((0, 40, 0, 2), (0, 40, 38, 40), (0, 2, 2, 38), (38, 40, 2, 38)): b.box(x0, x1, y0, y1, -2, 0, 'steel', .2)
    b.box(18.8, 21.2, 2, 38, -4, -.02, 'dark', .2)
    for x in (2, 21.2): grate(b, x, x+16.8, 2, 38, -.05)
    for y in (13, 27): b.box(2, 38, y-.6, y+.6, -3.4, -1.3, 'dark', .15)
    b.bolts([(x, y, 0) for x in (1, 39) for y in (1, 14, 26, 39)], r=.55, h=.12); return b


def girder(): b = B(); truss(b, (1, 1, -9.2), (39, 1, -9.2), 1.4, n=6, h=7.6); return b


def deckf():                                                  # seen from afar
    b = B(); b.box(0, 40, 0, 40, -2, -.02, 'dark', 0)
    for x0, x1, y0, y1 in ((0, 40, 0, 2), (0, 40, 38, 40), (0, 2, 2, 38), (38, 40, 2, 38)): b.box(x0, x1, y0, y1, -2, 0, 'steel', 0)
    return b


def girderf(): b = B(); b.box(1, 39, .3, 1.7, -9.9, -8.4, 'steel', 0); [b.box(x, x+.8, .6, 1.4, -8.4, -2, 'dark', 0) for x in (1, 13, 26, 38.2)]; return b


def post(): b = B(); p = postB(40); p.bm.transform(Mx.Translation((0, 0, 50))); b.add(p.bm); return b             # foot at 0, head at 40


def postx():                                                  # one metre more, where a post goes on down past a storey's floor
    b = B()
    for x in (-2.6, 2.6):
        for y in (-2.6, 2.6): b.rod((x, y, 0), (x, y, 10), .7, 'steel')
    for a, c in (((-2.6, -2.6), (2.6, -2.6)), ((2.6, 2.6), (-2.6, 2.6))): b.rod((*a, 1), (*c, 9), .38, 'dark')
    return b


def rampf():
    b = B(); s = B(); s.box(2, 38, .5, 99.5, -1.2, 0, 'dark', 0)
    for x in (1.1, 38.9): s.box(x-1.1, x+1.1, 0, 100, -7, 1.4, 'steel', 0); s.box(x-.5, x+.5, 2, 98.5, 10.4, 11.6, 'steel', 0); [s.box(x-.4, x+.4, 1.6+i*32, 2.4+i*32, 1, 11, 'steel', 0) for i in range(4)]
    for v in s.bm.verts:
        if v.co.z < -1.3 and v.co.y < 12: v.co.z = -1.3
    return slope(b, s, 50, 100)


def rooff(): b = B(); s = B(); s.box(0, 40, -.6, 40, -2.4, 1, 'steel', 0); return slope(b, s, 20, 40)


def wall_(f): return lambda: (lambda b: (b.bm.transform(Mx.Translation((0, -1.5, 0))), b)[1])(f())


def wallf(z0=0, z1=0, x0=0, x1=0, y=1.0):                    # a wall from afar, with its window
    b = B()
    for q in ((0, 40, 0, z0), (0, 40, z1, 40), (0, x0, z0, z1), (x1, 40, z0, z1)): b.box(q[0], q[1], -y, y, q[2], q[3], 'steel', 0)
    b.box(x0, x1, -.2, .2, z0, z1, 'pane', 0); return b


SETS['stra'] = dict(deck=deck, girder=girder, post=post, postx=postx, ramp=rampB, roof=roofC, deckf=deckf, girderf=girderf, rampf=rampf, rooff=rooff)
SETS['strb'] = dict(walla=wall_(wallA), wallb=wall_(wallB), wallc=wall_(wallC), wallaf=lambda: wallf(18, 23.5, 5, 35), wallbf=lambda: wallf(15, 37.4, 3, 37), wallcf=lambda: wallf(13, 33, 10, 30))
SHAPES = SETS[opt.get('set', 'stra')]; CON = {'deckf': lambda: part('m', deckf())}                   # zt.py wants one
