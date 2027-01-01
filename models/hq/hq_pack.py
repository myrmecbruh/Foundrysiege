"""Bakes of game.py + the two pictures from Photoshop (models/structures/scripts/st_ps.jsx, ST_SET anvil or hammer) -> game files.
python3 hq_pack.py <work folder> [draft]    draft = without Photoshop, to try things out. Reads <work>/<set>/bake, ps_<set>/out_c.png and out_r.png.
Writes tx/hqhull_*, js/37-hq-data.js (the Anvil at half size with doors and intake; the bay keeps its meshes) and tx/hammer_*, js/99-hammer-data.js (the Hammer at a fifth)."""
import sys,os,re,json,base64
import numpy as np
from PIL import Image
W=sys.argv[1].rstrip('/')+'/';draft='draft' in sys.argv;ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'
sr=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055)
def save(p,X,half=False):
    X=np.clip(np.nan_to_num(X),0,1)
    if half:X=(X[::2,::2]+X[1::2,::2]+X[::2,1::2]+X[1::2,1::2])/4
    Image.fromarray((X[::-1]*255+.5).astype(np.uint8)).save(ROOT+p,quality=90);print('RES',p,X.shape[1])
png=lambda p:np.asarray(Image.open(p).convert('RGB'),np.float32)[::-1]/255
DT=np.dtype([('p','<i2',3),('l','u1'),('z','u1'),('n','i1',4),('u','<u2',2)])
def pack(z,names,k):
    m=[];b=b''
    for n in names:
        X=z[n];r=np.zeros(len(X),DT);assert abs(X[:,:3]).max()/k<3.99,n;r['p']=np.round(X[:,:3]/k*8192);N=X[:,3:6]/np.maximum(np.linalg.norm(X[:,3:6],axis=1,keepdims=True),1e-6);r['n'][:,:3]=np.round(N*127);r['u']=np.round(np.clip(X[:,6:8],0,1)*65535);m.append([len(b),len(X)]);b+=r.tobytes()
    return m,b
for s,t in(('anvil','hqhull'),('hammer','hammer')):
    D=W+s+'/bake/'
    if not os.path.exists(D+'edge.ok') and not os.path.exists(D+'glow.npy'):print('RES',s,'not baked');continue
    L=lambda n:np.load(D+n+'.npy').astype(np.float32)
    c=sr(np.clip(L('col'),0,1))*(.55+.45*L('ao')[...,:1]) if draft else png(W+'ps_'+s+'/out_c.png');r=L('rough')[...,:1] if draft else png(W+'ps_'+s+'/out_r.png')[...,:1]
    if s=='hammer':c=np.clip(c,0,1)**.8 # its paint is dark: a little lighter, or it is a black shape in the game's evening light
    met=L('metal')[...,:1]
    H=(lambda X:X) if s=='anvil' else (lambda X:np.asarray(Image.fromarray((np.clip(X,0,1)*255+.5).astype(np.uint8)).resize((2048,2048),Image.LANCZOS),np.float32)/255)
    save(f'tx/{t}_c.jpg',H(c));save(f'tx/{t}_n.jpg',H(np.concatenate([L('normal')[...,:2],r],2)));save(f'tx/{t}_m.jpg',H(np.concatenate([met,(L('glow')[...,:1]>.5).astype(np.float32),L('ao')[...,:1]],2)),True)
    z=np.load(D+'meshes.npz')
    if s=='hammer':
        m,b=pack(z,['hammer','podf','podr','gdfo','gdfi','gdro','gdri','gleg','grod','gshoe','gram','gramr','glink'],5);open(ROOT+'js/99-hammer-data.js','w',newline='\n').write('// the Hammer at a fifth of its size, one side (the game mirrors it): body, front pod, rear pod, four gear doors, leg, rod, shoe, rams, their rods, link (landing gear: js/99-hammer-gear.js), made in Blender by models/hq/game.py and hq_pack.py: 16 bytes per corner, metres, z up\nHAM_MESH=['+json.dumps(m,separators=(',',':'))+',"'+base64.b64encode(b).decode()+'"];\n')
    else:
        old=open(ROOT+'js/37-hq-data.js').read();M=json.loads(re.search(r'const HQM=(\{.*?\}),HQB64',old)[1]);B=base64.b64decode(re.search(r'HQB64="([^"]+)"',old)[1]);o,n=M['hqbay'][0];bay=B[o:o+n*16];m,b=pack(z,['anvil','door','doorlow','intake'],2)
        open(ROOT+'js/37-hq-data.js','w',newline='\n').write('// the Anvil (HQ) and its bay, made in Blender (models/hq/game.py, hq_pack.py; the bay by hq_pavilion/scripts): 16 bytes per corner, positions at half size. hqhull = one side of the hull, door, low door, intake; hqbay = bay (the workbench is in 67-fab-data.js)\nconst HQM='+json.dumps({'hqhull':m,'hqbay':[[len(b),n]]},separators=(',',':'))+',HQB64="'+base64.b64encode(b+bay).decode()+'";\n')
    print('RES',s,m,len(b)//1024,'KB')
