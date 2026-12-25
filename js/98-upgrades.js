// ---------- uses for the region parts (v2.44, belts and relays v2.51) [slop: the uses named on the production page, all amounts] ----------
// A heavy motor, a processor or a power cell is fitted into a module that stands already: click the machine, press its button. m.up = 1 on the module: saved with it,
// handed back when it is taken out or the module is disassembled, lost when the module is destroyed; blueprints don't carry it. The ember core is fuel: gencore in 19-frames.js.
const UPG={drill:{i:'servo',x:2,t:'twice the speed'},press:{i:'servo',x:2,t:'twice the speed'},drawer:{i:'servo',x:2,t:'twice the speed'},arm:{i:'proc',x:2,t:'twice the speed'},gun:{i:'proc',t:'reach 40 m'},battery:{i:'cell',bat:2,t:'1200 MJ'},relay:{i:'cell',t:'reach 24 m'}};
{const w={servo:'heavy motor',proc:'processor',cell:'power cell'};for(const k in UPG)MOD[k].d+=` A ${w[UPG[k].i]} fitted into it later: ${UPG[k].t}.`;
 const _c=frameCalc;frameCalc=function(b){_c(b);for(const m of b.fx.work)if(m.up&&UPG[m.k]&&UPG[m.k].x)m.mult=(m.mult||1)*UPG[m.k].x;
  for(const m of b.mods)if(m.up&&m.k==='battery'&&!m.ghost&&!m.ko)b.fx.bat+=UPG.battery.bat};
 // twice the work takes twice the power
 const _u=frameUpd;frameUpd=function(b,dt){_u.apply(this,arguments);for(const m of b.fx.work)if(m.up&&m.on&&UPG[m.k]&&UPG[m.k].x)b.fpw+=MOD[m.k].pow||0};
 const _g=modGrind;modGrind=function(b,m){if(m.up)upBack(m);_g(b,m)};
 const _p=framePanel;framePanel=function(b){const h=_p(b);if(b.ghost)return h;const i=h.indexOf('<div class="lbl">Input ports accept');/* above the long port lists */return i<0?h+upPanel(b):h.slice(0,i)+upPanel(b)+h.slice(i)};
 const _s=setOpt;setOpt=function(b,k,v){if(k==='upg'){upFit(b,b.mods[+v]);return}if(k==='drv'){drvFit(b);return}_s(b,k,v)}}
function upBack(m){const k=UPG[m.k].i,n=packAdd(k,1);if(!n)inv[k]=(inv[k]||0)+1;m.up=0}
// fits the part, or takes it out again
function upFit(b,m){const u=m&&UPG[m.k];if(!u||m.ghost||m.ko)return false;
 if(m.up)upBack(m);else{const miss=payParts({[u.i]:1},nearHQ());if(miss){toast('Need '+costStr(miss)+(nearHQ()?'':' in your backpack (refill at the HQ)'),1);return false}m.up=1;toast(MOD[m.k].n+': '+u.t)}
 frameCalc(b);flowDirty=true;pnetT=0;return true}
function upPanel(b){let h='';b.mods.forEach((m,i)=>{const u=UPG[m.k];if(u&&!m.ghost&&!m.ko)h+=`<button data-a="set" data-k="upg" data-v="${i}" class="${m.up?'on':''}">${ic(u.i)} ${MOD[m.k].n}: ${m.up?u.t+' (take out)':u.t}</button>`});
 const g=b.mods.filter(m=>m.k==='gencore'&&m.co&&m.fuel>0).map(m=>`<div>${ic('core')} Ember core: ${Math.floor(m.fuel/60)}:${String(Math.floor(m.fuel%60)).padStart(2,'0')} left</div>`).join('');
 return g+(h?`<div class="lbl">Fit a part</div><div class="seg" style="flex-wrap:wrap">${h}</div>`:'')}
// ---- belts: a heavy motor fitted to one belt (b.drv = 1) drives the line through it, DRV_N metres each way, twice as fast. It passes ramps and bends, not routers, junctions or machines.
// b._fast = 2 on every driven belt (worked out, never saved); lifts go as fast as the belt they meet (77-lift.js)
const DRV_N=20,DRV={t:0,on:[]};
DEF.belt.d+=' A heavy motor fitted to a belt drives 40 m of its line twice as fast.';
const drvNext=b=>{const n=laneIn(b.lx+DX[b.d],b.ly+DY[b.d],evOut(b));return n&&n!==b&&n.t==='belt'&&!n.ghost&&!n.dead&&feeds(b,n)?n:null},
 drvPrev=b=>{for(const d of[2,3,1]){const n=laneOut(b.lx+DX[(b.d+d)%4],b.ly+DY[(b.d+d)%4],evIn(b));if(n&&n!==b&&n.t==='belt'&&!n.ghost&&!n.dead&&drvNext(n)===b)return n}return null}; // the line itself: from behind, else round the bend
function drvLine(b){const s=new Set([b]);for(const f of[drvNext,drvPrev]){let c=b;for(let i=0;i<DRV_N;i++){c=f(c);if(!c||s.has(c))break;s.add(c)}}return s}
function drvScan(){for(const b of DRV.on)b._fast=0;const s=new Set();for(const b of blds)if(b.drv&&!b.dead&&!b.ghost)for(const c of drvLine(b))s.add(c);for(const b of s)b._fast=2;DRV.on=[...s]}
function drvBack(b){if(!packAdd('servo',1))inv.servo=(inv.servo||0)+1;b.drv=0}
function drvFit(b){if(b.t!=='belt'||b.ghost)return false;if(b.drv)drvBack(b);else{const miss=payParts({servo:1},nearHQ());if(miss){toast('Need '+costStr(miss)+(nearHQ()?'':' in your backpack (refill at the HQ)'),1);return false}b.drv=1;toast('Conveyor: twice the speed, '+drvLine(b).size+' m')}drvScan();return true}
function drvPanel(b){return b.ghost?'':`<div class="lbl">Fit a part</div><div class="seg"><button data-a="set" data-k="drv" data-v="1" class="${b.drv?'on':''}">${ic('servo')} ${b.drv?'Drives '+drvLine(b).size+' m twice as fast (take out)':b._fast?'Already driven: another one lengthens it':'Twice the speed, up to 40 m'}</button></div>`}
{const _s=step;step=function(dt){DRV.t-=dt;if(DRV.t<=0){DRV.t=.5;drvScan()}_s(dt)};
 const _r=refundParts;refundParts=function(b){if(b.drv)drvBack(b);_r(b)};const _n=newGame;newGame=function(){DRV.on=[];DRV.t=0;return _n.apply(this,arguments)}}
