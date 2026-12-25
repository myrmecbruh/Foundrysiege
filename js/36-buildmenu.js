// ---------- build menu: pick a family, then a group, then a module (v1.23; steady height v1.31; groups v2.74) ----------
// Opens with the Module button, 3 or B. By mouse, touch or number keys: families on the left, the family's groups as tabs on top (BM_SUB; small families have none), the group's pieces below.
// Pointing at a branch previews it; clicking it (or its number) locks it, so the pointer can cross the others. Click another branch to switch (v1.71).
const BM_FAM=[
 {n:'Frames',c:'#9aa8ba',fr:1,k:FRS},
 {n:'Power',c:'#fdd343',k:['power','relay','battery','gencore']},
 {n:'Logistics',c:'#538200',k:['in','out','store','speed']},
 {n:'Environment',c:'#2d8fc6',k:['fan','filter','beacon']},
 {n:'Research',c:'#611ba7',k:['dish']},
 {n:'Defence',c:'#930027',k:['gun','arc','armor','repair']},
 {n:'Production',c:'#fd8706',k:['drill','furnace','press','drawer','arm']},
 {n:'Control',c:'#eef0f2',k:['sw']}];
for(const k of MODS)if(!BM_FAM.some(f=>f.k.includes(k)))BM_FAM[7].k.push(k); // a module added later still shows up
// groups inside a family, [name, modules]. A family without an entry shows all its modules at once. A module that no group names lands in a last group, More, so it can always be built.
const BM_SUB={
 Power:[['Grid',['power','relay','battery']],['Generators',['gencore','turb']],['Power cells',['charg','sock']]],
 Logistics:[['Ports',['in','out','pport','lift']],['Storage',['store','fill','drain']],['Transport',['speed','bay']]],
 Environment:[['Cooling',['fan','jacket','cond']],['Water and air',['pump','sep','filter','beacon']]],
 Defence:[['Turrets',['gun','flame','arc']],['Protection',['armor','harm','repair']]],
 Production:[['Raw materials',['drill','bed']],['Heat',['furnace','burn']],['Workshop',['press','drawer','arm']]]};
function bmSubs(F){const D=BM_SUB[F.n];if(!D)return[['',F.k]];const o=D.map(([n,k])=>[n,k.filter(m=>F.k.includes(m))]).filter(g=>g[1].length),r=F.k.filter(k=>!D.some(g=>g[1].includes(k)));if(r.length)o.push(['More',r]);return o}
const BM_ICON=FRS.concat(MODS.slice()),BM_COLS=8; // order of tx/icons.webp, made by dev/icons.mjs
const bmFamOf=k=>BM_FAM.findIndex(f=>f.k.includes(k));
// step: what the number keys pick next: 0 a family, 1 a group, 2 a piece. sub: the group last looked at in each family
let bm={open:false,lock:false,fam:1,sub:{},step:0,hov:null,relock:false};
const bmEl=(()=>{const e=document.createElement('div');e.id='bm';e.setAttribute('role','dialog');e.setAttribute('aria-label','Build menu');document.body.appendChild(e);return e})();
const bmIc=k=>{const i=BM_ICON.indexOf(k);return `<i class="bmi" style="background-position:${(i%BM_COLS)*100/(BM_COLS-1)}% ${(i/BM_COLS|0)*100/Math.max(1,Math.ceil(BM_ICON.length/BM_COLS)-1)}%"></i>`};
const bmN=k=>FR[k]?DEF[k].n.replace('Frame ',''):MOD[k].n,bmCost=k=>FR[k]?DEF[k].cost:MOD[k].cost,bmCur=()=>FR[tool]?tool:modK;
const bmCostH=k=>Object.entries(bmCost(k)).map(([i,v])=>`<span class="cst${(pack[i]||0)+(inv[i]||0)>=v?'':' no'}">${v}${ic(i)}</span>`).join('');
const bmSub=()=>Math.min(bm.sub[bm.fam]||0,bmSubs(BM_FAM[bm.fam]).length-1),bmList=()=>bmSubs(BM_FAM[bm.fam])[bmSub()][1];
// go into family i: on to its groups, or straight to its pieces when it has none
function bmFam(i){bm.fam=i;bm.hov=null;bm.step=bmSubs(BM_FAM[i]).length>1?1:2}
function bmDraw(){const F=BM_FAM[bm.fam],G=bmSubs(F),g=bmSub(),K=G[g][1],cur=bmCur(),show=bm.hov||(K.includes(cur)?cur:K[0]),D=FR[show]?DEF[show]:MOD[show],num=(on,i)=>isTouch()?'':`<kbd${on?' class="on"':''}>${i+1}</kbd>`;
 const h=`<div class="bmf">${BM_FAM.map((f,i)=>`<button data-f="${i}" class="${i===bm.fam?'on'+(bm.lock?' lk':''):''}" style="--c:${f.c}">${num(bm.step===0,i)}<b></b><span>${f.n}</span></button>`).join('')}</div>
<div class="bmr" style="--c:${F.c}">${G.length>1?`<div class="bms" role="tablist">${G.map((s,i)=>`<button role="tab" aria-selected="${i===g}" data-s="${i}" class="${i===g?'on':''}">${num(bm.step===1,i)}${s[0]}</button>`).join('')}</div>`:''}<div class="bmg">${K.map((k,i)=>{const lock=!FR[k]&&(MOD[k].tier||1)>tier;return `<button data-k="${k}" class="${k===cur?'on':''}${lock?' lock':''}">${num(bm.step===2,i)}${bmIc(k)}<span class="n">${bmN(k)}</span><span class="c">${lock?'Tier '+MOD[k].tier:bmCostH(k)}</span></button>`}).join('')}</div>
<div class="bmd"><b>${bmN(show)}</b>${!FR[show]&&D.pow?` · ${ic('pow')}${D.pow} MW`:''} · ${D.d}</div></div><button class="bmx" data-x title="Close" aria-label="Close">×</button>`;if(h!==bm.h){bm.h=h;bmEl.innerHTML=h}}
function bmOpen(){if(!started||over)return;bm.open=true;bm.lock=false;bm.step=0;bm.hov=null;bm.h='';bm.fam=Math.max(0,bmFamOf(bmCur()));bm.sub[bm.fam]=Math.max(0,bmSubs(BM_FAM[bm.fam]).findIndex(s=>s[1].includes(bmCur())));bm.relock=locked;actUp();if(locked)try{document.exitPointerLock()}catch(e){}bmEl.style.display='flex';document.body.classList.add('bmo');bmFit()}
// the menu sits on the bottom edge, so a branch with more pieces made it taller and slid the branch list under the pointer onto the next branch, which flickered back and forth: size it once for the tallest group of any branch
function bmFit(){const f0=bm.fam,s0=bm.sub;let mx=0;bmEl.style.minHeight='';for(let i=0;i<BM_FAM.length;i++)for(let j=0;j<bmSubs(BM_FAM[i]).length;j++){bm.fam=i;bm.sub={[i]:j};bmDraw();mx=Math.max(mx,bmEl.offsetHeight)}bm.fam=f0;bm.sub=s0;bmDraw();bmEl.style.minHeight=mx+'px'}
addEventListener('resize',()=>{if(bm.open)bmFit()});
function bmClose(){if(!bm.open)return;bm.open=false;bmEl.style.display='none';document.body.classList.remove('bmo');if(bm.relock&&!locked&&!lockFail)try{const r=gc.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function bmToggle(){bm.open?bmClose():bmOpen()}
function bmPick(k){if(FR[k]){frShape=k;setTool(k)}else{if((MOD[k].tier||1)>tier){toast('Locked — reach tier '+MOD[k].tier,1);return}if(modK!==k){modK=k;modRot=0}setTool('module')}bmClose()}
// E: next unlocked module of the same family
function bmNext(){const l=BM_FAM[bmFamOf(modK)].k.filter(k=>(MOD[k].tier||1)<=tier);modK=l[(l.indexOf(modK)+1)%l.length]||modK;modRot=0;setTool('module')}
// keys while playing; returns true if the menu used the key
function bmKey(k){if(!bm.open){if(k==='b'){bmOpen();return true}return false}
 if(k==='escape'||k==='b'){bmClose();return true}if(k==='backspace'||k==='0'){bm.step=bm.step===2&&bmSubs(BM_FAM[bm.fam]).length>1?1:0;if(!bm.step)bm.lock=false;bmDraw();return true}
 if(/^[1-9]$/.test(k)){const i=+k-1;if(bm.step===0){if(BM_FAM[i]){bmFam(i);if(BM_FAM[i].k.length===1)bmPick(BM_FAM[i].k[0]);else{bm.lock=true;bmDraw()}}}else if(bm.step===1){if(bmSubs(BM_FAM[bm.fam])[i]){bm.sub[bm.fam]=i;bm.hov=null;bm.step=2;bmDraw()}}else{const m=bmList()[i];if(m)bmPick(m)}return true}
 if(/^[qfxe]$/.test(k))bmClose();return false}
bmEl.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const f=e.target.closest('[data-f]'),k=e.target.closest('[data-k]');if(f&&!bm.lock&&+f.dataset.f!==bm.fam){bmFam(+f.dataset.f);bmDraw()}else if(k&&bm.hov!==k.dataset.k){bm.hov=k.dataset.k;const D=bm.hov;bmDetail(D)}});
// hovering only swaps the text line, so the button under the pointer is not rebuilt mid-click
function bmDetail(k){const D=FR[k]?DEF[k]:MOD[k],e=bmEl.querySelector('.bmd');if(e)e.innerHTML=`<b>${bmN(k)}</b>${!FR[k]&&D.pow?` · ${ic('pow')}${D.pow} MW`:''} · ${D.d}`}
bmEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if('x'in b.dataset)bmClose();else if(b.dataset.f){bmFam(+b.dataset.f);bm.lock=true;bmDraw()}else if(b.dataset.s){bm.sub[bm.fam]=+b.dataset.s;bm.step=2;bm.lock=true;bm.hov=null;bmDraw()}else bmPick(b.dataset.k)});
// a click on the world, or choosing any other tool, closes it
gc.addEventListener('pointerdown',()=>{if(bm.open){bm.relock=false;bmClose()}},true);
const _bmSetTool=setTool;setTool=function(t){_bmSetTool(t);if(bm.open&&t!=='module'&&!FR[t])bmClose();modBtn._k=modK};
const bmImg=new Image();bmImg.src='tx/icons.webp';
const _bmNew=newGame;newGame=function(){bmClose();_bmNew()};
{const d=modBtn.querySelectorAll('div')[0];if(d)d.textContent='Build'}
