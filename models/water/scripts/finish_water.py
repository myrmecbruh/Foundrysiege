# packs the tiles for the game: python3 finish_water.py <folder with the pictures> <game's tx folder>. Red, green = slope x, z; blue = height; alpha = foam / spike tips / heat
import sys, os
from PIL import Image
src, tx = sys.argv[1:3]
for k in ('waves', 'ferro', 'lava'):
    o = lambda s: Image.open(os.path.join(src, k + s + '.png')).convert('RGB')
    r, g, _ = o('_n').split(); im = Image.merge('RGBA', (r, g, o('_h_ps').split()[0], o('_a_ps').split()[0]))
    im.save(os.path.join(tx, 'liq_' + k + '.webp'), quality=90, alpha_quality=88, method=6, exact=True); print(k, im.size, os.path.getsize(os.path.join(tx, 'liq_' + k + '.webp')))
