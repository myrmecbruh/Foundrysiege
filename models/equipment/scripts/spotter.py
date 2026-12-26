"""The Spotter, player equipment that unlocks the overhead build mode: a small camera drone on a cable and the reel it stands on, three looks for the picker. Uses the helpers of drone.py.
Units as drawn: x right, y forward, z up, the reel stands on 0. Pieces: base (reel or canister), drum (turns with the cable), body, duct, rotor, eye (tilts). Player tech is mechanical: it flies on rotors and hangs on its cable, nothing floats."""
_d = open(os.path.join(ROOT, 'drone/scripts/drone.py'), encoding='utf-8').read(); exec(compile(_d.split('# ---------- A: a small gunship')[0], 'drone_head', 'exec'), globals())
SP_UP = 9.5        # how high the drone hangs over its reel in the pictures


def sp_put(b, t, loc=(0, 0, 0), a=0, ax='Z'): bmesh.ops.transform(t.bm, matrix=Mx.Translation(loc) @ Mx.Rotation(a*D2R, 4, ax), verts=t.bm.verts); return b.add(t.bm)


def sp_tube(b, P, r, m='black', n=12):       # one smooth skin along a path
    P = [V(p) for p in P]; t = bmesh.new(); R = []; u = V((1, 0, 0))
    for i, p in enumerate(P):
        d = (P[min(i+1, len(P)-1)]-P[max(i-1, 0)]).normalized(); u = (u-d*u.dot(d)).normalized(); w = d.cross(u); R.append([t.verts.new(p+u*r*C_(k*math.tau/n)+w*r*S1(k*math.tau/n)) for k in range(n)])
    for A, B_ in zip(R, R[1:]):
        for k in range(n): t.faces.new((A[k], A[(k+1) % n], B_[(k+1) % n], B_[k])).material_index = MI[m]
    for e in (R[0], R[-1]): t.faces.new(e).material_index = MI[m]
    bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(t)


def sp_curve(p0, p1, p2, p3, n=36): p0, p1, p2, p3 = map(V, (p0, p1, p2, p3)); return [p0*(1-t)**3+p1*3*t*(1-t)**2+p2*3*t*t*(1-t)+p3*t**3 for t in (i/n for i in range(n+1))]


def sp_lens(b, c, r, y0, ax='y'):        # a stepped barrel with a recessed warm glass
    return b.lathe([(y0-r*1.1, r*.9, 'gun'), (y0-r*.9, r*1.12, 'steel_e'), (y0-r*.2, r*1.12, 'steel'), (y0-r*.1, r*1.24, 'green'), (y0+r*.12, r*1.24, 'green_e'), (y0+r*.22, r*1.08, 'steel_e'), (y0+r*.22, r*.88, 'black'), (y0-r*.1, r*.8, 'black'), (y0-r*.1, r*.62, 'eye'), (y0+r*.06, r*.3, 'eye'), (y0+r*.09, .02, 'eye')], ax=ax, c=c)


def sp_drum(R, W, m='black'):      # wound cable between two cheeks, lying along x
    n = 9; pr = [(-W-.3, R*.35, 'steel_e'), (-W-.3, R*1.22, 'steel'), (-W, R*1.22, 'steel_e')]
    for i in range(n):
        x = -W+2*W*i/n; w = 2*W/n; pr += [(x+w*.05, R*.88, m), (x+w*.25, R*.98, m), (x+w*.5, R, m), (x+w*.75, R*.98, m), (x+w*.95, R*.88, m)]
    pr += [(W, R*1.22, 'steel'), (W+.3, R*1.22, 'steel_e'), (W+.3, R*.35, 'steel_e')]; return B().lathe(pr, ax='x', seg=40)


# ---------- A: tri-copter with a ball camera under its hub, standing on an open cable reel ----------
def a_base():
    b = B(); b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((3.0, 2.3, 0), (3.0, -2.3, 0), (3.2, 2.0, .7), (3.2, -2.0, .7), (2.7, 1.7, 1.0), (2.7, -1.7, 1.0))], 'dark', .16)
    for s in (-1, 1):
        b.hull([(s*x, y, z) for x in (2.25, 2.85) for y, z in ((-1.9, .8), (1.9, .8), (1.15, 3.1), (.55, 3.9), (-.55, 3.9), (-1.15, 3.1))], 'steel', .16, 'gun', ins=.32, dep=-.1, minA=3)
        b.lathe([(s*2.8, .95, 'steel_e'), (s*3.05, .95, 'green'), (s*3.3, .8, 'green_e'), (s*3.35, .45, 'steel_e'), (s*3.7, .4, 'copper')][::s], ax='x', c=(0, 0, 2.6))
    b.rod((-2.4, 0, 3.75), (2.4, 0, 3.75), .24, 'steel_e', 16); ring(b, [(3.45, .34, 'steel_e'), (3.45, .62, 'steel'), (4.15, .56, 'copper'), (4.3, .4, 'copper_e'), (4.15, .3, 'black')], c=(0, 0, 0)); return lampb(b, (2.0, 2.15, .5), (0, 1, 0))


def a_body():
    b = B(); b.lathe([(-.9, .5, 'gun'), (-.75, 1.15, 'steel_e'), (-.3, 1.35, 'dark'), (.35, 1.35, 'dark_e'), (.5, 1.25, 'green'), (.72, 1.15, 'green_e'), (.9, .85, 'steel_e'), (1.1, .4, 'steel'), (1.15, .1, 'gun')], ax='z')
    for a in (30, 150, 270):
        t = B(); t.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.5, .9, -.35), (.5, .9, .45), (.26, 2.2, -.1), (.26, 2.2, .3))], 'steel', .1); sp_put(b, t, a=a-90)
        u = V((C_(a*D2R), S1(a*D2R), 0))*3.55; sp_put(b, duct_(1.35, .55), u); sp_put(b, rot_(1.05, 5), u, a)
    for s in (-1, 1): b.hull([(s*x, y, z) for x in (1.02, 1.3) for y, z in ((-.45, -.4), (.45, -.4), (.35, -1.95), (0, -2.2), (-.35, -1.95))], 'steel', .08)
    return b


def a_eye(): b = B(); n = 14; b.lathe([(-1.0*C_(math.pi*(i+.02)/(n+.04)), S1(math.pi*(i+.02)/(n+.04)), 'dark' if i % 7 else 'dark_e') for i in range(n+1)], ax='x', seg=36); b.rod((-1.32, 0, 0), (1.32, 0, 0), .3, 'copper_e', 18); return sp_lens(b, (0, 0, 0), .58, 1.0)


def a_all():
    b = a_base(); sp_put(b, sp_drum(1.35, 1.9), (0, 0, 2.3)); D = V((.0, 0, SP_UP)); sp_put(b, a_body(), D); sp_put(b, a_eye(), D+V((0, 0, -1.75)), -28, 'X')
    return sp_tube(b, sp_curve((0, 0, 4.0), (0, 0, 6.2), (-.4, -2.8, SP_UP-3.6), (0, -.85, SP_UP-.55)), .13)


# ---------- B: lantern, one big fan round a tall core, five lenses about its foot; its core drops back into a canister and the ring rests on three saddles ----------
def b_base():
    b = B(); ring(b, [(0, 1.6, 'gun'), (0, 2.5, 'steel_e'), (.4, 2.75, 'steel'), (.9, 2.75, 'dark'), (3.1, 2.75, 'dark_e'), (3.3, 2.95, 'green'), (3.75, 2.95, 'green_e'), (4.0, 2.7, 'steel_e'), (4.0, 2.2, 'steel_e'), (3.6, 2.0, 'black'), (.6, 1.7, 'black')], 48)
    b.lathe([(.05, 1.75, 'gun'), (.7, 1.75, 'gun'), (.9, 1.2, 'steel_e'), (1.6, 1.1, 'copper'), (1.8, .5, 'copper_e'), (1.8, .3, 'black')], ax='z')
    for k in range(4):
        t = B(); t.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.55, 2.6, .5), (.55, 2.6, 3.0), (.42, 3.15, .75), (.42, 3.15, 2.7))], 'steel', .14); sp_put(b, t, a=45+k*90)
    for k in range(3):       # saddles that catch the fan ring when the core has dropped in
        t = B(); t.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.5, 2.6, 2.7), (.5, 3.2, 2.9), (.5, 2.5, 3.9), (.4, 2.75, 4.6), (.4, 3.75, 4.6), (.4, 3.75, 4.25))], 'steel', .1); t.hull([(s*.36, y, z) for s in (-1, 1) for y, z in ((2.85, 4.55), (3.7, 4.55), (3.62, 4.8), (2.95, 4.8))], 'black', .05); sp_put(b, t, a=90+k*120)
    return lampb(b, (0, 2.8, 2.0), (0, 1, 0))


def b_body():
    b = B(); b.lathe([(-3.0, .35, 'copper_e'), (-2.9, 1.0, 'steel_e'), (-2.7, 1.28, 'steel'), (-1.5, 1.28, 'dark'), (-1.35, 1.1, 'steel_e'), (-.6, .85, 'gun'), (.7, .85, 'dark'), (.95, .95, 'green'), (1.25, .85, 'green_e'), (1.6, .5, 'steel_e'), (1.75, .1, 'steel')], ax='z', seg=40)
    for k in range(5): t = B(); sp_lens(t, (0, 0, -2.1), .46, 1.42); sp_put(b, t, a=k*72)
    ring(b, [(-.75, 3.0, 'steel_e'), (-.75, 3.3, 'steel'), (-.45, 3.62, 'dark'), (.4, 3.62, 'dark_e'), (.5, 3.74, 'green'), (.8, 3.68, 'green_e'), (.95, 3.4, 'steel_e'), (.8, 3.1, 'gun'), (0, 2.95, 'gun')], 60)
    for k in range(6): a = k*math.pi/3+.3; u = V((C_(a), S1(a), 0)); strut(b, u*.7+V((0, 0, -.55)), u*3.15+V((0, 0, -.55)), .16, .62, 'steel', .04)
    for k in range(7): a = k*math.tau/7; u = V((C_(a), S1(a), 0)); w = V((-u.y, u.x, 0)); b.hull([u*r+w*s*c+V((0, 0, .25+s*z+q)) for r, c, z in ((.8, .3, .26), (2.86, .42, .1)) for s in (-1, 1) for q in (0, .06)], 'steel', 0)
    return b


def b_all():
    b = b_base(); D = V((0, 0, SP_UP+.3)); sp_put(b, b_body(), D); return sp_tube(b, sp_curve((0, 0, 1.8), (0, 0, 4.4), (.5, .3, SP_UP-4.6), (0, 0, SP_UP-2.6)), .15)


# ---------- C: kestrel, an armoured wing with two fans in it and one in the tail; one big eye in front; it perches on an arm over a winch ----------
def c_base():
    b = B(); b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((2.2, 2.6, 0), (2.2, -2.8, 0), (2.4, 2.2, .7), (2.4, -2.5, .7), (1.9, 1.9, 1.1), (1.9, -2.2, 1.1))], 'dark', .18)
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((1.7, -2.3, 1.0), (1.7, -.4, 1.0), (1.3, -2.3, 3.0), (1.3, -1.2, 3.3), (1.5, -.5, 1.9))], 'steel', .2, 'gun', ins=.3, dep=-.1, minA=2.5)
    P = sp_curve((0, -1.7, 2.7), (0, -2.0, 4.8), (0, -1.0, 5.4), (0, .3, 5.5), 10); W = [.62-.03*i for i in range(11)]
    for i in range(10): p, q = P[i], P[i+1]; b.hull([(s*w, *(e+(q-p).normalized().cross(V((1, 0, 0)))*h*w*.8).yz) for e, w in ((p, W[i]), (q, W[i+1])) for s in (-1, 1) for h in (-1, 1)], 'steel' if i < 7 else 'steel_e', .0 if 0 < i < 9 else .05)
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((1.25, .1, 5.25), (1.25, 1.0, 5.25), (1.35, 0, 5.7), (1.35, 1.1, 5.7))], 'green', .1); b.rod((-.8, .5, 5.2), (.8, .5, 5.2), .3, 'copper_e', 18); return lampb(b, (1.5, 2.45, .5), (0, 1, 0))


def c_body():
    b = B(); O = [(0, 2.3), (1.5, 2.1), (3.3, 2.0), (4.85, 1.2), (5.2, 0), (4.8, -1.3), (3.3, -1.95), (1.6, -1.8), (.9, -3.6), (.45, -4.6), (0, -4.7)]
    out = O+[(-x, y) for x, y in O[-2:0:-1]]; F = [(s*3.15, 0) for s in (-1, 1)]; R = 1.42
    # the wing: every fan sits in a ring that swells out of a spar; a spine joins them
    for x, y in F: ring(b, [(-.5, R-.05, 'steel_e'), (-.52, R+.2, 'steel'), (-.25, R+.52, 'dark'), (.2, R+.55, 'dark_e'), (.42, R+.38, 'green'), (.6, R+.2, 'green_e'), (.62, R, 'steel_e'), (.4, R-.1, 'gun'), (-.1, R-.14, 'gun')], 48, (x, y, 0))
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((1.0, 2.0, -.55), (1.15, 2.0, .35), (1.5, .8, -.6), (1.5, .8, .5), (1.4, -1.4, -.5), (1.4, -1.4, .55), (.7, -2.4, -.3), (.7, -2.4, .45), (.7, .9, .95), (.6, -1.3, .95))], 'dark', .2)
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.95, 1.9, .3), (.6, 1.5, .85), (.62, .7, 1.12), (.5, -1.6, 1.1), (.85, -1.6, .75), (1.1, .7, .75))], 'steel', .16)
    b.hull([(s*x, y, z) for s in (-1, 1) for x, y, z in ((.6, -2.0, -.2), (.6, -2.0, .4), (.3, -3.6, -.08), (.3, -3.6, .28))], 'steel', .1)
    ring(b, [(-.3, .85, 'steel_e'), (-.3, 1.0, 'steel'), (-.1, 1.18, 'dark'), (.2, 1.18, 'dark_e'), (.32, 1.1, 'green'), (.44, 1.0, 'green_e'), (.44, .88, 'steel_e'), (.1, .8, 'gun')], 40, (0, -4.5, .1))
    for (x, y, z, r, n) in ((-3.15, 0, 0, 1.2, 5), (3.15, 0, 0, 1.2, 5), (0, -4.5, .1, .74, 5)):
        for k in range(3): a = k*math.tau/3+.5; u = V((C_(a), S1(a), 0)); strut(b, V((x, y, z-.32))+u*.2, V((x, y, z-.32))+u*(r+.14), .16, .26, 'steel', .03)
        sp_put(b, rot_(r, n), (x, y, z-.05), 25)
    for s in (-1, 1): b.hull([(s*x, y, z) for x in (1.02, 1.28) for y, z in ((1.6, -.45), (1.6, .3), (2.75, .32), (3.0, 0), (2.75, -.4))], 'steel', .08)
    return b


def c_eye(): b = B(); b.lathe([(-.98, .7, 'copper_e'), (-.9, .92, 'steel_e'), (-.6, .98, 'dark'), (.6, .98, 'dark_e'), (.9, .92, 'steel_e'), (.98, .7, 'copper_e')], ax='x', seg=40); return sp_lens(b, (0, 0, 0), .68, 1.05)


def c_all():
    b = c_base(); sp_put(b, sp_drum(.95, 1.35), (0, 1.0, 2.0)); [b.hull([(s*x, y, z) for x in (1.7, 1.95) for y, z in ((.1, 1.0), (1.9, 1.0), (1.5, 2.4), (.5, 2.4))], 'steel', .1) for s in (-1, 1)]
    D = V((0, .5, SP_UP)); sp_put(b, c_body(), D, 0); sp_put(b, c_eye(), D+V((0, 2.6, -.05)), -30, 'X')
    return sp_tube(b, sp_curve((0, 1.95, 2.0), (0, 2.1, 4.0), (0, 1.0, 4.4), (0, .5, 5.2), 16)+sp_curve((0, .5, 5.2), (0, .3, 6.6), (.3, -.6, SP_UP-2.2), (0, -.2, SP_UP-.55), 26)[1:], .12)


LOOKS = opt.get('looks', 'A,B,C').split(','); ITEMS = [f'spot{q}' for q in LOOKS]
for q, i_ in zip(LOOKS, ITEMS): CON[i_] = (lambda f: lambda: shade(part('m', f())))(globals()[q.lower()+'_all']); RIG[i_] = lambda a, b, t: None
