# Lodestone Thicket, grown from seeds (Blender): iron so magnetic that it flows, spiking along the field, falling upwards, and standing in the patterns of a note nobody hears any more.
# blender -b --factory-startup --python grow_lode.py -- <work folder> <u urchins and hanging masses | d upward drips | n sound walls | r ring walls and labyrinths | e clutter> [picture size, 2048] [draft | mesh]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import growlib as G
from growlib import *
A=sys.argv[sys.argv.index('--')+1:];OUT=os.path.abspath(A[0]);SET=A[1];RES=int(A[2]) if len(A)>2 else 2048;DRAFT=len(A)>3;G.MESH=len(A)>3 and A[3]=='mesh'
G.start()
def dusty(n,c,to=.10,f=.05):   # red dust where it meets the ground and on what lies flat
    b=n.noise(26.,6);g=n.sm(to,f*.2,n.m('ADD',n.z(),n.m('MULTIPLY',n.m('SUBTRACT',b,.5),.10)));t=n.m('MULTIPLY',n.sm(.72,.97,n.nz()),n.sm(.45,.62,b));d=n.m('MAXIMUM',n.m('MULTIPLY',g,.85),n.m('MULTIPLY',t,.45));return n.mix(d,c,n.mix(b,(.50,.17,.07),(.76,.28,.115))),d
def fer(n):   # set ferrofluid: black with an oil sheen of blue and bronze, drawn out along the spikes (a2 = how far up a spike), bright iron at the very tips
    a=n.noise(5.,6);t=at(n,'a2');v=n.a('TexNoise',{'Vector':n.a('VectorMath',{0:n.pos(),1:(1.,1.,.16)},operation='MULTIPLY').outputs[0],'Scale':60.,'Detail':5.}).outputs[0];c=n.mix(n.sm(.35,.65,a),(.052,.058,.092),(.120,.074,.060));c=n.mix(n.m('MULTIPLY',n.sm(.56,.70,n.noise(9.,4)),.6),c,(.050,.100,.125));c=n.mix(n.m('MULTIPLY',n.sm(.5,.7,v),.45),c,(.19,.17,.19));c=n.mix(n.m('MULTIPLY',n.sm(.72,1.,t),.85),c,(.46,.44,.50));c,d=dusty(n,c)
    return c,n.m('ADD',n.m('MULTIPLY',v,1.2),n.m('MULTIPLY',n.noise(80.,3),.3)),n.m('SUBTRACT',.95,n.m('MULTIPLY',d,.85)),0.,.0035
def wal(n):   # sound walls and rings: the same iron, rippled by the note that set it, rust in the troughs
    w=n.a('TexWave',{'Vector':n.pos(),'Scale':7.,'Distortion':16.,'Detail':4.,'Detail Scale':.8},bands_direction='Z').outputs[0];g=n.a('TexVoronoi',{'Vector':n.pos(),'Scale':34.},feature='SMOOTH_F1').outputs[0];a=n.noise(4.,6);c=n.mix(n.sm(.35,.65,a),(.056,.060,.090),(.130,.080,.064));c=n.mix(n.m('MULTIPLY',n.sm(.35,.0,w),.30),c,(.20,.085,.050));c=n.mix(n.m('MULTIPLY',n.sm(.75,1.,at(n,'a2')),.6),c,(.40,.38,.43));c,d=dusty(n,c,.08)
    return c,n.m('ADD',n.m('MULTIPLY',w,1.1),n.m('MULTIPLY',n.m('SUBTRACT',1.,g),1.4)),n.m('SUBTRACT',.85,n.m('MULTIPLY',d,.75)),0.,.007
def drp(n):   # drips and drops: smooth, almost a mirror
    a=n.noise(4.,5);c=n.mix(n.sm(.3,.7,a),(.060,.066,.105),(.135,.090,.080));c=n.mix(n.m('MULTIPLY',n.sm(.55,.7,n.noise(8.,4)),.5),c,(.055,.115,.140));c,d=dusty(n,c,.07);return c,n.noise(18.,3),n.m('SUBTRACT',1.,n.m('MULTIPLY',d,.9)),0.,.004
def snd(n):   # sand that has gathered in rings round where it stood still
    p=n.a('TexVoronoi',{'Vector':n.pos(),'Scale':3.4}).outputs[0];w=n.m('SINE',n.m('MULTIPLY',p,95.));b=n.noise(60.,5);return n.mix(n.sm(-.3,.9,w),(.30,.105,.050),n.mix(b,(.62,.215,.085),(.86,.33,.135))),n.m('ADD',n.m('MULTIPLY',w,.6),b),.12,0.,.007
F=dict(fer=fer,wal=wal,drp=drp,snd=snd);MT={}
def m_(k):
    if k not in MT:MT[k]=mat(k,F[k],0.)
    return MT[k]
tip=lambda u,v:v
def spike(M,p,d,l,w,lods,bend=0.,big=True):   # drawn out of the body by the field: broad at its foot, then a needle
    k=np.linspace(0,1,24);d=unit(d);q=np.asarray(p)+d*(k*l)[:,None]+np.array([0,0,1.])*(bend*l*k**2)[:,None];r=w*(1.25*np.exp(-k*9)+(1-k)**.75*.80)+w*.02
    M.tube(q,r,m_('fer'),lods,(26,70),prof=lambda a,t,fine:1+(.10*np.cos(a*5)*np.sin(np.clip(t*1.3,0,1)*pi) if fine else 0),end=0,a2=tip,pw=1.3)
def body(M,c,R,seed,mk='fer',lods=((18,8),(10,5),(6,3)),lo=-.12,bump=.10):
    def f(u,v,fine):a=u*2*pi;e=(lo+v*(1-lo))*pi/2;x,y,z=np.cos(a)*np.cos(e),np.sin(a)*np.cos(e),np.sin(e);q=1+.22*fbm(x*1.3+seed,y*1.3,z*1.3,2,seed)+(bump*fbm(x*5,y*5,z*5,4,seed+1) if fine else 0);return np.stack([x*q*R[0],y*q*R[1],z*q*R[2]],-1)+np.asarray(c,float)
    M.add(f,m_(mk),(2*pi*max(R[:2]),pi*.6*max(R)),lods,(160,80),a2=0.)
def ball(n,up=-.05):
    i=np.arange(n)+.5;z=1-(1-up)*i/n;p=i*2.39996;return np.stack([np.cos(p)*np.sqrt(1-z*z),np.sin(p)*np.sqrt(1-z*z),z],1)
S3=((5,3),(4,1),(3,1));S2=((4,2),(3,1),None);S1=((4,2),None,None)
def urchin(name,seed,n,R,L,lean,w=1.,wd=.030,flat=1.):
    M=Model(name,w);M.cage=.02;r=np.random.default_rng(seed);body(M,(0,0,0),(R,R,R*flat),seed)
    for i,u in enumerate(ball(n)):
        d=unit(u+[lean,0,.22]+r.normal(size=3)*.10);l=L*r.uniform(.55,1.12)*(.62+.5*max(0,u[2]))*(1+lean*u[0]*.5);spike(M,u*[R,R,R*flat]*.86,d,l,wd*r.uniform(.8,1.25)*(.7+.5*l/L),(S3,S3,S2,S1)[i%4],-.05)
    skirt(M,seed,R*1.9)
def skirt(M,seed,R,h=.05,mk='snd'):
    def f(u,v,fine):a=u*2*pi;q=(1-v)*R*(1+.22*fbm(np.cos(a)*1.4,np.sin(a)*1.4,seed+.5,3,seed));x,y=np.cos(a)*q,np.sin(a)*q;t=np.clip(q/R,0,1.3);return np.stack([x,y,h*np.clip(1-t,0,1)**.9+.012*(1-t**6)+(.004*np.sin(q*90) if fine else 0)-.03*t**4],-1)
    M.add(f,m_(mk),(R*2.1,R*2.1),((18,4),(10,2),(8,1)),(240,90),True,(0,0,1.))
# ---------------- a mass that hangs over its own mirror image; between them, beads on their way up
def hang(name,seed,R,H,n,w=1.):
    M=Model(name,w);M.cage=.02;r=np.random.default_rng(seed);body(M,(0,0,-.02),(R*1.3,R*1.2,R*.45),seed)
    for i,u in enumerate(ball(int(n*.8),.02)):l=(.10+.24*u[2]**2)*r.uniform(.7,1.15);spike(M,u*[R*1.2,R*1.1,R*.40],u+[0,0,.35]+r.normal(size=3)*.06,l,.026*r.uniform(.8,1.2),(S3,S2,S2,S1)[i%4])
    c=np.array([0,0,H]);body(M,c,(R*1.05,R*.95,R*.75),seed+3,lo=-1.,lods=((16,10),(10,6),(6,4)))
    for i,u in enumerate(ball(n,-1.)):l=(.07+.26*max(0,-u[2])**1.6)*r.uniform(.75,1.15);spike(M,c+u*[R*.95,R*.85,R*.66],u+r.normal(size=3)*.05,l,.026*r.uniform(.8,1.2),(S3,S2,S2,S1)[i%4])
    for i in range(9):b=i*2.1;drop(M,(math.cos(b)*r.uniform(.10,.42),math.sin(b)*r.uniform(.10,.36),r.uniform(.36,H*.98)),r.uniform(.014,.036),r.uniform(1.,1.7))
    skirt(M,seed,R*2.0)
def drop(M,c,R,st=1.4,lods=((7,6),(4,4),(3,2))):   # round on top, a tail below
    def f(u,v,fine):a=u*2*pi;q=R*np.sin(np.clip(v**1.55,0,1)*pi)**.85;return np.stack([np.cos(a)*q,np.sin(a)*q,(v-.62)*R*2.1*st],-1)+np.asarray(c,float)
    M.add(f,m_('drp'),(6*R,5*R),lods,(60,50),a2=0.)
# ---------------- drips that fall upwards out of a pool: necks with a bulb on top, drops that have let go
def drips(name,seed,n,Rx,Ry,H,w=1.):
    M=Model(name,w);M.cage=.025;r=np.random.default_rng(seed)
    def pool(u,v,fine):a=u*2*pi;q=(1-v)*(1+.20*fbm(np.cos(a)*1.5,np.sin(a)*1.5,seed+.5,3,seed)+.03*np.sin(a*9));x,y=np.cos(a)*q*Rx*1.15,np.sin(a)*q*Ry*1.25;return np.stack([x,y,.055*np.clip(1-q**5,0,1)+.02*(1-q**2)+(.006*fbm(x*9,y*9,seed,3,seed) if fine else 0)-.035*np.clip(q,0,2)**6],-1)
    M.add(pool,m_('drp'),(Rx*2.3,Ry*2.4),((24,5),(12,3),(8,1)),(260,90),True,(0,0,1.),a2=0.)
    for i in range(n):
        b=i*2.39996+r.random()*.4;q=math.sqrt((i+.35)/n)*.86;x,y=math.cos(b)*q*Rx,math.sin(b)*q*Ry;k=1-.55*q;h=H*k*r.uniform(.45,1.05);R=.050*(.6+.7*k)*r.uniform(.75,1.2);t=np.interp(np.linspace(0,1,80),[0,.42,1],[0,.70,1]);wb=min(.3,R*1.5*r.uniform(.9,1.2)/h);nk=1-wb;bulb=R*1.18*np.sqrt(np.clip(1-((t-nk)/wb)**2,0,1))*(1+.10*(t-nk)/wb);off=np.stack([.025*np.sin(t*5+i)*t,.025*np.sin(t*4+i*2)*t],1);rr=np.maximum(R*(2.1*np.exp(-t*8)+.34*(1-t)+.13+.55*np.clip(1-(nk-t)/(1.6*wb),0,1)**2+.25*np.exp(-((t-nk*.62)/.05)**2)*(i%2))*(t<nk),bulb)
        M.tube(np.stack([x+off[:,0],y+off[:,1],.03+h*t],1),rr,m_('drp'),((8,17),(5,9),(3,5)) if h>H*.35 else ((6,11),(4,6),(3,3)),(60,240),end=0,a2=0.)
        z=h+.05
        for j in range(r.integers(0,4)):s=R*r.uniform(.55,1.1)*(1-.16*j);z+=s*2.4+r.uniform(.02,.10);drop(M,(x+off[-1,0]+r.normal()*.01,y+off[-1,1],z),s,r.uniform(1.,1.9))
    for i in range(int(n*1.6)):b=i*2.39996+1.;q=r.uniform(.80,1.08);spike(M,(math.cos(b)*q*Rx,math.sin(b)*q*Ry,-.01),(math.cos(b)*.8,math.sin(b)*.8,1.),r.uniform(.05,.15),.020,S1 if i%2 else S2)
# ---------------- lines where a field is nought, as paths (marching squares): the quiet lines of a sounding plate, or the folds of a labyrinth
def lines(Z,x,y,least=.25):
    nx,ny=Z.shape;Z=np.where(Z==0,1e-9,Z);seg={}
    def pt(k):
        i,j,h=k
        if h:t=Z[i,j]/(Z[i,j]-Z[i+1,j]);return(x[i]+(x[i+1]-x[i])*t,y[j])
        t=Z[i,j]/(Z[i,j]-Z[i,j+1]);return(x[i],y[j]+(y[j+1]-y[j])*t)
    for i in range(nx-1):
        for j in range(ny-1):
            a,b,c,d=Z[i,j]>0,Z[i+1,j]>0,Z[i+1,j+1]>0,Z[i,j+1]>0;e=[k for k,on in(((i,j,1),a!=b),((i+1,j,0),b!=c),((i,j+1,1),d!=c),((i,j,0),a!=d)) if on]
            if len(e)==4 and (Z[i,j]+Z[i+1,j]+Z[i+1,j+1]+Z[i,j+1]>0)==a:e=[e[0],e[1],e[2],e[3]]
            elif len(e)==4:e=[e[0],e[3],e[1],e[2]]
            for p,q in zip(e[::2],e[1::2]):seg.setdefault(p,[]).append(q);seg.setdefault(q,[]).append(p)
    out=[];done=set()
    for start in sorted(seg,key=lambda k:len(seg[k])):
        if start in done:continue
        path=[start];done.add(start)
        while True:
            nx_=[q for q in seg[path[-1]] if q not in done]
            if not nx_:break
            path.append(nx_[0]);done.add(nx_[0])
        P=np.array([pt(k) for k in path]);closed=len(path)>8 and path[0] in seg[path[-1]]
        if closed:P=np.concatenate([P,P[:1]])
        L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))])
        if L[-1]>least:out.append((P,L,closed))
    return out
def smooth(P,L,closed,step):   # evenly spaced points on it
    n=max(8,int(L[-1]/step));t=np.linspace(0,L[-1],n);Q=np.stack([np.interp(t,L,P[:,c]) for c in(0,1)],1)
    for _ in range(3):
        if closed:R=np.roll(Q[:-1],1,0);S=np.roll(Q[:-1],-1,0);Q[:-1]=(R+2*Q[:-1]+S)/4;Q[-1]=Q[0]
        else:Q[1:-1]=(Q[:-2]+2*Q[1:-1]+Q[2:])/4
    return Q
def sound(name,seed,n,m,amp,W_,H,bend,R,w=1.):   # two standing waves across each other, set upright: where both are still there is iron, where the plate shook there is nothing
    M=Model(name,w);M.cage=.03;x=np.linspace(-1,1,181);y=np.linspace(0,1,121);X,Y=np.meshgrid(x,y,indexing='ij');wob=.55*fbm(X*2+seed,Y*2,0.,3,seed);ph=seed*1.7
    F1=np.cos(n*pi*(X+1)/2+amp*np.cos(m*pi*Y+ph)+wob);F2=np.cos(m*pi*Y+amp*np.cos(n*pi*(X+1)/2+ph*.6)+wob);web=[(0,)+q for q in lines(F1,x,y)]+[(1,)+q for q in lines(F2,x,y,.35)]
    env=lambda q:1-.16*np.abs(q)**3
    for i,(hz,P,L,cl) in enumerate(web):
        Q=smooth(P,L,cl,.02);px=Q[:,0]*W_;z=Q[:,1]*H*env(Q[:,0])-.02;t=np.linspace(0,1,len(Q));py=bend*np.sin(Q[:,0]*1.9)+.02*np.sin(Q[:,1]*7+i);path=np.stack([px,py,z],1);ln=L[-1];rr=R*(.78 if hz else 1.05)*(1.12-.45*Q[:,1])*(1+.20*np.sin(t*ln*17+i));edge=np.minimum(t,1-t)*ln
        if not cl:rr=rr*(1+.9*np.exp(-z/.05)*(z<.12)-.55*np.exp(-edge/.05)*(z>.12))*np.where((z>0)|(hz>0),np.sqrt(np.clip(edge/.02,0,1)),1)   # both ends closed, or what it blocks can't be worked out
        for e in(0,-1):path[e,2]-=.07*(not cl and z[e]<.02 and not hz)
        k=max(6,int(ln*13));M.tube(path,rr,m_('wal'),((7,k),(5,max(4,k//2)),(3,max(3,k//4))),(56,int(ln*220)),prof=lambda a,t,fine:1+(.13*np.abs(np.sin(t*ln*62))*np.abs(np.cos(a*2)) +.10*fbm(np.cos(a)*2,np.sin(a)*2,t*ln*9,3,seed) if fine else 0),end=0 if cl else .03/max(ln,.1),a2=lambda u,v:np.interp(v,np.linspace(0,1,len(Q)),Q[:,1])*.8)
        if not cl:   # needles where a line runs out of the plate
            for e,s in((0,1),(-1,-1)):
                if z[e]>.12:d=path[e]-path[e+3*s];spike(M,path[e]-unit(d)*.02,d,.17*(1-.4*hz),R*.36,S2)
    def bank(u,v,fine):   # the ridge it stands on
        k=(u*2-1)*W_*1.06;j=v*2-1;h=.055*(1-np.abs(u*2-1)**6)*(1+.5*np.abs(np.sin(u*37)));z=h*np.clip(1-j*j,0,1)**.8-.03*np.abs(j)**3-.01;return np.stack([k,bend*np.sin(k/W_*1.9)+j*(.13+.02*np.sin(u*31)),z+(.006*fbm(k*20,j*4,seed,3,seed) if fine else 0)],-1)
    M.add(bank,m_('snd'),(W_*2.1,.34),((20,4),(10,2),(6,2)),(260,60),face=(0,0,1.),a2=0.);M.q[-1]['open']=True
# ---------------- one deep note, set as rings of teeth round a needle
def ringwall(name,seed,rings_,H,w=1.):
    M=Model(name,w);M.cage=.03;r=np.random.default_rng(seed)
    for i,(R,k,h,g0,gw) in enumerate(rings_):
        ph=r.uniform(0,6.28);jit=r.uniform(.55,1.2,k)
        def f(u,v,fine,R=R,k=k,h=h,g0=g0,gw=gw,ph=ph,jit=jit):
            a=u*2*pi;q=u*k;c=(.5+.5*np.cos(q*2*pi))**2.0;d=np.abs((a-g0+pi)%(2*pi)-pi);open_=np.clip((d-gw)/.28,0,1);j=v*2-1;hh=h*(.10+.95*c*jit[np.round(q).astype(int)%k])*open_;t=1-np.abs(j);z=hh*t**1.0*np.where(t>0,1,0)-.03+.02*t;th=(.055+.05*(1-t)**3)*(.35+.65*open_);rr=R*(1+.03*np.sin(a*3+seed))+np.sign(j)*(1-t**.75)*th+(-.05*t*hh/h);
            if fine:rr=rr+.006*np.sin(q*2*pi*3)*np.sin(np.clip(t,0,1)*pi);z=z+.004*fbm(np.cos(a)*9*R/.3,np.sin(a)*9*R/.3,t*4,4,seed)
            return np.stack([np.cos(a)*rr,np.sin(a)*rr,z],-1)
        M.add(f,m_('wal'),(2*pi*R,2*h*.9),((k*6,6),(k*4,4),(k*2,2)),(k*36,90),face=(0,0,1.),a2=lambda u,v:1-np.abs(v*2-1))
    spike(M,(0,0,-.03),(0.02,.03,1),H,.075,((9,8),(6,4),(4,2)));skirt(M,seed,max(q[0] for q in rings_)*1.12,.02)
# ---------------- a labyrinth: iron between two poles folds itself into winding walls. Open enough to walk through
def maze(name,seed,f0,H,th,w=1.):
    M=Model(name,w);M.cage=.03;n=150;r=np.random.default_rng(seed);k=np.fft.fftfreq(n,1/n);KX,KY=np.meshgrid(k,k,indexing='ij');K=np.hypot(KX,KY);f=np.fft.ifft2(np.fft.fft2(r.normal(size=(n,n)))*np.exp(-((K-f0)/.55)**2)).real;f/=f.std();x=np.linspace(-.92,.92,n);X,Y=np.meshgrid(x,x,indexing='ij')
    for P,L,cl in lines(f,x,x,.12):
        d=np.hypot(P[:,0],P[:,1]);on=d<.86;ch=np.split(np.arange(len(P)),np.where(np.diff(on.astype(int)))[0]+1)
        for c in ch:
            if len(c)<9 or not on[c[0]]:continue
            q=P[c];l=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]);whole=cl and len(c)==len(P)
            if l[-1]<.16:continue
            Q=smooth(q,l,whole,.02);T=np.gradient(Q,axis=0)
            if whole:T[0]=T[-1]=(T[0]+T[-1])/2
            T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;N_=np.stack([-T[:,1],T[:,0]],1);tt=np.linspace(0,1,len(Q));ln=l[-1];ph=r.uniform(0,6)
            def g(u,v,fine,Q=Q,N_=N_,tt=tt,ln=ln,whole=whole,ph=ph):
                x_,y_,nx,ny=[np.interp(u,tt,z) for z in(Q[:,0],Q[:,1],N_[:,0],N_[:,1])];e=np.ones_like(u) if whole else np.clip(np.minimum(u,1-u)*ln/.10,0,1)**.5;D=np.hypot(x_,y_);pl=np.abs(np.sin(u*np.round(ln/.125)*pi+(0 if whole else ph)))**.7;h=H*(1.10-.60*D**2)*(.72+.34*pl)*(1+.16*np.sin(u*ln*5+ph))*e;s=np.interp(v,[0,.12,.38,.5,.62,.88,1],[-1.9,-1.15,-.78,0,.78,1.15,1.9]);z=np.interp(v,[0,.12,.38,.5,.62,.88,1],[0,.12,.90,1.04,.90,.12,0]);wd=th*(.35+.65*e)*(.62+.55*pl)
                if fine:s=s*(1+.07*np.sin(u*ln*95+ph)*np.sin(np.clip(z,0,1)*pi));z=z+.02*fbm(x_*20,y_*20,v*4,4,seed)
                return np.stack([x_+nx*s*wd,y_+ny*s*wd,h*z-.025],-1)
            kn=max(8,int(np.round(ln/.125))*4);M.add(g,m_('wal'),(ln,H*2.4),((kn,6),(max(4,kn//2),4),(max(3,kn//4),2)),(int(ln*200)+20,70),face=(0,0,1.),a2=lambda u,v:1-np.abs(v*2-1));M.q[-1]['open']=not whole
            for z in range(int(ln*2.2)):u_=r.random();i=int(u_*(len(Q)-1));D=np.hypot(*Q[i]);spike(M,(Q[i,0],Q[i,1],H*(1.0-.55*D**2)*.9),(r.normal()*.12,r.normal()*.12,1),H*r.uniform(.45,1.0),th*.40,S2)
def bits():
    r=np.random.default_rng(4);sp=lambda n,R:[(R*math.sqrt((i+.4)/n)*math.cos(i*2.4+r.random()*.6),R*math.sqrt((i+.4)/n)*math.sin(i*2.4+r.random()*.6),r.random()) for i in range(n)]
    M=Model('rgeA');M.cage=.02   # a tuft of needles
    for i,(x,y,s) in enumerate(sp(16,.34)):spike(M,(x,y,-.02),(x*1.3+.15,y*1.3,1.),.14+.34*s*(1-2*(x*x+y*y)),.030,((4,2),(3,1)))
    M=Model('rgeB');M.cage=.03   # beads that lie, and some that don't
    for i,(x,y,s) in enumerate(sp(11,.42)):drop(M,(x,y,.02+(.12+.30*s if i%3==0 else 0)),.03+.05*s*s,1.,((6,5),(4,3)))
    M=Model('rgeC');M.cage=.03   # small drips
    for i,(x,y,s) in enumerate(sp(6,.30)):
        t=np.interp(np.linspace(0,1,60),[0,.42,1],[0,.68,1]);R=.035+.02*s;M.tube(np.stack([x+0*t,y+.02*np.sin(t*4+i),-.01+(.14+.24*s)*t],1),np.maximum(R*(1.9*np.exp(-t*7)+.35*(1-t)+.16)*(t<.8),R*1.2*np.sqrt(np.clip(1-((t-.8)/.2)**2,0,1))),m_('drp'),((6,10),(4,6)),(48,140),end=0,a2=0.)
        if i%2:drop(M,(x,y,.22+.34*s),R*.8,1.5,((6,5),(4,3)))
    M=Model('rgeD');M.cage=.02   # a small urchin
    body(M,(0,0,0),(.17,.17,.13),5,lods=((9,4),(6,2)))
    for i,u in enumerate(ball(34)):spike(M,u*[.15,.15,.11],u+[.1,0,.3],.16+.16*r.random(),.022,((3,2),(3,1)))
    M=Model('rgeE');M.cage=.03;skirt(M,3,.46,.05)   # ringed sand
    M=Model('rgeF');M.cage=.02;drop(M,(0,0,.5),.30,1.45,((9,8),(6,5)))   # the drop that rises (rgRise in 86-landmarks.js)
if SET=='u':
    urchin('rguA',3,150,.24,.62,.10);urchin('rguB',8,110,.20,.58,.55);urchin('rguC',12,130,.30,.40,.0,1.,.034,.7);urchin('rguD',17,64,.15,.72,.2,.8,.032);hang('rguE',21,.25,.92,110);hang('rguF',26,.20,.78,90,.9)
if SET=='d':drips('rgdA',4,16,.44,.34,.78);drips('rgdB',9,11,.30,.28,.95);drips('rgdC',15,19,.56,.30,.52);drips('rgdD',22,6,.20,.18,.80,.8)
if SET=='n':sound('rgnA',3,5,3,.95,.80,.92,.16,.040);sound('rgnB',7,6,2,.9,.92,.70,.24,.036);sound('rgnC',11,4,4,.85,.62,1.0,-.12,.044);sound('rgnD',15,7,2,.8,.95,.55,-.22,.034,.9)
if SET=='r':
    ringwall('rgrA',4,[(.30,9,.62,1.0,.25),(.56,17,.44,3.9,.18),(.82,25,.28,.4,.14)],.86);ringwall('rgrB',9,[(.34,8,.44,2.6,.3),(.70,17,.30,5.4,.2)],.60,.9);ringwall('rgrC',13,[(.42,13,.70,4.4,.24),(.76,21,.36,1.6,.16)],.30)
    maze('rgrD',5,4.6,.30,.040);maze('rgrE',11,4.0,.24,.044);maze('rgrF',19,5.4,.20,.034,.9)
if SET=='e':bits()
G.finish(OUT,SET,RES,DRAFT)
