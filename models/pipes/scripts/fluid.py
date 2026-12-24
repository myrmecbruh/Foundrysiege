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


def bend(pts, rad, n=8):
    """Corner points -> the same way with rounded corners."""
    P = [V(p) for p in pts]; out = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]):
        u, w = (a-b).normalized(), (c-b).normalized(); n = max(n, 6); r = min(rad, (a-b).length*.5, (c-b).length*.5); s, e = b+u*r, b+w*r
        for i in range(n+1): t = i/n; out.append(s*(1-t)**2+b*2*t*(1-t)*.98+e*t*t+b*2*t*(1-t)*.02)
    return out+[P[-1]]


def sweep(b, pts, r, m, seg=12, caps=True):
    """Tube along a way; r is one radius or one per point."""
    P = [V(p) for p in pts]; seg = fine(seg, max(r) if isinstance(r, (list, tuple)) else r); t = bmesh.new(); R = []; up = None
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


def ring(b, c, ax, r0, r1, a0, a1, m, seg=16):       # a thick hoop along an axis
    seg = fine(seg, r1); t = bmesh.new(); pr = ((a0, r0), (a0, r1), (a1, r1), (a1, r0)); R = []
    for a, r in pr:
        row = []
        for k in range(seg): q = 2*math.pi*(k+.5)/seg; u, w = r*C_(q), r*S1(q); row.append(t.verts.new(V(c)+V(dict(x=(a, u, w), y=(w, a, u), z=(u, w, a))[ax])))
        R.append(row)
    for j in range(4):
        for k in range(seg): t.faces.new((R[j][k], R[j][(k+1) % seg], R[(j+1) % 4][(k+1) % seg], R[(j+1) % 4][k])).material_index = MI[m+'_e' if j in (0, 2) and m+'_e' in MI else m]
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


def m_port():        # one slot, a wellhead: a fat valve barrel, its hand wheel on the front over the pipe's mouth, which meets the bore of the pipe outside [picked: option B, valve on the front]
    b = B(); b.box(.6, 9.4, .6, 8.6, .2, 1.3, 'dark', .25)
    t = B(); sweep(t, [(6.4, 0, Z0), (10, 0, Z0)], R0, 'pipe', caps=False); flange(t, 10)
    for v in t.bm.verts: v.co = V((5-v.co.y, v.co.x, v.co.z))
    b.add(t.bm); b.lathe([(1.2, 3.3, 'steel_e'), (1.7, 3.3, 'steel'), (1.8, 2.7, 'pipe'), (6.9, 2.9, 'pipe_e'), (7.1, 3.4, 'steel_e'), (7.9, 3.4, 'steel'), (8.1, 2.6, 'pipe'), (9.1, 1.7, 'pipe_e'), (9.5, .9, 'steel_e')], seg=14, ax='z', c=(5, 4.2, 0))
    b.bolts([(5+2.98*C_(k*math.pi/4+.39), 4.2+2.98*S1(k*math.pi/4+.39), 7.9) for k in range(8)], (0, 0, 1), .32, .3)
    b.lathe([(6.2, 1.5, 'steel'), (7.3, 1.5, 'steel_e'), (7.5, .9, 'gun'), (8.2, .9, 'gun')], seg=12, ax='y', c=(5, 0, 6.6)); b.rod((5, 8.0, 6.6), (5, 9.5, 6.6), .38, 'steel_e', 8)
    W = [V((5+2.15*C_(k*math.tau/24), 9.1, 6.6+2.15*S1(k*math.tau/24))) for k in range(25)]; sweep(b, W, .36, 'green', 8, caps=False)
    for k in range(4): a = k*math.pi/2+.785; b.rod((5, 9.1, 6.6), (5+2.1*C_(a), 9.1, 6.6+2.1*S1(a)), .24, 'steel', 8)
    for x in (.9, 7.7): b.hull([(x+a, y, z) for a in (0, 1.4) for y, z in ((1, 1.2), (7.6, 1.2), (5.4, 5), (3, 5))], 'green', .2)
    return lampb(b, (8.4, 7.7, 1.9), (0, 1, 0))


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


def m_cond():        # a full cube: louvred cooling tower on a round tank; the draught fan in its mouth turns (m_cond1) [picked: option B]
    b = B(); b.lathe([(.2, 9.2, 'steel_e'), (.6, 9.5, 'pipe'), (4.6, 9.5, 'pipe_e'), (5.2, 8.6, 'steel_e')], seg=16, ax='z', c=(10, 10, 0)); ring(b, (10, 10, 0), 'z', 9.3, 9.8, 2, 2.9, 'blue')
    b.lathe([(5, 5.0, 'gun'), (17.6, 3.6, 'gun')], seg=10, ax='z', c=(10, 10, 0))
    for i in range(7): z = 6+i*1.75; r = 8.4-i*.42; b.lathe([(z, r, 'steel_e'), (z+.25, r+.2, 'steel'), (z+1.0, r-1.6, 'steel'), (z+1.05, r-2.2, 'gun')], seg=10, ax='z', c=(10, 10, 0))
    b.lathe([(17.5, 4.3, 'blue_e'), (19.5, 5.4, 'blue_e'), (19.75, 5.3, 'blue_e'), (19.75, 4.9, 'steel'), (18.0, 4.5, 'black')], seg=10, ax='z', c=(10, 10, 0))
    for k in range(5): a = k*math.tau/5+.3; b.hull([(10+r*C_(a+w), 10+r*S1(a+w), z) for w in (-.07, .07) for r, z in ((8.0, 5), (9.4, 5), (5.5, 18.6), (6.6, 18.6))], 'dark', .15)
    b.box(8.2, 11.8, 18.6, 19.6, 1.4, 4.2, 'water', .1); return lampb(b, (15.6, 17.6, 3.6), (.5, .85, 0))


def m_cond1():       # its fan, round (10, 10)
    b = B(); b.lathe([(18.05, 1.0, 'gun'), (18.9, 1.1, 'blue_e'), (19.4, .7, 'steel_e')], seg=10, ax='z', c=(10, 10, 0))
    for k in range(6):
        a = k*math.tau/6; u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0)); c = V((10, 10, 18.8))
        b.hull([c+u*r+w*s*h+V((0, 0, s*q+e)) for r, h, q in ((.8, .5, .35), (4.3, 1.1, .3)) for s in (-1, 1) for e in (-.07, .07)], 'steel', 0)
    return b


def m_pump():        # bottom slab, 2 x 2 x 1: two plungers; the beam over them rocks (m_pump1) [picked: option B]
    b = B(); b.box(.5, 19.5, .5, 19.5, .1, 1.3, 'dark', .3)
    for y in (4.4, 15.6): b.lathe([(1.2, 3.4, 'steel_e'), (1.8, 3.4, 'steel'), (2.0, 2.8, 'pipe'), (5.2, 2.8, 'pipe_e'), (5.6, 3.2, 'blue'), (6.2, 3.0, 'blue_e'), (6.3, 1.25, 'steel_e'), (6.3, .95, 'black'), (5.4, .95, 'black')], seg=14, ax='z', c=(12.4, y, 0))
    for x in (10.6, 13.6): b.hull([(x+a, y, z) for a in (0, .7) for y, z in ((7.4, 1.2), (12.6, 1.2), (11, 8.6), (9, 8.6))], 'steel', .15)
    b.rod((10.2, 10, 8.0), (14.7, 10, 8.0), .8, 'gun', 10)
    sweep(b, bend([(9.6, 4.4, 2.8), (5.6, 4.4, 2.8), (5.6, 15.6, 2.8), (9.6, 15.6, 2.8)], 2, 5), 1.2, 'coil', 10); b.box(1.4, 4.2, 7, 13, 1.2, 5.8, 'steel', .35); gauge(b, (5.6, 16.7, 2.8), (0, 1, 0), .6); return lampb(b, (17.6, 19.2, 1.0), (0, 1, 0))


def m_pump1():       # the beam with its two plunger rods, rocking round x at y 10, z 8.0
    b = B(); b.hull([(x, y, z) for x in (11.5, 13.4) for y, z in ((3.4, 7.3), (16.6, 7.3), (16.6, 8.3), (3.4, 8.3), (10, 9.3))], 'blue', .2)
    for y in (4.4, 15.6): b.rod((12.45, y, 5.6), (12.45, y, 7.6), .6, 'steel_e', 10)
    return b


ITEMS = ['p_str', 'p_elbow', 'p_joint', 'p_arm', 'p_rise', 'p_span', 'p_torn', 'm_port', 'm_jacket', 'm_cond', 'm_cond1', 'm_pump', 'm_pump1']
FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
