# Flamethrower (v2.27)
Three looks, battletech style. A: two resin tanks with a lance (in the game). B: low dome, slot mouth, drum at the back. C: caged resin bulb, three nozzles.
- `scripts/flame.py` the designs, `flame_look.py` the pictures for the picker, `flame_bake.py` and `flame_pack.py` the game files, `flame.jsx` the Photoshop pass, `run_all.py` runs all of it on the PC (Blender 5.3), `sounds.py` the sounds.
- To change the look: set the design in `flame_bake.py`, run, copy `97-flame-data.js` to js/ and `flame_*.jpg` to tx/, redraw tx/icons.webp with dev/icons.mjs.
- `jet/` the burning liquid (v2.94): `fuel.py` (Blender) makes the stream, drops and puddle, `make_fuel.ps1` runs `fuel.jsx` in Photoshop. Then join `fuel_f.png` + `fuel_a.png` (as alpha) into tx/fx_fuel.webp, and the same for pool into tx/fx_fuelpool.webp. Red = heat, green = wet shine, blue = thickness.
