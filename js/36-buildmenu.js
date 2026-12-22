// ---------- build menu: pick a family, then a module (v1.23; steady height v1.31) ----------
// Opens with the Module button, 3 or B. Two steps, by mouse, touch or number keys: branch on the left, its pieces on the right.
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
const BM_ICON=FRS.concat(MODS.slice()),BM_COLS=8; // order of tx/icons.webp, made by dev/icons.mjs
const bmFamOf=k=>BM_FAM.findIndex(f=>f.k.includes(k));
let bm={open:false,lock:false,fam:1,step:0,hov:null,relock:false};
const bmEl=(()=>{const e=document.createElement('div');e.id='bm';e.setAttribute('role','dialog');e.setAttribute('aria-label','Build menu');document.body.appendChild(e);return e})();
const bmIc=k=>{const i=BM_ICON.indexOf(k);return `<i class="bmi" style="background-position:${(i%BM_COLS)*100/(BM_COLS-1)}% ${(i/BM_COLS|0)*100/Math.max(1,Math.ceil(BM_ICON.length/BM_COLS)-1)}%"></i>`};
const bmN=k=>FR[k]?DEF[k].n.replace('Frame ',''):MOD[k].n,bmCost=k=>FR[k]?DEF[k].cost:MOD[k].cost,bmCur=()=>FR[tool]?tool:modK;
const bmCostH=k=>Object.entries(bmCost(k)).map(([i,v])=>`<span class="cst${(pack[i]||0)+(inv[i]||0)>=v?'':' no'}">${v}${ic(i)}</span>`).join('');
function bmDraw(){const F=BM_FAM[bm.fam],cur=bmCur(),show=bm.hov||(F.k.includes(cur)?cur:F.k[0]),D=FR[show]?DEF[show]:MOD[show],num=(on,i)=>isTouch()?'':`<kbd${on?' class="on"':''}>${i+1}</kbd>`;
 const h=`<div class="bmf">${BM_FAM.map((f,i)=>`<button data-f="${i}" class="${i===bm.fam?'on'+(bm.lock?' lk':''):''}" style="--c:${f.c}">${num(bm.step===0,i)}<b></b><span>${f.n}</span></button>`).join('')}</div>
<div class="bmr" style="--c:${F.c}"><div class="bmg">${F.k.map((k,i)=>{const lock=!FR[k]&&(MOD[k].tier||1)>tier;return `<button data-k="${k}" class="${k===cur?'on':''}${lock?' lock':''}">${num(bm.step===1,i)}${bmIc(k)}<span class="n">${bmN(k)}</span><span class="c">${lock?'Tier '+MOD[k].tier:bmCostH(k)}</span></button>`}).join('')}</div>
<div class="bmd"><b>${bmN(show)}</b>${!FR[show]&&D.pow?` · ${ic('pow')}${D.pow} MW`:''} · ${D.d}</div></div><button class="bmx" data-x title="Close" aria-label="Close">×</button>`;if(h!==bm.h){bm.h=h;bmEl.innerHTML=h}}
function bmOpen(){if(!started||over)return;bm.open=true;bm.lock=false;bm.step=0;bm.hov=null;bm.h='';bm.fam=Math.max(0,bmFamOf(bmCur()));bm.relock=locked;actUp();if(locked)try{document.exitPointerLock()}catch(e){}bmEl.style.display='flex';document.body.classList.add('bmo');bmFit()}
// the menu sits on the bottom edge, so a branch with more pieces made it taller and slid the branch list under the pointer onto the next branch, which flickered back and forth: size it once for the tallest branch
function bmFit(){const f0=bm.fam;let mx=0;bmEl.style.minHeight='';for(let i=0;i<BM_FAM.length;i++){bm.fam=i;bmDraw();mx=Math.max(mx,bmEl.offsetHeight)}bm.fam=f0;bmDraw();bmEl.style.minHeight=mx+'px'}
addEventListener('resize',()=>{if(bm.open)bmFit()});
function bmClose(){if(!bm.open)return;bm.open=false;bmEl.style.display='none';document.body.classList.remove('bmo');if(bm.relock&&!locked&&!lockFail)try{const r=gc.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function bmToggle(){bm.open?bmClose():bmOpen()}
function bmPick(k){if(FR[k]){frShape=k;setTool(k)}else{if((MOD[k].tier||1)>tier){toast('Locked — reach tier '+MOD[k].tier,1);return}if(modK!==k){modK=k;modRot=0}setTool('module')}bmClose()}
// E: next unlocked module of the same family
function bmNext(){const l=BM_FAM[bmFamOf(modK)].k.filter(k=>(MOD[k].tier||1)<=tier);modK=l[(l.indexOf(modK)+1)%l.length]||modK;modRot=0;setTool('module')}
// keys while playing; returns true if the menu used the key
function bmKey(k){if(!bm.open){if(k==='b'){bmOpen();return true}return false}
 if(k==='escape'||k==='b'){bmClose();return true}if(k==='backspace'||k==='0'){bm.step=0;bm.lock=false;bmDraw();return true}
 if(/^[1-9]$/.test(k)){const i=+k-1;if(bm.step===0){if(BM_FAM[i]){bm.fam=i;bm.hov=null;if(BM_FAM[i].k.length===1)bmPick(BM_FAM[i].k[0]);else{bm.step=1;bm.lock=true;bmDraw()}}}else{const m=BM_FAM[bm.fam].k[i];if(m)bmPick(m)}return true}
 if(/^[qfxe]$/.test(k))bmClose();return false}
bmEl.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const f=e.target.closest('[data-f]'),k=e.target.closest('[data-k]');if(f&&!bm.lock&&+f.dataset.f!==bm.fam){bm.fam=+f.dataset.f;bm.hov=null;bm.step=1;bmDraw()}else if(k&&bm.hov!==k.dataset.k){bm.hov=k.dataset.k;const D=bm.hov;bmDetail(D)}});
// hovering only swaps the text line, so the button under the pointer is not rebuilt mid-click
function bmDetail(k){const D=FR[k]?DEF[k]:MOD[k],e=bmEl.querySelector('.bmd');if(e)e.innerHTML=`<b>${bmN(k)}</b>${!FR[k]&&D.pow?` · ${ic('pow')}${D.pow} MW`:''} · ${D.d}`}
bmEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if('x'in b.dataset)bmClose();else if(b.dataset.f){bm.fam=+b.dataset.f;bm.step=1;bm.lock=true;bm.hov=null;bmDraw()}else bmPick(b.dataset.k)});
// a click on the world, or choosing any other tool, closes it
gc.addEventListener('pointerdown',()=>{if(bm.open){bm.relock=false;bmClose()}},true);
const _bmSetTool=setTool;setTool=function(t){_bmSetTool(t);if(bm.open&&t!=='module'&&!FR[t])bmClose();const i=modBtn.querySelector('canvas');if(modBtn._k!==modK&&bmImg.complete&&bmImg.naturalWidth){modBtn._k=modK;const n=BM_ICON.indexOf(modK),w=bmImg.naturalWidth/BM_COLS,c=i.getContext('2d');c.clearRect(0,0,56,56);c.drawImage(bmImg,(n%BM_COLS)*w,(n/BM_COLS|0)*w,w,w,0,0,56,56)}};
const bmImg=new Image();bmImg.src='tx/icons.webp';
const _bmNew=newGame;newGame=function(){bmClose();_bmNew()};
{const d=modBtn.querySelectorAll('div')[0];if(d)d.textContent='Build'}
