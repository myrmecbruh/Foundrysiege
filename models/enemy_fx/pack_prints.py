"""python3 pack_prints.py <repo>: one 1024 picture, four places: 0 light foot, 1 heavy foot, 2 trail, 3 the four track strips (tyre, tread, two of a hem). Each is finished in Photoshop (fx_print.jsx, make_enemy_fx.ps1, make_prints2.ps1, make_prints3.ps1).
Red + green = normal, blue = hollow shading, transparency = mask."""
import sys, numpy as np; from PIL import Image
repo = sys.argv[1]; out = np.zeros((1024, 1024, 4), np.uint8)
for i, k in enumerate(('stalker', 'heavy', 'drag', 'strips')):
    y, x = divmod(i, 2); out[y*512:y*512+512, x*512:x*512+512] = np.asarray(Image.open(f'{repo}/models/enemy_fx/fx_print_{k}.png').convert('RGBA'))
out[out[..., 3] == 0] = (128, 128, 255, 0) # flat ground where nothing shows, so no edge bleeds in from afar
Image.fromarray(out, 'RGBA').save(repo+'/tx/fx_prints.webp', quality=90, alpha_quality=95, exact=True, method=6)
