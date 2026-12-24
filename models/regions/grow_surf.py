# Glass Surf, grown from seeds (Blender): a sea of some strange liquid that turned to glass in an instant, with sand blown in between ever since.
# blender -b --factory-startup --python grow_surf.py -- <work folder> <w waves | h splashes | o whirlpools | g shards and frozen drops> [picture size, 2048] [draft | mesh]
# Everything runs towards +x: the game turns it all to the tide (js/86-landmarks.js, rgTide). A wave is 1 long, along y; a whirlpool's rim is 1 from its middle and its floor lies below z = 0.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import growlib as G
from growlib import *
A=sys.argv[sys.argv.index('--')+1:];OUT=os.path.abspath(A[0]);SET=A[1];RES=int(A[2]) if len(A)>2 else 2048;DRAFT=len(A)>3;G.MESH=len(A)>3 and A[3]=='mesh'
G.start();BLACK=(0.,0.,0.);SAND=(.40,.36,.28);sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def lines(n,w,d=1.1):return n.a('TexNoise',{'W':n.m('ADD',w,n.m('MULTIPLY',n.noise(3.2,4),d*3)),'Detail':5.,'Scale':1.},noise_dimensions='1D').outputs[0]
def inner(n):   # how much glass lies behind the spot: rays into the body; few get far where it is thin. The game lets light through by it (uSS in js/07-gl.js)
    q=n.n.new('ShaderNodeAmbientOcclusion');q.inside=True;q.only_local=True;q.samples=12;q.inputs['Distance'].default_value=.20;return q.outputs['AO']
def glass(n,w,foam,thin,sandy=1.):   # deep teal with violet depths, bright where it is thin, frosted white where the spray froze, sand clinging to the foot
    z=n.z();st=lines(n,w);c=n.mix(n.sm(.36,.64,st),(.010,.075,.10),(.035,.24,.26));c=n.mix(n.m('MULTIPLY',n.sm(.52,.72,n.noise(1.7,3)),.65),c,(.09,.06,.24));c=n.mix(n.m('MULTIPLY',thin,.85),c,(.20,.66,.57));q=n.noise(26.,7)
    fo=n.sm(.42,.70,n.m('ADD',foam,n.m('MULTIPLY',n.m('SUBTRACT',q,.5),.75)));c=n.mix(fo,c,n.mix(n.sm(.3,.7,q),(.52,.66,.64),(.80,.90,.87)));sd=n.sm(.075,.005,n.m('ADD',z,n.m('MULTIPLY',n.m('SUBTRACT',n.noise(14.,6),.5),.09)));sd=n.m('MULTIPLY',sd,sandy);c=n.mix(n.m('MULTIPLY',sd,.9),c,n.mix(n.noise(60.,5),tuple(v*.75 for v in SAND),SAND))
    k=n.m('MAXIMUM',fo,sd);return c,n.m('ADD',st,n.m('MULTIPLY',k,n.m('MULTIPLY',q,1.2))),n.m('SUBTRACT',.95,n.m('MULTIPLY',k,.75)),n.m('MULTIPLY',n.sm(.12,.85,n.m('SUBTRACT',1.,inner(n))),n.m('SUBTRACT',1.,n.m('MULTIPLY',sd,.95))),.006
def wav(n):p=n.a('SeparateXYZ',{0:n.pos()});return glass(n,n.m('ADD',n.m('MULTIPLY',p.outputs[2],34.),n.m('MULTIPLY',p.outputs[0],16.)),at(n,'a1'),at(n,'a2'))
def jt(n):v=at(n,'a1');return glass(n,n.m('MULTIPLY',v,7.),n.m('MULTIPLY',n.sm(.35,1.,v),.55),n.m('ADD',.1,n.m('MULTIPLY',v,.5)))
def sht(n):v=at(n,'a1');return glass(n,n.m('ADD',n.m('MULTIPLY',v,5.),n.m('MULTIPLY',n.z(),9.)),n.m('MULTIPLY',n.sm(.78,1.,v),.60),n.m('ADD',.1,n.m('MULTIPLY',v,.45)))
def whl(n):v=at(n,'a2');return glass(n,n.m('MULTIPLY',v,9.),at(n,'a1'),n.m('MULTIPLY',v,.55),0.)
def snd(n):
    a=n.noise(9.,8);b=n.noise(70.,5);w=n.a('TexWave',{'Vector':n.pos(),'Scale':9.,'Distortion':5.,'Detail':3.}).outputs[0];c=n.mix(n.sm(.3,.7,a),tuple(v*.72 for v in SAND),SAND);c=n.mix(n.m('MULTIPLY',n.sm(.66,.74,b),.6),c,(.12,.40,.36));return c,n.m('ADD',n.m('MULTIPLY',w,.7),b),.12,0.,.006
F=dict(wav=wav,sh=sht,jt=jt,whl=whl,snd=snd);MT={}
def m_(k):
    if k not in MT:MT[k]=mat(k,F[k],0. if k!='snd' else 1.)
    return MT[k]
V_=lambda u,v:v
def cr(p,t):p=np.array(p,float);p=np.concatenate([[2*p[0]-p[1]],p,[2*p[-1]-p[-2]]]);t=np.clip(t,0,1)*(len(p)-3.0001);i=t.astype(int);u=(t-i)[...,None];a,b,c,d=p[i],p[i+1],p[i+2],p[i+3];return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3)
# across a wave, from its back over the crest to the foot of its face: rolling, about to break, breaking with a barrel under the lip
SW=[(-2.4,-.14),(-1.6,.12),(-1.0,.40),(-.55,.66),(-.2,.79),(.0,.82),(.2,.79),(.38,.71),(.55,.60),(.72,.47),(.9,.33),(1.1,.19),(1.3,.08),(1.55,-.03),(1.8,-.14)]
PL=[(-2.4,-.14),(-1.5,.12),(-.85,.45),(-.35,.80),(-.02,.97),(.20,1.),(.36,.95),(.42,.90),(.42,.88),(.40,.80),(.38,.70),(.42,.50),(.52,.28),(.70,.08),(1.0,-.14)]
BR=[(-2.4,-.14),(-1.5,.10),(-.85,.42),(-.35,.80),(.05,1.),(.45,.99),(.80,.80),(.98,.50),(.92,.46),(.70,.72),(.42,.80),(.16,.62),(.06,.34),(.20,.10),(.55,-.14)]
LIP=7.4/14
def wave(name,seed,H,brk,w=1.,drops=18,bend=.05,lods=((34,30),(17,17),(9,10))):
    """H(y), brk(y) for y -1..1: how high, and 0 rolls, .5 steep, 1 breaks"""
    M=Model(name,w);M.cage=.022;r=np.random.default_rng(seed)
    def parts(u,v):
        y=u*2-1;h=H(y)*(1+.16*fbm(y*2.2,y*0,seed,3,seed))*sm((1-np.abs(y))/.80)**.85+.004;k=np.clip(brk(y)+.25*fbm(y*2.6,y*0,seed+3,2,seed),0,1)*sm((1-np.abs(y))/.45);return y,h,k
    def f(u,v,fine):
        y,h,k=parts(u,v);K=k[...,None];P=cr(SW,v)*(1-sm(K*2))+cr(PL,v)*(sm(K*2)-sm(K*2-1))+cr(BR,v)*sm(K*2-1);lp=np.exp(-((v-LIP)/.07)**2)*k
        n2=fbm(y*3,v*3,seed,3,seed+5);n1=fbm(y*(14 if fine else 7),v*8,seed,5 if fine else 2,seed+3);x=bend*fbm(y*1.3,y*0,seed+8,2,seed)*2-.20*np.abs(y)**2.2+h*P[...,0]*1.05+h*(.10*n2+lp*.24*n1);z=h*P[...,1]+h*(.05*n2+lp*.10*n1+.045*np.sin(P[...,0]*9+n2*4+y*2)*np.clip(1-P[...,1],0,1)*sm(-P[...,0]*2)*sm(P[...,1]*5))-.006;Y=y*.5+h*.05*n1*lp
        if fine:z=z+.0035*np.sin(P[...,1]*46*(1+0*h)+5*n2+y*3)*sm(P[...,1]*4)*(1-lp)
        return np.stack([x,Y,z],-1)
    fo=lambda u,v:np.clip(np.exp(-((v-LIP)/.065)**2)*1.1*sm(parts(u,v)[2]*1.6-.25)+.4*np.exp(-((v-LIP+.08)/.07)**2)*sm(parts(u,v)[2]*1.6-.3),0,1)
    th=lambda u,v:np.clip(np.exp(-((v-LIP+.03)/.13)**2)*(.35+.65*parts(u,v)[2])*sm(parts(u,v)[1]/.07),0,1)
    M.add(f,m_('wav'),(1.05,1.25),lods,(620,300),face=(-.2,0,1.),a1=fo,a2=th);M.q[-1]['open']=True
    for i in range(drops):   # spray that froze on the lip; each drop still hangs by its thread
        u=np.array([[r.uniform(.2,.8)]]);y,h,k=[float(q[0,0]) for q in parts(u,u)]
        if k<.7:continue
        p=f(u,np.array([[LIP+r.uniform(-.01,.015)]]),False)[0,0];l=h*r.uniform(.10,.30);d=np.array([r.uniform(.2,1.),r.normal()*.3,-r.uniform(.2,1.)]);q=bez(p-d*l*.2,p+d*l*.5,p+d*l*.8+[0,0,-l*.5]);t=np.linspace(0,1,40);M.tube(q,h*r.uniform(.012,.024)*(1.5*(1-t)+.35+.8*np.exp(-((t-.9)/.07)**2)),m_('jt'),((5,4),(3,2),None),(16,30),end=.06,a1=lambda u,v:.35+.65*v)
# ---------------- splashes: a sheet of glass thrown up round the place that was hit, highest where the sea ran to; its edge tears into threads that end in drops
def jet(M,r,p,d,l,rad,big):
    d=unit(d);t=np.linspace(0,1,60);side=np.array([-d[1],d[0],0])*r.normal()*.25;q=p+d*(l*t)[:,None]+side*(l*t**2)[:,None]+np.array([.30,0,-1.])*(l*(.16+.5*(1-d[2]))*t**2.2)[:,None]
    rr=rad*(1.1*np.exp(-t*7)+.75*(1-t)**.7+.20+.10*np.sin(t*23+l*70)*(1-t))
    for c in np.sort(r.uniform(.45,.9,r.integers(1,4) if big else 0)).tolist()+[.955]:w=r.uniform(.022,.034)*(.12/max(l,.1))**.4;rr=rr*(1-.45*np.exp(-((t-c+w*1.5)/w)**2))+rad*(r.uniform(.5,.9) if c<.95 else r.uniform(.8,1.2))*np.exp(-((t-c)/w)**2)
    if big:rr=rr*(.25+.75*sm(t/.16))   # it grows out of the sheet
    M.tube(q,rr,m_('jt'),((7,21),(4,10),(3,4)) if big else ((5,8),(3,5),(3,2)),(60,220) if big else (28,80),prof=lambda a,t,fine:1+(.03*np.sin(a*3+t*20) if fine else 0),end=.03,a1=V_)
def splash(name,seed,n,tall,back,wide,flare,lean,small,w=1.):
    """n threads; tall: height of the sheet at the front, back: at the back (shares of the size), wide: radius at the foot, flare: how far it opens, lean: how far it hangs over"""
    r=np.random.default_rng(seed);M=Model(name,w);M.cage=.011;pk=(np.arange(n)+r.uniform(-.38,.38,n))*2*pi/n;am=r.uniform(.25,1.,n)*(.62+.38*np.cos(pk));wd=r.uniform(.55,.85,n)*pi/n
    U=np.arange(2*n+1)/(2*n);A=np.empty(2*n+1);A[0:2*n:2]=pk;A[1:2*n:2]=(pk+np.append(pk[1:],pk[0]+2*pi))/2;A[-1]=pk[0]+2*pi;ang=lambda u:np.interp(u,U,A)   # a thread at every other step, so that even a coarse one has them all
    def top(a):   # how high the edge stands
        h=back+(tall-back)*(.5+.5*np.cos(a))**1.3;h=h*(1+.30*fbm(np.cos(a)*1.6,np.sin(a)*1.6,seed,3,seed));return h+sum(tall*.62*q*np.exp(-np.abs((np.mod(a-c+pi,2*pi)-pi)/k)**1.4) for c,q,k in zip(pk,am,wd))
    def wall(a,t):   # up the sheet, t 0..1
        h=top(a);R=wide*(1+.22*fbm(np.cos(a)*1.2,np.sin(a)*1.2,seed+4,2,seed+4))*(1+flare*np.clip(t,0,2)**1.7)+.10*wide*np.sin(a*n+seed)*t;z=h*np.sin(t*1.35)/np.sin(1.35);return np.stack([np.cos(a)*R*1.1+lean*z*(.4+t),np.sin(a)*R,z],-1)
    def f(u,v,fine):
        a=ang(u);o=v<.52;t=np.where(o,v/.52,1-(v-.52)/.48*.96);th=.022+.05*(1-t)**3*wide/.3;P=wall(a,t);e=.004;N_=np.cross(wall(a+e,t)-wall(a-e,t),wall(a,t+e)-wall(a,t-e));N_/=np.linalg.norm(N_,axis=-1,keepdims=True)+1e-12;P=P+N_*(np.where(o,th*.5,-th*.5)*np.clip(np.abs(v-.52)/.05,0,1)**.5)[...,None]
        n1=fbm(np.cos(a)*5,np.sin(a)*5+t*4,seed,4 if fine else 2,seed+2);P[...,0]+=.012*n1;P[...,2]+=.010*n1-.03*(t<.02)
        if fine:P=P*(1+.006*np.sin(a*31+8*t+3*n1)*t)[...,None]
        return P
    M.add(f,m_('sh'),(2.6*wide/.2*.5,1.15*tall/.4),((4*n,12),(2*n,7),(2*n,4)),(56*n,200),face=None,a1=lambda u,v:np.where(v<.52,v/.52,1-(v-.52)/.48))
    M.q[-1]['half']=.45
    def foot(u,v,fine):a=u*2*pi;q=wide*1.75*(1-v)*(1+.22*fbm(np.cos(a)*1.5,np.sin(a)*1.5,seed,3,seed));x,y=np.cos(a)*q,np.sin(a)*q;return np.stack([x*1.1,y,.085*np.exp(-((q-wide)/(wide*.32))**2)*(1+.6*fbm(x*9,y*9,seed,5 if fine else 2,seed+1))-.05*(q/wide/1.6)**4-.004],-1)
    M.add(foot,m_('wav'),(1.2,1.2),((26,7),(14,4),(8,2)),(300,130),True,(0,0,1.),lambda u,v:.25+.5*sm(v),lambda u,v:v*.3)
    for c,q in zip(pk,am):
        a=np.array([[c]]);b,e=wall(a,np.array([[.80]]))[0,0],wall(a,np.array([[1.]]))[0,0];jet(M,r,b,unit(e-b)+[.05,0,.25],np.linalg.norm(e-b)+tall*r.uniform(.25,.95)*(.45+.55*q),r.uniform(.013,.020)*(.6+.6*q)*(tall/.45)**.5,True)
    for i in range(small):b=(i+r.random())*2.4;t=r.uniform(.5,1.3);jet(M,r,np.array([math.cos(b)*wide*1.35,math.sin(b)*wide*1.2,-.01]),(math.cos(b)*t+.3,math.sin(b)*t,1.),r.uniform(.08,.26),r.uniform(.007,.013),False)
# ---------------- whirlpools: a funnel with the streaks winding down into it, its rim swept up on the side the sea came from
def whirl(name,seed,D,arms,sweep,w=1.):
    M=Model(name,w);M.cage=.03;RR=1/1.35
    def fl(u,v):f=1.35-1.13*v;return f,u*2*pi+sweep*np.log(np.clip(f,.05,2))
    def rd_(u,v):f,s=fl(u,v);a=u*2*pi;return np.abs(np.sin(s*arms/2+.4*fbm(np.cos(a)*2,np.sin(a)*2,v*2,3,seed)))**2.2
    def f(u,v,fine):
        a=u*2*pi;q,s=fl(u,v);rd=rd_(u,v);e=1+.07*fbm(np.cos(a)*1.3,np.sin(a)*1.3,seed,3,seed)*ss(.6,1.3,q)+.05*np.sin(s*arms)*ss(.3,.7,q);z=-D*np.clip(1-q,0,1)**1.35*1.15+.045*np.exp(-((q-.70)/.24)**2)*(rd*1.5-.35)+.030*np.exp(-((q-1.0)/.13)**2)*(1+.9*np.cos(a-pi))-.10*ss(1.12,1.35,q)
        if fine:z=z+.004*np.sin(s*arms*7+2*rd)*ss(.25,.5,q)*ss(1.3,1.1,q)
        return np.stack([np.cos(a)*q*RR*e,np.sin(a)*q*RR*e,z*RR*1.35],-1)
    M.add(f,m_('whl'),(4.2,1.35),((56,22),(28,11),(14,6)),(900,300),face=(0,0,1.),a1=lambda u,v:.80*rd_(u,v)**2*np.exp(-((fl(u,v)[0]-.95)/.20)**2),a2=rd_)
    # its floor is the game's own sand (rgSink)
# ---------------- what lies about
def bits():
    r=np.random.default_rng(4)
    def spots(n,R):return [(R*math.sqrt((i+.4)/n)*math.cos(i*2.4+r.random()*.6),R*math.sqrt((i+.4)/n)*math.sin(i*2.4+r.random()*.6),r.random()) for i in range(n)]
    def lump(M,c,s,k,seed,flat=.8,lods=((8,5),(5,3))):
        def f(u,v,fine):a=u*2*pi;e=(v-.5)*pi;x,y,z=np.cos(a)*np.cos(e),np.sin(a)*np.cos(e),np.sin(e);q=1+.35*fbm(x*1.3+seed,y*1.3,z*1.3,2,seed)+(.08*fbm(x*5+seed,y*5,z*5,4,seed) if fine else 0);return np.stack([x*q*s,y*q*s,z*q*s*flat],-1)+np.asarray(c,float)
        M.add(f,m_(k),(2*pi*s*.8,pi*s*.8),lods,(60,34),a1=lambda u,v:v*.5)
    M=Model('rggA');M.cage=.03   # drops that rolled away
    for i,(x,y,s) in enumerate(spots(9,.42)):lump(M,(x,y,.03+.03*s),.035+.07*s*s,'jt',i,.72)
    M=Model('rggB');M.cage=.03   # broken pieces of a crest, half in the sand
    for i,(x,y,s) in enumerate(spots(8,.42)):
        a=r.random()*6;l=.12+.18*s;T=rotm((r.normal()*.6,r.normal()*.6,a)).T;ph=r.random()*6
        def f(u,v,fine,l=l,T=T,ph=ph,x=x,y=y):b=u*2*pi;e=(v-.5)*pi;q=1+.25*np.sin(b*3+ph)+.15*np.sin(b*5+ph*2);X=np.stack([np.cos(b)*np.cos(e)*l*q,np.sin(b)*np.cos(e)*l*.55*q,np.sin(e)*l*.12+.25*l*(np.cos(b)*np.cos(e))**2],-1);return X@T+np.array([x,y,.03])
        M.add(f,m_('jt'),(l*4,l*2),((9,4),(6,2)),(70,30),a1=lambda u,v:.25+.4*v)
    M=Model('rggC');M.cage=.02   # little splashes
    for i,(x,y,s) in enumerate(spots(13,.30)):b=math.atan2(y,x);jet(M,r,np.array([x,y,-.02]),(math.cos(b)*.6*math.hypot(x,y)/.3+.3,math.sin(b)*.6*math.hypot(x,y)/.3,1.),.14+.24*s,.012+.014*s,False)
    M=Model('rggD');M.cage=.03   # sand blown up in a drift
    M.add(lambda u,v,fine:(lambda a,q:np.stack([np.cos(a)*q*.5*(1+.2*np.cos(a)),np.sin(a)*q*.36,.13*np.cos(np.clip(q,0,1)*pi/2)**1.3*(1+.3*np.cos(a))+(.006*np.sin(np.cos(a)*q*40+3*np.sin(a)*q) if fine else 0)-.03*q**4],-1))(u*2*pi,(1-v)*(1+.12*fbm(np.cos(u*2*pi)*2,np.sin(u*2*pi)*2,3,3,1))),m_('snd'),(1.,1.),((14,5),(8,2)),(160,70),True,(0,0,1.))
    M=Model('rggE');M.cage=.03   # stones and grit
    for i,(x,y,s) in enumerate(spots(12,.45)):lump(M,(x,y,.02+.02*s),.03+.09*s*s,'snd',i*7)
g=lambda c,w:lambda y:np.exp(-((y-c)/w)**2)
if SET=='w':
    C=lambda v:lambda y:v+0*y
    wave('rgwA',1,C(.20),C(.10),drops=0);wave('rgwB',2,lambda y:.13+.09*g(-.3,.35)(y),C(.18),drops=0,bend=.09);wave('rgwC',3,lambda y:.24*g(.1,.6)(y),lambda y:.12+.35*g(.2,.3)(y),drops=0);wave('rgwD',4,C(.12),C(.05),drops=0,bend=.12,w=.8)
    wave('rgwE',5,C(.30),lambda y:1.25*g(0,.75)(y));wave('rgwF',6,lambda y:.20+.12*g(-.35,.4)(y),lambda y:1.3*g(-.3,.42)(y),bend=.08);wave('rgwG',7,C(.23),lambda y:1.2*g(-.45,.3)(y)+1.2*g(.4,.35)(y),bend=.09,drops=22);wave('rgwH',8,lambda y:.36*g(.05,.75)(y),lambda y:1.3*g(.1,.5)(y),drops=22)
if SET=='h':splash('rghA',3,13,.46,.08,.20,.75,.55,14);splash('rghB',8,16,.30,.12,.26,.70,.30,18);splash('rghC',12,12,.20,.06,.24,.75,.30,22);splash('rghD',21,9,.55,.05,.13,.70,.45,10);splash('rghE',30,8,.24,.02,.17,.90,1.0,12,.8)
if SET=='o':whirl('rgoA',2,.38,5,2.6);whirl('rgoB',5,.34,4,3.4);whirl('rgoC',7,.41,7,2.0)
if SET=='g':bits()
G.finish(OUT,SET,RES,DRAFT)
