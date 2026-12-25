# Radar
Three looks, battletech style, for the model picker (`radar`, pics34.json). A: a bowed grille with its horn in front. B: a slab with six-sided eyes on both faces. C: a square ear trumpet on a drum.
- `scripts/radar.py` the designs (0 = bed, 1 = the head that turns), `radar_look.py` the pictures: `python zt.py -- designs=radar.py extra=radar_look.py views=x cpu=1 out=/folder` (pip package bpy, 45 s).
- In the game: B, the slab of eyes [gospel, picked Dec 25]. `scripts/run_all.py` on the PC (Blender 5.3, Photoshop) bakes, packs and finishes it in a minute: 99-radar-data.js to js/, radar_*.jpg to tx/. It needs gases, bottles and pipes beside it. Another look: `pick` in radar_bake.py. Then redraw tx/icons.webp with dev/icons.mjs.
