# Foundry Siege

Browser factory/defence game (WebGL, plain JS, no build step). Open `index.html` from any static web server.

- `index.html`, `style.css`, `js/`, `tx/`, `land.webp` — the game (v1.34, same as the live artifact).
- `dev/` — dev notes (`dev/NOTES.md`, read first) and test scripts.
- `snd/` — game sounds (finished mixes). They contain licensed recordings (Sonniss GDC 2026 bundle): fine inside this game, not to be reused or shared as sound files, and not for AI training.
- `models/modules/` — battletech player modules: game GLBs (`glb/`), PBR textures (`textures/`: color, normal, ORM, glow), Blender sources.
- `models/enemies/` — Stalker, Wraith, Colossus, Fabricator game GLBs + Blender source.
- `models/hq/` — dropship HQ Blender files (`hq_game.blend` is the game version).
- `models/minerals/` — how the ores and stone are made: `bake_minerals.py` (Blender), then `paint_minerals.py` and `paint_detail.py` (Python with numpy and Pillow), and the round 3 design scene.
- `models/backpack/` — the 3D backpack (Tab / I in game): Blender scripts and pictures.
- `models/zapper/` — the Halo zapper: Blender scripts (`halo2.py` shapes and poses, `bake.py`, `pack.py`) and a picture of the poses.
