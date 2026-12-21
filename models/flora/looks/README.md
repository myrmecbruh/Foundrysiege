# Alien ground plants: six looks to pick from

Same six plants in every picture, left to right: glass needles, tube worms, copper coil moss, ribbon fronds, lantern pods, ash coral. Only the surface changes. Not in the game yet.

| Look | Idea |
|---|---|
| A | Wet glass jelly: see-through and glossy, light pooling inside, tiny bubbles |
| B | Chalk mineral: powdery and matte, faint layers and hairline cracks, no shine |
| C | Oil film: dark beetle-shell bodies whose green, gold and blue slide with the viewing angle |
| D | Lit tips: dark velvet bodies, soft light only at tips, mouths, pods and a few freckles |
| E | Dried hide: wrinkled, split and sun-bleached, thin parts let light through |
| F | Corroded living metal: burnished copper, brass and steel with green and rust crust creeping up from the soil |

Each look has `look_X_lineup.png` (all six side by side, some with smaller plants of the same kind) and `look_X_cluster.png` (a mixed clump).

Triangles per plant (today's game in brackets): needles 45 (24), tube 145 (91), coil 368 (192), ribbon 32 (16), pod 271 (136), coral 346 (210).

Every surface is procedural, with no painted or image textures. Each plant is a single mesh standing on its base point, and keeps the game's root-to-tip value that drives sway and glow.

These are Blender Cycles renders. The game's version will be an approximation, mainly for the see-through parts of A and the reflections in C and F.
