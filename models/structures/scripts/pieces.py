"""Player-built structures, three looks each: floor, wall, ramp, roof. Decimetres, z up; a piece covers 40 x 40 (2 x 2 tiles), a storey is 50 high: 40 of wall and 10 of floor with its edge girder, so a frame of two layers fits under a floor and belts meet it on a whole metre.
floor: top at z 0, slab 4 thick, edge girder 10 deep, with the post that stands under each corner when it is raised. wall: stands on z 0 along y 0-3, 40 wide. ramp: 40 wide, climbs 50 over 100 along y. roof: eaves at z 0, climbs 20 along y.
A armoured deck, B girder and grating, C ribbed hull with round posts. set: a two-storey building of each, with machines in it."""
for m_ in M.values():
    for q_ in m_.node_tree.nodes:
        if q_.type == 'MAPPING': q_.inputs['Scale'].default_value = [v*.3 for v in q_.inputs['Scale'].default_value]
M['pane'] = plain('pane', '#7fa0ab', .1, .12, 0, .35); ML.append('pane'); MI['pane'] = len(ML)-1
T40 = (0, 40)


def put(b, src, loc=(0, 0, 0), rz=0, xy=1):
    src.bm.transform(Mx.Translation(V(loc)) @ Mx.Rotation(rz*D2R, 4, 'Z') @ Mx.Diagonal((xy, xy, 1, 1))); return b.add(src.bm)


def slope(b, src, rise, run):
    """shear a flat piece so that it climbs along y"""
    for v in src.bm.verts: v.co.z += v.co.y*rise/run
    return b.add(src.bm)


def edge(b, f):
    for q in ((0, 40, .1, 3), (0, 40, 37, 39.9), (.1, 3, 3, 37), (37, 39.9, 3, 37)): f(b, *q)


# ---------- A: armoured deck ----------
def postA(h=40):
    b = B(); q = 3.6
    b.hull([(x, y, z) for x, y in ((-q, -1.6), (-q, 1.6), (q, -1.6), (q, 1.6), (-1.6, -q), (1.6, -q), (-1.6, q), (1.6, q)) for z in (-10-h+3, -10-4)], 'steel', .25, 'dark', ins=.6, dep=-.3, minA=60)
    b.hull([(x*s, y*s, z) for x in (-1, 1) for y in (-1, 1) for s, z in ((6, -10-h), (6, -10-h+1.6), (4, -10-h+5))], 'dark', .3)
    b.hull([(x*s, y*s, z) for x in (-1, 1) for y in (-1, 1) for s, z in ((4, -10-7), (7, -10-1.5), (7, -10))], 'dark', .3)
    b.bolts([(x, y, -10-h+1.6) for x in (-5, 5) for y in (-5, 5)], r=.6, h=.7)
    return b


def floorA():
    b = B(); edge(b, lambda q, x0, x1, y0, y1: q.hull([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (-10, -3.6)], 'steel', .3, 'dark', ins=1.1, dep=-.35, minA=100)); b.box(.2, 39.8, .2, 39.8, -4, -.9, 'dark', .5)
    for i in range(2):
        for j in range(2):
            x, y = 1.2+i*19, 1.2+j*19
            b.hull([(x+a, y+c, z) for a, c in ((3, 0), (15.6, 0), (18.6, 3), (18.6, 15.6), (15.6, 18.6), (3, 18.6), (0, 15.6), (0, 3)) for z in (-1.4, 0)], 'steel', .22, 'gun', ins=1.3, dep=-.25, minA=60)
            for k in range(5): b.hull([(x+3.6+k*2.6+d, y+3.4+(1.3 if k % 2 else 0)+e, z) for d, e in ((0, 0), (1.1, 0), (1.1, 10.4), (0, 10.4)) for z in (-.35, .02)], 'dark', .08)
    b.bolts([(x, y, 0) for x in (1.3, 20, 38.7) for y in (1.3, 20, 38.7)], r=.7, h=.12)
    for s in (.0, 39.2):
        b.box(s, s+.8, 9, 31, -3.4, -1.4, 'steel', .15); b.box(9, 31, s, s+.8, -3.4, -1.4, 'steel', .15)
    return b


def wallA():
    b = B(); b.box(.2, 39.8, .8, 2.2, 0, 40, 'dark', .3)
    for x0, x1 in ((.2, 5), (35, 39.8)): b.hull([(x, y, z) for x in (x0, x1) for y, z in ((-.6, 0), (3.6, 0), (-.6, 40), (3.6, 40))], 'steel', .35, 'dark', ins=.9, dep=-.35, minA=80)
    for f in (lambda y: y, lambda y: 3-y):
        b.hull([(x, f(y), z) for x, y, z in ((4.4, -1.4, .3), (35.6, -1.4, .3), (4.4, -1.4, 10), (35.6, -1.4, 10), (4.4, -.1, 17), (35.6, -.1, 17), (4.4, 1, .3), (35.6, 1, 17), (4.4, 1, 17), (35.6, 1, .3))], 'steel', .3, 'dark', ins=1.4, dep=-.3, minA=140)
        for i in range(2): b.hull([(x, f(y), z) for x0, x1 in ((4.6+i*15.6, 19.8+i*15.6),) for x, y, z in ((x0, -.9, 26.5), (x1, -.9, 26.5), (x0+2, .4, 24.2), (x1-2, .4, 24.2), (x0, -.9, 38), (x1, -.9, 38), (x0, 1, 39.6), (x1, 1, 39.6), (x0, 1, 25))], 'steel', .3, 'gun', ins=1.2, dep=-.3, minA=60)
        b.bolts([(x, f(-.6), z) for x in (2.6, 37.4) for z in (3, 14, 26, 37)], (0, -1 if f(0) == 0 else 1, 0), r=.7, h=.3)
    b.box(5, 35, .5, 2.5, 18.2, 23.4, 'pane', 0); b.box(5, 35, -.3, 3.3, 17, 18.4, 'dark', .2); b.box(5, 35, -.3, 3.3, 23.2, 24.6, 'dark', .2); b.box(19.2, 20.8, -.1, 3.1, 17.4, 24.4, 'dark', .15)
    return b


def rampA():
    b = B(); s = B(); s.box(2.5, 37.5, .5, 99.5, -4, -.8, 'dark', .4)
    for i in range(5): s.hull([(x, 1+i*19.7+y, z) for x in (4.6, 35.4) for y in (0, 18.9) for z in (-1.2, 0)], 'steel', .22, 'gun', ins=1, dep=-.25, minA=60)
    for i in range(20): s.hull([(x, 3+i*4.92+y, z) for x in (6.4, 33.6) for y, z in ((0, -.3), (1.6, -.3), (.4, .5), (1.2, .5))], 'dark', .08)
    slope(b, s, 50, 100)
    for x0, x1 in ((0, 4.2), (35.8, 40)): b.hull([(x, y, z) for x in (x0, x1) for y, z in ((0, 0), (0, 2.6), (6, 5.6), (100, 52.6), (100, 42), (94, 39), (4, -.0))], 'steel', .35, 'dark', ins=1.1, dep=-.35, minA=120)
    for y in (34, 70): b.hull([(x, y+d, z) for x in (3, 37) for d in (-1.6, 1.6) for z in (y/2-6.5, y/2-3.2)], 'dark', .3)
    return b


def roofA():
    b = B(); s = B(); s.box(.4, 39.6, .4, 39.6, -2.6, -1, 'dark', .3)
    for j in range(4):
        for i in range(2):
            x, y = .4+i*19.7, -1.2+j*10
            s.hull([(x+a, y+c, z) for a in (0, 19.4) for c, z in ((0, .2), (0, 1.5), (10.8, -1), (10.8, .1))], 'steel', .25, 'dark' if (i+j) % 2 else 'gun', ins=1.4, dep=-.25, minA=80)
    for x in (0, 18.6, 37.6): s.hull([(x+a, y, z) for a, z in ((0, -1), (2.4, -1), (.5, 2.4), (1.9, 2.4)) for y in (-1.6, 40)], 'dark', .2)
    return slope(b, s, 20, 40)


# ---------- B: girder and grating ----------
def truss(b, p, q, w=1.1, m='steel', n=5, up=(0, 0, 1), h=3.4):
    p, q, u = V(p), V(q), V(up)*h; b.rod(p, q, w*.62, m, 8); b.rod(p+u, q+u, w*.62, m, 8)
    for i in range(n): a, c = p.lerp(q, i/n), p.lerp(q, (i+1)/n); mid = (a+c)/2; b.rod(a, mid+u, w*.4, 'dark', 6); b.rod(mid+u, c, w*.4, 'dark', 6)


def postB(h=40):
    b = B(); z0, z1 = -10-h, -10
    for x in (-2.6, 2.6):
        for y in (-2.6, 2.6): b.rod((x, y, z0+1), (x, y, z1), .7, 'steel', 10)
    n = 6; H = (h-3)/n
    for i in range(n):
        for a, c in (((-2.6, -2.6), (2.6, -2.6)), ((2.6, -2.6), (2.6, 2.6)), ((2.6, 2.6), (-2.6, 2.6)), ((-2.6, 2.6), (-2.6, -2.6))):
            s = i % 2; p, q = (a, c) if s else (c, a); b.rod((*p, z0+1.5+i*H), (*q, z0+1.5+(i+1)*H), .38, 'dark', 6)
    b.box(-4.6, 4.6, -4.6, 4.6, z0, z0+1.2, 'dark', .25); b.box(-3.8, 3.8, -3.8, 3.8, z1-1.4, z1, 'dark', .25); b.bolts([(x, y, z0+1.2) for x in (-3.8, 3.8) for y in (-3.8, 3.8)], r=.5, h=.6)
    return b


def grate(b, x0, x1, y0, y1, z=0, st=1.7):
    n = int((y1-y0)/st)
    for i in range(n+1): y = y0+(y1-y0-.45)*i/n; b.box(x0, x1, y, y+.45, z-1.2, z, 'steel', 0)
    n = int((x1-x0)/5)
    for i in range(n+1): x = x0+(x1-x0-.5)*i/n; b.box(x, x+.5, y0, y1, z-1.05, z-.12, 'dark', 0)


def floorB():
    b = B()
    for x0, x1, y0, y1 in ((0, 40, 0, 2), (0, 40, 38, 40), (0, 2, 2, 38), (38, 40, 2, 38)): b.box(x0, x1, y0, y1, -2, 0, 'steel', .2)
    for p, q in (((1, 1), (39, 1)), ((39, 1), (39, 39)), ((39, 39), (1, 39)), ((1, 39), (1, 1))): truss(b, (*p, -9.2), (*q, -9.2), 1.4, n=6, h=7.6)
    b.box(18.8, 21.2, 2, 38, -4, -.02, 'dark', .2)
    for x in (2, 21.2): grate(b, x, x+16.8, 2, 38, -.05)
    for y in (13, 27): b.box(2, 38, y-.6, y+.6, -3.4, -1.3, 'dark', .15)
    b.bolts([(x, y, 0) for x in (1, 39) for y in (1, 14, 26, 39)], r=.55, h=.12)
    return b


def wallB():
    b = B()
    for x in (1.5, 38.5): b.box(x-1.5, x+1.5, 0, 3, 0, 40, 'steel', .3, 'dark', ins=.7, dep=-.3, minA=60)
    for z in (0, 37.4): b.box(3, 37, .2, 2.8, z, z+2.6, 'steel', .25)
    b.box(3, 37, .4, 2.6, 13.4, 15.2, 'steel', .2)
    for y, p, q in ((1.0, (3, 15.2), (37, 37.4)), (2.0, (37, 15.2), (3, 37.4))): b.rod((p[0], y, p[1]), (q[0], y, q[1]), .85, 'dark', 12)
    b.lathe([(-.4, 2.6), (.2, 2.6, 'steel_e'), (.2, 3), (2.8, 3, 'steel_e'), (2.8, 2.6), (3.4, 2.6)], 'dark', 24, (20, 0, 26.3), 'y')
    for i in range(12): x = 3+i*2.83; b.hull([(x+a, y, z) for a, y in ((0, .7), (.9, 2.1), (1.9, 2.1), (2.8, .7), (1.4, .5)) for z in (2.6, 13.4)], 'dark' if i % 2 else 'steel', .1)
    b.box(3, 37, 1.35, 1.6, 15.2, 37.4, 'pane', 0)
    return b


def rampB():
    b = B(); s = B()
    for x in (1.1, 38.9): s.box(x-1.1, x+1.1, 0, 100, -.8, 1.4, 'steel', .25); s.box(x-.9, x+.9, 3, 97, -7.2, -5.6, 'dark', .2); [s.rod((x, 3+i*9.25, -6), (x, 7.6+i*9.25, -.6), .55, 'dark', 8) or s.rod((x, 7.6+i*9.25, -.6), (x, 12.25+i*9.25, -6), .55, 'dark', 8) for i in range(10)]
    grate(s, 2.2, 37.8, .5, 99.5, 0, 2.6)
    for i in range(6): s.box(2, 38, 7+i*16.4, 8.4+i*16.4, -2.6, -1.2, 'dark', .15)
    for x in (1.1, 38.9):
        for i in range(6): y = 2+i*19; s.rod((x, y, 1), (x, y, 11), .5, 'steel', 10)
        s.rod((x, 1.5, 11), (x, 98.5, 11), .7, 'steel', 12)
    for v in s.bm.verts:
        if v.co.z < -1.3 and v.co.y < 12: v.co.z = -1.3-(v.co.z+1.3)*-1*max(0, (v.co.y-2)/10)
    return slope(b, s, 50, 100)


def roofB():
    b = B(); s = B()
    for x in (0, 38): s.box(x, x+2, 0, 40, -2.4, .6, 'steel', .25)
    for y in (0, 19, 38): s.box(2, 38, y, y+2, -2.2, .4, 'steel', .2)
    for x in (13, 25.6): s.box(x, x+1.4, 2, 38, -1.8, .3, 'dark', .15)
    s.box(2, 38, 2, 38, -.6, -.2, 'pane', 0)
    s.bolts([(x, y, .6) for x in (1, 39) for y in (1, 20, 39)], r=.6, h=.2)
    slope(b, s, 20, 40); return b


# ---------- C: ribbed hull, round posts ----------
def postC(h=40):
    b = B(); z0, z1 = -10-h, -10
    b.lathe([(z0, 6), (z0+1, 6, 'steel_e'), (z0+1.6, 5.2, 'dark'), (z0+4, 3.6, 'steel_e'), (z0+4.6, 3.0), (z1-9, 3.0, 'steel_e'), (z1-8.4, 3.7, 'dark'), (z1-7, 3.7, 'steel_e'), (z1-6.6, 3.2), (z1-4, 4.2), (z1-1.6, 7), (z1, 8.4)], 'steel', 32, (0, 0, 0), 'z')
    for i in range(6): a = math.pi/3*i; b.hull([(math.cos(a)*r-math.sin(a)*w, math.sin(a)*r+math.cos(a)*w, z) for w in (-.45, .45) for r, z in ((2.8, z1-9), (3.6, z1-7), (8, z1-.6), (8, z1), (2.8, z1))], 'dark', .12)
    return b


def floorC():
    b = B(); edge(b, lambda q, x0, x1, y0, y1: [q.rod(((x0+x1)/2 if y1-y0 > x1-x0 else x0, (y0+y1)/2 if x1-x0 > y1-y0 else y0, z), ((x0+x1)/2 if y1-y0 > x1-x0 else x1, (y0+y1)/2 if x1-x0 > y1-y0 else y1, z), 1.5, m, 24) for z, m in ((-5.2, 'steel'), (-8.4, 'dark'))]); b.box(0, 40, 0, 40, -4, -1.2, 'dark', .7)
    R = 5.6; w = R*math.sqrt(3)
    for j in range(-1, 6):
        for i in range(-1, 5):
            cx, cy = i*w+(w/2 if j % 2 else 0)+1.5, j*R*1.5+1.2; pts = [(cx+(R-.28)*math.cos(math.pi/6+k*math.pi/3), cy+(R-.28)*math.sin(math.pi/6+k*math.pi/3)) for k in range(6)]
            P2 = clip(pts, .9, 39.1)
            if P2: b.hull([(x, y, z) for x, y in P2 for z in (-1.6, 0)], 'steel' if (i*2+j) % 3 else 'dark', .2)
    for x0, x1, y0, y1 in ((0, 40, 0, .8), (0, 40, 39.2, 40), (0, .8, .8, 39.2), (39.2, 40, .8, 39.2)): b.box(x0, x1, y0, y1, -3, -.05, 'steel', .15)
    return b


def clip(P, lo, hi):
    for ax, s, lim in ((0, 1, lo), (0, -1, hi), (1, 1, lo), (1, -1, hi)):
        Q = []
        for k in range(len(P)):
            a, c = P[k-1], P[k]; da, dc = (a[ax]-lim)*s, (c[ax]-lim)*s
            if da*dc < 0: t = da/(da-dc); Q.append((a[0]+(c[0]-a[0])*t, a[1]+(c[1]-a[1])*t))
            if dc >= 0: Q.append(c)
        P = Q
        if len(P) < 3: return None
    ar = abs(sum(P[k-1][0]*P[k][1]-P[k][0]*P[k-1][1] for k in range(len(P))))/2
    return P if ar > 3 else None


def wallC():
    b = B()
    def seg(x0, x1, z0, z1): b.box(x0, x1, .9, 2.1, z0, z1, 'dark', .1)
    seg(.5, 39.5, 0, 14); seg(.5, 39.5, 32, 39); seg(.5, 8, 14, 32); seg(32, 39.5, 14, 32)
    for x in (2, 38): b.rod((x, 1.5, .3), (x, 1.5, 39.5), 2, 'steel', 24)
    for i in range(7):
        x = 6.2+i*4.6
        for z0, z1 in (((0, 40),) if i in (0, 6) else ((0, 12.6 if i in (1, 5) else 10.6), (33.4 if i in (1, 5) else 35.4, 40))): b.rod((x, 1.5, z0+.6), (x, 1.5, z1-.6), 1.75, 'steel', 20)
    for z in (0, 37.6): b.box(.2, 39.8, -.7, 3.7, z, z+2.4, 'dark', .4)
    # round window: ring, glass, eight bolts
    r = [(-.9, 10.2), (-.9, 12.6, 'steel_e'), (-.3, 13.2), (3.3, 13.2, 'steel_e'), (3.9, 12.6), (3.9, 10.2)]; t = bmesh.new(); N_ = 48; rings = [[t.verts.new((20+q[1]*math.cos(2*math.pi*k/N_), q[0], 23+q[1]*math.sin(2*math.pi*k/N_))) for k in range(N_)] for q in r+[r[0]]]
    for j in range(len(rings)-1):
        for k in range(N_): t.faces.new((rings[j][k], rings[j][(k+1) % N_], rings[j+1][(k+1) % N_], rings[j+1][k])).material_index = MI['steel_e' if j in (1, 3) else 'steel']
    bmesh.ops.remove_doubles(t, verts=t.verts, dist=1e-4); bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t)
    b.lathe([(1.3, 10.4), (1.7, 10.4)], 'pane', 48, (20, 0, 23), 'y')
    for y, s in ((-.9, -1), (3.9, 1)): b.bolts([(20+11.4*math.cos(k*math.pi/6), y, 23+11.4*math.sin(k*math.pi/6)) for k in range(12)], (0, s, 0), r=.55, h=.35)
    return b


def rampC():
    b = B(); s = B(); s.box(2, 38, 0, 100, -3.4, -1, 'dark', .4)
    for i in range(25): s.rod((3.4, 2+i*4, -.9), (36.6, 2+i*4, -.9), 1.35, 'steel', 18)
    slope(b, s, 50, 100)
    for x in (1.7, 38.3):
        b.rod((x, .9, 1.4), (x, 99.1, 50.5), 1.9, 'steel', 24)
        for y in (33, 67): b.rod((x, y-1.8, y/2+.1), (x, y+1.8, y/2+1.9), 2.5, 'dark', 24)
    for y in (34, 70): b.rod((2, y, y/2-3.6), (38, y, y/2-3.6), 1.6, 'dark', 20)
    return b


def roofC():
    b = B(); s = B(); s.box(.3, 39.7, .3, 39.7, -2.4, -1, 'dark', .3)
    for i in range(9): s.rod((2.2+i*4.45, -.6, -.7), (2.2+i*4.45, 40, -.7), 2.0, 'steel', 20)
    for y in (6, 31): s.box(0, 40, y, y+3, -.6, 1.9, 'dark', .5)
    slope(b, s, 20, 40); b.rod((0, -.4, -1.8), (40, -.4, -1.8), 1.7, 'dark', 20); return b


G = globals(); SLIM = dict(A=.8, B=1, C=.68)     # keeps feet and heads inside the floor's edge


def mk_(k, L):
    def f():
        if k == 'floor':
            b = G['floor'+L]()
            for x in (6, 34):
                for y in (6, 34): put(b, G['post'+L](24), (x, y, 0), 0, SLIM[L])
            part('m', b); return
        if k != 'set': part('m', G[k+L]()); return
        b = B(); F, W_, R, Q, P_ = (G[n+L] for n in ('floor', 'wall', 'ramp', 'roof', 'post'))
        for i in range(1, 3):
            for j in range(2): put(b, F(), (i*40, j*40, 0))
        for i in range(1, 3):
            for j in range(2): put(b, F(), (i*40, j*40, 50))
            put(b, W_(), (i*40, 77, 0)); put(b, W_(), (i*40, 77, 50)); put(b, Q(), (i*40, 0, 92))
            put(b, Q(), (i*40+40, 80, 92), 180)
        for j in range(2): put(b, W_(), (119.85, j*40-.15, .1), 90); put(b, W_(), (119.85, j*40-.15, 50.1), 90)
        put(b, R(), (-60, 40, 0), -90)
        for x, y in ((46, 6), (80, 6), (114, 6), (46, 74)): put(b, P_(), (x, y, 50), 0, SLIM[L]); put(b, P_(), (x, y, 100.5), 0, SLIM[L])
        part('m', b)
        for n, x, y, z in (('frameD', 62, 22, 0), ('furnaceA', 62, 22, 0), ('frameD', 88, 24, 50), ('gencoreE', 88, 24, 50)):
            e = glb(os.path.join(ROOT, 'modules', 'glb', '')+n+'.glb', COLS[cur], (x, y, z), 0, 10); e.parent = PARTS[cur]['root']
    return f


for k_ in ('floor', 'wall', 'ramp', 'roof', 'set'):
    for L_ in 'ABC': CON[k_+L_] = mk_(k_, L_)
if 'only' in opt: CON = {k: v for k, v in CON.items() if k in opt['only'].split(',')}
