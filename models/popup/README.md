# Modules that rise out of their frame (in the game since v2.97)
Three ways to rise out of the frame for each module that needs open sky. Page to choose on: artifact "Pop-up module options".
- `scripts/kit.py` reads the game's meshes from js/, splits them into loose pieces and models new steel with bpy. `scripts/machine.py` holds the heavy lifting gear: solid shoes on the posts, thick beams, struts, helixes, hoses. `scripts/designs.py` holds the 24 options and how they move. `scripts/build.py OUT [module]` checks and writes them (pip package bpy, 5 s). `scripts/steel_tile.py OUT/tx` makes the steel of the new parts. `page/index.html` is the viewer; its other pictures are tx/ shrunk to 1024.
- build.py fails an option if anything passes the frame's side at any moment of the loop, stands above the frame while tucked away, or touches the frame on its way out. Rule: a turret stays within 1 m of its axis.
- build.py also follows contact from part to part, starting at the frame, at seven moments: a part that hangs in the air fails (the flying drone and the radar's hidden mast are let off). Mechanisms rule from the user: every base attaches to the frame's rods, and lifts are dense, real machinery.
- User's rules for lifts (Dec 27): thick, sturdy, mostly closed, ambiguous, little colour, believably complex but heavy, and no lift shared between modules. Whole modules now have 1,300 to 7,900 triangles (drone left out), with 2 to 7 kinds of moving lift part; the second round (git history) had 11,000 to 29,000.
- Frames longer than one tile lose the crossbeam at the top over the module.
- Flamethrower: the jet starts at FLT.mz (js/97-flame.js), in the module's own space with the turret tucked in; the lance tilts from 40 degrees down to 45 up.

## From the picked designs to the game
1. `python scripts/build.py OUT` checks everything, also that each pick (`PICK`) fills only the slots its module takes.
2. `python scripts/export.py FOLDER` joins parts that move together, drops hidden faces and writes steel.npz, art.npz, nodes.json (copies are kept here).
3. On the PC, in Blender: `scripts/steel_bake.py FOLDER` (a few minutes), then with plain Python `scripts/steel_paint.py FOLDER`, then `scripts/make_steel.ps1` next to steel.jsx in FOLDER: Photoshop writes out/popup_c, _n, _m.jpg. Copy those to tx/.
4. `python scripts/game.py FOLDER` (with bake/uv.npz) writes js/99-popup-data.js. Then `node dev/popup-test.js . PREFIX` and dev/icons.mjs.
