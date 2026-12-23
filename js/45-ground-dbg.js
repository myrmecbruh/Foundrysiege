// ---------- Ground tab in the debug panel: live controls for the procedural ground (07-gl.js gnd(), splat map in 06-ground2d.js) ----------
const GRDL=[['Ground'],['solo','Show one layer (0 = blend all)','',0,6,1],['cell','Crack / cell size','m',.3,4,.05],['bump','Normal / bump depth','%',0,300,1],['spec','Specular strength','%',0,400,1],['gloss','Glossiness','%',10,400,1],['patch','Patch size','m',0,120,1],['soft','Blend softness','cm',0,150,1],
 ['Where layers go'],['rock','Rocks → obsidian scree','%',0,100,1],['flora','Flora → lichen + mycelium','%',0,100,1],['ore','Ore → salt crust','%',0,100,1],['min','Mineral ground round ore','%',0,150,1],['minM','Mineral ground reach','m',2,8,.5],['rub','Loose pieces round ore and rocks','%',0,200,5],['heap','Soil banked up at feet','%',0,250,5],['feet','Blend feet into the ground','%',0,100,5],['floraM','Flora patch reach past plants','m',-2,6,.1],['oreM','Ore patch radius','m',2,20,.5],['myc','Mycelium share in flora','%',0,100,1],['nod','Nodules in open ground','%',0,100,1],
 ['Colour'],['bright','Brightness','%',30,200,1],['sat','Saturation','%',0,200,1],['warm','Green (−100) ↔ brown (+100)','',-100,100,1],['tint','Old map stains','%',0,100,1]];
const GRD_SPLAT=['floraM','oreM','minM'],GRD_NAMES=['','salt crust','obsidian scree','lichen','mycelium','nodules','ash ripples'];
function grdSave(){try{localStorage.setItem('fs-ground2',JSON.stringify(GRD))}catch(e){}}
function grdFmt(r,v){return r[0]==='solo'?(v?v+' '+GRD_NAMES[v]:'blend'):v.toFixed(r[5]<.1?2:r[5]<1?1:0)+(r[2]?' '+r[2]:'')}
function grdUI(){const el=$('tabGd');if(!el)return;
 el.innerHTML=`<label class="ck">Procedural ground<input type="checkbox" data-gd="on" ${GSTYLE?'checked':''}></label>`+GRDL.map(r=>r.length===1?`<div class="lbl">${r[0]}</div>`:`<label>${r[1]}<span id="gdv_${r[0]}">${grdFmt(r,+GRD[r[0]])}</span><input type="range" min="${r[3]}" max="${r[4]}" step="${r[5]}" value="${GRD[r[0]]}" data-gd="${r[0]}"></label>`).join('')
  +`<div class="row"><button id="gdReset">Reset ground</button></div><div class="row"><button id="gdCopy">Copy settings</button></div>`;
 $('gdCopy').onclick=()=>{const t=JSON.stringify(GRD);try{navigator.clipboard.writeText(t).then(()=>toast('Ground settings copied'),()=>toast(t))}catch(e){toast(t)}};
 $('gdReset').onclick=()=>{GRD=Object.assign({},GRDDEF);GSTYLE=1;gBase=null;groundDirty=true;grdSave();grdUI()}}
$('tabGd').addEventListener('input',e=>{const k=e.target.dataset.gd;if(!k)return;
 if(k==='on'){GSTYLE=GRD.on=e.target.checked?1:0;gBase=null;groundDirty=true}
 else{const r=GRDL.find(r=>r[0]===k),v=+e.target.value;GRD[k]=v;if(GRD_SPLAT.includes(k))groundDirty=true;const sp=$('gdv_'+k);if(sp)sp.textContent=grdFmt(r,v)}grdSave()});
document.querySelector('#dbg .tabs').addEventListener('click',e=>{const t=e.target.dataset&&e.target.dataset.t;if(!t)return;$('tabGd').style.display=t==='gd'?'':'none';if(t==='gd')grdUI()});
// type over any debug slider's value: click the number, type, Enter (values outside the slider's range widen it)
(()=>{const dbg=$('dbg');const rangeOf=sp=>{const l=sp.closest('label');return l&&l.querySelector('input[type=range]')};
 const prep=()=>{for(const sp of dbg.querySelectorAll('label span')){if(sp.isContentEditable||!rangeOf(sp))continue;sp.contentEditable='true';sp.spellcheck=false;sp.inputMode='decimal';sp.title='Click to type a value'}};
 new MutationObserver(prep).observe(dbg,{childList:true,subtree:true});prep();
 const commit=sp=>{const r=rangeOf(sp);if(!r)return;const v=parseFloat(sp.textContent.replace(',','.').replace('−','-'));if(!isFinite(v)){r.dispatchEvent(new Event('input',{bubbles:true}));return}
  if(v<+r.min)r.min=v;if(v>+r.max)r.max=v;r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}));const k=r.dataset.gd||r.dataset.g||r.dataset.k||r.dataset.v;sp.textContent=sp.textContent.trim()};
 dbg.addEventListener('keydown',e=>{const sp=e.target;if(!sp.isContentEditable)return;e.stopPropagation();if(e.key==='Enter'){e.preventDefault();sp.blur()}if(e.key==='Escape'){e.preventDefault();sp.blur()}},true);
 dbg.addEventListener('keyup',e=>{if(e.target.isContentEditable)e.stopPropagation()},true);
 dbg.addEventListener('focusin',e=>{const sp=e.target;if(!sp.isContentEditable)return;const r=rangeOf(sp);sp.textContent=r?r.value:sp.textContent;const s=getSelection(),rg=document.createRange();rg.selectNodeContents(sp);s.removeAllRanges();s.addRange(rg)});
 for(const ev of['pointerdown','mousedown','touchstart'])dbg.addEventListener(ev,e=>{if(e.target.isContentEditable)e.stopPropagation()},true);
 dbg.addEventListener('click',e=>{const sp=e.target;if(!sp.isContentEditable)return;e.preventDefault();if(document.activeElement!==sp)sp.focus()}); // stop the label handing the click to its slider
 dbg.addEventListener('focusout',e=>{if(e.target.isContentEditable)commit(e.target)});
 dbg.addEventListener('input',e=>{if(e.target.isContentEditable)e.stopPropagation()},true)})();
