# Solar panel, wind turbine, drone access port; pump and water jacket in new slots
Shapes picked by the user on the Module shape editor (Jan 1, 2027). Looks wait for the user's pick on the model picker (keys solar, wind, access, pump2, jacket2); nothing here is in the game yet.
- `scripts/looks.py`: three looks each, every one shut (t 0) and open (t 1), and the refitted pump and jacket. Drafts: not unwrapped, moving parts not split off.
- `scripts/looks2.py`: second round after the user's notes: solar flowers SD, SE, SF and jacket JB (keys solar2, jacket3). Picked: wind C, access C, pump2.
- `scripts/looks3.py`: third round: solar SG (3 petals) and SH (6 petals), key solar3. Jacket JB picked.
- `scripts/look.py`: pictures in a frame, alone and shut; says OUTSIDE when a look leaves its slots (`check=1` only checks). `python zt.py -- designs=looks.py extra=look.py out=/folder only=SA,SB` with the pip package bpy.
- `scripts/pack.py`: pictures to the picker's JSON.

## Solar motion (round 3)
`scripts/rig.py` holds SG and SH split into moving parts, with `pose(k, rise, fold, tx, ty)`. `scripts/rig_film.py` renders
the frames (`check=1` measures every vertex through the motion), `scripts/film_join.py FRAMES OUTDIR` joins them into mp4:
`python3 zt.py -- designs=rig.py extra=rig_film.py only=SG part=0 parts=2 out=/tmp/film`
