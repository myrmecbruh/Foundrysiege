// ---------- UI ----------
const bar=$('bar'),tbs={};
const rotB=document.createElement('button');rotB.className='tb';rotB.innerHTML=`<canvas width="56" height="56"></canvas><div>Rotate</div><div class="k">${KH('r')}</div>`;bar.appendChild(rotB);rotB.onclick=rotate;
TOOLS.forEach(t=>{const b=document.createElement('button');b.className='tb';const nm=t==='inspect'?'Inspect':t==='del'?'Disassemble':t==='gun'?'Zapper':DEF[t].n.split(' ').pop();
 b.innerHTML=`<canvas width="56" height="56"></canvas><div>${nm}</div><div class="k">${DEF[t]?costStr(DEF[t].cost):t==='del'?'75% back':t==='gun'?KH('f'):'Q'}</div>`;
 const c=b.querySelector('canvas').getContext('2d');if(t==='gun'){c.fillStyle='#8fd8ff';c.fillRect(10,24,30,10);c.fillRect(38,26,10,6);c.fillStyle='#596170';c.fillRect(14,32,8,14)}else drawB(c,Object.assign(mk2(t),{d:0}),0,0,56,0);
 b.onclick=()=>setTool(t);bar.appendChild(b);tbs[t]=b});
function mk2(t){return DEF[t]?Object.assign(mk(t,0,0,0),{am:30,n:50}):{t,x:0,y:0,d:0}}
function drawRot(){const c=rotB.querySelector('canvas').getContext('2d');c.clearRect(0,0,56,56);c.strokeStyle='#ddd';c.lineWidth=3;c.beginPath();c.arc(28,28,15,-1,4.2);c.stroke();arrow(c,56,rotOff,'#f2b33d')}
const isTouch=()=>document.body.classList.contains('touch');
function setTool(t){tool=t;actUp();for(const k in tbs)tbs[k].classList.toggle('on',k===t);
 $('act').textContent=t==='gun'?'FIRE':t==='del'?'DISASSEMBLE':'BUILD';$('act').classList.toggle('sm',t==='del');
 const tc=isTouch();$('hint').textContent=t==='gun'?'Zapper — '+(tc?'hold the button':'click / hold')+' to shoot enemies and fabricators, weld ghost frames, or zap an ore node to hand-mine it. '+(tc?'Tap':'Click')+' the HQ workbench or a ghost to open crafting, or one of your machines for its controls.':t==='del'?'Disassemble — every part comes back. Aim at a module to take just that one apart, or at a frame edge to take the whole machine apart.':DEF[t].n+' — '+DEF[t].d+(rotOff?' (rotated +'+rotOff*90+'°)':'')}
function rotBld(b){if(!b||b===hq)return;if(b.sl){toast('A ramp can\'t turn: take it apart and lay it the other way',1);return}if(b.t==='belt'){b.straight=false;lastInfo=''}const f=FP[b.t];b.d=(b.d+(f&&f[0]!==f[1]?2:1))%4;orderDirty=true}
function rotate(){const b=infoB;if(sel&&b===sel&&b!==hq&&tool==='gun'){rotBld(b);return}rotOff=(rotOff+1)%4;drawRot();setTool(tool)}
const seg=(k,opts,cur)=>`<div class="seg">${opts.map(([v,l])=>`<button data-a="set" data-k="${k}" data-v="${v}" class="${String(cur)===String(v)?'on':''}">${l}</button>`).join('')}</div>`;
let lastInfo='';
function renderInfo(){const b=infoB;$('info').style.display=b?'block':'none';if(!b){lastInfo='';return}const nm=b===hq?'HQ':DEF[b.t].n+(b.preset?' · '+DEF[b.preset].n:'');
 let h=`<h3><button data-a="close" class="ix" title="Close">✕</button>${nm}${b.off?' <span style="color:#ff6b5a">(off)</span>':''}</h3><div class="hpb"><i style="width:${Math.max(0,b.hp/b.mhp*100)|0}%"></i></div>`;
 const L=t=>`<div class="lbl">${t}</div>`;
 switch(b.t){case 'hq':h+=`<div>Belts go into the six lit intakes: two on each open side, two at the tail. Roof guns: ${ic('am')} ${inv.am}</div>`+hqPanel();break;
 case 'miner':{const o=ore.get(b.ni);h+=`<div>${o?ic(o.t)+' '+o.a+' left':'Node exhausted'}</div><div>${b.work?Math.round(60*pf):0}/min · buffer ${b.out}/10</div>`;break}
 case 'smelter':h+=`<div class="lbl">Blue arrow = input slot · yellow = output</div><div>In ${b.n?ic(b.in)+'×'+b.n:'—'} → Out ${b.out?ic(b.ot)+'×'+b.out:'—'}</div><div>${b.work?Math.round(30*pf):0}/min (max 30)</div>`+L('Accept')+seg('sel',[['auto','Any'],['io',ic('io')],['co',ic('co')]],b.sel);break;
 case 'asm':{const q=b.work?pf:0,r=REC[b.r];h+=`<div class="lbl">Two blue input slots at the back · yellow output</div>`+`<div>${Object.keys(r.in).map(k=>ic(k)+' '+(b.inv[k]||0)+'/20').join(' · ')} → ${b.out?ic(b.ot)+'×'+b.out:'—'}</div><div>${Object.entries(r.in).map(([k,n])=>ic(k)+Math.round(n*60/r.tm)).join(' ')} → ${ic(r.out)}${Math.round(r.k*60/r.tm*q)} /min</div>`+L('Recipe')+`<div class="seg" style="flex-wrap:wrap">`+REC.map((x,i)=>x.old&&i!==b.r?'':`<button data-a="set" data-k="r" data-v="${i}" class="${i===b.r?'on':''}">${ic(x.out)} ${x.n}</button>`).join('')+`</div>`}break;
 case 'gen':h+=`<div>${ic('coal')} ${b.coal}/20 · ${b.burn>0?'burning · 15/min → 75 MW':'cold'}</div>`+L('Burn')+seg('mode',[['always','Always'],['demand','When needed']],b.mode);break;
 case 'turret':h+=`<div>${ic('am')} ${b.am}/100 · 30 m range</div>`+L('Target')+seg('pri',[['near','Nearest'],['tough','Toughest'],['fly','Flyers']],b.pri);break;
 case 'uplink':h+=`<div>${ic('ic')} ${b.n}/${WIN}</div>`;break;
 case 'fr1':case 'fr2':case 'fr3':case 'fr4':case 'fr5':h+=framePanel(b);break;
 case 'belt':h+=`<div>${b.it?ic(b.it):'empty'} · ${120*(b._fast||1)}/min</div>`+drvPanel(b)+L('Shape')+seg('straight',[[0,'Auto bend'],[1,'Straight']],b.straight?1:0)+`<div class="row"><button data-a="rev">Reverse</button></div>`;break;
 case 'pipe':h+=pipePanel(b);break;
 case 'junc':h+=`<div>${b.ln.map((l,a)=>(a?'↕ ':'↔ ')+(l?ic(l.it):'—')).join(' · ')} · 180/min each way</div>`;break;
 case 'split':h+=`<div>${b.it?ic(b.it):'empty'}</div>`+L('Mode')+seg('mode',[['even','Round-robin'],['over','Straight first'],['sort','Sort']],b.mode)+(b.mode==='sort'?L('Matching item goes straight through, the rest to the sides')+seg('filt',['fe','cu','ic','am','io','co','coal',...MATS.filter(k=>k===b.filt||k===b.it||deliv[k]||inv[k])].map(k=>[k,ic(k)]),b.filt).replace('class="seg"','class="seg" style="flex-wrap:wrap"'):'');break}
 if(b!==hq&&DEF[b.t].pow)h+=`<div class="lbl">${ic('pow')} ${DEF[b.t].pow} MW${pf<1&&!b.off?' · running at '+Math.round(pf*100)+'%':''}</div>`;
 if(OFFABLE[b.t])h+=L('Power')+seg('off',[[0,'On'],[1,'Off']],b.off?1:0);
 if(b!==hq)h+=`<div class="row"><button data-a="rot">Rotate</button><button data-a="del">Disassemble</button></div>`;
 if(!isTouch())h+=`<div class="lbl">${KL('e')} cycles the option · ${KL('t')} on/off · Esc frees the mouse to click</div>`;
 if(typeof clickExtra==='function')h+=clickExtra(b);
 if(h!==lastInfo){$('info').innerHTML=h;lastInfo=h}}
function setOpt(b,k,v){if(k==='r'){b.r=+v;b.prog=0}else if(k==='off')b.off=!!+v;else if(k==='straight')b.straight=!!+v;else b[k]=v}
function cycleOpt(b){if(!b)return;const c=(k,arr)=>{b[k]=arr[(arr.indexOf(b[k])+1)%arr.length]};switch(b.t){case 'asm':b.r^=1;b.prog=0;break;case 'smelter':c('sel',['auto','io','co']);break;case 'gen':c('mode',['always','demand']);break;case 'turret':c('pri',['near','tough','fly']);break;case 'split':c('mode',['even','over','sort']);break;case 'belt':evBack(b);break}}
$('info').addEventListener('click',e=>{const bt=e.target.closest('button');const b=infoB;if(!b||!bt)return;const a=bt.dataset.a;if(a==='set')setOpt(b,bt.dataset.k,bt.dataset.v);if(a==='rot')rotBld(b);if(a==='rev')evBack(b);if(a==='del'){remove(b);sel=null}if(['craft','wbclr','take','stash','tkg'].includes(a))hqAction(a,bt.dataset.k);lastInfo='';renderInfo()});
function hud(){const st=(id,html,cls)=>{const e=$(id);e.innerHTML=html;e.className='chip '+(cls||'')};
 st('hFe',ic('fe')+' '+inv.fe);st('hCu',ic('cu')+' '+inv.cu);st('hIc',ic('ic')+' '+inv.ic);st('hPw',ic('pow')+' '+supply+'/'+demand+' MW',pf<1?'bad':'');
 {const t=threat(),f=v=>Math.round(v).toLocaleString('en'),h=`<div><span>Threat</span><b>${f(t)}</b></div><div><span>Best survived</span><i>${TH.best?f(TH.best):'–'}</i></div>`+(TH.home>=1||TH.out>=1?`<small>${[TH.home>=1?'Plateau +'+f(TH.home):'',TH.out>=1?'Outposts +'+f(TH.out):''].filter(Boolean).join(' · ')}</small>`:'');if(h!==hud.h){hud.h=h;$('thv').innerHTML=h}}
 st('hWv',enemies.length?'Raid '+waveN+' · '+enemies.length+' enemies':'Raid '+(waveN+1)+' in '+Math.floor(waveT/60)+':'+String(Math.floor(waveT%60)).padStart(2,'0'),enemies.length?'bad':waveT<60?'warn':'');
 st('hPk','Pack '+packUsed()+'/'+PACK_STACKS);st('hHq','HQ '+Math.ceil(hq.hp),hq.hp<hq.mhp*.4?'bad':'');st('hYou','You '+Math.ceil(P.hp),P.hp<40?'bad':'');
 const g=TIERS[tier];$('goal').innerHTML=g?`Tier ${tier+1}: deliver ${Object.keys(g).map(k=>ic(k)+Math.min(deliv[k]||0,g[k])+'/'+g[k]).join(' · ')}`:'Final: build an Uplink and belt '+WIN+' '+ic('ic')+' into it';
 for(const k in tbs)if(DEF[k])tbs[k].classList.toggle('lock',(DEF[k].tier||1)>tier);
 infoB=sel&&!sel.dead?sel:null;renderInfo();minimap()}
let PRE={};try{PRE=JSON.parse(localStorage.getItem('fs-presets')||'{}')}catch(e){}let curPre='';
function savePre(){try{localStorage.setItem('fs-presets',JSON.stringify(PRE))}catch(e){}}
function preUI(){const el=$('pls');el.innerHTML='';for(const nm of Object.keys(PRE)){const r=document.createElement('div'),a=document.createElement('button'),d=document.createElement('button');a.className='ld'+(nm===curPre?' on':'');a.textContent=nm;a.onclick=()=>{DBG=Object.assign({},DBGDEF,PRE[nm]);curPre=nm;try{localStorage.setItem('fs-dbg',JSON.stringify(DBG))}catch(e){}dbgUI()};d.textContent='×';d.title='Delete';d.onclick=()=>{delete PRE[nm];if(curPre===nm)curPre='';savePre();preUI()};r.append(a,d);el.appendChild(r)}}
const VIS={wire:0,bump:1,fog:1,clut:1,fps:1,bloom:1,comp:1};try{Object.assign(VIS,JSON.parse(localStorage.getItem('fs-vis')||'{}'))}catch(e){}
function visUI(){const ck=(k,l)=>`<label class="ck">${l}<input type="checkbox" data-v="${k}" ${VIS[k]?'checked':''}></label>`;$('tabV').innerHTML=ck('wire','Wireframe')+ck('bump','Surface detail (bumps)')+ck('fog','Fog')+ck('fps','FPS counter')+ck('bloom','Bloom glow')+ck('comp','Compass')+`<label>Alien flora density<span id="vv_clut">${VIS.clut}</span><input type="range" min="0" max="3" step=".1" value="${VIS.clut}" data-v="clut"></label>`;$('fps').style.display=VIS.fps?'':'none'}
$('tabV').addEventListener('input',e=>{const k=e.target.dataset.v;if(!k)return;VIS[k]=e.target.type==='checkbox'?(e.target.checked?1:0):+e.target.value;if(k==='clut')$('vv_clut').textContent=VIS.clut;try{localStorage.setItem('fs-vis',JSON.stringify(VIS))}catch(err){}$('fps').style.display=VIS.fps?'':'none'});
document.querySelector('#dbg .tabs').addEventListener('click',e=>{const t=e.target.dataset&&e.target.dataset.t;if(!t)return;for(const b of document.querySelectorAll('#dbg .tabs button'))b.classList.toggle('on',b.dataset.t===t);$('tabR').style.display=t==='rk'?'':'none';$('tabV').style.display=t==='vs'?'':'none';$('tabG').style.display=t==='gr'?'':'none';if(t==='gr')grassUI()});
function dbgUI(){preUI();visUI();$('dbR').innerHTML=DBGS.map(([k,l,a,b,st])=>`<label>${l}<span id="dv_${k}">${DBG[k]}</span><input type="range" min="${a}" max="${b}" step="${st}" value="${DBG[k]}" data-k="${k}"></label>`).join('')}
$('dbR').addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;DBG[k]=+e.target.value;$('dv_'+k).textContent=DBG[k];try{localStorage.setItem('fs-dbg',JSON.stringify(DBG))}catch(err){}});
function dbgToggle(){const d=$('dbg');const on=d.style.display!=='block';d.style.display=on?'block':'none';if(on){dbgUI();try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}}}
$('psv').onclick=()=>{const nm=$('pnm').value.trim()||('Preset '+(Object.keys(PRE).length+1));PRE[nm]=Object.assign({},DBG);curPre=nm;savePre();$('pnm').value='';preUI();toast('Saved preset “'+nm.replace(/[<&]/g,'')+'”')};
$('pnm').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('psv').click()});$('pnm').addEventListener('keyup',e=>e.stopPropagation());
$('pcp').onclick=()=>{const t=JSON.stringify(DBG);try{navigator.clipboard.writeText(t).then(()=>toast('Values copied'),()=>toast(t))}catch(e){toast(t)}};
$('dbX').onclick=dbgToggle;$('dbReset').onclick=()=>{DBG=Object.assign({},DBGDEF);try{localStorage.removeItem('fs-dbg')}catch(e){}dbgUI()};
$('bP').onclick=()=>{paused=!paused;$('bP').textContent=paused?'▶':'II';$('bP').classList.toggle('on',paused)};
$('bT').onclick=()=>{taunt();$('bT').blur()};addEventListener('keydown',e=>{if(e.key.toLowerCase()==='n'&&!e.repeat&&!(e.target&&(e.target.tagName==='INPUT'||e.target.isContentEditable)))taunt()});
$('bS').onclick=()=>{speed=speed%3+1;$('bS').textContent=speed+'x'};

