# Module pole
A 1 x 1 m mast for one single-block module, slot 4 to 5 m up (user's ask, Dec 30). Look: A armoured pedestal, "but twice as tall, retain girth" (user, Jan 1) = poleT in pole.py. The three first looks, 2 m tall, are still there as poleA, B, C.
Pictures: in scripts/, `python zt.py -- designs=pole.py extra=pole_look.py views=st only=poleT view=pair out=/folder` (pip package bpy; view=pair or row, 25 s each).
For the game: `SHAPES` in pole.py = the picked look. On the PC scripts/run_all.ps1 -Blender "path" bakes it, finishes the pictures in Photoshop and packs them into out/: pole_c/n/m.jpg go to tx/, 99-pole-data.js to js/. Then redraw tx/icons.webp with dev/icons.mjs. Code: js/99-pole.js, test dev/pole-test.js.
