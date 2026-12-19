# Foundry Siege

Browser factory/defence game (WebGL, plain JS, no build step). Open `index.html` from any static web server.

- `index.html`, `style.css`, `js/`, `tx/`, `land.webp` — the game (v1.27).
- `dev/` — dev notes (`dev/NOTES.md`, read first) and test scripts.
- `models/modules/` — battletech player modules: game GLBs (`glb/`), PBR textures (`textures/`: color, normal, ORM, glow), Blender sources.
- `models/enemies/` — Stalker, Wraith, Colossus, Fabricator game GLBs + Blender source.
- `models/hq/` — dropship HQ Blender files (`hq_game.blend` is the game version).
- `models/minerals/` — Blender scripts that build the ore and rock meshes, and the round 3 design scene.
- `models/zapper/` — the Halo zapper: Blender scripts (`halo2.py` shapes and poses, `bake.py`, `pack.py`) and a picture of the poses.
