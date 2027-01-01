// ---------- workbench: queue ingredients automatically, never stall on a blocked item (v1.19) ----------
// What the workbench will have once its queue is done: HQ stock plus queued outputs minus queued inputs (pack items are not usable here).
function wbStock(){const st={};for(const k in inv)st[k]=inv[k];wbQ.forEach((q,i)=>{const r=WB[q];if(!r)return;st[q]=(st[q]||0)+(r.k||1);if(!(i===0&&wbP>=0))for(const j in r.in)st[j]=(st[j]||0)-r.in[j]});return st}
// plan crafts for `want` (item -> count), ingredients first. With usePack, backpack items count toward the top-level items only.
function wbPlan(want,usePack){const st=wbStock(),pk=usePack?Object.assign({},pack):{},q=[],short={};
 const need=(k,n,top,d)=>{const fp=top?Math.min(n,pk[k]||0):0;if(fp){pk[k]-=fp;n-=fp}const u=Math.min(Math.max(0,st[k]||0),n);st[k]=(st[k]||0)-u;n-=u;if(n<=0)return;
  const r=WB[k];if(!r||d>6){short[k]=(short[k]||0)+n;return}const per=r.k||1,b=Math.ceil(n/per);
  for(let i=0;i<b;i++){for(const j in r.in)need(j,r.in[j],false,d+1);q.push(k);st[k]=(st[k]||0)+per}st[k]-=n};
 for(const k in want)need(k,want[k],true,0);return{q,short}}
// nothing left to craft: say where the parts are (v2.30)
const wbHave=c=>{const ks=Object.keys(c||{});return ks.some(k=>(pack[k]||0)+(inv[k]||0)<c[k])?'Already on the workbench':ks.some(k=>(pack[k]||0)<c[k])?'All made, but still in the HQ: '+(isTouch()?'press Pack them there':'press '+KL('g')+' there to pack them'):'You already have them in your pack'};
function wbEnqueue(q,short,what,c){const n=q.length;wbQ.push(...q);
 const s=Object.keys(short).length?' — short of '+costStr(short)+', zap more ore':'';toast(n?'Queued '+n+' craft'+(n>1?'s':'')+(what?' for '+what:'')+s:s?'Nothing queued'+s:wbHave(c),1)}
// a manual craft queues one more of the item, plus whatever it needs first
const _wbHqAction=hqAction;hqAction=function(a,k){if(a==='craft'&&WB[k]){const st=wbStock(),r=WB[k],pre={};for(const j in r.in){const miss=r.in[j]-Math.max(0,st[j]||0);if(miss>0)pre[j]=miss}
  const p=wbPlan(pre,false);wbQ.push(...p.q,k);if(p.q.length)toast('Queued '+IT[k].n+' and '+p.q.length+' part'+(p.q.length>1?'s':'')+' it needs',1);return}
 return _wbHqAction(a,k)};
// ghosts / tutorial: top-level parts already in the backpack or HQ count; ingredients must be at the HQ
queueFor=function(c){const p=wbPlan(c,true);wbEnqueue(p.q,p.short,'',c)};
// [gospel] (user, Dec 30): "Automatic but slow": a ghost queues its missing parts by itself, the queue has no limit, and the bench stays slow, so a factory is the way to go faster.
// Only a ghost that wasn't there before starts this, so Clear stays cleared. All ghosts are counted together, less what drones and heaps already carry. In co-op the host's game does it for everybody.
let wbSeen=new WeakSet(),wbAll=true/* the ghosts of a loaded game were queued before it was saved */,wbAT=0;
function wbAuto(dt){if((wbAT-=dt)>0)return;wbAT=.25;let fresh=false;const see=o=>{if(o.ghost&&!o.paid&&!wbSeen.has(o)){wbSeen.add(o);fresh=true}};
 for(const o of[...blds,...CW.L]){if(o.dead)continue;see(o);if(o.mods)for(const m of o.mods)see(m)}
 if(wbAll){wbAll=false;return}if(!fresh)return;const{need}=ghostNeeds(),less=(k,n)=>{if(need[k])need[k]=Math.max(0,need[k]-n)};
 for(const d of CW.L)if(d.ld&&!(d.ord&&d.ord.m==='route'))less(d.ld.k,d.ld.n);for(const h of CW.P)for(const k in h.it)less(k,h.it[k]);
 const p=wbPlan(need,true);if(p.q.length)wbEnqueue(p.q,p.short,'your ghosts',need)}
{const _s=partsStep;partsStep=function(dt){if(!(typeof ntG==='function'&&ntG()))wbAuto(dt);_s(dt)}}
// a blocked front item steps aside for the first item that can be built now
const _wbStep=partsStep;partsStep=function(dt){if(wbQ.length&&wbP<0){const can=k=>WB[k]&&Object.keys(WB[k].in).every(i=>(inv[i]||0)>=WB[k].in[i]);if(!can(wbQ[0])){const x=[...new Set(wbQ)].find(can),j=x?wbQ.indexOf(x):-1;if(j>0){const[x]=wbQ.splice(j,1);wbQ.unshift(x)}}}_wbStep(dt)};
// panel buttons act on press: panels redraw as numbers change (workbench %), and a redraw between press and release used to swallow the click
for(const id of['info','needs','bpl','tut']){const el=document.getElementById(id);if(!el)continue;let t0=0;
 el.addEventListener('pointerdown',e=>{if(e.button!==0)return;const bt=e.target.closest('button');if(!bt||bt.disabled)return;e.preventDefault();t0=performance.now();bt.click()},true);
 el.addEventListener('click',e=>{if(e.isTrusted&&performance.now()-t0<1500){e.stopImmediatePropagation();e.preventDefault()}},true)}
