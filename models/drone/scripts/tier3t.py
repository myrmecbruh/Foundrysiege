"""The seven picked tier 3 drones with the picked claws (user, Dec 28: "Just do D"): shutters in the hull, a braided hose behind each. Idle claws are gone from sight, cargo sits at the mount, a tentacle only comes out to take or put down.
Items <drone><state>: por ram mul gol pil tin ove, with i idle, h holding, r reaching. MT = the mounts of each drone: place, direction, size, and where its tentacle goes in the reaching picture.
Stills: designs=tier3t.py extra=walker_look.py fam=por,ram st=ihr views= m= px=600 spp=16 dn=1 set=battletech_chosen_set.blend; bare=1 leaves the decks empty."""
_t = open(os.path.join(ROOT, 'drone/scripts/tentacle.py'), encoding='utf-8').read(); exec(compile(_t.split("\nLOOKS = opt.get('looks'")[0], 'tentacle_head', 'exec'), globals())
def arm(b, *a, **k): return b       # the old arms and their turntables are gone


def ped(b, *a, **k): return b


def vents(b, *a, **k): return b       # the Porter's slats made way for its shutters


def pairs(*R): return [((s*x, y, z), (s*dx, dy, dz), w, t and (s*t[0], *t[1:])) for (x, y, z), (dx, dy, dz), w, t in R for s in (-1, 1)]


MT = dict(por=pairs(((1.27, 1.33, 4.36), (.5, 0, .87), .85, None), ((1.06, 3.89, 4.03), (.49, .13, .86), .85, (2.6, 9.6, 2.7))),
          ram=pairs(((1.82, 0, 4.39), (.94, 0, .35), .85, (7.4, .4, 2.7)), ((1.09, -6.27, 4.58), (.4, -.86, .3), .8, None)),
          gol=pairs(*[((S1(a*D2R)*r, C_(a*D2R)*r, z), (S1(a*D2R)*C_(e*D2R), C_(a*D2R)*C_(e*D2R), S1(e*D2R)), .74, t) for a, z, r, e, t in ((27, 6.45, 5.62, -8, (2.4, 10.6, 3.0)), (49, 6.45, 5.62, -8, None), (25, 4.5, 4.62, -38, None), (53, 4.5, 4.62, -38, None))]),
          pil=pairs(((1.12, 2.9, 5.9), (.62, .67, .41), .72, (1.7, 8.2, 2.4)), ((1.23, -3.22, 5.73), (.75, -.6, .27), .72, None)),
          tin=pairs(((1.4, 2.38, 2.88), (.49, .86, .14), .72, (3.4, 6.6, 2.4))),
          ove=pairs(((1.2, 4.52, 7.95), (.6, .43, .67), .82, (2.6, 9.6, 2.7)), ((1.24, -4.5, 7.84), (.54, -.63, .56), .82, None)))
FN = dict(por=por_a, ram=ram_b, gol=gol_d, pil=pil_a, tin=tin_c, ove=ove_b)


def mount(b, p, d, w, st, k, o=None):       # one mount of size w: shut, with cargo at its mouth, or with its tentacle out to o
    t = B(); Z = (0, 0, 1); t.lathe([(-1.3, .8, 'gun'), (-1.1, .98, 'steel'), (-.2, 1.1, 'steel')], ax='z', seg=44); p, d = V(p), V(d).normalized()
    if st == 'i': iris(t, (0, 0, 0), Z)
    else: socket(t, (0, 0, 0), Z, .98, 'steel', 'steel_e', .35)
    if st == 'h' or st == 'r' and not o: grip(t, (0, 0, .12), Z, k)
    q = B(); q.add(t.bm); bmesh.ops.transform(q.bm, matrix=Mx.Translation(p) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Mx.Scale(w, 4), verts=q.bm.verts); b.add(q.bm)
    if st == 'r' and o:
        e = V(o); r = (e-p).length; A = [p-d*.3, p+d*r*.55, e+V((0, 0, r*.62)), e]; u = B(); tent(u, [tuple(sum((c*k_ for c, k_ in zip(A, ((1-q)**3, 3*q*(1-q)**2, 3*q*q*(1-q), q**3))), V((0, 0, 0)))/w) for q in (i/12 for i in range(13))], 'braid'); grip(u, e/w, (0, 0, -1), k); put(b, u, w, (0, 0, 0))
    return b


def drone(n, st):
    if n == 'mul': return mule('D', st)
    b = FN[n](0 if opt.get('bare') else 1)
    for p, d, w, _ in MT[n]: cut(b, p, d, w)
    for k, (p, d, w, o) in enumerate(MT[n]): mount(b, p, d, w, st, k, o)
    return b


FAMS = opt.get('fam', 'por').split(','); LOOKS = ['T']; ITEMS = [n+s for n in FAMS for s in opt.get('st', 'ihr')]
for i_ in ITEMS: CON[i_] = (lambda n, s: lambda: shade(part('m', drone(n, s))))(i_[:3], i_[3]); RIG[i_] = lambda a, b, t: None
