# The tricone bit of the Drill head
Picked by the user (Jan 1): look C, slim open arms, with the round studs of B = look `D` in tricone.py. Only the bit is new, the drill's housing stays.
- `scripts/tricone.py` models all looks, `scripts/tricone_look.py` checks and renders. From models/options/scripts, with the pip package bpy: `python zt.py -- designs=../../tricone/scripts/tricone.py extra=../../tricone/scripts/tricone_look.py views= m= out=/folder do=check,mod,frame,close,roll k=D [hi=1 rounder studs for pictures]`.
- `check` rolls the cones and counts faces that touch: cone/cone must be 0. cone/body is never 0, the journal stands in the cone. Reach at most 5.6 dm, the hole in the stilts' hatch is 6.5.

## Into the game
1. Bake, same folder: `zt.py -- designs=../../tricone/scripts/tricone.py extra=../../tricone/scripts/tricone_bake.py bake=1 out=../tricone/bake views= m= res=2048` (add dev=CPU without an Nvidia card).
2. `python tricone_pack.py` (numpy) writes js/68-tricone-data.js and out/c, n, m.png.
3. Photoshop: equipment/scripts/bit.jsx with DIR = models/tricone/out and SET = "tricone" writes tricone_c/n/m.jpg there; copy them to tx/.
4. If the cones' place changes, set Z0, H in js/68-tricone.js. `scripts/strip_old.py` took the old screw out of the drill's damaged meshes; again after wreck_pack.py.
