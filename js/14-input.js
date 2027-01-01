// ---------- input ----------
const touches=new Map();let locked=false,lockFail=false,rdrag=null,lockFails=0,lockRetry=0;
const look=(x,y,k)=>{k*=OPT.sens;P.yaw-=x*k;P.pitch-=y*k*(OPT.invert?-1:1)};
// a refused lock is usually temporary (browsers refuse a re-lock for ~1 s after Esc): retry on the next click, give up only after repeated refusals
function lockRefused(){const t=performance.now();if(t<lockRetry-1000)return; // the promise and the error event can both report one refusal
 lockFails++;lockRetry=performance.now()+1100;if(lockFails>=4){lockFail=true;toast('Mouse lock unavailable: right-drag or arrow keys to look')}else toast('Click again to grab the mouse')}
gc.addEventListener('pointerdown',e=>{if(!started)return;
 if(e.pointerType!=='mouse'){document.body.classList.add('touch');gc.setPointerCapture(e.pointerId);const[ex,ey]=evP(e),joy=ex<VW*.45&&ey>VH*.35&&![...touches.values()].some(t=>t.kind==='joy');touches.set(e.pointerId,{kind:joy?'joy':'look',sx:ex,sy:ey,x:ex,y:ey});return}
 if(!locked&&!lockFail){if(performance.now()>=lockRetry){try{const r=gc.requestPointerLock();if(r&&r.catch)r.catch(lockRefused)}catch(err){lockRefused()}}return}
 if(e.button===0)actDown();else if(e.button===2){if(tool!=='gun'){setTool('gun');actUp()}if(!locked){rdrag={x:e.clientX,y:e.clientY};gc.setPointerCapture(e.pointerId)}}});
gc.addEventListener('pointermove',e=>{const t=touches.get(e.pointerId);if(t){const[ex,ey]=evP(e);if(t.kind==='look'){look(ex-t.x,ey-t.y,.006)}t.x=ex;t.y=ey;return}
 if(rdrag&&!locked){look(e.clientX-rdrag.x,e.clientY-rdrag.y,.005);rdrag.x=e.clientX;rdrag.y=e.clientY}});
const tUp=e=>{if(touches.delete(e.pointerId))return;if(e.button===0)actUp();if(e.button===2)rdrag=null};
gc.addEventListener('pointerup',tUp);gc.addEventListener('pointercancel',tUp);
// iPhone browsers sometimes swallow the pointerup of a finger while another one taps a button, which left the joystick stuck. So a finger is let go
// when it ends anywhere (not only over the picture), and every touch event is checked against the list of fingers that are really on the screen
for(const t of['pointerup','pointercancel','lostpointercapture'])addEventListener(t,e=>{touches.delete(e.pointerId)},true);
function touchDrop(){touches.clear();if(isTouch())actUp()}
function touchSync(e){if(!e.touches.length&&typeof MP!=='undefined')MP.ptr.clear();
 const on=[...e.touches],L=on.filter(t=>t.target===gc).map(evP);if(actT&&!on.some(t=>t.target===ab)){actT=false;actUp()}
 while(touches.size>L.length){let k=null,far=-1;for(const[i,t]of touches){const d=Math.min(1e9,...L.map(p=>Math.hypot(p[0]-t.x,p[1]-t.y)));if(d>far){far=d;k=i}}touches.delete(k)}}
for(const t of['touchstart','touchmove','touchend','touchcancel'])addEventListener(t,touchSync,{capture:true,passive:true});
for(const t of['blur','pagehide','orientationchange'])addEventListener(t,touchDrop);document.addEventListener('visibilitychange',()=>{if(document.hidden)touchDrop()});
document.addEventListener('mousemove',e=>{if(locked){look(e.movementX,e.movementY,.0024)}});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===gc;if(locked)lockFails=0;else actUp()});
document.addEventListener('pointerlockerror',lockRefused);
// the browser's own right-click menu never opens over the game, only in a text field, for paste (v3.44)
addEventListener('contextmenu',e=>{const t=e.target;if(!(t&&t.closest&&t.closest('input,textarea')))e.preventDefault()},true);
// phones: a long or double tap started a text selection, and the browser put its own menu ("Search", "Find in Page") over the game
{const inp=e=>!!(e&&e.closest&&e.closest('input,textarea')),el=n=>n&&n.nodeType===3?n.parentElement:n;
 gc.addEventListener('touchstart',e=>{const a=document.activeElement;if(inp(a))a.blur();if(e.cancelable)e.preventDefault()},{passive:false});
 document.addEventListener('selectstart',e=>{if(!inp(el(e.target)))e.preventDefault()});
 document.addEventListener('selectionchange',()=>{const s=getSelection();if(s&&s.rangeCount&&!s.isCollapsed&&!inp(document.activeElement))s.removeAllRanges()})}
gc.addEventListener('wheel',e=>{e.preventDefault();const i=TOOLS.indexOf(tool);setTool(TOOLS[(i+(e.deltaY>0?1:TOOLS.length-1))%TOOLS.length])},{passive:false});
const ab=$('act');let actT=false; // actT: a finger holds the button
ab.addEventListener('pointerdown',e=>{e.preventDefault();ab.setPointerCapture(e.pointerId);actT=e.pointerType==='touch';actDown()});
const abUp=()=>{actT=false;actUp()};ab.addEventListener('pointerup',abUp);ab.addEventListener('pointercancel',abUp);
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='`'){dbgToggle();return}keys[k]=1;if(e.shiftKey&&OPT.keys.shift===undefined)keys.shift=1;if(!started)return;
 if(k===' '){e.preventDefault();if(P.ground)P.vy=BAL.jump}else if(k==='r')rotate();else if(k==='x')setTool('del');else if(k==='f')setTool('gun');
 else if(k==='p'||k==='pause'){if(!e.repeat)$('bP').click()}else if(k==='e'){cycleOpt(infoB||aim.b);lastInfo=''}else if(k==='t'){const b=infoB||aim.b;if(b&&OFFABLE[b.t]){b.off=!b.off;lastInfo=''}}/*}}*/
 else if(/^[1-9]$/.test(k))setTool(TOOLS[+k+1]);else if(k==='0')setTool('tesla');else if(k==='-')setTool('scrub');else if(k==='=')setTool('uplink')});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0;if(!e.shiftKey&&OPT.keys.shift===undefined)keys.shift=0});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;actUp()});

