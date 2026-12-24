// ---------- the giant things of each region (v1.91): parasols, shells and ribs, glass waves, brine terraces, spine stacks and arches, columns ----------
// Models and pictures: 86-region-data.js and tx/rg<region>_*, made by models/regions in Blender and Photoshop.
// rgMarks(cx,cy) says what stands in a chunk; like the rest of the land it comes from the map's seed alone. Each stands on level ground, clear of ore, ramps and cliffs, with its feet inside its own chunk.
// What it blocks comes from the model itself (rgSolid): nothing is built and nobody walks where it stands; under caps and arches there is room as far as they are high. Small ones (below RG_WALL) give way to buildings, like plants.
// a kind: open/in: how far from the thicket's edge it may stand (rgOpen), roof: how wide its canopy is, sink: how deep it may be buried (shares of its size); free below 0: may grow into its neighbours
// a kind: m models, n how many tries a chunk, s size in metres (from, to; most are small), y how deep it is sunk (share of its size), f feet [x, z, radius] in sizes, tilt, free: metres to keep from the next one
const RG_L=(c,v)=>[...c].flatMap(a=>[...v].map(b=>'rg'+a+b));
const RG_KIND=[null,
 // Parasol Reef (v2.05), grown by models/regions/grow_reef.py: p parasols, t shelf towers, c corals, v vase sponges, k clutter; A-F large, U-W young ones. They stand in thickets (rgOpen)
 [{m:RG_L('p','ABCDEF'),n:7,s:[24,44],f:[[0,0,.10]],free:5,open:-4,roof:.42},{m:RG_L('t','ABCDE'),n:6,s:[16,34],f:[[0,0,.12]],free:4,open:-3,roof:.34},{m:RG_L('c','ABCDE'),n:11,s:[9,19],f:[[0,0,.17]],free:1.2,open:-1},
  {m:RG_L('v','ACE'),n:64,s:[5.5,11],f:[[0,0,.40]],free:-.9,open:0,in:-9,sink:.06},{m:RG_L('v','ABCDEUV'),n:60,s:[3,6],f:[[0,0,.36]],free:-.5,open:0,in:-8,sink:.08},{m:RG_L('ptcv','UVW'),n:40,s:[4,9],f:[[0,0,.14]],free:.2,open:0,sink:.03},
  {m:RG_L('ptcv','UVW'),n:44,s:[1,2.39],f:[[0,0,.12]],tilt:.16,free:.5,open:3},{m:RG_L('k','ABCDEF'),n:50,s:[1.1,3.4],f:[[0,0,.3]],tilt:.12,free:.2,open:2.5,sink:.03,low:1}],
 // Giants' Rest (v2.06), grown by models/regions/grow_giants.py: b ribs A-C whole, D-F snapped off, S-U skulls; s shells A-C coiled, D-F spired, G-I valves; j shards. Nobody arranged them: each lies as rgPose tumbled it
 [{m:RG_L('b','STU'),n:3,s:[19,34],f:[[0,0,.30]],free:3,open:-5,pose:{n:4,t:[.26,.24],up:[-.16,-.05]}},{m:RG_L('b','ABCABCDE'),n:3,s:[24,46],f:[[0,0,.05]],free:1,open:-6,pose:{n:6,t:[.17,.13],up:[-.10,0]},row:[7,.24,.36]},
  {m:RG_L('s','ABCDEFGI'),n:9,s:[11,27],f:[[0,0,.28]],free:-1,open:-2,pose:{n:6,t:[3.1,3.1],in:[.26,.6]}},{m:RG_L('b','DEFABC'),n:9,s:[9,24],f:[[0,0,.08]],free:-.5,open:-1,pose:{n:6,t:[.5,.5],up:[-.12,0]}},{m:RG_L('b','ABCDE'),n:7,s:[9,26],f:[[0,0,.12]],free:-.6,open:-3,pose:{n:6,t:[.25,.5],at:1.5,in:[.1,.5]}},
  {m:RG_L('s','ABCDEFGHI'),n:110,s:[4,10],f:[[0,0,.27]],free:-1.2,open:0,in:-9,pose:{n:6,t:[3.1,3.1],in:[.26,.6]}},{m:RG_L('s','ABCDEFGHI'),n:60,s:[1,2.39],f:[[0,0,.3]],free:.2,open:3,pose:{n:6,t:[3.1,3.1],in:[.22,.6]}},{m:RG_L('j','ABCDEF'),n:50,s:[1.1,3.2],f:[[0,0,.3]],tilt:.12,free:.2,open:2.5,sink:.03,low:1}],
 // Glass Surf (v2.11), grown by models/regions/grow_surf.py: w waves A-D rolling, E-H breaking, h splashes, o whirlpools (see rgPit), g shards, drops and drifts. All of it runs the way the tide went (rgTide), the waves in fronts so many metres apart
 [{m:RG_L('w','EFGH'),n:16,s:[24,50],f:[[-.10,-.26,.17],[-.10,0,.24],[-.10,.26,.17]],free:1,open:1,tide:.16,front:46},{m:RG_L('w','ABC'),n:16,s:[20,48],f:[[-.08,-.26,.13],[-.08,0,.17],[-.08,.26,.13]],free:0,open:2,tide:.12,front:46},
  {m:RG_L('h','ABCD'),n:11,s:[8,21],f:[[.05,0,.24]],free:-1,open:-1,tide:.3},{m:RG_L('w','EFGHABCD'),n:46,s:[7,20],f:[[-.08,-.24,.15],[-.08,0,.2],[-.08,.24,.15]],free:-.4,open:0,tide:.25,front:15},{m:RG_L('h','ABCDE'),n:54,s:[2.6,8],f:[[.05,0,.26]],free:-.6,open:0,in:-12,tide:.4},
  {m:RG_L('h','ABCDE'),n:26,s:[.9,2.39],f:[[0,0,.25]],free:.4,open:2,tide:.5},{m:RG_L('w','ABCD'),n:34,s:[1.2,2.39],f:[[0,0,.4]],free:.2,open:12,tide:.2,front:7},{m:RG_L('g','ABCDE'),n:60,s:[1,3.2],f:[[0,0,.3]],tilt:.1,free:.2,open:4,sink:.03,low:1,tide:.6}],
 // Brine Stairs, grown by models/regions/grow_brine.py: m hills of pools (A-C large, D E low), y chimneys A-C and arches D-F, f heaved crust A-C and salt blades D-F, q crumbs, chips and drifts. The hills can be climbed, the arches walked through
 [{m:RG_L('m','AC'),n:9,s:[12,22],f:[[0,0,.86]],free:.5,open:0},{m:RG_L('y','DEF'),n:7,s:[11,21],f:[[-.8,0,.2],[.8,0,.2]],free:-.5,open:4,in:-5},{m:RG_L('m','ABCE'),n:16,s:[6,13],f:[[0,0,.88]],free:-.6,open:0},
  {m:RG_L('y','ABC'),n:12,s:[9,20],f:[[0,0,.3]],free:-.6,open:-1},{m:RG_L('f','DEF'),n:16,s:[9,19],f:[[0,0,.42]],free:-.6,open:-1},{m:RG_L('f','ABC'),n:18,s:[8,18],f:[[0,-.4,.3],[0,0,.36],[0,.4,.3]],free:-.6,open:0,in:-20},
  {m:RG_L('f','ABCDEF'),n:70,s:[3,8],f:[[0,0,.44]],free:-.8,open:0,in:-16,sink:.04},{m:RG_L('y','ABC'),n:40,s:[3,8],f:[[0,0,.34]],free:-.6,open:0,in:-10,sink:.05},{m:RG_L('m','DE'),n:16,s:[2.4,5],f:[[0,0,.8]],free:-.2,open:2,in:-14},
  {m:[...RG_L('f','ABCDEF'),...RG_L('y','ABC')],n:44,s:[1,2.39],f:[[0,0,.4]],free:.2,open:3},{m:RG_L('q','ABCDE'),n:60,s:[1,3.2],f:[[0,0,.3]],tilt:.1,free:.2,open:3,sink:.03,low:1}],
 [{m:['rg5a','rg5b'],n:3,s:[12,21],f:[[0,0,.33]],free:5},{m:['rg5c'],n:2,s:[13,22],f:[[-.99,0,.09],[.99,0,.09]],free:2},{m:['rg5a','rg5b'],n:4,s:[3.5,7],f:[[0,0,.33]],free:2},{m:['rg5s'],n:26,s:[.8,2.4],f:[],free:.4}],
 [{m:['rg6a'],n:3,s:[10,18],f:[[0,0,.72]],free:3},{m:['rg6b'],n:3,s:[9,16],f:[[-.55,0,.36],[0,0,.38],[.55,0,.36]],free:2},{m:['rg6s'],n:9,s:[2.5,6.5],f:[[0,0,.5]],free:1}]];
const RG_WALL=2.4; // smaller ones than this don't stand in anybody's way
RG.mk=new Map();
// ---- glades and ways through (v2.05) ----
// Regions that grow in thickets have an open glade every RG_GL.C metres or so, and ways from each to its neighbours that are narrowest halfway: a place to build, and a gap to hold.
// rgOpen(x, z): metres to the edge of the open ground, above 0 = in the open, below 0 = in the thicket. A kind's `open` is how far out it may still stand.
const RG_GL={C:104,r:[21,31],w:[3.6,5.6]};RG.gl=new Map();
function rgGlade(i,j){const k=i+','+j;let g=RG.gl.get(k);if(g)return g;const r=chRand(i,j,61),C=RG_GL.C,c=(a,b)=>{const q=chRand(a,b,62);return[(a+.5+(q()-.5)*.5)*C,(b+.5+(q()-.5)*.5)*C,RG_GL.r[0]+(RG_GL.r[1]-RG_GL.r[0])*q()]},o=c(i,j),way=[];
 for(const[a,b]of[[1,0],[0,1]]){if(r()<.12)continue;const e=c(i+a,j+b),mx=(o[0]+e[0])/2+(r()-.5)*C*.36,mz=(o[1]+e[1])/2+(r()-.5)*C*.36,w=RG_GL.w[0]+(RG_GL.w[1]-RG_GL.w[0])*r();let p=null;for(let n=0;n<=12;n++){const t=n/12,u=1-t,q=[u*u*o[0]+2*u*t*mx+t*t*e[0],u*u*o[1]+2*u*t*mz+t*t*e[1],w+14*Math.pow(Math.abs(t-.5)*2,3)];if(p)way.push([...p,...q]);p=q}}
 RG.gl.set(k,g={o,way});return g}
function rgNear(a,b){const k='c'+a+','+b;let l=RG.gl.get(k);if(l)return l;l={o:[],way:[]};const C=RG_GL.C,x0=a*CM,z0=b*CM,m=42,far=(x,z)=>x<x0-m||z<z0-m||x>x0+CM+m||z>z0+CM+m; // what matters in one chunk
 for(let j=Math.floor(z0/C)-2;j<=Math.floor((z0+CM)/C)+2;j++)for(let i=Math.floor(x0/C)-2;i<=Math.floor((x0+CM)/C)+2;i++){const g=rgGlade(i,j);if(!far(g.o[0],g.o[1]))l.o.push(g.o);for(const w of g.way)if(!far(w[0],w[1])||!far(w[3],w[4]))l.way.push(w)}RG.gl.set(k,l);return l}
function rgOpen(x,z){const l=rgNear(Math.floor(x/CM),Math.floor(z/CM)),wob=5*(rgNs(x+7,z+311,18)-.5)*2;let d=-40;for(const g of l.o)d=Math.max(d,g[2]-Math.hypot(x-g[0],z-g[1])+wob);
 for(const[u,v,p,q,w,r]of l.way){const e=q-u,f=w-v,t=Math.max(0,Math.min(1,((x-u)*e+(z-v)*f)/(e*e+f*f)));d=Math.max(d,p+(r-p)*t-Math.hypot(x-u-e*t,z-v-f*t)+wob*.25)}return d}
function rgMarks(cx,cy){if(!RG.on||rgHome(cx,cy))return[];rgFresh();const key='m'+chK(cx,cy);let l=RG.land.get(key);if(l)return l;l=[];RG.land.set(key,l);
 const x0=cx*CS,y0=cy*CS,wl=[0,0,0,0,0,0,0];for(const[a,b]of[[.5,.5],[.15,.15],[.85,.15],[.15,.85],[.85,.85]])rgW(x0+a*CS,y0+b*CS).forEach((v,n)=>wl[n]=Math.max(wl[n],v));if(!wl.some(v=>v>.6))return l;
 const L=rgLand(cx,cy),N=chNodes(cx,cy),r=chRand(cx,cy,27),level=(x,z,R,edge=1.2)=>{const e=R/S+1.2,X=x/S-x0,Y=z/S-y0,o=R/S+edge;if(X-o<0||Y-o<0||X+o>CS||Y+o>CS)return false;if(N.some(n=>Math.hypot(n[0]+.5-x/S,n[1]+.5-z/S)<e+4))return false;if(L)for(let j=Math.floor(Y-e);j<=Y+e;j++)for(let i=Math.floor(X-e);i<=X+e;i++){const k=L.k[j*CS+i];if(k===1||k===2||k===4)return false}return true};
 if(L&&L.pit)l.push(rgPitMark(L.pit));
 for(let t=1;t<=RG_N;t++){if(wl[t]<=.6)continue;for(const K of RG_KIND[t])for(let n=0;n<K.n;n++){const u=r(),s=K.s[0]+(K.s[1]-K.s[0])*u*u,a0=r()*2*PI,mi=Math.floor(r()*K.m.length),q1=r(),q2=r();let a=a0,c=Math.cos(a),d=Math.sin(a),put=null;
   for(let tr=0;tr<(K.front===46?16:9)&&!put;tr++){let x=(x0+(K.open===undefined?2+r()*(CS-4):r()*CS))*S,z=(y0+(K.open===undefined?2+r()*(CS-4):r()*CS))*S;if(K.tide){a=-rgTide(x,z)+(a0/PI-1)*K.tide;c=Math.cos(a);d=Math.sin(a);if(K.front){const e=rgFront(x,z,K.front);x+=e[0];z+=e[1]}}if(rgW(x/S,z/S)[t]<.7)continue;if(K.open!==undefined){const e=rgOpen(x,z)+K.f[0][2]*s*(s>=RG_WALL?1:0);if(e>K.open||e<K.in)continue;if(s>6&&l.some(o=>{const D=Math.hypot(o.parts[0][1]-x,o.parts[0][2]-z);return o.roof>D&&s>o.s*.6||K.roof*s>D&&o.s>s*.6}))continue}let feet,parts;
    feet=K.f.map(f=>[x+(c*f[0]+d*f[1])*s,z+(-d*f[0]+c*f[1])*s,f[2]*s]);parts=[[K.m[mi],x,z,s,a]];if(!feet.length)feet=[[x,z,.2]];
    if(K.tide&&K.f.length>1&&s>=RG_WALL&&feet.some(f=>rgOpen(f[0],f[1])+f[2]*1.3>K.open))continue;
    if(!feet.every(f=>level(f[0],f[1],f[2],K.open===undefined?1.2:.1)))continue;
    if(l.some(o=>o.feet.some(g=>feet.some(f=>Math.hypot(f[0]-g[0],f[1]-g[1])<f[2]+g[2]+(K.free<0||o.free<0?Math.min(K.free,o.free):Math.max(K.free,o.free))))))continue;
    put={t,s,feet,parts,free:K.free,roof:K.roof?K.roof*s:0,dy:K.sink?-s*K.sink*q1:0,wall:!K.low&&s>=RG_WALL&&(K.f.length>0||parts.length>1),tilt:K.tilt?[(q1-.5)*2*K.tilt,(q2-.5)*2*K.tilt]:[0,0]};if(K.pose)rgLay(put,K.pose,q1)}
   if(put&&put.wall&&!rgFits(put,cx,cy,N,L))put=null;if(!put)continue;l.push(put);
   if(K.row)rgRow(put,K,a).forEach(m=>{const f=m.feet[0];if(level(f[0],f[1],f[2],.1)&&rgOpen(f[0],f[1])<2&&!l.some(o=>o.feet.some(g=>Math.hypot(f[0]-g[0],f[1]-g[1])<f[2]+g[2]+1))&&rgFits(m,cx,cy,N,L))l.push(m)})}}
 if(RG.spare.length){const g=l.filter(m=>!m.wall||!RG.spare.some(([a,b,w,h])=>{for(let y=b;y<b+h;y++)for(let x=a;x<a+w;x++)if(rgOver(m,x,y)<8)return true;return false}));RG.land.set(key,g);return g} // somebody had built there before landmarks got their true shape
 return l}
// ---- Glass Surf: which way the sea ran (one way for the whole map, bending a little from place to place; radians, 0 = +x, PI/2 = +z), and how far it is to the nearest front, `gap` metres apart ----
function rgTide(x,z){const o=Math.abs(mapSeed)%7919;return hash(o+17)*2*PI+(rgNs(x+o,z+o+400,260)-.5)*.9}
function rgFront(x,z,gap){const o=Math.abs(mapSeed)%7919,t=hash(o+17)*2*PI,c=Math.cos(t),d=Math.sin(t),p=(x*c+z*d)/gap+(rgNs(x+o+900,z,70)-.5)*34/gap,e=(Math.round(p)-p)*gap;return[c*e,d*e]}
// ---- hollows in the land (v2.11): whirlpools so far. rgLand asks rgPit(cx,cy) for the one of a chunk and rgSink presses it into the ground, which then follows the model a hand's breadth below it ----
// Tiles in it are of kind 4: one can walk there, nothing can be built. Anything may dig this way (valleys, ponds): the ground is drawn from the heights wherever they leave the plain (rgMesh), and the big flat square has a hole there (uPit, 07-gl.js).
const RG_PIT={m:RG_L('o','ABC'),p:.62,s:[17,33],r:.76};
function rgPit(cx,cy){if(RG.spare.length&&RG.spare.some(([a,b,w,h])=>a+w>=cx*CS&&b+h>=cy*CS&&a<=cx*CS+CS&&b<=cy*CS+CS))return null;if(rgT(cx,cy)!==3)return null;const r=chRand(cx,cy,29);if(r()>RG_PIT.p)return null;const k=RG_PIT.m[Math.floor(r()*RG_PIT.m.length)],u=r();
 for(let n=0;n<24;n++){const s=(RG_PIT.s[0]+(RG_PIT.s[1]-RG_PIT.s[0])*u)*(1-n*.016),e=s*1.06+3,x=cx*CM+e+r()*(CM-2*e),z=cy*CM+e+r()*(CM-2*e);if(rgOpen(x,z)+s*RG_PIT.r>3)continue;let ok=true;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(rgW((x+a*s)/S,(z+b*s)/S)[3]<.8)ok=false;if(ok)return{k,x,z,s,a:-rgTide(x,z)}}return null}
const RG_TOPS={};
// the upper side of a model as heights, N x N over [-R, R] (sizes); -9 = nothing there
function rgTop(k){if(RG_TOPS[k])return RG_TOPS[k];const{v,t}=rgTri(k),N=96;let R=0;for(let i=0;i<v.length;i+=3)R=Math.max(R,Math.abs(v[i]),Math.abs(v[i+2]));let lo=0;for(let i=1;i<v.length;i+=3)lo=Math.min(lo,v[i]);const h=new Float32Array(N*N).fill(-9),g=i=>(v[i]+R)/(2*R)*(N-1);
 for(let q=0;q<t.length;q+=3){const a=t[q]*3,b=t[q+1]*3,c=t[q+2]*3,ax=g(a),az=g(a+2),bx=g(b),bz=g(b+2),dx=g(c),dz=g(c+2),D=(bz-dz)*(ax-dx)+(dx-bx)*(az-dz);if(Math.abs(D)<1e-9)continue;
  for(let j=Math.max(0,Math.ceil(Math.min(az,bz,dz)));j<=Math.max(az,bz,dz);j++)for(let i=Math.max(0,Math.ceil(Math.min(ax,bx,dx)));i<=Math.max(ax,bx,dx);i++){const p=((bz-dz)*(i-dx)+(dx-bx)*(j-dz))/D,w=((dz-az)*(i-dx)+(ax-dx)*(j-dz))/D;if(p<-1e-6||w<-1e-6||p+w>1+1e-6)continue;const y=p*v[a+1]+w*v[b+1]+(1-p-w)*v[c+1];if(y>h[j*N+i])h[j*N+i]=y}}
 return RG_TOPS[k]={N,R,h,lo}}
// metres the glass lies above (or below) the plain at a place, -99 = none there
function rgPitY(p,x,z){const T=rgTop(p.k),c=Math.cos(p.a),d=Math.sin(p.a),X=x-p.x,Z=z-p.z,f=(T.N-1)/(2*T.R),u=((c*X-d*Z)/p.s+T.R)*f,v=((d*X+c*Z)/p.s+T.R)*f,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=T.N-1||j>=T.N-1)return-99;const a=j*T.N+i,h=T.h,q=[h[a],h[a+1],h[a+T.N],h[a+T.N+1]];if(Math.min(...q)<-8)return-99;return((q[0]*(1-u+i)+q[1]*(u-i))*(1-v+j)+(q[2]*(1-u+i)+q[3]*(u-i))*(v-j))*p.s}
function rgSink(cx,cy,p){const H=PL.H,n=CM+1,h=new Float32Array(n*n).fill(-H),k=new Uint8Array(CS*CS),x0=cx*CM,z0=cy*CM,e=p.s*1.1,rim=p.s*.70,fl=(rgTop(p.k).lo+.035)*p.s; // fl: the sand that has gathered at the bottom

 for(let j=Math.max(1,Math.floor(p.z-e-z0));j<=Math.min(n-2,p.z+e-z0);j++)for(let i=Math.max(1,Math.floor(p.x-e-x0));i<=Math.min(n-2,p.x+e-x0);i++){const x=x0+i,z=z0+j;let t=99;const g=Math.hypot(x-p.x,z-p.z);for(const[a,b]of[[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]])t=Math.min(t,rgPitY(p,x+a,z+b));if(t<-90&&g>rim*.5)continue;t-=.4;if(g>rim)t=Math.max(0,t);else t=Math.max(t,fl+g*g/p.s*.16+.5*(rgNs(x,z,3.7)-.5));if(Math.abs(t)>.02)h[j*n+i]=t-H}
 for(let y=0;y<CS;y++)for(let x=0;x<CS;x++)for(let b=0;b<3;b++)for(let a=0;a<3;a++)if(h[(2*y+b)*n+2*x+a]!==-H)k[y*CS+x]=4;
 const o=k.slice();for(let y=0;y<CS;y++)for(let x=0;x<CS;x++){if(o[y*CS+x])continue;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<CS&&Y<CS&&o[Y*CS+X])k[y*CS+x]=3}}
 return{h,k,t:3,cx,cy,pit:p}}
const rgPitMark=p=>({t:3,s:p.s,feet:[[p.x,p.z,p.s*RG_PIT.r]],parts:[[p.k,p.x,p.z,p.s,p.a]],free:.5,roof:0,dy:0,y:-PL.H,wall:false,tilt:[0,0],pit:p});
// ---- how things that fell lie: rgPose(model, how, n) turns a model over and buries it: [tilt, tilt, how far it is raised, in sizes] ----
// how: n = as many ways as a model has of lying (few, so that rgGrid works each out only once), t = how far it may turn each way, at = round what (1.5 = on its side), in = how much of its height is under the ground, or up = raised by a fixed share.
const RG_POSE=new Map(),RG_TODO=[]; // RG_TODO: ways of lying whose shape is still to be worked out, one a frame, so that nothing stalls when they first come near
function rgPose(k,p,n){const key=k+n+p.t+(p.at||0)+(p.in||p.up);let q=RG_POSE.get(key);if(q)return q;const h=j=>hash(k.charCodeAt(3)*37+k.charCodeAt(2)*7+n*101+j*13),a=(h(1)-.5)*2*p.t[0],b=(p.at||0)*(h(4)<.5?-1:1)+(h(2)-.5)*2*p.t[1];let u;
 if(p.in){const{v}=rgTri(k+'_f'),l=[];for(let i=0;i<v.length;i+=3)l.push(v[i]*Math.sin(a)+v[i+1]*Math.cos(a)*Math.cos(b)-v[i+2]*Math.cos(a)*Math.sin(b));const lo=Math.min(...l),hi=Math.max(...l);u=-(lo+(hi-lo)*(p.in[0]+(p.in[1]-p.in[0])*h(3)))}else u=p.up[0]+(p.up[1]-p.up[0])*h(3);
 RG_POSE.set(key,q=[a,b,u].map(e=>Math.round(e*1000)/1000));return q}
const rgLay=(m,p,q)=>{m.pose=rgPose(m.parts[0][0],p,Math.floor(q*p.n));m.tilt=m.pose;m.dy=m.pose[2]*m.s;return m};
// what is left of a rib cage: more ribs in two rows from the first one on, the middle ones largest, each leaning its own way; some are gone, some snapped off. row: how many pairs, how far apart, how far across (shares of the size)
function rgRow(m,K,a){const[n,gap,wide]=K.row,c=Math.cos(a),d=Math.sin(a),[,X,Z,s]=m.parts[0],o=[],h=j=>hash(Math.round(X*7+Z*3)+j*17),bend=(h(0)-.5)*.5;
 for(let i=0;i<n;i++)for(const e of[1,-1]){if(!i&&e>0||h(i*4+e+2)<.3)continue;const v=i*gap*s*(1+.3*(h(i+60)-.5)),u=(e>0?0:-2*wide*s)+bend*v*v/(s*1.5)+(h(i*3+e+90)-.5)*s*.08,g=s*(1-.09*i)*(.82+.3*h(i*5+e+30)),x=X+c*u+d*v,z=Z-d*u+c*v,k=K.m[Math.floor(h(i*7+e+120)*K.m.length)];
  o.push(rgLay({t:m.t,s:g,feet:[[x,z,K.f[0][2]*g]],parts:[[k,x,z,g,a+(e>0?0:PI)+(h(i*9+e+150)-.5)*.5]],free:K.free,roof:0,wall:true},K.pose,h(i*11+e+180)))}return o}
// all it blocks lies in its own chunk, on level land and clear of ore
function rgFits(m,cx,cy,N,L){for(const[x,y]of rgTiles(m)){const i=x-cx*CS,j=y-cy*CS;if(i<0||j<0||i>=CS||j>=CS)return false;if(L){const k=L.k[j*CS+i];if(k===1||k===2||k===4)return false}for(const n of N)if(Math.abs(n[0]-x)<=3&&Math.abs(n[1]-y)<=3)return false}return true}
// ---- what a landmark blocks, read from its model (v2.04) ----
// rgGrid(k): a model once, in its own sizes: for each cell of a fine grid which of 40 level slices lie inside it (bits a, b) and how high it reaches (hi).
// In a slice, whatever the walls go round is inside, so hollow stems, open undersides and overhangs all come out right.
// rgSolid(m): one landmark at its size, turn and tilt, in cells of RG_CELL metres. lo: how high above its ground it begins there (0 = stands on the ground, Infinity = nothing), wl: how high the wall is that a body meets.
// A tile with less than RG_WALK metres of room counts as stone (rgFoot). Where there is more, each machine fits as far as its own height (rgRoom, asked by canPlace).
const RG_CELL=.5,RG_WALK=2.5,RG_GN=176,RG_LV=Array.from({length:40},(_,i)=>.005*Math.pow(1.153,i)),RG_GRID={};
// a model's corners and triangles, straight from the packed data, so the land doesn't have to wait for the graphics card
function rgTri(k){const[o,nv,ni]=RGMIDX[k],a=Math.floor(o/3)*3,b=atob(RGMB64.slice(a/3*4,Math.ceil((o+nv*14+ni*2)/3)*4)),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);
 const d=new DataView(u.buffer),v=new Float32Array(nv*3),t=new Uint16Array(ni);for(let i=0;i<nv;i++)for(let c=0;c<3;c++)v[i*3+c]=d.getInt16(o-a+i*14+c*2,true)/16000;for(let i=0;i<ni;i++)t[i]=d.getUint16(o-a+nv*14+i*2,true);return{v,t}}
function rgGrid(k,tl){const key=tl?k+tl.join():k;if(RG_GRID[key])return RG_GRID[key];const{v,t}=rgTri(k),n=v.length/3,N=tl?80:RG_GN;
 if(tl){const cz=Math.cos(tl[0]),sz=Math.sin(tl[0]),cx=Math.cos(tl[1]),sx=Math.sin(tl[1]);for(let i=0;i<n;i++){const a=v[i*3],b=v[i*3+1],c=v[i*3+2];v[i*3]=a*cz-b*sz*cx+c*sz*sx;v[i*3+1]=a*sz+b*cz*cx-c*cz*sx+(tl[2]||0);v[i*3+2]=b*sx+c*cx}} // as put() tilts it (08-geom.js)
 let R=0;for(let i=0;i<n;i++)R=Math.max(R,Math.abs(v[i*3]),Math.abs(v[i*3+2]));R*=1.01;const E=2*R/N,A=new Uint32Array(N*N),B=new Uint32Array(N*N),hi=new Float32Array(N*N),row=[],NL=RG_LV.length,LK=1/Math.log(1.153); // the skin itself also counts at the level next to it: a thin shelf may lie between two
 
 for(let q=0;q<t.length;q+=3){const a=t[q]*3,b=t[q+1]*3,c=t[q+2]*3,ax=(v[a]+R)/E-.5,ay=v[a+1],az=(v[a+2]+R)/E-.5,bx=(v[b]+R)/E-.5,by=v[b+1],bz=(v[b+2]+R)/E-.5,dx=(v[c]+R)/E-.5,dy=v[c+1],dz=(v[c+2]+R)/E-.5,z0=Math.max(0,Math.ceil(Math.min(az,bz,dz))),z1=Math.min(N-1,Math.floor(Math.max(az,bz,dz)));
  const D=(bz-dz)*(ax-dx)+(dx-bx)*(az-dz);if(Math.abs(D)>1e-6)for(let j=z0;j<=z1;j++)for(let i=Math.max(0,Math.ceil(Math.min(ax,bx,dx))),ie=Math.min(N-1,Math.floor(Math.max(ax,bx,dx)));i<=ie;i++){const p=((bz-dz)*(i-dx)+(dx-bx)*(j-dz))/D,w=((dz-az)*(i-dx)+(ax-dx)*(j-dz))/D;if(p<-1e-6||w<-1e-6||p+w>1+1e-6)continue;const y=p*ay+w*by+(1-p-w)*dy;if(y>hi[j*N+i])hi[j*N+i]=y;if(y>.005){const k=Math.min(39,Math.round(Math.log(y*200)*LK));if(k<32)A[j*N+i]|=1<<k;else B[j*N+i]|=1<<(k-32)}}
  if(z0>z1)continue;const lw=Math.min(ay,by,dy),up=Math.max(ay,by,dy);for(let k=0;k<NL;k++){const y=RG_LV[k];if(y<lw)continue;if(y>up)break;const e=ay<y,f=by<y,g=dy<y;let u=0,Xa=0,Za=0,Xb=0,Zb=0,m;
   if(e!==f){m=(y-ay)/(by-ay);u++;if(e){Xa=ax+(bx-ax)*m;Za=az+(bz-az)*m}else{Xb=ax+(bx-ax)*m;Zb=az+(bz-az)*m}}if(f!==g){m=(y-by)/(dy-by);u++;if(f){Xa=bx+(dx-bx)*m;Za=bz+(dz-bz)*m}else{Xb=bx+(dx-bx)*m;Zb=bz+(dz-bz)*m}}if(g!==e){m=(y-dy)/(ay-dy);u++;if(g){Xa=dx+(ax-dx)*m;Za=dz+(az-dz)*m}else{Xb=dx+(ax-dx)*m;Zb=dz+(az-dz)*m}}
   if(u<2||Za===Zb)continue;const w=Za<Zb?1:-1;for(let j=Math.max(0,Math.ceil(Math.min(Za,Zb))),je=Math.min(N-1,Math.ceil(Math.max(Za,Zb))-1);j<=je;j++){const r=k*N+j;(row[r]||(row[r]=[])).push([Xa+(Xb-Xa)*(j-Za)/(Zb-Za),w])}}}
 for(let r=0;r<row.length;r++){if(!row[r])continue;const l=row[r].sort((a,b)=>a[0]-b[0]),k=Math.floor(r/N),j=r-k*N,M=k<32?A:B,bit=1<<(k&31);let w=0;for(const c of l)w+=c[1];if(w){/* a gap in the model's skin: as the row beside it */if(j)for(let i=0;i<N;i++)M[j*N+i]|=M[(j-1)*N+i]&bit;continue}for(let n=0;n<l.length-1;n++){w+=l[n][1];if(w)for(let i=Math.max(0,Math.ceil(l[n][0])),ie=Math.min(N-1,Math.floor(l[n+1][0]));i<=ie;i++)M[j*N+i]|=bit}}
 return RG_GRID[key]={N,R,A,B,hi}}
function rgSolid(m){if(m.sol)return m.sol;const E=RG_CELL,tl=m.tilt[0]||m.tilt[1]?m.tilt:null,dy=m.pose?0:m.dy||0;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const G=m.parts.map(p=>{const g=rgGrid(p[0],tl),r=g.R*p[3]*1.42;x0=Math.min(x0,p[1]-r);x1=Math.max(x1,p[1]+r);z0=Math.min(z0,p[2]-r);z1=Math.max(z1,p[2]+r);return g});
 x0=Math.floor(x0/E)*E;z0=Math.floor(z0/E)*E;const nx=Math.ceil((x1-x0)/E)+1,nz=Math.ceil((z1-z0)/E)+1,lo=new Float32Array(nx*nz).fill(Infinity),wl=new Float32Array(nx*nz);
 m.parts.forEach((p,q)=>{const{N,R,A,B,hi}=G[q],s=p[3],c=Math.cos(p[4])/s,d=Math.sin(p[4])/s,k=N/(2*R),r=R*s*1.42,f=RG_LV.findIndex(v=>v*s+dy>=.25),ma=f<32?-1<<f:0,mb=f<32?-1:-1<<(f-32); // the lowest .25 m don't count: a thin skirt can be built over
  for(let j=Math.max(0,Math.floor((p[2]-r-z0)/E)),je=Math.min(nz-1,Math.ceil((p[2]+r-z0)/E));j<=je;j++)for(let i=Math.max(0,Math.floor((p[1]-r-x0)/E)),ie=Math.min(nx-1,Math.ceil((p[1]+r-x0)/E));i<=ie;i++){const X=x0+(i+.5)*E-p[1],Z=z0+(j+.5)*E-p[2],u=Math.floor((c*X-d*Z+R)*k),v=Math.floor((d*X+c*Z+R)*k);if(u<0||v<0||u>=N||v>=N)continue;const g=v*N+u,a=A[g]&ma,b=B[g]&mb,h=hi[g]*s+dy,o=j*nx+i;let y=Infinity;
   if(a||b){const n=a?31-Math.clz32(a&-a):63-Math.clz32(b&-b);y=n<=f?0:RG_LV[n]*s*.95+dy}if(y<lo[o])lo[o]=y;if((y<2.2||h<.7)&&h>wl[o])wl[o]=h}});
 return m.sol={x0,z0,nx,nz,lo,wl}}
// the least room over a tile: a cell at the tile's edge counts only with another one, so a corner that just reaches in doesn't
function rgOver(m,x,y){const s=rgSolid(m),n=S/RG_CELL,a=Math.round((x*S-s.x0)/RG_CELL),b=Math.round((y*S-s.z0)/RG_CELL);if(a+n<=0||b+n<=0||a>=s.nx||b>=s.nz)return Infinity;let p=Infinity,q=Infinity;for(let j=Math.max(0,b);j<Math.min(s.nz,b+n);j++)for(let i=Math.max(0,a);i<Math.min(s.nx,a+n);i++){const v=s.lo[j*s.nx+i],k=(i-a===1||i-a===2)&&(j-b===1||j-b===2);if(v<p){q=k?v:p;p=v}else if(v<q)q=v}return q}
const rgBase=m=>m.y??(m.y=gY(m.feet[0][0],m.feet[0][1])+(m.dy||0));
// tiles of its own chunk a landmark blocks
function rgTiles(m){if(m.tl)return m.tl;const s=rgSolid(m),o=[];for(let y=Math.floor(s.z0/S);y*S<s.z0+s.nz*RG_CELL;y++)for(let x=Math.floor(s.x0/S);x*S<s.x0+s.nx*RG_CELL;x++)if(rgOver(m,x,y)<RG_WALK)o.push([x,y]);return m.tl=o}
function rgFoot(x,y){if(!RG.on)return false;const cx=Math.floor(x/CS),cy=Math.floor(y/CS);if(rgHome(cx,cy))return false;const M=rgMarks(cx,cy);if(!M.some(m=>m.wall))return false;const k='f'+chK(cx,cy);let f=RG.land.get(k);if(!f){f=new Uint8Array(CS*CS);for(const m of M)if(m.wall)for(const[a,b]of rgTiles(m))f[(b-cy*CS)*CS+a-cx*CS]=1;RG.land.set(k,f)}return!!f[(y-cy*CS)*CS+x-cx*CS]}
// metres of room above a tile's own ground, under the caps and arches of its own and the neighbouring chunks
function rgRoom(x,y){if(!RG.on)return Infinity;const cx=Math.floor(x/CS),cy=Math.floor(y/CS);let r=Infinity;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)for(const m of rgMarks(cx+a,cy+b))if(m.wall){const v=rgOver(m,x,y);if(v<Infinity)r=Math.min(r,v+rgBase(m)-(m.dy||0)-gY((x+.5)*S,(y+.5)*S))}return r}
const rgLow=(t,x,y)=>(BH[t]||0)>RG_WALK&&rgRoom(x,y)<BH[t]?'Not enough room under the landmark':null;
{const _t=terrH;terrH=function(x,z){let h=_t(x,z);if(!RG.on)return h;const cx=Math.floor(x/CM),cy=Math.floor(z/CM);if(rgHome(cx,cy))return h;for(const m of rgMarks(cx,cy))if(m.pit){const y=rgPitY(m.pit,x,z);if(y>-90)h=Math.max(h,y-PL.H-gY(x,z))}else if(m.wall){const s=rgSolid(m),u=(x-s.x0)/RG_CELL-.5,v=(z-s.z0)/RG_CELL-.5,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=s.nx-1||j>=s.nz-1)continue;const a=j*s.nx+i,f=u-i,g=v-j,w=s.wl;h=Math.max(h,(w[a]*(1-f)+w[a+1]*f)*(1-g)+(w[a+s.nx]*(1-f)+w[a+s.nx+1]*f)*g)}return h}}
for(const K of RG_KIND)if(K)for(const k of K)for(const n of k.m)if(!k.tilt)if(k.s[1]>=RG_WALL){if(k.pose)for(let i=0;i<k.pose.n;i++)RG_TODO.push([n,k.pose,i]);else rgGrid(n)}
{const _w=rgWarm;rgWarm=function(x,y){_w(x,y);rgMarks(x,y);rgFoot(x*CS,y*CS)}}
// ---- pictures: a region's are fetched when it first comes into view ----
const RGT={};
const RG_LOW={5:1}; // regions whose light models (name+'_l') have a sheet of their own, made by models/lod
function rgPics(t){const all=RG_LOW[t]?6:3;if(RGT[t])return RGT[t].ok===all;const g=RGT[t]={ok:0},an=gl.getExtension('EXT_texture_filter_anisotropic'),small=matchMedia('(pointer:coarse)').matches,T=[];
 (RG_LOW[t]?['c','n','m','l_c','l_n','l_m']:['c','n','m']).forEach((k,i)=>{txRetry(()=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(new Error('tx/rg'+t+'_'+k));im.src='tx/rg'+t+'_'+k+'.webp'}).then(im=>createImageBitmap(im,Object.assign({premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:'flipY'},small?{resizeWidth:1024,resizeHeight:1024}:{}))).then(b=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0);T[i]=x;if(++g.ok===all){const d=MINTX.t.stone[3];MINTX.t['rg'+t]=[...T.slice(0,3),d];if(all>3)MINTX.t['rg'+t+'_l']=[...T.slice(3),d]}}),'region '+t)});return false}
// ---- drawing, at true heights ----
{const _m=mineralMeshes;mineralMeshes=function(){_m();minUnpack(RGMB64,RGMIDX)}}
// surface: sp sh highlight, mt how much sky it mirrors, d close-up picture [repeats a metre, depth], c overall tint
const RG_SURF=[null,null,{sp:.35,sh:34,mt:.3,d:[.4,.18],c:[.68,.64,.6]},{sp:.55,sh:90,mt:.6,d:[.3,.05],c:[.42,.45,.43]},{sp:.7,sh:60,mt:.55,d:[.4,.2],c:[.74,.69,.65]},{sp:.7,sh:40,mt:.5,d:[.8,.4],c:[1.1,1,1]},{sp:.2,sh:22,mt:.1,d:[.5,.5],c:[.9,.9,.95]}];
{const q={sp:.32,sh:30,mt:.16,d:[.35,.2],c:[.8,.79,.76]};RG_SURF.s=q;RG_SURF.j=q;RG_SURF.b={sp:.15,sh:16,mt:.06,d:[.35,.35],c:[.66,.65,.62]}}
{const q={sp:.25,sh:22,mt:.12,d:[.35,.35],c:[1.04,.97,.86]};for(const k of'pcvtk')RG_SURF[k]=q}
{const _o=matOf,z=[0,0,0];matOf=function(m){if(m[0]!=='r'||m[1]!=='g'||!RGMIDX[m])return _o(m);const q=RG_SURF[m[2]];return{tx:'rg'+m[2]+(RG_LOW[m[2]]&&m.endsWith('_l')?'_l':''),dt:q.d,rb:1,rs:1,ma:0,mf:0,ms:1,pd:z,pc:z,pl:z,cv:0,sp:q.sp,sh:q.sh,mt:q.mt,ss:q.ss||0,ew:1,es:.35,ec:[.6,.58,.55]}}}
{const q={sp:.35,sh:40,mt:.2,ss:-1,d:[.4,.2],c:[.74,.62,.54]};RG_SURF.f=RG_SURF.q=q;RG_SURF.y={...q,c:[.60,.50,.44]};RG_SURF.m={sp:.7,sh:80,mt:.6,d:[.4,.2],c:[.76,.64,.56]}}
RG_SURF.h=RG_SURF.g={sp:.9,sh:90,mt:.6,ss:1.35,d:[.3,.05],c:[.80,.88,.88]};{const q={sp:.9,sh:120,mt:.75,ss:1,d:[.3,.05],c:[.52,.60,.62]};for(const k of'wo')RG_SURF[k]=q}
// a small one with something built on it
function rgUnder(m){const[x,z]=m.feet[0],r=m.s*.3;for(let y=Math.floor((z-r)/S);y<=(z+r)/S;y++)for(let i=Math.floor((x-r)/S);i<=(x+r)/S;i++)if(grid.get(y*W+i))return true;return false}
// Small growth, rocks and rubble round the feet, so there is no hard line where a landmark meets the soil. The places are read from the model: cells that touch the ground beside cells that don't.
const RG_SEAM=[null,{p:'k',m:RG_L('k','ABCDEF'),every:.9,s:[.9,2.6]},{p:'j',m:RG_L('j','ABCDEF'),every:1.1,s:[.9,2.8],bank:1},{p:'g',m:RG_L('g','ABCDE'),every:1.2,s:[.8,2.8],bank:1},{p:'q',m:RG_L('q','ABCDE'),every:1.1,s:[.8,2.8],bank:1}];
function rgSeam(m){if(m.seam)return m.seam;const K=RG_SEAM[m.t],o=m.seam=[];if(!K||!m.wall&&!m.pit)return o;if(m.pit){const r=chRand(Math.round(m.feet[0][0]*8),Math.round(m.feet[0][1]*8),63);for(let n=0;n<40;n++){const a=r()*6.283,q=m.s*(.70+.14*r()),x=m.feet[0][0]+Math.cos(a)*q,z=m.feet[0][1]+Math.sin(a)*q,u=r();o.push([K.m[Math.floor(r()*K.m.length)],x,gY(x,z)-.05*u,z,K.s[0]+(K.s[1]-K.s[0])*u*u,r()*6.28,(r()-.5)*.3,(r()-.5)*.3,Math.floor(z/S)*W+Math.floor(x/S)])}return o}const s=rgSolid(m),r=chRand(Math.round(m.feet[0][0]*8),Math.round(m.feet[0][1]*8),63),low=(i,j)=>i>=0&&j>=0&&i<s.nx&&j<s.nz&&s.lo[j*s.nx+i]<.3,E=[];
 for(let j=0;j<s.nz;j++)for(let i=0;i<s.nx;i++)if(!low(i,j)&&(low(i-1,j)||low(i+1,j)||low(i,j-1)||low(i,j+1)))E.push([i,j]);
 for(let n=Math.min(48,Math.round(E.length*RG_CELL/K.every));n>0&&E.length;n--){const[i,j]=E[Math.floor(r()*E.length)],x=s.x0+(i+r())*RG_CELL,z=s.z0+(j+r())*RG_CELL,u=r();o.push([K.m[Math.floor(r()*K.m.length)],x,gY(x,z)-.05*u,z,K.s[0]+(K.s[1]-K.s[0])*u*u*(m.s>8?1:.6),r()*6.28,(r()-.5)*.35,(r()-.5)*.35,Math.floor(z/S)*W+Math.floor(x/S)])}return o}
// soil blown up against what has lain there for long (RG_SEAM bank), at every fourth piece of clutter; before the ground is drawn, which is what the heaps are made of
function rgBank(){if(!RG.on)return;const a=Math.floor(P.x/CM),b=Math.floor(P.z/CM);for(let y=b-1;y<=b+1;y++)for(let x=a-1;x<=a+1;x++)for(const m of rgMarks(x,y)){const K=RG_SEAM[m.t];if(!K||!K.bank||!m.wall||Math.hypot(m.feet[0][0]-P.x,m.feet[0][1]-P.z)>m.s*.7+60)continue;const l=rgSeam(m);for(let i=0;i<l.length;i+=4){const q=l[i],R=.8+q[4]*.8;mgHeap(q[1],q[3],R,Math.min(5.2,m.s*.3+q[4]))}}}
function rgLmDraw(){if(!RG.on)return;const w=RG_TODO.pop();if(w)rgGrid(w[0],rgPose(...w));const a=Math.floor(P.x/CM),b=Math.floor(P.z/CM);LAYER='lm';let any=false;
 for(let y=b-CH_SEEN;y<=b+CH_SEEN;y++)for(let x=a-CH_SEEN;x<=a+CH_SEEN;x++){if(rgBehind((x+.5)*CM,(y+.5)*CM,100))continue;for(const m of rgMarks(x,y)){const d=Math.hypot(m.feet[0][0]-P.x,m.feet[0][1]-P.z);if(d>m.s*28||rgBehind(m.feet[0][0],m.feet[0][1],m.s))continue;const sh=m.parts[0][0][2];if(!rgPics(sh)||!m.wall&&!m.pit&&rgUnder(m))continue;any=true;
   const h=rgBase(m),far=d>m.s*9+60&&RGMIDX[m.parts[0][0]+'_f'],l=far?'_f':d>m.s*2.6+32?'_l':'',c=RG_SURF[sh].c;GB=m.pit?.16:.15+Math.min(.8,m.s*.05);for(const q of m.parts)put(q[0]+l,q[1],h,q[2],q[4],m.tilt[0],m.tilt[1],q[3],q[3],q[3],c,0);
   if(d<m.s+45&&RG_SEAM[m.t]&&rgPics(RG_SEAM[m.t].p)){GB=.22;for(const q of rgSeam(m))if(!grid.get(q[8]))put(d<m.s*.5+18?q[0]:q[0]+'_l',q[1],q[2],q[3],q[5],q[6],q[7],q[4],q[4],q[4],RG_SURF[RG_SEAM[m.t].p].c,0)}}}
 GB=0;if(any){LV=0;dlSet(U);flush('lm',false);LV=-999;dlSet(U)}LAYER=''}
