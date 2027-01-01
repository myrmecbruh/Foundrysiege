# The DO NOT TOUCH button
Picked (user, Jan 1): D, on the ceiling: console B, cage A, no pedestal; its picture comes from `dnt_ceiling.py` (looks=D view=near,bay).
Final art, on the PC: dnt_bake.py, dnt_pack.py, make_dnt.ps1, then copy out/dnt_*.jpg to tx/ (commands in the files).
First round: three looks (A barred cage, B crossed bars, C armoured bud) in `scripts/dnt.py`; pictures: from `models/bottles/scripts`,
`python3 zt.py -- designs=../../dnt/scripts/dnt.py extra=../../dnt/scripts/dnt_look.py looks=A t=0,1 px=620 spp=24 out=/tmp/look` (pip package bpy, no graphics card needed).
Game code: js/99-dnt.js (DNT_P, the pieces, comes from js/99-dnt-data.js).
