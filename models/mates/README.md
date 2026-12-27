# How other players look in co-op

The twelve wanderers below are in the game since v3.04 (js/99-wander.js). First came three looks for the picker page (key `mate`, pics48.json): C led to the twelve, A and B are out.

- A, the Carapace; B, the Diver; C, the Wanderer. All [slop]. [gospel]: the player's anatomy stays ambiguous, so no head, face, legs or hands. A dome with a slot and an eye on a stalk was thrown out: it looked like a Dalek.
- `mate` is the player's own colour (NT_C in js/99-net.js).

      PY=<python with bpy> sh models/mates/scripts/mates.sh 640 48 [A B ...]      (SRC=mates.py for the first three)

Drafts of 57,000 (A), 37,000 (B) and 139,000 triangles (C): the picked one needs a light mesh, unwrapping, a bake and a pass in Photoshop. Pictures land in models/drone/look (not in git).

## The twelve wanderers

[gospel] the user, on the picker (Dec 27): "Make 12 variations like C: cloaked wanderers. Players can choose their look." So A and B above are out. The twelve [slop] designs are in `scripts/wanderers.py`, picker key `wander`, pics49.json:
A Lamplighter, B Drover, C Keeper, D Ragpicker, E Stormcoat, F Warden, G Tinker, H Hermit, I Parasol, J Signaller, K Thicket, L Wound One.
No peaked robes: the first Hermit had one and it read badly. 85,000 to 160,000 triangles each as drafts.

## The twelve in the game
`wander_game.py` builds lighter versions (body 9000 triangles, arm 1600, far 1800), `wander_bake.py` bakes them, `wander_pack.py` writes the game's data file and plain pictures, `wander.jsx` (Photoshop) makes the game's JPGs, `wander_shade.py` with `enemy_fx/fx_shadow.jsx` the shadow. `run_wander.py ABC` does all of it on the PC, two at a time, about a minute a look.
It needs these beside each other as in the repo: mates, drone, equipment, bottles, pipes (their scripts folders); and in mates/scripts also copies of zt.py, fx_lib.jsx and fx_shadow.jsx. On the PC: Z:\Claude_playground\foundry-siege-models\mates\src.
Then copy out_X/99-wander-x-data.js to js/ and out_X/wanderx_*.jpg to tx/. If an arm's root moves, change WD_AT in js/99-wander.js. The portraits of the chooser are stills of mates.sh (640 px, front).

