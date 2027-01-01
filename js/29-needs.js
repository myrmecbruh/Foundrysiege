// ---------- pinned "needed for ghosts" list + slimmer toolbar (v1.19) ----------
// Lists the parts every unfinished frame and module still needs, what is in your backpack and at the HQ.
// A new ghost queues its missing parts by itself (wbAuto, 30-workbench.js); "Craft missing" does it again, after Clear for instance; the drones bring them (99-crew.js), and near the HQ you can pack some yourself.
function ghostNeeds(){const need={};let n=0;for(const b of blds){if(b.dead)continue;
  if(b.ghost&&!b.paid){n++;for(const i in b.cost){const v=b.cost[i]-((b.got&&b.got[i])||0);if(v>0)need[i]=(need[i]||0)+v}}
  if(b.mods)for(const m of b.mods)if(m.ghost&&!m.paid){n++;const c=modOwed(m);for(const i in c)need[i]=(need[i]||0)+c[i]}}
 for(const d of CW.L)if(d.mods)for(const m of d.mods)if(m.ghost&&!m.paid){n++;const c=modOwed(m);for(const i in c)need[i]=(need[i]||0)+c[i]}return{need,n}}
const needsEl=(()=>{const e=document.createElement('div');e.id='needs';document.body.appendChild(e);return e})();
let needsHTML='',needsMin=false,wasNear=null;try{needsMin=localStorage.getItem('fs-needs')==='min'}catch(e){}
function craftMissing(){const{need,n}=ghostNeeds();if(!n){toast('No ghosts waiting for parts',1);return}wbOrder(wbNeed(),'');needsHTML=''}
// G: take what the ghosts still need from HQ stock into the backpack 
function packThem(){if(!nearHQ()){toast('Get within '+HQ_REACH+' m of the HQ to pack parts',1);return}
 if(ghostNeeds().n)hqAction('tkg');else toast('No ghosts waiting for parts',1);needsHTML=''}
// out of plates: what stands still for want of them, and the way out. Plates always come back: ore from the Zapper is smelted by the HQ [slop]
let lowT=-1e9;function lowPlates(){for(const[p,o]of[['fe','io'],['cu','co']]){if((inv[p]||0)+(pack[p]||0)>0||(inv[o]||0)>0)continue;const w=wbQ.length&&wbP<0?wbMissing():null;if(!(w&&w[p]>0)&&!(ghostNeeds().need[p]>0))continue;return[p,o]}return null}
const lowTxt=q=>`Out of ${IT[q[0]].n.toLowerCase()}s. Zap ${ic(q[1])} ${IT[q[1]].n.toLowerCase()}: the HQ smelts it into plates, 15 a minute. Or take a belt apart: its plate comes back.`;
// the HQ is falling: said once each time it drops below 40%
{const _s=step;let low=false;step=function(dt){_s(dt);if(over||!hq)return;const q=hq.hp<hq.mhp*.4;if(q&&!low)toast('The Anvil is badly damaged. If it falls, the game is over',1);if(q||hq.hp>hq.mhp*.6)low=q}}
{const _s=step;let t=0;step=function(dt){_s(dt);if(over||!started||(t-=dt)>0)return;t=2;const q=lowPlates();if(q&&time-lowT>150){lowT=time;toast(lowTxt(q),1)}else if(lowT>time)lowT=-1e9}}
function needsUpdate(){const{need,n}=ghostNeeds(),keys=Object.keys(need),bp=document.getElementById('bpl'),hide=!started||over||!n||(bp&&bp.style.display==='block');
 needsEl.style.display=hide?'none':'block';if(hide){needsHTML='';return}
 const near=nearHQ();let short=0;const rows=keys.map(k=>{const p=pack[k]||0,h=inv[k]||0,v=need[k],st=p>=v?'ok':(near?p+h:p+h)>=v?'hq':'no';if(st==='no')short++;
  return `<tr class="${st}"><td>${ic(k)} ${escN(IT[k]?IT[k].n:k)}</td><td>${v}</td><td>${p}</td><td>${h}</td></tr>`}).join('');
 const wb=wbQ.length?`Workbench: ${wbQ.length} queued`+(wbP>=0?' '+pgBar('wb'):(()=>{const m=wbMissing();return m?' · waiting for '+costStr(m):''})()):'Workbench idle';
 const html=`<div class="nh"><b>Needed for ${n} ghost${n>1?'s':''}</b><button data-n="min" title="${needsMin?'Show':'Hide'} the list">${needsMin?'+':'–'}</button></div>`+(needsMin?'':
  `<table><tr><th></th><th>Need</th><th>Pack</th><th>HQ</th></tr>${rows}</table>${(q=>q?`<div class="nf" style="color:#ffc24a">${lowTxt(q)}</div>`:'')(lowPlates())}<div class="nf">${wb}</div><div class="nb"><button data-n="craft"${short?'':' disabled'}>Craft missing${isTouch()?'':` (${KL('c')})`}</button>${near?'<button data-n="take">Pack them'+(isTouch()?'':` (${KL('g')})`)+'</button>':''}</div>`
  +`<div class="nf">${CW_OFF?near?'At the HQ: welding uses HQ stock.':'Away from the HQ you weld from your pack.':!keys.length?'All parts are there: weld with the Zapper.':CW.L.length?'Your drones bring these from the HQ, one item per claw.':'No drone left: the HQ is making one.'}</div>`);
 if(html!==needsHTML){needsHTML=html;needsEl.innerHTML=html}}
const escN=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
needsEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const a=b.dataset.n;
 if(a==='min'){needsMin=!needsMin;try{localStorage.setItem('fs-needs',needsMin?'min':'')}catch(_){}}if(a==='craft')craftMissing();if(a==='take')packThem();needsHTML='';needsUpdate()});
// auto-pack on arrival at the HQ
const _ndHud=hud;hud=function(){_ndHud();if(!started)return;const near=nearHQ();if(CW_OFF&&near&&wasNear===false&&ghostNeeds().n){const before=JSON.stringify(pack);hqAction('tkg');if(JSON.stringify(pack)===before)toast('At the HQ: welding near here uses HQ stock')}wasNear=near;needsUpdate()};
// ---------- toolbar: tools only; presets stay in the game for blueprints and tests but leave the bar ----------
const HIDDEN_TOOLS=['miner','smelter','asm','gen','turret','tesla','scrub','uplink'];
for(const t of HIDDEN_TOOLS)if(tbs[t])tbs[t].style.display='none';
for(const b of[typeof prBtn!=='undefined'&&prBtn,typeof poBtn!=='undefined'&&poBtn])if(b)b.style.display='none';
// hotkeys 1-3 follow the bar from left to right (user, Dec 30): belts, build menu, blueprints; then what is not on it: frame, wall, and the rest of the belt row
const HOTBAR=[()=>setTool('belt'),()=>modBtn.click(),()=>bpBtn.click(),()=>frBtn.click(),()=>setTool('wall'),()=>setTool('split'),()=>setTool('junc')];
const HOTKEY_LBL=['1','2','3','4','5','6','7'];
[tbs.belt,modBtn,bpBtn,frBtn,tbs.wall,tbs.split,tbs.junc].forEach((b,i)=>{if(!b)return;const k=document.createElement('div');k.className='hk';k.innerHTML=KH(HOTKEY_LBL[i]);b.appendChild(k)});
addEventListener('keydown',e=>{if(!started||e.target&&e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(bmKey(k)){e.stopImmediatePropagation();e.preventDefault();return}
 if(typeof eqKey==='function'&&eqKey(k,e.repeat)){e.stopImmediatePropagation();e.preventDefault();return} // slots of the open backpack (99-equipment.js)
 if(/^[0-9=\-]$/.test(k)){e.stopImmediatePropagation();const i=k==='0'?9:+k-1;if(i>=0&&HOTBAR[i])HOTBAR[i]()}
 if(k==='c'&&!e.repeat)craftMissing();if(k==='g'&&!e.repeat&&!over)packThem()},true);
// mouse wheel: the bar from left to right, with the belt row in its place. What came out of the build menu counts as its button
{const order=()=>['gun',...TG.G[0].k,'module'].concat(BPS.length?[bpKey(bpCur||BPS[0].id)]:[]).concat(['del']);gc.addEventListener('wheel',e=>{e.stopImmediatePropagation();e.preventDefault();const o=order(),at=o.indexOf(PRESET[tool]?bpKey(bpCur||BPS[0]&&BPS[0].id):tool),i=at<0?o.indexOf('module'):at,n=o[(i+(e.deltaY>0?1:o.length-1))%o.length];setTool(n)},{capture:true,passive:false})}
