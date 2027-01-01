// ---------- leaving with the Hammer (roadmap phase 7) [gospel: the Hammer sets the Anvil down, waits in orbit and is called to pick it up; yours was knocked down far off. How it plays in detail is Claude's, slop] ----------
// The Anvil is the HQ, the Hammer the dropship that carries it. 99-hammer.js: the opening, the place where it came down, repairing it there. This file: calling it, holding out until it is here, leaving.
// Once repaired it waits in orbit (END.ham.up). Called from the HQ's panel it needs SHP.warm seconds to come down, and every fabricator hears it. Then it hovers over the Anvil: step inside and leave.
// The flight is a picture only: the world stands still, render() looks at it from the ground (SHP.fly, also used by the opening), and "Keep playing" goes on as if you had stayed.
// Saved in END: fit {part: 1}, ham {seen, up, clr}, eng = seconds until it is here (0 = here, null = not called), engW = waves sent.
const SHP={parts:[['shnoz','Thrust nozzle'],['shcoil','Drive coil'],['shnav','Navigation core']],warm:300,gap:35,lo:.6,hi:2,least:12,cap:150,fly:null,len:16,off:[0,0,0],hover:9,ask:0};
const hamSt=()=>END.ham||(END.ham={seen:0,up:0,clr:-1e9});
const shpFit=()=>SHP.parts.filter(([k])=>END.fit&&END.fit[k]).length,shpHas=k=>(pack[k]||0)+(inv[k]||0)>0,shpOn=()=>END.eng!==undefined&&END.eng!==null,shpUpNow=()=>!!hamSt().up,shpKnown=()=>!!hamSt().seen||shpUpNow()||shpFit()>0||SHP.parts.some(([k])=>shpHas(k)),shpClock=s=>{s=Math.ceil(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
// ---- it comes down ----
function shpWave(){const p=1-END.eng/SHP.warm;if(nests.length<2&&trOn())trPick(3);if(!nests.length){addNest();addNest()}const src=nests.slice().sort((a,b)=>Math.hypot(a.cx-hq.cx,a.cy-hq.cy)-Math.hypot(b.cx-hq.cx,b.cy-hq.cy)).slice(0,6);let L=[];try{L=evBuy(src,Math.min(SHP.cap,Math.max(SHP.least,threat()*(SHP.lo+(SHP.hi-SHP.lo)*p))))}catch(e){console.warn('launch wave:',e.message)}
 L.forEach(([t,n],i)=>spawnQ.push({t,at:time+i*Math.min(1,18/L.length),n}));END.engW=(END.engW||0)+1}
{const _s=step;step=function(dt){if(SHP.fly)return;_s(dt);if(over||!grid||!shpOn())return;waveT=Math.max(waveT,75);warned=false; // these waves take the place of raids
  if(END.eng>0){const was=END.eng;END.eng=Math.max(0,END.eng-dt);if((SHP.warm-END.eng)>=(END.engW||0)*SHP.gap)shpWave();if(was>60&&END.eng<=60)toast('The Hammer is 1 minute away',1);if(!END.eng){snd('w_tier');toast('The Hammer hovers over the Anvil. Step inside and press Leave at the HQ',1)}}
  else if((SHP.w=(SHP.w||0)+dt)>SHP.gap){SHP.w=0;shpWave()}}}
function shpStart(){END.eng=SHP.warm;END.engW=0;SHP.w=0;snd('w_go',{at:[hq.cx*S,4,hq.cy*S]});toast('The Hammer is on its way down, and every fabricator can hear your call. Hold the Anvil for '+Math.round(SHP.warm/60)+' minutes',1)}
function shpStop(){END.eng=null;toast('The Hammer goes back up. You can call it again at any time')}
// ---- at the HQ ----
function shpPanel(){if(!IT[SHP.parts[0][0]])return'';const n=shpFit(),up=shpUpNow();let h='<div class="lbl">The Hammer, your dropship'+(up?'':': '+n+' of 3 parts fitted')+'</div>';
 if(!up){h+='<div>'+hamWhere()+'</div>';if(!shpKnown())return h;
  for(const[k,t]of SHP.parts)h+=`<div class="shp">${ic(k)} ${t} ${END.fit&&END.fit[k]?'<b>fitted</b>':pack[k]>0?'<b>in your backpack</b>':inv[k]>0?`<button data-a="shtake" data-k="${k}">Take</button>`:'<i>lost: search crashed ships, 800 m and further out</i>'}</div>`;return h}
 h+=!shpOn()?'<div>It is repaired and waits in orbit. Called, it needs '+Math.round(SHP.warm/60)+' minutes to come down, and every fabricator will send what it can. Have loaded turrets round the HQ and about ten times the ammo of a usual raid.</div><div class="row"><button data-a="sheng">Call the Hammer</button></div>'
  :END.eng>0?`<div>The Hammer is here in <b>${shpClock(END.eng)}</b></div><div class="row"><button data-a="shoff">Send it back up</button></div>`:`<div>The Hammer hovers over the Anvil.${hqBay()?'':' Step inside to leave.'}</div><div class="row"><button data-a="shgo"${hqBay()?'':' disabled'}>Leave this world</button><button data-a="shoff">Send it back up</button></div>`;
 return h}
{const _p=hqPanel;hqPanel=function(){return shpPanel()+_p.apply(this,arguments)};
 const _a=hqAction;hqAction=function(a,k){if(!/^sh(take|eng|off|go)$/.test(a))return _a.apply(this,arguments);lastInfo='';
  if(!nearHQ()){toast('Get within '+HQ_REACH+' m of the HQ',1);return}
  if(a==='shtake'){if(!SHP.parts.some(p=>p[0]===k)||!(inv[k]>0))return;if(packAdd(k,1)>0){inv[k]--;snd('p_item')}else toast('No room in your backpack',1)}
  if(a==='sheng'&&shpUpNow()&&!shpOn())shpStart();if(a==='shoff'&&shpOn())shpStop();if(a==='shgo'&&shpOn()&&!END.eng&&hqBay())shpFly()}}
{const _g=endGoal;endGoal=function(){const L=_g();if(shpOn())L.unshift(END.eng>0?'Hold the Anvil: the Hammer is here in '+shpClock(END.eng):'The Hammer is here: step into the Anvil and leave');else if(shpUpNow())L.push('The Hammer waits in orbit: call it at the HQ');else if(shpKnown())L.push(hamGoal());return L};
 const _h=hud;hud=function(){_h.apply(this,arguments);if(TUT.on||!grid||!TIERS[tier]||END.known||!shpKnown())return;const h=$('goal').innerHTML+' · '+endGoal().join(' · ');if($('goal').innerHTML!==h)$('goal').innerHTML=h}}
// ---- a scene: F = {len, cam: [x, z] in metres and a true height if it isn't at eye height, run(F, dt) moves things and returns where to look [x, true height, z], done()} ----
function flyStart(F){actUp();for(const k in keys)keys[k]=0;sel=null;lastInfo='';if(MP.open)mapToggle(0);SHP.fly=Object.assign({t:0,shake:0},F);HQD.feed=[];document.body.classList.add('fly');let f=$('flyf');if(!f){f=document.createElement('div');f.id='flyf';document.body.append(f)}f.style.opacity=F.dark?1:0;let n=$('flyn');if(!n){n=document.createElement('div');n.id='flyn';document.body.append(n)}n.textContent=F.note||''}
function flyStop(){SHP.fly=null;FOGK=1;SHP.off=[0,0,0];document.body.classList.remove('fly');if($('flyf'))$('flyf').style.opacity=0;if($('flyn'))$('flyn').textContent=''}
// where the least is in the way, r metres from the HQ; want(angle) = what an angle costs besides
function flyCam(r,want){const c=[hq.cx*S,hq.cy*S];let best=null,bs=1e9;for(let i=0;i<24;i++){const a=i*PI/12+.1,x=c[0]+Math.cos(a)*r,z=c[1]+Math.sin(a)*r;let s=Math.abs(gY(x,z)-gY(...c))*2+want(a);for(let q=1;q<8;q++){const d=8+q*(r-3.4)/7,X=Math.floor((c[0]+Math.cos(a)*d)/S),Y=Math.floor((c[1]+Math.sin(a)*d)/S);if(grid.get(Y*W+X))s+=q>4?6:2;if(rock.get(Y*W+X))s+=8}if(s<bs){bs=s;best=[x,z]}}return best}
// ---- leaving: the Hammer settles on the Anvil, takes hold and climbs ----
const shpUp=t=>{const u=Math.max(0,t-4.5);return[.02*u**3,.62*u*u*Math.min(1,.35+u/6),0]};
function shpFly(){const c=[hq.cx*S,hq.cy*S],g=gY(...c);snd('h_shut',{at:[c[0],3,c[1]]});
 flyStart({len:SHP.len,cam:flyCam(29,a=>Math.abs(Math.abs(Math.cos(a))-.6)*14),done:shpEnd,run(F,dt){const t=F.t,o=SHP.off=shpUp(t),q=plS(0,2.8,t),h=SHP.hover*(1-q)+.06*Math.sin(t*2)*(1-q),k=t<3?.45:Math.min(1,.45+(t-3)/2.5);if(t>=2.8&&!F.lock){F.lock=1;snd('c_fit',{at:[c[0],6,c[1]]});snd('d_plate',{at:[c[0],6,c[1]],vol:.8});F.shake=.6}
  F.shake=Math.max(F.shake-dt*1.5,t>3.5?.9*Math.max(0,1-o[1]/60):0);HAM.pose={p:[c[0]+o[0],g+h+o[1],c[1]],yaw:0,pitch:.02*Math.min(3,Math.max(0,t-6)),roll:0,k,main:Math.max(0,Math.min(1,(t-6)/3)),g:1-plS(6.6,9,t)};return[c[0]+o[0]*.8,g+4.6+o[1]*1+h*.4,c[1]]}})}
function shpEnd(){flyStop();document.body.classList.add('fly');$('flyf').style.opacity=1;HAM.pose=null;HQD.open=[0,0];END.eng=null;END.won.ship=time;endShow('ship');const g=$('go'),_o=g.onclick;g.textContent='Keep playing, as if you had stayed';g.onclick=()=>{_o();flyStop()}}
END_TXT.ship=['You leave','The Hammer climbs out of the dust with the Anvil in its grip, and the ground lets go. Down there your machines go on working for a while, until the Tide finds them. Up here it is quiet. You are one more light among many, and nobody is looking for one light.'];
// the Anvil and all that is bolted to it moves by SHP.off
{const _d=hqDraw;hqDraw=function(b,T){const o=SHP.off;if(!SHP.fly)return _d.apply(this,arguments);const _p=txPut;txPut=function(key,A,...r){const B=A.slice();for(let i=0;i<3;i++)B[9+i]+=o[i];_p(key,B,...r)};try{return _d.apply(this,arguments)}finally{txPut=_p}};
 const _o=hqDoors;hqDoors=function(){if(!SHP.fly)return _o();for(const i of[0,1])HQD.open[i]=SHP.fly.doors?SHP.fly.doors(SHP.fly.t):Math.max(0,HQD.open[i]-.012)};
 const _z=zapDraw;zapDraw=function(){if(!SHP.fly)return _z.apply(this,arguments)};const _f=fire;fire=function(){if(!SHP.fly)return _f.apply(this,arguments)};const _m=movePlayer;movePlayer=function(dt){if(!SHP.fly)return _m(dt)};
 const _k=damage;damage=function(){if(!SHP.fly)return _k.apply(this,arguments)};
 const _r=render;render=function(T,rdt){const F=SHP.fly,dt=paused?0:Math.min(.1,rdt||0);if(!F){if(grid&&started)hamTick(dt);return _r.apply(this,arguments)}
  if(F.wait&&F.wait())F.t=0;else{F.t+=dt+(F.intro&&F.t>.1?dtLag:0);dtLag=0}if(F.space&&F.space(F,dt))return;const K=[P.x,P.y,P.z,P.yaw,P.pitch,P.dead],L=F.run(F,dt),sh=.02*F.shake;P.x=F.cam[0];P.z=F.cam[1];P.y=F.cam[2]===undefined?0:F.cam[2]-1.7-gY(P.x,P.z);P.dead=0;const ey=1.7+P.y+gY(P.x,P.z),dx=L[0]-P.x,dz=L[2]-P.z;P.yaw=Math.atan2(-dx,-dz)+efR(-sh,sh)*.4;P.pitch=Math.max(-1,Math.min(1.35,Math.atan2(L[1]-ey,Math.hypot(dx,dz))))+efR(-sh,sh)*.4;hamFx(dt);
  try{_r.apply(this,arguments)}finally{[P.x,P.y,P.z,P.yaw,P.pitch,P.dead]=K}
  $('flyf').style.opacity=F.dark?Math.max(0,1-(F.t-(F.sp||0))/.8,Math.min(1,(F.t-F.len+.7)/.6)):F.t<.5?F.t*2:F.t<1.1?Math.max(0,1-(F.t-.5)/.6):Math.max(0,Math.min(1,(F.t-F.len+2.4)/2));if(F.t>=F.len)F.done()};
 // its roar: the flamethrower's, deeper
 const _q=render;render=function(){_q.apply(this,arguments);if(!SND.ctx||!grid)return;const p=HAM.pose,on=started&&!over&&!paused&&p&&p.k>.02;sndLoop('shp','g_flame',!!on,on?{at:p.p,vol:2.2*Math.min(1,.2+p.k*.8),rate:.5+.12*(p.main||0),fade:.3}:{fade:.4})}}
// a new or loaded world stands on the ground
{const _n=newGame;newGame=function(){flyStop();SHP.w=0;return _n.apply(this,arguments)}}
