"""Three looks for the belt motor (a heavy motor fitted to one belt, v2.52). For the model picker.
Decimetres, one 1 m lane: x across 0-10, y along the belt 0-10, z up; the treads run at z 2.6 between x 2 and 8, the side rails reach z 3.3. Items need the middle (x 2.8-7.2) free up to z 8.
python zt.py -- designs=opt_drive.py extra=opt_drive_look.py out=/folder"""
import math
_g = open(os.path.join(ROOT, 'gases/scripts/gases.py'), encoding='utf-8').read(); exec(compile(_g.split("# ---------- items")[0], 'gases_head', 'exec'), globals())
pair('lode', '#5557bd', '#989cec', '#9fb0f0', .95, .85, .24)      # as in region_items/mats.py
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


def drum(b, c, ax, L, r=1.0, n=8):
    """The heavy motor itself, as it rides on belts: a fat drum with lodestones round its rim. c = middle, L = length of the drum."""
    c = V(c); h = L/2; A_ = dict(x=(V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))), y=(V((0, 1, 0)), V((0, 0, 1)), V((1, 0, 0))), z=(V((0, 0, 1)), V((1, 0, 0)), V((0, 1, 0))))[ax]; t = B()
    t.lathe([(-h, r*.8, 'steel_e'), (-h+.15, r, 'dark'), (h-.15, r, 'steel_e'), (h, r*.8, 'steel_e')], seg=24, ax=ax, c=c)
    for i in range(n):
        a = i*math.tau/n+math.pi/n; u = A_[1]*C_(a)+A_[2]*S1(a); w = A_[2]*C_(a)-A_[1]*S1(a); t.hull([c+A_[0]*x+u*q+w*s*g for x in (-h*.72, h*.72) for q, g in ((r*.9, .30*r), (r*1.32, .23*r)) for s in (-1, 1)], 'lode', .09)
    for x in (-h*.82, h*.82): t.lathe([(x-.14, r*1.2, 'copper_e'), (x-.06, r*1.3, 'copper'), (x+.06, r*1.3, 'copper_e'), (x+.14, r*1.2, 'copper')], seg=24, ax=ax, c=c)
    b.add(t.bm)


def cog(b, c, ax, r, w, n=12, m='steel'):
    """Toothed wheel round axis ax ('x' or 'z')."""
    c = V(c); t = B(); t.lathe([(-w/2, r*.72, 'steel_e'), (-w/2+.08, r*.8, m), (w/2-.08, r*.8, 'steel_e'), (w/2, r*.72, 'gun')], seg=24, ax=ax, c=c)
    X = V((1, 0, 0)) if ax == 'x' else V((0, 0, 1)); Y = V((0, 1, 0)); Z = X.cross(Y)
    for i in range(n): a = i*math.tau/n; u = Y*C_(a)+Z*S1(a); q = Z*C_(a)-Y*S1(a); t.hull([c+X*x+u*d+q*s*g for x in (-w/2+.06, w/2-.06) for d, g in ((r*.74, .15*r), (r, .08*r)) for s in (-1, 1)], 'steel_e', .03)
    t.lathe([(-w/2-.12, r*.3, 'steel_e'), (w/2+.12, r*.3, 'steel_e')], seg=12, ax=ax, c=c); b.add(t.bm)


def drive_A():      # saddlebag: the drum lies along one side rail, a gearbox at its end turns a cog in the treads
    b = B(); b.box(8.05, 9.9, .9, 9.3, 3.25, 3.85, 'dark', .12)
    for y in (1.3, 4.2): b.hull([(x, y+q, z) for q in (0, 1.0) for x, z in ((7.5, 3.8), (9.9, 3.8), (9.9, 4.6), (7.5, 4.6))], 'gun', .1)
    drum(b, (8.62, 3.6, 5.35), 'y', 5.0, .98)
    b.hull([(x, y, z) for y in (6.3, 9.1) for x, z in ((7.55, 3.3), (9.9, 3.3), (9.9, 5.9), (9.2, 6.8), (8.0, 6.8), (7.55, 6.2))], 'green', .2, 'dark', ins=.3)
    cog(b, (7.1, 7.7, 3.95), 'x', 1.25, .7); b.lathe([(7.3, .55, 'steel_e'), (7.9, .55, 'steel_e')], seg=12, c=(0, 7.7, 3.95))
    b.hull([(x, y, z) for x in (6.55, 7.7) for y, z in ((6.4, 5.5), (9.0, 5.5), (8.4, 6.1), (7.0, 6.1))], 'steel', .12)
    b.rod((8.62, .7, 5.35), (8.62, 1.3, 5.35), .42, 'steel_e', 12); sweep(b, bend([(8.62, 1.1, 6.3), (8.62, 1.1, 7.1), (8.9, 7.4, 7.1), (8.9, 7.4, 6.7)], .6, 6), .22, 'copper', 10)
    return b.bolts([(9.6, y, 3.85) for y in (2.75, 5.8)], (0, 0, 1), .22, .16).bolts([(x, 9.1, z) for x in (8.0, 9.5) for z in (3.7, 5.6)], (0, 1, 0), .2, .14)


def drive_B():      # a gate over the belt: the drum lies across the top, a chain on each side runs down to the treads
    b = B()
    for s in (0, 1):
        X = (lambda x: 10-x) if s else (lambda x: x)
        b.hull([(X(x), y, z) for x in (.1, 1.5) for y, z in ((2.2, 3.25), (7.8, 3.25), (6.5, 9.0), (3.5, 9.0))], 'dark', .2)
        b.hull([(X(x), y, z) for x in (.05, 1.7) for y, z in ((3.0, 8.6), (7.0, 8.6), (7.2, 10.3), (6.2, 11.9), (3.8, 11.9), (2.8, 10.3))], 'green', .22, 'dark' if s else None, ins=.35)
        cog(b, (X(2.15), 5, 10.3), 'x', 1.35, .5, 14); cog(b, (X(2.15), 5, 3.85), 'x', 1.15, .5)
        for y in (-1, 1):       # chain: single links
            for i in range(11): z = 4.35+i*.53; q = 5+y*(.95+.2*i/10); b.box(X(2.15)-.2, X(2.15)+.2, q-(.09 if i % 2 else .16), q+(.09 if i % 2 else .16), z, z+(.58 if i % 2 else .5), 'steel_e' if i % 2 else 'copper', .05)
        b.lathe([(min(X(1.2), X(2.6)), .4, 'steel_e'), (max(X(1.2), X(2.6)), .4, 'steel_e')], seg=12, c=(0, 5, 3.85)); b.bolts([(X(.8), y, 11.9) for y in (4.2, 5.8)], (0, 0, 1), .22, .16)
    drum(b, (5, 5, 10.3), 'x', 4.7, 1.3); b.rod((1.4, 5, 10.3), (8.6, 5, 10.3), .5, 'steel_e', 12)
    for y in (3.35, 6.65): b.rod((1.4, y, 9.0), (8.6, y, 9.0), .3, 'steel', 10)
    return b


def drive_C():      # four drums standing upright, two on each side, gripping the edges of the treads between them
    b = B()
    for s in (0, 1):
        X = (lambda x: 10-x) if s else (lambda x: x)
        b.box(min(X(.1), X(1.95)), max(X(.1), X(1.95)), .8, 9.2, 3.25, 3.75, 'dark', .12)
        for y in (2.7, 7.3):
            cog(b, (X(1.55), y, 3.98), 'z', 1.45, .42, 14); drum(b, (X(1.32), y, 5.55), 'z', 2.5, .93, 6); b.lathe([(6.75, .6, 'steel_e'), (6.95, 1.1, 'green_e'), (7.45, 1.1, 'green_e'), (7.6, .85, 'steel_e')], 'green', seg=20, ax='z', c=(X(1.32), y, 0))
        b.hull([(X(x), y, z) for x in (.75, 1.9) for y, z in ((3.5, 6.95), (6.5, 6.95), (6.5, 7.35), (3.5, 7.35))], 'steel', .1)
        b.hull([(X(x), y, z) for x in (.3, 1.6) for y, z in ((4.1, 3.6), (5.9, 3.6), (5.6, 7.0), (4.4, 7.0))], 'green', .15, 'dark', ins=.25); b.bolts([(X(1.32), y, 7.6) for y in (2.7, 7.3)], (0, 0, 1), .3, .2)
    return b


ITEMS = ['drive_'+s for s in 'ABC']; FN = {k: globals()[k] for k in ITEMS}
for i_ in ITEMS: CON[i_] = (lambda f: lambda: part('m', f()))(FN[i_]); RIG[i_] = lambda a, b, t: None
SMALL = ()
