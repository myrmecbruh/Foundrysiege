Liquid metal (v1.96): `lm.py` (Blender) makes the heap and renders its picture, `make_lm.ps1` finishes the picture in Photoshop (`lm_icon.jsx`), Blender then saved it as `tx/lm.webp` (64 px). The mesh is packed into `js/87-liquid-data.js`. Layered PSD on Gladiator, foundry-siege-models/liquid_metal.

Upward drips (Jan 1, options, not in the game yet): `drip/drip.py` (Blender, `python3 drip.py a /tmp/drip`) makes each loop, `drip/film.js` films them in the game. Only the picked one gets packed for the game.
