"""python3 pack.py enemy_deaths.json enemy_deaths.bin ../../js/65-enemy-death-data.js : wraps Blender's export for the game."""
import sys, base64; h, b, o = sys.argv[1:4]
open(o, 'w').write('// ---------- how the enemies die: baked bone frames, puddles and droplets from Blender (models/enemy_fx/death.py, packed by pack.py) ----------\nconst FXD_HEAD='+open(h).read().strip()+';\nconst FXD_BIN=Uint8Array.from(atob("'+base64.b64encode(open(b, 'rb').read()).decode()+'"),c=>c.charCodeAt(0));\n')
