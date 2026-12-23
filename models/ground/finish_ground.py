# Foundry Siege mineral ground, last step (plain Python with numpy and Pillow): the game's pictures.
# python finish_ground.py <work folder> <game folder> [raw]     raw: colours straight from Blender, without Photoshop's
# tx/gr_<kind>_c.webp colour, height in alpha; _n.webp red, green = direction (x, z of the game), blue = shine.
import sys,os,numpy as np
from PIL import Image
W,G=sys.argv[1:3];RAW=len(sys.argv)>3
for k in('io','co','coal','sap','shell','quartz','salt','lode','ember'):
    im=lambda n:Image.open(f'{W}/ps/gr_{k}_{n}.png')
    if not os.path.exists(f'{W}/ps/gr_{k}_col.png'):print('no',k);continue
    c=np.asarray(im('col' if RAW else 'out').convert('RGB')).astype(float)
    if RAW:c*=1.45*(.5+.5*np.asarray(im('ao').convert('L'))/255.)[...,None]
    else:c*={'shell':1.22,'salt':.82,'quartz':1.3}.get(k,1.42) # Photoshop's picture comes out darker than the ground around it
    h=np.asarray(im('hgt'));h=(h[...,0] if h.ndim==3 else h).astype(float);lo,hi=np.percentile(h,[.5,99.7]);h=np.clip((h-lo)/(hi-lo),0,1)*255
    n=np.asarray(im('nrm').convert('RGB')).astype(float);m=np.asarray(im('misc').convert('RGB'))
    Image.fromarray(np.dstack([np.clip(c,0,255),h]).astype(np.uint8),'RGBA').save(f'{G}/tx/gr_{k}_c.webp',quality=86,method=6,exact=True)
    Image.fromarray(np.dstack([n[...,0],255-n[...,1],m[...,1]]).astype(np.uint8)).save(f'{G}/tx/gr_{k}_n.webp',quality=88,method=6)
    print(k,c.shape,'mean colour',c.mean((0,1)).round(),sum(os.path.getsize(f'{G}/tx/gr_{k}_{q}.webp') for q in 'cn')//1024,'kB')
