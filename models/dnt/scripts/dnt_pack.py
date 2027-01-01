"""dnt/bake -> c/n/m .png in dnt/out (Photoshop makes the game's jpgs of them: make_dnt.ps1, which runs equipment/scripts/bit.jsx) and js/99-dnt-data.js. python dnt_pack.py [bake folder]. Needs numpy only."""
import os, sys, json, math
R_ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))+'/'; SRC = R_+'models/equipment/scripts/bit_pack.py'
s = open(SRC, encoding='utf-8').read().replace("os.path.abspath(__file__)", repr(SRC)).replace("f'models/equipment/bake_{W}/'", "'models/dnt/bake/'").replace("f'models/equipment/out_{W}/'", "'models/dnt/out/'").replace("heads=(", "dnt=('99-dnt-data', 'DNT_', 'the DO NOT TOUCH button on the Anvil\\'s ceiling, made in Blender by models/dnt (dnt.py, dnt_bake.py, dnt_pack.py): 16 bytes per corner, decimetres, z down from the roof beam'), heads=(")
sys.argv = [sys.argv[0], 'dnt']; exec(compile(s, SRC, 'exec'), globals())
# where the pieces sit: as in dnt.py, LOOK['D']
a = math.radians(16); c, q = math.cos(a), math.sin(a); rx = lambda y, z: [1, 0, 0, 0, c, q, 0, -q, c, 0, y*c-z*q, 4.5+y*q+z*c]; r = lambda L: [round(x, 5) for x in L]
open(R_+'js/99-dnt-data.js', 'a', newline='\n').write('const DNT_P='+json.dumps([['dnt0', [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 0, 0, 0, 0], ['dnt1', r(rx(0, .15)), 0, 0, 0, 1], ['dnt2', r(rx(3.6, .3)), 0, -105, 0, 0]], separators=(',', ':'))+';\n')
