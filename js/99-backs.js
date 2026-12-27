// ---------- modules on the drones' backs ----------
// [gospel] (user, Dec 25 and 26): drones carry modules on their backs, and those dictate what a drone does: armed ones fight, the others run from enemies. Drones use the modules you build for frames, look and price included. Which fits where, what each does and all numbers are Claude's.
// BK_AT: where the deck is [right, forward, up, half its width in metres], per kind; the Imp has none. A deck under .2 is a small slot.
// d.bk: what is on each deck, d.bw: what you want there ('' = nothing). A drone drives to the HQ to be changed: the module's parts come out of the HQ, the old ones go back in. Both are saved, so are d.mg (rounds in the gun) and d.ac (health left in the plate the kit is using up).
const BK_AT={rover:[[0,-.2,.525,.17]],salam:[[0,-.24,.42,.175]],journ:[[0,.2,.485,.175],[0,-.2,.485,.175]],pig:[[0,-.09,.555,.27]]};
// h: how high it stands on the deck in its own slots, s: how much of the deck's width it takes
const BKM={repair:{s:.62,t:'Finds damaged machines within power range and mends them, 25 health for an iron plate from the HQ.'},battery:{s:.8,t:'Drives three times as long outside power range.'},beacon:{s:.8,t:'Uncovers one and a half times as much of the map, and lights the way.'},gun:{big:1,s:1,t:'Fights: goes for enemies near the HQ and near itself. 20 rounds, refilled with ammo at the HQ.'}};
const BKN={T:3,eye:1.5,heal:12,plate:25,mag:20,R:26,near:17,dmg:30,cd:.7,seek:46};
const bkCan=(d,i,k)=>!k||BKM[k]&&(!BKM[k].big||BK_AT[d.k][i][3]>.2)&&(MOD[k].tier||1)<=tier;
const bkHas=(d,k)=>!!d.bk&&d.bk.includes(k);
// ---------- what they change ----------
{const _t=cwT;cwT=d=>{const c=_t(d);if(!d.bk)return c;const B=bkHas(d,'battery'),E=bkHas(d,'beacon');if(!B&&!E)return c;const key=(B?1:0)+(E?2:0),M=c._bk=c._bk||{};return M[key]=M[key]||Object.assign(Object.create(c),{T:c.T*(B?BKN.T:1),eye:c.eye*(E?BKN.eye:1)})}}
// the first deck whose wish can be granted now: [deck, module]
function bkNext(d){if(!d.bw)return null;for(let i=0;i<d.bw.length;i++){const k=d.bw[i],h=d.bk&&d.bk[i]||'';if(k!==h&&(!k||bkLacks(k)===''))return[i,k]}return null}
const bkLacks=k=>{const c=MOD[k].cost,l=Object.keys(c).filter(i=>(inv[i]||0)<c[i]);return l.length?vmAnd(l.map(i=>c[i]+' '+IT[i].n.toLowerCase()),'and'):''};
const bkBack=k=>{if(k)for(const i in MOD[k].cost)inv[i]=(inv[i]||0)+MOD[k].cost[i]};
function bkWant(d,i,k){const n=BK_AT[d.k];if(!n||!n[i]||!bkCan(d,i,k))return;d.bw=n.map((_,j)=>j===i?k:(d.bw||d.bk||[])[j]||'');d._w=0;if(!d.ld&&!d.ord){d._j=null;cwStop(d)}}
function bkFit(d,i,k){const was=d.bk&&d.bk[i]||'';if(k){const c=MOD[k].cost;for(const j in c)inv[j]-=c[j]}bkBack(was);if(was==='gun'&&d.mg>0)inv.am=(inv.am||0)+d.mg;if(was==='gun')d.mg=0;d.bk=BK_AT[d.k].map((_,j)=>j===i?k:d.bk&&d.bk[j]||'');toast(k?cwNm(d)+' has its '+MOD[k].n.toLowerCase():cwNm(d)+' has an empty deck again');snd('c_frame',{at:[d.x,STH*d.l+.6,d.z]});burst(d.x/S,d.z/S,.7,6,'spark',2)}
// ---------- repair kit ----------
const bkHurt=b=>!b.dead&&!b.ghost&&b!==hq&&(b.hp<b.mhp||b.mods&&b.mods.some(m=>!m.ghost&&m.hp!==undefined&&m.hp<modMax(m)));
function bkMendJob(d){let best=null,bs=1e9;for(const b of blds){if(!bkHurt(b)||CW.L.some(o=>o!==d&&o._j&&o._j.t==='mend'&&o._j.o===b)||!cwIn(b.cx*S,b.cy*S)||!cwSafe(b.cx*S,b.cy*S))continue;const s=Math.hypot(b.cx*S-d.x,b.cy*S-d.z);if(s<bs&&cwReach(b,cwBox(b))===1){bs=s;best=b}}return best}
function bkMend(d,j,dt){const b=j.o;if(!bkHurt(b)||!cwSafe(b.cx*S,b.cy*S)){cwEnd(d);return}
 if(!(d.ac>0)&&!(d.ld&&d.ld.k==='fe')){d._s='fetching iron plates to mend with';if(!cwAtHQ(d,dt)){cwNoWay(d);return}const n=Math.min(cwT(d).cap,inv.fe||0);if(!n){cwEnd(d);d._w=4;return}if((d._ld=(d._ld||0)+dt)<.35)return;d._ld=0;inv.fe-=n;d.ld={k:'fe',n};cwPop(d,'fe',1);cwStop(d);return}
 const q=cwBox(b);if(!(Math.abs(STH*d.l-q.y)<=CW.lift&&cwGap(q,d.x,d.z)<=CW.near)){d._s='on its way to mend '+DEF[b.t].n.toLowerCase();cwMove(d,{o:b,q},dt);return}
 d.v=0;d._s='mending '+DEF[b.t].n.toLowerCase();if(!(d.ac>0)){d.ac=BKN.plate;if(!--d.ld.n)d.ld=null;cwPop(d,'fe')}
 const h=Math.min(BKN.heal*dt,d.ac),m=(b.mods||[]).find(m=>!m.ghost&&m.hp!==undefined&&m.hp<modMax(m));d.ac-=h;d._md=time;if(m){m.hp=Math.min(modMax(m),m.hp+h);if(m.ko&&m.hp>=modMax(m)){m.ko=0;frameCalc(b)}}else b.hp=Math.min(b.mhp,b.hp+h);
 if(Math.random()<dt*7)burst(Math.max(b.x,Math.min(b.x+b.fw,d.x/S)),Math.max(b.y,Math.min(b.y+b.fh,d.z/S)),q.y+.5+Math.random()*.6,2,'spark',2)}
{const _t=cwThink;cwThink=function(d){if(bkHas(d,'repair')&&!(d.ld&&d.ld.k!=='fe')&&d.e>=.3&&(d.ac>0||d.ld||inv.fe>0)){const b=bkMendJob(d);if(b){d._j={t:'mend',o:b};return}}
  if(!d.ld&&d.e>=.15&&d.bw&&bkNext(d)){d._j={t:'fit'};return}_t(d)};
 const _j=cwJob;cwJob=function(d,j,dt){if(j.t==='mend')return bkMend(d,j,dt);if(j.t!=='fit')return _j(d,j,dt);const w=bkNext(d);if(!w){cwEnd(d);return}d._s='driving to the HQ to be fitted';if(!cwAtHQ(d,dt)){cwNoWay(d);return}d.v=0;d._s='being fitted at the HQ';if((d._ld=(d._ld||0)+dt)<1.2)return;d._ld=0;bkFit(d,...w);cwEnd(d)}}
// ---------- gun mount ----------
// the gun itself stands on the drone as if it were a turret: a stand-in with the turret's own fields
function bkGun(d,dt){const g=d._g=d._g||{tc:0,cd:0,ang:d.h,pit:0,pri:'near'};g.cx=d.x/S;g.cy=d.z/S;const was=g.ang;if(d.e>0&&d.mg>0&&gun(g,BKN.R/S,d.mg,dt,BKN.dmg,STH*d.l+1)){g.cd=BKN.cd;d.mg--}
 const w=g.tgt&&g.tgt.hp>0&&!g.tgt.dead?g.ang:d.h,a=Math.atan2(Math.sin(w-was),Math.cos(w-was));if(w===d.h)g.ang=was+Math.max(-2*dt,Math.min(2*dt,a));return g}
// who an armed drone goes for: near itself, or near the HQ
function bkFoe(d){let t=null,bs=1e9;for(const e of enemies){if(e.dead||e.gd)continue;const x=e.x*S,z=e.y*S,s=Math.hypot(x-d.x,z-d.z);if(s<bs&&(s<BKN.seek||Math.hypot(x-hq.cx*S,z-hq.cy*S)<HQ_R+12)){bs=s;t=e}}return t&&[t,bs]}
function bkFight(d,dt){const f=bkFoe(d);if(!f)return false;const[t,s]=f;d._j=null;d._s='fighting';if(s<BKN.near){cwStop(d);return true}
 d._ft=(d._ft||0)-dt;if(!d._p||d._ft<=0){d._ft=1.2;d._gk=null;d._nt=0;const tx=t.x,ty=t.y;if(!cwGo(d,(x,y)=>Math.hypot(x+.5-tx,y+.5-ty)*S<BKN.near-2,tx*S,ty*S,'foe')){d._p=null;d.v=0;d._ft=2;return s<BKN.R}}if(d._p)cwDrive(d,dt);return true}
{const _o=cwOne;cwOne=function(d,dt){if(!bkHas(d,'gun'))return _o(d,dt);d.mg=d.mg||0;bkGun(d,dt);
  if(d.ord||d.mg<=0&&!(inv.am>0)||d.e<=0){return _o(d,dt)}
  // out of rounds or, in a quiet moment, short of them: to the HQ
  const foe=bkFoe(d);if(d.mg<=0||!foe&&(!d._j||d._j.t==='park')&&!d.ld&&d.mg<BKN.mag*.6&&inv.am>0||d._rl8){if(!d._rl8){d._rl8=1;cwStop(d)}bkPower(d,dt);d._j=null;d._s='fetching ammo';if(cwAtHQ(d,dt)){d.v=0;if((d._ld=(d._ld||0)+dt)>.5){d._ld=0;const n=Math.min(BKN.mag-d.mg,inv.am||0);inv.am-=n;d.mg+=n;d._rl8=0;if(n)cwPop(d,'am',1);cwStop(d)}}return}
  if(foe&&d.e>.12){if(d.ld&&!d._fg)cwStop(d);d._fg=1;d._fl=0;bkPower(d,dt);if(bkFight(d,dt))return}else if(d._fg){d._fg=0;cwStop(d)}
  _o(d,dt)};
 // the first lines of cwOne: charge, and mending itself in peace
 function bkPower(d,dt){const p=cwIn(d.x,d.z);d._in=p;d.hit=Math.max(0,(d.hit||0)-dt);d._tr=0;d.e=p?Math.min(1,d.e+dt/CW.chg*Math.min(1,pf)):Math.max(0,d.e-dt/cwT(d).T*(d.v>.1?1:.35))}}
// a lost drone's modules are lost with it; what is on the back of one the HQ takes nothing for stays on
{const w=SV_W.crew,g=w[0],p=w[1],K=['bk','bw','mg','ac'];SV_W.crew=[()=>{const o=g();o.L.forEach((q,i)=>{for(const k of K)if(CW.L[i][k]!==undefined)q[k]=CW.L[i][k]});return o},v=>{p(v);for(const d of CW.L){const n=BK_AT[d.k];for(const k of['bk','bw'])if(d[k]!==undefined)d[k]=n&&Array.isArray(d[k])?n.map((_,i)=>BKM[d[k][i]]?d[k][i]:''):undefined}}]}
// ---------- the drone's panel ----------
if(!CW_OFF){const _r=renderInfo;renderInfo=function(){const d=infoB;if(!d||d.t!=='crew'||!BK_AT[d.k])return _r();const l0=lastInfo;if(lastInfo===d._bh)lastInfo=d._ph;_r();
  if(lastInfo===d._ph&&l0===d._bh&&d._bs===bkSig(d))return void(lastInfo=l0);d._ph=lastInfo;d._bs=bkSig(d);d._bh=lastInfo+bkPanel(d);$('info').innerHTML=d._bh;lastInfo=d._bh};
 const bkSig=d=>[tier,(d.bk||[]).join(),(d.bw||[]).join(),d.mg|0,...(d.bw||[]).map(k=>k?bkLacks(k):'')].join('|');
 const bkPanel=d=>BK_AT[d.k].map((_,i)=>{const h=d.bk&&d.bk[i]||'',w=d.bw?d.bw[i]||'':h,L=['',...Object.keys(BKM).filter(k=>!BKM[k].big||BK_AT[d.k][i][3]>.2)],n=k=>k?MOD[k].n:'Nothing',m=w&&w!==h?bkLacks(w):'';
  return`<div class="lbl">On its back${BK_AT[d.k].length>1?i?', rear':', front':''}</div><div class="seg" style="flex-wrap:wrap">${L.map(k=>{const lock=k&&(MOD[k].tier||1)>tier;return`<button data-a="bk" data-i="${i}" data-k="${k}"${k===w?' class="on"':''}${lock?' disabled title="Tier '+MOD[k].tier+'"':''}>${n(k)}</button>`}).join('')}</div>`+
   (w!==h?`<div style="color:#ffc24a">${w?m?'Needs '+m+' at the HQ':'Drives to the HQ to be fitted':'Drives to the HQ to take it off'}</div>`:'')+(w?`<div>${BKM[w].t}${w!==h?' '+costStr(MOD[w].cost):''}</div>`:'')+(h==='gun'?`<div>${ic('am')} ${d.mg|0}/${BKN.mag}</div>`:'')}).join('');
 $('info').addEventListener('click',e=>{const b=e.target.closest('button'),d=infoB;if(!b||b.dataset.a!=='bk'||!d||d.t!=='crew')return;bkWant(d,+b.dataset.i,b.dataset.k);lastInfo='';renderInfo()})}
// ---------- looks: the frame modules' own models, small, on the deck ----------
function bkDraw(d,A,hit,g){if(!d.bk)return;d.bk.forEach((k,i)=>{const at=BK_AT[d.k][i],n=k&&txName(k);if(!k||!at||!txOK(n))return;const big=k==='gun'?2:1,s=at[3]*2*BKM[k].s/big,B=A.slice();for(let j=0;j<9;j++)B[j]*=s;const o=txAdd(B,[(at[0]/s)-big/2,(at[1]/s)-big/2,at[2]/s]);o[10]-=gY(o[9],o[11]);const on=d.e>0;
  const l=k==='repair'?on&&time-(d._md??-9)<.4?1:.4:k==='battery'?on?.1+.9*d.e:.05:k==='beacon'?on?.75+.25*Math.sin(time*3):.05:g;txPut(n+'0',o,1,l,hit,on?2:0);if(k!=='gun'){if(TXR.vao[n+'1'])txPut(n+'1',o,1,l,hit,on?2:0);if(k==='beacon'&&on&&!paused)dlHold([o[9],o[10]+gY(o[9],o[11])+s*1.2,o[11]],9,[1,.86,.6],.5);return}
  // the barrels turn on their ring, whatever way the drone looks
  const q=d._g||{ang:d.h,pit:0};q.cx=d.x/S;q.cy=d.z/S;const a=(q.ang??d.h)-d.h,X=[0,1,2].map(r=>B[r]*Math.cos(a)-B[3+r]*Math.sin(a)),Y=[0,1,2].map(r=>B[3+r]*Math.cos(a)+B[r]*Math.sin(a)),c=txAdd(o,[1,1,0]);
  const G=[...X,...Y,B[6],B[7],B[8],0,0,0];for(let r=0;r<3;r++)G[9+r]=c[9+r]-X[r]-Y[r];gunTilt(G,q,[1,g,hit,on?2:0]);txPut('gun1',G,1,g,hit,on?2:0)})}
