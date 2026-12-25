# Structures (floor, wall, ramp, roof)
Three looks for the model picker (pics31.json, keys stset, stfloor, stwall, stramp, stroof). Not in the game until a look is picked. All shapes are [slop].
Sizes: a piece covers 2 x 2 tiles (4 x 4 m), a storey is 5 m (4 m wall + 1 m floor with its edge girder), a ramp climbs one storey over 10 m, a roof climbs 2 m.
Pictures: in scripts/, `python zt.py -- extra=look.py views=st designs=pieces.py out=/folder [only=setA,...] [part=0 parts=4]` (pip package bpy). Drafts: not unwrapped, not baked.
