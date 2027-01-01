// ---------- climbing (v3.50) [gospel, Dec 31: climbers go over walls and cliffs; the higher the climb, the longer they are slow, easy targets; found by chance and paid for with Threat. Spikes on top of walls come later, with their own art] ----------
// The gene is climb (88-grow.js), its price and strength (EN[t].climb) and both speeds come from the user's enemy sheets. Everything else here is Claude's [slop].
// The way: climbers have a way to the HQ of their own (evClimb in 85-evolve.js, buildFlow(add,1)), where cliffs are open but dear and walls cost what climbing them takes.
// A climb is a line in the air, kept on the enemy: e.cw = {x,y: where it began, in tiles, u,v: which way, L: corners [metres along, metres up], i: the corner it comes from, d: metres past it, g: the ground's height there}. e.up = how high it is above the ground right under it.
//   Steep pieces go at climbing speed, down a little faster, the rest at walking speed but no faster than it climbs by much. No dodging and no biting on the way.
// Walls: what would bite a wall that is only in its way goes over it instead. A wall it came for, or one with a machine right behind it, is bitten like before.
// Cliffs: it climbs the outside of the rock models that hide the slope (clFace), or nobody could see it or shoot at it.
const CLB={v:.8,g:1.6,top:1.5,down:1.6,most:4,N:16,f:null}; // metres a second: v + g x strength; top: how much faster on the flat pieces at most; down: how much faster down; most: tiles of wall in a row; N, f: the rock faces
const clV=e=>(CLB.v+CLB.g*EN[e.t].climb)*Math.max(.5,(EN[e.t].z/.78)**.2),clCan=e=>EN[e.t].climb>0&&!EN[e.t].fly;
const clWall=b=>b&&!b.ghost&&!b.dead&&(b.t==='wall'||b.t==='stwall');
// over a wall, if there is room behind it
function clGo(e,b){if(e.cw||e.gd||!clCan(e)||!clWall(b)||[e.pt,e.mt,e.tg].includes(b))return false;const q=rectD(e,b);let u=q[0]-e.x,v=q[1]-e.y;if(Math.hypot(u,v)<.05){u=b.cx-e.x;v=b.cy-e.y}if(Math.abs(u)>=Math.abs(v)){u=Math.sign(u)||1;v=0}else{v=Math.sign(v);u=0}
 let x=Math.floor(q[0]-(u<0?.01:0)),y=Math.floor(q[1]-(v<0?.01:0)),h=0,n=0;for(;n<CLB.most;n++,x+=u,y+=v){const w=enB(y*W+x);if(!clWall(w))break;h=Math.max(h,BH[w.t]||3)}
 if(!n||solid(x,y))return false;const l=S*(u?Math.abs(x+.5-e.x):Math.abs(y+.5-e.y));clSet(e,u,v,[[0,0],[0,h],[l,h],[l,0]]);return true}
function clSet(e,u,v,L){e.cw={x:e.x,y:e.y,u,v,L,i:0,d:0,g:gY(e.x*S,e.y*S)};e.hd=Math.atan2(v,u)}
// how far the rock models stand out: for each of the four pieces a net of N x N over its width and 1.3 times its height, from its light version
function clFaces(){const N=CLB.N,raw=atob(CLIFFB64),u8=Uint8Array.from(raw,c=>c.charCodeAt(0)),dv=new DataView(u8.buffer);return CLB.f=[0,1,2,3].map(k=>{const[o,nv,nc]=CLIFFIDX['cliff'+k+'_l'],F=new Float32Array(N*N).fill(-9),P3=i=>{const a=o+dv.getUint16(o+nv*14+i*2,true)*14;return[0,2,4].map(j=>dv.getInt16(a+j,true)/16000)};
  for(let t=0;t<nc;t+=3){const A=P3(t),B=P3(t+1),C=P3(t+2);for(let i=0;i<=6;i++)for(let j=0;j<=6-i;j++){const a=i/6,b=j/6,c=1-a-b,p=[0,1,2].map(n=>A[n]*a+B[n]*b+C[n]*c),X=Math.floor((p[0]+.5)*N),Y=Math.floor(p[1]/1.3*N);if(X>=0&&X<N&&Y>=0&&Y<N)F[Y*N+X]=Math.max(F[Y*N+X],p[2])}}return F})}
// the rock's outside at height y (metres above the foot) on the line from (x,z) along (u,v), uphill: metres along it, 1e9 where there is no rock
function clFace(x,z,u,v,y){const N=CLB.N,f=CLB.f||clFaces();let m=1e9;if(CL.h!==PL.h)clPlace();for(const[cx,cz,a,k,sx,sy,sz]of CL.l){const dx=cx-x,dz=cz-z;if(dx*dx+dz*dz>625)continue;const ou=Math.sin(a),ov=Math.cos(a),c=-(ou*u+ov*v);if(c<.5)continue;const side=-dx*ov+dz*ou,Y=Math.floor(y/sy/1.3*N);if(Y>=N)continue;
  // where the line meets this piece's face: across it changes little, so its middle line is close enough
  const mid=(-dx*ou-dz*ov),t0=mid/c,X=Math.floor(((side+t0*(u*ov-v*ou))/sx+.5)*N);if(X<0||X>=N||!(f[k][Y*N+X]>-5))continue;m=Math.min(m,(mid-f[k][Y*N+X]*sz)/c)}return m}
// up a cliff on its way to (tx,ty): straight uphill, along the rock, and on to the first free flat tile
function clUp(e,tx,ty){const x=e.x*S,z=e.y*S,g=gY(x,z);let u=0,v=0;for(let a=0;a<16;a++)for(const r of[3,6]){const q=gY(x+Math.cos(a*PI/8)*r,z+Math.sin(a*PI/8)*r);u+=Math.cos(a*PI/8)*q;v+=Math.sin(a*PI/8)*q}const l=Math.hypot(u,v);if(l<.5)return false;u/=l;v/=l;
 let end=0;for(let s=1;s<18;s+=.5){const X=Math.floor((x+u*s)/S),Y=Math.floor((z+v*s)/S);if(gY(x+u*s,z+v*s)-g>3&&plK(X,Y)!==1){if(solid(X,Y)||solid(Math.floor((x+u*(s+1))/S),Math.floor((z+v*(s+1))/S)))return false;end=s+1;break}}if(!end)return false;
 const H=gY(x+u*end,z+v*end)-g,r=.25+.25*EN[e.t].z,L=[[0,0]];let s0=0;for(let i=0;i<=12;i++){const y=H*i/12;const s=clFace(x,z,u,v,y)-r;if(s<1e8)s0=Math.max(-6,Math.min(end-.5,s));/* no rock at this height: straight on up */L.push([s0,y])}
 L.push([end,H]);clSet(e,u,v,L.map(p=>p.map(c=>Math.round(c*100)/100)));return true}
function clStep(e,dt){const c=e.cw,V=clV(e),walk=Math.min(EN[e.t].spd*S,V*CLB.top);if(e.hit>0)e.hit-=dt;e.ph+=dt*10;e.hd=Math.atan2(c.v,c.u);
 while(dt>0&&c.i<c.L.length-1){const a=c.L[c.i],b=c.L[c.i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),up=(b[1]-a[1])/Math.max(l,.01),s=up>.3?V:up<-.3?V*CLB.down:walk,t=(l-c.d)/s;if(t<=dt){dt-=t;c.i++;c.d=0}else{c.d+=s*dt;dt=0}}
 const a=c.L[c.i],b=c.L[c.i+1]||a,l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=c.d/l,s=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k;e.x=c.x+c.u*s/S;e.y=c.y+c.v*s/S;e.up=Math.max(0,c.g+y-gY(e.x*S,e.y*S));if(c.i>=c.L.length-1){e.cw=null;e.up=0}}
{const _b=bite;bite=function(e,b){if(clGo(e,b))return;return _b.apply(this,arguments)};
 const _m=moveTo;moveTo=function(e,x,y,dt){if(clCan(e)&&!e.cw&&!e.gd){const l=Math.hypot(x-e.x,y-e.y)||1,k=Math.min(l,.6)/l,on=plK(Math.floor(e.x),Math.floor(e.y))===1;if(on||plK(Math.floor(e.x+(x-e.x)*k),Math.floor(e.y+(y-e.y)*k))===1){if(!on&&!(e.cn>time)){if(clUp(e,x,y))return;e.cn=time+2}
   // no room up there, or downhill: over the slope itself, as fast as it can climb
   const X=e.x*S,Z=e.y*S,g=Math.abs(gY(X+(x-e.x)/l*.4,Z+(y-e.y)/l*.4)-gY(X,Z))/.4;dt*=Math.min(1,clV(e)/Math.max(.01,g*EN[e.t].spd*(e.sp||1)*S))}}return _m(e,x,y,dt)};
 // how steeply it goes, read off its path, so a friend's screen shows it too
 const _e=enemy3,_a=foeAdd;let P0=0;enemy3=function(e,T){P0=0;if(clCan(e)){const y=(e.up||0)+gY(e.x*S,e.y*S),x=e.x*S,z=e.y*S;if(e._ct!==undefined&&T>e._ct){const d=y-e._cy,h=Math.hypot(x-e._cx,z-e._cz),to=(e.up||0)>.02&&Math.hypot(d,h)>1e-4?Math.max(-1.2,Math.min(1.35,Math.atan2(d,h))):0;e._cp=(e._cp||0)+(to-(e._cp||0))*(1-Math.exp(-(T-e._ct)*7))}e._ct=T;e._cx=x;e._cy=y;e._cz=z;P0=e._cp||0;if(Math.abs(P0)<.01)P0=0}_e.apply(this,arguments);P0=0};
 foeAdd=function(k,x,y,z,yaw,ph,pitch){if(!P0)return _a.apply(this,arguments);const a=[...arguments];a[6]=P0;P0=0;return _a(...a)}}
