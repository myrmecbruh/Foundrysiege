"""The Droneworks in the game: look B of the third round (works3.py; user's pick, Dec 27: the sleek shell with a turbine in its slanting back), with fewer sides.
works0 the building, works1 the turbine's rotor, drawn round 0 with its axis along z; the game sets it into the slope (WK_ROT in js/99-works.js, printed as RES ROTOR). Slot space in dm: 20 x 40 x 20, the door at the far end (+y), the overhang at y 0..10.
Baked by drone_bake.py with designs=works_game.py looks=W. whole=1 with extra=works_look.py low=1 gives a still."""
_w = open(os.path.join(ROOT, 'drone/scripts/works3.py'), encoding='utf-8').read(); exec(compile(_w.split('# ---------- A: plated vault')[0], 'works3_head', 'exec'), globals())
_l, _r, _hull, _horn, _sweep, _bend, _skin, _slab = _L, _R, B.hull, horn, sweep, bend, skin, slab
B.lathe = lambda s, prof, m='steel', seg=8, **k: _l(s, prof, m, 6 if seg <= 6 else (lambda r: 8 if r < .45 else 12 if r < 1 else 18 if r < 2.5 else 28)(max(p[1] for p in prof)), **k)
B.rod = lambda s, p, q, r, m='steel', seg=8, r2=None: _r(s, p, q, r, m, 8, r2)
B.hull = lambda s, pts, m='steel', bev=.12, *a, **k: _hull(s, pts, m, bev if bev > .1 else 0, *a, **k)
def horn(b, P, z0, z1, m='steel', side=(1, 0, 0), n=8, e=3.2, k=2): return _horn(b, P, z0, z1, m, side, min(n, 8), e, min(k, 2))
def sweep(b, P, r, m='copper', seg=6): return _sweep(b, P, r, m, 6)
def bend(P, rad, n=2): return _bend(P, rad, 2)
def slab(b, y0, y1, w, z, m, e=8, n=28): return _slab(b, y0, y1, w, z, m, e, min(n, 28))
def strip(b, x, z, y0=-17, y1=8, r=.16): return b.rod((x, y0, z), (x, y1, z), r, 'charge', 6)
CEN, UP, OUT = V((0, 14.2, 13.9)), V((0, .7, .714)).normalized(), V((0, .714, -.7)).normalized()       # the turbine: middle, up the slope, out of it


def building():       # b_w of works3.py without the drone and the rotor
    b = inside(deck(B()), False); L = lambda o: (lambda z: lean(z)-o)
    vault(b, -18.8, L(.6), -.75, .3, 'gun', n=22); vault(b, -18.0, L(1.6), -.35, .2, 'charge', n=22)
    for t0, t1, m, n in ((0, .16, 'steel', 4), (.167, .36, 'steel', 6), (.367, .455, 'steel', 3), (.462, .538, 'green', 3), (.545, .633, 'steel', 3), (.64, .833, 'steel', 6), (.84, 1, 'steel', 4)): vault(b, -18.2, L(1.2), .1, .7, m, t0=t0, t1=t1, ch=.14, n=n)
    vault(b, -19.8, -18.1, .4, 1.6, 'steel_e', ch=.5, n=30); vault(b, L(1.4), L(0), .4, 1.5, 'steel_e', ch=.35, n=30)
    for y in (-9.0, .4): vault(b, y-.6, y+.6, .3, .8, 'steel_e', ch=.25, n=30)
    for s in (-1, 1):
        Z = [1.2+i*1.0 for i in range(18)]; P = [(s*(4.9+(.7 if i % 4 < 2 else 0)), z) for i, z in enumerate(Z) if wide(z, -1.2) > 5.8]; t = bmesh.new(); O = [(s*wide(z, -1.0), z) for _, z in P]; R = [[t.verts.new((x, y, z)) for x, z in P+O[::-1]] for y in (-18.9, -18.3)]; k = len(R[0])
        for i in range(k): t.faces.new((R[0][i], R[0][(i+1) % k], R[1][(i+1) % k], R[1][i])).material_index = MI['steel_e']
        m = len(P)
        for q in R:
            for i in range(m-1): t.faces.new((q[i], q[i+1], q[k-2-i], q[k-1-i])).material_index = MI['steel']
        bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t)
        horn(b, [(s*4.85, -19.0, 1.2), (s*4.85, -19.0, 7.5), (s*4.85, -19.0, 14.0)], (.4, .5), (.4, .5), 'green', (1, 0, 0), k=1); strip(b, s*7.4, 11.8, r=.13)
    t = B(); t.lathe([(-1.6, 5.7, 'gun'), (-.9, 5.8, 'steel_e'), (-.5, 5.6, 'steel'), (-.2, 5.2, 'steel_e'), (-.3, 4.9, 'green'), (-1.4, 4.7, 'black'), (-2.0, 1.4, 'charge'), (-2.0, .2, 'charge')], ax='z', seg=64)
    for k in range(3): q = B(); horn(q, [(0, .7, -.25), (0, 2.8, .0), (0, 5.4, -.35)], (.55, .5), (.8, .5), 'steel'); at(t, q, 90+k*120)
    bmesh.ops.transform(t.bm, matrix=seat(), verts=t.bm.verts); b.add(t.bm); vault(b, L(2.6), L(1.8), -.3, 9.5, 'gun', t0=.18, t1=.82, n=16)
    for s in (-1, 1):
        pipe(b, [(s*7.0, 9.9, 2.4), (s*7.0, 10.0, 7.5), (s*6.7, 11.2, 10.6), (s*5.9, 13.0, 12.2)], .36, 'copper', 1); pipe(b, [(s*5.6, 9.9, 2.4), (s*5.6, 10.0, 7.2), (s*4.9, 11.0, 10.4), (s*4.0, 12.0, 11.0)], .26, 'black', 1)
    skin(b, [[(x, y, z) for x, z in [(se(C_(i*math.tau/24), 6)*7.9, 5.4+se(S1(i*math.tau/24), 6)*4.2) for i in range(24)]] for y in (9.0, 9.7)], 'gun')
    for k in range(5): horn(b, [(-3.8, 9.75, 2.6+k*1.2), (0, 9.95, 2.6+k*1.2), (3.8, 9.75, 2.6+k*1.2)], (.5, .35), (.5, .35), 'steel', (0, .6, .8), k=1)
    return b


def seat(): return Mx.Translation(CEN) @ Mx([(1, 0, 0), tuple(UP), tuple(OUT)]).transposed().to_4x4()


def rotor():       # fourteen twisted blades on a nose cone
    t = B()
    for k in range(14): q = B(); _horn(q, [(0, 1.0, -.9), (.25, 2.6, -1.0), (.2, 4.55, -1.0)], (1.5, .16), (1.0, .1), 'steel_e', (.75, 0, .66), 6, 3.2, 2); at(t, q, k*360/14)
    return t.lathe([(-1.6, 1.3, 'gun'), (-.7, 1.35, 'steel_e'), (-.1, 1.0, 'steel'), (.35, .5, 'steel_e'), (.45, .1, 'gun')], ax='z', seg=40)


def slots(b):       # turned round, the door to +y, and moved to the corner of its slots
    bmesh.ops.transform(b.bm, matrix=Mx.Translation((10, 20, 0)) @ Mx.Rotation(math.pi, 4, 'Z'), verts=b.bm.verts); return b


print('RES ROTOR', [round(v, 3) for v in (10-CEN.x, 20-CEN.y, CEN.z)], 'up', [round(v, 4) for v in (0, -UP.y, UP.z)], 'out', [round(v, 4) for v in (0, -OUT.y, OUT.z)])
LOOKS = ['W']
if opt.get('whole'):
    def all_(): b = building(); q = rotor(); bmesh.ops.transform(q.bm, matrix=seat(), verts=q.bm.verts); return b.add(q.bm)
    ITEMS = ['worksG']; CON['worksG'] = lambda: shade(part('m', all_())); RIG['worksG'] = lambda a, b, t: None
else:
    FN = dict(works0=lambda: slots(building()), works1=rotor); ITEMS = [*FN]
    for i_ in FN: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN[i_]); RIG[i_] = lambda a, b, t: None
