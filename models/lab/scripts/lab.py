"""The Lab, three looks for the picker: takes an artifact from the ruins apart. A module of 2 x 3 x 2 slots, 20 x 30 x 20 dm: x -10..10, y -15..15, z 0..20, nothing outside 9.4 / 14.4 / 0..19.4 at any moment.
Each design has a fixed part (0) and moving parts (1, 2), with what they do in MOVE. Family colour violet, used sparingly.
Stills: designs=lab.py extra=lab_look.py out=/folder"""
_v = open(os.path.join(ROOT, 'drone/scripts/works3.py'), encoding='utf-8').read(); exec(compile(_v.split('# ---------- A: plated vault')[0], 'works3_head', 'exec'), globals())
for k_, e_ in (('vio', '#8d9297'), ('vio_e', '#b9bdbe')): M[k_] = wear(k_, '#4f2391', steel=e_, chip=.60 if k_ == 'vio' else .5, rough=.42)
M['scan'] = plain('cool_scan', '#c9a6ff', 0, .4, 3.5); M['old'] = wear('old', '#6b5a45', steel='#a8895a', chip=.55, metal=.6, rough=.6); M['old_e'] = wear('old_e', '#8d7550', steel='#c7a76a', chip=.45, metal=.8, rough=.45); M['pane'] = plain('pane', '#a8c4d0', .0, .04, 0, .07); M['glassy'] = plain('cool_glassy', '#7a5ab0', 0, .15, .6)
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


def foot(b, y0=-14.3, y1=14.3, w=9.3): return slab(b, y0, y1, w, .1, [(-.3, 0, ''), (0, .25, 'steel_e'), (0, 1.0, 'steel'), (-.3, 1.3, 'steel_e'), (-1.1, 1.3, 'steel_e'), (-1.3, 1.05, 'dark')], 12, 72)


def block(b, x0, x1, y0, y1, z, m, e=9, n=56):       # a moulded block: m = (growth, height, material) rings from below
    cx, cy, dx, dy = (x0+x1)/2, (y0+y1)/2, (x1-x0)/2, (y1-y0)/2
    return skin(b, [[(cx+se(C_((i+.5)*math.tau/n), e)*(dx+o), cy+se(S1((i+.5)*math.tau/n), e)*(dy+o), z+h) for i in range(n)] for o, h, _ in m], lambda j, i: m[j+1][2])


def relic(b, c, s=1.):       # what lies in the Lab: an old thing out of a ruin
    t = B(); t.lathe([(-2.3, .5, 'old_e'), (-2.0, 1.2, 'old'), (-1.1, 2.0, 'old_e'), (-.8, 2.2, 'old'), (-.25, 2.3, 'old_e'), (-.2, 1.9, 'scan'), (.2, 1.9, 'scan'), (.25, 2.3, 'old_e'), (.8, 2.2, 'old'), (1.1, 2.0, 'old_e'), (2.0, 1.2, 'old'), (2.3, .5, 'old_e')], ax='z', seg=44)
    for k in range(5): q = B(); horn(q, [(0, .9, 2.0), (0, 2.45, .9), (0, 2.6, 0), (0, 2.45, -.9), (0, .9, -2.0)], (.55, .4), (.55, .4), 'old_e', (1, 0, 0), k=5); at(t, q, k*72+8)
    return put(b, t, s, c)


def feetbolts(b, L, z=1.4): return b.bolts([(x, y, z) for x, y in L], r=.34, h=.35)


def lens(b, c, r, L, ax='z', up=-1):       # a lens barrel that ends in glass; its glass end looks along up
    p = [(0, r*.8, 'gun'), (.15, r*1.12, 'steel_e'), (L*.3, r*1.12, 'steel'), (L*.32, r*.94, 'steel_e'), (L*.62, r*.94, 'vio'), (L*.64, r*1.06, 'steel_e'), (L*.94, r*1.0, 'steel'), (L, r*.86, 'steel_e'), (L-.22, r*.7, 'scan'), (L-.12, .05, 'scan')]
    return b.lathe([(up*a, q, m) for a, q, m in p], ax=ax, c=c, seg=36)


def knurl(b, c, r, w, ax='x', k=24):       # a grooved hand wheel
    t = B(); t.lathe([(-w, r*.8, 'gun'), (-w+.08, r, 'steel_e'), (w-.08, r, 'steel'), (w, r*.8, 'steel_e'), (w, r*.45, 'vio'), (w+.12, r*.35, 'steel_e')], ax='z', seg=40)
    for i in range(k): q = B(); q.hull([(x, y, z) for x in (-r*.07, r*.07) for y in (r*.97, r*1.06) for z in (-w*.8, w*.8)], 'steel_e', .02); at(t, q, i*360/k)
    if ax != 'z': bmesh.ops.transform(t.bm, matrix=Mx.Rotation(math.pi/2, 4, 'Y' if ax == 'x' else 'X'), verts=t.bm.verts)
    return put(b, t, 1, c)


# ---------- A: a scanner ring that rides on rails over the find, two reel towers behind ----------
def A0():
    b = foot(B())
    for s in (-1, 1):       # the rails, on ribbed sills
        block(b, s*7.7-1.2, s*7.7+1.2, -13.2, 13.2, 1.1, [(-.2, 0, ''), (0, .3, 'steel_e'), (0, 1.5, 'steel'), (-.3, 1.8, 'steel_e')], 8); rail(b, [(s*7.7, -12.6, 3.2), (s*7.7, 0, 3.2), (s*7.7, 12.6, 3.2)], .8, .7, 'steel_e')
        for y in (-13.2, 13.2): b.lathe([(-1.3, .5, 'gun'), (-1.15, .95, 'steel_e'), (1.15, .95, 'vio'), (1.3, .5, 'gun')], ax='x', c=(s*7.7, y, 3.3), seg=28)
    ring(b, [(1.1, 5.7, 'steel_e'), (1.1, 6.0, 'steel'), (2.0, 5.9, 'steel_e'), (2.2, 5.5, 'dark'), (2.2, 4.9, 'steel_e'), (1.2, 4.9, 'gun')], 64, (0, -4.3, 0))
    # the back: two towers with reels of scanned wire, bowed together at the top
    block(b, -9.2, 9.2, 7.4, 14.2, 1.2, [(-.3, 0, ''), (0, .3, 'steel_e'), (0, 6.2, 'steel'), (-.25, 6.5, 'steel_e'), (-.9, 6.7, 'steel_e'), (-1.1, 6.5, 'dark')], 9)
    for k in range(6): horn(b, [(-6.2, 7.3, 2.6+k*.75), (0, 7.05, 2.6+k*.75), (6.2, 7.3, 2.6+k*.75)], (.42, .34), (.42, .34), 'gun' if k % 2 else 'steel', (0, .5, .8), k=3)
    for s in (-1, 1):
        horn(b, [(s*8.2, 10.8, 7.0), (s*8.4, 10.8, 12.0), (s*7.0, 10.8, 16.8), (s*3.0, 10.8, 18.4), (0, 10.8, 18.6)], (4.6, 1.2), (4.2, 1.0), 'steel', (0, 1, 0), e=6)
        horn(b, [(s*8.95, 10.8, 8.0), (s*9.1, 10.8, 12.0), (s*8.1, 10.8, 15.6)], (1.7, .3), (1.5, .3), 'vio', (0, 1, 0), e=5)
        pipe(b, [(s*2.4, 7.6, 6.0), (s*2.4, 5.6, 5.4), (s*4.4, 4.0, 2.6), (s*5.4, 2.4, 1.9)], .3, 'copper', 1.)
        for z in (9.0, 11.2): b.lathe([(6.5, .3, 'gun'), (6.6, .55, 'steel_e'), (6.9, .5, 'steel'), (6.95, .2, 'scan')], ax='y', c=(s*8.1, 1.2, z), seg=20)
    shaft(b, 10.8, 12.4, 7.4, .5)
    for s, m in ((-1, 'copper'), (1, 'old')):       # the two reels, wound with what was read
        W = [(-2.3, .9, 'gun'), (-2.2, 3.3, 'steel_e'), (-1.95, 3.4, 'steel'), (-1.7, 3.3, 'steel_e'), (-1.65, 2.55, m)]+[(-1.6+k*.2, 2.6+.1*(k % 2), m if k % 2 else m+'_e') for k in range(17)]+[(1.65, 2.55, 'steel_e'), (1.7, 3.3, 'steel'), (1.95, 3.4, 'steel_e'), (2.2, 3.3, 'vio'), (2.25, 1.6, 'steel_e'), (2.5, 1.3, 'gun')]
        b.lathe([(s*a, q, k) for a, q, k in W], ax='x', c=(s*2.75, 10.8, 12.4), seg=52)
    return b


def A1():       # the ring, drawn over the find; slides y -7.. +4
    b = B(); y = -4.3; zc = 10.3; n = 56
    P = lambda a, g: (se(C_(a), 2.6)*(8.4+g), se(S1(a), 2.6)*(8.2+g)); R = []
    prof = [(-1.9, .1, 'steel_e'), (-1.6, .7, 'steel'), (1.6, .7, 'steel_e'), (1.9, .1, 'steel'), (1.9, -1.6, 'steel_e'), (1.4, -2.0, 'gun'), (.5, -2.0, 'scan'), (.35, -1.75, 'scan'), (-.35, -1.75, 'scan'), (-.5, -2.0, 'gun'), (-1.4, -2.0, 'steel_e'), (-1.9, -1.6, 'steel')]
    for i in range(n): a = (i+.5)*math.tau/n; R.append([(P(a, g)[0], y+d, zc+P(a, g)[1]) for d, g, _ in prof])
    skin(b, R+[R[0]], lambda j, i: prof[i][2], False)
    for a0, a1 in ((.32, .68), (.06, .22), (.78, .94)):       # paint and armour over the crown
        T = [a0+(a1-a0)*i/14 for i in range(15)]; F = [[(P(t*math.pi, .62)[0], y+d, zc+P(t*math.pi, .62)[1]) for t in T]+[(P(t*math.pi, .95)[0], y+d, zc+P(t*math.pi, .95)[1]) for t in T[::-1]] for d in (-1.3, 1.3)]
        skin(b, F, 'vio' if a0 > .3 and a0 < .5 else 'steel_e')
    for s in (-1, 1):
        block(b, s*7.7-1.3, s*7.7+1.3, y-2.9, y+2.9, 3.5, [(-.3, 0, ''), (0, .3, 'steel_e'), (0, 2.0, 'steel'), (-.4, 2.5, 'steel_e')], 7)
        for d in (-1.9, 1.9): b.lathe([(-.7, .5, 'gun'), (-.6, .75, 'steel_e'), (.6, .75, 'steel'), (.7, .5, 'gun')], ax='x', c=(s*7.7, y+d, 4.0), seg=26)
    for a in (35, 90, 145, 215, 325): t = B(); lens(t, (0, 0, 0), .85, 1.7, 'z', -1); q = P(a*D2R, -1.7); put(b, (lambda t: (bmesh.ops.transform(t.bm, matrix=Mx.Rotation((90-a)*D2R, 4, 'Y'), verts=t.bm.verts), t)[1])(t), 1, (q[0], y, zc+q[1]))
    return b


def A2():       # the turntable with the find in three jaws, turning round x 0, y -4.3
    b = B(); b.lathe([(1.4, 4.4, 'gun'), (1.7, 4.7, 'steel_e'), (2.5, 4.7, 'steel'), (2.8, 4.3, 'steel_e'), (2.7, 3.9, 'dark'), (2.7, 1.8, 'dark'), (3.2, 1.7, 'steel_e'), (5.4, 1.2, 'steel'), (5.7, .8, 'gun')], ax='z', c=(0, -4.3, 0), seg=60)
    for k in range(3): t = B(); horn(t, [(0, 3.4, 2.5), (0, 4.0, 4.6), (0, 3.6, 7.2), (0, 2.5, 8.6)], (1.3, 1.0), (.7, .5), 'steel', k=5, e=5); horn(t, [(0, 3.9, 3.4), (0, 4.45, 4.8), (0, 4.15, 6.6)], (.6, .25), (.5, .2), 'vio', k=4); joint_(t, (0, 3.5, 2.9), .7, .9); at(b, t, k*120+30, (0, -4.3, 0))
    return relic(b, (0, -4.3, 8.9), 1.15)


# ---------- B: a microscope as heavy as a press: a swan neck over the stage, three lenses that change places, a chest of drawers beneath ----------
def B0():
    b = foot(B())
    block(b, -8.9, 8.9, -13.8, 2.2, 1.1, [(-.3, 0, ''), (0, .3, 'steel_e'), (0, 5.0, 'steel'), (.25, 5.2, 'steel_e'), (.25, 5.9, 'steel'), (-.1, 6.2, 'steel_e'), (-1.2, 6.2, 'steel_e'), (-1.4, 6.0, 'dark')], 10)
    for s in (-1, 1):       # drawers in the flanks and front
        for j, y in enumerate((-10.9, -5.8, -.7)):
            for k in range(2): z = 2.0+k*2.05; block(b, s*8.95-.18, s*8.95+.18, y-2.2, y+2.2, z, [(-.08, 0, 'steel_e'), (0, .1, 'steel_e'), (0, 1.7, 'vio' if (j, k) == (1, 1) else 'steel'), (-.08, 1.8, 'steel_e')], 12, 40); horn(b, [(s*9.1, y-.9, z+1.0), (s*9.3, y, z+1.0), (s*9.1, y+.9, z+1.0)], (.3, .16), (.3, .16), 'gun', (0, 0, 1), k=3)
    for k in range(2): z = 2.0+k*2.05; block(b, -7.2, 7.2, -14.1, -13.7, z, [(-.08, 0, 'steel_e'), (0, .1, 'steel_e'), (0, 1.7, 'steel'), (-.08, 1.8, 'steel_e')], 12, 48); [horn(b, [(x-1.2, -14.1, z+1.0), (x, -14.35, z+1.0), (x+1.2, -14.1, z+1.0)], (.3, .16), (.3, .16), 'gun', (0, 0, 1), k=3) for x in (-3.6, 3.6)]
    # the neck: a thick bow from the back of the stage up and over
    horn(b, [(0, 9.6, 1.2), (0, 10.0, 6.0), (0, 9.2, 11.4), (0, 6.2, 15.6), (0, 1.6, 17.3), (0, -4.0, 17.2)], (9.6, 6.6), (6.4, 3.4), 'steel', n=36, e=5, k=9)
    horn(b, [(0, 12.95, 3.4), (0, 13.3, 6.4), (0, 12.35, 12.0), (0, 10.2, 15.3)], (4.2, .7), (3.2, .5), 'vio', n=20, e=5, k=8)
    for s in (-1, 1):
        horn(b, [(s*4.75, 9.4, 2.2), (s*4.75, 9.6, 6.0), (s*4.45, 8.6, 11.2), (s*3.9, 5.6, 15.0), (s*3.5, 1.4, 16.7)], (.7, 2.2), (.5, 1.2), 'steel_e', k=8, e=5)
        knurl(b, (s*6.0, 9.7, 6.4), 2.5, .8, 'x'); knurl(b, (s*7.3, 9.7, 6.4), 1.5, .6, 'x', 16); b.rod((s*4.4, 9.7, 6.4), (s*6.6, 9.7, 6.4), .8, 'steel_e', 24)
        pipe(b, [(s*6.8, 12.6, 1.2), (s*6.8, 12.6, 3.4), (s*5.6, 12.4, 9.0), (s*3.6, 10.8, 12.4)], .32, 'copper' if s > 0 else 'black', 1.2)
        # two lamps on bent stalks that light the stage
        horn(b, [(s*7.6, 1.0, 7.2), (s*8.2, .6, 10.6), (s*7.7, -2.2, 12.6), (s*6.2, -3.6, 12.2)], (.6, .6), (.5, .5), 'gun', k=6, e=2); t = B(); t.lathe([(0, .5, 'gun'), (.3, 1.0, 'steel_e'), (1.6, 1.35, 'steel'), (1.9, 1.35, 'steel_e'), (1.75, 1.05, 'eye'), (1.8, .05, 'eye')], ax='z', seg=30)
        bmesh.ops.transform(t.bm, matrix=Mx.Translation((s*6.3, -3.6, 12.3)) @ (V((0, -5.4, 8.6))-V((s*6.3, -3.6, 12.3))).to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); b.add(t.bm)
    # the head the lens wheel hangs from, two eyepieces leaning back up out of it
    b.lathe([(15.1, 4.2, 'gun'), (15.3, 4.6, 'steel_e'), (17.6, 4.6, 'steel'), (18.4, 4.0, 'steel_e'), (18.8, 2.4, 'steel'), (18.9, 1.4, 'vio')], ax='z', c=(0, -5.4, 0), seg=52)
    for s in (-1, 1): t = B(); t.lathe([(0, 1.1, 'steel_e'), (.6, 1.1, 'steel'), (3.4, 1.1, 'steel_e'), (3.5, 1.4, 'gun'), (4.4, 1.5, 'gun'), (4.5, 1.2, 'steel_e'), (4.3, .9, 'glassy'), (4.35, .05, 'glassy')], ax='z', seg=32); bmesh.ops.transform(t.bm, matrix=Mx.Translation((s*1.9, -8.0, 15.4)) @ V((s*.12, -1, .42)).to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); b.add(t.bm)
    b.lathe([(7.0, 4.9, 'gun'), (7.3, 5.2, 'steel_e'), (7.7, 5.2, 'steel'), (7.9, 4.8, 'steel_e'), (7.8, 4.4, 'dark')], ax='z', c=(0, -5.4, 0), seg=56)
    return b


def B1():       # the lens wheel, turns round y -5.4 (a third at a time)
    b = B(); b.lathe([(15.2, 3.6, 'gun'), (14.9, 4.1, 'steel_e'), (14.2, 4.1, 'steel'), (13.8, 3.4, 'steel_e'), (13.6, 1.2, 'gun')], ax='z', c=(0, -5.4, 0), seg=48)
    for k, L in enumerate((2.6, 2.0, 1.6)): a = k*120*D2R-math.pi/2; lens(b, (C_(a)*2.35, -5.4+S1(a)*2.35, 14.2), 1.25-.1*k, L+.2)
    return b


def B2():       # the stage: the find on a round plate held by two clips, turns
    b = B(); b.lathe([(7.6, 4.0, 'gun'), (7.9, 4.3, 'steel_e'), (8.2, 4.3, 'steel'), (8.3, 4.0, 'steel_e'), (8.25, .1, 'dark')], ax='z', c=(0, -5.4, 0), seg=52)
    for s in (-1, 1): horn(b, [(s*3.6, -5.4, 8.2), (s*3.3, -5.4, 9.3), (s*2.1, -5.4, 9.7)], (.9, .35), (.6, .25), 'steel_e', (0, 1, 0), k=4)
    t = B(); relic(t, (0, 0, 0), .74); return put(b, t, 1, (0, -5.4, 9.9))


# ---------- C: a pressure drum with a round glass door; behind the glass two hands take the find apart ----------
def C0():
    b = foot(B()); zc, R0 = 10.4, 8.4
    for y in (-9.4, 8.4):       # saddles
        horn(b, [(-8.6, y, 1.2), (-8.2, y, 4.4), (-6.6, y, 6.6)], (2.6, 1.8), (2.4, 1.0), 'steel', (0, 1, 0), e=6); horn(b, [(8.6, y, 1.2), (8.2, y, 4.4), (6.6, y, 6.6)], (2.6, 1.8), (2.4, 1.0), 'steel', (0, 1, 0), e=6); block(b, -7.6, 7.6, y-1.2, y+1.2, 1.1, [(0, 0, ''), (0, 1.6, 'steel'), (-.3, 1.9, 'steel_e')], 8)
    ring(b, [(-11.6, 7.0, 'steel_e'), (-11.6, 8.3, 'steel'), (-10.6, 8.75, 'steel_e'), (-9.4, 8.75, 'steel'), (-9.0, 8.4, 'steel_e'), (-9.0, 7.6, 'gun'), (-10.8, 6.7, 'gun')], 96, (0, 0, zc), 'y'); ring(b, [(-1.7, 7.6, 'steel_e'), (-1.7, 8.4, 'steel_e'), (-1.2, 8.75, 'steel'), (-.4, 8.75, 'steel_e'), (0, 8.3, 'steel'), (8.6, 8.3, 'steel_e'), (8.8, 7.6, 'gun'), (8.8, 7.3, 'gun'), (-.8, 7.3, 'gun')], 96, (0, 0, zc), 'y')
    ring(b, [(-9.2, 7.9, 'pane'), (-1.5, 7.9, 'pane'), (-1.5, 7.85, 'pane'), (-9.2, 7.85, 'pane')], 96, (0, 0, zc), 'y')       # the front half is glass between six ribs
    for k in range(6): a = (k+.5)*math.tau/6; t = B(); horn(t, [(0, -9.6, 8.25), (0, -5.3, 8.4), (0, -1.0, 8.25)], (1.3, .9), (1.3, .9), 'steel', k=3, e=5); bmesh.ops.transform(t.bm, matrix=Mx.Translation((0, 0, zc)) @ Mx.Rotation(a, 4, 'Y'), verts=t.bm.verts); b.add(t.bm)
    for s in (-1, 1): b.rod((s*4.4, -9.4, zc+6.0), (s*4.4, -1.0, zc+6.0), .22, 'eye', 10)
    for y in (3.0, 6.0): ring(b, [(y-.55, 8.2, 'steel_e'), (y-.45, 8.75, 'steel'), (y+.45, 8.75, 'steel_e'), (y+.55, 8.2, 'steel')], 96, (0, 0, zc), 'y')
    vault_ = lambda y0, y1, t0, t1, g, m: skin(b, [[(C_(t*math.pi)*(8.3+h), y, zc+S1(t*math.pi)*(8.3+h)) for t, h in [(t0+(t1-t0)*i/18, 0) for i in range(19)]+[(t1-(t1-t0)*i/18, g) for i in range(19)]] for y in (y0, y1)], m)
    vault_(.3, 2.2, .36, .64, .32, 'vio'); vault_(3.8, 5.2, .30, .70, .32, 'steel_e'); vault_(6.8, 8.2, .36, .64, .32, 'steel')
    # the domed back with its engine: a flanged cap, a motor and pipes
    b.lathe([(8.4, 7.4, 'gun'), (8.6, 8.5, 'steel_e'), (9.6, 8.5, 'steel'), (9.9, 8.1, 'steel_e'), (11.2, 6.6, 'steel'), (12.0, 4.4, 'steel'), (12.2, 3.0, 'steel_e'), (12.3, 2.9, 'vio'), (13.6, 2.7, 'vio_e'), (14.0, 2.2, 'steel_e'), (14.1, .6, 'gun')], ax='y', c=(0, 0, zc), seg=80)
    for k in range(12): a = (k+.5)*math.tau/12; b.rod((C_(a)*7.95, 9.4, zc+S1(a)*7.95), (C_(a)*7.95, 10.2, zc+S1(a)*7.95), .38, 'steel_e', 6)
    for s in (-1, 1):
        pipe(b, [(s*3.6, 12.0, zc-3.2), (s*3.8, 13.4, zc-4.0), (s*5.2, 13.4, 3.0), (s*7.6, 12.6, 2.6), (s*8.4, 6.0, 2.6), (s*8.4, 3.0, 2.0)], .42, 'copper' if s > 0 else 'black', 1.4)
        # sleeves of the two hands in the flanks
        b.lathe([(s*6.4, .8, 'gun'), (s*7.6, 1.5, 'steel_e'), (s*8.7, 1.5, 'steel'), (s*9.0, 1.2, 'steel_e'), (s*9.3, .8, 'gun'), (s*9.35, .3, 'gun')], ax='x', c=(0, -6.6, zc), seg=40)
    # inside: glow at the back of the drum, a plinth for the find
    b.lathe([(.4, 7.3, 'gun'), (.2, 6.4, 'gun'), (.1, 6.2, 'scan'), (.1, 5.6, 'dark'), (0, .1, 'dark')], ax='y', c=(0, 0, zc), seg=64)
    b.lathe([(3.0, 3.4, 'gun'), (3.6, 3.4, 'steel_e'), (4.6, 2.4, 'steel'), (5.6, 2.2, 'steel_e'), (6.0, 2.9, 'steel'), (6.3, 2.7, 'steel_e')], ax='z', c=(0, -5.4, 0), seg=44)
    for i in range(8):       # clamps round the door
        a = (i+.5)*math.tau/8; t = B(); horn(t, [(0, -9.6, 8.3), (0, -11.4, 8.75), (0, -12.7, 8.2), (0, -12.9, 7.4)], (1.3, .7), (1.1, .55), 'vio' if i % 4 == 1 else 'steel', k=5, e=5); bmesh.ops.transform(t.bm, matrix=Mx.Translation((0, 0, zc)) @ Mx.Rotation(a, 4, 'Y') @ Mx.Scale(.98, 4, V((0, 0, 1))), verts=t.bm.verts); b.add(t.bm)
    ring(b, [(-12.6, 6.0, 'steel_e'), (-12.7, 6.4, 'steel'), (-12.7, 7.4, 'steel_e'), (-12.2, 7.9, 'steel'), (-11.5, 7.9, 'gun'), (-11.5, 5.9, 'steel_e')], 96, (0, 0, zc), 'y')
    return b.lathe([(-12.1, 6.05, 'pane'), (-12.9, 4.6, 'pane'), (-13.4, 2.6, 'pane'), (-13.55, .1, 'pane')], ax='y', c=(0, 0, zc), seg=64)


def C1():       # the hands: swing a little and open and close
    b = B()
    for s in (-1, 1):
        P = [(s*6.6, -6.6, 10.4), (s*5.0, -7.0, 13.4), (s*2.6, -6.4, 11.4)]; horn(b, P[:2], (1.0, 1.0), (.8, .8), 'steel', (0, 1, 0), k=3); horn(b, P[1:], (.8, .8), (.6, .6), 'steel', (0, 1, 0), k=3); b.lathe([(-.7, .4, 'gun'), (-.6, .85, 'steel_e'), (.6, .85, 'vio'), (.7, .4, 'gun')], ax='y', c=(s*5.0, -7.0, 13.4), seg=30)
        for d in (-1, 1): horn(b, [(s*2.7, -6.4+d*.3, 11.4), (s*2.2, -6.4+d*.9, 10.7), (s*1.6, -6.4+d*.35, 10.0)], (.4, .4), (.2, .2), 'steel_e', (0, 1, 0), k=4)
    return b


def C2(): return relic(B(), (0, -5.4, 8.7), .92)       # the find, turns


MOVE = {'A1': 'slide', 'A2': 'turn', 'B1': 'step', 'B2': 'turn', 'C1': 'nod', 'C2': 'turn'}
ITEMS = [d+p for d in 'ABC' for p in '012']; SMALL = ()
FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN[i_]); RIG[i_] = lambda a, b, t: None
