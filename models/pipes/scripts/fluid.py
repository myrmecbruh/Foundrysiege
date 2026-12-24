"""Pipes, pipe port, condenser, pump and water jacket. Built with the zapper's kit (zt.py).
Space in decimetres. Pipes: one 1 m lane centred on the origin, x along the pipe, z up, ground at 0, the bore's middle at Z0. Modules: slot space x 10, front = far y end."""
import math
Z0, R0, ZH = 2.6, 1.35, 9.6       # height of the bore, its radius, height of an arch over a belt
C_, S1 = math.cos, math.sin


def pair(k, c, e, steel, chip, metal, rough): M[k] = wear('pp_'+k, c, steel=steel, chip=chip, metal=metal, rough=rough); M[k+'_e'] = wear('pp_'+k+'_e', e, steel=steel, chip=chip-.08, metal=metal, rough=rough-.06)


pair('pipe', '#7d8588', '#a9b0b2', '#a3abae', .66, .78, .40); pair('green', '#538200', '#6a9c12', '#8d9297', .61, None, .46); pair('blue', '#2d8fc6', '#4aa6d8', '#8d9297', .61, None, .44); pair('coil', '#a8673c', '#c98a5a', '#5f8f7a', .70, .85, .34)
M['lampm'] = plain('lampm', '#c8d0d0', 0, .4); M['water'] = plain('cool_water', '#58c4ff', 0, .3, 2)
GLOW = ('cool', 'hot', 'cool_water'); LAMP = 'lampm'
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


def bend(pts, rad, n=5):
    """Corner points -> the same way with rounded corners."""
    P = [V(p) for p in pts]; out = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]):
        u, w = (a-b).normalized(), (c-b).normalized(); r = min(rad, (a-b).length*.5, (c-b).length*.5); s, e = b+u*r, b+w*r
        for i in range(n+1): t = i/n; out.append(s*(1-t)**2+b*2*t*(1-t)*.98+e*t*t+b*2*t*(1-t)*.02)
    return out+[P[-1]]


def sweep(b, pts, r, m, seg=12, caps=True):
    """Tube along a way; r is one radius or one per point."""
    P = [V(p) for p in pts]; t = bmesh.new(); R = []; up = None
    for i, p in enumerate(P):
        d = (P[min(i+1, len(P)-1)]-P[max(i-1, 0)]).normalized()
        if up is None: up = V((0, 0, 1)) if abs(d.z) < .9 else V((0, 1, 0))
        up = (up-d*up.dot(d)).normalized(); s = d.cross(up); q = r[i] if isinstance(r, (list, tuple)) else r
        R.append([t.verts.new(p+up*q*C_(2*math.pi*(k+.5)/seg)+s*q*S1(2*math.pi*(k+.5)/seg)) for k in range(seg)])
    for A_, B_ in zip(R, R[1:]):
        for k in range(seg): f = t.faces.new((A_[k], A_[(k+1) % seg], B_[(k+1) % seg], B_[k])); f.material_index = MI[m]
    if caps:
        for q in (R[0], R[-1]): t.faces.new(q).material_index = MI[m]
    bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(t)


def flange(b, x, z=Z0, s=1, y=0):       # half of a bolted joint, its open side at x, body toward -s
    b.lathe([(x-s*.75, R0+.02, 'pipe_e'), (x-s*.62, 2.0, 'pipe_e'), (x-s*.5, 2.12, 'pipe'), (x-s*.06, 2.12, 'pipe_e'), (x, 2.04, 'gun')], 'pipe', 12, (0, y, z)); n = V((-s, 0, 0))
    return b.bolts([(x-s*.62, y+1.68*C_(a), z+1.68*S1(a)) for a in (k*math.pi/3+.3 for k in range(6))], n, .2, .2, 'steel_e')


def band(b, x, m='green'): return b.lathe([(x-.34, R0+.02, m+'_e'), (x-.28, R0+.16, m), (x+.28, R0+.16, m+'_e'), (x+.34, R0+.02, m)], m, 12, (0, 0, Z0))


def saddle(b, x): return b.hull([(x+a, y, z) for a in (-.6, .6) for y, z in ((-1.75, 0), (1.75, 0), (1.55, .45), (-1.55, .45), (1.2, 1.6), (-1.2, 1.6))], 'dark', .14)


# ---------- pipe pieces ----------
def p_str():
    b = B(); sweep(b, [(-5, 0, Z0), (5, 0, Z0)], R0, 'pipe', caps=False); flange(b, 5); flange(b, -5, s=-1); band(b, 0); return saddle(b, 0)


def p_elbow():       # from -y round to +x
    b = B(); W = bend([(0, -5, Z0), (0, 0, Z0), (5, 0, Z0)], 3.6, 7); sweep(b, W, R0, 'pipe', caps=False); flange(b, 5)
    t = B(); flange(t, -5, s=-1)
    for v in t.bm.verts: v.co = V((-v.co.y, v.co.x, v.co.z))
    b.add(t.bm); return b.hull([(x, y, z) for x, y in ((.1, -.1), (1.5, -1.5), (1.9, .1), (-.1, -1.9)) for z in (0, 1.5)], 'dark', .14)


def p_joint():       # forged body where pipes meet or end
    b = B(); b.hull([(x*s, y*q, z) for x, y in ((2.0, 1.1), (1.1, 2.0)) for s in (-1, 1) for q in (-1, 1) for z in (.75, 4.45)]+[(x*1.3, y*1.3, 4.9) for x in (-1, 1) for y in (-1, 1)], 'pipe', .22)
    b.lathe([(4.8, 1.25, 'green_e'), (5.0, 1.25, 'green'), (5.35, 1.05, 'green_e'), (5.4, .5, 'steel_e')], seg=10, ax='z'); b.rod((0, 0, 5.3), (0, 0, 5.75), .34, 'steel_e', 6)
    b.hull([(x, y, z) for x in (-1.9, 1.9) for y in (-1.9, 1.9) for z in (0, .5)]+[(x, y, .85) for x in (-1.4, 1.4) for y in (-1.4, 1.4)], 'dark', .14); return b


def p_arm(): b = B(); sweep(b, [(1.6, 0, Z0), (5, 0, Z0)], R0, 'pipe', caps=False); b.lathe([(1.8, 1.4, 'pipe_e'), (1.95, 1.72, 'pipe'), (2.5, 1.72, 'pipe_e'), (2.65, 1.4, 'pipe')], seg=12, c=(0, 0, Z0)); return flange(b, 5)


def p_rise():        # climbs out of a joint and leaves along +x, high enough for a belt to pass under the next lane
    b = B(); sweep(b, bend([(0, 0, 4.6), (0, 0, ZH), (5, 0, ZH)], 3.2, 7), R0, 'pipe', caps=False); flange(b, 5, ZH)
    b.lathe([(4.6, 1.5, 'pipe_e'), (4.75, 1.95, 'pipe'), (5.2, 1.95, 'pipe_e'), (5.35, 1.4, 'pipe')], seg=12, ax='z')
    for y in (-1.75, 1.75): b.rod((-1.5, y, .3), (-.7, y*.9, 7.0), .24, 'dark', 6)
    return b.hull([(x, y, z) for x in (-1.25, -.1) for y in (-1.95, 1.95) for z in (6.7, 7.3)], 'green', .12)


def p_span():
    b = B(); sweep(b, [(-5, 0, ZH), (5, 0, ZH)], R0, 'pipe', caps=False); flange(b, 5, ZH); flange(b, -5, ZH, -1)
    for y in (-1.45, 1.45): b.rod((-5, y, ZH-.75), (5, y, ZH-.75), .2, 'dark', 6)
    for x in (-2, 2): b.lathe([(x-.3, R0+.02, 'dark'), (x-.25, R0+.2, 'steel_e'), (x+.25, R0+.2, 'steel_e'), (x+.3, R0+.02, 'dark')], seg=12, c=(0, 0, ZH))
    return b


def p_torn():        # half a pipe that ends in a ragged, bent mouth short of the middle
    b = B(); t = bmesh.new(); rr = random.Random(7); sg = 14; xs = (5, 3.6, 2.5, 1.7); R = []
    for j, x in enumerate(xs):
        row = []
        for k in range(sg):
            a = 2*math.pi*k/sg; f = j/3; r = R0*(1+.05*f); dx = 0
            if j == 3: q = rr.uniform(-.9, .85) if k % 2 else rr.uniform(-.2, .5); dx = q; r = R0*(1.1+rr.uniform(-.25, .55))
            row.append(t.verts.new((x+dx, r*C_(a), Z0+r*S1(a)-.35*f*f)))
        R.append(row)
    for A_, B_ in zip(R, R[1:]):
        for k in range(sg): t.faces.new((A_[k], A_[(k+1) % sg], B_[(k+1) % sg], B_[k])).material_index = MI['pipe' if A_ is not R[2] else 'steel']
    inner = bmesh.ops.duplicate(t, geom=list(t.faces)+list(t.verts)+list(t.edges)); vs = [g for g in inner['geom'] if isinstance(g, bmesh.types.BMVert)]; fs = [g for g in inner['geom'] if isinstance(g, bmesh.types.BMFace)]
    for v in vs: v.co = V((v.co.x, v.co.y*.86, Z0+(v.co.z-Z0)*.86))
    for f in fs: f.material_index = MI['black']
    bmesh.ops.reverse_faces(t, faces=fs); b.add(t); flange(b, 5); return b.hull([(x, y, z) for x in (2.9, 3.7) for y, z in ((-1.7, 0), (1.7, 0), (1.2, 1.4), (-1.2, 1.4))], 'dark', .12)


# ---------- modules ----------
def gauge(b, c, d, r=.75):      # sight glass: a lit window in a steel ring
    c, d = V(c), V(d); b.rod(c, c+d*.35, r*1.3, 'steel_e', 12); return b.rod(c+d*.3, c+d*.5, r, 'water', 12)


def lampb(b, c, d): c, d = V(c), V(d); b.rod(c, c+d*.25, .55, 'gun', 8); return b.rod(c+d*.2, c+d*.6, .36, 'lampm', 8)


def m_port():        # one slot: a pump-house block with the pipe's mouth in front, meeting the bore of the pipe outside
    b = B(); b.hull([(x, y, z) for x in (.5, 9.5) for y in (.6, 6.6) for z in (.4, 7.2)]+[(x, y, 9.0) for x in (1.8, 8.2) for y in (1.4, 5.6)], 'dark', .35, 'gun', ins=.7, dep=-.25, minA=14)
    for x in (.35, 8.75): b.box(x, x+.9, 1.6, 5.6, .8, 8.0, 'steel', .18)
    b.hull([(5+x, y, Z0+z) for x, z in ((-2.6, -1.3), (-1.3, -2.4), (1.3, -2.4), (2.6, -1.3), (2.6, 1.3), (1.3, 2.6), (-1.3, 2.6), (-2.6, 1.3)) for y in (6.2, 7.9)], 'green', .22)
    t = B(); sweep(t, [(7.6, 0, Z0), (10, 0, Z0)], R0, 'pipe', caps=False); flange(t, 10)
    for v in t.bm.verts: v.co = V((5-v.co.y, v.co.x, v.co.z))
    b.add(t.bm); b.rod((5, 3.4, 8.8), (5, 3.4, 9.35), .5, 'steel_e', 8); b.lathe([(9.2, 1.9, 'green_e'), (9.32, 2.15, 'green'), (9.62, 2.15, 'green_e'), (9.72, 1.9, 'green')], seg=14, ax='z', c=(5, 3.4, 0))
    gauge(b, (2.2, 6.5, 6.0), (0, 1, 0), .62); return lampb(b, (7.8, 6.5, 6.0), (0, 1, 0))


def m_jacket():      # two slots wide, one deep, two high: a steel plate wound with a coil that hugs the hot machine
    b = B(); b.box(.5, 19.5, 3.4, 6.6, .4, 19.4, 'dark', .4, 'gun', ins=.8, dep=-.3, minA=30)
    for x in (.3, 18.2): b.box(x, x+1.5, 1.2, 8.8, .2, 19.6, 'steel', .28)
    for z in (.2, 18.3): b.box(1.6, 18.4, 1.6, 8.4, z, z+1.3, 'steel', .25)
    for y, s in ((8.0, 1), (2.0, -1)):
        zs = [3.2+i*2.7 for i in range(6)]; W = [(3.2, y, zs[0])]
        for i, z in enumerate(zs): a, c = (3.2, 16.8) if i % 2 == 0 else (16.8, 3.2); W += ([] if i == 0 else [(a, y, z)])+[(c, y, z)]
        sweep(b, bend(W, 1.3, 4), .82, 'coil', 10)
        for x in (6.4, 13.6): b.box(x-.45, x+.45, min(y-s*1.4, y+s*1.0), max(y-s*1.4, y+s*1.0), 2.2, 17.8, 'blue' if s > 0 else 'steel', .14)
    b.box(8.2, 11.8, 6.4, 9.4, 17.0, 19.8, 'blue', .3); gauge(b, (9.2, 9.3, 18.5), (0, 1, 0), .6); return lampb(b, (11.0, 9.3, 18.5), (0, 1, 0))


def m_cond():        # a full cube: finned cold stack over a catch basin; the draught fan on top turns (m_cond1)
    b = B(); b.hull([(x, y, z) for x in (.5, 19.5) for y in (.5, 19.5) for z in (.4, 3.4)], 'dark', .45)
    b.box(1.4, 18.6, 1.4, 18.6, 3.2, 4.3, 'steel', .22); b.box(3.0, 17.0, 3.0, 17.0, 4.2, 14.6, 'gun', .3)
    for i in range(6): z = 5.2+i*1.55; b.box(2.0, 18.0, 2.0, 18.0, z, z+.42, 'coil', .08)
    for x in (1.0, 17.2):
        for y in (1.0, 17.2): b.box(x, x+1.8, y, y+1.8, 3.0, 15.6, 'steel', .3)
    b.hull([(10+a*C_(k*math.pi/4+.3927), 10+a*S1(k*math.pi/4+.3927), z) for k in range(8) for a, z in ((9.6, 14.6), (9.6, 15.9))], 'dark', .3)
    seg = 24; t = bmesh.new(); pr = ((8.7, 15.6, 'dark'), (8.7, 18.3, 'blue'), (8.9, 18.5, 'blue'), (8.9, 19.3, 'blue_e'), (8.2, 19.6, 'blue_e'), (7.8, 19.3, 'steel'), (7.6, 15.6, 'gun')); R = [[t.verts.new((10+r*C_(2*math.pi*k/seg), 10+r*S1(2*math.pi*k/seg), z)) for k in range(seg)] for r, z, _ in pr]
    for j in range(len(pr)-1):
        for k in range(seg): t.faces.new((R[j][k], R[j][(k+1) % seg], R[j+1][(k+1) % seg], R[j+1][k])).material_index = MI[pr[j][2]]
    bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t)
    for a in range(3): u = V((C_(a*math.tau/3), S1(a*math.tau/3), 0)); b.rod(V((10, 10, 16.2))+u*1.2, V((10, 10, 16.2))+u*7.8, .28, 'steel', 6)
    b.lathe([(15.8, 1.7, 'gun'), (16.9, 1.7, 'steel_e')], seg=10, ax='z', c=(10, 10, 0)); sweep(b, bend([(10, 18.4, 10), (10, 19.2, 10), (10, 19.2, 2.2), (10, 18.2, 2.2)], .8, 3), .55, 'coil', 8)
    b.box(6.2, 8.4, 18.4, 19.4, 5.4, 12.2, 'steel', .2); b.box(6.7, 7.9, 19.3, 19.55, 6.0, 11.6, 'water', .04); return lampb(b, (13.4, 19.3, 1.9), (0, 1, 0))


def m_cond1():       # its rotor, round (10, 10)
    b = B(); b.lathe([(16.9, 1.5, 'steel_e'), (17.2, 1.7, 'blue'), (18.3, 1.5, 'blue_e'), (18.7, .8, 'steel_e')], seg=10, ax='z', c=(10, 10, 0))
    for k in range(7):
        a = k*math.tau/7; u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0)); c = V((10, 10, 17.7))
        b.hull([c+u*r+w*s*h+V((0, 0, s*q+e)) for r, h, q in ((1.2, .8, .5), (7.2, 1.55, .42)) for s in (-1, 1) for e in (-.09, .09)], 'steel', 0)
    return b


def m_pump():        # bottom slab, 2 x 2 x 1: motor and pump house; the flywheel on the side turns (m_pump1)
    b = B(); b.hull([(x, y, z) for x in (.5, 19.5) for y in (.5, 19.5) for z in (.2, 1.4)], 'dark', .3)
    b.lathe([(1.4, 3.0, 'steel_e'), (1.8, 3.5, 'dark'), (8.0, 3.5, 'steel_e'), (8.4, 3.0, 'steel')], seg=14, ax='y', c=(12.6, 0, 5.0))
    for k in range(4): b.lathe([(2.6+k*1.35, 3.5, 'steel'), (2.65+k*1.35, 3.85, 'steel_e'), (3.15+k*1.35, 3.85, 'steel_e'), (3.2+k*1.35, 3.5, 'steel')], seg=14, ax='y', c=(12.6, 0, 5.0))
    b.box(10.2, 15.0, 2.4, 7.6, 1.2, 2.6, 'steel', .2); b.rod((12.6, 8.2, 5.0), (12.6, 10.6, 5.0), .8, 'steel_e', 8)
    b.hull([(12.6+4.1*C_(k*math.pi/5), y, 5.1+4.1*S1(k*math.pi/5)) for k in range(10) for y in (10.4, 13.6)], 'blue', .3); b.lathe([(13.4, 3.0, 'steel_e'), (13.9, 3.0, 'steel'), (14.3, 2.2, 'steel_e'), (14.4, 1.6, 'gun')], seg=12, ax='y', c=(12.6, 0, 5.1)); b.bolts([(12.6+2.6*C_(k*math.pi/4), 13.85, 5.1+2.6*S1(k*math.pi/4)) for k in range(8)], (0, 1, 0), .26, .25)
    sweep(b, bend([(12.6, 14.0, 5.1), (12.6, 17.0, 5.1), (12.6, 17.0, .4)], 2.2, 5), 1.55, 'pipe', 12); b.lathe([(.3, 2.4, 'pipe_e'), (1.0, 2.4, 'pipe_e'), (1.2, 1.6, 'pipe')], seg=12, ax='z', c=(12.6, 17.0, 0))
    sweep(b, bend([(9.6, 12.0, 6.6), (4.4, 12.0, 6.6), (4.4, 17.2, 6.6), (4.4, 17.2, 1.0)], 2.0, 5), 1.15, 'coil', 10); b.box(2.6, 6.2, 15.4, 19.0, 1.0, 3.6, 'steel', .3)
    b.box(1.4, 5.0, 1.6, 8.6, 1.2, 4.0, 'steel', .28); b.box(15.6, 18.8, 16.4, 18.9, 1.2, 4.6, 'dark', .25); gauge(b, (16.5, 18.8, 3.0), (0, 1, 0), .55); return lampb(b, (18.0, 18.8, 3.0), (0, 1, 0))


def m_pump1():       # flywheel on the motor's far end, turning round x = 7.2, axis along x at y 5.1, z 5.0
    b = B(); c = (0, 5.1, 5.0); seg = 20; t = bmesh.new(); pr = ((6.1, 3.0, 'steel'), (6.1, 3.9, 'blue_e'), (7.3, 3.9, 'blue_e'), (7.3, 3.0, 'steel')); R = [[t.verts.new((x, 5.1+r*C_(2*math.pi*k/seg), 5.0+r*S1(2*math.pi*k/seg))) for k in range(seg)] for x, r, _ in pr]
    for j in range(4):
        for k in range(seg): t.faces.new((R[j][k], R[j][(k+1) % seg], R[(j+1) % 4][(k+1) % seg], R[(j+1) % 4][k])).material_index = MI[pr[j][2]]
    bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t); b.rod((5.8, 5.1, 5.0), (9.3, 5.1, 5.0), .8, 'steel_e', 8)
    for k in range(5): a = k*math.tau/5; b.rod((6.7, 5.1, 5.0), (6.7, 5.1+3.2*C_(a), 5.0+3.2*S1(a)), .38, 'steel', 6)
    return b


ITEMS = ['p_str', 'p_elbow', 'p_joint', 'p_arm', 'p_rise', 'p_span', 'p_torn', 'm_port', 'm_jacket', 'm_cond', 'm_cond1', 'm_pump', 'm_pump1']
FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
