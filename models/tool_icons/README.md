# Toolbar pictures (v2.44)
Rendered from the game's own models (belt, pipe, frame, wall, router, junction, Zapper); rotate, flip, blueprint and disassemble are modelled in tools.py.
1. `blender -b battletech_textured.blend -P tools.py -- MODELS_DIR OUT_DIR [name,name]` -> OUT_DIR/raw/*.png
2. `zapper_icon.py` as `zapper/scripts/icon.py`: `blender -b --factory-startup --python zt.py -- designs=halo2.py extra=icon.py`
3. `tools.jsx` in Photoshop -> out/tools.psd and out/tools.png, saved as `tx/tools.webp` (quality 90)
Cell order: TBI in js/98-tool-icons.js. On the PC: foundry-siege-models/tool_icons.
