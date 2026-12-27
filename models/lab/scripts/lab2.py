"""The Lab in the user's shape (shape editor, Dec 27): 12 slots. A 2 x 2 x 2 block, a tower of 1 x 1 x 2 on its corner, a low arm of 1 x 2 x 1 along the floor.
In dm: block x -10..10, y -20..0, z 0..20; tower x -10..0, y -20..-10, z 20..40; arm x -10..0, y 0..20, z 0..10. Every moving part stays in those slots all the time (lab2_look.py checks each point).
Part 0 is fixed, 1 to 3 move as MOVE says. Stills: designs=lab2.py extra=lab2_look.py out=/folder only=A"""
_l = open(os.path.join(ROOT, 'lab/scripts/lab.py'), encoding='utf-8').read(); exec(compile(_l.split('# ---------- A: a scanner ring')[0], 'lab_head', 'exec'), globals())
TWX, TWY, AMX = -5, -15, -5       # the middle of the tower, and of the arm
SH = lambda h, m='steel': [(-.3, 0, ''), (0, .3, 'steel_e'), (0, h-.3, m), (-.3, h, 'steel_e')]       # a plain chamfered block
def plinth(b):
    block(b, -9.4, 9.4, -19.4, -.6, .1, [(-.3, 0, ''), (0, .25, 'steel_e'), (0, 1.0, 'steel'), (-.3, 1.3, 'steel_e'), (-1.1, 1.3, 'steel_e'), (-1.3, 1.05, 'dark')], 12, 72)
    return block(b, -9.4, -.6, -1.6, 19.4, .1, [(-.3, 0, ''), (0, .25, 'steel_e'), (0, 1.0, 'steel'), (-.3, 1.3, 'steel_e'), (-1.1, 1.3, 'steel_e'), (-1.3, 1.05, 'dark')], 12, 72)


def aimed(b, t, c, d):       # t, built along z, put at c looking along d
    bmesh.ops.transform(t.bm, matrix=Mx.Translation(c) @ V(d).to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); b.add(t.bm); return b


def hoop(b, c, r, w, mats=('steel', 'steel_e', 'gun'), ax='y', th=.9, n=64):
    return ring(b, [(-w, r+.1, mats[1]), (-w, r+th-.2, mats[0]), (-w+.2, r+th, mats[1]), (w-.2, r+th, mats[0]), (w, r+th-.2, mats[1]), (w, r+.1, mats[2]), (w-.2, r, mats[2]), (-w+.2, r, mats[2])], n, c, ax)


def gauge(b, c, d, r=.9):
    t = B(); t.lathe([(0, r*.9, 'gun'), (.1, r, 'steel_e'), (.6, r, 'steel'), (.7, r*.85, 'steel_e'), (.6, r*.76, 'eye'), (.62, .05, 'eye')], ax='z', seg=30); t.hull([(x, y, .72) for x, y in ((-.06, -.1), (.06, -.1), (.02, r*.6), (-.02, r*.6))]+[(0, 0, .66)], 'gun', .01); return aimed(b, t, c, d)


# ---------- A: the scanner. The find rides a sled along the arm into a tunnel of coils; a coil mast on the corner, a reel for what was read ----------
SZ = 5.5
def A0():
    b = plinth(B())
    for s in (-1, 1):       # the track along the arm, into the tunnel
        block(b, AMX+s*3.3-.8, AMX+s*3.3+.8, -8.6, 18.4, 1.0, SH(1.1), 7); rail(b, [(AMX+s*3.3, -8.4, 2.3), (AMX+s*3.3, 5, 2.3), (AMX+s*3.3, 18.2, 2.3)], .7, .5, 'steel_e')
        block(b, AMX+s*3.3-.95, AMX+s*3.3+.95, 17.4, 19.3, 1.2, SH(2.4, 'vio'), 6); b.lathe([(-1.1, .3, 'gun'), (-1.0, .62, 'steel_e'), (.2, .62, 'gun'), (.3, .3, 'gun')], ax='y', c=(AMX+s*3.3, 17.4, 2.5), seg=20)
    for y in (3.2, 7.2, 11.2, 15.2): horn(b, [(AMX-2.4, y, 1.35), (AMX, y, 1.55), (AMX+2.4, y, 1.35)], (.7, .35), (.7, .35), 'gun', (0, 1, 0), k=3)
    pipe(b, [(-9.0, -1.4, 1.9), (-9.0, 6, 1.9), (-9.0, 17.0, 1.9)], .28, 'copper', .5); pipe(b, [(-1.0, -1.4, 1.9), (-1.0, 6, 1.9), (-1.0, 17.0, 1.9)], .28, 'black', .5)
    # the tunnel: four coils, wound, open between them so the find can be seen inside
    for j, y in enumerate((-1.7, -4.0, -6.3, -8.6)):
        hoop(b, (AMX, y, SZ), 3.35, .75, ('vio' if j == 0 else 'steel', 'steel_e', 'gun'), th=.85); ring(b, [(-.35, 3.3, 'scan'), (.35, 3.3, 'scan'), (.3, 3.18, 'scan'), (-.3, 3.18, 'scan')], 64, (AMX, y, SZ), 'y')
        block(b, AMX-3.6, AMX+3.6, y-.75, y+.75, 1.1, SH(1.0), 6, 40)
        if j < 3: [b.rod((AMX+C_(a)*3.85, y-2.0, SZ+S1(a)*3.85), (AMX+C_(a)*3.85, y-.4, SZ+S1(a)*3.85), .42, 'copper', 14) for a in (.5, 1.2, 1.94, 2.64)]
    # the body behind, and the deck over the tunnel
    block(b, -9.4, 9.4, -19.4, -9.6, 1.1, [(-.3, 0, ''), (0, .3, 'steel_e'), (0, 17.6, 'steel'), (-.35, 18.0, 'steel_e'), (-1.2, 18.1, 'steel_e'), (-1.4, 17.9, 'dark')], 10, 64)
    block(b, -9.4, .2, -10.4, -1.0, 10.4, [(-.35, 0, 'gun'), (0, .35, 'steel_e'), (0, 5.4, 'steel'), (-.5, 6.0, 'steel_e'), (-1.4, 6.1, 'steel_e'), (-1.6, 5.9, 'dark')], 9, 56)
    for s in (-1, 1): horn(b, [(AMX+s*3.9, -1.9, 8.2), (AMX+s*4.05, -2.0, 9.6), (AMX+s*3.7, -2.4, 11.2)], (1.1, .8), (1.3, .9), 'steel_e', (0, 1, 0), k=4)
    for k in range(5): block(b, -8.0+k*1.35, -7.2+k*1.35, -9.2, -2.2, 16.2, SH(.75, 'gun'), 5, 28)       # cooling ribs on the deck
    for k in range(3): horn(b, [(-9.42, -17.6, 4.0+k*2.0), (-9.55, -14.6, 4.0+k*2.0), (-9.42, -11.4, 4.0+k*2.0)], (.8, .3), (.8, .3), 'gun' if k != 1 else 'vio', (0, 0, 1), k=4)
    block(b, -8.4, -1.2, -19.62, -19.2, 3.0, [(-.08, 0, 'steel_e'), (0, .1, 'steel_e'), (0, 12.6, 'steel'), (-.08, 12.7, 'steel_e')], 12, 48); horn(b, [(-2.2, -19.6, 8.0), (-2.2, -19.8, 9.6), (-2.2, -19.6, 11.2)], (.45, .2), (.45, .2), 'vio', (1, 0, 0), k=4)
    for z in (4.6, 14.0): b.rod((-8.4, -19.5, z-.9), (-8.4, -19.5, z+.9), .3, 'gun', 14)
    t = B(); ring(t, [(-.1, 3.5, 'gun'), (.2, 3.7, 'steel_e'), (.5, 3.5, 'steel'), (.45, 3.0, 'steel_e'), (-.1, 2.9, 'gun')], 56); t.lathe([(-.1, 3.0, 'dark'), (-.05, .1, 'dark')], ax='z', seg=40); [t.hull([(x, y, z) for x, y in ((-3.1, k*.85-.13), (3.1, k*.85-.13), (-3.1, k*.85+.13), (3.1, k*.85+.13)) for z in (.15, .4)], 'steel_e', .03) if abs(k) < 2 else t.hull([(x, y, z) for x, y in ((-2.2, k*.85-.13), (2.2, k*.85-.13), (-2.2, k*.85+.13), (2.2, k*.85+.13)) for z in (.15, .4)], 'steel_e', .03) for k in range(-2, 3)]; t.lathe([(.3, 1.0, 'steel_e'), (.5, .8, 'vio'), (.55, .1, 'vio')], ax='z', seg=28); aimed(b, t, (4.4, -19.3, 11.0), (0, -1, 0))
    for k in range(4): horn(b, [(1.6, -19.4, 3.2+k*1.0), (4.4, -19.55, 3.2+k*1.0), (7.2, -19.4, 3.2+k*1.0)], (.5, .3), (.5, .3), 'gun', (0, 0, 1), k=3)
    block(b, 9.2, 9.62, -18.2, -11.0, 3.0, [(-.08, 0, 'steel_e'), (0, .1, 'steel_e'), (0, 7.2, 'steel'), (-.08, 7.3, 'steel_e')], 12, 40)
    for k in range(3): horn(b, [(9.5, -17.4, 12.4+k*1.3), (9.62, -14.6, 12.4+k*1.3), (9.5, -11.8, 12.4+k*1.3)], (.6, .3), (.6, .3), 'gun', (0, 0, 1), k=4)
    horn(b, [(7.4, -15.0, 18.0), (4.0, -15.0, 19.5), (.4, -15.0, 18.6)], (1.6, .9), (1.6, .9), 'steel_e', (0, 1, 0), k=5)
    # right: a console with lenses under the reel
    block(b, 1.0, 9.4, -9.9, -.8, 1.1, [(-.3, 0, ''), (0, .3, 'steel_e'), (0, 6.0, 'steel'), (-.4, 6.5, 'steel_e'), (-1.3, 6.6, 'steel_e'), (-1.5, 6.4, 'dark')], 9, 56)
    for x, z, r in ((3.2, 5.0, 1.05), (6.2, 5.0, 1.45), (6.2, 2.4, .7), (3.2, 2.7, .7)): t = B(); lens(t, (0, 0, 0), r, 1.0, 'z', 1); aimed(b, t, (x, -1.65, z), (0, 1, 0)) if r < 1.4 else gauge(b, (x, -1.0, z), (0, 1, .0), r*.92)
    for s in (-1, 1): horn(b, [(5.2+s*3.6, -5.2, 7.2), (5.2+s*3.4, -5.2, 10.4), (5.2+s*2.6, -5.2, 13.9)], (2.4, .9), (1.6, .7), 'steel', (0, 1, 0), k=5, e=5); joint_(b, (5.2+s*2.75, -5.2, 13.9), 1.0, .6)
    pipe(b, [(2.6, -9.4, 17.2), (2.6, -7.6, 17.6), (.6, -5.6, 17.4), (-1.2, -5.6, 16.6)], .32, 'copper', 1.0)
    # the mast: a stack of coils round a glowing core
    b.lathe([(18.9, 4.3, 'gun'), (19.2, 4.35, 'steel_e'), (21.2, 4.35, 'steel'), (21.8, 3.9, 'steel_e'), (22.4, 3.2, 'gun'), (22.4, 1.5, 'gun'), (35.4, 1.5, 'gun')], ax='z', c=(TWX, TWY, 0), seg=60)
    for k in range(6):
        z = 23.4+k*2.0; r = 3.75-.2*k; ring(b, [(z-.7, 1.4, 'gun'), (z-.7, r-.35, 'copper_e'), (z-.45, r, 'copper'), (z+.45, r, 'copper_e'), (z+.7, r-.35, 'copper'), (z+.7, 1.4, 'gun')], 60, (TWX, TWY, 0)); ring(b, [(z+.85, 1.6, 'scan'), (z+.85, r-1.0, 'scan'), (z+1.15, r-1.0, 'scan'), (z+1.15, 1.6, 'scan')], 48, (TWX, TWY, 0))
    for k in range(4): a = (k+.5)*math.tau/4; c, s = C_(a), S1(a); horn(b, [(TWX+c*4.35, TWY+s*4.35, 19.4), (TWX+c*4.75, TWY+s*4.75, 24.0), (TWX+c*4.6, TWY+s*4.6, 30.0), (TWX+c*3.95, TWY+s*3.95, 35.9)], (1.3, 1.0), (1.0, .7), 'steel', (-s, c, 0), k=5, e=5)
    b.lathe([(35.0, 3.9, 'gun'), (35.3, 4.2, 'steel_e'), (36.2, 4.2, 'vio'), (36.5, 3.9, 'steel_e'), (37.2, 3.0, 'steel'), (37.4, 1.2, 'gun'), (38.4, 1.1, 'gun')], ax='z', c=(TWX, TWY, 0), seg=60)
    return b


def A1():       # the sled with the find: y 0 stands for its place at the end of the arm
    b = B(); y = 12.0
    block(b, AMX-3.0, AMX+3.0, y-2.9, y+2.9, 2.55, SH(.8), 7, 48)
    for s in (-1, 1):
        for d in (-1.9, 1.9): b.lathe([(-.5, .4, 'gun'), (-.4, .62, 'steel_e'), (.4, .62, 'steel'), (.5, .4, 'gun')], ax='x', c=(AMX+s*3.25, y+d, 3.1), seg=22)
        horn(b, [(AMX+s*2.2, y, 3.2), (AMX+s*2.75, y, 4.4), (AMX+s*2.2, y, 5.6)], (1.1, .5), (.7, .35), 'vio', (0, 1, 0), k=5)
    return relic(b, (AMX, y, 5.65), .92)


def A2():       # the reel, turns round x 5.2, z 13.9 (a cross shaft)
    b = B(); W = [(-2.0, .9, 'gun'), (-1.9, 4.6, 'steel_e'), (-1.7, 4.75, 'steel'), (-1.45, 4.6, 'steel_e'), (-1.4, 3.6, 'copper')]+[(-1.3+k*.2, 3.65+.1*(k % 2), 'copper' if k % 2 else 'copper_e') for k in range(14)]+[(1.4, 3.6, 'steel_e'), (1.45, 4.6, 'steel'), (1.7, 4.75, 'steel_e'), (1.9, 4.6, 'vio'), (1.95, 1.9, 'steel_e'), (2.1, 1.5, 'gun'), (2.1, .1, 'gun')]
    b.lathe(W, ax='x', c=(5.2, -5.2, 13.9), seg=60)
    for k in range(5): t = B(); t.lathe([(1.9, .75, 'black'), (2.0, .85, 'steel_e'), (1.93, .1, 'black')], ax='x', c=(0, 0, 3.2), seg=20); at(t if False else b, t, k*72, (5.2, -5.2, 13.9), ax='X')
    return b


def A3():       # the head of the mast, turns round the tower
    b = B(); b.lathe([(37.6, 1.6, 'gun'), (37.8, 2.0, 'steel_e'), (38.7, 2.0, 'steel'), (39.1, 1.5, 'steel_e'), (39.3, .1, 'steel')], ax='z', c=(TWX, TWY, 0), seg=40)
    for s in (-1, 1): horn(b, [(TWX+s*1.6, TWY, 38.3), (TWX+s*3.0, TWY, 38.3), (TWX+s*3.7, TWY, 37.6)], (1.1, .7), (.9, .5), 'vio', (0, 1, 0), k=5); b.lathe([(-.6, .3, 'gun'), (-.5, .55, 'steel_e'), (.5, .55, 'scan'), (.6, .3, 'gun')], ax='y', c=(TWX+s*3.75, TWY, 37.6), seg=20)
    return b


# ---------- B: the microscope. The tower is its tube, a bow carries it over the stage, on the arm lie the pieces it has taken apart ----------
def B0():
    b = plinth(B())
    block(b, -9.4, 9.4, -19.4, -.8, 1.1, [(-.3, 0, ''), (0, .3, 'steel_e'), (0, 5.2, 'steel'), (-.35, 5.6, 'steel_e'), (-1.2, 5.7, 'steel_e'), (-1.4, 5.5, 'dark')], 11, 72)
    for y in (-15.6, -10.2, -4.8):       # drawers in the left flank and the front
        for k in range(2): z = 2.0+k*2.0; block(b, -9.55, -9.2, y-2.35, y+2.35, z, [(-.08, 0, 'steel_e'), (0, .1, 'steel_e'), (0, 1.65, 'vio' if (y, k) == (-10.2, 1) else 'steel'), (-.08, 1.75, 'steel_e')], 12, 40); horn(b, [(-9.5, y-.9, z+.95), (-9.72, y, z+.95), (-9.5, y+.9, z+.95)], (.3, .16), (.3, .16), 'gun', (0, 0, 1), k=3)
    for k in range(2): z = 2.0+k*2.0; block(b, 1.4, 8.4, -.95, -.6, z, [(-.08, 0, 'steel_e'), (0, .1, 'steel_e'), (0, 1.65, 'steel'), (-.08, 1.75, 'steel_e')], 12, 48); horn(b, [(3.7, -.62, z+.95), (4.9, -.4, z+.95), (6.1, -.62, z+.95)], (.3, .16), (.3, .16), 'gun', (0, 0, 1), k=3)
    for x in (-5.0, 4.4):
        for k in range(2): z = 2.0+k*2.0; block(b, x-3.6, x+3.6, -19.6, -19.25, z, [(-.08, 0, 'steel_e'), (0, .1, 'steel_e'), (0, 1.65, 'steel'), (-.08, 1.75, 'steel_e')], 12, 48); horn(b, [(x-1.2, -19.55, z+.95), (x, -19.77, z+.95), (x+1.2, -19.55, z+.95)], (.3, .16), (.3, .16), 'gun', (0, 0, 1), k=3)
    for y in (-15.0, -5.6): block(b, 9.25, 9.6, y-3.8, y+3.8, 2.0, [(-.08, 0, 'steel_e'), (0, .1, 'steel_e'), (0, 3.65, 'steel'), (-.08, 3.75, 'steel_e')], 12, 48); horn(b, [(9.55, y-1.2, 4.6), (9.77, y, 4.6), (9.55, y+1.2, 4.6)], (.3, .16), (.3, .16), 'gun', (0, 0, 1), k=3)
    # the bow, from the right of the block up and over to the tube
    horn(b, [(5.8, -14.4, 6.0), (6.3, -14.4, 10.0), (5.4, -14.6, 14.6), (2.4, -14.9, 17.2), (-1.4, -15, 17.6)], (8.6, 5.2), (7.0, 3.4), 'steel', (0, 1, 0), n=36, e=5, k=9)
    horn(b, [(8.6, -14.4, 7.6), (9.05, -14.4, 10.2), (8.2, -14.5, 14.6), (5.6, -14.8, 18.1)], (4.2, .7), (3.4, .5), 'vio', (0, 1, 0), n=20, e=5, k=8)
    for s in (-1, 1): horn(b, [(5.8, -14.4+s*4.4, 6.6), (6.3, -14.4+s*4.35, 10.0), (5.3, -14.6+s*4.0, 14.2), (2.6, -14.9+s*3.6, 16.6)], (.7, 2.0), (.5, 1.2), 'steel_e', (0, 1, 0), k=8, e=5)
    b.rod((5.9, -10.4, 10.6), (5.9, -8.0, 10.6), .8, 'steel_e', 24); knurl(b, (5.9, -8.6, 10.6), 2.7, .8, 'y'); knurl(b, (5.9, -7.2, 10.6), 1.6, .6, 'y', 16)
    # the tube
    b.lathe([(15.6, 3.6, 'gun'), (15.8, 4.2, 'steel_e'), (19.0, 4.2, 'steel'), (19.6, 4.35, 'steel_e'), (21.6, 4.35, 'steel'), (22.1, 3.9, 'steel_e'), (22.2, 3.5, 'gun'), (22.7, 3.5, 'gun'), (22.8, 3.7, 'steel_e'), (29.6, 3.55, 'steel'), (30.0, 3.8, 'steel_e'), (31.2, 3.8, 'vio'), (31.6, 3.4, 'steel_e'), (31.7, 2.9, 'gun'), (31.0, 2.8, 'dark')], ax='z', c=(TWX, TWY, 0), seg=64)
    t = B(); knurl(t, (0, 0, 0), 4.0, .9, 'z', 36); put(b, t, 1, (TWX, TWY, 25.4))
    for s in (-1, 1): b.rod((TWX+s*3.9*.72, TWY+3.9*.72, 21.4), (TWX+s*3.9*.72, TWY+3.9*.72, 31.0), .32, 'steel_e', 14); b.rod((TWX+s*3.9*.72, TWY-3.9*.72, 21.4), (TWX+s*3.9*.72, TWY-3.9*.72, 31.0), .32, 'copper', 14)
    # the well the stage stands in, a lamp on a stalk, a gauge
    b.lathe([(6.4, 4.1, 'gun'), (6.7, 4.35, 'steel_e'), (7.2, 4.35, 'steel'), (7.4, 4.0, 'steel_e'), (7.3, 3.7, 'dark')], ax='z', c=(TWX, TWY, 0), seg=60)
    horn(b, [(-1.0, -4.2, 6.6), (-.6, -4.0, 10.0), (-1.6, -5.4, 12.6), (-2.6, -7.4, 12.9)], (.7, .7), (.55, .55), 'gun', k=7, e=2); t = B(); t.lathe([(0, .5, 'gun'), (.3, 1.1, 'steel_e'), (1.8, 1.5, 'steel'), (2.1, 1.5, 'vio'), (2.2, 1.35, 'steel_e'), (1.95, 1.15, 'eye'), (2.0, .05, 'eye')], ax='z', seg=30); aimed(b, t, (-2.6, -7.3, 13.0), (-2.4, -7.7, -3.2))
    gauge(b, (3.6, -3.4, 6.9), (-.25, .6, .8), 1.5); gauge(b, (7.0, -3.4, 6.9), (-.25, .6, .8), 1.0)
    block(b, -9.0, -3.4, -7.4, -1.6, 6.6, SH(.7, 'gun'), 7, 40); b.bolts([(x, y, 7.3) for x in (-8.2, -4.2) for y in (-6.6, -2.4)], r=.3, h=.3); horn(b, [(-6.2, -6.4, 7.6), (-6.2, -4.5, 8.4), (-6.2, -2.6, 7.6)], (.5, .4), (.5, .4), 'steel_e', (1, 0, 0), k=5)
    # the arm: a bench with a rim, the pieces laid out in rows
    block(b, -9.4, -.6, -.9, 19.4, 1.1, [(-.3, 0, ''), (0, .3, 'steel_e'), (0, 3.6, 'steel'), (.0, 4.9, 'steel_e'), (-.5, 4.9, 'steel_e'), (-.6, 4.2, 'dark')], 12, 72)
    for y in (3.4, 9.4, 15.4):
        for s in (-1, 1): block(b, AMX+s*4.4-.12, AMX+s*4.4+.12, y-2.4, y+2.4, 1.9, [(-.08, 0, 'steel_e'), (0, .1, 'steel_e'), (0, 1.9, 'vio' if y == 9.4 else 'steel'), (-.08, 2.0, 'steel_e')], 12, 40)
    for y in (6.4, 12.4): horn(b, [(-9.0, y, 5.5), (-5, y, 5.5), (-1.0, y, 5.5)], (.4, .6), (.4, .6), 'steel_e', (0, 1, 0), k=3)
    t = B(); cog(t, (0, 0, 0), 2.0, .7, 14); aimed(b, t, (-6.9, 3.2, 5.9), (1, 0, .0)) if False else put(b, (bmesh.ops.transform(t.bm, matrix=Mx.Rotation(math.pi/2, 4, 'Y'), verts=t.bm.verts), t)[1], 1, (-6.7, 3.1, 5.8))
    ring(b, [(5.3, 1.0, 'old_e'), (5.3, 1.5, 'old'), (6.0, 1.5, 'old_e'), (6.0, 1.0, 'old')], 36, (-2.8, 1.9, 0)); b.lathe([(5.3, .5, 'old'), (5.3, .9, 'old_e'), (7.1, .7, 'old'), (7.3, .4, 'scan'), (7.4, .05, 'scan')], ax='z', c=(-2.7, 4.8, 0), seg=28)
    for k in range(4): t = B(); horn(t, [(0, -1.7, .4), (0, 0, 1.0), (0, 1.7, .4)], (.55, .4), (.4, .3), 'old_e', (1, 0, 0), k=5); at(b, t, 8-k*4, (-7.8+k*1.35, 9.4, 5.2))
    b.lathe([(-.9, .6, 'old_e'), (-.8, .95, 'old'), (.8, .95, 'old_e'), (.9, .6, 'old')], ax='x', c=(-2.4, 9.4, 6.2), seg=32)
    relic(b, (-6.6, 15.8, 7.0), .66); t = B(); lens(t, (0, 0, 0), 1.1, 1.6, 'z', 1); put(b, t, 1, (-2.7, 14.4, 5.3)); b.lathe([(5.3, 1.1, 'gun'), (5.5, 1.25, 'steel_e'), (6.6, 1.25, 'pane'), (6.7, 1.0, 'steel_e')], ax='z', c=(-2.7, 17.4, 0), seg=30)
    return b


def B1():       # the wheel of lenses under the tube, a third of a turn at a time
    b = B(); b.lathe([(15.7, 3.3, 'gun'), (15.4, 3.8, 'steel_e'), (14.8, 3.8, 'steel'), (14.4, 3.2, 'steel_e'), (14.2, 1.0, 'gun')], ax='z', c=(TWX, TWY, 0), seg=48)
    for k, L in enumerate((2.0, 1.6, 1.3)): a = k*120*D2R+math.pi/2; lens(b, (TWX+C_(a)*2.1, TWY+S1(a)*2.1, 14.7), 1.15-.1*k, L)
    return b


def B2():       # the stage with the find, turns
    b = B(); b.lathe([(7.0, 3.3, 'gun'), (7.4, 3.6, 'steel_e'), (7.8, 3.6, 'steel'), (7.9, 3.3, 'steel_e'), (7.85, .1, 'dark')], ax='z', c=(TWX, TWY, 0), seg=52)
    for s in (-1, 1): horn(b, [(TWX+s*3.0, TWY, 7.8), (TWX+s*2.9, TWY, 8.9), (TWX+s*2.0, TWY, 9.4)], (.9, .35), (.6, .25), 'vio', (0, 1, 0), k=4)
    t = B(); relic(t, (0, 0, 0), .78); return put(b, t, 1, (TWX, TWY, 9.95))


def B3():       # the inner tube with the eyepiece, goes up and down
    b = B(); b.lathe([(28.0, 2.7, 'steel_e'), (35.0, 2.7, 'steel_e'), (35.2, 3.3, 'steel_e'), (36.4, 3.3, 'steel'), (36.7, 2.9, 'steel_e'), (37.2, 2.6, 'gun'), (38.0, 2.5, 'gun'), (38.2, 2.1, 'steel_e'), (37.7, 1.7, 'scan'), (37.8, .05, 'scan')], ax='z', c=(TWX, TWY, 0), seg=52)
    for z in (33.4, 34.2): ring(b, [(z-.12, 2.6, 'gun'), (z-.12, 2.78, 'gun'), (z+.12, 2.78, 'gun'), (z+.12, 2.6, 'gun')], 48, (TWX, TWY, 0))
    return b


# ---------- C: the glass bell. Two hands go round the find under glass; a column of coils boils on the corner, a drum spins on the arm ----------
BLY = -10
def C0():
    b = plinth(B())
    b.lathe([(1.2, 9.0, 'gun'), (1.5, 9.35, 'steel_e'), (3.6, 9.35, 'steel'), (4.0, 9.0, 'steel_e'), (4.3, 8.4, 'gun'), (4.2, 7.9, 'scan'), (4.2, 7.4, 'dark'), (4.2, 3.4, 'dark'), (4.6, 3.3, 'steel_e'), (5.4, 2.6, 'steel'), (6.0, 2.4, 'steel_e'), (6.6, 3.0, 'steel'), (6.8, 2.7, 'steel_e'), (6.7, .1, 'dark')], ax='z', c=(0, BLY, 0), seg=96)
    for sx in (-1, 1):       # the corners outside the round foot are filled with ribbed boxes
        for sy in (-1, 1): h = 9.0 if (sx, sy) == (1, 1) else 5.4; b.lathe([(1.2, 1.2, 'gun'), (1.5, 1.45, 'steel_e'), (h-1.6, 1.45, 'vio' if (sx, sy) == (1, 1) else 'steel'), (h-1.3, 1.35, 'steel_e'), (h-.4, .8, 'steel'), (h-.2, .5, 'steel_e'), (h+.3, .5, 'copper'), (h+.7, .35, 'gun'), (h+.7, .05, 'gun')], ax='z', c=(sx*7.9, BLY+sy*7.9, 0), seg=30); ring(b, [(2.6, 1.4, 'gun'), (2.6, 1.6, 'gun'), (3.1, 1.6, 'gun'), (3.1, 1.4, 'gun')], 30, (sx*7.9, BLY+sy*7.9, 0))
    b.lathe([(4.1, 8.75, 'pane'), (16.6, 8.75, 'pane')], ax='z', c=(0, BLY, 0), seg=96)       # the glass
    for k in range(6):
        a = (k+.5)*math.tau/6; c, s = C_(a), S1(a); horn(b, [(c*8.95, BLY+s*8.95, 3.8), (c*9.1, BLY+s*9.1, 10.3), (c*8.95, BLY+s*8.95, 16.8)], (1.3, .7), (1.3, .7), 'steel', (-s, c, 0), k=3, e=5)
    for z in (8.2, 12.4): ring(b, [(z-.2, 8.7, 'steel_e'), (z-.2, 8.98, 'steel'), (z+.2, 8.98, 'steel_e'), (z+.2, 8.7, 'steel')], 96, (0, BLY, 0))
    b.lathe([(16.3, 8.3, 'gun'), (16.4, 9.2, 'steel_e'), (17.6, 9.3, 'steel'), (18.2, 8.8, 'steel_e'), (18.9, 7.0, 'steel'), (19.3, 5.0, 'steel_e'), (19.35, 2.0, 'gun'), (19.2, .1, 'gun')], ax='z', c=(0, BLY, 0), seg=96); b.lathe([(16.4, 8.2, 'gun'), (16.2, 5.0, 'gun'), (16.1, 4.7, 'eye'), (16.1, 3.9, 'gun'), (15.6, 2.4, 'steel_e'), (15.4, .1, 'gun')], ax='z', c=(0, BLY, 0), seg=72)
    for k in range(12): a = (k+.5)*math.tau/12; b.rod((C_(a)*8.55, BLY+S1(a)*8.55, 17.4), (C_(a)*8.55, BLY+S1(a)*8.55, 18.65), .42, 'steel_e', 6)
    # the column: glass round a copper coil, liquid glowing up its middle
    b.lathe([(18.2, 4.3, 'gun'), (18.5, 4.35, 'steel_e'), (21.0, 4.35, 'steel'), (21.6, 3.9, 'steel_e'), (22.0, 3.2, 'gun'), (22.0, 1.2, 'scan'), (35.0, 1.2, 'scan'), (35.0, .1, 'scan')], ax='z', c=(TWX, TWY, 0), seg=60)
    pipe(b, [(TWX+C_(t*.55)*2.35, TWY+S1(t*.55)*2.35, 22.2+t*.128) for t in range(100)], .3, 'copper', .1); b.lathe([(21.6, 3.5, 'pane'), (35.4, 3.5, 'pane')], ax='z', c=(TWX, TWY, 0), seg=60)
    for k in range(4): a = (k+.5)*math.tau/4; c, s = C_(a), S1(a); horn(b, [(TWX+c*4.35, TWY+s*4.35, 19.0), (TWX+c*4.6, TWY+s*4.6, 23.0), (TWX+c*4.45, TWY+s*4.45, 30.0), (TWX+c*4.2, TWY+s*4.2, 36.2)], (1.3, 1.0), (1.0, .8), 'steel', (-s, c, 0), k=4, e=5)
    ring(b, [(28.0, 3.6, 'steel_e'), (28.0, 4.35, 'steel'), (29.0, 4.35, 'steel_e'), (29.0, 3.6, 'steel')], 60, (TWX, TWY, 0))
    b.lathe([(35.2, 3.7, 'gun'), (35.4, 4.3, 'steel_e'), (36.6, 4.3, 'vio'), (36.9, 4.0, 'steel_e'), (38.0, 2.6, 'steel'), (38.2, 1.4, 'steel_e'), (39.2, 1.3, 'gun'), (39.4, .9, 'gun'), (39.4, .1, 'gun')], ax='z', c=(TWX, TWY, 0), seg=60)
    pipe(b, [(-1.3, TWY, 36.2), (-.95, TWY, 35.0), (-.95, TWY, 28.0), (-.95, TWY, 21.0), (-.95, TWY, 18.6)], .3, 'copper', .5); gauge(b, (TWX, TWY+4.2, 28.5), (0, 1, 0), 1.05)
    # the arm: bearings for the drum, a motor, pipes back to the bell
    for y in (3.6, 14.9): horn(b, [(-9.0, y, 1.2), (-8.7, y, 3.6), (-7.6, y, 5.4)], (1.8, 1.5), (1.6, .8), 'steel', (0, 1, 0), e=6); horn(b, [(-1.0, y, 1.2), (-1.3, y, 3.6), (-2.4, y, 5.4)], (1.8, 1.5), (1.6, .8), 'steel', (0, 1, 0), e=6); hoop(b, (AMX, y, 5.4), 3.35, .85, ('steel', 'steel_e', 'gun'), th=.75)
    b.lathe([(16.3, 2.4, 'gun'), (16.5, 3.4, 'steel_e'), (18.3, 3.4, 'steel'), (18.8, 3.0, 'steel_e'), (19.2, 1.6, 'vio'), (19.35, .1, 'vio')], ax='y', c=(AMX, 0, 5.4), seg=48); block(b, -7.4, -2.6, 16.2, 19.2, 1.1, SH(2.0), 7, 40)
    b.lathe([(-1.2, 2.6, 'gun'), (-.4, 3.0, 'steel_e'), (1.4, 3.0, 'steel'), (1.8, 2.4, 'steel_e'), (1.9, 1.2, 'gun')], ax='y', c=(AMX, 0, 5.4), seg=48); pipe(b, [(-8.9, 17.6, 2.6), (-8.9, 10, 1.9), (-8.9, .8, 1.9), (-8.6, -1.2, 3.0)], .32, 'copper', .8); pipe(b, [(-1.1, 17.6, 2.6), (-1.1, 10, 1.9), (-1.1, .8, 1.9), (-1.4, -1.2, 3.0)], .32, 'black', .8)
    return b


def C1():       # the two hands on their wheel under the lid, go round the find
    b = B(); b.lathe([(15.7, 5.2, 'gun'), (15.3, 5.5, 'steel_e'), (14.7, 5.5, 'steel'), (14.4, 5.1, 'steel_e'), (14.4, 1.2, 'gun')], ax='z', c=(0, BLY, 0), seg=64)
    for s in (-1, 1):
        P = [(s*4.4, BLY, 14.4), (s*6.4, BLY, 11.6), (s*3.5, BLY, 10.0)]; horn(b, P[:2], (1.2, 1.2), (.9, .9), 'steel', (0, 1, 0), k=3); horn(b, P[1:], (.9, .9), (.6, .6), 'steel', (0, 1, 0), k=3)
        b.lathe([(-.8, .4, 'gun'), (-.7, .95, 'steel_e'), (.7, .95, 'vio'), (.8, .4, 'gun')], ax='y', c=(s*6.4, BLY, 11.6), seg=30); b.lathe([(-.9, .4, 'gun'), (-.8, .9, 'steel_e'), (.8, .9, 'steel'), (.9, .4, 'gun')], ax='y', c=(s*4.4, BLY, 14.2), seg=30)
        for d in (-1, 1): horn(b, [(s*3.6, BLY+d*.3, 10.0), (s*3.3, BLY+d*1.0, 9.4), (s*2.75, BLY+d*.4, 8.9)], (.42, .42), (.2, .2), 'steel_e', (0, 1, 0), k=4)
    return b


def C2(): return relic(B(), (0, BLY, 9.4), 1.0)       # the find, turns the other way


def C3():       # the drum on the arm, spins round its length
    b = B(); prof = [(2.0, .8, 'gun'), (2.2, 2.7, 'steel_e'), (2.6, 3.1, 'steel')]+[q for k in range(5) for q in ((5.4+k*1.9, 3.1, 'steel'), (5.5+k*1.9, 2.7, 'gun'), (5.9+k*1.9, 2.7, 'vio' if k == 2 else 'steel_e'), (6.0+k*1.9, 3.1, 'steel_e'))]+[(15.8, 3.1, 'steel'), (16.1, 2.7, 'steel_e'), (16.2, .8, 'gun')]
    b.lathe(prof, ax='y', c=(AMX, 0, 5.4), seg=56)
    for k in range(6): a = k*math.tau/6; horn(b, [(AMX+C_(a)*3.05, 4.8, 5.4+S1(a)*3.05), (AMX+C_(a)*3.15, 9.2, 5.4+S1(a)*3.15), (AMX+C_(a)*3.05, 13.8, 5.4+S1(a)*3.05)], (.7, .35), (.7, .35), 'steel_e', (-S1(a), 0, C_(a)), k=3)
    return b


# what moves how: slide along an axis (from, to in dm), or turn round an axis through a point
MOVE = {'A1': ('slide', 'y', -17.2, 1.5), 'A2': ('turn', 'x', (5.2, -5.2, 13.9)), 'A3': ('turn', 'z', (TWX, TWY, 0)), 'B1': ('step', 'z', (TWX, TWY, 0)), 'B2': ('turn', 'z', (TWX, TWY, 0)), 'B3': ('slide', 'z', -2.0, 1.0), 'C1': ('turn', 'z', (0, BLY, 0)), 'C2': ('turn', 'z', (0, BLY, 0)), 'C3': ('turn', 'y', (AMX, 0, 5.4))}
ITEMS = [d+p for d in opt.get('only', 'A,B,C').split(',') for p in '0123']; SMALL = ()
FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN[i_]); RIG[i_] = lambda a, b, t: None
