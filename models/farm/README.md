# Farming: grow bed, three crops, three seeds
Made in Blender 5.3 and Photoshop. In foundry-siege-models/farm on the PC:
1. scripts/run_all.py (in Blender's Python): icon stills, bake, pack, Photoshop (make_farm.ps1 runs farm.jsx). It also needs bottles/scripts/bottles.py and pipes/scripts/fluid.py beside the farm folder.
2. In the repo: `python3 models/farm/scripts/finish_farm.py <the out folder> .`, then redraw tx/icons.webp with dev/icons.mjs if the bed changed.

farm.py holds the models; with all=1 also the B and C looks that wait on the model picker.
