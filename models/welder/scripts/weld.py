"""The Welder (builds and repairs what stands within reach) and the Mender (small, repairs only what it sits on), three looks each for the picker. Shapes are the user's (Module shape editor, Dec 28).
10 = one slot (1 m), x right, y forward, z up. Welder WA-WC: slots (0,0,0), (0,0,1), (0,1,1): x -5..5, y -5..5 below z 10, y -5..15 above. Mender MA-MC: x -5..5, y -5..5, z 0..20.
Family colours: Welder Logistics green, Mender Defence red, both used sparingly. DW is the Dwarf that carries them in the pictures.
Stills: python zt.py -- designs=weld.py extra=weld_look.py out=/folder [only=WA px=560 spp=16]"""
_l = open(os.path.join(ROOT, 'lab/scripts/lab.py'), encoding='utf-8').read(); exec(compile(_l.split('# ---------- A: a scanner ring')[0], 'lab_head', 'exec'), globals())
M['red'] = wear('red', '#930027', chip=.62); M['red_e'] = wear('red_e', '#930027', steel='#b9bdbe', chip=.5); M['melt'] = plain('hot_melt', '#ffb04a', 0, .3, 3.2); M['arc'] = plain('hot_arc', '#fff0c8', 0, .4, 9)
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})

_w = open(os.path.join(ROOT, 'drone/scripts/walker.py'), encoding='utf-8').read(); DW_ = dict(globals()); exec(compile(_w.split('from drone')[0].split("LOOKS = opt.get('looks'")[0], 'walker_head', 'exec'), DW_)       # the Dwarf, in a room of its own so that its helpers don't replace these


def aim(b, t, p, d): bmesh.ops.transform(t.bm, matrix=Mx.Translation(p) @ V(d).normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=t.bm.verts); return b.add(t.bm)       # a part drawn along +z, set at p and turned to d


def sill(b, h=1.6, w=4.65):       # the moulded foot every one of them stands on
    return block(b, -w, w, -w, w, .1, [(-.25, 0, ''), (0, .25, 'steel_e'), (0, h-.4, 'steel'), (-.3, h, 'steel_e'), (-.9, h, 'steel_e'), (-1.05, h-.2, 'dark')], 9)


def feet4(b, r=3.95, z=1.6):
    for x in (-r, r):
        for y in (-r, r): b.lathe([(z-.3, .5, 'gun'), (z, .52, 'steel_e'), (z+.3, .42, 'steel_e'), (z+.32, .1, 'gun')], ax='z', c=(x, y, 0), seg=6)
    return b


def torch(b, p, d, s=1., paint='green'):       # nozzle of copper in a heavy collar, the arc at its tip
    t = B(); t.lathe([(-.6, 1.2, 'gun'), (-.4, 1.75, 'steel_e'), (1.0, 1.75, 'steel'), (1.2, 1.5, 'steel_e'), (1.25, 1.3, paint), (2.0, 1.3, paint+'_e'), (2.1, 1.05, 'gun'), (2.4, 1.05, 'copper_e'), (3.7, .62, 'copper'), (3.9, .5, 'copper_e'), (3.8, .3, 'arc'), (4.15, .16, 'arc'), (4.3, .02, 'arc')], ax='z', seg=30)
    for k in range(5): q = B(); q.hull([(x, y, z) for x in (-.16, .16) for y in (1.6, 1.95) for z in (-.2, .8)], 'steel_e', .04); at(t, q, k*72)
    bmesh.ops.transform(t.bm, matrix=Mx.Scale(s, 4), verts=t.bm.verts); return aim(b, t, p, d)


# ---------- Welder A: a crane with a swan neck; wire runs from the reel in its trunk to the torch ----------
def WA():
    b = feet4(sill(B()))
    b.lathe([(1.4, 3.6, 'gun'), (1.7, 4.0, 'steel_e'), (2.5, 4.0, 'steel'), (2.8, 3.7, 'steel_e'), (2.9, 3.0, 'gun'), (3.3, 3.0, 'gun')], ax='z', seg=52)
    block(b, -4.4, 4.4, -4.4, 4.2, 3.2, [(-.3, 0, ''), (0, .3, 'steel_e'), (0, 1.5, 'steel'), (-.3, 1.8, 'steel_e')], 8)
    b.lathe([(-2.5, 1.0, 'gun'), (-2.45, 3.1, 'steel_e'), (-2.15, 3.2, 'steel'), (-2.0, 3.0, 'steel_e')]+[(-1.9+k*.2, 2.6+.1*(k % 2), 'copper' if k % 2 else 'copper_e') for k in range(20)]+[(2.0, 3.0, 'steel_e'), (2.15, 3.2, 'steel'), (2.45, 3.1, 'steel_e'), (2.5, 1.0, 'gun')], ax='x', c=(0, -.3, 8.3), seg=52)
    for s in (-1, 1):       # the trunk's two cheeks hold reel and shoulder
        horn(b, [(s*3.6, -.4, 4.4), (s*3.7, -.4, 9), (s*3.6, -.6, 14.6)], (1.5, 7.4), (1.3, 4.6), 'steel', n=24, e=6, k=6)
        horn(b, [(s*4.42, -.4, 6.4), (s*4.5, -.4, 9), (s*4.35, -.55, 12)], (.35, 3.2), (.3, 2.2), 'green', n=16, e=5, k=4)
        b.lathe([(s*4.3, 1.5, 'gun'), (s*4.4, 1.35, 'steel_e'), (s*4.68, 1.2, 'steel_e'), (s*4.72, .5, 'gun')], ax='x', c=(0, -.6, 15.2), seg=30)
        ram(b, (s*1.75, 3.1, 9.2), (s*1.75, 7.6, 15.6), .62, .5)
    block(b, -3.4, 3.4, 2.2, 4.2, 4.6, [(-.2, 0, ''), (0, .2, 'steel_e'), (0, 4.4, 'dark'), (-.3, 4.8, 'steel_e')], 7)
    for k in range(3): horn(b, [(-2.4, 4.25, 5.6+k*1.15), (0, 4.4, 5.6+k*1.15), (2.4, 4.25, 5.6+k*1.15)], (.5, .3), (.5, .3), 'steel_e', (0, 0, 1), k=2)
    horn(b, [(0, -1.0, 13.8), (0, .2, 16.4), (0, 3.6, 17.5), (0, 7.4, 17.2), (0, 10.2, 15.8)], (5.4, 4.6), (3.6, 3.0), 'steel', n=32, e=5, k=7)
    horn(b, [(0, .6, 18.75), (0, 3.8, 19.35), (0, 7.2, 18.95)], (2.8, .5), (2.2, .4), 'green', n=20, e=5, k=6)
    for y, z, h in ((2.2, 17.2, 4.6), (7.9, 16.9, 4.0)): horn(b, [(0, y-.45, z+.1), (0, y+.45, z)], (5.2 if y < 5 else 4.4, h), (5.2 if y < 5 else 4.4, h), 'steel_e', n=32, e=5, k=2)
    joint_(b, (0, 10.7, 15.4), 2.0, 2.7); torch(b, (0, 11.2, 14.2), (0, .28, -1), .9)
    pipe(b, [(1.0, -2.6, 9.2), (1.0, -4.0, 11.4), (1.0, -3.8, 17.0), (1.0, -.4, 18.7)], .34, 'copper', 1.4); pipe(b, [(-1.0, -3.95, 4.6), (-1.0, -4.3, 12.4), (-1.0, -3.8, 17.0), (-1.0, -.4, 18.7)], .34, 'black', 1.4)
    for s in (-1, 1): pipe(b, [(s*1.5, 8.6, 18.2), (s*1.7, 11.6, 18.0), (s*1.4, 13.2, 15.4), (s*.8, 12.2, 13.0)], .26, 'copper' if s > 0 else 'black', 1.)
    return b


# ---------- Welder B: an armoured eye on a coil stack; four prongs gather the beam in front of it ----------
def WB():
    b = feet4(sill(B())); c = V((0, 9.6, 14.7)); d = V((0, .86, -.5)).normalized()
    b.lathe([(1.5, 3.4, 'gun')]+[q for k in range(4) for q in ((1.8+k*1.95, 3.0, 'gun'), (1.9+k*1.95, 3.75, 'copper_e'), (2.15+k*1.95, 3.95, 'copper'), (3.05+k*1.95, 3.95, 'copper_e'), (3.3+k*1.95, 3.75, 'copper'), (3.4+k*1.95, 3.0, 'gun'))]+[(9.6, 3.4, 'steel_e')], ax='z', seg=56)
    for x in (-1, 1):
        for y in (-1, 1): horn(b, [(x*3.75, y*3.75, 1.4), (x*3.85, y*3.85, 5.4), (x*3.7, y*3.7, 10.4)], (1.5, 1.5), (1.5, 1.5), 'dark', n=16, e=5, k=4)
    block(b, -4.6, 4.6, -4.6, 4.5, 9.4, [(-.35, 0, ''), (0, .35, 'steel_e'), (0, 1.6, 'steel'), (-.3, 1.9, 'steel_e')], 8)
    horn(b, [(0, -.4, 10.8), (0, -.6, 14), (0, .4, 17.4), (0, 2.6, 18.6)], (8.4, 7.6), (7.0, 1.6), 'steel', n=36, e=6, k=7)
    horn(b, [(0, -4.35, 12.2), (0, -4.35, 14.6), (0, -3.5, 17.0)], (4.4, .5), (3.6, .4), 'green', n=18, e=5, k=5)
    for k in range(4): horn(b, [(-2.6, -4.45+.08*k, 11.5-.0*k), (0, -4.6, 11.5), (2.6, -4.45, 11.5)], (.3, .3), (.3, .3), 'gun', (0, 0, 1), k=2) if k == 0 else None
    for s in (-1, 1):       # the fork
        horn(b, [(s*3.7, 1.4, 14.2), (s*4.2, 5.0, 14.7), (s*4.25, 9.6, 14.7)], (1.0, 6.4), (.8, 4.4), 'steel', n=24, e=5, k=6)
        b.lathe([(s*4.2, 2.0, 'gun'), (s*4.55, 1.9, 'steel_e'), (s*4.72, 1.6, 'green'), (s*4.76, .9, 'steel_e'), (s*4.76, .3, 'gun')], ax='x', c=(0, 9.6, 14.7), seg=36)
        pipe(b, [(s*2.6, 3.6, 10.6), (s*2.6, 5.4, 11.0), (s*2.2, 7.0, 11.8)], .4, 'copper' if s > 0 else 'black', 1.)
    t = B(); R = 3.75; t.lathe([(-R*C_(a), R*S1(a), m) for a, m in [(.02, 'steel'), (.3, 'steel'), (.6, 'steel'), (.9, 'steel_e'), (.95, 'gun'), (1.05, 'gun'), (1.1, 'steel_e'), (1.35, 'steel'), (1.6, 'steel'), (1.85, 'steel_e'), (1.9, 'gun'), (2.0, 'gun'), (2.05, 'steel_e'), (2.3, 'steel')]]+[(2.7, 2.5, 'steel_e'), (2.9, 2.2, 'gun'), (2.5, 1.7, 'gun'), (2.45, 1.0, 'charge'), (2.8, .7, 'arc'), (2.95, .02, 'arc')], ax='z', seg=56)
    for k in range(4):
        q = B(); horn(q, [(0, 2.7, 2.0), (0, 2.75, 3.4), (0, 1.7, 4.7), (0, .75, 5.0)], (1.3, .8), (.5, .4), 'steel_e', k=5, e=4); horn(q, [(0, 3.12, 2.5), (0, 3.0, 3.6), (0, 2.2, 4.55)], (.6, .22), (.4, .16), 'green', k=4); q.lathe([(0, .26, 'copper_e'), (.3, .14, 'arc'), (.36, .02, 'arc')], ax='z', c=(0, .72, 4.95), seg=12); at(t, q, k*90+45)
    t.lathe([(-.28, .02, 'arc'), (0, .3, 'arc'), (.28, .02, 'arc')], ax='z', c=(0, 0, 5.25), seg=16)
    return aim(b, t, c, d)


# ---------- Welder C: a revolver of three tools: arc, wire and a gripper; its gas bottles stand in the trunk ----------
def WC():
    b = feet4(sill(B())); zc = 14.7
    for s in (-1, 1):
        b.lathe([(1.5, 1.5, 'gun'), (1.7, 1.95, 'steel_e'), (6.9, 1.95, 'steel'), (7.0, 2.05, 'steel_e'), (7.4, 2.05, 'steel'), (7.5, 1.95, 'steel_e'), (8.3, 1.6, 'steel'), (8.9, .8, 'steel_e'), (9.0, .6, 'copper_e'), (10.2, .6, 'copper')], ax='z', c=(s*2.25, 1.9, 0), seg=36)
        b.lathe([(4.2, 1.99, 'green_e'), (4.3, 2.06, 'green'), (5.5, 2.06, 'green_e'), (5.6, 1.99, 'green')], ax='z', c=(s*2.25, 1.9, 0), seg=36)
        horn(b, [(s*4.2, -2.6, 1.4), (s*4.25, -2.4, 6), (s*4.1, -1.4, 10.6)], (1.0, 3.8), (1.0, 6.0), 'steel', n=20, e=6, k=5)
    block(b, -3.9, 3.9, -4.4, -.6, 1.5, [(-.2, 0, ''), (0, .2, 'steel_e'), (0, 7.8, 'dark'), (-.3, 8.2, 'steel_e')], 8)
    for k in range(5): horn(b, [(-2.6, -4.5, 3.0+k*1.1), (0, -4.62, 3.0+k*1.1), (2.6, -4.5, 3.0+k*1.1)], (.55, .3), (.55, .3), 'gun', (0, .3, .95), k=2)
    horn(b, [(-4.2, 2.5, 6.2), (0, 4.35, 6.25), (4.2, 2.5, 6.2)], (.9, .4), (.9, .4), 'steel_e', (0, 0, 1), k=6)       # the strap over the bottles
    block(b, -4.6, 4.6, -4.5, 4.6, 9.5, [(-.35, 0, ''), (0, .35, 'steel_e'), (0, 1.5, 'steel'), (-.3, 1.8, 'steel_e')], 8)
    P = [(-4.6, 2.8, 'gun'), (-4.5, 3.5, 'steel_e'), (-3.9, 4.2, 'steel'), (-1.2, 4.2, 'steel_e'), (-1.0, 3.8, 'gun'), (-.5, 3.8, 'gun'), (-.3, 4.45, 'steel_e'), (0, 4.6, 'steel'), (3.6, 4.6, 'steel_e'), (3.9, 4.45, 'steel'), (4.0, 3.9, 'gun'), (4.5, 3.9, 'gun'), (4.6, 4.3, 'steel_e'), (7.2, 4.3, 'steel'), (7.7, 3.9, 'steel_e'), (7.8, 3.3, 'gun')]
    b.lathe(P, ax='y', c=(0, 0, zc), seg=64)
    for k in range(5):       # armour over the drum
        a0, a1 = (.09+k*.17)*math.pi, (.09+k*.17+.13)*math.pi; T = [a0+(a1-a0)*i/8 for i in range(9)]; skin(b, [[(C_(t)*r, y, zc+S1(t)*r) for t, r in [(t, 4.5) for t in T]+[(t, 4.78) for t in T[::-1]]] for y in (.4, 3.2)], 'green' if k == 2 else 'steel_e')
    b.lathe([(7.6, 3.4, 'gun'), (7.8, 4.1, 'steel_e'), (9.0, 4.1, 'steel'), (9.4, 3.7, 'steel_e'), (9.5, 1.0, 'steel'), (10.2, .9, 'steel_e'), (10.3, .4, 'gun')], ax='y', c=(0, 0, zc), seg=56)       # the turning head
    for k in range(12): a = (k+.5)*math.tau/12; b.box(C_(a)*4.05-.25, C_(a)*4.05+.25, 7.9, 8.9, zc+S1(a)*4.05-.25, zc+S1(a)*4.05+.25, 'steel_e', .06)
    q = lambda a, r=2.35: (C_(a*D2R)*r, 9.6, zc+S1(a*D2R)*r); torch(b, q(270), (0, 1, 0), .95)
    x, y, z = q(30); b.lathe([(9.3, 1.35, 'gun'), (9.5, 1.5, 'steel_e'), (10.6, 1.5, 'steel'), (10.8, 1.0, 'steel_e'), (12.2, .8, 'steel'), (12.4, .5, 'copper_e'), (13.6, .22, 'copper'), (14.3, .16, 'copper_e')], ax='y', c=(x, 0, z), seg=28)       # wire
    x, y, z = q(150); b.lathe([(9.3, 1.35, 'gun'), (9.5, 1.5, 'steel_e'), (10.6, 1.5, 'steel'), (10.9, 1.1, 'steel_e')], ax='y', c=(x, 0, z), seg=28)
    for s in (-1, 1): horn(b, [(x+s*.5, 10.6, z), (x+s*1.15, 12.0, z), (x+s*.8, 13.4, z), (x+s*.22, 14.3, z)], (1.1, .6), (.7, .35), 'steel_e', (0, 0, 1), k=5, e=4)
    for s in (-1, 1): pipe(b, [(s*2.25, 1.9, 9.8), (s*2.25, 4.2, 10.4), (s*2.9, 6.4, 11.4)], .36, 'copper' if s > 0 else 'black', .8)
    return b


# ---------- Mender A: a closed umbrella of three arms that work round their own foot ----------
def MA():
    b = feet4(sill(B()))
    b.lathe([(1.4, 3.4, 'gun'), (1.7, 3.7, 'steel_e'), (2.2, 3.7, 'steel'), (2.4, 3.3, 'steel_e'), (2.3, 2.9, 'melt'), (2.3, 2.5, 'melt'), (2.5, 2.3, 'steel_e'), (3.2, 1.9, 'steel'), (5.0, 1.4, 'steel_e'), (15.4, 1.3, 'steel_e'), (15.8, 2.6, 'gun')], ax='z', seg=52)
    for z in (6.4, 8.2): b.lathe([(z-.5, 1.4, 'gun'), (z-.4, 2.0, 'steel_e'), (z+.4, 2.0, 'steel'), (z+.5, 1.4, 'gun')], ax='z', seg=36)
    b.lathe([(15.0, 2.4, 'gun'), (15.3, 4.0, 'steel_e'), (15.9, 4.6, 'steel'), (17.3, 4.6, 'steel_e'), (17.5, 4.35, 'red'), (18.2, 4.0, 'red_e'), (18.35, 3.8, 'steel_e'), (19.2, 2.6, 'steel'), (19.6, 1.4, 'steel_e'), (19.65, .1, 'gun')], ax='z', seg=60)
    for k in range(3):
        t = B(); joint_(t, (0, 3.3, 14.9), 1.05, 1.35); horn(t, [(0, 3.3, 14.9), (0, 3.95, 12.6), (0, 3.6, 9.7)], (2.1, 1.7), (1.7, 1.4), 'steel', n=20, e=5, k=5); horn(t, [(0, 4.45, 13.6), (0, 4.75, 12.2), (0, 4.45, 10.8)], (1.0, .25), (.8, .2), 'red', k=4); joint_(t, (0, 3.45, 9.3), .95, 1.2)
        horn(t, [(0, 3.45, 9.3), (0, 4.0, 7.4), (0, 3.6, 5.6)], (1.4, 1.2), (.95, .85), 'steel', n=20, e=5, k=5); g = B(); ram(g, (0, 2.1, 13.2), (0, 2.65, 9.6), .42, .55); [setattr(f, 'material_index', MI['red']) for f in g.bm.faces if f.material_index == MI['green']]; t.add(g.bm)
        aim(t, B().lathe([(0, .55, 'gun'), (.2, .72, 'steel_e'), (.8, .72, 'steel'), (.95, .5, 'copper_e'), (2.0, .3, 'copper'), (2.1, .16, 'arc'), (2.45, .02, 'arc')], ax='z', seg=24), (0, 3.6, 5.7), (0, -.22, -1)); at(b, t, k*120+60)
    return b


# ---------- Mender B: a flask of molten metal in an armoured cage; veins carry it into whatever it stands on ----------
def MB():
    b = feet4(sill(B()), z=1.6)
    b.lathe([(1.4, 3.6, 'gun'), (1.7, 3.9, 'steel_e'), (3.4, 3.9, 'steel'), (3.8, 3.5, 'steel_e'), (4.2, 3.0, 'gun'), (4.6, 2.9, 'gun')], ax='z', seg=52)
    b.lathe([(4.5, 1.6, 'melt'), (5.0, 2.5, 'melt'), (6.2, 2.95, 'melt'), (11.2, 2.95, 'melt'), (11.25, .1, 'melt')], ax='z', seg=48); ring(b, [(4.6, 2.98, 'pane'), (14.0, 2.98, 'pane'), (14.0, 3.12, 'pane'), (4.6, 3.12, 'pane')], 60)
    for k in range(4):
        for (a0, a1), m in (((-.62, -.09), 'dark'), ((.09, .62), 'steel')):
            T = [k*math.pi/2+a0+(a1-a0)*i/7 for i in range(8)]; skin(b, [[(C_(t)*q, S1(t)*q, z) for t, q in [(t, 3.2+g*0) for t in T]+[(t, 3.55-g) for t in T[::-1]]] for z, g in ((5.2, .15), (5.4, 0), (12.4, 0), (12.6, .15))], m)
    for z in (7.2, 10.2): ring(b, [(z-.35, 3.1, 'gun'), (z-.3, 3.8, 'steel_e'), (z+.3, 3.8, 'steel'), (z+.35, 3.1, 'gun')], 60)
    b.lathe([(13.4, 3.0, 'gun'), (13.7, 4.0, 'steel_e'), (14.9, 4.2, 'steel'), (15.2, 4.0, 'steel_e'), (16.4, 3.4, 'steel'), (17.2, 2.2, 'steel_e'), (17.3, 1.5, 'gun'), (17.8, 1.4, 'steel_e')], ax='z', seg=56); knurl(b, (0, 0, 18.5), 2.7, .75, 'z', 20) if False else None
    ring(b, [(18.1, 2.3, 'red_e'), (18.1, 3.0, 'red'), (18.8, 3.0, 'red_e'), (18.8, 2.3, 'red')], 48); b.lathe([(17.7, 1.0, 'steel_e'), (19.2, 1.0, 'steel_e'), (19.5, .6, 'gun')], ax='z', seg=28)
    for k in range(3): b.rod((C_(k*2.094)*.8, S1(k*2.094)*.8, 18.45), (C_(k*2.094)*2.5, S1(k*2.094)*2.5, 18.45), .26, 'steel_e', 12)
    for i, (x, y) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        u = V((x, y, 0)).normalized(); sd = (-u.y, u.x, 0); horn(b, [u*4.9+V((0, 0, 1.2)), u*5.0+V((0, 0, 6)), u*4.75+V((0, 0, 11.5)), u*3.6+V((0, 0, 15.4))], (2.0, 1.4), (1.8, 1.1), 'steel', sd, n=20, e=5, k=6)
        horn(b, [u*5.72+V((0, 0, 5.2)), u*5.72+V((0, 0, 8)), u*5.55+V((0, 0, 10.6))], (1.0, .22), (.9, .2), 'red' if i % 2 else 'steel_e', sd, k=4)
    for s, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1)):       # the veins: out of the pump and down through the foot
        p = lambda r, z: (s*r, 0, z) if ax == 0 else (0, s*r, z); pipe(b, [p(2.4, 3.0), p(3.85, 3.0), p(3.85, .2)], .52, 'copper', .9); t = B(); t.lathe([(0, .7, 'gun'), (.1, .95, 'steel_e'), (.6, .95, 'steel'), (.7, .6, 'gun')], ax='z', seg=6); aim(b, t, p(3.85, 1.55), (0, 0, 1))
    return b


# ---------- Mender C: a stack of plates under a stamp that presses patches out of them ----------
def MC_():
    b = feet4(sill(B()))
    for s in (-1, 1):
        horn(b, [(s*4.0, 0, 1.4), (s*4.0, 0, 9), (s*3.9, 0, 17.6)], (1.3, 7.8), (1.3, 7.0), 'dark', n=24, e=7, k=5)
        for y in (-2.9, 2.9): horn(b, [(s*4.55, y, 1.8), (s*4.58, y, 8), (s*4.5, y, 14.6)], (.5, 1.5), (.5, 1.4), 'steel_e', n=16, e=5, k=4)
        horn(b, [(s*4.6, -.0, 9.8), (s*4.62, 0, 11.4), (s*4.58, 0, 13)], (.35, 3.0), (.35, 3.0), 'red', n=16, e=5, k=3)
        for z in (3.4, 5.7, 8.0): b.lathe([(s*4.6, .8, 'gun'), (s*4.66, .75, 'steel_e'), (s*4.72, .4, 'steel_e')], ax='x', c=(0, 0, z), seg=6)
        for y in (-2.2, 2.2): b.rod((s*2.3, y, 9.5), (s*2.3, y, 14.8), .42, 'steel_e', 24)
        t = B(); cog(t, (0, 0, 0), 2.1, .7, 14); put(b, t, 1, (s*4.35, 0, 13.6)) if False else None
    for i in range(7): z = 1.9+i*.92; o = (.0, .12, -.1, .06, -.14, .1, 0)[i]; b.box(-3.15, 3.15, -3.6+o, 3.6+o, z, z+.66, 'steel' if i % 3 else 'dark', .12)
    block(b, -3.1, 3.1, -3.5, 3.5, 10.4, [(-.4, 0, ''), (0, .4, 'steel_e'), (0, 1.5, 'steel'), (-.35, 1.9, 'steel_e')], 7)       # the stamp
    b.lathe([(8.55, 1.6, 'melt'), (8.62, .1, 'melt')], ax='z', seg=36); b.lathe([(9.3, .7, 'arc'), (9.5, 1.3, 'copper_e'), (10.5, 1.6, 'copper')], ax='z', seg=36)
    b.lathe([(12.0, 1.7, 'steel_e'), (13.0, 1.3, 'steel_e'), (14.6, 1.3, 'steel_e'), (14.8, 2.3, 'steel'), (15.4, 2.3, 'gun')], ax='z', seg=36)
    block(b, -4.65, 4.65, -4.4, 4.4, 14.9, [(-.4, 0, ''), (0, .4, 'steel_e'), (0, 3.0, 'steel'), (-.5, 3.8, 'steel_e'), (-1.6, 4.3, 'steel'), (-2.0, 4.5, 'steel_e'), (-2.2, 4.3, 'gun')], 7)
    for s in (-1, 1): horn(b, [(-2.6, s*4.42, 16.4), (0, s*4.5, 16.4), (2.6, s*4.42, 16.4)], (1.5, .36), (1.5, .36), 'red', (0, 0, 1), k=3, e=5)
    for s in (-1, 1): pipe(b, [(s*2.6, -3.9, 15.4), (s*2.6, -4.45, 13.6), (s*2.6, -4.3, 3.0), (s*2.6, -3.4, 1.7)], .36, 'copper' if s > 0 else 'black', .8)
    return b


ITEMS = ['WA', 'WB', 'WC', 'MA', 'MB', 'MC', 'DW']; FN = dict(WA=WA, WB=WB, WC=WC, MA=MA, MB=MB, MC=MC_, DW=lambda: DW_['c_all'](False))
for i_ in ITEMS: CON[i_] = (lambda f: lambda: shade(part('m', f())))(FN[i_]); RIG[i_] = lambda a, b, t: None
