# Looks B (a standing ring with an eye) and C (a frozen splash) of the enemy core, each with its well: bodies and baked bone frames, as core.py does for A.
# usage: python3 core_bc.py b|c <out .js> [folder for the .blend files]     (python with bpy)
import os,sys
LK,OUT=sys.argv[1:3];SAVE=sys.argv[3] if len(sys.argv)>3 else None
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'core.py')).read().split('F=96;H={}')[0];sys.argv=['x','x'];exec(src)
F=96;H={};nrm=lambda v:np.asarray(v,float)/np.linalg.norm(v);C=lambda *p:np.stack(p,1)
def spread(t,js,w=.09):
    """weights of root + one bone per joint for places t along a chain"""
    u=[ss(j-w,j+w,t) for j in js]+[0*t];return np.stack([1-u[0]]+[u[i]-u[i+1] for i in range(len(js))],1).clip(0,1)
def top4(ids,w):
    o=np.argsort(-w,axis=1)[:,:4];W=np.take_along_axis(w,o,1);J=np.take_along_axis(ids,o,1);return J,W/W.sum(1,keepdims=True)
def near(v,P):
    d=np.linalg.norm(v[:,None]-P[None],axis=2);s=d.argmin(1);return s,d[np.arange(len(v)),s]
def floaty(p,r,v):d=v-p;return r*np.sin(np.arctan2(d[:,2],d[:,0])+d[:,1]/r)
def fall(sink):
    """how the whole body melts flat and goes under the ground"""
    f=1+.2*ss(.3,1,sink);return tr([0,-1.6*ss(.8,1,sink),0])@scl([f,1-.965*ss(.35,1,sink),f])
def pearl(c,y,w,sink,k=1.):
    sq=1-.93*ss(.38,.75,sink);f=1+1.1*ss(.38,.8,sink);p=np.array([0,y+.35*math.sin(w)-(y-1.2)*ss(0,.45,sink)**2,0]);return tr(p)@scl([f*k,sq*k*(1+.03*math.sin(2*w)),f*k])@rot((.15,1,.1),w)@tr(-c)
def swirl(d,r):ph=np.arctan2(d[:,2],d[:,0]);c=np.clip(d[:,1]/r,-1,1);return r*np.sqrt(1-c*c)*np.sin(3*ph+3.4*c)/3
if LK=='b':
    R0,CY,NL=7.2,8.6,10;JT=[.05,.3,.55,.78];EYE=np.array([0,CY,0]);ER=3.0;DR=[(.7,4.5,.5),(2.6,4.4,.36),(4.3,4.6,.42)];T=np.linspace(0,1,41);LASH=[]
    for i in range(NL): # the lashes grow in front and behind by turns; at rest they stand clear of each other
        a=i/NL*2*PI+.1;o=np.array([math.cos(a),math.sin(a),0]);sd=1 if i%2 else -1;d=nrm(-.5*o+np.array([0,0,sd*.87]));L=[7.6,6.9,7.8,7.0,7.4,7.7,6.8,7.5,7.1,7.6][i];c=np.array([0,CY,0])+o*(R0-.5)+np.array([0,0,sd*.35]);LASH.append((c[None]+d[None]*(L*T)[:,None]-o[None]*(1.1*np.sin(T*PI*.5))[:,None]*0,d,-o,1.6*(1-T)**.62+.05))
    t0=np.linspace(0,2*PI,97);RP=C(R0*np.cos(t0)*1.02,CY+R0*np.sin(t0),.5*np.sin(3*t0));RR=1.55-.75*np.sin(t0+PI/2)*0-.6*np.sin(t0)+.25*np.sin(5*t0+.6)
    def core():
        clean();o=[tube('ring',RP,RR),ball('mound',(0,-.7,0),1,5,(9.4,5.2,2.3))]+[tube('l%d'%i,P,R) for i,(P,d,n,R) in enumerate(LASH)]
        for i in range(8):
            a=i/8*2*PI+.2;q=np.linspace(0,1,24);r=4+[9,7.5,8.5,7,9,7.5,8,7][i]*q;b=a+.45*q*q;o.append(tube('r%d'%i,C(r*np.cos(b)*1.1,.4-.8*q,r*np.sin(b)),1.0*(1-q)**.7+.08))
        return[fuse(o,.17,12),ball('eye',EYE,ER,6)]+[ball('d%d'%i,(r*math.cos(b),CY+r*math.sin(b),0),h,4) for i,(b,r,h) in enumerate(DR)]
    def core_bind(part,v):
        n=len(v);J=np.zeros((n,4),int);W=np.zeros((n,4));W[:,0]=1
        if part==1:J[:,0]=2;return J,W,swirl(v-EYE,ER)
        if part>1:b,r,h=DR[part-2];J[:,0]=part+1;return J,W,floaty(np.array([r*math.cos(b),CY+r*math.sin(b),0]),h,v)
        up=ss(.6,3.2,v[:,1])*(np.hypot(v[:,0]*.75,v[:,2])<9.5);s,dr=near(v,RP);dr=dr-RR[s];best=np.full(n,1e9);k=np.zeros(n,int);q=np.zeros(n,int)
        for i,(P,d,nn,R) in enumerate(LASH):
            a,m=near(v,P);m=m-R[a]*.9;u=m<best;best[u]=m[u];k[u]=i;q[u]=a[u]
        on=(best<dr+.5)&(v[:,1]>1.2);t=np.where(on,T[q],0);w=spread(t,JT);b=6+4*k
        ids=np.stack([np.zeros(n,int),np.ones(n,int),b,b+1,b+2,b+3],1);w=np.concatenate([(w[:,:1]*(1-up)[:,None]),w[:,:1]*up[:,None],w[:,1:]],1);J,W=top4(ids,w)
        a=t0[s];rad=np.hypot(v[:,0]/1.02,v[:,1]-CY)-R0;ph=np.arctan2(v[:,2],rad);ring=np.maximum(RR[s],.3)*np.sin(2*ph+5*a)/2;g=np.arctan2(v[:,2],v[:,0]);rr=np.hypot(v[:,0],v[:,2]);base=rr*np.sin(8*(g-.05*rr))/8;l=np.zeros(n)
        for i,(P,d,nn,R) in enumerate(LASH):
            u=(k==i);e=v[u]-P[q[u]];f=np.cross(d,nn);an=np.arctan2(e@f,e@nn);l[u]=np.linalg.norm(e,axis=1)*np.sin(an-2.2*T[q[u]])
        m=ss(.08,.2,t);return J,W,np.where(m>.5,l*(1+3*(1-m)),np.where(v[:,1]>2.4,ring,base)*(1+3*m))
    def core_pose(cl,ph,sink=0.,q=0.):
        w=2*PI*ph;root=fall(sink);R=root@at((0,.6,0),rot((1,0,0),1.42*ss(.12,.62,sink)+.012*math.sin(w))@rot((0,0,1),.014*math.cos(w)));M=[root,R,pearl(EYE,CY,w,sink,1-.28*cl)]
        for i,(b,r,h) in enumerate(DR):
            a=b+w*(1 if i!=1 else -1);f=1-.45*cl;y=CY+r*f*math.sin(a);z=.9*math.sin(w+i*2);k=max(.02,1-cl);yy=max(.05,y*(1-ss(.05+.05*i,.3+.05*i,sink)));M.append(tr([r*f*math.cos(a),yy,z])@scl([k,k*(1-.85*ss(.25,.4,sink)),k])@tr(-np.array([r*math.cos(b),CY+r*math.sin(b),0])))
        for i,(P,d,nn,_) in enumerate(LASH):
            ax=nrm(np.cross(d,nn));tot=math.acos(np.clip(d@nn,-1,1));G=R@at(P[0],rot((0,0,1),.5*cl));sg=1 if d[2]>0 else -1
            for j in range(4):
                an=tot*(cl*[.44,.30,.2,.12][j]*(1.04+.05*math.sin(i*2.1))-(1-cl)*[.26,.2,.16,.1][j])+.03*math.sin(w+i*1.9-j*.8)*(1+2*q)*(1-.6*cl)-.25*ss(.05+.02*i,.6,sink);G=G@at(P[int(JT[j]*40)],rot(ax,an));M.append(G)
        return[m[:3] for m in M]
    ND=len(DR)
    q1=np.linspace(0,1,80);a1=q1*PI
    LP=[C(-2.7*np.cos(a1),-.5+7.4*np.sin(a1)**.8,.9*np.sin(a1*2)),C(-1.5*np.cos(a1)+.3,-.5+4.3*np.sin(a1)**.8,-1.2+1.02*np.cos(a1))];foot=np.exp(-(q1/.1)**2)+np.exp(-((1-q1)/.1)**2);LR=[.66+.5*foot,.36+.3*foot];NB=[9,5]
    def well():
        clean();return[fuse([tube('a',LP[0],LR[0]),tube('b',LP[1],LR[1]),ball('m1',(-2.7,-.5,0),1,4,(1.7,1.7,.9)),ball('m2',(2.7,-.5,0),1,4,(1.9,1.9,1.0))],.08,8)]
    def well_bind(part,v):
        n=len(v);s0,d0=near(v,LP[0]);s1,d1=near(v,LP[1]);b=(d1-LR[1][s1])<(d0-LR[0][s0]);ids=np.zeros((n,4),int);W=np.zeros((n,4));W[:,0]=1;dN=np.zeros(n)
        for l,(u,s) in enumerate(((~b,s0),(b,s1))):
            t=q1[s[u]]*(NB[l]-1);i=np.minimum(t.astype(int),NB[l]-2);f=ss(0,1,t-i);o=1+(0 if l==0 else NB[0]);g=ss(0,1.1,v[u][:,1]);ids[u]=np.stack([0*i,o+i,o+i+1,0*i],1);W[u]=np.stack([1-g,g*(1-f),g*f,0*f],1)
            P=LP[l];tg=np.gradient(P,axis=0)[s[u]];tg/=np.linalg.norm(tg,axis=1,keepdims=True);e=np.tile([0,0,1.],(u.sum(),1));e-=tg*(e*tg).sum(1,keepdims=True);e/=np.linalg.norm(e,axis=1,keepdims=True);d=v[u]-P[s[u]];an=np.arctan2((d*np.cross(tg,e)).sum(1),(d*e).sum(1));dN[u]=np.linalg.norm(d,axis=1)*np.sin(2*an+9*q1[s[u]])/2
        return ids,W,dN
    def well_pose(ph,sink=0.):
        w=2*PI*ph;root=fall(sink)@rot((1,0,.3),0);M=[root]
        for l in(0,1):
            for i in range(NB[l]):
                s=i/(NB[l]-1);x=(s-(ph if l==0 else 1-ph)*.5)%.5;x=min(x,.5-x);k=1+(.62 if l==0 else .5)*math.exp(-(x/.085)**2)*(1-ss(0,.4,sink));j=int(s*79);t=nrm(LP[l][min(79,j+1)]-LP[l][max(0,j-1)]);c=LP[l][j];S=np.eye(4);S[:3,:3]=k*np.eye(3)+(1-k)*np.outer(t,t)
                up=math.sin(s*PI);M.append(root@tr([.16*up*math.sin(w+l),.12*up*math.sin(2*w+l*2),.22*up*math.cos(w+l*2)-2.6*up*ss(.0,.6,sink)*(1 if l else -1)])@at(c,S))
        return[m[:3] for m in M]
    TR=[[24000,8600,3000,850],[4600,2300,800,260]]+[[320,160,80,40]]*ND;WTR=[[9000,3000,1000,300]]
else:
    N=13;HS=[1,.84,.94,.8,1.04,.88,.82,.97,.85,1.02,.8,.92,.87];JT=[.08,.32,.55,.78];PE=np.array([0,9.6,0]);PRR=3.4;VV=np.linspace(0,1,49)
    def wall(a,v,h,w):
        tip=v**1.6*w*h;y=-.5+8.2*v+6.2*tip;r=6+1.1*v+3.6*v**2.6+1.6*tip-.35*(1-w)*v;return r*np.cos(a),y,r*np.sin(a)
    def crown(u,v):
        k=u*N;i=int(k)%N;x=k%1;w=(.5+.5*math.cos(2*PI*x))**2.2;return wall(u*2*PI,v,HS[i] if x<.5 else HS[(i+1)%N],w)
    SP=[C(*wall(i/N*2*PI,VV,HS[i],1.)) for i in range(N)];DR=[0,3,5,8,11];DP=[np.array([SP[i][-1][0]*1.12,SP[i][-1][1]+2.1+.5*(i%2),SP[i][-1][2]*1.12]) for i in DR]
    def surf(name,f,nu,nv,thick):
        V=[];Q=[]
        for j in range(nv):
            for i in range(nu):x,y,z=f(i/nu,j/(nv-1));V.append((x,-z,y))
        for j in range(nv-1):
            for i in range(nu):Q.append((j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i))
        m=bpy.data.meshes.new(name);m.from_pydata(V,[],Q);o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);s=o.modifiers.new('t','SOLIDIFY');s.thickness=thick;s.offset=0;return o
    def core():
        clean();o=[surf('crown',crown,N*18,70,.8),ball('mound',(0,-.9,0),1,5,(8.4,8.4,1.9))]+[ball('b%d'%i,SP[i][-1],.47+.35*HS[i],3) for i in range(N)];t=np.linspace(0,2*PI,97)
        for i in range(2):r=9.3+2.0*i;o.append(tube('w%d'%i,C(r*np.cos(t),0*t-.12-.1*i,r*np.sin(t)),np.full(97,.62-.13*i)))
        q=np.linspace(0,1,40);st=fuse([tube('s',C(.25*np.sin(q*4),-.5+6*q,.2*np.cos(q*3)),2.6*(1-q)**1.6+.55)],.12,6);return[fuse(o,.17,8),ball('p',PE,PRR,6),st]+[ball('d%d'%i,p,.5,4) for i,p in enumerate(DP)]
    ND=len(DP);B0=3+ND
    def core_bind(part,v):
        n=len(v);J=np.zeros((n,4),int);W=np.zeros((n,4));W[:,0]=1
        if part==1:J[:,0]=1;return J,W,swirl(v-PE,PRR)
        if part==2:J[:,0]=2;return J,W,np.hypot(v[:,0],v[:,2])*np.sin(2*np.arctan2(v[:,2],v[:,0])+1.3*v[:,1])/2
        if part>2:J[:,0]=part;return J,W,floaty(DP[part-3],.5,v)
        a=np.arctan2(v[:,2],v[:,0])%(2*PI);k=a/(2*PI)*N;i0=np.floor(k).astype(int)%N;x=k%1;f=ss(.08,.92,x);r=np.hypot(v[:,0],v[:,2]);low=(v[:,1]<1.1)&(r>7.2);w=np.zeros((n,9));ids=np.zeros((n,9),int)
        for c,(ii,g) in enumerate(((i0,1-f),((i0+1)%N,f))):
            t=np.zeros(n)
            for i in range(N):
                u=np.where(ii==i)[0]
                if not len(u):continue
                P=SP[i];th=i/N*2*PI;q=np.stack([r[u],v[u][:,1]],1);p=np.stack([np.hypot(P[:,0],P[:,2]),P[:,1]],1);t[u]=VV[np.linalg.norm(q[:,None]-p[None],axis=2).argmin(1)]
            t[low]=0;s=spread(t,JT);w[:,0]+=s[:,0]*g;w[:,1+4*c:5+4*c]=s[:,1:]*g[:,None]
            for j in range(4):ids[:,1+4*c+j]=B0+4*ii+j
        J,W=top4(ids,w);up=v[:,1]>.9;web=r*np.sin(N*a+0*r)/N;ground=r*np.sin(N*(a-.1*r))/N;return J,W,np.where(up&~low,web,ground)
    def fold(i,g,extra=None):
        """bones of one spike; g = how far each joint leans in"""
        th=i/N*2*PI;ax=np.array([-math.sin(th),0,math.cos(th)]);G=np.eye(4);o=[]
        for j in range(4):G=G@at(SP[i][int(JT[j]*48)],rot(ax,g*[.55,1.,1.15,1.1][j]+(extra[j] if extra is not None else 0)));o.append(G)
        return o
    SH=[] # the lean that brings each spike's tip to the middle
    for i in range(N):
        b=None
        for g in np.linspace(0,1.1,221):
            p=(fold(i,g)[3]@np.append(SP[i][-1],1))[:3];r=p@np.array([math.cos(i/N*2*PI),0,math.sin(i/N*2*PI)])
            if r<1.0:b=g;break
        SH.append(b);assert b
    print('lean',np.round(SH,2))
    def core_pose(cl,ph,sink=0.,q=0.):
        w=2*PI*ph;root=fall(sink);M=[root,pearl(PE,PE[1]-3.3*cl,w,sink,1-.22*cl)];h=(1-.5*cl)*(1+.05*math.sin(w))*(1-.8*ss(0,.5,sink));M.append(root@scl([1+.1*cl,h,1+.1*cl]))
        for i,p in enumerate(DP):
            y=p[1]+.5*math.sin(w+i*1.7);h=w+i*2*PI/ND;rr=3.1+.5*math.sin(i*2.3);s=np.array([p[0]*(1-cl)+cl*rr*math.cos(h),y*(1-cl)+cl*(15.6+.8*math.sin(i*2.1)+.35*math.sin(w+i)),p[2]*(1-cl)+cl*rr*math.sin(h)]);s[1]=max(.05,s[1]*(1-ss(.05+.05*i,.35+.05*i,sink)));M.append(tr(s)@scl([1,1-.85*ss(.3+.05*i,.45+.05*i,sink),1])@tr(-p))
        for i in range(N):
            ex=[.018*math.sin(w+i*2*PI/N*3-j*.7)*(1+2*q)*(1-.7*cl)-[.1,.3,.45,.5][j]*ss(.02+.02*i,.7,sink) for j in range(4)]
            for j,G in enumerate(fold(i,SH[i]*cl,ex)):M.append(root@rot((0,1,0),cl*[.05,.2,.42,.7][j])@G)
        return[m[:3] for m in M]
    q2=np.linspace(0,1,60);JP=C(.15*np.sin(q2*5),-.4+5.6*q2,.12*np.cos(q2*4));JR=1.9*(1-q2)**2.4+.34+.42*np.exp(-((q2-.93)/.07)**2)+.16*np.exp(-((q2-.62)/.06)**2);WD=[(np.array([.1,6.9,0]),.78),(np.array([-.15,8.3,.1]),.34)]
    def well():
        clean();o=[tube('jet',JP,JR),ball('m',(0,-.6,0),1,4,(2.6,2.6,.95))];n=9
        def f(u,v):a=u*2*PI;w=(.5+.5*math.cos(2*PI*((u*n)%1)))**2;t=v**1.5*w;r=2.0+.5*v+.9*v*v+.35*t;return r*math.cos(a),-.4+1.3*v+1.3*t,r*math.sin(a)
        o.append(surf('c',f,n*16,30,.32));t=np.linspace(0,2*PI,65)
        for r,k in((3.9,.26),(4.8,.18)):o.append(tube('w',C(r*np.cos(t),0*t-.05,r*np.sin(t)),np.full(65,k)))
        return[fuse(o,.08,6)]+[ball('d',p,r,4) for p,r in WD]
    def well_bind(part,v):
        n=len(v);J=np.zeros((n,4),int);W=np.zeros((n,4));W[:,0]=1
        if part:J[:,0]=3+part;return J,W,floaty(*WD[part-1],v)
        r=np.hypot(v[:,0],v[:,2]);a=np.arctan2(v[:,2],v[:,0]);jet=(v[:,1]>.7)&(r<1.75-.12*v[:,1]);jet|=v[:,1]>2.7;y=v[:,1];c=~jet&(r<3.5)&(y>.35);g=ss(.7,1.6,y);h=ss(3.0,4.2,y);e=ss(.35,1.1,y)
        J[:]=[0,1,2,3];W=np.stack([np.where(jet,1-g,np.where(c,1-e,1)),np.where(jet,g*(1-h),0),np.where(jet,g*h,0),np.where(c,e,0)],1);return J,W,np.where(jet,r*np.sin(2*a+1.2*y)/2,r*np.sin(9*a)/9)
    def well_pose(ph,sink=0.):
        w=2*PI*ph;root=fall(sink);d=ss(0,.45,sink);k=1+.13*math.sin(w);L=root@at((0,.6,0),scl([1-.05*math.sin(w),k*(1-.85*d),1-.05*math.sin(w)]));U=L@at(JP[38],rot((math.cos(w),0,math.sin(w)),.06)@scl([1+.06*math.sin(w+1)]*3));cr=1+.06*math.sin(w+2.4)+.35*d;M=[root,L,U,root@scl([cr,1+.12*math.sin(w+2.4)-.5*d,cr])]
        for i,(p,r) in enumerate(WD):y=p[1]+[.55,.7][i]*math.sin(w+.5+i*.6);s=1+.07*math.sin(2*w+i);M.append(tr([p[0],max(.08,y*(1-ss(.05+.1*i,.4+.1*i,sink))),p[2]])@scl([1/s,s*(1-.85*ss(.35+.1*i,.5+.1*i,sink)),1/s])@tr(-p))
        return[m[:3] for m in M]
    TR=[[26000,9000,3200,900],[4600,2300,800,260],[1400,600,240,80]]+[[320,160,80,40]]*ND;WTR=[[8600,3000,1000,300],[640,320,160,60],[320,160,80,40]]
def save(n):
    if SAVE:bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.path.join(SAVE,n+'_'+LK+'.blend')))
P=core();h=pack(P,core_bind,TR);save('core');nb=len(core_pose(0,0));print('bones',nb)
H['core_s']=dict(h,nb=nb,F=F,D=60,b=add(bones([core_pose(1,f/F) for f in range(F)]+[core_pose(1-float(ss(.15,.85,f/59)),0,0,1) for f in range(60)])))
H['core_o']=dict(h,nb=nb,F=F,D=96,b=add(bones([core_pose(0,f/F) for f in range(F)]+[core_pose(0,0,f/95) for f in range(96)])))
P=well();h=pack(P,well_bind,WTR);save('well')
H['well']=dict(h,nb=len(well_pose(0)),F=F,D=48,b=add(bones([well_pose(f/F) for f in range(F)]+[well_pose(0,f/47) for f in range(48)])))
b=b''.join(chunks);open(OUT,'w').write('// ---------- the enemy core and its wells, look '+LK.upper()+', made by models/core/core_bc.py ----------\nCORE_SET.'+LK+'=['+json.dumps(H,separators=(',',':'))+',"'+base64.b64encode(b).decode()+'"];\n');print(len(b)//1024,'KB')
