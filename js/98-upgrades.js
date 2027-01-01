// ---------- uses for the region parts (v2.44, relays v2.52) [slop: the uses named on the production page, all amounts] ----------
// A heavy motor, a processor or a power cell is fitted into a module that stands already: click the machine, press its button. m.up = 1 on the module: saved with it,
// handed back when it is taken out or the module is disassembled, lost when the module is destroyed; blueprints don't carry it. The ember core is fuel: gencore in 19-frames.js.
const UPG={drill:{i:'servo',x:2,t:'twice the speed'},press:{i:'servo',x:2,t:'twice the speed'},drawer:{i:'servo',x:2,t:'twice the speed'},arm:{i:'proc',x:2,t:'twice the speed'},gun:{i:'proc',t:'reach 40 m'},battery:{i:'cell',bat:2,t:'1200 MJ'},relay:{i:'cell',t:'reach 48 m'}};
{const w={servo:'heavy motor',proc:'processor',cell:'power cell'};for(const k in UPG)MOD[k].d+=` A ${w[UPG[k].i]} fitted into it later, once a Lab has researched it: ${UPG[k].t}.`;
 const _c=frameCalc;frameCalc=function(b){_c(b);for(const m of b.fx.work)if(m.up&&UPG[m.k]&&UPG[m.k].x)m.mult=(m.mult||1)*UPG[m.k].x;
  for(const m of b.mods)if(m.up&&m.k==='battery'&&!m.ghost&&!m.ko)b.fx.bat+=UPG.battery.bat};
 // twice the work takes twice the power
 const _u=frameUpd;frameUpd=function(b,dt){_u.apply(this,arguments);for(const m of b.fx.work)if(m.up&&m.on&&UPG[m.k]&&UPG[m.k].x)b.fpw+=MOD[m.k].pow||0};
 const _g=modGrind;modGrind=function(b,m){if(m.up)upBack(m);_g(b,m)};
 const _p=framePanel;framePanel=function(b){const h=_p(b);if(b.ghost)return h;const i=h.indexOf('<div class="lbl">Input ports accept');/* above the long port lists */return i<0?h+upPanel(b):h.slice(0,i)+upPanel(b)+h.slice(i)};
 const _s=setOpt;setOpt=function(b,k,v){if(k==='upg'){upFit(b,b.mods[+v]);return}_s(b,k,v)}}
// null, or which research a fitting still needs (99-research.js)
let upLock=k=>null;
function upBack(m){const k=UPG[m.k].i,n=packAdd(k,1);if(!n)inv[k]=(inv[k]||0)+1;m.up=0}
// fits the part, or takes it out again
function upFit(b,m){const u=m&&UPG[m.k];if(!u||m.ghost||m.ko)return false;
 if(m.up)upBack(m);else{const lk=upLock(m.k);if(lk){toast(lk,1);return false}const miss=payParts({[u.i]:1},nearHQ());if(miss){toast('Need '+costStr(miss)+(nearHQ()?'':' in your backpack (refill at the HQ)'),1);return false}m.up=1;toast(MOD[m.k].n+': '+u.t)}
 frameCalc(b);flowDirty=true;pnetT=0;return true}
function upPanel(b){let h='';b.mods.forEach((m,i)=>{const u=UPG[m.k];const lk=u&&!m.up&&upLock(m.k);if(u&&!m.ghost&&!m.ko)h+=`<button data-a="set" data-k="upg" data-v="${i}" class="${m.up?'on':''}"${lk?' disabled':''}>${ic(u.i)} ${MOD[m.k].n}: ${m.up?u.t+' (take out)':lk||u.t}</button>`});
 const g=b.mods.filter(m=>m.k==='gencore'&&m.co&&m.fuel>0).map(m=>`<div>${ic('core')} Ember core: ${Math.floor(m.fuel/60)}:${String(Math.floor(m.fuel%60)).padStart(2,'0')} left</div>`).join('');
 return g+(h?`<div class="lbl">Fit a part</div><div class="seg" style="flex-wrap:wrap">${h}</div>`:'')}
