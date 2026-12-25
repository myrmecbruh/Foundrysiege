"""Belt motor (look B, a gate over the belt) and the light on driven belts (look B, a long bar, made thinner as the user asked), cut into the parts the game moves by itself.
Shapes and materials: models/options/scripts/opt_drive.py and opt_lamp.py. Decimetres, one 1 m lane, x across, y along, z up.
body stands still; drum (with the upper cogs) and cogs (the lower pair) lie on their own axis, y 0 z 0; chain is one run of links, y 0; lamp stands on the rail top at the origin."""
import math
for f_, end_ in (('opt_drive.py', 'def drive_A'), ('opt_lamp.py', 'def put(')):
    s_ = open(os.path.join(ROOT, 'options/scripts', f_), encoding='utf-8').read(); exec(compile(s_[:s_.index(end_)], f_, 'exec'), globals())
UP, LOW, PITCH = 10.3, 3.85, 1.06      # as BM_Y, BM_Z and BM_P in js/98-beltmotor.js, there in metres
sides = ((lambda x: x), (lambda x: 10-x))


def s_body():
    b = B()
    for i, X in enumerate(sides):
        b.hull([(X(x), y, z) for x in (.1, 1.5) for y, z in ((2.2, 3.25), (7.8, 3.25), (6.5, 9.0), (3.5, 9.0))], 'dark', .2)
        b.hull([(X(x), y, z) for x in (.05, 1.7) for y, z in ((3.0, 8.6), (7.0, 8.6), (7.2, 10.3), (6.2, 11.9), (3.8, 11.9), (2.8, 10.3))], 'green', .22, 'dark' if i else None, ins=.35)
        b.bolts([(X(.8), y, 11.9) for y in (4.2, 5.8)], (0, 0, 1), .22, .16)
    for y in (3.35, 6.65): b.rod((1.4, y, 9.0), (8.6, y, 9.0), .3, 'steel', 10)
    return b


def s_drum():
    b = B(); drum(b, (5, 0, 0), 'x', 4.7, 1.3); b.rod((1.5, 0, 0), (8.5, 0, 0), .5, 'steel_e', 16)
    for X in sides: cog(b, (X(2.15), 0, 0), 'x', 1.35, .5, 14)
    return b


def s_cogs():
    b = B()
    for X in sides: cog(b, (X(2.15), 0, 0), 'x', 1.15, .5); b.lathe([(min(X(1.2), X(2.6)), .4, 'steel_e'), (max(X(1.2), X(2.6)), .4, 'steel_e')], seg=16, c=(0, 0, 0))
    return b


def s_chain():
    b = B()
    for X in sides:
        for i in range(11): z = 3.9+i*PITCH/2; w = .09 if i % 2 else .16; b.box(X(2.15)-.2, X(2.15)+.2, -w, w, z, z+(.58 if i % 2 else .5), 'steel_e' if i % 2 else 'copper', .05)
    return b


def s_lamp():      # lamp_B at little more than half the width, with slim clamps
    b = B(); b.hull([(x, y, z) for y in (-3.4, 3.4) for x, z in ((-.34, -.12), (.34, -.12), (.34, .07), (-.34, .07))], 'dark', .04)
    b.lathe([(-3.2, .15, 'cool_go'), (-3.12, .19, 'cool_go'), (3.12, .19, 'cool_go'), (3.2, .15, 'cool_go')], seg=14, ax='y', c=(0, 0, .25))
    for y in (-3.2, 3.2): b.hull([(x, y+s, z) for s in (-.26, .26) for x, z in ((-.37, 0), (.37, 0), (.29, .4), (.16, .5), (-.16, .5), (-.29, .4))], 'steel', .05)
    b.hull([(x, s, z) for s in (-.1, .1) for x, z in ((-.32, 0), (.32, 0), (.26, .42), (.14, .49), (-.14, .49), (-.26, .42))], 'steel_e', .03); return b


SHAPES = dict(body=s_body, drum=s_drum, cogs=s_cogs, chain=s_chain, lamp=s_lamp)
CON['bmot'] = lambda: [part(k, SHAPES[k](), 'root', (i*1.2, 0, 0)) for i, k in enumerate(SHAPES)]; INFO['bmot'] = {}; RIG['bmot'] = lambda a, b, t: None
