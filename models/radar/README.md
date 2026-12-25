# Radar
Three looks, battletech style, for the model picker (`radar`, pics34.json). A: a bowed grille with its horn in front. B: a slab with six-sided eyes on both faces. C: a square ear trumpet on a drum.
- `scripts/radar.py` the designs (0 = bed, 1 = the head that turns), `radar_look.py` the pictures: `python zt.py -- designs=radar.py extra=radar_look.py views=x cpu=1 out=/folder` (pip package bpy, 45 s).
- After the pick: bake it on the PC as models/flame does (bake, pack, Photoshop), giving js/99-radar-data.js (RADM, RADB64) and tx/radar_*, add the script tag before js/99-radar.js and raise NS, redraw tx/icons.webp with dev/icons.mjs.
