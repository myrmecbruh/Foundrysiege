// ---------- overhead build mode: plan and build from above ----------
// [gospel] (user, Dec 26): "an overhead build mode that requires one of said pieces of equipment". How it plays, keys and every number here are [slop].
// The piece belongs to the player equipment: eqHas('overhead') = it is owned and worn. Without it there is no button, key or word of it (/?all, for tests, has it).
// You stay where you stand: only the view goes up. It moves OH_PAN metres round you at most, everything goes down as ghosts for the Dwarves to supply, and the Zapper stays with your body: no welding from up here.
// How: OH.on makes eye() and fwd() (10-camera.js) those of the view and the cursor, so aiming, previews and every tool work as they do on foot. aimR(n) gives the longer reach.
// OH.l = the storey you work on, 9 = all. Everything above it is left out of the picture and of the aim (ohHid).
const OH_PAN=40,OH_MIN=12,OH_MAX=60,OH_T=.45,OH_ALL=new URLSearchParams(location.search).has('all');
Object.assign(OH,{want:0,k:0,x:0,z:0,gy:0,d:30,p:-1.05,p0:0,mx:0,my:0,rd:null,pan:null,ptr:new Map(),pin:null,ok:false,said:false,zt:-9});
const ohOK=()=>OH_ALL||typeof eqHas==='function'&&!!eqHas('overhead');
const ohFree=()=>started&&!over&&!(P.dead>0)&&!SHP.fly;
// on a higher storey than the one you work on
function ohHid(o){if(!OH.on||OH.l>8||!o)return false;if(STT[o.t])return o.l>OH.l||o.t==='stroof'&&o.l===OH.l;return (o.sto||0)>OH.l||(o.lv||0)>STH*OH.l+4.4}
OH.ray=()=>{const c=Math.cos(P.yaw),s=Math.sin(P.yaw),cp=Math.cos(P.pitch),sp=Math.sin(P.pitch),t=fovT(),x=(OH.mx/VW*2-1)*t*VW/VH,y=(1-OH.my/VH*2)*t;
 const v=[c*x+s*sp*y-s*cp,cp*y+sp,-s*x+c*sp*y-c*cp],l=Math.hypot(...v);return v.map(q=>q/l)};
const ohMid=()=>{OH.mx=VW/2;OH.my=VH/2};
function ohGo(on){on=on?1:0;if(on===OH.want||on&&(!ohOK()||!ohFree()))return;OH.want=on;actUp();OH.rd=OH.pan=OH.pin=null;OH.ptr.clear();
 if(on){if(MP.open)mapToggle(0);if(bm.open)bmToggle(0);bpToggle(0);OH.relock=locked;if(locked)try{document.exitPointerLock()}catch(e){}
  if(!OH.on){OH.p0=P.pitch;OH.x=P.x-Math.sin(P.yaw)*5;OH.z=P.z-Math.cos(P.yaw)*5;OH.gy=gY(P.x,P.z);OH.l=9;OH.k=0;ohMid()}OH.on=true;ohStep(0);
  if(!OH.said){OH.said=true;toast(isTouch()?'Drag to move, pinch to zoom, twist to turn':`Overhead: ${KL('w')} ${KL('a')} ${KL('s')} ${KL('d')} move the view, the wheel zooms, right-drag turns. ${KL('q')} brings you back`)}}
 else if(OH.relock&&!locked&&!lockFail)try{const r=gc.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}
 ohUI()}
function ohEnd(){if(!OH.on)return;P.pitch=OH.p0;OH.on=false;OH.want=OH.k=0;OH.e=null;OH.l=9;OH.rd=OH.pan=OH.pin=null;OH.ptr.clear();actUp();ohUI()}
// moves the middle of the view by metres, never further than OH_PAN from you
function ohMove(dx,dz){let x=OH.x+dx-P.x,z=OH.z+dz-P.z;const l=Math.hypot(x,z),k=l>OH_PAN?OH_PAN/l:1;OH.x=P.x+x*k;OH.z=P.z+z*k}
const ohZoom=k=>{OH.d=Math.max(OH_MIN,Math.min(OH_MAX,OH.d*k))},ohTurn=(dx,dy)=>{P.yaw-=dx;OH.p=Math.max(-1.5,Math.min(-.6,OH.p-dy))};
// the land under the finger or mouse follows it
function ohDrag(dx,dy){const k=2*fovT()*OH.d/VH,c=Math.cos(P.yaw),s=Math.sin(P.yaw),a=-dx*k,b=dy*k/Math.max(.5,Math.sin(-OH.p));ohMove(c*a-s*b,-s*a-c*b)}
function ohStep(dt){if(!OH.on)return;if(!ohFree()||!ohOK()&&OH.want){ohEnd();return}
 OH.k=Math.max(0,Math.min(1,OH.k+(OH.want?1:-1)*dt/OH_T));if(!OH.want&&!OH.k){ohEnd();return}
 const u=OH.k*OH.k*(3-2*OH.k),g=gY(OH.x,OH.z)+(OH.l<9?STH*OH.l:0);OH.gy+=(g-OH.gy)*Math.min(1,dt*6);P.pitch=OH.p0+(OH.p-OH.p0)*u;
 const cp=Math.cos(OH.p),to=[OH.x+Math.sin(P.yaw)*cp*OH.d,OH.gy-Math.sin(OH.p)*OH.d,OH.z+Math.cos(P.yaw)*cp*OH.d],a=[P.x,P.y+1.7+gY(P.x,P.z),P.z];to[1]=Math.max(to[1],gY(to[0],to[2])+4);
 OH.e=a.map((v,i)=>v+(to[i]-v)*u);if(isTouch())ohMid()}
// ---------- your body stands still meanwhile; the walking keys move the view ----------
{const K=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'],_m=movePlayer;movePlayer=function(dt){if(!OH.on)return _m(dt);
  const o=K.map(k=>keys[k]),h=P.hp,on=i=>o[i]?1:0;for(const k of K)keys[k]=0;if(P.vy>0)P.vy=0;const pt=P.pitch;try{_m(dt)}finally{K.forEach((k,i)=>keys[k]=o[i]);if(!(P.dead>0))P.pitch=pt}
  if(!OH.on)return;let f=on(0)+on(4)-on(2)-on(5),s=on(3)-on(1);if(on(6))P.yaw+=1.6*dt;if(on(7))P.yaw-=1.6*dt;
  if((f||s)&&OH.want){const v=(keys.shift?2:1)*(6+OH.d*.7)*dt/Math.max(1,Math.hypot(f,s)),c=Math.cos(P.yaw),n=Math.sin(P.yaw);ohMove((-n*f+c*s)*v,(-c*f-n*s)*v)}
  ohStep(dt)};
 // hurt: back into your body at once, or you would lose a fight you can't see
 const _s=step;step=function(dt){const h=P.hp;_s(dt);if(OH.want&&P.hp<h-.01){toast('You are under attack: back on the ground',1);ohGo(0)}};
 const _f=fire;fire=function(){if(!OH.on)return _f.apply(this,arguments);if(performance.now()-CLK.t0>450&&time>OH.zt){OH.zt=time+4;toast('The Zapper stays down with you: '+(isTouch()?'leave the overhead view':'press '+KL('q'))+' to weld or shoot')}};
 const _z=zapDraw;zapDraw=function(){if(!OH.on)return _z.apply(this,arguments)};
 const _a=stAim;stAim=function(x,y,z){const r=_a(x,y,z);return r&&(ohHid(r.b)||!r.b&&ohHid(r.p))?null:r};
 // only what stands on the storeys you see counts for the picture and for aiming into frames
 const vis=f=>{if(!OH.on||OH.l>8)return f();const b=blds,L=STR.L,B=b.filter(o=>!ohHid(o)),S_=L.filter(o=>!ohHid(o));blds=B;STR.L=S_;try{return f()}finally{if(blds===B)blds=b;if(STR.L===S_)STR.L=L}};
 const _r=frameRay;frameRay=function(){return vis(()=>_r.apply(this,arguments))};
 const _d=drawCables;drawCables=function(){_d();if(!OH.on||OH.k<.5)return;markRing(P.x,P.z,1.1,[1,.85,.35]);markRing(P.x,P.z,OH_PAN,[.55,.65,.75])};
 const _n=render;render=function(T,dt){if(OH.on&&!grid)ohEnd();if(OH.on&&paused)ohStep(dt||0);return vis(()=>_n.call(this,T,dt))};
 const _g=newGame;newGame=function(){ohEnd();return _g.apply(this,arguments)};const _v=svApply;svApply=function(){ohEnd();return _v.apply(this,arguments)};
 // a save made from up there keeps where you look on foot
 const _w=svMake;svMake=function(){if(!OH.on)return _w.apply(this,arguments);const p=P.pitch;P.pitch=OH.p0;try{return _w.apply(this,arguments)}finally{P.pitch=p}};
 const _k=omKey;omKey=function(e){if(e.key==='Escape'&&OH.want&&!OM.open&&!MP.open&&!bm.open&&!BP.want&&!(sel&&!sel.dead)){ohGo(0);return true}return _k(e)};
 for(const n of['mapToggle','bpToggle']){const _t=window[n];window[n]=function(on){if(OH.on&&on!==0)ohEnd();return _t.apply(this,arguments)}}}
// ---------- mouse and fingers ----------
{const cap=(t,f)=>gc.addEventListener(t,e=>{if(!OH.on||!started)return;f(e)},{capture:true,passive:false}),at=e=>{[OH.mx,OH.my]=evP(e)};
 cap('pointerdown',e=>{e.stopImmediatePropagation();if(!OH.want)return;const[x,y]=evP(e);if(e.pointerType!=='mouse'){document.body.classList.add('touch');gc.setPointerCapture(e.pointerId);OH.ptr.set(e.pointerId,[x,y]);touches.set(e.pointerId,{kind:'oh',sx:x,sy:y,x,y});OH.pin=null;return}
  at(e);if(e.button===0){doAim();actDown()}else{gc.setPointerCapture(e.pointerId);if(e.button===2)OH.rd=[x,y,0];else if(e.button===1){e.preventDefault();OH.pan=[x,y]}}});
 cap('pointermove',e=>{e.stopImmediatePropagation();const[x,y]=evP(e),q=OH.ptr.get(e.pointerId);
  if(q){const L=OH.ptr;if(L.size<2)ohDrag(x-q[0],y-q[1]);q[0]=x;q[1]=y;const t=touches.get(e.pointerId);if(t){t.x=x;t.y=y}
   if(L.size>1){const[a,b]=[...L.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1])||1,w=Math.atan2(b[1]-a[1],b[0]-a[0]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],o=OH.pin;if(o){ohZoom(o.d/d);const r=w-o.w;P.yaw+=Math.atan2(Math.sin(r),Math.cos(r));ohDrag(m[0]-o.m[0],m[1]-o.m[1])}OH.pin={d,w,m}}return}
  if(OH.rd){const o=OH.rd;o[2]+=Math.abs(x-o[0])+Math.abs(y-o[1]);if(o[2]>4)ohTurn((x-o[0])*.005*OPT.sens,(y-o[1])*.004*OPT.sens);o[0]=x;o[1]=y;return}
  if(OH.pan){ohDrag(x-OH.pan[0],y-OH.pan[1]);OH.pan=[x,y]}at(e)});
 // right click without a turn: hands free again
 const up=e=>{OH.ptr.delete(e.pointerId);OH.pin=null;if(!OH.on)return;if(e.button===2&&OH.rd){if(OH.rd[2]<=4&&tool!=='gun'){actUp();setTool('gun')}OH.rd=null}if(e.button===1)OH.pan=null};for(const t of['pointerup','pointercancel'])gc.addEventListener(t,up,true);
 // on the window: 29-needs.js already takes the wheel over the picture for the tools
 addEventListener('wheel',e=>{if(!OH.on||!started||e.target!==gc)return;e.preventDefault();e.stopImmediatePropagation();ohZoom(Math.exp(Math.max(-120,Math.min(120,e.deltaY))*.0015))},{capture:true,passive:false})}
// ---------- keys ----------
const OH_KEYS=[['q','Overhead view'],['pageup','Storey up (overhead)'],['pagedown','Storey down (overhead)']];KEY_N.pageup='Page up';KEY_N.pagedown='Page down';
// 0 to 8, then all. Up from the ground goes one past the highest storey in use, so a new one can be started
function ohLev(d){if(!OH.want)return;const top=Math.min(8,1+STR.L.reduce((a,p)=>Math.max(a,p.l),0));let l=OH.l>8?(d<0?top:9):OH.l+d;if(l>top)l=9;OH.l=Math.max(0,l);STR.z=0;if(STT[tool])stHint();ohUI()}
addEventListener('keydown',e=>{if(!started||e.repeat||e.target&&e.target.tagName==='INPUT'||bm.open||OM.open)return;const k=e.key.toLowerCase();if(k==='q'&&ohOK()&&!MP.open&&!BP.want)ohGo(!OH.want);else if(OH.on&&(k==='pageup'||k==='pagedown')){e.preventDefault();ohLev(k==='pageup'?1:-1)}});
// ---------- buttons under the views ----------
const ohEl=document.createElement('div');ohEl.id='ohb';ohEl.innerHTML='<button data-oh="go" title="">Overhead</button><div class="ohl" role="group" aria-label="Storey"><button data-oh="-1" aria-label="Storey down">▼</button><span></span><button data-oh="1" aria-label="Storey up">▲</button></div>';
vmEl.insertBefore(ohEl,vmEl.lastChild);const ohBt=ohEl.firstChild; // on a phone it sits beside the menu buttons: under the views it would push their legend into the toolbar
ohBt.addEventListener('click',e=>{e.stopPropagation();ohBt.blur();ohGo(!OH.want)});addEventListener('resize',()=>ohUI());
ohEl.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;b.blur();ohLev(+b.dataset.oh)});
function ohUI(){const ok=ohOK();if(ok!==OH.ok){OH.ok=ok;const g=KEYS.find(q=>q[0]==='Base')[1];for(const k of OH_KEYS){const i=g.findIndex(q=>q[0]===k[0]);if(ok&&i<0){g.push(k);KEY_ALL.add(k[0])}else if(!ok&&i>=0){g.splice(i,1);KEY_ALL.delete(k[0])}}}
 const b=ohBt,to=SCR.ph?$('ctl'):ohEl;if(b.parentNode!==to)to.prepend(b);b.textContent=SCR.ph?'Top':'Overhead';b.style.display=ok?'':'none';ohEl.style.display=ok&&(!SCR.ph||OH.want)?'':'none';b.classList.toggle('on',!!OH.want);b.setAttribute('aria-pressed',!!OH.want);b.title=`Build from above (${KL('q')})`;ohEl.lastChild.style.display=OH.want?'':'none';
 ohEl.querySelector('span').textContent=OH.l>8?'All':OH.l?'Fl. '+OH.l:'Ground';document.body.classList.toggle('oh',!!OH.on);if(started)uiPlace()}
{const _h=hud;hud=function(){_h();if(ohOK()!==OH.ok)ohUI()}}
ohUI();
