# Parasol Reef, grown from seeds (Blender): whole variants of four shapes, large and small, and the small growth and rubble that gathers round their feet.
# blender -b --factory-startup --python grow_reef.py -- <work folder> <p parasols | c corals | v vase sponges | t shelf towers | k clutter> [picture size, 2048] [draft | mesh: only the models, for pictures that are already baked]
# A patch and the one it meets at a rim need the same number of corners round, a cap's two sides also the same number of rings, at every distance, or there are gaps.
# Then region_ps.jsx (Photoshop) and finish_regions.py. A new seed in the lists at the end = a new variant; js/86-landmarks.js names them.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import growlib as G
from growlib import *
A=sys.argv[sys.argv.index('--')+1:];OUT=os.path.abspath(A[0]);SET=A[1];RES=int(A[2]) if len(A)>2 else 2048;DRAFT=len(A)>3;G.MESH=len(A)>3 and A[3]=='mesh'
G.start();BLACK=(0.,0.,0.)
# ---------------- skins; a1 = place along or out from the middle, a2 = tone of the piece
def rings(n,w,k):return n.a('TexNoise',{'W':n.m('ADD',n.m('MULTIPLY',w,k),n.m('MULTIPLY',n.noise(5.,4),1.4)),'Detail':4.,'Scale':1.},noise_dimensions='1D').outputs[0]
def grit(n,c,s=95.,k=.42):return n.mix(n.sm(.3,.7,n.noise(s,5)),n.mix(k,c,BLACK),c)
def cap(n):   # leathery skin with growth rings, blotches and a pale rim
    v=at(n,'a1');t=at(n,'a2');rg=n.sm(.35,.65,rings(n,v,16.));b=n.sm(.48,.7,n.noise(9.,6,None,.6));c=n.mix(rg,(.19,.17,.045),(.44,.33,.085));c=n.mix(n.m('MULTIPLY',t,.75),c,n.mix(rg,(.27,.065,.030),(.58,.20,.06)));c=n.mix(n.m('MULTIPLY',b,.7),c,(.46,.24,.06));w=n.sm(.62,.75,n.a('TexVoronoi',{'Vector':n.pos(),'Scale':26.}).outputs[0]);c=n.mix(n.m('MULTIPLY',w,.5),c,(.60,.52,.26))
    c=n.mix(n.m('MULTIPLY',n.sm(.90,.99,v),.7),c,(.60,.47,.22));return grit(n,c),n.m('ADD',rg,n.m('MULTIPLY',n.noise(55.,6),.9)),n.m('MULTIPLY',rg,.35),0.,.006
def gil(n):   # the underside: folds, warm light between them
    v=at(n,'a1');f=at(n,'a2');c=n.mix(f,(.30,.13,.035),(.58,.40,.17));c=n.mix(n.sm(.45,.7,n.noise(14.,5)),n.mix(.35,c,(.12,.10,.03)),c);return grit(n,c,120.,.3),n.noise(70.,4),.2,n.m('MULTIPLY',n.m('SUBTRACT',1.,f),n.sm(1.,.5,v)),.003
def stk(n):   # ringed stalk, mossy where it is damp
    st=n.sm(.4,.6,rings(n,n.z(),34.));b=n.noise(20.,7,None,.6);c=n.mix(st,(.13,.11,.07),(.33,.27,.16));c=n.mix(n.m('MULTIPLY',n.sm(.42,.68,b),.8),c,(.11,.17,.06));c=n.mix(n.sm(.30,.0,n.z()),c,n.mix(n.sm(.4,.6,b),(.07,.09,.035),(.15,.17,.06)));return grit(n,c,100.,.5),n.m('ADD',st,b),.15,0.,.008
def cor(n):   # stony skin full of little cups, pale living tips
    v=at(n,'a1');t=at(n,'a2');b=n.noise(12.,7,None,.6);d=n.sm(.14,.42,n.a('TexVoronoi',{'Vector':n.pos(),'Scale':80.}).outputs[0]);c=n.mix(n.sm(.35,.65,b),(.26,.070,.050),(.52,.19,.10));c=n.mix(n.m('MULTIPLY',t,.8),c,n.mix(n.sm(.35,.65,b),(.24,.15,.045),(.50,.35,.10)));c=n.mix(n.m('MULTIPLY',n.sm(.5,.72,n.noise(5.,5)),.6),c,(.17,.18,.05));c=n.mix(n.m('MULTIPLY',n.sm(.45,1.,v),.85),c,(.84,.52,.27));c=n.mix(d,n.mix(.5,c,BLACK),c)
    return c,n.m('ADD',n.m('MULTIPLY',b,.6),d),.2,n.m('MULTIPLY',n.sm(.8,1.,v),.05),.006
def vas(n):   # sponge wall: soft ribs, fine pores, four tones: rose, ochre, violet, olive
    v=at(n,'a1');t=at(n,'a2');b=n.noise(9.,7,None,.8);d=n.sm(.10,.28,n.a('TexVoronoi',{'Vector':n.pos(),'Scale':85.}).outputs[0]);r=n.sm(.35,.65,b)
    c=n.mix(r,(.42,.115,.085),(.72,.30,.20))
    for a,q in((.16,((.44,.24,.05),(.78,.52,.16))),(.5,((.24,.105,.24),(.50,.27,.44))),(.83,((.19,.23,.055),(.46,.47,.15)))):c=n.mix(n.sm(a-.04,a+.04,t),c,n.mix(r,*q))
    c=n.mix(n.m('MULTIPLY',n.sm(.55,.75,n.noise(4.,5)),.3),c,(.18,.20,.07));c=n.mix(n.sm(.22,.0,v),c,n.mix(.55,c,(.08,.09,.035)));c=n.mix(n.m('MULTIPLY',n.sm(.84,1.,v),.8),c,(.88,.70,.46));c=n.mix(d,n.mix(.45,c,BLACK),c)
    return grit(n,c,110.,.2),n.m('ADD',n.m('MULTIPLY',b,.5),n.m('MULTIPLY',d,.9)),.2,0.,.005
def inn(n):   # inside of a vase: dark, a warm glimmer at the bottom
    v=at(n,'a1');b=n.noise(12.,6);c=n.mix(n.sm(.35,.65,b),(.10,.035,.02),(.26,.10,.05));c=n.mix(n.sm(.25,.0,v),c,(.62,.44,.26));g=n.sm(.55,1.,v);return n.mix(g,c,(.80,.36,.09)),b,.2,n.m('MULTIPLY',g,.4),.008
def rok(n):
    b=n.noise(7.,8,None,.7);c=n.mix(n.sm(.35,.65,b),(.075,.075,.065),(.20,.19,.155));c=n.mix(n.m('MULTIPLY',n.sm(.2,.9,n.nz()),n.sm(.42,.6,n.noise(5.,5))),c,(.13,.19,.055));return grit(n,c),b,.15,0.,.02
def mos(n):b=n.a('TexVoronoi',{'Vector':n.pos(),'Scale':34.}).outputs[0];c=n.mix(n.sm(.1,.6,b),(.26,.33,.09),(.045,.075,.02));c=n.mix(n.sm(.5,.75,n.noise(6.,4)),c,(.34,.26,.07));return c,n.m('SUBTRACT',1.,b),.1,0.,.02
MT={}
def m_(k):
    if k not in MT:MT[k]=mat(k,dict(cap=cap,gil=gil,stk=stk,cor=cor,vas=vas,inn=inn,rok=rok,mos=mos,sap=lambda n:((.78,.42,.10),0.,1.,.35,.001))[k],0. if k=='sap' else 1.)
    return MT[k]
# ---------------- pieces
def disc(M,c,R,seed,r,rise=.24,droop=.2,tilt=(0,0),gills=34,lods=((26,6),(12,3),(7,2)),low=((26,6),(12,3),(7,2)),hi=(360,46),tone=0.,cup=0.,thick=.05,threads=0,lobes=.13,tl=(.12,.5)):
    """a cap or shelf: skin on top, folds below, a wavy rim; with sap threads"""
    T=rotm((*tilt,0)).T;c=np.asarray(c,float);w0=r.random()*9
    def ed(a):return 1+lobes*1.5*fbm(np.cos(a)*1.3+w0,np.sin(a)*1.3,0,3,seed)+.02*np.sin(a*11+w0)
    def z(a,q,x,y,fine):return R*(rise*(1-q**2.1)+cup*q**2.-droop*np.clip(q-.68,0,1)**1.4*2.4+.07*fbm(x*4/R+w0,y*4/R,0,3,seed)*q+(.018*fbm(x*18/R,y*18/R,w0,3,seed)+.012*np.sin(q*38+3*fbm(x*3/R,y*3/R,1,2,seed)) if fine else 0))
    def top(u,v,fine):a=u*2*pi;q=np.maximum(v,.001);rr=R*q*(1+(ed(a)-1)*q);x=np.cos(a)*rr;y=np.sin(a)*rr;return np.stack([x,y,z(a,q,x,y,fine)],-1)@T+c
    def bot(u,v,fine):
        a=u*2*pi;q=np.maximum(v,.001);rr=R*q*(1+(ed(a)-1)*q);x=np.cos(a)*rr;y=np.sin(a)*rr;d=R*(thick*(1-q**6)+.09*np.sin(np.clip(q,0,1)*pi))
        if fine:d=d+R*.05*np.abs(np.sin(a*gills/2))*np.sin(q*pi)**.7
        return np.stack([x,y,z(a,q,x,y,False)-d],-1)@T+c
    up=np.array([0,0,1.])@T
    M.add(top,m_('cap'),(2*R,2*R),lods,hi,True,up,lambda u,v:v,tone);M.add(bot,m_('gil'),(2*R,2*R),low,hi,True,-up,lambda u,v:v,lambda u,v:np.abs(np.sin(u*pi*gills)),w=.8)
    for _ in range(threads):
        u=r.random();v=r.uniform(.45,.97);p=bot(np.array([[u]]),np.array([[v]]),False)[0,0]+[0,0,.004];l=R*(tl[0]+(tl[1]-tl[0])*r.random()**2);M.tube([p,p-[0,0,l*.8],p-[0,0,l*.93],p-[0,0,l]],[.0016,.0014,.0036,.0034],m_('sap'),((3,3),None,None),(6,12),end=.03)
def ped(r,flare=1.,n=5,k=.13):   # root flares and long folds of a stalk
    p=r.random()*6;return lambda a,t,fine:1+(np.exp(-t*11)*.8+np.exp(-t*26)*1.2)*flare*(.8+.65*np.sin(a*n+p))+k*np.sin(a*3+p+t*2)*(1-t*.5)+(.05*np.sin(a*13+t*4)+.03*np.sin(t*60+p) if fine else 0)
def parasol(name,seed,W,sides,lean=.1,thr=14,stem=.05,rise=.26,small=False,tone=0.,tiers=0):
    r=np.random.default_rng(seed);M=Model(name,.42 if small else 1.);M.cage=.02;d=r.normal(size=2);d=d/np.linalg.norm(d)*lean;k=r.normal(size=2)*lean*.8;top=np.array([d[0],d[1],.80])
    pt=bez((0,0,-.07),(k[0],k[1],.25),(d[0]-k[0]*1.5,d[1]-k[1]*1.5,.55),top+[0,0,.05]);t=np.linspace(0,1,40)
    M.tube(pt,stem*(1+.5*t**5+.10*np.sin(t*9+seed)),m_('stk'),((10,7),(6,3),(4,1)) if small else ((20,13),(10,5),(5,2)),(110,150),ped(r,1.2),end=.0,pw=1.6)
    L=((16,4),(8,2),(6,2)) if small else ((28,6),(14,3),(8,2));B=L;tl=(d[1]*.9,-d[0]*.9)
    disc(M,top,W,seed,r,rise,.24,(tl[0]+r.normal()*.05,tl[1]+r.normal()*.05),44,L,B,tone=tone,threads=thr,thick=.05)
    for i in range(tiers):   # a second, smaller cap threaded on the same stalk
        h=.52-.2*i;p=np.array([np.interp(h,pt[:,2],pt[:,c]) for c in(0,1,2)]);disc(M,p,W*(.55-.1*i),seed+i+3,r,.10,.2,(r.normal()*.08,r.normal()*.08),30,L,B,tone=tone,threads=thr//2,cup=-.05)
    for i in range(sides):
        a=i*2.4+r.random();h=r.uniform(.3,.55);p=np.array([np.interp(h,pt[:,2],pt[:,c]) for c in(0,1,2)]);l=r.uniform(.17,.34);q=np.array([math.cos(a),math.sin(a),0]);e=p+q*l+[0,0,r.uniform(.05,.16)]
        M.tube(bez(p-q*.02,p+q*l*.7-[0,0,.03],e+[0,0,.01]),np.linspace(stem*.55,stem*.36,40),m_('stk'),((8,5),(4,2),None),(50,60),lambda a,t,fine:1+.5*np.exp(-t*12),end=.0)
        disc(M,e,l*r.uniform(.42,.62),seed+20+i,r,.42,.25,(r.normal()*.12,r.normal()*.12),22,((14,3),(8,2),(5,1)),((14,3),(8,2),(5,1)),(200,30),tone=tone,threads=thr//4)
def tower(name,seed,n,W,lean=.12,small=False,tone=0.):
    r=np.random.default_rng(seed);M=Model(name,.42 if small else 1.);M.cage=.016;k=r.normal(size=(3,2))*lean;pt=bez((0,0,-.07),(*k[0],.3),(*(k[1]*1.6),.65),(*k[2],.98));t=np.linspace(0,1,40);rad=(.085 if not small else .10)*(1-.55*t)*(1+.12*np.sin(t*21+seed))
    M.tube(pt,rad,m_('stk'),((8,7),(5,3),(4,1)) if small else ((14,14),(8,5),(4,2)),(110,170),ped(r,.9,6),end=.05,pw=1.35);a0=r.random()*6
    for i in range(n):
        f=(i+.5)/n;h=.10+.84*f**.92;p=np.array([np.interp(h,pt[:,2],pt[:,c]) for c in(0,1,2)]);a=a0+i*2.4+r.normal()*.25;q=np.array([math.cos(a),math.sin(a),0.]);R=W*(1-.55*f)*r.uniform(.72,1.12);o=np.interp(h,pt[:,2],rad)*.5+R*.50
        disc(M,p+q*o,R,seed+i,r,.03,.10,(-q[1]*-.14+r.normal()*.05,q[0]*-.14+r.normal()*.05),30,*[((14,3),(8,2),(5,1)) if small else ((18,4),(10,2),(6,1))]*2,(220,30),tone=tone,cup=.12,thick=.07,threads=0 if small else 4,lobes=.2,tl=(.2,.8))
def vases(name,seed,n,small=False,spread=.27):
    r=np.random.default_rng(seed);M=Model(name,.45 if small else 1.);M.cage=.032;pos=[]
    for i in range(n):
        for _ in range(60):
            a=r.random()*2*pi;d=spread*math.sqrt(r.random())*(0 if i==0 else 1)*1.45;h=1. if i==0 else r.uniform(.28,.86)*(1-.35*d/spread/1.45);R=(.105+.06*h)*r.uniform(.85,1.15);x,y=math.cos(a)*d,math.sin(a)*d
            if all(math.hypot(x-q[0],y-q[1])>(R+q[2])*.80 for q in pos):break
        else:continue
        pos.append((x,y,R));l=np.array([x,y])*r.uniform(.15,.42)+r.normal(size=2)*.025;pt=bez((x*.9,y*.9,-.07),(x,y,h*.35),(x+l[0]*.3,y+l[1]*.3,h*.7),(x+l[0],y+l[1],h));t=np.linspace(0,1,40);wv=r.uniform(3.5,6);ph=r.random()*6;nr=int(r.integers(5,8))
        rad=R*(.74+.055*np.sin(t*wv*2*pi+ph)*(1-t*.3)+.05*np.sin(t*7+ph*2)+.12*t+.34*np.clip(t-.84,0,1)/.16*np.clip(t-.84,0,1)/.16);tone=[0.,.33,.67,1.][(seed+int(r.random()<.35)*int(r.integers(1,4)))%4]
        pr=lambda a,t,fine,nr=nr,ph=ph,sd=seed+i:1+.055*np.sin(a*nr+ph+np.sin(t*5)*.9)+.10*np.exp(-t*9)*(1+np.sin(a*3+ph))+.10*fbm(np.cos(a)*1.2+ph,np.sin(a)*1.2,t*3,3,sd)+(.018*np.sin(a*nr*3+t*8)+.04*fbm(np.cos(a)*5,np.sin(a)*5,t*14+ph,3,sd) if fine else 0)
        big=h>.6 and not small;To=Tube(pt,rad,pr,0);M.add(To,m_('vas'),(2*pi*R,To.len),((14,11),(8,5),(5,2)) if big else ((11,7),(6,3),(4,1)),(130,150),a1=lambda u,v:v,a2=tone)
        def ins(u,v,fine,To=To,pr=pr):   # over the rim and down inside
            w=1-.62*v;X=To(u,w,fine);w1=np.asarray(w);C=To.i(To.p,w1);k=1-.12*np.clip(v/.05,0,1)-.16*np.clip((v-.05)/.25,0,1)*np.sqrt(np.clip(1-np.clip((v-.9)/.1,0,1)**2,0,1));return C+(X-C)*k[...,None]
        M.add(ins,m_('inn'),(2*pi*R*.9,To.len*.62),((14,4),(8,2),(5,2)) if big else ((11,3),(6,2),(4,2)),(90,60),a1=lambda u,v:v,w=.7,inside=True);M.q[-1]['pw']=1.9   # first step down close to the rim: a long one cuts through the flare
def coral(name,seed,stems,small=False,tone=0.,depth=4,tall=1.):
    r=np.random.default_rng(seed);T=[]
    def limb(p,d,l,rad,k,roll):
        n=7;Q=[p];q=p;dd=d;b=r.normal(size=3)*.10
        for _ in range(n-1):dd=unit(dd+b+np.array([0,0,.06*tall]));q=q+dd*l/(n-1);Q.append(q)
        t=np.linspace(0,1,n);end=k==0 or q[2]>.99;T.append((np.array(Q),rad*(1-.22*t),0 if end else k))
        if end:return
        m=2 if r.random()<.72 else 3
        for i in range(m):g=i==0;limb(q-dd*rad*.35,turn(dd,r.uniform(.12,.3) if g else r.uniform(.45,.8),roll+i*2*pi/m+r.normal()*.3),l*r.uniform(.74,.95)*(1 if g else .86),max(rad*(.78 if g else .64),.0085),k-1,roll+1.9)
    for s in range(stems):
        a=s*2.4+r.random();o=np.array([math.cos(a),math.sin(a),0])*(0 if stems==1 else .17+.05*s);H=(.22 if s==0 else .15)*r.uniform(.8,1.15);R=.075 if stems==1 else .062;tp=o*1.25+[*(r.normal(size=2)*.03),H]
        pt=bez(o*.9+[0,0,-.07],o+[0,0,H*.4],tp);t=np.linspace(0,1,40);T.append((pt,R*(1+1.*np.exp(-t*5)),9));dr=unit(np.array([0,0,1.])+o*1.1);n0=int(r.integers(5,7)) if stems==1 else int(r.integers(3,5))
        for i in range(n0):limb(tp-[0,0,.03],turn(dr,r.uniform(.2,.7),i*2*pi/n0+r.normal()*.35),r.uniform(.17,.24)*(1 if s==0 else .8),r.uniform(.034,.048)*(.8 if stems>1 else 1),depth-(s>0),i*1.3)
    M=Model(name,.42 if small else 1.);M.vox=.0075 if small else .0052;M.cage=.014
    for pt,ra,k in T:
        n=((12,5),(7,2),(5,1)) if k==9 else ((8,3),(5,2),(3,1)) if k>=4 else ((6,3),(4,1),(3,1)) if k>=2 else ((5,2),(3,1),(3,1)) if k==1 else ((4,2),(3,1),None)
        M.tube(pt,ra*(1.12 if k==1 else 1),m_('cor'),n,(16,10),(lambda a,t,fine:1+.10*np.sin(a*3+1)) if k==9 else None,end=.25 if k==0 else .06,a1=(lambda u,v:v) if k==0 else 0.,a2=tone,w=.8 if k else .9)
    print(name,len(T),'limbs')
# ---------------- clutter: each about 1 wide, low, meant to be sunk a little into the seam
def blob(M,c,s,mt,seed,lods=((9,5),(5,3)),hi=(60,34),amp=.22,flat=1.,tone=0.):
    c=np.asarray(c,float)
    def f(u,v,fine):a=u*2*pi;e=(v-.5)*pi;x=np.cos(a)*np.cos(e);y=np.sin(a)*np.cos(e);z=np.sin(e);k=1+amp*1.6*fbm(x*1.3+seed,y*1.3,z*1.3,2,seed)+(.10*fbm(x*5+seed,y*5,z*5,4,seed) if fine else 0);return np.stack([x*k*s,y*k*s,z*k*s*flat],-1)+c
    M.add(f,m_(mt),(2*pi*s*.8,pi*s*.8),lods,hi,a1=lambda u,v:v,a2=tone)
def clutter():
    r=np.random.default_rng(5)
    def spots(n,R,gap):
        o=[]
        for _ in range(400):
            a=r.random()*2*pi;d=R*math.sqrt(r.random());s=r.random()
            if all(math.hypot(math.cos(a)*d-q[0],math.sin(a)*d-q[1])>gap*(.7+.5*(s+q[2])) for q in o):o.append((math.cos(a)*d,math.sin(a)*d,s))
            if len(o)>=n:break
        return o
    M=Model('rgkA');M.cage=.03   # button parasols
    for x,y,s in spots(8,.42,.17):
        h=.14+.30*s;R=.07+.09*s;l=r.normal(size=2)*.05;M.tube(bez((x,y,-.06),(x,y,h*.6),(x+l[0],y+l[1],h)),R*.26,m_('stk'),((5,2),(3,1)),(20,20),end=0);disc(M,(x+l[0],y+l[1],h-.01),R,int(s*99),r,.45,.3,(r.normal()*.15,r.normal()*.15),16,((9,3),(6,2)),((9,3),(6,2)),(80,20),tone=float(s>.6))
    M=Model('rgkB');M.cage=.04   # rubble
    for x,y,s in spots(11,.46,.15):blob(M,(x,y,.02+.03*s),.045+.095*s*s,'rok',int(s*997),((7,4),(5,2)),flat=.75,amp=.34)
    M=Model('rgkC');M.cage=.03   # young sponges
    for x,y,s in spots(6,.36,.20):
        h=.18+.34*s;R=.06+.05*s;pt=bez((x*.9,y*.9,-.06),(x,y,h*.5),(x*1.25,y*1.25,h));t=np.linspace(0,1,40);To=Tube(pt,R*(.75+.12*np.sin(t*16+s*9)+.3*t**6),None,0);M.add(To,m_('vas'),(2*pi*R,To.len),((8,5),(5,2)),(50,50),a1=lambda u,v:v,a2=float(s>.5));M.add(lambda u,v,fine,To=To:To.i(To.p,1-.4*v)+(To(u,1-.4*v,fine)-To.i(To.p,1-.4*v))*(1-.15*np.minimum(v*8,1)-.84*np.clip(v*4-3,0,1))[...,None],m_('inn'),(2*pi*R*.8,To.len*.3),((8,2),(5,1)),(40,24),a1=lambda u,v:v,inside=True)
    M=Model('rgkD');M.cage=.03   # finger corals
    for x,y,s in spots(9,.34,.13):
        h=.12+.34*s;q=np.array([x,y])*.7;M.tube(bez((x,y,-.06),(x+q[0]*.3,y+q[1]*.3,h*.5),(x+q[0],y+q[1],h)),np.linspace(.045,.028,40),m_('cor'),((6,3),(4,1)),(24,30),end=.2,a1=lambda u,v:v**2,a2=float(s>.55))
    M=Model('rgkE');M.cage=.05   # moss cushions with pebbles
    for x,y,s in spots(6,.36,.24):blob(M,(x,y,-.02),.10+.13*s,'mos',int(s*991),((9,4),(6,2)),flat=.55,amp=.2)
    for x,y,s in spots(6,.5,.2):blob(M,(x,y,.01),.025+.04*s,'rok',int(s*983),((6,3),None),flat=.8,amp=.3)
    M=Model('rgkF');M.cage=.03   # knuckled roots that dive in and out of the soil
    for i in range(5):
        a=i*2*pi/5+r.normal()*.3;q=np.array([math.cos(a),math.sin(a),0]);s=np.array([-q[1],q[0],0])*r.normal()*.16;M.tube(bez(q*.02+[0,0,-.02],q*.16+[0,0,.20]+s,q*.36+[0,0,.02]-s,q*.54+[0,0,-.09],n=40),np.linspace(.062,.022,40)*(1+.12*np.sin(np.linspace(0,26,40)+i)),m_('stk'),((6,6),(4,3)),(36,60),end=.05)
if SET=='p':
    parasol('rgpA',3,.50,2);parasol('rgpB',11,.40,3,.16,tone=.7);parasol('rgpC',18,.58,0,.06,20,.060,.20);parasol('rgpD',29,.38,1,.22,tiers=1,tone=.35);parasol('rgpE',37,.46,1,.14,tiers=2,rise=.22);parasol('rgpF',44,.34,4,.10,rise=.42,tone=1.)
    parasol('rgpU',52,.46,0,.12,0,.062,.40,True);parasol('rgpV',61,.36,2,.2,0,.06,.34,True,.8);parasol('rgpW',70,.42,0,.18,0,.07,.18,True,.3,1)
if SET=='t':
    tower('rgtA',4,10,.33);tower('rgtB',13,8,.40,.18,tone=.4);tower('rgtC',22,12,.27,.08);tower('rgtD',31,7,.44,.22,tone=.8);tower('rgtE',40,9,.36,.15,tone=.2)
    tower('rgtU',49,4,.36,.14,True);tower('rgtV',58,5,.32,.2,True,.7);tower('rgtW',67,3,.46,.1,True,.3)
if SET=='v':
    vases('rgvA',2,8);vases('rgvB',9,6,spread=.24);vases('rgvC',17,10,spread=.34);vases('rgvD',25,5,spread=.22);vases('rgvE',33,9,spread=.40)
    vases('rgvU',41,3,True,.2);vases('rgvV',47,4,True,.26);vases('rgvW',55,2,True,.18)
if SET=='c':
    coral('rgcA',3,1);coral('rgcB',8,3,tone=1.);coral('rgcC',14,1,tone=.5,tall=1.8);coral('rgcD',21,4,depth=4);coral('rgcE',27,2,tone=.8,tall=.4)
    coral('rgcU',35,1,True,depth=3);coral('rgcV',43,2,True,1.,3);coral('rgcW',51,1,True,.4,2,1.6)
if SET=='k':clutter()
G.finish(OUT,SET,RES,DRAFT)
