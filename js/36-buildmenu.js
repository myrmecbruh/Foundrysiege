// ---------- build menu: pick a family, then a piece (v1.23; all of a family in one list with its text and price beside it v3.12) ----------
// Opens with the Build button, 3 or B. Families on the left, all pieces of the family in the middle under the headings of BM_SUB, what the chosen piece does on the right.
// By touch a tap only shows a piece, Place (or a second tap) takes it. With a mouse pointing shows it and a click takes it. Number keys: family, heading, piece.
// Pointing at a branch previews it; clicking it (or its number) locks it, so the pointer can cross the others. Click another branch to switch (v1.71).
const BM_FAM=[
 {n:'Frames',c:'#9aa8ba',fr:1,k:FRS},
 {n:'Power',c:'#fdd343',k:['relay','battery','gencore']},
 {n:'Logistics',c:'#538200',k:['in','out','store','speed']},
 {n:'Environment',c:'#2d8fc6',k:['fan','filter','beacon']},
 {n:'Research',c:'#611ba7',k:['dish']},
 {n:'Defence',c:'#930027',k:['gun','arc','armor','repair']},
 {n:'Production',c:'#fd8706',k:['drill','furnace','press','drawer','arm']},
 {n:'Control',c:'#eef0f2',k:['sw']}];
for(const k of MODS)if(!BM_FAM.some(f=>f.k.includes(k)))BM_FAM[7].k.push(k); // a module added later still shows up
// groups inside a family, [name, modules]. A family without an entry shows all its modules at once. A module that no group names lands in a last group, More, so it can always be built.
const BM_SUB={
 Power:[['Grid',['relay','battery']],['Generators',['gencore','turb']],['Power cells',['charg','sock']]],
 Logistics:[['Ports',['in','out','pport','lift']],['Storage',['store','fill','drain']],['Transport',['speed','bay']]],
 Environment:[['Cooling',['fan','jacket','cond']],['Water and air',['pump','sep','filter','beacon']]],
 Defence:[['Turrets',['gun','flame','arc']],['Protection',['armor','harm','repair']]],
 Production:[['Raw materials',['drill','bed']],['Heat',['furnace','burn']],['Workshop',['press','drawer','arm']]]};
function bmSubs(F){const D=BM_SUB[F.n];if(!D)return[['',F.k]];const o=D.map(([n,k])=>[n,k.filter(m=>F.k.includes(m))]).filter(g=>g[1].length),r=F.k.filter(k=>!D.some(g=>g[1].includes(k)));if(r.length)o.push(['More',r]);return o}
const BM_ICON=FRS.concat('power',MODS.slice())/* the first cell held the power hookup, gone since v3.21 */,BM_COLS=8; // order of tx/icons.webp, made by dev/icons.mjs
// the building pieces, from js/99-structures.js; 'wall' is the plain one
const BM_ST={stfloor:0,stwall:1,stwall2:2,stwall3:3,stramp:4,stroof:5},bmPart=k=>MOD[k]||DEF[k],bmTool=k=>FR[k]||k==='wall'||k in BM_ST;
BM_FAM.push({n:'Structures',c:'#b08a63',k:[...Object.keys(BM_ST),'wall']});
const bmFamOf=k=>BM_FAM.findIndex(f=>f.k.includes(k));
// step: what the number keys pick next: 0 a family, 1 a group, 2 a piece. sub: the group last looked at in each family
let bm={open:false,lock:false,fam:1,sub:{},step:0,hov:null,relock:false};
const bmEl=(()=>{const e=document.createElement('div');e.id='bm';e.setAttribute('role','dialog');e.setAttribute('aria-label','Build menu');document.body.appendChild(e);return e})();
const bmIc=k=>{if(k in BM_ST)return`<i class="bmi" style="background-image:url(tx/structure_icons.webp);background-size:600% auto;background-position:${BM_ST[k]*20}% 0"></i>`;if(k==='wall')return`<i class="bmi" style="background-image:url(tx/tools.webp);background-position:${200/7}% 100%"></i>`;const i=BM_ICON.indexOf(k);return `<i class="bmi" style="background-position:${(i%BM_COLS)*100/(BM_COLS-1)}% ${(i/BM_COLS|0)*100/Math.max(1,Math.ceil(BM_ICON.length/BM_COLS)-1)}%"></i>`};
const bmN=k=>FR[k]?DEF[k].n.replace('Frame ',''):bmPart(k).n,bmCost=k=>bmPart(k).cost,bmCur=()=>bmTool(tool)?tool:modK;
const bmLock=k=>MOD[k]?modLock(k):(DEF[k].tier||1)>tier?{s:'Tier '+DEF[k].tier,t:'Locked: reach tier '+DEF[k].tier}:null;
const bmCostH=k=>Object.entries(bmCost(k)).map(([i,v])=>`<span class="cst${(pack[i]||0)+(inv[i]||0)>=v?'':' no'}">${v}${ic(i)}</span>`).join('');
const bmSub=()=>Math.min(bm.sub[bm.fam]||0,bmSubs(BM_FAM[bm.fam]).length-1),bmList=()=>bmSubs(BM_FAM[bm.fam])[bmSub()][1];
// go into family i: on to its groups, or straight to its pieces when it has none
function bmFam(i){bm.fam=i;bm.hov=null;bm.step=bmSubs(BM_FAM[i]).length>1?1:2}
const bmShow=()=>{const K=BM_FAM[bm.fam].k,c=bmCur();return K.includes(bm.pick)?bm.pick:K.includes(c)?c:bmList()[0]};
function bmDraw(){const F=BM_FAM[bm.fam],G=bmSubs(F),g=bmSub(),show=bmShow(),num=(on,i)=>isTouch()?'':`<kbd${on?' class="on"':''}>${i+1}</kbd>`;
 const h=`<div class="bmf">${BM_FAM.map((f,i)=>`<button data-f="${i}" class="${i===bm.fam?'on'+(bm.lock?' lk':''):''}" style="--c:${f.c}">${num(bm.step===0,i)}<b></b><span>${f.n}</span></button>`).join('')}</div>
<div class="bmr" style="--c:${F.c}">${G.map(([n,K],j)=>(n?`<h5>${bm.step===1?num(1,j):''}${n}</h5>`:'')+`<div class="bmg">${K.map((k,i)=>`<button data-k="${k}" class="${k===show?'on':''}${bmLock(k)?' lock':''}">${bm.step===2&&j===g&&i<9?num(1,i):''}${bmIc(k)}<span class="n">${bmN(k)}</span>${bmLock(k)?`<small>${bmLock(k).s}</small>`:''}</button>`).join('')}</div>`).join('')}</div>
<div class="bmd"></div>`;if(h!==bm.h){const o=bmEl.querySelector('.bmr'),y=o&&bm.at===bm.fam?o.scrollTop:0;bm.h=h;bm.at=bm.fam;bm.d='';bmEl.innerHTML=h;bmEl.querySelector('.bmr').scrollTop=y}bmDetail()}
// how big a module is, by its slots; the sizes are those of the places on drones' backs (BKS, 99-backs.js)
const bmSize=k=>{const n=MOD[k].v.length;return(n<=1?'Small':n<=4?'Medium':n<=8?'Large':'Extra large')+' · '+n+(n>1?' blocks':' block')};
// the side with the text: redrawn alone, so the button under the pointer is not rebuilt mid-click
function bmDetail(){const k=bmShow(),D=bmPart(k),lk=bmLock(k),e=bmEl.querySelector('.bmd');if(!e)return;for(const b of bmEl.querySelectorAll('[data-k]'))b.classList.toggle('on',b.dataset.k===k);
 const h=`<div class="bmt">${bmIc(k)}<button class="bmx" data-x title="Close" aria-label="Close">✕</button></div><b>${FR[k]?DEF[k].n:bmN(k)}</b><div class="bmc">${bmCostH(k)}${MOD[k]&&D.pow?`<span>${ic('pow')}${D.pow} MW</span>`:''}</div>${MOD[k]?`<div class="bmc"><span>${bmSize(k)}</span></div>`:''}<p>${D.d}</p>${lk?`<div class="bml">${lk.t.replace(/^Locked[ .:—]*/,'').replace(/^./,c=>c.toUpperCase())}</div>`:'<button data-go>Place</button>'}`;
 if(h!==bm.d){bm.d=h;e.innerHTML=h}}
function bmOpen(){if(!started||over)return;bm.open=true;bm.lock=false;bm.step=0;bm.hov=null;bm.h='';bm.fam=Math.max(0,bmFamOf(bmCur()));bm.pick=null;bm.sub[bm.fam]=Math.max(0,bmSubs(BM_FAM[bm.fam]).findIndex(s=>s[1].includes(bmCur())));bm.relock=locked;actUp();if(locked)try{document.exitPointerLock()}catch(e){}bmEl.style.display='flex';document.body.classList.add('bmo');bm.at=-1;bmDraw();const o=bmEl.querySelector('[data-k].on');if(o)o.scrollIntoView({block:'nearest'})}
// prices follow the stock while it is open
setInterval(()=>{if(bm.open)bmDetail()},500);

function bmClose(){if(!bm.open)return;bm.open=false;bmEl.style.display='none';document.body.classList.remove('bmo');if(bm.relock&&!locked&&!lockFail)try{const r=gc.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function bmToggle(){bm.open?bmClose():bmOpen()}
function bmPick(k){const lk=bmLock(k);if(lk){toast(lk.t,1);return}if(bmTool(k)){if(FR[k])frShape=k;setTool(k)}else{if(modK!==k){modK=k;modRot=0}setTool('module')}bmClose()}
// E: next unlocked module of the same family
function bmNext(){const l=BM_FAM[bmFamOf(modK)].k.filter(k=>!modLock(k));modK=l[(l.indexOf(modK)+1)%l.length]||modK;modRot=0;setTool('module')}
// keys while playing; returns true if the menu used the key
function bmKey(k){if(!bm.open){if(k==='b'){bmOpen();return true}return false}
 if(k==='escape'||k==='b'){bmClose();return true}if(k==='backspace'||k==='0'){bm.step=bm.step===2&&bmSubs(BM_FAM[bm.fam]).length>1?1:0;if(!bm.step)bm.lock=false;bmDraw();return true}
 if(/^[1-9]$/.test(k)){const i=+k-1;if(bm.step===0){if(BM_FAM[i]){bmFam(i);if(BM_FAM[i].k.length===1)bmPick(BM_FAM[i].k[0]);else{bm.lock=true;bmDraw()}}}else if(bm.step===1){if(bmSubs(BM_FAM[bm.fam])[i]){bm.sub[bm.fam]=i;bm.hov=null;bm.step=2;bmDraw()}}else{const m=bmList()[i];if(m)bmPick(m)}return true}
 if(/^[qfxe]$/.test(k))bmClose();return false}
bmEl.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const f=e.target.closest('[data-f]'),k=e.target.closest('[data-k]');if(f&&!bm.lock&&+f.dataset.f!==bm.fam){bmFam(+f.dataset.f);bmDraw()}else if(k&&bm.hov!==k.dataset.k){bm.hov=bm.pick=k.dataset.k;bmDetail()}});
bmEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if('x'in b.dataset)bmClose();else if('go'in b.dataset)bmPick(bmShow());else if(b.dataset.f){bmFam(+b.dataset.f);bm.lock=true;bmDraw()}else if(e.detail&&bmTouch&&b.dataset.k!==bm.pick){bm.pick=b.dataset.k;bm.lock=true;bmDetail()}else bmPick(b.dataset.k)});
let bmTouch=false;bmEl.addEventListener('pointerdown',e=>{bmTouch=e.pointerType!=='mouse'},true);
// a click on the world, or choosing any other tool, closes it
gc.addEventListener('pointerdown',()=>{if(bm.open){bm.relock=false;bmClose()}},true);
const _bmSetTool=setTool;setTool=function(t){_bmSetTool(t);if(bm.open&&t!=='module'&&!FR[t])bmClose()};
const bmImg=new Image();bmImg.src='tx/icons.webp';
const _bmNew=newGame;newGame=function(){bmClose();_bmNew()};
{modBtn.querySelector('div').textContent='Build'}
