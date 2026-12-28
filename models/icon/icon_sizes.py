# models/icon/icon.png (1024) -> the sizes in icon/. Run from the repo's root: python3 models/icon/icon_sizes.py
from PIL import Image
a = Image.open('models/icon/icon.png').convert('RGB'); L = Image.LANCZOS
for n in (180, 192, 512): a.resize((n, n), L).save(f'icon/icon-{n}.png')
a.crop((60, 60, 964, 964)).resize((48, 48), L).save('icon/tab-48.png')
# Android cuts icons to a circle or other shapes: the furnace has to fit in the middle 80%, so the background is carried on around it
s = 820; o = (1024 - s) // 2; m = Image.new('RGB', (1024, 1024)); b = a.resize((s, s), L); e = o + s
for x0, w, sx in ((0, o, 0), (e, 1024 - e, s - 1)): m.paste(b.crop((sx, 0, sx + 1, s)).resize((w, s)), (x0, o))
m.paste(b, (o, o))
for y0, h, sy in ((0, o, o), (e, 1024 - e, e - 1)): m.paste(m.crop((0, sy, 1024, sy + 1)).resize((1024, h)), (0, y0))
m.resize((512, 512), L).save('icon/icon-512-mask.png')
