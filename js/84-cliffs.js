// ---------- cliff rock (v1.88): four pieces of cliff face from Blender and Photoshop, stood side by side along the plateau's edge ----------
// Models and pictures: 81-cliff-data.js and tx/cliff_*, made by models/cliffs. A piece is about 9 m wide and 12 m high; it hides the slope of the height map behind it.
// Looks only: walking, aiming and building still go by the height map (01-plateau.js). Pieces stand at true heights, so they are drawn with LV=0.
const CL={h:null,l:[]},CL_STEP=5.2,CL_LOD=70;
// follows the line halfway up the cliff round the plateau and sets a piece every few metres, leaving the ramps open
function clPlace(){CL.h=PL.h;CL.l=[];if(!PL.on)return;const{h,nx,ny,H}=PL,m=-H/2,id=new Map(),pt=[];
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;for(const T of[[a,a+1,a+nx],[a+1,a+nx+1,a+nx]]){const U_=T.filter(q=>h[q]>m);if(!U_.length||U_.length===3)continue;const D=T.filter(q=>h[q]<=m),o=U_.length===1?U_[0]:D[0],r=U_.length===1?D:U_,p=at(o,r[0]),q=at(o,r[1]);pt[p].n.push(q);pt[q].n.push(p)}}
 function at(a,b){const lo=Math.min(a,b),hi=Math.max(a,b),k=lo*4+(hi-lo===1?0:hi-lo===nx?1:2);let i=id.get(k);if(i===undefined){const t=(m-h[a])/(h[b]-h[a]),ax=a%nx,ay=(a-ax)/nx,bx=b%nx,by=(b-bx)/nx;id.set(k,i=pt.length);pt.push({x:ax+(bx-ax)*t-FM*S,z:ay+(by-ay)*t-FM*S,n:[]})}return i}
 const seen=new Uint8Array(pt.length);let c=0;
 for(let s=0;s<pt.length;s++){if(seen[s])continue;const L=[];let i=s;while(i!==undefined&&!seen[i]){seen[i]=1;L.push(pt[i]);i=pt[i].n.find(q=>!seen[q])}if(L.length<20)continue;
  let d=CL_STEP;for(let i=1;i<L.length;i++){d+=Math.hypot(L[i].x-L[i-1].x,L[i].z-L[i-1].z);if(d<CL_STEP)continue;const p=L[i];
   // outwards = downhill, averaged over a few metres so neighbours line up
   let gx=0,gz=0;for(let a=0;a<16;a++){const u=Math.cos(a*PI/8),v=Math.sin(a*PI/8),q=gY(p.x+u*3,p.z+v*3);gx-=u*q;gz-=v*q}const l=Math.hypot(gx,gz)||1;gx/=l;gz/=l;
   // a ramp close by keeps the place free
   let ramp=false;for(let a=-4;a<=4&&!ramp;a+=2)for(let b=-2;b<=4;b+=2){const X=p.x+gx*b-gz*a,Z=p.z+gz*b+gx*a;if(plK(Math.floor(X/S),Math.floor(Z/S))===2){ramp=true;break}}
   if(ramp){d=CL_STEP*.7;continue}
   d=0;c++;const r=k=>hash(Math.round(p.x*7)*31+Math.round(p.z*7)*17+k*101);
   CL.l.push([p.x,p.z,Math.atan2(gx,gz)+(r(1)-.5)*.3,(c+(r(2)<.5?0:1))%4,8.8+r(3)*2,9.9*(.93+.07*r(4)),9.4+r(5)*1.6,.86+r(6)*.2])}}}
function clDraw(){if(!PL.on||!MESH.cliff0)return;if(CL.h!==PL.h)clPlace();LAYER='cl';for(const[x,z,a,k,sx,sy,sz,b]of CL.l){const d=(x-P.x)**2+(z-P.z)**2;if(d<62500)put('cliff'+k+(d<CL_LOD*CL_LOD?'':'_l'),x,-PL.H,z,a,0,0,sx,sy,sz,[b,b,b],0)}
 LV=0;dlSet(U);flush('cl',false);LAYER='';LV=-999;dlSet(U)}
