# Conveyor lift
In the game: the rails, foot, hopper, port head, chain wheels and blade carriages of the lifts on raised ports (js/76-lift-data.js, js/77-lift.js, tx/lift_*). The blades themselves are the belt's own, cut out of the belt model when the game loads.
Shapes: `scripts/lift.py`, in decimetres inside a 1 m lane (y = away from the machine).
Bake (Blender 5.3): `blender -b --factory-startup --python zt.py -- designs=lift.py extra=lift_bake.py views=no res=2048`, then `--python lift_pack.py -- layers`.
Photoshop: `make_lift.ps1` runs `lift_ps.jsx` (grime in the corners, oil film, burnished edges, matching roughness) and keeps the layered `lift/ps/lift.psd` (66 MB, only on the PC: foundry-siege-models/lift).
Then `--python lift_pack.py -- game` writes tx/lift_c/n/m.jpg and js/76-lift-data.js.
