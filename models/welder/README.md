# Welder and Mender (v3.08)
Shapes from the user's Module shape editor, looks from the model picker (Dec 28): Welder C, Mender A, "remember color coding" (Welder Logistics green, Mender Defence red).
- `scripts/weld.py`: the six looks of the picker. Stills: `python zt.py -- designs=weld.py extra=weld_look.py out=/folder`.
- `scripts/weld_game.py`: the two picked ones with fewer sides: W0 body, W1 turning head, M0 foot and mast, M1 cap with arms. Same look script; it also says when something leaves its slots.
- Bake: `python zt.py -- designs=weld_game.py extra=weld_bake.py bake=1 dev=CPU res=2048 views=x ang=75 mar=.001` (3 minutes on 4 cores), then `python weld_pack.py`: out/c, n, m.png and 99-welder-data.js (to js/).
- Photoshop: copy out/ and scripts/ to Gladiator, run make_weld.ps1: out/welder_c, _n, _m.jpg (to tx/). Both share one set of pictures.
- Then redraw tx/icons.webp with dev/icons.mjs.

## Mender and Small Battery in one block (v3.09)
`scripts/small_game.py`: E0 foot and mast, E1 cap with arms, Q0 battery. Same steps with other names: bake with designs=small_game.py, res=1024, mar=.0015 (to bake_small/), `python weld_pack.py small` (out_small/, 99-small-data.js), make_small.ps1 (tx/small_*). M0 and M1 in weld_game.py are the two-slot Mender of v3.08, no longer in the game.
