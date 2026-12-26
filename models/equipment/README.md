# Player equipment

Three looks per piece for the picker page. Not in the game yet. Names and effects are Claude's suggestions.

- Spotter (camera drone on a cable, opens the overhead build view): `scripts/spotter.py`, picker key `spotter`, pics36.json. **Picked: B, the Lantern.**
- Drill head, Stride drive, Prospector, Shield plates, Lift pack: `scripts/gear.py`, picker keys `eqdrill`, `eqstride`, `eqprosp`, `eqshield`, `eqlift`, pics38.json. Waiting for picks.

      sh models/equipment/scripts/spot.sh 640 40 A B C      (pip package bpy; about 80 s on four cores)
      sh models/equipment/scripts/gear.sh 640 40 [drill stride prosp shield lift]      (about 13 min for all; 360 10 for a quick look, 80 s)

Pictures land in models/drone/look (not in git). Drafts: 4,000 to 42,000 triangles, not unwrapped or baked. The coils and the Petals' plates need fewer sides before baking.
