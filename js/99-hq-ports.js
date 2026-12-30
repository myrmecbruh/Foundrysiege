// ---------- the Anvil's six ports can be turned round (v3.34) ----------
// "anvil inputs can be reversed" [gospel] (user, Dec 30): for raw ore that piles up, and to get things out by belt. One item per port, picked in the HQ panel [slop].
// HQO.p: for each of HQP null = takes in, '' = sends out but nothing picked yet, else the item it sends out. HQO.q: what is on its way through each port. HQO.o: how much went out by belt:
// when it comes back in by belt it doesn't count towards the next tier a second time.
const HQ_PN=['South side, west','South side, east','North side, west','North side, east','West end, north','West end, south'];
const HQO={p:[],q:[],o:{},ui:-1},hqoNew=()=>{HQO.p=HQP.map(()=>null);HQO.q=HQP.map(()=>[]);HQO.o={};HQO.ui=-1};hqoNew();
function hqoSet(i,v){if(!(i in HQP)||v===HQO.p[i]||v&&!IT[v])return;for(const g of HQO.q[i]){inv[g.it]=(inv[g.it]||0)+1;HQO.o[g.it]=Math.max(0,(HQO.o[g.it]||0)-1)}HQO.q[i]=[];HQO.p[i]=v;lastInfo=''}
const hqoOut=i=>HQO.p[i]!==null;
function hqoStep(dt){hqLanes().forEach((l,i)=>{const k=HQO.p[i],q=HQO.q[i];let top=1.7;q.forEach((g,j)=>{g.t=Math.min(top,g.t+dt*BS);top=g.t-.5;if(j||g.t<1.7)return;
  const t=laneIn(l[0],l[1],0),d=l[2];if(t&&t!==hq&&!t.dead&&accept(t,g.it,l[0]+DX[d],l[1]+DY[d]))g.off=1});if(q[0]&&q[0].off)q.shift();
 if(k&&inv[k]>=1&&q.length<4&&(!q.length||q[q.length-1].t>.5)&&laneIn(l[0],l[1],0)){inv[k]--;HQO.o[k]=(HQO.o[k]||0)+1;q.push({it:k,t:0})}})}
{const _g=hqGuns;hqGuns=function(b,dt){_g(b,dt);if(b===hq)hqoStep(dt)};const _n=newGame;newGame=function(){hqoNew();return _n.apply(this,arguments)}}
const hqoLoad=v=>{hqoNew();if(!v)return;HQO.p=HQP.map((_,i)=>v.p&&typeof v.p[i]==='string'&&(!v.p[i]||IT[v.p[i]])?v.p[i]:null);HQO.o={...v.o};for(const k of v.q||[])if(IT[k])inv[k]=(inv[k]||0)+1};
SV_W.hqo=[()=>({p:HQO.p.slice(),o:{...HQO.o},q:HQO.q.flat().map(g=>g.it)}),hqoLoad];
// co-op: the host owns the setting, a guest asks for a change
NT_W.hqo=[()=>HQO.p.slice(),v=>{if(Array.isArray(v))v.forEach((k,i)=>hqoSet(i,typeof k==='string'&&(!k||IT[k])?k:null))}];
NT_DO.hp2=function(p,i,k){if(i in HQP&&(k===null||k===''||ntK(k)))hqoSet(i,k)};
// ---- the panel ----
{const _p=hqPanel;hqPanel=function(){const K=Object.keys(IT).filter(k=>IT[k].n&&(inv[k]>0||HQO.p.includes(k))&&k!=='lm'),row=HQP.map((_,i)=>{const k=HQO.p[i],o=k!==null;
  return`<div class="lbl">${HQ_PN[i]}</div><div class="seg"><button data-a="hqp" data-k="${i}" data-v="in"${o?'':' class="on"'}>In</button><button data-a="hqp" data-k="${i}" data-v="out"${o?' class="on"':''}>Out${k?' '+ic(k)+' '+IT[k].n:o?': pick an item':''}</button></div>`
  +(o&&HQO.ui===i?`<div class="mug">${K.map(q=>`<button data-a="hqp" data-k="${i}" data-v="${q}"${q===k?' class="on"':''}>${ic(q)}<span>${IT[q].n}</span><b>${inv[q]||0}</b></button>`).join('')||'The HQ is empty'}</div>`:'')}).join('');
  return _p()+`<div data-tab="Ports"><div>Belts bring things in, or take one kind of item out. Choose for each port.</div>${row}</div>`}}
$('info').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.a!=='hqp'||infoB!==hq)return;const i=+b.dataset.k,v=b.dataset.v,k=v==='in'?null:v==='out'?HQO.p[i]||'':v;
 HQO.ui=v==='in'?-1:v==='out'&&HQO.ui===i&&HQO.p[i]?-1:v==='out'?i:-1;if(k!==HQO.p[i]){if(ntG())NT.ops.push(['hp2',i,k]);hqoSet(i,k);if(started)ui('u_set')}lastInfo='';renderInfo()});
