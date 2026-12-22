# Foundry Siege cliff rock, step 2 (plain Python with numpy and Pillow): raw pictures and the game's mesh file.
# python paint_cliffs.py <work folder from bake_cliffs.py> <game folder>
# <work>/ps/in_*.png go to Photoshop (cliff_ps.jsx, step 3), which writes ps/out_c.png; finish_cliffs.py turns that into tx/cliff_c.jpg.
# tx/cliff_n.jpg direction of the surface, game axes; tx/cliff_m.jpg red = open to the sky, green = worn edge, blue = shine (as for the minerals); js/81-cliff-data.js the four pieces and their light versions.
import sys,os
W,G=sys.argv[1:3];MIN=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','minerals')
exec(open(os.path.join(MIN,'paint_minerals.py'),encoding='utf8').read().split('\nblob=')[0].replace('ONLY=','ONLY_='))
D=np.load(f'{W}/cliff.npz');m=D['pos'][...,0]>1;p=(D['pos'][m]-10).astype(np.float32);n=D['nrm'][m]*2-1;n/=np.maximum(1e-6,np.linalg.norm(n,axis=1))[:,None];ed,ao,a2=np.clip(D['mix'][m],0,1).T;tc=D['tc'][m]
ed=np.clip((1-ed)*12-.12,0,1)*S(.35,.8,a2)
def bed(q):return q[:,2]+.02*fbm(q*np.array([2,2,1],np.float32),2,8)+.012*fbm(q*np.array([9,9,9],np.float32),2,9)
def crack(q):
    u=q+.03*np.stack([noise(q*15,k) for k in(21,22,23)],1);st=np.array([1,1,.55],np.float32)
    return np.exp(-(cells(u*st*5.2,31)/.014)**2)*S(.0,.22,fbm(q*3.1,2,41))+.55*np.exp(-(cells(u*st*13+4,35)/.022)**2)*S(.08,.3,fbm(q*5+9,2,44))
fine=lambda q:.0012*fbm(q*45,3,5)+.0005*fbm(q*160,2,7);cr=crack(p);n=dents(lambda q:fine(q)-.0022*crack(q),p,n,1.,.0016)
z=bed(p);b=.36+.10*fbm(p*2.6,3,50)+.09*fbm(np.stack([z*0,z*0,z*16],1),3,54)+.07*fbm(np.stack([p[:,0]*3,p[:,1]*3,z*60],1),2,56)+.10*fbm(p*150,2,58)
run=S(.05,.42,fbm(np.stack([p[:,0]*26,p[:,1]*26,p[:,2]*2.2],1),3,62)+.25*fbm(p*3,2,63));b=b-.075*run*(1-np.abs(n[:,2]))   # damp runs down the face
c=np.clip(b,.08,1)[:,None]*np.array([1.,.965,.97]);c=mix(c,np.array([.43,.385,.34])*np.ones_like(c)*(.8+b[:,None]*.6),.45*S(-.05,.35,fbm(np.stack([p[:,0]*1.5,p[:,1]*1.5,z*7],1),3,70)))
wear=np.clip(S(.5,1.,tc[:,0]+.35*fbm(p*30,3,74))*(.7+1.3*fbm(p*8,2,76))*S(.35,.8,ao)+.5*ed,0,1)
c=mix(c,np.array([.085,.078,.08]),np.clip(cr,0,1)*.8);c=np.clip(c*(.62+.38*S(.1,.95,ao))[:,None],0,1);a2=a2*(1-.6*np.clip(cr,0,1));up=S(.45,.9,n[:,2])*S(.3,.8,ao)
def pic(v):
    v=v if v.ndim==2 else np.repeat(v[:,None],3,1);im=np.zeros((*m.shape,3),np.float32);im[m]=v;return Image.fromarray((np.clip(spread(im,m,12),0,1)[::-1]*255+.5).astype(np.uint8))
os.makedirs(f'{W}/ps',exist_ok=True)
for k,v in dict(col=c,ao=ao*a2,edge=wear,top=up).items():pic(v).save(f'{W}/ps/in_{k}.png')
pic(np.stack([n[:,0],n[:,2],-n[:,1]],1)*.5+.5).save(f'{G}/tx/cliff_n.jpg',quality=90,subsampling=0);pic(np.stack([a2,wear,.2+.15*wear],1)).save(f'{G}/tx/cliff_m.jpg',quality=85,subsampling=0)
blob=bytearray();idx={}
for k in D.files:
    if not k.startswith('mesh_'):continue
    M=D[k];P=M[:,[0,2,1]]*np.array([1,1,-1]);N=M[:,[3,5,4]]*np.array([1,1,-1]);V={};L=[];C=[]
    for a in np.concatenate([np.round(P*16000),np.round(N*127),np.round(np.clip(M[:,6:8],0,1)*65535)],1).astype(int).tolist():
        a=tuple(a)
        if a not in V:V[a]=len(L);L.append(a)
        C.append(V[a])
    o=len(blob)
    for a in L:blob+=struct.pack('<3h3b x2H',*a)
    blob+=struct.pack(f'<{len(C)}H',*C);idx[k[5:]]=[o,len(L),len(C)]
open(f'{G}/js/81-cliff-data.js','w',newline='\n').write('// Cliff rock from Blender (models/cliffs). Layout: see 41-minerals.js\nconst CLIFFIDX='+json.dumps(idx,separators=(',',':'))+';\nconst CLIFFB64="'+base64.b64encode(bytes(blob)).decode()+'";\n');print('texels %.0f%%'%(m.mean()*100),'mesh bytes',len(blob),idx)
