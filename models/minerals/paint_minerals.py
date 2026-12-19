# Foundry Siege minerals, step 2 of 2 (plain Python with numpy and Pillow): paints the textures and packs the game files.
# python paint_minerals.py <work folder from bake_minerals.py> <game folder>
# tx/min_<set>_c.jpg colour (NO moss, rust or patina: the shader grows those live from the Rocks sliders)
# tx/min_<set>_n.jpg direction of the surface in the mineral's own space, game axes
# tx/min_<set>_m.jpg red = open to the sky (dark = crevice), green = worn edge, blue = shine
import sys,json,struct,base64,time,numpy as np
from PIL import Image,ImageFilter
W,G=sys.argv[1:3];ONLY=sys.argv[3].split(',') if len(sys.argv)>3 else None   # ONLY: repaint these, keep the other pictures
def _h(i,j,k,s):
    n=(i*374761393+j*668265263+k*1440662683+s*1274126177)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return (((n^(n>>16))&0xffffff)/0xffffff).astype(np.float32)
def noise(p,s=0):
    i=np.floor(p).astype(np.int64);f=(p-i).astype(np.float32);f=f*f*(3-2*f);x,y,z=i.T;u,v,w=f.T;L=lambda a,b,t:a+(b-a)*t;c=lambda a,b,d:_h(x+a,y+b,z+d,s)
    return L(L(L(c(0,0,0),c(1,0,0),u),L(c(0,1,0),c(1,1,0),u),v),L(L(c(0,0,1),c(1,0,1),u),L(c(0,1,1),c(1,1,1),u),v),w)*2-1
def fbm(p,o=3,s=0):
    a=.5;t=0
    for k in range(o):t=t+a*noise(p,s+k);p=p*2.03+7.1;a*=.5
    return t
def cells(p,s):
    """Distance to the border between random cells: straight, angular crack lines."""
    i=np.floor(p).astype(np.int64);a=np.full(len(p),9.,np.float32);b=a.copy()
    for x in(-1,0,1):
        for y in(-1,0,1):
            for z in(-1,0,1):
                q=i+np.array([x,y,z]);d=sum((q[:,k]+_h(q[:,0],q[:,1],q[:,2],s+k)-p[:,k])**2 for k in range(3))**.5;b=np.minimum(b,np.maximum(a,d));a=np.minimum(a,d)
    return b-a
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));H=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
mix=lambda a,b,t:a+(b-a)*(t[:,None] if np.ndim(t) else t)
def dents(hf,p,n,amt,e):
    """Tilt the surface direction by a small painted height hf(p)."""
    h0=hf(p);g=np.stack([hf(p+np.eye(3,dtype=np.float32)[k]*e)-h0 for k in range(3)],1)/e;g-=(g*n).sum(1)[:,None]*n;n=n-g*amt;return n/np.linalg.norm(n,axis=1)[:,None]
def stone(p,n,ao,a2,ed,tc):
    w=p+.03*np.stack([fbm(p*7,2,k) for k in(1,2,3)],1);fine=lambda q:.0009*fbm(q*70,3,5)+.0022*fbm(q*np.array([9,9,20]),3,9)
    def crack(q):
        u=q+.035*np.stack([noise(q*13,k) for k in(21,22,23)],1);return np.exp(-(cells(u*3.1,31)/.013)**2)*S(.08,.26,fbm(q*2.6,2,41))+.6*np.exp(-(cells(u*6.3+4,35)/.02)**2)*S(.14,.32,fbm(q*3.3+9,2,44))
    cr=crack(p);n=dents(lambda q:fine(q)-.0028*crack(q),p,n,1.,.0025)
    b=.41+.10*fbm(p*2.2,3,50)+.07*fbm(w*np.array([5,5,22]),3,54)+.15*fbm(p*70,2,58)*.6;sp=S(.28,.5,fbm(p*19,3,61));b=b-.07*sp
    vein=np.exp(-(np.abs(fbm(w*3.1,2,64))/.012)**2)*S(0,.25,fbm(p*3,2,66))
    c=np.clip(b,.1,1)[:,None]*np.array([1.,.985,1.03]);c=mix(c,np.array([.46,.43,.40])*np.ones_like(c),.35*S(0,.4,fbm(p*1.7+5,3,70)))
    wear=np.clip(S(.58,1.,tc[:,0]+.3*fbm(p*22,3,74))*(.75+1.3*fbm(p*6,2,76))*S(.35,.8,ao),0,1);c=c+.10*vein[:,None];c=mix(c,np.array([.10,.095,.10]),np.clip(cr,0,1)*.85);c=c*(.55+.45*S(.1,.95,ao))[:,None]*(.6+.4*S(.2,.95,a2))[:,None]
    return c,n,a2*(1-.7*np.clip(cr,0,1)),wear,.25+.2*wear
def iron(p,n,ao,a2,ed,tc):
    core=tc[:,2]>30;t=tc.copy();pl=_h(*np.floor(tc/3.1).astype(np.int64).T,3);br=lambda q:fbm(q*np.array([7,150,60]),2,5);b1=br(t)
    pit=lambda q:np.clip(fbm(q*34,3,11)-.16,0,1);pt=pit(p);n=dents(lambda q:.0007*fbm(q*55,2,8)-.012*pit(q),p,n,1.,.003)
    b=.36+.13*(pl-.5)+.16*b1+.07*fbm(p*5,3,13);c=b[:,None]*np.array([.93,.98,1.08]);c=mix(c,np.array([.17,.17,.20]),.55*S(.0,.35,fbm(p*6+3,3,17)));c=mix(c,np.array([.10,.09,.09]),np.clip(pt*5,0,1)*.7)
    c=np.where(core[:,None],c*.6,c);wear=np.clip(ed*(.8+.6*fbm(p*20,2,19)),0,1);c=c*(.45+.55*S(.05,.95,ao))[:,None]*(.6+.4*a2)[:,None];return c,n,a2*(1-.5*np.clip(pt*5,0,1)),wear,np.clip(.75-pt*3+.2*b1,0,1)
def copper(p,n,ao,a2,ed,tc):
    k=tc[:,0];w=p+.04*np.stack([fbm(p*6,2,i) for i in(1,2,3)],1);ham=lambda q:.0035*fbm(q*12,2,5)+.0008*fbm(q*70,2,7);pit=lambda q:np.clip(fbm(q*44,3,9)*S(-.1,.3,fbm(q*4,2,90))-.2,0,1);pt=pit(p);n=dents(lambda q:ham(q)-.02*pit(q),p,n,1.,.003)
    c=mix(H('#a85a38')*np.ones((len(p),3)),H('#c9805a'),S(-.1,.45,fbm(p*4,3,21)));c=mix(c,H('#6b3524'),.75*S(.02,.38,fbm(w*7,3,25)));c=mix(c,H('#4a2a2c'),.5*S(.15,.4,fbm(w*3+4,3,29)));c=c*(1+.22*fbm(p*80,2,33))[:,None]
    c=mix(c,H('#37201a'),np.clip(k*.65+pt*4,0,.85));wear=np.clip((1-k)*S(.1,.45,fbm(p*3.+2,2,37)+.22)*.45+ed*.5,0,1);c=c*(.5+.5*S(.05,.95,ao))[:,None];return c,n,np.clip(a2*(1-.85*k),0,1),wear,np.clip(.7-k*.5-pt*3,0,1)
def coal(p,n,ao,a2,ed,tc):
    lay=lambda q:fbm(q*np.array([2.5,2.5,120]),2,5);flat=S(.6,.95,np.abs((n*0+n)[:,2]));l=lay(tc);sc=np.exp(-(np.abs(noise(tc*np.array([5,60,9])+3*noise(tc*3,7)[:,None],9))/.03)**2)*S(.1,.4,fbm(tc*4,2,11))
    n=dents(lambda q:.003*fbm(q*26,3,13)+.0012*fbm(q*90,2,15),p,n,1.,.0025);b=.115+.05*fbm(p*5,3,17)+.06*l+.05*fbm(p*60,2,19);sh=S(.05,.4,fbm(p*3.3,3,23))
    c=np.clip(b,.03,1)[:,None]*np.array([.96,.97,1.12]);c=c+.07*sh[:,None]*np.array([.9,.95,1.1])+.09*sc[:,None];wear=np.clip(ed*(.7+.8*fbm(p*18,2,27)),0,1);c=c*(.45+.55*S(.05,.95,ao))[:,None];return c,n,a2,wear,np.clip(.45+.5*sh+.3*l,0,1)
SET=dict(stone=(stone,16.),io=(iron,7.),co=(copper,7.),coal=(coal,7.))
def spread(a,m,it):
    """Grow the painted islands outwards so far-away blur does not pull in the background."""
    a=a.copy();m=m.copy()
    for _ in range(it):
        t=np.zeros_like(a);c=np.zeros(m.shape,np.float32)
        for d,ax in((1,0),(-1,0),(1,1),(-1,1)):q=np.roll(m,d,ax);t+=np.roll(a,d,ax)*q[...,None];c+=q
        f=(~m)&(c>0);a[f]=t[f]/c[f][:,None];m|=f
    a[~m]=a[m].mean(0);return a
blob=bytearray();idx={}
for s,(fn,ek) in SET.items():
    D=np.load(f'{W}/{s}.npz');m=D['pos'][...,0]>1;p=(D['pos'][m]-10).astype(np.float32);n=D['nrm'][m]*2-1;n/=np.maximum(1e-6,np.linalg.norm(n,axis=1))[:,None];ed,ao,a2=D['mix'][m].T;ed=np.clip((1-ed)*ek-.12,0,1)*S(.35,.8,a2);tc=D['tc'][m]
    if not ONLY or s in ONLY:
     c,n,a2,wear,gl=fn(p,n,np.clip(ao,0,1),np.clip(a2,0,1),ed,tc)
     for k,v,q in(('c',c,90),('n',np.stack([n[:,0],n[:,2],-n[:,1]],1)*.5+.5,91),('m',np.stack([a2,wear,gl],1),86)):
         im=np.zeros((*m.shape,3),np.float32);im[m]=v;im=spread(im,m,10);Image.fromarray((np.clip(im,0,1)[::-1]*255+.5).astype(np.uint8)).save(f'{G}/tx/min_{s}_{k}.jpg',quality=q,subsampling=0 if k!='c' else 2)
    for k in D.files:
        if not k.startswith('mesh_'):continue
        M=D[k];P=M[:,[0,2,1]]*np.array([1,1,-1]);N=M[:,[3,5,4]]*np.array([1,1,-1]);V={};L=[];C=[]
        for a in np.concatenate([np.round(P*16000),np.round(N*127),np.round(np.clip(M[:,6:8],0,1)*65535)],1).astype(int).tolist():
            a=tuple(a)
            if a not in V:V[a]=len(L);L.append(a)
            C.append(V[a])
        assert len(L)<65536;o=len(blob)
        for a in L:blob+=struct.pack('<3h3b x2H',*a)
        blob+=struct.pack(f'<{len(C)}H',*C);idx[k[5:]]=[o,len(L),len(C)]
    print(s,'texels %.0f%%'%(m.mean()*100),time.strftime('%H:%M:%S'),flush=True)
open(f'{G}/js/40-minerals-data.js','w',newline='\n').write('// Minerals from Blender (models/minerals). Layout: see 41-minerals.js\nconst MINIDX='+json.dumps(idx,separators=(',',':'))+';\nconst MINB64="'+base64.b64encode(bytes(blob)).decode()+'";\n');print('mesh bytes',len(blob))
