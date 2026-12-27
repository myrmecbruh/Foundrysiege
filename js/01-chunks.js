// ---------- the endless world (v1.85) ----------
// The world is cut into chunks of CS x CS tiles that are made from the map's seed when someone comes near, and dropped again when everybody has left and nothing is built there.
// Tile coordinates run both ways without end (negative ones too). The starting area is the old map: tiles 0..HW, 0..HH, made by newGame() and always kept.
//   tile number i = y*W+x. W is only the stride: use tX(i), tY(i) to get back, never % and /, and Math.floor, never |0, to turn metres into tiles.
//   grid, rock, ore, LG are TileMaps: grid.get(i), grid.set(i,v). There is no edge to check against; a tile whose chunk isn't loaded has nothing on it.
// Three rings around every player: rock and ore exist CH_LAND chunks out, ground pictures CH_SEEN out (06-ground2d.js), plants only as far as they are drawn (16-grass.js).
// Chunks load round every point chFocus() returns, so more players only have to be added there.
class TileMap{constructor(){this.m=new Map()}get(i){const v=this.m.get(i);return v===undefined?null:v}set(i,v){if(v)this.m.set(i,v);else this.m.delete(i)}}
const tY=i=>Math.round(i/W),tX=i=>i-Math.round(i/W)*W,lY=i=>Math.round(i/(2*W)),lX=i=>i-Math.round(i/(2*W))*2*W;
const CS=48,CM=CS*S,CH_LAND=5,CH_SEEN=3,CH_N=2*CH_SEEN+1,GEN_V=16; // GEN_V: raise it when chunks come out differently, and keep the old way for older saves (2 = flat land beyond the plateau: RG.on = false; 3 = no region ores: RG.dep = false; 4 = landmarks blocked round circles, see RG.spare; 15 = deposits stood one by one, see RG.solo)
const chK=(cx,cy)=>cy*65536+cx,chAt=(x,y)=>chunks.get(chK(Math.floor(x/CS),Math.floor(y/CS))),inHome=(x,y)=>x>=0&&y>=0&&x<HW&&y<HH,mod=(a,n)=>((a%n)+n)%n;
let chunks=new Map(),oreD=new Map(),chCount=0; // oreD: what is left in ore nodes of dropped chunks, tile number -> amount
let nodeB=new Map(),rockB=new Map(); // tile -> the ore node within 2 tiles; 4x4-tile cell -> stone models standing in it
const chFocus=()=>allP().map(p=>[p.x,p.z]);
// ---- what the seed puts into a chunk. Pure: the same whatever has been loaded before ----
function chRand(cx,cy,k){let s=(Math.imul(mapSeed^0x51ED270B,0x9E3779B1)^Math.imul(cx+k*977,0x85EBCA77)^Math.imul(cy-k*131,0xC2B2AE3D))|0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// stone fields: as many as in the starting area on average, but some stretches are stonier than others
let chBl=new Map(),chBlS=null;function chBlobs(cx,cy){if(chBlS!==mapSeed||chBl.size>4000){chBl=new Map();chBlS=mapSeed}const k=chK(cx,cy);let a=chBl.get(k);if(a)return a;a=[];if(!(cx>=0&&cy>=0&&cx*CS<HW&&cy*CS<HH)){const r=chRand(cx,cy,1),n=Math.round(11*vnoise(cx+.5+(mapSeed%991),cy+.5,2.7));for(let i=0;i<n;i++)a.push([(cx+r())*CS,(cy+r())*CS,1+r()*2.6])}chBl.set(k,a);return a}
const CH_ORE=['io','co','coal','io','co','io','coal','co','io','co','coal','io','co','io']; // the same mix as in the starting area
// before v2.73 every chunk had two or three deposits, each on its own. Chunks somebody had built in by then keep them (RG.solo), and so does the flat land of the oldest saves
function chSolo(cx,cy){const k=chK(cx,cy);let a=[];const r=chRand(cx,cy,2),n=2+(r()<.4),level=q=>{for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(plK(q[0]+i,q[1]+j))return false;return true},free=q=>!plK(q[0]-2,q[1]-2)&&!plK(q[0]+2,q[1]-2)&&!plK(q[0]-2,q[1]+2)&&!plK(q[0]+2,q[1]+2);
 for(let t=0;t<40&&a.length<n;t++){const x=cx*CS+7+Math.floor(r()*(CS-14)),y=cy*CS+7+Math.floor(r()*(CS-14)),q=[x,y,CH_ORE[Math.floor(r()*CH_ORE.length)],3000+Math.floor(r()*2000)];if(!a.some(o=>Math.hypot(o[0]-x,o[1]-y)<14)&&(!RG.on||level(q)))a.push(q)}if(!RG.on)a=a.filter(free);else if(RG.dep&&!RG.keep.has(k))for(const q of a){const w=rgW(q[0]+.5,q[1]+.5);let t=0;for(let i=1;i<=RG_N;i++)if(w[i]>.7)t=i;if(t){q[2]=RG_ORE[t];break}} // the first deposit of a chunk is the region's own mineral
 return a}
// Deposits stand in clusters of one kind (v2.73; user: "cluster ore nodes (except starting 3)"). A block of 2 x 2 chunks has two clusters in two of its chunks (one where little of the block is left beside the plateau):
// the region's own mineral, and iron, copper or coal. The kinds go through CH_ORE from block to block, so that none is ever far away. As much ore as before in all.
const ORC={gap:7,step:3,R:13,own:[3,6],ore:[4,8]}; // tiles between neighbours, and how much more at most; from the first deposit to the last; deposits in a cluster [fewest, most]
// n places round x, y, each beside one that is there already
function clGrow(r,x,y,n,ok){const a=[[x,y]];for(let t=0;t<90&&a.length<n;t++){const o=a[Math.floor(r()*a.length)],b=r()*2*PI,d=ORC.gap+.5+r()*ORC.step,u=Math.round(o[0]+Math.cos(b)*d),v=Math.round(o[1]+Math.sin(b)*d);if(Math.hypot(u-x,v-y)<=ORC.R&&a.every(p=>Math.hypot(p[0]-u,p[1]-v)>=ORC.gap)&&ok(u,v))a.push([u,v])}return a}
const clH=(x,y)=>gY((x+.5)*S,(y+.5)*S),clFlat=(x,y)=>{for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(plK(x+i,y+j))return false;return true};
// the clusters of one block: chunk number -> its deposits. The chunk that may hold a ruin comes last (99-ruins.js). A piece at a time, for rgWarm
function*clBlockG(bx,by){const r=chRand(bx,by,3),out=new Map(),left=[],A=[[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>[bx*2+a,by*2+b,r()]).filter(c=>!rgHome(c[0],c[1])&&!RG.solo.has(chK(c[0],c[1]))),big=c=>typeof ruKind==='function'&&ruKind(c[0],c[1])&&!ruPod(ruKind(c[0],c[1]))?1:0;
 A.sort((a,b)=>big(a)-big(b)||a[2]-b[2]);const want=A.length>2?2:Math.min(1,A.length);let own=false,m=mod(bx+5*by+mapSeed,CH_ORE.length);
 const kind=(t,c,a)=>{if(t)own=true;const o=t?RG_ORE[t]:CH_ORE[m++%CH_ORE.length];out.set(chK(c[0],c[1]),a.map(p=>[p[0],p[1],o,3000+Math.floor(r()*2000)]))};
 for(const c of A){if(out.size>=want)break;const x0=c[0]*CS,y0=c[1]*CS;let best=null,bt=0;
  for(let n=0;n<40&&(!best||best.length<3);n++){if(n%2===0)yield;const x=x0+7+Math.floor(r()*(CS-14)),y=y0+7+Math.floor(r()*(CS-14));if(!clFlat(x,y))continue;const w=rgW(x+.5,y+.5);let t=0;if(!own)for(let i=1;i<=RG_N;i++)if(w[i]>.7)t=i;const z=t?ORC.own:ORC.ore,h=clH(x,y);
   const a=clGrow(r,x,y,z[0]+Math.floor(r()*(z[1]-z[0]+1)),(u,v)=>u>=x0+5&&v>=y0+5&&u<x0+CS-5&&v<y0+CS-5&&clFlat(u,v)&&Math.abs(clH(u,v)-h)<.3&&(!t||rgW(u+.5,v+.5)[t]>.7));if(!best||a.length>best.length){best=a;bt=t}}
  if(best&&best.length>2)kind(bt,c,best);else if(best)left.push([bt,c,best])}
 left.sort((a,b)=>b[2].length-a[2].length);for(const[t,c,a]of left)if(out.size<want)kind(own?0:t,c,a); // cramped land: better a small one than none
 return out}
let chNd=new Map(),chNdS=null;function chNodes(cx,cy){if(chNdS!==mapSeed||chNd.size>4000){chNd=new Map();chNdS=mapSeed}const k=chK(cx,cy);let a=chNd.get(k);if(a)return a;
 if(!RG.on||!RG.dep||RG.solo.has(k))a=chSolo(cx,cy);else{const bx=Math.floor(cx/2),by=Math.floor(cy/2),b='b'+chK(bx,by);let q=chNd.get(b);if(!q)chNd.set(b,q=rgRun(clBlockG(bx,by)));a=q.get(k)||[]}
 chNd.set(k,a);return a}
function chRock(x,y){if(plK(x,y))return false;const cx=Math.floor(x/CS),cy=Math.floor(y/CS);for(const n of chNodes(cx,cy))if(Math.abs(n[0]-x)<=2&&Math.abs(n[1]-y)<=2)return false;const j=(hash(y*7919+x*31)-.5)*.9;
 for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)for(const q of chBlobs(cx+a,cy+b))if(Math.abs(q[0]-x)<5&&Math.abs(q[1]-y)<5&&Math.hypot(x+.5-q[0],y+.5-q[1])<q[2]+j)return true;return false}
const isRock=(x,y)=>inHome(x,y)?!!rock.get(y*W+x):chRock(x,y);
// the stone models standing on a rock tile: [x, z, width, height, turn, shape, tilt, tilt, colour, tile]
function rockModels(x,y,out){let ox=0,oz=0,nb=0;const i=y*HW+x,tn=RG.on&&!rgHome(Math.floor(x/CS),Math.floor(y/CS))?rgMix(rgW(x,y),RG_STONE,RG_STONE[0]):RG_STONE[0];for(let d=0;d<4;d++)if(isRock(x+DX[d],y+DY[d])){ox+=DX[d];oz+=DY[d];nb++}
 const n=nb>=2&&hash(i*3)<.4?2:1;for(let k=0;k<n;k++){const h=hash(i*3+k*17),sz=S*(n>1?.8:1)*(.95+nb*.09+h*.12),sh=.82+hash(i*13+k)*.3,jx=(hash(i*5+k)-.5)*.25+ox*.18+(n>1?(k?.22:-.22):0),jz=(hash(i*7+k)-.5)*.25+oz*.18+(n>1?(k?-.12:.12):0);
  out.push([(x+.5+jx)*S,(y+.5+jz)*S,sz,sz*(.6+nb*.12+hash(i*11+k)*.45),hash(i*19+k)*6.283,((nb>=3&&hash(i*41+k)<.42||hash(i*41+k)<.06?ROCKLOW:0)+hash(i*23+k)*ROCKLOW)|0,(hash(i*29+k)-.5)*.16,(hash(i*31+k)-.5)*.16,[sh*tn[0],sh*tn[1],sh*tn[2]*(.97+hash(i*37+k)*.06)],y*W+x])}}
// a node's own number for picking its crystals: the same as before the world grew
const nI=n=>mod(n[1]*HW+n[0],1<<24);
const rcK=(x,z)=>Math.floor(z/8)*W+Math.floor(x/8);
// stones whose middle is within r metres (or a little more)
function rocksBy(x,z,r,f){for(let b=Math.floor((z-r)/8);b<=Math.floor((z+r)/8);b++)for(let a=Math.floor((x-r)/8);a<=Math.floor((x+r)/8);a++){const l=rockB.get(b*W+a);if(l)for(const q of l)f(q)}}
// the live ore node on or right beside a tile
const nodeBy=(x,y)=>{const n=nodeB.get(y*W+x);return n&&Math.abs(n[0]-x)<=1&&Math.abs(n[1]-y)<=1&&ore.get(n[1]*W+n[0])?n:null};
// ---- loading and dropping ----
function chLoad(cx,cy){const k=chK(cx,cy);let c=chunks.get(k);if(c)return c;const x0=cx*CS,y0=cy*CS,home=inHome(x0,y0);c={cx,cy,k,home,nodes:[],tiles:[],rocks:[],cv:null,base:null,cl:null,fl:null};chunks.set(k,c);chCount++;
 if(home)c.nodes=homeN.filter(n=>n[0]>=x0&&n[0]<x0+CS&&n[1]>=y0&&n[1]<y0+CS);
 else for(const q of chNodes(cx,cy)){const n=q.slice(),i=n[1]*W+n[0],a=oreD.has(i)?oreD.get(i):n[3];oreD.delete(i);c.nodes.push(n);if(a>0)ore.set(i,{t:n[2],a})}
 for(let y=y0;y<y0+CS;y++)for(let x=x0;x<x0+CS;x++){const f=!home&&rgFoot(x,y);if(f||isRock(x,y)){c.tiles.push(y*W+x);rock.set(y*W+x,1);if(!f)rockModels(x,y,c.rocks)}}
 for(const r of c.rocks){const q=rcK(r[0],r[1]),l=rockB.get(q);if(l)l.push(r);else rockB.set(q,[r])}
 for(const n of c.nodes){if(!home)nodes.push(n);for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)nodeB.set((n[1]+j)*W+n[0]+i,n)}return c}
const rockOut=r=>{const q=rcK(r[0],r[1]),l=rockB.get(q);if(!l)return;const a=l.filter(o=>o!==r);if(a.length)rockB.set(q,a);else rockB.delete(q)};
// amounts that differ from what the seed gives
function chOre(c,out){if(c.home)return;for(const n of c.nodes){const i=n[1]*W+n[0],o=ore.get(i),a=o?o.a:0;if(a!==n[3])out.set(i,a)}}
function chDrop(c){chOre(c,oreD);for(const i of c.tiles)rock.set(i,0);c.rocks.forEach(rockOut);for(const n of c.nodes){ore.set(n[1]*W+n[0],null);nodes.splice(nodes.indexOf(n),1);for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)nodeB.delete((n[1]+j)*W+n[0]+i)}chunks.delete(c.k)}
// stone cleared away for good (a fabricator lands on it)
function rockClear(x,y){const i=y*W+x;if(!rock.get(i))return;rock.set(i,0);const c=chAt(x,y);if(!c)return;c.tiles=c.tiles.filter(t=>t!==i);c.rocks=c.rocks.filter(r=>r[9]!==i||(rockOut(r),false));rocksL=rocksL.filter(r=>r[9]!==i)}
const chHere=(x,y)=>!!chAt(x,y);
let homeN=[],chLast='',chQ=[]; // chQ: chunks of the outermost ring still to be loaded, one a frame (v2.27)
// a new map: forget every chunk. rock, ore and nodes hold the starting area
function chReset(od){homeN=nodes.slice();chunks=new Map();oreD=od||new Map();gvSlots=[];nodeB=new Map();rockB=new Map();chLast='';chQ=[];for(let y=-1;y<=HH/CS;y++)for(let x=-1;x<=HW/CS;x++)chLoad(x,y)}
// call it as often as you like: it only works when somebody has crossed into another chunk
function chTick(){const F=chFocus().map(p=>[Math.floor(p[0]/CM),Math.floor(p[1]/CM)]),k=F.join(';');if(k===chLast){if(chQ.length)chLoad(...chQ.pop());return}chLast=k;chQ=[];
 // walking on: the outermost ring can wait, it is nowhere near being seen. Somewhere new: everything at once
 for(const[a,b]of F){const far=[];for(let y=b-CH_LAND;y<=b+CH_LAND;y++)for(let x=a-CH_LAND;x<=a+CH_LAND;x++)if(!chunks.has(chK(x,y))){if(Math.max(Math.abs(x-a),Math.abs(y-b))===CH_LAND)far.push([x,y]);else chLoad(x,y)}if(far.length>4*CH_LAND+2)for(const q of far)chLoad(...q);else chQ.push(...far)}
 const keep=new Set();for(const b of blds)for(const[x,y]of[[b.x,b.y],[b.x+b.fw,b.y+b.fh]])keep.add(chK(Math.floor(x/CS),Math.floor(y/CS)));for(const w of wrecks.values())keep.add(chK(Math.floor(w.x/CS),Math.floor(w.y/CS)));
 for(const c of[...chunks.values()])if(!(c.cx>=-1&&c.cy>=-1&&c.cx<=HW/CS&&c.cy<=HH/CS)&&!keep.has(c.k)&&F.every(([a,b])=>Math.max(Math.abs(a-c.cx),Math.abs(b-c.cy))>CH_LAND+2))chDrop(c);
 const[a,b]=F[0];rocksL=[];for(let y=b-2;y<=b+2;y++)for(let x=a-2;x<=a+2;x++){const c=chunks.get(chK(x,y));if(c)for(const r of c.rocks)rocksL.push(r)}gvDirty=true} // rocksL: the stones near you, for drawing
