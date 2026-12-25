// ---------- machine temperature (v2.13) [gospel: every machine has a temperature; which machines heat up and all numbers are Claude's] ----------
// Furnaces and generators warm up while they work: m.T, 0 = cold, 1 = as hot as it can stand. A fan touching them holds them at a safe .5; a water jacket with water (93-pipes.js) at .35, and they run at 1.5 times the speed, 2 times with ferrofluid.
// With neither they reach .6 after about 40 seconds of work, slow down to half until 1 (under two minutes), and above that lose 2 health a second until they are knocked out.
const HEAT={hot:{furnace:1,gencore:1},slow:.6,to:{f:.5,w:.35,m:.35,n:1.2},warm:60,cool:20,rest:40,burn:2,wet:{w:1.5,m:2},told:-1e9};
const htTouch=(a,c)=>a.vx.some(v=>c.vx.some(w=>Math.abs(v[0]-w[0])+Math.abs(v[1]-w[1])+Math.abs(v[2]-w[2])===1));
// how a machine is cooled right now: m ferrofluid, w water, f fan, n not at all
const htCool=(b,m)=>(flHas(b,'ferro')||flHas(b))&&flLive(b,'jacket').some(j=>htTouch(j,m))?flHas(b,'ferro')?'m':'w':flLive(b,'fan').some(f=>htTouch(f,m))?'f':'n';
const htRate=T=>T<=HEAT.slow?1:T>=1?.5:1-.5*(T-HEAT.slow)/(1-HEAT.slow);
{const _c=frameCalc;frameCalc=function(b){_c(b);for(const m of b.fx.work)m.m0=m.mult;b._hot=b.mods.filter(m=>HEAT.hot[m.k]&&!m.ghost);htSet(b)};
 const _u=frameUpd;frameUpd=function(b,dt){if(!b._hot)frameCalc(b);const H=b._hot;if(!H.length)return _u.apply(this,arguments);htSet(b);_u.apply(this,arguments);
  for(const m of H){const on=m.on&&b.work&&!b.off&&!m.ko,t=on?HEAT.to[m._c]:0,T=m.T||0;m.T=T+(t-T)*Math.min(1,dt/(!on?HEAT.rest:t>T?HEAT.warm:HEAT.cool));
   if(on&&HEAT.wet[m._c])flTake(b,FL.jacket/60*(m.m0||1)*dt,m._c==='m'?'ferro':'water');
   if(on&&m._c==='n'&&m.T>HEAT.slow&&time>HEAT.told+60){HEAT.told=time;toast(MOD[m.k].n+' is overheating. Fit a fan or a water jacket so that it touches it',1)}
   if(on&&m.T>1){modHp(m);m.hp-=HEAT.burn*dt;if(m.hp<=0){m.hp=0;m.ko=1;m.on=false;const w=slotW(b,m.vx[0]);frameCalc(b);burst(w[0]/S,w[2]/S,w[1],12,'ko',5);toast(MOD[m.k].n+' burned out. Cool it, then repair it with the Zapper',1)}}}}}
function htSet(b){for(const m of b._hot){if(m.ko)continue;m._c=htCool(b,m);m.mult=(m.m0||1)*htRate(m.T||0)*(HEAT.wet[m._c]||1)}}
// ---------- looks: a machine too hot turns red and smokes ----------
txHeat=(b,m)=>{const T=m.T||0;if(!HEAT.hot[m.k]||T<HEAT.slow||m.ghost||TXG)return 0;if(T>.8&&!m.ko&&m.vx.length){const w=slotW(b,m.vx[m.vx.length-1]);if(m._sm===undefined)m._sm={};wfxChimney(m._sm,[w[0],w[1]+.2,w[2]])}return Math.min(.3,(T-HEAT.slow)*.6)};
// ---------- panels ----------
const htWord=m=>m.ko?'':m._c==='w'?'water cooled':m._c==='m'?'cooled by ferrofluid':m._c==='f'?'cooled by a fan':'<span style="color:#ff6b5a">not cooled</span>';
{const _p=framePanel;framePanel=function(b){const h=_p(b);if(b.ghost||!b._hot||!b._hot.length)return h;
  return b._hot.map(m=>{const T=m.T||0,c=T>=1?'#ff6b5a':T>HEAT.slow?'#ffc24a':'#6fc3ff';return `<div class="lbl">${MOD[m.k].n} temperature: ${htWord(m)}</div><div class="hpb"><i style="width:${Math.min(100,Math.round(T*100))}%;background:${c}"></i></div>`+(T>1?'<div style="color:#ff6b5a">Too hot: taking damage</div>':T>HEAT.slow?`<div style="color:#ffc24a">Hot: runs at ${Math.round(htRate(T)*100)}%</div>`:'')}).join('')+h};
 const _w=vmWhy;vmWhy=function(b){const w=_w(b);if(!w||w[0]==='bad'||!b._hot)return w;const m=b._hot.find(m=>(m.T||0)>HEAT.slow&&m._c==='n'&&!m.ko);return m?['bad',MOD[m.k].n+' is overheating: runs at '+Math.round(htRate(m.T)*100)+'%','Fit a fan or a water jacket so that it touches it. '+(b._fl&&flLive(b,'jacket').length?'Its jacket is empty.':'')]:w}}
for(const b of blds||[])if(b.mods)frameCalc(b);
