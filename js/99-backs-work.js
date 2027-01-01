// ---------- modules that make, dig, store and collect, on a drone's back ----------
// [gospel] (user, Dec 28): "All modules should be allowed if they have space". "The drone counts as their frame": its claws are the storage, its charge is the power. Press and drawer work while it drives; only what is tied to a place parks.
// Not on a drone [gospel]: input and output (the claws do that), and no belts.
// How: 99-backs-frame.js's stand-in frame. 'make' holds a press, drawer or cell charger and gets the load as its storage: d.ld.q = what lies in the claws while it is half done ({item: n}). 'drill' stands on the ore the drone parks at (d._ore = its tile). 'bay' is home to a Drone bay's collector.
// Claude's: which ore it digs on its own (the one the HQ has least of), what a socket does (keeps one charged cell for the way outside power range), and that the rest fit but do nothing alone.
const BKNO={in:'No ports on a drone: its claws load it',out:'No ports on a drone: its claws unload it',lift:'A lift only serves a port, and drones have none'};
// modules that have nothing to work with, one on a back with no pipes and no neighbours. The sentence is shown when one is put on, and in the panel
const BKX={sw:'does nothing, a drone has no cable to switch',speed:'does nothing, it speeds up the module it touches and there is no room for another',fan:'does nothing, it cools the machine it touches',jacket:'does nothing, it cools the machine it touches',
 pport:'does nothing, no pipe reaches a drone',pump:'does nothing, it pumps into pipes and none reach a drone',fill:'does nothing, it fills from pipes and none reach a drone',drain:'does nothing, it empties into pipes and none reach a drone',
 burn:'does nothing, there is no machine to heat',turb:'does nothing, it runs on steam from a pipe',bed:'does nothing, it needs water from a pipe'};
Object.assign(BKX,{cond:'does nothing, it fills pipes and none reach a drone',sep:'does nothing, it fills pipes and none reach a drone'});
for(const k of['store','drill','press','drawer','charg','sock','bay','furnace','gencore','arc',...Object.keys(BKX)])if(MOD[k]&&!BKM[k]&&MOD[k].v.length<=BKS.large){const h=i=>Math.max(...(TXV[k]||MOD[k].v).map(v=>v[i]))+1;BKM[k]={s:h(2)>1&&h(0)*h(1)===1?.55:1/* tall and thin ones would tower over a Pig */};if(!BKX[k])bkNote(k)}
Object.assign(BKF,{make:{press:1,drawer:1,charg:1,furnace:1},drill:{drill:1},bay:{bay:1}});
const BKD={R:3.2,near:5,coal:4,t:0,L:[]}; // coal: how much a generator core keeps aboard; metres from which the drill reaches its ore; how near to an ore you must send it; the ores in power range, looked up every few seconds
// ---------- press, drawer, cell charger: they turn the load into something else ----------
// what module m makes of item k: [what, how many in, how many out], or null
const bkRec=(d,m,k)=>{if(m.k==='press'){const r=PRESS[d.pr||'gear'];return r&&r.in[k]?[d.pr||'gear',r.in[k],r.k]:null}if(m.k==='drawer')return k==='cu'?['wire',1,2]:null;if(m.k==='charg')return k==='cell'?['celc',1,1]:null;if(m.k==='furnace')return k==='io'?['fe',1,1]:k==='co'?['cu',1,1]:null;return null};
const bkMaker=d=>d.mods&&d.mods.find(m=>BKF.make[m.k]&&!m.ghost&&!m.ko);
const bkBatch=(d,r)=>{const c=cwT(d).cap;return Math.min(Math.floor(c/r[1]),Math.floor(c/r[2]))*r[1]}; // the most it may load, so that what comes out has a claw each
cwMade=(d,k)=>{const m=bkMaker(d),r=m&&bkRec(d,m,k);return r&&bkBatch(d,r)>0?r[0]:k};
cwMost=(d,k)=>{const m=bkMaker(d),r=m&&bkRec(d,m,k),n=r?bkBatch(d,r):0;return n>0?n:cwT(d).cap};
// a load that is to become k is not k yet
cwBusy=(d,k)=>{if(!d.ld||d.ld.k===k)return false;d._s=(d.e>0?({press:'pressing ',drawer:'drawing ',charg:'charging ',furnace:'smelting '})[(bkMaker(d)||{}).k]||'making ':'')+IT[k].n.toLowerCase();return true};
function bkMake(d,dt){const m=bkMaker(d);if(!m)return;m.on=false;if(!d.ld||d.e<=0)return;const j=d._j&&d._j.raw?d._j:null,rt=d.ord&&d.ord.m==='route'&&d.ld.k===d.ord.k&&!d._fill;if(!d.ld.q&&!j&&!rt)return;
 const was=d.pr;if(m.k==='press'&&(d.ld.to||j&&j.k))d.pr=d.ld.to||j.k;const r=bkRec(d,m,d.ld.k),to=d.pr;d.pr=was;if(!r||!d.ld.q&&d.ld.n<r[1])return;
 const b=bkBody(d,'make');b.pr=m.k==='press'?to:'rod';b.fx.cap=1e3;b.npf=1;b.st=d.ld.q||{[d.ld.k]:d.ld.n};d.ld.to=r[0];frameUpd(b,dt);d.ld.q=b.st;d.ld.n=Math.max(1,stN(b));
 if((b.st[d.ld.k]||0)<r[1]&&!m.held){const n=b.st[r[0]]||0;if(n){d.ld={k:r[0],n};m.p=0;cwPop(d,r[0],1)}else{delete d.ld.q;delete d.ld.to}}}
// parts a ghost waits for that are nowhere to be had, but could be made on the way
function bkPlan(d){const m=bkMaker(d);if(!m||d.ld||d.e<.3||m.k==='charg'||m.k==='furnace')return false;
 for(const g of CW.gh){if(!g.w||!cwSafe(g.x,g.z))continue;for(const k in g.w){if(m.k==='press'?!PRESS[k]:k!=='wire')continue;if(cwAny(k)>0||cwLacks(g,k,d)<=0)continue;const left=CW.gh.reduce((s,c)=>c.w?s+cwLacks(c,k,d):s,0)-wbSure(k);if(left<=0)continue;
   const raw=m.k==='press'?'fe':'cu',was=d.pr;d.pr=k;const r=bkRec(d,m,raw),n=r?bkBatch(d,r):0;d.pr=was;if(!n||cwReach(g.o,g.q)!==1)continue;const f=cwFrom(d,raw,g.x,g.z,n);if(!f||f.n<r[1])continue;
   const out=Math.min(left,Math.floor(f.n/r[1])*r[2]),p=cwPlanFor(d,k,g,out);if(p.n){d._j={t:'haul',k,st:p.st,n:p.n,src:f.o,raw,rn:Math.min(Math.ceil(p.n/r[2])*r[1],Math.floor(f.n/r[1])*r[1])};return true}}}return false}
cwRaw=function(d,j,dt){const b=j.src||hq,has=()=>b===hq?inv[j.raw]||0:cwFree(b,j.raw,1);d._s='fetching '+IT[j.raw].n.toLowerCase()+' to make '+IT[j.k].n.toLowerCase();if(has()<j.rn){cwEnd(d);return}
 if(!cwAtSrc(d,b,dt)){cwNoWay(d);return}d.v=0;if((d._ld=(d._ld||0)+dt)<.35)return;d._ld=0;cwTake(b,j.raw,j.rn);d.ld={k:j.raw,n:j.rn};cwPop(d,j.raw,1);cwStop(d)};
// ---------- drill: parks at the ore and digs into the claws ----------
const bkDrill=d=>{const m=bkMod(d,'drill');return m&&!m.ko?m:null};
const bkOreQ=(x,y)=>({x0:x*S,z0:y*S,x1:(x+1)*S,z1:(y+1)*S,y:0});
function bkOres(){if(time<BKD.t&&BKD.t-time<9)return BKD.L;BKD.t=time+3;const was=new Map(BKD.L.map(o=>[o.i,o]));return BKD.L=nodes.map(([x,y])=>{const i=y*W+x,o=ore.get(i),b=grid.get(i);if(!o||!(o.a>0)||b&&!BELTY[b.t]||!cwIn((x+.5)*S,(y+.5)*S))return null;const p=was.get(i)||{i,x,y,q:bkOreQ(x,y)};p.t=o.t;return p}).filter(Boolean)}
function bkOrePick(d){let t=null,bs=1e9;const L=bkOres();for(const o of L){if(CW.L.some(p=>p!==d&&p._j&&p._j.t==='mine'&&p._j.o===o))continue;const s=((inv[o.t]||0)+(inv[{io:'fe',co:'cu'}[o.t]]||0)/* the HQ smelts these */)*1e3+Math.hypot((o.x+.5)*S-hq.cx*S,(o.y+.5)*S-hq.cy*S);if(s<bs&&(!o._cw||typeof o._cw.w!=='string'||time-o._cw.t>30)){bs=s;t=o}}return t}
// at the ore: dig. true while it can
function bkDig(d,x,y,dt){const m=bkDrill(d),i=y*W+x,o=ore.get(i);if(!m||!o||!(o.a>0)||d.e<=0)return false;const cap=cwT(d).cap;if(d.ld&&(d.ld.k!==o.t||d.ld.n>=cap))return false;
 d._ore=[x,y];const b=bkBody(d,'drill');b.fx.cap=cap;b.npf=1;b.st=d.ld?{[d.ld.k]:d.ld.n}:{};const was=d.ld?d.ld.n:0;frameUpd(b,dt);const n=b.st[o.t]||0;d.ld=n?{k:o.t,n}:null;if(n>was)cwPop(d,o.t,1);d._dg=time;d.v=0;d._s='drilling '+IT[o.t].n.toLowerCase();return true}
const bkAtOre=(d,q)=>!d.l&&cwGap(q,d.x,d.z)<=BKD.R;
// sent to an ore, it goes on digging there and brings the ore to the HQ
function bkPost(d,o,dt){if(!bkDrill(d)||o.m!=='go'||o.l)return false;let s=o._o;if(!s||!(ore.get(s.y*W+s.x)||{}).a){s=null;let bs=BKD.near;for(const[x,y]of nodes){const u=Math.hypot((x+.5)*S-o.x,(y+.5)*S-o.z),q=ore.get(y*W+x);if(u<bs&&q&&q.a>0&&!FR[(grid.get(y*W+x)||{}).t]){bs=u;s={x,y,q:bkOreQ(x,y)}}}o._o=s}if(!s)return false;
 const t=(ore.get(s.y*W+s.x)||{}).t;if(d.ld&&(d.ld.k!==t||d.ld.n>=cwT(d).cap)||d.e<.15&&!d._in){if(d._bk!==1){d._bk=1;cwStop(d)}d._s=d.ld?'bringing '+IT[d.ld.k].n.toLowerCase()+' to the HQ':'charging, then on with its ore';if(cwAtHQ(d,dt)){d.v=0;if(d.ld){inv[d.ld.k]=(inv[d.ld.k]||0)+d.ld.n;cwPop(d,d.ld.k);d.ld=null}if(d.e>.6){d._bk=0;cwStop(d)}else d._s='charging, then on with its ore'}return true}
 if(d._bk&&d.e<.6&&d._in){d.v=0;d._s='charging, then on with its ore';return true}if(d._bk){d._bk=0;cwStop(d)}
 if(bkAtOre(d,s.q)){if(d._p)cwStop(d);return bkDig(d,s.x,s.y,dt)}d._s='on its way to its ore';const g=cwGo(d,cwBy(s.q,BKD.R-.4),(s.x+.5)*S,(s.y+.5)*S,s);if(g===1){if(cwDrive(d,dt)){d._p=null;d._gk=null}}else if(!g)return false;return true}
if(!CW_OFF){
 {const _b=bkBody;const at=d=>d._ore||[Math.floor(d.x/S),Math.floor(d.z/S)];bkBody=function(d,s){const had=d._bf&&d._bf[s],b=_b(d,s);if(!had&&s==='drill')Object.defineProperties(b,{x:{get:()=>at(d)[0]},y:{get:()=>at(d)[1]}});if(s==='bay')b.npf=d.e>0?1:0;return b}}
 // ---------- generator core: burns coal for its own drone where no power reaches it ----------
 const gen=(d,dt)=>{const m=bkMod(d,'gencore');if(!m||m.ko)return;m.on=false;if(d._in||d.e>=.98||d.hp<=0)return;if(!(m.fuel>0)){if(!m.held)return;m.held--;m.fuel=BAL.genT}m.fuel-=dt;d.e=Math.min(1,d.e+BAL.gen*dt/bkCap(d));m.on=true};
 const genLow=d=>{const m=bkMod(d,'gencore');return m&&!m.ko&&(m.held||0)<BKD.coal?m:null};
 // ---------- cell socket: one charged cell for the way outside power range ----------
 const sock=(d,dt)=>{const m=bkMod(d,'sock');if(!m||m.ko)return;m.on=false;if(!m.held||!(m.e>0)||d._in||d.e>=.98||d.hp<=0)return;const E=bkCap(d),g=Math.min(BOT.mw*dt,m.e,(1-d.e)*E);m.e-=g;d.e+=g/E;m.p=1-m.e/BOT.mj;m.on=true};
 const _t=cwThink;cwThink=function(d){const s=bkMod(d,'sock');if(s&&!d.ld&&d._in&&!(s.held&&s.e>1)&&(s.held||inv.celc>0)&&d.e>=.15){d._j={t:'cell'};return}
  if(genLow(d)&&!d.ld&&d._in&&inv.coal>0&&d.e>=.15){d._j={t:'coal'};return}
  if(bkPlan(d))return;
  if(bkDrill(d)&&!d.ld&&d.e>=.3){const o=bkOrePick(d);if(o&&cwSafe((o.x+.5)*S,(o.y+.5)*S)&&cwReach(o,o.q)===1){d._j={t:'mine',o};return}}_t(d)};
 const _j=cwJob;cwJob=function(d,j,dt){
  if(j.t==='coal'){const m=genLow(d);if(!m||d.ld||!(inv.coal>0)){cwEnd(d);return}d._s='fetching coal for its generator';if(!cwAtHQ(d,dt)){cwNoWay(d);return}d.v=0;if((d._ld=(d._ld||0)+dt)<.35)return;d._ld=0;const n=Math.min(BKD.coal-(m.held||0),Math.floor(inv.coal));inv.coal-=n;m.held=(m.held||0)+n;cwPop(d,'coal',1);cwEnd(d);return}
  if(j.t==='cell'){const s=bkMod(d,'sock');if(!s||d.ld||s.held&&s.e>1||!s.held&&!(inv.celc>0)){cwEnd(d);return}d._s='fetching a charged cell for its socket';if(!cwAtHQ(d,dt)){cwNoWay(d);return}d.v=0;if((d._ld=(d._ld||0)+dt)<.35)return;d._ld=0;if(s.held){inv.cell=(inv.cell||0)+1;s.held=0;s.e=0}if(inv.celc>0){inv.celc--;s.held=1;s.e=BOT.mj;s.p=0;cwPop(d,'celc',1)}cwEnd(d);return}
  if(j.t!=='mine')return _j(d,j,dt);const o=j.o;if(!bkDrill(d)||!(ore.get(o.i)||{}).a||!cwSafe((o.x+.5)*S,(o.y+.5)*S)){cwEnd(d);return}
  if(bkAtOre(d,o.q)){if(d._p)cwStop(d);if(!bkDig(d,o.x,o.y,dt))cwEnd(d);return}d._s='on its way to '+IT[o.t].n.toLowerCase();const g=cwGo(d,cwBy(o.q,BKD.R-.4),(o.x+.5)*S,(o.y+.5)*S,o);if(g===1){if(cwDrive(d,dt)){d._p=null;d._gk=null}}else if(!g){o._cw={t:time,w:'No way there for a drone'};cwEnd(d)}};
 const _r=cwOrder;cwOrder=function(d,dt){if(!bkPost(d,d.ord,dt))_r(d,dt)};
 const _o=cwOne;cwOne=function(d,dt){_o(d,dt);if(!d.mods||!d.mods.length)return;bkMake(d,dt);sock(d,dt);gen(d,dt);const m=bkMod(d,'drill');if(m&&m.on&&!(time-d._dg<.2))m.on=false;
  // the collector charges from the drone it stands on
  if(bkHas(d,'bay')&&d.hp>0)frameUpd(bkBody(d,'bay'),dt)};
 // the collector lands on its drone, wherever that is
 const _h=drHome;drHome=function(b,m){const d=b.dr;if(!d)return _h(b,m);const a=BK_AT[d.k][m.dk],c=Math.cos(d.h),s=Math.sin(d.h);return[d.x+c*a[1]-s*a[0],(d._y??gY(d.x,d.z)+STH*d.l)+a[2]+a[3]*puDeck(1),d.z+s*a[1]+c*a[0],d.h]};
 bkSize=(d,m)=>BK_AT[d.k][m.dk][3];// as small as the bay it belongs to
 // the four on a Storage bay stand on top of it
 const _w=bkDraw;bkDraw=function(d,A,hit,g){_w(d,A,hit,g);const m=bkMod(d,'store');if(!m||!d.ld)return;const a=BK_AT[d.k][m.dk],n=d.ld.n-CWT[d.k].cap;for(let i=0;i<Math.min(4,n);i++)cwLoad(A,d.ld,[a[0]+(i&1?1:-1)*a[3]*.48,a[1]+(i>1?1:-1)*a[3]*.48,a[2]+a[3]*1.02])};
}
// ---------- panel ----------
{const _n=bkOn;bkOn=(d,m)=>BKX[m.k]?false:m.k==='store'||m.k==='sock'&&!!m.held&&m.e>0||_n(d,m);
 const _s=bkSay;bkSay=(d,m)=>BKX[m.k]?`: <span style="color:#ffc24a">${BKX[m.k]}</span>`:m.k==='store'?' +4 items':m.k==='gencore'?m.on?' charges it':' '+(m.held||0)+'/'+BKD.coal+' coal, for the way outside power range':m.k==='sock'?m.held?' cell '+Math.ceil(m.e)+'/'+BOT.mj+' MJ':' no charged cell':m.k==='bay'&&m.dr?({dock:m._ch?' its drone charges':' its drone waits',go:' its drone is out',load:' its drone collects',give:' its drone unloads at the HQ',back:' its drone comes back'})[m.dr.s]||'':_s(d,m)}
// under the slots: what a press makes on a route, what the drill does
function bkMore(d){const m=bkMaker(d);let h='';if(m&&m.k==='press')h+=`<div class="lbl">Presses on a route. On its own, what a ghost waits for</div><div class="seg">${['rod','gear'].map(k=>`<button data-a="bkpr" data-k="${k}"${k===(d.pr||'gear')?' class="on"':''}>${ic(k)}</button>`).join('')}</div>`;
 else if(m)h+=`<div class="lbl">On a Route with ${m.k==='drawer'?'copper plates it draws them to wire':m.k==='furnace'?'ore it smelts it to plates':'empty cells it charges them'} on the way.</div>`;
 if(bkDrill(d))h+='<div class="lbl">Digs the ore the HQ has least of. Send it to an ore with Go there, and it stays with that one.</div>';return h}
$('info').addEventListener('click',e=>{const b=e.target.closest('button'),d=infoB;if(!b||b.dataset.a!=='bkpr'||!d||d.t!=='crew')return;d.pr=b.dataset.k;lastInfo='';renderInfo()});
