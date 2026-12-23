# Fullscreen map pictures (v1.96)
- `map_assets.py` renders in Blender: the seamless fog bank, the player arrow, and the HQ and enemies from straight above (models/hq/hq_ship.blend, models/enemies/enemies_v2.blend). Usage at the top of the file.
- `map_ps.ps1` runs `map_ps.jsx` in Photoshop on the renders in its own folder: tones the fog (map_fog.jpg) and puts the marks side by side with a dark halo (map_marks.png, layers in map_marks.psd).
- `map_fog.jpg` and `map_marks.png` go to `tx/`. Drawn by `js/87-map.js`. The renders and the PSD are on Gladiator, foundry-siege-models/map.
