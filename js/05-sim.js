// ---------- sim ----------
function buildOrder(){const dep=new Map(),bl=blds.filter(b=>BELTY[b.t]);
 const D=b=>{let n=0,c=b;const path=[];while(c&&BELTY[c.t]&&!dep.has(c)&&n<5000){path.push(c);dep.set(c,-1);if(c.t!=='belt'){c=null;break}c=laneAt(c.lx+DX[c.d],c.ly+DY[c.d]);n++}
  const base=c&&dep.has(c)&&dep.get(c)>=0?dep.get(c)+1:0;for(let i=path.length-1;i>=0;i--)dep.set(path[i],base+(path.length-1-i))};
 bl.forEach(b=>{if(!dep.has(b))D(b)});order=bl.sort((a,b)=>dep.get(a)-dep.get(b)).concat(blds.filter(b=>!BELTY[b.t]));orderDirty=false}
function step(dt){time+=dt;partsStep(dt);flowT-=dt;if(flowDirty&&flowT<=0){buildFlow();flowDirty=false;flowT=.4}ordT-=dt;if(orderDirty||ordT<=0){buildOrder();ordT=1}
 if(hqBurn>0)hqBurn-=dt;if(hqBurn<=0&&inv.coal>0){inv.coal--;hqBurn=4}let sup=30+(hqBurn>0?75:0),dem=0,emit=0;for(const b of blds){if(b.t==='gen'&&b.burn>0)sup+=75;const p=DEF[b.t]&&DEF[b.t].pow;if(p&&b.work)dem+=p}
 {const hn=powerStep(dt,sup,dem);sup=hn.sup;dem=hn.dem}supply=sup;demand=dem;pf=dem>0?Math.min(1,sup/dem):1;if(pf<.75&&time-lastBrown>40){lastBrown=time;toast(ic('pow')+' Brownout! Build generators and feed them '+ic('coal'),1)}
 for(const b of order){if(b.dead)continue;upd(b,dt);if(over)return;const pl=DEF[b.t]&&DEF[b.t].pol;if(pl&&b.work)emit+=pl*(pl>0?1:pf);emit+=b.fpol||0}
 pollution=Math.max(0,pollution+emit*dt-pollution*.005*dt);
 for(const e of enemies)if(!e.dead)updEnemy(e,dt);if(over)return;enemies=enemies.filter(e=>!e.dead);
 for(let i=spawnQ.length-1;i>=0;i--){const s=spawnQ[i];if(time>=s.at){const n=nests.includes(s.n)?s.n:nests[0];if(n)spawn(s.t,n);spawnQ.splice(i,1)}}
 waveT-=dt;if(plan&&plan.some(n=>!nests.includes(n)))plan=plan.filter(n=>nests.includes(n));if((!plan||!plan.length)&&nests.length){const k=Math.min(nests.length,1+Math.floor(waveN/3)),pool=nests.slice();plan=[];while(plan.length<k)plan.push(pool.splice(rnd()*pool.length|0,1)[0]);warned=false}
 if(waveT<60&&!warned){warned=true;toast('Wave in 1 minute from the blinking fabricator',1)}if(waveT<=0)startWave();
 if(threat()>40&&nests.length){raidT-=dt;if(!raidNest||!nests.includes(raidNest))raidNest=nests[rnd()*nests.length|0];if(raidT<=0){raidT=Math.max(60,240-threat()*.8)*(0.7+rnd()*.6);const n=raidNest&&nests.includes(raidNest)?raidNest:nests[rnd()*nests.length|0],c=3+threat()/15|0;raidNest=null;for(let k=0;k<c;k++)spawn('crawl',n);toast('Smog drew a raid',1)}}
 if(!enemies.length)for(const b of blds)if(b.hp<b.mhp)b.hp=Math.min(b.mhp,b.hp+b.mhp*.02*dt);
 const g=TIERS[tier];if(g&&Object.keys(g).every(k=>(deliv[k]||0)>=g[k])){tier++;toast(tier===2?'Tier 2: Tesla Coil + Scrubber unlocked':'Tier 3: Uplink unlocked — finish this')}
 for(const f of fx){f.t-=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.h+=f.vh*dt;if(f.g){f.vh-=12*dt;if(f.h<.05){f.h=.05;f.vh*=-.3;f.vx*=.6;f.vy*=.6}}}}fx=fx.filter(f=>f.t>0);if(fx.length>700)fx.splice(0,fx.length-700)}
function lose(){if(over)return;over=true;showOv('The foundry fell','You held out '+waveN+' waves and killed '+kills+' drones.','Try again')}
function win(){if(over)return;over=true;showOv('Uplink online','Signal sent after '+waveN+' waves. The plant survives.','Play again')}
function showOv(h,p,b){try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}$('ov').innerHTML=`<div class="card"><h1>${h}</h1><p>${p}</p><button id="go">${b}</button></div>`;$('ov').style.display='flex';$('go').onclick=()=>begin()}

