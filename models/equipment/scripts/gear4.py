"""Second round of four pieces after the user's notes (Dec 27), read by gear2.py: glidn Glider frame, rackn Drone rack, tapn Power tap, decoyn Decoy beacon.
Notes: "Extending bug-inspired glider wings. Big enough to be believable" / "Like B but flip the drone on their sides and fold in their arms like tight deployable packages" /
"Integrate cables from A, ring from B, and coil/cap from C" / "Goofy clockwork walking distraction machine with horn and cymbals"."""
M['film'] = plain('film', '#d9a95a', 0, .22, 0, .42); M['film2'] = plain('film2', '#9fb86a', 0, .22, 0, .45)
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


def drawn(b, p, q, r, n=3, m='steel', c='green'):      # a telescope of n tubes from p to q, a collar where each comes out
    p, q = V(p), V(q); L = (q-p).length; t = B(); P_ = []
    for i in range(n): a, e = L*i/n, L*(i+1)/n; w = r*(1-.24*i); P_ += [(a, w*1.0, 'steel_e'), (a+.1, w, m), (e-.45, w, m), (e-.43, w*1.28, 'steel_e'), (e-.32, w*1.32, c), (e-.12, w*1.32, c+'_e'), (e-.02, w*1.1, 'steel_e')]
    t.lathe([(0, r*.5, 'gun')]+P_+[(L, r*.1, 'steel_e')], ax='z', seg=22); return aim_(b, t, p, q-p)


def bugwing(b, H, tip, back, lead, trail, camber=.5, veins=9, film='film', tele=3, r=.26, n=30, k=9, long=(.3, .62)):
    """a wing from hinge H to tip; back = the way the chord runs; lead(u), trail(u) how far it reaches before and behind the spar"""
    H, tip, back = V(H), V(tip), V(back).normalized(); L = tip-H; up = L.normalized().cross(back).normalized(); up = up if up.z > 0 else -up
    P = lambda u, v: H+L*u+back*(-lead(u)+(lead(u)+trail(u))*v)+up*(camber*4*v*(1-v)*(1-.5*u)+.16*math.sin(v*22)*(.4+u)*(v > .12))
    G = [[P(.04+.96*i/n, j/k) for j in range(k+1)] for i in range(n+1)]; sheet(b, G, film, .035)
    drawn(b, H, H+L*.97, r, tele); rim = [g[0] for g in G]+[g[-1] for g in G[::-1]]; sp_tube(b, rim, .1, 'steel_e', 8)
    for i in range(1, veins+1): u = .06+.88*i/(veins+1); sp_tube(b, [P(min(1, u+.05*v), v)+up*.03 for v in [j/10 for j in range(11)]], .06, 'gun', 7)
    for v in long: sp_tube(b, [P(.05+.93*i/20, v)+up*.03 for i in range(21)], .075, 'gun', 7)
    return P


def hinge(b, c, r=.75, d=(0, 1, 0)): t = B(); t.lathe([(-.6, r*.6, 'gun'), (-.5, r, 'steel_e'), (-.2, r*1.05, 'steel'), (.2, r*1.05, 'green'), (.45, r*.95, 'green_e'), (.55, r*.5, 'copper_e'), (.75, r*.35, 'copper')], ax='z', seg=36); return aim_(b, t, c, d)


def spine(b, z0, z1, w=.95):      # the pack between the wings: a ribbed, tapering back like a thorax
    g_back(b, z0+.5, z1-.4, -1.7, 1.2); n = 7
    for i in range(n): z = z0+(z1-z0)*(i+.5)/n; q = .65+.5*math.sin(math.pi*(i+.6)/n); h = (z1-z0)/n*.47; b.lathe([(z-h, w*q*.8, 'gun'), (z-h*.85, w*q*1.02, 'steel_e'), (z-h*.2, w*q*1.12, 'green' if i in (n-1, n-2) else 'dark'), (z+h*.6, w*q*1.08, 'dark_e' if i < n-2 else 'green_e'), (z+h*.9, w*q*.95, 'steel_e'), (z+h, w*q*.7, 'gun')], ax='z', c=(0, -.35, 0), seg=40)
    return b


bell = lambda a, w, p=1.0: (lambda u: a*max(.02, math.sin(math.pi*min(1, max(0, u))**p))**w)


def glidn_a():      # dragonfly: two pairs of long narrow wings, each run out on its own telescope
    b = spine(B(), 0, 6.6)
    for s in (-1, 1):
        for z, tp, w in ((5.6, (15.5, 1.6, 8.8), 1.0), (3.9, (14.0, 3.0, 3.6), 1.15)):
            hinge(b, (s*1.25, .25, z)); bugwing(b, (s*1.4, .35, z), (s*tp[0], tp[1], tp[2]), (0, .45, -1), bell(.45, .5), lambda u, w=w: w*(1.1+1.5*math.sin(math.pi*min(1, .12+u*.86))**.7), .35, 13, tele=4, r=.3); strut(b, (s*.7, .3, z-1.0), (s*2.9, .6, z+(tp[2]-z)*.13-.18), .2, .26, 'copper_e', .04)
    return b


def glidn_b():      # beetle: two hard wing cases swing open, broad creased wings slide out from under them
    b = spine(B(), .2, 6.2, 1.05)
    for s in (-1, 1):
        hinge(b, (s*1.0, .2, 5.9), .8); G = []; n, k = 18, 12       # the case
        for i in range(n+1): u = i/n; c = V((s*(1.0+4.6*u), .8+.7*u, 6.0+5.0*u-.9*u*u)); w = 1.75*math.sin(math.pi*(.1+.86*u))**.6; d = V((-s*.72, 0, .7)); G.append([c+d*w*x+V((0, 1.25*(1-x*x)*math.sin(math.pi*(.08+.9*u))**.5, 0)) for x in [-1+2*j/k for j in range(k+1)]])
        sheet(b, G, 'green', .13); sp_tube(b, [g[0] for g in G]+[g[-1] for g in G[::-1]], .15, 'steel_e', 10); [sp_tube(b, [g[j]+V((0, .14, 0)) for g in G[1:-1]], .06, 'steel_e', 7) for j in (4, 6, 8)]
        hinge(b, (s*1.35, -.1, 4.7), .6); bugwing(b, (s*1.4, 0, 4.7), (s*15.0, 1.4, 6.4), (0, .3, -1), bell(.7, .6), lambda u: 1.0+4.4*math.sin(math.pi*min(1, .16+.8*u))**.8, .7, 8, tele=4, r=.34, long=(.28, .52, .76))
        for u in (.36, .68): p = V((s*1.4, 0, 4.7)).lerp(V((s*15, 1.4, 6.4)), u); b.lathe([(-.4, .3, 'gun'), (-.3, .55, 'copper'), (.3, .55, 'copper_e'), (.4, .3, 'gun')], ax='y', c=tuple(p), seg=24)
    return b


def glidn_c():      # locust: a stiff narrow fore wing, behind it a huge fan on ribs that spread from one hinge
    b = spine(B(), 0, 6.4)
    for s in (-1, 1):
        H = V((s*1.4, .3, 5.0)); hinge(b, H-V((s*.15, 0, 0)), .95); T = []; N_ = 11
        for i in range(N_+1): a = (24-i*8.6)*D2R; L = 14.0*(1-.0038*i*i); T.append(H+V((s*L*C_(a), 1.2+.12*i, L*S1(a))))
        G = []
        for i in range(N_):
            for q in ((0, .5) if i < N_-1 else (0, .5, 1)): e = T[i].lerp(T[i+1], q); f = -.35 if q == .5 else 0; G.append([H+(e-H)*w*(1-.035*(q == .5)*w)+V((0, f*w+.8*math.sin(math.pi*w), 0)) for w in (.07, .2, .35, .5, .65, .8, .92, 1)])
        sheet(b, G, 'film2', .035)
        for i, t in enumerate(T): sp_tube(b, [H+(t-H)*w+V((0, .8*math.sin(math.pi*w), 0)) for w in [j/12 for j in range(13)]], .15 if i % 3 == 0 else .09, 'steel_e' if i % 3 == 0 else 'gun', 9)
        sp_tube(b, [g[-1] for g in G], .07, 'copper_e', 7); [sp_tube(b, [g[j] for g in G], .05, 'gun', 6) for j in (3, 5)]
        bugwing(b, H+V((0, -.5, .5)), H+V((s*15.4, .4, 9.2)), (0, .2, -1), bell(.35, .5), lambda u: .5+1.1*math.sin(math.pi*min(1, .1+.86*u)), .3, 10, 'green' if 0 else 'film', tele=4, r=.34, long=(.45,))
    return b


# ---------- Drone rack: folded Imps ----------
_a = _i.split('def a_all(load):')[1].split('# ---------- B: a hopper')[0]
_a = _a.replace('0 if load else -.12', '-.62').replace('J = [(0, -1.5, 5.1), (0, -2.35, 7.0), (0, -.1, 8.35), (0, 2.6, 7.6)]', 'J = [(0, -1.5, 5.0), (0, .75, 5.2), (0, -1.9, 5.75), (0, -.1, 6.1)]'); _p = 'at(b, c, 60, (0, 2.95, 6.75)); horn(b, [(0, 2.6, 7.6), (0, 2.92, 7.3), (0, 2.95, 6.85)], (.5, .5), (.46, .46), \'steel_e\')'
assert _p in _a and 'J = [(0, -1.5, 5.0)' in _a; exec(compile('def imp_fold(load=False):'+_a.replace(_p, 'put(b, c, (0, .15, 6.1), rx=90, rz=0, s=.8)'), 'imp_fold', 'exec'), globals())


def fold(b, M4, s=.58):      # one folded Imp, its middle at 0, then laid by M4
    t = imp_fold(); bmesh.ops.transform(t.bm, matrix=M4 @ Mx.Scale(s, 4) @ Mx.Translation((0, 0, -3.1)), verts=t.bm.verts); return b.add(t.bm)


rot = lambda ax, a: Mx.Rotation(a*D2R, 4, ax)


def cell(b, z0, z1, r=1.2): return b.lathe([(z0, r*.8, 'gun'), (z0+.1, r*1.08, 'steel_e'), (z0+.6, r*1.16, 'steel'), (z0+.8, r*1.04, 'steel_e'), (z0+.9, r, 'dark'), (z1-1.4, r, 'dark_e'), (z1-1.3, r*1.12, 'green'), (z1-.6, r*1.12, 'green_e'), (z1-.2, r*.66, 'steel_e'), (z1, r*.25, 'copper_e')], ax='z', seg=44)


def clasp(b, c, r, y0, y1):      # a sprung strap round a wheel lying flat: a C of plate open to the front
    return g_sec(b, [(y0, r, 'steel_e'), (y0, r+.28, 'steel_e'), (y1, r+.28, 'green'), (y1, r, 'steel_e')], *c)


def rackn_a():      # an Imp on its side against each flank of the battery, wheel down in a round cradle, strapped
    b = cell(B(), 0, 6.6); g_back(b, 1.0, 6.0, -2.0, 1.4); g_sym(b, [(.9, -1.6, 1.0), (.9, -.8, 1.0), (.9, -1.6, 5.4), (.9, -.8, 5.4)], 'steel', .1)
    for s in (-1, 1):
        x = s*3.1; fold(b, Mx.Translation((x+s*.35, .5, 3.0)) @ rot('Y', s*90)); c = (x, .55, 0)
        ring(b, [(.55, 1.2, 'gun'), (.55, 1.6, 'steel_e'), (.9, 1.7, 'steel'), (1.35, 1.72, 'green'), (1.5, 1.6, 'green_e'), (1.5, 1.42, 'gun'), (1.0, 1.36, 'gun'), (1.0, .3, 'gun'), (.55, .3, 'gun')], 52, c); strut(b, (s*.9, 0, 1.0), (s*2.0, .4, 1.0), .7, .5, 'steel', .08)
        horn(b, [(s*.9, .1, 5.6), (s*2.2, .4, 5.75), (s*3.3, .55, 5.5)], (.9, .34), (.8, .22), 'steel', (0, 1, 0)); b.lathe([(4.55, .7, 'black'), (4.8, .85, 'steel_e'), (5.2, .8, 'green'), (5.4, .5, 'green_e'), (5.5, .2, 'copper_e')], ax='z', c=c, seg=32)
    return b


def rackn_b():      # flat against the back: both Imps lie on their sides one above the other, wheels like drums in a rack, strapped in
    b = B(); H = 3.45; W = 2.45; g_back(b, .7, 2*H-.1, -1.95, 1.5)
    for z in (0, H, 2*H): g_sym(b, [(W, -1.5, z), (W-.5, 1.3, z), (W, .8, z), (W-.3, -1.5, z+.34), (W-.6, 1.3, z+.34), (W, .8, z+.26), (W, -1.5, z+.26)], 'dark', .1, 'steel', minA=5)
    for s in (-1, 1): b.rod((s*(W-.3), -1.2, .2), (s*(W-.3), -1.2, 2*H+.15), .24, 'steel_e', 20)
    for i in (0, 1):
        s = 1 if i else -1; z = H*(i+.5)+.15; fold(b, Mx.Translation((0, 0, z)) @ rot('Z', s*-90) @ rot('Y', s*90), .53) if 0 else fold(b, Mx.Translation((-s*.25, .05, z)) @ rot('Y', s*90), .53)
        for q in (-.62, .62): horn(b, [(-W+.1, -.9, z+q), (-W-.05, .7, z+q), (-1.2, 1.62, z+q), (1.2, 1.62, z+q), (W+.05, .7, z+q), (W-.1, -.9, z+q)], (.42, .12), (.42, .12), 'green', (0, 0, 1))
        b.box(-.4, .4, 1.55, 1.85, z-.9, z+.9, 'steel_e', .08)
    g_sym(b, [(1.0, -1.6, 2*H+.3), (1.0, .7, 2*H+.3), (.7, -1.5, 2*H+.75), (.7, .5, 2*H+.75)], 'green', .12); horn(b, [(-.9, -.5, 2*H+.6), (-.8, -.5, 2*H+1.4), (.8, -.5, 2*H+1.4), (.9, -.5, 2*H+.6)], (.3, .3), (.3, .3), 'steel_e', (0, 1, 0)); return b


def rackn_c():      # saddlebags: each Imp hangs nose down, folded into a ball between two round clamps that spring open
    b = cell(B(), .6, 6.8, 1.1); g_back(b, 1.2, 6.2, -1.9, 1.35); b.rod((-4.6, -.6, 5.9), (4.6, -.6, 5.9), .26, 'steel_e', 22)
    for s in (-1, 1):
        x = s*3.55; fold(b, Mx.Translation((x, .35, 3.4)) @ rot('X', -90) @ rot('Z', 0), .56)
        for q in (-1, 1): X = x+q*1.75; horn(b, [(X, -.6, 5.9), (X, -.9, 4.9), (X, .1, 3.7)], (.42, .5), (.4, .4), 'steel', (1, 0, 0)); b.lathe([(-.16, .35, 'gun'), (-.12, .62, 'steel_e'), (.0, .7, 'green'), (.12, .62, 'green_e'), (.16, .25, 'copper_e')], ax='x', c=(X, .3, 3.5), seg=30); joint_(b, (X, -.6, 5.9), .42, .26)
    return b


# ---------- Power tap: jaws on cables, wound ring, coil with its cap ----------
def torus(b, c, R, r, d=(0, 0, 1), turns=44, blocks=4, base='weld'):      # the wound ring lying across d
    t = B(); n = 16; ring(t, [(r*C_(-i*P2/n), R+r*S1(-i*P2/n), 'gun') for i in range(n)], 64)
    for k in range(turns):
        a = k*P2/turns
        if k % (turns//blocks) not in (0, turns//blocks-1): u = V((C_(a), S1(a), 0)); w = B(); ring(w, [(-.12, r+.04, 'copper'), (0, r+.17, 'copper_e'), (.12, r+.04, 'copper'), (.12, r-.05, 'copper'), (-.12, r-.05, 'copper')], 26); aim_(t, w, u*R, V((-u.y, u.x, 0)))
    for k in range(blocks): w = B(); w.hull([(s*.34, y, z) for s in (-1, 1) for y in (R-r-.25, R+r+.28) for z in (-r-.28, r+.28)], base, .1); put(t, w, rz=(k+.5/turns*blocks*0)*360/blocks-90-180/turns)
    return aim_(b, t, c, d)


def mast(b, z0, z1, r=.8, cap=1.45):
    b.lathe([(z0, r*1.5, 'steel_e'), (z0+.3, r*1.6, 'steel'), (z0+.5, r*1.2, 'steel_e'), (z0+.6, r, 'gun'), (z1, r, 'gun'), (z1+.1, r*1.25, 'steel_e'), (z1+.35, r*1.1, 'steel')], ax='z', seg=44); g_coil(b, r+.12, .13, z0+.65, z1, int((z1-z0)/.28), 'copper', flat=False); n = 14; return b.lathe([(z1+.95-.8*C_(math.pi*(i+.02)/(n+.04)), cap*S1(math.pi*(i+.02)/(n+.04)), 'copper_e') for i in range(n+1)], ax='z', seg=48)


def lead(b, p, a, q, h, d=(0, .1, -1)):      # a heavy cable from a socket, a jaw at its end
    p, q = V(p), V(q); t = B(); t.lathe([(-.2, .4, 'gun'), (-.1, .55, 'steel_e'), (.35, .55, 'copper'), (.45, .32, 'copper_e'), (.8, .3, 'copper_e')], ax='z'); aim_(b, t, p, a); sp_tube(b, sp_curve(p+V(a).normalized()*.6, p+V(a).normalized()*h, q-V(d).normalized()*h*.8, q-V(d).normalized()*.9, 30), .23); return jaw(b, q, d)


def tapn_a():      # the ring lies flat as the body, the mast stands up through it, a jaw hangs on each side
    b = foot(B(), 2.4, 2.2, .8); b.lathe([(.8, 1.2, 'steel_e'), (1.0, 1.3, 'dark'), (3.0, 1.1, 'dark_e')], ax='z', seg=40); torus(b, (0, 0, 1.95), 2.15, .72); mast(b, 2.6, 6.0)
    for s in (-1, 1): lead(b, (s*2.3, 0, 2.75), (s*.35, 0, 1), (s*4.0, 1.0, 3.5), 2.6)
    return b


def tapn_b():      # the ring stands upright, coil and cap grow out of its top, the cables leave its hub
    b = foot(B(), 2.3, 1.7, .8); c = V((0, 0, 3.55)); torus(b, c, 1.95, .72, (0, 1, 0)); b.lathe([(-1.1, .6, 'gun'), (-1.0, 1.05, 'steel_e'), (-.2, 1.15, 'dark'), (.8, 1.05, 'steel_e'), (1.05, 1.1, 'weld'), (1.4, .95, 'weld_e'), (1.5, .3, 'gun')], ax='y', c=c, seg=44); mast(b, 6.2, 8.6, .68, 1.25)
    for s in (-1, 1): lead(b, (s*.45, 1.35, 3.55), (s*.35, 1, .15), (s*3.6, 2.0, 2.9), 1.9)
    return b


def tapn_c():      # the ring rides up on the coil like a collar on struts; a drum below holds the coiled cables, jaws clipped to it
    b = foot(B(), 2.1, 2.1, .8); b.lathe([(.8, 1.7, 'steel_e'), (1.1, 1.95, 'steel'), (1.4, 1.95, 'steel_e'), (1.5, 1.5, 'gun'), (2.7, 1.5, 'gun'), (2.8, 1.95, 'steel_e'), (3.0, 2.0, 'weld'), (3.4, 1.95, 'weld_e'), (3.5, 1.3, 'steel_e')], ax='z', seg=52); g_coil(b, 1.65, .24, 1.55, 2.7, 2.4, 'black', flat=False); mast(b, 3.4, 7.6, .8, 1.5); torus(b, (0, 0, 5.4), 2.1, .62, turns=44)
    for k in range(4): a = (k*90)*D2R; u = V((C_(a), S1(a), 0)); strut(b, u*1.7+V((0, 0, 3.4)), u*2.2+V((0, 0, 4.7)), .3, .3, 'steel', .05)
    for s in (-1, 1): lead(b, (s*1.75, .6, 2.1), (s*1, .4, .1), (s*3.0, .5, 4.2), 2.0, (s*.1, 0, 1))
    return b


# ---------- Decoy: a clockwork that walks, honks and clashes ----------
def key_(b, c, d, s=1.0):
    t = B(); t.lathe([(0, .3, 'copper'), (1.1, .26, 'copper_e'), (1.2, .4, 'steel_e'), (1.5, .4, 'steel_e')], ax='z'); [ring(t, [(-.12, .42, 'steel_e'), (-.12, .88, 'steel_e'), (.12, .88, 'steel'), (.12, .42, 'steel_e')], 34, (x, 0, 2.0), 'y') for x in (-.85, .85)]; mv(t, s=s); return aim_(b, t, c, d)


def cymbal(b, c, d, r=1.7): t = B(); t.lathe([(.2, .05, 'copper'), (.1, r*.5, 'copper'), (-.06, r-.02, 'copper'), (0, r+.03, 'copper_e'), (.05, r, 'copper_e'), (.26, r*.5, 'copper'), (.34, r*.32, 'copper_e'), (.66, r*.2, 'copper'), (.74, .1, 'steel_e'), (.95, .1, 'steel_e'), (1.0, .02, 'steel_e')], ax='z', seg=56); return aim_(b, t, c, d)


def horn_(b, P, R=1.6, m='shoot', L=2.4):      # a brass horn: tube along P, a flared bell at its end
    P = [V(p) for p in P]; C = sp_curve(*P, 26); sp_tube(b, C, .24, 'copper'); d = C[-1]-C[-2]; t = B(); n = 14; t.lathe([(L*i/n, .26+(R-.35)*(i/n)**2.4, 'copper_e') for i in range(n)]+[(L, R-.05, 'steel_e'), (L+.12, R+.1, m), (L+.3, R+.05, m+'_e'), (L+.25, R-.15, 'copper')]+[(L*i/n, .16+(R-.42)*(i/n)**2.4, 'dark') for i in range(n-1, 2, -1)]+[(.5, .01, 'black')], ax='z', seg=52); return aim_(b, t, C[-1], d)


def leg_(b, hip, knee, ankle, toe=(0, .9, 0), w=.5, pad=.8):      # two sprung bars, a big round knee, a flat splayed foot of plate
    joint_(b, hip, .5, .38); horn(b, [hip, (V(hip)+V(knee))/2+V((0, .1, 0)), knee], (w, w*1.1), (w*.8, w*.8), 'steel'); joint_(b, knee, .46, .4); horn(b, [knee, (V(knee)+V(ankle))/2, ankle], (w*.8, w*.8), (w*.6, w*.6), 'dark'); a = V(ankle); joint_(b, ankle, .32, .32)
    b.hull([V((a.x+x*pad, a.y+y, z)) for x, y in ((-.5, -.55), (.5, -.55), (-1, 1.3), (1, 1.3), (-.5, 1.75), (.5, 1.75)) for z in (0, .22)]+[V((a.x+x, a.y+y, a.z-.12)) for x in (-.22, .22) for y in (-.25, .3)], 'shoot', .08); return b


def drumbody(b, c, r, h, m='shoot'):      # an upright boiler of a body with bands
    x, y, z = c; b.lathe([(z-h, r*.55, 'gun'), (z-h*.94, r*.9, 'steel_e'), (z-h*.8, r*1.02, 'steel'), (z-h*.72, r*.98, m), (z+h*.5, r*.98, m+'_e'), (z+h*.55, r*1.06, 'steel_e'), (z+h*.7, r*1.06, 'steel'), (z+h*.74, r*.9, 'steel_e'), (z+h*.95, r*.5, 'copper'), (z+h, r*.2, 'copper_e')], ax='z', c=(x, y, 0), seg=52); return ring(b, [(z-.12, r*.95, 'steel_e'), (z-.12, r*1.05, 'steel_e'), (z+.12, r*1.05, 'steel'), (z+.12, r*.95, 'steel_e')], 52, (x, y, 0))


def decoyn_a():      # strutting bird of a machine: two long legs, a tub of a body, cymbals for hands, a horn for a hat
    b = B(); drumbody(b, (0, 0, 6.0), 1.7, 1.75)
    for s, st in ((1, 1), (-1, -1)): leg_(b, (s*.95, 0, 4.4), (s*1.25, -1.1+.7*st, 2.9), (s*1.15, .5+1.1*st, .75 if st > 0 else .55), pad=.85)
    for s in (-1, 1): joint_(b, (s*1.75, .1, 6.9), .45, .3); horn(b, [(s*1.8, .1, 6.9), (s*3.3, .8, 7.2), (s*2.9, 2.6, 7.0)], (.4, .4), (.28, .28), 'steel', (0, 0, 1)); cymbal(b, (s*1.35, 3.0, 7.0), (s, 0, 0), 1.6); b.rod((s*2.35, 3.0, 7.0), (s*2.95, 2.55, 7.0), .16, 'steel_e', 14)
    horn_(b, [(0, -.2, 7.6), (0, -1.0, 9.8), (0, -.4, 10.8), (0, 1.0, 10.6)], 1.7); key_(b, (0, -1.6, 6.0), (0, -1, 0), 1.25); [eye_(b, (s*.6, 1.55, 6.7), .42) for s in (-1, 1)]; return b


def decoyn_b():      # wind-up beast on four waddling legs: the horn is its snout, one cymbal lies on its back and another claps down on it
    b = B(); b.lathe([(-2.4, .7, 'gun'), (-2.3, 1.2, 'steel_e'), (-1.9, 1.6, 'steel'), (-1.7, 1.55, 'shoot'), (1.2, 1.55, 'shoot_e'), (1.4, 1.65, 'steel_e'), (1.8, 1.55, 'steel'), (2.1, 1.0, 'steel_e'), (2.3, .5, 'copper')], ax='y', c=(0, 0, 3.9), seg=52); [ring(b, [(y, 1.5, 'steel_e'), (y, 1.66, 'steel_e'), (y+.22, 1.66, 'steel'), (y+.22, 1.5, 'steel_e')], 52, (0, 0, 3.9), 'y') for y in (-.9, .2)]
    for s in (-1, 1):
        for y, st in ((1.2, s), (-1.4, -s)): leg_(b, (s*1.35, y, 3.3), (s*2.0, y-.3+.4*st, 2.0), (s*1.8, y+.2+.7*st, .6 if st > 0 else .5), pad=.62, w=.46)
        horn(b, [(s*.6, 1.9, 5.0), (s*1.2, 1.7, 6.3), (s*2.0, 1.2, 6.7)], (.5, .2), (.9, .16), 'steel', (0, 1, 0)); eye_(b, (s*.75, 1.9, 4.75), .45, (s*.3, 1, .25))
    horn_(b, [(0, 2.1, 3.9), (0, 3.2, 3.8), (0, 3.6, 3.9), (0, 4.3, 4.5)], 1.5, L=2.2); b.rod((0, -.3, 5.4), (0, -.3, 6.3), .3, 'copper_e', 18); cymbal(b, (0, -.3, 6.35), (0, 0, -1), 1.9); horn(b, [(0, -2.1, 4.9), (0, -3.0, 6.6), (0, -2.0, 8.2), (0, -.5, 8.0)], (.5, .5), (.3, .3), 'steel'); cymbal(b, (0, -.25, 7.15), (0, 0, 1), 1.9); joint_(b, (0, -2.1, 4.9), .5, .4); key_(b, (-1.5, -.6, 4.4), (-1, 0, .25), 1.1); return b


def decoyn_c():      # one-machine band: a tall drum on three stilts, horns both sides, cymbals clapping over its head
    b = B(); b.lathe([(4.3, .6, 'gun'), (4.4, 1.5, 'steel_e'), (4.7, 1.7, 'steel'), (4.8, 1.55, 'shoot'), (6.6, 1.55, 'shoot_e'), (6.7, 1.75, 'steel_e'), (7.0, 1.7, 'steel'), (7.1, 1.2, 'steel_e'), (7.4, .6, 'copper'), (7.8, .5, 'copper_e')], ax='z', seg=56)
    for k in range(10): a = k*P2/10; strut(b, (1.6*C_(a), 1.6*S1(a), 4.75), (1.6*C_(a+.31), 1.6*S1(a+.31), 6.7), .12, .12, 'copper_e', 0)
    for k, st in enumerate((1, -1, .2)): t = B(); leg_(t, (0, .9, 4.4), (0, 2.5+.4*st, 3.0+.4*st), (0, 2.2+.6*st, .6 if st < .5 else 1.2), pad=.7); put(b, t, rz=k*120-30) if st < .5 else put(b, t, (0, 0, .3), rz=k*120-30)
    for s in (-1, 1): horn_(b, [(s*1.4, 0, 5.9), (s*2.4, 0, 5.8), (s*2.6, .2, 6.8), (s*3.0, .7, 7.9)], 1.35, L=2.0); horn(b, [(s*.5, 0, 7.3), (s*1.9, -.2, 8.4), (s*2.3, 0, 10.0), (s*1.2, 0, 11.0)], (.36, .36), (.26, .26), 'steel', (0, 1, 0)); cymbal(b, (s*.55, 0, 11.1), (s, 0, -.12), 1.6)
    [eye_(b, (s*.62, 1.5, 6.1), .46) for s in (-1, 1)]; key_(b, (0, -1.55, 5.7), (0, -1, 0), 1.2); return b
