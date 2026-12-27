"""The mothership the Hammer comes from: closest to a slab-sided freighter with a refinery on its back; an armoured barrel with an open round mouth runs through it and out of its front, and a gothic cathedral has grown over its decks. 21 km long.
1 unit = 400 m, x = towards the mouth, z up; the mouth is at x = XM. Body: courses of overlapping plates, a ribbed way in, a trench of machinery along the keel.
Freighter: four broad decks clad in machinery, two slung engines, drums, stacks and pipes, a crane arm on the left, the bridge on the right. Cathedral: a nave with flying buttresses along its back, a west front over the mouth, a crown of pinnacles round it, galleries of windows, spires below.
python3 mothership.py pack <js file> [blend]      the game's data (positions, normals, baked sky occlusion, material, indices)
python3 mothership.py look <picture prefix>       pictures to judge the shape
lite as a last word: the light version for phones"""
import bpy,sys,os,math,random,json,base64
import numpy as np
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
pi=math.pi;R_=random.Random(5);A=sys.argv[1:];LITE='lite' in A;OPT=next((x[4:] for x in A if x.startswith('opt=')),'A');A=[x for x in A if x!='lite' and x[:4]!='opt='];XM=40.5;SC=500
# materials: 0 hull, 1 trim, 2 dark, 3 inside of the door, 4 lamps and windows, 5 bronze roofs, 6 ribs inside the door
VS=[];FS=[];MT=[];GR=[];CV=[]
TALLY={}
def add(vs,fs,m,conv=False):
    """conv: a solid without hollows; its faces are turned away from its middle. All others are turned by outward()"""
    f_=sys._getframe(1)
    while f_.f_code.co_name in('grid','solid','ogrid','blk'):f_=f_.f_back
    q_=f_.f_code.co_name+':%d'%f_.f_lineno;TALLY[q_]=TALLY.get(q_,0)+sum(len(f)-2 for f in fs)
    o=len(VS);g=(GR[-1]+1) if GR else 0;fs=[tuple(f) for f in fs]
    if conv:
        c=sum((V(v) for v in vs),V())/len(vs);q=[]
        for f in fs:
            p=[V(vs[i]) for i in f];n=V()
            for k in range(1,len(p)-1):n+=(p[k]-p[0]).cross(p[k+1]-p[0])
            q.append(f if n.dot(sum(p,V())/len(p)-c)>=0 else f[::-1])
        fs=q
    VS.extend([tuple(v) for v in vs]);FS.extend([tuple(i+o for i in f) for f in fs]);GR.extend([g]*len(fs));CV.extend([conv]*len(fs));MT.extend([m]*len(fs) if isinstance(m,int) else m)
def grid(rows,m,close=False,caps=False,conv=False): # rows of points -> quads
    n=len(rows[0]);f=[];k=n if close else n-1
    for i in range(len(rows)-1):
        for j in range(k):f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    mm=[m]*len(f) if isinstance(m,int) else [m[i] for i in range(len(rows)-1) for _ in range(k)]
    if caps:f+=[tuple(range(n)),tuple(range((len(rows)-1)*n,len(rows)*n))];mm+=[mm[0],mm[-1]]
    add([p for r in rows for p in r],f,mm,conv)
def blk(x0,x1,y0,y1,z0,z1,m=0,b=.03,sink=0,face=2,s=1,top=1.):
    """bevelled block; face/s = the side that looks out (0 x, 1 y, 2 z) and is bevelled, sink = how far it goes into what is behind it"""
    L=[[x0,x1],[y0,y1],[z0,z1]];u,v=[k for k in range(3) if k!=face];lo,hi=L[face] if s>0 else L[face][::-1];lo-=s*sink;b=min(b,abs(L[u][1]-L[u][0])*.3,abs(L[v][1]-L[v][0])*.3,abs(hi-lo)*.6);R=[]
    cu,cv=sum(L[u])/2,sum(L[v])/2
    lv=((lo,0,1.),(hi-s*b,0,top),(hi,b,top)) if max(x1-x0,y1-y0,z1-z0)>(9 if LITE else 1.3) else((lo,0,1.),(hi,b*.7,top)) # small ones taper instead of a bevel
    for h,e,k in lv:
        r=[]
        for a,c in((0,0),(1,0),(1,1),(0,1)):
            p=[0]*3;p[face]=h;p[u]=cu+(L[u][a]+(e if a==0 else -e)-cu)*k;p[v]=cv+(L[v][c]+(e if c==0 else -e)-cv)*k;r.append(tuple(p))
        R.append(r)
    n=4;f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(R)-1) for j in range(4)]+[tuple(range(len(R)*4-4,len(R)*4))];add([p for r in R for p in r],f,m,True)
def cone(c,prof,n,m,ax=2,s=1,rot=0.,sq=(1,1)): # turned shape along an axis: prof = (along, radius)
    if LITE and n>8:n=n//2+1
    R=[]
    for h,r in prof:
        q=[]
        for j in range(n):
            t=2*pi*(j+.5)/n+rot;p=[0]*3;u,v=[(1,2),(2,0),(0,1)][ax];p[ax]=c[ax]+s*h;p[u]=c[u]+math.cos(t)*r*sq[0];p[v]=c[v]+math.sin(t)*r*sq[1];q.append(tuple(p))
        R.append(q)
    return R
def solid(R,m,caps=True,conv=True):grid(R,m,True,caps,conv)
def tube(pts,r,m,n=6):
    if LITE:
        if r<.045:return
        n=3
    rows=[]
    for i,p in enumerate(pts):
        p=V(p);d=(V(pts[min(i+1,len(pts)-1)])-V(pts[max(i-1,0)])).normalized();a=d.cross(V((0,.3,1))).normalized();b=d.cross(a);rows.append([tuple(p+a*math.cos(2*pi*j/n)*r+b*math.sin(2*pi*j/n)*r) for j in range(n)])
    grid(rows,m,True,False,len(pts)==2)
def arch(w,zb,zs,n=8,k=2.):
    """outline of a pointed arch: (y,z) from the right foot up over the tip and down to the left foot"""
    R=k*w;t1=math.acos((R-w)/R);r=[(w,zb),(w,(zb+zs)/2)]+[(w-R+R*math.cos(t1*i/n),zs+R*math.sin(t1*i/n)) for i in range(n+1)];return r+[(-y,z) for y,z in r[:-1][::-1]]
WN=[0]
def window(c,w,h,face,s,m=4,fr=.35):
    """lancet window: its light and the raised frame round it. c = middle of its foot on the wall"""
    if LITE and w<.10 and WN[0]%2:WN[0]+=1;return
    WN[0]+=1;o=arch(w,0,h-w*1.7,1 if LITE else 2);q=arch(w*(1+fr),-w*fr,h-w*1.7,1 if LITE else 2);o=[o[0]]+o[2:-2]+[o[-1]];q=[q[0]]+q[2:-2]+[q[-1]];P=lambda y,z,d:((c[0]+y,c[1]+s*d,c[2]+z) if face==1 else (c[0]+s*d,c[1]+y,c[2]+z))
    add([P(y,z,w*.12) for y,z in o],[tuple(range(len(o)))],m);FS_fix(c,face,s)
    grid([[P(y,z,d) for y,z in r] for r,d in((o,w*.1),(q,w*.5),(q,-.02))[:(1 if w<.15 else 2) if LITE else 3 if w>.09 else 2]],1,True);
def FS_fix(c,face,s): # the last face looks out
    f=FS[-1];p=[V(VS[i]) for i in f];n=V()
    for k in range(1,len(p)-1):n+=(p[k]-p[0]).cross(p[k+1]-p[0])
    if n[face]*s<0:FS[-1]=f[::-1]
    CV[-1]=True
def spire(x,y,z,w,h,m=5,s=1,n=4,pin=True,win=0):
    """tower: square shaft in two stages, a steep eight- or four-sided roof, corner pinnacles, a finial. s=-1: hangs down"""
    r=w/2*1.414;H=h*.42;rt=pi/4 if False else 0
    solid(cone((x,y,z),[(-.3 if w>.3 else -.12,r),(H*.55,r),(H*.56,r*1.08),(H*.60,r*1.08),(H*.62,r*.90),(H*.97,r*.90),(H*.98,r*1.04),(H*1.03,r*1.04)],4,[0,1,1,1,0,1,1],2,s),[0,1,1,1,0,1,1])
    solid(cone((x,y,z),[(H*1.0,r*.80),(H*1.06,r*.80),(h*.97,r*.05),(h*.975,r*.12),(h*.985,r*.12),(h*1.06,r*.015)],8 if w>.5 else 4,m,2,s),[1,m,1,1,1])
    if pin and not LITE:
        for a in(1,-1):
            for b in(1,-1):solid(cone((x+a*w*.47,y+b*w*.47,z),[(H*.5,w*.13),(H*1.12,w*.13),(H*1.13,w*.17),(H*1.17,w*.17),(H*1.18,w*.12),(H*1.18+w*.85,w*.01)],4,1,2,s),[1,1,1,1,m])
    if win:
        for f,g in((1,1),(1,-1),(0,1),(0,-1)):
            for q in range(win):
                o=(q-(win-1)/2)*w*.8/win;ww=w*.22/win
                for zz,hh,k in((.10,.38,1.),(.64,.30,.90)):
                    c=(x+o,y+g*w/2*k,z+H*zz) if f==1 else(x+g*w/2*k,y+o,z+H*zz)
                    if s>0:window(c,ww,H*hh,f,g)
def cut(x0,y0,x1,y1,d,mn):
    w,h=x1-x0,y1-y0
    if d<=0 or min(w,h)<mn or (d<3 and R_.random()<.15):return[(x0,y0,x1,y1)]
    t=R_.uniform(.3,.7)
    if w*R_.uniform(.5,1.2)>h:m=x0+w*t;return cut(x0,y0,m,y1,d-1,mn)+cut(m,y0,x1,y1,d-1,mn)
    m=y0+h*t;return cut(x0,y0,x1,m,d-1,mn)+cut(x0,m,x1,y1,d-1,mn)
def clad(x0,x1,a0,a1,at,face,s,d,mn=.35,hh=(.02,.22),g=.02):
    """covers one side of a hull with blocks of machinery. x0..x1 = along it (y for a front, face 0), a0..a1 = across (y or z), at = where the side is"""
    if LITE:mn*=2.1;d-=2
    for u0,v0,u1,v1 in cut(x0,a0,x1,a1,d,mn):
        k=R_.random()
        if k<.10:continue
        h=R_.uniform(*hh)*(1.8 if k>.9 else 1);L=lambda i,q0,q1:(min(at,at+s*q1),max(at,at+s*q1),u0+g+i,u1-g-i,v0+g+i,v1-g-i) if face==0 else (u0+g+i,u1-g-i,*((min(at,at+s*q1),max(at,at+s*q1),v0+g+i,v1-g-i) if face==1 else (v0+g+i,v1-g-i,min(at,at+s*q1),max(at,at+s*q1))))
        blk(*L(0,0,h),R_.choice((0,0,0,0,1,2)),.03,.06,face,s)
        i=min(u1-u0,v1-v0)
        if not LITE and i>.5 and R_.random()<.6:
            for _ in range(R_.randint(1,3)):
                w,l=R_.uniform(.1,.35)*(u1-u0),R_.uniform(.1,.35)*(v1-v0);p,q=R_.uniform(u0+.06,u1-w-.06),R_.uniform(v0+.06,v1-l-.06);t=h+R_.uniform(.03,.14);z=(min(at,at+s*t),max(at,at+s*t))
                blk(*((*z,p,p+w,q,q+l) if face==0 else (p,p+w,*z,q,q+l) if face==1 else (p,p+w,q,q+l,*z)),R_.choice((0,1,1,2)),.02,0,face,s)
PX=[0,3,9,18,27,35,40];PR=[2.7,3.6,4.35,4.75,4.72,4.4,4.1]
def rad(x):
    i=max(0,min(len(PX)-2,sum(p<=x for p in PX)-1));t=(x-PX[i])/(PX[i+1]-PX[i]);g=lambda j:(PR[min(len(PR)-1,j+1)]-PR[max(0,j-1)])/(PX[min(len(PX)-1,j+1)]-PX[max(0,j-1)])*(PX[i+1]-PX[i]);h=t*t*(3-2*t)
    return PR[i]*(1-h)+PR[i+1]*h+(t**3-2*t*t+t)*g(i)+(t**3-t*t)*g(i+1)
def sec(a,k=1.):  # cross-section: broad shoulders, a flatter belly; a = 0 is up. k = 1 the full shape, 0 = round
    y,z=math.sin(a),math.cos(a);n=2.5;q=(abs(y)**n+abs(z)**n)**(-1/n);q=1+(q-1)*k;return y*q*(1+.16*k),z*q*(1-.10*k*(z<0))
def P(x,a,h=0,r=None,k=1.):y,z=sec(a,k);r=(rad(x) if r is None else r)+h;return(x,y*r,z*r)
def at(a,x,fn,h=0.):
    """builds something as if it stood on flat ground (z = 0 is the plating at x) and puts it on the barrel at angle a: 0 = on top, pi = below"""
    o=len(VS);fn();y,z=sec(a);r=rad(x)+h;Y,Z=y*r,z*r;c,s=math.cos(a),math.sin(a)
    for i in range(o,len(VS)):X,v,u=VS[i];VS[i]=(X,Y+v*c+u*s,Z-v*s+u*c)
def ogrid(rows,m,close=False,flip=False):grid(rows,m+8 if isinstance(m,int) else [i+8 for i in m],close) # +8: round pieces, their pattern runs round the barrel
def lathe(prof,m,n=72,k=1.,flip=False): # prof: (x, radius); radius follows the hull's section by k
    if LITE:n=max(24,n//2)
    ogrid([[P(x,2*pi*j/n,0,r,k) for j in range(n)] for x,r in prof],m,True,flip)
def plate(x0,x1,a0,a1,h0,h1,th,nx=2,na=2,cut=.09):
    """one curved slab: bevelled edge, a raised rim along it, a field a step lower. h0/h1: height at its back and front end"""
    if LITE:nx=na=1
    ra=rad((x0+x1)/2);ex,ea=lambda d:d/(x1-x0),lambda d:d/ra/(a1-a0)
    def ring(d,h): # points round the plate d inside its edge at height h
        u0,v0=ex(d),ea(d);U=[u0+(1-2*u0)*i/nx for i in range(nx+1)];W=[v0+(1-2*v0)*i/na for i in range(na+1)]
        L=[(U[i],W[0]) for i in range(nx)]+[(U[nx],W[i]) for i in range(na)]+[(U[nx-i],W[na]) for i in range(nx)]+[(U[0],W[na-i]) for i in range(na)]
        return[pt(u,v,h) for u,v in L]
    def pt(u,v,h):
        # corners cut off
        c=min(ex(cut*3),.3);cv=min(ea(cut*3),.3);du=min(u,1-u);dv=min(v,1-v);t=1-du/c-dv/cv
        if t>0:u+=(1 if u<.5 else -1)*t*c*.5;v+=(1 if v<.5 else -1)*t*cv*.5
        x=x0+(x1-x0)*u;return P(x,a0+(a1-a0)*v,h0+(h1-h0)*u+h)
    ogrid([ring(0,-th),ring(0,-.06),ring(.045,0),ring(.12,0),ring(.135,-.028)],[2,1,1,1],True,True)
    d=.135;u0,v0=ex(d),ea(d);ogrid([[pt(u0+(1-2*u0)*i/nx,v0+(1-2*v0)*j/na,-.028) for j in range(na+1)] for i in range(nx+1)],0,flip=False)
RL=0
CAMS=None # other views for `look`
PAL={} # the hull's colours by option: most pieces, others, a few, trim
def barrel(back=22):
    global RL
    NR=32 if LITE else 60
    # the dark inside that shows between the plates
    lathe([(20.6+i*18.6/12,rad(20.6+i*18.6/12)-.42) for i in range(13)],2,64,flip=False)
    # armour in ten courses, each lapping over the one behind it
    cuts=[.7,2.9,5.3,8.2,10.7,14.2,17.4,19.6,23.0,26.2,28.3,31.6,34.4,36.4,38.7];num=[12,14,14,16,14,18,20,16,18,20,16,18,16,14]
    for c,(x0,x1) in enumerate(zip(cuts,cuts[1:])):
        if x1<back:continue
        n=num[c];off=(c%2)*.5
        for j in range(n):
            a0,a1=2*pi*(j+off)/n,2*pi*(j+1+off)/n;g=.05/rad(x0);mid=((a0+a1)/2)%(2*pi)
            if abs(mid-pi)<.2:continue                       # the keel trench stays open
            hh=R_.uniform(-.035,.05);s=R_.random()
            if s<.03:continue                                 # a missing plate: what is under it shows
            if s<.26:                                         # split in two along its length
                m=x0+(x1-x0)*R_.uniform(.35,.65);plate(x0+.04,m-.04,a0+g,a1-g,-.02+hh,.07+hh,.3,2,3);plate(m+.04,x1+.08,a0+g,a1-g,.0+hh,.11+hh,.3,2,3)
            elif s<.36:m=a0+(a1-a0)*.5;plate(x0+.04,x1+.08,a0+g,m-g*.6,-.02,.11,.3,3,2);plate(x0+.04,x1+.10,m+g*.6,a1-g,-.06+hh,.09+hh,.3,3,2)
            else:plate(x0+.04,x1+.08,a0+g,a1-g,-.02+hh,.12+hh,.3,3,3)
    # what shows where plates are missing or open: girders round, pipes along
    for x in np.arange(23,38.5,1.9):lathe([(x-.10,rad(x)-.36),(x-.10,rad(x)-.20),(x+.10,rad(x)-.20),(x+.10,rad(x)-.36)],2,40)
    for a in(.55,1.3,2.05,2.95,3.2,3.45,4.1,5.0,5.7):tube([P(22+i*16/8,a,-.22) for i in range(9)],.085,1,5)
    # the keel trench: a long row of machinery
    x=23.
    while x<37:
        l=R_.uniform(.5,1.9);w=R_.uniform(.5,1.5);y,z=sec(pi)[0],-1;c=P(x+l/2,pi,-.40);q=R_.uniform(-.25,.25);blk(x,x+l*.92,q-w/2,q+w/2,c[2]-R_.uniform(.18,.62),c[2],R_.choice((1,2,2,0)),.04,.1,2,-1);x+=l+.06
    # the mouth: a massive lip in steps, then a tunnel ribbed like a gun barrel
    r=rad(38.7)
    lip=[(38.3,r-.42,2),(38.72,r-.42,2),(38.72,r+.10,1),(38.80,r+.20,1),(39.25,r+.20,0),(39.33,r+.12,1),(39.33,r-.02,2),(39.46,r-.02,1),(39.54,r+.06,1),(40.15,r-.02,0),(40.42,r-.22,1),(40.5,r-.5,1),(40.5,r-.95,0),(40.44,r-1.03,1),(40.2,r-1.10,2),(40.2,r-1.18,1)]
    lathe([(x,q) for x,q,_ in lip],[m for _,_,m in lip[1:]],96,flip=False)
    k=lambda x:max(0.,(x-26)/14.2)*.9+.1;x=40.2;q=r-1.18;rows=[];ms=[]
    def ring(x,q,m):rows.append([P(x,2*pi*j/NR,0,q,k(x)) for j in range(NR)]);ms.append(m)
    ring(x,q,3)
    while x>30.2:
        for dx,dq,m in((.0,0,3),(-.42,.0,3),(-.445,-.012,4),(-.475,-.012,3),(-.50,-.12,6),(-.64,-.12,6),(-.665,.0,6)):ring(x+dx,q+dq,m)
        x-=.72;q-=.03
    ring(29.6,q,3);ogrid(rows,ms[1:],True,False)
    # the end wall: rings of doors round a dim lamp
    lathe([(29.62,q+.02),(29.75,q*.72),(30.00,q*.70),(30.00,q*.66),(29.70,q*.64),(29.70,q*.36),(29.95,q*.34),(29.95,q*.27),(29.60,q*.25),(29.60,.02)],[2,1,1,1,2,1,1,1,4],72,.1,flip=False)
    # berths near the mouth: arms that reach in and hold ships, a lamp on each
    for i in range(2 if LITE else 5):
        x=39.35-i*.72;q=r-1.18-.03*(40.2-x)/.72
        for j in range(12):
            a=2*pi*(j+.5*(i%2))/12;p=V(P(x,a,0,q,k(x)));o=len(VS)
            blk(-.06,.06,-.035,.035,0,.20,6,.01,.05,2,1);blk(-.13,.13,-.05,.05,.20,.23,6,.008,0,2,1);blk(.06,.07,-.03,.03,.05,.09,4,.002,0,0,1)
            u=V((0,-p.y,-p.z)).normalized();t=V((0,-u.z,u.y))
            for n in range(o,len(VS)):v=VS[n];VS[n]=tuple(p+V((v[0],0,0))+t*v[1]+u*v[2])
    RL=rad(38.7) # the lip's radius
def core(x0,x1,w,zb,zt,c=.7,m=2,caps=True):
    q=[(w,zb+c),(w,zt-c),(w-c,zt),(-w+c,zt),(-w,zt-c),(-w,zb+c),(-w+c,zb),(w-c,zb)];solid([[(x,y,z) for y,z in q] for x in(x0,x1)],m,caps)
    for s in(1,-1):
        for z0,z1,sg in((zt-c,zt,1),(zb+c,zb,-1)):
            n=int((x1-x0)/(1.5 if LITE else .7))
            for i in range(n):x=x0+(x1-x0)*(i+.1)/n;l=(x1-x0)/n*.8;p=[(s*(w+.10),z0-sg*.05),(s*(w-c-.02),z1+sg*.10),(s*(w-c-.02),z1-sg*.2),(s*(w-.15),z0-sg*.05)];add([(xx,y,z) for xx in(x,x+l) for y,z in p],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],0,True)
def deck(x0,x1,w,zb,zt,c,mn,hh,d=8,top=True,low=True,front=True):
    core(x0,x1,w,zb,zt,c)
    for s in(1,-1):clad(x0+.15,x1-.15,zb+c+.05,zt-c-.05,s*w,1,s,d,mn,hh)
    if top:clad(x0+.15,x1-.15,-w+c+.1,w-c-.1,zt,2,1,d,mn*1.35,hh)
    if low:clad(x0+.15,x1-.15,-w+c+.1,w-c-.1,zb,2,-1,d-1,mn*1.5,hh)
    if front:clad(-w+.2,w-.2,zb+c*.6,zt-c*.6,x1,0,1,d-2,mn*1.1,hh)
    clad(-w+.2,w-.2,zb+c*.6,zt-c*.6,x0,0,-1,d-3,mn*1.3,hh)
def drum(x,y,z,q_,h,cap):
    pf=[(-.3,q_)]
    for t in range(4):b=h*(t+1)/4.;w_=q_*(1-.09*t);pf+=[(b-h/4+.02,w_),(b-.16,w_),(b-.14,w_*1.09),(b-.02,w_*1.09)]
    pf+=[(h,q_*.62),(h+q_*.34,q_*.55),(h+q_*.36,q_*.62),(h+q_*.44,q_*.62),(h+q_*.46,q_*.46),(h+cap,.05),(h+cap*1.12,.012)]
    solid(cone((x,y,z),pf,18,0),([0]+[0,1,1,0]*4+[0,0,1,1,1,5,1,1,1])[:len(pf)-1])
    for t in range(6):b=t*pi/3+.2;tube([(x+math.cos(b)*q_*1.12,y+math.sin(b)*q_*1.12,z-.1),(x+math.cos(b)*q_*1.0,y+math.sin(b)*q_*1.0,z+h)],.05,1,4)
    for t in range(12):
        b=t*pi/6;o_=len(VS);window((q_*.955,0,z+h*.30),.075,h*.15,0,1,4,.3)
        for i_ in range(o_,len(VS)):X,v,u=VS[i_];c_,s_=math.cos(b),math.sin(b);VS[i_]=(x+X*c_-v*s_,y+X*s_+v*c_,u)
def nave():
    """the great church: x 9 to 37, its foot at z = 0"""
    # ---- the nave: walls with tall windows, a steep bronze roof, a ridge of pinnacles
    x0,x1=9.0,36.4;w,z0,z1,zr=1.75,0.,5.4,7.7;n=20;dx=(x1-x0)/n
    for a,b,c in((x0,x1,z0),):solid([[(x,w,c),(x,w,z1),(x,0,zr),(x,-w,z1),(x,-w,c)] for x in(a,b)],2)
    for s in(1,-1):
        for i in range(n*2): # roof in ribbed strips
            x=x0+dx/2*(i+.06);l=dx/2*.88;p=[(s*(w+.22),z1-.16),(s*.03,zr+.12),(s*.03,zr-.1),(s*(w-.1),z1-.25)];add([(xx,y,z) for xx in(x,x+l) for y,z in p],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],5,True)
        blk(x0,x1,min(s*w,s*(w+.26)),max(s*w,s*(w+.26)),z1-.42,z1-.2,1,.04,0,1,s)
        # the aisle: a lower roof along the nave's foot
        solid([[(x,s*(w-.1),3.6),(x,s*2.75,2.7),(x,s*2.75,.6),(x,s*(w-.1),.6)] for x in(x0,x1)],5)
        for i in range(n):
            x=x0+dx*(i+.5)
            for q in(-.26,.26):window((x+q*dx,s*(w+.0),3.75),.13,1.18,1,s)
            for q in(-.3,0,.3):window((x+q*dx,s*2.75,1.72),.07,.72,1,s)
        for i in range(n+1): # piers with pinnacles; two flying arches from each to the wall
            x=x0+dx*i;y=s*3.25;big=i%4==0;h=2.9 if big else 2.2
            blk(x-.16,x+.16,min(y-s*.45,y+s*.22),max(y-s*.45,y+s*.22),-.2,1.3+h,1 if big else 0,.04,0,2,1,.9)
            solid(cone((x,s*3.12,1.3+h),[(-.05,.24),(.45,.22),(.47,.28),(.53,.28),(.55,.18),(1.65 if big else 1.25,.01)],4,1),[0,1,1,1,5])
            for zt,zo,t in((4.95,3.9,.15),(3.7,3.0,.12)):
                Q=[];m=7
                for k in range(m+1):
                    u=k/m;yy=3.1+(w-.03-3.1)*u;zz=zo+(zt-zo)*math.sin(u*pi/2);Q.append((s*yy,zz))
                add([(x+a,y_,z_+b) for y_,z_ in Q for a,b in((-.07,t),(.07,t),(.07,-t*(1.6)),(-.07,-t*1.6))],[(4*k+j,4*k+(j+1)%4,4*k+4+(j+1)%4,4*k+4+j) for k in range(m) for j in range(4)],1)
    for i in range(n*2+1):
        x=x0+dx/2*i;h=.9 if i%8==0 else .45;solid(cone((x,0,zr),[(-.1,.12),(h*.4,.10),(h*.42,.14),(h*.5,.14),(h*1.3,.01)],4,1),1)
    # ---- the crossing: a broad tower, the tallest spire; transepts to both sides
    spire(24.2,0,5.6,3.3,9.4,win=4,n=8)
    for x,y,h in((22.5,1.6,5),(22.5,-1.6,5),(25.9,1.6,5),(25.9,-1.6,5)):spire(x,y,5.0,.7,h,pin=False)
    for s in(1,-1):
        solid([[(24.2+a,y,z) for a,z in((1.35,-.6),(1.35,5.0),(0,6.9),(-1.35,5.0),(-1.35,-.6))] for y in(0,s*4.3)],[0])
        for a in(1,-1):
            for i in range(8):
                y=s*(1.7+i*.33);p=[(24.2+a*1.55,4.85),(24.2+a*.03,7.02),(24.2+a*.03,6.8),(24.2+a*1.3,4.8)];add([(X,yy,z) for yy in(y,y+s*.28) for X,z in p],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],5,True)
            spire(24.2+a*1.5,s*4.3,.2,.8,8.4,pin=True,win=1)
        rose(24.2,s*4.32,4.7,.85,1,s)
        for q in(-.8,-.4,0,.4,.8):window((24.2+q,s*4.3,1.7),.13,1.7,1,s)
    for x,h in((13.4,5.2),(18.6,5.8),(31.0,6.0)):spire(x,0,6.7,1.25,h,win=2,n=8)
    # ---- the west front, high over the mouth: gable, rose window, twin towers
    XF=37.0;solid([[(X,2.7,-1.2),(X,2.7,6.2),(X,0,8.9),(X,-2.7,6.2),(X,-2.7,-1.2)] for X in(35.6,XF)],0);blk(XF-.1,XF+.14,-2.8,2.8,6.0,6.2,1,.03,0,0,1)
    rose(XF+.01,0,4.55,1.15,0,1);window((XF,0,6.45),.2,1.7,0,1)
    for q in(-1.7,-.85,0,.85,1.7):
        w_=.30;o_=len(VS);window((XF,q,.25),.27,2.55,0,1,4,.3)
    for i in range(9):window((XF,(i-4)*.5,3.05),.07,.36,0,1,4,.3) if 0 else None
    for s in(1,-1):
        for i in range(9):solid(cone((XF-.1,s*(2.7-i*.30),6.2+i*.30),[(-.1,.09),(.35,.08),(.36,.12),(.42,.12),(.9,.01)],4,1),1)
        for q in(.5,1.05):window((XF,s*q,6.4),.12,1.35-q*.65,0,1)
        spire(36.0,s*4.0,-1.6,2.2,15.4,win=3,n=8);spire(33.9,s*4.05,-.6,.9,7.4,win=1)
    solid(cone((XF-.2,0,8.8),[(-.1,.2),(.5,.15),(.52,.24),(.6,.24),(2.0,.01)],8,1),1)
def crown():
    # ---- the mouth's crown: a ring of small towers standing out from the lip, pinnacles that point ahead, windows round it
    for j in range(20):
        a_=2*pi*(j+.5)/20;big=j%2==0
        if abs(((a_+pi)%(2*pi))-pi)>.55:at(a_,39.0,lambda:spire(39.0,0,.16,.36 if big else .24,1.2 if big else .6,5 if big else 1,1,pin=big,win=1 if big else 0))
    for j in range(36):
        a_=2*pi*(j+.5)/36;y_,z_=sec(a_);q=RL-.12;solid(cone((40.3,y_*q,z_*q),[(-.1,.07),(.26,.095),(.5 if j%2 else .7,.01)],4,1,0,1),1)
    for j in range(84):
        a_=2*pi*(j+.5)/84;o_=len(VS);window((40.47,0,-.16),.05,.32,0,1,4,.35);y_,z_=sec(a_);q=RL-.70;c_,s_=math.cos(a_),math.sin(a_)
        for i in range(o_,len(VS)):X,v,u=VS[i];VS[i]=(X,y_*q+v*c_+u*s_,z_*q-v*s_+u*c_)
def ship():
    barrel()
    # ---- freighter: broad slab-sided decks stacked round the barrel, which sticks out of their front like a muzzle; every side is clad in machinery
    deck(-6,28.5,8.6,-2.3,1.9,.8,.62,(.06,.5),9)
    deck(-4.5,24.5,6.2,1.7,4.7,.7,.60,(.06,.45),8,low=False)
    deck(-3,17.5,4.4,4.5,6.3,.5,.55,(.06,.4),7,low=False)
    deck(-3.5,23,5.6,-4.5,-2.1,.8,.70,(.08,.5),7,top=False)
    # shoulders: where the front of the wide deck steps back beside the barrel
    for s in(1,-1):
        for X0,X1,Y0,Y1,Z0,Z1 in((28.3,31.8,5.4,8.2,-1.9,1.2),(31.6,33.6,5.7,7.6,-1.3,.7),(24.3,29.4,3.9,5.9,1.7,3.7)):
            blk(X0,X1,*sorted((s*Y0,s*Y1)),Z0,Z1,0,.16,0,0,1,.92);clad(X0+.1,X1-.25,Z0+.15,Z1-.15,s*Y1*.985,1,s,5,.4,(.05,.35));clad(X0+.1,X1-.25,*sorted((s*(Y0+.15),s*(Y1-.15))),Z1*.985,2,1,5,.4,(.05,.35));clad(*sorted((s*(Y0+.3),s*(Y1-.3))),Z0+.3,Z1-.3,X1,0,1,4,.35,(.04,.25))
    # the bridge: a low armoured brow with one long band of windows, under the right shoulder of the barrel only
    blk(31.5,36.2,-8.0,-5.9,-1.1,.6,0,.25,0,0,1,.8);blk(35.2,36.5,-7.6,-6.3,-.6,.3,1,.1,0,0,1,.9)
    for q in range(9):window((36.5,-7.5+q*.135,-.12),.045,.22,0,1,4,.3)
    clad(31.8,35.6,-7.7,-6.2,.52,2,1,5,.3,(.05,.4));tube([(33,-6.9,.6),(33,-6.9,3.4)],.05,1,5);tube([(34.2,-6.5,.6),(34.2,-6.5,2.5)],.035,1,5)
    # left: a long arm of girders with a crane head
    for y in(6.3,7.3):
        for z in(-.8,.1):tube([(33.4,y,z),(41.5,y,z)],.075,1,5)
    for q in range(14):
        x=33.4+q*.58
        for z in(-.8,.1):tube([(x,6.3 if q%2 else 7.3,z),(x+.58,7.3 if q%2 else 6.3,z)],.04,1,4)
        for y in(6.3,7.3):tube([(x,y,-.8 if q%2 else .1),(x+.58,y,.1 if q%2 else -.8)],.04,1,4)
    blk(41.2,43.0,6.0,7.6,-1.3,.6,0,.15,0,0,1);clad(6.1,7.5,-1.2,.5,43.0,0,1,4,.3,(.05,.35));tube([(42.3,6.8,-1.3),(42.3,6.8,-3.2)],.07,1,5);blk(42.0,42.6,6.5,7.1,-3.6,-3.2,1,.08,0,2,-1)
    # two engines as big as the hull is wide, slung out on short thick wings
    for s in(1,-1):
        solid([[(x,s*8.0,z+.4*0) for x,z in((-5,1.2),(17,1.2),(17,-1.4),(-5,-1.4))],[(x,s*11.2,z) for x,z in((-6,.9),(13,.9),(13,-1.5),(-6,-1.5))]],0)
        clad(-4.6,14,*sorted((s*8.6,s*10.7)),1.02,2,1,7,.6,(.06,.4))
        Y=s*12.2;oc=lambda x,q_,h:[(x,Y+u*q_,-.35+v*h) for u,v in((1,-.55),(1,.55),(.6,1),(-.6,1),(-1,.55),(-1,-.55),(-.6,-1),(.6,-1))]
        solid([oc(-8.5,1.9,2.3),oc(-7.6,2.35,2.75),oc(11.5,2.35,2.75),oc(13.4,2.0,2.3),oc(14.2,1.55,1.8)],[0,2,0,1])
        clad(-7.4,11.3,-1.8,1.1,Y+s*2.35,1,s,8,.6,(.06,.45));clad(-7.4,11.3,Y-1.35,Y+1.35,2.4,2,1,7,.6,(.06,.45));clad(-7.4,11.3,Y-1.35,Y+1.35,-3.1,2,-1,6,.7,(.06,.4))
        for q in range(4): # intakes, one above the other
            z=-1.5+q*.72;blk(14.0,14.75,Y-1.15,Y+1.15,z,z+.5,1,.08,0,0,1);blk(14.7,14.8,Y-.95,Y+.95,z+.1,z+.4,2,.02,0,0,1)
        for x in(-6.3,-3.9,-1.5,.9,3.3,5.7,8.1,10.5):grid([oc(x+d_,2.35*e_,2.75*e_) for d_,e_ in((-.16,.96),(-.14,1.07),(.14,1.07),(.16,.96))],1,True)
        R=[] # its bell
        for x,q_ in((-8.3,1.0),(-9.0,1.15),(-10.1,1.65),(-11.4,1.85),(-11.48,1.85),(-11.4,1.68),(-10.0,1.4),(-9.0,.7),(-9.0,.02)):R.append(oc(x,q_,q_*1.12))
        grid(R,[1,0,0,1,1,2,2,2],True)
        for x in(-9.6,-10.2,-10.8):e_=1.3+(-x-9.0)*.27;grid([oc(x+d_,e_*f_,e_*f_*1.12) for d_,f_ in((.07,.9),(.06,1.04),(-.06,1.04),(-.07,.9))],1,True)
        for x,h in((-5,1.6),(1.5,2.4),(8,1.9)):spire(x,Y,2.4,.6,h*1.3,1,1,pin=False)
        for x in(-2,4,10):tube([(x,s*6.0,2.6),(x,s*8.6,2.1),(x,s*10.4,2.2),(x,Y,2.7)],.16,1,6);tube([(x+.45,s*6.0,2.3),(x+.45,s*8.6,1.8),(x+.45,s*10.6,1.9)],.08,1,5)
    # stern: a wall of round bells between them
    for y in(-5.4,-1.8,1.8,5.4):solid(cone((-6.0,y,-.2),[(0,.5),(.5,.7),(1.6,1.25),(2.0,1.3),(2.06,1.3),(2.0,1.2),(1.0,.7),(.3,.3),(.3,.01)],18,1,0,-1),[1,0,1,1,1,2,2,2],False,False)
    for q in range(6):solid(cone((-4.6,-3.8+q*1.5,3.2),[(0,.25),(.4,.35),(1.1,.55),(1.15,.55),(1.1,.47),(.3,.15),(.3,.01)],12,1,0,-1),[1,0,1,1,2,2],False,False)
    # the refinery on its back: drums in tiers under steep caps, tied by pipes; between them stacks and tanks
    DR=[(-.6,2.4,6.2,1.25,3.6,4.2),(-.9,-2.3,6.2,1.15,3.0,3.6),(4.2,-2.2,6.2,1.35,4.3,4.8),(4.4,2.6,6.2,1.0,2.6,3.0),(9.2,-4.9,4.6,.95,2.6,2.8),(12.6,5.0,4.6,1.05,3.2,3.4),(19.5,4.3,4.6,1.0,2.4,3.2),(20.2,-4.3,4.6,.9,2.0,2.8)]
    for q in DR:drum(*q)
    for u,v in((0,1),(1,2),(0,3),(2,3),(2,4),(3,5),(5,6),(4,7)):
        U_,W_=DR[u],DR[v]
        for t in(.35,.42,.75):z=min(U_[2]+U_[4]*t,W_[2]+W_[4]*t);tube([(U_[0],U_[1],z),((U_[0]+W_[0])/2,(U_[1]+W_[1])/2,z+.22),(W_[0],W_[1],z)],.05 if t<.7 else .10,1,5)
    for x,y,z in((1.8,.3,6.3),(2.3,-.6,6.3),(-2.2,0,6.3),(7.0,3.3,6.3),(7.6,2.6,6.3),(6.9,-3.4,6.3),(15,-5.2,4.7),(16,-4.8,4.7),(9,5.3,4.7),(22.4,-1.4,4.7),(22.8,1.2,4.7)):
        q_=R_.uniform(.2,.34);h=R_.uniform(1.0,2.4);solid(cone((x,y,z-.1),[(0,q_),(h,q_),(h+.05,q_*1.2),(h+.15,q_*1.2),(h+.2,q_*.8),(h+.4,q_*.7)],10,0),[0,1,1,1,2])
    for x,z in((-2.4,3.6),(1.4,3.6),(5.4,3.6),(9.4,3.6)): # round tanks in cradles down the right side
        for q in(-1,):solid(cone((x+2,q*7.3,2.75),[(-.85*math.cos(t),max(.02,.85*math.sin(t))) for t in np.linspace(.02,pi-.02,9)],16,0),0,False);blk(x+1.6,x+2.4,q*7.3-.5,q*7.3+.5,1.7,2.2,1,.06,.1,2,1)
    # pipes along the decks, outside everything
    for s in(1,-1):
        for y,z,q_ in((8.95,-.7,.13),(8.95,-.35,.07),(8.92,.45,.10),(6.55,2.7,.11),(6.55,3.0,.06),(6.5,3.7,.08)):
            x=-5.2;e_=27.8 if y>8 else 24;pt_=[(x,s*y,z)]
            while x<e_:x+=R_.uniform(1.4,3.6);zz=z+R_.uniform(-.14,.14);pt_+=[(min(x,e_),s*y,pt_[-1][2]),(min(x+.16,e_+.2),s*y,zz)]
            tube(pt_,q_,1,5)
    # ---- cathedral, grown over the freighter: pointed windows along the decks, piers with flying arches from deck to deck
    for s in(1,-1):
        for i in range(17):
            x=-3.9+i*1.75;big=i%4==0;y=s*7.7;h=1.9 if big else 1.3
            blk(x-.15,x+.15,*sorted((s*7.4,s*8.0)),1.6,1.8+h,1,.04,0,2,1,.9);solid(cone((x,s*7.7,1.8+h),[(-.05,.24),(.30,.20),(.32,.27),(.40,.27),(1.5 if big else 1.0,.01)],4,1),[0,1,1,5])
            Q=[(s*(7.5+(6.1-7.5)*u),1.8+h*.75+(4.45-1.8-h*.75)*math.sin(u*pi/2)) for u in(0,.25,.5,.75,1)];add([(x+c_,y_,z_+b_) for y_,z_ in Q for c_,b_ in((-.08,.13),(.08,.13),(.08,-.2),(-.08,-.2))],[(4*t+q,4*t+(q+1)%4,4*t+4+(q+1)%4,4*t+4+q) for t in range(4) for q in range(4)],1)
            if i<16 and s>0 or i>9 and i<16:
                for q in(.45,.85,1.25):window((x+q,s*6.24+s*.12,2.45),.11,1.25,1,s,4,.3)
            if i<16:
                for q in(.35,.65,.95,1.25):window((x+q,s*8.64+s*.1,-1.35),.065,.5,1,s,4,.3)
        for i in range(24):window((-2.4+i*.84,s*4.42+s*.12,4.95),.09,.85,1,s,4,.3)
    for i in range(12):solid(cone((-5.8+i*3.0,8.0*(1 if i%2 else -1),1.75),[(-.1,.15),(.5,.12),(.52,.18),(.6,.18),(1.3,.01)],4,1),1)
    # ---- the nave along its back
    _o=len(VS)
    nave()
    for i in range(_o,len(VS)):X,y_,z_=VS[i];VS[i]=(22.6-(37.0-X)*.40,y_*.40,z_*.40+4.75)
    crown()
    # patches of machinery over the barrel's plates where it leaves the hull, pipes along it, girdles
    for a_ in(.45,-.45,1.15,-1.15,2.25,-2.25,2.75):
        for x,l in((26.6,1.9),(30.4,2.2),(34.6,1.6)):
            w_=R_.uniform(.4,.75);x+=R_.uniform(-.5,.9);at(a_,x+l/2,lambda:(blk(x-.1,x+l+.1,-w_-.08,w_+.08,-.2,.13,2,.03,.1,2,1),clad(x,x+l,-w_,w_,.13,2,1,6,.2,(.04,.36))))
    for a_ in(.12,.85,-.85,1.62,-1.62,2.0,-2.0,2.5,-2.5):tube([P(24+i*13.6/12,a_,.24+.03*(i%2)) for i in range(13)],R_.uniform(.06,.12),1,5)
    for x in(28.9,33.2,37.0):lathe([(x-.22,rad(x)-.1),(x-.20,rad(x)+.30),(x+.20,rad(x)+.30),(x+.22,rad(x)-.1)],1,40)
    for x,y,z,w_,h in((22.9,2.4,4.6,.8,2.8),(22.9,-2.5,4.6,.8,3.2),(27.2,4.9,3.6,.7,2.2),(26.4,-4.9,3.6,.7,2.6),(14.9,0,6.2,1.0,3.6),(11.2,0,6.2,1.1,4.4)):spire(x,y,z,w_,h,win=1)
    # ---- below: a keel deep under the decks, spires that hang like roots, landing gear for docks
    for x,y,w_,h in((-1.5,0,1.3,3.4),(3.5,2.6,.9,2.4),(3.8,-2.6,.9,2.8),(8.5,0,1.6,5.4),(14,2.2,.9,2.8),(14.4,-2.3,.9,3.2),(19.2,0,1.2,4.0)):spire(x,y,-4.4,w_,h,1,-1,pin=w_>1.2)
    for x,y,z,h in((-4,-5.2,4.6,3.6),(-3.6,5.2,4.6,2.8),(16.6,3.6,6.2,3.0),(26.8,-7.6,1.8,3.2)):
        tube([(x,y,z),(x,y,z+h)],.05,1,5)
        for k_ in(.5,.7,.85):tube([(x-.35*(1.2-k_),y,z+h*k_),(x+.35*(1.2-k_),y,z+h*k_)],.025,1,4)
def rose(x,y,z,r,face,s):
    """round window: light behind twelve petals of stone"""
    P=lambda a,b,d:(x+a,y+s*d,z+b) if face==1 else (x+s*d,y+a,z+b);c=lambda t,q,d:P(math.cos(t)*q,math.sin(t)*q,d)
    add([c(2*pi*j/36,r,.03) for j in range(36)],[tuple(range(36))],4);FS_fix(0,face,s)
    for q0,q1,d in((r*.98,r*1.2,.14),(r*.60,r*.66,.09),(r*.22,r*.30,.10)):grid([[c(2*pi*j/36,q,h) for j in range(36)] for q,h in((q0,.0),(q0,d),(q1,d),(q1,0))],1,True)
    for i in range(12):
        t=2*pi*i/12;a,b=(math.cos(t),math.sin(t));n=(-b,a);e=.022*r/.9
        add([P(a*q+n[0]*k,b*q+n[1]*k,d) for q in(r*.28,r*1.0) for k,d in((-e,0),(-e,.09),(e,.09),(e,0))],[(0,1,5,4),(1,2,6,5),(2,3,7,6)],1)
        t+=pi/12;m=[c(t,r*.80,0)];grid([[P(math.cos(t)*r*.81+math.cos(2*pi*j/10)*q,math.sin(t)*r*.81+math.sin(2*pi*j/10)*q,d) for j in range(10)] for q,d in((r*.13,0),(r*.13,.08),(r*.175,.08),(r*.175,0))],1,True)
def outward():
    """turns every piece so that its faces look to the open side: whichever side lets more rays out"""
    bvh=BVHTree.FromPolygons([V(v) for v in VS],FS);rng=np.random.default_rng(3);D=[V(d/np.linalg.norm(d)) for d in rng.normal(size=(10,3))];vote={}
    for f,g,cv in zip(FS,GR,CV):
        if cv:continue
        p=[V(VS[i]) for i in f];n=(p[1]-p[0]).cross(p[2]-p[0])+(p[2]-p[0]).cross(p[-1]-p[0])
        if n.length<1e-9:continue
        ar=n.length;n.normalize();c=sum(p,V())/len(p);s=0
        for d in D:
            if d.dot(n)<0:d=-d
            for k in(1,-1):t=bvh.ray_cast(c+n*k*.01,d*k,9.)[3];s+=k*(1 if t is None else t/9.)
        vote[g]=vote.get(g,0)+s*ar
    for i,g in enumerate(GR):
        if vote.get(g,0)<0:FS[i]=FS[i][::-1]
    print('RES turned',sum(v<0 for v in vote.values()),'of',len(vote),'pieces')
def mesh():
    ship();print('RES most',sorted(TALLY.items(),key=lambda t:-t[1])[:22]);outward();me=bpy.data.meshes.new('mothership');me.from_pydata(VS,[],FS);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    for i in range(16):me.materials.append(bpy.data.materials.new('m%d'%i))
    me.polygons.foreach_set('material_index',MT);me.update();me.set_sharp_from_angle(angle=math.radians(32));ob=bpy.data.objects.new('mothership',me);bpy.context.scene.collection.objects.link(ob);return ob
def ao(me,ps,ns,n=40,reach=9.):
    bvh=BVHTree.FromPolygons([v.co for v in me.vertices],[p.vertices for p in me.polygons]);rng=np.random.default_rng(1);D=rng.normal(size=(n,3));D/=np.linalg.norm(D,axis=1)[:,None];o=np.zeros(len(ps))
    for i,(p,m) in enumerate(zip(ps,ns)):
        m=V(m);q=V(p)+m*.02;h=w=0
        for d in D:
            d=V(d);c=d.dot(m)
            if c<0:d=-d;c=-c
            if c<.08:continue
            w+=c;t=bvh.ray_cast(q,d,reach)[3];h+=c*(1 if t is None else min(1,t/reach)**.7)
        o[i]=h/w
    return o
bpy.ops.wm.read_factory_settings(use_empty=True)
def main():
    ob=mesh();me=ob.data;me.calc_loop_triangles();print('RES tris',len(me.loop_triangles),'verts',len(me.vertices))
    if A[0]=='pack':
        cn=np.array([c.vector for c in me.corner_normals]);co=np.array([v.co for v in me.vertices]);K={};out=[];idx=[];ch=[[0,0]] # split into parts of up to 65536 corners: [first corner, first index]
        for t in me.loop_triangles:
            m=t.material_index;sd=GR[t.polygon_index]*97%251
            if len(out)-ch[-1][0]>65500:ch.append([len(out),len(idx)]);K={}
            for l in t.loops:
                v=me.loops[l].vertex_index;n=tuple(int(round(x*127)) for x in cn[l]);k=(v,n,m,sd)
                if k not in K:K[k]=len(out)-ch[-1][0];out.append((co[v],cn[l],m,sd))
                idx.append(K[k])
        o=ao(me,[q[0] for q in out],[q[1] for q in out]);b=np.zeros(len(out),dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',3),('_','u1')])
        b['p']=np.round(np.array([q[0] for q in out])*SC).astype(int);b['n']=np.round(np.array([q[1] for q in out])*127);b['m']=[q[2] for q in out];b['_']=[q[3] for q in out];b['a']=np.round(np.clip(o,0,1)*255)
        raw=b.tobytes()+np.array(idx,'<u2').tobytes();h=dict(v=len(out),n=len(idx),s=SC,ch=ch)
        if PAL.get(OPT):h['pal']=PAL[OPT]
        open(A[1],'w').write('// ---------- the mothership, 1 = 400 m, made in Blender by models/mothership/mothership.py: 12 bytes per corner (place, material, shade, normal, number of its piece), then the triangles ----------\nMSH_MESH=['+json.dumps(h,separators=(',',':'))+',"'+base64.b64encode(raw).decode()+'"];\n');print('RES',h,len(raw)//1024,'KB')
        if len(A)>2:bpy.ops.wm.save_as_mainfile(filepath=A[2],compress=True)
    else:
        sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=True;sc.render.resolution_x=960;sc.render.resolution_y=460;w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.03,.03,.05,1)
        for i,(c,r,e) in enumerate((((.16,.15,.14),.6,0),((.24,.22,.19),.5,0),((.03,.03,.034),.7,0),((.07,.07,.075),.6,0),((1,.6,.25),.5,5),((.10,.085,.05),.45,0),((.14,.13,.12),.6,0))):
            for t in(me.materials[i],me.materials[i+8]):
              t.use_nodes=True;b=t.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=.3
              if e:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=e
        l=bpy.data.lights.new('s','SUN');l.energy=5;l.angle=.01;lo=bpy.data.objects.new('s',l);sc.collection.objects.link(lo);lo.rotation_euler=V((.55,-.5,.65)).to_track_quat('Z','Y').to_euler()
        cd=bpy.data.cameras.new('c');cd.clip_end=500;co=bpy.data.objects.new('c',cd);sc.collection.objects.link(co);sc.camera=co
        for n,p,t,f in CAMS or(('a',(62,-40,17),(15,0,1),30),('b',(62,8,3),(36,0,2),26),('c',(-34,-30,16),(8,0,1),32),('d',(44,34,9),(18,0,1),28)):
            co.location=p;co.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler();cd.lens=f;sc.render.filepath=A[1]+n+'.png';bpy.ops.render.render(write_still=True)
if __name__=='__main__':main()
