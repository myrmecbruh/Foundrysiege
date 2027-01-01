// ---------- modules on the drones' backs ----------
// [gospel] (user, Dec 25 to 27): drones carry modules on their backs, and those dictate what a drone does: armed ones fight, the others run from enemies (99-hunt.js). "Like Desynced, Modules should be the same cost and process and effect as when built in a frame. They are literally the same object."
// So d.mods holds the same records as a frame's b.mods ({k, ghost, paid, got, wp, ...}, dk = which deck) and goes through the same code: Module tool > ghost > drones bring MOD[k].cost > modWeld with the Zapper > Disassemble gives the parts back. Numbers come from MOD, TUR.gun and 21-gaps.js, never from here.
// Slot sizes [gospel] (user, Dec 28): a small one takes a module of 1 block, a medium one up to 4, a large one up to 8 (only the Golem has one). Every module may go on a drone if it fits, except input and output [gospel] (Dec 28).
// BK_AT: the decks per kind, [right, forward, up, half its width in metres, the most blocks it takes]; the Imp and the Mule have none.
// A frame's storage is what a drone has in its claws. One exception, Claude's: a gun keeps 20 rounds (d.mg), as many as the smallest frame holds.
const BKS={small:1,medium:4,large:8},BK_AT={rover:[[0,-.095,.915,.19,BKS.small]],salam:[[0,-.24,.42,.175,BKS.small]],journ:[[-.185,0,.442,.16,BKS.small],[.185,0,.442,.16,BKS.small]],pig:[[0,-.095,.73,.27,BKS.medium]],
 porter:[[0,-.29,.475,.27,BKS.medium]],ram:[[0,.01,.645,.27,BKS.medium],[0,-.455,.63,.175,BKS.small]],golem:[[0,0,.83,.37,BKS.large]],pilot:[[0,-.11,.705,.175,BKS.small]],overseer:[[0,-.075,.885,.27,BKS.medium]],tinker:[[0,0,.41,.175,BKS.small]]};
// s: how much of the deck's width it takes
const BKM={repair:{s:.95},battery:{s:.95},beacon:{s:.8},gun:{s:1},relay:{s:.95},radar:{s:1},flame:{s:1},armor:{s:1},harm:{s:1}},BKW={gun:'am',flame:'resin'}/* what a weapon shoots; d.mg: how much of it is aboard */,BKN={bat:400,heal:5,plate:25,mag:20,near:17,seek:46}; // bat, heal, plate: as in 21-gaps.js
const bkFits=(D,k)=>MOD[k].v.length<=D[4],bkNote=k=>{const n=MOD[k].v.length;MOD[k].d+=n>BKS.medium?' Also fits on a Golem\'s back.':n>BKS.small?' Also fits on the back of a Pig and of bigger drones.':' Also fits on the back of a drone.'};
// who can carry module k, for messages
const bkWho=k=>MOD[k].v.length>BKS.medium?'Golem':'Pig';
for(const k in BKM)bkNote(k);
const bkArm=d=>d.mods&&d.mods.find(m=>(BKW[m.k]||m.k==='arc')&&!m.ghost),bkAmmo=d=>BKW[(bkArm(d)||{}).k]||'am',bkWorn=d=>!!d.mods&&d.mods.some(m=>!m.ghost&&(m.ko||m.hp!==undefined&&m.hp<modMax(m)));
const bkMod=(d,k)=>d.mods&&d.mods.find(m=>m.k===k&&!m.ghost),bkHas=(d,k)=>!!bkMod(d,k),bkGhost=d=>!!d.mods&&d.mods.some(m=>m.ghost);
// why module k can't go on deck i of drone d; null = it can
function bkWhy(d,i,k){const D=BK_AT[d.k],n=MOD[k].n;if(!D)return(/^[IO]/.test(cwT(d).n)?'An ':'A ')+cwT(d).n+' has no room on its back';if(!BKM[k])return BKNO[k]||n+' is too big for any drone';if(!bkFits(D[i],k))return'Too big for a '+cwT(d).n+': a '+bkWho(k)+' can carry it';return d.mods&&d.mods.some(m=>m.dk===i)?'That place is taken':(modLock(k)||{}).t||null}
// ---------- what they change ----------
// charge in MJ: its own and 400 for each battery; power: its own and that of every module at work
const bkCap=d=>{const c=CWT[d.k];return c.T*c.mw+BKN.bat*(d.mods||[]).filter(m=>m.k==='battery'&&!m.ghost).length};
{const _t=cwT;cwT=d=>{const c=_t(d);if(!d.mods||!d.mods.length)return c;let w=0;for(const m of d.mods)if(!m.ghost&&!m.ko&&(m.k==='beacon'||m.on))w+=m.k==='bay'?m._ch?MOD.bay.pow:0:MOD[m.k].pow||0;const E=bkCap(d),st=4*d.mods.filter(m=>m.k==='store'&&!m.ghost&&!m.ko).length/* a Storage bay holds four more, all in sight */,key=E+','+w+','+st,M=c._bk=c._bk||{};return M[key]=M[key]||Object.assign(Object.create(c),{mw:c.mw+w,T:E/(c.mw+w),cap:c.cap+st})}
 // a module was finished or taken off: the charge in it stays the same, only the room for it changes
 const _c=frameCalc;frameCalc=function(b){if(b.t!=='crew')return _c.apply(this,arguments);const n=bkCap(b);b.e=Math.min(1,b.e*(b._cap||n)/n);b._cap=n;lastInfo=''}}
// ---------- building: the same steps as in a frame ----------
// the drone under the crosshair and its deck nearest to it
function bkAim(R=18){if(CW_OFF)return null;const d=cwAim(aimR(R));if(!d)return null;const D=BK_AT[d.k];if(!D)return{d,i:0};const o=eye(),f=fwd(),c=Math.cos(d.h),s=Math.sin(d.h),L=D.map((a,i)=>{const p=[d.x+c*a[1]-s*a[0]-o[0],(d._y??gY(d.x,d.z))+a[2]+.15-o[1],d.z+s*a[1]+c*a[0]-o[2]],t=p[0]*f[0]+p[1]*f[1]+p[2]*f[2];return[Math.hypot(...p.map((v,j)=>v-f[j]*t)),i]}).sort((a,b)=>a[0]-b[0]);return{d,i:L[0][1],L:L.map(q=>q[1])}}
if(!CW_OFF){const _c=modCandidate;modCandidate=function(){const a=tool==='module'?bkAim():null;if(!a)return _c.apply(this,arguments);const i=a.L?a.L.find(i=>!bkWhy(a.d,i,modK))??a.i:0;return{b:a.d,dk:i,err:bkWhy(a.d,i,modK)}};
 const _p=modPlace;modPlace=function(){const c=modCandidate();if(!c||c.dk===undefined)return _p.apply(this,arguments);if(c.err){toast(c.err,1);return}c.b._cap=bkCap(c.b);(c.b.mods=c.b.mods||[]).push({k:modK,dk:c.dk,vx:[[0,0,c.dk]],face:-1,ghost:1,paid:0,wp:0,p:0});P.kick=.5;snd('c_gmod');lastInfo='';if(BKX[modK])toast(MOD[modK].n+' on a drone: '+BKX[modK])};
 // Disassemble: the module, not the drone
 const _d=actDown;actDown=function(){if(tool==='del'&&started&&!over&&!(P.dead>0)&&!CW.pick){doAim();const a=bkAim();if(a){const m=(a.d.mods||[]).find(m=>m.dk===a.i)||(a.d.mods||[])[0];if(m)bkTake(a.d,m);else toast('Nothing on its back to take off',1);return}}return _d.apply(this,arguments)};
 // the Zapper welds it on, and loads a gun that is low, as it does with a turret
 const _f=fire;fire=function(){const d=tool==='gun'&&started&&!over&&!(P.dead>0)&&!OH.on?cwAim(aimR(16)):null;if(!d||!d.mods||enemyInFront())return _f.apply(this,arguments);const K=bkAmmo(d),fix=!bkGhost(d)&&bkWorn(d),low=!bkGhost(d)&&!fix&&!!bkArm(d)&&bkArm(d).k!=='arc'&&(d.mg||0)<BKN.mag&&((pack[K]||0)>0||nearHQ()&&inv[K]>0);if(!bkGhost(d)&&!fix&&!low)return _f.apply(this,arguments);
  zapFire('weld',Math.hypot(d.x-P.x,d.z-P.z));P.kick=1;d._hold=time+1.5;if(!low){modWeld(d,BAL.zapCd*BOON.weld);return}
  const n=Math.min(10,BKN.mag-(d.mg||0)),a=Math.min(n,pack[K]||0);if(a){pack[K]-=a;if(!pack[K])delete pack[K]}const m=nearHQ()?Math.min(n-a,inv[K]||0):0;if(m)inv[K]-=m;d.mg=(d.mg||0)+a+m;if(time>weldMsgT){weldMsgT=time+1;toast('Loading '+IT[K].n.toLowerCase()+': '+d.mg+'/'+BKN.mag)}}}
function bkTake(d,m){const at={cx:d.x/S,cy:d.z/S,sto:d.l},c=m.paid||!m.ghost?MOD[m.k].cost:m.got||{};for(const k in c)partsBack(k,c[k],at);if(m.k==='arc')d.mg=0;if(m.k==='gencore'&&m.held)partsBack('coal',m.held,at);if(BKW[m.k]&&!m.ghost&&d.mg>0){partsBack(BKW[m.k],d.mg,at);d.mg=0}d.mods.splice(d.mods.indexOf(m),1);frameCalc(d);snd('c_fix',{at:[d.x,STH*d.l+.6,d.z]});burst(d.x/S,d.z/S,.7,6,'spark',2);toast(MOD[m.k].n+' taken off')}
// the drones bring the parts, to each other or to themselves. Its box moves with it
{const _s=cwScan;cwScan=function(){_s();for(const d of CW.L){if(!bkGhost(d))continue;const w=cwOwed(d);if(!Object.keys(w).length)continue;d._q=d._q||{get x0(){return d.x},get x1(){return d.x},get z0(){return d.z},get z1(){return d.z},get y(){return STH*d.l}};CW.gh.push({o:d,w,q:d._q,get x(){return d.x},get z(){return d.z}})}};
 const _m=cwMove;cwMove=function(d,s,dt){if(s.o.t==='crew'){if(d._tq&&Math.hypot(d._tq[0]-s.o.x,d._tq[1]-s.o.z)>1.2)d._gk=null;if(!d._gk||!d._tq)d._tq=[s.o.x,s.o.z]}return _m(d,s,dt)}}
// one that gets a module holds still while the parts come close, and while you stand beside it with the Zapper
function bkWait(d){const fix=bkWorn(d)&&d._hold>time;if(!bkGhost(d)&&!fix||d.ord||d.ld||d._j&&d._j.t!=='park'||d.e<=0||!cwSafe(d.x,d.z))return false;if(d._hold>time)return true;return tool==='gun'&&!(P.dead>0)&&Math.hypot(P.x-d.x,P.z-d.z)<9||CW.L.some(o=>o!==d&&o.ld&&o._j&&o._j.t==='haul'&&o._j.st[0]&&o._j.st[0].o===d)}
// ---------- Mender: heals what it sits on, a plate for every 25 health ----------
function bkHeal(d,dt){const m=bkMod(d,'repair');if(!m)return;m.on=false;if(d.hp>=d.mhp||d.e<=0)return;if(!(m.acc>0)){if(!d.ld||d.ld.k!=='fe')return;m.acc=BKN.plate;if(!--d.ld.n)d.ld=null}const h=Math.min(BKN.heal*dt,m.acc);m.acc-=h;d.hp=Math.min(d.mhp,d.hp+h);m.on=true;if(Math.random()<dt*4)burst(d.x/S,d.z/S,STH*d.l+.7,1,'spark',2)}
{const _t=cwThink;cwThink=function(d){const m=bkMod(d,'repair');if(m&&!d.ld&&d.hp<d.mhp&&!(m.acc>0)&&d.e>=.15&&inv.fe>0){d._j={t:'plate'};return}_t(d)};
 const _j=cwJob;cwJob=function(d,j,dt){if(j.t!=='plate')return _j(d,j,dt);if(d.hp>=d.mhp||d.ld){cwEnd(d);return}d._s='fetching an iron plate to mend itself';if(!cwAtHQ(d,dt)){cwNoWay(d);return}d.v=0;if((d._ld=(d._ld||0)+dt)<.35)return;d._ld=0;if(inv.fe>0){inv.fe--;d.ld={k:'fe',n:1};cwPop(d,'fe',1)}cwEnd(d)}}
// ---------- gun mount ----------
// the gun itself stands on the drone as if it were a turret: a stand-in with the turret's own fields
function bkGun(d,dt){const m=bkMod(d,'gun'),g=d._g=d._g||{tc:0,cd:0,ang:d.h,pit:0};g.pri=d.pri||'near';g.cx=d.x/S;g.cy=d.z/S;const was=g.ang,ok=d.e>0&&d.mg>0;if(ok&&gun(g,gunR(),d.mg,dt,TUR.gun.dmg,STH*d.l+1))d.mg--;if(!ok)g.tgt=null;
 const live=g.tgt&&g.tgt.hp>0&&!g.tgt.dead;m.on=!!live;if(!live)g.ang=was+Math.max(-2*dt,Math.min(2*dt,Math.atan2(Math.sin(d.h-was),Math.cos(d.h-was))))}
// who an armed drone goes for: near itself, or near the HQ
function bkFoe(d){let t=null,bs=1e9;for(const e of enemies){if(e.dead||e.gd)continue;const x=e.x*S,z=e.y*S,s=Math.hypot(x-d.x,z-d.z);if(s<bs&&(s<BKN.seek||Math.hypot(x-hq.cx*S,z-hq.cy*S)<HQ_R+12)){bs=s;t=e}}return t&&[t,bs]}
function bkFight(d,dt){const K=bkArm(d).k,gun_=K==='gun',T=TUR[K],near=gun_?BKN.near:T.R*S*.65,far=gun_?gunR()*S:T.R*S,f=bkFoe(d);if(!f)return false;const[t,s]=f;d._j=null;d._s='fighting';if(huKeep(d,t,s,near,dt))return true;if(s<near){cwStop(d);return true}
 d._ft=(d._ft||0)-dt;if(!d._p||d._ft<=0){d._ft=1.2;d._gk=null;d._nt=0;const tx=t.x,ty=t.y;if(!cwGo(d,(x,y)=>Math.hypot(x+.5-tx,y+.5-ty)*S<near-2,tx*S,ty*S,'foe')){d._p=null;d.v=0;d._ft=2;return s<far}}if(d._p)cwDrive(d,dt);return true}
{const _o=cwOne;cwOne=function(d,dt){if(!d.mods||!d.mods.length)return _o(d,dt);const e0=d.e;try{one(d,dt)}finally{const c=CWT[d.k];if(d.e>e0)d.e=e0+(d.e-e0)*c.T*c.mw/bkCap(d);/* more charge takes longer to fill */bkHeal(d,dt*cwX(d))}};
 function one(d,dt){const armed=!!bkArm(d),K=bkAmmo(d);if(armed){d.mg=bkArm(d).k==='arc'?BKN.mag/* lightning needs no rounds, only charge */:d.mg||0;if(bkHas(d,'gun'))bkGun(d,dt*cwX(d))}
  if(bkWait(d)){power(d,dt);d.v=0;d._j=null;d._idle=undefined;cwStop(d);d._s=Object.keys(cwOwed(d)).length?'waiting for the parts of its module':bkGhost(d)?'waiting for you to weld its module':'being repaired';return}
  if(!armed||d.ord||d.mg<=0&&!(inv[K]>0)||d.e<=0){d._rl8=0;return _o(d,dt)}
  // out of rounds or, in a quiet moment, short of them: to the HQ
  const foe=bkFoe(d);if(d.mg<=0||!foe&&(!d._j||d._j.t==='park')&&!d.ld&&d.mg<BKN.mag*.6&&inv[K]>0||d._rl8){if(!d._rl8){d._rl8=1;cwStop(d)}power(d,dt);d._j=null;d._s='fetching '+IT[K].n.toLowerCase();if(cwAtHQ(d,dt)){d.v=0;if((d._ld=(d._ld||0)+dt)>.5){d._ld=0;const n=Math.floor(Math.min(BKN.mag-d.mg,inv[K]||0));if(n)inv[K]-=n;d.mg+=n;d._rl8=0;if(n)cwPop(d,K,1);cwStop(d)}}return}
  if(foe&&d.e>.12){if(d.ld&&!d._fg)cwStop(d);d._fg=1;d._fl=0;power(d,dt);if(bkFight(d,dt))return}else if(d._fg){d._fg=0;cwStop(d)}
  _o(d,dt)}
 // the first lines of cwOne
 function power(d,dt){const p=cwIn(d.x,d.z);d._in=p;d.hit=Math.max(0,(d.hit||0)-dt);d._tr=0;d.e=p?Math.min(1,d.e+dt/CW.chg*Math.min(1,pf)):Math.max(0,d.e-dt/cwT(d).T*(d.v>.1?1:.35))}}
// a beacon marks its drone on both maps, as it marks a frame
if(!CW_OFF){const _m=minimap;minimap=function(){_m();if(!grid)return;for(const d of CW.L)if(bkHas(d,'beacon')){mc.strokeStyle=bcOf(d)[1];mc.lineWidth=1.5;mc.beginPath();mc.arc(d.x/S*2,d.z/S*2,5,0,7);mc.stroke()}};
 const _g=mapDraw;mapDraw=function(){_g();const g=mapC,z=MP.z;for(const d of CW.L)if(bkHas(d,'beacon')){g.strokeStyle=bcOf(d)[1];g.lineWidth=2;g.beginPath();g.arc((d.x/S-MP.x)*z+VW/2,(d.z/S-MP.y)*z+VH/2,Math.max(8,1.6*z),0,7);g.stroke()}}}
// saved with the drone. v2.92 kept them in bk (on it), bw (wanted), ac: those become the same records
{const w=SV_W.crew,g=w[0],p=w[1];SV_W.crew=[()=>{const o=g();o.L.forEach((q,i)=>{const d=CW.L[i];if(d.mods&&d.mods.length)q.mods=JSON.parse(JSON.stringify(d.mods,(k,v)=>k[0]==='_'?undefined:v));if(d.pr)q.pr=d.pr;if(d.mg)q.mg=d.mg;if(d.pri)q.pri=d.pri});return o},v=>{p(v);for(const d of CW.L){const n=BK_AT[d.k],L=Array.isArray(d.mods)?d.mods:[];
 if(n&&!L.length)n.forEach((_,i)=>{const h=d.bk&&d.bk[i],q=d.bw&&d.bw[i],k=h||q;if(BKM[k])L.push({k,dk:i,vx:[[0,0,i]],face:-1,ghost:h?0:1,paid:h?1:0,wp:h?1:0,p:0,acc:k==='repair'&&d.ac||0})});delete d.bk;delete d.bw;delete d.ac;
 d.mods=n?L.filter(m=>m&&BKM[m.k]&&n[m.dk]):[];d._cap=bkCap(d)}}]}
// drones saved with a module that is too big for them since the slot sizes of Dec 28: its parts go to the HQ
{const _a=svApply;svApply=function(){const r=_a.apply(this,arguments),off=new Set();for(const d of CW.L){const D=BK_AT[d.k];if(!D||!d.mods)continue;const bad=d.mods.filter(m=>!bkFits(D[m.dk],m.k));if(!bad.length)continue;
  for(const m of bad){const c=m.paid||!m.ghost?MOD[m.k].cost:m.got||{};for(const k in c)inv[k]=(inv[k]||0)+c[k];off.add(MOD[m.k].n+' is too big for a '+cwT(d).n+' now: its parts are at the HQ, a '+bkWho(m.k)+' can carry it')}
  d.mods=d.mods.filter(m=>!bad.includes(m));d._cap=bkCap(d)}
 for(const t of off)toast(t,1);return r}}
// ---------- the drone's panel ----------
if(!CW_OFF){const _r=renderInfo;let last='',base='';renderInfo=function(){const d=infoB;if(!d||d.t!=='crew'||!BK_AT[d.k])return _r();const was=lastInfo;if(was===last)lastInfo=base;_r();base=lastInfo;const h=base+panel(d);if(h!==was)$('info').innerHTML=h;lastInfo=last=h};
 const L=t=>`<div class="lbl">${t}</div>`,panel=d=>{const D=BK_AT[d.k],M=d.mods||[],s=cwState(d);
  let h=L('On its back')+D.map((_,i)=>{const m=M.find(m=>m.dk===i),w=D.length>1?i?'Rear: ':'Front: ':'';return`<div>${w}${m?(m.ghost?'◌ ':(bkOn(d,m))?'● ':'○ ')+MOD[m.k].n+(m.ghost?' (weld it)':BKW[m.k]?' '+ic(BKW[m.k])+' '+(d.mg|0)+'/'+BKN.mag:bkSay(d,m)):'nothing'}</div>`}).join('');
  if(s)h+=`<div style="color:#cfe8a0">${s}</div>`+(Object.keys(cwOwed(d)).length?'<div class="row"><button data-a="craftg">Craft its parts</button></div>':'');
  if(bkArm(d))h+=L('Target')+`<div class="seg">${[['near','Nearest'],['tough','Toughest'],['fly','Flyers']].map(([k,n])=>`<button data-a="bkpri" data-k="${k}"${k===(d.pri||'near')?' class="on"':''}>${n}</button>`).join('')}</div>`;
  if(bkHas(d,'beacon'))h+=bcRow(d,'bkbc');h+=bkMore(d);
  return h+(M.length<D.length?`<div class="lbl">Pick a module in the Build menu and aim at the drone to put it on. It costs and does the same as in a frame. ${D.length>1&&D[0][4]!==D[1][4]?'The front':'This back'} takes modules of ${D[0][4]>1?'up to '+D[0][4]+' blocks':'1 block'}${D.length>1&&D[0][4]!==D[1][4]?', the rear of '+(D[1][4]>1?'up to '+D[1][4]+' blocks':'1 block'):''}: ${Object.keys(BKM).filter(k=>bkFits(D[0],k)).map(k=>MOD[k].n.toLowerCase()).join(', ')}.</div>`:'')};
 $('info').addEventListener('click',e=>{const b=e.target.closest('button'),d=infoB;if(!b||!['bkpri','bkbc'].includes(b.dataset.a)||!d||d.t!=='crew')return;if(b.dataset.a==='bkbc')d.bc=b.dataset.v;else d.pri=b.dataset.k;lastInfo='';renderInfo()})}
// ---------- looks: the frame modules' own models, small, on the deck ----------
function bkDraw(d,A,hit,g){const c=tool==='module'&&modAim&&modAim.b===d&&BKM[modK]&&BK_AT[d.k]?modAim:null;if(!d.mods&&!c)return;for(const m of d.mods||[]){TXG=m.ghost?txTintF(m.k,ghA(.3+.5*(m.wp||0),ghFull(m,MOD[m.k].cost))):0;try{bkPut(d,A,m,hit,g)}finally{TXG=0}}
 if(c&&!(d.mods||[]).some(m=>m.dk===c.dk)){TXG=txTint(c.err?[1,.35,.3,.45]:[.35,1,.5,.45],.55);try{bkPut(d,A,{k:modK,dk:c.dk},0,g)}finally{TXG=0}}}
function bkPut(d,A,m,hit,g){const k=m.k;const at=BK_AT[d.k][m.dk];const n=txName(k);if(!at||!txOK(n))return;const ex=k==='welder'?[1,1]:[0,1].map(i=>Math.max(...TXV[k].map(v=>v[i]))+1),big=Math.max(...ex),s=at[3]*2*BKM[k].s/big,B=A.slice();for(let j=0;j<9;j++)B[j]*=s;const o=txAdd(B,[(at[0]/s)-ex[0]/2,(at[1]/s)-ex[1]/2,at[2]/s]);o[10]-=gY(o[9],o[11]);const on=d.e>0&&!m.ghost;
 const l=k==='repair'||k==='welder'?on&&m.on?1:.12:k==='relay'?bkOn(d,m)?1:.05:k==='radar'||k==='flame'||k==='furnace'||k==='gencore'?on&&m.on?1:.25:k==='arc'?on&&m.on?.5+.5*Math.random():.25:k==='battery'?on?.1+.9*d.e:.05:k==='beacon'?on?.75+.25*Math.sin(time*3):.05:g;const br=m.ko?.35:isArm(m)&&m.hp!==undefined?.55+.45*m.hp/modMax(m):1,ls=m.ko||k==='relay'&&on&&!bkOn(d,m)?3:on?k==='beacon'?bcOf(d)[2]:2:0;if(k==='beacon'&&on&&!m.ko&&!TXG)bcLight(o,d,l,.6);if(k==='flame'&&!m.ghost)FLT.of.set(m,bkBody(d));txPut(n+'0',o,br,l,hit,ls);
 if(k!=='gun'){if(TXR.vao[n+'1'])txPut(n+'1',txTurn(m,o,time),br,l,hit,ls);return}
 // the barrels turn on their ring, whatever way the drone looks
 const q=!TXG&&d._g||{ang:d.h,pit:0};q.cx=d.x/S;q.cy=d.z/S;const a=(q.ang??d.h)-d.h,X=[0,1,2].map(r=>B[r]*Math.cos(a)-B[3+r]*Math.sin(a)),Y=[0,1,2].map(r=>B[3+r]*Math.cos(a)+B[r]*Math.sin(a)),c=txAdd(o,[1,1,0]);
 const G=[...X,...Y,B[6],B[7],B[8],0,0,0];for(let r=0;r<3;r++)G[9+r]=c[9+r]-X[r]-Y[r];gunTilt(G,q,[1,g,hit,on?2:0]);txPut('gun1',G,1,g,hit,on?2:0)}
