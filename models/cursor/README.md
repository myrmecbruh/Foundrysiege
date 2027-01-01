# Mouse cursor

Picked (user, Jan 1): "A but as a hologram", always blue; in the game since v3.56.

1. `python3 holo.py OUT 640` (bpy 5.3) renders H (at rest) and Hd (dragging); crop (30,30,650,650) gives H.png, Hd.png here. `cursor.py` holds the three first looks A, B, C and the shared shapes.
2. `make_cursor.ps1` on the PC runs cursor.jsx in Photoshop (glow, dark halo) and writes cur32/64.png and curd32/64.png, which go to tx/.
