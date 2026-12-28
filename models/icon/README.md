# The game's icon
Home Screen and browser tab icon: the furnace mouth with a tentacle of the Tide spiralling out of it.
1. `blender -b -P icon.py -- F 1024 <folder>` renders `F.png` (A to E are the looks that were not picked; B and D need their own .blend).
2. `make_icon.ps1 -Only F` finishes it in Photoshop (`icon.jsx`) as `icon_F.psd` and `icon_F.png`; that is `icon.png` here.
3. `python3 models/icon/icon_sizes.py` from the repo's root writes the sizes in `icon/`.
