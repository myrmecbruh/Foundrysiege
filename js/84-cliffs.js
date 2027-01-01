// ---------- cliff rock (v1.88): four pieces of cliff face from Blender and Photoshop, stood side by side along the plateau's edge ----------
// Models and pictures: 81-cliff-data.js and tx/cliff_*, made by models/cliffs. A piece is about 9 m wide and 12 m high; it hides the slope of the height map behind it.
// Looks only: walking, aiming and building still go by the height map (01-plateau.js). Pieces stand at true heights, so they are drawn with LV=0.
const CL={h:null,l:[]},CL_STEP=5.2,CL_LOD=[45*LODK,95*LODK],CL_LODR=[28*LODK,60*LODK]; // metres at which the lighter pieces (_l 900 triangles, _f 280; models/lod) take over: plateau, table mountains
const clSeen=(d,L)=>d<L[0]*L[0]?'':d<L[1]*L[1]?'_l':'_f';
// follows a height line m through a field of heights (nx x ny, a metre apart, first point at X, Z) and calls set(point, count) every step metres
function clTrace(h,nx,ny,m,X,Z,step,set){const id=new Map(),pt=[];
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,A=h[a]>m,B=h[a+1]>m,C=h[a+nx]>m,D=h[a+nx+1]>m;if(A===B&&B===C&&C===D)continue;for(const T of[[a,a+1,a+nx],[a+1,a+nx+1,a+nx]]){const U_=T.filter(q=>h[q]>m);if(!U_.length||U_.length===3)continue;const D=T.filter(q=>h[q]<=m),o=U_.length===1?U_[0]:D[0],r=U_.length===1?D:U_,p=at(o,r[0]),q=at(o,r[1]);pt[p].n.push(q);pt[q].n.push(p)}}
 function at(a,b){const lo=Math.min(a,b),hi=Math.max(a,b),k=lo*4+(hi-lo===1?0:hi-lo===nx?1:2);let i=id.get(k);if(i===undefined){const t=(m-h[a])/(h[b]-h[a]),ax=a%nx,ay=(a-ax)/nx,bx=b%nx,by=(b-bx)/nx;id.set(k,i=pt.length);pt.push({x:ax+(bx-ax)*t+X,z:ay+(by-ay)*t+Z,n:[]})}return i}
 const seen=new Uint8Array(pt.length);let c=0;
 for(let s=0;s<pt.length;s++){if(seen[s]||(pt[s].n.length>1&&pt[s].n.some(q=>pt[q].n.length===1&&!seen[q])))continue;const L=[];let i=s;while(i!==undefined&&!seen[i]){seen[i]=1;L.push(pt[i]);i=pt[i].n.find(q=>!seen[q])}if(L.length<step*2)continue;
  let d=step;for(let i=1;i<L.length;i++){d+=Math.hypot(L[i].x-L[i-1].x,L[i].z-L[i-1].z);if(d<step)continue;d=set(L[i],++c)?0:step*.7}}}
// outwards = downhill at a cliff, averaged over a few metres so neighbours line up; null where a ramp is close by, which keeps the place free
function clOut(p,w){let gx=0,gz=0;for(let a=0;a<16;a++){const u=Math.cos(a*PI/8),v=Math.sin(a*PI/8),q=gY(p.x+u*3,p.z+v*3);gx-=u*q;gz-=v*q}const l=Math.hypot(gx,gz)||1;gx/=l;gz/=l;
 for(let a=-w;a<=w;a+=2)for(let b=-2;b<=4;b+=2){const X=p.x+gx*b-gz*a,Z=p.z+gz*b+gx*a;if(plK(Math.floor(X/S),Math.floor(Z/S))===2)return null}return Math.atan2(gx,gz)}
const clR=p=>k=>hash(Math.round(p.x*7)*31+Math.round(p.z*7)*17+k*101);
function clPlace(){CL.h=PL.h;CL.l=[];if(!PL.on)return;clTrace(PL.h,PL.nx,PL.ny,-PL.H/2,-FM*S,-FM*S,CL_STEP,(p,c)=>{const a=clOut(p,4);if(a===null)return false;const r=clR(p);CL.l.push([p.x,p.z,a+(r(1)-.5)*.3,(c+(r(2)<.5?0:1))%4,8.8+r(3)*2,9.9*(.93+.07*r(4)),9.4+r(5)*1.6,.86+r(6)*.2]);return true})}
// the same rock along the table mountains of the regions (01-regions.js), smaller and in each region's own colours. m = the chunk's mesh, which keeps its list
const CL_TINT=[[1,1,1],[.74,.78,.52],[1.08,.98,.88],[.8,1.3,1.18],[1.55,1.22,.98],[1.25,.62,.45],[.5,.42,.4]];
function clChunk(m){m.cl=[];const L=rgLand(m.cx,m.cy),T=RG.T;if(!L)return;const n=2*CS+1,f=T/PL.H;for(const lv of[0,1])clTrace(L.h,n,n,-PL.H+T*(lv+.5),m.cx*CM,m.cy*CM,3.9,(p,c)=>{const a=clOut(p,3);if(a===null)return false;const r=clR(p),b=.86+r(6)*.2,t=rgMix(rgW(p.x/S,p.z/S),CL_TINT,CL_TINT[0]);
 const q=[p.x,-PL.H+T*lv,p.z,a+(r(1)-.5)*.3,(c+(r(2)<.5?0:1))%4,6.4+r(3)*1.6,9.9*f*(.95+.07*r(4)),5.4+r(5)*1.2,t.map(v=>v*b)];m.cl.push(q);
 // the upper step hangs over the lower one where both are close together: a second piece under it, or you look into its open bottom (v3.52)
 if(lv){let low=q[1];for(const d of[.4,1.2,2,2.8,3.6,4.4])for(const s of[-3,-1.5,0,1.5,3])low=Math.min(low,gY(p.x+Math.sin(a)*d+Math.cos(a)*s,p.z+Math.cos(a)*d-Math.sin(a)*s));const h=q[1]-low;if(h>.05)m.cl.push([p.x,q[1]-Math.min(T*.72,h+1),p.z,a-(r(1)-.5)*.3,(q[4]+1)%4,q[5]*1.04,q[6],q[7]*.97,q[8]])}return true})}
function clDraw(){if(!PL.on||!MESH.cliff0)return;if(CL.h!==PL.h)clPlace();LAYER='cl';GB=.9;for(const[x,z,a,k,sx,sy,sz,b]of CL.l){const d=(x-P.x)**2+(z-P.z)**2;if(d<62500)put('cliff'+k+clSeen(d,CL_LOD),x,-PL.H,z,a,0,0,sx,sy,sz,[b,b,b],0)}
 if(RG.on){let bud=1;for(const m of RG.mesh.values()){if(!m.cl){if(bud--<=0)continue;clChunk(m)}if(rgBehind((m.cx+.5)*CM,(m.cy+.5)*CM,80))continue;for(const[x,y,z,a,k,sx,sy,sz,t]of m.cl){const d=(x-P.x)**2+(z-P.z)**2;if(d<40000)put('cliff'+k+clSeen(d,CL_LODR),x,y,z,a,0,0,sx,sy,sz,t,0)}}}
 GB=0;LV=0;dlSet(U);flush('cl',false);LAYER='';LV=-999;dlSet(U)}
