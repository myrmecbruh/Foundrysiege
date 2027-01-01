Twelve looks for the dropship (A to L) on the page "Foundry Siege model picker", key `dship`, pics29.json. Nothing here is in the game yet.
kit.py: the scene (hq_ship.blend with the game's bay and intakes from hq_game.blend) and the shapes. ships.py: one function per ship.
python3 ships.py /out AB front,back 40 960   (pip package bpy; about a minute per picture on four cores, no graphics card needed)
Every hull is cut free of the bay, both side doors and the six intakes (Ship.carve), so the walkable bay and the belts fit as they are. "CUT FAILED" means a cut left a stray block: change that solid's bevel a little.
Drafts to choose from: 50,000 to 113,000 triangles, not unwrapped or baked. After the pick: thin out, unwrap, bake, pack like the present hull, and update HQB (solid parts), the gun places and SHP.pods (engine fire) in js/38-hq.js and js/99-ship.js.

## The Hammer and the Anvil

`anvil.py` holds three pairs (A gunship, B shell, C old brass), made after three pictures the user sent.
The Hammer is the dropship, the Anvil the pod with the workbench that it sets down. The Anvil keeps the
bay, side doors, six intakes and two guns of today's HQ, and slots into the gap in the middle of the Hammer.

    python3 anvil.py <out> <letters> ground,tail,fly,bare <samples> <width>

`ground`/`tail` show the Anvil from the front and from above, `fly` the Hammer carrying it, `bare` the
Hammer alone. On the picker they are `hammer` and `anvil` (pics32.json). None is in the game yet.

### Second round

`round2.py` holds the answer to the user's notes ("Variations of option C. Keep mostly grey. Make sure parts
are connected and airtight" and "Lightweight"): Hammers A (closest to C), B (bulldog), C (lookout) and Anvils
A (tube frame), B (corrugated sheet), C (air tent). All Anvils share end faces and roof, so any fits any Hammer.
On the picker: `hammer2`, `anvil2` (pics35.json).

    python3 round2.py <out> <letters> ground,tail,fly,bare <samples> <width>
    python3 round2.py check A B AC ...    # AC = Hammer A with Anvil C; JOINED: parts that touch nothing; SEALED: rays that get out of the shut Anvil

### Landing gear (Jan 1)

`gear.py` holds three looks for thicker skids with hydraulic legs that fold away: A two long runners, B four fat
shoes folding into belly wells, C four outrigger legs with knees. The last number is how far down it is (1 down, 0 folded).

    python3 gear.py <out> ABC low,corner 14 800 1        # on the ground
    python3 gear.py <out> ABC flyg 12 800 0,0.5          # in the air
