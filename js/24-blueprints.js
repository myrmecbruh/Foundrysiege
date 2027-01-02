// ---------- blueprints: save any frame's layout as your own preset, place copies ----------
// Stored in localStorage 'fs-bp' (new key): [{id,name,fr,m:[[k,[[u,v,z]..],cd|null]],set:{...}}]. Each becomes PRESET/DEF 'bp<id>'.
const BP_MAX=16,BP_SET=['fin','fout','pr','ar','fu','sw','pri','bc'];
let BPS=[],bpCur=null;
const bpKey=id=>'bp'+id;
function bpRegister(bp){const t=bpKey(bp.id),fr=bp.fr;PRESET[t]={fr,m:bp.m,bp:1,set:bp.set};
 const c=Object.assign({},DEF[fr].cost);for(const[k]of bp.m)for(const i in MOD[k].cost)c[i]=(c[i]||0)+MOD[k].cost[i];
 DEF[t]={n:bp.name,cost:c,hp:DEF[fr].hp,d:`Blueprint: ${DEF[fr].n} with `+bp.m.map(m=>MOD[m[0]].n.toLowerCase()).join(', ')+'. Place it, then weld the frame and each module.'};
 FP[t]=FP[fr];BH[t]=BH[fr];BIG[t]=1}
function bpUnregister(id){const t=bpKey(id);delete PRESET[t];delete DEF[t];delete FP[t];delete BH[t];delete BIG[t]}
function bpSave(){try{localStorage.setItem('fs-bp',JSON.stringify(BPS))}catch(e){}}
function bpLoad(){let a=[];try{a=JSON.parse(localStorage.getItem('fs-bp')||'[]')}catch(e){}
 for(const b of Array.isArray(a)?a:[])if(b&&Array.isArray(b.m))b.m=b.m.filter(m=>m&&m[0]!=='power'); // power hookups, gone since v3.21
 BPS=(Array.isArray(a)?a:[]).filter(b=>b&&FR[b.fr]&&Array.isArray(b.m)&&b.m.length&&b.m.every(m=>MOD[m[0]]&&Array.isArray(m[1])));for(const b of BPS)bpRegister(b);bpCur=BPS.length?BPS[0].id:null}
// blueprints saved before a module changed shape (e.g. the assembler's old block-and-column arm) get that module refitted in its new shape,
// as close to where it was as the frame allows, so every module can show its Blender model (v1.65). Returns true if anything changed.
// runs once every script has loaded, because module shapes are finalised in later files
addEventListener('load',()=>{let up=0;for(const b of BPS)if(bpUpgrade(b)){up++;bpRegister(b)}if(up)bpSave()});
function bpUpgrade(bp){const key=v=>JSON.stringify(MODNORM(v)),stale=([k,cv])=>!MOD[k].or.some(o=>key(o)===key(cv));if(!bp.m.some(stale))return false;
 const b=mk(bp.fr,0,0,0);frameInit(b,bpKey(bp.id));const[nx,ny,nz]=fdim(b);
 for(const m of b.mods.slice()){if(!stale([m.k,m.vx]))continue;b.mods=b.mods.filter(x=>x!==m);const was=new Set(m.vx.map(v=>v.join()));let best=null,bs=-1;
  for(const o of MOD[m.k].or)for(let x=0;x<nx;x++)for(let y=0;y<ny;y++)for(let z=0;z<nz;z++){const vx=o.map(v=>[v[0]+x,v[1]+y,v[2]+z]);let faces=[-1];if(MOD[m.k].rule==='port')faces=portFaces(b,vx[0]);if(m.k==='fan')faces=[fanFace(b,vx)];
   for(const f of faces){if(modFit(b,m.k,vx,f))continue;const sc=vx.filter(v=>was.has(v.join())).length*10-z;if(sc>bs){bs=sc;best={vx,f}}}}
  if(best){m.vx=best.vx;m.face=best.f;b.mods.push(m);frameCalc(b)}}
 const d=bpFromFrame(b);if(!d)return false;bp.m=d.m;return true}
// world-aligned slot → canonical (u across, v toward the front, z up), by inverting canon()
function bpCanon(b){const[nx,ny,nz]=fdim(b),L=Math.max(nx,ny),map=new Map();for(let u=0;u<2;u++)for(let v=0;v<L;v++)for(let z=0;z<nz;z++){const w=canon(b,u,v,z);if(w[0]>=0&&w[1]>=0&&w[0]<nx&&w[1]<ny)map.set(w.join(),[u,v,z])}return map}
function bpFromFrame(b){const map=bpCanon(b),dirs=['front','back','right','left'],m=[];
 for(const md of b.mods){const cv=md.vx.map(v=>map.get(v.join()));if(cv.some(x=>!x))return null;const cd=md.face>=0&&md.face<4&&MOD[md.k].rule==='port'?dirs.find(d=>cdir(b,d)===md.face):null;m.push([md.k,cv,cd||null,...(MKK[md.k]?[mMk(b,md)]:md.mk===null?[null]:[])])}
 const set={};for(const k of BP_SET)if(b[k]!==undefined)set[k]=b[k];return{fr:b.t,m,set}}
// a name from what the frame does, e.g. "Ammo assembler", "Smelter", "Armoured gun turret"; numbered if it is taken (skip = the blueprint being renamed)
function bpSuggest(d,skip){const n={},s={...d.set};for(const[k,,,mk]of d.m)if(MKK[k]&&mk!==undefined)s[MKK[k]]=mk;for(const[k]of d.m)n[k]=(n[k]||0)+1;const it=k=>IT[k]?IT[k].n.replace(/ (ingot|plate)$/i,''):k,R=[],pl={io:'Iron',co:'Copper',fe:'Iron',cu:'Copper'};
 const tw=(k,t)=>n[k]>1?(n[k]===2?'Twin ':n[k]+'× ')+t.toLowerCase():t;
 if(n.drill)R.push('Miner');if(n.furnace&&FURN[s.fu])R.push(tw('furnace',IT[s.fu].n+' furnace'));else if(n.furnace)R.push(tw('furnace',pl[s.fin]||pl[s.fout]?(pl[s.fin]||pl[s.fout])+' smelter':'Smelter'));if(n.arm)R.push(tw('arm',s.ar===null?'Assembler':REC[s.ar||0].n+' assembler'));
 if(n.press&&n.drawer)R.push('Parts press');else if(n.press)R.push(s.pr===null?'Press':it(s.pr||'rod')+' press');else if(n.drawer)R.push('Wire drawer');
 if(n.gun)R.push(tw('gun','Gun turret'));if(n.arc)R.push(tw('arc','Arc turret'));if(n.flame)R.push(tw('flame','Flame turret'));if(n.gencore)R.push(tw('gencore','Generator'));if(n.solar)R.push(tw('solar','Solar panel'));if(n.wind)R.push(tw('wind','Wind turbine'));if(n.filter)R.push(tw('filter','Air scrubber'));if(n.dish)R.push('Uplink');if(n.bed)R.push(tw('bed','Grow bed'));
 if(!R.length)for(const[k,t]of[['relay','Power pole'],['battery','Battery bank'],['welder','Welding post'],['repair','Repair post'],['store','Storage'],['beacon','Beacon'],['armor','Armour block']])if(n[k]){R.push(t);break}
 let t=R.length?R[0]+(R[1]?' + '+R[1].toLowerCase():''):DEF[d.fr].n;const low=x=>x[0].toLowerCase()+x.slice(1);
 for(const[on,w]of[[n.speed,'Fast '],[(n.gun||n.arc||n.flame)&&n.armor,'Armoured ']])if(on&&(w+t).length<=21)t=w+low(t);
 t=t.slice(0,21).trim();const taken=x=>BPS.some(q=>q!==skip&&q.name.toLowerCase()===x.toLowerCase());let r=t,i=2;while(taken(r))r=t+' '+i++;return r}
function bpAddFrom(b){if(!b||!FR[b.t]||!b.mods.length){toast('Fit some modules first',1);return null}
 if(BPS.length>=BP_MAX){toast('Blueprint limit ('+BP_MAX+') — delete one first',1);return null}
 const d=bpFromFrame(b);if(!d){toast('Could not read this layout',1);return null}
 const sig=JSON.stringify([d.fr,d.m]),dup=BPS.find(x=>JSON.stringify([x.fr,x.m])===sig);if(dup){toast('Same as blueprint “'+dup.name+'”',1);return dup}
 const id=BPS.reduce((a,x)=>Math.max(a,x.id),0)+1;
 const bp={id,name:bpSuggest(d),fr:d.fr,m:d.m,set:d.set};BPS.push(bp);bpRegister(bp);bpSave();bpCur=id;toast('Saved blueprint “'+bp.name+'”',1);bpRefresh();return bp}
function bpDelete(id){const i=BPS.findIndex(x=>x.id===id);if(i<0)return;for(const b of blds)if(b.preset===bpKey(id))b.preset=null;BPS.splice(i,1);if(tool===bpKey(id))setTool('gun');bpUnregister(id);bpSave();if(bpCur===id)bpCur=BPS.length?BPS[0].id:null;bpRefresh()}
function bpRename(id,n){const bp=BPS.find(x=>x.id===id);if(!bp)return;n=String(n||'').trim().slice(0,24)||bpSuggest(bp,bp); /* cleared: back to the suggested name */bp.name=n;DEF[bpKey(id)].n=n;bpSave();if(tool===bpKey(id))setTool(tool);else bpRefresh()}
// blueprints follow frame placement rules (ore is fine, and a drill needs it under all of it); parts are paid when welding
// tiles under a blueprint's drills, relative to its corner; a drill lies on one tile (or straddles two, which never fits)
function bpDrills(t,d){const p=PRESET[t];if(!p||!p.m.some(m=>m[0]==='drill'))return[];const b=mk(p.fr,0,0,d),s=new Set();for(const[k,cv]of p.m)if(k==='drill')for(const c of cv){const v=canon(b,c[0],c[1],c[2]);s.add((v[0]>>1)+','+(v[1]>>1))}return[...s].map(q=>q.split(',').map(Number))}
const _bpCanPlace=canPlace;canPlace=function(t,x,y,d){if(PRESET[t]&&PRESET[t].bp){const e=_bpCanPlace(PRESET[t].fr,x,y,d);if(e&&!e.startsWith('Need '))return e;
  return bpDrills(t,d).every(q=>ore.get((y+q[1])*W+x+q[0]))?null:'The whole drill must sit directly over an ore node'}return _bpCanPlace(t,x,y,d)};
// placing applies the saved settings (port filters, recipe, switch mode, targeting)
const _bpPlace=place;place=function(t,x,y,d,quiet){const b=_bpPlace(t,x,y,d,quiet);if(b&&PRESET[t]&&PRESET[t].set){for(const k in PRESET[t].set)b[k]=PRESET[t].set[k];frameCalc(b)}return b};
// ghost preview: presets and blueprints draw as their frame with modules (not the old building models)
let prevF=null;function prevFrame(t,x,y,d){if(prevF&&prevF.k===t+','+x+','+y+','+d)return prevF.b;const p=PRESET[t],b=mk(p.fr,x,y,d);frameInit(b,t);b.ghost=1;prevF={k:t+','+x+','+y+','+d,b};return b}
// toolbar button: click to pick the current blueprint, click again for the next one
const bpBtn=mkTool('Blueprints',()=>{if(!BPS.length){toast('No blueprints yet — Click a built frame and press “Blueprint”',1);return}
 if(tool.startsWith('bp')&&PRESET[tool]){const i=BPS.findIndex(x=>bpKey(x.id)===tool);bpCur=BPS[(i+1)%BPS.length].id}if(!PRESET[bpKey(bpCur)])bpCur=BPS[0].id;setTool(bpKey(bpCur))});
const bpList=(()=>{const e=document.createElement('div');e.id='bpl';document.body.appendChild(e);return e})();
function bpRefresh(){bpBtn.querySelector('.k').textContent=BPS.length?BPS.length+' saved':'none';
 const on=tool.startsWith('bp')&&!!PRESET[tool];bpBtn.classList.toggle('on',on);bpList.style.display=on?'block':'none';if(!on)return;
 bpList.innerHTML=`<div class="lbl">${isTouch()?'Blueprints · tap the button again for the next':`Blueprints · click the button again for the next · ${KL('r')} rotates`}</div>`+BPS.map(x=>{const t=bpKey(x.id);return `<div class="bprow${t===tool?' on':''}" data-id="${x.id}"><button data-b="pick">${t===tool?'▶ ':''}</button><input data-b="name" value="${x.name.replace(/"/g,'&quot;')}" maxlength="24" placeholder="${bpSuggest(x,x)}" title="Clear it for a suggested name"><button data-b="q" title="Queue its parts on the HQ workbench">Queue</button><button data-b="del" title="Delete blueprint">✕</button><div class="bpc">${DEF[t]?costStr(DEF[t].cost):''}</div></div>`}).join('')}
bpList.addEventListener('click',e=>{const bt=e.target.closest('button');if(!bt)return;const id=+bt.closest('.bprow').dataset.id,a=bt.dataset.b;
 if(a==='pick'){bpCur=id;setTool(bpKey(id))}if(a==='del')bpDelete(id);if(a==='q'&&DEF[bpKey(id)])queueFor(DEF[bpKey(id)].cost)});
bpList.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')e.target.blur()});bpList.addEventListener('keyup',e=>e.stopPropagation());
bpList.addEventListener('change',e=>{const r=e.target.closest('.bprow');if(r&&e.target.dataset.b==='name')bpRename(+r.dataset.id,e.target.value)});
const _bpSetTool=setTool;setTool=function(t){_bpSetTool(t);if(t.startsWith('bp')&&PRESET[t]){bpCur=+t.slice(2);$('hint').innerHTML=`${DEF[t].n} — ${costStr(DEF[t].cost)} · ${DEF[t].d}`}bpRefresh()};
// frame panel: save the inspected frame as a blueprint
const _bpFramePanel=framePanel;framePanel=function(b){let h=_bpFramePanel(b);if(b.ghost||!b.mods.length)return h;return h+`<div class="row"><button data-a="bpsave">Blueprint</button></div>`};
$('info').addEventListener('click',e=>{const bt=e.target.closest('button');if(bt&&bt.dataset.a==='bpsave'&&infoB){const bp=bpAddFrom(infoB);if(bp)setTool(bpKey(bp.id))}});
bpLoad();bpRefresh();
