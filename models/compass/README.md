# Compass dial (v1.71)
- `scripts/compass.py` – builds the dial and marker glyphs in Blender and renders it from above: `blender -b --factory-startup -P compass.py -- <out dir>`
- `scripts/compass_ps.jsx` – Photoshop finish (soft glow, saves compass.jpg); replace `@DIR@` with the out dir and run it with DoJavaScriptFile.
- `compass.jpg` goes to `tx/`. Drawn in perspective by `js/65-compass.js`.
