# Ember Columns, grown from seeds (Blender): lava that cooled into columns, and the lava that has not cooled yet.
# blender -b --factory-startup --python grow_ember.py -- <work folder> <a caves, cliffs and stairs | i toppled and small stands | l lava pools | x vents | z clutter> [picture size, 2048] [draft | mesh]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import growlib as G
from growlib import *
A=sys.argv[sys.argv.index('--')+1:];OUT=os.path.abspath(A[0]);SET=A[1];RES=int(A[2]) if len(A)>2 else 2048;DRAFT=len(A)>3;G.MESH=len(A)>3 and A[3]=='mesh'
G.start()
HOT=((.95,.16,.02),(1.,.50,.09),(1.,.86,.42))
def fire(n,t):return n.mix(n.sm(.45,.95,t),n.mix(n.sm(.05,.5,t),HOT[0],HOT[1]),HOT[2])
def bas(n):   # basalt: a tone of its own for each column (a2), chisel marks across it as it cooled in steps, rust, ash on top; a1 = how hot its foot is
    t=at(n,'a2');a=n.noise(3.4,7);b=n.noise(30.,6);w=n.a('TexNoise',{'W':n.m('ADD',n.m('MULTIPLY',n.z(),62.),n.m('MULTIPLY',t,60.)),'Detail':2.},noise_dimensions='1D').outputs[0];st=n.a('TexNoise',{'Vector':n.a('VectorMath',{0:n.pos(),1:(26.,26.,2.2)},operation='MULTIPLY').outputs[0],'Scale':1.,'Detail':6.}).outputs[0];c=n.mix(n.sm(.32,.68,a),(.050,.043,.046),(.110,.091,.086));c=n.mix(n.m('MULTIPLY',t,.60),c,(.190,.150,.132));c=n.mix(n.m('MULTIPLY',n.sm(.52,.70,st),.45),c,(.205,.165,.148));c=n.mix(n.m('MULTIPLY',n.sm(.48,.34,st),.5),c,(.028,.022,.023));c=n.mix(n.m('MULTIPLY',n.sm(.56,.70,n.noise(6.,6)),.6),c,(.270,.110,.050));c=n.mix(n.m('MULTIPLY',n.sm(.40,.32,w),.12),c,(.035,.028,.028));c=n.mix(n.m('MULTIPLY',n.sm(.75,.98,n.nz()),n.sm(.35,.6,b)),c,(.300,.262,.245))
    h=n.m('MULTIPLY',at(n,'a1'),n.sm(.30,.0,n.m('ADD',n.z(),n.m('MULTIPLY',n.m('SUBTRACT',a,.5),.20))));c=n.mix(n.m('MULTIPLY',h,.55),c,(.62,.20,.05));k=n.sm(.42,.50,n.noise(9.,5));gl=n.m('MULTIPLY',n.m('MULTIPLY',h,h),n.m('MULTIPLY',n.m('SUBTRACT',1.,k),.55));c=n.mix(n.m('MULTIPLY',gl,1.4),c,HOT[1])
    return c,n.m('ADD',n.m('ADD',n.m('MULTIPLY',n.sm(.36,.44,w),.22),n.m('MULTIPLY',st,.7)),n.m('ADD',n.m('MULTIPLY',b,.6),n.m('MULTIPLY',n.noise(90.,4),.4))),.16,gl,.007
def lav(n):   # lava: plates of crust adrift, white-hot between them; a1 = 1 at the shore, where it sets
    p=n.a('VectorMath',{0:n.pos(),1:n.a('VectorMath',{0:n.a('TexNoise',{'Vector':n.pos(),'Scale':3.5,'Detail':4.}).outputs[1],1:(.30,.30,0.)},operation='MULTIPLY').outputs[0]}).outputs[0];v=n.a('TexVoronoi',{'Vector':p,'Scale':6.5},feature='DISTANCE_TO_EDGE').outputs[0];b=n.noise(24.,6);s=at(n,'a1');e=n.m('ADD',n.m('SUBTRACT',v,n.m('MULTIPLY',b,.05)),n.m('MULTIPLY',s,.10));cr=n.sm(.015,.06,e);big=n.sm(.50,.60,n.m('ADD',n.noise(3.4,5),n.m('MULTIPLY',s,.28)));cr=n.m('MULTIPLY',cr,big);t=n.m('SUBTRACT',1.,n.m('ADD',n.m('MULTIPLY',cr,.95),n.m('MULTIPLY',n.sm(.4,.7,n.noise(7.,5)),.25)))
    crust=n.mix(b,(.050,.034,.030),(.150,.085,.060));c=n.mix(cr,fire(n,t),crust);return c,n.m('ADD',n.m('MULTIPLY',cr,1.5),n.m('MULTIPLY',b,n.m('MULTIPLY',cr,.8))),.25,n.m('MULTIPLY',n.m('SUBTRACT',1.,cr),n.m('ADD',.24,n.m('MULTIPLY',n.sm(.35,1.,t),.50))),.012
def cin(n):   # cinder and set lava, ropy; a1 = where it still glows (runs, throats), hottest at 1
    a=n.noise(8.,8,None,.62);b=n.noise(42.,6);v=n.a('TexVoronoi',{'Vector':n.pos(),'Scale':26.},feature='SMOOTH_F1').outputs[0];c=n.mix(n.sm(.35,.65,a),(.034,.026,.026),(.092,.068,.062));c=n.mix(n.m('MULTIPLY',n.sm(.52,.70,n.noise(5.,6)),.7),c,(.250,.085,.040));c=n.mix(n.m('MULTIPLY',n.sm(.70,.95,n.nz()),n.m('MULTIPLY',n.sm(.4,.6,b),.35)),c,(.19,.155,.142));h=at(n,'a1');t=n.sm(.30,.80,n.m('ADD',h,n.m('MULTIPLY',n.m('SUBTRACT',a,.5),.9)));near=n.sm(.05,.5,h);c=n.mix(n.m('MULTIPLY',near,.5),c,(.34,.09,.03));c=n.mix(t,c,fire(n,n.m('ADD',.05,n.m('MULTIPLY',n.m('MULTIPLY',h,h),n.m('ADD',.45,n.m('MULTIPLY',n.noise(13.,5),.8))))))
    return c,n.m('MULTIPLY',n.m('ADD',n.m('ADD',a,n.m('MULTIPLY',b,.45)),n.m('MULTIPLY',n.m('SUBTRACT',1.,v),.9)),n.m('SUBTRACT',1.,n.m('MULTIPLY',t,.8))),.14,n.m('MULTIPLY',t,n.m('ADD',.10,n.m('MULTIPLY',n.m('MULTIPLY',h,h),n.m('MULTIPLY',n.sm(.30,.62,n.noise(13.,5)),.55)))),.014
F=dict(bas=bas,lav=lav,cin=cin);MT={}
def m_(k):
    if k not in MT:MT[k]=mat(k,F[k],.6 if k=='bas' else 0.)
    return MT[k]
# ---------------- columns. Where they stand comes from a bent honeycomb; each fills the ground nearest to it, so no two are alike and none leaves a gap
def cells(R,seed,Rx,Ry,jit=.34):
    r=np.random.default_rng(seed);P_=[]
    for i in range(-40,41):
        for j in range(-40,41):
            x=i*R*1.5;y=(j+(i%2)*.5)*R*math.sqrt(3)
            if abs(x)<Rx+3*R and abs(y)<Ry+3*R:P_.append((x+r.uniform(-1,1)*jit*R,y+r.uniform(-1,1)*jit*R))
    P_=np.array(P_);out=[]
    for i,p in enumerate(P_):
        if abs(p[0])>Rx or abs(p[1])>Ry:continue
        d=np.linalg.norm(P_-p,axis=1);nb=np.argsort(d)[1:14];poly=[p+3*R*np.array([math.cos(a),math.sin(a)]) for a in np.arange(12)*pi/6];used=[]
        for q in nb:
            m=(p+P_[q])/2;n=P_[q]-p;s=[float((v-m)@n) for v in poly];new=[];hit=False
            for k in range(len(poly)):
                a,b=poly[k-1],poly[k];sa,sb=s[k-1],s[k]
                if (sa<0)!=(sb<0):new.append(a+(b-a)*sa/(sa-sb));hit=True
                if sb<0:new.append(b)
            if hit:poly=new;used.append(q)
        q=np.array(poly);keep=[k for k in range(len(q)) if np.linalg.norm(q[k]-q[k-1])>R*.16];q=q[keep] if len(keep)>3 else q;out.append((p,q,used,i))
    return out
def column(M,c,poly,z0,z1,low,seed,heat=0.,lean=(0,0),vault=False,lods=True,shrink=.965,tilt=.05):
    """one column: poly its outline round c, from z0 to z1; low: how far up its neighbours hide it (that part gets hardly any picture); vault: its underside can be seen"""
    r=np.random.default_rng(seed);n=len(poly);Q=(poly-c)*shrink;tl=r.normal(size=2)*tilt/max(.03,np.abs(Q).max())*.03;tone=r.random();R=float(np.linalg.norm(Q,axis=1).mean());low=min(max(low,z0),z1-.01);br=[0,.2,.4,.8,1.] if vault else [0,.25,.75,1.]
    def f(u,v,fine):
        k=u*n;i=np.floor(k).astype(int)%n;g=(k-np.floor(k))[...,None];E=Q[i]*(1-g)+Q[(i+1)%n]*g;b=.05*R if fine else 0
        if vault:z=np.interp(v,br,[z0,z0,z0+(z1-z0)*.4,z1,z1]);s=np.interp(v,br,[0,1,1,1,0])
        else:z=np.interp(v,br,[z0,low,z1,z1]);s=np.interp(v,br,[1,1,1,0])
        top=v>=(br[-2]-1e-6)
        if fine:
            e=1-2*np.abs(g[...,0]-.5);s=s*(1-.05*np.exp(-e/.10));d=np.abs(z1-z)*(~top)+(1-s)*R*top;s=s-.10*np.exp(-d/(.10*R))*(~top);z=z-.12*R*np.exp(-d/(.12*R));jn=fbm(z*9/R*.08+tone*40,tone*9+0*z,0*z,3,seed);s=s*(1+.045*jn*(~top));z=z+top*.05*R*fbm(E[...,0]/R*2+seed,E[...,1]/R*2,0*z,4,seed)
        x=c[0]+E[...,0]*s;y=c[1]+E[...,1]*s;return np.stack([x+lean[0]*(z-z0),y+lean[1]*(z-z0),z+(E[...,0]*tl[0]+E[...,1]*tl[1])*s*(z>low+1e-4 if not vault else z>z0+(z1-z0)*.7)],-1)
    vis=(z1-low)*(1.34 if not vault else 1.1)+2*R;nv=len(br) if vault else 4
    L=((n,nv),(n,nv) if z1-low>R*.7 else (4,nv),(4,nv) if z1-low>R*1.6 else (3,nv)) if lods else ((n,nv),(4,nv),None)
    M.add(f,m_('bas'),(2*pi*R,vis),L,(n*8,nv*(14 if not vault else 11)),a1=heat,a2=tone)
def stand(M,R,seed,Rx,Ry,hf,heat=lambda x,y:0.,vault=None,st=0.,keep=.03,jit=.34,rough=.06):   # columns as high as hf says; vault(x, y): how high the hollow under them is
    C=cells(R,seed,Rx,Ry,jit);r=np.random.default_rng(seed+1);H={}
    for p,q,nb,i in C:
        h=hf(*p)
        if h>keep:h=h*(1+r.normal()*rough)+r.normal()*rough*.3;H[i]=round(h/st)*st+r.random()*st*.16 if st else h
    n=0
    for p,q,nb,i in C:
        if i not in H or H[i]<keep*.6:continue
        v=vault(*p) if vault else 0.;low=min([(-.05 if (k not in H or (vault and vault(*[c for c in C if c[3]==k][0][0])>0)) else H[k]) for k in nb] or [-.05]) if v<=0 else 0
        if v>0 and H[i]-v<.05:continue
        column(M,p,q,-.05 if v<=0 else v+r.normal()*.018,H[i],low,seed*1000+i,heat(*p),vault=v>0);n+=1
    print(M.name,n,'columns')
ns=lambda x,y,s,f=2.5:float(fbm(np.array([x*f]),np.array([y*f]),0,3,s)[0])
def rubble(M,seed,n,x0,x1,y0,y1,R=.045):   # drums that have come off
    r=np.random.default_rng(seed)
    for i in range(n):drum(M,(r.uniform(x0,x1),r.uniform(y0,y1),R*r.uniform(.2,.7)),R*r.uniform(.6,1.1),R*r.uniform(1.2,3.2),(r.normal(),r.normal(),r.normal()*.25),seed*31+i)
def drum(M,p,R,l,d,seed,lods=None,heat=0.):   # a piece of a column lying as it fell
    r=np.random.default_rng(seed);n=int(r.integers(5,8));a=np.sort((np.arange(n)+r.uniform(-.28,.28,n))*2*pi/n);rad=R*r.uniform(.85,1.12,n);d=unit(d);u=unit(np.cross(d,[.31,.17,.93] if abs(d[2])<.9 else [1.,.1,0]));w=np.cross(d,u);Q=np.stack([np.cos(a)*rad,np.sin(a)*rad],1);t1,t2=r.normal(size=2)*.25,r.normal(size=2)*.25;p=np.asarray(p,float);tone=r.random()
    def f(u_,v,fine):
        k=u_*n;i=np.floor(k).astype(int)%n;g=(k-np.floor(k))[...,None];E=Q[i]*(1-g)+Q[(i+1)%n]*g;s=np.interp(v,[0,.25,.75,1],[0,1,1,0]);h=np.interp(v,[0,.25,.75,1],[-.5,-.5,.5,.5])*l
        if fine:q=np.minimum(np.abs(v-.25),np.abs(v-.75));s=s*(1-.10*np.exp(-q/.02)-.05*np.exp(-(1-2*np.abs(g[...,0]-.5))/.1))*(1+.07*fbm(E[...,0]/R*2+seed,E[...,1]/R*2,h/R*2,4,seed))
        e=E*s[...,None];h=h+np.where(h>0,e@t1,e@t2)*.6;return p+d*h[...,None]+u*e[...,:1]+w*e[...,1:]
    M.add(f,m_('bas'),(2*pi*R,l+2*R),lods or ((n,4),(4,4),None),(n*8,44),a1=heat,a2=tone)
def ground(M,seed,Rx,Ry,h,heat=None,mk='cin'):   # cinders washed up against it
    def f(u,v,fine):a=u*2*pi;q=(1-v)*(1+.24*fbm(np.cos(a)*1.4,np.sin(a)*1.4,seed+.5,3,seed));x,y=np.cos(a)*q*Rx,np.sin(a)*q*Ry;return np.stack([x,y,h*np.clip(1-q,0,1)**.8*(1+.5*fbm(x*8,y*8,seed,5 if fine else 2,seed))+.012*(1-q**6)-.035*np.clip(q,0,1.4)**4],-1)
    M.add(f,m_(mk),(Rx*2.2,Ry*2.2),((20,5),(12,3),(8,1)),(280,100),True,(0,0,1.),a1=heat or 0.)
# ---------------- lava
def pool(name,seed,Rx,Ry,R,back,w=1.):   # a pool behind a bank of set lava, columns standing round its far side
    M=Model(name,w);M.cage=.03;r=np.random.default_rng(seed);sh=lambda a:1+.20*fbm(np.cos(a)*1.4,np.sin(a)*1.4,seed+.5,3,seed)
    def lake(u,v,fine):a=u*2*pi;q=(1-v)*sh(a);x,y=np.cos(a)*q*Rx,np.sin(a)*q*Ry;return np.stack([x,y,.075+0*x+(.006*fbm(x*9,y*9,seed,3,seed) if fine else 0)],-1)
    M.add(lake,m_('lav'),(Rx*2.2,Ry*2.2),((22,3),(12,2),(8,1)),(280,110),True,(0,0,1.),a1=lambda u,v:np.clip(1-v/.25,0,1),w=1.25)
    def bank(u,v,fine):
        a=u*2*pi;s=sh(a);k=np.interp(v,[0,.2,.45,.6,.8,1],[1.62,1.38,1.17,1.07,1.0,.92]);hh=.135*(1+.6*fbm(np.cos(a)*3,np.sin(a)*3,seed,3,seed+2));z=np.interp(v,[0,.2,.45,.6,.8,1],[-.04,.18,.80,1.,.62,.2]);z=np.where(z>0,z*hh+.012*(v>0),z);x,y=np.cos(a)*s*k*Rx,np.sin(a)*s*k*Ry
        if fine:z=z+.03*fbm(x*10,y*10,seed,5,seed)*np.clip(v*4,0,1);x=x+.012*fbm(x*14,y*14,1.,4,seed);y=y+.012*fbm(x*14,y*14,5.,4,seed)
        return np.stack([x,y,z],-1)
    M.add(bank,m_('cin'),(2*pi*(Rx+Ry)/2*1.2,.5*(Rx+Ry)),((26,5),(14,5),(9,2)),(420,90),face=(0,0,1.),a1=lambda u,v:np.clip((v-.66)/.34,0,1)*.95)
    if back:
        hf=lambda x,y:(lambda d,a:(back*math.exp(-((d-1.30)/.22)**2)*max(0,math.cos(a-pi/2+.3*math.sin(seed)))**.8*(1+.45*ns(x,y,seed,4.)) if d>1.06 else 0))(math.hypot(x/Rx,y/Ry)/float(sh(np.array(math.atan2(y/Ry,x/Rx)))),math.atan2(y/Ry,x/Rx))
        stand(M,R,seed+5,Rx*1.75,Ry*1.75,hf,heat=lambda x,y:max(0,1.75-math.hypot(x/Rx,y/Ry))*1.1)
def vent(M,p,h,R,seed,runs,lods=((20,9),(12,6),(7,4)),hot=1.):   # a cone of spatter, a throat that glows, lava running down
    r=np.random.default_rng(seed);ra=[(r.uniform(0,6.28),r.uniform(.17,.27),r.uniform(.62,1.)) for _ in range(runs)];B=[0,.15,.42,.66,.74,.82,1.]
    def way(a,t):   # how near a run, 1 = in it; t: 1 at the lip, 0 at the foot
        o=0*a
        for k,(a0,w,l) in enumerate(ra):d=(a-a0-.35*np.sin(t*7+k*2)*(1-t)+pi)%(2*pi)-pi;o=np.maximum(o,np.exp(-(d/(w*(.6+.5*t+.5*(1-t)**2)))**2)*np.clip((t-(1-l))/.12,0,1))
        return o
    def f(u,v,fine):
        a=u*2*pi;z=np.interp(v,B,[0,.10,.45,.86,1.,.90,.60]);q=np.interp(v,B,[1.25,.86,.55,.36,.27,.19,.0]);t=np.clip(z,0,1)*(v<.75)+1.*(v>=.75);n1=fbm(np.cos(a)*1.3+seed,np.sin(a)*1.3,t*2.,3 if fine else 2,seed);q=q*(1+.34*n1*(v<.8));z=z*(1+.22*fbm(np.cos(a)*1.6,np.sin(a)*1.6,seed,2,seed+4)*(v>.3)*(v<.9));g=way(a,t)*(v<.76);q=q*(1-.10*g)
        if fine:q=q*(1+.16*fbm(np.cos(a)*5,np.sin(a)*5,t*8*h/R*.5,5,seed+1)*(1-g)*(v<.9));z=z+.05*fbm(np.cos(a)*q*9,np.sin(a)*q*9,seed,4,seed)*(v>.1)*(1-g)
        return np.stack([p[0]+np.cos(a)*q*R,p[1]+np.sin(a)*q*R,h*z-.05*(v<.02)-.01],-1)
    M.add(f,m_('cin'),(2*pi*R*.75,h*1.1+R*1.6),lods,(300,150),face=(0,0,1.),a1=lambda u,v:np.maximum(way(u*2*pi,np.clip(np.interp(v,B,[0,.10,.45,.86,1.,.90,.60]),0,1))*(v<.76),np.clip((v-.74)/.14,0,1))*hot)
def bits():
    r=np.random.default_rng(4);sp=lambda n,R:[(R*math.sqrt((i+.4)/n)*math.cos(i*2.4+r.random()*.6),R*math.sqrt((i+.4)/n)*math.sin(i*2.4+r.random()*.6),r.random()) for i in range(n)]
    M=Model('rgzA');M.cage=.03   # drums
    for i,(x,y,s) in enumerate(sp(8,.38)):drum(M,(x,y,.05),.07+.05*s,.12+.20*s,(r.normal(),r.normal(),r.normal()*.3),i*3+1)
    M=Model('rgzB');M.cage=.03;stand(M,.11,4,.36,.36,lambda x,y:max(0,.26-.55*math.hypot(x,y))*(1+.6*ns(x,y,3,5.)),keep=.02,rough=.2)   # stumps
    M=Model('rgzC');M.cage=.03   # cinders
    def lump(c,s,k):
        def f(u,v,fine):a=u*2*pi;e=(v-.5)*pi;x,y,z=np.cos(a)*np.cos(e),np.sin(a)*np.cos(e),np.sin(e);q=1+.45*fbm(x*1.6+k,y*1.6,z*1.6,2,k)+(.18*fbm(x*6+k,y*6,z*6,4,k) if fine else 0);return np.stack([x*q*s,y*q*s,z*q*s*.75],-1)+np.asarray(c,float)
        M.add(f,m_('cin'),(5*s,2.6*s),((7,5),(5,3)),(60,36),a1=.30*(k%4==0))
    for i,(x,y,s) in enumerate(sp(12,.42)):lump((x,y,.02+.03*s),.04+.09*s*s,i)
    M=Model('rgzD');M.cage=.03;vent(M,(0,0),.30,.24,7,1,((11,7),(7,5)));vent(M,(.26,.12),.15,.13,9,0,((8,6),(6,4)));vent(M,(-.22,.16),.11,.12,11,1,((8,6),(5,4)))   # small vents
    M=Model('rgzE');M.cage=.03;ground(M,5,.48,.40,.09)   # a heap of ash
if SET=='a':
    g6=lambda x,y,s,k=.35:1+k*ns(x,y,s)
    M=Model('rgaA');M.cage=.03;va=lambda x,y:.50*math.sqrt(max(0,1-(x/.40)**2))*(1+.12*ns(x,y,31)) if abs(x)<.40 else 0;stand(M,.072,3,.92,.42,lambda x,y:max(0,(.92-.95*abs(x)**2.4)*(1-.35*(abs(y)/.42)**2.5)*g6(x,y,8)),vault=va,heat=lambda x,y:.75*math.exp(-((abs(x)-.42)/.16)**2),st=.055)
    M=Model('rgaB');M.cage=.03;vb=lambda x,y:.40*math.sqrt(max(0,1-((x+.05)/.36)**2))*(1+.12*ns(x,y,37)) if abs(x+.05)<.36 else 0;stand(M,.078,7,.86,.56,lambda x,y:max(0,(.70-.72*(math.hypot(x,y*1.1)/.92)**2.6)*g6(x,y,14)*(0 if math.hypot(x+.05,y+.02)<.15 else 1)),vault=vb,heat=lambda x,y:.9*math.exp(-((abs(x+.05)-.38)/.16)**2),st=.055)
    def cliff_(x,y,g,w=.17,c=.75):yc=.34-c*x*x;d=(y-yc)/w;return 0 if abs(d)>1 or abs(x-g)<.15+.03*math.sin(y*30) else (.95-.36*abs(d)**1.5*(1.35 if d<0 else .45)-.30*math.exp(-((x-g)/.18)**2)-.50*max(0,abs(x)-.45)/.45)
    M=Model('rgaC');M.cage=.03;stand(M,.066,12,.98,.62,lambda x,y:cliff_(x,y,.14),heat=lambda x,y:.8*math.exp(-((x-.14)/.24)**2),st=.05);rubble(M,5,8,.0,.28,-.05,.45)
    M=Model('rgaD');M.cage=.03;stand(M,.070,19,.98,.62,lambda x,y:.62*cliff_(x,y,-.22,.20,.5),st=.05,heat=lambda x,y:.6*math.exp(-((x+.22)/.24)**2));rubble(M,8,8,-.36,-.08,.05,.5)
    def stair(x,y,turn,H,s0):
        d=math.hypot(x,y);b=((math.atan2(y,x)+s0)%(2*pi))/(2*pi)
        return 0 if d>.56+.10*(1-b) else H*1.04 if d<.13 else b*H*(1-.30*max(0,d-.34)/.3)+.045
    M=Model('rgaE');M.cage=.03;stand(M,.076,23,.70,.70,lambda x,y:stair(x,y,1,.92,1.6),st=.0,rough=.0,heat=lambda x,y:.45*max(0,1-math.hypot(x,y)/.7))
    M=Model('rgaF');M.cage=.03;stand(M,.086,29,.70,.70,lambda x,y:.62*stair(x,y,1,1.,4.),st=.0,rough=.0)
if SET=='i':
    def topple(name,seed,lean,n,L,w=1.):
        M=Model(name,w);M.cage=.03;r=np.random.default_rng(seed);C=[c for c in cells(.068,seed,.27,.24) if math.hypot(c[0][0]/.27,c[0][1]/.24)<1]
        for p,q,nb,i in C:column(M,p+[-.36,.10],q+[-.36,.10],-.08,r.uniform(.58,.98)*(1-.5*max(0,-p[0]-.05)),-.05,seed*99+i,0.,lean=lean,shrink=.97)
        for i in range(n):
            a0=math.atan2(lean[1],lean[0])+r.normal()*.34;p=np.array([-.02+r.uniform(0,.22),-.34+i*.60/n,.06+.075*(i%3)]);d=np.array([math.cos(a0),math.sin(a0),-.02])
            for k in range(r.integers(2,6)):l=r.uniform(.10,.20);e=unit(d+r.normal(size=3)*[.05,.10,.05]*(k+1)*.5);drum(M,p+e*l/2,.066*r.uniform(.85,1.1),l,e,seed*77+i*9+k,((6,4),(4,4),(3,3)) if k<3 else None);p=p+e*(l+.015)-[0,0,.014*k];p[2]=max(p[2],.05)
        ground(M,seed,.80,.52,.05)
    topple('rgiA',4,(.42,-.10),9,1.);topple('rgiB',11,(.62,.16),7,1.,.9)
    M=Model('rgiC');M.cage=.03;stand(M,.078,6,.50,.50,lambda x,y:max(0,.95*math.exp(-(math.hypot(x,y)/.36)**2.4)*(1+.45*ns(x,y,3))-.05),st=.09);ground(M,3,.62,.60,.05)
    M=Model('rgiD');M.cage=.03;stand(M,.080,16,.62,.44,lambda x,y:max(0,.62*math.exp(-((abs(y-.12*math.sin(x*4)))/.24)**2.4)*(1+.6*ns(x*1.4,y,8))*max(0,1-(abs(x)/.62)**4)-.04),st=.08);ground(M,6,.74,.52,.05)
    M=Model('rgiE',.8);M.cage=.03;stand(M,.10,26,.46,.46,lambda x,y:max(0,.52*math.exp(-(math.hypot(x-.08,y)/.34)**2)*(1+.9*ns(x,y,12))-.03),st=.07);rubble(M,4,5,-.5,.5,-.45,.45,.07);ground(M,9,.60,.56,.05)
if SET=='l':pool('rglA',4,.52,.40,.070,.62);pool('rglB',9,.46,.46,.076,.38);pool('rglC',14,.56,.34,.08,0,.9)
if SET=='x':
    M=Model('rgxA');M.cage=.04;vent(M,(0,.10),.78,.52,3,3);vent(M,(.44,-.12),.44,.34,5,2,((14,8),(9,6),(6,3)));vent(M,(-.42,-.06),.34,.32,8,1,((14,8),(9,6),(6,3)));vent(M,(.06,-.42),.20,.22,12,1,((11,7),(7,5),None))
    M=Model('rgxB');M.cage=.04;vent(M,(0,0),.98,.50,17,2,((22,10),(12,7),(8,4)));vent(M,(.34,.22),.36,.24,19,1,((12,7),(8,5),None))
    M=Model('rgxC',.9);M.cage=.04
    for i,(x,y,h,R) in enumerate(((0,0,.34,.36),(.42,.16,.24,.26),(-.38,.22,.20,.28),(-.10,-.44,.17,.24),(.36,-.34,.13,.20))):vent(M,(x,y),h,R,31+i*3,i%3,((12,8),(8,5),(5,3)))
if SET=='z':bits()
G.finish(OUT,SET,RES,DRAFT)
