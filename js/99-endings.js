// ---------- the endings (roadmap phase 7) [gospel: destroy the enemy core, repair the Hammer and leave, or expand without end; all open in the same world] ----------
// How each plays is Claude's choice [slop]. This file: the enemy core, where it stands and how it fights, and the card an ending shows.
// The core stands CORE.R tiles from the HQ, in a direction the map's seed picks, in the middle of a block of flat land kept free for it. coreAt() = its middle in tiles.
// Three wells round it feed it. While one stands, the core's horns are shut and nothing hurts it. Machines or players near it wake it: it lashes out and sends guards.
// The core and its wells look like fabricators to weapons (nest:1) but are not in `nests`, so raids never come from them: whatever aims, runs inside coreIn().
// Models and movements: js/99-core-data.js, -b- and -c-, from models/core/core.py and core_bc.py (Blender). Saved: SV_W.ending = END, and terrain.ck = which place was picked.
const CORE={k:0,R:600,hp:30000,well:5000,ring:17,wake:58,reach:18,lash:5.5,dmg:55,guard:38,most:36,mend:25,rage:.25,rageMax:4,live:false,near:false,t:0,g:8,l:3,p:[],dying:[],at:null,key:'',say:-99,open:9};
const endNew=()=>({known:0,dead:0,seen:0,hp:CORE.hp,w:[1,1,1].map(()=>CORE.well),won:{}});
let END=endNew();
// ---- where it is ----
function coreSpot(seed,k){const a=(hash(Math.abs(seed)%99991+4711)+k*.381966)*2*PI,B=2*CS;return[(Math.floor((HW/2+Math.cos(a)*CORE.R)/B)+.5)*B,(Math.floor((HH/2+Math.sin(a)*CORE.R)/B)+.5)*B]}
function coreAt(){const k=mapSeed+','+CORE.k;if(CORE.key!==k){CORE.key=k;CORE.at=coreSpot(mapSeed,CORE.k)}return CORE.at}
const coreBlk=(bx,by)=>{const c=coreAt();return c[0]===(bx*2+1)*CS&&c[1]===(by*2+1)*CS},coreCh=(cx,cy)=>coreBlk(Math.floor(cx/2),Math.floor(cy/2)),coreOff=(x,y)=>{const c=coreAt();return Math.hypot(x-c[0],y-c[1])};
// its land: flat, no stone or ore close by, landmarks only round the edge
{const _b=rgBlock;rgBlock=function(bx,by){return coreBlk(bx,by)?[]:_b(bx,by)};const _w=wtBlock;wtBlock=function(bx,by){return coreBlk(bx,by)?null:_w(bx,by)};
 const _p=rgPit;rgPit=function(cx,cy){return coreCh(cx,cy)?null:_p(cx,cy)};const _q=wtPond;wtPond=function(cx,cy){return coreCh(cx,cy)?null:_q(cx,cy)};
 const _n=chNodes;chNodes=function(cx,cy){const a=_n(cx,cy);return coreCh(cx,cy)?a.filter(q=>coreOff(q[0],q[1])>29):a};
 const _r=chRock;chRock=function(x,y){return coreOff(x,y)<27?false:_r(x,y)};
 const _m=rgMarksDo;rgMarksDo=function*(cx,cy,key){const l=yield*_m(cx,cy,key);if(!coreCh(cx,cy))return l;const g=l.filter(m=>m.feet.every(f=>coreOff(f[0]/S,f[1]/S)-f[2]/S>(m.wall?27:9))&&!(m.wall&&coreOff(m.feet[0][0]/S,m.feet[0][1]/S)<27+m.s/S&&[...rgTiles(m)].some(q=>coreOff(q[0],q[1])<27)));RG.land.set(key,g);return g}}
// ---- its parts, as targets ----
function coreMake(){const c=coreAt(),L=[];CORE.p=L;CORE.dying=[];CORE.live=CORE.near=false;CORE.t=0;CORE.g=8;CORE.waves=-1;CORE.l=3;CORE.open=9;if(END.dead)return;
 L.push({nest:1,core:1,x:Math.floor(c[0]),y:Math.floor(c[1]),cx:c[0],cy:c[1],hp:END.hp,mhp:CORE.hp,hit:0,th:7});
 END.w.forEach((h,i)=>{if(!(h>0))return;const a=hash(Math.abs(mapSeed)%9973+i)*.7+i*2*PI/3,x=c[0]+Math.cos(a)*CORE.ring,y=c[1]+Math.sin(a)*CORE.ring;L.push({nest:1,core:2,i,x:Math.floor(x),y:Math.floor(y),cx:x,cy:y,hp:h,mhp:CORE.well,hit:0,th:3.6})})}
const coreWells=()=>CORE.p.filter(q=>q.core===2).length,coreMain=()=>CORE.p.find(q=>q.core===1);
function coreIn(f){if(!CORE.live||!CORE.p.length)return f();const n=nests;nests=n.concat(CORE.p);try{return f()}finally{nests=n}}
{const _f=fire;fire=function(){return coreIn(()=>_f.apply(this,arguments))};const _z=zapSee;zapSee=function(){return coreIn(()=>_z.apply(this,arguments))};
 const _o=overlay;overlay=function(T){return coreIn(()=>_o(T))};const _u=upd;upd=function(b,dt){return CORE.live&&b.mods&&coreOff(b.cx,b.cy)<CORE.ring+22?coreIn(()=>_u(b,dt)):_u(b,dt)};
 const _c=floraCull;floraCull=function(){return coreIn(()=>_c.apply(this,arguments))};
 // the horns and the pearl can be hit, not only its foot
 const _r=raySph;raySph=function(o,f,c,r){if(r===1.5&&c[1]===.6&&CORE.live)for(const q of CORE.p)if(q.cx*S===c[0]&&q.cy*S===c[2]){let b=-1;for(const[y,s]of q.core===1?[[1.2,7],[9,5.6],[15,4]]:[[1,2.6],[3.4,1.4],[7,1.7]]){const t=_r(o,f,[c[0],y,c[2]],s);if(t>0&&(b<0||t<b))b=t}return b}return _r(o,f,c,r)};
 const _h=hurt;hurt=function(t,d,src){if(!t.core)return _h.apply(this,arguments);if(!(t.hp>0)||!CORE.p.includes(t))return;CORE.t=time;
  if(t.core===1&&coreWells()){if(time-CORE.say>14){CORE.say=time;toast('The core is shut. Destroy the '+coreWells()+' well'+(coreWells()>1?'s':'')+' that feed'+(coreWells()>1?'':'s')+' it first',1)}return}
  t.hp-=d;t.hit=.1;if(t.core===1)END.hp=t.hp;else END.w[t.i]=t.hp;if(wkGap('fab',.12))snd('e_fabhit',{at:[t.cx*S,3,t.cy*S]});if(t.hp<=0)coreFall(t)}
 const _p=canPlace;canPlace=function(t,x,y,d){for(const q of CORE.p)if(Math.hypot(q.cx-x-1,q.cy-y-1)<(q.core===1?8:4))return q.core===1?'Too close to the enemy core':'Too close to a well';return _p.apply(this,arguments)};
 const _m=movePlayer;movePlayer=function(dt){_m(dt);if(CORE.live&&P.dead<=0)for(const q of CORE.p){const r=q.core===1?8.6:2.7,x=P.x-q.cx*S,z=P.z-q.cy*S,l=Math.hypot(x,z);if(l<r){P.x=q.cx*S+(l>.01?x/l:1)*r;P.z=q.cy*S+(l>.01?z/l:0)*r}}}}
// ---- falling ----
function coreFx(x,z,y,n,s){SPT=0;try{dlFlash([x,y,z],30,DL_MAG,6,.5);efDrops(x,y,z,n,.16*s,5*s);efSp('flash','b',[x,y,z],[0,0,0],3*s,[1,.55,.95],1,.35,true,1.6);for(let i=0;i<n;i++)efSp('spark','st',[x,y,z],[efR(-9,9),efR(-2,9),efR(-9,9)],efR(.1,.2)*s,[1,.4,.92],1,efR(.5,1.1),true,0,1)}catch(e){console.warn('core effects:',e.message)}}
function coreFall(t){CORE.p.splice(CORE.p.indexOf(t),1);const x=t.cx*S,z=t.cy*S;snd('e_fabdie',{at:[x,4,z]});groundDirty=true;
 for(let i=0;i<(t.core===1?10:3);i++){const a=i*2.4,r=t.core===1?2+i*.35:1.5;lqDrop(t.cx+Math.cos(a)*r,t.cy+Math.sin(a)*r,t.core===1?12:6,time+2)}
 if(t.core===2){END.w[t.i]=0;coreFx(x,z,5,22,1);CORE.dying.push({k:'well',x,z,h:-t.x*.7,t:0,T:3.2});const n=coreWells();if(n)toast('A well runs dry. '+n+' left',1);else{CORE.open=0;toast('The last well runs dry and the core opens!',1);snd('w_new',{at:[x,8,z]})}return}
 END.hp=0;END.dead=1;END.won.core=time;coreFx(x,z,9.6,60,2.4);CORE.dying.push({k:'core_o',x,z,h:0,t:0,T:7.5,end:1});
 // everything it ran goes dark: guards, raiders and fabricators
 for(const e of enemies)if(!e.dead)hurt(e,1e9);const L=nests;nests=[];for(const n of L)efDie(n);ST().fab+=L.length;spawnQ=[];plan=null;warned=false;TH.raid=0;waveT=1200;groundDirty=flowDirty=true;toast('The enemy core is destroyed!')}
// ---- waking, guards and lashes: each pack of guards is stronger than the one before (rage), until everyone has gone, so a long siege with few guns fails ----
function coreGuards(){const c=coreMain();if(!c)return;const alive=enemies.filter(e=>e.gd===1&&!e.dead).length,B=Math.min(60,Math.max(10,threat()*.35))*Math.min(CORE.rageMax,1+CORE.rage*(CORE.waves=(CORE.waves||0)+1));if(alive>=CORE.most)return;
 coreIn(()=>{const v=evFam(c);v.said=null;v.next=null;let L;try{L=evBuy([c],B)}catch(e){console.warn('guards:',e.message);return}v.said=null;
  for(const[t]of L.slice(0,CORE.most-alive)){spawn(t,c);const e=enemies[enemies.length-1],a=Math.random()*2*PI,r=4.5+Math.random()*2;e.x=c.cx+Math.cos(a)*r;e.y=c.cy+Math.sin(a)*r;e.gd=1;e.fam=v.id}});evGrow()}
{const _e=updEnemy;updEnemy=function(e,dt){if(!e.gd)return _e(e,dt);if(e.hit>0)e.hit-=dt;const s=EN[e.t];
 if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)+dt;if(e.bt>=.5){e.bt-=.5;fltHurt(e,TUR.flame.burn*.5,'burn');if(e.dead)return}}
 const px=P.x/S,py=P.z/S,pd=P.dead>0?1e9:Math.hypot(px-e.x,py-e.y);
 if((e.rt=(e.rt||0)-dt)<=0||e.tg&&e.tg.dead){e.rt=1+Math.random();e.tg=null;let bd=40;for(const b of blds){if(b.dead||b===hq)continue;const d=Math.hypot(b.cx-e.x,b.cy-e.y);if(d<bd&&coreOff(b.cx,b.cy)<CORE.wake+12){bd=d;e.tg=b}}}
 if(pd<(e.tg?6:26)&&coreOff(px,py)<CORE.wake+12){if(pd<.45+s.r){e.ac-=dt;e.hd=Math.atan2(py-e.y,px-e.x);if(e.ac<=0){e.ac=s.rate;hurtPlayer(s.dmg*.6,e)}}else moveTo(e,px,py,dt);return}
 if(e.tg){const q=rectD(e,e.tg);if(q[2]<.45+s.r)bite(e,e.tg,dt);else moveTo(e,q[0],q[1],dt);return}
 const c=coreAt(),a=Math.atan2(e.y-c[1],e.x-c[0])+.35,r=11+(e.ph*7%5);moveTo(e,c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r,dt*.5)}}
function coreLash(c){const T=blds.filter(b=>!b.dead&&!b.ghost&&b!==hq&&Math.hypot(b.cx-c.cx,b.cy-c.cy)<CORE.reach).sort((a,b)=>Math.hypot(a.cx-c.cx,a.cy-c.cy)-Math.hypot(b.cx-c.cx,b.cy-c.cy)).slice(0,3),o=[c.cx*S,14,c.cy*S],pd=Math.hypot(P.x/S-c.cx,P.z/S-c.cy);let hit=false;
 const zap=(x,y,z)=>{hit=true;try{mfArc([o,[x,y,z]])}catch(e){}};for(const b of T){zap(b.cx*S,(BH[b.t]||1),b.cy*S);damage(b,CORE.dmg)}
 if(P.dead<=0&&pd<13){zap(P.x,P.y+1,P.z);hurtPlayer(22)}if(hit)snd('w_go',{at:o,vol:.5});return hit}
{const _s=step;step=function(dt){_s(dt);if(over)return;const c=coreMain(),d=pNear(coreOff,1);CORE.live=d<150;if(d<320)coreAsk(coreLook());
  if((CORE.nt=(CORE.nt||0)-dt)<=0){CORE.nt=.5;CORE.near=!!c&&(pNear(coreOff)<CORE.wake||blds.some(b=>b!==hq&&!b.ghost&&!b.dead&&coreOff(b.cx,b.cy)<CORE.wake-14));if(CORE.near)CORE.live=true;else if(c&&blds.some(b=>b!==hq&&coreOff(b.cx,b.cy)<CORE.wake))CORE.live=true;
   if(c&&!END.known&&d<110){END.known=1;toast('Something huge moves ahead: this must be the enemy core. It is on your map now',1);snd('w_new',{at:[c.cx*S,8,c.cy*S]})}}
  CORE.open+=dt;for(const q of CORE.dying){q.t+=dt;if(q.end&&q.t>=q.T+1.5&&!q.done){q.done=1;endShow('core')}}CORE.dying=CORE.dying.filter(q=>q.t<q.T||q.end&&!q.done);
  if(!c)return;for(const q of CORE.p)if(q.hit>0)q.hit-=dt;
  if(!CORE.near){CORE.g=Math.max(CORE.g,8);CORE.away=(CORE.away||0)+dt;if(CORE.away>12)CORE.waves=-1;if(CORE.away>12)for(const e of enemies)if(e.gd===1)e.dead=true; // back into the metal they came from
  }else{CORE.away=0;if((CORE.g-=dt)<=0){CORE.g=CORE.guard;coreGuards()}if((CORE.l-=dt)<=0){CORE.l=CORE.lash;coreLash(c)}}
  // left alone, what still stands mends slowly
  if(time-CORE.t>30)for(const q of CORE.p)if(q.hp<q.mhp){q.hp=Math.min(q.mhp,q.hp+CORE.mend*dt);if(q.core===1)END.hp=q.hp;else END.w[q.i]=q.hp}}}
// guards far away hold up neither the count of a raid nor mending at home
{const _t=thCheck;thCheck=function(){if(!enemies.some(e=>e.gd))return _t();const E=enemies;enemies=E.filter(e=>!e.gd);try{_t()}finally{enemies=E}}}
// ---- looks ----
// Three looks (A horns, B ring, C splash), each core with its own wells [the user wants all of them]; the map's seed picks one [slop]. Only the one in use is loaded.
const CORE_SET={},CORE_FILE={a:'js/99-core-data.js',b:'js/99-core-b-data.js',c:'js/99-core-c-data.js'},CORE_ASK={};
const coreLook=()=>CORE.look||'abc'[Math.abs(mapSeed)%997%3];
function coreInit(v){const[H,B]=CORE_SET[v];delete CORE_SET[v];const bin=Uint8Array.from(atob(B),c=>c.charCodeAt(0));for(const n in H){const k=n+v,well=n==='well',h={...H[n]},w=h.nb*12*(h.F+h.D);foeGrown(k,{h,bin,bones:new Uint16Array(bin.buffer,h.b,w),nerve:well?.012:.02,walk:0,loop:well?5:8,z:1});Object.assign(FOE_SET[k],{lod:well?[26,60,130]:[48,110,220],mid:well?3.5:9.5,loop:well?5:8})}
 MK_SH.core=[15,.9,'fabricator'];MK_SH.well=[4.6,.85,'fabricator']}
const coreAsk=v=>{if(CORE_ASK[v]||!gl||!FOE.ok)return;CORE_ASK[v]=1;txLateJs(CORE_FILE[v],()=>coreInit(v))};
function coreDraw(){if(!grid||coreOff(P.x/S,P.z/S)>260)return;const T=time,L=foeGlow,v=coreLook();if(!FOE.K['core_s'+v])return;
 for(const q of CORE.p){const x=q.cx*S,z=q.cy*S,well=q.core===2,ch=!well&&CORE.near&&CORE.l<1.3?1.6*(1.3-CORE.l):0,g=L(q.hp/q.mhp,T,q.x)*(!well&&coreWells()?.6:1)+ch;let k='well',ph=T/5+q.i*.37,dd=0;
  if(!well){k=coreWells()?'core_s':'core_o';ph=T/8;if(k==='core_o'&&CORE.open<4){k='core_s';ph=0;dd=Math.max(1e-3,CORE.open/4)}else if(k==='core_o')ph=(CORE.open-4)/8}
  foeAdd(k+v,x,0,z,well?-q.x*.7:0,ph,0,0,q.hit>0?.3:0,g,dd);mkShade(well?'well':'core',x,z,0,1);dlHold([x,well?6:9.6,z],well?16:34,DL_MAG,(well?3:5)*g)}
 for(const q of CORE.dying)if(q.t<q.T){const f=q.t/q.T;foeAdd(q.k+v,q.x,0,q.z,q.h,0,0,0,q.t<.12?.6:0,1.3*(1-f)+.1,Math.max(1e-3,f));dlHold([q.x,6*(1-f)+1,q.z],30,DL_MAG,5*(1-f))}}
{const _d=drawFoes;drawFoes=function(){coreDraw();return _d.apply(this,arguments)}}
// ---- the way there ----
const EN_WIND=['E','SE','S','SW','W','NW','N','NE'];
const endWay=(x,y)=>{const a=x-P.x/S,b=y-P.z/S;return(Math.round(Math.hypot(a,b)*S/10)*10).toLocaleString('en')+' m '+EN_WIND[mod(Math.round(Math.atan2(b,a)/(PI/4)),8)]};
// places the compass, the minimap and the map point at: [x, y, colour, name]
let endMarks=()=>END.known&&!END.dead?[[...coreAt(),'#ff4fe0','Enemy core']]:[];
{const _m=minimap;minimap=function(){_m();if(!grid)return;mc.save();for(const[x,y,c]of endMarks()){let a=(x-P.x/S)*2,b=(y-P.z/S)*2;const f=Math.min(1,134/Math.max(1,Math.abs(a)),86/Math.max(1,Math.abs(b)));a=144+a*f;b=96+b*f;mc.setTransform(1,0,0,1,0,0);mc.fillStyle=c;mc.strokeStyle='#000c';mc.lineWidth=2;mc.beginPath();mc.moveTo(a,b-8);mc.lineTo(a+7,b);mc.lineTo(a,b+8);mc.lineTo(a-7,b);mc.closePath();mc.fill();mc.stroke()}mc.restore()};
 const _d=mapDraw;mapDraw=function(){_d();const g=mapC;for(const[x,y,c,n]of endMarks()){let a=(x-MP.x)*MP.z+VW/2,b=(y-MP.y)*MP.z+VH/2;const in_=a>30&&b>30&&a<VW-30&&b<VH-60;if(!in_){const u=a-VW/2,v=b-VH/2,f=Math.min((VW/2-40)/Math.max(1,Math.abs(u)),(VH/2-70)/Math.max(1,Math.abs(v)));a=VW/2+u*f;b=VH/2+v*f}
  g.fillStyle=c;g.strokeStyle='#000c';g.lineWidth=2;g.beginPath();g.moveTo(a,b-11);g.lineTo(a+9,b);g.lineTo(a,b+11);g.lineTo(a-9,b);g.closePath();g.fill();g.stroke();g.font='600 12px system-ui,sans-serif';g.textAlign='center';const s=n+' · '+endWay(x,y);g.lineWidth=3;g.strokeText(s,a,b+26);g.fillStyle='#fff';g.fillText(s,a,b+26)}}}
// the Uplink no longer ends the game: it finds the core
win=function(){if(END.known||END.dead){if(!END.up){END.up=1}return}END.known=1;END.up=1;snd('w_new');toast('Uplink online. It traced the signal that runs the fabricators: the enemy core is '+endWay(...coreAt())+'. Follow the magenta mark, and bring turrets: the Zapper alone will hardly do',1)};
// the line at the top once tiers are done
let endGoal=()=>{const c=coreMain(),L=[];if(END.known&&c){const n=coreWells(),d=coreOff(P.x/S,P.z/S);L.push('Enemy core: '+(d<CORE.wake+20?(n?'destroy its '+n+' well'+(n>1?'s':''):Math.ceil(c.hp/c.mhp*100)+'% left'):endWay(c.cx,c.cy)))}else if(!END.known&&!TIERS[tier])L.push('Uplink: belt '+WIN+' '+ic('ic')+' into it to trace the enemy core');else if(END.dead)L.push('The enemy core is destroyed. Keep expanding');return L};
{const _h=hud;hud=function(){_h.apply(this,arguments);if(TUT.on||!grid)return;const L=endGoal();if(!L.length||TIERS[tier]&&!END.known)return;const h=(TIERS[tier]?$('goal').innerHTML+' · ':'')+L.join(' · ');if($('goal').innerHTML!==h)$('goal').innerHTML=h}}
// ---- the card of an ending: what you did, then go on in the same world or start over ----
const endTime=s=>{const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return h?h+' h '+m+' min':m+' min'};
let endRows=()=>[['Time in this world',endTime(time)],['Raids',waveN],['Enemies destroyed',kills.toLocaleString('en')],['Threat now',threat().toLocaleString('en')],['Best Threat survived',TH.best?TH.best.toLocaleString('en'):'none yet'],['Machines standing',blds.filter(b=>b.mods&&!b.ghost&&!b.dead).length]];
const END_TXT={core:['The core is dark','Every fabricator it ran has gone dark with it. For the first time since you landed, nothing is coming for you. It will not last: the machines are elsewhere too, and they will notice this silence. You have about 20 minutes before the next ones land.']};
const endTable=()=>'<table class="endt">'+endRows().map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')+'</table>';
function endShow(kind){const[h,p]=END_TXT[kind];saveGame();over=true;actUp();for(const k in keys)keys[k]=0;try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}snd('w_win');
 $('ov').innerHTML=`<div class="card endc"><h1>${h}</h1><p>${p}</p>${endTable()}<button id="go">Keep playing</button></div>`;$('ov').style.display='flex';$('go').onclick=()=>{$('ov').style.display='none';over=false;last=performance.now()}}
// ---- saving ----
SV_W.ending=[()=>END,v=>{END=Object.assign(endNew(),v||{});coreMake()}];
{const _n=newGame;newGame=function(){CORE.k=0;END=endNew();const r=_n.apply(this,arguments);coreMake();return r};
 const _t=svTerrain;svTerrain=function(){return{..._t(),ck:CORE.k}};const _s=svSetTerrain;svSetTerrain=function(t){CORE.k=t.ck||0;return _s(t)};
 // saves from before the core: it goes where nothing has been built
 const _a=svApply;svApply=function(s){const w=s.world;END=endNew();if(w.terrain.ck===undefined){const B=[...w.blds,...w.wrecks.map(q=>q[0])].filter(Boolean);let k=0;while(k<12){const c=coreSpot(w.mapSeed,k);if(!B.some(b=>Math.hypot(b.x-c[0],b.y-c[1])<110))break;k++}w.terrain.ck=k}const r=_a.apply(this,arguments);for(const e of enemies)if(e.gd)e.dead=true;coreMake();return r}}
if(TXL.all)for(const v in CORE_FILE)coreAsk(v);
