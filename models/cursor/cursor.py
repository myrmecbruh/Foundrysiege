# Mouse cursor looks A armour arrow, B talon, C Zapper tip; each at rest and dragging (d). Tip at 0,0, pointing up, then turned left.
import bpy,math,sys
OUT=sys.argv[1];PX=int(sys.argv[2])
def mat(n,c,m=1,r=.35,e=0,noise=1):
    M=bpy.data.materials.new(n);M.use_nodes=True;t=M.node_tree;b=t.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=m;b.inputs['Roughness'].default_value=r
    if e:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=e
    elif noise:
        N=t.nodes.new('ShaderNodeTexNoise');N.inputs['Scale'].default_value=3;N.inputs['Detail'].default_value=6
        B=t.nodes.new('ShaderNodeBump');B.inputs['Strength'].default_value=.25;B.inputs['Distance'].default_value=.06
        t.links.new(N.outputs['Fac'],B.inputs['Height']);t.links.new(B.outputs['Normal'],b.inputs['Normal'])
    return M
def plate(pts,z,h,m,bev=.05,par=None):
    c=bpy.data.curves.new('p','CURVE');c.dimensions='2D';c.fill_mode='BOTH';s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts):p.co=(q[0],q[1],0,1)
    s.use_cyclic_u=True;c.extrude=h/2;c.bevel_depth=bev;c.bevel_resolution=2;c.offset=-bev
    o=bpy.data.objects.new('p',c);o.location.z=z+h/2;bpy.context.collection.objects.link(o);c.materials.append(m);o.parent=par;return o
def cyl(x,y,z,r,h,m,par,r2=None,rx=0):
    bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(x,y,z),rotation=(rx,0,0))
    o=bpy.context.object;o.data.materials.append(m);o.parent=par
    b=o.modifiers.new('b','BEVEL');b.width=.03;b.segments=2
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    return o
def rot(pts,a,c):
    s,k=math.sin(a),math.cos(a);return[((x-c[0])*k-(y-c[1])*s+c[0],(x-c[0])*s+(y-c[1])*k+c[1]) for x,y in pts]
def scene(look,drag):
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
    st=mat('steel',(.62,.64,.68));dk=mat('dark',(.10,.11,.13),.9,.45);bl=mat('edge',(.004,.005,.007),0,1,0,0)
    orr=mat('orange',(.95,.30,.03),.2,.4,.9 if drag else .25);gl=mat('glow',(1,.42,.05) if drag else (.1,.55,1),0,.5,1.3)
    R=bpy.data.objects.new('R',None);S.collection.objects.link(R)
    if look=='A':
        g=.13 if drag else .05;d=.16 if drag else 0
        L=[(-g,-.25),(-g,-2.35),(-1.25,-2.95)];Rr=[(-x,y) for x,y in L][::-1]
        L=[(x-d,y-d*.4) for x,y in L];Rr=[(x+d,y-d*.4) for x,y in Rr]
        plate([(0,.12),(-1.5-d,-3.3),(0,-2.62),(1.5+d,-3.3)],0,.1,bl,.02,R)
        plate([(0,0),(-1.36-d,-3.12),(0,-2.45),(1.36+d,-3.12)],.12,.18,dk,.03,R)
        plate(L,.3,.22,st,.07,R);plate(Rr,.3,.22,st,.07,R)
        plate([(0,-.75),(-.09-d*.7,-1.1),(-.09-d*.7,-2.3),(0,-2.42),(.09+d*.7,-2.3),(.09+d*.7,-1.1)],.3,.12,orr,.02,R)
        t=math.radians(28)
    if look=='B':
        def talon(k,w,n=14):
            a=[];b=[]
            for i in range(n+1):
                u=i/n;y=-2.5*u;bow=k*math.sin(u*math.pi*.9)*.62
                e=.07+w*u**.7*.5;a.append((bow+e,y));b.append((bow-e,y))
            return a+b[::-1]
        c=(0,-2.6);F=talon(-.9,1.1);T=[(x+.9,y*.74-.62) for x,y in talon(1,1.05)]
        T=rot(T,.42 if not drag else .9,(.5,-2.5))
        F=rot(F,0,c)
        def big(p,e):
            cx=sum(q[0] for q in p)/len(p);cy=sum(q[1] for q in p)/len(p)
            out=[]
            n=len(p)
            for i in range(n):
                x0,y0=p[i-1];x1,y1=p[(i+1)%n];dx,dy=x1-x0,y1-y0;l=math.hypot(dx,dy) or 1
                out.append((p[i][0]+dy/l*e,p[i][1]-dx/l*e))
            if sum(out[i-1][0]*out[i][1]-out[i][0]*out[i-1][1] for i in range(n))**2<sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(n))**2:return big(p,-e)
            return out
        for z,p in((.12,F),(.2,T)):
            plate(p,z,.3,st,.06,R)
        cyl(.1,-2.75,.3,.74,.5,dk,R);cyl(.1,-2.75,.62,.46,.18,orr,R);cyl(.1,-2.75,.75,.2,.14,st,R)
        t=math.radians(38)
    if look=='C':
        rx=-math.pi/2
        0 and plate([(0,.14),(-.34,-.5),(-.5,-.75),(-.82,-1.5),(-.72,-3.5),(.72,-3.5),(.82,-1.5),(.5,-.75),(.34,-.5)],-.9,.05,bl,.01,R)
        cyl(0,-.33,0,.0 ,.66,gl,R,.26,rx) if 0 else cyl(0,-.33,0,.25,.66,gl,R,.02,rx)
        o=.1 if drag else 0
        cyl(0,-.95-o,0,.62,.62,st,R,.34,rx);cyl(0,-1.38-o,0,.72,.2,orr,R,None,rx)
        cyl(0,-1.75-o,0,.55,.5,dk,R,None,rx)
        for i in range(4):cyl(0,-1.8-o-i*.42,0,.68-i*.02,.26,st,R,.58-i*.02,rx)
        cyl(0,-2.5-o,0,.5,1.6,dk,R,None,rx)
        t=math.radians(38)
    R.rotation_euler[2]=t
    # view: tip near the top left
    cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=4.2;co=bpy.data.objects.new('c',cd);S.collection.objects.link(co);S.camera=co;co.location=(1.55,-1.62,12)
    for loc,e,sz in(((-5,5,7),900,3),((5,-2,6),260,4)):
        l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=sz;q=bpy.data.objects.new('l',l);S.collection.objects.link(q);q.location=loc
        from mathutils import Vector
        q.rotation_euler=(Vector((1,-1.5,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.55,.62,.75,1);W.node_tree.nodes['Background'].inputs[1].default_value=.7
    S.render.engine='CYCLES';S.cycles.samples=48;S.render.film_transparent=True;S.render.resolution_x=S.render.resolution_y=PX;S.view_settings.view_transform='Standard'
    S.render.filepath=f"{OUT}/{look}{'d' if drag else ''}.png";bpy.ops.render.render(write_still=True)
for l in 'ABC':
    for d in(0,1):scene(l,d)
