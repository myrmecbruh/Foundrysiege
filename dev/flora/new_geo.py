# Twelve new ground plants, three families of four. Same rules as flora_geo.py (one mesh, base pivot, h 0..1, >1 may glow).
# Extra per-vertex value 'part': 0 frame/body, 1 skin/inside, 2 heart.
import math,random
from mathutils import Vector as V
from flora_geo import B as B0
PI=math.pi;TAU=2*PI
class B(B0):
    def __init__(s): super().__init__();s.part=[];s.cur=0
    def vert(s,p,h): s.part.append(s.cur);return super().vert(p,h)
    def sheet(s,G,H,smooth=True): # grid of points G[i][j], heights H[i][j]
        n,m=len(G),len(G[0]);I=[[s.vert(G[i][j],H[i][j]) for j in range(m)] for i in range(n)]
        for i in range(n-1):
            for j in range(m-1):
                a,b,c,d=I[i][j],I[i+1][j],I[i+1][j+1],I[i][j+1];u=lambda q:q/(n-1);w=lambda q:q/(m-1)
                s.tri((a,b,c),[(u(i),w(j)),(u(i+1),w(j)),(u(i+1),w(j+1))],smooth);s.tri((a,c,d),[(u(i),w(j)),(u(i+1),w(j+1)),(u(i),w(j+1))],smooth)
        return I
    def mesh(s,name):
        used=sorted({i for f in s.f for i in f});new={o:i for i,o in enumerate(used)};s.v=[s.v[i] for i in used];s.h=[s.h[i] for i in used];s.part=[s.part[i] for i in used];s.f=[tuple(new[i] for i in f) for f in s.f]
        m=super().mesh(name);a=m.attributes.new('part','FLOAT','POINT')
        for i,x in enumerate(s.part): a.data[i].value=x
        return m
def skirt(b,x,y,r0,r1,n=12,top=.026,seed=1,ring=False):
    # root crust: hugs the foot, runs out in uneven toes and dives under the soil, so there is no edge to see
    top*=1.3;rn=random.Random(seed*31+n);c=V((x,y,0));b.cur=0;S=[];a0=rn.random()*TAU
    for r,z,wob in ((r0*.80,top,.05 if ring else 0),(r0+(r1-r0)*.34,top*.36,.10),(r1,-.016,.12)):
        S.append([b.vert(c+pol(a0+k/n*TAU,r*(1+rn.uniform(-wob,wob))*((1.16 if k%2 else .74) if r==r1 else (1.07 if k%2 else .95)),z*(1.25 if k%2 and z>0 else 1)),0) for k in range(n)])
    if not ring: # closed mound: the plant grows up through it, no gap round the foot
        p=b.vert(c+V((0,0,top)),0)
        for k in range(n): b.tri((S[1][k],S[1][(k+1)%n],p),[(k/n,.5),((k+1)/n,.5),(k/n,0)])
    for i in range(0 if ring else 1,2):
        for k in range(n):
            j=(k+1)%n;q=[(k/n,i/2),((k+1)/n,i/2),((k+1)/n,(i+1)/2),(k/n,(i+1)/2)];A,B_,C,D=S[i][k],S[i][j],S[i+1][j],S[i+1][k]
            b.tri((D,C,B_),[q[3],q[2],q[1]]);b.tri((D,B_,A),[q[3],q[1],q[0]])
pol=lambda a,r,z=0:V((math.cos(a)*r,math.sin(a)*r,z))
# ---- family 1, STRETCHED: skins, strings and hoops under tension ----
def tent(b): # skin pulled tight between leaning spars
    A=[.2,1.75,3.2,4.9];L=[.34,.25,.30,.22];pt=lambda k,t:pol(A[k%4]+.35*t,.035+.105*t**1.7+.012*math.sin(t*PI),L[k%4]*t)
    for k in range(4): b.tube([pt(k,i/4*1.0) for i in range(5)],[.0085*(1-.75*i/4) for i in range(5)],[i/4 for i in range(5)],4,close_tip=True)
    b.cur=1
    for k in range(4):
        G=[];H=[]
        for i in range(5):
            u=i/4;r=[];h=[]
            for j in range(4):
                t=.06+.86*j/3;p=pt(k,t).lerp(pt(k+1,t),u);s=math.sin(u*PI);p.x*=1-.42*s;p.y*=1-.42*s;p.z*=1-.30*s*j/3;r.append(p);h.append(t)
            G.append(r);H.append(h)
        b.sheet(G,H)
def scroll(b): # one sheet rolled up on itself, wider with every turn, lip folding out
    b.cur=1
    for (cx,cy,S,N,tn,sg) in ((0,0,1,22,2.1,1),(.115,.05,.5,11,1.5,-1)):
        G=[];H=[]
        for i in range(N+1):
            t=i/N;a=sg*t*tn*TAU;r=S*(.012+.062*t**1.2);z=S*(.13+.20*math.sin(min(1,t*1.15)*PI*.62));row=[];h=[]
            for j in range(4):
                q=j/3;rr=r*(.62+.38*q)+S*.052*max(0,q-.6)**1.3*4*(.4+t);row.append(V((cx,cy,0))+pol(a,rr,z*q-S*.02*(q>.9)*t));h.append(q)
            G.append(row);H.append(h)
        b.sheet(G,H)
def harp(b): # bowed spars strung with threads
    for az,L,off,N,sd,st in ((.35,.36,(0,0),10,5,8),(2.7,.22,(-.03,.05),7,4,5)):
        d=pol(az,1);o=V((off[0],off[1],0));P=[]
        for i in range(N+1): t=i/N;an=t*2.35;P.append(o+d*(L*.52*(1-math.cos(an))*.72-.03)+V((0,0,L*.98*math.sin(min(an,PI)*.72))))
        b.cur=0;b.tube(P,[.0125*(1-.72*i/N)+.003*(i==0) for i in range(N+1)],[i/N for i in range(N+1)],sd,close_tip=True)
        b.cur=1;w=pol(az+PI/2,.0016)
        for k in range(st):
            t=(k+1.2)/(st+.6);f=t*N*.93+.35;i=min(int(f),N-1);p=P[i].lerp(P[i+1],f-i);g=o+d*(.012+L*.50*(k+.6)/st)+V((0,0,-.004))
            i=[b.vert(g-w*1.6,.1),b.vert(g+w*1.6,.1),b.vert(p+w,1.05),b.vert(p-w,1.05)];b.tri((i[0],i[1],i[2]),[(0,0),(1,0),(1,1)]);b.tri((i[0],i[2],i[3]),[(0,0),(1,1),(0,1)])
def hoops(b): # strings of beads arching out of the soil and back in
    for az,W,H_,off,n in ((.25,.115,.27,(0,0),10),(1.75,.075,.15,(.02,.055),7)):
        d=pol(az,1);o=V((off[0],off[1],0));P=[];R=[];Hs=[];M=2*n
        for i in range(M+1):
            t=i/M;a=t*PI;P.append(o-d*W*math.cos(a)*(1+.10*math.sin(a*2))+V((0,0,H_*max(0,math.sin(a))**.8-.010))+pol(az+PI/2,.03*math.sin(a*2)))
            big=.0115+.0125*math.sin(a);R.append(big*(1.25 if i%2 else .42));Hs.append(math.sin(a)*(1.1 if i%2 else .8))
        b.tube(P,R,Hs,5,vlen=n)
        for q in (P[0],P[-1]): skirt(b,q.x,q.y,.017 if n>8 else .014,.050 if n>8 else .038,4,.022,int(q.x*999))
# ---- family 2, GROWN BY RULE: plates, pleats, lattices and cells ----
def plates(b): # thin plates stacked in a slow spiral
    rn=random.Random(3)
    for cx,cy,n,S,sd in ((0,0,9,1,9),(.10,-.035,5,.6,7)):
        c=V((cx,cy,0));top=[]
        for k in range(n):
            t=k/(n-1);z=S*(.022+.285*t);R=S*(.026+.074*math.sin((.10+.72*t)*PI)**1.5+.012*math.sin(k*2.1));o=c+pol(k*1.05,S*(.008+.022*t),z);b.cur=0;an=k*.35;tilt=pol(k*1.05,.20)
            rim=[]
            for i in range(sd):
                q=pol(an+i/sd*TAU,R*(1+.10*math.sin(i*2.7+k)));q.z=q.x*tilt.x+q.y*tilt.y;rim.append(b.vert(o+q,t))
            b.cur=1;u=b.vert(o+V((0,0,S*.008)),t);l=b.vert(o-V((0,0,S*.016)),t);top.append(o)
            for i in range(sd): j=(i+1)%sd;b.tri((rim[i],rim[j],u),[(i/sd,1),((i+1)/sd,1),((i+.5)/sd,0)],False);b.tri((rim[j],rim[i],l),[((i+1)/sd,1),(i/sd,1),((i+.5)/sd,0)],False)
        b.cur=0;K=top[::2] if n>5 else top[::2];b.tube([c]+K[1:],[S*.024]+[S*.011]*(len(K)-1),[0]+[(i+1)/len(K) for i in range(len(K)-1)],4)
def bellows(b): # a pleated tube that twists as it rises, like folded paper
    for (cx,cy,S,n,ln,az) in ((0,0,1,11,.22,.5),(.085,.035,.62,7,.18,2.3),(-.055,.075,.42,5,.15,4)):
        rings=[];sd=6;d=pol(az,1)
        for i in range(n+1):
            t=i/n;z=S*.32*t;R=S*(.052-.050*t+.046*t**3)*(1.24 if i%2 else .74);c=V((cx,cy,0))+d*S*ln*t*t*.6;b.cur=0 if i%2 else 1
            rings.append([b.vert(c+pol(k/sd*TAU+i*.42,R,z),t) for k in range(sd)])
        for i in range(n):
            for k in range(sd):
                k2=(k+1)%sd;a,b_,c,e=rings[i][k],rings[i][k2],rings[i+1][k2],rings[i+1][k];b.tri((a,b_,e),[(k/sd,i/n),((k+1)/sd,i/n),(k/sd,(i+1)/n)],False);b.tri((b_,c,e),[((k+1)/sd,i/n),((k+1)/sd,(i+1)/n),(k/sd,(i+1)/n)],False)
        b.cur=2;q=b.vert(V((cx,cy,S*.27))+d*S*ln*.45,1.25)
        for k in range(sd): b.tri((rings[-1][k],rings[-1][(k+1)%sd],q),[(k/sd,1),((k+1)/sd,1),((k+.5)/sd,1)],False)
def cage(b): # an open lattice shell around a seed
    g=(1+5**.5)/2;rn=random.Random(8);vs=[V(p).normalized() for p in ((-1,g,0),(1,g,0),(-1,-g,0),(1,-g,0),(0,-1,g),(0,1,g),(0,-1,-g),(0,1,-g),(g,0,-1),(g,0,1),(-g,0,-1),(-g,0,1))]
    E=[(i,j) for i in range(12) for j in range(i) if (vs[i]-vs[j]).length<1.1];C=V((0,0,.125));P=[C+V((v.x*.115*(1+rn.uniform(-.26,.24)),v.y*.115*(1+rn.uniform(-.26,.24)),v.z*.125*(1+rn.uniform(-.12,.30)))) for v in vs]
    H=lambda p:max(0,min(1,p.z/.26))
    for i,j in E:
        m=(P[i]+P[j])/2;m=C+(m-C)*rn.uniform(1.06,1.24);b.tube([P[i],m,P[j]],[.0125,.0040,.0125],[H(P[i]),H(m),H(P[j])],3)
    b.cur=2;R=.040;top,bot=b.vert(C+V((0,0,R*1.35)),1.2),b.vert(C-V((0,0,R*1.35)),1.2);r=[b.vert(C+pol(k/6*TAU,R),1.2) for k in range(6)]
    for k in range(6): k2=(k+1)%6;b.tri((r[k],r[k2],top),[(k/6,.5),((k+1)/6,.5),(k/6,1)]);b.tri((r[k2],r[k],bot),[((k+1)/6,.5),(k/6,.5),(k/6,0)])
    b.cur=0;b.tube([V((0,0,-.004)),C-V((0,0,R*.9))],[.016,.009],[0,.4],4)
    for q in sorted(P,key=lambda p:-p.z)[:2]: b.tube([q,C+V((0,0,R*.5))],[.006,.004],[1,.8],3)
def cells(b): # hollow six-sided pillars packed like honeycomb, every one a different height
    rn=random.Random(21);s=.0305
    for q,r in ((0,0),(1,0),(0,1),(-1,1),(-1,0),(0,-1),(1,-1),(2,-1),(-2,1),(1,1)):
        x=s*3**.5*(q+r/2);y=s*1.5*r;dist=math.hypot(x,y);h=max(.05,.30-1.9*dist+rn.uniform(-.045,.05));R=s*.97;ln=V((x,y,0))*.35;c=V((x,y,0))
        ring=lambda z,R_,hh:[b.vert(c+ln*(z/.3)+pol(k/6*TAU+PI/6,R_,z),hh) for k in range(6)]
        b.cur=0;A=ring(-.004,R*.94,0);T=ring(h,R*1.04,h/.33);b.cur=1;I=ring(h-.003,R*.74,h/.33);b.cur=2;f=b.vert(c+ln*(h/.3)+V((0,0,h-.055*min(1,h/.1))),1.2)
        for k in range(6):
            j=(k+1)%6;u0,u1=k/6,(k+1)/6;b.tri((A[k],A[j],T[j]),[(u0,0),(u1,0),(u1,h*4)],False);b.tri((A[k],T[j],T[k]),[(u0,0),(u1,h*4),(u0,h*4)],False)
            b.tri((T[k],T[j],I[j]),[(u0,1),(u1,1),(u1,.9)],False);b.tri((T[k],I[j],I[k]),[(u0,1),(u1,.9),(u0,.9)],False);b.tri((I[k],I[j],f),[(u0,.9),(u1,.9),(u0,0)],False)
# ---- family 3, SOFT AND WRONG: drips, knots, hands and folds ----
def updrip(b): # a puddle that drips upward: thin necks, heavy drops on top, all still joined
    rn=random.Random(2);c=b.vert(V((0,0,.020)),0);R1=[b.vert(pol(k/9*TAU,.062*(1+.12*math.sin(k*2.3)),.012),0) for k in range(9)];R2=[b.vert(pol(k/9*TAU,.105*(1+.20*math.sin(k*2.3+.5)),-.004),0) for k in range(9)]
    for k in range(9):
        j=(k+1)%9;b.tri((R1[k],R1[j],c),[(k/9,.1),((k+1)/9,.1),(k/9,0)]);b.tri((R2[k],R2[j],R1[j]),[(k/9,.2),((k+1)/9,.2),((k+1)/9,.1)]);b.tri((R2[k],R1[j],R1[k]),[(k/9,.2),((k+1)/9,.1),(k/9,.1)])
    for k,(L,r) in enumerate(((.33,.0),(.24,.048),(.19,.052),(.27,.040),(.12,.066))):
        a=k*1.9+.4;S=.75+L*.9;o=pol(a,r);d=pol(a+.5,1);T=(0,.10,.32,.62,.76,.88,.97,1);pr=(.026,.0105,.0050,.0055,.0165,.0235,.0140,0)
        b.tube([o+d*L*.16*t*t+V((0,0,L*t+.004)) for t in T],[x*S for x in pr],[t if t<.7 else 1+.2*(t-.7)/.3 for t in T],5,close_tip=True)
def knot(b): # one endless root tied in a knot, three loops dipping into the soil
    N=40;P=[];H=[]
    for i in range(N+1):
        t=i/N*TAU+PI/3;x=math.sin(t)+2*math.sin(2*t);y=math.cos(t)-2*math.cos(2*t);z=-math.sin(3*t);P.append(V((x*.046,z*.040,y*.050)))
    m=min(p.z for p in P);k0=min(range(N),key=lambda i:P[i].z);P=[P[(k0+i)%N] for i in range(N)];P.append(P[0].copy())
    P=[V((p.x,p.y,p.z-m-.034)) for p in P];b.tube(P,[.0165+.0050*math.sin(i/N*TAU*3+1) for i in range(N+1)],[max(0,min(1,p.z/.27)) for p in P],4,vlen=6)
def hand(b): # a ring of fingers curling in over a warm pit
    n=8
    for k in range(n):
        a=k/n*TAU+.12*math.sin(k*3);L=1+.20*math.sin(k*2.6);P=[];
        for i in range(6):
            t=i/5;an=t*2.75;P.append(pol(a+.32*t,.060+.050*math.sin(an)-.066*t**2.2,L*(.205*math.sin(min(t*1.15,1)*PI*.60)-.055*max(0,t-.72)/.28)-.004))
        b.tube(P,[.0185*(1-.80*(i/5)**1.3)*(1.14 if i%2 else .92) for i in range(6)],[i/5 for i in range(6)],4,close_tip=True)
    b.cur=2;c=b.vert(V((0,0,.004)),1.2);r=[b.vert(pol(k/9*TAU,.050,.026),1.05) for k in range(9)];b.cur=0;e=[b.vert(pol(k/9*TAU,.088,-.004),0) for k in range(9)]
    for k in range(9): j=(k+1)%9;b.tri((r[k],r[j],c),[(k/9,.5),((k+1)/9,.5),(k/9,0)]);b.tri((e[k],e[j],r[j]),[(k/9,1),((k+1)/9,1),((k+1)/9,.5)]);b.tri((e[k],r[j],r[k]),[(k/9,1),((k+1)/9,.5),(k/9,.5)])
def maze(b): # fat cushions with folded edges, their skin one long maze
    for cx,cy,S,sd,sq in ((0,0,1,14,1.0),(.105,.045,.62,10,1.2),(-.05,.105,.48,9,1.0)):
        P=[(-.004,.55),(.030,.98),(.075,1.10),(.118,.86),(.146,.45)];rings=[]
        for i,(z,r) in enumerate(P): rings.append([b.vert(V((cx,cy,0))+pol(k/sd*TAU,S*.088*r*(1+(.13 if k%2 else -.10)*(1-i*.21)),S*z*sq),i/4) for k in range(sd)])
        c=b.vert(V((cx,cy,S*.140*sq)),1.0)
        for i in range(4):
            for k in range(sd): j=(k+1)%sd;b.tri((rings[i][k],rings[i][j],rings[i+1][j]),[(k/sd,i/4),((k+1)/sd,i/4),((k+1)/sd,(i+1)/4)]);b.tri((rings[i][k],rings[i+1][j],rings[i+1][k]),[(k/sd,i/4),((k+1)/sd,(i+1)/4),(k/sd,(i+1)/4)])
        for k in range(sd): b.tri((rings[4][k],rings[4][(k+1)%sd],c),[(k/sd,1),((k+1)/sd,1),(k/sd,1)])
FAM=dict(stretched=[tent,scroll,harp,hoops],ruled=[plates,bellows,cage,cells],soft=[updrip,knot,hand,maze])
def feet(k,b):
    if k=='tent': skirt(b,0,0,.046,.115)
    if k=='scroll': skirt(b,0,0,.052,.120);skirt(b,.115,.05,.027,.062,8,.018,2)
    if k=='harp': skirt(b,pol(.35,-.03).x,pol(.35,-.03).y,.017,.070,8);skirt(b,-.03+pol(2.7,-.03).x,.05+pol(2.7,-.03).y,.014,.052,7,.02,3)
    if k=='plates': skirt(b,.008,0,.028,.100);skirt(b,.10,-.035,.018,.058,7,.018,2)
    if k=='bellows': skirt(b,0,0,.052,.118);skirt(b,.085,.035,.033,.075,7,.018,2);skirt(b,-.055,.075,.023,.056,7,.015,3)
    if k=='cage': skirt(b,0,0,.080,.150,9,.020)
    if k=='cells': skirt(b,.005,.005,.088,.165,12,.030)
    if k=='updrip': skirt(b,0,0,.080,.165,12,.015)
    if k=='hand': skirt(b,0,0,.0625,.150,12,.026,1,True)
    if k=='maze': skirt(b,0,0,.080,.145,12,.026,1,True);skirt(b,.105,.045,.050,.095,8,.020,2);skirt(b,-.05,.105,.038,.078,8,.016,3)
    if k=='knot':
        G=[]
        for v,h in list(zip(b.v,b.h)):
            if v[2]<.004:
                for g in G:
                    if math.hypot(v[0]-g[0]/g[2],v[1]-g[1]/g[2])<.05: g[0]+=v[0];g[1]+=v[1];g[2]+=1;break
                else: G.append([v[0],v[1],1])
        for i,g in enumerate(G[:4]): skirt(b,g[0]/g[2],g[1]/g[2],.024,.066,6,.026,i+1)
def build():
    out={}
    for L in FAM.values():
        for f in L: b=B();f(b);feet(f.__name__,b);out[f.__name__]=b.mesh('new_'+f.__name__)
    return out
