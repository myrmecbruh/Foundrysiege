# Pop-up modules (options, not in the game yet)
Three ways to rise out of the frame for each module that needs open sky. Page to choose on: artifact "Pop-up module options".
- `scripts/kit.py` reads the game's meshes from js/, splits them into loose pieces and models new steel with bpy. `scripts/machine.py` holds the heavy lifting gear: solid shoes on the posts, thick beams, struts, helixes, hoses. `scripts/designs.py` holds the 24 options and how they move. `scripts/build.py OUT [module]` checks and writes them (pip package bpy, 5 s). `scripts/steel_tile.py OUT/tx` makes the steel of the new parts. `page/index.html` is the viewer; its other pictures are tx/ shrunk to 1024.
- build.py fails an option if anything passes the frame's side at any moment of the loop, stands above the frame while tucked away, or touches the frame on its way out. Rule: a turret stays within 1 m of its axis.
- build.py also follows contact from part to part, starting at the frame, at seven moments: a part that hangs in the air fails (the flying drone and the radar's hidden mast are let off). Mechanisms rule from the user: every base attaches to the frame's rods, and lifts are dense, real machinery.
- User's rules for lifts (Dec 27): thick, sturdy, mostly closed, ambiguous, little colour, believably complex but heavy, and no lift shared between modules. Whole modules now have 1,300 to 7,900 triangles (drone left out), with 2 to 7 kinds of moving lift part; the second round (git history) had 11,000 to 29,000.
- A hose is 5 or 8 short links here; in the game make it one mesh bent in the vertex shader.
- Frames longer than one tile lose the crossbeam at the top over the module.
- Drafts: new parts have no baked textures. After the picks: bake in Blender, finish in Photoshop.
- Flamethrower: the jet starts at FLT.mz (js/97-flame-jet.js), set it to the new mouth; the lance must tilt from 40 degrees down to 45 up.
