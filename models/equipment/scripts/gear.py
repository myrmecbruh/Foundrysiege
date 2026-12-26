"""The other five pieces of player equipment, three looks each for the picker: drill (Drill head), stride (Stride drive), prosp (Prospector), shield (Shield plates), lift (Lift pack). Uses the helpers of spotter.py and drone.py.
Units as drawn: x right, y forward, z up, every piece stands on 0. Player tech is mechanical: nothing floats. None of them hints at the wearer's anatomy: they are machines with a clamp plate at the back, never boots, gloves or a breastplate."""
_s = open(os.path.join(ROOT, 'equipment/scripts/spotter.py'), encoding='utf-8').read(); exec(compile(_s.split('# ---------- A: tri-copter')[0], 'spotter_head', 'exec'), globals())
M['dial'] = plain('dial', '#d9c9a0', 0, .5, .25); ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


# ---------- helpers ----------
def g_sec(b, prof, a0, a1, c=(0, 0, 0), n=None):      # part of a turned ring between two angles (degrees): curved plates with real thickness
    n = n or max(6, int(abs(a1-a0)/4)); t = bmesh.new(); R = []
    for i in range(n+1): q = (a0+(a1-a0)*i/n)*D2R; R.append([t.verts.new(V(c)+V((r*C_(q), r*S1(q), z))) for z, r, _ in prof])
    for A, B_ in zip(R, R[1:]):
        for j in range(len(prof)): k = (j+1) % len(prof); t.faces.new((A[j], A[k], B_[k], B_[j])).material_index = MI[prof[j][2]]
    for e in (R[0], R[-1]): t.faces.new(e).material_index = MI['steel_e']
    bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(t)


def g_coil(b, R, r, z0, z1, turns, m='steel_e', c=(0, 0), flat=True):      # a spring, its last turn at either end closes flat
    n = int(turns*30); P = []
    for i in range(n+1):
        t = i/n; w = t*turns; h = min(max((w-.8)/(turns-1.6), 0), 1) if flat else t; P.append((c[0]+R*C_(w*math.tau), c[1]+R*S1(w*math.tau), z0+r+(z1-z0-2*r)*h))
    return sp_tube(b, P, r, m, 12)


def g_teeth(b, R, n, z0, z1, h, w, m='steel_e', tip=.6, c=(0, 0, 0), a0=0):      # teeth standing out of a rim
    for k in range(n): t = B(); t.hull([(s*x, y, z) for s in (-1, 1) for x, y in ((w/2, R-.1), (w/2*tip, R+h)) for z in (z0, z1)], m, .03); sp_put(b, t, c, a0+k*360/n)
    return b


def g_screw(b, z0, z1, R, lobes, turns, m='steel', me_='steel_e', deep=.32, n=120, k=90):      # a fluted bit: R(t) is its radius, the lands end in a crisp edge
    t = bmesh.new(); G = []
    for i in range(k+1):
        u = i/k; r = R(u); G.append([])
        for j in range(n):
            q = j/n; p = (q*lobes) % 1; f = 1 if p < .34 else 1-deep*(math.sin(math.pi*((p-.34)/.66)**.7) if p < .999 else 0); a = q*math.tau+u*turns*math.tau; G[-1].append(t.verts.new((r*f*C_(a), r*f*S1(a), z0+(z1-z0)*u)))
    for A, B_ in zip(G, G[1:]):
        for j in range(n): t.faces.new((A[j], A[(j+1) % n], B_[(j+1) % n], B_[j])).material_index = MI[me_ if ((j+.5)/n*lobes) % 1 < .34 else m]
    t.faces.new(G[0]).material_index = MI[m]; t.faces.new(G[-1]).material_index = MI[me_]; bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(t)


def g_sym(b, P, m='steel', bev=.12, p=None, **k): return b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in P], m, bev, p, **k)


def g_pair(b, P, m='steel', bev=.1, p=None, **k):      # the same block on both sides
    for s in (-1, 1): b.hull([(s*x, y, z) for x, y, z in P], m, bev, p, **k)
    return b


def g_bolts(b, R, n, z, r=.13, a0=0, c=(0, 0)): return b.bolts([(c[0]+R*C_((a0+k*360/n)*D2R), c[1]+R*S1((a0+k*360/n)*D2R), z) for k in range(n)], (0, 0, 1), r, .12)


def g_back(b, z0, z1, y, W=1.7, T=.5):      # the clamp plate every worn piece hangs by: a slab with two hooked jaws
    g_sym(b, [(W*.8, y, z0), (W, y, z0+.5), (W, y, z1-.5), (W*.8, y, z1), (W*.8, y+T, z0), (W, y+T, z0+.5), (W, y+T, z1-.5), (W*.8, y+T, z1)], 'gun', .1)
    for z in (z0+(z1-z0)*.24, z0+(z1-z0)*.76):
        g_pair(b, [(W*.45, y+.1, z-.38), (W*.45, y+.1, z+.38), (W*.45, y-.75, z-.25), (W*.45, y-.75, z+.45), (W*.72, y+.1, z-.38), (W*.72, y+.1, z+.38), (W*.72, y-.75, z-.25), (W*.72, y-.75, z+.45)], 'steel', .08); b.rod((-W*.8, y-.45, z+.08), (W*.8, y-.45, z+.08), .17, 'copper_e', 16)
    return b


def g_collar(b, r=2.1):      # the drill's root: a bayonet flange, a grip ring in the family colour, a copper commutator
    b.lathe([(0, r*.86, 'gun'), (0, r*1.12, 'steel_e'), (.12, r*1.2, 'steel'), (.75, r*1.2, 'steel_e'), (.87, r*1.1, 'gun'), (1.05, r*1.0, 'mine'), (1.65, r*1.0, 'mine_e'), (1.78, r*.9, 'steel_e'), (1.8, r*.82, 'copper'), (2.15, r*.82, 'copper_e'), (2.2, r*.9, 'steel_e'), (2.6, r*.9, 'steel'), (2.75, r*.8, 'steel_e'), (2.75, .2, 'gun')], ax='z', seg=64)
    for k in range(3): t = B(); t.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.5, r*1.1, .0), (.5, r*1.1, 1.5), (.4, r*1.42, .1), (.4, r*1.42, .75), (.4, r*1.2, 1.7))], 'dark', .1); t.rod((-.55, r*1.3, .5), (.55, r*1.3, .5), .16, 'copper_e', 14); sp_put(b, t, a=k*120+60)
    for k in range(24): t = B(); t.box(-.05, .05, r*.8, r*.835, 1.82, 2.13, 'black', 0); sp_put(b, t, a=k*15)
    return b


# ---------- Drill head: fits the Zapper's mouth ----------
def drill_a():      # auger: one long fluted bit out of a splined chuck
    b = g_collar(B()); b.lathe([(2.7, 1.55, 'gun'), (3.0, 1.75, 'steel_e'), (3.7, 1.75, 'dark'), (3.95, 1.5, 'steel_e'), (4.0, 1.0, 'gun')], ax='z', seg=48); g_teeth(b, 1.7, 12, 3.05, 3.6, .22, .34, 'steel', .8)
    g_screw(b, 3.9, 9.6, lambda u: 1.5*(1-u)**.8+.10, 3, 1.25)
    for k in range(3): t = B(); t.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.16, 1.2, 4.05), (.16, 1.75, 4.2), (.1, 1.62, 5.0), (.1, 1.0, 4.95))], 'copper', .05); sp_put(b, t, a=k*120+15)
    return b


def drill_b():      # rock bit: three toothed cones on arms, rolling against each other
    b = g_collar(B()); b.lathe([(2.7, 1.8, 'gun'), (3.0, 2.0, 'steel_e'), (3.5, 2.0, 'dark'), (3.9, 1.6, 'dark_e'), (4.2, .9, 'gun')], ax='z', seg=48); b.lathe([(4.0, .5, 'steel_e'), (4.9, .4, 'copper'), (5.0, .22, 'black')], ax='z', seg=24)
    for k in range(3):
        t = B(); g_sym(t, [(.95, 1.0, 3.3), (1.05, 2.15, 3.3), (.8, 2.5, 4.2), (.7, 2.75, 5.8), (.55, 2.6, 6.5), (.55, 2.0, 6.5), (.7, 1.9, 4.8), (.8, 1.2, 4.2)], 'steel', .12, 'gun', ins=.2, dep=-.06, minA=1.4)
        c = B(); c.lathe([(-.35, .5, 'steel_e'), (-.1, 1.5, 'steel_e'), (.15, 1.62, 'steel'), (.5, 1.55, 'gun'), (.62, 1.32, 'steel_e'), (.95, 1.22, 'steel'), (1.08, .98, 'gun'), (1.45, .84, 'steel_e'), (1.6, .58, 'steel'), (1.95, .3, 'steel_e'), (2.0, .1, 'steel')], ax='z', seg=44)
        for R, z, n, h in ((1.52, .33, 15, .34), (1.18, .8, 12, .3), (.8, 1.27, 8, .26)): g_teeth(c, R, n, z-.17, z+.17, h, .34, 'copper_e' if h > .33 else 'steel_e', .35)
        sp_put(t, c, (0, 2.05, 5.7), 62, 'X'); t.rod((0, 2.0, 5.7), (0, 2.95, 5.2), .42, 'copper_e', 20); sp_put(b, t, a=k*120)
    return b


def drill_c():      # core cutter: a slotted crown with set teeth turns round a claw that breaks the core
    b = g_collar(B(), 2.2); ring(b, [(2.7, 1.55, 'gun'), (2.7, 2.15, 'steel_e'), (3.1, 2.4, 'steel'), (3.6, 2.4, 'steel_e'), (3.7, 2.25, 'dark'), (6.5, 2.25, 'dark_e'), (6.6, 2.4, 'steel_e'), (7.4, 2.4, 'steel'), (7.5, 2.3, 'steel_e'), (7.5, 1.85, 'steel_e'), (7.2, 1.75, 'black'), (2.9, 1.6, 'black')], 72)
    for k in range(6):
        t = B(); t.hull([(x+dx, y, z) for x, z in ((-.35, 3.95), (.5, 6.3)) for dx in (-.2, .2) for y in (2.1, 2.36)], 'steel', .05); sp_put(b, t, a=k*60)      # slanted ribs that carry the dust out
    for k in range(12): t = B(); t.hull([(x, y, z) for y in (1.8, 2.5) for x, z in ((-.42, 7.3), (.38, 7.3), (.38, 7.75), (.24, 8.15), (-.1, 7.75))], 'copper' if k % 2 else 'steel_e', .05); sp_put(b, t, a=k*30)
    b.lathe([(2.7, 1.0, 'gun'), (5.2, .9, 'steel_e'), (5.6, .6, 'copper_e'), (5.9, .3, 'steel')], ax='z', seg=32)
    for k in range(3): t = B(); [strut(t, p, q, .42, .36, 'steel', .06) for p, q in (((0, .55, 5.2), (0, 1.15, 6.3)), ((0, 1.15, 6.2), (0, .95, 7.4)), ((0, .95, 7.3), (0, .3, 8.6)))]; t.rod((-.3, 1.15, 6.25), (.3, 1.15, 6.25), .26, 'copper_e', 16); sp_put(b, t, a=k*120+30)
    return b


# ---------- Stride drive: runs faster. An engine on the back, no feet anywhere ----------
def stride_a():      # flywheel: a heavy spoked wheel in a yoke, two connecting rods drive the outlets
    b = B(); g_sym(b, [(2.4, -2.3, 0), (2.4, 1.6, 0), (2.6, -2.1, .7), (2.6, 1.4, .7), (2.0, -2.0, 1.1), (2.0, 1.2, 1.1)], 'dark', .16); g_back(b, .9, 6.6, -2.75, 1.6)
    g_pair(b, [(1.15, -2.3, .9), (1.15, 1.2, .9), (1.6, -2.3, .9), (1.6, 1.2, .9), (1.15, -2.3, 5.6), (1.6, -2.3, 5.6), (1.15, .55, 5.0), (1.6, .55, 5.0), (1.15, 1.0, 3.9), (1.6, 1.0, 3.9)], 'steel', .14, 'gun', ins=.3, dep=-.08, minA=3)
    c = (0, .9, 3.9); ring(b, [(-.75, 2.05, 'steel_e'), (-.75, 2.65, 'steel_e'), (-.6, 2.8, 'steel'), (-.25, 2.8, 'copper'), (.25, 2.8, 'steel'), (.6, 2.8, 'steel_e'), (.75, 2.65, 'steel_e'), (.75, 2.05, 'steel_e'), (.5, 1.9, 'dark'), (-.5, 1.9, 'dark')], 72, c, 'x'); b.rod((-2.1, .9, 3.9), (2.1, .9, 3.9), .36, 'steel_e', 24); b.rod((-.7, .9, 3.9), (.7, .9, 3.9), .75, 'dark_e', 32)
    for k in range(5): a = k*math.tau/5+.3; u = V((0, C_(a), S1(a))); w = V((0, -u.z, u.y)); b.hull([V(c)+u*r+w*s*h+V((x, 0, 0)) for r, h, X in ((.6, .42, .34), (2.0, .26, .26)) for s in (-1, 1) for x in (-X, X)], 'dark', .07)
    for s in (-1, 1):
        b.lathe([(s*1.6, .8, 'steel_e'), (s*1.75, .95, 'steel'), (s*2.0, .95, 'green'), (s*2.25, .85, 'green_e'), (s*2.3, .3, 'steel_e')][::s], ax='x', c=c); p = V((s*2.45, .9, 4.45)); q = V((s*2.45, -.1, 1.75)); b.rod((s*2.2, .9, 4.45), (s*2.7, .9, 4.45), .3, 'copper_e', 18); strut(b, p, q, .46, .22, 'steel_e', .05)
        b.rod((s*2.45, -.3, .95), (s*2.45, .0, 1.95), .42, 'steel', 22); b.lathe([(s*2.3, .62, 'gun'), (s*2.6, .78, 'steel_e'), (s*3.1, .78, 'dark'), (s*3.25, .6, 'copper_e'), (s*3.5, .5, 'steel_e'), (s*3.5, .3, 'black')][::s], ax='x', c=(0, 0, .95))
    g_pair(b, [(1.0, -2.3, 5.4), (1.75, -2.3, 5.4), (1.0, -2.3, 6.2), (1.65, -2.3, 6.2), (1.0, -1.0, 5.3), (1.75, -1.0, 5.3), (1.0, -1.5, 6.1), (1.65, -1.5, 6.1)], 'green', .1); return b


def stride_b():      # spring drive: two big coils pressed by a crosshead on guide rods, a small motor winds them
    b = B(); g_sym(b, [(3.0, -1.5, 0), (3.0, 1.5, 0), (3.2, -1.3, .5), (3.2, 1.3, .5), (3.0, -1.2, 1.0), (3.0, 1.2, 1.0)], 'dark', .16, 'steel', minA=4); g_back(b, .7, 6.9, -1.75, 1.3)
    for s in (-1, 1):
        x = s*1.85; b.lathe([(.9, 1.2, 'steel_e'), (1.2, 1.35, 'steel'), (1.45, 1.2, 'steel_e'), (1.45, .3, 'gun')], ax='z', c=(x, 0, 0)); g_coil(b, .98, .19, 1.4, 5.1, 6.2, 'steel_e', (x, 0)); b.rod((x, 0, 1), (x, 0, 7.4), .4, 'copper_e', 24); b.lathe([(5.05, .3, 'gun'), (5.05, 1.2, 'steel_e'), (5.35, 1.35, 'steel'), (5.6, 1.2, 'steel_e')], ax='z', c=(x, 0, 0)); b.lathe([(6.55, .55, 'steel_e'), (6.7, .72, 'steel'), (7.15, .72, 'steel_e'), (7.4, .5, 'copper'), (7.55, .2, 'copper_e')], ax='z', c=(x, 0, 0))
    g_sym(b, [(3.1, -.85, 5.55), (3.1, .85, 5.55), (3.1, -.85, 6.2), (3.1, .85, 6.2), (2.6, -.85, 6.55), (2.6, .85, 6.55)], 'green', .12); b.rod((0, 0, 1), (0, 0, 5.6), .5, 'steel', 28); b.rod((0, 0, 3.0), (0, 0, 5.8), .3, 'steel_e', 24)
    b.lathe([(-.85, .8, 'steel_e'), (-.7, 1.0, 'dark'), (.7, 1.0, 'dark_e'), (.85, .8, 'steel_e'), (1.1, .35, 'copper_e')], ax='y', c=(0, .75, 2.3))
    for k in range(9): a = k*math.tau/9; b.rod((C_(a)*.98, .15, 2.3+S1(a)*.98), (C_(a)*.98, 1.35, 2.3+S1(a)*.98), .09, 'dark_e', 8)
    for s in (-1, 1): b.lathe([(s*2.9, .6, 'gun'), (s*3.2, .75, 'steel_e'), (s*3.6, .7, 'steel'), (s*3.75, .45, 'copper_e'), (s*4.0, .4, 'black')][::s], ax='x', c=(0, 0, .6))
    return b


def stride_c():      # push wheel: a sprung trailing arm with one ribbed wheel that shoves you along
    b = B(); g_back(b, 3.0, 8.6, -1.9, 1.5); g_sym(b, [(1.5, -1.5, 3.8), (1.5, .4, 3.6), (1.7, -1.5, 5.2), (1.7, .9, 4.6), (1.5, -1.5, 8.2), (1.2, .2, 8.0), (1.5, 1.0, 6.6)], 'dark', .24, 'steel', ins=.34, dep=-.1, minA=3.2)
    c = V((0, 2.6, 2.0)); ring(b, [(-.95, 1.25, 'steel_e'), (-.95, 1.6, 'gun'), (-.8, 1.9, 'black'), (.8, 1.9, 'black'), (.95, 1.6, 'gun'), (.95, 1.25, 'steel_e'), (.4, 1.15, 'dark'), (-.4, 1.15, 'dark')], 64, c, 'x'); b.rod(c-V((1.75, 0, 0)), c+V((1.75, 0, 0)), .3, 'steel_e', 22); b.rod(c-V((.5, 0, 0)), c+V((.5, 0, 0)), 1.2, 'steel', 48); b.rod(c-V((.65, 0, 0)), c+V((.65, 0, 0)), .8, 'copper', 40)
    for k in range(22):
        a = k*math.tau/22; u = V((0, C_(a), S1(a))); w = V((0, -u.z, u.y))
        for s in (-1, 1): b.hull([c+u*r+w*(h+q)+V((x, 0, 0)) for x, h in ((s*.08, .12), (s*.85, -.12)) for q in (-.1, .1) for r in (1.8, 2.0)], 'gun', .02)
    for s in (-1, 1):
        x = s*1.35; strut(b, (x, 0, 4.4), (x, 2.6, 2.0), .3, .8, 'steel', .08); b.rod((x-s*.25, 0, 4.4), (x+s*.35, 0, 4.4), .6, 'copper_e', 26); b.rod((x-s*.2, 2.6, 2), (x+s*.35, 2.6, 2), .52, 'steel_e', 26)
    t = B(); g_coil(t, .52, .12, .8, 3.3, 6, 'steel_e'); t.rod((0, 0, 0), (0, 0, 4.0), .22, 'copper_e', 18); t.rod((0, 0, 0), (0, 0, .9), .6, 'green', 26); t.rod((0, 0, 3.3), (0, 0, 3.7), .6, 'green', 26); q = (V((0, .5, 7.0))-V((0, 1.9, 3.35))); 
    for s in (-1, 1): z = B(); z.bm = t.bm.copy(); bmesh.ops.transform(z.bm, matrix=Mx.Translation((s*.95, 1.95, 3.3)) @ q.to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=z.bm.verts); b.add(z.bm)
    b.rod((-1.5, 2.0, 3.25), (1.5, 2.0, 3.25), .24, 'steel_e', 18); g_sym(b, [(1.25, .1, 6.7), (1.25, .8, 6.6), (1.25, .1, 7.5), (1.25, .8, 7.3)], 'steel', .1)
    g_sym(b, [(.55, -1.5, 8.0), (.55, .0, 7.9), (.4, -1.5, 9.0), (.4, -.4, 8.9)], 'green', .12); return b


# ---------- Prospector: points at the nearest vein ----------
def prosp_a():      # needle: a compass in two rings that swing, a long needle with a copper tip
    b = B(); b.lathe([(0, 2.3, 'gun'), (0, 2.6, 'steel_e'), (.3, 2.75, 'steel'), (.7, 2.6, 'dark'), (1.0, 1.9, 'dark_e'), (1.2, 1.0, 'steel_e'), (1.9, .8, 'steel'), (2.1, .5, 'copper_e'), (2.1, .2, 'gun')], ax='z', seg=64); g_bolts(b, 2.25, 9, .86); c = V((0, 0, 5.2))
    for s in (-1, 1):      # fork
        P = [(s*(.2+3.35*S1(q)), 0, 5.2-3.35*C_(q)) for q in (i*math.pi/2/14 for i in range(15))]
        for i in range(14): p, q = V(P[i]), V(P[i+1]); b.hull([e+V((0, y, 0))+(e-c).normalized()*h for e in (p, q) for y in (-.42, .42) for h in (-.16, .16)], 'steel', 0)
        b.lathe([(s*2.75, .3, 'copper_e'), (s*3.2, .3, 'copper'), (s*3.25, .55, 'steel_e'), (s*3.75, .55, 'steel'), (s*3.9, .4, 'steel_e')][::s], ax='x', c=c)
    t = B(); ring(t, [(-.3, 2.62, 'steel_e'), (-.3, 2.9, 'steel_e'), (.3, 2.9, 'steel_e'), (.3, 2.62, 'steel_e')], 80); ring(t, [(-.18, 2.05, 'green'), (-.18, 2.3, 'green'), (.18, 2.3, 'green'), (.18, 2.05, 'green')], 72)
    for s in (-1, 1): t.rod((0, s*2.2, 0), (0, s*2.7, 0), .15, 'copper_e', 14)
    for k in range(36): u = B(); u.box(-.035, .035, 2.66, 2.8 if k % 3 else 2.86, .28, .33, 'black', 0); sp_put(t, u, a=k*10)
    t.lathe([(-1.0, .15, 'steel_e'), (-.8, .5, 'steel'), (-.3, .62, 'dark'), (.25, .62, 'dark_e'), (.4, .45, 'copper_e'), (.55, .12, 'copper')], ax='z'); [t.rod((s*.5, 0, -.1), (s*2.15, 0, 0), .1, 'steel_e', 12) for s in (-1, 1)]
    n = B(); n.hull([(x, y, z) for x, y, z in ((0, 1.95, .5), (.3, .1, .45), (-.3, .1, .45), (0, .1, .62), (0, .1, .4))], 'copper_e', 0); n.hull([(x, y, z) for x, y, z in ((0, -1.7, .5), (.22, .1, .45), (-.22, .1, .45), (0, .1, .6), (0, .1, .4))], 'gun', 0); sp_put(t, n, a=-28)
    return sp_put(b, t, c, -38, 'X')


def prosp_b():      # thumper: a weight on a screw strikes the ground, three feelers on arms listen
    b = B()
    for k in range(3):
        t = B(); strut(t, (0, .9, 4.3), (0, 3.2, 2.6), .5, .4, 'steel', .08); strut(t, (0, 3.2, 2.7), (0, 3.6, .9), .34, .34, 'steel_e', .06); t.rod((-.42, 3.2, 2.65), (.42, 3.2, 2.65), .36, 'copper_e', 20); t.lathe([(0, .55, 'gun'), (0, .85, 'steel_e'), (.25, .95, 'steel'), (.5, .7, 'dark'), (.8, .45, 'dark_e'), (1.15, .3, 'steel_e')], ax='z', c=(0, 3.65, 0)); sp_tube(t, sp_curve((.3, .8, 5.0), (.7, 2.2, 5.0), (.55, 3.6, 3.6), (.25, 3.75, .8), 20), .09); sp_put(b, t, a=k*120+90)
    b.lathe([(3.5, .7, 'steel_e'), (3.6, 1.1, 'steel'), (4.0, 1.25, 'dark'), (4.7, 1.25, 'dark_e'), (4.85, 1.1, 'green'), (5.15, 1.1, 'green_e'), (5.3, .8, 'steel_e')], ax='z', seg=48)
    b.lathe([(.35, .3, 'steel_e'), (.5, 1.0, 'steel_e'), (.8, 1.15, 'steel'), (1.3, 1.15, 'steel_e'), (1.5, .75, 'gun'), (2.4, .75, 'copper'), (2.55, .5, 'copper_e'), (3.6, .45, 'steel_e')], ax='z', seg=48)
    g_coil(b, .72, .11, 5.25, 7.0, 5, 'steel_e'); b.rod((0, 0, 5), (0, 0, 7.4), .36, 'steel', 24); b.lathe([(6.95, .5, 'gun'), (7.0, .95, 'steel_e'), (7.2, 1.05, 'steel'), (7.55, .95, 'steel_e'), (7.8, .5, 'copper'), (7.9, .1, 'copper_e')], ax='z', seg=40)
    t = B(); t.lathe([(0, .55, 'steel_e'), (.15, .72, 'steel'), (.5, .72, 'steel_e'), (.5, .58, 'black'), (.42, .54, 'dial'), (.44, .05, 'dial')], ax='y'); return sp_put(b, t, (0, 1.05, 4.35), 0)


def prosp_c():      # coil loop: a wound hoop on a swivel arm, a dial whose pointer swings with it
    b = B(); g_sym(b, [(1.9, -2.2, 0), (1.9, 1.4, 0), (2.1, -2.0, .6), (2.1, 1.2, .6), (1.6, -1.8, 1.0), (1.6, 1.0, 1.0)], 'dark', .16); b.lathe([(.9, 1.4, 'steel_e'), (1.2, 1.4, 'steel'), (1.4, 1.1, 'copper_e'), (1.7, 1.1, 'copper'), (1.8, .8, 'steel_e'), (2.6, .75, 'steel'), (2.8, .4, 'steel_e')], ax='z', c=(0, -.6, 0))
    c = V((0, .1, 6.3))
    ring(b, [(-.7, 2.3, 'steel_e'), (-.7, 3.05, 'steel_e'), (-.5, 3.05, 'steel_e'), (-.5, 2.85, 'copper'), (.5, 2.85, 'steel_e'), (.5, 3.05, 'steel_e'), (.7, 3.05, 'steel_e'), (.7, 2.3, 'steel_e'), (.5, 2.2, 'dark'), (-.5, 2.2, 'dark')], 80, c, 'y')
    for i in range(6): y = -.42+i*.168; ring(b, [(y-.075, 2.8, 'copper'), (y-.05, 2.95, 'copper_e'), (y+.05, 2.95, 'copper_e'), (y+.075, 2.8, 'copper')], 80, c, 'y')
    for k in range(4):
        a = (45+90*k)*D2R; t = B(); t.hull([(s*x, y, z) for s in (-1, 1) for x, y in ((.42, -.85), (.42, .85)) for z in (2.15, 3.2)], 'green', .1); bmesh.ops.transform(t.bm, matrix=Mx.Translation(c) @ Mx.Rotation(a, 4, 'Y'), verts=t.bm.verts); b.add(t.bm)
    g_pair(b, [(.35, -.9, 2.3), (.8, -.9, 2.3), (.35, -.2, 2.3), (.8, -.2, 2.3), (.35, -1.2, 3.8), (.75, -1.2, 3.8), (.35, .4, 3.9), (.75, .4, 3.9)], 'steel', .09)
    t = B(); t.lathe([(-.45, .7, 'gun'), (-.3, 1.05, 'steel_e'), (.3, 1.05, 'steel'), (.45, .95, 'steel_e'), (.45, .85, 'black'), (.3, .82, 'dial'), (.31, .05, 'dial')], ax='y', seg=48); t.hull([(-.09, .4, -.15), (.09, .4, -.15), (0, .4, .72), (-.09, .46, -.15), (.09, .46, -.15), (0, .46, .72)], 'black', 0); t.rod((0, .3, 0), (0, .55, 0), .16, 'copper_e', 16); sp_put(b, t, c)
    for k in range(3): a = (90+k*120)*D2R; u = V((C_(a), 0, -S1(a))); strut(b, c+u*.95, c+u*2.3, .3, .3, 'steel_e', .05)
    return sp_tube(b, sp_curve((1.2, -1.6, .9), (2.4, -2.6, 1.6), (2.0, -1.8, 3.2), (.6, -1.05, 3.3), 24), .13)


# ---------- Shield plates: a housing round your middle that takes the hits ----------
def shield_a():      # iris: six curved blades overlap round a hub, each on its own pivot
    b = B(); t = B(); ring(t, [(-.9, 2.6, 'steel_e'), (-.9, 3.3, 'steel'), (-.5, 3.55, 'dark'), (.1, 3.55, 'dark_e'), (.25, 3.3, 'steel_e'), (.25, 2.6, 'gun')], 80)
    for k in range(6):
        q = B(); n = 12; g = bmesh.new(); L = []
        for i in range(n+1):
            u = i/n; a = u*105*D2R; ro = 3.45-.15*u; ri = 2.3*(1-u)**.75+.55 if u < 1 else .55; L.append([g.verts.new((r*C_(a), r*S1(a), .3+.12*(1-u)*6*.35+(3.45-r)*.33+h)) for h in (0, .24) for r in ((ri, ro*(1-.62*u**2)+.02))])
        for A, B_ in zip(L, L[1:]):
            for x, y, m in ((0, 1, 'gun'), (1, 3, 'steel_e'), (3, 2, 'shoot'), (2, 0, 'steel_e')): g.faces.new((A[x], A[y], B_[y], B_[x])).material_index = MI[m]
        for e in (L[0], L[-1]): g.faces.new([e[0], e[1], e[3], e[2]]).material_index = MI['steel_e']
        bmesh.ops.recalc_face_normals(g, faces=g.faces); q.add(g); q.lathe([(.2, .4, 'gun'), (.7, .42, 'steel_e'), (.95, .36, 'steel'), (1.05, .2, 'copper_e')], ax='z', c=(3.0, .28, 0)); sp_put(t, q, a=k*60)
    t.lathe([(.6, .5, 'gun'), (1.75, .95, 'steel_e'), (1.95, .95, 'steel'), (2.2, .75, 'steel_e'), (2.2, .55, 'copper'), (2.35, .3, 'copper_e')], ax='z', seg=40); g_bolts(t, .78, 6, 2.05, .09)
    bmesh.ops.transform(t.bm, matrix=Mx.Translation((0, 0, 4.4)) @ Mx.Rotation(-78*D2R, 4, 'X'), verts=t.bm.verts); b.add(t.bm)
    g_sym(b, [(2.2, -1.8, 0), (2.2, 1.0, 0), (2.4, -1.6, .5), (2.4, .8, .5), (1.5, -1.3, 1.5), (1.5, .3, 1.5)], 'dark', .16); g_back(b, 2.0, 6.8, -1.9, 1.7); g_pair(b, [(1.2, -1.5, 1.0), (2.1, -1.5, 1.0), (1.2, -1.5, 6.0), (2.1, -1.5, 6.0), (1.2, -.5, 1.0), (2.1, -.5, 1.0), (1.2, -1.0, 6.0), (2.1, -1.0, 6.0)], 'steel', .12); return b


def shield_b():      # bands: hoops of plate slide over each other like a rolled shutter, on two spines
    b = B()
    for i in range(6):
        z = .5+i*1.05; r = 2.75-.10*abs(i-2.5)**1.6; o = .16*(i % 2)
        g_sec(b, [(z, r+.02, 'gun'), (z-.1, r+.3+o, 'steel_e'), (z+.1, r+.42+o, 'shoot' if i in (1, 4) else 'dark'), (z+.85, r+.32+o, 'steel_e'), (z+1.15, r+.12+o, 'steel_e'), (z+1.15, r-.04, 'gun')], -58, 238, n=60)
        for a in (-62, 242): t = B(); t.box(-.3, .3, r-.25, r+.62, z+.05, z+.95, 'steel', .09); t.rod((0, r+.5, z+.5), (0, r+.78, z+.5), .2, 'copper_e', 16); sp_put(b, t, a=a-90)
    for a in (-62, 242): u = V((C_(a*D2R), S1(a*D2R), 0))*2.5; b.rod(u+V((0, 0, .1)), u+V((0, 0, 7.4)), .24, 'steel_e', 20); b.lathe([(7.2, .3, 'steel_e'), (7.3, .48, 'steel'), (7.65, .4, 'copper_e')], ax='z', c=u); b.lathe([(0, .5, 'steel_e'), (.3, .5, 'steel'), (.4, .3, 'steel_e')], ax='z', c=u)
    ring(b, [(.2, 2.0, 'gun'), (.2, 2.65, 'gun'), (.6, 2.65, 'gun'), (.6, 2.0, 'gun')], 60); g_back(b, 1.4, 6.0, -2.75, 1.05); g_sym(b, [(1.2, -2.6, 1.0), (1.2, -1.9, 1.0), (1.2, -2.6, 6.4), (1.2, -1.9, 6.4)], 'dark', .12)
    t = B(); t.lathe([(0, 1.0, 'steel_e'), (.3, 1.05, 'steel'), (.5, .85, 'steel_e'), (.5, .62, 'copper'), (.6, .3, 'copper_e')], ax='y'); return sp_put(b, t, (0, 3.05, 3.65))


def shield_c():      # petals: five thick plates on sprung arms stand off a drum of charge cells
    b = B(); b.lathe([(0, 1.7, 'gun'), (0, 2.0, 'steel_e'), (.3, 2.1, 'steel'), (.6, 1.8, 'dark'), (1.0, 1.35, 'steel_e'), (1.2, 1.2, 'copper'), (5.6, 1.2, 'copper_e'), (5.8, 1.35, 'steel_e'), (6.2, 1.35, 'dark'), (6.6, 1.0, 'dark_e'), (6.8, .5, 'steel_e'), (7.0, .15, 'steel')], ax='z', seg=56)
    for i in range(5): z = 1.5+i*.9; ring(b, [(z-.12, 1.15, 'gun'), (z-.12, 1.38, 'steel_e'), (z+.12, 1.38, 'steel_e'), (z+.12, 1.15, 'gun')], 48)
    for k in range(5):
        t = B(); g_sec(t, [(.7, 2.75, 'steel_e'), (.9, 3.05, 'steel_e'), (1.4, 3.2, 'shoot'), (1.75, 3.24, 'steel_e'), (1.75, 3.12, 'steel_e'), (1.95, 3.12, 'steel_e'), (1.95, 3.26, 'dark'), (4.9, 3.26, 'steel_e'), (4.9, 3.12, 'steel_e'), (5.1, 3.12, 'steel_e'), (5.1, 3.24, 'dark'), (6.0, 3.0, 'steel_e'), (6.6, 2.55, 'steel_e'), (6.5, 2.35, 'gun'), (5.8, 2.72, 'gun'), (1.0, 2.75, 'gun')], 62, 118, n=16)
        for z in (2.3, 4.8): t.rod((0, 1.2, z), (0, 2.0, z), .3, 'steel', 20); t.rod((0, 1.8, z), (0, 2.8, z), .17, 'steel_e', 16); u = B(); g_coil(u, .3, .07, 0, .95, 4.5, 'steel_e'); sp_put(t, u, (0, 1.85, z), -90, 'X'); t.lathe([(3.1, .42, 'steel_e'), (3.35, .42, 'steel_e'), (3.45, .28, 'copper_e'), (3.5, .1, 'copper')], ax='y', c=(0, 0, z))
        sp_put(b, t, a=k*72)
    return b


# ---------- Lift pack: burns resin to carry you up ----------
def lift_a():      # two tilting fans on a yoke either side of the resin tank
    b = B(); g_back(b, 1.6, 7.2, -1.95, 1.4); b.lathe([(.3, .6, 'steel_e'), (.6, 1.25, 'steel'), (1.2, 1.55, 'dark'), (1.5, 1.55, 'steel_e'), (1.6, 1.42, 'copper'), (5.2, 1.42, 'copper_e'), (5.3, 1.55, 'steel_e'), (5.7, 1.55, 'dark'), (6.5, 1.25, 'steel_e'), (6.9, .7, 'steel'), (7.1, .5, 'copper_e'), (7.5, .5, 'steel_e'), (7.6, .2, 'steel')], ax='z', seg=48); g_sym(b, [(.9, -1.6, 1.6), (.9, -.9, 1.6), (.9, -1.6, 6.6), (.9, -.9, 6.6)], 'dark', .1)
    for z in (2.4, 4.3): ring(b, [(z, 1.38, 'gun'), (z, 1.62, 'steel_e'), (z+.35, 1.62, 'steel_e'), (z+.35, 1.38, 'gun')], 48)
    b.rod((-2.2, 0, 5.0), (2.2, 0, 5.0), .38, 'steel_e', 24); ring(b, [(4.55, 1.3, 'gun'), (4.55, 1.8, 'steel_e'), (4.7, 1.9, 'steel'), (5.3, 1.9, 'steel_e'), (5.45, 1.8, 'gun'), (5.45, 1.3, 'gun')], 48)
    for s in (-1, 1):
        c = (s*4.0, 0, 5.0); t = duct_(1.75, 1.0); sp_put(t, rot_(1.35, 6), (0, 0, .15)); sp_put(b, t, c, -14, 'X'); b.lathe([(s*1.8, .55, 'steel_e'), (s*2.0, .62, 'steel'), (s*2.3, .5, 'copper_e')][::s], ax='x', c=(0, 0, 5)); sp_tube(b, sp_curve((s*.7, .9, .9), (s*1.8, 1.4, .6), (s*2.8, 1.0, 2.6), (s*3.1, .5, 4.2), 24), .16)
    b.lathe([(0, .9, 'gun'), (0, 1.1, 'steel_e'), (.3, 1.1, 'steel'), (.5, .8, 'steel_e')], ax='z'); return b


def lift_b():      # burner: a ribbed bottle over three bell nozzles
    b = B(); g_back(b, 3.2, 8.6, -1.95, 1.4); g_sym(b, [(1.0, -1.6, 3.4), (1.0, -.8, 3.4), (1.0, -1.6, 8.0), (1.0, -.8, 8.0)], 'dark', .1)
    b.lathe([(3.3, .9, 'gun'), (3.5, 1.5, 'steel_e'), (3.9, 1.65, 'steel'), (4.3, 1.6, 'steel_e'), (4.4, 1.45, 'dark'), (7.4, 1.45, 'dark_e'), (8.1, 1.2, 'steel_e'), (8.6, .7, 'steel'), (8.75, .45, 'copper_e'), (9.2, .45, 'copper'), (9.3, .2, 'steel_e')], ax='z', seg=48)
    for i in range(4): z = 4.75+i*.68; ring(b, [(z, 1.4, 'gun'), (z+.04, 1.62, 'green'), (z+.26, 1.62, 'green_e'), (z+.3, 1.4, 'gun')], 48)
    for k in range(3):
        a = (90+k*120)*D2R; c = (1.75*C_(a), 1.75*S1(a), 0); ring(b, [(0, 1.18, 'copper'), (0, 1.3, 'copper_e'), (.25, 1.3, 'steel_e'), (.9, 1.12, 'steel'), (1.6, .72, 'steel_e'), (1.9, .5, 'steel_e'), (1.9, .3, 'black'), (1.5, .45, 'black'), (.8, .9, 'gun')], 48, c); b.lathe([(1.85, .5, 'steel_e'), (2.05, .72, 'copper'), (2.7, .72, 'copper_e'), (2.95, .55, 'steel_e'), (3.3, .5, 'steel'), (3.4, .3, 'gun')], ax='z', c=c)
        sp_tube(b, sp_curve((c[0]*1.2, c[1]*1.2, 2.5), (c[0]*1.9, c[1]*1.9, 2.8), (c[0]*1.5, c[1]*1.5, 4.0), (c[0]*.75, c[1]*.75, 4.1), 20), .15, 'copper'); u = V((C_(a), S1(a), 0)); strut(b, u*.6+V((0, 0, 3.15)), u*1.75+V((0, 0, 3.15)), .7, .35, 'steel', .07)
    return b


def lift_c():      # ring fan: one wide fan lies over a row of fuel cells, louvres below steer it
    b = B(); g_back(b, .6, 5.4, -2.25, 1.6); g_sym(b, [(2.3, -1.9, 0), (2.3, .7, 0), (2.5, -1.9, .5), (2.5, .5, .5), (2.3, -1.9, 1.1), (2.3, .3, 1.1)], 'dark', .15); g_sym(b, [(2.2, -1.9, 1.0), (2.2, -1.2, 1.0), (1.8, -1.9, 5.8), (1.8, -1.0, 5.8)], 'steel', .14, 'gun', ins=.3, dep=-.08, minA=3)
    for i in range(4): x = -1.65+i*1.1; b.lathe([(1.0, .3, 'gun'), (1.1, .46, 'steel_e'), (1.35, .46, 'steel_e'), (1.4, .42, 'copper'), (3.5, .42, 'steel_e'), (3.6, .47, 'green'), (3.95, .47, 'green_e'), (4.2, .25, 'steel_e'), (4.35, .1, 'steel')], ax='z', c=(x, -.55, 0))
    c = V((0, .9, 6.4)); t = B(); ring(t, [(-.7, 2.95, 'steel_e'), (-.72, 3.2, 'steel'), (-.4, 3.5, 'dark'), (.35, 3.5, 'dark_e'), (.55, 3.62, 'green'), (.95, 3.5, 'green_e'), (1.05, 3.25, 'steel_e'), (.8, 3.0, 'gun'), (0, 2.88, 'gun')], 80); t.lathe([(-.75, .4, 'steel_e'), (-.6, .85, 'steel'), (.0, .85, 'dark'), (.3, .75, 'steel_e'), (.85, .5, 'steel'), (1.1, .1, 'copper_e')], ax='z')
    for k in range(9): a = k*math.tau/9; u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0)); t.hull([u*r+w*s*h+V((0, 0, .2+s*z+q)) for r, h, z in ((.7, .32, .28), (2.8, .5, .12)) for s in (-1, 1) for q in (0, .06)], 'steel', 0)
    for k in range(3): a = k*math.tau/3+math.pi/2; u = V((C_(a), S1(a), 0)); strut(t, u*.5+V((0, 0, -.45)), u*3.05+V((0, 0, -.45)), .3, .4, 'steel', .05)
    for i in range(5): x = -2+i*1.0; L = math.sqrt(2.6**2-x*x)-.25; t.hull([(x+dx*.35+q, s*L, z) for dx, z in ((0, -.6), (1, -1.2)) for s in (-1, 1) for q in (-.05, .05)], 'steel_e', 0)
    for s in (-1, 1): t.rod((-2.3, s*1.2, -.85), (2.3, s*1.2, -.85), .08, 'copper_e', 12)
    sp_put(b, t, c, -8, 'X'); g_pair(b, [(1.2, -1.9, 5.2), (1.9, -1.9, 5.2), (1.2, -1.0, 5.2), (1.9, -1.0, 5.2), (1.2, -2.3, 6.9), (1.9, -2.3, 6.9), (1.2, -1.6, 6.9), (1.9, -1.6, 6.9)], 'steel', .1); return b


GK = opt.get('gear', 'drill,stride,prosp,shield,lift').split(','); LOOKS = opt.get('looks', 'A,B,C').split(','); ITEMS = [g+q for g in GK for q in LOOKS]
for i_ in ITEMS: CON[i_] = (lambda f: lambda: shade(part('m', f())))(globals()[i_[:-1]+'_'+i_[-1].lower()]); RIG[i_] = lambda a, b, t: None
