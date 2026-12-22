# Workbench, storage bay and machine screens (v1.74)
Made in Blender 5.3 (headless), screen pictures put together in Photoshop. Uses the zapper kit `zt.py`, `items.py` and `set3.blend` (see models/belt_items and models/minerals).
1. `fab.py` builds the pieces, `shots.py` renders stills.
2. `fab_bake.py` bakes, `fab_pack.py` writes meshes and raw pictures to `out/`.
3. `icons.py` and `ores.py` render the item pictures, `screens.jsx` (Photoshop) lays them out on one sheet, 4 x 4.
4. `node fab_game.mjs <out> <game folder>` puts the meshes into js/69-fab-data.js, 31-textured-data.js, 59-wreck-data.js and 37-hq-data.js.
