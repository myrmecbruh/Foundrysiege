# Surface maps (v3.04)

Normal and shine pictures for what had none, and deeper normals for 13 steel sets that were too faint to see.

1. `scripts/maps.py` in Blender: scorch, stain, dust, kick, smoke (relief from their own pictures plus noise) and the glass of the machine screens (procedural smears, grease, dust, hairline scratches). Red + green = normal, blue = shine (screens: roughness).
2. `scripts/steel.py` in Blender, needs the raw bakes on the PC: the bakes tilt only 0.15 to 0.6 degrees on average, too little to see, so faint slopes become 4 to 12 times as steep, steep ones stay, roughness unchanged. After a new bake of one of these sets, run it again (it reads the raw bake, so it never adds up).
3. `scripts/make_maps.ps1`: Photoshop, then copies to `tx/`.

Read by js/64-zap-hits.js (`ZH.nt`), js/58-wrecks.js (`smoke_n`) and the screen part of js/32-textured.js. The glow effects and shadow blobs need no maps.
