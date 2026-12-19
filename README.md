# Foundry Siege

Browser factory/defence game (WebGL, plain JS, no build step). Open `index.html` from any static web server.

- `index.html`, `style.css`, `js/`, `tx/`, `land.webp` — the game (v1.26, same as the live artifact).
- `dev/` — dev notes (`dev/NOTES.md`, read first) and test scripts.
- `models/modules/` — battletech player modules: game GLBs (`glb/`), PBR textures (`textures/`: color, normal, ORM, glow), Blender sources.
- `models/enemies/` — Stalker, Wraith, Colossus, Fabricator game GLBs + Blender source.
- `models/hq/` — dropship HQ Blender files (`hq_game.blend` is the game version).
- `models/zapper/` — the Halo zapper: Blender scripts (`halo2.py` shapes and poses, `bake.py`, `pack.py`) and a picture of the poses.
