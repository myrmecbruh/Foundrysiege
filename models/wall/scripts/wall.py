"""The wall in the game (user: "mix wall A&C ... defense color visible on each side, maybe on that top trim"): A's sloped body clad in C's big blunt plates, red panels in the trim. tile(mask) builds a whole 2 x 2 m tile for the neighbours it has
(bit d = a wall in direction d: 0 +x, 1 +y, 2 -x, 3 -y), so runs, corners and crossings all close up. Decimetres."""
import math
for m_ in M.values():      # wear sized for a 3 m wall
    for q_ in m_.node_tree.nodes:
        if q_.type == 'MAPPING': q_.inputs['Scale'].default_value = [v*.32 for v in q_.inputs['Scale'].default_value]
rq = lambda d, x, y: ((x, y), (-y, x), (-x, -y), (y, -x))[d % 4]
has = lambda mask, d: mask >> (d % 4) & 1


def skin(b, rings, mats, caps=(None, None), closed=True):
    t = bmesh.new(); R = [[t.verts.new(p) for p in r] for r in rings]; n = len(R[0])
    for j in range(len(R)-1):
        for i in range(n if closed else n-1): t.faces.new((R[j][i], R[j][(i+1) % n], R[j+1][(i+1) % n], R[j+1][i])).material_index = MI[mats[j]]
    for r, k in ((R[0], caps[0]), (R[-1], caps[1])):
        if k: t.faces.new(r).material_index = MI[k]
    if closed: bmesh.ops.recalc_face_normals(t, faces=t.faces)
    return b.add(t)


def plus(mask, h, z, e=10):
    """Outline of the tile's cross shape at half-width h."""
    o = []
    for d in range(4):
        if has(mask, d): o += [(*rq(d, e, -h), z), (*rq(d, e, h), z)]
        o.append((*rq(d, h, h), z))
    return o


def cap(b, mask, h, z0, z1, m='steel', c=.45): skin(b, [plus(mask, h, z0), plus(mask, h, z1-c), plus(mask, h-c, z1)], [m, 'steel_e'], (m, m))



W0, W1, ZT = 4.55, 2.35, 26.4                                   # body half-width at the ground and under the trim, height of the trim
wd = lambda z: W0+(W1-W0)*z/ZT


def cut(t, co, no): bmesh.ops.bisect_plane(t, geom=t.verts[:]+t.edges[:]+t.faces[:], plane_co=co, plane_no=no, clear_outer=True, dist=1e-5)


def limits(t, mask, d, side=0):
    """Cut a piece on the face looking in direction d to the part this tile owns: mitred at outer and inner corners."""
    a, o = V((*rq(d, 0, 1), 0)), V((*rq(d, 1, 0), 0))            # along the face, out of the face
    for s in (-1, 1):
        if not has(mask, d) and not has(mask, d+s): cut(t, (0, 0, 0), (a*s-o))                # outer corner: keep |t| < p
    if has(mask, d): cut(t, (0, 0, 0), (o-a*side))              # inner corner: keep |t| > p on this side


def plate(b, mask, d, c, z, P, H, chamfer, m='steel', side=0, sq=(0, 0)):
    g = .10; hw = P/2-g; ins = .34; out = lambda v: 1.2-1.0*v/H
    lo = lambda s: [(s*hw, H), (s*hw, 0)] if not chamfer or sq[s > 0] else [(s*hw, H), (s*hw, .34*H), (s*(hw-chamfer), 0)]
    sh = lo(-1)+lo(1)[::-1]                                     # square where it folds round an outer corner
    Q = lambda t, v, n: V((*rq(d, wd(z+v)+n, c+t), z+v)); k = lambda t, v: (t-math.copysign(ins, t), min(v+(ins if v < H*.2 else 0), H))
    t = bmesh.new(); R = [[t.verts.new(Q(*(k(*q) if e else q), n(q[1]))) for q in sh] for n, e in ((lambda v: -.25, 0), (out, 0), (lambda v: out(v)+.24, 1))]; n = len(sh)
    for j in range(2):
        for i in range(n):
            if i == n-1: continue                                # the top edge is always under the next row or the trim
            t.faces.new((R[j][i], R[j][i+1], R[j+1][i+1], R[j+1][i])).material_index = MI['steel_e' if j else 'gun']
    f = t.faces.new(R[2]); f.material_index = MI[m]; f.normal_update()
    if f.normal.dot(V((*rq(d, 1, 0), 0))) < 0: bmesh.ops.reverse_faces(t, faces=t.faces[:])
    limits(t, mask, d, side)
    b.add(t) if t.faces else t.free()


def tile(mask, P, rows, ch):
    b = B(); t = B(); e = 9.93                                   # the trim stops a hair short of the joint: one piece per wall
    skin(b, [plus(mask, W0, 0), plus(mask, W1, ZT+.4)], ['gun'])
    skin(b, [plus(mask, 2.9, ZT, e), plus(mask, 3.5, ZT+.45, e), plus(mask, 3.5, 29.35, e), plus(mask, 2.85, 30, e)], ['gun', 'dark', 'steel_e'], ('gun', 'steel'))
    R = ZT/rows
    for r in range(rows):
        z = r*R; H = min(R*1.34, ZT+.3-z); off = (r+1) % 2*P/2 if P < 20 else r % 2*P/2
        for d in range(4):
            for i in range(-3, 4):
                c = off+i*P
                if c < -9.99 or c > 10.01: continue              # a plate over a joint belongs to the tile on its near side
                if c > 9.99 and not has(mask, d+1): continue
                if not has(mask, d):
                    if (c > P/2 and not has(mask, d+1)) or (c < -P/2 and not has(mask, d-1)): continue
                    plate(b, mask, d, c, z, P, H, ch if r else 0, sq=(not has(mask, d-1) and c < 9, not has(mask, d+1) and c < 9))
                else:
                    for s in (-1, 1):
                        if has(mask, d+s) and c*s+P/2 > 3: plate(b, mask, d, c, z, P, H, ch if r else 0, side=s)
    for d in range(4):                                           # the defence red: one panel in the trim on every open side
        ln = [((-4.2 if has(mask, d-1) else -2.6), (4.2 if has(mask, d+1) else 2.6))] if not has(mask, d) else [(q if s > 0 else (-q[1], -q[0])) for s in (-1, 1) if has(mask, d+s) for q in [(4.7, 8.4)]]
        for a, c in ln:
            z0, z1 = ZT+1.0, 28.85; rc = lambda i, n: [V((*rq(d, 3.5+n, x), z)) for x, z in ((a+i, z0+i), (c-i, z0+i), (c-i, z1-i), (a+i, z1-i))]
            t = bmesh.new(); X = [[t.verts.new(p) for p in r] for r in (rc(0, -.05), rc(0, .16), rc(.16, .3))]
            for j in range(2):
                for i in range(4): t.faces.new((X[j][i], X[j][(i+1) % 4], X[j+1][(i+1) % 4], X[j+1][i])).material_index = MI['steel_e' if not j else 'shoot']
            f = t.faces.new(X[2]); f.material_index = MI['shoot']; f.normal_update()
            if f.normal.dot(V((*rq(d, 1, 0), 0))) < 0: bmesh.ops.reverse_faces(t, faces=t.faces[:])
            b.add(t)
    b.bm.verts.ensure_lookup_table()                             # nobody sees the body's cut ends inside a joint
    dead = [f for f in b.bm.faces if any(all(abs(v.co[i]-s*10) < .001 for v in f.verts) for i in (0, 1) for s in (-1, 1))]; bmesh.ops.delete(b.bm, geom=dead, context='FACES'); return b


tileE = lambda mask: tile(mask, 10, 2, 2.0)
NM = 'E'
CON['wall'] = lambda: part('m', B().box(0, 1, 0, 1, 0, 1))
