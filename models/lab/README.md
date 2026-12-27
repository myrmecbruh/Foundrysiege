# The Lab
- Final model: `zt.py -- designs=lab_game.py` (run in scripts/). The user's pick of Dec 27: B's microscope arm, A's coil column and sled, a longer tunnel that is part of the box. `lab.py`, `lab2.py`: the two rounds of looks before it; `lab2.py` also checks that nothing leaves the slots.
- Bake: `python zt.py -- designs=lab_game.py extra=lab_bake.py bake=1 dev=CPU res=2048 views=x ang=75 mar=.001` (4 minutes on 4 cores), then `python lab_pack.py`: out/c.png, n.png, m.png and 99-lab-data.js.
- Photoshop: `make_lab.ps1` runs `lab.jsx` on the PC (Z:\\Claude_playground\\foundry-siege-models\\lab) and writes out/lab_c.jpg, lab_n.jpg, lab_m.jpg, saved a little smaller as tx/lab_*.jpg.
