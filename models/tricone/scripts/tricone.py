"""Real tricone bits for the Drill head, three looks. Decimetres; the bit's axis is z, it cuts downward, its lowest tooth at z = 0, the stub that meets the drill's collar on top.
Real anatomy (PetroWiki, Roller cone bit design): three cones on journals that lean 35 degrees down and inward, axes a little off centre, rows of teeth that run in the grooves of the neighbours, a heel row that cuts the gauge, legs that end in a shirttail, a jet between every two cones.
A milled teeth, B carbide buttons, C long chisel inserts on open arms. Parts: <k>_b body, <k>_c0..2 cones; cone_mx(k, i, a) places cone i rolled by a."""
for m_ in M.values():      # wear sized for big parts
    for q_ in m_.node_tree.nodes:
        if q_.type == 'MAPPING': q_.inputs['Scale'].default_value = [v*.6 for v in q_.inputs['Scale'].default_value]
M['carb'] = wear('carb', '#c3c7c9', steel='#e4e6e6', chip=.5, metal=.9, rough=.26); M['carb_e'] = M['carb']
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})
C_, S1 = (lambda d: math.cos(d*D2R)), (lambda d: math.sin(d*D2R)); J = 35; OFFS = .22; NOSE = .62
fine = lambda seg, r: min(seg, 8 if r < .7 else 12 if r < 2.2 else 18)      # fewer sides than small tools get: this stands a hundred times in a factory
# rows: along the cone's axis from the nose, number of teeth; the last row is the gauge (heel) row, the same on all three cones
LOOK = dict(
    A=dict(h=.9, rows=[[(.15, 1), (1.45, 8), (3.55, 15)], [(.85, 5), (2.2, 11), (3.55, 15)], [(1.7, 8), (2.6, 12), (3.55, 15)]], cone='steel', land='steel_e', L=4.05),
    B=dict(h=.5, rows=[[(.1, 1), (1.05, 6), (1.95, 10), (2.85, 13), (3.7, 16)], [(.55, 4), (1.5, 8), (2.4, 12), (3.7, 16)], [(.8, 5), (1.7, 9), (2.65, 13), (3.7, 16)]], cone='gun', land='dark', L=4.15),
    C=dict(h=.8, rows=[[(.1, 1), (1.3, 7), (2.45, 11), (3.6, 15)], [(.7, 5), (1.9, 10), (3.6, 15)], [(1.7, 9), (2.65, 12), (3.6, 15)]], cone='copper', land='copper_e', L=4.1))
LOOK['D'] = dict(LOOK['B'], cone='copper', land='copper_e')      # the user's pick, Jan 1: C with the round studs of B


def core(s): return .26+2.1*(1-(1-min(max(s, 0)/4.1, 1))**1.55)      # the cone's body without lands: a bulging cone, so that the rows can mesh


def hi(k, s): return LOOK[k]['h']*(.8 if s > 3.4 else min(1, .5+.3*s))      # teeth are shorter at the nose, where the three cones meet, and on the gauge


def cone(k, i, studs=True):
    o = LOOK[k]; b = B(); rows = o['rows'][i]; s0 = rows[0][0]; P = [(-.1, .12, o['land'])] if rows[0][1] == 1 else [(s0-.42, core(s0)*.45, o['land'])]; L = o['L']; w = .3 if k in 'BD' else .34
    for s, n in rows:      # every row stands on its own land, with a groove on both sides for the neighbours' rows
        if n == 1: P += [(.0, .36, o['land']), (.25, .5, o['cone'])]; continue
        g = .24
        if s-w-.1 > P[-1][0] and len(P) > 1: P += [(s-w-.1, core(s-w-.1)-g, o['land'])]
        P += [(s-w, core(s-w), o['land']), (s+w, core(s+w), o['cone'])]
        if s < 3.5: P += [(s+w+.1, core(s+w+.1)-g, o['cone'])]
    P = [p for j, p in enumerate(P) if j == 0 or p[0] > P[j-1][0]+.001]; P += [(L-.1, core(L)-.12, 'steel_e'), (L, core(L)-.3, 'dark'), (L+.02, 1.2, 'dark')]
    b.lathe(P if studs else [P[0]]+[(s, core(s)+.12, m) for s, m in ((.25, 'copper_e'), (1.05, 'copper'), (1.5, 'copper_e'), (2.0, 'copper'), (2.4, 'copper_e'), (2.95, 'copper'), (3.4, 'copper_e'))]+P[-3:], o['cone'], (18 if studs else 10) if k != 'D' else 14 if studs else 9, ax='z', a0=0)
    for s, n in rows if studs else ():
        sl = math.atan2(core(s+.2)-core(s-.2), .4) if n > 1 else 0
        for q in range(n):
            t = B()      # built standing on z = 0: x round the cone, y along its axis, then leaned to the slope of the cone
            h = hi(k, s); tooth(t, k, h, min(.62, core(s)*math.tau/n*.66))
            if n == 1: X = Mx.Translation((0, 0, .1)) @ Mx.Rotation(math.pi, 4, 'X')
            else: X = Mx.Rotation(q*math.tau/n+i*.4, 4, 'Z') @ Mx.Translation((0, core(s)-.06, s)) @ Mx(((1, 0, 0, 0), (0, math.sin(sl), math.cos(sl), 0), (0, math.cos(sl), -math.sin(sl), 0), (0, 0, 0, 1)))
            bmesh.ops.transform(t.bm, matrix=X, verts=t.bm.verts); bmesh.ops.recalc_face_normals(t.bm, faces=t.bm.faces); b.add(t.bm)
    return b


def frust(t, lo, hi, m, top=None, cap=True):      # two loops joined, without a bottom face (it is sunk in the cone)
    q = bmesh.new(); R = [[q.verts.new(p) for p in r] for r in (lo, hi)]; n = len(lo)
    for j in range(n): q.faces.new((R[0][j], R[0][(j+1) % n], R[1][(j+1) % n], R[1][j])).material_index = MI[m]
    if cap: q.faces.new(R[1]).material_index = MI[top or m]
    t.add(q)


def tooth(t, k, h, w):
    r4 = lambda x, y, z: [(-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    if k == 'A': frust(t, r4(w/2, .38, 0), r4(w/2*.80, .36, h*.35), 'steel', cap=False); frust(t, r4(w/2*.80, .36, h*.35), r4(.075, .27, h), 'steel_e')
    elif k in 'BD':
        r = min(.27, w*.5); n, pr = (14, ((1, 0), (1, .4), (.93, .62), (.74, .82), (.42, .96))) if opt.get('hi') else (6, ((1, .1), (.98, .5), (.58, .94))); R = [[(r*f*C_(360/n*j), r*f*S1(360/n*j), z*h) for j in range(n)] for f, z in pr]      # hi=1: truly round, for pictures and for the normal map
        for j, (p, q) in enumerate(zip(R, R[1:])): frust(t, p, q, 'carb', cap=j == len(R)-2)
    else:
        r = min(.29, w*.5); R = [(r*C_(60*j+30), r*S1(60*j+30), 0) for j in range(6)]; frust(t, R, [(x, y, h*.42) for x, y, _ in R], 'carb', cap=False)
        frust(t, [(x, y, h*.42) for x, y, _ in R], [(x*.24, y*.85, h) for x, y, _ in R], 'carb')


def zrow(k, s): r = core(s)+hi(k, s); return s*S1(J)-r*C_(J)
Z0 = {k: -min(zrow(k, s) for rs in o['rows'] for s, n in rs if n > 1) for k, o in LOOK.items()}      # lifts the nose so that the lowest teeth touch z = 0


def cone_mx(k, i, a=0):
    """The cone's own z runs from the nose to its back: outward and up."""
    X = Mx(((S1(J), 0, C_(J), NOSE), (0, 1, 0, OFFS), (-C_(J), 0, S1(J), Z0[k]), (0, 0, 0, 1))); return Mx.Rotation(i*120*D2R, 4, 'Z') @ X @ Mx.Rotation(a, 4, 'Z')


def loft(b, secs, m, me_=None):      # closed loops of equal length, capped at both ends; material per step
    t = bmesh.new(); R = [[t.verts.new(p) for p in s] for s in secs]; n = len(secs[0])
    for j, (A_, D_) in enumerate(zip(R, R[1:])):
        for i in range(n): t.faces.new((A_[i], A_[(i+1) % n], D_[(i+1) % n], D_[i])).material_index = MI[(me_ if me_ and i in (0, 4) else m) if isinstance(m, str) else m[j]]
    for r in (R[0], R[-1]): t.faces.new(r).material_index = MI[me_ or 'steel_e']
    bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t)


def sec(z, w, ro, ri, cham=.35, n=4):      # cross-section of a leg: outer side on a circle round the bit, corners cut; w = half width
    a = w/ro; P = [(ro*math.cos(-a+2*a*j/n), ro*math.sin(-a+2*a*j/n), z) for j in range(n+1)]; return [(ro-cham, -w*1.02, z)]+[(x, y, z) for x, y, _ in P][1:-1]+[(ro-cham, w*1.02, z), (ri, w*.8, z), (ri, -w*.8, z)]


def body(k):
    o = LOOK[k]; b = B(); z0 = Z0[k]; L = o['L']; k = 'C' if k == 'D' else k; bc = V((NOSE+L*C_(J), z0+L*S1(J)))      # r, z of the middle of the cone's back
    back = lambda z: bc.x+.10-(z-bc.y)*math.tan(J*D2R)      # the plane just behind the cone
    G = max(NOSE+s*C_(J)+(core(s)+o['h']*.78)*S1(J) for s in (3.55, 3.6, 3.7))+(.06 if k == 'B' else -.12); top = bc.y+core(L)*C_(J)+.05; T = top+.25
    o['G'], o['T'] = G, T
    for i in range(3):
        t = B(); A_ = k == 'A'; W = dict(A=2.15, B=2.5, C=1.45)[k]; zs = [(.75, .5), (1.3, .78), (bc.y-.3, 1), (bc.y+.9, 1), (top-.6, .98), (T, .9)]; S_ = []
        for j, (z, f) in enumerate(zs): ro = G-(0 if j < 3 else dict(A=.25, B=.05, C=.5)[k]*(j-2)); ri = max(back(z), 1.2) if z < bc.y+.9 else max(1.0, back(z)-.05); S_.append(sec(z, W*f, ro, min(ri, ro-.3)))
        loft(t, S_, ['steel_e', dict(A='dark', B='steel', C='dark')[k]]+[dict(A='dark', B='steel', C='dark')[k]]*2+['steel_e' if k == 'A' else 'steel'])
        d = V((C_(J), 0, S1(J))); q = V((bc.x, 0, bc.y))+V((0, 0, 0)); t.rod(q-d*.3, q+d*.45, 1.25, 'copper_e' if k != 'C' else 'steel_e', 6)      # journal and its seal behind the cone
        zp = bc.y+.25; rp = G+.02      # the plug of the ball race, and hard facing on the shirttail
        t.rod((rp-.5, 0, zp), (rp-.02, 0, zp), .5, 'steel_e', 14); t.rod((rp-.5, 0, zp), (rp+.05, 0, zp), .24, 'dark', 6)
        if k == 'A':
            for z in (1.15, 1.6): [t.rod((G-.3, y, z), (G+.04, y, z), .13, 'carb', 6) for y in ((-.9, -.3, .3, .9) if z > 1.3 else (-.55, 0, .55))]
            t.hull([(G-x, y, z) for x, y, z in ((.5, -1.2, bc.y+1.0), (.5, 1.2, bc.y+1.0), (-.0, -1.0, bc.y+1.15), (-.0, 1.0, bc.y+1.15), (.25, -1.0, T-.25), (.25, 1.0, T-.25), (.9, -1.2, T-.1), (.9, 1.2, T-.1))], 'steel', .12, 'mine', ins=.16, dep=-.05, minA=.8)
        if k == 'B':
            for z in (1.15, 1.6, bc.y+1.0, bc.y+1.45, bc.y+1.9):
                for y in ((-.5, .5) if z < 1.3 else (-1.0, 0, 1.0) if z < 2 else (-1.5, -.75, 0, .75, 1.5)):
                    x = math.sqrt(G*G-y*y)-(.0 if z < 2 else .08+(z-bc.y-.9)*.06); t.rod((x-.3, y, z), (x+.05, y, z), .2, 'carb', 6)
        if k == 'C': t.hull([(x, y, z) for y in (-.5, .5) for x, z in ((G-.5, bc.y+.9), (G-.05, bc.y+1.1), (G-.9, T), (G-1.7, T))], 'mine', .1)
        bmesh.ops.transform(t.bm, matrix=Mx.Rotation(i*120*D2R, 4, 'Z') @ Mx.Translation((0, OFFS*.6, 0)), verts=t.bm.verts); b.add(t.bm)
        t = B(); jr = dict(A=3.3, B=3.5, C=3.15)[k]; jz = dict(A=top-.9, B=top-.7, C=bc.y-.2)[k]      # jet between two cones
        t.rod((jr-.5, 0, T), (jr, 0, jz+.5), .78 if k != 'C' else .5, 'gun' if k != 'C' else 'steel', 12); t.lathe([(jz+.7, .8 if k != 'C' else .62, 'steel_e'), (jz+.25, .8 if k != 'C' else .62, 'copper_e'), (jz, .6 if k != 'C' else .45, 'dark'), (jz+.02, .25, 'black'), (jz+.3, .2, 'black')], 'steel', 12, (jr, 0, 0), 'z')
        bmesh.ops.transform(t.bm, matrix=Mx.Rotation((i*120+60)*D2R, 4, 'Z'), verts=t.bm.verts); b.add(t.bm)
    R_b = dict(A=3.9, B=4.5, C=3.2)[k]; zb = top-.55
    b.lathe([(zb, 1.2, 'gun'), (zb, R_b-.9, 'gun'), (zb+.35, R_b-.25, 'steel_e'), (T-.15, R_b, 'steel'), (T+.2, R_b, 'steel_e'), (T+.4, R_b-.2, 'dark'), (T+.75, R_b*.72, 'steel_e'), (T+.9, R_b*.62, 'dark')], 'dark', 24 if k != 'A' else 12, ax='z')
    z = T+.85; P = [(z, 1.9, 'steel')]      # the threaded stub
    for q in range(3): P += [(z+.12+q*.3, 2.0-q*.06, 'gun'), (z+.27+q*.3, 1.75-q*.06, 'steel_e')]
    b.lathe(P+[(z+1.05, 1.7, 'steel_e')], 'steel', 20, ax='z'); o['H'] = z+1.05; return b


FN = {f'{k}_b': (lambda k: lambda: body(k))(k) for k in LOOK}; FN.update({f'{k}_c{i}': (lambda k, i: lambda: cone(k, i))(k, i) for k in LOOK for i in range(3)})
FN['D_far'] = lambda: cone('D', 0, False)      # one cone without studs, for a drill far away


def round_(me):      # the buttons are round: no crisp edges within them
    E = {}
    for p in me.polygons:
        for e in p.edge_keys: E.setdefault(e, []).append(p.material_index == MI['carb'])
    at = me.attributes.get('sharp_edge')
    for e in me.edges:
        q = E[tuple(sorted(e.vertices))]
        if at and len(q) > 1 and all(q): at.data[e.index].value = False
    return me


if 'bake' in opt:      # the pick, one object a part, for tricone_bake.py
    LAMP = 'hot'; GLOW = ('hot',); ITEMS = ['D_b', 'D_c0', 'D_c1', 'D_c2', 'D_far']
    for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
else: CON['tri'] = lambda: None; INFO['tri'] = {}; RIG['tri'] = lambda a, b, t: None
