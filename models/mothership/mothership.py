"""The mothership the Hammer comes from: a 15 km cathedral of a freighter. 1 unit = 250 m, x = towards the bow, z up; the great door is at x = XM.
Stern: a slab-sided engine block with refinery towers. Middle: a nave with flying buttresses over a greebled hull, tanks and barrels hung on its flanks. Bow: a west front with twin towers, a rose window and a pointed door over a ram.
python3 mothership.py pack <js file> [blend]      the game's data (positions, normals, baked sky occlusion, material, indices)
python3 mothership.py look <picture prefix>       pictures to judge the shape"""
import bpy,sys,os,math,random,json,base64
import numpy as np
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
pi=math.pi;R_=random.Random(5);A=sys.argv[1:];XM=50.;SC=500
# materials: 0 hull, 1 trim, 2 dark, 3 inside of the door, 4 lamps and windows, 5 bronze roofs, 6 ribs inside the door
VS=[];FS=[];MT=[];GR=[];CV=[]
def add(vs,fs,m,conv=False):
    """conv: a solid without hollows; its faces are turned away from its middle. All others are turned by outward()"""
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
    for h,e,k in((lo,0,1.),(hi-s*b,0,top),(hi,b,top)):
        r=[]
        for a,c in((0,0),(1,0),(1,1),(0,1)):
            p=[0]*3;p[face]=h;p[u]=cu+(L[u][a]+(e if a==0 else -e)-cu)*k;p[v]=cv+(L[v][c]+(e if c==0 else -e)-cv)*k;r.append(tuple(p))
        R.append(r)
    n=4;f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(2) for j in range(4)]+[(8,9,10,11)];add([p for r in R for p in r],f,m,True)
def cone(c,prof,n,m,ax=2,s=1,rot=0.,sq=(1,1)): # turned shape along an axis: prof = (along, radius)
    R=[]
    for h,r in prof:
        q=[]
        for j in range(n):
            t=2*pi*(j+.5)/n+rot;p=[0]*3;u,v=[(1,2),(2,0),(0,1)][ax];p[ax]=c[ax]+s*h;p[u]=c[u]+math.cos(t)*r*sq[0];p[v]=c[v]+math.sin(t)*r*sq[1];q.append(tuple(p))
        R.append(q)
    return R
def solid(R,m,caps=True,conv=True):grid(R,m,True,caps,conv)
def tube(pts,r,m,n=6):
    rows=[]
    for i,p in enumerate(pts):
        p=V(p);d=(V(pts[min(i+1,len(pts)-1)])-V(pts[max(i-1,0)])).normalized();a=d.cross(V((0,.3,1))).normalized();b=d.cross(a);rows.append([tuple(p+a*math.cos(2*pi*j/n)*r+b*math.sin(2*pi*j/n)*r) for j in range(n)])
    grid(rows,m,True,False,len(pts)==2)
def arch(w,zb,zs,n=8,k=2.):
    """outline of a pointed arch: (y,z) from the right foot up over the tip and down to the left foot"""
    R=k*w;t1=math.acos((R-w)/R);r=[(w,zb),(w,(zb+zs)/2)]+[(w-R+R*math.cos(t1*i/n),zs+R*math.sin(t1*i/n)) for i in range(n+1)];return r+[(-y,z) for y,z in r[:-1][::-1]]
def window(c,w,h,face,s,m=4,fr=.35):
    """lancet window: its light and the raised frame round it. c = middle of its foot on the wall"""
    o=arch(w,0,h-w*1.7,2);q=arch(w*(1+fr),-w*fr,h-w*1.7,2);o=[o[0]]+o[2:-2]+[o[-1]];q=[q[0]]+q[2:-2]+[q[-1]];P=lambda y,z,d:((c[0]+y,c[1]+s*d,c[2]+z) if face==1 else (c[0]+s*d,c[1]+y,c[2]+z))
    add([P(y,z,w*.12) for y,z in o],[tuple(range(len(o)))],m);FS_fix(c,face,s)
    grid([[P(y,z,d) for y,z in r] for r,d in((o,w*.1),(q,w*.5),(q,-.02))],1,True);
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
    if pin:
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
    for u0,v0,u1,v1 in cut(x0,a0,x1,a1,d,mn):
        k=R_.random()
        if k<.10:continue
        h=R_.uniform(*hh)*(1.8 if k>.9 else 1);L=lambda i,q0,q1:(min(at,at+s*q1),max(at,at+s*q1),u0+g+i,u1-g-i,v0+g+i,v1-g-i) if face==0 else (u0+g+i,u1-g-i,*((min(at,at+s*q1),max(at,at+s*q1),v0+g+i,v1-g-i) if face==1 else (v0+g+i,v1-g-i,min(at,at+s*q1),max(at,at+s*q1))))
        blk(*L(0,0,h),R_.choice((0,0,0,0,1,2)),.03,.06,face,s)
        i=min(u1-u0,v1-v0)
        if i>.5 and R_.random()<.6:
            for _ in range(R_.randint(1,3)):
                w,l=R_.uniform(.1,.35)*(u1-u0),R_.uniform(.1,.35)*(v1-v0);p,q=R_.uniform(u0+.06,u1-w-.06),R_.uniform(v0+.06,v1-l-.06);t=h+R_.uniform(.03,.14);z=(min(at,at+s*t),max(at,at+s*t))
                blk(*((*z,p,p+w,q,q+l) if face==0 else (p,p+w,*z,q,q+l) if face==1 else (p,p+w,q,q+l,*z)),R_.choice((0,1,1,2)),.02,0,face,s)
def ship():
    N=arch(1,0,0)
    # ---- the hull: three slab-sided boxes with cut corners, clad in blocks
    def core(x0,x1,w,zb,zt,c=.7,m=2,caps=True):
        q=[(w,zb+c),(w,zt-c),(w-c,zt),(-w+c,zt),(-w,zt-c),(-w,zb+c),(-w+c,zb),(w-c,zb)];solid([[(x,y,z) for y,z in q] for x in(x0,x1)],m,caps)
        for s in(1,-1):
            for z0,z1,sg in((zt-c,zt,1),(zb+c,zb,-1)): # the cut corners carry long ribbed roofs
                n=int((x1-x0)/.55)
                for i in range(n):
                    x=x0+(x1-x0)*(i+.1)/n;l=(x1-x0)/n*.8;p=[(s*(w+.10),z0-sg*.05),(s*(w-c-.02),z1+sg*.10),(s*(w-c-.02),z1-sg*.2),(s*(w-.15),z0-sg*.05)];add([(xx,y,z) for xx in(x,x+l) for y,z in p],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],5 if sg>0 else 0,True)
    core(1,13,5.0,-3.6,2.4,1.0);core(12.5,41,2.9,-2.7,1.7);core(40.5,48.5,4.0,-3.0,2.6,.8,2,False) # open: the way in runs through it
    for s in(1,-1):
        clad(1.2,12.8,-2.6,1.4,s*5.0,1,s,7);clad(13.2,40.4,-2.0,1.0,s*2.9,1,s,8,.3);clad(41,48.2,-2.2,1.8,s*4.0,1,s,6)
    clad(1.2,12.8,-4,4,-3.6,2,-1,6);clad(13.2,40.4,-2.2,2.2,-2.7,2,-1,7,.35,(.05,.5));clad(41,48.2,-3.2,3.2,-3.0,2,-1,5);clad(1.2,12.6,-4,4,2.4,2,1,6,.4,(.05,.4))
    # ---- stern: a wall of engines: three great square bells, eight round ones
    blk(-.2,1.1,-4.7,4.7,-3.3,2.1,1,.15,0,0,-1)
    for y in(-3,0,3):
        R=[];
        for x,r in((.2,.7),(-.4,.8),(-1.3,1.25),(-2.3,1.38),(-2.36,1.38),(-2.3,1.27),(-1.2,1.05),(-.5,.5),(-.5,.02)):
            c=r*.25;R.append([(x,y+a*r,.55+b*r) for a,b in((1,-.8),(1,.8),(.8,1),(-.8,1),(-1,.8),(-1,-.8),(-.8,-1),(.8,-1))])
        grid(R,[1,0,0,1,1,2,2,2],True)
        for x in(-.7,-1.1,-1.5,-1.9):q=1.0+(-x-.5)*.27+.1;grid([[(x+d,y+a*k*q,.55+b*k*q) for a,b in((1,-.8),(1,.8),(.8,1),(-.8,1),(-1,.8),(-1,-.8),(-.8,-1),(.8,-1))] for d,k in((.06,.9),(.05,1.03),(-.05,1.03),(-.06,.9))],1,True)
    for i in range(8):solid(cone((-.1,-4.1+i*1.17,-2.2),[(0,.2),(.35,.3),(1.0,.48),(1.05,.48),(1.0,.42),(.3,.15),(.3,.01)],14,1,0,-1),[1,0,1,1,2,2],False,False)
    # refinery towers on the engine block, tied with pipes and gantries
    TW=[(3.2,-3.2,1.7,7.5),(3.4,3.1,1.8,8.6),(7.4,-3.3,1.5,6.2),(7.9,3.3,1.5,6.9),(5.4,0,2.1,10.2),(10.9,-2.9,1.2,5.2),(11.0,2.8,1.2,5.6)]
    for x,y,w,h in TW:spire(x,y,2.4,w,h,win=3 if w>1.6 else 2)
    for (x,y,w,h),(X,Y,W,H) in((TW[0],TW[4]),(TW[1],TW[4]),(TW[2],TW[4]),(TW[3],TW[4]),(TW[0],TW[2]),(TW[1],TW[3]),(TW[2],TW[5]),(TW[3],TW[6])):
        for k in(.10,.13,.25):z=2.4+k*min(h,H)*1.1;tube([(x,y,z),((x+X)/2,(y+Y)/2,z+.25),(X,Y,z)],.055 if k<.2 else .1,1)
    for x,y in((1.9,0),(9.2,-1.1),(9.4,1.2),(9.9,0),(5.5,-3.8),(5.6,3.9)): # stacks and tanks among them
        r=R_.uniform(.28,.42);h=R_.uniform(1.2,2.6);solid(cone((x,y,2.3),[(0,r),(h,r),(h+.05,r*1.15),(h+.15,r*1.15),(h+.2,r*.8),(h+.5,r*.7)],14,0),[0,1,1,1,2])
    # ---- the nave: walls with tall windows, a steep bronze roof, a ridge of pinnacles
    x0,x1=12.6,47.5;w,z0,z1,zr=1.75,1.6,5.4,7.7;n=26;dx=(x1-x0)/n
    for a,b,c in((x0,41.,z0),(41.,x1,2.8)):solid([[(x,w,c),(x,w,z1),(x,0,zr),(x,-w,z1),(x,-w,c)] for x in(a,b)],2)
    for s in(1,-1):
        for i in range(n*2): # roof in ribbed strips
            x=x0+dx/2*(i+.06);l=dx/2*.88;p=[(s*(w+.22),z1-.16),(s*.03,zr+.12),(s*.03,zr-.1),(s*(w-.1),z1-.25)];add([(xx,y,z) for xx in(x,x+l) for y,z in p],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],5,True)
        blk(x0,x1,min(s*w,s*(w+.26)),max(s*w,s*(w+.26)),z1-.42,z1-.2,1,.04,0,1,s)
        # the aisle: a lower roof along the nave's foot
        solid([[(x,s*(w-.1),3.6),(x,s*2.75,2.7),(x,s*2.75,1.5),(x,s*(w-.1),1.5)] for x in(x0,x1)],5)
        for i in range(n):
            x=x0+dx*(i+.5)
            for q in(-.26,.26):window((x+q*dx,s*(w+.0),3.75),.13,1.18,1,s)
            for q in(-.3,0,.3):window((x+q*dx,s*2.75,1.72),.07,.72,1,s)
        for i in range(n+1): # piers with pinnacles; two flying arches from each to the wall
            x=x0+dx*i;y=s*3.25;big=i%4==0;h=2.9 if big else 2.2
            blk(x-.16,x+.16,min(y-s*.45,y+s*.22),max(y-s*.45,y+s*.22),.4,1.3+h,1 if big else 0,.04,0,2,1,.9)
            solid(cone((x,s*3.12,1.3+h),[(-.05,.24),(.45,.22),(.47,.28),(.53,.28),(.55,.18),(1.65 if big else 1.25,.01)],4,1),[0,1,1,1,5])
            for zt,zo,t in((4.95,3.9,.15),(3.7,3.0,.12)):
                P=[];m=7
                for k in range(m+1):
                    u=k/m;yy=3.1+(w-.03-3.1)*u;zz=zo+(zt-zo)*math.sin(u*pi/2);P.append((s*yy,zz))
                add([(x+a,y_,z_+b) for y_,z_ in P for a,b in((-.07,t),(.07,t),(.07,-t*(1.6)),(-.07,-t*1.6))],[(4*k+j,4*k+(j+1)%4,4*k+4+(j+1)%4,4*k+4+j) for k in range(m) for j in range(4)],1)
    for i in range(n*2+1):
        x=x0+dx/2*i;h=.9 if i%8==0 else .45;solid(cone((x,0,zr),[(-.1,.12),(h*.4,.10),(h*.42,.14),(h*.5,.14),(h*1.3,.01)],4,1),1)
    # ---- the crossing: a broad tower, the tallest spire; transepts to both sides
    spire(34.4,0,5.6,3.3,9.4,win=4,n=8)
    for x,y,h in((32.7,1.6,5),(32.7,-1.6,5),(36.1,1.6,5),(36.1,-1.6,5)):spire(x,y,5.0,.7,h,pin=False)
    for s in(1,-1):
        solid([[(34.4+a,y,z) for a,z in((1.35,1.2),(1.35,5.0),(0,6.9),(-1.35,5.0),(-1.35,1.2))] for y in(0,s*4.3)],[0])
        for a in(1,-1):
            for i in range(8):
                y=s*(1.7+i*.33);p=[(34.4+a*1.55,4.85),(34.4+a*.03,7.02),(34.4+a*.03,6.8),(34.4+a*1.3,4.8)];add([(X,yy,z) for yy in(y,y+s*.28) for X,z in p],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],5,True)
            spire(34.4+a*1.5,s*4.3,1.4,.8,7.2,pin=True,win=1)
        rose(34.4,s*4.32,4.7,.85,1,s)
        for q in(-.8,-.4,0,.4,.8):window((34.4+q,s*4.3,1.7),.13,1.7,1,s)
    for x,h in((17.5,5.2),(26.0,6.2),(42.0,5.6)):spire(x,0,6.7,1.25,h,win=2,n=8)
    # ---- the west front over the bow: orders of arches round the great door, rose window, gable, twin towers
    ZB,ZS=-1.5,.25;pr=[]
    def ring(x,w_,m,zb=ZB,k=2.):pr.append(([(x,y,z) for y,z in arch(w_,zb-(w_-1.3)*.25,ZS,8,k)],m))
    W0=2.55;front=[];
    for y,z in arch(W0,ZB-.31,ZS,8):front.append((XM-.15,y,z))
    def out(p,yy,zt,zb): # the same corner on the wall's edge
        _,y,z=p;cz=.6;d=V((y,z-cz));k=1/max(abs(d.x)/yy,(d.y/(zt-cz)) if d.y>0 else(-d.y/(cz-zb)));return(XM-.15,d.x*k,cz+d.y*k)
    wall=[out(p,3.4,7.0,-2.9) for p in front];grid([[(48.0,y,z) for _,y,z in wall],wall,front],[0,0],True,False,True)
    ring(XM-.15,W0,1);n_=6
    for i in range(n_):
        w_=W0-(i)*(W0-1.42)/n_;x=XM-.15-i*.10;ring(x+.10,w_-.01,1);ring(x+.10,w_-.09,1);ring(x-.04,w_-.13,0 if i%2 else 1);ring(x-.06,w_-.19,2)
    grid([r for r,_ in pr],[m for _,m in pr[1:]],True)
    # the way in: a vault with ribs, each with its line of lamps; it narrows towards a far wall of doors
    rows=[];ms=[]
    def rg(x,w_,m):rows.append([(x,y,z) for y,z in arch(w_,ZB+(1.3-w_)*.5,ZS,8)]);ms.append(m)
    x=XM-.75;w_=1.36;rg(x,w_,3)
    while x>XM-8.6:
        for d,e,m in((0,0,3),(-.30,0,3),(-.315,-.012,4),(-.335,-.012,3),(-.35,-.10,6),(-.44,-.10,6),(-.455,0,6)):rg(x+d,w_+e,m)
        x-=.50;w_-=.012
    rg(x,w_,3);grid(rows,ms[1:],True)
    e=arch(w_,ZB+(1.3-w_)*.5,ZS,8);add([(x,y,z) for y,z in e],[tuple(range(len(e)))],2);window((x+.02,0,-1.1),.42,2.2,0,1);
    for q in(-1,1):window((x+.02,q*.78,-1.1),.16,1.2,0,1)
    for i in range(12): # arms that hold ships
        X=XM-1.6-(i//2)*1.0;s=1 if i%2 else -1
        for zz in(-.75,.15):blk(X-.07,X+.07,min(s*.98,s*1.32),max(s*.98,s*1.32),zz-.05,zz+.05,6,.01,0,1,-s);blk(X-.16,X+.16,min(s*.95,s*1.0),max(s*.95,s*1.0),zz-.02,zz+.02,6,.005,0,1,-s);blk(X+.07,X+.08,min(s*1.02,s*1.10),max(s*1.02,s*1.10),zz-.02,zz+.02,4,.002,0,0,1)
    rose(XM-.15,0,5.65,.98,0,1)
    for i in range(13):
        y=(i-6)*.42
        if abs(y)>1.2:window((XM-.15,y,4.4),.10,1.0,0,1)
    blk(XM-.3,XM+.08,-3.4,3.4,6.85,7.05,1,.03,0,0,1);solid([[(X,2.6,7.0),(X,0,9.6),(X,-2.6,7.0)] for X in(47.4,XM-.2)],0)
    for s in(1,-1):
        for i in range(9):solid(cone((XM-.2,s*(2.6-i*.29),7.0+i*.29),[(-.1,.09),(.35,.08),(.36,.12),(.42,.12),(.9,.01)],4,1),1)
        for q in(.45,1.0):window((XM-.2,s*q,7.2),.13,1.5-q*.7,0,1)
        spire(48.7,s*4.35,-2.6,2.5,17.2,win=3,n=8);spire(46.0,s*4.3,2.4,1.1,6.0,win=1)
        for q in range(4):window((XM-.04,s*4.35-.75+q*.5,-2.0),.13,1.6,0,1)
    window((XM-.2,0,7.3),.2,1.7,0,1);solid(cone((XM-.3,0,9.5),[(-.1,.2),(.5,.15),(.52,.24),(.6,.24),(2.0,.01)],8,1),1)
    # machinery that has grown over the front: beside the door, over the towers' feet, round their shafts
    for s in(1,-1):
        clad(*sorted((s*2.62,s*3.3)),-2.6,4.2,XM-.15,0,1,6,.22,(.03,.2));clad(*sorted((s*3.2,s*5.5)),-2.9,-2.1,XM-.06,0,1,5,.2,(.05,.3));clad(*sorted((s*3.2,s*5.5)),1.6,2.2,XM-.06,0,1,4,.2,(.04,.2))
        clad(47.5,49.9,-2.4,3.6,s*5.6,1,s,6,.25,(.04,.3));tube([(XM+.05,s*3.02,-2.7),(XM+.05,s*3.02,6.8)],.09,1);tube([(XM+.05,s*2.85,-2.7),(XM+.05,s*2.85,5.0),(XM-.3,s*2.85,5.3)],.06,1)
        # shoulders: two slab-sided modules as big as mountains, on short necks
        q=[(5.9,-2.7),(5.5,-2.0),(5.5,-.2),(5.9,.5),(7.5,.5),(8.1,-.3),(8.1,-2.0),(7.6,-2.7)]
        solid([[(x,s*(6.8+(y-6.8)*k),-1.1+(z+1.1)*k) for y,z in q] for x,k in((33.6,.72),(34.4,1),(45.2,1),(46.4,.8),(47.6,.5))],[0,2,0,1])
        clad(34.5,45.1,-1.9,-.4,s*8.1,1,s,8,.28,(.04,.34));clad(34.5,45.1,*sorted((s*5.9,s*7.5)),.5,2,1,8,.28,(.04,.4));clad(34.5,45.1,*sorted((s*5.95,s*7.5)),-2.7,2,-1,7,.35,(.04,.3))
        for x in(36.2,39.8,43.4):blk(x-.55,x+.55,*sorted((s*3.8,s*5.7)),-1.9,-.3,1,.1,0,1,s);tube([(x,s*3.4,1.6),(x,s*5.9,.45)],.12,1);tube([(x-.3,s*3.9,-2.4),(x-.3,s*5.9,-2.4)],.14,1)
        solid(cone((33.7,s*6.8,-1.1),[(0,.5),(.3,.7),(1.2,1.1),(1.7,1.2),(1.76,1.2),(1.7,1.1),(.8,.6),(.3,.25),(.3,.01)],16,1,0,-1),[1,0,1,1,1,2,2,2],False,False)
        for x,h in((35.4,2.6),(38.0,3.4),(41.6,2.9),(44.2,2.2)):spire(x,s*6.9,.4,.62,h,1,1,pin=False,win=0)
        for i in range(16):
            for z in(-1.55,-.95):window((34.9+i*.64,s*8.12,z),.05,.36,1,s,4,.3)
    # ---- the ram: a plough of armour under the door, long as a city
    st=[(46.5,4.0,-2.3,-3.2,-5.2),(50,3.7,-1.95,-3.2,-5.9),(54,2.7,-2.0,-3.3,-6.2),(58,1.35,-2.2,-3.5,-6.0),(61.4,.62,-2.6,-3.6,-5.3),(64.6,.04,-3.2,-3.7,-4.2)]
    sec=lambda x,w,t,e,b,k=1.:[(x,w*.72*k,t),(x,w*k,t-.35),(x,w*k,e),(x,w*.34*k+.03,b),(x,-w*.34*k-.03,b),(x,-w*k,e),(x,-w*k,t-.35),(x,-w*.72*k,t)]
    solid([sec(*s) for s in st],[0]*5)
    I=lambda x,j:float(np.interp(x,[s[0] for s in st],[s[j] for s in st]))
    for x in np.arange(47.6,63.2,1.05): # bands of armour, each lapping over the next
        a,b=x,x+.98;R=[]
        for xx,k,d in((a,1.0,0),(a+.02,1.0,.13),(b-.05,1.0,.06),(b,1.,0)):
            w,t,e_,bb=(I(xx,j) for j in(1,2,3,4));q=sec(xx,w+d,t+d,e_,bb-d);R.append(q[1:7])
        grid(R,[1,0,1])
    for s in(1,-1):
        for i in range(20):x=47.4+i*.62;w=I(x,1);solid(cone((x,s*w*.80,I(x,2)-.02),[(0,.11),(.45,.09),(.46,.14),(.52,.14),(1.15,.01)],4,1),1)
        for i in range(34):
            x=47.2+i*.36;w=I(x,1);window((x,s*(w+.10),I(x,3)+.12),.045,.42,1,s,4,.3)
    for s in(1,-1): # its flanks: batteries behind arches, rows of windows, machinery
        for i in range(17):x=47.75+i*.62;w=I(x,1);window((x,s*(w+.11),I(x,3)+.72),.15,.62,1,s,2,.35)
        for i in range(30):
            x=47.4+i*.44;w=I(x,1);window((x,s*(w+.11),I(x,3)+.45),.035,.2,1,s,4,.3)
        for i in range(210):
            x=R_.uniform(47,61);w=I(x,1);t,e_,b=I(x,2)-.4,I(x,3),I(x,4);l,h=R_.uniform(.08,.6),R_.uniform(.04,.22);d=R_.uniform(.02,.12)
            if i%3==0:z=R_.uniform(t-.12,t-.02)
            else: # on the slope below: blocks that step down with it
                k=R_.uniform(.05,.9);z=e_+(b-e_)*k;w=w*(1-.66*k)+.02
            w0=I(x+l/2,1)/I(x,1)*w;blk(x,x+l,*sorted((s*(w0-.25),s*(w0+.12+d))),z-h/2,z+h/2,R_.choice((0,1,1,2)),.015,0,1,s)
    for s in(1,-1):clad(*sorted((s*6.35,s*7.3)),-1.65,-.65,47.6,0,1,5,.15,(.03,.2))
    blk(50,59.5,-.18,.18,-2.3,-1.85,1,.05,0,2,1)
    for i in range(9):blk(50.6+i*.95,50.66+i*.95,-.12,.12,-1.86,-1.84,4,.002,0,2,1)
    # ---- flanks: barrels and tanks carried on pylons (left: three ribbed barrels; right: round tanks and a crane bridge)
    for x,l,r in((15.2,6.6,1.25),(22.6,6.2,1.45),(37.4,3.2,1.2)):
        y=5.3;pf=[(0,r*.5),(.15,r*.8),(.5,r)]
        k=.8
        while k<l-.8:pf+=[(k,r),(k+.02,r*1.07),(k+.16,r*1.07),(k+.18,r)];k+=.62
        pf+=[(l-.5,r),(l-.15,r*.86),(l,r*.62),(l-.02,r*.5),(l-.5,r*.45),(l-.5,.02)]
        solid(cone((x,y,-.6),pf,28,0,0),[1]+[0 if i%4 in(1,) else 1 if i%4 in(2,3) else 0 for i in range(len(pf)-6)]+[1,1,2,2],False,False)
        for q in(.22,.78):blk(x+l*q-.35,x+l*q+.35,2.7,y-r*.6,-1.3,.1,1,.08,0,2,1);tube([(x+l*q,2.9,-2.2),(x+l*q,y,-.6-r)],.10,1)
        tube([(x+.3,y-.4,-.6+r+.1),(x+l-.3,y-.4,-.6+r+.1)],.07,1);tube([(x+.3,y-.1,-.6+r+.12),(x+l-.3,y-.1,-.6+r+.12)],.05,1)
    for x,r in((15.6,1.3),(18.7,1.5),(21.9,1.5),(25.0,1.35),(28.0,1.2)):
        pf=[(-r*math.cos(t),max(.02,r*math.sin(t))) for t in np.linspace(.02,pi-.02,13)];solid(cone((x,-5.2,-.4),pf,22,0),0,False)
        for zz,k in((-.05,1.03),(.05,1.03)):pass
        solid(cone((x,-5.2,-.4),[(-.12,r*.97),(-.10,r*1.07),(.10,r*1.07),(.12,r*.97)],22,1),1,False,False);blk(x-.4,x+.4,-5.2+r*.5,-2.7,-1.1,.2,1,.08,0,2,1)
        for t in range(6):a=t*pi/3+.3;tube([(x+math.cos(a)*r*1.05,-5.2+math.sin(a)*r*1.05,-.4),(x+math.cos(a)*r*.6,-5.2+math.sin(a)*r*.6,-.4-r*1.5)],.05,1)
        blk(x-r*.7,x+r*.7,-5.2-r*.7,-5.2+r*.7,-.6-r*1.5,-.4-r*1.4,1,.05,0,2,1);spire(x,-5.2,-.4+r*.96,.5,2.2,pin=False)
    for z in(1.9,2.35):
        for y in(-4.9,-5.5):tube([(14.2,y,z),(30,y,z)],.06,1)
    for i in range(27):x=14.2+i*.6;tube([(x,-4.9 if i%2 else -5.5,1.9),(x+.6,-5.5 if i%2 else -4.9,2.35)],.035,1)
    for x in(14.4,17.1,20.3,23.4,26.5,29.8):blk(x-.12,x+.12,-5.6,-2.6,1.5,1.85,1,.04,0,2,1);tube([(x,-5.2,1.6),(x,-2.9,-1.2)],.07,1)
    # pipes along the waist
    for s in(1,-1):
        for z,r in((-1.0,.13),(-.65,.08),(.55,.10),(.9,.06)):
            p=[(13,s*3.12,z)];x=13
            while x<40:x+=R_.uniform(1.2,3);p+=[(x,s*3.12,p[-1][2])];z_=z+R_.uniform(-.12,.12);p+=[(x+.15,s*3.12,z_)]
            tube(p,r,1)
    # ---- underneath: spires that hang like roots, a keel of machinery
    for x,y,w,h in((15,0,1.4,5.0),(20,1.2,.9,3.4),(20.4,-1.3,.8,2.9),(25.5,0,1.8,7.2),(30.5,1.3,.9,3.6),(31,-1.2,1.0,4.2),(36.5,0,1.5,5.6),(42.5,1.6,.9,3.4),(42.5,-1.6,.9,3.2),(6,0,2.0,4.6),(9.8,2.6,1.0,3.2),(9.6,-2.6,1.0,3.6),(3.2,2.8,1.0,2.6),(3,-2.9,1.0,2.9)):spire(x,y,-2.6 if x>13 else -3.5,w,h,1,-1,pin=w>1.2)
    x=13.4
    while x<46:l=R_.uniform(.4,1.6);q=R_.uniform(.4,1.3);blk(x,x+l,-q,q,-3.1-R_.uniform(.1,.6),-2.6,R_.choice((0,1,2,2)),.05,0,2,-1);x+=l+.08
    # masts
    for x,y,z,h in((1.6,-4.4,2.2,3.2),(1.6,4.4,2.2,2.6),(12.4,4.2,1.6,2.8),(44.6,3.2,2.4,3.6),(44.6,-3.2,2.4,3.0),(39.6,2.6,1.2,3.4)):
        tube([(x,y,z),(x,y,z+h)],.05,1,5)
        for k in(.5,.7,.85):tube([(x-.35*(1.2-k),y,z+h*k),(x+.35*(1.2-k),y,z+h*k)],.025,1,4)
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
    ship();outward();me=bpy.data.meshes.new('mothership');me.from_pydata(VS,[],FS);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    for i in range(7):me.materials.append(bpy.data.materials.new('m%d'%i))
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
if __name__=='__main__':
    ob=mesh();me=ob.data;me.calc_loop_triangles();print('RES tris',len(me.loop_triangles),'verts',len(me.vertices))
    if A[0]=='pack':
        cn=np.array([c.vector for c in me.corner_normals]);co=np.array([v.co for v in me.vertices]);K={};out=[];idx=[];ch=[[0,0]] # split into parts of up to 65536 corners: [first corner, first index]
        for t in me.loop_triangles:
            m=t.material_index
            if len(out)-ch[-1][0]>65500:ch.append([len(out),len(idx)]);K={}
            for l in t.loops:
                v=me.loops[l].vertex_index;n=tuple(int(round(x*127)) for x in cn[l]);k=(v,n,m)
                if k not in K:K[k]=len(out)-ch[-1][0];out.append((co[v],cn[l],m))
                idx.append(K[k])
        o=ao(me,[p for p,_,_ in out],[n for _,n,_ in out]);b=np.zeros(len(out),dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',3),('_','u1')])
        b['p']=np.round(np.array([p for p,_,_ in out])*SC).astype(int);b['n']=np.round(np.array([n for _,n,_ in out])*127);b['m']=[m for _,_,m in out];b['a']=np.round(np.clip(o,0,1)*255)
        raw=b.tobytes()+np.array(idx,'<u2').tobytes();h=dict(v=len(out),n=len(idx),s=SC,ch=ch)
        open(A[1],'w').write('// ---------- the mothership, 1 = 250 m, made in Blender by models/mothership/mothership.py: 12 bytes per corner (place, material, shade, normal), then the triangles ----------\nMSH_MESH=['+json.dumps(h,separators=(',',':'))+',"'+base64.b64encode(raw).decode()+'"];\n');print('RES',h,len(raw)//1024,'KB')
        if len(A)>2:bpy.ops.wm.save_as_mainfile(filepath=A[2],compress=True)
    else:
        sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=True;sc.render.resolution_x=960;sc.render.resolution_y=460;w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.03,.03,.05,1)
        for i,(c,r,e) in enumerate((((.16,.15,.14),.6,0),((.24,.22,.19),.5,0),((.03,.03,.034),.7,0),((.07,.07,.075),.6,0),((1,.6,.25),.5,5),((.10,.085,.05),.45,0),((.14,.13,.12),.6,0))):
            t=me.materials[i];t.use_nodes=True;b=t.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=.3
            if e:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=e
        l=bpy.data.lights.new('s','SUN');l.energy=5;l.angle=.01;lo=bpy.data.objects.new('s',l);sc.collection.objects.link(lo);lo.rotation_euler=V((.55,-.5,.65)).to_track_quat('Z','Y').to_euler()
        cd=bpy.data.cameras.new('c');cd.clip_end=500;co=bpy.data.objects.new('c',cd);sc.collection.objects.link(co);sc.camera=co
        for n,p,t,f in(('a',(74,-34,10),(27,0,1),30),('b',(66,-9,3),(49,0,2.5),26),('c',(-20,-30,14),(16,0,1),34),('d',(40,24,6),(26,0,2),26)):
            co.location=p;co.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler();cd.lens=f;sc.render.filepath=A[1]+n+'.png';bpy.ops.render.render(write_still=True)
