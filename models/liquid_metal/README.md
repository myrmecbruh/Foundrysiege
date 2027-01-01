Liquid metal (v1.96): `lm.py` (Blender) makes the heap and renders its picture, `make_lm.ps1` finishes the picture in Photoshop (`lm_icon.jsx`), Blender then saved it as `tx/lm.webp` (64 px). The mesh is packed into `js/87-liquid-data.js`. Layered PSD on Gladiator, foundry-siege-models/liquid_metal.

Upward drips (v3.63, option C is in the game): `drip/drip.py` (Blender, `python3 drip.py a /tmp/drip`) makes each loop, `drip/film.js` films them in the game. `drip/pack.py` packs the picked one into `js/87-drip-data.js`.
