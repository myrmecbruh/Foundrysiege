"""The Mender and the Small Battery in one slot each (user, Dec 28: "Make battery and mender 1 block instead", "(Rename to Small Battery)"): the designs they had, refitted. The Mender is weld_game.py's M0 and M1 (three hands), the battery the old two-slot batteryD.glb: three drums, three windows, a yellow cap, a post at the back.
E0 foot and mast, E1 the cap with its three arms, which turns on the z axis; Q0 the battery. Dm, 10 = a slot, z 0..9.9; the baked parts are moved to the corner of the slot (x+5, y+5).
Look and check: python zt.py -- designs=small_game.py extra=weld_look.py out=/folder. Bake: small_game.py with weld_bake.py, then weld_pack.py small (README)."""
_g = open(os.path.join(ROOT, 'welder/scripts/weld_game.py'), encoding='utf-8').read(); exec(compile(_g.split('def W0():')[0], 'game_head', 'exec'), globals())
M['yel'] = wear('yel', '#fdd343', chip=.65); M['yel_e'] = wear('yel_e', '#fdd343', steel='#b9bdbe', chip=.6); M['drum'] = wear('drum', '#6a7076', steel='#8d9297', chip=.66, metal=.72, rough=.42); M['rim'] = wear('rim', '#2c3136', steel='#9a9fa3', chip=.6, metal=.5, rough=.45); M['cell'] = plain('cool_cell', '#dcecf2', 0, .3, 2)
ML[:] = list(M); MI.clear(); MI.update({k: i for i, k in enumerate(ML)})


def E0():
    b = feet4(sill(B(), h=1.2), z=1.2)
    b.lathe([(1.0, 3.4, 'gun'), (1.2, 3.7, 'steel_e'), (1.55, 3.7, 'steel'), (1.7, 3.3, 'steel_e'), (1.62, 2.95, 'melt'), (1.62, 2.35, 'melt'), (1.8, 2.15, 'steel_e'), (2.3, 1.7, 'steel'), (3.2, 1.3, 'steel_e'), (6.8, 1.2, 'steel_e')], ax='z', seg=52)
    b.lathe([(3.9, 1.3, 'gun'), (4.0, 1.8, 'steel_e'), (4.7, 1.8, 'steel'), (4.8, 1.3, 'gun')], ax='z', seg=36)
    b.lathe([(4.3, .5, 'gun'), (4.6, .45, 'steel_e'), (4.62, .3, 'lampm'), (4.72, .05, 'lampm')], ax='y', c=(0, 0, .75), seg=20)
    return b


def E1():
    b = B(); b.lathe([(6.55, 1.2, 'gun'), (6.57, 2.4, 'gun'), (6.75, 4.0, 'steel_e'), (7.1, 4.6, 'steel'), (7.8, 4.6, 'steel_e'), (7.92, 4.4, 'red'), (8.55, 3.95, 'red_e'), (8.65, 3.75, 'steel_e'), (9.25, 2.6, 'steel'), (9.6, 1.4, 'steel_e'), (9.65, .1, 'gun')], ax='z', seg=60)
    for k in range(3):
        t = B(); joint_(t, (0, 3.2, 6.35), .72, 1.15); horn(t, [(0, 3.2, 6.35), (0, 3.95, 5.4), (0, 3.75, 4.35)], (1.7, 1.25), (1.45, 1.1), 'steel', n=20, e=5, k=5); horn(t, [(0, 4.05, 6.0), (0, 4.62, 5.35), (0, 4.42, 4.6)], (1.1, .22), (.95, .2), 'red', n=20, k=4); joint_(t, (0, 3.7, 4.2), .68, 1.0)
        horn(t, [(0, 3.7, 4.2), (0, 3.85, 3.5), (0, 3.35, 2.95)], (1.1, .95), (.85, .75), 'steel', n=20, e=5, k=5); g = B(); ram(g, (0, 2.0, 6.3), (0, 3.0, 4.4), .32, .55); [setattr(f, 'material_index', MI['red']) for f in g.bm.faces if f.material_index == MI['green']]; t.add(g.bm)
        aim(t, B().lathe([(0, .5, 'gun'), (.12, .62, 'steel_e'), (.4, .62, 'steel'), (.5, .42, 'copper_e'), (.95, .22, 'copper'), (1.0, .13, 'arc'), (1.2, .02, 'arc')], ax='z', seg=24), (0, 3.35, 2.98), (0, -.35, -1)); at(b, t, k*120+60)
    return b


def Q0():
    b = B(); b.lathe([(.1, 4.4, 'gun'), (.3, 4.75, 'rim'), (1.0, 4.75, 'dark'), (1.25, 4.45, 'rim'), (1.3, 3.8, 'gun')], ax='z', seg=60)
    for k in range(3):
        z = 1.3+k*2.15; b.lathe([(z, 3.7, 'gun'), (z+.05, 4.25, 'rim'), (z+.32, 4.5, 'drum'), (z+1.53, 4.5, 'rim'), (z+1.8, 4.25, 'rim'), (z+1.85, 3.7, 'gun'), (z+2.15, 3.7, 'gun')], ax='z', seg=60)
        block(b, -1.35, 1.35, 3.6, 4.72, z+.28, [(-.1, 0, 'gun'), (0, .1, 'gun'), (0, 1.2, 'dark'), (-.1, 1.3, 'rim')], 9)
        b.box(-1.05, 1.05, 4.6, 4.82, z+.55, z+1.33, 'cell', 0)       # the window: how full it is
        for s in (-1, 1): t = B(); t.box(-.5, .5, 4.3, 4.78, z+.55, z+1.3, 'steel_e', .06); at(b, t, s*115)
    horn(b, [(0, -4.45, 1.0), (0, -4.45, 4.5), (0, -4.45, 7.9)], (1.9, .7), (1.9, .7), 'dark', n=20, e=6, k=1); horn(b, [(0, -4.76, 1.3), (0, -4.76, 4.5), (0, -4.76, 7.6)], (.8, .16), (.8, .16), 'steel_e', n=8, k=1)
    b.lathe([(7.7, 3.8, 'gun'), (7.75, 4.5, 'gun'), (7.95, 4.8, 'yel_e'), (8.75, 4.8, 'yel'), (9.1, 4.4, 'yel_e'), (9.15, 2.1, 'yel'), (9.1, 1.9, 'gun')], ax='z', seg=60)
    b.lathe([(9.0, 1.7, 'gun'), (9.6, 1.7, 'steel'), (9.85, 1.35, 'steel_e'), (9.86, .1, 'steel')], ax='z', seg=36)
    b.lathe([(9.1, .42, 'gun'), (9.25, .4, 'lampm'), (9.4, .2, 'lampm'), (9.42, .02, 'lampm')], ax='z', c=(2.4, 2.2, 0), seg=16)
    return b


def SG(): b = E0(); b.add(E1().bm); return b


GLOW = ('hot_melt', 'hot_arc', 'cool_cell'); LAMP = 'lampm'; FN = {'E0': E0, 'E1': E1, 'Q0': Q0} if opt.get('bake') else {'SG': SG, 'QG': Q0, 'DW': lambda: DW_['c_all'](False)}
ITEMS = [*FN]; SMALL = (); LOOKS = ['small'] if opt.get('bake') else [*FN]
def corner(b):
    if opt.get('bake'): bmesh.ops.transform(b.bm, matrix=Mx.Translation((5, 5, 0)), verts=b.bm.verts)
    return b


for i_ in ITEMS: CON[i_] = (lambda f: lambda: shade(part('m', corner(f()))))(FN[i_]); RIG[i_] = lambda a, b, t: None
