// ---------- rotate & flip builds ----------
// Placing: R rotates (as before), H / Flip button mirrors presets and blueprints left↔right.
// Placed frames: Rotate and Flip carry the modules with them (layout kept relative to the frame); refused if a module rule would break.
let flipOn=false;
const FL_DIRS=['front','back','right','left'];
function frameLayout(b){const map=bpCanon(b);return b.mods.map(m=>({m,cv:m.vx.map(v=>map.get(v.join())),cd:m.k!=='fan'&&m.face>=0&&m.face<4?FL_DIRS.find(d=>cdir(b,d)===m.face):null}))}
function applyLayout(b,L,mirror){for(const o of L){if(o.cv.some(x=>!x))continue;const cv=mirror?o.cv.map(([u,v,z])=>[1-u,v,z]):o.cv;o.m.vx=cv.map(c=>canon(b,c[0],c[1],c[2]));
  if(o.m.k==='fan')o.m.face=fanFace(b,o.m.vx);else if(o.cd){const d=mirror&&o.cd==='right'?'left':mirror&&o.cd==='left'?'right':o.cd;o.m.face=cdir(b,d)}}frameCalc(b)}
function layoutErr(b){for(const m of b.mods){const sv=b.mods;b.mods=sv.filter(x=>x!==m);const e=modFit(b,m.k,m.vx,m.face);b.mods=sv;if(e)return MOD[m.k].n+': '+e}return null}
function snapMods(b){return b.mods.map(m=>[m,m.vx.map(v=>v.slice()),m.face])}
function restoreMods(b,s){for(const[m,vx,f]of s){m.vx=vx;m.face=f}frameCalc(b)}
function flipBld(b){if(!b||!FR[b.t]||!b.mods||!b.mods.length){if(b&&FR[b.t])toast('Nothing to flip — the frame is empty',1);return false}
 const s=snapMods(b);applyLayout(b,frameLayout(b),true);const e=layoutErr(b);if(e){restoreMods(b,s);toast("Can't flip — "+e,1);return false}lastInfo='';P.kick=.3;return true}
// rotating a placed frame now turns its modules with it (was refused)
const _flRotBld=rotBld;rotBld=function(b){if(!(b&&FR[b.t]&&b.mods&&b.mods.length))return _flRotBld(b);
 const L=frameLayout(b),s=snapMods(b),d0=b.d,mods=b.mods;b.mods=[];_flRotBld(b);b.mods=mods;if(b.d===d0){frameCalc(b);return}
 applyLayout(b,L,false);const e=layoutErr(b);if(e){b.d=d0;restoreMods(b,s);toast("Can't rotate — "+e,1);return}lastInfo='';orderDirty=true};
// placing presets / blueprints mirrored
const _flPlace=place;place=function(t,x,y,d,quiet){const b=_flPlace(t,x,y,d,quiet);if(b&&flipOn&&PRESET[t]&&b.mods&&b.mods.length){applyLayout(b,frameLayout(b),true);b.flip=1}return b};
const _flPrev=prevFrame;prevFrame=function(t,x,y,d){const b=_flPrev(t,x,y,d);if(!!b._fl!==flipOn){applyLayout(b,frameLayout(b),true);b._fl=flipOn}return b};
// Flip button next to Rotate, H key (M opens the map, 87-map.js)
const flipB=document.createElement('button');flipB.className='tb';flipB.innerHTML='<canvas width="56" height="56"></canvas><div>Flip</div><div class="k">'+KH('h')+'</div>';rotB.after(flipB);
function drawFlip(){const c=flipB.querySelector('canvas').getContext('2d');c.clearRect(0,0,56,56);c.strokeStyle='#ddd';c.lineWidth=2;c.setLineDash([3,3]);c.beginPath();c.moveTo(28,10);c.lineTo(28,46);c.stroke();c.setLineDash([]);
 c.fillStyle=flipOn?'#f2b33d':'#9aa4b2';c.beginPath();c.moveTo(24,16);c.lineTo(10,40);c.lineTo(24,40);c.fill();c.fillStyle=flipOn?'#9aa4b2':'#f2b33d';c.beginPath();c.moveTo(32,16);c.lineTo(46,40);c.lineTo(32,40);c.fill()}
function flip(){const b=infoB;if(sel&&b===sel&&FR[b.t]&&tool==='gun'){flipBld(b);return}flipOn=!flipOn;drawFlip();flipB.classList.toggle('on',flipOn);if(PRESET[tool])toast(flipOn?'Placing mirrored':'Placing normal');setTool(tool)}
flipB.onclick=flip;drawFlip();
addEventListener('keydown',e=>{if(!started||e.target&&e.target.tagName==='INPUT')return;if(e.key.toLowerCase()==='h'&&!e.repeat)flip()});
const _flSetTool=setTool;setTool=function(t){_flSetTool(t);if(flipOn&&PRESET[t]){const h=$('hint');h.innerHTML=h.innerHTML+` · <b>mirrored</b> (${KL('h')})`}};
// frame panel: Flip next to Rotate
const _flFramePanel=framePanel;framePanel=function(b){let h=_flFramePanel(b);if(b.mods&&b.mods.length)h+=`<div class="row"><button data-a="flip">Flip (mirror)</button></div>`;return h};
$('info').addEventListener('click',e=>{const bt=e.target.closest('button');if(bt&&bt.dataset.a==='flip'&&infoB){flipBld(infoB);lastInfo='';renderInfo()}});
// frames (and blueprints with a drill) snap over a nearby ore node, like the Miner preset does
const _snapSpec=spec;spec=function(){const s=_snapSpec();if(!s)return s;const p=PRESET[tool],drillBp=p&&p.bp&&p.m.some(m=>m[0]==='drill');if(!(FR[tool]||drillBp))return s;
 const[fw,fh]=fpOf(tool,s.d);let best=null,bd=9;
 // a blueprint with a drill lines the drill itself up with the nearest ore node its outline touches
 if(drillBp){const q=bpDrills(tool,s.d)[0];bd=99;for(const n of nodes){const i=n[1]*W+n[0];if(!ore.get(i)||grid.get(i)||n[0]<s.x-1||n[0]>s.x+fw||n[1]<s.y-1||n[1]>s.y+fh)continue;const e=Math.hypot(n[0]-s.x-q[0],n[1]-s.y-q[1]);if(e<bd){bd=e;best=n}}return best?Object.assign({},s,{x:best[0]-q[0],y:best[1]-q[1]}):s}for(const n of nodes){const i=n[1]*W+n[0];if(!ore.get(i)||grid.get(i))continue;
  const dx=n[0]<s.x?s.x-n[0]:n[0]>=s.x+fw?n[0]-(s.x+fw-1):0,dy=n[1]<s.y?s.y-n[1]:n[1]>=s.y+fh?n[1]-(s.y+fh-1):0,d=Math.max(dx,dy);if(d===0)return s;if(d<=1&&dx+dy<bd){bd=dx+dy;best=n}}
 if(!best)return s;return Object.assign({},s,{x:Math.min(Math.max(s.x,best[0]-fw+1),best[0]),y:Math.min(Math.max(s.y,best[1]-fh+1),best[1])})};
