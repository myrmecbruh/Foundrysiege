"""After Photoshop: python3 models/farm/scripts/finish_farm.py <folder with farm's out files> <game folder>. Copies the textures and the data file, cuts the icons, and puts the
three screen pictures into the current tx/scr3_c.jpg (places 6 to 8 of that sheet), so pictures other work added there stay."""
import shutil, sys
from PIL import Image
O, G = sys.argv[1]+'/', sys.argv[2]+'/'
for f in 'cnm': shutil.copyfile(f'{O}farm_{f}.jpg', f'{G}tx/farm_{f}.jpg')
shutil.copyfile(O+'97-farm-data.js', G+'js/97-farm-data.js')
ic = Image.open(O+'farm_icons.png').convert('RGBA'); sc = Image.open(O+'farm_screens.png').convert('RGB'); sh = Image.open(G+'tx/scr3_c.jpg').convert('RGB')
for i, k in enumerate(('sdp', 'sdm', 'sdg')):
    ic.crop((i*192, 0, i*192+192, 192)).resize((96, 96), Image.LANCZOS).save(f'{G}tx/ic_{k}.webp', quality=90, method=6); n = 5+i; sh.paste(sc.crop((i*256, 0, i*256+256, 256)), (n % 4*256, n//4*256))
sh.save(G+'tx/scr3_c.jpg', quality=92, subsampling=0)
