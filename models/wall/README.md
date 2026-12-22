# Wall
In the game (v1.67): `wall.py`, a mix of options A and C from `scales.py`. Plates each side, red panels in the trim, one shape per neighbour pattern.
Bake: `blender -b --factory-startup --python zt.py -- designs=wall.py extra=wall_bake.py views=no res=2048`, then run `wall_pack.py` in Blender's Python and save the .rgb pictures as `tx/wall_c/n/m.jpg` (m at 1024).
Still pictures: `designs=wall.py extra=wall_shots.py views=st`. Earlier options: `walls.py` (round 1), `scales.py` (round 2).
