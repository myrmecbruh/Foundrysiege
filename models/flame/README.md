# Flamethrower (v2.23)
Three looks, battletech style. A: two resin tanks with a lance (in the game). B: low dome, slot mouth, drum at the back. C: caged resin bulb, three nozzles.
- `scripts/flame.py` the designs, `flame_look.py` the pictures for the picker, `flame_bake.py` and `flame_pack.py` the game files, `flame.jsx` the Photoshop pass, `run_all.py` runs all of it on the PC (Blender 5.3), `sounds.py` the sounds.
- To change the look: set the design in `flame_bake.py`, run, copy `97-flame-data.js` to js/ and `flame_*.jpg` to tx/, redraw tx/icons.webp with dev/icons.mjs.
