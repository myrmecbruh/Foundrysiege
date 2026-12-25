# Foundation under frames on bare ground
Three draft looks for the page "Foundry Siege model picker", key `found`, pics30.json.
scripts/found.py holds the shapes: pad (one 2 m tile), lip (1 m of edge), cnr (outer corner). They go on the frame's own grid, so any footprint works. A lip is left out where a belt, port or machine is next door.
Pictures: `python zt.py -- designs=found.py extra=found_look.py views=st only=foundA view=front out=/folder` (pip package bpy; view=front or back; about a minute each on four cores).
In the game: js/68-foundation.js. onBare(b) there decides which frames get one: not raised over ore (b.up), not on a player-built floor.

Picked: A (Dec 25). `SHAPES` in found.py = the pieces in the game. scripts/run_all.ps1 on the PC bakes them (found_bake.py), finishes the pictures in Photoshop (found_ps.jsx) and packs them (found_pack.py) into out/: found_c/n/m.jpg go to tx/, 67-foundation-data.js to js/.
