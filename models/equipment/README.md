# Player equipment

Three looks per piece for the picker page. In the game as icons since v2.83 and v2.84; the Drill head also on the Zapper since v2.86 (bit.py). Names and effects are Claude's suggestions.

- Spotter (camera drone on a cable, opens the overhead build view): `scripts/spotter.py`, picker key `spotter`, pics36.json. **Picked: B, the Lantern.**
- Drill head (picked B), Stride drive (B), Prospector (C), Shield plates (C), Lift pack (A): `scripts/gear.py`, picker keys `eqdrill`, `eqstride`, `eqprosp`, `eqshield`, `eqlift`, pics38.json.

      sh models/equipment/scripts/spot.sh 640 40 A B C      (pip package bpy; about 80 s on four cores)
      sh models/equipment/scripts/gear.sh 640 40 [drill stride prosp shield lift]      (about 13 min for all; 360 10 for a quick look, 80 s)

Pictures land in models/drone/look (not in git). Drafts: 4,000 to 42,000 triangles, not unwrapped or baked. The coils and the Petals' plates need fewer sides before baking.

## The Rock bit on the Zapper

    cd models/drone/scripts; python3 zt.py -- designs=../../equipment/scripts/bit.py extra=../../equipment/scripts/bit_bake.py res=1024 dev=CPU views=x
    python3 models/equipment/scripts/bit_pack.py      (js/99-equipment-data.js, out_bit/c n m.png)

Then bit.jsx in Photoshop with `var DIR = '<folder with the png>'` in front, to tx/eqbit_c/n/m.jpg.

## Second set (Dec 27)
Looks: gear2.py, gear3.py, second round gear4.py; `sh scripts/gear2.sh 600 20`. In the game since v3.01: heads.py (Zapper heads, mine, claw) baked with
`cd models/drone/scripts; python3 zt.py -- designs=../../equipment/scripts/heads.py extra=../../equipment/scripts/bit_bake.py out=bake_heads res=1536 views=x dev=CPU` (4 min), then `python3 bit_pack.py heads`, then bit.jsx in Photoshop with `var DIR = '<folder>', SET = 'eqhead'` in front, to tx/eqhead_c/n/m.jpg.
Icons: icons.jsx in Photoshop, on the looks saved as ic_*.png.

## The Decoy and the Glider's wings (v3.04)
band.py, as heads.py above with `designs=.../band.py out=bake_band` (2 min), then `python3 bit_pack.py band`, then bit.jsx with `SET = 'eqband'`, to tx/eqband_c/n/m.jpg. sounds.py writes the Decoy's horn and cymbals into snd/.
