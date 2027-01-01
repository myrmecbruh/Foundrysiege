// ---------- sounds of what you do: body, building, menus (sound batch 2) ----------
// Only listens: wraps functions and watches state, never changes what they do. A sound that throws is swallowed by snd() and the frame guard.
const AC={go:0,gear:2,leaf:2,turn:-9,px:0,pz:0,run:0,air:0,ground:true,dead:false,uiT:-9,row:0,rowT:-9,place:0,grind:0,hov:null,bp:0,o:0,sel:null,paused:false,wb:0,startT:-9,toastT:-9,hq:null,err:'',frames:0,syn:null,synT:-9};
const acNow=()=>performance.now()/1000,acAt=b=>[b.cx*S,1,b.cy*S];
// a menu sound; marks the moment so the plain click stays silent when a button already has its own sound
const ui=(n,o)=>{AC.uiT=acNow();return snd(n,o)};
// ---------- your body ----------
function acFloor(){if(hqFloor(P.x,P.z)>.05&&hqFloor(P.x,P.z)>=P.y-.1)return 'p_go_steel';const b=laneAt(Math.floor(P.x),Math.floor(P.z));if(b&&WALK[b.t]||evFloor(P.x,P.z,P.y+.7)>=P.y-.1&&P.y>.5&&EVL.size)return 'p_go_belt';
 const x=Math.floor(P.x/S),y=Math.floor(P.z/S);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;const k=Y*W+X;if((ore.get(k)||rock.get(k))&&Math.hypot((X+.5)*S-P.x,(Y+.5)*S-P.z)<1.7)return 'p_go_rock'}return 'p_go_soil'}
const AC_GO=['p_go_soil','p_go_steel','p_go_belt','p_go_rock'];
// moving loops: k = speed 0..1 (sprint), smoothed so starts and stops glide; the ground sound changes with the surface and stops in the air
function acGo(on,g,v){const dt=Math.min(.1,acNow()-(AC.gt||0));AC.gt=acNow();AC.go+=((on?Math.min(1,v/12):0)-AC.go)*Math.min(1,dt*(on?7:5));const k=AC.go,run=k>.03;
 for(const n of AC_GO)sndLoop('go'+n,n,run&&on&&g===n,{vol:Math.pow(k,.8)*1.25,rate:.82+.36*k,fade:.07});sndLoop('gowh','p_go_whirr',run,{vol:Math.pow(k,.7)*1.2,rate:.75+.5*k,fade:.07})}
function acBody(){const d=Math.hypot(P.x-AC.px,P.z-AC.pz),dead=P.dead>0;AC.px=P.x;AC.pz=P.z;
 if(dead!==AC.dead){AC.dead=dead;snd(dead?'p_down':'p_up');AC.run=0}
 if(!dead&&d<3){const v=Math.hypot(mvx,mvz),fast=v>8,s0=P.ground?acFloor():null;real=Math.min(v,d/Math.max(.004,acNow()-AC.t)*1.15);acGo(real>.5||!P.ground,s0,Math.max(real,P.ground?0:5));
  if(P.ground&&!AC.ground){if(AC.air>.28)snd('p_land',{vol:Math.min(1.3,.5+AC.air)});AC.run=0}
  if(!P.ground&&AC.ground&&P.vy>4)snd('p_jump');
  AC.air=P.ground?0:AC.air+(paused?0:acNow()-AC.t);AC.ground=P.ground;
  // no steps: one unbroken sound of the ground being pressed, that swells with speed. Nothing here may repeat evenly, the body stays a mystery
  if(P.ground&&v>.5){AC.run+=d;if(AC.run>AC.gear){AC.run=0;AC.gear=2.5-7*Math.log(1-Math.random()*.95);snd(Math.random()<.5?'p_creak':'p_clink',{vol:.5+Math.random()*.6+(fast?.2:0),rate:.9+Math.random()*.2})}
   if(s0==='p_go_soil'){AC.leaf-=d;if(AC.leaf<=0){AC.leaf=1.5+Math.random()*5;if(acPlant())snd('w_plant',{vol:fast?1.2:1})}}}
  // a sharp turn swings the load
  const tu=Math.abs(P.yaw-(AC.yaw??P.yaw));AC.yaw=P.yaw;if(tu>.12&&tu<3&&acNow()-AC.turn>1.6+Math.random()*3){AC.turn=acNow();snd('p_creak',{vol:.7})}}
 if(dead)acStill();AC.t=acNow();sndLoop('low','p_low',!dead&&P.hp>0&&P.hp<BAL.hp*.4&&!over,{vol:P.hp<BAL.hp*.2?1.3:1,fade:.1})}
function acStill(){AC.go=0;for(const n of AC_GO)sndLoop('go'+n,n,false);sndLoop('gowh','p_go_whirr',false)}
function acPlant(){const c=typeof floraCl!=='undefined'&&floraCl;if(!c)return false;for(const q of c)if(Math.abs(q.x-P.x)<q.rad+.4&&Math.abs(q.z-P.z)<q.rad+.4)return true;return false}
// ---------- backpack ----------
function acPack(){if(typeof BP==='undefined')return;const w=BP.want&&P.dead<=0?1:0;if(w!==AC.bp){AC.bp=w;if(w)snd('p_pack_out')}
 const o=BP.o;if(o>AC.o&&AC.o<=.05&&o>.05)snd('p_rack_open');if(o<AC.o&&AC.o>=.95&&o<.95)snd('p_rack_shut');if(BP.v<(AC.v||0)&&(AC.v||0)>=.98&&BP.v<.98&&BP.v>0)snd('p_pack_in');AC.o=o;AC.v=BP.v}
const acPk=()=>{let n=0;for(const k in pack)n+=pack[k];return n};
const _acHq=hqAction;hqAction=function(){const n=acPk(),r=_acHq.apply(this,arguments);if(acPk()!==n){AC.uiT=acNow();snd('p_item')}return r};
// ---------- building ----------
const _acPlace=place;place=function(t,x,y,d,quiet){AC.place++;let b=null;try{b=_acPlace.apply(this,arguments)}finally{AC.place--}
 if(b&&started&&!AC.place){const n=acNow(),at=acAt(b);if(t==='belt'||t==='pipe'){AC.row=n-AC.rowT<.45?Math.min(12,AC.row+1):0;AC.rowT=n;snd('c_belt',{at,rate:Math.pow(2,AC.row/24)})}else if(b.ghost){snd('c_ghost',{at});AC.uiT=n}else snd('c_block',{at})}return b};
const _acMod=modPlace;modPlace=function(){AC.place++;const c=()=>{let n=0;for(const b of blds)if(b.mods)n+=b.mods.length;return n},n0=c();try{_acMod.apply(this,arguments)}finally{AC.place--}if(c()>n0)snd('c_gmod')};
const _acWeld=weld;weld=function(b,dt){const g=b.ghost;const r=_acWeld.apply(this,arguments);if(g&&!b.ghost)snd('c_frame',{at:acAt(b)});return r};
const _acModWeld=modWeld;modWeld=function(b,dt){const c=()=>{let g=0,k=0;for(const m of b.mods){if(m.ghost)g++;if(m.ko)k++}return[g,k]},a=c(),r=_acModWeld.apply(this,arguments),e=c();if(e[0]<a[0])snd('c_fit',{at:acAt(b)});if(e[1]<a[1])snd('c_fix',{at:acAt(b)});return r};
const _acGrind=modGrind;modGrind=function(b,m){const w=slotW(b,m.vx[0]);_acGrind.apply(this,arguments);if(!AC.grind)snd('c_off',{at:w})};
const _acRemove=remove;remove=function(b){const had=b&&b.t!=='hq'&&!b.dead;AC.grind++;try{_acRemove.apply(this,arguments)}finally{AC.grind--}if(had&&started&&!AC.place){const big=!!FR[b.t]&&!b.ghost;snd(big?'c_apart':'c_off',{at:acAt(b),rate:big?1:1.2,vol:big?1:.7})}};
const acWr=()=>wrecks.size,_acSalv=salvage;salvage=function(){const n=acWr();_acSalv.apply(this,arguments);if(acWr()<n)snd('c_wreck')};
const _acRot=rotate;rotate=function(){_acRot.apply(this,arguments);if(started)ui('c_turn')};
const _acFlip=flip;flip=function(){_acFlip.apply(this,arguments);if(started)ui('c_turn',{rate:1.12})};
const _acAct=act;act=function(x,y,first,dir){const b=tool==='belt'&&started?laneB(x,y):null,d=b?b.d:0,r=_acAct.apply(this,arguments);if(b&&r===b&&b.d!==d)snd('c_turn',{at:acAt(b),vol:.7,rate:1.25});return r};
const _acBp=bpAddFrom;bpAddFrom=function(){const n=BPS.length,r=_acBp.apply(this,arguments);if(BPS.length>n)ui('c_bp');return r};
// ---------- menus ----------
{const _t=setTool;setTool=function(t){const was=tool,sh=frShape,mk=modK;_t.apply(this,arguments);if(started&&(was!==tool||(tool==='module'&&mk!==AC.mk)))ui('u_tool');AC.mk=modK};
 const _o=bmOpen;bmOpen=function(){const w=bm.open;_o.apply(this,arguments);if(!w&&bm.open)ui('u_open')};const _c=bmClose;bmClose=function(){const w=bm.open;_c.apply(this,arguments);if(w&&started)ui('u_shut')};
 const _s=setOpt;setOpt=function(){_s.apply(this,arguments);if(started)ui('u_set')};
 const _q=wbEnqueue;wbEnqueue=function(){const n=wbQ.length;_q.apply(this,arguments);if(wbQ.length>n)ui('u_queue')};
 const _h=hqAction;hqAction=function(a){const n=wbQ.length,r=_h.apply(this,arguments);if(wbQ.length>n)ui('u_queue');return r};
 // messages: errors while building get the "can't" clunk, events with a sound of their own stay quiet here
 const own=/Brownout|Raid in|Raid \d|inbound|come online|drew a raid|Tier \d|went down|Fabricator destroyed|ran dry|repaired|fitted|built|welded|Queued|blueprint|recovered|Salvaged|First raid in/i,_m=toast;
 toast=function(m,r){_m.apply(this,arguments);if(!started)return;const n=acNow();if(AC.place&&r){ui('c_no');return}if(own.test(m)||n-AC.toastT<.3||n-AC.startT<1.5)return;AC.toastT=n;snd(r?'u_warn':'u_msg')}}
const acMute=el=>!el||el.id==='act'||el.closest('#act,#jmp,#jump,#mix');
addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button,.tb,label.ck');if(acMute(b))return;const n=acNow();
 // panels answer on press with a made-up click, the real one that follows is the same press
 if(!e.isTrusted){AC.syn=b.textContent;AC.synT=n}else if(AC.syn===b.textContent&&n-AC.synT<1.5){AC.syn=null;return}
 setTimeout(()=>{if(acNow()-AC.uiT>.12)ui('u_click')},0)},true);
addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!e.target.closest)return;const b=e.target.closest('button,.tb');if(b===AC.hov)return;AC.hov=b;if(b&&!b.disabled&&!acMute(b))snd('u_hover')},true);
let acTick=0;addEventListener('input',e=>{if(e.target.type!=='range'||e.target.closest('#mix'))return;const n=acNow();if(n-acTick>.05){acTick=n;ui('u_tick',{rate:.85+.4*((+e.target.value-(+e.target.min||0))/((+e.target.max||100)-(+e.target.min||0)||1))})}},true);
$('bS').addEventListener('click',()=>ui('u_speed',{rate:.85+speed*.12}));
// a new shift (15-loop.js starts it): everything watched begins afresh
function acNew(){if(!started||AC.hq===hq)return;AC.hq=hq;AC.startT=AC.uiT=acNow();AC.px=P.x;AC.pz=P.z;AC.dead=false;AC.ground=true;AC.run=AC.air=0;AC.wasP=paused;AC.sel=null;AC.t=acNow();AC.st=1}
// the start sounds when you take over: after the opening, if there is one
function acStart(){if(!AC.st||typeof SHP!=='undefined'&&SHP.fly&&SHP.fly.intro)return;AC.st=0;AC.startT=AC.uiT=acNow();if(!snd('u_start'))SND.want='u_start'}
function acMenus(){acNew();acStart();if(started&&paused!==AC.wasP){if(AC.wasP!==undefined)ui(paused?'u_pause':'u_resume');AC.wasP=paused}
 const s=typeof sel!=='undefined'&&sel&&!sel.dead?sel:null;if(s!==AC.sel){if(started&&!over){if(s)ui('u_pan_open');else ui('u_pan_shut')}AC.sel=s}}
const _acRender=render;render=function(T,rdt){_acRender(T,rdt);if(!SND.ctx||!grid)return;try{acMenus();if(started&&!over){acPack();if(!paused)acBody();else AC.t=acNow()}else{sndLoop('low','p_low',false);acStill()}}catch(e){AC.err=e.message}};
