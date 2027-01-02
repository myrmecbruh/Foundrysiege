# Power connectors on the four roof corners of the Anvil
The user picked A, the insulator post, "but only extends up when connected, otherwise retracts inside" (Jan 1): look `P` in `scripts/hqplug.py` (base, post; its cap plugs the hole, the user wanted no lids). A, B and C are the three looks it was picked from.
- Pictures: from `models/bottles/scripts`, `python3 zt.py -- designs=../../hqplug/scripts/hqplug.py extra=../../hqplug/scripts/hqplug_look.py looks=P t=0.55 views=close,eye px=940 spp=20 out=/tmp/look` (pip package bpy; t 0 = down, 1 = up). `scripts/anvil_live.py` rebuilds the Anvil as the game draws it.
- For the game: `scripts/run_all.py` on the PC (bake in Blender, pack, finish in Photoshop) writes tx/hqplug_*.jpg and js/83-hqplug-data.js. Drawn by js/83-hqplug.js.
