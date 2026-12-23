// ---------- steel and the region materials: how they look (v2.01) ----------
// Meshes: 88-materials-data.js, pictures tx/mats_* (one set for all thirteen), tx/ic_* (panels and backpack) and tx/scr2_* (the machines' screens).
// Made in Blender and Photoshop by models/region_items. The rules are in 18-parts.js (items, recipes) and 19-frames.js (furnace, generator).
for(const k of MATS){ICON[k]='tx/ic_'+k+'.webp';const cv=ICV[k]=document.createElement('canvas');cv.width=cv.height=48;const i=new Image();i.onload=()=>cv.getContext('2d').drawImage(i,0,0,48,48);i.src=ICON[k]}
try{if(gl&&TXR.P){setInit('mats',MTM,MTB64,ITK,'steel and region items');setInit('scr2',SCRM,SCRB64,SCK2,'screen pictures 2');fabHeights(MTM,MTB64)}}catch(e){console.error('region item models off:',e)}
