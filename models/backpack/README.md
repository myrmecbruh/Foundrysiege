# Backpack (v1.44)
Made with the zapper's Blender kit (`models/zapper/scripts/zt.py`, copied next to these scripts on the PC).
- `bp.py` – shapes and rig: body, 5x4 bay rack, two side-hinged doors, two pistons. Pack space in decimetres, x away from the player.
- `bp_still.py` – stills: `blender -b --factory-startup --python zt.py -- designs=bp.py extra=bp_still.py m=closed,open views=st,bk,fp check=1`
- `bp_bake.py` – bake: `... designs=bp.py extra=bp_bake.py res=2048 views=st` (writes ../bake)
- `bp_pack.py` – run in Blender's Python: writes c/n/m .rgb + 46-pack-data.js to ../out; the jpgs (tx/pack_*.jpg) are made from the .rgb files with Pillow (c, n 2048; m 1024; quality 87).
The game rig in js/47-backpack.js mirrors bp.py's numbers.
