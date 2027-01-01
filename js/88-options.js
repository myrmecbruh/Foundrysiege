// ---------- game menu and options (v2.01) ----------
// Esc or the cog opens the game menu and pauses; the start card has an Options button too. Settings and the key layer: 00-options.js.
// The browser itself takes the first Esc to free the mouse and does not tell the page, so losing the mouse without the game asking for it counts as Esc.
// [gospel] (user, Dec 30): Esc is always the menu, Alt frees the mouse and takes it back, P and Pause pause. So Esc shuts whatever is open (omShut) and opens the menu; in the menu it goes back.
const omEl=(()=>{const e=document.createElement('div');e.id='om';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label','Game menu');document.body.appendChild(e);return e})();
const OM_TABS=[['gfx','Graphics'],['snd','Sound'],['ctl','Controls'],['game','Game']];
const OM_Q={Low:{res:.7,aa:0,bloom:0,bump:0,clut:.4},Medium:{res:SMALL?1:.85,aa:2,bloom:1,bump:1,clut:.7},High:{res:1,aa:4,bloom:1,bump:1,clut:1}};
const omFull=()=>!!document.documentElement.requestFullscreen;
const visSave=()=>{try{localStorage.setItem('fs-vis',JSON.stringify(VIS))}catch(e){}$('fps').style.display=VIS.fps?'':'none';if($('dbg').style.display==='block')visUI()};
const omQ=()=>Object.keys(OM_Q).find(q=>Object.entries(OM_Q[q]).every(([k,v])=>(k in OPT?OPT[k]:VIS[k])===v))||'';
function omApply(){if(!OPT.auto&&AQ.n)aqSet(0);resize();gc.style.filter=OPT.bright===1?'':`brightness(${OPT.bright})`}
// ---- rows ----
const omR=(id,l,v,a,b,st,u,t)=>`<label class="or"><span>${l}</span><input type="range" data-o="${id}" min="${a}" max="${b}" step="${st}" value="${v}" aria-label="${l}"><output>${v}${u||''}</output></label>${t?`<small>${t}</small>`:''}`;
const omC=(id,l,on,t)=>`<label class="or ock"><span>${l}</span><input type="checkbox" data-o="${id}"${on?' checked':''}></label>${t?`<small>${t}</small>`:''}`;
const omS=(id,l,o,cur)=>`<div class="or"><span>${l}</span><div class="os">${o.map(([v,n])=>`<button data-s="${id}" data-v="${v}" class="${String(v)===String(cur)?'on':''}" aria-pressed="${String(v)===String(cur)}">${n}</button>`).join('')}</div></div>`;
const omPc=v=>Math.round(v*100);
const omTut=()=>{if(started)return TUT.on;let s=null;try{s=localStorage.getItem('fs-tut')}catch(e){}return !tutOff(s)};
const OM_BODY={
 gfx:()=>omS('q','Quality',Object.keys(OM_Q).map(q=>[q,q]),omQ())+(omFull()?omC('full','Fullscreen',!!document.fullscreenElement):'')
  +omR('res','Resolution',omPc(OPT.res),50,150,5,'%','Lower is faster, higher is sharper.')+omC('auto','Automatic quality',OPT.auto,'Lowers the picture a little when it runs under 30 frames a second, and raises it again when there is room.')+omR('fov','Field of view',OPT.fov,60,95,1,'°')+omR('bright','Brightness',omPc(OPT.bright),60,160,5,'%')
  +omS('aa','Edge smoothing',[[0,'Off'],[2,'2×'],[4,'4×']],OPT.aa)+omC('bloom','Glow',VIS.bloom)+omC('bump','Surface detail',VIS.bump)+omR('clut','Plant density',omPc(Math.min(2,VIS.clut)),0,200,10,'%'),
 snd:()=>omC('mute','Mute all',SND.mute)+[['all','Master'],...Object.entries(SND_BUS)].map(([k,l])=>omR('v_'+k,l,omPc(SND.vol[k]),0,100,1)).join('')+(started&&!over?'<div class="orow"><button data-m="mix">Open mixer</button></div>':''),
 ctl:()=>omR('sens',isTouch()?'Look speed':'Mouse speed',omPc(OPT.sens),20,300,5,'%')+omC('invert','Invert up and down',OPT.invert)+(isTouch()?'':'<div class="okn">Click a key, then press the new one. Esc cancels. Always the same: <b>Alt</b> frees the mouse, <b>Esc</b> is the menu, <b>Pause</b> pauses too.</div>'
  +KEYS.map(([g,l])=>`<h4>${g}</h4><div class="okg">${l.map(([k,n])=>`<div><span>${n}</span><button data-key="${k}" class="${OM.wait===k?'on':OPT.keys[k]===0?'no':''}" aria-label="${n}: ${OPT.keys[k]===0?'no key':KL(k)}">${OM.wait===k?'Press a key':OPT.keys[k]===0?'No key':KL(k)}</button></div>`).join('')}</div>`).join('')+'<div class="okn">The mouse builds and fires, right-click goes back to the Zapper, the wheel changes tool.</div>'),
 game:()=>omC('fps','Frame rate counter',VIS.fps)+omC('comp','Compass',VIS.comp)+omC('tut','Tutorial',omTut())+omC('terr','Fabricators everywhere',OPT.terr,'They stand all over the regions, guard their land, and those nearest to what you built send the raids. Off: only at the ramps.')+'<small>The game saves by itself every minute between raids, when it is paused and when you leave.</small>'+(started&&!over?`<div class="orow"><button data-m="dbg">Debug panel${isTouch()||OPT.keys['`']===0?'':' ('+KL('`')+')'}</button></div>`:'')};
function omDraw(){const live=started&&!over,y=OM.view==='opt'&&omEl.querySelector('.ob')?omEl.querySelector('.ob').scrollTop:0;
 omEl.innerHTML=OM.view==='menu'?`<div class="oc om1"><h2>Paused</h2><button data-m="go" class="pri">Resume</button><button data-m="opt">Options</button><button data-m="save">Save game</button><button data-m="quit">Save and quit</button></div>`
 :`<div class="oc"><h2>Options<button data-m="back" class="ox" aria-label="Close options">×</button></h2><div class="ot" role="tablist">${OM_TABS.map(([k,l])=>`<button role="tab" data-t="${k}" aria-selected="${k===OM.tab}" class="${k===OM.tab?'on':''}">${l}</button>`).join('')}</div><div class="ob">${OM_BODY[OM.tab]()}</div><div class="of"><button data-m="reset">Reset ${OM_TABS.find(t=>t[0]===OM.tab)[1].toLowerCase()}</button><button data-m="back" class="pri">${live?'Back':'Done'}</button></div></div>`;
 const b=omEl.querySelector('.ob');if(b)b.scrollTop=y}
// ---- open and close ----
function omOpen(view){if(OM.open)return;OM.open=true;OM.t=performance.now();OM.view=view||'menu';OM.wait=null;OM.was=paused;OM.top=OM.view;
 for(const k in keys)keys[k]=0;actUp();if(started&&!over){paused=true;saveGame();$('sndp').style.display='none';if(MIX.open)mixToggle()}
 if(locked)try{document.exitPointerLock()}catch(e){}omEl.style.display='flex';omDraw();const f=omEl.querySelector('.pri');if(f)f.focus({preventScroll:true})}
// resume: back to playing with the mouse grabbed. Without it (Esc) the mouse stays free, for the buttons on the screen
function omClose(resume){if(!OM.open)return;OM.open=false;OM.wait=null;omEl.style.display='none';omEl.innerHTML='';if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
 if(!started||over)return;paused=resume?false:OM.was;$('bP').textContent=paused?'▶':'II';$('bP').classList.toggle('on',paused);
 if(resume&&!isTouch()&&!lockFail)try{const r=gc.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function omBack(){if(OM.view==='opt'&&OM.top==='menu'){OM.view='menu';OM.wait=null;omDraw();const f=omEl.querySelector('[data-m=opt]');f.focus({preventScroll:true})}else omClose()}
const omShown=id=>$(id).style.display==='block';
// called by the key layer for every key while the menu is open, and for Esc at any time; true = used
function omKey(e){const esc=e.key==='Escape';
 if(OM.open){if(OM.wait!==null){e.preventDefault();if(esc){OM.wait=null;omDraw()}else omBind(e);return true}
  if(esc){e.preventDefault();if(!e.repeat&&performance.now()-OM.t>250)omBack();return true}return false}
 if(e.repeat||!started||over)return false;const t=e.target;if(t&&(t.isContentEditable||(t.tagName==='INPUT'&&t.type==='text'))){if(!t.isContentEditable){t.blur();return true}return false}
 e.preventDefault();omShut();omOpen();return true}
// shuts every panel over the game; none of them takes the mouse back
function omShut(){if(bm.open){bm.relock=false;bmClose()}if(MP.open){MP.relock=false;mapToggle(0)}if(BP.want){BP.relock=false;bpToggle(0)}if(MNU.pop)muPop('');if(LBU.on)lbShow(0);if(omShown('dbg'))dbgToggle();if(sel){sel=null;lastInfo='';renderInfo()}}
// Alt. Its default is held back on the way down and up, or Firefox on Windows opens its own menu bar
function altKey(e){if(e.key!=='Alt'||!started||isTouch())return false;e.preventDefault();if(e.type!=='keydown'||e.repeat||over||OM.open)return true;
 if(locked)document.exitPointerLock();else if(!lockFail&&!bm.open&&!MP.open)try{const r=gc.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(_){}return true}
{const x=document.exitPointerLock;if(x)document.exitPointerLock=function(){OM.free=performance.now();return x.call(document)}}
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement||performance.now()-OM.free<400)return;
 // a moment later the page knows whether another window took over: then the game just goes on
 setTimeout(()=>{if(locked||OM.open||!started||over||document.hidden||!document.hasFocus())return;omShut();omOpen()},60)});
// ---- keys ----
function omBind(e){const k=e.key.toLowerCase(),id=OM.wait;if(e.repeat||!e.code||/^(control|alt|altgraph|meta|contextmenu|dead|process|unidentified|f\d+)$/.test(k))return;
 for(const a of KEY_ALL)if(a!==id&&(OPT.keys[a]?OPT.keys[a].c===e.code:OPT.keys[a]===undefined&&a===k))OPT.keys[a]=0; // one key, one action: the other one loses it
 if(k===id)delete OPT.keys[id];else OPT.keys[id]={c:e.code,k};OM.wait=null;optSave();omLabels();omDraw()}
function omLabels(){keyLabels();$('bP').dataset.key=KL('p');$('mm').title='Map ('+KL('m')+')';if(grid&&started)setTool(tool);if(typeof needsHTML!=='undefined')needsHTML='';lastInfo=''}
// ---- changes ----
const OM_TRY={all:'z_shot',z:'z_shot',m:'m_arm',e:'e_crawl_a',w:'p_clink',u:'u_msg'};
function omSet(id,v){if(id==='q'){for(const[k,x]of Object.entries(OM_Q[v]))(k in OPT?OPT:VIS)[k]=x;optSave();visSave();omApply();return}
 if(id==='full'){const p=v?document.documentElement.requestFullscreen():document.exitFullscreen();if(p&&p.then)p.then(()=>{if(v&&navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock(['Escape']).catch(()=>{})},()=>omDraw());return} // the page gets Esc itself in fullscreen, where the browser allows it
 if(id==='mute'){SND.mute=v;sndMix();sndSave();sndIcon();return}if(id.startsWith('v_')){SND.vol[id.slice(2)]=v/100;sndMix();sndSave();sndIcon();return}
 if(id==='tut'){if(started){if(v){try{localStorage.removeItem('fs-tut')}catch(e){}TUT.on=true;TUT.i=0;TUT.shown=-1;TUT.html=''}else tutEnd('skip')}else{try{if(v)localStorage.removeItem('fs-tut');else localStorage.setItem('fs-tut','skip')}catch(e){}TUT.seed=null;const c=$('tutOn');if(c)c.checked=!!v}return}
 if(id==='clut'){VIS.clut=v/100;visSave();return}if(id in VIS){VIS[id]=v?1:0;visSave();return}
 OPT[id]=id==='res'||id==='bright'||id==='sens'?v/100:id==='invert'?(v?1:0):+v;optSave();omApply()}
omEl.addEventListener('input',e=>{const t=e.target,id=t.dataset.o;if(!id||t.type!=='range')return;const o=t.nextElementSibling;o.textContent=t.value+o.textContent.replace(/^[\d.]+/,'');if(id!=='clut'&&id!=='res')omSet(id,+t.value)});
omEl.addEventListener('change',e=>{const t=e.target,id=t.dataset.o;if(!id)return;if(t.type==='checkbox'){omSet(id,t.checked);return}
 if(id==='clut'||id==='res')omSet(id,+t.value);const s=id.startsWith('v_')&&OM_TRY[id.slice(2)];if(s)mixPlay(s);if(OM.tab==='gfx')omMark()});
omEl.addEventListener('change',()=>{if(OM.tab==='gfx')omMark()});
const omMark=()=>{const q=omQ();for(const b of omEl.querySelectorAll('[data-s=q]')){b.classList.toggle('on',b.dataset.v===q);b.setAttribute('aria-pressed',b.dataset.v===q)}};
omEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.t){OM.tab=d.t;OM.wait=null;omDraw();omEl.querySelector('.ob').scrollTop=0;omEl.querySelector(`[data-t=${d.t}]`).focus()}
 else if(d.key!==undefined){OM.wait=OM.wait===d.key?null:d.key;omDraw()}
 else if(d.s){omSet(d.s,d.s==='q'?d.v:+d.v);omDraw()}
 else if(d.m==='go')omClose(1);else if(d.m==='opt'){OM.view='opt';omDraw();omEl.querySelector('.ot .on').focus()}else if(d.m==='back')omBack();
 else if(d.m==='save'){b.textContent=saveGame()?'Saved':'Could not save';setTimeout(()=>{if(b.isConnected)b.textContent='Save game'},1800)}
 else if(d.m==='quit'){if(!saveGame()&&!OM.lose){OM.lose=true;b.textContent='Could not save. Quit anyway?';return}location.reload()}
 else if(d.m==='mix'){omClose();if(!MIX.open)mixToggle()}else if(d.m==='dbg'){omClose();if(!omShown('dbg'))dbgToggle()}
 else if(d.m==='reset'){const T=OM.tab;if(T==='gfx'){for(const k of['res','aa','fov','bright','auto'])OPT[k]=OPTDEF[k];Object.assign(VIS,{bloom:1,bump:1,clut:1});optSave();visSave();omApply()}
  else if(T==='snd'){Object.assign(SND.vol,SND_DEF);SND.mute=false;sndMix();sndSave();sndIcon()}else if(T==='ctl'){OPT.sens=1;OPT.invert=0;OPT.keys={};OM.wait=null;optSave();omLabels()}
  else{Object.assign(VIS,{fps:1,comp:1});visSave();omSet('terr',1)}omDraw()}});
document.addEventListener('fullscreenchange',()=>{if(OM.open&&OM.view==='opt')omDraw()});
// ---- ways in ----
$('bD').onclick=()=>{$('bD').blur();omOpen()};$('bD').setAttribute('aria-label','Menu and options');
function omCard(){const go=$('go');if(!go)return;const b=document.createElement('button');b.id='opt';b.className='alt';b.textContent='Options';b.onclick=()=>omOpen('opt');const r=document.createElement('div');r.className='gor';go.before(r);r.append(go,b)}
omCard();{const _so=showOv;showOv=function(){_so.apply(this,arguments);omCard();const c=$('cont'),r=document.querySelector('#ov .gor');if(c&&r)r.prepend(c)}}
omApply();omLabels();
