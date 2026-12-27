"""Player equipment, second set (user, Dec 27: "Start them all"), three looks each for the picker. Built with the helpers of imp.py (skin, horn, hoop, eye_, joint_), spotter.py and gear.py.
winch Grapple winch, glide Glider frame, rack Drone rack, welds Wide welder, arcs Arc splitter, harp Harpoon, range Rangefinder, fault Fault finder, tap Power tap, heat Heat jacket, decoy Decoy beacon; belt items: patch repair charge, mineb mine, flareb drone flare.
As drawn: x right, y forward, z up, everything stands on 0. Mechanical, nothing floats, no hint at the wearer's anatomy, no letters or numbers."""
_b0 = B.lathe, B.rod
_i = open(os.path.join(ROOT, 'drone/scripts/imp.py'), encoding='utf-8').read(); exec(compile(_i.split("LOOKS = opt.get('looks'")[0], 'imp_head', 'exec'), globals()); imp_all = a_all
B.lathe, B.rod = _b0      # drone.py is read a second time below and wraps these again
_g = open(os.path.join(ROOT, 'equipment/scripts/gear.py'), encoding='utf-8').read(); exec(compile(_g.split('# ---------- Drill head: fits')[0], 'gear_head', 'exec'), globals())
_c = _g.split('def g_collar(')[1].split('# ---------- Drill head')[0]
for q_, n_ in (('weld', 'col_w'), ('shoot', 'col_s'), ('build', 'col_b')): exec(compile(('def '+n_+'('+_c).replace("'mine'", f"'{q_}'").replace("'mine_e'", f"'{q_}_e'"), n_, 'exec'), globals())
M['cloth'] = wear('cloth', '#8d7b58', steel='#6d5f45', chip=.72, metal=0, rough=.85); M['dial'] = plain('dial', '#d9c9a0', 0, .5, .25); M['ceram'] = wear('ceram', '#cfc8b8', steel='#8f887a', chip=.7, metal=0, rough=.35); M['ember'] = plain('hot_ember', '#ffb45a', 0, .5, 3)
for k_, c_ in (('cool_b', '#3f7fb5'),): M[k_] = wear('fam_'+k_, c_, chip=.62); M[k_+'_e'] = wear('fam_'+k_+'_e', c_, steel='#b9bdbe', chip=.50)
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})
P2 = math.pi*2


def mv(t, loc=(0, 0, 0), rx=0, ry=0, rz=0, s=1): bmesh.ops.transform(t.bm, matrix=Mx.Translation(loc) @ Mx.Rotation(rz*D2R, 4, 'Z') @ Mx.Rotation(ry*D2R, 4, 'Y') @ Mx.Rotation(rx*D2R, 4, 'X') @ Mx.Scale(s, 4), verts=t.bm.verts); return t


def put(b, t, *a, **k): return b.add(mv(t, *a, **k).bm)


def aim_(b, t, loc, d): bmesh.ops.transform(t.bm, matrix=Mx.Translation(loc) @ V(d).normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); return b.add(t.bm)


def foot(b, x=2.2, y=1.8, h=1.0, m='dark'): return g_sym(b, [(x, y, 0), (x, -y, 0), (x+.2, y-.2, h*.6), (x+.2, -y+.2, h*.6), (x-.3, y-.5, h), (x-.3, -y+.5, h)], m, .16)


def sheet(b, G, m='cloth', th=.05):      # a skin of cloth or plate over a grid of points
    n, k = len(G), len(G[0]); t = bmesh.new(); N = []
    for i in range(n):
        N.append([])
        for j in range(k):
            a = V(G[min(i+1, n-1)][j])-V(G[max(i-1, 0)][j]); c = V(G[i][min(j+1, k-1)])-V(G[i][max(j-1, 0)]); w = a.cross(c); N[-1].append(w.normalized() if w.length > 1e-6 else V((0, 0, 1)))
    S = [[[t.verts.new(V(G[i][j])+N[i][j]*th*s) for j in range(k)] for i in range(n)] for s in (1, -1)]; q = MI[m]
    F = lambda *v: setattr(t.faces.new(v), 'material_index', q)
    for i in range(n-1):
        for j in range(k-1):
            for s in S: F(s[i][j], s[i+1][j], s[i+1][j+1], s[i][j+1])
    E = [(i, 0) for i in range(n)]+[(n-1, j) for j in range(1, k)]+[(i, k-1) for i in range(n-2, -1, -1)]+[(0, j) for j in range(k-2, 0, -1)]
    for u, v in zip(E, E[1:]+E[:1]): F(S[0][u[0]][u[1]], S[0][v[0]][v[1]], S[1][v[0]][v[1]], S[1][u[0]][u[1]])
    bmesh.ops.recalc_face_normals(t, faces=t.faces); return b.add(t)


def hook(n=4, R=1.2, L=2.2, m='steel_e'):      # a grapnel: shank along z from 0, tines folding back from its tip
    b = B(); b.lathe([(0, .2, 'gun'), (.1, .34, 'steel_e'), (.6, .34, 'steel'), (.7, .22, 'steel_e'), (L*.8, .22, 'steel'), (L*.84, .42, 'steel_e'), (L*.97, .42, 'steel'), (L+.1, .28, 'steel_e'), (L+.55, .04, 'steel_e')], ax='z')
    for k in range(n): t = B(); horn(t, [(0, .15, L*.9), (0, R*.6, L*1.08), (0, R*1.0, L*.86), (0, R*1.14, L*.45)], (.36, .42), (.1, .08), m); t.rod((-.24, .36, L*.92), (.24, .36, L*.92), .17, 'copper_e', 14); put(b, t, rz=k*360/n+45)
    return b


def barrel(b, R, L, m='dark', c=(0, 0, 0), ax='y', paint='green'):      # an open tube with rolled lips
    return b.lathe([(0, R*.5, 'gun'), (.08, R*1.02, 'steel_e'), (.3, R*1.12, 'steel'), (.5, R, 'steel_e'), (L*.62, R, m), (L*.64, R*1.1, paint), (L*.76, R*1.1, paint+'_e'), (L*.78, R, 'steel_e'), (L*.93, R, m), (L*.94, R*1.16, 'steel_e'), (L, R*1.16, 'steel'), (L+.02, R*.8, 'steel_e'), (L*.72, R*.76, 'black'), (L*.72, .02, 'black')], ax=ax, c=c, seg=36)


# ---------- Grapple winch ----------
def winch_a():      # a big drum in a frame, the launcher on its roof
    b = foot(B(), 2.6, 1.8); g_back(b, .9, 6.4, -2.3, 1.5); g_pair(b, [(1.9, -1.8, .9), (1.9, 1.5, .9), (2.45, -1.8, .9), (2.45, 1.5, .9), (1.9, -1.8, 5.2), (2.45, -1.8, 5.2), (1.9, .8, 5.0), (2.45, .8, 5.0), (1.9, 1.7, 3.0), (2.45, 1.7, 3.0)], 'steel', .14, 'gun', ins=.3, dep=-.08, minA=3)
    put(b, sp_drum(1.5, 1.5), (0, 0, 2.8)); b.rod((-2.7, 0, 2.8), (2.7, 0, 2.8), .32, 'copper_e', 22); [b.lathe([(s*2.45, .85, 'steel_e'), (s*2.6, 1.0, 'steel'), (s*2.9, .95, 'green'), (s*3.1, .75, 'green_e'), (s*3.15, .3, 'gun')][::s], ax='x', c=(0, 0, 2.8)) for s in (-1, 1)]
    g_sym(b, [(1.9, -1.7, 4.9), (1.9, .7, 4.9), (1.5, -1.6, 5.5), (1.5, .6, 5.5)], 'dark', .12); barrel(b, .78, 4.4, c=(0, -1.9, 6.2)); [ring(b, [(y, .7, 'gun'), (y, 1.0, 'steel_e'), (y+.4, 1.0, 'steel_e'), (y+.4, .7, 'gun')], 36, (0, 0, 6.2), 'y') for y in (-1.3, .0)]; g_sym(b, [(.5, -1.3, 5.3), (.5, .4, 5.3), (.4, -1.3, 5.7), (.4, .4, 5.7)], 'steel', .06)
    put(b, hook(4, 1.25), (0, 1.9, 6.2), rx=-90); return sp_tube(b, sp_curve((0, 1.35, 3.4), (0, 2.6, 4.2), (0, -3.4, 5.4), (0, -1.8, 6.2), 30), .12)


def winch_b():      # two slim reels beside one long tube, the grapnel folded in its mouth
    b = B(); g_back(b, 1.2, 7.6, -1.9, 1.3); b.lathe([(0, .9, 'gun'), (.05, 1.15, 'steel_e'), (.6, 1.25, 'steel'), (.9, 1.05, 'steel_e'), (1.1, 1.05, 'dark'), (5.2, 1.05, 'dark'), (5.3, 1.2, 'green'), (6.1, 1.2, 'green_e'), (6.2, 1.05, 'steel_e'), (7.4, 1.05, 'steel'), (7.5, 1.3, 'steel_e'), (8.0, 1.3, 'steel'), (8.05, 1.0, 'steel_e'), (7.0, .9, 'black'), (7.0, .02, 'black')], ax='z', seg=44); g_sym(b, [(.8, -1.5, 1.4), (.8, -.7, 1.4), (.8, -1.5, 7.2), (.8, -.7, 7.2)], 'steel', .1)
    for s in (-1, 1): put(b, sp_drum(1.15, .3), (s*1.75, .1, 2.7)); b.rod((s*1.0, .1, 2.7), (s*2.55, .1, 2.7), .3, 'copper_e', 20); strut(b, (s*2.5, .1, 2.7), (s*1.1, .1, 5.0), .3, .42, 'steel', .06); sp_tube(b, sp_curve((s*1.75, .1, 3.8), (s*1.8, .1, 6.4), (s*2.1, .1, 7.6), (s*1.2, .1, 7.7), 20), .1)
    return put(b, hook(4, .82, 2.0), (0, 0, 7.0))


def winch_c():      # an open three-finger claw on a sprung boom, its cable wound round the boom's foot
    b = foot(B(), 2.0, 1.7); g_back(b, .9, 5.6, -2.0, 1.4); b.lathe([(.9, 1.5, 'steel_e'), (1.2, 1.75, 'steel'), (1.4, 1.75, 'steel_e'), (1.5, 1.2, 'gun'), (3.4, 1.2, 'gun'), (3.5, 1.75, 'steel_e'), (3.8, 1.7, 'green'), (4.1, 1.4, 'green_e'), (4.2, .8, 'steel_e')], ax='z', seg=48); g_coil(b, 1.32, .15, 1.45, 3.5, 6.6, 'black', flat=False)
    b.rod((0, 0, 4), (0, 0, 7.0), .45, 'copper_e', 28); g_coil(b, .72, .12, 4.2, 6.6, 5, 'steel_e'); b.lathe([(6.5, .5, 'gun'), (6.6, .95, 'steel_e'), (7.1, 1.0, 'steel'), (7.4, .8, 'steel_e'), (7.6, .4, 'gun')], ax='z')
    for k in range(3): t = B(); joint_(t, (0, .75, 7.3), .32, .4); horn(t, [(0, .7, 7.3), (0, 2.0, 7.9), (0, 2.3, 9.3), (0, 1.2, 10.6)], (.7, .6), (.24, .16), 'steel'); horn(t, [(0, 1.7, 7.45), (0, 2.42, 8.2), (0, 2.6, 9.3)], (.4, .14), (.28, .1), 'green'); put(b, t, rz=k*120)
    return b.lathe([(7.5, .35, 'steel_e'), (8.0, .3, 'copper'), (8.1, .1, 'copper_e')], ax='z')


# ---------- Glider frame ----------
def rib(b, p, q, r=.13, m='steel_e', up=.5): p, q = V(p), V(q); return sp_tube(b, sp_curve(p, p.lerp(q, .33)+V((0, 0, up)), p.lerp(q, .7)+V((0, 0, up)), q, 14), r, m, 10)


def glide_a():      # canvas fans: five ribs spread from one hub on each side
    b = B(); g_back(b, .6, 5.6, -1.6, 1.3); g_sym(b, [(1.1, -1.2, .4), (1.1, .5, .8), (1.1, -1.2, 5.6), (1.1, .5, 5.2), (.8, .9, 3.2)], 'dark', .2, 'steel', ins=.28, dep=-.08, minA=3)
    for s in (-1, 1):
        H = V((s*1.3, 0, 4.6)); T = []
        for k in range(6): a = (68-k*22)*D2R; L = 8.6-.55*k; T.append(H+V((s*L*C_(a), -.5-.12*k, L*S1(a))))
        G = []
        for k in range(5):
            for u in ([0, .25, .5, .75] if k < 4 else [0, .25, .5, .75, 1]):
                e = T[k].lerp(T[k+1], u); sag = 1-.16*math.sin(math.pi*u); G.append([H+(e-H)*w*(sag if w > .9 else 1-(1-sag)*w)+V((0, .35*math.sin(math.pi*u)*w, 0)) for w in (.14, .4, .7, .97)])
        sheet(b, G, 'cloth', .04)
        for t in T: sp_tube(b, [H.lerp(t, w) for w in (.05, .35, .7, 1.0)], .13, 'steel_e', 10); b.lathe([(-.18, .1, 'gun'), (0, .22, 'copper_e'), (.18, .1, 'gun')], ax='y', c=tuple(t))
        b.lathe([(-.55, .7, 'steel_e'), (-.4, 1.0, 'steel'), (.3, 1.0, 'green'), (.55, .85, 'green_e'), (.7, .35, 'copper_e')], ax='y', c=tuple(H))
    return b


def glide_b():      # steel vanes that slide out of a spine like feathers
    b = B(); g_back(b, .8, 6.2, -1.7, 1.2); skin(b, mixs([[V(p) for p in ((-.7*w, -1.2, z), (-1.1*w, -.3, z), (-.7*w, .7*w, z), (.7*w, .7*w, z), (1.1*w, -.3, z), (.7*w, -1.2, z))] for z, w in ((0.2, .5), (1.0, .95), (5.6, 1.0), (7.0, .6))], 1) if 0 else [[V(p) for p in ((-.7*w, -1.2, z), (-1.1*w, -.3, z), (-.7*w, .7*w, z), (.7*w, .7*w, z), (1.1*w, -.3, z), (.7*w, -1.2, z))] for z, w in ((0.2, .5), (1.0, .95), (5.6, 1.0), (7.0, .6))], 'dark')
    for s in (-1, 1):
        for k in range(6):
            a = (52-k*17)*D2R; L = 7.6-.55*k; d = V((s*C_(a), 0, S1(a))); w = V((-d.z, 0, d.x))*s; o = V((s*.9, -.55+.2*k, 5.4-.62*k)); W = [.35, .72, .8, .55, .12]; R = []
            for i, q in enumerate(W): c = o+d*L*(i/4); R.append([c+w*q+V((0, .05, 0)), c+V((0, .2, 0)), c-w*q+V((0, .05, 0)), c-w*q-V((0, .03, 0)), c+V((0, .1, 0)), c+w*q-V((0, .03, 0))])
            skin(b, R, lambda j, i: 'green' if j == 3 and i in (0, 1) else 'steel' if i in (0, 1) else 'steel_e'); b.rod(o-V((0, .35, 0)), o+V((0, .4, 0)), .34, 'copper_e', 20)
        horn(b, [(s*.6, .2, 6.6), (s*1.5, .3, 6.0), (s*1.6, .3, 4.0), (s*1.2, .3, 1.8)], (.5, .5), (.3, .3), 'steel', (0, 1, 0))
    return b


def glide_c():      # a kite: one bent spar across, canvas laced to a keel, a tail vane
    b = B(); g_back(b, .8, 5.4, -1.5, 1.2); b.rod((0, 0, 0), (0, 0, 8.6), .3, 'steel', 24); [b.lathe([(z, .32, 'gun'), (z+.1, .52, 'green'), (z+.6, .52, 'green_e'), (z+.7, .32, 'steel_e')], ax='z') for z in (.3, 4.4, 7.7)]; g_sym(b, [(.7, -1.2, 1.4), (.7, -.2, 1.7), (.7, -1.2, 5.0), (.7, -.2, 4.6)], 'dark', .14)
    for s in (-1, 1):
        tip = V((s*8.0, -1.5, 5.6)); S = lambda u: V((s*8.0*u, -1.5*u*u, 4.9+1.4*math.sin(math.pi*u*.6)*(1-u*.45)+.7*u)); N_, K_2 = 9, 7; G = []
        for i in range(N_): u = i/(N_-1); hi = V((0, .1, 8.5)).lerp(tip, u)+V((0, 0, .5*math.sin(math.pi*u))); lo = V((0, .1, .9)).lerp(tip, u)+V((0, 0, -.1*math.sin(math.pi*u))); G.append([hi.lerp(lo, j/(K_2-1))+V((0, .55*math.sin(math.pi*j/(K_2-1))*(1-u), 0)) for j in range(K_2)])
        sheet(b, G, 'cloth', .04); sp_tube(b, [g[0] for g in G], .13, 'steel_e', 10); sp_tube(b, [g[-1] for g in G], .08, 'copper_e', 8); sp_tube(b, [S(i/14)+V((0, -.7, 0)) for i in range(15)], .19, 'steel', 12)
        for u in (.25, .5, .75): p = S(u)+V((0, -.7, 0)); b.lathe([(-.2, .2, 'gun'), (-.12, .32, 'copper_e'), (.12, .32, 'copper_e'), (.2, .2, 'gun')], ax='x', c=tuple(p))
    return b


# ---------- Drone rack: shown with two Imps ----------
def imp_in(b, loc, rz=0, s=.62): t = B(); t.bm = imp_all(False).bm; return put(b, t, loc, rz=rz, s=s)


def rack_a():      # two shelves, one Imp above the other, held by a hooked arm
    b = foot(B(), 2.4, 2.2); g_back(b, 1.0, 9.2, -2.7, 1.5); g_pair(b, [(1.5, -2.3, .8), (2.1, -2.3, .8), (1.5, -1.7, .8), (2.1, -1.7, .8), (1.5, -2.3, 9.6), (2.1, -2.3, 9.6), (1.5, -1.7, 9.6), (2.1, -1.7, 9.6)], 'steel', .12)
    for z in (1.1, 5.6):
        g_sym(b, [(2.2, -1.9, z), (2.2, 2.2, z), (2.4, -1.9, z+.3), (2.4, 2.4, z+.3), (2.2, -1.9, z+.5), (2.2, 2.2, z+.5)], 'dark', .1, 'steel', minA=4); g_sym(b, [(2.0, 2.25, z+.05), (2.0, 2.6, z+.15), (2.0, 2.25, z+.8), (2.0, 2.5, z+.8)], 'green', .08); imp_in(b, (0, .1, z+.5)); [strut(b, (s*1.8, -2.0, z-.9), (s*1.8, 1.2, z+.05), .3, .36, 'steel_e', .05) for s in (-1, 1) if z > 2]
    return g_sym(b, [(2.2, -2.4, 9.4), (2.2, -1.6, 9.4), (1.9, -2.4, 10.0), (1.9, -1.6, 10.0)], 'green', .12)


def rack_b():      # a wide pannier: a sprung cradle on either side of a battery
    b = B(); g_back(b, .8, 6.0, -2.0, 1.4); b.lathe([(0, 1.0, 'gun'), (.1, 1.3, 'steel_e'), (.6, 1.4, 'steel'), (.8, 1.25, 'steel_e'), (.9, 1.2, 'dark'), (5.0, 1.2, 'dark_e'), (5.1, 1.35, 'green'), (5.8, 1.35, 'green_e'), (6.2, .8, 'steel_e'), (6.4, .3, 'copper_e')], ax='z', seg=44); g_sym(b, [(.9, -1.6, 1.0), (.9, -.8, 1.0), (.9, -1.6, 5.4), (.9, -.8, 5.4)], 'steel', .1)
    for s in (-1, 1):
        x = s*4.0; strut(b, (s*1.0, 0, 4.2), (s*2.6, 0, 2.0), .5, .5, 'steel', .08); strut(b, (s*1.0, 0, 1.6), (s*2.6, 0, 1.4), .5, .5, 'steel', .08); b.rod((s*1.6, -.5, 1.55), (s*1.6, .5, 1.55), .4, 'copper_e', 20)
        ring(b, [(1.0, 1.7, 'steel_e'), (1.0, 2.05, 'steel'), (1.5, 2.25, 'steel_e'), (1.7, 2.25, 'green'), (1.95, 2.15, 'green_e'), (1.95, 1.75, 'gun')], 48, (x, 0, 0)); b.lathe([(.9, 1.0, 'gun'), (1.0, 1.8, 'steel_e'), (1.4, 1.8, 'gun')], ax='z', c=(x, 0, 0)); imp_in(b, (x, .1, 1.45), 0, .6)
    return b


def rack_c():      # a wheel that turns: an Imp clamped at each end, one up, one hanging
    b = foot(B(), 2.2, 2.0); g_back(b, 1.0, 6.6, -2.4, 1.4); g_sym(b, [(1.0, -2.0, .8), (1.0, -.6, .8), (.8, -2.0, 6.4), (.8, -.8, 6.4)], 'dark', .16); c = (0, 0, 5.0)
    b.lathe([(-1.0, .8, 'gun'), (-.7, 1.3, 'steel_e'), (-.2, 1.4, 'steel'), (.1, 1.2, 'green'), (.5, 1.1, 'green_e'), (.6, .5, 'copper_e')], ax='y', c=c)
    ring(b, [(-.45, 3.2, 'steel_e'), (-.45, 3.6, 'steel_e'), (.05, 3.6, 'steel'), (.05, 3.2, 'gun')], 72, c, 'y')
    for k in range(6): a = k*math.pi/3; strut(b, V(c)+V((C_(a), -.2, S1(a)))*1.1, V((3.3*C_(a), -.2, 5.0+3.3*S1(a))), .34, .4, 'steel', .05)
    for s, x in ((1, 3.5), (-1, -3.5)): g_sym(t := B(), [(1.5, -.4, 0), (1.5, 2.2, 0), (1.3, -.4, .4), (1.3, 2.2, .4)], 'steel', .08); put(b, t, (x, 0, 4.7)); [b.rod((x+q*1.1, .1, 4.9), (x+q*1.1, .1, 5.5), .2, 'copper_e', 14) for q in (-1, 1)]; imp_in(b, (x, .9, 5.1), 0, .55)
    return b


# ---------- Wide welder: fits the Zapper's mouth ----------
def torch(b, p, d, L=1.6, r=.26): t = B(); t.lathe([(0, r*1.3, 'gun'), (.1, r*1.6, 'steel_e'), (L*.3, r*1.6, 'steel'), (L*.36, r, 'copper'), (L*.8, r*.8, 'copper_e'), (L, r*.5, 'copper_e'), (L*.96, r*.3, 'hot'), (L*.98, .02, 'hot')], ax='z'); return aim_(b, t, p, d)


def welds_a():      # a wide ring of eight torches, all leaning in to one place
    b = col_w(B()); b.lathe([(2.7, 1.3, 'gun'), (3.0, 1.2, 'steel_e'), (4.4, 1.0, 'dark'), (4.8, 1.3, 'steel_e'), (5.2, 1.2, 'steel'), (5.4, .6, 'copper_e'), (5.8, .3, 'copper')], ax='z', seg=40); ring(b, [(4.7, 2.9, 'steel_e'), (4.6, 3.4, 'steel'), (4.9, 3.75, 'weld'), (5.3, 3.75, 'weld_e'), (5.6, 3.4, 'steel_e'), (5.5, 2.9, 'gun')], 72)
    for k in range(4): t = B(); horn(t, [(0, 1.0, 4.3), (0, 1.9, 4.2), (0, 3.0, 4.9)], (.6, .6), (.5, .5), 'steel'); put(b, t, rz=k*90+22)
    for k in range(8): a = k*P2/8; torch(b, (3.3*C_(a), 3.3*S1(a), 5.5), (-.35*C_(a), -.35*S1(a), 1), 1.9, .3); sp_tube(b, sp_curve((3.5*C_(a), 3.5*S1(a), 4.75), (3.6*C_(a), 3.6*S1(a), 3.6), (2.0*C_(a+.3), 2.0*S1(a+.3), 3.3), (1.1*C_(a+.3), 1.1*S1(a+.3), 3.4), 14), .1, 'copper')
    return b


def welds_b():      # a shower rose: one broad dish full of small jets
    b = col_w(B()); b.lathe([(2.7, 1.2, 'gun'), (3.0, 1.0, 'steel_e'), (3.8, 1.0, 'dark'), (4.0, 1.2, 'copper'), (4.4, 1.2, 'copper_e'), (4.6, 1.6, 'steel_e'), (5.6, 3.0, 'steel'), (5.9, 3.3, 'steel_e'), (6.1, 3.35, 'weld'), (6.5, 3.35, 'weld_e'), (6.7, 3.15, 'steel_e'), (6.6, 2.9, 'gun'), (6.45, .1, 'gun')], ax='z', seg=64)
    for R, n in ((0, 1), (1.0, 6), (1.75, 12), (2.45, 16)):
        for k in range(n): a = k*P2/n; b.lathe([(6.4, .24, 'steel_e'), (6.75, .2, 'copper'), (7.0, .12, 'copper_e'), (6.98, .07, 'hot'), (7.0, .01, 'hot')], ax='z', c=(R*C_(a), R*S1(a), .06*(2.45-R)))
    for k in range(6): t = B(); g_sym(t, [(.12, 1.3, 4.4), (.12, 3.0, 5.6), (.12, 1.5, 4.9), (.12, 1.25, 3.8), (.12, 2.6, 5.0)], 'steel', .04); put(b, t, rz=k*60)
    return b


def welds_c():      # a fan of five long torches on one hinge plate
    b = col_w(B()); b.lathe([(2.7, 1.5, 'gun'), (3.0, 1.6, 'steel_e'), (3.4, 1.5, 'dark'), (3.7, 1.0, 'dark_e')], ax='z', seg=40); g_pair(b, [(.2, -.9, 3.3), (.2, .9, 3.3), (.2, -.9, 4.7), (.2, .9, 4.7), (.45, -.9, 3.3), (.45, .9, 3.3), (.45, -.9, 4.7), (.45, .9, 4.7)], 'dark', .06)
    P = lambda a, r: V((r*S1(a*D2R), 0, 4.0+r*C_(a*D2R)))
    for y in (-.75, .55):
        t = bmesh.new(); A = [P(-62+i*124/20, 2.0) for i in range(21)]; C = [P(62-i*124/20, 1.1) for i in range(21)]; b.hull([V((q.x, y+d, q.z)) for q in A for d in (0, .2)]+[V((s*.7, y+d, 3.7)) for s in (-1, 1) for d in (0, .2)], 'steel', .05, 'gun', ins=.2, dep=-.05, minA=2); t.free()
    for a in (-56, -28, 0, 28, 56): torch(b, P(a, 1.2), P(a, 2)-P(a, 1), 3.4, .34); q = P(a, 1.75); b.rod(q-V((0, .85, 0)), q+V((0, .85, 0)), .2, 'copper_e', 14)
    for i in range(20): p, q = P(-60+i*6, 2.05), P(-54+i*6, 2.05); b.hull([e+V((0, y, 0))+(e-V((0, 0, 4)))*h for e in (p, q) for y in (-.62, .62) for h in (0, .1)], 'weld', 0)
    return b


# ---------- Arc splitter: fits the Zapper's mouth ----------
def disc(b, z, r, h=.34, m='ceram'): return b.lathe([(z, r*.6, m), (z+h*.15, r*.92, m), (z+h*.5, r, m), (z+h*.85, r*.92, m), (z+h, r*.6, m)], ax='z', seg=40)


def ball(b, c, r, m='copper_e'): n = 12; return b.lathe([(-r*C_(math.pi*(i+.02)/(n+.04)), r*S1(math.pi*(i+.02)/(n+.04)), m) for i in range(n+1)], ax='z', c=c, seg=28)


def arcs_a():      # three curved horns, a copper ball on each
    b = col_s(B()); [disc(b, 2.75+i*.42, 1.6-.12*i, .4) for i in range(5)]; b.lathe([(2.7, .7, 'gun'), (4.9, .7, 'steel_e'), (5.2, 1.1, 'steel'), (5.6, 1.0, 'steel_e'), (5.9, .5, 'copper'), (6.4, .3, 'copper_e')], ax='z', seg=36)
    for k in range(3): t = B(); horn(t, [(0, .8, 5.4), (0, 2.2, 5.6), (0, 2.9, 7.0), (0, 2.2, 8.8)], (.7, .6), (.26, .26), 'steel'); horn(t, [(0, 1.7, 5.25), (0, 2.75, 5.9), (0, 3.15, 7.0)], (.4, .14), (.26, .1), 'shoot'); ball(t, (0, 2.1, 9.05), .42); put(b, t, rz=k*120)
    return b


def arcs_b():      # a tall coil under a copper ring, three points round its rim
    b = col_s(B()); b.lathe([(2.7, 1.5, 'gun'), (3.0, 1.6, 'steel_e'), (3.3, 1.5, 'dark'), (3.4, 1.0, 'gun'), (6.6, 1.0, 'gun'), (6.7, 1.3, 'steel_e'), (6.9, 1.2, 'steel')], ax='z', seg=40); g_coil(b, 1.1, .11, 3.4, 6.7, 13, 'copper', flat=False)
    n = 14; ring(b, [(7.6-.62*C_(i*P2/n), 1.9+.62*S1(i*P2/n), 'copper_e' if i not in (3, 4) else 'copper') for i in range(n)], 64); b.lathe([(6.9, .5, 'steel_e'), (7.4, .45, 'steel'), (7.7, .8, 'steel_e'), (7.9, .6, 'shoot'), (8.1, .2, 'shoot_e')], ax='z')
    for k in range(3): a = k*P2/3; u = V((C_(a), S1(a), 0)); strut(b, u*.5+V((0, 0, 7.6)), u*1.4+V((0, 0, 7.6)), .3, .3, 'steel_e', .04); t = B(); t.lathe([(0, .3, 'steel_e'), (.3, .34, 'shoot'), (.55, .26, 'steel_e'), (1.9, .03, 'steel_e')], ax='z'); aim_(b, t, u*2.4+V((0, 0, 7.75)), u+V((0, 0, .9)))
    return b


def arcs_c():      # a cage of bent bars round one glowing electrode
    b = col_s(B()); b.lathe([(2.7, 1.5, 'gun'), (3.0, 1.75, 'steel_e'), (3.6, 1.75, 'dark'), (3.8, 1.5, 'steel_e'), (3.9, .7, 'gun')], ax='z', seg=44); [disc(b, 3.85+i*.36, .95-.1*i, .34) for i in range(4)]; b.lathe([(5.2, .3, 'copper'), (7.0, .24, 'copper_e'), (7.1, .5, 'cool'), (7.45, .6, 'cool'), (7.8, .5, 'cool'), (7.95, .1, 'cool')], ax='z', seg=28)
    for k in range(6): t = B(); horn(t, [(0, 1.45, 3.5), (0, 2.5, 5.0), (0, 2.65, 6.8), (0, 1.7, 8.8), (0, .75, 9.5)], (.42, .36), (.24, .2), 'steel'); put(b, t, rz=k*60)
    ring(b, [(6.2, 2.45, 'shoot'), (6.2, 2.85, 'shoot_e'), (6.6, 2.85, 'shoot_e'), (6.6, 2.45, 'shoot')], 60); return ring(b, [(9.35, .45, 'steel_e'), (9.35, .95, 'steel_e'), (9.65, .95, 'steel'), (9.65, .45, 'gun')], 40)


# ---------- Harpoon: fits the Zapper's mouth ----------
def spear(L, r=.2): b = B(); b.lathe([(0, r, 'steel_e'), (L-1.5, r, 'steel'), (L-1.45, r*1.7, 'copper_e'), (L-1.15, r*1.7, 'copper_e'), (L-1.1, r*2.0, 'steel_e'), (L, .02, 'steel_e')], ax='z'); [put(b, horn(B(), [(0, r*.6, L-.85), (0, r*2.6, L-1.3), (0, r*4.0, L-2.0)], (.24, .3), (.07, .05), 'steel_e'), rz=k*120) for k in range(3)]; return b


def harp_a():      # one barbed bolt in a sprung barrel, its reel at the side
    b = col_b(B()); barrel(b, 1.0, 4.2, c=(0, 0, 2.6), ax='z', paint='build'); g_coil(b, 1.2, .13, 3.1, 5.1, 5, 'steel_e', flat=False); put(b, spear(5.0, .24), (0, 0, 4.6)); put(b, sp_drum(1.0, .45), (2.3, 0, 4.1), rz=90); b.rod((2.3, -1.0, 4.1), (2.3, 1.0, 4.1), .26, 'copper_e', 18); [strut(b, (.8, s*.85, 3.2), (2.3, s*.85, 4.1), .22, .5, 'steel', .05) for s in (-1, 1)]
    return sp_tube(b, sp_curve((2.3, 0, 5.1), (2.3, 0, 7.6), (1.0, 0, 8.2), (.24, 0, 7.3), 22), .08)


def harp_b():      # four curved jaws that shoot out and shut
    b = col_b(B()); b.lathe([(2.7, 1.5, 'gun'), (3.0, 1.65, 'steel_e'), (4.2, 1.65, 'dark'), (4.4, 1.4, 'steel_e'), (4.5, .8, 'gun'), (4.5, .5, 'copper'), (5.6, .5, 'copper_e')], ax='z', seg=44); [ring(b, [(z, 1.55, 'gun'), (z, 1.8, 'steel_e'), (z+.24, 1.8, 'steel_e'), (z+.24, 1.55, 'gun')], 44) for z in (3.2, 3.75)]; b.lathe([(5.3, .6, 'gun'), (5.4, 1.15, 'steel_e'), (5.9, 1.2, 'build'), (6.2, .95, 'build_e'), (6.4, .5, 'steel_e')], ax='z', seg=36)
    for k in range(4): t = B(); joint_(t, (0, 1.05, 5.9), .34, .42); horn(t, [(0, 1.0, 5.9), (0, 2.35, 6.4), (0, 2.6, 7.9), (0, 1.2, 9.4)], (.85, .5), (.3, .14), 'steel'); t.rod((0, .55, 6.2), (0, 2.25, 6.8), .13, 'copper_e', 12); put(b, t, rz=k*90+45)
    return b


def harp_c():      # a turning block of four bolts, one ready
    b = col_b(B()); b.lathe([(2.7, 1.9, 'gun'), (2.95, 2.2, 'steel_e'), (3.3, 2.25, 'build'), (3.9, 2.25, 'build_e'), (4.0, 2.1, 'steel_e'), (4.2, 2.0, 'dark'), (6.6, 2.0, 'dark_e'), (6.8, 2.15, 'steel_e'), (7.2, 2.15, 'steel'), (7.3, 1.9, 'steel_e'), (7.25, .1, 'gun')], ax='z', seg=56)
    for k in range(4):
        a = k*P2/4+.4; c = (1.12*C_(a), 1.12*S1(a), 0); ring(b, [(7.2, .5, 'steel_e'), (7.2, .72, 'steel_e'), (7.5, .72, 'steel'), (7.5, .5, 'black'), (7.3, .45, 'black')], 30, c); put(b, spear(2.9 if k else 4.3, .22), (c[0], c[1], 5.9)); t = B(); g_sym(t, [(.18, 1.85, 4.3), (.18, 2.2, 4.5), (.18, 2.2, 6.3), (.18, 1.85, 6.5)], 'steel', .05); put(b, t, rz=k*90+68)
    return b


exec(compile(open(os.path.join(ROOT, 'equipment/scripts/gear3.py'), encoding='utf-8').read(), 'gear3', 'exec'), globals()) if os.path.exists(os.path.join(ROOT, 'equipment/scripts/gear3.py')) else None
GK = opt.get('gear', 'winch,glide,rack,welds,arcs,harp').split(','); LOOKS = opt.get('looks', 'A,B,C').split(','); ITEMS = [g+q for g in GK for q in LOOKS]
for i_ in ITEMS: CON[i_] = (lambda f: lambda: shade(part('m', f())))(globals()[i_[:-1]+'_'+i_[-1].lower()]); RIG[i_] = lambda a, b, t: None
