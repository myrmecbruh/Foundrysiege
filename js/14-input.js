// ---------- input ----------
const touches=new Map();let locked=false,lockFail=false,rdrag=null,lockFails=0,lockRetry=0;
// a refused lock is usually temporary (browsers refuse a re-lock for ~1 s after Esc): retry on the next click, give up only after repeated refusals
function lockRefused(){const t=performance.now();if(t<lockRetry-1000)return; // the promise and the error event can both report one refusal
 lockFails++;lockRetry=performance.now()+1100;if(lockFails>=4){lockFail=true;toast('Mouse lock unavailable: right-drag or arrow keys to look')}else toast('Click again to grab the mouse')}
gc.addEventListener('pointerdown',e=>{if(!started)return;
 if(e.pointerType!=='mouse'){document.body.classList.add('touch');gc.setPointerCapture(e.pointerId);const joy=e.clientX<VW*.45&&e.clientY>VH*.35&&![...touches.values()].some(t=>t.kind==='joy');touches.set(e.pointerId,{kind:joy?'joy':'look',sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY});return}
 if(!locked&&!lockFail){if(performance.now()>=lockRetry){try{const r=gc.requestPointerLock();if(r&&r.catch)r.catch(lockRefused)}catch(err){lockRefused()}}return}
 if(e.button===0)actDown();else if(e.button===2){if(tool!=='gun'){setTool('gun');actUp()}if(!locked){rdrag={x:e.clientX,y:e.clientY};gc.setPointerCapture(e.pointerId)}}});
gc.addEventListener('pointermove',e=>{const t=touches.get(e.pointerId);if(t){if(t.kind==='look'){P.yaw-=(e.clientX-t.x)*.006;P.pitch-=(e.clientY-t.y)*.006}t.x=e.clientX;t.y=e.clientY;return}
 if(rdrag&&!locked){P.yaw-=(e.clientX-rdrag.x)*.005;P.pitch-=(e.clientY-rdrag.y)*.005;rdrag.x=e.clientX;rdrag.y=e.clientY}});
const tUp=e=>{if(touches.delete(e.pointerId))return;if(e.button===0)actUp();if(e.button===2)rdrag=null};
gc.addEventListener('pointerup',tUp);gc.addEventListener('pointercancel',tUp);
document.addEventListener('mousemove',e=>{if(locked){P.yaw-=e.movementX*.0024;P.pitch-=e.movementY*.0024}});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===gc;if(locked)lockFails=0;else actUp()});
document.addEventListener('pointerlockerror',lockRefused);
gc.addEventListener('contextmenu',e=>e.preventDefault());
gc.addEventListener('wheel',e=>{e.preventDefault();const i=TOOLS.indexOf(tool);setTool(TOOLS[(i+(e.deltaY>0?1:TOOLS.length-1))%TOOLS.length])},{passive:false});
const ab=$('act');ab.addEventListener('pointerdown',e=>{e.preventDefault();ab.setPointerCapture(e.pointerId);if(tool==='inspect'){sel=aim.b||null;return}actDown()});
const abUp=()=>actUp();ab.addEventListener('pointerup',abUp);ab.addEventListener('pointercancel',abUp);
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='`'){dbgToggle();return}keys[k]=1;if(e.shiftKey)keys.shift=1;if(!started)return;
 if(k===' '){e.preventDefault();if(P.ground)P.vy=7.5}else if(k==='r')rotate();else if(k==='x')setTool('del');else if(k==='q')setTool('inspect');else if(k==='f')setTool('gun');
 else if(k==='p')$('bP').click();else if(k==='e'){cycleOpt(infoB||aim.b);lastInfo=''}else if(k==='t'){const b=infoB||aim.b;if(b&&OFFABLE[b.t]){b.off=!b.off;lastInfo=''}}/*}}*/
 else if(/^[1-9]$/.test(k))setTool(TOOLS[+k+1]);else if(k==='0')setTool('tesla');else if(k==='-')setTool('scrub');else if(k==='=')setTool('uplink')});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0;if(!e.shiftKey)keys.shift=0});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;actUp()});

