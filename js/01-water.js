// ---------- lakes, ponds, valleys and streams (v2.29) [gospel: valleys, ponds, bodies of water and other liquids; shapes, sizes and amounts are Claude's] ----------
// Like the rest of the land it all comes from the map's seed alone, and only stands beyond the plateau map.
//   A block of 2 x 2 chunks is one of: table mountains (rgBlock), a stretch of valley, or a lake. Neighbouring valley blocks join, so valleys run on for hundreds of metres. A chunk with nothing in it may hold a pond.
//   wtDigG(cx,cy) = the land of such a chunk, in the form rgLand gives out, plus: e = metres inside the shore for each height (below 0 = on land), lv = the true height of the liquid's surface.
// Tile kinds: 0 the valley floor (build as anywhere), 2 gentle sides and shores (belts, pipes and walls), 5 shallows (flat, a hand's breadth of liquid: anything can be built, pumps work), 4 steep or deep (one can go there, nothing is built).
// What the liquid is depends on the region (WLQ). rgLiq(x,z) = metres of liquid at a place in metres, 0 = dry; rgLiqKind(x,y) = the number in WLQ at a tile, 0 = dry.
// Nothing here changes a block somebody had built in before v2.29 (RG.spare).
const WT={deep:6,lvl:.25,shelf:.5,lake:.2,pond:.3,float:1.15,on:true}; // deep: valley floor below the plain; lvl: surface below the ground beside it; shelf: bed of the shallows; float: where the bottom is further down than this below the surface, you swim
// by region: n name, map colour, pump: what a pump makes of it (FLUID, 93-pipes.js; 1 = water), bld: one can build in its shallows
const WLQ=[null,{n:'Reef water',m:'#3f7d5a',pump:1,bld:1},{n:'Bone milk',m:'#8fa39a',pump:1,bld:1},{n:'Old sea',m:'#1f7f93',pump:1,bld:1},{n:'Brine',m:'#b5705c',pump:1,bld:1},{n:'Ferrofluid',m:'#17131c',pump:'ferro',bld:1},{n:'Lava',m:'#e8641c',pump:'heat'}];
const wtO=()=>Math.abs(mapSeed)%7919,wtHome=(bx,by)=>rgHome(bx*2,by*2)||rgHome(bx*2+1,by*2)||rgHome(bx*2,by*2+1)||rgHome(bx*2+1,by*2+1);
const wtSpare=(x0,y0,n)=>RG.spare.some(([a,b,w,h])=>a+w>=x0-2&&b+h>=y0-2&&a<=x0+n+2&&b<=y0+n+2); // in tiles
// what a block is: 'v' valley, 'l' lake, null
function wtBlock(bx,by){if(!RG.on||!WT.on)return null;rgFresh();const key='w'+chK(bx,by);let q=RG.land.get(key);if(q!==undefined)return q;q=null;
 if(!wtHome(bx,by)&&rgMain((bx*2+1)*CS,(by*2+1)*CS)&&!wtSpare(bx*2*CS,by*2*CS,2*CS)){const o=wtO();if(rgNs(bx+o+.5,by+o+333.5,1.7)>.72)q='v';else if(chRand(bx,by,71)()<WT.lake)q='l'}
 RG.land.set(key,q);return q}
// ---- valleys: a winding line through each block, as short straight pieces [x0,z0,x1,z1] in metres ----
function wtSegs(bx,by){const key='s'+chK(bx,by);let L=RG.land.get(key);if(L)return L;L=[];RG.land.set(key,L);const B=2*CM,X=bx*B,Z=by*B,r=chRand(bx,by,72),c=[X+B/2+(r()-.5)*72,Z+B/2+(r()-.5)*72],E=[];
 // where it crosses into a neighbour: the same place seen from both sides
 for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(wtBlock(bx+a,by+b)==='v'){const k=chRand(Math.min(bx,bx+a),Math.min(by,by+b),a?73:74);if(k()<.34)continue;const q=(k()-.5)*84;E.push(a?[a>0?X+B:X,Z+B/2+q,-a,0]:[X+B/2+q,b>0?Z+B:Z,0,-b])}
 const ends=E.length>1?0:E.length?1:2,a0=r()*6.283;for(let i=0;i<ends;i++){let a=a0+i*(2.5+r()*1.2);if(E.length)a=Math.atan2(c[1]-E[0][1],c[0]-E[0][0])+(r()-.5)*1.4;const cl=(v,o)=>Math.max(o+48,Math.min(o+B-48,v)),p=[cl(c[0]+Math.cos(a)*52,X),cl(c[1]+Math.sin(a)*52,Z)];E.push([...p,0,0])}
 for(const e of E){const m=e[2]||e[3]?[e[0]+e[2]*36+e[3]*(r()-.5)*30,e[1]+e[3]*36+e[2]*(r()-.5)*30]:[(e[0]+c[0])/2+(r()-.5)*30,(e[1]+c[1])/2+(r()-.5)*30];let p=null;for(let n=0;n<=10;n++){const t=n/10,u=1-t,q=[u*u*e[0]+2*u*t*m[0]+t*t*c[0],u*u*e[1]+2*u*t*m[1]+t*t*c[1]];if(p)L.push([...p,...q]);p=q}}
 return L}
const wtLine=(S_,x,z)=>{let b=1e9;for(const[u,v,p,q]of S_){const e=p-u,f=q-v,t=Math.max(0,Math.min(1,((x-u)*e+(z-v)*f)/(e*e+f*f))),d=(x-u-e*t)**2+(z-v-f*t)**2;if(d<b)b=d}return Math.sqrt(b)};
// the bed: how deep below the ground beside it, e metres inside the shore. A step down, the shallows, then the deep
function wtBed(e,sh,max){if(e<=0)return 0;if(e<2)return WT.shelf*plS(0,2,e);if(e<=sh)return WT.shelf;return WT.shelf+(max-WT.shelf)*plS(sh,sh+max*4.2,e)}
// a round-ish body of liquid: metres inside its shore
function wtBlob(q,x,z){const o=wtO(),c=Math.cos(q.a),s=Math.sin(q.a),u=x-q.x,v=z-q.z,X=(c*u+s*v)/q.r,Z=(-s*u+c*v)/(q.r*q.f),l=Math.hypot(X,Z),k=Math.min(1,q.r/40);
 let e=(1-l)*q.r*Math.sqrt(q.f)+(rgNs(x+o+610,z+o,30*k)-.5)*26*k+(rgNs(x+o,z+o+870,9)-.5)*5*k;if(q.is)e=Math.min(e,Math.hypot(x-q.is[0],z-q.is[1])-q.is[2]+(rgNs(x+o+50,z+o+50,10)-.5)*7);return e}
function wtLake(bx,by){const key='k'+chK(bx,by);let q=RG.land.get(key);if(q)return q;const r=chRand(bx,by,75),B=2*CM,R=44+r()*22;q={x:(bx+.5)*B+(r()-.5)*10,z:(by+.5)*B+(r()-.5)*10,r:R,f:.72+r()*.28,a:r()*6.283,max:3.2+r()*2.4};
 if(R>50&&r()<.6){const a=r()*6.283;q.is=[q.x+Math.cos(a)*R*.3,q.z+Math.sin(a)*R*.3,9+r()*6]}RG.land.set(key,q);return q}
function wtPond(cx,cy){if(!WT.on||!rgT(cx,cy)||wtSpare(cx*CS,cy*CS,CS))return null;const r=chRand(cx,cy,76);if(r()>WT.pond)return null;const R=10+r()*r()*20,m=R*1.05+12;return{x:cx*CM+m+r()*(CM-2*m),z:cy*CM+m+r()*(CM-2*m),r:R,f:.7+r()*.3,a:r()*6.283,max:1.2+R*.07}}
// the land of a chunk that has any of these, or null
function*wtDigG(cx,cy){if(!WT.on)return null;const bx=Math.floor(cx/2),by=Math.floor(cy/2),t=wtBlock(bx,by),H=PL.H,n=CM+1,x0=cx*CM,z0=cy*CM,o=wtO();let bed,lv,fl=null;
 if(t==='v'){const near=[],m=62;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(wtBlock(bx+i,by+j)==='v')for(const s of wtSegs(bx+i,by+j))if(Math.max(s[0],s[2])>x0-m&&Math.min(s[0],s[2])<x0+CM+m&&Math.max(s[1],s[3])>z0-m&&Math.min(s[1],s[3])<z0+CM+m)near.push(s);if(!near.length)return null;
  const D=WT.deep;lv=-H-D-WT.lvl;fl=(x,z)=>{const d=wtLine(near,x+12*(rgNs(x+o,z+o+210,34)-.5)+2.6*(rgNs(x+o+77,z,9)-.5),z+12*(rgNs(x+o+410,z+o,34)-.5)+2.6*(rgNs(x,z+o+77,9)-.5)),fw=8.5+8*rgNs(x+o,z+o+940,46);if(d>fw+18)return[0,-9];const g=D*(1-plS(fw,fw+17,d));if(d>=fw)return[g,-9];
   // the stream down the middle, widening to pools here and there
   const w=3.1+8*plS(.52,.74,rgNs(x+o+150,z+o+150,38)),e=Math.min(w-wtLine(near,x+13*(rgNs(x+o+500,z+o,25)-.5),z+13*(rgNs(x+o,z+o+500,25)-.5)),(fw-1.5-d)*.8);return[g+wtBed(e,5+4*rgNs(x+o,z+o+30,20),1.9),e]}}
 else{const q=t==='l'?wtLake(bx,by):wtPond(cx,cy);if(!q)return null;lv=-H-WT.lvl;const reach=q.r*1.25+20;if(q.x+reach<x0||q.x-reach>x0+CM||q.z+reach<z0||q.z-reach>z0+CM)return null;
  fl=(x,z)=>{if(Math.hypot(x-q.x,z-q.z)>reach)return[0,-9];const e=wtBlob(q,x,z);return[wtBed(e,q.max>3?6+13*plS(.35,.75,rgNs(x+o,z+o+30,26)):4+3*rgNs(x+o,z+o+30,14),q.max),e]}}
 const h=new Float32Array(n*n),E=new Float32Array(n*n).fill(-9);let any=false;for(let j=0,i=0;j<n;j++,j%8||(yield))for(let m=0;m<n;m++,i++){const[g,e]=fl(x0+m,z0+j);h[i]=g<.012?-H:-H-g;E[i]=Math.max(-9,e);if(g>=.012)any=true}
 if(!any)return null;
 const k=new Uint8Array(CS*CS);let wet=false;for(let y=0;y<CS;y++,y%16||(yield))for(let x=0;x<CS;x++){const a=2*y*n+2*x;let lo=99,hi=-99,st=0;for(let j=0;j<3;j++)for(let i=0;i<3;i++){const p=a+j*n+i,v=h[p];if(v<lo)lo=v;if(v>hi)hi=v;if(i)st=Math.max(st,Math.abs(v-h[p-1]));if(j)st=Math.max(st,Math.abs(v-h[p-n]))}
  const w=lo<lv;if(w)wet=true;k[y*CS+x]=hi-lo<1e-4?(w?hi>lv-.4?5:4:0):st<.6&&lo>lv-.6?2:4;if(w&&!(WLQ[rgLiqR(cx*CS+x,cy*CS+y)]||WLQ[1]).bld)k[y*CS+x]=4}
 const c=k.slice();for(let y=0;y<CS;y++)for(let x=0;x<CS;x++)if(!c[y*CS+x])out:for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<CS&&Y<CS&&c[Y*CS+X]){k[y*CS+x]=3;break out}}
 return{h,k,t:rgT(cx,cy),cx,cy,dig:t||'p',lv,e:E,wet}}
// ---- asking about it ----
function rgLiqR(x,y){const w=rgW(x,y);let b=0,m=0;for(let n=1;n<=RG_N;n++)if(w[n]>m){m=w[n];b=n}return b}
function rgLiq(x,z){if(!RG.on)return 0;const L=rgLand(Math.floor(x/CM),Math.floor(z/CM));return L&&L.wet?Math.max(0,L.lv-gY(x,z)):0}
const rgLiqKind=(x,y)=>rgLiq((x+.5)*S,(y+.5)*S)>0?rgLiqR(x,y):0;
{const _p=rgPool;rgPool=(x,y)=>rgLiq(x*S,y*S)>0||_p(x,y); // brine pools of the plain and everything below: no plants, blue on the map
 // what a pump on a tile draws, null = nothing: water on a brine pool of the plain, the liquid itself in the shallows, and heat on the bank of lava, up to 2 tiles from it, as nothing stands in lava
 var wtPump=(x,y)=>{const k=rgLiqKind(x,y),f=k&&WLQ[k].pump;if(k)return plK(x,y)===5&&f&&f!=='heat'?f===1?'water':f:null;if(_p(x,y))return'water';if(!RG.on)return null;for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const q=rgLiqKind(x+u,y+v);if(q&&WLQ[q].pump==='heat')return'heat'}return null}}
