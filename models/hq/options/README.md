Twelve looks for the dropship (A to L) on the page "Foundry Siege model picker", key `dship`, pics29.json. Nothing here is in the game yet.
kit.py: the scene (hq_ship.blend with the game's bay and intakes from hq_game.blend) and the shapes. ships.py: one function per ship.
python3 ships.py /out AB front,back 40 960   (pip package bpy; about a minute per picture on four cores, no graphics card needed)
Every hull is cut free of the bay, both side doors and the six intakes (Ship.carve), so the walkable bay and the belts fit as they are. "CUT FAILED" means a cut left a stray block: change that solid's bevel a little.
Drafts to choose from: 50,000 to 113,000 triangles, not unwrapped or baked. After the pick: thin out, unwrap, bake, pack like the present hull, and update HQB (solid parts), the gun places and SHP.pods (engine fire) in js/38-hq.js and js/99-ship.js.
