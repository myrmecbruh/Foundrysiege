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
// ONE ORDER FOR EACH PART [gospel] (user, Jan 1, 2027: "for all part requests, place one order"). What ghosts ordered (automatically, with C or with "Craft its parts") is kept in step with what they still lack:
// when a drone is making or bringing it, a factory delivers it or the ghost is gone, the bench drops the craft; if the drone never arrives, it comes back. Crafts picked by hand always stay.
// wbO.a = how many crafts of each item in wbQ ghosts ordered, .b = how many the bench may still make for them (so a craft can come back, but never more than was ordered), .t = crafts of each item in wbQ when last looked at
const wbCnt=q=>{const c={};for(const k of q)c[k]=(c[k]||0)+1;return c};
// crafts made or cleared since last time; those that ghosts ordered go first
function wbSync(){const{a,b,t}=wbO,c=wbCnt(wbQ);for(const k in t){const m=Math.min(t[k]-(c[k]||0),a[k]||0);if(m>0){a[k]-=m;b[k]=Math.max(0,(b[k]||0)-m)}}wbO.t=c}
function wbMark(q){for(const k of q){wbO.a[k]=(wbO.a[k]||0)+1;wbO.b[k]=(wbO.b[k]||0)+1;wbO.t[k]=(wbO.t[k]||0)+1}}
// what ghosts lack, less what drones make or carry, what lies in heaps, and what waits in a storage for a drone to bring it
function wbNeed(){const{need}=ghostNeeds(),less=(k,n)=>{if(need[k])need[k]=Math.max(0,need[k]-n)};
 for(const d of CW.L){const j=d._j;if(j&&j.raw&&!(d.ld&&d.ld.k===j.k))less(j.k,j.n);else if(d.ld&&!(d.ord&&d.ord.m==='route'))less(d.ld.k,d.ld.n)}for(const h of CW.P)for(const k in h.it)less(k,h.it[k]);
 if(CW.L.some(d=>d.e>0&&!d.ord)){const go=o=>o._cw&&o._cw.w===1,ga=o=>o._ca&&o._ca.w===1,w={};for(const g of CW.gh||[])if(g.w&&go(g.o))for(const k in g.w)w[k]=(w[k]||0)+g.w[k];for(const s of CW.st||[])if(ga(s.o))for(const k in w){const n=Math.min(w[k],cwFree(s.o,k,1));w[k]-=n;less(k,n)}}return need}
function wbOrder(c,what,quiet){wbSync();const p=wbPlan(c,true);if(quiet&&!p.q.length)return;wbEnqueue(p.q,p.short,what,c);wbMark(p.q);wbO.g=1/* 99-net.js: a guest's order is one for ghosts too */}
function wbTrim(){wbSync();const{a,b}=wbO,K=Object.keys(b).filter(k=>b[k]>0);if(!K.length)return;const on=wbP>=0?1:0,cut=(q,k,n)=>{for(let i=q.length-1;i>=on&&n>0;i--)if(q[i]===k){q.splice(i,1);n--}},cur=k=>on&&wbQ[0]===k&&a[k]>0?1:0;
 const all=wbQ,own=all.slice(),q=all.slice();for(const k of K)cut(own,k,(a[k]||0)-cur(k));wbQ=own;const p=wbCnt(wbPlan(wbNeed(),true).q);wbQ=all;let ch=0;
 for(const k of K){const n=Math.min(p[k]||0,b[k]-cur(k))+cur(k),d=n-(a[k]||0);if(!d)continue;ch=1;if(d<0)cut(q,k,-d);else for(let i=0;i<d;i++)q.push(k);a[k]=n}
 if(ch){wbQ=q;wbO.t=wbCnt(q)}if(!ghostNeeds().n)wbO.b={...a}}
// how many of k the bench makes in any case: the craft under way and those picked by hand. A drone doesn't make these again (99-backs-work.js)
function wbSure(k){const r=WB[k];if(!r)return 0;wbSync();const on=wbP>=0&&wbQ[0]===k?1:0,n=(wbO.t[k]||0)-(wbO.a[k]||0),can=Object.keys(r.in).every(i=>(inv[i]||0)>=r.in[i]);return(on&&wbO.a[k]>0?n*can+1:can?n:on)*(r.k||1)}
function wbAuto(dt){if((wbAT-=dt)>0)return;wbAT=.25;let fresh=false;const see=o=>{if(o.ghost&&!o.paid&&!wbSeen.has(o)){wbSeen.add(o);fresh=true}};
 for(const o of[...blds,...CW.L]){if(o.dead)continue;see(o);if(o.mods)for(const m of o.mods)see(m)}
 if(wbAll){wbAll=false;return}if(fresh){const need=wbNeed();wbOrder(need,'your ghosts',1)}wbTrim()}
{const _s=partsStep;partsStep=function(dt){if(!(typeof ntG==='function'&&ntG()))wbAuto(dt);_s(dt)}}
// a blocked front item steps aside for the first item that can be built now
const _wbStep=partsStep;partsStep=function(dt){if(wbQ.length&&wbP<0){const can=k=>WB[k]&&Object.keys(WB[k].in).every(i=>(inv[i]||0)>=WB[k].in[i]);if(!can(wbQ[0])){const x=[...new Set(wbQ)].find(can),j=x?wbQ.indexOf(x):-1;if(j>0){const[x]=wbQ.splice(j,1);wbQ.unshift(x)}}}_wbStep(dt)};
// panel buttons act on press: panels redraw as numbers change (workbench %), and a redraw between press and release used to swallow the click
for(const id of['info','needs','bpl','tut']){const el=document.getElementById(id);if(!el)continue;let t0=0;
 el.addEventListener('pointerdown',e=>{if(e.button!==0)return;const bt=e.target.closest('button');if(!bt||bt.disabled)return;e.preventDefault();t0=performance.now();bt.click()},true);
 el.addEventListener('click',e=>{if(e.isTrusted&&performance.now()-t0<1500){e.stopImmediatePropagation();e.preventDefault()}},true)}
