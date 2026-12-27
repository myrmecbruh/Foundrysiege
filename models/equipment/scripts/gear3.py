"""The rest of the second set, read by gear2.py: range, fault, tap, heat, decoy, and the belt items patch, mineb, flareb."""


def lens(b, c, r, m='shoot', d=(0, 1, 0)):      # a stepped barrel with a glass in it, looking along d
    t = B(); t.lathe([(-r*1.6, r*.7, 'gun'), (-r*1.5, r*.95, 'steel_e'), (-r*.8, r, 'dark'), (-r*.7, r*1.2, 'steel_e'), (-r*.1, r*1.22, 'steel'), (0, r*1.32, m), (r*.3, r*1.32, m+'_e'), (r*.4, r*1.12, 'steel_e'), (r*.4, r*.92, 'black'), (r*.05, r*.86, 'black'), (r*.05, r*.72, 'eye'), (r*.2, r*.35, 'eye'), (r*.24, .02, 'eye')], ax='z', seg=44); return aim_(b, t, c, d)


def gauge(b, c, r, a=40, d=(0, 1, 0), m='weld'):      # a round dial with a needle, no marks but plain strokes
    t = B(); t.lathe([(-r*.5, r*.7, 'gun'), (-r*.45, r*.95, 'steel_e'), (-r*.1, r, 'dark'), (0, r*1.12, 'steel_e'), (r*.16, r*1.12, m), (r*.22, r*.98, m+'_e'), (r*.06, r*.9, 'black'), (r*.05, r*.86, 'dial'), (r*.05, .02, 'dial')], ax='z', seg=48)
    for k in range(7): q = (-120+40*k)*D2R; t.rod((r*.62*S1(q), r*.62*C_(q), r*.06), (r*.8*S1(q), r*.8*C_(q), r*.06), r*.03, 'black', 8)
    q = a*D2R; t.rod((-r*.2*S1(q), -r*.2*C_(q), r*.12), (r*.72*S1(q), r*.72*C_(q), r*.12), r*.045, 'shoot', 10, r*.015); t.lathe([(r*.04, r*.12, 'steel_e'), (r*.2, r*.1, 'copper_e'), (r*.22, .01, 'copper_e')], ax='z', seg=20); return aim_(b, t, c, d)


def glow_(b, c, r, m='hot', d=(0, 0, 1)): t = B(); t.lathe([(0, r*1.2, 'gun'), (.05, r*1.35, 'steel_e'), (r*.5, r*1.35, 'steel'), (r*.6, r, 'steel_e'), (r*.62, r*.92, m), (r*1.2, r*.86, m), (r*1.6, r*.55, m), (r*1.75, .02, m)], ax='z', seg=32); return aim_(b, t, c, d)


def neck(b, z1, m='shoot'): foot(b, 1.7, 1.5, .8); return b.lathe([(.8, 1.1, 'steel_e'), (1.1, 1.15, 'steel'), (1.3, .9, m), (1.6, .8, m+'_e'), (1.7, .5, 'copper_e'), (z1, .45, 'copper')], ax='z', seg=36)


# ---------- Rangefinder (sight) ----------
def range_a():      # a long cross tube: a glass at either end, one eyepiece in the middle
    b = neck(B(), 3.0); z = 3.6; b.lathe([(-4.3, .6, 'gun'), (-4.2, .95, 'steel_e'), (-3.0, 1.0, 'steel'), (-2.9, .75, 'steel_e'), (-1.4, .75, 'dark'), (-1.3, 1.05, 'shoot'), (-.9, 1.1, 'steel_e'), (.9, 1.1, 'steel'), (1.3, 1.05, 'shoot_e'), (1.4, .75, 'steel_e'), (2.9, .75, 'dark'), (3.0, 1.0, 'steel_e'), (4.2, .95, 'steel'), (4.3, .6, 'gun')], ax='x', c=(0, 0, z), seg=44)
    [lens(b, (s*3.6, 1.25, z), .72) for s in (-1, 1)]; b.lathe([(-.9, .6, 'steel_e'), (-1.6, .6, 'dark'), (-1.7, .85, 'steel_e'), (-2.2, .9, 'black'), (-2.3, .6, 'black'), (-2.0, .5, 'eye'), (-2.0, .02, 'eye')][::-1], ax='y', c=(0, 0, z)); b.lathe([(1.0, .5, 'steel_e'), (1.2, .75, 'copper'), (1.6, .75, 'copper_e'), (1.7, .4, 'steel_e')], ax='z', c=(0, 0, z), seg=28); return sp_tube(b, sp_curve((-2.2, -.7, z), (-2.2, -1.9, 2.2), (-.8, -1.6, 1.4), (-.7, -.9, 1.0), 20), .13)


def range_b():      # one telescope of drawn tubes on a hinge, a ranging wheel at its side
    b = neck(B(), 2.6); g_pair(b, [(.8, -.7, 2.4), (.8, .7, 2.4), (.8, -.5, 4.4), (.8, .5, 4.4), (1.15, -.7, 2.4), (1.15, .7, 2.4), (1.15, -.5, 4.4), (1.15, .5, 4.4)], 'steel', .08); g_sym(b, [(1.15, -.7, 2.2), (1.15, .7, 2.2), (1.15, -.7, 2.55), (1.15, .7, 2.55)], 'dark', .08); c = (0, 0, 3.8)
    b.lathe([(-3.4, .5, 'eye'), (-3.5, .55, 'black'), (-3.6, .95, 'black'), (-3.0, .95, 'steel_e'), (-2.9, .6, 'gun'), (-1.6, .62, 'dark'), (-1.5, .8, 'steel_e'), (1.0, .8, 'steel'), (1.1, .95, 'shoot'), (1.5, .95, 'shoot_e'), (1.6, 1.05, 'steel_e'), (2.9, 1.05, 'dark'), (3.0, 1.2, 'steel_e'), (3.3, 1.2, 'steel')], ax='y', c=c, seg=44); lens(b, (0, 4.4, 3.8), 1.15); b.lathe([(1.1, .4, 'copper'), (1.4, .4, 'copper_e'), (1.45, 1.1, 'steel_e'), (1.8, 1.1, 'steel'), (1.9, .85, 'shoot'), (2.0, .3, 'copper_e')], ax='x', c=c, seg=36); g_t = B(); g_teeth(g_t, 1.05, 24, -.15, .15, .12, .16); return put(b, g_t, (1.62, 0, 3.8), ry=90)


def range_c():      # three glasses on a turning plate, one swung into line
    b = neck(B(), 2.4); g_sym(b, [(.7, -.9, 2.0), (.7, -.1, 2.0), (.7, -.9, 4.4), (.7, -.1, 4.4), (.5, -.9, 5.0), (.5, -.1, 5.0)], 'dark', .14); c = V((0, 0, 4.4)); b.lathe([(-.3, 1.2, 'gun'), (-.15, 2.5, 'steel_e'), (.25, 2.6, 'steel'), (.4, 2.45, 'shoot'), (.55, 2.35, 'shoot_e'), (.6, .9, 'steel'), (.9, .7, 'copper'), (1.1, .3, 'copper_e')], ax='y', c=c, seg=64)
    for k, r in enumerate((1.0, .8, .62)): a = (90+k*120)*D2R; lens(b, c+V((1.5*C_(a), 1.4+r, 1.5*S1(a))), r)
    b.lathe([(-1.9, .55, 'eye'), (-2.0, .6, 'black'), (-2.2, .95, 'black'), (-1.7, .95, 'steel_e'), (-1.5, .7, 'dark'), (-.8, .7, 'dark')], ax='y', c=(0, 0, 5.9)); return b


# ---------- Fault finder (sight) ----------
def fault_a():      # two listening horns that swing, a gauge between them
    b = neck(B(), 3.2, 'weld'); gauge(b, (0, .9, 3.9), 1.25, 70); b.lathe([(-1.4, .5, 'gun'), (-1.3, .9, 'steel_e'), (.4, 1.1, 'dark')], ax='y', c=(0, 0, 3.9), seg=36)
    for s in (-1, 1):
        joint_(t := B(), (0, 0, 0), .5, .4); put(b, t, (s*1.35, -.4, 4.0)); sp_tube(b, sp_curve((s*1.4, -.5, 4.0), (s*2.2, -1.4, 4.2), (s*2.8, -1.4, 5.0), (s*2.9, -.2, 5.3), 18), .26, 'copper'); t = B(); n = 12; t.lathe([(2.6*i/n, .28+1.15*(i/n)**2.6, 'steel') for i in range(n)]+[(2.6, 1.45, 'steel_e'), (2.75, 1.6, 'weld'), (2.95, 1.55, 'weld_e'), (2.9, 1.35, 'steel_e')]+[(2.6*i/n, .16+1.1*(i/n)**2.6, 'black') for i in range(n-1, 2, -1)]+[(.6, .01, 'black')], ax='z', seg=44); aim_(b, t, (s*2.9, -.3, 5.3), (s*.35, 1, .12))
    return b


def fault_b():      # a flat case of three dials, two probes on curled leads
    b = foot(B(), 2.6, 1.3, .7); b.hull([(s*x, y, z) for s in (-1, 1) for y in (-1.0, .7) for x, z in ((2.2, .7), (2.7, 1.3), (2.7, 4.0), (1.6, 5.3))], 'dark', .16, 'steel', ins=.28, dep=-.08, minA=4); gauge(b, (0, 1.0, 3.5), 1.35, -50); [gauge(b, (s*1.75, .95, 1.75), .72, 60*s) for s in (-1, 1)]; [glow_(b, (s*.5, .65, 1.6), .22, 'hot' if s > 0 else 'gun', (0, 1, 0)) for s in (-1, 1)]
    for s in (-1, 1): t = B(); t.lathe([(0, .3, 'steel_e'), (.2, .4, 'weld'), (1.7, .34, 'weld_e'), (1.8, .5, 'steel_e'), (2.0, .3, 'steel'), (2.2, .14, 'copper_e'), (3.6, .04, 'copper_e')], ax='z'); put(b, t, (s*3.15, .1, 2.2)); b.rod((s*2.6, .1, 3.0), (s*3.2, .1, 3.0), .16, 'steel_e', 12); sp_tube(b, sp_curve((s*3.15, .1, 2.25), (s*3.6, .1, .6), (s*3.0, .1, .5), (s*2.3, .1, 1.2), 18), .13)
    return b


def fault_c():      # a big tuning fork in a wound clamp, a warning lamp on top
    b = neck(B(), 2.4, 'weld'); b.lathe([(2.3, .7, 'steel_e'), (2.5, 1.1, 'steel'), (2.7, .9, 'gun'), (4.1, .9, 'gun'), (4.2, 1.1, 'weld'), (4.6, 1.0, 'weld_e'), (4.7, .5, 'steel_e')], ax='z', seg=36); g_coil(b, 1.0, .11, 2.75, 4.1, 6, 'copper', flat=False)
    for s in (-1, 1): horn(b, [(0, 0, 4.7), (s*1.3, 0, 4.9), (s*1.5, 0, 6.2), (s*1.45, 0, 9.6)], (.7, .7), (.6, .44), 'steel', (0, 1, 0)); b.lathe([(8.3, .5, 'steel_e'), (8.4, .62, 'copper'), (9.0, .62, 'copper_e'), (9.1, .5, 'steel_e')], ax='z', c=(s*1.45, 0, 0))
    b.rod((0, 0, 4.6), (0, 0, 5.7), .22, 'steel_e', 16); glow_(b, (0, 0, 5.6), .55); return b


# ---------- Power tap (core) ----------
def jaw(b, c, d, m='weld'):      # a sprung clamp with toothed lips
    t = B(); t.rod((-.35, 0, 1.0), (.35, 0, 1.0), .26, 'copper_e', 18)
    for s in (-1, 1): horn(t, [(0, s*.5, -.6), (0, s*.42, .6), (0, s*.75, 1.9), (0, s*.1, 3.0)], (.62, .4), (.5, .26), 'steel'); t.hull([(q*.36, s*y, z) for q in (-1, 1) for y, z in ((.4, -.7), (.75, -.7), (.35, .5), (.68, .5))], m, .06)
    return aim_(b, t, c, d)


def tap_a():      # a fat cell in a cradle, two jaws on heavy leads
    b = foot(B(), 2.0, 1.9); b.lathe([(-2.1, 1.0, 'gun'), (-2.0, 1.5, 'steel_e'), (-1.5, 1.6, 'steel'), (-1.4, 1.4, 'weld'), (1.4, 1.4, 'weld_e'), (1.5, 1.6, 'steel_e'), (2.0, 1.5, 'steel'), (2.1, .9, 'gun'), (2.3, .6, 'copper_e')], ax='x', c=(0, 0, 2.5), seg=48); [g_sec(b, [(x, 1.42), (x, 1.75), (x+.4, 1.75), (x+.4, 1.42)], 0, 360) if 0 else b.lathe([(x, 1.4, 'steel_e'), (x+.03, 1.72, 'steel_e'), (x+.4, 1.72, 'steel'), (x+.43, 1.4, 'steel_e')], ax='x', c=(0, 0, 2.5), seg=48) for x in (-.9, .47)]
    for s in (-1, 1): b.lathe([(4.0, .4, 'gun'), (4.1, .55, 'steel_e'), (4.5, .55, 'copper'), (4.6, .3, 'copper_e'), (5.0, .28, 'copper_e')], ax='z', c=(s*.7, 0, -.05)); sp_tube(b, sp_curve((s*.7, 0, 4.7), (s*1.0, 0, 7.4), (s*3.4, 0, 7.4), (s*3.3, .6, 5.0), 26), .22); jaw(b, (s*3.3, .6, 4.6), (0, .15, -1))
    return b


def tap_b():      # a wound ring under a yoke, a plug with three round prongs in front
    b = foot(B(), 2.2, 1.6); c = V((0, -.2, 3.7)); n = 16; ring(b, [(-.75*C_(i*P2/n), 1.75+.75*S1(i*P2/n), 'gun') for i in range(n)], 64, c, 'y')
    for k in range(40):
        a = k*P2/40
        if k % 10 not in (0, 9): u = V((C_(a), 0, S1(a))); ring(t := B(), [(-.11, .8, 'copper'), (0, .92, 'copper_e'), (.11, .8, 'copper'), (.11, .7, 'copper'), (-.11, .7, 'copper')], 28); aim_(b, t, c+u*1.75, V((-u.z, 0, u.x)))
    for k in range(4): t = B(); g_sym(t, [(.34, -1.0, .8), (.34, 1.0, .8), (.34, -1.0, 2.75), (.34, 1.0, 2.75)], 'weld', .1); bmesh.ops.transform(t.bm, matrix=Mx.Translation(c) @ Mx.Rotation(k*math.pi/2+math.pi/40, 4, 'Y'), verts=t.bm.verts); b.add(t.bm)
    b.lathe([(-1.2, .6, 'gun'), (-1.1, .95, 'steel_e'), (.9, .95, 'dark'), (1.0, 1.15, 'steel_e'), (1.9, 1.15, 'steel'), (2.0, 1.0, 'black'), (2.05, .02, 'black')], ax='y', c=c, seg=44); [b.lathe([(1.9, .24, 'steel_e'), (2.0, .2, 'copper'), (3.1, .2, 'copper_e'), (3.25, .1, 'copper_e'), (3.26, .01, 'copper_e')], ax='y', c=c+V((.5*S1(k*P2/3), 0, .5*C_(k*P2/3)))) for k in range(3)]; return b


def tap_c():      # a mast that folds up: a coil with a copper cap, sockets round its foot
    b = foot(B(), 2.0, 2.0); b.lathe([(.9, 1.7, 'steel_e'), (1.3, 1.85, 'steel'), (2.6, 1.85, 'dark'), (2.7, 2.0, 'weld'), (3.1, 2.0, 'weld_e'), (3.2, 1.5, 'steel_e'), (3.4, .8, 'gun'), (6.4, .8, 'gun'), (6.5, 1.0, 'steel_e'), (6.7, .9, 'steel')], ax='z', seg=56); g_coil(b, .92, .13, 3.45, 6.4, 11, 'copper', flat=False); n = 14; b.lathe([(7.4-.85*C_(math.pi*(i+.02)/(n+.04)), 1.5*S1(math.pi*(i+.02)/(n+.04)), 'copper_e') for i in range(n+1)], ax='z', seg=48)
    for k in range(4): a = (k*90+45)*D2R; u = V((C_(a), S1(a), 0)); t = B(); t.lathe([(0, .5, 'gun'), (.1, .62, 'steel_e'), (.4, .62, 'steel'), (.45, .45, 'black'), (.15, .4, 'black'), (.15, .16, 'copper'), (.4, .12, 'copper_e'), (.42, .01, 'copper_e')], ax='z'); aim_(b, t, u*1.8+V((0, 0, 1.95)), u); strut(b, u*1.75+V((0, 0, 3.1)), u*.95+V((0, 0, 4.6)), .24, .3, 'steel', .04)
    return b


# ---------- Heat jacket (core) ----------
def heat_a():      # a stack of cooling fins round a cold flask
    b = foot(B(), 2.2, 1.9); b.lathe([(.9, 1.3, 'gun'), (1.0, 1.4, 'steel_e'), (6.3, 1.4, 'steel'), (6.6, 1.1, 'cool_b'), (7.0, .7, 'cool_b_e'), (7.1, .45, 'copper'), (7.7, .45, 'copper_e'), (7.8, .75, 'steel_e'), (8.1, .75, 'steel'), (8.2, .3, 'gun')], ax='z', seg=48)
    for i in range(11): z = 1.3+i*.44; r = 2.35-.045*abs(i-4.5)**1.7*.5; m = 'cool_b' if i in (0, 10) else 'steel'; b.lathe([(z, 1.35, 'gun'), (z+.02, r-.05, m), (z+.09, r, 'steel_e' if m == 'steel' else 'cool_b_e'), (z+.16, r-.05, m), (z+.18, 1.35, 'gun')], ax='z', seg=64)
    for k in range(3): a = (k*120+30)*D2R; b.rod((2.0*C_(a), 2.0*S1(a), 1.0), (2.0*C_(a), 2.0*S1(a), 6.1), .15, 'copper_e', 14)
    return b


def heat_b():      # a cold pipe wound round and round a waisted core, a pump on top
    b = foot(B(), 2.0, 2.0); b.lathe([(.9, 1.6, 'steel_e'), (1.2, 1.6, 'dark'), (3.4, 1.1, 'gun'), (5.6, 1.6, 'dark'), (5.8, 1.9, 'steel_e'), (6.3, 1.9, 'cool_b'), (6.6, 1.5, 'cool_b_e'), (6.7, 1.0, 'steel_e'), (7.6, 1.0, 'steel'), (7.8, .5, 'copper_e')], ax='z', seg=52)
    P = []; N = 260
    for i in range(N+1): q = i/N; z = 1.35+4.1*q; r = 1.5+.45*((z-3.4)/2.1)**2; a = q*9*P2; P.append((r*C_(a), r*S1(a), z))
    sp_tube(b, P, .2, 'copper', 12); sp_tube(b, sp_curve(P[-1], (2.8, .6, 5.6), (2.8, 0, 7.4), (.9, 0, 7.2), 20), .2, 'copper', 12); gauge(b, (0, 1.25, 7.15), .5, 30, m='cool_b'); return b


def heat_c():      # a round shell of pale tiles laid like scales, a cold blue seam between its halves
    b = foot(B(), 1.8, 1.8); c = V((0, 0, 3.7)); n = 20; b.lathe([(-2.35*C_(math.pi*(i+.02)/(n+.04)), 2.35*S1(math.pi*(i+.02)/(n+.04)), 'gun') for i in range(n+1)], ax='z', c=c, seg=56)
    for j, el in enumerate((-58, -36, -15, 15, 36, 58)):
        m = max(6, round(18*C_(el*D2R)))
        for k in range(m):
            a = (k+.5*(j % 2))*P2/m; e = el*D2R; u = V((C_(e)*C_(a), C_(e)*S1(a), S1(e))); w = V((-S1(a), C_(a), 0)); v = u.cross(w); h = .43; L = .44; o = c+u*2.36; b.hull([o+w*x*h+v*y*L+u*q for x, y in ((-1, -.55), (-1, .7), (-.6, 1), (.6, 1), (1, .7), (1, -.55), (.5, -1), (-.5, -1)) for q in (-.12, .16)], 'ceram', .05)
    ring(b, [(-.16, 2.3, 'cool'), (-.16, 2.46, 'cool'), (.16, 2.46, 'cool'), (.16, 2.3, 'cool')], 64, c); [b.lathe([(z0, 1.1, 'gun'), (z0+.1*s, 1.0, 'steel_e'), (z0+.5*s, .9, 'cool_b'), (z0+.7*s, .5, 'cool_b_e'), (z0+.75*s, .1, 'copper_e')][::s], ax='z', c=c, seg=36) for s, z0 in ((1, 2.1),)]; return b


# ---------- Decoy beacon (core) ----------
def legs(b, n, R, z, m='steel', a0=30):
    for k in range(n): t = B(); horn(t, [(0, .6, z), (0, R*.75, z+.5), (0, R*.95, z*.5), (0, R, .12)], (.5, .5), (.4, .3), m); t.lathe([(0, .5, 'black'), (.12, .55, 'steel_e'), (.3, .3, 'steel')], ax='z', c=(0, R, 0), seg=24); put(b, t, rz=a0+k*360/n)
    return b


def decoy_a():      # two howling horns back to back on a tripod, they turn
    b = legs(B(), 3, 3.0, 2.6); b.lathe([(1.7, .5, 'gun'), (1.9, 1.0, 'steel_e'), (2.8, 1.05, 'dark'), (3.0, 1.2, 'shoot'), (3.4, 1.2, 'shoot_e'), (3.5, .7, 'steel_e'), (4.4, .5, 'copper'), (4.5, .9, 'steel_e'), (5.9, .9, 'steel'), (6.0, .5, 'gun')], ax='z', seg=44); glow_(b, (0, 0, 5.95), .5, 'cool'); n = 12
    for s in (-1, 1): t = B(); t.lathe([(3.0*i/n, .4+1.3*(i/n)**2.4, 'dark') for i in range(n)]+[(3.0, 1.75, 'steel_e'), (3.15, 1.95, 'shoot'), (3.4, 1.9, 'shoot_e'), (3.3, 1.65, 'steel_e')]+[(3.0*i/n, .25+1.25*(i/n)**2.4, 'black') for i in range(n-1, 3, -1)]+[(.9, .01, 'black')], ax='z', seg=48); aim_(b, t, (0, s*.6, 5.2), (0, s, .06))
    return b


def decoy_b():      # a clockwork drummer: a wound spring lifts two hammers on to a round bell
    b = legs(B(), 4, 2.7, 1.9, a0=45); b.lathe([(1.0, .8, 'gun'), (1.2, 1.7, 'steel_e'), (2.4, 1.75, 'dark'), (2.5, 1.9, 'shoot'), (2.9, 1.9, 'shoot_e'), (3.0, 1.4, 'steel_e'), (3.1, .4, 'gun'), (4.0, .35, 'copper_e')], ax='z', seg=48); n = 10; b.lathe([(4.0, 2.1, 'steel_e'), (4.2, 2.15, 'copper_e')]+[(4.2+1.7*S1(math.pi/2*i/n), max(.02, 2.05*C_(math.pi/2*i/n)), 'copper') for i in range(1, n+1)], ax='z', seg=56); b.lathe([(5.8, .3, 'steel_e'), (6.1, .4, 'steel'), (6.3, .2, 'steel_e')], ax='z')
    for s in (-1, 1): horn(b, [(s*1.5, 0, 2.7), (s*2.9, 0, 3.0), (s*3.1, 0, 4.6), (s*2.75, 0, 5.4)], (.32, .32), (.24, .24), 'steel', (0, 1, 0)); t = B(); t.lathe([(-.55, .3, 'steel_e'), (-.45, .42, 'steel'), (.45, .42, 'steel_e'), (.55, .3, 'gun')], ax='z'); aim_(b, t, (s*2.6, 0, 5.45), (s*1, 0, .55))
    t = B(); [ring(t, [(-.1, .35, 'steel_e'), (-.1, .7, 'steel_e'), (.1, .7, 'steel'), (.1, .35, 'steel_e')], 30, (x, 0, 1.0)) for x in (-.68, .68)]; t.rod((0, 0, -.2), (0, 0, 1.0), .2, 'copper_e', 16); t.rod((-.4, 0, 1.0), (.4, 0, 1.0), .16, 'steel_e', 12); return aim_(b, t, (0, 1.8, 1.9), (0, 1, 0))


def decoy_c():      # a steel flower: six petals open round a burning lamp
    b = B(); b.lathe([(0, 1.5, 'gun'), (.1, 1.9, 'steel_e'), (.6, 1.9, 'dark'), (.9, 1.4, 'steel_e'), (1.0, .7, 'gun'), (3.0, .6, 'copper'), (3.2, 1.2, 'steel_e'), (3.8, 1.3, 'steel'), (4.1, .9, 'steel_e'), (4.2, .5, 'copper_e')], ax='z', seg=44); g_coil(b, .78, .12, 1.0, 3.1, 6, 'steel_e', flat=False); glow_(b, (0, 0, 4.1), .85, 'cool')
    for k in range(6):
        t = B(); joint_(t, (0, 1.2, 3.5), .32, .45); G = []; N_ = 10
        for i in range(N_+1): u = i/N_; y = 1.35+2.7*u; z = 3.55+.3*u+1.9*u**2.4; W = 1.25*math.sin(math.pi*(.16+.8*u))**.8; G.append([(x*W, y-.2*abs(x)**2*0, z+.38*x*x) for x in (-1, -.6, -.2, .2, .6, 1)])
        sheet(t, G, 'steel', .07); sp_tube(t, [g[0] for g in G]+[g[-1] for g in G[::-1]], .085, 'shoot', 8); sp_tube(t, [(0, 1.3+2.6*u, 3.42+.3*u+1.9*u**2.4) for u in (0, .2, .4, .6, .8, .95)], .11, 'copper_e', 10); put(b, t, rz=k*60)
    return b


# ---------- Belt: repair charge ----------
def patch_a():      # a flask of filler with a ring to pull and a broad brush of nozzles
    b = B(); b.lathe([(0, 1.5, 'gun'), (.1, 1.75, 'steel_e'), (.5, 1.8, 'steel'), (.6, 1.6, 'weld'), (3.6, 1.6, 'weld_e'), (3.8, 1.8, 'steel_e'), (4.2, 1.7, 'steel'), (5.0, .8, 'steel_e'), (5.2, .7, 'copper'), (5.8, .7, 'copper_e'), (5.9, 1.05, 'steel_e'), (6.3, 1.05, 'dark'), (6.4, .5, 'gun')], ax='z', seg=52); [b.lathe([(z, 1.55, 'steel_e'), (z+.03, 1.75, 'steel_e'), (z+.25, 1.75, 'steel'), (z+.28, 1.55, 'steel_e')], ax='z', seg=52) for z in (1.5, 2.6)]; [torch(b, (.6*C_(k*P2/5), .6*S1(k*P2/5), 6.3), (.5*C_(k*P2/5), .5*S1(k*P2/5), 1), 1.0, .17) for k in range(5)]; strut(b, (.9, 0, 6.1), (2.1, 0, 5.4), .4, .16, 'steel', .04); t = B(); ring(t, [(-.1, .55, 'steel_e'), (-.1, .8, 'steel_e'), (.1, .8, 'steel'), (.1, .55, 'steel_e')], 36); return put(b, t, (2.35, 0, 4.7), rx=90)


def patch_b():      # a puck on three magnet feet, a spool of wire on top feeds its torch
    b = legs(B(), 3, 2.6, 1.5); b.lathe([(.8, 1.4, 'gun'), (.9, 1.7, 'steel_e'), (1.6, 1.8, 'dark'), (1.8, 1.9, 'weld'), (2.3, 1.9, 'weld_e'), (2.5, 1.5, 'steel_e'), (2.6, .6, 'gun')], ax='z', seg=48); t = sp_drum(1.0, .55, 'copper'); put(b, t, (0, 0, 3.9)); g_pair(b, [(.92, -.4, 2.4), (.92, .4, 2.4), (.92, -.3, 4.3), (.92, .3, 4.3), (1.2, -.4, 2.4), (1.2, .4, 2.4), (1.2, -.3, 4.3), (1.2, .3, 4.3)], 'steel', .07); b.rod((-1.35, 0, 3.9), (1.35, 0, 3.9), .22, 'copper_e', 18); sp_tube(b, sp_curve((0, .95, 4.0), (0, 2.6, 4.6), (0, 3.0, 3.0), (0, 2.6, 2.4), 18), .09, 'copper_e', 8); torch(b, (0, 1.7, 2.6), (0, 1, -.9), 1.9, .24); return b


def patch_c():      # a clamp: two padded plates on a screw, squeezes a patch on to the hole
    b = B(); horn(b, [(0, -1.2, .5), (0, -3.0, .9), (0, -3.0, 5.0), (0, -.6, 5.4)], (1.1, .8), (1.0, .7), 'dark', (1, 0, 0)); b.lathe([(0, 1.2, 'black'), (.15, 1.6, 'black'), (.4, 1.65, 'steel_e'), (.8, 1.5, 'steel'), (.95, .8, 'steel_e')], ax='z', seg=48); b.lathe([(1.9, .9, 'ember'), (1.95, 1.75, 'ember'), (2.15, 1.85, 'weld'), (2.7, 1.85, 'weld_e'), (3.0, 1.3, 'steel_e'), (3.3, .6, 'steel'), (3.4, .35, 'copper')], ax='z', seg=48); b.lathe([(4.7, .7, 'steel_e'), (4.8, .85, 'steel'), (5.9, .85, 'steel_e'), (6.0, .4, 'gun')], ax='z', seg=36); [b.lathe([(3.4+i*.22, .3, 'copper'), (3.51+i*.22, .42, 'copper_e'), (3.62+i*.22, .3, 'copper')], ax='z') for i in range(6)]; b.rod((0, 0, 5.8), (0, 0, 7.0), .3, 'copper_e', 18); b.rod((-1.5, 0, 6.9), (1.5, 0, 6.9), .2, 'steel_e', 16); [ball(b, (s*1.5, 0, 6.9), .34, 'weld') for s in (-1, 1)]; return b


# ---------- Belt: mine ----------
def mineb_a():      # a flat drum with a sprung plate and a crown of studs
    b = B(); b.lathe([(0, 2.4, 'gun'), (.1, 2.9, 'steel_e'), (.5, 3.0, 'dark'), (1.2, 2.9, 'steel_e'), (1.4, 2.7, 'shoot'), (1.8, 2.5, 'shoot_e'), (1.9, 1.9, 'steel_e'), (1.8, 1.8, 'black'), (1.8, 1.65, 'black'), (2.2, 1.65, 'steel_e'), (2.5, 1.5, 'steel'), (2.6, .7, 'steel_e'), (2.75, .5, 'copper'), (2.9, .1, 'copper_e')], ax='z', seg=64)
    for k in range(8): a = k*P2/8; u = V((C_(a), S1(a), 0)); b.lathe([(1.4, .3, 'steel_e'), (1.9, .28, 'steel'), (2.0, .16, 'copper'), (2.5, .1, 'copper_e'), (2.51, .01, 'copper_e')], ax='z', c=tuple(u*2.25), seg=18); t = B(); g_sym(t, [(.4, 2.75, .2), (.4, 3.2, .3), (.4, 3.2, .9), (.4, 2.75, 1.1)], 'steel', .07); put(b, t, rz=k*45+22.5)
    return b


def mineb_b():      # a round charge with blunt horns, it squats on three bent legs
    b = legs(B(), 3, 2.9, 1.8); c = V((0, 0, 3.0)); n = 20; b.lathe([(-1.9*C_(math.pi*(i+.02)/(n+.04)), 1.9*S1(math.pi*(i+.02)/(n+.04)), 'dark') for i in range(n+1)], ax='z', c=c, seg=56); ring(b, [(-.28, 1.8, 'shoot'), (-.28, 2.05, 'shoot'), (.28, 2.05, 'shoot_e'), (.28, 1.8, 'shoot_e')], 60, c)
    D = [V((0, 0, 1))]+[V((C_(k*P2/5)*.8, S1(k*P2/5)*.8, .6)) for k in range(5)]
    for d in D: t = B(); t.lathe([(0, .42, 'steel_e'), (.15, .45, 'steel'), (.25, .28, 'copper'), (.75, .24, 'copper_e'), (.9, .1, 'copper_e'), (.91, .01, 'copper_e')], ax='z', seg=24); aim_(b, t, c+d.normalized()*1.82, d)
    return b


def mineb_c():      # a sprung trap: two toothed half hoops round a charge
    b = B(); b.lathe([(0, 1.3, 'gun'), (.1, 1.55, 'steel_e'), (.7, 1.6, 'shoot'), (1.3, 1.45, 'shoot_e'), (1.5, 1.1, 'steel_e'), (1.7, 1.0, 'steel'), (1.8, .4, 'copper'), (2.0, .3, 'copper_e')], ax='z', seg=48); b.rod((-3.6, 0, .5), (3.6, 0, .5), .28, 'steel_e', 18)
    for s in (-1, 1):
        t = B(); g_sec(t, [(-.18, 2.9, 'steel_e'), (-.18, 3.35, 'steel_e'), (.18, 3.35, 'steel'), (.18, 2.9, 'steel')], 4, 176)
        for k in range(9): a = (18+k*18)*D2R; u = V((C_(a), S1(a), 0)); w = V((-S1(a), C_(a), 0)); t.hull([u*3.0+w*x*.26+V((0, 0, q*.16)) for x in (-1, 1) for q in (-1, 1)]+[u*3.05+V((0, 0, .95))], 'steel_e', 0)
        put(b, t, (0, 0, .5), rx=26, rz=0 if s > 0 else 180)
    for s in (-1, 1): t = B(); g_coil(t, .5, .13, 0, .9, 4, 'copper', flat=False); aim_(b, t, (s*2.0-.45, 0, .5), (1, 0, 0)); b.hull([(s*x, y, z) for x in (3.4, 3.9) for y in (-.5, .5) for z in (0, 1.0)], 'dark', .1)
    return b


# ---------- Belt: flare that calls the drones ----------
def flareb_a():      # a stubby rocket with folded fins, a lamp for a nose
    b = B(); b.lathe([(.3, .5, 'black'), (0, .9, 'steel_e'), (.2, 1.0, 'copper'), (.9, .7, 'copper_e'), (1.0, 1.1, 'steel_e'), (1.4, 1.15, 'steel'), (1.5, 1.0, 'build'), (4.4, 1.0, 'build_e'), (4.5, 1.15, 'steel_e'), (5.1, 1.15, 'dark'), (5.2, .9, 'steel_e')], ax='z', seg=44); glow_(b, (0, 0, 5.15), .75)
    for k in range(4): t = B(); t.hull([(s*.1, y, z) for s in (-1, 1) for y, z in ((.95, 1.2), (.95, 3.2), (2.3, .9), (2.3, -.2), (2.0, -.2))], 'steel', .05); put(b, t, rz=45+k*90)
    return b


def flareb_b():      # a burning stick: ribbed grip, striker cap on a chain, white-hot head
    b = B(); b.lathe([(0, .7, 'gun'), (.1, .95, 'steel_e'), (.5, .95, 'steel'), (.6, .75, 'dark')]+[(q, r, 'dark') for i in range(8) for q, r in ((.7+i*.32, .75), (.8+i*.32, .9), (.94+i*.32, .9))]+[(3.4, .8, 'build'), (4.8, .8, 'build_e'), (4.9, 1.1, 'steel_e'), (5.2, 1.1, 'steel'), (5.4, .7, 'copper'), (6.0, .62, 'copper_e'), (6.05, .5, 'hot'), (6.7, .5, 'hot'), (7.1, .3, 'hot'), (7.3, .02, 'hot')], ax='z', seg=40); [put(b, horn(B(), [(0, 1.0, 5.1), (0, 1.35, 5.9), (0, 1.25, 6.9), (0, .75, 7.7)], (.26, .24), (.16, .12), 'steel'), rz=k*120) for k in range(3)]
    b.lathe([(0, .85, 'gun'), (.05, 1.0, 'steel_e'), (1.0, 1.0, 'build'), (1.3, .7, 'build_e'), (1.35, .1, 'copper_e')], ax='z', c=(2.4, .3, 0), seg=36); P = sp_curve((2.4, .3, 1.35), (2.6, .3, 3.6), (1.6, 0, 4.6), (1.0, 0, 5.05), 11)
    for i in range(11): t = B(); ring(t, [(-.05, .11, 'steel_e'), (-.05, .24, 'steel_e'), (.05, .24, 'steel_e'), (.05, .11, 'steel_e')], 16); d = P[i+1]-P[i]; t = mv(t, rx=90, rz=90*(i % 2)); aim_(b, t, (P[i]+P[i+1])/2, d)
    return b


def flareb_c():      # a cluster of three short mortar tubes on a turntable, each with its own lamp shell
    b = foot(B(), 2.1, 2.1, .7); b.lathe([(.7, 1.7, 'steel_e'), (1.0, 1.8, 'steel'), (1.2, 1.6, 'build'), (1.6, 1.5, 'build_e'), (1.7, .6, 'gun'), (4.2, .45, 'copper_e'), (4.4, .1, 'copper_e')], ax='z', seg=44)
    for k in range(3): a = (90+k*120)*D2R; u = V((C_(a), S1(a), 0)); t = B(); t.lathe([(0, .6, 'gun'), (.1, .95, 'steel_e'), (.5, 1.0, 'steel'), (.7, .85, 'dark'), (3.0, .85, 'dark'), (3.1, 1.0, 'build'), (3.5, 1.0, 'build_e'), (3.6, .74, 'steel_e'), (3.0, .7, 'black'), (3.0, .02, 'black')], ax='z', seg=40); glow_(t, (0, 0, 3.05), .5); aim_(b, t, u*.95+V((0, 0, 1.6)), u*.28+V((0, 0, 1)))
    return b
