"""Wall options, round 2: clean scale mail, no posts. tile(mask) builds a whole 2 x 2 m tile for the neighbours it has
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


def scale_(b, d, c, z, P, H, shape, m, w=5, side=0, ends=(0, 0)):
    """One plate on the face looking in direction d, centred at c along it, lower tip at height z. side = +-1: only the half on that side of a corner, mitred."""
    out = lambda v: 1.15-.95*v/H                                # tucked in at the top, standing out at the tip
    g = .10; hw = P/2-g; sh = [(-hw, H), (-hw, shape[1]*H), (-hw*shape[0], shape[2]*H), (0, 0), (hw*shape[0], shape[2]*H), (hw, shape[1]*H), (hw, H)]
    if shape[3]: sh = [q for q in sh if q[0] != 0] if side == 0 else sh[:]
    ins = .32

    def P3(t, v, n): return V((*rq(d, w+n, c+t if not side else t), z+v))
    if not side:
        P0 = P3; P3 = lambda t, v, n: P0(t if not (ends[t > 0] and abs(abs(t)-hw) < .5) else math.copysign(w+n, t)-c-(math.copysign(hw-abs(t), t)), v, n)      # an edge on an outer corner is mitred to meet its neighbour
        k = lambda t, v: (t*(1-ins/hw), min(v+(ins if v < H*.9 else 0), H)); a = [P3(t, v, -.3) for t, v in sh]; f = [P3(t, v, out(v)) for t, v in sh]; i = [P3(*k(t, v), out(v)+.22) for t, v in sh]
        skin(b, [a, f, i], ['gun', 'steel_e'], (None, m)); return
    s = side; hf = [q for q in sh if q[0]*s <= 0]                # points from the far edge to the corner line
    if shape[3]: hf = [q if q[0] else (0, shape[2]*H) for q in hf]
    hf = sorted(hf, key=lambda q: (abs(q[0]) < 1e-6, )) if False else hf
    hf = hf if s > 0 else hf[::-1]                              # far top ... tip
    top = (0, H); pts = hf+[top]
    A_ = lambda t, v, n: P3(s*w+(t if abs(t) > 1e-6 else s*n), v, n)
    k = lambda t, v: (t*(1-ins/hw), min(v+(ins if v < H*.9 else 0), H))
    skin(b, [[A_(t, v, -.3) for t, v in pts], [A_(t, v, out(v)) for t, v in pts], [A_(*k(t, v), out(v)+.22) for t, v in pts]], ['gun', 'steel_e'], (None, m))


def mail(mask, P, rows, shape, m='steel', alt=None, lap=1.45):
    b = B(); skin(b, [plus(mask, 4.7, 0), plus(mask, 4.7, 27.6)], ['gun'], (None, None)); cap(b, mask, 5.7, 27.4, 30, 'dark'); R = 27.4/rows; H = R*lap
    for r in range(rows):
        z = r*R; hh = min(H, 27.8-z); off = (r % 2)*P/2; mm = alt if alt and r % 2 else m
        cs = [off+i*P for i in range(-6, 7)]
        for d in range(4):
            for c in cs:
                a = abs(c); arm = has(mask, d+1 if c > 0 else d+3); free = not has(mask, d)
                if a > 10.01: continue
                if a > 9.99: ok = arm and (c > 0) == (d in (3, 0)) # the plate on a tile joint belongs to one of the two tiles
                elif a > 5.01: ok = arm
                elif a > 4.99: ok = arm
                else: ok = free
                fr = lambda s_: free and not has(mask, d+s_) and abs(c+s_*P/2-s_*5) < .01
                if ok: scale_(b, d, c, z, P, hh, shape, mm, ends=(fr(-1), fr(1)))
                if 4.99 < a < 5.01 and free and not arm: scale_(b, d, c, z, P, hh, shape, mm, side=1 if c > 0 else -1)
    b.box(-1.2, 1.2, -1.2, 1.2, 29.9, 30.35, 'shoot', .2); return b


def tileA(mask):      # one folded armour plate per tile, each lapping over the next
    b = B(); pr = [(5.7, 0, None), (5.9, .5, 'steel_e'), (2.1, 26.2, 'steel'), (1.75, 27.0, 'steel_e'), (1.75, 28.9, 'dark'), (1.3, 29.6, 'steel_e')]; L = .55
    for d in range(4):
        if has(mask, d):
            o = L if d < 2 else -L; ring = lambda x, e: [(*rq(d, x, w+e), z) for w, z, _ in pr]+[(*rq(d, x, -w-e), z) for w, z, _ in pr[::-1]]
            t = bmesh.new(); X = [[t.verts.new(p) for p in ring(x, e)] for x, e in ((0, 0), (9.75, o), (10, o-.25 if o > 0 else o))]; n = len(X[0]); ms = [q[2] for q in pr[1:]]; ms = ms+['steel_e']+ms[::-1]
            for j in range(2):
                for i in range(n-1): t.faces.new((X[j][i], X[j][i+1], X[j+1][i+1], X[j+1][i])).material_index = MI['steel_e' if j else ms[i]]
            t.faces.new(X[2]).material_index = MI['gun']; bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t)
        else:
            for s in (-1, 1):
                if has(mask, d+s): continue
                rows = [[V((*rq(d, w, 0), z)), V((*rq(d, w, s*w), z))] for w, z, _ in pr]; t = bmesh.new(); X = [[t.verts.new(p) for p in r] for r in rows]
                for j in range(len(X)-1): t.faces.new((X[j][0], X[j][1], X[j+1][1], X[j+1][0]) if s > 0 else (X[j][1], X[j][0], X[j+1][0], X[j+1][1])).material_index = MI[pr[j+1][2]]
                b.add(t)
    b.box(-1.3, 1.3, -1.3, 1.3, 29.4, 29.61, 'steel_e', 0).box(-.8, .8, -.8, .8, 29.5, 30, 'shoot', .15); return b


tileB = lambda mask: mail(mask, 5, 5, (.62, .46, .16, 0), lap=1.95)          # small pointed scales
tileC = lambda mask: mail(mask, 10, 3, (.66, .34, 0, 1))           # big blunt scales, two to a tile
tileD = lambda mask: mail(mask, 10, 4, (.5, .50, .25, 0), lap=2.08)  # broad shield scales
NM = 'ABCD'
CON['wall'] = lambda: part('m', B().box(0, 1, 0, 1, 0, 1))
