# Tools for the dropship options: a scene to stand them in, and simple solid shapes with armour panels.
# Ship space here (Blender): x = along the ship (nose +x, tail -x), y = across, z = up, metres. The game's z is Blender's -y.
import bpy,bmesh,math,os
from mathutils import Vector as V,Matrix as M
from math import pi,sin,cos
HERE=os.path.dirname(os.path.abspath(__file__));HQ=os.path.dirname(HERE)
MATS=['main','dark','pale','second','metal','deck','copper','orange','glass','glow','soft','jet','green']
def scene():
    """hq_ship.blend with its ground, sky, belts, furnace and guns; the old ship swapped for the game's bay and six intakes"""
    bpy.ops.wm.open_mainfile(filepath=HQ+'/hq_ship.blend');mats={m:bpy.data.materials[m] for m in MATS+['wood','cloth','thread','item']}
    bpy.data.objects.remove(bpy.data.objects['hq_ship'])
    want=['bay','intake']+['intake.%03d'%i for i in range(1,6)]
    with bpy.data.libraries.load(HQ+'/hq_game.blend') as (a,b):b.objects=[n for n in a.objects if n in want]
    for o in b.objects:
        bpy.context.scene.collection.objects.link(o)
        for s in o.material_slots:
            n=s.material.name.split('.')[0]
            if n in mats:s.material=mats[n]
    # the ship scene stands its belts 5 cm nearer than the game does
    bpy.context.view_layer.update()
    for o in list(bpy.data.objects):
        if o.name.startswith(('BTX_beltD','BTX_port_in')):
            b=[o.matrix_world@V(c) for c in o.bound_box];c=sum(b,V())/8;d=V((math.copysign(.5,c.x),0,0)) if abs(c.y)>2.5 else V((0,math.copysign(.4,c.y),0));w=o.matrix_world.copy();o.parent=None;o.matrix_world=M.Translation(d)@w
    return mats
def paint(mats,**cols):
    """another coat of paint: main=(r,g,b)"""
    for k,c in cols.items():
        n=mats[k].node_tree.nodes['Mix'];n.inputs[6].default_value=(*c,1);n.inputs[7].default_value=(*[q*.55 for q in c],1)
class Ship:
    def __init__(s,mats):s.mats=mats;s.objs=[];s.cuts=[]
    # ---- making one object out of a bmesh ----
    def add(s,bm,mat,bev=.05,smooth=False,panel=None,seg=2,mirror='',cut=False,angle=30):
        """panel=(inset, depth, inner material): every big flat face becomes a framed armour plate. mirror: 'x','y','xy' = copies on the other side(s)"""
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces);idx={}
        me=bpy.data.meshes.new('p');names=[mat]
        if panel:names.append(panel[2])
        if panel:
            big=[f for f in bm.faces if f.calc_area()>panel[0]**2*12 and min(e.calc_length() for e in f.edges)>panel[0]*2.6]
            r=bmesh.ops.inset_individual(bm,faces=big,thickness=panel[0],depth=0,use_even_offset=True)
            r=bmesh.ops.inset_individual(bm,faces=big,thickness=.035,depth=-panel[1],use_even_offset=True)
            for f in big:f.material_index=1
        bm.to_mesh(me);bm.free()
        for n in names:me.materials.append(s.mats[n])
        o=bpy.data.objects.new('p',me);bpy.context.scene.collection.objects.link(o)
        if bev:
            m=o.modifiers.new('b','BEVEL');m.width=bev;m.segments=seg;m.limit_method='ANGLE';m.angle_limit=math.radians(angle);m.harden_normals=False
        o['smooth']=smooth;o['cut']=cut;o['part']=getattr(s,'part','');s.objs.append(o);out=[o]
        for ax in mirror:
            for q in list(out):
                c=q.copy();c.data=q.data.copy();c.data.transform(M.Scale(-1,4,V((1,0,0)) if ax=='x' else V((0,1,0))));c.data.flip_normals();bpy.context.scene.collection.objects.link(c);s.objs.append(c);out.append(c)
        return out
    # ---- shapes ----
    def hull(s,pts,mat='main',**k):
        """convex solid round these points"""
        bm=bmesh.new();vs=[bm.verts.new(p) for p in pts];r=bmesh.ops.convex_hull(bm,input=vs)
        bmesh.ops.delete(bm,geom=[g for g in set(r['geom_interior'])|set(r['geom_unused']) if isinstance(g,bmesh.types.BMVert)],context='VERTS')
        bmesh.ops.dissolve_limit(bm,angle_limit=.02,verts=bm.verts,edges=bm.edges);return s.add(bm,mat,**k)
    def box(s,x,y,z,mat='main',**k):return s.hull([(a,b,c) for a in x for b in y for c in z],mat,**k)
    def prism(s,poly,ax,a,b,mat='main',top=1.,**k):
        """a flat outline (list of 2D points, convex or not) pulled along an axis from a to b. top scales the far end about its middle"""
        cx=sum(p[0] for p in poly)/len(poly);cy=sum(p[1] for p in poly)/len(poly)
        def at(p,h,q):
            u,v=cx+(p[0]-cx)*q,cy+(p[1]-cy)*q;return {'x':(h,u,v),'y':(u,h,v),'z':(u,v,h)}[ax]
        bm=bmesh.new();A=[bm.verts.new(at(p,a,1)) for p in poly];B=[bm.verts.new(at(p,b,top)) for p in poly];n=len(poly)
        bm.faces.new(A);bm.faces.new(B[::-1])
        for i in range(n):bm.faces.new((A[i],B[i],B[(i+1)%n],A[(i+1)%n]))
        return s.add(bm,mat,**k)
    def lathe(s,prof,o,d,mat='main',n=32,smooth=True,closed=False,sweep=1.,start=0,**k):
        """profile [(radius, along)] turned round the axis d at o"""
        q=V(d).to_track_quat('Z','Y');o=V(o);bm=bmesh.new();R=[]
        full=sweep>=1;cnt=n if full else n+1
        for r,h in prof:R.append([bm.verts.new(o+q@V((r*cos(start+2*pi*sweep*i/n),r*sin(start+2*pi*sweep*i/n),h))) for i in range(cnt)] if r>1e-4 else [bm.verts.new(o+q@V((0,0,h)))])
        pairs=list(zip(R,R[1:]))+([(R[-1],R[0])] if closed else [])
        for A,B in pairs:
            for i in range(n):
                j=(i+1)%cnt
                f=[A[i%len(A)],A[j%len(A)],B[j%len(B)],B[i%len(B)]];f=[v for l,v in enumerate(f) if v not in f[:l]]
                if len(f)>2:bm.faces.new(f)
        if not full and closed:
            bm.faces.new([r[0] for r in R]);bm.faces.new([r[-1] for r in R][::-1])
        elif not closed and full:
            for r in(R[0],R[-1]):
                if len(r)>1:
                    try:bm.faces.new(r)
                    except ValueError:pass
        k.setdefault('bev',.03);return s.add(bm,mat,smooth=smooth,**k)
    def cyl(s,a,b,r,mat='metal',r2=None,n=20,**k):
        a=V(a);b=V(b);L=(b-a).length;return s.lathe([(r,0),(r if r2 is None else r2,L)],a,b-a,mat,n=n,**k)
    def loft(s,rings,mat='main',caps=True,**k):
        """skin over rings of 3D points, all of the same count"""
        bm=bmesh.new();R=[[bm.verts.new(p) for p in r] for r in rings];n=len(R[0])
        for A,B in zip(R,R[1:]):
            for i in range(n):bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
        if caps:bm.faces.new(R[0]);bm.faces.new(R[-1][::-1])
        k.setdefault('smooth',True);k.setdefault('bev',0);return s.add(bm,mat,**k)
    def tube(s,path,r,mat='dark',n=12,**k):
        P=[V(p) for p in path];R=[];u=V((0,0,1))
        for i,p in enumerate(P):
            t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();a=t.cross(u);a=(a if a.length>.05 else t.cross(V((1,0,0)))).normalized();b=t.cross(a);rr=r[i] if isinstance(r,(list,tuple)) else r
            R.append([p+a*rr*cos(2*pi*j/n)+b*rr*sin(2*pi*j/n) for j in range(n)])
        return s.loft(R,mat,**k)
    def beam(s,a,b,w,h,mat='pale',up=(0,0,1),**k):
        """a square bar from a to b"""
        a=V(a);b=V(b);d=(b-a).normalized();x=d.cross(V(up));x=(x if x.length>.05 else d.cross(V((1,0,0)))).normalized();y=x.cross(d);return s.hull([p+x*i*w/2+y*j*h/2 for p in(a,b) for i in(-1,1) for j in(-1,1)],mat,**k)
    def ram(s,a,b,r=.12,**k):
        """a hydraulic strut: sleeve and bright rod"""
        a=V(a);b=V(b);m=a.lerp(b,.55);s.cyl(a,m,r,'dark',**k);s.cyl(m,b,r*.6,'metal',**k)
    def bell(s,o,d,r,L,mat='metal',throat=.45,**k):
        """rocket nozzle: open bell with a wall, stiffening rings and a hot throat"""
        n=8;P=[(r*(throat+(1-throat)*(i/n)**.62),L*i/n) for i in range(n+1)];s.lathe(P+[(a-.05,h) for a,h in P[::-1]],o,d,mat,closed=True,n=36,**k)
        for q in(.35,.68,.97):
            rr=r*(throat+(1-throat)*q**.62);s.lathe([(rr-.02,L*q-.045),(rr+.05,L*q-.045),(rr+.05,L*q+.045),(rr-.02,L*q+.045)],o,d,'dark',closed=True,n=36,**k)
        d=V(d).normalized();s.lathe([(r*throat*.97,.0),(r*throat*.97,.05)],V(o)+d*.02,d,'copper',n=24,**k)
    def foot(s,p,r=.7,mat='dark',**k):
        """a landing pad: wide shoe, collar and ball"""
        x,y,z=p;s.lathe([(r,0),(r,.14),(r*.78,.3),(r*.42,.38),(r*.42,.55),(0,.6)],(x,y,z),(0,0,1),mat,n=8,smooth=False,start=pi/8,bev=.04,**k)
    def window(s,pts,nrm,t=.09,frame='pale',**k):
        """a pane with a frame, given its corners in order and the way it faces"""
        n=V(nrm).normalized();P=[V(p) for p in pts];c=sum(P,V())/len(P)
        s.hull([p+n*q for p in P for q in(-.05,t)],frame,bev=.03,**k);s.hull([c+(p-c)*.84+n*q for p in P for q in(0,t+.012)],'glass',bev=0,**k)
    def panes(s,a,b,c,d,n,nrm,gap=.06,**k):
        """n windows side by side in the four-cornered field a b (top) c d (bottom)"""
        a,b,c,d=map(V,(a,b,c,d))
        for i in range(n):p,q=i/n+gap/n,(i+1)/n-gap/n;s.window([a.lerp(b,p),a.lerp(b,q),d.lerp(c,q),d.lerp(c,p)],nrm,**k)
    def ring(s,r,w,h,o,d,mat='pale',n=40,**k):
        """a square-cut hoop round the axis d: inner radius r, wall w, height h"""
        s.lathe([(r,-h/2),(r+w,-h/2),(r+w,h/2),(r,h/2)],o,d,mat,closed=True,n=n,**k)
    def rib(s,pts,w,h,mat='pale',**k):
        for a,b in zip(pts,pts[1:]):s.beam(a,b,w,h,mat,**k)
    def gunring(s,z,base,r=1.12,at=((-2.35,0),(2.35,0)),mat='main',n=16):
        for x,y in at:s.lathe([(r+.22,base),(r+.22,base+(z-base)*.45),(r+.02,z-.06),(r+.02,z+.02),(0,z+.02)],(x,y,0),(0,0,1),mat,n=n,smooth=False,bev=.03);s.ring(r+.0,.12,.12,(x,y,z-.02),(0,0,1),'dark')
    def slats(s,x,y,z,n,ax='x',mat='dark',**k):
        """a grille in a box: n bars"""
        s.box(x,y,(z[0],z[0]+(z[1]-z[0])*.35),'dark',bev=.02,**k);a,b=x if ax=='x' else y;w=(b-a)/n
        for i in range(n):
            q=(a+w*(i+.18),a+w*(i+.72));s.box(q if ax=='x' else x,q if ax=='y' else y,z,mat,bev=.025,**k)
    def lamp(s,p,d,r=.12,**k):s.cyl(p,V(p)+V(d).normalized()*.12,r*1.35,'dark',n=12,**k);s.cyl(V(p),V(p)+V(d).normalized()*.135,r,'glow',n=12,bev=0,**k)
    def skin(s,f,u,v,mat='main',t=.09,n=(8,8),gap=.0,keep=False,**k):
        """a curved armour plate: f(u,v,h) gives the point at height h over the hull"""
        bm=bmesh.new();N,W=n;G=[[[bm.verts.new(f(u[0]+(u[1]-u[0])*i/N,v[0]+(v[1]-v[0])*j/W,h)) for j in range(W+1)] for i in range(N+1)] for h in(-.04,t)];I,O=G
        for i in range(N):
            for j in range(W):bm.faces.new((O[i][j],O[i+1][j],O[i+1][j+1],O[i][j+1]));bm.faces.new((I[i][j],I[i][j+1],I[i+1][j+1],I[i+1][j]))
        for i in range(N):
            for j,q in((0,1),(W,-1)):bm.faces.new([(I[i][j],I[i+1][j],O[i+1][j],O[i][j]),(O[i][j],O[i+1][j],I[i+1][j],I[i][j])][q<0])
        for j in range(W):
            for i,q in((0,1),(N,-1)):bm.faces.new([(I[i][j],O[i][j],O[i][j+1],I[i][j+1]),(I[i][j+1],O[i][j+1],O[i][j],I[i][j])][q<0])
        k.setdefault('bev',.03);return s.add(bm,mat,smooth=True,**k)
    def staves(s,prof,o,d,n,mat='pale',t=.09,gap=.035,start=0,**k):
        """armour staves round a barrel: profile [(radius, along)]"""
        q=V(d).to_track_quat('Z','Y');o=V(o);m=len(prof)-1
        def f(u,v,h):
            i=min(int(u*m),m-1);w=u*m-i;a,b=prof[i],prof[i+1];r=a[0]+(b[0]-a[0])*w+h;z=a[1]+(b[1]-a[1])*w;return o+q@V((r*cos(v),r*sin(v),z))
        for i in range(n):s.skin(f,(0,1),(start+2*pi*i/n+gap/prof[m//2][0],start+2*pi*(i+1)/n-gap/prof[m//2][0]),mat,t,(m,max(3,28//n)),**k)
    def greeb(s,a,b,c,d,nrm,seed=1,n=9,mats=('dark','second','metal','pale'),size=(.16,.5),**k):
        """hatches, vents, junction boxes and pipes on a flat field a b (top) c d (bottom)"""
        import random;R=random.Random(seed);a,b,c,d=map(V,(a,b,c,d));N=V(nrm).normalized();U=(b-a).normalized();W=N.cross(U);L=(b-a).length;H=((d-a).length);T=[]
        for _ in range(n*12):
            w,h=R.uniform(*size),R.uniform(*size)*.8;u,v=R.uniform(w,max(w,L-w)),R.uniform(h,max(h,H-h))
            if len(T)>=n or any(abs(u-x)<w+p+.07 and abs(v-y)<h+q+.07 for x,y,p,q in T):continue
            T.append((u,v,w,h));e=u/L;g=v/H;p=a.lerp(b,e).lerp(d.lerp(c,e),g);kind=R.random();m=R.choice(mats);t=R.uniform(.05,.14)
            B=lambda w0,w1,h0,h1,t0,t1,m,bv=.02:s.hull([p+U*x+W*y+N*z for x in(w0,w1) for y in(h0,h1) for z in(t0,t1)],m,bev=bv,**k)
            if kind<.4:
                B(-w,w,-h,h,-.06,.05,'dark');j=max(3,int(h*2/.13))
                for i in range(j):y=-h+(i+.5)*2*h/j;B(-w*.86,w*.86,y-h/j*.55,y+h/j*.55,.03,.1,'metal',.012)
            elif kind<.75:
                B(-w,w,-h,h,-.06,t,m,.03);B(-w*.72,w*.72,-h*.7,h*.7,t-.02,t+.03,'main',.015)
            else:
                r=min(w,h)*.9;s.lathe([(r,-.05),(r,.07),(r*.8,.1),(r*.74,.05),(0,.05)],p,N,m,n=20,bev=.012,**k)
    def rivets(s,a,b,step=.32,r=.045,mat='metal',**k):
        """a row of round bolt heads from a to b, all in one mesh"""
        a,b=V(a),V(b);n=max(1,int((b-a).length/step));bm=bmesh.new()
        for i in range(n+1):bmesh.ops.create_icosphere(bm,subdivisions=1,radius=r,matrix=M.Translation(a.lerp(b,i/n)))
        s.add(bm,mat,bev=0,smooth=True,**k)
    def hose(s,path,r=.2,mat='metal',**k):
        """a ribbed hose along a smooth curve through the points"""
        P=[V(p) for p in path];P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]];C=[]
        for i in range(1,len(P)-2):
            p0,p1,p2,p3=P[i-1:i+3];n=max(4,int((p2-p1).length/.055))
            for j in range(n):t=j/n;C.append(.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
        C.append(P[-2]);s.tube(C,[r*(1 if (i//2)%2 else .84) for i in range(len(C))],mat,n=14,**k)
    def dome(s,o,d,r,h,mat='metal',**k):
        """a pressed steel dome with a vault wheel in the middle"""
        o=V(o);d=V(d).normalized();s.lathe([(r*cos(i/10*pi/2),h*sin(i/10*pi/2)) for i in range(10)]+[(0,h)],o,d,mat,n=48,**k);s.ring(r-.06,.2,.26,o,d,'pale',n=48,**k)
        e=o+d*h;s.lathe([(r*.36,-.12),(r*.36,.08),(r*.28,.14),(r*.24,.06),(0,.06)],e,d,'pale',n=32,**k);u=d.orthogonal().normalized();w=d.cross(u)
        for i in range(12):q=u*cos(i*pi/6)+w*sin(i*pi/6);s.beam(e+q*r*.33-d*.03,e+q*r*.47-d*.1,.12,.12,'dark',up=d,bev=.02,**k)
        s.beam(e-u*r*.2+d*.09,e+u*r*.2+d*.09,.1,.1,'dark',up=d,bev=.02,**k)
        for i in range(4):
            q=u*cos(i*pi/2)+w*sin(i*pi/2);s.rib([o+q*r*cos(a)+d*(h*sin(a)+.02) for a in[0,.25,.5,.75,1.0,1.18]],.2,.07,'pale',up=q.cross(d),bev=.02,**k)
    # ---- the game's fixed holes: bay, side doors, intakes and their belts ----
    def carve_none(s):return s.carve(None)
    def carve(s,extra=(),own=None):
        """cut the holes and finish every part; None = finish only; own = only these boxes"""
        B=[] if extra is None else [((-3.71,3.71),(-4.06,4.06),(-.5,4.33)),((-3.31,3.31),(-9,9),(-.5,4.2))]+list(extra)
        for x in(-3.5,3.5) if B else ():B+=[((x-.7,x+.7),(3.3,9),(-.5,1.62)),((x-.7,x+.7),(-9,-3.3),(-.5,1.62))]
        for y in(-1.5,1.5) if B else ():B.append(((-9,-3.3),(y-.7,y+.7),(-.5,1.62)))
        if own is not None:B=list(own)
        C=[]
        for x,y,z in B:
            bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.transform(bm,matrix=M.Translation(((x[0]+x[1])/2,(y[0]+y[1])/2,(z[0]+z[1])/2))@M.Diagonal((x[1]-x[0],y[1]-y[0],z[1]-z[0],1)),verts=bm.verts);me=bpy.data.meshes.new('c');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('c',me);C.append((o,[x,y,z]));bpy.context.scene.collection.objects.link(o)
        dg=bpy.context.evaluated_depsgraph_get()
        for o in s.objs:
            if o.get('cut'):
                q=[v.co for v in o.data.vertices];lo=[min(v[i] for v in q) for i in range(3)];hi=[max(v[i] for v in q) for i in range(3)]
                for c,b in C:
                    if all(lo[i]<b[i][1] and hi[i]>b[i][0] for i in range(3)):m=o.modifiers.new('k','BOOLEAN');m.operation='DIFFERENCE';m.solver='EXACT';m.object=c
        bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();tris=0
        for o in s.objs:
            me=bpy.data.meshes.new_from_object(o.evaluated_get(dg))
            if own is None and extra is not None and min((v.co.z for v in me.vertices),default=0)<-.1:print('CUT FAILED',o.name,len(me.vertices),me.materials[0].name)
            o.modifiers.clear();o.data=me;tris+=sum(len(p.vertices)-2 for p in me.polygons)
            if o['smooth']:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.set_sharp_from_angle(angle=math.radians(38))
            else:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.set_sharp_from_angle(angle=math.radians(24))
        for c,_ in C:bpy.data.objects.remove(c)
        s.tris=tris;return tris
def guns(z=6.55,at=((-2.35,0),(2.35,0))):
    for i,n in enumerate(('BTX_gunA','BTX_gunA.001')):
        o=bpy.data.objects[n];o.parent=None;bpy.context.view_layer.update();b=[o.matrix_world@V(c) for c in o.bound_box];c=[(min(v[j] for v in b)+max(v[j] for v in b))/2 for j in range(2)];lo=min(v[2] for v in b);o.matrix_world=M.Translation((at[i][0]-c[0],at[i][1]-c[1],z-lo))@o.matrix_world
VIEWS={'front':((15.8,-19.9,5.4),(.1,0,3.75),43),'back':((-18.2,-17.2,14.5),(-.2,0,3.2),44),'nose':((24,-6,3),(0,0,3.6),44),'top':((0,-6,34),(0,0,0),40)}
def shot(path,view,size=(960,720),samples=48,exp=.75):
    p,t,l=VIEWS[view];sc=bpy.context.scene;c=bpy.data.cameras.new('c');c.lens=l;c.clip_end=20000;o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);o.location=p;o.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler();sc.camera=o
    sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=samples;sc.cycles.use_adaptive_sampling=True;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.render.resolution_x,sc.render.resolution_y=size;sc.render.resolution_percentage=100;sc.view_settings.exposure=exp
    sc.render.image_settings.file_format='JPEG' if path.endswith('jpg') else 'PNG';sc.render.image_settings.quality=92;sc.render.filepath=path;bpy.ops.render.render(write_still=True)
