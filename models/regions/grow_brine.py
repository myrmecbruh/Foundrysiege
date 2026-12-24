# Brine Stairs, grown from seeds (Blender): what hot salt water has built up, and what drying out has broken.
# blender -b --factory-startup --python grow_brine.py -- <work folder> <m pools | y chimneys and arches | f crust and blades | q clutter> [picture size, 2048] [draft | mesh]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import growlib as G
from growlib import *
A=sys.argv[sys.argv.index('--')+1:];OUT=os.path.abspath(A[0]);SET=A[1];RES=int(A[2]) if len(A)>2 else 2048;DRAFT=len(A)>3;G.MESH=len(A)>3 and A[3]=='mesh'
G.start();sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1));V_=lambda u,v:v
def thin(n,d=.16):q=n.n.new('ShaderNodeAmbientOcclusion');q.inside=True;q.only_local=True;q.samples=10;q.inputs['Distance'].default_value=d;return n.sm(.15,.85,n.m('SUBTRACT',1.,q.outputs['AO']))
def bands(n,sc_):   # the layers the water left, one a season: cream, rust, rose, ochre
    w=n.m('ADD',n.m('MULTIPLY',n.z(),sc_),n.m('MULTIPLY',n.noise(4.,5),1.5));k=n.a('TexNoise',{'W':w,'Detail':4.,'Scale':1.},noise_dimensions='1D').outputs[0];r=n.a('ValToRGB',{0:k});e=r.color_ramp;e.elements[0].position=.28;e.elements[0].color=(.44,.27,.17,1);e.elements[1].position=.74;e.elements[1].color=(.74,.62,.52,1)
    for p,q in((.40,(.60,.42,.29,1)),(.47,(.52,.20,.11,1)),(.52,(.70,.50,.36,1)),(.60,(.62,.34,.27,1)),(.66,(.72,.55,.44,1))):e.elements.new(p).color=q
    return r.outputs[0],k
def drip(n,s=40.,z=.10):return n.a('TexNoise',{'Vector':n.a('VectorMath',{0:n.pos(),1:(1.,1.,z)},operation='MULTIPLY').outputs[0],'Scale':s,'Detail':5.}).outputs[0]
def pol(n):   # a hill of pools: banded sides with runs down them, pale rims, still water
    c,k=bands(n,30.);b=n.noise(34.,6);d=drip(n);c=n.mix(n.m('MULTIPLY',n.sm(.35,.62,d),.45),c,(.80,.70,.61));c=n.mix(n.m('MULTIPLY',n.sm(.55,.35,b),.45),c,(.30,.15,.09));rm=at(n,'a2');c=n.mix(rm,c,n.mix(b,(.74,.62,.55),(.90,.84,.78)))
    w=n.sm(.35,.65,at(n,'a1'));wc=n.mix(n.sm(.35,.62,n.noise(3.2,4)),(.030,.20,.22),(.20,.44,.40));wc=n.mix(n.sm(.58,.72,n.noise(5.,3)),wc,(.55,.26,.20));c=n.mix(w,c,wc)
    nw=n.m('SUBTRACT',1.,w);return c,n.m('MULTIPLY',n.m('ADD',n.m('MULTIPLY',d,1.5),b),nw),n.m('ADD',.14,n.m('MULTIPLY',w,.86)),0.,.010
def tuf(n):   # knobbly spring stone, white salt on what sticks out
    c,k=bands(n,14.);a=n.noise(11.,8,None,.6);b=n.noise(46.,6);v=n.a('TexVoronoi',{'Vector':n.pos(),'Scale':22.}).outputs[0];c=n.mix(n.m('MULTIPLY',n.sm(.40,.60,a),.85),c,(.84,.75,.69));c=n.mix(n.m('MULTIPLY',n.sm(.52,.36,b),.45),c,(.40,.22,.15));return c,n.m('ADD',n.m('ADD',a,n.m('MULTIPLY',b,.5)),n.m('MULTIPLY',n.m('SUBTRACT',1.,v),.9)),.18,0.,.016
def lay(n):   # the arch: banded all through, runs of salt down it
    c,k=bands(n,13.);d=drip(n,26.,.10);b=n.noise(40.,6);c=n.mix(n.m('MULTIPLY',n.sm(.36,.54,d),.92),c,(.80,.70,.62));c=n.mix(n.m('MULTIPLY',n.sm(.5,.34,b),.4),c,(.34,.17,.11));return c,n.m('ADD',n.m('ADD',k,d),n.m('MULTIPLY',b,.5)),.16,0.,.014
def ice(n):   # drip stones: wet salt
    c=n.mix(drip(n,30.,.2),(.58,.38,.30),(.80,.70,.62));return c,n.noise(40.,5),.75,n.m('MULTIPLY',thin(n,.08),.6),.004
def slab(n):   # a crust plate: white on top, brown season layers on the broken edge (a1 = 1 there), grown rims of small crystals
    e=n.sm(.35,.6,at(n,'a1'));b=n.noise(44.,7);v=n.a('TexVoronoi',{'Vector':n.pos(),'Scale':13.},feature='DISTANCE_TO_EDGE').outputs[0];cr=n.sm(.07,.0,v);t=n.mix(n.sm(.35,.65,n.noise(5.,6)),(.50,.36,.30),(.78,.69,.62));t=n.mix(n.m('MULTIPLY',cr,.7),t,(.93,.89,.84));t=n.mix(n.m('MULTIPLY',n.sm(.50,.66,n.noise(3.,5)),.6),t,(.60,.30,.22));t=n.mix(n.m('MULTIPLY',n.sm(.5,.3,b),.6),t,(.34,.22,.17))
    l=n.a('TexNoise',{'W':n.m('ADD',n.m('MULTIPLY',at(n,'a2'),9.),n.m('MULTIPLY',n.noise(7.,4),1.2)),'Detail':4.,'Scale':1.},noise_dimensions='1D').outputs[0];s=n.mix(n.sm(.35,.62,l),(.42,.22,.13),(.80,.67,.57));s=n.mix(n.m('MULTIPLY',n.sm(.5,.35,b),.5),s,(.30,.15,.09))
    return n.mix(e,t,s),n.m('ADD',n.m('ADD',b,n.m('MULTIPLY',cr,1.2)),n.m('MULTIPLY',e,l)),n.m('SUBTRACT',.45,n.m('MULTIPLY',e,.3)),n.m('MULTIPLY',thin(n),n.m('SUBTRACT',.42,n.m('MULTIPLY',e,.4))),.007
def bla(n):   # blades the sun and wind have cut: hollowed flanks, clean sharp edges, dust at the foot
    v=n.a('TexVoronoi',{'Vector':n.a('VectorMath',{0:n.pos(),1:(1.,1.,.55)},operation='MULTIPLY').outputs[0],'Scale':17.,'Smoothness':.4},feature='SMOOTH_F1').outputs[0];b=n.noise(42.,6);c=n.mix(n.sm(.3,.7,n.noise(6.,6)),(.80,.66,.60),(.94,.90,.86));c=n.mix(n.m('MULTIPLY',n.sm(.55,.72,n.noise(3.1,5)),.55),c,(.74,.42,.34));f=n.sm(.22,.0,n.m('ADD',n.z(),n.m('MULTIPLY',b,.10)));c=n.mix(n.m('MULTIPLY',f,.8),c,(.50,.31,.21))
    return c,n.m('ADD',n.m('MULTIPLY',v,2.6),n.m('MULTIPLY',b,.35)),n.m('SUBTRACT',.6,n.m('MULTIPLY',f,.5)),n.m('MULTIPLY',thin(n,.10),n.m('SUBTRACT',.75,n.m('MULTIPLY',f,.7))),.010
def snd(n):
    a=n.noise(9.,8);b=n.noise(70.,5);w=n.a('TexWave',{'Vector':n.pos(),'Scale':9.,'Distortion':5.,'Detail':3.}).outputs[0];return n.mix(n.sm(.3,.7,a),(.34,.21,.14),(.50,.34,.24)),n.m('ADD',n.m('MULTIPLY',w,.7),b),.12,0.,.006
F=dict(pol=pol,tuf=tuf,lay=lay,ice=ice,slab=slab,bla=bla,snd=snd);MT={}
def m_(k):
    if k not in MT:MT[k]=mat(k,F[k],.5 if k in('pol','lay','tuf') else 0.)
    return MT[k]
# ---------------- a hill of pools. Every step is a riser, a rim and a floor; the rims bulge out in lobes, and the steps drift to one side, so that one flank is steep and the other broad
def stairs(name,seed,steps,H,spur,top=.10,w=1.,lods=(84,42,18)):
    M=Model(name,w);M.cage=.03;r=np.random.default_rng(seed);a0=r.uniform(0,6.28);K=5;KN=steps*K;NA=1440;A=np.arange(NA)/NA*2*pi;ca,sa=np.cos(A),np.sin(A)
    # how the land under it falls: a few spurs and gullies, one flank steep, the other broad. The steps follow that, each with basins of its own that bulge out
    side=.5+.5*np.cos(A-a0);foot=.80*(1+.16*fbm(ca*1.2,sa*1.2,.3,3,seed)+.05*np.cos(A-a0));pw=.55+1.0*(1-side)+.35*fbm(ca*1.6,sa*1.6,5.,2,seed);dh=r.uniform(.6,1.25,steps);Z=np.concatenate([[0],np.cumsum(dh)/dh.sum()*H]);RR=[];wt=r.permutation(np.resize([.3,.45,1.,2.4],steps-1));tt=np.concatenate([[0],np.cumsum(wt)/wt.sum()])   # wide benches beside bundles of narrow ones
    for k in range(steps):
        q=top+(foot-top)*np.clip(1-tt[k],0,1)**np.clip(pw,.4,2.2);q=q*(1+spur*fbm(ca*1.7,sa*1.7,k*.22,3,seed+9));m=q.mean();n=max(3,int(round(m*r.uniform(7,11))));e=np.sort(r.uniform(0,1,n)*.65/n+np.arange(n)/n)*2*pi;d=np.min(np.abs((A[:,None]-e[None]+pi)%(2*pi)-pi),1);gap=np.minimum(d*n/pi,1);q=q*(1+.22*min(1,.22/m)*0+.0)+(.075+.03*r.random())*np.sqrt(np.clip(1-(1-gap)**2,0,1))*min(1,m*2.6)-.045
        if RR:q=np.minimum(q,RR[-1]-(.030+.022*(1+fbm(ca*3,sa*3,k*1.7,2,seed+3))))
        RR.append(np.maximum(q,.035))
    f1=lambda k,a:np.interp(a%(2*pi),np.append(A,2*pi),np.append(RR[k],RR[k][0]))
    def f(u,v,fine):
        a=u*2*pi;t=v*KN;P=np.zeros(u.shape+(3,));ks=np.minimum((t/K).astype(int),steps-1);rel=t-ks*K
        for k in range(steps):
            s=ks==k
            if not s.any():continue
            A_=a[s];R=f1(k,A_);In=f1(k+1,A_) if k+1<steps else 0*R;c,n_=np.cos(A_),np.sin(A_);z0=Z[k]-(.0 if k else .03);z1=Z[k+1];st=z1-z0;q=rel[s];rim=.010+.010*fbm(c*3,n_*3,k*2.3,3,seed+4);sag=.010*fbm(c*2.2,n_*2.2,k*1.3,2,seed+6)*(1 if k+1<steps else 0);wd=np.minimum(.020+.010*fbm(c*4,n_*4,k,2,seed),(R-In)*.22)
            out=np.interp(q,[0,1,2,3,4,5],[.004,.020,.0,0,0,0]);inn=np.interp(q,[0,2,3,4],[0,0,1,1.8])*wd;fl=np.clip(q-4,0,1);x=(R+out-inn)*(1-fl)+(In+.004)*fl;z=np.where(q<=2,z0+(z1+rim+sag-z0)*np.interp(q,[0,1,2],[0,.62,1]),z1+(rim+sag)*np.clip(3-q,0,1)*1.-np.clip(q-3,0,1)*.010)
            if fine:
                g=np.where(q<2.3,1,0)*np.sin(np.clip(q/2.3,0,1)*pi)**.5;fu=.013*np.abs(np.sin(A_*(14+9*R*6)//1*0+A_*round(26*float(RR[k].mean())+6)+2.5*fbm(c*4,n_*4,k,3,seed+1)))**.7+.022*fbm(c*11*R,n_*11*R,z*3,4,seed+2)+.010*fbm(c*30*R,n_*30*R,z*22,4,seed+5);x=x+fu*g*np.clip(st/.05,.4,1.3);z=z+.007*fbm(c*x*24,n_*x*24,k,4,seed)*np.clip(1-np.clip(q-3,0,1),0,1)
            P[s]=np.stack([c*x,n_*x,z],-1)
        return P
    rel=lambda v:np.minimum(v*KN,KN-1e-6)%K
    M.add(f,m_('pol'),(4.6,1.9),((lods[0],KN),(lods[1],KN),(lods[2],steps)),(900,KN*9),face=(0,0,1.),a1=lambda u,v:np.where(rel(v)>3.55,1.,np.clip((rel(v)-3.2)/.35,0,1))*(v>.0),a2=lambda u,v:np.exp(-((rel(v)-2.5)/.75)**2))
# ---------------- chimneys: springs that built themselves up, knob upon knob, round their own mouths
def stack(M,r,p,h,R,lean,seed,open_,lods=((16,26),(9,13),(6,6)),mk='tuf'):
    n=r.integers(4,8);kz=np.sort(r.uniform(.08,.97,n));kr=r.uniform(.10,.30,n);kw=r.uniform(.035,.075,n);mp=r.uniform(.45,.62)
    def f(u,v,fine):
        a=u*2*pi;t=np.clip(v/(.90 if open_ else 1.),0,1);b=np.clip((v-.90)/.10,0,1) if open_ else 0*v;q=R*(1.05*(1-t)**1.15+.30+.75*np.exp(-t*9))
        for z_,k,w in zip(kz,kr,kw):q=q+R*k*(1.15-t)*np.exp(-np.abs((t-z_)/w)**2.4)*(1+.55*np.sin(a*2+z_*40))
        lip=R*.12*np.exp(-((t-1)/.05)**2)*(1 if open_ else 0);q=(q+lip)*(1-b*(1-mp)) if open_ else q*np.sqrt(np.clip(1-np.clip((t-.88)/.12,0,1)**2,0,1))
        ca,s_=np.cos(a),np.sin(a);z=h*t-b*h*.16;q=q*(1+.24*fbm(ca*1.1+seed,s_*1.1,t*h/R*.55,3,seed)+(.16*fbm(ca*3,s_*3,t*h/R*1.6,5,seed+1) if fine else .06*fbm(ca*3,s_*3,t*h/R*1.6,2,seed+1)));c=lean*(t**1.6);return np.stack([p[0]+c[...]*math.cos(seed)+ca*q,p[1]+c*math.sin(seed)+s_*q,z-.03],-1)
    M.add(f,m_(mk),(2*pi*R*1.1,h*1.1),lods,(200,260),a1=0.,w=1.)
def chimneys(name,seed,L,small,w=1.):   # L: x, y, height, radius, lean, open
    M=Model(name,w);M.cage=.035;r=np.random.default_rng(seed)
    for i,(x,y,h,R,l,o) in enumerate(L):stack(M,r,(x,y),h,R,l,seed*7+i,o)
    for i in range(small):b=(i+r.random()*.7)*2.4;d=.20+.24*math.sqrt(r.random());h=r.uniform(.07,.24);stack(M,r,(math.cos(b)*d,math.sin(b)*d),h,h*r.uniform(.26,.42),h*.1,seed*11+i,i%3==0,((8,9),(5,5),(4,2)))
    apron(M,seed,.50,.10)
def apron(M,seed,R,h,mk='tuf',sx=1.,x0=0.):   # the stone that has spread round the foot
    def f(u,v,fine):a=u*2*pi;q=(1-v)*R*(1+.25*fbm(np.cos(a)*1.4,np.sin(a)*1.4,seed+.5,3,seed));x,y=np.cos(a)*q*sx,np.sin(a)*q;t=np.clip(q/R,0,1.3);return np.stack([x+x0,y,h*np.clip(1-t,0,1)**1.2*(1+.4*fbm(x*8,y*8,seed,5 if fine else 2,seed))+.018*(1-np.clip(t,0,1)**6)-.035*t**4],-1)
    M.add(f,m_(mk),(R*2.2,R*2.2),((24,5),(12,3),(8,1)),(260,90),True,(0,0,1.))
# ---------------- arches the runs have left standing, stone teeth hanging from them
def arch(name,seed,span,H,R,teeth,cut=None,w=1.):
    M=Model(name,w);M.cage=.035;r=np.random.default_rng(seed);p=bez((-span*1.04,0,-.06),(-span*.98,.05,H*.95),(-span*.35,-.06,H*1.33),(span*.4,.05,H*1.30),(span*.96,-.04,H*.85),(span*1.0,0,-.06),n=90);tt=np.linspace(0,1,90)
    def body(p,rad,cap):
        def pr(a,t,fine):z=np.interp(t,np.linspace(0,1,len(p)),p[:,2]);l=.05*fbm(z*16,seed+.3,.05*np.cos(a),4,seed);return 1+.50*fbm(np.cos(a)*1.0,np.sin(a)*1.0,t*4.5,4 if fine else 2,seed)+.16*np.cos(2*a)*np.sin(t*9+seed)+.30*np.abs(fbm(np.cos(a)*2.4,np.sin(a)*2.4,t*11,3 if fine else 1,seed+5))-.06+(.10*np.abs(fbm(np.cos(a)*5,np.sin(a)*5,z*1.4,4,seed+7)) if fine else 0)+(l+.10*fbm(np.cos(a)*4,np.sin(a)*4,t*26,5,seed+2) if fine else 0)
        M.tube(p,rad,m_('lay'),((14,44),(8,20),(5,8)),(200,800),prof=pr,end=.03 if cap else 0,a1=0.)
    rad=R*(1.0+.55*np.abs(tt-.5)**2*4+.55*np.exp(-tt*16)+.55*np.exp(-(1-tt)*16))
    if cut:
        k0,k1=int(90*cut[0]),int(90*cut[1]);
        q=rad[:k0].copy();q[-9:]*=np.linspace(1,.35,9);body(p[:k0],q,True);q=rad[k1:][::-1].copy();q[-9:]*=np.linspace(1,.35,9);body(p[k1:][::-1],q,True)
        for i in range(5):x=span*(cut[0]+cut[1]-1)+r.uniform(-.16,.16);lumpy(M,(x,r.uniform(-.14,.14),.02),r.uniform(.05,.10),seed+i,'lay')
    else:body(p,rad,False)
    for i in range(13):   # knobs and shelves the runs have built on it
        t=r.uniform(.05,.95)
        if cut and cut[0]-.06<t<cut[1]+.06:continue
        j=int(t*89);b=r.uniform(-.5,3.6);q=rad[j]*r.uniform(.45,.95);lumpy(M,p[j]+[math.cos(b)*rad[j]*.35,math.sin(b)*rad[j]*.75*(1 if i%2 else -1),r.uniform(-.7,.5)*rad[j]],q,seed*9+i,'lay',r.uniform(.7,1.3),((10,7),(6,4),(4,2)))
    for i in range(teeth):
        t=r.uniform(.14,.86)
        if cut and cut[0]-.05<t<cut[1]+.05:continue
        j=int(t*89);c=p[j]+[0,r.uniform(-.55,.55)*rad[j],-rad[j]*.62];l=H*r.uniform(.06,.42)**1.0*(1-abs(t-.5)*.8);l=min(l,c[2]*.75);k=np.linspace(0,1,30);M.tube(np.stack([c[0]+0*k,c[1]+0*k,c[2]-l*k],-1),l*(.17*(1-k)**.8+.02)+.007,m_('ice'),((6,5),(4,2),None),(28,60),prof=lambda a,t,fine:1+.18*np.sin(t*30)*(1-t),end=.05)
        if r.random()<.5:h=l*r.uniform(.35,.7);M.tube(np.stack([c[0]+0*k,c[1]+0*k,-.01+h*k],-1),h*(.30*(1-k)**.7+.05),m_('ice'),((6,4),(4,2),None),(28,50),prof=lambda a,t,fine:1+.15*np.sin(t*24)*(1-t),end=.12)
    for s in(-1,1):apron(M,seed+s,.30*span/.8,.10,'lay',1.,s*span)
def lumpy(M,c,s,seed,k,flat=.75,lods=((8,5),(5,3),(4,2))):
    def f(u,v,fine):a=u*2*pi;e=(v-.5)*pi;x,y,z=np.cos(a)*np.cos(e),np.sin(a)*np.cos(e),np.sin(e);q=1+.35*fbm(x*1.3+seed,y*1.3,z*1.3,2,seed)+(.10*fbm(x*5+seed,y*5,z*5,4,seed) if fine else 0);return np.stack([x*q*s,y*q*s,z*q*s*flat],-1)+np.asarray(c,float)
    M.add(f,m_(k),(2*pi*s*.8,pi*s*.8),lods,(60,34))
# ---------------- heaved crust: the dry lake's skin has pushed itself up along a line until it broke; two rows of plates lean on each other
def plate(M,r,c,R,th,rot,small=False):
    n=int(r.integers(5,8));an=np.sort((np.arange(n)+r.uniform(-.3,.3,n))*2*pi/n);rad=R*r.uniform(.72,1.12,n);C=np.stack([np.cos(an)*rad,np.sin(an)*rad*r.uniform(.7,1.)],-1);T=rotm(rot);sd=int(r.integers(1,9999));warp=r.uniform(-.16,.30)*R
    def f(u,v,fine):
        k=u*n;i=np.floor(k).astype(int)%n;g=(k-np.floor(k))[...,None];E=C[i]*(1-g)+C[(i+1)%n]*g;t=v*5;s=np.interp(t,[0,1,2,3,4,5],[0,.86,.97,1.0,.93,0]);h=np.interp(t,[0,1,2,3,4,5],[-1,-1,-.72,.7,1,1])*.5*th
        X=E*s[...,None];x,y=X[...,0],X[...,1];q=(x*x+y*y)/(R*R);z=h+warp*q
        if fine:e=np.clip(1-np.abs(t-2.5)/1.1,0,1);w=1+.07*fbm(x/R*4+sd,y/R*4,h/th*2,5,sd)*e;x=x*w;y=y*w;z=z+th*.10*fbm(x/R*5,y/R*5,sd,5,sd)*(1-e)+.0
        return np.stack([x,y,z],-1)@T.T+np.asarray(c,float)
    M.add(f,m_('slab'),(R*3.2,R*2.2),((n*2,5),(n,5),(n,3)) if not small else ((n,5),(n,3),None),(n*26,110),a1=lambda u,v:np.clip(1-np.abs(v*5-2.5)/1.35,0,1)**.5,a2=lambda u,v:np.interp(v*5,[0,1,2,3,4,5],[0,0,.14,.85,1,1])+sd*.37)
def crust(name,seed,L,n,R,tilt,small,w=1.):
    M=Model(name,w);M.cage=.02;r=np.random.default_rng(seed);bend=r.uniform(-.25,.25)
    for i in range(n):
        s=1 if i%2 else -1;t=(i+.5)/n*2-1;k=1-.55*abs(t)**1.6;q=R*k*r.uniform(.8,1.2);ti=(tilt+r.normal()*.16)*(.75+.25*k);y=t*L;x=bend*(1-t*t)*L+s*q*(.42+.12*r.random());M_=(0,s*ti,r.uniform(0,6.28));T=rotm((r.normal()*.12,s*ti,0));plate(M,r,(x,y,q*math.sin(ti)*.80-.02),q,q*r.uniform(.17,.26),Euler(tuple((Euler((r.normal()*.12,s*ti,0)).to_matrix()@Euler((0,0,r.uniform(0,6.28))).to_matrix()).to_euler())))
    for i in range(small):t=r.uniform(-1.05,1.05);s=1 if r.random()<.5 else -1;q=R*r.uniform(.16,.42);plate(M,r,(bend*(1-t*t)*L+s*R*r.uniform(.75,1.5),t*L*1.05,q*.22),q,q*r.uniform(.22,.4),(r.normal()*.5,r.normal()*.5,r.uniform(0,6.28)),True)
    def bed(u,v,fine):a=u*2*pi;q=(1-v)*(1+.2*fbm(np.cos(a)*1.4,np.sin(a)*1.4,seed,3,seed));y=np.sin(a)*q*L*1.22;x=np.cos(a)*q*R*1.75+bend*(1-np.clip(y/L,-1,1)**2)*L;return np.stack([x,y,R*.42*np.clip(1-q,0,1)*(1+.4*fbm(x*9,y*9,seed,5 if fine else 2,seed))+.012*(1-q**6)-.03*q**4],-1)
    M.add(bed,m_('snd'),(R*3,L*2),((18,4),(10,2),(8,1)),(240,80),True,(0,0,1.))
# ---------------- blades: a salt field cut by sun and wind into rows of leaning blades, all the same way
def blade(M,r,c,h,wd,th,lean,yaw,seed,lods):
    ca,sa=math.cos(yaw),math.sin(yaw);sk=r.normal()*.16
    def f(u,v,fine):
        a=u*2*pi;t=v;q=(1-t)**.78*(1-.30*np.sin(t*pi)*.8)+.35*np.exp(-t*11);x=np.sign(np.cos(a))*np.abs(np.cos(a))**1.25*q*wd;y=np.sign(np.sin(a))*np.abs(np.sin(a))**.9*q*th;n1=fbm(np.cos(a)*1.2+seed,np.sin(a)*1.2,t*3.2,4 if fine else 2,seed);x=x*(1+.30*n1);y=y*(1+.35*n1);x=x+wd*.18*np.sin(t*9+seed)*(1-t);X=x+sk*h*t*t;return np.stack([c[0]+X*ca-y*sa+lean[0]*h*t**1.3,c[1]+X*sa+y*ca+lean[1]*h*t**1.3,h*t-.03],-1)
    M.add(f,m_('bla'),(2.6*(wd+th),h*1.1),lods,(110,170),end=0)
def blades(name,seed,n,H,R,w=1.,lean=.34):
    M=Model(name,w);M.cage=.022;r=np.random.default_rng(seed)
    for i in range(n):
        q=R*math.sqrt((i+.5)/n);b=i*2.39996+r.normal()*.25;x,y=math.cos(b)*q,math.sin(b)*q*.85;h=H*(1-.62*(q/R)**1.7)*r.uniform(.62,1.08);wd=h*r.uniform(.13,.20)+.02;big=h>H*.42;blade(M,r,(x,y),h,wd,wd*r.uniform(.38,.55),(lean*r.uniform(.7,1.2),r.normal()*.05),pi/2+r.normal()*.28,seed*50+i,((8,8),(5,4),(4,2)) if big else ((6,5),(4,3),(3,1)))
    def bed(u,v,fine):a=u*2*pi;q=(1-v)*(1+.2*fbm(np.cos(a)*1.4,np.sin(a)*1.4,seed,3,seed));x,y=np.cos(a)*q*R*1.32,np.sin(a)*q*R*1.15;return np.stack([x,y,H*.15*np.clip(1-q,0,1)**.8*(1+.5*fbm(x*8,y*8,seed,5 if fine else 2,seed))+.012*(1-q**6)-.03*q**4],-1)
    M.add(bed,m_('bla'),(R*2.4,R*2.4),((20,5),(12,3),(8,1)),(260,90),True,(0,0,1.))
def bits():
    r=np.random.default_rng(4)
    def spots(n,R):return [(R*math.sqrt((i+.4)/n)*math.cos(i*2.4+r.random()*.6),R*math.sqrt((i+.4)/n)*math.sin(i*2.4+r.random()*.6),r.random()) for i in range(n)]
    M=Model('rgqA');M.cage=.03
    for i,(x,y,s) in enumerate(spots(12,.44)):lumpy(M,(x,y,.02+.02*s),.03+.09*s*s,i*3,'tuf')
    M=Model('rgqB');M.cage=.02   # chips of crust
    for i,(x,y,s) in enumerate(spots(8,.42)):plate(M,r,(x,y,.03),.08+.12*s,.03+.02*s,(r.normal()*.35,r.normal()*.35,r.random()*6),True)
    M=Model('rgqC');M.cage=.02   # small blades
    for i,(x,y,s) in enumerate(spots(12,.36)):blade(M,r,(x,y),.10+.26*s,.035+.03*s,.02+.012*s,(.3,0.),pi/2+r.normal()*.3,i*9,((6,4),(4,2)))
    M=Model('rgqD');M.cage=.03   # small stumps with a mouth
    for i,(x,y,s) in enumerate(spots(7,.34)):stack(M,r,(x,y),.08+.24*s,.05+.04*s,.02,i*5+2,i%2==0,((8,8),(5,4)))
    M=Model('rgqE');M.cage=.03   # a drift
    M.add(lambda u,v,fine:(lambda a,q:np.stack([np.cos(a)*q*.5*(1+.2*np.cos(a)),np.sin(a)*q*.36,.12*np.cos(np.clip(q,0,1)*pi/2)**1.3*(1+.3*np.cos(a))+(.006*np.sin(np.cos(a)*q*40+3*np.sin(a)*q) if fine else 0)-.03*q**4],-1))(u*2*pi,(1-v)*(1+.12*fbm(np.cos(u*2*pi)*2,np.sin(u*2*pi)*2,3,3,1))),m_('snd'),(1.,1.),((14,5),(8,2)),(160,70),True,(0,0,1.))
if SET=='m':   # no step may be higher than a jump (1.28 m) at the size they stand in the world
    stairs('rgmA',2,12,.50,.50,lods=(76,36,16));stairs('rgmB',5,6,.24,.46);stairs('rgmC',9,9,.36,.50);stairs('rgmD',14,3,.13,.30,.30,.8,(56,28,14));stairs('rgmE',22,4,.20,.34,.16,.8,(56,28,14))
if SET=='y':
    chimneys('rgyA',3,[(0,0,.95,.150,.05,1),(-.21,.10,.70,.115,.05,1),(.20,.12,.60,.105,-.03,0),(.06,-.24,.44,.10,.03,1)],9);chimneys('rgyB',8,[(.05,0,.72,.17,-.05,1),(-.24,-.08,.46,.13,-.04,0),(.22,.17,.38,.11,.04,1)],8);chimneys('rgyC',13,[(0,0,.90,.105,.10,1),(.14,.10,.52,.08,.04,0)],6,.8)
    arch('rgyD',4,.80,.66,.150,52);arch('rgyE',11,.84,.52,.125,44);arch('rgyF',17,.80,.62,.150,40,(.40,.64),.9)
if SET=='f':
    crust('rgfA',3,.62,12,.27,.95,14);crust('rgfB',7,.70,14,.21,.80,16);crust('rgfC',12,.40,7,.30,1.10,10,.9)
    blades('rgfD',5,30,.72,.42);blades('rgfE',9,24,.52,.50,.9);blades('rgfF',16,16,.90,.30,.9,.24)
if SET=='q':bits()
G.finish(OUT,SET,RES,DRAFT)
