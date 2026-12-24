# Ground plants of the six regions, four each (v2.21). Same rules as new_geo.py: one mesh, base pivot, under .6 m, h 0..1 (>1 may glow), part 0 body, 1 skin, 2 heart.
# Those named in TIDE lean towards +x: the game turns them the way the sea ran (js/16-grass.js).
import math,random
from mathutils import Vector as V
from new_geo import skirt,pol,PI,TAU
rnd=random.Random
def spots(rn,n,R,gap): # n places in a circle, not nearer to each other than gap
    P=[]
    for _ in range(900):
        a,q=rn.random()*TAU,R*math.sqrt(rn.random());p=pol(a,q)
        if all((p-o).length>gap for o in P):P.append(p)
        if len(P)==n:break
    return P
def arc(p0,p1,p2,n):return [p0*(1-t)**2+p1*2*t*(1-t)+p2*t*t for t in (i/(n-1) for i in range(n))]
def ball(b,c,r,sq=1.,n=6,m=4,h=(0,1),lo=-1.): # lo: where it starts, -1 = the south pole
    a0=math.asin(lo);A=[a0+(PI/2-a0)*i/m for i in range(m+1)]
    b.tube([c+V((0,0,math.sin(a)*r*sq)) for a in A],[max(1e-5,math.cos(a)*r) for a in A],[h[0]+(h[1]-h[0])*i/m for i in range(m+1)],n,close_tip=True)
def lathe(b,c,R,Z,H,n,wob=None,ax=None): # turned round an upright (or leaning) axis; open, both sides show
    ax=(ax or V((0,0,1))).normalized();u=ax.cross(V((.3,1,.1))).normalized();w=ax.cross(u);G=[[c+ax*z+(u*math.cos(k/n*TAU)+w*math.sin(k/n*TAU))*r*(wob(k,i) if wob else 1) for k in range(n+1)] for i,(r,z) in enumerate(zip(R,Z))]
    return b.sheet(G,[[h]*(n+1) for h in H])
def spike(b,p,d,l,r,h=(0,1),n=3):b.tube([p,p+d.normalized()*l],[r,0],h,n,close_tip=True)
# ---- 1 Parasol Reef ----
def sprout(b): # young parasols
    rn=rnd(3)
    for i,(p,L) in enumerate(zip(spots(rn,6,.095,.052),(.27,.20,.15,.22,.11,.08))):
        t=p*1.45+V((0,0,L));r=L*(.34+.10*rn.random());b.cur=0;b.tube(arc(p-V((0,0,.01)),p*1.1+V((0,0,L*.5)),t,4),[.0085,.006,.005,.006],[0,.3,.5,.6],4)
        b.cur=1;ax=V((rn.uniform(-.25,.25),rn.uniform(-.25,.25),1));lathe(b,t-V((0,0,.004)),[.001,r*.55,r,r*.90],[r*.40,r*.31,0,-r*.10],[1.05,.95,.7,.55],8,lambda k,q:1+.10*math.sin(k*2.4+i)*(q>1),ax)
def finger(b): # blunt sponge fingers
    rn=rnd(5)
    for i,p in enumerate(spots(rn,8,.085,.038)):
        L=rn.uniform(.08,.20);q=p*2.1+V((0,0,L));P=arc(p*.8-V((0,0,.012)),p*1.2+V((0,0,L*.6)),q,6);b.tube(P,[r*(.9+L) for r in (.017,.013,.0165,.0135,.0165,0)],[0,.25,.45,.65,.9,1.05],5,close_tip=True)
        if i<4:s=P[2];b.tube([s,s+pol(rn.random()*TAU,.03,.03),s+pol(i*1.7,.045,.065)],[.010,.012,0],[.4,.7,1.05],5,close_tip=True)
def fan(b): # sea fans: ribs in one plane, a web between them
    for az,H,o in ((.4,.29,V((0,0,0))),(1.5,.20,V((.03,.045,0))),(2.6,.16,V((-.05,.02,0)))):
        d=pol(az,1);n=9;e=lambda t,l:o+d*(math.sin(t)*l*H*.66)+V((0,0,math.cos(t)*l*H))+pol(az+PI/2,.018*math.sin(t*3)*l);b.cur=0;A=[-1.15+2.3*i/(n-1) for i in range(n)]
        for i,t in enumerate(A):k=1+.10*math.sin(i*5.1);b.tube([e(t*.3,0),e(t*.85,.5),e(t,k)],[.0062,.0036,0],[0,.5,1.05],3,close_tip=True)
        b.cur=1
        for l in (.42,.60,.78,.93):
            for i in range(n-1):
                a,c=A[i]*(.75+.27*l),A[i+1]*(.75+.27*l);w=.012;I=[b.vert(e(a,l-w),l),b.vert(e(c,l-w),l),b.vert(e(c,l+w),l),b.vert(e(a,l+w),l)];b.tri((I[0],I[1],I[2]),[(0,0),(1,0),(1,1)]);b.tri((I[0],I[2],I[3]),[(0,0),(1,1),(0,1)])
def polyp(b): # a crust of blisters
    rn=rnd(8)
    for i,p in enumerate(spots(rn,13,.125,.030)):r=rn.uniform(.014,.040)*(1.25-p.length*3);b.cur=1 if i%3 else 2;ball(b,p+V((0,0,r*.35)),r,1.05,6,3,(.1,1.05 if i%3 else .8),-.45)
# ---- 2 Giants' Rest ----
def ribs(b): # the ribs of something small
    n=7
    for i in range(n):
        t=-1+2*i/(n-1);h=.185*(1-.45*t*t);x=t*.19
        for s in (-1,1):
            if (i,s) in ((2,1),(5,-1)):h2=.45
            else:h2=1.
            P=arc(V((x,s*.012,-.012)),V((x+.01,s*h*1.05,h*.30)),V((x+.05,s*h*.10,h*1.12)),6);P=P[:3] if h2<1 else P;b.tube(P,[.0088,.0082,.0068,.005,.0032,0][:len(P)-1]+[0],[j/5 for j in range(len(P))],4,close_tip=True)
    b.tube([V((-.23+.46*i/11,.006*math.sin(i*1.3),.004+.005*(i%2))) for i in range(12)],[.013 if i%2 else .009 for i in range(11)]+[0],[.1]*12,5,close_tip=True)
def tooth(b): # tufts of teeth
    rn=rnd(6)
    for i,p in enumerate(spots(rn,13,.090,.026)):
        L=rn.uniform(.05,.19)*(1.2-p.length*4);v=pol(math.atan2(p.y,p.x)+rn.uniform(-.5,.5),1);b.tube(arc(p-V((0,0,.012)),p+v*L*.03+V((0,0,L*.62)),p+v*L*.42+V((0,0,L)),5),[r*(.55+L*3) for r in (.0145,.0125,.009,.005,0)],[0,.3,.6,.85,1.05],5,close_tip=True)
def cup(b): # shells grown as open cups
    rn=rnd(9);b.cur=1
    for i,p in enumerate(spots(rn,8,.115,.052)):
        r=rn.uniform(.024,.060);lathe(b,p-V((0,0,.012)),[r*.18,r*.62,r*.88,r],[0,r*.42,r*.85,r*1.35],[0,.4,.75,1.05],10,lambda k,q:1+(.10 if k%2 else -.04)*q/3,V((rn.uniform(-.5,.5),rn.uniform(-.5,.5),1)))
def marrow(b): # dark threads with pale knuckles
    rn=rnd(12)
    for i,p in enumerate(spots(rn,7,.060,.030)):
        L=rn.uniform(.16,.34);P=arc(p-V((0,0,.01)),p*1.2+V((0,0,L*.6)),p*2.7+V((0,0,L)),7);b.cur=0;b.tube(P[:-1]+[P[-1]],[.0042]*6+[.003],[j/6*.7 for j in range(7)],3)
        b.cur=2
        for j,r in ((3,.0085),(6,.0135)):ball(b,P[j],r,1.35,5,3,(.8,1.05))
# ---- 3 Glass Surf ----
def tide(b): # blades of glass, laid over by the last wave
    rn=rnd(2)
    for i,p in enumerate(spots(rn,13,.095,.024)):
        L=rn.uniform(.13,.31);e=rn.uniform(.6,1.0);a=rn.uniform(-.28,.28);w=pol(a+PI/2,1);P=[p+pol(a,L*e*t**1.7)+V((0,0,L*(t-.38*e*t**3)-.006)) for t in (0,.35,.7,1)];W=(.0085,.0095,.0065,.0006)
        G=[[q-w*s,q-pol(a,.38*s),q+w*s] for q,s in zip(P,W)];b.sheet(G,[[t]*3 for t in (0,.4,.75,1.1)])
def drop(b): # drops caught as they flew, still on their threads
    rn=rnd(4)
    for i,p in enumerate(spots(rn,8,.080,.034)):
        L=rn.uniform(.06,.25);q=p*1.4+V((L*.42,0,L));r=rn.uniform(.010,.019);b.cur=0;b.tube(arc(p-V((0,0,.01)),p+V((L*.05,0,L*.6)),q,5),[.0095,.0055,.0032,.0028,.004],[0,.3,.5,.65,.75],4);b.cur=2;ball(b,q+V((0,0,r*.5)),r,1.2,5,3,(.8,1.1))
def foam(b): # bubbles that burst and set
    rn=rnd(7);b.cur=1
    for i,p in enumerate(spots(rn,12,.125,.034)):
        r=rn.uniform(.018,.046);o=rn.uniform(.5,1.25);A=[-.5+(PI/2-o+.5)*j/4 for j in range(5)];lathe(b,p+V((0,0,r*.35)),[math.cos(a)*r for a in A],[math.sin(a)*r for a in A],[.1,.35,.6,.85,1.08],6,None,V((rn.uniform(-.35,.35),rn.uniform(-.35,.35),1)))
def crest(b): # little waves, curling over
    for x0,y0,W,H in ((.05,-.015,.150,.125),(-.075,.05,.105,.085),(-.085,-.075,.085,.065)):
        n,m=9,9;G=[];Hh=[]
        for i in range(n):
            u=i/(n-1);r=[];h=[]
            for j in range(m):
                v=-1+2*j/(m-1);e=max(0,1-v*v)**.55*(1+.10*math.sin(v*6+x0*40));X=Z=0
                for q in range(24):
                    s=(q+.5)/24*u;an=1.05+.75*min(1,s*2.4)-max(0,s-.40)*7.0;X+=math.cos(an)*u/24;Z+=math.sin(an)*u/24
                r.append(V((x0+(X*1.55-.12)*H*e-.05*v*v,y0+v*W,Z*1.9*H*e-.014)));h.append(u*1.1*(.35+.65*e))
            G.append(r);Hh.append(h)
        b.cur=1;b.sheet(G,Hh)
        b.cur=0;b.sheet([[V((x0-.12*H*e-.05*v*v-.075*H/.12*q*e,y0+v*W*(1+.1*q),(1-q)**2*.030*e-.014)) for v,e in ((-1+2*j/6,max(0,1-(-1+2*j/6)**2)**.55) for j in range(7))] for q in (0,.5,1)],[[.05]*7]*3)
# ---- 4 Brine Stairs ----
def rose(b): # roses of salt plates
    rn=rnd(5);b.cur=1
    for (n,r,z,up) in ((7,.125,.004,.42),(6,.098,.016,.95),(4,.062,.030,1.7)):
        for i in range(n):
            a=i/n*TAU+z*40+rn.uniform(-.12,.12);d=pol(a,1);w=pol(a+PI/2,1);G=[];H=[]
            for t in (0,.35,.72,1):s=r*.50*(.35+1.1*t*(1-.62*t**3));q=d*(r*t*(1-.10*up*t))+V((0,0,z+r*up*t**1.25*.62));G.append([q-w*s+V((0,0,.10*s)),q-V((0,0,.12*s)),q+w*s+V((0,0,.10*s))]);H.append([t*1.05]*3)
            b.sheet(G,H,False)
def cube(b): # cubes with stepped hollows, as salt grows
    rn=rnd(3)
    for i,p in enumerate(spots(rn,9,.120,.046)):
        s=rn.uniform(.014,.040);a=rn.random()*TAU;ax=V((rn.uniform(-.4,.4),rn.uniform(-.4,.4),1)).normalized();u=ax.cross(pol(a,1)).normalized();w=ax.cross(u);c=p+V((0,0,s*.45));b.cur=1 if i%4 else 2
        L=[(1,-1,0),(1,1,.8),(.70,1,1.),(.66,.62,.35)]+([(.40,.62,.5),(.05,.35,.2)] if s>.022 else [(.05,.6,.3)]);R=[]
        for q,z,h in L:R.append([b.vert(c+ax*z*s+(u*x+w*y)*q*s,h) for x,y in ((-1,-1),(1,-1),(1,1),(-1,1))])
        for j in range(len(R)-1):
            for k in range(4):e=(k+1)%4;b.tri((R[j][k],R[j][e],R[j+1][e]),[(0,0),(1,0),(1,1)],False);b.tri((R[j][k],R[j+1][e],R[j+1][k]),[(0,0),(1,1),(0,1)],False)
def brine(b): # strings of swollen beads
    rn=rnd(10)
    for i,p in enumerate(spots(rn,7,.075,.040)):
        L=rn.uniform(.08,.19);n=9;P=arc(p-V((0,0,.012)),p*1.3+V((0,0,L*.7)),p*2.4+V((0,0,L)),n);b.tube(P,[(.0145 if j%2 else .0075)*(1.1-.35*j/n) for j in range(n-1)]+[0],[j/(n-1)*1.06 for j in range(n)],5,close_tip=True,vlen=4)
def hair(b): # fine fibres of salt, falling over
    rn=rnd(11)
    for i in range(30):
        a=i*2.4;p=pol(a,.050*math.sqrt((i+.5)/30));L=rn.uniform(.10,.22);d=pol(a+rn.uniform(-.3,.3),1);w=pol(a+PI/2,1);q=.35+.75*p.length/.05;P=[p+d*(L*q*t*t*.75)+V((0,0,L*(1.5*t-.95*q*t*t)-.004)) for t in (0,.35,.7,1)]
        G=[[k-w*s,k+w*s] for k,s in zip(P,(.0030,.0026,.0018,.0005))];b.sheet(G,[[t]*2 for t in (0,.4,.75,1.08)])
# ---- 5 Lodestone Thicket ----
def filing(b): # iron filings, standing the way the field runs
    rn=rnd(1);N=54
    for i in range(N):q=math.sqrt((i+.5)/N);a=i*2.4;p=pol(a,q*.115);spike(b,p-V((0,0,.008)),V((math.cos(a)*q*q*1.15,math.sin(a)*q*q*1.15,1.12-.75*q))+pol(rn.random()*TAU,.10),rn.uniform(.08,.17)*(1.25-.55*q),.0052,(0,1.05))
def spiky(b): # buttons of standing spikes
    rn=rnd(6)
    for p,r in zip(spots(rn,3,.090,.105),(.052,.036,.028)):
        c=p+V((0,0,r*.10));ball(b,c,r*.72,.9,7,3,(0,.4),-.2);n=26 if r>.05 else 15
        for j in range(n):z=1-(j+.5)/n*1.02;f=j*2.4;v=V((math.sqrt(max(0,1-z*z))*math.cos(f),math.sqrt(max(0,1-z*z))*math.sin(f),z));spike(b,c+v*r*.55,v,r*(1.0+.25*z),r*.20,(.4,1.06),4)
def hover(b): # beads that hang over their stalks; the only plants that may, as everything here
    rn=rnd(4)
    for i,p in enumerate(spots(rn,6,.105,.055)):
        L=rn.uniform(.05,.13);b.cur=0;b.tube([p-V((0,0,.012)),p+V((0,0,L*.45)),p+V((0,0,L))],[.0165,.0065,0],[0,.4,.8],5,close_tip=True);z=L;b.cur=1
        for j in range(3 if i%3 else 4):r=.0185*.76**j*(.85+.3*rn.random());z+=r*2.2+.010;ball(b,p+V((0,0,z)),r,1.12,5,3,(.8,1.05))
def fern(b): # rust ferns, rolled up at the tip
    rn=rnd(7)
    for i in range(6):
        a=i*TAU/6+rn.uniform(-.25,.25);v=pol(a,1);w=pol(a+PI/2,1);L=rn.uniform(.17,.30);n=9;P=[];an=1.4;x=y=0
        for j in range(n):P.append(v*(x+.012)+V((0,0,y-.006)));s=L/(n-1);an-=(1.0+7.5*(j/(n-1))**4)/(n-1)*1.0;x+=math.cos(an)*s;y+=math.sin(an)*s
        b.cur=0;b.tube(P,[.0045*(1-.7*j/(n-1)) for j in range(n)],[j/(n-1) for j in range(n)],3);b.cur=1
        for j in range(1,n-1):
            for s in (-1,1):q=P[j];l=L*.27*math.sin(PI*(j/(n-1))**.75)+.006;f=(P[j+1]-P[j]);I=[b.vert(q-f*.30,j/n),b.vert(q+f*.42,j/n),b.vert(q+w*s*l+f*.7+V((0,0,.18*l)),j/n+.25)];b.tri(tuple(I),[(0,0),(1,0),(.5,1)])
# ---- 6 Ember Columns ----
def plume(b): # feathers of ash
    rn=rnd(5)
    for i,p in enumerate(spots(rn,6,.060,.035)):
        a=math.atan2(p.y,p.x);v=pol(a,1);L=rn.uniform(.15,.31);P=arc(p-V((0,0,.01)),p+v*L*.05+V((0,0,L*.7)),p+v*L*.55+V((0,0,L)),7);b.cur=0;b.tube(P,[.0045,.0042,.0038,.0033,.0026,.0018,0],[j/6*.7 for j in range(7)],3,close_tip=True);b.cur=1
        for j in range(1,7):
            for k in range(4):f=k*PI/2+j*.8;q=P[j];t=(P[j]-P[j-1]).normalized();o=pol(f,1);l=L*.24*math.sin(PI*(j+.6)/7.6)+.008;e=t.cross(o)*.0075;I=[b.vert(q-e-t*.012,.4+j*.08),b.vert(q+e-t*.012,.4+j*.08),b.vert(q+(o+t*.9)*l,1.04)];b.tri(tuple(I),[(0,0),(1,0),(.5,1)])
def hexa(b): # six-sided buttons on something still hot
    rn=rnd(2);R=.030
    b.cur=2;c=b.vert(V((0,0,.020)),1.05);I=[b.vert(pol(k/9*TAU,.098,.001),.8) for k in range(9)]
    for k in range(9):b.tri((I[k],I[(k+1)%9],c),[(k/9,1),((k+1)/9,1),(k/9,0)])
    b.cur=0
    for i in range(-2,3):
        for j in range(-2,3):
            x=(i+(j%2)*.5)*R*2.02+rn.uniform(-.003,.003);y=j*R*1.76+rn.uniform(-.003,.003);d=math.hypot(x,y)
            if d>.125 or (i,j) in ((0,1),(-1,-1)):continue
            h=rn.uniform(.020,.085)*(1.2-d*5);b.cur=0;c=V((x,y,0));r=R*rn.uniform(.86,1.);b.tube([c-V((0,0,.02)),c+V((0,0,h)),c+V((0,0,h+.004)),c+V((0,0,h+.003))],[r,r,r*.86,0],[0,.8,1.,.85],6,flat=True,close_tip=True,phase=PI/6)
def pod(b): # pods that split open over a coal
    rn=rnd(9)
    for i,p in enumerate(spots(rn,5,.100,.068)):
        r=rn.uniform(.023,.042);h=r*rn.uniform(.75,1.9);c=p+V((0,0,h));b.cur=0;b.tube([p-V((0,0,.012)),c-V((0,0,r*.8))],[.012,.010],[0,.3],5);b.cur=2;ball(b,c,r*.80,1.12,6,4,(1.,1.1));b.cur=1
        for k in range(4):
            f=k*TAU/4+i;G=[];H=[]
            for u in (0,.3,.6,.85,1.):t=PI-u*PI*.90;w=.74*math.sin(min(PI,(u*.93+.05)*PI))**.6;rr=r*(1+.20*u);G.append([c+pol(f+w*s,math.sin(t)*rr,math.cos(t)*rr*1.15) for s in (-1,0,1)]);H.append([u*.9]*3)
            b.sheet(G,H)
def char(b): # burnt sheets, curled up
    rn=rnd(13);b.cur=1
    for i,p in enumerate(spots(rn,8,.100,.040)):
        a=rn.random()*TAU;v=pol(a,1);w=pol(a+PI/2,1);L=rn.uniform(.08,.19);W=L*rn.uniform(.28,.42);k=rn.uniform(2.6,4.6);x=y=0;an=1.5;G=[];H=[]
        for j in range(8):
            t=j/7;q=p+v*x+V((0,0,y-.012));s=W*(1-.45*t)*(1+.16*math.sin(j*2.1+i));G.append([q-w*s+V((0,0,.012*math.sin(j*1.7))),q+v*.10*W,q+w*s*(.9+.2*math.sin(j*1.3+i))]);H.append([t*1.04]*3);an-=k*t/7*1.6;x+=math.cos(an)*L/7*1.25;y+=math.sin(an)*L/7*1.25
        b.sheet(G,H,True)
FEET=dict(sprout=(.075,.150,9,.014),finger=(.070,.150,9,.020),fan=(.045,.125,8,.018),polyp=(.110,.185,11,.012),ribs=(.060,.150,8,.010),tooth=(.080,.160,10,.022),cup=(.095,.170,10,.012),marrow=(.055,.130,8,.020),tide=(.085,.160,9,.012),drop=(.070,.150,9,.014),foam=(.110,.185,11,.008),crest=None,
 rose=(.050,.130,8,.012),cube=(.110,.185,11,.012),brine=(.065,.140,9,.016),hair=(.052,.125,8,.018),filing=(.110,.185,11,.016),spiky=(.100,.175,10,.010),hover=(.095,.170,10,.012),fern=(.040,.120,8,.018),plume=(.055,.130,8,.020),hexa=(.120,.190,12,.004),pod=(.095,.170,10,.014),char=(.095,.170,10,.014))
def feet(k,b):
    if FEET[k]:r0,r1,n,t=FEET[k];skirt(b,0,0,r0,r1,n,t,len(k)+r0*100//1)
REG=[[sprout,finger,fan,polyp],[ribs,tooth,cup,marrow],[tide,drop,foam,crest],[rose,cube,brine,hair],[filing,spiky,hover,fern],[plume,hexa,pod,char]]
KINDS={f.__name__:f for l in REG for f in l}
