"""How the other players look in co-op, three looks for the picker. Uses the helpers of drone.py and spotter.py.
Decimetres, x right, y forward, z up, standing on 0; about 1.9 m tall, as the players' eyes are at 1.7 m.
[gospel] the player's anatomy stays ambiguous: whatever is inside is never seen, and nothing hints at legs, arms, hands or a face. [gospel] player tech is mechanical and nothing floats: the Zapper hangs on its cable arm as in first person, the backpack is clamped on.
[slop] the three looks themselves. 'mate' is the player's own colour (the dot beside the name); every look carries it where it shows from all sides."""
_s = open(os.path.join(ROOT, 'equipment/scripts/spotter.py'), encoding='utf-8').read(); exec(compile(_s.split('# ---------- A: tri-copter')[0], 'spotter_head', 'exec'), globals())
MATE = opt.get('mate', '#6ab0ff')
M['mate'] = wear('mate', MATE, chip=.6); M['mate_e'] = wear('mate_e', MATE, steel='#b9bdbe', chip=.48); M['matel'] = plain('cool_mate', MATE, 0, .4, 3); M['bone'] = wear('bone', '#a39a86', chip=.6, rough=.6); M['bone_e'] = wear('bone_e', '#a39a86', steel='#b9bdbe', chip=.46)
M['visor'] = plain('visor', '#05080b', .3, .08)


def cloth_mat(n, c, s=1.):       # heavy woven cloth: a weave in the bump, dust and fading in the colour
    m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links.new; b = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord').outputs['Object']; cl = lin(c)
    q = N.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = 1.1; q.inputs['Detail'].default_value = 7; q.inputs['Roughness'].default_value = .65; L(tc, q.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); L(q.outputs[0], r.inputs[0])
    r.color_ramp.elements[0].position = .32; r.color_ramp.elements[0].color = (*[v*.5 for v in cl], 1); r.color_ramp.elements[1].position = .7; r.color_ramp.elements[1].color = (*[min(1, v*1.35) for v in cl], 1); L(r.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .93; b.inputs['Sheen Weight'].default_value = .25; nr = None
    for ax in ('X', 'Z'):
        w = N.new('ShaderNodeTexWave'); w.bands_direction = ax; w.inputs['Scale'].default_value = 9*s; w.inputs['Distortion'].default_value = 1.2; L(tc, w.inputs['Vector']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .01; L(w.outputs[1], bp.inputs['Height'])
        if nr: L(nr, bp.inputs['Normal'])
        nr = bp.outputs[0]
    L(nr, b.inputs['Normal']); return m


M['cloth'] = cloth_mat('cloth', '#6d6250'); M['cloth2'] = cloth_mat('cloth2', '#4a4a44'); M['clothm'] = cloth_mat('clothm', MATE)
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


# ---------- what all three carry ----------
def along(b, t, p, d): bmesh.ops.transform(t.bm, matrix=Mx.Translation(p) @ V(d).to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); return b.add(t.bm)


def zap_(b, root, out, head=(5.6, 6.6, 11.6)):      # the Zapper on its cable arm: armoured rings on a dark core, from a socket on the shell to the tool. root: where it leaves the shell, out: which way
    h = V(head); r0 = V(root); o = V(out).normalized(); P = sp_curve(r0, r0+o*4.2, h+V((.3, -6.6, -2.2)), h+V((0, -2.3, 0)), 60); sp_tube(b, P, .38, 'black', 14); L = 0; nx = .35
    for i in range(1, len(P)):
        L += (P[i]-P[i-1]).length
        if L >= nx: k = int(nx/.62); nx += .62; t = B(); t.lathe([(-.27, .42, 'gun'), (-.2, .6, 'steel_e'), (.08, .66, 'steel' if k % 4 else 'mate'), (.16, .5, 'steel_e'), (.27, .42, 'gun')], ax='z', seg=20); along(b, t, P[i], P[i]-P[i-1])
    t = B(); t.lathe([(-.5, 1.35, 'gun'), (-.1, 1.5, 'steel_e'), (.35, 1.4, 'steel'), (.6, 1.0, 'steel_e'), (.7, .75, 'copper_e'), (1.0, .7, 'gun')], ax='z', seg=32); t.bolts([(1.2*C_(a), 1.2*S1(a), .42) for a in (k*math.tau/8 for k in range(8))], (0, 0, 1), .11, .1); along(b, t, r0, o)
    t = B(); t.lathe([(-2.5, .5, 'gun'), (-2.3, .75, 'steel_e'), (-1.9, .82, 'dark'), (-1.6, .62, 'gun'), (-1.3, 1.15, 'steel_e'), (-.5, 1.3, 'steel'), (-.4, 1.05, 'copper'), (-.1, 1.05, 'copper_e'), (0, 1.35, 'steel_e'), (.4, 1.35, 'gun'), (.5, .85, 'black'), (1.1, .5, 'steel_e'), (1.6, .3, 'matel'), (1.7, .02, 'matel')], ax='y', seg=36)
    for k in range(4):       # four plates on hinged arms, half closed, as in the game's hand
        a = k*90+45; q = B(); q.hull([(x*w, y, z) for x in (-1, 1) for w, y, z in ((.62, .1, 1.25), (.75, 1.1, 2.05), (.6, 2.5, 1.95), (.3, 3.1, 1.25), (.5, .1, 1.6), (.6, 1.1, 2.4), (.5, 2.4, 2.25), (.25, 3.15, 1.45))], 'dark', .07, 'gun', ins=.12, dep=-.05, minA=.5); q.box(-.2, .2, -.4, .4, 1.1, 1.75, 'steel', .05); q.rod((-.5, .1, 1.5), (.5, .1, 1.5), .16, 'steel_e', 12); q.rod((0, -.7, 1.35), (0, .9, 2.1), .11, 'copper_e', 12); sp_put(t, q, a=a, ax='Y')
    t.box(-.55, .55, -1.1, -.6, 1.2, 1.42, 'mate', .04); sp_put(b, t, h); return b


def pack_(b, y, z, w=2.5, h=5.6, d=2.3):      # the backpack: a steel cabinet with two doors, clamped on, its carrying bar on top
    b.hull([(s*x, y-q, k) for s in (-1, 1) for x, q, k in ((w, 0, z), (w, d-.4, z), (w-.4, d, z+.3), (w, 0, z+h), (w, d-.6, z+h), (w-.4, d, z+h-.6))], 'dark', .13)
    for s in (-1, 1):
        b.hull([(s*x, y-q, k) for x in (.12, w-.35) for k in (z+.6, z+h-.9) for q in (d-.2, d+.16)], 'steel', .1, 'gun', ins=.3, dep=-.07, minA=2); b.box(*sorted((s*.35, s*.62)), y-d-.42, y-d-.1, z+2.1, z+3.4, 'copper', .05)
        b.hull([(s*x, y-q, k) for x in (w-.05, w+.32) for q in (.35, 1.1) for k in (z+.5, z+h-.6)], 'steel', .08); b.rod((s*(w-.7), y-1.1, z+h-.2), (s*(w-.7), y-1.1, z+h+.85), .17, 'steel_e', 14)
    b.rod((-w+.45, y-1.1, z+h+.85), (w-.45, y-1.1, z+h+.85), .24, 'mate', 18); return b


def plates(b, n, z0, r0, z1, r1, m, a0=0, th=.3, over=1.14, skip=(), bev=.09, p=None, hem=.0):      # a tier of flat plates round the axis, each a little over the next
    for k in range(n):
        if k in skip: continue
        a = math.pi/n*over; g = .1 if k % 2 else 0; t = B()
        t.hull([(s*(r+q+g)*math.tan(a*w), (r+q+g), z) for s in (-1, 1) for r, z, w in ((r0, z0+(hem if k % 2 else 0), 1), (r1, z1, .97)) for q in (0, -th)], m, bev, p, ins=.28, dep=-.06, minA=2.2); t.bolts([(s*(r1+g)*math.tan(a)*.6, r1+g+(r0-r1)*.1, z1-(z1-z0)*.1) for s in (-1, 1)], (0, 1, .1), .12, .08); sp_put(b, t, a=a0+k*360/n)
    return b


# ---------- A: the Carapace, a fan of overlapping armour bands on two side hinges, shut down to the ground like an armadillo; no top, no front that could be a head ----------
def band(b, f0, f1, W, Ry, Rz, zc, m, th=.32, n=40, lip=None, x=.62, y0=0, flare=.0):      # one band of the shell between two fan angles (degrees, 0 = ahead, 90 = up)
    for (g0, g1, q, mm, T) in [(f0, f1, 0, m, th)]+([(f0-.6, f0+2.6, .16, lip, .5), (f1-1.6, f1+.4, .1, 'steel_e', .4)] if lip else []):
        t = bmesh.new(); S = []
        for r in (q, q-T):
            G = []
            for j in range(9):
                f = (g0+(g1-g0)*j/8)*D2R; row = []
                for i in range(n+1):
                    a = .05+(math.pi-.1)*i/n; e = S1(a)**x; k = 1-flare*j/8; row.append(t.verts.new((-(W+r)*C_(a)*(1 if abs(C_(a)) < .98 else 1), y0+(Ry*k+r)*C_(f)*e, zc+(Rz*k+r)*S1(f)*e)))
                G.append(row)
            S.append(G)
        J, I = range(8), range(n)
        for G in S:
            for j in J:
                for i in I: t.faces.new((G[j][i], G[j][i+1], G[j+1][i+1], G[j+1][i])).material_index = MI[mm]
        for j in (0, -1):
            for i in I: t.faces.new((S[0][j][i], S[0][j][i+1], S[1][j][i+1], S[1][j][i])).material_index = MI['steel_e']
        for i in (0, -1):
            for j in J: t.faces.new((S[0][j][i], S[0][j+1][i], S[1][j+1][i], S[1][j][i])).material_index = MI['steel_e']
        bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t)
    return b


def mate_a():
    b = B(); zc = 4.6; W = 4.1
    band(b, 2, 178, W-.75, 4.6, 12.2, zc, 'black', th=.2)                     # the dark inside
    b.lathe([(.5, 3.6, 'black'), (5.2, 3.6, 'black')], ax='z', seg=40)
    A_ = [(-6, 25, 0, 'steel', 'steel_e'), (20, 47, .3, 'dark', 'mate'), (57, 82, .15, 'bone', 'steel_e'), (77, 102, .45, 'dark', 'steel_e'), (97, 123, .15, 'bone', 'mate'), (118, 150, -.12, 'dark', 'steel_e'), (146, 184, -.4, 'steel', 'steel_e')]
    for f0, f1, q, m, lip in A_: band(b, f0, f1, W+q*.5, 5.7+q, 13.4+q, zc, m, lip=lip, flare=.03)
    band(b, 46, 58, W-.35, 5.0, 12.7, zc, 'visor', th=.15)                   # the gap: dark glass right across, three lamps of different size behind a rail
    f = 52*D2R
    for x, r, m in ((-1.9, .42, 'matel'), (-.75, .26, 'matel'), (1.7, .6, 'visor')):
        e = S1(math.acos(max(-1, min(1, -x/W))))**.62; c = V((x, 5.1*C_(f)*e, zc+12.8*S1(f)*e)); t = B(); t.lathe([(-.3, r*1.2, 'gun'), (.3, r*1.2, 'steel_e'), (.4, r*1.05, 'steel_e'), (.42, r*.85, m), (.36, .02, m)], ax='z', seg=32); along(b, t, c, (0, C_(f)*1.6, S1(f)*.9))
    # bolts along the bands
    for f0, f1, q, m, lip in A_:
        for i in range(5, 36, 5):
            a = .05+(math.pi-.1)*i/40; e = S1(a)**.62; f = (f1-4.5)*D2R; k = 1-.03*.85; c = V((-(W+q*.5)*C_(a), (5.7+q)*k*C_(f)*e, zc+(13.4+q)*k*S1(f)*e)); d = V((c.x*.35/W, C_(f)*e/5.7, S1(f)*e/13.4*1.0)); t = B(); t.lathe([(-.08, .17, 'steel_e'), (.1, .17, 'steel_e'), (.17, .08, 'steel_e')], ax='z', seg=14); along(b, t, c, d)
    # the skirt under it, two rows of small plates round an oval
    t = B(); plates(t, 14, .2, 4.75, 3.2, 4.45, 'dark', 0, hem=.25, p='gun'); plates(t, 14, 2.7, 4.85, 5.4, 4.3, 'steel', 12.86); bmesh.ops.transform(t.bm, matrix=Mx.Scale(1.14, 4, (0, 1, 0)) @ Mx.Scale(.93, 4, (1, 0, 0)), verts=t.bm.verts); b.add(t.bm)
    for s in (-1, 1):       # the hinges, the axle all bands turn on
        t = B(); t.lathe([(0, 1.9, 'gun'), (.5, 1.9, 'steel_e'), (.75, 1.65, 'steel'), (.85, 1.3, 'mate'), (1.05, 1.2, 'mate_e'), (1.1, .7, 'copper'), (1.3, .6, 'copper_e'), (1.35, .1, 'steel_e')], ax='z', seg=48); t.bolts([(1.5*C_(a), 1.5*S1(a), .78) for a in (k*math.tau/8 for k in range(8))], (0, 0, 1), .13, .12); along(b, t, (s*(W-.05), 0, zc+.3), (s, 0, 0))
    pack_(b, -4.55, 5.6, 2.3, 5.4, 2.0); b.box(-1.5, 1.5, -5.0, -3.6, 6.6, 7.6, 'gun', .08); b.box(-1.5, 1.5, -5.0, -3.2, 9.2, 10.2, 'gun', .08); return zap_(b, (3.95, 1.3, 9.4), (1, .2, .25))


# ---------- B: the Diver, a riveted pressure bell on a ring of rollers, one round window ----------
def mate_b():
    b = B(); b.lathe([(1.7, 3.4, 'gun'), (2.0, 4.2, 'steel_e'), (2.6, 4.45, 'dark'), (3.3, 4.45, 'dark_e'), (3.5, 4.0, 'gun')], ax='z', seg=56)
    for k in range(6):       # double rollers under short guards, all the way round: it goes any way
        t = B(); t.box(-.9, .9, 3.3, 5.0, 2.05, 2.75, 'steel', .1); t.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.95, 3.9, 2.2), (.95, 5.25, 1.9), (.95, 5.45, 1.2), (.8, 4.3, 2.95), (.8, 5.2, 2.6), (.95, 5.1, 1.2))], 'mate', .08)
        for s in (-1, 1): t.lathe([(s*.08, .5, 'gun'), (s*.14, .92, 'black'), (s*.3, 1.05, 'black'), (s*.5, 1.05, 'black'), (s*.66, .92, 'black'), (s*.7, .55, 'steel_e'), (s*.78, .3, 'copper_e')], ax='x', c=(0, 4.45, 1.06), seg=36)
        t.box(-.09, .09, 3.6, 4.8, .9, 2.3, 'steel', .03); sp_put(b, t, a=k*60+30)
    pr = [(3.4, 3.6, 'gun'), (3.6, 3.95, 'steel_e'), (4.1, 4.15, 'steel'), (4.4, 4.05, 'steel_e'), (4.5, 3.85, 'bone'), (7.0, 3.95, 'bone')]
    for i in range(13): a = i/12*math.pi/2; pr.append((11.6+4.1*S1(a), max(3.95*C_(a)**.85, .9) if i < 12 else .9, 'bone'))
    b.lathe(pr, ax='z', seg=72)
    for z, r in ((7.1, 3.95), (11.3, 3.98)):
        ring(b, [(z-.3, r-.4, 'gun'), (z-.3, r+.16, 'steel_e'), (z-.22, r+.24, 'steel'), (z+.22, r+.24, 'steel_e'), (z+.3, r+.16, 'steel_e'), (z+.3, r-.4, 'gun')], 72); b.bolts([((r+.2)*C_(a), (r+.2)*S1(a), z) for a in (k*math.tau/28 for k in range(28))][0:0])
        for k in range(28): t = B(); t.lathe([(-.05, .15, 'steel_e'), (.08, .15, 'steel_e'), (.15, .06, 'steel_e')], ax='y', seg=12, c=(0, r+.24, z)); sp_put(b, t, a=k*360/28+4)
    ring(b, [(7.75, 3.8, 'gun'), (7.75, 4.08, 'mate_e'), (8.55, 4.08, 'mate_e'), (8.55, 3.8, 'gun')], 72)
    for k in range(4):       # straps over the dome
        t = B(); P = [(4.12*C_(a)**.85+.02, 11.6+4.16*S1(a)) for a in (i/10*1.32 for i in range(11))]
        for (r0, z0), (r1, z1) in zip(P, P[1:]): t.hull([(s*.34, r+q, z) for s in (-1, 1) for r, z in ((r0, z0), (r1, z1)) for q in (-.12, .1)], 'steel', .03)
        sp_put(b, t, a=k*90+45)
    b.lathe([(15.4, 1.6, 'gun'), (15.6, 1.75, 'steel_e'), (16.0, 1.75, 'steel'), (16.2, 1.45, 'steel_e'), (16.3, .5, 'copper'), (16.7, .4, 'copper_e'), (16.8, .1, 'copper_e')], ax='z', seg=48)
    ring(b, [(16.75, 1.05, 'mate'), (16.65, 1.2, 'mate'), (16.75, 1.35, 'mate_e'), (16.95, 1.35, 'mate_e'), (17.05, 1.2, 'mate'), (16.95, 1.05, 'mate')], 40)
    for k in range(3): a = (90+k*120)*D2R; b.rod((0, 0, 16.7), (1.2*C_(a), 1.2*S1(a), 16.85), .13, 'steel_e', 12)
    # the window: a thick collar, deep dark glass, a grille of two bars
    W = B(); W.lathe([(2.4, 2.5, 'gun'), (4.0, 2.5, 'steel_e'), (4.2, 2.62, 'steel'), (4.55, 2.62, 'steel_e'), (4.7, 2.4, 'copper'), (4.95, 2.25, 'copper_e'), (5.0, 1.9, 'gun'), (4.55, 1.8, 'visor'), (4.75, 1.2, 'visor'), (4.86, .02, 'visor')], ax='y', seg=64)
    for k in range(8): a = (k+.5)*math.tau/8; W.lathe([(4.5, .2, 'steel_e'), (4.75, .2, 'steel_e'), (4.85, .08, 'steel_e')], ax='y', seg=12, c=(2.5*C_(a), 0, 2.5*S1(a)))
    for x in (-.65, .65): W.rod((x, 5.05, -2.0), (x, 5.05, 2.0), .13, 'steel_e', 14)
    sp_put(b, W, (0, -.35, 11.1), 9, 'X')
    for s in (-1, 1):       # a small port and a lamp on either side
        t = B(); t.lathe([(3.2, 1.15, 'gun'), (4.1, 1.15, 'steel_e'), (4.35, 1.05, 'steel'), (4.4, .75, 'visor'), (4.5, .02, 'visor')], ax='y', seg=36); sp_put(b, t, (0, 0, 10.2 if s < 0 else 13.0), s*-78 if s < 0 else -62)
    t = B(); t.lathe([(3.4, .55, 'gun'), (4.6, .55, 'steel_e'), (4.7, .8, 'steel'), (5.3, .85, 'steel_e'), (5.32, .66, 'matel'), (5.2, .02, 'matel')], ax='y', seg=32); sp_put(b, t, (0, -.5, 14.1), 34)
    sp_tube(b, sp_curve((-3.9, -1.2, 4.6), (-5.0, -1.4, 6), (-5.0, -1.4, 9), (-3.7, -1.2, 11.9), 26), .24, 'copper', 14); sp_tube(b, sp_curve((-3.6, -1.9, 4.6), (-4.7, -2.4, 6), (-4.7, -2.4, 9), (-3.4, -1.9, 11.9), 26), .18, 'black', 14)
    pack_(b, -3.75, 4.9, 2.4, 5.2, 2.0); return zap_(b, (3.95, .6, 9.4), (1, .1, .2))


# ---------- C: the Wanderer, heavy layered cloth under a tall load, lenses in the dark of a hood ----------
def cloak(b, Z, R, m, folds=9, amp=.35, a0=0, a1=360, seed=1, hem=.0, off=(0, 0), th=.16, nz=26, na=220, lean=None):
    """Hanging cloth between two angles: R(u) = radius from the hem (u = 0) to the top, folds grow toward the hem and wander a little. m: a material, or which one at a height u."""
    rnd = random.Random(seed); ph = [rnd.uniform(0, math.tau) for _ in range(6)]; full = a1-a0 >= 359.9; t = bmesh.new(); S = []
    for side in (0, 1):
        G = []
        for i in range(nz+1):
            u = i/nz; row = []
            for j in range(na if full else na+1):
                w = j/na; a = (a0+(a1-a0)*w)*D2R; k = (1-u)**1.15; q = a*folds+ph[0]+.55*S1(a*2+ph[1])+.9*u*S1(a*3+ph[4]); f = S1(q); f = math.copysign(abs(f)**.8, f)
                r = R(u)+amp*k*(f+.35*S1(a*(folds*2+1)+ph[2]))+.1*S1(a*3+ph[3])*k-side*th; z = Z[0]+(Z[1]-Z[0])*u+hem*k*(S1(a*4+ph[5])+.5*S1(a*11+ph[2])); x, y = r*S1(a)+off[0]*u, r*C_(a)+off[1]*u
                if lean: x, y, z = lean(x, y, z, u)
                row.append(t.verts.new((x, y, max(z, .03+side*.02))))
            G.append(row)
        S.append(G)
    n = len(S[0][0]); J = range(n if full else n-1)
    for G in S:
        for i, (A, B_) in enumerate(zip(G, G[1:])):
            for j in J: t.faces.new((A[j], A[(j+1) % n], B_[(j+1) % n], B_[j])).material_index = MI[m((i+.5)/nz) if callable(m) else m]
    m = m(0) if callable(m) else m
    for i in (0, -1):
        for j in J: t.faces.new((S[0][i][j], S[0][i][(j+1) % n], S[1][i][(j+1) % n], S[1][i][j])).material_index = MI[m]
    if not full:
        for j in (0, -1):
            for A, B_, C, D in zip(S[0], S[0][1:], S[1], S[1][1:]): t.faces.new((A[j], B_[j], D[j], C[j])).material_index = MI[m]
    bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(t)


def mate_c():
    b = B(); b.lathe([(.3, 3.4, 'black'), (6, 3.0, 'black'), (12, 2.2, 'black'), (13.6, 1.5, 'black')], ax='z', seg=40)
    cloak(b, (.12, 11.5), lambda u: 4.9-2.5*u**.8, 'cloth2', 11, .5, seed=3, hem=.12); cloak(b, (3.4, 12.6), lambda u: 4.75-2.75*u**1.15, 'cloth', 9, .42, 14, 346, seed=8, hem=.5)
    cloak(b, (8.05, 13.8), lambda u: 4.45-2.95*u**1.3, 'clothm', 7, .26, 22, 338, seed=5, hem=.3, off=(0, .1), th=.14); cloak(b, (9.0, 14.1), lambda u: 4.75-2.95*u**1.3, 'cloth', 7, .26, 20, 340, seed=5, hem=.3, off=(0, .1), th=.2)
    # the hood: cloth over a steel hoop, open in front
    t = B(); cloak(t, (0, 4.7), lambda u: 2.35*math.sqrt(max(1-(max(u-.32, 0)/.68)**2, .004))+.12*(1-u), 'cloth', 7, .14, 47, 313, seed=21, hem=.0, th=.22, nz=30, lean=lambda x, y, z, u: (x*.92, y*1.12+(.9*u if y > -9 else 0), z)); sp_put(b, t, (0, .1, 13.2))
    b.lathe([(13.2, 1.7, 'black'), (15.4, 1.7, 'black'), (16.4, 1.1, 'black'), (16.7, .1, 'black')], ax='z', seg=40, c=(0, .1, 0))
    # in its dark no face: a round turret of lenses, like those of an old film camera, standing off the middle
    F = B(); F.lathe([(.6, .9, 'gun'), (1.35, 1.35, 'steel_e'), (1.6, 1.42, 'dark'), (1.95, 1.42, 'steel_e'), (2.05, 1.2, 'gun'), (2.1, .3, 'copper_e'), (2.3, .22, 'copper_e')], ax='y', seg=48)
    for a, r, L, m in ((100, .56, 2.95, 'visor'), (215, .4, 2.6, 'visor'), (310, .3, 2.45, 'eye'), (20, .22, 2.35, 'visor')): F.lathe([(1.9, r*1.1, 'gun'), (L-.25, r*1.1, 'steel_e'), (L-.2, r*1.25, 'steel'), (L, r*1.25, 'steel_e'), (L+.02, r, 'black'), (L-.15, r*.9, m), (L-.06, .02, m)], ax='y', seg=32, c=(.78*C_(a*D2R), 0, .78*S1(a*D2R)))
    sp_tube(F, sp_curve((-.9, 1.5, -.9), (-1.2, 2.3, -1.8), (-1.5, 1.8, -2.8), (-1.5, .8, -3.6), 20), .2, 'black', 14); sp_put(b, F, (.12, .25, 15.2))
    # clasp and straps
    t = B(); t.lathe([(3.0, .95, 'gun'), (3.25, .95, 'steel_e'), (3.4, .7, 'mate'), (3.5, .3, 'copper_e'), (3.52, .02, 'copper_e')], ax='y', seg=36); sp_put(b, t, (0, .15, 11.6), 12, 'X')
    # the load: a carrying frame that stands higher than the hood, the backpack in its middle, a roll, a crate, a lamp on a hook
    for s in (-1, 1):
        sp_tube(b, sp_curve((s*2.3, -3.3, 4.6), (s*2.4, -3.7, 9), (s*2.4, -3.6, 15), (s*2.0, -2.5, 19.2), 30), .2, 'steel_e', 14)
        sp_tube(b, [(s*2.36, -3.6, 12.6), (s*2.3, -2.6, 13.6), (s*2.1, -1.2, 13.75), (s*1.9, .8, 13.1), (s*1.3, 2.6, 11.9), (s*.7, 3.4, 11.6)], .2, 'cloth2', 10)
    for z, y in ((5.2, -3.4), (12.4, -3.65), (15.6, -3.4), (19.1, -2.55)): b.rod((-2.3, y, z), (2.3, y, z), .17, 'steel_e', 14)
    pack_(b, -3.75, 5.6, 2.3, 5.6, 2.0)
    b.lathe([(-3.2, .5, 'cloth2'), (-3.15, 1.0, 'cloth2'), (-1.7, 1.12, 'cloth2'), (-1.65, 1.18, 'mate'), (-1.3, 1.18, 'mate'), (-1.25, 1.12, 'cloth2'), (1.25, 1.12, 'cloth2'), (1.3, 1.18, 'mate'), (1.65, 1.18, 'mate'), (1.7, 1.12, 'cloth2'), (3.15, 1.0, 'cloth2'), (3.2, .5, 'cloth2')], ax='x', c=(0, -4.55, 13.75), seg=40)
    b.box(-1.9, 1.5, -5.0, -3.1, 15.8, 18.3, 'dark', .14, 'gun', ins=.3); b.box(-1.95, 1.55, -5.05, -3.05, 16.8, 17.2, 'steel', .05)
    sp_tube(b, sp_curve((2.05, -2.5, 19.1), (2.2, -1.2, 20.2), (3.3, -.6, 20.2), (3.4, -.4, 18.9), 20), .13, 'steel_e', 12)      # the lamp hangs on its hook
    b.lathe([(18.95, .12, 'steel_e'), (18.7, .16, 'steel_e'), (18.6, .55, 'steel'), (18.35, .7, 'steel_e'), (18.3, .5, 'matel'), (17.4, .5, 'matel'), (17.35, .7, 'steel_e'), (17.1, .6, 'steel')], ax='z', c=(3.4, -.4, 0), seg=32)
    for k in range(4): a = (k+.5)*math.pi/2; b.rod((3.4+.6*C_(a), -.4+.6*S1(a), 17.3), (3.4+.6*C_(a), -.4+.6*S1(a), 18.45), .07, 'steel_e', 10)
    return zap_(b, (3.4, 1.4, 9.6), (1, .35, .1))


LOOKS = opt.get('looks', 'A,B,C').split(','); ITEMS = ['mate'+q for q in LOOKS]
for i_ in ITEMS: CON[i_] = (lambda f: lambda: shade(part('m', f())))(globals()['mate_'+i_[-1].lower()]); RIG[i_] = lambda a, b, t: None
