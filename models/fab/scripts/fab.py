"""Workbench, storage bay and product screens (v1.7x), built with the zapper's kit (zt.py). Decimetres, Z up.
Bench space: X along the bench (left to right as you face it), -Y towards you, z=0 on the ship's deck.
Arm pieces have their joint at the origin: links run along +X, tools hang along -Z. Store: 20 x 20 x 10 = its 2 x 2 x 1 slots."""
M['pale'] = wear('pale', '#c9c7bd', chip=.6); M['pale_e'] = wear('pale_e', '#d8d6cc', steel='#b9bdbe', chip=.5, rough=.36)
M['stat'] = plain('stat', '#35e68a', 0, .5, 3); M['rubber'] = plain('rubber', '#15171a', 0, .85)
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


def add(n, f):
    def go(): part('m', f())
    CON[n] = go; POSE[n] = lambda m: {}; INFO[n] = {}


def sym(b, f):
    for s in (-1, 1): f(b, s)
    return b


# ---------- the bench ----------
def bench():
    b = B()
    for s in (-1, 1):      # pedestals: boxy, cut corners, a drawer block with a grab rail
        x0, x1 = sorted((s*10.2, s*16.8)); xm = (x0+x1)/2
        b.hull([(x, y, z) for x, y, z in ((x0, -4.6, 1.2), (x1, -4.6, 1.2), (x0, 5, 1.2), (x1, 5, 1.2), (x0, -5.4, 2.4), (x1, -5.4, 2.4), (x0, -5.4, 7.2), (x1, -5.4, 7.2), (x0, 5, 8.2), (x1, 5, 8.2), (x0, -4.6, 8.2), (x1, -4.6, 8.2))], 'steel', .22, 'dark', ins=.45, dep=-.12)
        b.hull([(xm+a*w, y, z) for a in (-1, 1) for w, z in ((4.1, 0), (4.1, .7), (3.5, 1.3)) for y in (-5.9, 5.6)], 'gun', .15)
        for z in (3.0, 5.2): b.box(xm-2.3, xm+2.3, -5.75, -5.25, z, z+1.7, 'dark', .12); b.box(xm-1.2, xm+1.2, -6.15, -5.95, z+1.1, z+1.4, 'steel_e', .06); [b.box(xm+q-.12, xm+q+.12, -6.1, -5.7, z+1.12, z+1.38, 'gun', 0) for q in (-1, 1)]
        b.bolts([(xm+a*3.6, -5.2, 1.0) for a in (-1, 1)], r=.28, h=.25)
        b.rod((s*10.4, 0, 2.2), (s*4.6, 0, 6.4), .5, 'gun', 8); b.rod((s*9.6, 0, 2.8), (s*6.6, 0, 5.0), .32, 'steel_e', 8)
    b.box(-10.4, 10.4, 2.6, 4.2, 2.0, 3.4, 'steel', .2, 'dark', ins=.3)
    # drive drum of the turntable
    b.lathe([(1.6, 1.8, 'gun'), (2.0, 2.6), (3.0, 2.6, 'steel_e'), (3.2, 3.3), (6.2, 3.3, 'steel_e'), (6.5, 2.7, 'gun'), (8.2, 2.7)], 'dark', 12, (0, -1, 0), 'z')
    for i in range(6): a = i*math.pi/3; b.box(3.2*math.cos(a)-.35, 3.2*math.cos(a)+.35, -1+3.2*math.sin(a)-.35, -1+3.2*math.sin(a)+.35, 3.6, 5.8, 'steel', .1)
    b.rod((2.2, 1.2, 4.6), (8.6, 4.4, 4.0), .22, 'copper', 8); b.rod((-2.2, 1.2, 5.2), (-8.6, 4.4, 5.6), .22, 'rubber', 8)
    # slab: thick armoured rim, dark work surface, three bins left, roller bed right
    b.hull([(x, y, z) for x, y in ((-18.4, -4.8), (-17.2, -6.2), (17.2, -6.2), (18.4, -4.8), (18.4, 5.6), (-18.4, 5.6)) for z in (8.2, 9.3)], 'steel', .22)
    b.hull([(x, y, z) for x, y in ((-17.6, -4.6), (-16.8, -5.5), (16.8, -5.5), (17.6, -4.6), (17.6, 5.0), (-17.6, 5.0)) for z in (9.2, 9.55)], 'dark', .1)
    b.box(-6.2, 6.2, -6.75, -6.05, 8.0, 9.1, 'mine', .15); b.bolts([(x, -6.72, 8.55) for x in (-5.4, -2.7, 2.7, 5.4)], (0, -1, 0), .22, .14)
    b.lathe([(9.4, 5.0, 'gun'), (9.75, 4.9, 'steel_e'), (9.95, 4.6, 'gun'), (9.75, 4.35, 'gun')], 'steel', 24, (0, -1, 0), 'z')
    for i in range(3):
        x = -15.6+3.95*i; b.box(x-1.85, x+1.85, -3.9, .1, 9.5, 9.75, 'gun', .05)
        for q in (-1, 1): b.box(x+q*1.82-.14, x+q*1.82+.14, -4.05, .25, 9.5, 10.5, 'steel', .07); b.box(x-1.9, x+1.9, (-3.9 if q < 0 else .1)-.14, (-3.9 if q < 0 else .1)+.14, 9.5, 10.2 if q < 0 else 10.9, 'steel', .07)
    for y in (-3.75, 1.75): b.box(5.2, 17.3, y-.3, y+.3, 9.5, 10.35, 'steel', .12); b.bolts([(x, y, 10.33) for x in (6.2, 9.8, 13.4, 16.6)], r=.16, h=.08)
    # hatch at the right end that swallows finished parts into the ship's store
    b.hull([(x, y, z) for x, z in ((15.0, 13.4), (15.8, 14.4), (18.4, 14.4), (18.4, 9.5)) for y in (-4.4, 2.4)] + [(17.9, -4.4, 9.5), (17.9, 2.4, 9.5)], 'gun', .16)
    for y in (-4.3, 2.3): b.hull([(x, y+q, z) for x, z in ((14.7, 9.5), (14.7, 13.5), (15.7, 14.75), (18.5, 14.75), (18.5, 9.5)) for q in (-.4, .4)], 'steel', .16, 'dark', ins=.35, dep=-.08)
    b.box(14.5, 15.7, -4.6, 2.6, 13.4, 14.7, 'pale', .2); b.box(14.42, 14.6, -2.6, .6, 13.75, 14.1, 'cool', 0)
    # vice block and loose bits on the front lip, kept clear of the arms
    b.box(-6.6, -5.4, 1.4, 3.4, 9.5, 10.6, 'gun', .12)
    # back wall: two stout posts, a lamp beam, and a rail the arms stand on
    for s in (-1, 1): b.hull([(s*x, y, z) for x, z in ((15.6, 9.4), (18.0, 9.4), (15.9, 27.2), (17.6, 27.2)) for y in (4.7, 6.3)], 'steel', .2, 'dark', ins=.35, dep=-.1); b.box(s*16.8-1.1, s*16.8+1.1, 4.2, 6.4, 12.2, 13.4, 'gun', .12)
    b.hull([(x, y, z) for x in (-18.3, 18.3) for y, z in ((3.2, 27.4), (3.2, 28.6), (4.4, 29.4), (6.4, 29.4), (6.4, 26.8), (4.6, 26.8))], 'pale', .2, 'steel', ins=.4)
    b.box(-14.5, 14.5, 3.5, 4.1, 27.05, 27.4, 'cool', 0)
    b.box(-15.4, 15.4, 3.4, 5.4, 9.5, 10.3, 'gun', .12)
    for y in (3.7, 5.1): b.box(-15.0, 15.0, y-.18, y+.18, 10.2, 10.6, 'steel_e', .06)
    b.box(-15.8, 15.8, 5.3, 6.2, 11.4, 15.6, 'dark', .14); b.bolts([(x, 5.3, 13.4) for x in (-14, -9.5, 9.5, 14)], (0, -1, 0), .26, .16)
    for i in range(9): b.box(-6+1.5*i-.45, -6+1.5*i+.45, 5.1, 5.4, 12.0, 15.0, 'gun', .06)
    # housings of the three screens: now, next, after that. Glass: see FACES
    for x, z, w, h in ((-9.0, 21.0, 9.4, 8.2), (1.5, 20.6, 7.6, 6.8), (10.4, 20.2, 6.2, 5.6)):
        b.hull([(x+a*w/2, y, z+c*h/2) for a in (-1, 1) for c in (-1, 1) for y in (4.9, 6.0)] + [(x+a*(w/2-.8), 6.3, z+c*(h/2-.8)) for a in (-1, 1) for c in (-1, 1)], 'gun', .2)
        for a in (-1, 1): b.box(x+a*(w/2-.3)-.36, x+a*(w/2-.3)+.36, 4.35, 5.2, z-h/2, z+h/2, 'steel', .14); b.box(x-w/2+.2, x+w/2-.2, 4.35, 5.2, z+a*(h/2-.3)-.36, z+a*(h/2-.3)+.36, 'steel', .14)
        b.box(x-w/2-.1, x+w/2+.1, 3.5, 5.4, z+h/2-.2, z+h/2+.25, 'pale' if x > -5 else 'mine', .12)
        b.rod((x, 5.8, 15.4), (x, 5.8, z-h/2+.2), .5, 'steel', 8); b.rod((x+1.1, 5.9, 15.4), (x+1.1, 5.9, z-h/2+.2), .14, 'rubber', 6)
    return b


def table():      # turntable: top at z=0, spins about Z
    b = B(); b.lathe([(-.55, 3.9, 'gun'), (-.3, 4.2, 'steel'), (-.08, 4.2, 'steel_e'), (0, 4.05, 'dark'), (0, 2.7, 'gun'), (-.1, 2.6, 'gun'), (-.1, .7, 'steel_e'), (0, .6, 'steel')], 'steel', 24, (0, 0, 0), 'z')
    for i in range(6): a = i*math.pi/3; c, s = math.cos(a), math.sin(a); b.hull([(c*r-s*w, s*r+c*w, z) for r in (2.85, 3.95) for w in (-.32, .32) for z in (-.05, .10)], 'steel', .05)
    return b


def jaw():      # clamp: slides in along -X, tip at the origin
    b = B(); b.hull([(0, -.7, .1), (0, .7, .1), (0, -.7, .75), (0, .7, .75), (1.4, -.95, .05), (1.4, .95, .05), (1.4, -.95, 1.15), (1.4, .95, 1.15)], 'mine', .1); b.box(-.12, .1, -.6, .6, .15, .7, 'rubber', .03); b.box(1.2, 2.6, -.55, .55, .1, .75, 'gun', .1); b.bolts([(.95, q, 1.0) for q in (-.45, .45)], r=.14, h=.12); return b


def roller():      # one roller of the bed, turns about Y, 5 dm long, centred
    b = B(); b.lathe([(-2.5, .28, 'gun'), (-2.35, .42, 'steel_e'), (-2.2, .42, 'steel'), (-.25, .42, 'gun'), (-.2, .37, 'gun'), (.2, .37, 'steel'), (.25, .42, 'steel'), (2.2, .42, 'steel_e'), (2.35, .42, 'gun'), (2.5, .28)], 'steel', 8, (0, 0, 0), 'y'); return b


def pusher():      # plate that shoves a finished part onto the rollers; face at x=0, runs on the front rail
    b = B(); b.box(-.45, 0, -1.7, 1.7, .25, 1.5, 'steel', .1); b.box(-.05, .06, -1.5, 1.5, .4, 1.3, 'rubber', .03); b.box(-.7, -.2, -3.6, -1.5, .7, 1.2, 'gun', .08); b.box(-1.3, .5, -4.1, -3.2, .3, 1.35, 'mine', .12); return b


# ---------- arms ----------
def abase():      # carriage and shoulder post, turns about Z; shoulder joint at (0,0,2.6)
    b = B(); b.lathe([(0, 1.5, 'gun'), (.5, 1.5, 'steel_e'), (.7, 1.25, 'steel'), (1.2, 1.1, 'gun')], 'dark', 12, (0, 0, 0), 'z')
    for s in (-1, 1): b.hull([(x, s*y, z) for x, z in ((-.9, 1.0), (.9, 1.0), (.75, 3.0), (.35, 3.45), (-.35, 3.45), (-.75, 3.0)) for y in (.72, 1.15)], 'steel', .1)
    b.lathe([(-1.35, .5, 'steel_e'), (-1.2, .62, 'gun'), (1.2, .62, 'steel_e'), (1.35, .5)], 'gun', 10, (0, 0, 2.6), 'y'); b.box(-1.7, -.7, -.6, .6, 1.0, 2.2, 'dark', .1); return b


def aup():      # upper link, 7.2 long
    b = B(); b.hull([(x, y, z) for x, h in ((-.55, .55), (.6, .85), (5.6, .6), (7.3, .5)) for y in (-.6, .6) for z in (-h, h)], 'pale', .16, 'steel', ins=.22, dep=-.07)
    b.lathe([(-.95, .5, 'steel_e'), (-.8, .72, 'gun'), (.8, .72, 'steel_e'), (.95, .5)], 'gun', 10, (7.2, 0, 0), 'y')
    b.rod((.9, 0, .95), (3.8, 0, 1.0), .34, 'gun', 8); b.rod((3.6, 0, 1.0), (6.6, 0, .75), .18, 'steel_e', 8); b.rod((.6, .75, .2), (6.6, .75, .2), .12, 'rubber', 6); return b


def afo():      # forearm, 7 long
    b = B()
    for s in (-1, 1): b.hull([(x, s*y, z) for x, h in ((-.6, .55), (1.4, .7), (6.2, .4), (7.2, .4)) for y in (.38, .72) for z in (-h, h)], 'steel', .1)
    b.box(1.2, 4.4, -.42, .42, -.45, .5, 'mine', .12); b.rod((4.2, 0, 0), (6.4, 0, 0), .26, 'steel_e', 8)
    b.lathe([(-.95, .36, 'steel_e'), (-.8, .5, 'gun'), (.8, .5, 'steel_e'), (.95, .36)], 'gun', 10, (7.0, 0, 0), 'y'); return b


def aweld():      # welding head: tip at (0,0,-3)
    b = B(); b.lathe([(.55, .4, 'gun'), (.3, .62, 'steel'), (-1.1, .62, 'steel_e'), (-1.25, .5, 'copper'), (-2.2, .34, 'copper_e'), (-2.75, .12, 'hot'), (-3.0, .06)], 'steel', 10, (0, 0, 0), 'z')
    b.box(.45, 1.05, -.4, .4, -1.0, .2, 'dark', .08); b.box(1.0, 1.12, -.2, .2, -.75, -.35, 'cool', 0)
    for s in (-1, 1): b.rod((0, s*.62, -.2), (0, s*.3, -2.0), .1, 'rubber', 6)
    return b


def agrip():      # gripper palm, fingers sit at z=-1
    b = B(); b.lathe([(.55, .4, 'gun'), (.3, .62, 'steel'), (-.5, .62, 'steel_e'), (-.6, .5, 'gun')], 'steel', 10, (0, 0, 0), 'z'); b.box(-1.9, 1.9, -.55, .55, -1.15, -.55, 'steel', .1, 'dark', ins=.14); b.box(-.35, .35, -.7, -.5, -1.0, -.7, 'cool', 0); return b


def afing():      # one finger, on the +X side, gripping face at x=0, tip at z=-3
    b = B(); b.hull([(x, y, z) for y in (-.42, .42) for x, z in ((0, -1.05), (.55, -1.05), (.75, -2.0), (.45, -3.0), (0, -3.0))], 'mine', .08); b.box(-.08, .06, -.34, .34, -2.95, -2.0, 'rubber', .02); return b


# ---------- product screen on a machine ----------
def mast():      # clamp on top of a frame's corner post, neck up to the swivel at z=2.6
    b = B(); b.hull([(x*.95, y*.95, z) for x in (-1, 1) for y in (-1, 1) for z in (-.7, .35)] + [(x*.6, y*.6, .75) for x in (-1, 1) for y in (-1, 1)], 'gun', .12); b.bolts([(x*.96, y*.5, -.2) for x in (-1, 1) for y in (-1, 1)], (1, 0, 0), .16, .1)
    b.lathe([(.7, .55, 'steel_e'), (.9, .42, 'steel'), (2.1, .42, 'steel_e'), (2.2, .62, 'gun'), (2.6, .62)], 'steel', 10, (0, 0, 0), 'z'); b.rod((.5, .3, .5), (.42, .2, 2.3), .12, 'rubber', 6); return b


def head():      # swivelling screen: glass looks along -Y, glass 6.4 x 5.4 centred at (0,-1.02,3.5); foot at z=0
    b = B(); b.lathe([(0, .62, 'steel_e'), (.25, .62, 'gun'), (.7, .4)], 'steel', 10, (0, 0, 0), 'z'); w, z0, z1 = 3.7, .45, 6.6
    b.hull([(a*w, -.3, z) for a in (-1, 1) for z in (z0, z1)] + [(a*w, -.85, z) for a in (-1, 1) for z in (z0, z1)] + [(a*(w-1), .75, z) for a in (-1, 1) for z in (z0+1, z1-1)], 'dark', .18)
    for a in (-1, 1): b.box(a*(w-.12)-.3, a*(w-.12)+.3, -1.35, -.35, z0-.1, z1+.1, 'steel', .14)
    b.box(-w+.1, w-.1, -1.35, -.35, z0-.15, z0+.4, 'steel', .14); b.hull([(a*(w+.2), y, z) for a in (-1, 1) for y, z in ((-2.0, z1+.15), (-2.0, z1+.4), (-.3, z1-.1), (-.3, z1+.6))], 'mine', .1)
    for i in range(4): b.box(-1.9+1.05*i, -1.4+1.05*i, .7, 1.05, 2.0, 5.2, 'gun', .06)
    return b


# ---------- storage bay: the chosen container (straps, green corner shoes), now an open cage in four cells ----------
def store():
    b = B(); b.box(.5, 19.5, .5, 19.5, .5, 1.6, 'steel', .2)
    for s in ((.5, 1.3), (18.7, 19.5)):
        b.box(2.6, 17.4, *s, 1.4, 3.9, 'dark', .16); b.box(*s, 2.6, 17.4, 1.4, 3.9, 'dark', .16)
        b.box(1.6, 18.4, s[0]+.1, s[1]-.1, 8.5, 9.2, 'steel', .12); b.box(s[0]+.1, s[1]-.1, 1.6, 18.4, 8.5, 9.2, 'steel', .12); b.rod((s[0]+.4, 1.6, 6.3), (s[0]+.4, 18.4, 6.3), .2, 'steel_e', 6)
    for x in (2.0, 18.0):
        for y in (2.0, 18.0):
            sx, sy = (1 if x < 9 else -1), (1 if y < 9 else -1); P_ = lambda u, w: (x+sx*(u-1.8), y+sy*(w-1.8))
            b.hull([(*P_(u, w), z) for u, w in ((0, .9), (.9, 0), (3.4, 0), (3.4, .9), (.9, 3.4), (0, 3.4)) for z in (.2, 4.6)], 'build', .16); b.hull([(*P_(u, w), z) for u, w in ((.2, 1), (1, .2), (2.0, .2), (.2, 2.0), (1.5, 1.5)) for z in (4.4, 9.0)], 'steel', 0)
            b.hull([(*P_(u, w), z) for u, w in ((0, .9), (.9, 0), (2.8, 0), (0, 2.8), (1.7, 1.7)) for z in (8.3, 9.75)], 'build', .14); b.bolts([(*P_(1.1, 1.1), 9.72)], r=.28, h=.1)
    for x in (5.2, 10.0, 14.8):      # straps, right over the load
        for y in (.75, 19.25): b.box(x-.7, x+.7, y-.5, y+.5, .8, 9.3, 'steel', .14)
        b.box(x-.7, x+.7, .5, 19.5, 9.0, 9.7, 'steel', .14)
    b.box(9.75, 10.25, 1.2, 18.8, 1.5, 7.2, 'dark', .1); b.box(1.2, 18.8, 9.75, 10.25, 1.5, 7.2, 'dark', .1)
    for y in (.42, 19.58):
        for x in (7.6, 12.4): b.box(x-1.0, x+1.0, y-.1, y+.1, 2.3, 3.0, 'cool', 0)
    for x in (.8, 19.2): b.box(x-.35, x+.35, 9.0, 11.0, 3.8, 8.8, 'gun', .1); b.box(x-.45, x+.45, 9.4, 10.6, 5.0, 5.6, 'stat', 0)
    return b


for n, f in dict(bench=bench, table=table, jaw=jaw, roller=roller, pusher=pusher, abase=abase, aup=aup, afo=afo, aweld=aweld, agrip=agrip, afing=afing, mast=mast, head=head, store=store).items(): add(n, f)
