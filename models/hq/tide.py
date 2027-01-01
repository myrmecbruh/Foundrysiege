# The great arm of the Tide that swats the Hammer: smooth liquid metal like the enemy core, one body on a chain of bones, with its whole movement baked (js/34-enemies.js draws it).
# usage: python3 tide.py <out .js> [blend] [opt=A to F] (the shape; A = the first one, the others were made for the picker)      frames 0..F-1 = the swat, from under the ground and back; D = 1 (not used)
import sys,os,re
A=sys.argv[1:];OPT=([q[4:] for q in A if q.startswith('opt=')]or['A'])[0];A=[q for q in A if q[:4]!='opt='];HERE=os.path.dirname(os.path.abspath(__file__));src=open(HERE+'/../core/core.py').read()
sys.argv=['x',A[0]];exec(src.split('# ---- the core ----')[0])
LEN=112;NB=16;T=np.linspace(0,1,120);Y=LEN*T;R=9.5*(1-T)**.66*(1+.10*np.sin(T*23))+.25;R[T>.9]+=0
# ---- the options B to F: same height, bones and movement as A, another body. x = the way it strikes, y = up ----
def strand(n,P,R,seg=24):return tube(n,np.asarray(P,float),np.maximum(np.asarray(R,float),.3),seg)
def bez(p,m):
    p=np.asarray(p,float);t=np.linspace(0,1,m)[:,None];n=len(p)-1;return sum(math.comb(n,i)*(1-t)**(n-i)*t**i*p[i] for i in range(n+1))
def loft(n,C,a,b,tw,seg=40):
    """a flattened body: middle line C, half width a along the strike, half thickness b, turned by tw"""
    V=[];F=[];m=len(C);q=np.linspace(0,2*PI,seg,endpoint=False)
    for c,u,v,w in zip(C,a,b,tw):
        x=np.cos(q)*u;z=np.sin(q)*v*(1-.75*np.clip(np.cos(q),0,1)**2)  # the leading side runs out into an edge
        V+=[(c[0]+X*math.cos(w)-Z*math.sin(w),-(c[2]+X*math.sin(w)+Z*math.cos(w)),c[1]) for X,Z in zip(x,z)]
    for i in range(m-1):F+=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for j in range(seg)]
    F+=[tuple(range(seg))[::-1],tuple((m-1)*seg+j for j in range(seg))];M=bpy.data.meshes.new(n);M.from_pydata(V,[],F);M.update();o=bpy.data.objects.new(n,M);bpy.context.collection.objects.link(o);return o
def body(k):
    r=np.random.default_rng(5);t=np.linspace(0,1,170);foot=ball('foot',(0,-2,0),1,5,(17,17,4))
    if k=='B': # three cords that wind round each other, open in the middle, one at the tip
        o=[foot]
        for i in range(3):
            a=i/3*2*PI+t*2*PI*1.7;q=(6.2*(1-t)**.75+.2)*(1+.35*np.sin(PI*np.clip((t-.12)/.6,0,1)));o.append(strand('c%d'%i,np.stack([q*np.cos(a),LEN*t-2,q*np.sin(a)],1),4.3*(1-t)**.62*(1-.18*np.sin(PI*np.clip((t-.1)/.7,0,1)))+.3))
        for i in range(9): # thin threads still stretched between them
            u=.14+.07*i;a=i*2.2+u*2*PI*1.7;q=6.2*(1-u)**.75*1.2;p=[(q*math.cos(a),LEN*u-2,q*math.sin(a)),(0,LEN*u-5,0),(q*math.cos(a+2.09),LEN*(u+.03)-2,q*math.sin(a+2.09))];o.append(strand('w%d'%i,bez(p,24),.55+.5*np.abs(np.linspace(-1,1,24))**2,12))
        return fuse(o,.5,9)
    if k=='C': # a trunk that opens into a grasping hand
        s=np.linspace(0,.66,120);o=[foot,strand('arm',np.stack([0*s,LEN*s-2,0*s],1),9.2*(1-s)**.75*(1+.07*np.sin(s*24))+.6+2.6*np.exp(-((s-.64)/.05)**2),32)]
        for i,(a,L,c) in enumerate([(-.95,40,.9),(-.32,45,1),(.32,43,1),(.95,37,.9),(PI,30,1.05)]):
            X,Z=math.cos(a),math.sin(a);y=LEN*.63-2;w=9.5*c;p=[(X*2,y-3,Z*2),(X*w*1.1,y+L*.22,Z*w*1.1),(X*w*1.9,y+L*.62,Z*w*1.9),(X*w*1.25+3,y+L*.95,Z*w*1.1),(X*w*.3+5,y+L*1.0,Z*w*.3)];u=np.linspace(0,1,70);o.append(strand('f%d'%i,bez(p,70),3.5*(1-u)**.62*(1+.16*np.sin(u*3*PI)**2)+.25,24))
        for i in range(4):a=i/4*2*PI;u=np.linspace(0,1,110);q=a+u*3.2;rr=np.interp(u*.6,s,9.2*(1-s)**.75+.6)*.95;o.append(strand('s%d'%i,np.stack([rr*np.cos(q),LEN*u*.62-2,rr*np.sin(q)],1),1.7*(1-u)**.4+.3,14))
        return fuse(o,.5,9)
    if k=='D': # a scythe: a round foot that flattens into one long edge
        x=-16*np.sin(PI*t)*t**.4+15*ss(.62,1,t)*t;C=np.stack([x,LEN*t-2,0*t],1);w=9.2*(1-t)**.8+7.5*np.exp(-((t-.66)/.2)**2)*(1-t)**.35;b=9*(1-t)**1.25*(1-.62*ss(.12,.5,t))+.28
        o=[foot,loft('blade',C,np.maximum(w,.3),b,.10*np.sin(t*7))]
        for e in(-1,1):o.append(strand('r%d'%e,np.stack([x-w*.55,LEN*t-2,e*b*.75],1),1.5*(1-t)**.6+.25,14)) # a thick back to the edge
        return fuse(o,.45,7)
    if k=='E': # it hangs in threads and drops, as if it never quite holds together
        R=7.6*(1-t)**.7*(1+.17*np.sin(t*31)+.10*np.sin(t*53+1))+.35;o=[foot,strand('arm',np.stack([1.6*np.sin(t*9)*(1-t),LEN*t-2,1.6*np.cos(t*7)*(1-t)],1),R,32)]
        for i in range(22):
            u=.2+.72*(i+.5)/22;a=i*2.4;q=float(np.interp(u,t,R));y=LEN*u-2;d=r.uniform(7,19)*(1-u*.45);g=q+r.uniform(2.2,5.5)*(1-u*.4);X,Z=math.cos(a),math.sin(a);p=[(X*q*.5,y+2.5,Z*q*.5),(X*g*1.15,y+3.5,Z*g*1.15),(X*g*1.1,y-d*.45,Z*g*1.1),(X*g,y-d,Z*g)];v=np.linspace(0,1,40);o.append(strand('d%d'%i,bez(p,40),(1.7-1.1*u)*(1-v)**1.3+.42,14));o.append(ball('b%d'%i,(X*g,y-d-.6,Z*g),1.55-.6*u,3,(1,1,1.5)))
            if i%3==0:p=[(X*q*.6,y,Z*q*.6),(X*(g+3),y-d*.3,Z*(g+3)),(X*(q+4),y-d*1.5,Z*(q+4)),(X*q*.7,y-d*1.7,Z*q*.7)];o.append(strand('l%d'%i,bez(p,40),.7+.9*np.abs(np.linspace(-1,1,40))**2,14)) # a loop that has come loose
        return fuse(o,.42,6)
    # F: a stump that bursts into a crown of long lashes
    s=np.linspace(0,.5,90);o=[foot,strand('arm',np.stack([0*s,LEN*s-2,0*s],1),9.6*(1-s)**.8*(1+.06*np.sin(s*30))+.5,32)]
    for i in range(11):
        a=i*2.399;c=.35+.65*((i*7)%11)/10;L=LEN*(.54+.10*((i*5)%11)/10)*(1 if i else 1.05);u=np.linspace(0,1,120);X,Z=math.cos(a),math.sin(a);y0=LEN*(.36+.10*((i*3)%5)/5);q=2.2+17*c*np.sin(u*PI*.62)**1.3*(1 if i else .2);w=2.6*np.sin(u*7+i*1.7)*u
        o.append(strand('l%d'%i,np.stack([X*q-Z*w,y0+(L)*u*(1-.10*c)-2,Z*q+X*w],1),3.1*(1-u)**.72+.34,18))
    return fuse(o,.45,7)
def arm():
    if OPT!='A':clean();return body(OPT)
    clean();P=np.stack([0*T,Y-2,0*T],1);o=[tube('arm',P,R,32)]
    for i in range(4): # thinner strands wound round it, melted in
        a=i/4*2*PI;t=np.linspace(0,1,150);q=a+t*5;r=np.interp(t*.86,T,R)*.92;o.append(tube('s%d'%i,np.stack([r*np.cos(q),LEN*t*.86-2,r*np.sin(q)],1),1.9*(1-t)**.6+.2))
    o.append(ball('foot',(0,-2,0),1,5,(17,17,4)))
    return fuse(o,.55,10)
CH=[LEN*i/NB-2 for i in range(NB)]
def bind(part,v):
    n=len(v);x=np.clip((v[:,1]+2)/LEN*NB,0,NB-1e-3);i=np.clip(np.floor(x-.5).astype(int),0,NB-2);w=ss(0,1,np.clip(x-.5-i,0,1));J=np.zeros((n,4),int);W=np.zeros((n,4));J[:,0]=i;J[:,1]=i+1;W[:,0]=1-w;W[:,1]=w
    th=np.arctan2(v[:,2],v[:,0]);r=np.hypot(v[:,0],v[:,2]);return J,W,np.maximum(r,.2)*np.sin(2*th+.11*v[:,1])/2
SWEEP=27/21 # the bake holds the sweep (0 to 1) and the way back (to SWEEP); js/99-hammer.js plays all of it in HAM_ARMT seconds
def pose(f):
    """f 0..1. It breaks out of the ground leaning back and swings over towards +x in one slow sweep without a stop (user, Dec 28); what is higher up drags behind.
    Then it pulls itself back into its hole along its own curve, tip last, instead of sinking (user, Dec 28: "tentacle should retract after swing")"""
    g=f*SWEEP;d=LEN*1.05*(1-float(ss(-.05,.34,g)))+LEN*1.22*float(ss(.70,1.27,g));G=tr([0,-7-d,0]);M=[];was=0.
    for i in range(NB):
        t=i/(NB-1);a=(CH[i]-d)/LEN;u=max(0,g-.13*t**1.3);u=u if u<.66 else .66+.24*(1-math.exp(-(u-.66)/.24));e=.35*u+.65*u**1.7 # a: how far along the arm, from the hole
        k=float(ss(-.05,.04,a))*(.55+.45*float(np.clip(a*2.2,0,1)));lean=(-.62+2.15*e)*k+.03*math.sin(g*9-i*.5)*t*float(ss(-.05,.1,a))
        G=G@at((0,CH[i],0),rot((0,0,1),was-lean)@rot((1,0,0),.010*math.sin(g*7+i*.45)));was=lean;M.append(G)
    return[m[:3] for m in M]
chunks=[];off=0;NK=4;exec(src.split('# ---- pack ----\nchunks=[];off=0\n')[1].split('NK=4 #')[0])
F=190;h=pack([arm()],bind,[[14000,5000,1800,600]])
if len(A)>1:bpy.ops.wm.save_as_mainfile(filepath=A[1],compress=True)
h.update(nb=NB,F=F,D=1,b=add(bones([pose(f/(F-1)) for f in range(F)]+[pose(1)])))
b=b''.join(chunks);open(A[0],'w').write('// ---------- the great arm of the Tide, made by models/hq/tide.py ----------\nHAM_ARM=['+json.dumps(h,separators=(',',':'))+',"'+base64.b64encode(b).decode()+'"];\n');print('RES',len(b)//1024,'KB')

if OPT=='F': # where its lashes are at the blow, for HAM_ARMP in js/99-hammer.js: [along the blow, height, towards the viewer -], radius
    f=.56/SWEEP;M=pose(f)
    for i in range(1,11):
        a=i*2.399;c=.35+.65*((i*7)%11)/10;L=LEN*(.54+.10*((i*5)%11)/10);y0=LEN*(.36+.10*((i*3)%5)/5)
        for u in(.45,.6,.9,.98):
            q=2.2+17*c*math.sin(u*PI*.62)**1.3;w=2.6*math.sin(u*7+i*1.7)*u;P=np.array([math.cos(a)*q-math.sin(a)*w,y0+L*u*(1-.10*c)-2,math.sin(a)*q+math.cos(a)*w]);k=int(np.clip((P[1]+2)/LEN*NB-.5,0,NB-1));m=np.array(M[k]);print('LASH',i,u,(m[:,:3]@P+m[:,3]).round(1),'r',round(3.1*(1-u)**.72+.34,1))
