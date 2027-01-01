// ---------- cleaner menus (v3.12) ----------
// The user's pick (Dec 28): the main screen keeps only what you need while you play; everything else opens on a tap.
// - Top right: View (a list) and Menu. Threat, under the minimap, opens the Taunt button. Pause, speed, save and sound are in the menu; their keys still work.
// - Toolbar: six buttons. Frames, floors and walls are in the build menu. While you place something, a card with its name, price, Rotate and Flip stands in for the toolbar.
// - A machine's panel and the HQ's: what is wrong on top, tabs, and a fixed row of buttons.
// Panels are still written by framePanel, hqPanel and their wrappers. muInfo sorts what they give into tabs by the heading (.lbl) it stands under, see muTab.
// A new heading goes to the first tab by itself; data-tab="Name" on a block picks a tab, data-foot="Name" puts it under that tab, always in view.
const MNU={pop:'',tab:'',b:null,hold:'',hint:'',hintT:0};

// ---------- lists that open on a tap ----------
function muPop(k){if(MNU.pop===k)k='';MNU.pop=k;document.body.classList.toggle('pv',k==='view');document.body.classList.toggle('pt',k==='threat');$('bVw').setAttribute('aria-expanded',k==='view');$('thr').setAttribute('aria-expanded',k==='threat');if(started)uiPlace()}
$('bVw').onclick=()=>{$('bVw').blur();muPop('view')};$('thr').onclick=()=>{$('thr').blur();muPop('threat')};
$('bT').addEventListener('click',()=>muPop(''));gc.addEventListener('pointerdown',()=>{if(MNU.pop)muPop('')},true);

// ---------- toolbar ----------
const muH=document.createElement('div'),muSpare=document.createElement('div'),bagB=document.createElement('button');muH.id='hold';muSpare.hidden=true;document.body.append(muH,muSpare);
bagB.className='tb';bagB.innerHTML='<canvas width="56" height="56"></canvas><div>Backpack</div>';bagB.onclick=()=>{bagB.blur();bpToggle()};
{const keep=[tbs.gun,TG.G[0].b,modBtn,bpBtn,tbs.del,bagB];muSpare.append(...bar.children);bar.append(...keep);
 for(const[b,k]of[[tbs.gun,'f'],[tbs.del,'x'],[bagB,'tab']]){const h=document.createElement('div');h.className='hk';h.innerHTML=KH(k);b.append(h)}
 const pic=()=>tbPic(bagB,bmImg,BM_ICON.indexOf('store'),BM_COLS);if(bmImg.complete)pic();bmImg.addEventListener('load',pic)}

// ---------- the card of what you place ----------
muH.innerHTML='<i></i><div class="hn"><b></b><div></div></div>';
{const mk=(cls,txt,f)=>{const b=document.createElement('button');b.className='tb '+cls;b.innerHTML='<canvas width="56" height="56"></canvas><div>'+txt+'</div>';b.onclick=()=>{b.blur();f()};return b};
 const chg=mk('hc','Change',()=>bmOpen()),done=mk('hd','Done',()=>setTool('gun')),pic=()=>{tbCell(chg,'frame');tbCell(done,'gun')};muH.append(rotB,flipB,chg,done);if(tbImg.complete)pic();tbImg.addEventListener('load',pic)}
const muPlaces=t=>t==='module'||bmTool(t)||!!PRESET[t];
// called by uiPlace() before it measures anything
function muHold(){const bp=!!PRESET[tool],tip=tool==='module'&&modTips(),on=started&&!over&&muPlaces(tool)&&!bm.open&&!(BP.v>0),k=tool==='module'?modK:tool,B=document.body.classList;
 if(on!==MNU.on){MNU.on=on;B.toggle('hd',on);if(!on)(TG.G[0].row).append(rotB)}
 if(!on)return;if(rotB.parentNode!==muH)flipB.before(rotB);
 const h=[k,bp?tbs[k]||1:bmIc(k),bp?DEF[k].n:FR[k]?DEF[k].n:bmN(k),bp?costStr(DEF[k].cost):bmCostH(k),tip].join('|');if(h===MNU.hold)return;MNU.hold=h;
 muH.querySelector('i').outerHTML=bp?`<i class="bmi" style="background-image:url(tx/tools.webp);background-position:${100/7}% 100%"></i>`:bmIc(k);muH.querySelector('b').textContent=bp?DEF[k].n:FR[k]?DEF[k].n:bmN(k);muH.querySelector('.hn div').innerHTML=bp?costStr(DEF[k].cost):bmCostH(k);
 flipB.style.display=bp||tip?'':'none';flipB.children[1].textContent=tip?'Tip':'Flip';muH.querySelector('.hc').style.display=bp?'none':''}

// ---------- the long hint goes after a few seconds; what asks you for something stays ----------
{const _h=hud;hud=function(){_h();const e=$('hint'),t=performance.now(),s=tool+e.textContent;if(s!==MNU.hint){MNU.hint=s;MNU.hintT=t}document.body.classList.toggle('hq',t-MNU.hintT>7000&&!(CW_OFF?0:CW.pick)&&!(tool==='belt'&&BLR.s));
 // paused or fast without the menu open: say so, a tap opens the menu
 const p=$('hPz'),x=paused?'Paused':speed>1?speed+'x speed':'';if(p.textContent!==x){p.textContent=x;p.className='chip warn'+(x?'':' off')}}}
$('hPz').onclick=()=>{$('hPz').blur();omOpen()};

// ---------- panels ----------
const muNames=new WeakMap();
// what a machine is, from what stands in it: "Smelter", "Ammo assembler"
function muName(b){if(b===hq)return'HQ';if(!FR[b.t]||b.ghost)return DEF[b.t].n;const k=b.mods.map(m=>m.k+(m.ghost?1:'')+(m.mk??'')).join()+[b.fu,b.pr,b.ar,b.fin,b.fout,b.dw].join();let n=muNames.get(b);
 if(!n||n.k!==k){const d=b.mods.length&&bpFromFrame(b);muNames.set(b,n={k,n:d?bpSuggest(d).replace(/ \d+$/,''):b.mods.length?DEF[b.t].n:'Empty frame'})}return n.n}
function muHead(b){const fr=FR[b.t],n=muName(b),w=fr&&!b.ghost?b.off?['idle','Switched off',(isTouch()?'Tap':'Click')+' Off to switch it on again.']:vmWhy(b):null,tell=w&&(w[0]==='bad'||w[0]==='warn'||w[2]);
 return`<div class="ih"><div class="it"><b>${n}</b>${n!==DEF[b.t]?.n&&fr?`<small>${DEF[b.t].n}</small>`:''}${b===hq?`<small>Roof guns ${ic('am')} ${inv.am}</small>`:''}</div>${OFFABLE[b.t]&&!b.ghost?`<button data-a="set" data-k="off" data-v="${b.off?0:1}" class="io${b.off?' no':''}" title="Switch it ${b.off?'on':'off'}" aria-pressed="${!b.off}">${b.off?'Off':'On'}</button>`:''}<button data-a="close" class="ix" title="Close" aria-label="Close">✕</button></div>`
  +`<div class="hpb"><i style="width:${Math.max(0,b.hp/b.mhp*100)|0}%"></i></div>`+(tell?`<div class="ist ${w[0]}"><b>${w[1]}</b>${w[2]?`<div>${w[2]}</div>`:''}</div>`:'')}
// the tab a heading belongs to; null = the first one
const muTab=(t,h)=>h?/^(HQ stock|Backpack)/.test(t)?'Stock':/^(The Hammer|Your dropship)/.test(t)?'Hammer':/^(Your equipment|Research|Learned)/.test(t)?'Gear':null
 :/^(Input ports|Output ports|Pipe port)/.test(t)?'Ports':/^(Modules|Fit a part)/.test(t)?'Parts':null;
function muInfo(b,h){const el=$('info'),t=document.createElement('template');t.innerHTML=h;const isHQ=b===hq,gh=isGhost(b),T=isHQ?['Craft','Stock','Ports','Hammer','Gear']:FR[b.t]&&!b.ghost?['Make','Ports','Parts']:[gh?'Build':'Settings'];if(gh)T.push('Craft');if(gh&&!T.includes('Make'))T.push('Stock');
 const tab=Object.fromEntries(T.map(k=>[k,''])),foot={},B=[],top=[];let lead='',main='';const put=(k,e)=>{if(k in tab)tab[k]+=e.outerHTML};
 const sort=(L,hqs)=>{let cur=hqs?'Craft':T[0];for(const e of[...L]){if(e.dataset.tab){put(e.dataset.tab,e);continue}if(e.dataset.foot){const k=e.dataset.foot;if(k in tab)foot[k]=(foot[k]||'')+e.outerHTML;continue}
  if('hq'in e.dataset){sort(e.children,1);continue}
  if(/^(ih|hpb|ist)\b/.test(e.className)&&!top.done){top.push(e.outerHTML);continue}top.done=1;
  if(e.classList.contains('lbl')){const x=e.textContent;if(/^Disassemble a module/.test(x)){cur=T[0];if('Parts'in tab)put('Parts',e);continue}cur=muTab(x,hqs)||(hqs?'Craft':T[0]);if(/^Crafting for this ghost/.test(x))cur='lead';else if(!hqs&&/( makes|builds)$|^(Research|Grow bed|Target)/.test(x))cur='main'}
  // the row at the bottom takes the buttons that every machine has
  for(const q of e.querySelectorAll('[data-a=rot],[data-a=flip],[data-a=bpsave],[data-a=del]')){B.push(q);q.remove()}if(e.className==='row'&&!e.children.length)continue;
  if(cur==='lead')lead+=e.outerHTML;else if(cur==='main')main+=e.outerHTML;else put(cur,e)}};
 sort(t.content.children,isHQ);tab[T[0]]=lead+main+tab[T[0]]; // what you choose comes before what it reports
 if(isHQ&&!tab.Gear)tab.Gear='<div>No equipment yet. A Lab learns the recipes from the artifacts that lie in ruins. Finished research and your equipment show up here.</div>';
 const on=T.filter(k=>tab[k]);if(b!==MNU.b){MNU.b=b;MNU.tab=on[0]}if(!on.includes(MNU.tab))MNU.tab=on[0];
 const o=['rot','flip','bpsave','del'],row=B.sort((x,y)=>o.indexOf(x.dataset.a)-o.indexOf(y.dataset.a)).map(q=>q.outerHTML).join('');
 // kept in place and changed piece by piece: replacing a list under a thumb stops its scrolling
 const P_=[['top','itp',top.join('')],...(on.length>1?[['bar','itb',on.map(k=>`<button role="tab" aria-selected="${k===MNU.tab}" class="${k===MNU.tab?'on':''}" data-mt="${k}">${k}</button>`).join('')]]:[]),...on.flatMap(k=>[[k,'ibd',tab[k]],...(foot[k]?[[k+'+','ift',foot[k]]]:[])]),...(row?[['row','ibr',row]]:[])],sig=P_.map(p=>p[0]).join();
 if(!el.firstChild||!el.firstChild._mu||el._sig!==sig||el._b!==b){el.innerHTML='';el._sig=sig;el._b=b;for(const[k,c]of P_){const d=document.createElement('div');d._mu=k;d.className=c;if(c==='itb')d.setAttribute('role','tablist');el.append(d)}}
 P_.forEach(([k,,x],i)=>{const d=el.children[i];if(d._h!==x){d._h=x;d.innerHTML=x}d.dataset.k=k;d.hidden=/^i(bd|ft)$/.test(d.className)&&k.replace('+','')!==MNU.tab})}
$('info').addEventListener('click',e=>{const b=e.target.closest('[data-mt]');if(!b)return;MNU.tab=b.dataset.mt;lastInfo='';renderInfo();uiPlace()});

// ---------- pause menu: buttons of one size in two columns, speed below ----------
{const _d=omDraw;omDraw=function(){_d.apply(this,arguments);if(OM.view!=='menu')return;const c=omEl.querySelector('.om1'),q=s=>c.querySelector(s),n=c.querySelector('.ntb'),look=q('[data-m=look]'),inv_=q('[data-m=nthost]');
  if(inv_){const s=n.querySelector('small');n.before(inv_);if(s)n.replaceChildren(s);else n.remove()}
  const L=[q('[data-m=go]'),q('[data-m=opt]'),q('[data-m=stats]'),inv_,look,q('[data-m=save]'),q('[data-m=quit]')||q('[data-m=ntleave]'),n&&(n.isConnected?n:null)].filter(Boolean);c.append(...L);const g=c.querySelectorAll(':scope>button:not(.pri)');if(g.length%2)g[g.length-1].classList.add('w');
  if(!ntG()&&started&&!over){const d=document.createElement('div');d.className='oms';d.innerHTML='<span>Game speed</span>'+[1,2,3].map(i=>`<button data-sp="${i}" class="${i===speed?'on':''}" aria-pressed="${i===speed}">${i}x</button>`).join('');c.append(d)}};
 omEl.addEventListener('click',e=>{const b=e.target.closest('[data-sp]');if(!b)return;speed=+b.dataset.sp;$('bS').textContent=speed+'x';for(const x of b.parentNode.querySelectorAll('button')){const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)}})}
{const _n=newGame;newGame=function(){muPop('');return _n.apply(this,arguments)}}
tgFace();vmUI();ohUI();

// ---------- a flash on every button that took a click ----------
// [gospel] (user, Dec 28): "add button flashes to tell player click was successful". Look and length are [slop].
// It lies over the button instead of in it: panels redraw their buttons and menus close on the click. On <html>, outside the page that is turned on upright phones. The held buttons (fire, jump) stay out
const BFL={n:0,syn:null,t:0};
addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button,.tb,label.ck');if(!b||b.disabled||b.closest('#act,#jmp,#jump'))return;const r=b.getBoundingClientRect(),n=performance.now();
 // the workbench answers on press with a made-up click; the real one that follows is the same press
 if(!e.isTrusted){if(!r.width)return;BFL.syn=b.textContent;BFL.t=n}else{const s=BFL.syn===b.textContent&&n-BFL.t<1500;BFL.syn=null;if(s)return}
 if(!r.width||typeof b.animate!=='function')return;const f=document.createElement('i');f.className='bfl';f.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${getComputedStyle(b).borderRadius}`;document.documentElement.append(f);BFL.n++;
 const a=f.animate([{opacity:1},{opacity:.8,offset:.25},{opacity:0}],{duration:320,easing:'ease-out'});a.onfinish=a.oncancel=()=>f.remove()},true);
