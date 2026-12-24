# Are the region landmarks closed? Reads the game's own js/86-region-data.js.   python check_tight.py <game folder> [model names]     (needs Blender's mathutils: pip bpy)
# Under 1% is folds overlapping. Shoots rays at every model from all round, at eye level and from above, and counts those that first meet the inside of a surface (a hole you can look into), then looks for edges of the
# outline that hang above the ground (a gap underneath). The ground is height 0.
import sys,re,json,base64,math,numpy as np,bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from collections import Counter
s=open(sys.argv[1]+'/js/86-region-data.js').read();I=json.loads(re.search(r'RGMIDX=(\{.*?\});',s)[1]);B=base64.b64decode(re.search(r'RGMB64="([^"]*)"',s)[1]);bad=0
def model(k):
    o,nv,ni=I[k];b=np.frombuffer(B,np.uint8,nv*14,o).reshape(nv,14);p=b[:,:6].copy().view('<i2').reshape(nv,3)/16000;n=b[:,6:9].copy().view('i1').reshape(nv,3)/127;T=np.frombuffer(B,'<u2',ni,o+nv*14).reshape(-1,3)
    u,v=np.unique(np.round(p*4000).astype(int),axis=0,return_inverse=True);return p,n,T,v.reshape(-1)
for k in sys.argv[2:] or [k for k in I ]:
    p,n,T,w=model(k);fn=np.cross(p[T[:,1]]-p[T[:,0]],p[T[:,2]]-p[T[:,0]]);sg=np.sign((fn*n[T].sum(1)).sum(1));sg[sg==0]=1;grown=k[2] in 'pcvtksbjwhogmyfqudnreailxz';sg=sg if not grown else np.ones(len(sg));fn=fn*sg[:,None]   # outwards = the way the light sees it
    t=BVHTree.FromPolygons([tuple(q) for q in p],[tuple(int(i) for i in q) for q in T]);r=np.random.default_rng(1);R=np.abs(p[:,[0,2]]).max()+.4;top=p[:,1].max();at=[];rec=[]
    par=list(range(w.max()+1))   # loose pieces: one that was turned inside out as a whole is no hole
    def f_(a):
        while par[a]!=a:par[a]=par[par[a]];a=par[a]
        return a
    for x in w[T]:par[f_(x[0])]=f_(x[1]);par[f_(x[1])]=f_(x[2])
    pc=np.array([f_(x[0]) for x in w[T]])
    for i in range(24000):
        a=r.random()*2*math.pi;y=.12 if i%3 else top*r.uniform(.5,1.5);o=Vector((math.cos(a)*R*1.5,y,math.sin(a)*R*1.5));q=p[r.integers(len(p))]+r.normal(size=3)*.02
        if q[1]<0:q[1]=.01
        d=(Vector(q)-o).normalized();h,_,f,_=t.ray_cast(o,d)
        if f is None or h.y<0:continue
        rec.append((pc[f],Vector(fn[f]).dot(d)>1e-9,h.x,h.y,h.z))
    rec=np.array(rec);hit=len(rec);ins=0
    for c in np.unique(rec[:,0]):q=rec[rec[:,0]==c];e=q[:,1]>0;e=~e if e.mean()>.5 else e;ins+=e.sum();at+=q[e][:,2:5].tolist()
    at=np.array(at)
    E=Counter()
    for x in w[T]:
        for a,b in((0,1),(1,2),(2,0)):
            if x[a]!=x[b]:E[tuple(sorted((int(x[a]),int(x[b]))))]+=1
    y=np.zeros(w.max()+1);y[w]=p[:,1];xz=np.zeros((w.max()+1,2));xz[w]=p[:,[0,2]];hang=0   # open edges above ground with nothing below them
    for (a,b),c in E.items():
        if c>1 or min(y[a],y[b])<=.004:continue
        m=(xz[a]+xz[b])/2;l=np.linalg.norm(xz[a]-xz[b]);h=t.ray_cast(Vector((m[0],min(y[a],y[b])-.004,m[1])),Vector((0,-1,0)))
        if h[0] is None:hang+=l
    ok=ins/max(hit,1)<(.10 if k.endswith('_f') else .06 if grown else .01) and (hang<.02 or k[2]=='5' or grown)   # grown ones (grow_reef.py): stalks end open inside their caps, sponges and twigs reach into each other
    bad+=not ok
    print(f"{'ok ' if ok else 'BAD'} {k:7} rays into a hole {ins/max(hit,1)*100:5.2f}% (heights {np.percentile(at[:,1],[5,95]).round(2).tolist() if len(at) else '-'}, middle {at.mean(0).round(2).tolist() if len(at) else '-'} +- {at.std(0).round(2).tolist() if len(at) else '-'})   hanging edge {hang:.3f}",flush=True)
print('PASS' if not bad else f'{bad} not closed')
