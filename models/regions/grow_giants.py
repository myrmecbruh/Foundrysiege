# Giants' Rest, grown from seeds (Blender): shells, ribs and skulls of giants, and the shards and small shells that gather round them.
# blender -b --factory-startup --python grow_giants.py -- <work folder> <s shells | b bones | j shards and small shells> [picture size, 2048] [draft | mesh]
# Shells have their middle at the origin: the game tumbles and buries them (js/86-landmarks.js, rgPose). Ribs and skulls stand in the ground, z = 0.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import growlib as G
from growlib import *
A=sys.argv[sys.argv.index('--')+1:];OUT=os.path.abspath(A[0]);SET=A[1];RES=int(A[2]) if len(A)>2 else 2048;DRAFT=len(A)>3;G.MESH=len(A)>3 and A[3]=='mesh'
G.start();BLACK=(0.,0.,0.)
def bands(n,w,k,d=1.4):return n.a('TexNoise',{'W':n.m('ADD',n.m('MULTIPLY',w,k),n.m('MULTIPLY',n.noise(5.,4),d)),'Detail':4.,'Scale':1.},noise_dimensions='1D').outputs[0]
def grit(n,c,s=95.,k=.42):return n.mix(n.sm(.3,.7,n.noise(s,5)),n.mix(k,c,BLACK),c)
def shl(n):   # weathered shell: growth bands along a1, four tones by a2, worn patches down to the mother-of-pearl
    v=at(n,'a1');t=at(n,'a2');w=bands(n,v,60.);b=n.noise(20.,6);r=n.sm(.38,.62,w);c=n.mix(r,(.62,.52,.40),(.34,.20,.14))
    for a,q in((.16,((.60,.50,.44),(.42,.19,.17))),(.5,((.46,.46,.44),(.20,.21,.24))),(.83,((.66,.58,.40),(.40,.29,.10)))):c=n.mix(n.sm(a-.04,a+.04,t),c,n.mix(r,*q))
    c=n.mix(n.m('MULTIPLY',n.sm(.52,.68,n.noise(3.5,6,None,.8)),.45),c,(.24,.23,.15));pk=n.sm(.62,.65,n.noise(5.,5,None,1.));c=n.mix(pk,c,irid(n));return grit(n,c,100.,.3),n.m('SUBTRACT',n.m('ADD',w,n.m('MULTIPLY',b,.8)),n.m('MULTIPLY',pk,.8)),n.m('ADD',.08,n.m('MULTIPLY',pk,.8)),0.,.006
def irid(n):
    e=n.a('ValToRGB',{0:n.m('FRACT',n.m('MULTIPLY',n.noise(5.,3,None,.6),3.2))});r=e.color_ramp;r.elements[0].color=(.50,.36,.40,1);r.elements[1].color=(.50,.37,.41,1)
    for p,q in((.3,(.26,.48,.45,1)),(.6,(.52,.48,.34,1)),(.8,(.33,.36,.55,1))):r.elements.new(p).color=q
    return e.outputs[0]
def prl(n):   # inside: mother-of-pearl, dirt further in
    v=at(n,'a1');c=n.mix(n.sm(.35,.75,n.noise(9.,6)),irid(n),(.40,.34,.27));c=n.mix(n.sm(.45,1.,v),c,(.05,.035,.03));return c,n.m('MULTIPLY',n.noise(14.,4),.4),n.m('SUBTRACT',.42,n.m('MULTIPLY',v,.4)),0.,.004
def bon(n):   # old bone: grain along it, cracks, stained and mossy near the soil
    v=at(n,'a1');t=at(n,'a2');z=n.z();g=n.a('TexNoise',{'Vector':n.a('VectorMath',{0:n.pos(),1:(1.,1.,.16)},operation='MULTIPLY').outputs[0],'Scale':34.,'Detail':7.}).outputs[0];b=n.noise(6.,7,None,.8);c=n.mix(n.sm(.35,.65,g),(.33,.26,.18),(.58,.51,.40));c=n.mix(n.m('MULTIPLY',n.sm(.45,.7,b),.6),c,(.38,.24,.14))
    k=n.sm(.055,.0,n.a('TexVoronoi',{'Vector':n.a('VectorMath',{0:n.pos(),1:(1.,1.,.3)},operation='MULTIPLY').outputs[0],'Scale':13.},feature='DISTANCE_TO_EDGE').outputs[0]);k=n.m('MULTIPLY',k,n.sm(.42,.6,n.noise(4.,4)));c=n.mix(n.m('MULTIPLY',k,.85),c,(.08,.05,.035));c=n.mix(n.m('MULTIPLY',n.sm(.22,.0,z),.75),c,n.mix(n.sm(.4,.6,b),(.13,.10,.06),(.19,.19,.09)));c=n.mix(n.sm(.2,.9,t),c,(.045,.03,.022))
    return grit(n,c,90.,.35),n.m('SUBTRACT',n.m('ADD',g,n.m('MULTIPLY',b,.5)),n.m('MULTIPLY',k,1.6)),.12,0.,.008
def cel(n):d=n.a('TexVoronoi',{'Vector':n.pos(),'Scale':70.}).outputs[0];c=n.mix(n.sm(.15,.5,d),(.06,.035,.025),(.50,.36,.24));return c,d,.1,0.,.012   # spongy inside of a broken bone
def rok(n):b=n.noise(7.,8,None,.7);c=n.mix(n.sm(.35,.65,b),(.12,.10,.085),(.28,.24,.20));return grit(n,c),b,.15,0.,.02
def tuf(n):v=at(n,'a1');c=n.mix(v,(.13,.13,.06),(.46,.36,.20));return c,n.noise(40.,4),.1,0.,.004
F=dict(shl=shl,prl=prl,bon=bon,cel=cel,rok=rok,tuf=tuf);MT={}
def m_(k):
    if k not in MT:MT[k]=mat(k,F[k])
    return MT[k]
V_=lambda u,v:v
# ---------------- shells
def spiral(name,seed,turns,W,sq=.85,rise=0.,ribs=30,rib=.07,spines=0,cut=1.,flare=.35,tone=0.,w=1.,fold=.1,tb=0.,lods=((15,60),(8,28),(7,20))):
    """a coiled shell. W: how much it shrinks with each turn, rise: how far it is drawn out into a spire, tb: how thick the tube is (share of the whorl), cut: < 1 = the mouth is broken off, flare: how wide the lip opens"""
    r=np.random.default_rng(seed);M=Model(name,w);M.cage=.03;lg=math.log(1/W);ph=r.random()*6
    def pt(u,v,fine,k=1.,lip=True):
        t=v*cut;th=t*turns*2*pi;R=np.exp(-(1-t)*turns*lg);rad=R*(tb or (1-W)/2*1.07);a=u*2*pi;f=1+rib*np.abs(np.sin(t*turns*ribs/2))**.7*(1+.35*np.cos(a*2))+fold*.5*np.sin(a*4+ph)
        if fine:f=f+.014*np.sin(a*22)+.03*fbm(np.cos(a)*3+t*30,np.sin(a)*3,t*40,3,seed)
        if lip:f=f*(1+flare*ss(.94,1.,v)+(.10*fbm(a*1.5,a*0,seed,3,seed)*ss(.97,1,v) if cut<1 else 0))
        rr=rad*f*k;c=R-rad;q=c+np.cos(a)*rr;return np.stack([np.cos(th)*q,np.sin(a)*rr*sq+rise*R*1.,np.sin(th)*q],-1)
    mid=np.array([0,rise*.52,0]);s_=.62/(1+rise*.35) if rise<1 else .95/(rise+.6);tw=tb or (1-W)/2
    M.add(lambda u,v,fine:(pt(u,v,fine)-mid)*s_,m_('shl'),(2*pi*tw*.8*s_,turns*3.6*s_*.6),lods,(110,1000),a1=lambda u,v:v,a2=tone)
    M.q[-1]['pw']=.62   # more rings where it is wide
    for i in range(int(turns*spines)):   # spines in two rows, tapering, some snapped
        for a0 in(.12,.88):
            v=(i+.5+r.uniform(-.2,.2))/(turns*spines)
            if v<.45 or v>.97 or r.random()<.12:continue
            V=np.array([[v]]);U=np.array([[a0]]);p=(pt(U,V,False)[0,0]-mid)*s_;c=(pt(np.array([[.0]]),V,False,0.)[0,0]-mid)*s_;q=unit(p-c);R_=np.linalg.norm(p-c);l=R_*r.uniform(1.,1.9)*(.35 if r.random()<.2 else 1);b=unit(np.cross(q,[0,1.,0]))*r.uniform(.1,.5)
            M.tube(bez(p-q*R_*.25,p+q*l*.5,p+(q+b)*l),np.linspace(.26,.03,40)*R_,m_('shl'),((6,4),(4,2),(3,1)),(24,40),end=.05,a1=lambda u,v:v*.5,a2=tone,w=.6)
    M.add(lambda u,v,fine:(pt(u,1-v*.16,fine,(1-.10*np.clip(v*12,0,1)-.12*v)*np.sqrt(np.clip(1-v**6,0,1)),False)*1.+(pt(u,1-v*.0-v*.16,fine)-pt(u,1-v*.16,fine,1.,False))*(1-np.clip(v*8,0,1))[...,None]-mid)*s_,m_('prl'),(2*pi*tw*.8*s_,.5*s_),((lods[0][0],5),(lods[1][0],4),(lods[2][0],3)),(110,90),a1=V_,w=.8,inside=True)
def valve(name,seed,folds,deep,wide=1.,tone=0.,w=1.,am=.06,lods=((26,8),(14,4),(8,2))):
    """one half of a clam or scallop, cup downwards; both sides meet at the rim"""
    r=np.random.default_rng(seed);M=Model(name,w);M.cage=.03;sk=r.uniform(-.12,.12);ph=r.random()*3
    def f(u,v,fine,inn):
        a=(u*2-1)*1.42;e=1+.07*np.cos(a*folds+ph)*v+.05*fbm(a*1.4,a*0,seed,3,seed);x=.60*v*np.sin(a)*e*wide*(1.08);y=.60*v*np.cos(a)*e-.28;h=deep*np.sin(np.clip(v,0,1)**.72*pi*.93)*(1-.25*np.abs(a/1.42)**3)+am*v**1.4*np.cos(a*folds+ph);x=x+sk*v*v*.4
        if fine and not inn:h=h+.010*np.sin(v*64+2*fbm(a*2,v*3,0,3,seed))+.012*fbm(x*9,y*9,seed,4,seed)
        ed=np.clip(np.minimum(np.minimum(u,1-u)*14,(1-v)*12),0,1);return np.stack([x,y,h-(.035+.02*deep)*ed*(1 if inn else 0)-deep*.45],-1)
    for inn,m in((False,'shl'),(True,'prl')):M.add(lambda u,v,fine,inn=inn:f(u,v,fine,inn),m_(m),(1.25*wide,.75),lods,(420,130),face=(0,0,-1. if inn else 1.),a1=(lambda u,v:v) if not inn else (lambda u,v:.25*(1-v)),a2=tone,w=1. if not inn else .75);M.q[-1]['open']=True
# ---------------- bones
def jag(seed):return lambda a:.5*np.sin(a*3+seed)+.35*np.sin(a*5+seed*2)+.25*np.sin(a*8+seed*3)
def rib(name,seed,H,out,back,wd,brk=1.,w=1.):
    """stands in the soil, bows outwards (+x) and comes back; flat in section; brk < 1: snapped off, spongy inside"""
    r=np.random.default_rng(seed);M=Model(name,w);M.cage=.02;pt=bez((-.05,0,-.10),(out*1.15,.02,H*.30),(out*1.1,r.uniform(-.06,.06),H*.86),(-back,r.uniform(-.08,.08),H*1.04),n=60);n=int(60*brk);pt=pt[:n] if brk<1 else pt;t=np.linspace(0,1,len(pt));T=t*brk
    rad=wd*(1.18-.72*T**1.6+.10*np.sin(T*9+seed)+.35*np.exp(-T*16));j=jag(seed)
    pr=lambda a,t,fine:1+.34*np.cos(a*2)+.10*np.cos(a*3+1)+.12*fbm(np.cos(a)*1.5+seed,np.sin(a)*1.5,t*7,3,seed)-.10*np.exp(-((a-3.1)/.5)**2)+(.02*np.sin(a*24+3*fbm(a*2,t*6,0,2,seed))+.05*fbm(np.cos(a)*6,np.sin(a)*6,t*30,4,seed+3) if fine else 0)
    To=Tube(pt,rad,pr,.05 if brk==1 else 0);d=(pt[-1]-pt[-4])/np.linalg.norm(pt[-1]-pt[-4]);f=lambda u,v,fine:To(u,v,fine)+d*(wd*.9*j(u*2*pi)*ss(.86,1.,v))[...,None]*(brk<1)
    M.add(f,m_('bon'),(2*pi*wd,To.len),((12,16),(7,8),(4,4)),(120,420),a1=V_,end=.05 if brk==1 else 0.)
    b0=To.i(To.p,np.zeros(1))[0];M.add(lambda u,v,fine:b0+(f(u,np.zeros_like(v),False)-b0)*(1-v)[...,None],m_('cel'),(2*wd,2*wd),((12,1),(7,1),(4,1)),(60,6),True,-unit(pt[1]-pt[0]),a1=V_)
    if brk<1:M.add(lambda u,v,fine:(lambda X:To.i(To.p,np.ones_like(u))+(X-To.i(To.p,np.ones_like(u)))*(1-v)[...,None]-d*(wd*.5*np.sin(v*pi/2))[...,None])(f(u,np.ones_like(v),False)),m_('cel'),(2*wd,2*wd),((12,2),(7,1),(4,1)),(120,20),True,d,a1=V_)
def skull(name,seed,L,snout,H,eyes,teeth=9,horns=0,crest=0.,tone=0.,w=1.):
    """the top of a skull, the rest is in the soil. L: half its length (y), snout: how narrow the front is, eyes: [(along -1..1, across, size)]"""
    r=np.random.default_rng(seed);M=Model(name,w);M.cage=.05;N_=(L*.62,.055*snout+.03,.05)
    def wid(y):q=np.clip(y/L,-1,1);return (.36*ss(1.05,-.25,q)*(1-snout)+.36*snout*.75+.05*np.exp(-((q+.35)/.22)**2))*np.sqrt(np.clip(1-np.abs(q)**4.5,0,1))
    def base(u,v):
        a=u*2*pi;e=v*pi/2*1.12;cy=np.sin(a);y=L*np.sign(cy)*np.abs(cy)**.9*np.sin(np.minimum(e,pi/2))**.85;W=wid(y);cx=np.cos(a);q=np.clip(y/L,-1,1);x=W*np.sign(cx)*np.abs(cx)**.75*np.sin(np.minimum(e,pi/2))**.8;top=H*(.42+.58*ss(.70,-.30,q))*(1+.12*np.exp(-((q-.05)/.16)**2));X=np.abs(x)/(W+1e-4)
        z=top*np.clip(np.cos(np.minimum(e,pi/2)),0,1)**.42+crest*np.exp(-(x/.035)**2)*ss(.7,-.2,q)*ss(-1.,-.6,q)-.26*np.clip(v-.9,0,1)/.1;return np.stack([x,y,z],-1),X,q
    U_,V_g=np.meshgrid(np.linspace(0,1,400),np.linspace(.05,.9,120),indexing='ij');B_=base(U_,V_g)[0].reshape(-1,3);HO=[]   # holes: eyes on the sides, nostrils in front; each at the nearest spot of the surface
    for s in(-1,1):
        for ey,ez,es in eyes+[(N_[0]/L+.12,.75,.042)]:C=B_[np.argmin(((B_-np.array([s*(wid(np.array(ey*L)) if es>.05 else .035),ey*L,ez*H*(1 if es>.05 else .45)]))**2).sum(1))];HO.append((C,es,np.array([-s*.80,-.32,-.18]) if es>.05 else np.array([0,-.9,-.4])))
    kof=lambda X,C,es:np.sqrt((((X-C)/np.array([es,es*1.15,es*.85]))**2).sum(-1))
    def f(u,v,fine):
        X,A_,q=base(u,v);B=X.copy()
        for C,es,D in HO:k=kof(B,C,es);X=X+D*(es*1.25*ss(1.05,.55,k))[...,None]-D*(es*.42*np.exp(-((k-1.22)/.2)**2))[...,None]
        x,y,z=X[...,0],X[...,1],X[...,2];z=z-.012*np.exp(-(x/.012)**2)*(q>-.7)*(v<.9)
        if fine:g=fbm(x*9+seed,y*9,z*9,5,seed);z=z+.016*g*(v<.95);x=x*(1+.05*fbm(y*12,z*12,seed,4,seed))
        return np.stack([x,y,z],-1)
    def dark(u,v):B=base(u,v)[0];return np.clip(sum(ss(.98,.6,kof(B,C,es)) for C,es,D in HO),0,1)
    M.add(f,m_('bon'),(2*L,2*L),((56,24),(26,11),(12,5)),(560,260),True,(0,0,1.),V_,dark)
    for s in(-1,1):
        for i in range(teeth):   # teeth along the upper jaw, some gone
            if r.random()<.18:continue
            y=L*(.22+.72*(i+.5)/teeth);x=wid(np.array(y))*s*.97;l=r.uniform(.05,.10)*(1+.6*(i==teeth-2));M.tube(bez((x*.9,y,.05),(x*1.06,y,.045),(x*1.10,y+.01,.04-l)),np.linspace(.022,.004,40),m_('bon'),((5,3),(3,1),None),(20,24),end=.05,a1=V_)
        for i in range(horns):
            y=L*(-.42+.24*i);x=wid(np.array(y))*s*.55;l=r.uniform(.30,.48)*(1-.25*i);z=H*.70;M.tube(bez((x,y,z*.8),(x+s*l*.45,y-l*.25,z+l*.55),(x+s*l*.95,y-l*.8,z+l*.65),(x+s*l*1.0,y-l*1.25,z+l*.35)),np.linspace(.06,.012,40)*(1+.05*np.sin(np.linspace(0,50,40))),m_('bon'),((8,8),(5,4),(3,2)),(60,120),end=.04,a1=V_)
        w0=lambda k:float(wid(np.array(k*L)))*s;M.tube(bez((w0(-.62)*.8,-L*.62,H*.16),(w0(-.3)*1.35,-L*.35,H*.34),(w0(0)*1.45,L*.02,H*.26),(w0(.34)*.8,L*.34,H*.10)),.034*(1+.5*np.abs(np.linspace(-1,1,40))**2),m_('bon'),((7,8),(4,4),(3,2)),(40,90),end=0.,a1=V_)   # cheekbone
def lump(M,c,s,mt,seed,flat=.8,lods=((7,4),(5,2)),hi=(60,34)):
    c=np.asarray(c,float)
    def f(u,v,fine):a=u*2*pi;e=(v-.5)*pi;x=np.cos(a)*np.cos(e);y=np.sin(a)*np.cos(e);z=np.sin(e);k=1+.5*fbm(x*1.3+seed,y*1.3,z*1.3,2,seed)+(.10*fbm(x*5+seed,y*5,z*5,4,seed) if fine else 0);return np.stack([x*k*s,y*k*s,z*k*s*flat],-1)+c
    M.add(f,m_(mt),(2*pi*s*.8,pi*s*.8),lods,hi,a1=V_)
def shards():
    tp=lambda l:np.sqrt(np.clip(1-np.clip(1-np.linspace(0,1,40)/l,0,1)**2,0,1))   # closed at the start too
    r=np.random.default_rng(12)
    def spots(n,R,gap):
        o=[]
        for _ in range(400):
            a=r.random()*2*pi;d=R*math.sqrt(r.random());s=r.random()
            if all(math.hypot(math.cos(a)*d-q[0],math.sin(a)*d-q[1])>gap*(.7+.5*(s+q[2])) for q in o):o.append((math.cos(a)*d,math.sin(a)*d,s))
            if len(o)>=n:break
        return o
    def cup(M,x,y,z,s,seed,tilt,tone):   # a small valve lying about
        T=rotm(tilt).T;q=np.random.default_rng(seed);ph=q.random()*3;fo=int(q.integers(6,12))
        def f(u,v,fine,inn):a=(u*2-1)*1.42;X=np.stack([s*v*np.sin(a)*1.1,s*v*np.cos(a)-s*.5,s*(.42*np.sin(v**.75*pi*.9)+.06*v*np.cos(a*fo+ph))-(s*.06*np.clip(np.minimum(np.minimum(u,1-u)*10,(1-v)*8),0,1) if inn else 0)],-1);return X@T+np.array([x,y,z])
        fc=np.array([0,0,1.])@T
        for inn,m in((False,'shl'),(True,'prl')):M.add(lambda u,v,fine,inn=inn:f(u,v,fine,inn),m_(m),(2.2*s,1.2*s),((8,3),(5,2)),(60,30),face=-fc if inn else fc,a1=(lambda u,v:v) if not inn else (lambda u,v:.2*(1-v)),a2=tone);M.q[-1]['open']=True
    M=Model('rgjA');M.cage=.03   # small valves heaped like tiles
    for i,(x,y,s) in enumerate(spots(8,.34,.17)):cup(M,x,y,.03+.07*(1-math.hypot(x,y)*2.4),.11+.09*s,i,(r.normal()*.5+(pi if r.random()<.35 else 0),r.normal()*.5,r.random()*6),[0.,.33,.67,1.][i%4])
    M=Model('rgjB');M.cage=.03   # bone splinters
    for i,(x,y,s) in enumerate(spots(9,.40,.13)):
        a=r.random()*6;l=.10+.20*s;q=np.array([math.cos(a),math.sin(a),0]);t=r.uniform(-.2,.5);M.tube(bez(np.array([x,y,.02])-q*l,(x,y,.05+.06*s),np.array([x,y,.03+t*l])+q*l),tp(.12)*(.018+.022*s)*(1+.5*np.abs(np.linspace(-1,1,40))**3),m_('bon'),((6,5),(4,2)),(24,30),end=.12,a1=V_)
    M=Model('rgjC');M.cage=.04   # stones and grit
    for i,(x,y,s) in enumerate(spots(11,.45,.15)):lump(M,(x,y,.02+.02*s),.04+.09*s*s,'rok',i*7)
    M=Model('rgjD');M.cage=.02   # dry tufts
    for i in range(16):
        a=r.random()*6;d=.18*math.sqrt(r.random())+(.12 if i%3 else 0);l=r.uniform(.14,.34);x,y=math.cos(a)*d,math.sin(a)*d;q=np.array([math.cos(a),math.sin(a)])*r.uniform(.25,.7)*l;M.tube(bez((x,y,-.04),(x+q[0]*.2,y+q[1]*.2,l*.7),(x+q[0],y+q[1],l*r.uniform(.55,1.))),np.linspace(.013,.003,40),m_('tuf'),((4,3),(3,1)),(10,16),end=.05,a1=V_)
    M=Model('rgjE');M.cage=.03   # little spires and coils
    for i,(x,y,s) in enumerate(spots(7,.36,.18)):
        a=r.random()*6;l=.10+.12*s;q=np.array([math.cos(a),math.sin(a),r.uniform(-.1,.6)]);q=q/np.linalg.norm(q);M.tube(np.array([x,y,.03])+q*np.linspace(-l*.5,l,40)[:,None],tp(.10)*np.linspace(.4,.02,40)*l*(1+.16*np.abs(np.sin(np.linspace(0,16,40)))),m_('shl'),((7,7),(5,3)),(40,70),end=.05,a1=V_,a2=[0.,.33,.67,1.][i%4])
    M=Model('rgjF');M.cage=.05   # loose vertebrae: a drum with three stubs
    for i,(x,y,s) in enumerate(spots(4,.32,.30)):
        k=.07+.06*s;T=rotm((r.random()*3,r.random()*3,0)).T;c=np.array([x,y,.05]);M.tube(c+np.linspace(-1,1,40)[:,None]*np.array([0,0,k])@T,tp(.06)*k*(.85+.25*np.linspace(-1,1,40)**2),m_('bon'),((8,6),(5,3)),(40,30),end=.06,a1=V_)
        for j in range(3):b=j*2*pi/3;q=np.array([math.cos(b),math.sin(b),.15])@T;M.tube(bez(c+q*k*.6,c+q*k*1.6,c+q*k*2.3),np.linspace(.36,.22,40)*k,m_('bon'),((5,2),(3,1)),(20,24),end=.1,a1=V_)
if SET=='s':
    spiral('rgsA',1,2.7,.32,.85,0,34,.08,9,tone=0.);spiral('rgsB',2,2.3,.36,.95,0,26,.07,0,flare=.5,tone=.67);spiral('rgsC',3,2.9,.38,.7,0,60,.05,0,.90,tone=1.)
    L=((11,92),(7,44),(6,28));spiral('rgsD',4,12,.81,.86,4.2,14,.09,0,flare=.12,tone=.33,tb=.46,lods=((11,92),(7,58),(7,66)));spiral('rgsE',5,8,.72,.9,2.7,10,.14,6,flare=.4,tone=0.,tb=.47,lods=L);spiral('rgsF',6,9,.80,.92,3.6,16,.10,0,.93,flare=.1,tone=.67,tb=.47,lods=L)
    valve('rgsG',7,7,.44,1.05,0.,am=.05);valve('rgsH',8,17,.26,1.,.33,am=.018);valve('rgsI',9,5,.40,1.2,1.,am=.035)
    valve('rgsG',7,7,.30,1.05,0.,am=.085);valve('rgsH',8,15,.17,1.,.33,am=.025);valve('rgsI',9,5,.24,1.35,1.,am=.05)
if SET=='b':
    rib('rgbA',3,1.,.30,.34,.034);rib('rgbB',8,1.,.36,.22,.036);rib('rgbC',14,1.02,.26,.40,.031);rib('rgbD',21,1.05,.33,.30,.036,.74);rib('rgbE',28,1.1,.32,.25,.040,.52);rib('rgbF',35,1.2,.30,.2,.046,.30,.8)
    skull('rgbS',4,.62,.46,.40,[(-.02,.62,.135)],11,0,.03);skull('rgbT',9,.52,.75,.38,[(.10,.55,.12),(-.28,.62,.075)],7,2,0.);skull('rgbU',15,.70,.32,.34,[(-.06,.62,.10),(-.32,.60,.085),(.14,.62,.06)],14,0,.07)
if SET=='j':shards()
G.finish(OUT,SET,RES,DRAFT)
