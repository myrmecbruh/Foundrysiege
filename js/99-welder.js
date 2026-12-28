// ---------- the Welder, and the looks of the Mender ----------
// [gospel] (user, Dec 28): "Add a module that welds. Primarily used to allow drones to weld", also in frames; then "a small cheap self-repair module called Mender, and a bigger ranged build-and-repair module called Welder". Shapes from the Module shape editor, looks from the picker (Welder C, Mender A), "but remember color coding": Welder Logistics green, Mender Defence red.
// Reach, speeds, prices, the package that opens it and what a drone does first are Claude's [slop].
// The Mender is the old Repair kit: still `repair` in the code, its numbers in 21-gaps.js (frames) and 99-backs.js (drones).
// The Welder finds its work itself, within WLD.R metres of what it sits on: first what is damaged (a plate for every 25 health, as the Mender), then ghosts whose parts are all there. In a frame plates come from the storage, on a drone from its claws.
// A drone with one drives to such work by itself (job {t:'weld'}). Everything happens inside step(); a guest in a shared game only sees it (lbGuest). m._tg: what it works on, never saved or sent.
const WLD={R:7,up:6,heal:5,plate:25,rate:.5,drive:5.4,L:[],ax:[.5,0,1.47],tip:[.5,1.42,1.235],turn:2.4,force:null}; // rate: how fast it builds next to a player who holds the Zapper; ax: the head's axis, tip: where the torch ends (slots)
{const V=[[0,0,0],[0,0,1],[0,1,1]],rz=v=>[-v[1],v[0],v[2]];
 Object.assign(MOD,{welder:{n:'Welder',v:V,cost:{motor:3,gear:2,ic:2,wire:6},pow:3,c:'#538200',d:'Welds by itself, up to '+WLD.R+' m around it: repairs machines, drones and its own frame (5 health a second, 1 iron plate per 25), then builds ghosts whose parts have arrived. On a drone it drives to the work.'}});
 MOD.welder.or=[V.slice()];for(let i=0;i<3;i++)MOD.welder.or.push(MODNORM(MOD.welder.or[i].map(rz)));
 WORK.welder=1;TXV.welder=V;MODS.push('welder');MC.welder=hx(MOD.welder.c);BM_ICON.push('welder');BM_FAM.find(f=>f.n==='Logistics').k.push('welder');BM_SUB.Logistics.push(['Building',['welder']]);SCR_BAD.welder=1;WK_LOOP.welder='m_repair';
 BKM.welder={s:1.05};MOD.welder.d+=' Also fits on the back of a drone.'}
// ---------- what there is to weld ----------
// 1: damaged, 2: a ghost with all its parts, 0: nothing to do
function wldNeed(o){if(!o||o.dead||o===hq)return 0;if(o.t==='crew'){if(!CW.L.includes(o)||o.hp<=0)return 0;return o.hp<o.mhp-.01?1:bkGhost(o)&&wldMod(o)?2:0}
 if(o.ghost)return CW_SELF[o.t]&&!CW_OFF||Object.keys(cwOwed({t:o.t,ghost:o.ghost,paid:o.paid,cost:o.cost,got:o.got})).length?0:2;
 if(o.t==='pipe')return o.brk?2:o.hp<o.mhp?1:0;if(o.hp<o.mhp-.01||o.mods&&o.mods.some(m=>!m.ghost&&(m.ko||m.hp!==undefined&&m.hp<modMax(m))))return 1;return o.mods&&wldMod(o)?2:0}
const wldMod=o=>o.mods.find(m=>m.ghost&&(m.paid||!Object.keys(modOwed(m)).length));
const wldBox=o=>o.t==='crew'?{x0:o.x,x1:o.x,z0:o.z,z1:o.z,y:STH*o.l}:cwBox(o);
const wldIn=(o,p)=>{const q=wldBox(o);return Math.abs(q.y-p.y)<=WLD.up&&cwGap(q,p.x,p.z)<=WLD.R};
// the nearest work around p, damage first when there are plates for it
function wldFind(p,fix){let t=null,bs=1e9;const R=WLD.R/S+4,look=o=>{if(Math.abs(o.cx-p.x/S)>R||Math.abs(o.cy-p.z/S)>R)return;const n=wldNeed(o);if(!n||n===1&&!fix)return;const q=wldBox(o);if(Math.abs(q.y-p.y)>WLD.up)return;const g=cwGap(q,p.x,p.z),s=g+(n===2?1e3:0);if(g<=WLD.R&&s<bs){bs=s;t=o}};
 for(const o of blds)look(o);if(CW.L)for(const d of CW.L)look(d);return t}
{const _n=modNext;modNext=b=>WLD.force&&b.mods.includes(WLD.force)?WLD.force:_n(b)}
// one step of welder m at p. plate(): takes one iron plate from what it sits on, true if there was one; has(): is there one. true = it worked
function wldStep(m,p,dt,has,plate){const fix=m.acc>0||has();if(!m._tg||!wldNeed(m._tg)||!wldIn(m._tg,p)||(m._st??0)<=time||m._st>time+1){m._st=time+.5;m._tg=wldFind(p,fix)}
 const o=m._tg,n=o?wldNeed(o):0;m.on=false;if(!n)return false;if(n===1){if(!(m.acc>0)){if(lbGuest()?!has():!plate()){m._tg=null;return false}m.acc=WLD.plate}m.on=true;if(lbGuest())return true;const h=Math.min(WLD.heal*dt,m.acc);m.acc-=h;wldHeal(o,h);return true}
 m.on=true;if(lbGuest())return true;if(o.ghost){weld(o,WLD.rate*dt);return true}if(o.t==='pipe'){modWeld(o,WLD.rate*dt);return true}
 const g=wldMod(o);WLD.force=g;g.paid=1;try{modWeld(o,WLD.rate*dt)}finally{WLD.force=null}return true}
// knocked-out modules first, then damaged ones, then the machine itself
function wldHeal(o,h){if(o.t!=='crew'&&o.mods){const m=o.mods.find(m=>!m.ghost&&m.ko)||o.mods.find(m=>!m.ghost&&m.hp!==undefined&&m.hp<modMax(m));if(m){m.hp=Math.min(modMax(m),(m.hp||0)+h);if(m.ko&&m.hp>=modMax(m)){m.ko=0;frameCalc(o);snd('c_fix',{at:acAt(o)})}return}}o.hp=Math.min(o.mhp,o.hp+h)}
// ---------- in a frame ----------
{const has=b=>b.fx&&b.fx.work.some(m=>m.k==='welder');
 const _u=frameUses;frameUses=function(b){const u=_u(b);if(has(b))u.add('fe');return u};
 const _f=frameUpd;frameUpd=function(b,dt){_f.apply(this,arguments);for(const m of b.fx.work){if(m.k!=='welder')continue;m.on=false;if(b.off||!b.fx.power||b.fx.sw&&!swOK(b))continue;const pw=b.npf??0;if(!(pw>0))continue;
  if(wldStep(m,{x:b.cx*S,z:b.cy*S,y:b.up||0},dt*pw*(m.mult||1),()=>(b.st.fe||0)>=1,()=>stTake(b,'fe'))){b.work=true;b.fpw+=MOD.welder.pow}}};
 const _w=vmIdle;vmIdle=function(b,m){if(m.k!=='welder'||m.on)return _w(b,m);return(b.st.fe||0)<1&&!(m.acc>0)&&wldFind({x:b.cx*S,z:b.cy*S,y:b.up||0},true)?'Welder: waiting for iron plates to repair with':null}}
// ---------- on a drone ----------
if(!CW_OFF){
 // all the work there is, while a drone has a Welder
 const _s=cwScan;cwScan=function(){_s();WLD.L=[];if(!CW.L.some(d=>bkHas(d,'welder')))return;for(const o of blds){const n=wldNeed(o);if(n){const q=cwBox(o);WLD.L.push({o,n,q,x:(q.x0+q.x1)/2,z:(q.z0+q.z1)/2})}}};
 const _o=cwOne;cwOne=function(d,dt){_o(d,dt);const m=bkMod(d,'welder');if(!m)return;m.on=false;if(d.e<=0||d.hp<=0)return;const has=()=>!!d.ld&&d.ld.k==='fe'&&!d.ord&&(!d._j||d._j.t!=='haul');
  wldStep(m,{x:d.x,z:d.z,y:STH*d.l},dt,has,()=>{if(!has())return false;if(!--d.ld.n)d.ld=null;return true})};
 const _t=cwThink;cwThink=function(d){const m=bkMod(d,'welder');if(m&&d.e>=.3&&(!d.ld||d.ld.k==='fe')){const fe=!!d.ld||m.acc>0||inv.fe>0;let g=null,bs=1e9;
   for(const w of WLD.L){if(w.n===1&&!fe||w.n===2&&d.ld||CW.L.some(o=>o!==d&&o._j&&o._j.t==='weld'&&o._j.o===w.o)||!cwSafe(w.x,w.z))continue;const s=Math.hypot(w.x-d.x,w.z-d.z)+(w.n===2?1e4:0);if(s<bs&&wldNeed(w.o)&&cwReach(w.o,w.q)===1){bs=s;g=w}}
   if(g){d._j={t:'weld',o:g.o,q:g.q};return}
   // its own dents, when nothing else waits
   if(!d.ld&&d.hp<d.mhp-1&&!(m.acc>0)&&!bkHas(d,'repair')&&inv.fe>0){d._j={t:'plate'};return}}_t(d)};
 const _j=cwJob;cwJob=function(d,j,dt){if(j.t!=='weld')return _j(d,j,dt);const m=bkMod(d,'welder'),n=wldNeed(j.o);if(!m||!n||!cwSafe((j.q.x0+j.q.x1)/2,(j.q.z0+j.q.z1)/2)){cwEnd(d);return}
  if(n===1&&!(m.acc>0)&&!d.ld){if(!(inv.fe>0)){cwEnd(d);d._w=2;return}d._s='fetching iron plates to repair with';if(!cwAtHQ(d,dt)){cwNoWay(d);return}d.v=0;if((d._ld=(d._ld||0)+dt)<.35)return;d._ld=0;const k=Math.min(cwT(d).cap,inv.fe);inv.fe-=k;d.ld={k:'fe',n:k};cwPop(d,'fe',1);cwStop(d);return}
  const nm=(DEF[j.o.t].n||'a machine').toLowerCase();if(Math.abs(STH*d.l-j.q.y)<=WLD.up&&cwGap(j.q,d.x,d.z)<=WLD.drive){cwStop(d);d._s=(n===1?'repairing ':'welding ')+nm;return}
  d._s='on its way to '+(n===1?'repair ':'weld ')+nm;const g=cwGo(d,cwBy(j.q,WLD.drive-.6),(j.q.x0+j.q.x1)/2,(j.q.z0+j.q.z1)/2,j.o);if(g===1){if(cwDrive(d,dt)){d._p=null;d._gk=null}}else if(!g){j.o._cw={t:time,w:'No way there for a drone: something is in the way'};cwEnd(d)}};
 const _c=cwState;cwState=function(o){const s=_c(o);return s==='Parts are here: weld it with the Zapper'&&CW.L.some(d=>bkHas(d,'welder'))?s+', or a drone with a Welder does it':s}}
// ---------- older games: the Repair kit took three slots, the Mender takes two of them ----------
function wldOld(L){let n=0;for(const m of L||[])if(m&&m.k==='repair'&&m.vx&&m.vx.length>2){const v=m.vx.slice().sort((a,b)=>a[2]-b[2]||a[1]-b[1]||a[0]-b[0]);let p=null;for(const a of v)for(const b of v)if(!p&&a!==b&&b[2]===a[2]+1&&a[0]===b[0]&&a[1]===b[1])p=[a,b];for(const a of v)for(const b of v)if(!p&&a!==b&&Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])===1)p=[a,b];m.vx=p||v.slice(0,2);delete m._tk;n++}return n}
{const _a=svApply;svApply=function(){const r=_a.apply(this,arguments);for(const b of blds)if(b.mods&&b.t!=='crew'&&wldOld(b.mods))frameCalc(b);for(const w of wrecks.values())if(w&&w.mods)wldOld(w.mods);return r}}
// ---------- looks: js/99-welder-data.js, tx/welder_*, made by models/welder (weld_game.py). welder1 is the head with the tools, mender1 the cap with the three arms ----------
try{if(gl&&TXR.P&&typeof WLDM!=='undefined'){const K={};setInit('welder',WLDM,WLDB64,K,'welder');for(const i of[0,1]){TXR.vao['welder'+i]=TXR.vao[K['welder'+i]];TXR.vao['repair'+i]=TXR.vao[K['mender'+i]]}
 for(const[k,n]of[['welder','welder'],['repair','mender']])TXM[k]={m:[WLDM[n+'0'],WLDM[n+'1']]};TXL.of.repair='welder';Object.defineProperty(TXR.tex,'repair',{get:()=>TXR.tex.welder,enumerable:true})}}catch(e){console.error('Welder model off:',e)}
{const _l=txLook;txLook=(b,m)=>m.k==='welder'||m.k==='repair'?[m.on?.8+.2*Math.sin(time*23)*Math.sin(time*7):b.npf>0?.3:.05,m.on?2:b.npf>0?1:0]:_l(b,m);
 const _t=txTurn;txTurn=(m,A,T)=>{if(m.k!=='welder'&&m.k!=='repair')return _t(m,A,T);const dt=Math.max(0,Math.min(.1,T-(m._t??T))),go=m.on&&!m.ko&&!m.ghost;m._t=T;
  if(m.k==='repair'){if(!paused){m._w=(m._w||0)+((go?1:0)-(m._w||0))*Math.min(1,dt*3);m._a=((m._a||0)+m._w*1.6*dt)%(2*PI)}const B=txSpin(A,2,[.5,.5,0],m._a||0);
   if(go&&!TXG&&!paused&&Math.random()<.12){const c=txAdd(A,[.5+(Math.random()-.5)*.6,.5+(Math.random()-.5)*.6,.3]);if((c[9]-P.x)**2+(c[11]-P.z)**2<900){burst(c[9]/S,c[11]/S,c[10],1,'spark',2);dlHold([c[9],c[10]+gY(c[9],c[11]),c[11]],2,[1,.75,.4],.4)}}return B}
  // repairing, the head brings one tool after the other to the bottom, where the torch welds; building, the torch stays there
  if(!paused){const to=go&&m._tg&&wldNeed(m._tg)===1?Math.floor(T/WLD.turn)%3*2*PI/3:0,d=Math.atan2(Math.sin(to-(m._a||0)),Math.cos(to-(m._a||0)));m._a=(m._a||0)+Math.max(-3.4*dt,Math.min(3.4*dt,d))}
  if(go&&!TXG&&!paused)wldArc(m,A);return txSpin(A,1,WLD.ax,m._a||0)}}
// the arc from its tools to what it works on
function wldArc(m,A){const a=txAdd(A,WLD.tip),p=[a[9],a[10],a[11]];if((p[0]-P.x)**2+(p[2]-P.z)**2>4900||!zhReady())return;if(lbGuest()&&!((m._st??0)>time)){m._st=time+.5;m._tg=wldFind({x:p[0],z:p[2],y:p[1]},true)}const o=m._tg,n=performance.now()/1000;if(!o||o.dead||n<(m._az||0)&&n>m._az-1)return;m._az=n+.07+Math.random()*.08;
 const q=wldBox(o),R=Math.random,b=[q.x0+(q.x1-q.x0)*(.15+.7*R()),q.y+(o.t==='crew'?.5:.3+R()*.9),q.z0+(q.z1-q.z0)*(.15+.7*R())];p[1]+=gY(p[0],p[2]);b[1]+=gY(b[0],b[2]);SPT=1;try{mfBolt('arcv',p,b,.05,.1);if(R()<.6)zhSparks(b,3,[0,1,0],2.6);dlFlash(b,3.5,[.75,.88,1],1.2,.12)}finally{SPT=0}}
