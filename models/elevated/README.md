# Elevated belts
In the game: girder under a raised belt, hinge where the slope changes, and the support (head, mast sections, foot): js/97-elevated-data.js, js/97-elevated.js, tx/elev_*.
Shapes: `scripts/elev.py`, three looks (`look=A|B|C`): A twin-post trestle (in the game), B heavy pylon, C three-legged lattice.
Bake (Blender 5.3): `blender -b --factory-startup --python zt.py -- designs=elev.py extra=elev_bake.py views=no look=A res=2048`, then `--python elev_pack.py -- layers`.
Photoshop: `make_elev.ps1` runs `elev_ps.jsx` (grime, oil, burnished edges, matching roughness), writes ps/out_c.png and ps/out_r.png and keeps the layered file.
Then `--python elev_pack.py -- game` writes out/elev_c/n/m.jpg (to tx/) and out/97-elevated-data.js (to js/).
State: look A is finished (2048, Photoshop). B and C exist only as 1024 drafts for the picker. The layered elev.psd is only on the PC, in foundry-siege-models/elevated/ps.
