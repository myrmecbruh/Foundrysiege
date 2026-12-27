# How other players look in co-op

Three looks for the picker page (key `mate`, pics48.json), waiting for the user's pick. Not in the game.

- A, the Carapace; B, the Diver; C, the Wanderer. All [slop]. [gospel]: the player's anatomy stays ambiguous, so no head, face, legs or hands. A dome with a slot and an eye on a stalk was thrown out: it looked like a Dalek.
- `mate` is the player's own colour (NT_C in js/99-net.js).

      PY=<python with bpy> sh models/mates/scripts/mates.sh 640 64 [A B C]

Drafts of 57,000 (A), 37,000 (B) and 139,000 triangles (C): the picked one needs a light mesh, unwrapping, a bake and a pass in Photoshop. Pictures land in models/drone/look (not in git).
