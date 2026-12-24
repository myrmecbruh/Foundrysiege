// ---------- the starting plateau (v1.88, roadmap phase 2) ----------
// The starting area stands PL.H metres above the land around it, on cliffs, with three ramps down. The shape comes from the map's seed.
// HOW HEIGHT WORKS, for all code: every height in the game (P.y, belts, machines, drones, shots, effects) is still counted from the ground right below that point.
//   gY(x, z) = how high the ground lies there, in metres: 0 on the plateau, -PL.H below, in between on ramps and cliffs. "True" height = height + gY.
//   The shaders add gY themselves (LIFT_GLSL, uniform uLft), so anything drawn at height 0 lies on the ground wherever it is.
//   The heights reach the shaders as one picture of the land round you (RG.tex in 01-regions.js), which also holds the raised land further out.
//   Only straight lines through the air need true heights: eye() is true, so aim rays are true; raySph(), proj(), sees() and rayGround() handle it.
//   Effects born at a true position set SPT=1 while they are made (75-flashes.js). The tool in your hands is drawn with LV=0: its places are true already.
// Tiles: plK(x,y) = 0 flat, 1 cliff (nobody walks up it, nothing is built on it), 2 ramp (belts and walls only), 3 flat but kept clear of stone and ore, 4 a hollow (86-landmarks.js, rgPit) or deep liquid: one can go there, nothing is built, 5 shallows: flat and built on like 0, no stone or ore (01-water.js).
// A save from before v1.88 with something built where the cliffs would stand keeps its flat land (PL.on = false).
const FM=48,FW=HW+2*FM,FHH=HH+2*FM; // tiles round the starting area that belong to the plateau map and to the drones' way-finding (02-flow.js)
const PL={on:false,H:12,E:11,L:18,nx:FW*2+1,ny:FHH*2+1,h:null,k:null,ramps:[],vao:null,n:0,cv:null,dirty:false};
let LV=0,SPT=0; // LV: what the shaders add: -999 = the ground's height, else that many metres
const plK=(x,y)=>!PL.on?0:x<-FM||y<-FM||x>=HW+FM||y>=HH+FM?rgK(x,y):PL.k[(y+FM)*FW+x+FM];
function gY(x,z){if(!PL.on)return 0;x+=FM*S;z+=FM*S;if(!(x>=0&&z>=0&&x<PL.nx-1&&z<PL.ny-1))return RG.on?rgY(x-FM*S,z-FM*S):-PL.H;const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,h=PL.h,a=j*PL.nx+i,b=a+PL.nx;return(h[a]*(1-u)+h[a+1]*u)*(1-v)+(h[b]*(1-u)+h[b+1]*u)*v}
const LIFT_GLSL=`uniform highp sampler2D uHt;uniform float uLft;uniform vec2 uLc;
float gHt(vec2 p){vec2 q=abs(p-uLc);if(max(q.x,q.y)>${(CH_N*CM/2-1).toFixed(1)})return p.x>0.&&p.y>0.&&p.x<${(HW*S).toFixed(1)}&&p.y<${(HH*S).toFixed(1)}?0.:${(-PL.H).toFixed(1)};vec2 f=fract(p);q=floor(p);ivec2 i=ivec2(mod(q,${(CH_N*CM).toFixed(1)})),j=ivec2(mod(q+1.,${(CH_N*CM).toFixed(1)}));
 return mix(mix(texelFetch(uHt,i,0).r,texelFetch(uHt,ivec2(j.x,i.y),0).r,f.x),mix(texelFetch(uHt,ivec2(i.x,j.y),0).r,texelFetch(uHt,j,0).r,f.x),f.y);}
float gH(vec2 p){return uLft>-900.?uLft:gHt(p);}
`;
// tells the program in use where the ground is; u = its table of uniform places
function plSet(u){if(u._lf===undefined){const p=gl.getParameter(gl.CURRENT_PROGRAM);u._lf=gl.getUniformLocation(p,'uLft');u._lc=gl.getUniformLocation(p,'uLc');gl.uniform1i(gl.getUniformLocation(p,'uHt'),4)}gl.uniform1f(u._lf,LV);gl.uniform2f(u._lc,RG.pc[0],RG.pc[1])}
// ---- shape ----
const plS=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
// a ramp's own directions: u = tiles out from the side of the starting area, v = tiles along it
const plUV=(r,x,y)=>r.s===0?[-x,y-r.c]:r.s===1?[x-HW,y-r.c]:r.s===2?[-y,x-r.c]:[y-HH,x-r.c];
const plXY=(r,u,v)=>r.s===0?[-u,r.c+v]:r.s===1?[HW+u,r.c+v]:r.s===2?[r.c+v,-u]:[r.c+v,HH+u];
const plHalf=u=>4+2.2*Math.max(0,Math.min(1,(u-PL.E)/PL.L)); // half a ramp's width: it spreads towards its foot
function plMake(on){PL.on=!!on;LV=0;chBlS=chNdS=null;PL.ramps=[];if(!on){RG.on=false;return}const r=chRand(7,-3,9),skip=Math.floor(r()*4),o=Math.abs(mapSeed)%7919,{H,E,L}=PL;
 for(let s=0;s<4;s++){const q=(r()-.5)*2;if(s!==skip)PL.ramps.push({s,c:s<2?HH/2+q*14:HW/2+q*24})}
 const h=PL.h=new Float32Array(PL.nx*PL.ny),core=new Uint8Array(PL.nx*PL.ny);
 for(let j=0,i=0;j<PL.ny;j++)for(let n=0;n<PL.nx;n++,i++){const x=n/2-FM,y=j/2-FM,qx=Math.abs(x-HW/2)-HW/2+12,qy=Math.abs(y-HH/2)-HH/2+12,sd=Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-12;
  if(sd<6){h[i]=0;continue}
  let off=7.5+9*vnoise(x+o,y+o,13)+1.6*(vnoise(x+o+90,y,2.6)-.5),up=-1;
  for(const q of PL.ramps){const[u,v]=plUV(q,x,y),a=Math.abs(v);if(u<0||a>14)continue;off+=(E-off)*(1-plS(6,11,a));const t=(u-E)/L;if(t>1||t<-.1)continue;
   const w=plHalf(u)+.8*(vnoise(x+o+40,y+o,3)-.5),f=.75*(1-t)+.25*(1-plS(0,1,t));up=Math.max(up,H*Math.min(1,f)*(1-plS(w,w+1.7,a)));if(t>=0&&a<=w)core[i]=1}
  const d=sd-off,wd=1.7+.9*vnoise(x+o,y+o+60,4);let g=d<=0?H:H*(1-plS(0,wd,d));
  if(d>0)g=Math.max(g,2.2*vnoise(x+o+7,y+o,3.3)*(1-plS(wd*.6,wd+2.2,d))); // broken stone heaped at the foot
  g=Math.max(g,up);h[i]=g>H-.01?0:g<.01?-H:g-H}
 // tiles
 const k=PL.k=new Uint8Array(FW*FHH);
 for(let y=0;y<FHH;y++)for(let x=0;x<FW;x++){const a=2*y*PL.nx+2*x;let lo=9,hi=-99,st=0,c=1;for(let j=0;j<3;j++)for(let i=0;i<3;i++){const p=a+j*PL.nx+i,v=h[p];lo=Math.min(lo,v);hi=Math.max(hi,v);if(i)st=Math.max(st,Math.abs(v-h[p-1]));if(j)st=Math.max(st,Math.abs(v-h[p-PL.nx]));if(!core[p]&&v<0&&v>-H)c=0}
  k[y*FW+x]=hi-lo<1e-4?0:c&&st<.6?2:1}
 // the land just past the cliffs and at each ramp's foot stays clear of stone and ore
 const near=k.slice();for(let y=0;y<FHH;y++)for(let x=0;x<FW;x++){const i=y*FW+x;if(k[i])continue;let c=0;for(let b=-2;b<=2&&!c;b++)for(let a=-2;a<=2;a++){const u=x+a,v=y+b;if(u>=0&&v>=0&&u<FW&&v<FHH&&near[v*FW+u]){c=1;break}}
  if(!c&&!inHome(x-FM,y-FM))for(const q of PL.ramps){const[u,v]=plUV(q,x-FM+.5,y-FM+.5);if(u>E+L-1&&u<E+L+15&&Math.abs(v)<12)c=1}
  if(c&&!inHome(x-FM,y-FM))k[i]=3}
 PL.dirty=true;PL.cv=null}
// does a straight line between two tile places cross a cliff?
function plCross(x0,y0,x1,y1){if(!PL.on)return false;const n=Math.ceil(Math.hypot(x1-x0,y1-y0)*2);for(let i=0;i<=n;i++)if(plK(Math.floor(x0+(x1-x0)*i/Math.max(1,n)),Math.floor(y0+(y1-y0)*i/Math.max(1,n)))===1)return true;return false}
// how far along a ray from o the ground is met (both true places), or null
function rayGround(o,f,max){if(!PL.on){if(f[1]>-1e-4)return null;const t=-o[1]/f[1];return t>max?null:t}
 let a=0;for(let t=.2;t<=max;t+=.2){if(o[1]+f[1]*t<=gY(o[0]+f[0]*t,o[2]+f[2]*t)){let b=t;for(let k=0;k<8;k++){const m=(a+b)/2;if(o[1]+f[1]*m<=gY(o[0]+f[0]*m,o[2]+f[2]*m))b=m;else a=m}return b}a=t}return null}
// may somebody with feet at height P.y walk on from here? Slopes up to about 40 degrees, or whatever is lower than the feet
function plStep(x0,z0,x1,z1){if(!PL.on)return true;const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz);if(l<1e-9)return true;return gY(x1+dx/l*.6,z1+dz/l*.6)-gY(x0,z0)-P.y<=.55}
// what may be built on a tile, or why not
let plErr=(t,x,y)=>{const k=plK(x,y);return k===1||k===4?'Too steep to build on':k===2&&!BELTY[t]&&t!=='wall'?'Only belts and walls fit on a ramp':null};
// ---- where the fabricators stand: past each ramp's foot, off to one side, then the other ----
const plNest=i=>{const n=PL.ramps.length,r=PL.ramps[i%n],p=plXY(r,PL.E+PL.L+9,[5,-5,0][Math.floor(i/n)%3]);return[Math.floor(p[0]),Math.floor(p[1])]};
// fabricators and drones of a save made before the plateau existed move down with the rest
function plAdopt(){nests=nests.slice(0,PL.ramps.length*3);nests.forEach((n,i)=>{const[x,y]=plNest(i);Object.assign(n,{x,y,cx:x+.5,cy:y+.5})});enemies=enemies.filter(e=>plK(Math.floor(e.x),Math.floor(e.y))!==1)}
// is anything in this save built where cliffs, ramps or fabricators would stand? L = [x, y, width, height] in tiles
const plFree=L=>L.every(([x,y,w,h])=>{for(let j=Math.floor(y);j<y+h;j++)for(let i=Math.floor(x);i<x+w;i++){const k=plK(i,j);if(k===1||k===2)return false;for(let q=0;q<PL.ramps.length*3;q++){const n=plNest(q);if(Math.abs(n[0]-i)<=2&&Math.abs(n[1]-j)<=2)return false}}return true});
// ---- drawing ----
// one mesh for the plateau's top, cliffs and ramps, in true metres; the land below is the big flat square of 11-render.js
function plMesh(){PL.dirty=false;const{h,nx,ny,H}=PL;if(!PL.vao){PL.vao=gl.createVertexArray();PL.vb=gl.createBuffer();PL.ib=gl.createBuffer()}
 const id=new Int32Array(nx*ny).fill(-1),v=[],ix=[],at=(i,j)=>{const a=j*nx+i;if(id[a]<0){id[a]=v.length/6;const x0=h[a-(i>0?1:0)],x1=h[a+(i<nx-1?1:0)],z0=h[a-(j>0?nx:0)],z1=h[a+(j<ny-1?nx:0)],n=[(x0-x1)/2,1,(z0-z1)/2],l=Math.hypot(...n);v.push(i-FM*S,h[a],j-FM*S,n[0]/l,n[1]/l,n[2]/l)}return id[a]};
 const quad=(i,j,s)=>{const a=at(i,j),b=at(i+s,j),c=at(i+s,j+s),d=at(i,j+s);if(s===1&&Math.abs(h[j*nx+i]-h[(j+1)*nx+i+1])>Math.abs(h[j*nx+i+1]-h[(j+1)*nx+i]))ix.push(a,d,b,b,d,c);else ix.push(a,c,b,a,d,c)};
 for(let y=0;y<FHH;y++)for(let x=0;x<FW;x++){const i=2*x,j=2*y,k=PL.k[y*FW+x];if(k===0||k===3){if(h[j*nx+i]>-H/2)quad(i,j,2);continue}for(let b=0;b<2;b++)for(let a=0;a<2;a++){const q=(j+b)*nx+i+a;if(Math.max(h[q],h[q+1],h[q+nx],h[q+nx+1])>-H)quad(i+a,j+b,1)}}
 gl.bindVertexArray(PL.vao);gl.bindBuffer(gl.ARRAY_BUFFER,PL.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);for(const l of[0,1]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,l*12)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,PL.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW);gl.bindVertexArray(null);PL.n=ix.length}
function plTick(){if(PL.on&&PL.dirty)plMesh();rgTick();LV=PL.on?-999:0}
function plDraw(){if(!PL.on||!PL.n)return;const A=(l,a,b,c,d)=>gl.vertexAttrib4f(l,a,b,c,d);A(2,0,0,0,0);A(3,1,0,0,0);A(4,0,1,0,0);A(5,0,0,1,0);A(6,0,0,0,1);A(7,1,1,1,0);for(const l of[8,9,10])A(l,0,0,0,0);gl.bindVertexArray(PL.vao);gl.drawElements(gl.TRIANGLES,PL.n,gl.UNSIGNED_INT,0);gl.bindVertexArray(null);if(RG.on)rgDraw()}
// the plateau on the minimap, 2 pixels a tile: darker land below, dark cliffs, pale ramps
function plMap(){if(PL.cv)return PL.cv;const c=PL.cv=document.createElement('canvas');c.width=FW*2;c.height=FHH*2;const g=c.getContext('2d');for(let y=0;y<FHH;y++)for(let x=0;x<FW;x++){const k=PL.k[y*FW+x],low=PL.h[2*y*PL.nx+2*x]<-PL.H/2;g.fillStyle=k===1?'#1c1712d0':k===2?'#d8c69a70':low?'#00000048':'#0000';g.fillRect(x*2,y*2,2,2)}return c}
