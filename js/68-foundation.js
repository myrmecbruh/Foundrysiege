// ---------- frames on bare ground get a foundation (v2.67) ----------
// An armoured skirt round the foot of a frame, bolted down by clamps (user's pick A). Looks only: no cost, no rule, nothing saved. Models: 67-foundation-data.js and tx/found_*, made by models/foundation.
// lip = 1 m of edge, reaching 29 cm out of the frame's own tiles (lipb: the same with other wear), cnr = outer corner.
const FNK={},FNFAR=70; // drawing keys; no foundation is drawn further off than this (metres)
// does this frame stand on bare ground? Over ore it has stilts. Anything else a frame can stand on goes in here.
function onBare(b){if(b.up)return false;for(let j=0;j<b.fh;j++)for(let i=0;i<b.fw;i++)if(!stFlo(0,b.x+i,b.y+j))return true;return false} // up: on legs over ore, or on an upper floor. A frame wholly on a floor laid on the ground needs none
// is there room for the edge on this square metre? Not where a belt, pipe, wall, machine, stone, ore or slope is
function fndFree(b,lx,ly){const x=lx>>1,y=ly>>1,i=y*W+x,k=plK(x,y);if(k===1||k===2||k===4||rock.get(i)||ore.get(i))return false;if(stFlo(0,x,y))return false;const o=laneAt(lx,ly);return!o||o===b}
// every piece of b's foundation: [drawing key, where]. Worked out again four times a second, for what is built next to it
function fndOf(b){const t=performance.now();if(b._fn&&t<b._fn.t)return b._fn.L;const L=[];if(onBare(b)){const nx=b.fw*S,ny=b.fh*S,x0=b.x*S,z0=b.y*S,port=new Set();
  for(const m of b.mods||[])if(m.face>=0&&m.face<4&&(m.k==='in'||m.k==='out'||m.k==='pport')&&!portH(b,m))port.add(portLane(b,m).join());
  // sides in turn: length, start, way along it; outwards is to the right of that way
  const Q=[[nx,x0,z0,1,0],[ny,x0+nx,z0,0,1],[nx,x0+nx,z0+ny,-1,0],[ny,x0,z0+ny,0,-1]].map(([n,x,z,u,v])=>{const F=[];for(let i=0;i<n;i++){const lx=Math.floor(x+u*(i+.5)+v*.5),ly=Math.floor(z+v*(i+.5)-u*.5);F.push(!port.has(lx+','+ly)&&fndFree(b,lx,ly))}return{n,x,z,u,v,F}});
  Q.forEach((q,k)=>{const{x,z,u,v,F}=q,at=(px,pz)=>[u,0,v,-v,0,u,0,1,0,px,0,pz];F.forEach((f,i)=>{if(f)L.push([hash(x*3+z*7+i*13+k)<.5?FNK.lip:FNK.lipb,at(x+u*i,z+v*i)])});
   if(F[0]&&Q[(k+3)%4].F.at(-1)&&fndFree(b,Math.floor(x-u*.5+v*.5),Math.floor(z-v*.5-u*.5)))L.push([FNK.cnr,at(x,z)])})}
 b._fn={t:t+200+hash(b.x*7+b.y)*100,L};return L}
function fndDraw(b){if(b.up||Math.hypot(b.cx*S-P.x,b.cy*S-P.z)>FNFAR||!txOK('found'))return;for(const[k,A]of fndOf(b))txPut(k,A,1,0,b.hit>0?.55:0,0)}
{const _f=frame3;frame3=function(b,T){_f(b,T);if(!txOK('frame'))return;TXG=GH?txTint(GH,GH[3]+.2):b.ghost?txTint([.45,.85,1],.25+.35*(b.wp||0)):0;try{fndDraw(b)}finally{TXG=0}}}
// a wreck's foundation stays where it was, some plates sprung loose
{const _w=wrBuild;wrBuild=function(w){const r=_w(w),b=w.src;if(!r||!FR[b.t]||b.up||!txOK('found'))return r;b._fn=null;
 fndOf(b).forEach(([k,A],n)=>{const s=w.x*977+w.y*131+n*41,q=[A[9],0,A[11]];r.P.push([k,hash(s)<.4?wrPose(A,wrTurn(s,.06,.22),q,[0,.02,0]):A,1])});return r}}
try{if(gl&&TXR.P)setInit('found',FNM,FNB64,FNK,'foundation')}catch(e){console.error('foundation model off:',e)}
