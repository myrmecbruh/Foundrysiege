# The great arm of the Tide that swats the Hammer: smooth liquid metal like the enemy core, one body on a chain of bones, with its whole movement baked (js/34-enemies.js draws it).
# usage: python3 tide.py <out .js> [blend]      frames 0..F-1 = the swat, from under the ground and back; D = 1 (not used)
import sys,os,re
A=sys.argv[1:];HERE=os.path.dirname(os.path.abspath(__file__));src=open(HERE+'/../core/core.py').read()
sys.argv=['x',A[0]];exec(src.split('# ---- the core ----')[0])
LEN=112;NB=16;T=np.linspace(0,1,120);Y=LEN*T;R=9.5*(1-T)**.66*(1+.10*np.sin(T*23))+.25;R[T>.9]+=0
def arm():
    clean();P=np.stack([0*T,Y-2,0*T],1);o=[tube('arm',P,R,32)]
    for i in range(4): # thinner strands wound round it, melted in
        a=i/4*2*PI;t=np.linspace(0,1,150);q=a+t*5;r=np.interp(t*.86,T,R)*.92;o.append(tube('s%d'%i,np.stack([r*np.cos(q),LEN*t*.86-2,r*np.sin(q)],1),1.9*(1-t)**.6+.2))
    o.append(ball('foot',(0,-2,0),1,5,(17,17,4)))
    return fuse(o,.55,10)
CH=[LEN*i/NB-2 for i in range(NB)]
def bind(part,v):
    n=len(v);x=np.clip((v[:,1]+2)/LEN*NB,0,NB-1e-3);i=np.clip(np.floor(x-.5).astype(int),0,NB-2);w=ss(0,1,np.clip(x-.5-i,0,1));J=np.zeros((n,4),int);W=np.zeros((n,4));J[:,0]=i;J[:,1]=i+1;W[:,0]=1-w;W[:,1]=w
    th=np.arctan2(v[:,2],v[:,0]);r=np.hypot(v[:,0],v[:,2]);return J,W,np.maximum(r,.2)*np.sin(2*th+.11*v[:,1])/2
def pose(f):
    """f 0..1: rises coiled (0-.38), draws back (.38-.52), whips across (.52-.62), follows through, sinks (.75-1). It swings about z: towards +x"""
    up=float(ss(0,.34,f)-ss(.76,1,f));back=float(ss(.30,.52,f)-ss(.52,.60,f));hit=float(ss(.52,.61,f)*(1-.55*ss(.66,.9,f)));G=tr([0,-LEN*1.04*(1-up),0]);M=[]
    for i in range(NB):
        t=i/(NB-1);lag=float(ss(.52+.05*t,.61+.05*t,f)*(1-.55*ss(.66,.9,f)));curl=.30*(1-up)*t+.02*math.sin(f*19-i*.55)
        an=back*(.050+.055*t)-lag*(.075+.035*t);G=G@at((0,CH[i],0),rot((0,0,1),an)@rot((1,0,0),curl+.012*math.sin(f*13+i*.4)));M.append(G)
    return[m[:3] for m in M]
chunks=[];off=0;NK=4;exec(src.split('# ---- pack ----\nchunks=[];off=0\n')[1].split('NK=4 #')[0])
F=150;h=pack([arm()],bind,[[14000,5000,1800,600]])
if len(A)>1:bpy.ops.wm.save_as_mainfile(filepath=A[1],compress=True)
h.update(nb=NB,F=F,D=1,b=add(bones([pose(f/(F-1)) for f in range(F)]+[pose(1)])))
b=b''.join(chunks);open(A[0],'w').write('// ---------- the great arm of the Tide, made by models/hq/tide.py ----------\nHAM_ARM=['+json.dumps(h,separators=(',',':'))+',"'+base64.b64encode(b).decode()+'"];\n');print('RES',len(b)//1024,'KB')
