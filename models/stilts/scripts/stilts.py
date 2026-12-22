"""Parts for frames that stand over ore, and the turret's barrel hinge. Decimetres, z up.
leg: one corner leg, 3 m tall, its corner at 0,0 and its body toward +x +y. hatch: a frame's floor tile with a hole for the drill. t1-t3: drill shaft sections that slide out of each other. drum: hinge for one pair of gun barrels, along x."""
for m_ in M.values():      # wear sized for big parts
    for q_ in m_.node_tree.nodes:
        if q_.type == 'MAPPING': q_.inputs['Scale'].default_value = [v*.4 for v in q_.inputs['Scale'].default_value]


def taper(b, r0, z0, r1, z1, m='steel', bev=.25, p=None, **k):
    """Block between two rectangles (x0, x1, y0, y1) at two heights."""
    return b.hull([(x, y, z) for r, z in ((r0, z0), (r1, z1)) for x in r[:2] for y in r[2:]], m, bev, p, **k)


def leg():
    b = B()
    taper(b, (.1, 4.9, .1, 4.9), 0, (.1, 4.4, .1, 4.4), .9, 'dark', .2)                                  # foot: broad pad, then a sloped ankle
    taper(b, (.3, 4.1, .3, 4.1), .8, (.5, 2.9, .5, 2.9), 3.6, 'steel', .3)
    b.bolts([(3.9, 1.2, .9), (1.2, 3.9, .9), (3.9, 3.9, .9)], r=.28, h=.18)
    taper(b, (.8, 2.5, .8, 2.5), 3.2, (.7, 2.7, .7, 2.7), 13.4, 'dark', .3, 'gun', ins=.3, dep=-.12, minA=6)  # shin
    taper(b, (.1, 3.6, .1, 3.6), 12.4, (.1, 3.6, .1, 3.6), 17.2, 'steel', .5, 'dark', ins=.45, dep=-.15, minA=5)  # knee
    b.box(3.45, 3.75, 1.0, 2.7, 13.7, 15.9, 'build', .12); b.box(1.0, 2.7, 3.45, 3.75, 13.7, 15.9, 'build', .12)
    taper(b, (.6, 2.8, .6, 2.8), 16.8, (.2, 3.4, .2, 3.4), 26.4, 'steel', .32, 'dark', ins=.4, dep=-.14, minA=8)   # thigh
    taper(b, (0, 4.2, 0, 4.2), 25.8, (0, 4.6, 0, 4.6), 29.9, 'dark', .4)                                  # head plate under the frame
    b.bolts([(4.45, 1.2, 28), (4.45, 3.2, 28)], (1, 0, 0), r=.26, h=.16); b.bolts([(1.2, 4.45, 28), (3.2, 4.45, 28)], (0, 1, 0), r=.26, h=.16)
    for s in (0, 1):                                                                                      # braces up to the frame's beams, and a ram beside the shin
        f = (lambda x, y, z: (x, y, z)) if not s else (lambda x, y, z: (y, x, z))
        b.hull([f(x, y, z) for y in (1.1, 2.3) for x, z in ((2.6, 20.2), (2.6, 22.4), (9.6, 28.4), (9.6, 29.8), (7.6, 29.8))], 'dark', .16)
        b.hull([f(x, y, z) for y in (.8, 2.6) for x in (7.4, 10.2) for z in (29.0, 29.95)], 'steel', .14)
        b.rod(f(3.25, 1.7, 2.6), f(3.25, 1.7, 8.2), .42, 'gun', 8); b.rod(f(3.25, 1.7, 8.0), f(3.25, 1.7, 12.8), .24, 'steel_e', 8)
    return b


def hatch():
    b = B(); t = bmesh.new(); n = 16; q = [2*math.pi*(i+.5)/n for i in range(n)]; R = 6.5
    sq = lambda a: tuple(9.99*c/max(abs(math.cos(a)), abs(math.sin(a)))+10 for c in (math.cos(a), math.sin(a)))
    cor = {1: (1, 1), 5: (0, 1), 9: (0, 0), 13: (1, 0)}
    for i in range(n):                                                                                    # flat plate round the hole, both faces and both edges
        a, c = q[i], q[(i+1) % n]; I = [(10+R*math.cos(x), 10+R*math.sin(x)) for x in (a, c)]; O = [sq(a), sq(c)]
        if (i % 4) == 1: k = (19.99 if math.cos((a+c)/2) > 0 else .01, 19.99 if math.sin((a+c)/2) > 0 else .01); O = [O[0], k, O[1]]
        for z, m in ((.5, 'dark'), (0, 'gun')): f = t.faces.new([t.verts.new((*p, z)) for p in I[::-1]+O]); f.material_index = MI[m]; f.normal_update(); (f.normal.z > 0) == (z > 0) or f.normal_flip()
        for p, r in zip(O, O[1:]): f = t.faces.new([t.verts.new(v) for v in ((*p, 0), (*r, 0), (*r, .5), (*p, .5))]); f.material_index = MI['steel_e']
    b.add(t); b.lathe([(-.7, 6.4), (-.7, 7.3), (.7, 7.3), (1.0, 7.0), (1.0, 6.4), (-.7, 6.4)], 'steel', 16, (10, 10, 0), 'z')
    b.bolts([(10+8.3*math.cos(x), 10+8.3*math.sin(x), .5) for x in [math.pi*(k+.5)/4 for k in range(8)]], r=.32, h=.2)
    return b


def tube_(r, m): return B().lathe([(0, r*.86), (0, r+.16, 'steel_e'), (.7, r+.16), (.8, r, m), (7.3, r, m), (7.5, r*.86)], 'steel', 12, (0, 0, 0), 'z')


def drum(): return B().lathe([(-2.15, 1.5, 'steel_e'), (-2.0, 1.95, 'dark'), (-1.35, 1.95, 'steel_e'), (-1.25, 1.7, 'steel'), (1.25, 1.7, 'steel_e'), (1.35, 1.95, 'dark'), (2.0, 1.95, 'steel_e'), (2.15, 1.5)], 'dark', 12, (0, 0, 0), 'x')


SHAPES = dict(leg=leg, hatch=hatch, t1=lambda: tube_(2.0, 'dark'), t2=lambda: tube_(1.65, 'steel'), t3=lambda: tube_(1.3, 'dark'), drum=drum)


def all_(): [part(k, SHAPES[k](), 'root', (i*3, 0, 0)) for i, k in enumerate(SHAPES)]


CON['stilts'] = all_; INFO['stilts'] = {}; RIG['stilts'] = lambda a, b, t: None
