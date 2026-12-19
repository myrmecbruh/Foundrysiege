import json,re,base64,struct,sys,bpy
from mathutils import Vector as V,Matrix as M
from mathutils.bvhtree import BVHTree as B
t=open(sys.argv[-2],encoding='utf8').read(); b64=re.search(r'ZPB64\s*=\s*["\'`]([^"\'`]+)',t).group(1); raw=base64.b64decode(b64); mm=t[t.index('ZPM={')+4:]; ZPM=json.loads(mm[:mm.index('}')+1])
mesh={k:[V([c/8192 for c in struct.unpack_from('<3h',raw,o+i*16)]) for i in range(n)] for k,(o,n) in ZPM.items()}
F=json.loads(open(sys.argv[-1]).readline()); bad={}; DE={}
for tag,parts in F:
    T={}
    for n,i,A in parts:
        m=M(((A[0],A[3],A[6],A[9]),(A[1],A[4],A[7],A[10]),(A[2],A[5],A[8],A[11]),(0,0,0,1))); g='plate' if re.match(r'p[01]$',n) else re.sub(r'[01]$','',n) if i>=0 else n
        vs=[m@v for v in mesh[n]]; T[(g,i)]=B.FromPolygons(vs,[(k,k+1,k+2) for k in range(0,len(vs),3)])
    def hit(a,b):
        if T[a].overlap(T[b]): bad.setdefault(f'{a[0]}-{b[0]}'+(' own' if a[1]==b[1] else ''),[]).append(tuple(tag))
    if tag[-1] in (0,20) and tag[0]!='leave': # DEEP: where a plate touches its own arm at rest
        for x in range(4):
            o=T[('plate',x)].overlap(T[('arm',x)])
            if o:
                A=next(A for n,i,A in parts if i==x and n.startswith('arm')); n=next(n for n,i,_ in parts if i==x and n.startswith('arm')); pts=[mesh[n][3*b+q] for a,b in o for q in range(3)]
                DE.setdefault((tag[0] if tag[-1]==0 else tag[1]),set()).add((x,len(o),tuple(round(min(p[j] for p in pts),2) for j in range(3)),tuple(round(max(p[j] for p in pts),2) for j in range(3))))
    for x in range(4):
        for g in('core','ring','noz3'):hit(('plate',x),(g,-1))
        hit(('plate',x),('arm',x))
        for y in range(4):
            if x<y:
                for g in('plate','arm','lug'):hit((g,x),(g,y))
            if x!=y:hit(('plate',x),('arm',y))
print('RES frames',len(F))
for k,v in bad.items(): print('RES',k,len(v),v[:14])

for k,v in DE.items(): print('RES deep',k,sorted(v)[:3])
