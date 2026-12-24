# Foundry Siege region landmarks, last step (plain Python with numpy and Pillow): the game's pictures and mesh file.
# python finish_regions.py <work folder> <game folder> [raw | mesh]     raw: takes the colours straight from Blender, without Photoshop's; mesh: only the models, the pictures stay (grow_*.py ... mesh; good as long as no patch changes its size)
# tx/rg<set>_c.webp colour, _n.webp direction of the surface (game axes), _m.webp red = open to the sky, green = worn edge, blue = shine, 1 - alpha = glow (halved); js/86-region-data.js the models, layout as in 41-minerals.js.
import sys,os,re,json,base64,struct,numpy as np
from PIL import Image
W,G=sys.argv[1:3];RAW=sys.argv[3:]==['raw'];MESH=sys.argv[3:]==['mesh'];blob=bytearray();idx={}
old=open(f'{G}/js/86-region-data.js').read();oi=json.loads(re.search(r'RGMIDX=(\{.*?\});',old).group(1));ob=base64.b64decode(re.search(r'RGMB64="(.*?)"',old).group(1))
for s in 'pcvtksbjwhogmyfqudnreailxz':   # p c v t k: Parasol Reef (grow_reef.py), a sheet a shape; s b j: Giants' Rest (grow_giants.py); w h o g: Glass Surf (grow_surf.py); m y f q: Brine Stairs (grow_brine.py); u d n r e: Lodestone Thicket (grow_lode.py); a i l x z: Ember Columns (grow_ember.py)
    f=f'{W}/rg{s}_mesh.npz'
    if not os.path.exists(f):   # not baked this time: its models stay as they are
        for k,(o,n,c) in oi.items():
            if k[2]==s:idx[k]=[len(blob),n,c];blob+=ob[o:o+n*14+c*2]+b'\0'*(c*2%2)
        continue
    if not MESH:
        im=lambda k:Image.open(f'{W}/ps/rg{s}_{k}.png').convert('RGB')
        c=im('col' if RAW else 'out');ao=np.asarray(im('ao'))[...,0];mi=np.asarray(im('misc')).astype(int)
        if RAW:c=Image.fromarray((np.asarray(c)*(.55+.45*np.clip(ao/220,0,1))[...,None]).astype(np.uint8))
        c.save(f'{G}/tx/rg{s}_c.webp',quality=86,method=6);im('nrm').save(f'{G}/tx/rg{s}_n.webp',quality=88,method=6)
        Image.fromarray(np.stack([ao,mi[...,0],mi[...,1],255-mi[...,2]//2],-1).astype(np.uint8),'RGBA').resize((min(1024,c.width),)*2 if s.isalpha() else c.size,Image.LANCZOS).save(f'{G}/tx/rg{s}_m.webp',quality=82,method=6,exact=True)
    D=np.load(f)
    for k in D.files:
        M=D[k];P=M[:,[0,2,1]]*np.array([1,1,-1]);N=M[:,[3,5,4]]*np.array([1,1,-1]);V={};L=[];C=[];assert abs(P).max()<2.04,k
        for a in np.concatenate([np.round(P*16000),np.round(N*127),np.round(np.clip(M[:,6:8],0,1)*65535)],1).astype(int).tolist():
            a=tuple(a)
            if a not in V:V[a]=len(L);L.append(a)
            C.append(V[a])
        o=len(blob)
        for a in L:blob+=struct.pack('<3h3b x2H',*a)
        blob+=struct.pack(f'<{len(C)}H',*C);blob+=b'\0'*(len(blob)%2);idx[k[5:]]=[o,len(L),len(C)]
open(f'{G}/js/86-region-data.js','w',newline='\n').write('// Region landmarks from Blender (models/regions). Layout: see 41-minerals.js\nconst RGMIDX='+json.dumps(idx,separators=(',',':'))+';\nconst RGMB64="'+base64.b64encode(bytes(blob)).decode()+'";\n');print('mesh bytes',len(blob),sum(os.path.getsize(f'{G}/tx/rg{s}_{k}.webp') for s in 'pcvtksbjwhogmyfqudnreailxz' for k in 'cnm' if os.path.exists(f'{G}/tx/rg{s}_{k}.webp'))//1024,'kB of pictures')
