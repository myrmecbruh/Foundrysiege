// ---------- sim ----------
// what a raid warning says when no turret could fire
const raidGuard=()=>blds.some(b=>b.mods&&!b.ghost&&b.npf>0&&b.mods.some(m=>!m.ghost&&!m.ko&&(m.k==='arc'||m.k==='gun'&&(b.st.am>0||b.st.amp>0)||m.k==='flame'&&b.st.resin>0)))?(n=>n?'. '+n+' turret'+(n>1?'s are':' is')+' out of ammo':'')(blds.filter(gunEmpty).length):'. No loaded turret is standing';
function buildOrder(){const dep=new Map(),bl=blds.filter(b=>BELTY[b.t]);
 const D=b=>{let n=0,c=b;const path=[];while(c&&BELTY[c.t]&&!dep.has(c)&&n<5000){path.push(c);dep.set(c,-1);if(c.t!=='belt'){c=null;break}c=laneNb(c,c.d);n++}
  const base=c&&dep.has(c)&&dep.get(c)>=0?dep.get(c)+1:0;for(let i=path.length-1;i>=0;i--)dep.set(path[i],base+(path.length-1-i))};
 bl.forEach(b=>{if(!dep.has(b))D(b)});order=bl.sort((a,b)=>dep.get(a)-dep.get(b)).concat(blds.filter(b=>!BELTY[b.t]));orderDirty=false}
function step(dt){time+=dt;partsStep(dt);flowT-=dt;if(flowDirty&&flowT<=0){buildFlow();flowDirty=false;flowT=.4}ordT-=dt;if(orderDirty||ordT<=0){buildOrder();ordT=1}
 if(hqBurn>0)hqBurn-=dt;if(hqBurn<=0&&inv.coal>0){inv.coal--;hqBurn=BAL.hqCoalT}let sup=BAL.hqMW+(hqBurn>0?BAL.hqCoal:0),dem=0,emit=0;for(const b of blds){if(b.t==='gen'&&b.burn>0)sup+=75;const p=DEF[b.t]&&DEF[b.t].pow;if(p&&b.work)dem+=p}dem+=cwMW();
 {const hn=powerStep(dt,sup,dem);sup=hn.sup;dem=hn.dem}supply=sup;demand=dem;pf=dem>0?Math.min(1,sup/dem):1;if(pf<.75&&time-lastBrown>40){lastBrown=time;toast(ic('pow')+' Brownout! Build generators and feed them '+ic('coal'),1)}
 for(const b of order){if(b.dead)continue;upd(b,dt);if(over)return;const pl=DEF[b.t]&&DEF[b.t].pol;if(pl&&b.work)emit+=pl*(pl>0?1:pf);emit+=b.fpol||0}
 pollution=Math.max(0,pollution+emit*dt-pollution*.005*dt);
 for(const e of enemies)if(!e.dead)updEnemy(e,dt);if(over)return;enemies=enemies.filter(e=>!e.dead);
 for(let i=spawnQ.length-1;i>=0;i--){const s=spawnQ[i];if(time>=s.at&&enemies.length<RAID.alive){const n=nests.includes(s.n)?s.n:nests[0];if(n)spawn(s.t,n);spawnQ.splice(i,1)}}
 waveT-=dt;if(plan&&plan.some(n=>!nests.includes(n)))plan=plan.filter(n=>nests.includes(n));if((!plan||!plan.length)&&nests.length){const k=Math.min(nests.length,1+Math.floor(waveN/3)),pool=nests.slice();plan=[];while(plan.length<k)plan.push(pool.splice(rnd()*pool.length|0,1)[0]);warned=false}
 if(waveT<180&&waveT+dt>=180)toast('Raid in 3 minutes'+raidGuard(),1);if(waveT<60&&!warned){warned=true;toast('Raid in 1 minute from the blinking fabricator'+(trOn()&&plan&&plan[0]?', '+endWay(plan[0].cx,plan[0].cy):'')+raidGuard(),1)}if(waveT<=0)startWave();
 thCheck();
 if(!enemies.some(e=>!e.gd))for(const b of blds)if(b.hp<b.mhp)b.hp=Math.min(b.mhp,b.hp+b.mhp*.02*dt);
 const g=TIERS[tier];if(g&&Object.keys(g).every(k=>(deliv[k]||0)>=g[k])){tier++;toast(tier===2?'Tier 2: '+Object.keys(MOD).filter(k=>MOD[k].tier===2).map(k=>MOD[k].n).join(', ')+' unlocked. The Lab opens second packages, and one without an artifact':'Tier 3: Uplink unlocked — finish this. The Lab gives one more package without an artifact')}}
// Game over (v3.48) [gospel, Dec 28: when the Anvil falls the run ends, Threat stands as the final score and the save is deleted; Dec 31: no leaderboard yet]. You going down yourself is not the end. In a shared game it ends for everybody; only the host's save goes
function lose(){if(over)return;over=true;const guest=ntG();if(!guest)svDrop();showOv('Game over','The Anvil has fallen, and this world is lost with it.','New world');const row=(a,b)=>`<div><b>${b}</b><span>${a}</span></div>`,p=$('ov').querySelector('p');
 p.insertAdjacentHTML('afterend','<div class="gov">'+row('final Threat',threat().toLocaleString('en'))+row('survived',endTime(time))+'</div>'+(guest?'<p>Your host can start the next world for everybody.</p>':''));if(guest)$('go').style.display='none'}
function win(){if(over)return;over=true;showOv('Uplink online','Signal sent after '+waveN+' raids. The plant survives.','Play again')}
function showOv(h,p,b){try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}$('ov').innerHTML=`<div class="card"><h1>${h}</h1><p>${p}</p><button id="go">${b}</button></div>`;$('ov').style.display='flex';$('go').onclick=()=>begin()}

