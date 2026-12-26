"""The Imp in the game: look A (scorpion) of imp.py (user's pick, Dec 26), cut into the pieces the game moves, with fewer sides; ifar and iwheelf for far away.
ibody; iwheel (axle along x, hub outward along +x, middle at 0); iarm1, iarm2, iarm3 (the tail's links, each with its joint at 0, lying as in the resting pose); iclaw (wrist at 0, pointing down); ifing (one finger, hinge at 0, outward along +y).
Baked by drone_bake.py with designs=imp_game.py looks=I. whole=1 with extra=walker_look.py gives a still of all of it put together."""
_i = open(os.path.join(ROOT, 'drone/scripts/imp.py'), encoding='utf-8').read(); exec(compile(_i.split('# ---------- B: a hopper')[0], 'imp_head', 'exec'), globals())
J = [(0, -1.5, 5.1), (0, -2.35, 7.0), (0, -.1, 8.35), (0, 2.6, 7.6)]; WR = (0, 2.95, 6.75); FH = (0, .55, -.35)       # joints of the tail, the wrist, a finger's hinge in the claw
_sw = sweep


def lth(b, prof, seg, ax='z', c=(0, 0, 0)): return _L(b, prof, seg=seg, ax=ax, c=c)


def ihorn(b, P, z0, z1, m='steel', side=(1, 0, 0), n=8, e=3.2, k=2): return horn(b, P, z0, z1, m, side, n, e, k)


def ijoint(b, c, r, w, seg=16): return lth(b, [(-w, r*.55, 'steel_e'), (-w*.9, r, 'steel_e'), (-w*.6, r*1.05, 'steel'), (w*.6, r*1.05, 'steel_e'), (w*.9, r, 'steel_e'), (w, r*.55, 'gun')], seg, 'x', c)


def ibody():
    b = B(); n = 24; S = mixs([(-2.5, 3.0, .5, .5, .4, 2.2), (-2.2, 3.0, 1.15, 1.05, .8, 2.5), (-1.0, 3.0, 1.62, 1.55, 1.2, 2.8), (.6, 2.95, 1.66, 1.5, 1.2, 2.8), (2.0, 2.8, 1.4, 1.15, .95, 2.6), (2.75, 2.7, .95, .8, .7, 2.4)], 2)

    def mat(j, i): a = (i+.5)*360/n; y = (S[j][0]+S[min(j+1, len(S)-1)][0])/2; return 'gun' if 205 < a < 335 else 'green' if -1.5 < y < 1.5 and 48 < a < 132 else 'steel'
    skin(b, [sec(s, 0, n) for s in S], mat)
    for y in (-1.6, 1.55): s = near_(S, y); skin(b, [sec((s[0]+d,)+s[1:], o, n) for d, o in ((-.13, -.1), (-.1, .09), (.1, .09), (.13, -.1))], 'steel_e', False)
    t = B(); r = .6; lth(t, [(-.35, r*1.1, 'gun'), (-.1, r*1.42, 'steel_e'), (.16, r*1.42, 'steel'), (.3, r*1.2, 'steel_e'), (.22, r*1.02, 'black'), (.04, r*.95, 'black'), (.04, r*.55, 'eye'), (.16, r*.35, 'eye')], 20); at(b, t, -90, (0, 2.72, 2.8), 'X')
    for q in (-1, 1):       # the horns
        x, y, z, s, sp = 0, 1.75, 3.85, .85, .8; ihorn(b, [(x+q*sp, y, z), (x+q*(sp+.28*s), y-.05, z+.75*s), (x+q*(sp+.22*s), y-.45*s, z+1.45*s), (x+q*(sp-.05*s), y-1.0*s, z+1.9*s)], (.34, .34), (.09, .09), 'gun', (0, 1, 0), 6, 2); lth(b, [(0, .11, 'steel_e'), (.1, .15, 'strip'), (.26, .15, 'strip'), (.34, .05, 'steel_e')], 8, 'z', (x+q*(sp-.05*s), y-s, z+1.86*s))
    for s in (-1, 1):
        lth(b, [(-.35, .8, 'steel_e'), (-.2, .92, 'steel'), (.2, .7, 'steel_e'), (.3, .4, 'gun')] if s > 0 else [(-.3, .4, 'gun'), (-.2, .7, 'steel_e'), (.2, .92, 'steel'), (.35, .8, 'steel_e')], 16, 'x', (s*1.55, .1, 2.45))
        ihorn(b, [(s*2.25, 1.95, 4.02), (s*2.25, 1.0, 4.72), (s*2.25, -.4, 4.95), (s*2.25, -1.7, 4.4), (s*2.25, -2.3, 3.55)], (.95, .14), (.95, .14), 'green', n=8, k=3); ihorn(b, [(s*1.4, -.6, 4.1), (s*1.9, -.5, 4.75), (s*2.3, -.4, 4.86)], (.3, .24), (.3, .2), 'steel_e', (0, 1, 0), 6)
    ihorn(b, [(0, -1.9, 2.4), (0, -2.9, 1.7), (0, -3.3, .75)], (.6, .4), (.5, .3), 'steel', k=3); lth(b, [(-.26, .3, 'gun'), (-.24, .46, 'black'), (.24, .46, 'black'), (.26, .3, 'gun')], 14, 'x', (0, -3.3, .48)); [b.box(s*.36-.06, s*.36+.06, -3.5, -3.05, .3, 1.15, 'steel_e', 0) for s in (-1, 1)]
    lth(b, [(4.2, 1.02, 'steel_e'), (4.42, 1.1, 'steel'), (4.72, 1.0, 'steel_e'), (4.8, .7, 'gun')], 20, 'z', (0, -1.35, 0)); ijoint(b, J[0], .6, .5); lth(b, [(-2.75, .36, 'lampm'), (-2.7, .45, 'gun'), (-2.4, .55, 'gun')], 12, 'y', (0, 0, 3.1)); return b


def link(i):
    b = B(); o = V(J[i]); p, q = V(J[i])-o, V(J[i+1])-o; m_ = (p+q)/2; u = V((1, 0, 0)).cross((q-p).normalized()); u = u if u.dot(m_+o-V((0, -.2, 5.5))) > 0 else -u; w = 1-.13*i
    ihorn(b, [p, m_+u*.16, q], (.72*w, .8*w), (.6*w, .62*w), 'steel', n=10); ihorn(b, [p.lerp(q, .2)+u*.4*w, m_+u*.56*w, p.lerp(q, .8)+u*.34*w], (.46*w, .14), (.4*w, .1), 'green')
    for s in (-1, 1): ihorn(b, [tuple(p.lerp(q, .02)+V((s*.42*w, 0, 0))-u*.15), tuple(m_+V((s*.46*w, 0, 0))-u*.42), tuple(p.lerp(q, .98)+V((s*.38*w, 0, 0))-u*.12)], (.15, .15), (.15, .15), 'copper' if s > 0 else 'black', n=6, e=2)
    ijoint(b, q, .5-.06*i, .47-.05*i); return b


def iclaw():
    b = B(); lth(b, [(.25, .42, 'steel_e'), (.1, .62, 'steel'), (-.25, .62, 'steel_e'), (-.32, .5, 'gun'), (-.62, .5, 'gun'), (-.68, .34, 'steel_e')], 18); d = V(J[3])-V(WR); ihorn(b, [d, (0, d.y+.32, d.z-.3), (0, 0, .1)], (.5, .5), (.46, .46), 'steel_e'); return b


def ifing():
    b = B(); r, L = 1.28, 2.6; h = V(FH); g = lambda y, z: V((0, y, z))-h; b.rod((-.3, 0, 0), (.3, 0, 0), .24, 'steel_e', 10)
    ihorn(b, [g(.5, -.3), g(r*.95, -.42), g(r*1.22, -L*.45), g(r*1.12, -L*.75), g(r*.72, -L)], (.5, .5), (.3, .16), 'steel', k=2); ihorn(b, [g(r*.75, -.17), g(r*1.16, -.42), g(r*1.36, -L*.45), g(r*1.3, -L*.66)], (.34, .12), (.24, .08), 'green', n=6); return b


def iwheel(n=30, tread=16):
    r, w = 2.25, .42; b = B(); t = bmesh.new(); prof = [(-w, r*.72, 'gun'), (-w, r*.9, 'black'), (-w*.7, r, 'black'), (w*.7, r, 'black'), (w, r*.9, 'black'), (w, r*.72, 'gun'), (w*.6, r*.68, 'steel_e'), (-w*.6, r*.68, 'steel_e')]
    R = [[t.verts.new((a, q_*C_(q), q_*S1(q))) for q in ((k+.5)*math.tau/n for k in range(n))] for a, q_, _ in prof]
    for j in range(8):
        for i in range(n): t.faces.new((R[j][i], R[j][(i+1) % n], R[(j+1) % 8][(i+1) % n], R[(j+1) % 8][i])).material_index = MI[prof[j][2]]
    bmesh.ops.recalc_face_normals(t, faces=t.faces); b.add(t)
    for k in range(tread): t = B(); t.hull([(x, u, z) for x, u in ((-w*.98, -.24), (-w*.98, .08), (0, .24), (0, -.08), (w*.98, -.24), (w*.98, .08)) for z in (r*.95, r*1.045)], 'gun', 0); at(b, t, k*360/tread, ax='X')
    for k in range(5): t = B(); ihorn(t, [(0, .1, .35), (.05, .32, r*.38), (0, .12, r*.7)], (.3, .55), (.26, .42), 'steel', n=8 if tread else 5, k=2 if tread else 1); at(b, t, k*72, ax='X')
    return lth(b, [(-w*.9, .4, 'steel_e'), (w*.7, .62, 'steel'), (w*1.15, .5, 'green'), (w*1.3, .3, 'green_e'), (w*1.35, .12, 'gun')], 18 if tread else 8, 'x')


def tail(b):
    for i in range(3): at(b, link(i), 0, J[i])
    at(b, iclaw(), 0, WR); [at(b, at(B(), ifing(), 0, FH), 60+k*120, WR) for k in range(3)]; return b


def ifar(): return tail(ibody())


def iall():
    b = ifar(); at(b, iwheel(), 0, (2.25, .1, 2.3)); at(b, iwheel(), 180, (-2.25, .1, 2.3)); return b


def thin(o, k):       # far away: fewer triangles
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = k; m.use_collapse_triangulate = True; bpy.context.view_layer.objects.active = o
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me; return shade(o, 40)


LOOKS = ['I']; FN = dict(ibody=ibody, iarm1=lambda: link(0), iarm2=lambda: link(1), iarm3=lambda: link(2), iclaw=iclaw, ifing=ifing, iwheel=iwheel)
if opt.get('whole'): ITEMS = ['impG']; CON['impG'] = lambda: shade(part('m', iall())); RIG['impG'] = lambda a, b, t: None
else:
    ITEMS = [*FN, 'ifar', 'iwheelf']
    for i_ in FN: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN[i_]); RIG[i_] = lambda a, b, t: None
    CON['ifar'] = lambda: thin(shade(part('m', ifar())), .17); CON['iwheelf'] = lambda: shade(part('m', iwheel(12, 0))); RIG['ifar'] = RIG['iwheelf'] = lambda a, b, t: None
