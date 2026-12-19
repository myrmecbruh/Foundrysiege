// ---------- Ground tab in the debug panel: live controls for the procedural ground (07-gl.js gnd(), splat map in 06-ground2d.js) ----------
const GRDL=[['Ground'],['solo','Show one layer (0 = blend all)','',0,6,1],['scale','Detail scale','x',.3,3,.05],['bump','Bump strength','x',0,3,.05],['patch','Patch size','x',.3,4,.05],['sharp','Blend softness','',.05,1.5,.01],
 ['Where layers go'],['rock','Rocks → obsidian scree','x',0,2,.05],['flora','Flora → lichen + mycelium','x',0,2,.05],['ore','Ore → salt crust','x',0,2,.05],['floraR','Flora patch radius','x',.3,3,.05],['oreR','Ore patch radius','x',.3,3,.05],['myc','Mycelium share in flora','',0,1,.01],['nod','Nodule share in open ground','',0,.5,.01],
 ['Colour'],['bright','Brightness','x',.3,2,.01],['sat','Saturation','x',0,2,.01],['warm','Green ↔ brown','',-1,1,.01],['tint','Old map stains','',0,1,.01]];
const GRD_SPLAT=['floraR','oreR'],GRD_NAMES=['','salt crust','obsidian scree','lichen','mycelium','nodules','ash ripples'];
function grdSave(){try{localStorage.setItem('fs-ground',JSON.stringify(GRD))}catch(e){}}
function grdFmt(r,v){return r[0]==='solo'?(v?v+' '+GRD_NAMES[v]:'blend'):v.toFixed(r[5]<.05?2:r[5]<1?2:0)+(r[2]?' '+r[2]:'')}
function grdUI(){const el=$('tabGd');if(!el)return;
 el.innerHTML=`<label class="ck">Procedural ground<input type="checkbox" data-gd="on" ${GSTYLE?'checked':''}></label>`+GRDL.map(r=>r.length===1?`<div class="lbl">${r[0]}</div>`:`<label>${r[1]}<span id="gdv_${r[0]}">${grdFmt(r,+GRD[r[0]])}</span><input type="range" min="${r[3]}" max="${r[4]}" step="${r[5]}" value="${GRD[r[0]]}" data-gd="${r[0]}"></label>`).join('')
  +`<div class="row"><button id="gdReset">Reset ground</button></div><div class="row"><button id="gdCopy">Copy settings</button></div>`;
 $('gdCopy').onclick=()=>{const t=JSON.stringify(GRD);try{navigator.clipboard.writeText(t).then(()=>toast('Ground settings copied'),()=>toast(t))}catch(e){toast(t)}};
 $('gdReset').onclick=()=>{GRD=Object.assign({},GRDDEF);GSTYLE=1;gBase=null;groundDirty=true;grdSave();grdUI()}}
$('tabGd').addEventListener('input',e=>{const k=e.target.dataset.gd;if(!k)return;
 if(k==='on'){GSTYLE=GRD.on=e.target.checked?1:0;gBase=null;groundDirty=true}
 else{const r=GRDL.find(r=>r[0]===k),v=+e.target.value;GRD[k]=v;if(GRD_SPLAT.includes(k))groundDirty=true;const sp=$('gdv_'+k);if(sp)sp.textContent=grdFmt(r,v)}grdSave()});
document.querySelector('#dbg .tabs').addEventListener('click',e=>{const t=e.target.dataset&&e.target.dataset.t;if(!t)return;$('tabGd').style.display=t==='gd'?'':'none';if(t==='gd')grdUI()});
