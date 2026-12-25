# Belt motor and the light on driven belts
In the game: js/98-beltmotor-data.js, js/98-beltmotor.js, tx/bmot_*. Shapes come from models/options/scripts/opt_drive.py (drive_B) and opt_lamp.py (lamp_B); `scripts/beltmotor.py` cuts them into body, drum, cogs, chain, lamp.
1. In scripts: `blender -b --factory-startup --python zt.py -- designs=beltmotor.py extra=bmot_bake.py views=no res=2048` (3 minutes on 4 processor cores), then `python bmot_pack.py -- layers`
2. Photoshop on the PC: `make_bmot.ps1` runs `bmot_ps.jsx` on ps/in_*.png, writes ps/out_c.png and ps/out_r.png; the layered bmot.psd stays on the PC in foundry-siege-models/beltmotor/ps
3. `python bmot_pack.py -- game` writes out/bmot_c/n/m.jpg (to tx/) and out/98-beltmotor-data.js (to js/)
