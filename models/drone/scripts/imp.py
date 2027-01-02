"""The Imp, the smallest drone (user, Dec 26: roles from Desynced, the Runner's counterpart; one visible item in its one claw, no module on its back). Three looks for the picker.
Decimetres, x right, y forward, z up, feet at 0. Curved shells are lofted and their trim is drawn along the same section, no bars stuck on (user, Dec 26: "Make real trim etc")."""
_w = open(os.path.join(ROOT, 'drone/scripts/walker.py'), encoding='utf-8').read(); exec(compile(_w.split('# ---------- A: the mule')[0], 'walker_head', 'exec'), globals())


def fine(seg, r):
    """Round things get enough sides for their size (r in dm) to look smooth; six sides or fewer stay as they are (nuts, bolts, spikes)."""
    return seg if seg <= 6 else max(seg, 10 if r < .4 else 14 if r < .85 else 18 if r < 1.7 else 24 if r < 3.2 else 32)


def skin(b, R, m, cap=True):        # rings of points to one surface; m: a name or f(ring, side)
    t = bmesh.new(); Q = [[t.verts.new(p) for p in r] for r in R]; n = len(R[0]); g = m if callable(m) else (lambda j, i: m)
    for j in range(len(Q)-1):
        for i in range(n): t.faces.new((Q[j][i], Q[j][(i+1) % n], Q[j+1][(i+1) % n], Q[j+1][i])).material_index = MI[g(j, i)]
    if cap: t.faces.new(Q[0]).material_index = MI[g(0, 0)]; t.faces.new(Q[-1]).material_index = MI[g(len(Q)-2, 0)]
    bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(t)


def sec(s, off=0, n=40):     # one section (y, z middle, half width, height up, height down, squareness)
    y, z, w, u, d, e = s; O = []
    for i in range(n):
        a = i*math.tau/n; c, q = C_(a), S1(a); f = lambda v: math.copysign(abs(v)**(2/e), v); O.append((f(c)*(w+off), y, z+f(q)*((u if q > 0 else d)+off)))
    return O


def mixs(S, k=6):         # smooth way through the sections
    O = []
    for i in range(len(S)-1):
        p, q, r, s = S[max(0, i-1)], S[i], S[i+1], S[min(len(S)-1, i+2)]
        for j in range(k): t = j/k; O.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3) for a, b, c, d in zip(p, q, r, s)))
    return O+[S[-1]]


def hoop(b, s, w, h, m='steel_e'):      # moulded band round a section
    y = s[0]; return skin(b, [sec((y+d,)+s[1:], o) for d, o in ((-w, -.1), (-w, h*.55), (-w*.72, h), (w*.72, h), (w, h*.55), (w, -.1))], m, False)


def horn(b, P, z0, z1, m='steel', side=(1, 0, 0), n=16, e=3.2, k=5):      # a bent, tapering bar; z0, z1 (width, height) at its ends
    P = mixs([tuple(p) for p in P], k); R = []; L = len(P)-1; g = V(side)
    for i, p in enumerate(P):
        t = (V(P[min(L, i+1)])-V(P[max(0, i-1)])).normalized(); s = (g-t*g.dot(t)).normalized(); u = t.cross(s); q = i/L; w, h = (z0[0]+(z1[0]-z0[0])*q)/2, (z0[1]+(z1[1]-z0[1])*q)/2; f = lambda v: math.copysign(abs(v)**(2/e), v)
        R.append([V(p)+s*f(C_(a))*w+u*f(S1(a))*h for a in ((i_+.5)*math.tau/n for i_ in range(n))])
    return skin(b, R, m)


def gear_(b, c, r=1.2, h=.62, ax='z'):       # the one item: a gear
    t = B(); n = 12
    ring(t, [(-h/2, r*.36, 'gun'), (-h/2, r*.52, 'steel_e'), (-h*.36, r*.56, 'steel'), (-h*.36, r*.7, 'steel_e'), (-h/2, r*.74, 'steel_e'), (-h/2, r*.86, 'steel'), (h/2, r*.86, 'steel_e'), (h/2, r*.74, 'steel_e'), (h*.36, r*.7, 'steel'), (h*.36, r*.56, 'steel_e'), (h/2, r*.52, 'steel_e'), (h/2, r*.36, 'gun')], 48)
    for k in range(n): q = B(); q.hull([(s*w, y, z) for s in (-1, 1) for y, w in ((r*.8, r*.16), (r*1.04, r*.095)) for z in (-h/2, h/2)], 'steel_e', .04); at(t, q, k*360/n)
    bmesh.ops.transform(t.bm, matrix=Mx.Translation(c) @ Mx.Rotation({'z': 0, 'x': 90, 'y': 90}[ax]*D2R, 4, 'Y' if ax == 'x' else 'X'), verts=t.bm.verts); return b.add(t.bm)


def claw_(n=3, r=1.35, L=2.5, open_=0):       # wrist at 0, pointing down; curved fingers round an item whose middle is at -L*.68
    b = B(); b.lathe([(.25, .42, 'steel_e'), (.1, .62, 'steel'), (-.25, .62, 'steel_e'), (-.32, .5, 'gun'), (-.62, .5, 'gun'), (-.68, .34, 'steel_e')], ax='z')
    for k in range(n):
        t = B(); t.rod((-.3, .55, -.35), (.3, .55, -.35), .24, 'steel_e', 18); o = open_
        horn(t, [(0, .5, -.3), (0, r*.95+o, -.42), (0, r*1.22+o, -L*.45), (0, r*1.12+o, -L*.75), (0, r*.72+o*.6, -L)], (.5, .5), (.3, .16), 'steel'); horn(t, [(0, r*.75+o, -.17), (0, r*1.16+o, -.42), (0, r*1.36+o, -L*.45), (0, r*1.3+o, -L*.66)], (.34, .12), (.24, .08), 'green')
        t.rod((0, .15, .05), (0, r*.8+o, -.28), .1, 'copper_e', 12); at(b, t, k*360/n)
    return b


def knobs_(b, c, sp=.8):       # two dull little horns (user, Jan 2: "two little bump knobs, like cute dull horns")
    for q in (-1, 1): t = B(); t.lathe([(-.3, .42, 'gun'), (.02, .44, 'steel_e'), (.1, .36, 'steel'), (.34, .31, 'steel'), (.52, .22, 'steel'), (.6, .1, 'steel'), (.61, .01, 'steel')], ax='z', seg=28); bmesh.ops.transform(t.bm, matrix=Mx.Translation((c[0]+q*sp, c[1], c[2])) @ Mx.Rotation(math.radians(q*20), 4, 'Y') @ Mx.Rotation(math.radians(-8), 4, 'X'), verts=t.bm.verts); b.add(t.bm)
    return b


def horns_(b, c, s=1.0, sp=.95):         # what gives it its name: two stubby aerials swept back
    x, y, z = c
    for q in (-1, 1):
        b.lathe([(-.2, .3, 'gun'), (.02, .3, 'steel_e'), (.1, .2, 'steel_e')], ax='z', c=(x+q*sp, y, z)); horn(b, [(x+q*sp, y, z), (x+q*(sp+.28*s), y-.05, z+.75*s), (x+q*(sp+.22*s), y-.45*s, z+1.45*s), (x+q*(sp-.05*s), y-1.0*s, z+1.9*s)], (.34, .34), (.09, .09), 'gun', (0, 1, 0), e=2)
        b.lathe([(0, .11, 'steel_e'), (.1, .15, 'strip'), (.26, .15, 'strip'), (.34, .05, 'steel_e')], ax='z', c=(x+q*(sp-.05*s), y-1.0*s, z+1.86*s))
    return b


# Eyes (user, Jan 2): the number of eyes tells the tier, and every drone has a set of its own, sometimes of its own shape
def eyes_p(b, c, d, P, plate=True):       # round eyes (x, y, r) on one plate that looks along d
    X = Mx.Translation(c) @ V(d).to_track_quat('Z', 'Y').to_matrix().to_4x4()
    if plate: b.hull([X @ V((x+1.6*r*k*math.cos(a*math.pi/6), y+1.6*r*k*math.sin(a*math.pi/6), z)) for x, y, r in P for a in range(12) for z, k in ((-.5, .8), (-.12, 1), (.02, .96))], 'steel_e', 0)
    for x, y, r in P: eye_(b, X @ V((x, y, 0)), r, d)
    return b


def eyes_n(b, c, r, d, n): s = 1.56*r; return eyes_p(b, c, d, [(x, y, r) for x, y in {1: [(0, 0)], 2: [(-s, 0), (s, 0)], 3: [(-s, -.58*s), (s, -.58*s), (0, 1.15*s)], 4: [(x, y) for x in (-s, s) for y in (-s, s)]}[n]], n > 1)


def poly_(P, o):       # a convex outline (anticlockwise), its edges moved out by o
    R = []
    for k in range(len(P)):
        a, b, c = (V((*P[(k+i) % len(P)], 0)) for i in (-1, 0, 1)); u, w = (b-a).normalized(), (c-b).normalized(); m = V((u.y+w.y, -u.x-w.x, 0)); R.append(b+m*(o/max(.2, 1+u.dot(w))))
    return R


def eye_s(b, c, d, P, rim=.13, up=None):       # an eye of any shape: P its outline as seen from in front, on a plane that looks along d
    X = Mx.Translation(c) @ V(d).to_track_quat('Z', 'Y').to_matrix().to_4x4(); t = bmesh.new(); L = [(-.35, rim, 'gun'), (-.1, rim, 'steel_e'), (.13, rim, 'steel'), (.2, rim*.5, 'steel_e'), (.15, .01, 'black'), (.03, -.01, 'black'), (.03, -.045, 'eye'), (.09, -.085, 'eye')]
    G = [[t.verts.new(X @ V((q.x, q.y, z))) for q in poly_(P, o)] for z, o, _ in L]; n = len(P)
    for (g, h), (_, _, m) in zip(zip(G, G[1:]), L[1:]):
        for k in range(n): t.faces.new((g[k], g[(k+1) % n], h[(k+1) % n], h[k])).material_index = MI[m]
    t.faces.new(G[-1]).material_index = MI['eye']; return b.add(t)


def box_(w, h, k=.3): k *= min(w, h); return [(w, -h+k), (w, h-k), (w-k, h), (-w+k, h), (-w, h-k), (-w, -h+k), (-w+k, -h), (w-k, -h)]       # a slit or a square with cut corners, half width and height


def ngon_(r, n, a=0, c=(0, 0)): return [(c[0]+r*math.cos(math.radians(a+360*i/n)), c[1]+r*math.sin(math.radians(a+360*i/n))) for i in range(n)]


def wedge_(r0, r1, a, w, n=4):       # a piece of a ring, flat enough to stay convex
    f = lambda r, q: (r*math.cos(math.radians(a+q)), r*math.sin(math.radians(a+q))); return [f(r0, -w), *(f(r1, -w+2*w*i/n) for i in range(n+1)), f(r0, w)]


def eye_(b, c, r=.62, d=(0, 1, 0)):       # one round eye in a turned socket
    t = B(); t.lathe([(-.35, r*1.1, 'gun'), (-.1, r*1.42, 'steel_e'), (.16, r*1.42, 'steel'), (.3, r*1.2, 'steel_e'), (.22, r*1.02, 'black'), (.04, r*.95, 'black'), (.04, r*.55, 'eye'), (.16, r*.35, 'eye')], seg=36, ax='z')
    bmesh.ops.transform(t.bm, matrix=Mx.Translation(c) @ V(d).to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); return b.add(t.bm)


def joint_(b, c, r=.5, w=.55): return b.lathe([(-w, r*.55, 'steel_e'), (-w*.92, r, 'steel_e'), (-w*.6, r*1.05, 'steel'), (w*.6, r*1.05, 'steel_e'), (w*.92, r, 'steel_e'), (w, r*.55, 'gun')], ax='x', c=c, seg=30)


def shell_(b, S, green, m='steel', k=6):         # body: steel, a green back between two trim bands, dark belly
    S = mixs(S, k); n = 40; y0, y1 = green; R = [sec(s) for s in S]
    def mat(j, i): a = (i+.5)*360/n; y = (S[j][0]+S[min(j+1, len(S)-1)][0])/2; return 'gun' if 205 < a < 335 else 'green' if y0 < y < y1 and 48 < a < 132 else m
    return skin(b, R, mat), S


def near_(S, y): return min(S, key=lambda s: abs(s[0]-y))


# ---------- A: two big wheels, the claw on a scorpion's tail over its head ----------
def wheel2(r=2.25, w=.42):
    b = B(); ring(b, [(-w, r*.72, 'gun'), (-w, r*.9, 'black'), (-w*.7, r, 'black'), (w*.7, r, 'black'), (w, r*.9, 'black'), (w, r*.72, 'gun'), (w*.6, r*.68, 'steel_e'), (-w*.6, r*.68, 'steel_e')], 56, ax='x')
    for k in range(22):
        t = B(); t.hull([(x, u, z) for x, u in ((-w*.98, -.2), (-w*.98, .06), (0, .2), (0, -.06), (w*.98, -.2), (w*.98, .06)) for z in (r*.95, r*1.045)], 'gun', .025); at(b, t, k*360/22, ax='X')
    for k in range(5): t = B(); horn(t, [(0, .1, .35), (.05, .32, r*.38), (0, .12, r*.7)], (.3, .55), (.26, .42), 'steel'); at(b, t, k*72, ax='X')
    b.lathe([(-w*.9, .4, 'steel_e'), (w*.7, .62, 'steel'), (w*1.15, .5, 'green'), (w*1.3, .3, 'green_e'), (w*1.35, .12, 'gun')], ax='x'); return b


def a_all(load):
    b = B(); S0 = [(-2.5, 3.0, .5, .5, .4, 2.2), (-2.2, 3.0, 1.15, 1.05, .8, 2.5), (-1.0, 3.0, 1.62, 1.55, 1.2, 2.8), (.6, 2.95, 1.66, 1.5, 1.2, 2.8), (2.0, 2.8, 1.4, 1.15, .95, 2.6), (2.75, 2.7, .95, .8, .7, 2.4)]
    _, S = shell_(b, S0, (-1.5, 1.5)); [hoop(b, near_(S, y), .13, .09) for y in (-1.6, 1.55)]; hoop(b, near_(S, 0), .1, .05, 'gun')
    eye_(b, (0, 2.72, 2.8), .6); horns_(b, (0, 1.75, 3.85), .85, .8)
    for s in (-1, 1):
        t = B(); at(t, wheel2(), 0, (0, 0, 0)); 
        if s < 0: bmesh.ops.transform(t.bm, matrix=Mx.Scale(-1, 4, (1, 0, 0)), verts=t.bm.verts); bmesh.ops.reverse_faces(t.bm, faces=t.bm.faces)
        at(b, t, 0, (s*2.25, .1, 2.3)); b.lathe([(-.35, .8, 'steel_e'), (-.2, .92, 'steel'), (.2, .7, 'steel_e'), (.3, .4, 'gun')] if s > 0 else [(-.3, .4, 'gun'), (-.2, .7, 'steel_e'), (.2, .92, 'steel'), (.35, .8, 'steel_e')], ax='x', c=(s*1.55, .1, 2.45))
        horn(b, [(s*2.25, 1.95, 4.02), (s*2.25, 1.0, 4.72), (s*2.25, -.4, 4.95), (s*2.25, -1.7, 4.4), (s*2.25, -2.3, 3.55)], (.95, .14), (.95, .14), 'green'); horn(b, [(s*1.4, -.6, 4.1), (s*1.9, -.5, 4.75), (s*2.3, -.4, 4.86)], (.3, .24), (.3, .2), 'steel_e', (0, 1, 0))
    horn(b, [(0, -1.9, 2.4), (0, -2.9, 1.7), (0, -3.3, .75)], (.6, .4), (.5, .3), 'steel'); b.lathe([(-.26, .3, 'gun'), (-.24, .46, 'black'), (.24, .46, 'black'), (.26, .3, 'gun')], ax='x', c=(0, -3.3, .48), seg=30); [b.box(s*.36-.06, s*.36+.06, -3.5, -3.05, .3, 1.15, 'steel_e', .04) for s in (-1, 1)]
    # the tail: three stout links with round joints
    b.lathe([(4.2, 1.02, 'steel_e'), (4.42, 1.1, 'steel'), (4.72, 1.0, 'steel_e'), (4.8, .7, 'gun')], ax='z', c=(0, -1.35, 0)); J = [(0, -1.5, 5.1), (0, -2.35, 7.0), (0, -.1, 8.35), (0, 2.6, 7.6)]
    for i, (p, q) in enumerate(zip(J, J[1:])):
        p, q = V(p), V(q); m_ = (p+q)/2; u = V((1, 0, 0)).cross((q-p).normalized()); u = u if u.dot(m_-V((0, -.2, 5.5))) > 0 else -u; w = 1-.13*i; horn(b, [p, m_+u*.16, q], (.72*w, .8*w), (.6*w, .62*w), 'steel'); horn(b, [p.lerp(q, .2)+u*.4*w, m_+u*.56*w, p.lerp(q, .8)+u*.34*w], (.46*w, .14), (.4*w, .1), 'green')
        for s in (-1, 1): sweep(b, bend([tuple(p.lerp(q, .02)+V((s*.42*w, 0, 0))-u*.15), tuple(m_+V((s*.46*w, 0, 0))-u*.42), tuple(p.lerp(q, .98)+V((s*.38*w, 0, 0))-u*.12)], .5), .075, 'copper' if s > 0 else 'black')
    for i, j in enumerate(J): joint_(b, j, .56-.06*i, .52-.05*i)
    c = claw_(3, 1.28, 2.6, 0 if load else -.12); at(b, c, 60, (0, 2.95, 6.75)); horn(b, [(0, 2.6, 7.6), (0, 2.92, 7.3), (0, 2.95, 6.85)], (.5, .5), (.46, .46), 'steel_e')
    if load: gear_(b, (0, 2.95, 6.75-1.72))
    return lampb(b, (0, -2.45, 3.1), (0, -1, 0))


# ---------- B: a hopper on three springy legs, the item clutched under its belly ----------
def b_all(load):
    b = B(); H = 5.3
    prof = [(-1.0, .9, 'gun'), (-.85, 1.35, 'gun'), (-.45, 1.9, 'dark'), (-.12, 2.12, 'steel_e'), (-.08, 2.24, 'steel_e'), (.16, 2.24, 'steel_e'), (.2, 2.1, 'steel'), (.7, 1.98, 'steel'), (1.12, 1.72, 'steel_e'), (1.16, 1.78, 'green'), (1.3, 1.74, 'green'), (1.66, 1.42, 'green'), (1.95, .95, 'green'), (2.08, .6, 'steel_e'), (2.2, .56, 'steel_e'), (2.22, .3, 'gun')]
    b.lathe([(H+a, r, m) for a, r, m in prof], ax='z', seg=56); eye_(b, (0, 1.98, H+.55), .66, (0, 1, .12)); horns_(b, (0, .75, H+1.72), .95, .95)
    for a in (150, 210, 270, 330, 30): pass
    for s in (-1, 1): sweep(b, bend([(s*.95, 1.95, H+.55), (s*1.6, 1.62, H+.5), (s*2.0, .9, H+.45)], .5), .11, 'copper')
    for a in (28, 152, 270):
        t = B(); t.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.62, 1.75, -.55), (.62, 1.75, .6), (.5, 2.5, -.4), (.5, 2.5, .4))], 'steel', .14); joint_(t, (0, 2.55, 0), .5, .62)
        horn(t, [(0, 2.55, 0), (0, 3.2, .95), (0, 3.95, 1.25)], (.62, .8), (.5, .6), 'steel'); horn(t, [(0, 2.55, .52), (0, 3.05, 1.35), (0, 3.7, 1.66)], (.44, .16), (.36, .1), 'green'); joint_(t, (0, 3.98, 1.22), .42, .48)
        # shin: a piston in a coil spring, so it hops
        k, f = V((0, 3.98, 1.22)), V((0, 3.55, -H+.35)); d = (f-k).normalized(); L = (f-k).length; horn(t, [k, k+d*L*.2+V((0, .1, 0)), k+d*L*.42], (.46, .56), (.4, .4), 'steel'); t.rod(k+d*L*.4, k+d*L*.97, .15, 'steel_e', 18)
        u = V((1, 0, 0)); v = d.cross(u).normalized(); N = 6*16; sweep(t, [tuple(k+d*L*(.44+.36*i/N)+(u*C_(i*math.tau/16)+v*S1(i*math.tau/16))*.32) for i in range(N+1)], .07, 'copper_e', 8)
        q = B(); q.lathe([(L*.42, .4, 'steel_e'), (L*.445, .42, 'gun')], ax='z'); q.lathe([(L*.79, .42, 'gun'), (L*.82, .44, 'steel_e'), (L*.86, .24, 'steel_e')], ax='z'); bmesh.ops.transform(q.bm, matrix=Mx.Translation(k) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=q.bm.verts); t.add(q.bm)
        t.lathe([(-H, .5, 'black'), (-H+.12, .66, 'black'), (-H+.24, .62, 'gun'), (-H+.42, .3, 'steel_e'), (-H+.6, .2, 'steel_e')], ax='z', c=(0, f.y, 0), seg=30); at(b, t, a-90, (0, 0, H))
    b.lathe([(H-1.75, .5, 'steel_e'), (H-1.7, .62, 'steel'), (H-1.4, .62, 'steel_e'), (H-1.38, .46, 'gun'), (H-.95, .46, 'gun')], ax='z'); c = claw_(4, 1.28, 2.5, 0 if load else -.12); at(b, c, 45, (0, 0, H-1.85))
    if load: gear_(b, (0, 0, H-1.85-1.65))
    return lampb(b, (0, -2.0, H+.55), (0, -1, 0))


# ---------- C: a lump on one broad track, the item carried in its jaws like a dog with a bone ----------
def c_all(load):
    b = B(); r, ya, yb, w = 1.25, -2.1, 1.5, 1.15; zc = r+.22
    per = 2*(yb-ya)+math.tau*r; n = 26
    for k in range(n):
        d = per*k/n
        if d < yb-ya: p, a = (ya+d, zc-r), 180
        elif d < yb-ya+math.pi*r: q = (d-(yb-ya))/r; p, a = (yb+S1(q)*r, zc-C_(q)*r), 180-q/D2R*-1
        elif d < 2*(yb-ya)+math.pi*r: p, a = (yb-(d-(yb-ya)-math.pi*r), zc+r), 0
        else: q = (d-2*(yb-ya)-math.pi*r)/r; p, a = (ya-S1(q)*r, zc+C_(q)*r), q/D2R
        t = B(); t.hull([(s*x, u, z) for s in (-1, 1) for x, u, z in ((w, -.2, -.02), (w, .2, -.02), (w, -.2, .12), (w, .2, .12))], 'gun', .04); t.hull([(s*x, u, z) for s in (-1, 1) for x, u, z in ((w*.96, -.1, .1), (w*.96, .1, .1), (w*.9, -.05, .24), (w*.9, .05, .24))], 'black', .02); [t.rod((s*w*.9, -.23, .05), (s*w*.9, .23, .05), .09, 'steel_e', 10) for s in (-1, 1)]; at(b, t, a, (0, *p), 'X')
    for y in (ya, yb): b.lathe([(-w*.8, r*.5, 'steel_e'), (-w*.78, r*.9, 'steel'), (w*.78, r*.9, 'steel_e'), (w*.8, r*.5, 'gun')], ax='x', c=(0, y, zc), seg=36)
    b.lathe([(-w*.7, .45, 'steel_e'), (w*.7, .45, 'steel_e')], ax='x', c=(0, (ya+yb)/2, zc-r*.55)); 
    for s in (-1, 1):       # side frames with a moulded rim
        O = [(s*1.36, y, z) for y, z in ((ya-.5, zc-.35), (ya-.35, zc+.45), (ya+.6, zc+.85), (yb-.4, zc+.85), (yb+.4, zc+.4), (yb+.45, zc-.35), (yb-.5, zc-.7), (ya+.5, zc-.7))]; b.hull([(x+q*.13, y, z) for x, y, z in O for q in (-1, 1)], 'steel', .07, 'dark', ins=.2, dep=-.06, minA=2)
        for y in (ya, yb): b.lathe([(-.1, .5, 'steel_e'), (.14, .46, 'steel'), (.26, .3, 'green_e'), (.3, .1, 'gun')] if s > 0 else [(-.3, .1, 'gun'), (-.26, .3, 'green_e'), (-.14, .46, 'steel'), (.1, .5, 'steel_e')], ax='x', c=(s*1.5, y, zc), seg=30)
    # the lump
    S0 = [(-3.0, 3.9, .7, .6, .5, 2.4), (-2.7, 3.9, 1.35, 1.1, .75, 2.7), (-1.5, 3.95, 1.78, 1.75, .95, 3.0), (0, 4.0, 1.82, 1.8, .95, 3.0), (1.3, 3.95, 1.62, 1.35, .9, 2.8), (2.1, 3.85, 1.25, .95, .75, 2.6), (2.35, 3.8, .85, .6, .5, 2.4)]
    _, S = shell_(b, S0, (-1.95, .55)); [hoop(b, near_(S, y), .13, .09) for y in (-2.05, .65)]; [eye_(b, (s*.62, 2.2, 4.2), .4, (s*.16, 1, .12)) for s in (-1, 1)]; horns_(b, (0, .3, 5.55), .8, .95)
    for k in range(4): horn(b, [(-.62, -1.35+k*.32, 5.66), (0, -1.35+k*.32, 5.8), (.62, -1.35+k*.32, 5.66)], (.12, .16), (.12, .16), 'gun', (0, 1, 0))      # louvres
    b.lathe([(-1.5, .3, 'steel_e'), (-1.45, .5, 'steel'), (1.45, .5, 'steel_e'), (1.5, .3, 'gun')], ax='x', c=(0, 2.0, 3.25), seg=30)
    o = 0 if load else -.1
    for s in (-1, 1):
        b.lathe([(2.75, .3, 'steel_e'), (2.8, .46, 'steel'), (3.7, .46, 'steel_e'), (3.75, .3, 'gun')], ax='z', c=(s*1.2, 2.25, 0), seg=30); horn(b, [(s*1.2, 2.2, 3.25), (s*(1.75+o), 3.3, 3.25), (s*(1.62+o), 4.6, 3.25), (s*(.75+o), 5.35, 3.25)], (.8, .56), (.4, .22), 'steel', (0, 0, 1))
        horn(b, [(s*(1.62+o), 2.6, 3.25), (s*(2.02+o), 3.4, 3.25), (s*(1.88+o), 4.4, 3.25)], (.5, .14), (.34, .1), 'green', (0, 0, 1))
        for y, x in ((3.3, 1.42), (4.05, 1.42), (4.8, 1.05)): b.lathe([(-.3, .1, 'black'), (-.26, .16, 'black'), (.26, .16, 'black'), (.3, .1, 'black')], ax='z', c=(s*(x+o), y, 3.25), seg=16)      # rubber teeth
        b.rod((s*.55, 2.1, 3.25), (s*(1.5+o), 3.05, 3.25), .13, 'copper_e', 14)
    if load: gear_(b, (0, 4.0, 3.25), 1.24)
    return lampb(b, (0, -2.95, 3.95), (0, -1, 0))


LOOKS = opt.get('looks', 'A,B,C').split(','); ITEMS = [f'{k}{q}' for q in LOOKS for k in ('impw', 'impl')]
for i_ in ITEMS: CON[i_] = (lambda q, l: lambda: shade(part('m', globals()[f'{q.lower()}_all'](l))))(i_[-1], i_[:4] == 'impl'); RIG[i_] = lambda a, b, t: None
