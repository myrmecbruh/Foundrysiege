"""The mothership the Hammer comes from: a 4 km barrel with an open mouth, armoured in huge overlapping plates. 1 unit = 100 m, x = towards the mouth, z up.
python3 mothership.py pack <js file> [blend]      the game's data (positions, normals, baked sky occlusion, material, indices)
python3 mothership.py look <picture prefix>       pictures to judge the shape"""
import bpy,sys,os,math,random,json,base64
import numpy as np
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
pi=math.pi;R_=random.Random(5);A=sys.argv[1:]
PX=[0,3,9,18,27,35,40];PR=[2.7,3.6,4.35,4.75,4.72,4.4,4.1]
def rad(x):
    i=max(0,min(len(PX)-2,sum(p<=x for p in PX)-1));t=(x-PX[i])/(PX[i+1]-PX[i]);g=lambda j:(PR[min(len(PR)-1,j+1)]-PR[max(0,j-1)])/(PX[min(len(PX)-1,j+1)]-PX[max(0,j-1)])*(PX[i+1]-PX[i]);h=t*t*(3-2*t)
    return PR[i]*(1-h)+PR[i+1]*h+(t**3-2*t*t+t)*g(i)+(t**3-t*t)*g(i+1)
def sec(a,k=1.):  # cross-section: broad shoulders, a flatter belly; a = 0 is up. k = 1 the full shape, 0 = round
    y,z=math.sin(a),math.cos(a);n=2.5;q=(abs(y)**n+abs(z)**n)**(-1/n);q=1+(q-1)*k;return y*q*(1+.16*k),z*q*(1-.10*k*(z<0))
def P(x,a,h=0,r=None,k=1.):y,z=sec(a,k);r=(rad(x) if r is None else r)+h;return(x,y*r,z*r)
VS=[];FS=[];MT=[];GR=[]
GI=[];PC=[0]
def add(vs,fs,m):
    PC[0]+=1;GI.extend([PC[0]-1]*(len(FS)-len(GI)));GI.extend([PC[0]]*len(fs))
    o=len(VS);VS.extend(vs);FS.extend([tuple(i+o for i in f) for f in fs]);MT.extend([m]*len(fs) if isinstance(m,int) else m)
def grid(rows,m,close=False,flip=False): # rows of points -> quads
    n=len(rows[0]);f=[]
    for i in range(len(rows)-1):
        for j in range(n if close else n-1):
            q=(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j);f.append(q[::-1] if flip else q)
    add([p for r in rows for p in r],f,m if isinstance(m,int) else [m[i] for i in range(len(rows)-1) for _ in range(n if close else n-1)])
def lathe(prof,m,n=72,k=1.,flip=False): # prof: (x, radius); radius follows the hull's section by k
    grid([[P(x,2*pi*j/n,0,r,k) for j in range(n)] for x,r in prof],m,True,flip)
def plate(x0,x1,a0,a1,h0,h1,th,nx=3,na=3,cut=.09):
    """one curved slab: bevelled edge, a raised rim along it, a field a step lower. h0/h1: height at its back and front end"""
    ra=rad((x0+x1)/2);ex,ea=lambda d:d/(x1-x0),lambda d:d/ra/(a1-a0)
    def ring(d,h): # points round the plate d inside its edge at height h
        u0,v0=ex(d),ea(d);U=[u0+(1-2*u0)*i/nx for i in range(nx+1)];W=[v0+(1-2*v0)*i/na for i in range(na+1)]
        L=[(U[i],W[0]) for i in range(nx)]+[(U[nx],W[i]) for i in range(na)]+[(U[nx-i],W[na]) for i in range(nx)]+[(U[0],W[na-i]) for i in range(na)]
        return[pt(u,v,h) for u,v in L]
    def pt(u,v,h):
        # corners cut off
        c=min(ex(cut*3),.3);cv=min(ea(cut*3),.3);du=min(u,1-u);dv=min(v,1-v);t=1-du/c-dv/cv
        if t>0:u+=(1 if u<.5 else -1)*t*c*.5;v+=(1 if v<.5 else -1)*t*cv*.5
        x=x0+(x1-x0)*u;return P(x,a0+(a1-a0)*v,h0+(h1-h0)*u+h)
    grid([ring(0,-th),ring(0,-.06),ring(.045,0),ring(.12,0),ring(.135,-.028)],[2,1,1,1],True,True)
    d=.135;u0,v0=ex(d),ea(d);grid([[pt(u0+(1-2*u0)*i/nx,v0+(1-2*v0)*j/na,-.028) for j in range(na+1)] for i in range(nx+1)],0,flip=False)
def box(c,s,m,b=.05,ax=None,top=1.): # bevelled block standing on a surface: c = middle of its foot, s = (along x, across, height), ax = up
    up=V(ax or(0,0,1)).normalized();X=V((1,0,0));Y=up.cross(X).normalized();c=V(c);r=[]
    for z,e in((-.3,0),(s[2]-b,0),(s[2],b)):
        w,d=s[0]/2*(1 if z<=0 else top)-e,s[1]/2*(1 if z<=0 else top)-e;r.append([tuple(c+X*x*w+Y*y*d+up*z) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))])
    grid(r,m,True);n=len(VS);FS.append((n-4,n-3,n-2,n-1));MT.append(m)
def tube(pts,r,m,n=8):
    rows=[]
    for i,p in enumerate(pts):
        p=V(p);d=(V(pts[min(i+1,len(pts)-1)])-V(pts[max(i-1,0)])).normalized();a=d.cross(V((0,.3,1))).normalized();b=d.cross(a);rows.append([tuple(p+a*math.cos(2*pi*j/n)*r+b*math.sin(2*pi*j/n)*r) for j in range(n)])
    grid(rows,m,True,True)
def ship():
    # the dark inside that shows between the plates
    lathe([(.6+i*38.6/24,rad(.6+i*38.6/24)-.42) for i in range(25)],2,64,flip=False)
    # armour in ten courses, each lapping over the one behind it
    cuts=[.7,2.9,5.3,8.2,10.7,14.2,17.4,19.6,23.0,26.2,28.3,31.6,34.4,36.4,38.7];num=[12,14,14,16,14,18,20,16,18,20,16,18,16,14]
    for c,(x0,x1) in enumerate(zip(cuts,cuts[1:])):
        n=num[c];off=(c%2)*.5
        for j in range(n):
            a0,a1=2*pi*(j+off)/n,2*pi*(j+1+off)/n;g=.05/rad(x0);mid=((a0+a1)/2)%(2*pi)
            if abs(mid-pi)<.2:continue                       # the keel trench stays open
            hh=R_.uniform(-.035,.05);s=R_.random()
            if s<.09:continue                                 # a missing plate: what is under it shows
            if s<.26:                                         # split in two along its length
                m=x0+(x1-x0)*R_.uniform(.35,.65);plate(x0+.04,m-.04,a0+g,a1-g,-.02+hh,.07+hh,.3,2,3);plate(m+.04,x1+.08,a0+g,a1-g,.0+hh,.11+hh,.3,2,3)
            elif s<.36:m=a0+(a1-a0)*.5;plate(x0+.04,x1+.08,a0+g,m-g*.6,-.02,.11,.3,3,2);plate(x0+.04,x1+.10,m+g*.6,a1-g,-.06+hh,.09+hh,.3,3,2)
            else:plate(x0+.04,x1+.08,a0+g,a1-g,-.02+hh,.12+hh,.3,3,3)
    # what shows where plates are missing or open: girders round, pipes along
    for x in np.arange(2,38.5,1.9):lathe([(x-.10,rad(x)-.36),(x-.10,rad(x)-.20),(x+.10,rad(x)-.20),(x+.10,rad(x)-.36)],2,40)
    for a in(.55,1.3,2.05,2.95,3.2,3.45,4.1,5.0,5.7):tube([P(1.2+i*37/22,a,-.22) for i in range(23)],.085,1,6)
    # the keel trench: a long row of machinery
    x=2.
    while x<37:
        l=R_.uniform(.5,1.9);w=R_.uniform(.5,1.5);y,z=sec(pi)[0],-1;c=P(x+l/2,pi,-.40);box((c[0],R_.uniform(-.25,.25),c[2]),(l*.92,w,R_.uniform(.18,.62)),R_.choice((1,2,2,0)),.04,(0,0,-1),R_.uniform(.75,1));x+=l+.06
    # the citadel along its back: steps of blocks, the tallest two thirds forward
    for i in range(150):
        x=R_.uniform(7,33.5);e=math.exp(-((x-25)/5.5)**2);y=R_.gauss(0,.55);w=R_.uniform(.16,.95);h=(.07+.8*e*R_.random()**1.4)*max(.25,1-abs(y)/1.7)+.05
        box((x,y,rad(x)*sec(0)[1]*(1-.012*y*y)+.02),(w*R_.uniform(.8,1.8),w*.8,h),0 if h<.5 else 1,.025,None,R_.uniform(.72,.98))
    for x,y,h in((25.1,.12,1.7),(23.9,-.3,1.2),(26.5,-.1,1.0),(21.7,.25,.8),(28.2,.2,.7)):
        z=rad(x)*.99;box((x,y,z),(.6,.36,h),1,.04,None,.55);box((x,y,z+h),(.13,.10,h*.4),2,.02,None,.6)
    # side galleries: long shelves low on both flanks
    for s in(1,-1):
        for x0,x1,a,w in((6,15.5,1.86,.55),(16.2,30.8,1.98,.75),(31.4,37.2,1.86,.5)):
            n=int((x1-x0)/.8)
            for h0,h1,wd in((.1,.34,w),(.30,.52,w*.55)):
                rows=[]
                for da,h in((-wd,h0),(-wd,h1-.05),(-wd+.05,h1),(wd-.05,h1),(wd,h1-.05),(wd,h0)):rows.append([P(x0+(x1-x0)*i/n,s*(a+da/6),h) for i in range(n+1)])
                grid(rows,[1,1,0,1,1] if h0<.2 else [2,1,0,1,2],flip=s>0)
                for i in(0,n):
                    q=[r[i] for r in rows];o=len(VS);VS.extend(q);FS.append(tuple(range(o,o+6)) if (i>0)==(s>0) else tuple(range(o+5,o-1,-1)));MT.append(1)
    # the mouth: a massive lip in steps, then a tunnel ribbed like a gun barrel
    r=rad(38.7)
    lip=[(38.3,r-.42,2),(38.72,r-.42,2),(38.72,r+.10,1),(38.80,r+.20,1),(39.25,r+.20,0),(39.33,r+.12,1),(39.33,r-.02,2),(39.46,r-.02,1),(39.54,r+.06,1),(40.15,r-.02,0),(40.42,r-.22,1),(40.5,r-.5,1),(40.5,r-.95,0),(40.44,r-1.03,1),(40.2,r-1.10,2),(40.2,r-1.18,1)]
    lathe([(x,q) for x,q,_ in lip],[m for _,_,m in lip[1:]],96,flip=False)
    k=lambda x:max(0.,(x-26)/14.2)*.9+.1;x=40.2;q=r-1.18;rows=[];ms=[]
    def ring(x,q,m):rows.append([P(x,2*pi*j/60,0,q,k(x)) for j in range(60)]);ms.append(m)
    ring(x,q,3)
    while x>27.2:
        for dx,dq,m in((.0,0,3),(-.62,.0,3),(-.66,-.02,4),(-.72,-.02,3),(-.76,-.20,1),(-.98,-.20,1),(-1.02,.0,1)):ring(x+dx,q+dq,m)
        x-=1.08;q-=.045
    ring(26.6,q,3);grid(rows,ms[1:],True,False)
    # the end wall: rings of doors round a dim lamp
    lathe([(26.62,q+.02),(26.75,q*.72),(27.0,q*.70),(27.0,q*.66),(26.7,q*.64),(26.7,q*.36),(26.95,q*.34),(26.95,q*.27),(26.6,q*.25),(26.6,.02)],[2,1,1,1,2,1,1,1,4],72,.1,flip=False)
    # berths along the tunnel: arms that reach in and hold ships, a lamp on each
    for i,x in enumerate((38.2,36.0,33.9,31.7,29.6)):
        for j in range(6):
            a=2*pi*(j+.5*(i%2))/6+.26;qq=r-1.18-.045*(40.2-x)/1.08;p=V(P(x,a,0,qq,k(x)));u=V((0,-p.y,-p.z)).normalized()
            box(p,(.30,.42,.34),1,.03,u,.8);box(p+u*.34,(.16,.20,.34),2,.02,u,.7);box(p+u*.66,(.55,.10,.05),1,.01,u,1);box(p+V((.30,0,0)),(.05,.22,.12),4,.01,u,1)
    # the stern: seven dead bells in a stepped plate
    lathe([(.9,rad(.9)-.2),(.45,rad(.9)-.3),(.35,2.25),(.05,2.15),(.05,.02)],[1,2,1,2],64,flip=True)
    for i in range(7):
        a=i*pi/3;y,z=(0,0) if i==6 else(math.sin(a)*1.52,math.cos(a)*1.45);s=.84 if i==6 else .66
        n=28;pr=[(.2,.34),(-.1,.40),(-.55,.62),(-1.1,.84),(-1.5,.93),(-1.56,.93),(-1.5,.86),(-1.0,.74),(-.4,.42),(-.1,.24),(-.1,.01)]
        grid([[(x*s,y+math.sin(2*pi*j/n)*q*s,z+math.cos(2*pi*j/n)*q*s) for j in range(n)] for x,q in pr],[1,0,0,1,1,1,2,2,2,2],True,True)
def outward():
    """turns every piece so that its faces look to the open side: whichever side lets more rays out"""
    bvh=BVHTree.FromPolygons([V(v) for v in VS],FS);rng=np.random.default_rng(3);D=[V(d/np.linalg.norm(d)) for d in rng.normal(size=(10,3))];vote={}
    for f,g in zip(FS,GR):
        p=[V(VS[i]) for i in f];n=(p[1]-p[0]).cross(p[2]-p[0])+(p[2]-p[0]).cross(p[-1]-p[0])
        if n.length<1e-9:continue
        ar=n.length;n.normalize();c=sum(p,V())/len(p);s=0
        for d in D:
            if d.dot(n)<0:d=-d
            for k in(1,-1):t=bvh.ray_cast(c+n*k*.01,d*k,9.)[3];s+=k*(1 if t is None else t/9.)
        vote[g]=vote.get(g,0)+s*ar
    for i,g in enumerate(GR):
        if vote.get(g,0)<0:FS[i]=FS[i][::-1]
    print('RES turned',sum(v<0 for v in vote.values()),'of',len(vote),'pieces')
def mesh():
    ship();GI.extend([PC[0]]*(len(FS)-len(GI)));GR.extend(GI);outward();me=bpy.data.meshes.new('mothership');me.from_pydata(VS,[],FS);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    for i in range(5):me.materials.append(bpy.data.materials.new('m%d'%i))
    me.polygons.foreach_set('material_index',MT);me.update();me.set_sharp_from_angle(angle=math.radians(32));ob=bpy.data.objects.new('mothership',me);bpy.context.scene.collection.objects.link(ob);return ob
def ao(me,ps,ns,n=40,reach=9.):
    bvh=BVHTree.FromPolygons([v.co for v in me.vertices],[p.vertices for p in me.polygons]);rng=np.random.default_rng(1);D=rng.normal(size=(n,3));D/=np.linalg.norm(D,axis=1)[:,None];o=np.zeros(len(ps))
    for i,(p,m) in enumerate(zip(ps,ns)):
        m=V(m);q=V(p)+m*.02;h=w=0
        for d in D:
            d=V(d);c=d.dot(m)
            if c<0:d=-d;c=-c
            if c<.08:continue
            w+=c;t=bvh.ray_cast(q,d,reach)[3];h+=c*(1 if t is None else min(1,t/reach)**.7)
        o[i]=h/w
    return o
bpy.ops.wm.read_factory_settings(use_empty=True)
if __name__=='__main__':
    ob=mesh();me=ob.data;me.calc_loop_triangles();print('RES tris',len(me.loop_triangles),'verts',len(me.vertices))
    if A[0]=='pack':
        cn=np.array([c.vector for c in me.corner_normals]);co=np.array([v.co for v in me.vertices]);K={};out=[];idx=[];ch=[[0,0]] # split into parts of up to 65536 corners: [first corner, first index]
        for t in me.loop_triangles:
            m=t.material_index
            if len(out)-ch[-1][0]>65500:ch.append([len(out),len(idx)]);K={}
            for l in t.loops:
                v=me.loops[l].vertex_index;n=tuple(int(round(x*127)) for x in cn[l]);k=(v,n,m)
                if k not in K:K[k]=len(out)-ch[-1][0];out.append((co[v],cn[l],m))
                idx.append(K[k])
        o=ao(me,[p for p,_,_ in out],[n for _,n,_ in out]);b=np.zeros(len(out),dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',3),('_','u1')])
        b['p']=np.round(np.array([p for p,_,_ in out])*700).astype(int);b['n']=np.round(np.array([n for _,n,_ in out])*127);b['m']=[m for _,_,m in out];b['a']=np.round(np.clip(o,0,1)*255)
        raw=b.tobytes()+np.array(idx,'<u2').tobytes();h=dict(v=len(out),n=len(idx),s=700,ch=ch)
        open(A[1],'w').write('// ---------- the mothership, 1 = 100 m, made in Blender by models/mothership/mothership.py: 12 bytes per corner (place, material, shade, normal), then the triangles ----------\nMSH_MESH=['+json.dumps(h,separators=(',',':'))+',"'+base64.b64encode(raw).decode()+'"];\n');print('RES',h,len(raw)//1024,'KB')
        if len(A)>2:bpy.ops.wm.save_as_mainfile(filepath=A[2],compress=True)
    else:
        sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=True;sc.render.resolution_x=960;sc.render.resolution_y=460;w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.03,.03,.05,1)
        for i,(c,r,e) in enumerate((((.16,.15,.15),.6,0),((.10,.10,.105),.5,0),((.03,.03,.034),.7,0),((.07,.07,.075),.6,0),((1,.7,.4),.5,6))):
            t=me.materials[i];t.use_nodes=True;b=t.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=.3
            if e:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=e
        l=bpy.data.lights.new('s','SUN');l.energy=5;l.angle=.01;lo=bpy.data.objects.new('s',l);sc.collection.objects.link(lo);lo.rotation_euler=V((.55,-.5,.65)).to_track_quat('Z','Y').to_euler()
        cd=bpy.data.cameras.new('c');cd.clip_end=500;co=bpy.data.objects.new('c',cd);sc.collection.objects.link(co);sc.camera=co
        for n,p,t,f in(('a',(62,-30,9),(20,0,0),32),('b',(48,-5,1.5),(33,1,0),24),('c',(-22,-26,8),(14,0,0),34)):
            co.location=p;co.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler();cd.lens=f;sc.render.filepath=A[1]+n+'.png';bpy.ops.render.render(write_still=True)
