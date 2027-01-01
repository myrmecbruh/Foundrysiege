// ---------- ruins and artifacts (v2.55) [gospel: artifacts and ruins to find in the open world; everything about how they work is Claude's] ----------
// Your own kind was here before you: crashed ships (wrA to wrD), outposts (poA to poC) and supply pods (podA to podC) stand in the regions beyond the plateau, placed by the map's seed (ruPlace, called by rgMarksDo in 86-landmarks.js). They are landmarks: their models say what they block.
// Each has a place with a blinking lamp (RUH). Hold the Zapper on it to search the ruin; that works once.
// A ship gives a part for repairing yours, always the one you have found least of (shcoil, shnav, shnoz: used by the endings). Ships and outposts also hold an artifact of a theme the Lab still has packages for (lbWant in 99-research.js), and so does the first pod: the Survey glass. Other pods give some goods.
// An artifact is for the Lab: its theme's first package brings what the artifact itself does for good, ART.f: BOON (00-core.js) holds the factors. Ships and outposts add 1 Threat each.
// from: metres from the HQ before the first ship or outpost, and the first pod (user, Dec 25: "Further out!"; the metres are Claude's). RU: got, seen = sites by key 'chunk x,chunk y'; n = parts found so far; giv = artifacts handed out; art = understood ones; st = the one being studied {k, p}; thr = Threat from it. All saved in SV_W.ruins; the rest isn't.
const RU={B:2,from:[800,450],see:300,find:75,reach:9,study:60,pod:.10,got:{},seen:{},n:{shcoil:0,shnav:0,shnoz:0},giv:{},art:{},st:null,thr:0,p:{},said:-9};
const RUK={wrA:{n:'Crashed ship',big:16,t:6,thr:1,f:[[0,0,9.5],[-2.5,-8,4.5]],lamp:[-4.7,.2,1.3]},wrB:{n:'Crashed ship',big:14,t:6,thr:1,f:[[0,0,7.5]],lamp:[-3.9,-1.5,1.2]},poA:{n:'Abandoned outpost',big:15,t:6,thr:1,f:[[0,0,9],[-3.6,-13,5]],lamp:[0,4.9,3.7]},podA:{n:'Supply pod',big:3,t:3,thr:0,f:[[0,0,2.6]],lamp:[0,1.4,1.7]},
 wrC:{n:'Crashed ship',big:16,t:6,thr:1,f:[[0,0,6.5],[-12,1.5,5.5],[-6,0,5],[11.5,0,4.5]],lamp:[1.4,4.9,1.3]},wrD:{n:'Crashed ship',big:14,t:6,thr:1,f:[[0,0,9]],lamp:[1.2,-5.2,1.3]},poB:{n:'Abandoned outpost',big:14,t:6,thr:1,f:[[0,0,7.5],[-8.6,-3.5,4]],lamp:[0,6.6,3.3]},poC:{n:'Abandoned outpost',big:14,t:6,thr:1,f:[[0,0,10]],lamp:[1.6,9.4,2.6]},
 podB:{n:'Supply pod',big:3,t:3,thr:0,f:[[0,0,2.8]],lamp:[-.1,0,1.8]},podC:{n:'Supply pod',big:3,t:3,thr:0,f:[[0,0,2.8]],lamp:[.3,.3,1.3]}};
const RU_ALT={wr:['wrA','wrB','wrC','wrD'],po:['poA','poB','poC'],pod:['podA','podB','podC']},ruPod=k=>k.startsWith('pod'); // looks A, B, C of each (picked by the user, Dec 25); a ship has two of look A
// ship parts, then artifacts: name, colour, what it does once understood
const RUI={shcoil:{n:'Drive coil',c:'#e08a4a'},shnav:{n:'Navigation core',c:'#5a9ae0'},shnoz:{n:'Thrust nozzle',c:'#ff9a3c'}};
const ART={ardrill:{n:'Old governor',c:'#ff9a3c',d:'Drills dig 25% faster',f:()=>BOON.drill=1.25},argun:{n:'Old rangefinder',c:'#e0564a',d:'All turrets reach 15% further',f:()=>BOON.gun=1.15},arweld:{n:'Old welding head',c:'#ffcf4a',d:'The Zapper welds and repairs twice as fast',f:()=>BOON.weld=2},
 arpow:{n:'Old rotor',c:'#ffd76a',d:'Generators give 25% more power',f:()=>BOON.pow=1.25},armap:{n:'Survey glass',c:'#7fd08a',d:'The map uncovers land twice as far around you',f:()=>BOON.map=2},arrun:{n:'Spring flywheel',c:'#6ab0ff',d:'You move 20% faster',f:()=>BOON.run=1.2}};
const RU_KEYS=[...Object.keys(RUI),...Object.keys(ART)];
for(const k of RU_KEYS){const q=RUI[k]||ART[k];IT[k]={n:q.n,c:q.c};COL[k]=hx(q.c);PARTS.push(k);MATS.push(k);ICON[k]='tx/ic_'+k+'.webp';const cv=ICV[k]=document.createElement('canvas');cv.width=cv.height=48;const i=new Image();i.onload=()=>cv.getContext('2d').drawImage(i,0,0,48,48);i.src=ICON[k]}
// ---------- where they stand ----------
// Of every RU.B x RU.B chunks one may hold a ship or an outpost; any other has a chance of a pod. A site keeps to the edge of the open ground, its lamp towards it
function ruKind(cx,cy){const B=RU.B,r=chRand(Math.floor(cx/B),Math.floor(cy/B),71),i=Math.floor(r()*B*B),q=r();const p=(l,r)=>l[Math.floor(r()*l.length)];if(mod(cy,B)*B+mod(cx,B)===i)return p(q<.5?RU_ALT.wr:RU_ALT.po,r);const d=chRand(cx,cy,72);return d()<RU.pod?p(RU_ALT.pod,d):null}
function ruPlace(cx,cy,level,N,L,wl,small){const k=small||ruKind(cx,cy);if(!k||typeof RUH==='undefined')return null;const K=RUK[k],r=chRand(cx,cy,73),t=wl.indexOf(Math.max(...wl.slice(1)),1),core=typeof coreAt==='function'?coreAt():null,R=K.f[0][2];
 for(let n=0;n<40;n++){const x=(cx+.5+(r()-.5)*(1-(2*R+10)/CM))*CM,z=(cy+.5+(r()-.5)*(1-(2*R+10)/CM))*CM,a0=r()*2*PI;if(Math.hypot(x-HW/2*S,z-HH/2*S)<RU.from[ruPod(k)?1:0])continue;if(rgW(x/S,z/S)[t]<.6)continue;const o=rgOpen(x,z);if(o<-R*.6||o>R*.7+3||rgLiq(x,z)>0)continue;if(core&&Math.hypot(x/S-core[0],z/S-core[1])<60)continue;
  let best=null;for(let i=0;i<6;i++){const a=a0+i*PI/3,c=Math.cos(a),d=Math.sin(a),at=(u,v)=>[x+c*u+d*v,z-d*u+c*v],H=RUH[k],h=Math.hypot(H[0],H[1])||1,e=at(H[0]*(1+7/h),H[1]*(1+7/h)),v=rgOpen(...e);if(L&&[1,2.5,4,5.5,7].some(q=>{const f=at(H[0]*(1+q/h),H[1]*(1+q/h)),i=Math.floor(f[0]/S)-cx*CS,j=Math.floor(f[1]/S)-cy*CS;return i<0||j<0||i>=CS||j>=CS||L.k[j*CS+i]===1}))continue;/* no rock before the hatch */if(rgLiq(...e)>0||best&&v<=best.v)continue;const feet=K.f.map(f=>[...at(f[0],f[1]),f[2]]);feet.push([...at(H[0]*(1+5.5/h),H[1]*(1+5.5/h)),3]);/* room in front of the hatch */if(feet.every(f=>level(f[0],f[1],f[2],.1)&&!(rgLiq(f[0],f[1])>0)))best={v,a,feet}}
  if(!best)continue;const m={t,ru:k,key:cx+','+cy,s:8,bs:K.big,feet:best.feet,parts:[[k,x,z,8,best.a]],free:.5,roof:0,dy:0,wall:true,tilt:[0,0]};if(rgFits(m,cx,cy,N,L))return m}
 const q=ruPod(k)?null:k[0]==='w'?'wrB':'poB';return q&&!small&&q!==k?ruPlace(cx,cy,level,N,L,wl,q):null} // no room for a long one: a smaller one
// the land may be made anew without them when an old game keeps its flat land: then there are none
const ruOf=(cx,cy)=>{const l=RG.on&&!rgHome(cx,cy)&&RG.land.get('m'+chK(cx,cy));return l?l.find(m=>m.ru):null};
function ruNear(R){const o=[],a=Math.floor(P.x/CM),b=Math.floor(P.z/CM),n=Math.ceil(R/CM);for(let y=b-n;y<=b+n;y++)for(let x=a-n;x<=a+n;x++){const m=ruOf(x,y);if(m){m._d=Math.hypot(m.parts[0][1]-P.x,m.parts[0][2]-P.z);if(m._d<R)o.push(m)}}return o}
// a point of the model (metres, z up) in the world
function ruAt(m,q){const[,x,z,,a]=m.parts[0],c=Math.cos(a),d=Math.sin(a);return[x+c*q[0]+d*q[1],rgBase(m)+q[2],z-d*q[0]+c*q[1]]}
// sites somebody has seen and nobody has searched yet: {key, kind, x, z} in metres (for the map and the endings)
function ruMarks(all){const o=[];for(const key in RU.seen){if(RU.got[key]&&!all)continue;const[k,x,z]=RU.seen[key];o.push({key,kind:k,x,z,got:!!RU.got[key]})}return o}
// ---------- searching ----------
// the tiles of a clear way, 9 m long and 3 m wide, up to its hatch
function ruWay(m){const H=RUH[m.ru],h=Math.hypot(H[0],H[1])||1,u=H[0]/h,v=H[1]/h,[,x,z,,a]=m.parts[0],c=Math.cos(a),d=Math.sin(a),o=new Set();for(let q=.5;q<=9;q+=.75)for(const e of[-1.5,-.75,0,.75,1.5]){const X=H[0]+u*q-v*e,Y=H[1]+v*q+u*e;o.add(Math.floor((z-d*X+c*Y)/S)*W+Math.floor((x+c*X+d*Y)/S))}return o}
// no loose boulders on it either
{const _r=chRock;chRock=function(x,y){if(!_r(x,y))return false;const cx=Math.floor(x/CS),cy=Math.floor(y/CS);if(!RG.on||rgHome(cx,cy)||!ruKind(cx,cy))return true;const m=rgMarks(cx,cy).find(m=>m.ru);return!m||!(m.way||(m.way=ruWay(m))).has(y*W+x)}}
// the site whose lamp or hatch you point at
function ruAim(R){const o=eye(),f=fwd();let best=null,bt=R;for(const m of ruNear(R+14)){if(RU.got[m.key])continue;for(const q of[RUH[m.ru],RUK[m.ru].lamp]){const h=ruAt(m,q),v=h.map((e,i)=>e-o[i]),t=v[0]*f[0]+v[1]*f[1]+v[2]*f[2];if(t<=0||t>=bt)continue;if(Math.hypot(v[0]-f[0]*t,v[1]-f[1]*t,v[2]-f[2]*t)<(ruPod(m.ru)?1:1.5)){best={m,t,h};bt=t}}}return best}
const ruSay=(t,bad)=>{if(time<RU.said+3&&time>=RU.said)return;RU.said=time;toast(t,bad)};
// everything fits in the backpack, or nothing is taken
function ruRoom(c){let free=PACK_STACKS-packUsed();for(const k in c){const n=pack[k]||0;free-=Math.ceil((n+c[k])/STACK)-Math.ceil(n/STACK)}return free>=0}
function ruLoot(m){const h=chRand(...m.key.split(',').map(Number),74),art=()=>{const l=lbWant();return l[Math.floor(h()*l.length)]};if(m.ru[0]==='w'){const k=Object.keys(RUI).reduce((a,b)=>RU.n[b]<RU.n[a]?b:a);const a=art();return{[k]:1,...(a?{[a]:1}:{}),motor:4,arm:8}}
 if(!ruPod(m.ru)){const a=art();return a?{[a]:1,ic:10}:{proc:4,servo:4,ic:20}}
 if(!LB.pod&&lbLeft('armap').length>(LB.out.armap||0))return{armap:1,kit:6,motor:6};
 const l=[{kit:6,motor:6},{steel:20,arm:10},{ic:25,wire:40},{am:150},{resin:30,cell:4}];return l[Math.floor(h()*l.length)]}
function ruOpen(m){const c=ruLoot(m);if(CW_OFF&&!ruRoom(c)){RU.p[m.key]=.98;ruSay('No room in your backpack for what is in there',1);return}
 const hp=ruAt(m,RUH[m.ru]),pile={cx:hp[0]/S,cy:hp[2]/S};for(const k of Object.keys(c).sort((a,b)=>!!(RUI[b]||ART[b])-!!(RUI[a]||ART[a]))){partsBack(k,c[k],pile);if(k in RU.n)RU.n[k]++;if(ART[k]){RU.giv[k]=1;LB.out[k]=(LB.out[k]||0)+c[k];lbSend('out',k)}}if(ruPod(m.ru)){LB.pod=1;lbSend('pod')}RU.got[m.key]=1;ruSee(m);delete RU.p[m.key];const K=RUK[m.ru];RU.thr+=K.thr;if(K.thr)thCalc();snd('z_ore');snd('p_item',{rate:.7});const at=ruAt(m,RUH[m.ru]);burst(at[0]/S,at[2]/S,1.4,14,'built',4);
 const top=Object.keys(c)[0],got=Object.keys(c).map(k=>c[k]+' '+ic(k)+' '+IT[k].n).join(', ');const a=Object.keys(c).find(k=>ART[k]);toast('Found '+got+(RUI[top]?'. A part the Hammer lost: take it to where it crashed':'')+(a?'. Bring the '+IT[a].n.toLowerCase()+' to a Lab':'')+(K.thr?'. +1 Threat':''))}
function ruSee(m){if(!RU.seen[m.key])RU.seen[m.key]=[m.ru,Math.round(m.parts[0][1]),Math.round(m.parts[0][2])]}
{const _f=fire;fire=function(){const q=started&&!over&&!(P.dead>0)&&tool==='gun'?ruAim(RU.reach+(P.y>1?2:0)):null;if(!q||enemies.some(e=>{const t=raySph(eye(),fwd(),[e.x*S,eH(e),e.y*S],EN[e.t].hr);return t>0&&t<q.t}))return _f.apply(this,arguments);
 zapFire('weld',q.t);P.kick=1;const m=q.m,p=RU.p[m.key]=(RU.p[m.key]||0)+.17/RUK[m.ru].t;if(Math.random()<.5)burst(q.h[0]/S,q.h[2]/S,q.h[1]-gY(q.h[0],q.h[2]),2,'spark',3);if(p>=1)ruOpen(m)}}
// ---------- learning ----------
let ruT=0;
function ruBoons(){Object.assign(BOON,{drill:1,gun:1,weld:1,pow:1,map:1,run:1});for(const k in RU.art)if(ART[k])ART[k].f();for(const k in TUR){const T=TUR[k];T.R0=T.R0||T.R;T.R=T.R0*BOON.gun}MP.R0=MP.R0||MP.R;MP.R=MP.R0*BOON.map;mpAt=''}
// ruLook: what you come upon. In a shared game everybody looks for themselves (99-net.js)
{const _s=step;step=function(dt){_s(dt);if(over)return;ruLook(dt)}}
function ruLook(dt){ruT-=dt;if(ruT>0&&ruT<=.5)return;ruT=.5;for(const m of ruNear(RU.find))if(!RU.seen[m.key]){ruSee(m);toast(RUK[m.ru].n+(ruPod(m.ru)?' nearby':' in sight')+(Object.keys(RU.seen).length<3?'. Hold the Zapper on its blinking lamp to search it':''))}}
{const _t=thCalc;thCalc=function(){_t();return TH.v+=RU.thr||0}}
// ---------- saving ----------
const ruClear=()=>{Object.assign(RU,{got:{},seen:{},n:{shcoil:0,shnav:0,shnoz:0},giv:{},art:{},st:null,thr:0,p:{},said:-9});ruBoons()};
SV_W.ruins=[()=>({got:RU.got,seen:RU.seen,n:RU.n,giv:RU.giv,art:RU.art,st:RU.st,thr:RU.thr}),v=>{if(v)for(const k of['got','seen','giv','art','st','thr'])if(v[k])RU[k]=v[k];if(v&&v.n)Object.assign(RU.n,v.n);ruBoons()}];
{const _n=newGame;newGame=function(){ruClear();return _n.apply(this,arguments)};const _a=svApply;svApply=function(){ruClear();const r=_a.apply(this,arguments);for(const k of RU_KEYS)inv[k]=inv[k]||0;return r}}
// ---------- looks: meshes 99-ruins-data.js, pictures tx/ruwreck_*, rupost_*, relic_* (models/ruins) ----------
const RUV={};try{if(gl&&TXR.P){setInit('ruwreck',RUWM,RUWB64,RUV,'crashed ships');setInit('rupost',RUPM,RUPB64,RUV,'outposts');setInit('ruship2',RUXM,RUXB64,RUV,'crashed ships');setInit('rupost2',RUYM,RUYB64,RUV,'outposts');setInit('relic',RURM,RURB64,ITK,'artifacts');fabHeights(RURM,RURB64)}}catch(e){console.error('ruin models off:',e)}
// corners of a ruin for what it blocks (86-landmarks.js): sizes of 8 m, y up
{const _r=rgTri;rgTri=function(k){const[M,B]=k in RUWM?[RUWM,RUWB64]:k in RUPM?[RUPM,RUPB64]:k in RUXM?[RUXM,RUXB64]:k in RUYM?[RUYM,RUYB64]:[];if(!M)return _r(k);const[o,n]=M[k],a=Math.floor(o/3)*3,b=atob(B.slice(a/3*4,Math.ceil((o+n*16)/3)*4)),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);const d=new DataView(u.buffer),v=new Float32Array(n*3),t=new Uint16Array(n);
  for(let i=0;i<n;i++){const q=o-a+i*16;v[i*3]=d.getInt16(q,true)/8192;v[i*3+1]=d.getInt16(q+4,true)/8192;v[i*3+2]=d.getInt16(q+2,true)/8192;t[i]=i}return{v,t}}}
function ruDraw(m,d){if(d>RU.see)return;const[k,x,z,s,a]=m.parts[0],set=k in RUWM?'ruwreck':k in RUPM?'rupost':k in RUXM?'ruship2':'rupost2';if(!txOK(set))return;const c=Math.cos(a)*s,e=Math.sin(a)*s,got=RU.got[m.key],bl=!got&&(time*1.1+x*.1)%1<.5;RU.q=1;txPut(RUV[k],[c,0,-e,e,0,c,0,s,0,x,0,z],1,0,0,bl?1:0);
 if(bl&&d<90){const q=ruAt(m,RUK[k].lamp);dlHold([q[0],q[1]+.3,q[2]],7,[1,.62,.2],1.5)}}
// ---------- on the screen ----------
{const _o=overlay;overlay=function(T){_o(T);if(!grid||!started||over||P.dead>0||tool!=='gun')return;const q=ruAim(22);if(!q)return;const m=q.m,p=RU.p[m.key]||0,g=gY(q.h[0],q.h[2]),s=proj(q.h[0],q.h[1]-g+1.1,q.h[2]);if(!s)return;const far=q.t>RU.reach;rich([RUK[m.ru].n+(far?': come closer':p?': searching':isTouch()?': hold the button to search':': hold the Zapper on it to search')],s[0],s[1],'#ffd27a');
  if(p>0){const w=110;oc.fillStyle='#0d1014c8';oc.fillRect(s[0]-w/2-3,s[1]+9,w+6,12);oc.fillStyle='#f2b33d';oc.fillRect(s[0]-w/2,s[1]+12,w*Math.min(1,p),6)}}}
{const _p=hqPanel;hqPanel=function(){const h=_p(),l=Object.keys(RU.art).filter(k=>ART[k]);return l.length?h+'<div class="lbl">Learned from artifacts</div>'+l.map(k=>`<div>${ic(k)} ${ART[k].d}</div>`).join(''):h}}
// the nearest ship or outpost you have seen and not searched, on the compass
{const _h=cpMark;let on=false;cpMark=function(n,x,z,left,c,k){n=_h.apply(this,arguments);if(on||!left)return n;let b=null,bd=600;for(const m of ruMarks()){const d=Math.hypot(m.x-P.x,m.z-P.z);if(!ruPod(m.kind)&&d<bd&&d>12){bd=d;b=m}}if(!b||n>=CP.MAX)return n;on=true;try{const at=(CP.RN+n)*48,r=_h(n,b.x,b.z,true,[.55,.95,.8],1.4);if(r>n)for(let i=0;i<6;i++)CP.buf[at+i*8+4]-=.86;return r}finally{on=false}}}
// on the map: seen from above, dimmed once searched
const RUP={};for(const k in RUK){const i=RUP[k]=new Image();i.src='tx/ru_'+k+'.webp'}
function ruMap(g,X,Y,see){const z=MP.z;for(const m of ruMarks(1)){const x=m.x/S,y=m.z/S,i=RUP[m.kind];if(!see(x,y,20)||!i||!i.naturalWidth)continue;const s=ruPod(m.kind)?22:34,q=X(x),r=Y(y);g.globalAlpha=m.got?.45:1;g.fillStyle=m.got?'#0008':'#1d6b5cc0';g.beginPath();g.arc(q,r,s*.62,0,7);g.fill();if(!m.got){g.strokeStyle='#8df0cf';g.lineWidth=2;g.stroke()}g.drawImage(i,q-s/2,r-s/2,s,s);g.globalAlpha=1}}
// ---------- what is stored at the HQ says where it goes (v3.52): an artifact was hard to find again among the stock ----------
function ruStored(L){for(const k of L){if(ART[k])toast(`${ic(k)} ${IT[k].n} is now first under <b>Stock</b> in the HQ. It belongs in a Lab: take it there to open a research package`);else if(RUI[k])toast(`${ic(k)} ${IT[k].n} is now first under <b>Stock</b> in the HQ. The Hammer needs it: take it to where it crashed`)}}
{const _h=hqAction;hqAction=function(a,k){const L=a==='stash'&&nearHQ()?RU_KEYS.filter(k=>pack[k]>0):[];const r=_h.apply(this,arguments);ruStored(L);return r}}
// ---------- ships, outposts and pods you have seen, on the minimap: their picture in a ring, dimmed once searched; the nearest ship or outpost you haven't searched keeps to the edge up to 600 m off ----------
{const _m=minimap;minimap=function(){_m();if(!grid)return;let L=ruMarks(1).map(m=>({m,a:(m.x-P.x)/S*2,b:(m.z-P.z)/S*2,d:Math.hypot(m.x-P.x,m.z-P.z)})),n=null;for(const q of L)if(!q.m.got&&!ruPod(q.m.kind)&&q.d<600&&(!n||q.d<n.d))n=q;
 mc.save();mc.setTransform(1,0,0,1,0,0);for(const q of L){let{a,b}=q;if(Math.abs(a)>132||Math.abs(b)>84){if(q!==n)continue;const f=Math.min(132/Math.max(1,Math.abs(a)),84/Math.max(1,Math.abs(b)));a*=f;b*=f}
  const i=RUP[q.m.kind],s=ruPod(q.m.kind)?15:22;mc.globalAlpha=q.m.got?.45:1;mc.fillStyle=q.m.got?'#000a':'#1d6b5ce0';mc.beginPath();mc.arc(144+a,96+b,s*.6,0,7);mc.fill();if(!q.m.got){mc.strokeStyle='#8df0cf';mc.lineWidth=1.5;mc.stroke()}if(i&&i.naturalWidth)mc.drawImage(i,144+a-s/2,96+b-s/2,s,s)}mc.restore()}}
