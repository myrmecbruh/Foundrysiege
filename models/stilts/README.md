# Stilts
In the game: legs, floor hatch and drill shaft for frames over ore, and the hinge of the gun barrels (js/67-stilts-data.js, js/68-stilts.js, tx/stilts_*).
Look: `blender -b --factory-startup --python zt.py -- designs=stilts.py extra=stilts_shots.py views=st`.
Bake: same with `extra=stilts_bake.py views=no res=2048`, then run `stilts_pack.py` in Blender and save the .rgb pictures as `tx/stilts_c/n/m.jpg` (m at 1024).
`regroup.py` splits the drill and gun in js/31-textured-data.js into their moving parts; run it again after dev/togame.py.
