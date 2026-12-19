import glob,os
from PIL import Image
D='Z:/Claude_playground/foundry-siege-models/battletech_textured/textures/'; tot=0
for p in sorted(glob.glob(D+'*_color.png')):
    n=os.path.basename(p)[:-10]; k=n[:-1]; L=Image.LANCZOS; op=lambda s,z:Image.open(D+n+s).convert('RGB').resize((z,z),L)
    op('_color.png',1024).save(f'game/tx/{k}_c.jpg',quality=86,subsampling=0)
    nr=op('_normal.png',1024).split(); orm=op('_orm.png',1024).split(); Image.merge('RGB',(nr[0],nr[1],orm[1])).save(f'game/tx/{k}_n.jpg',quality=90,subsampling=0)
    o5=op('_orm.png',512).split(); g=op('_glow.png',512).split(); from PIL import ImageChops as C
    Image.merge('RGB',(o5[2],C.lighter(C.lighter(g[0],g[1]),g[2]),o5[0])).save(f'game/tx/{k}_m.jpg',quality=88,subsampling=0)
    tot+=sum(os.path.getsize(f'game/tx/{k}_{s}.jpg') for s in 'cnm')
print(len(os.listdir('game/tx')),tot/1e6,'MB')
