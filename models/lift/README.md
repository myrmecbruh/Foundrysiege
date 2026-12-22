# Conveyor lift
In the game: the rails, foot, hopper, port head, chain wheels and blade carriages of the lifts on raised ports (js/76-lift-data.js, js/77-lift.js, tx/lift_*). The blades themselves are the belt's own, cut out of the belt model when the game loads.
Shapes: `scripts/lift.py`, in decimetres inside a 1 m lane (y = away from the machine).
Bake (Blender 5.3): `blender -b --factory-startup --python zt.py -- designs=lift.py extra=lift_bake.py views=no res=2048`, then run `lift_pack.py` in Blender's Python and save out/*.rgb as `tx/lift_c/n/m.jpg` (m at 1024).
