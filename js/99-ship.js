// ---------- leaving: repair the dropship and go (roadmap phase 7) [gospel: one of the three endings; every step of it is Claude's choice, slop] ----------
// Three parts lost in the crash lie in ruins out in the world (99-ruins.js; they are never made in the factory [gospel]). Each is fitted at the HQ, which is the dropship.
// With all three in, the engines can be started: they warm up for SHP.warm seconds, and every fabricator hears them. Then you step into the bay and leave.
// The flight is a picture only: the world stands still, render() looks at the ship from the ground, and "Keep playing" goes on as if you had stayed.
// Saved in END: fit {part: 1}, eng = seconds left to warm up (0 = ready, null = off), engW = waves sent.
const SHP={parts:[['shnoz','Thrust nozzle'],['shcoil','Drive coil'],['shnav','Navigation core']],warm:300,gap:35,lo:.6,hi:2,least:12,cap:150,fly:null,len:15,off:[0,0,0],pods:[[4.95,5.05],[4.95,-5.05],[-4.95,5.05],[-4.95,-5.05]],podY:1.95,ask:0};
const shpFit=()=>SHP.parts.filter(([k])=>END.fit&&END.fit[k]).length,shpHas=k=>(pack[k]||0)+(inv[k]||0)>0,shpOn=()=>END.eng!==undefined&&END.eng!==null,shpKnown=()=>shpFit()>0||SHP.parts.some(([k])=>shpHas(k)),shpClock=s=>{s=Math.ceil(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
// ---- the engines warm up ----
function shpWave(){const p=1-END.eng/SHP.warm;if(nests.length<2&&trOn())trPick(3);if(!nests.length){addNest();addNest()}const src=nests.slice().sort((a,b)=>Math.hypot(a.cx-hq.cx,a.cy-hq.cy)-Math.hypot(b.cx-hq.cx,b.cy-hq.cy)).slice(0,6);let L=[];try{L=evBuy(src,Math.min(SHP.cap,Math.max(SHP.least,threat()*(SHP.lo+(SHP.hi-SHP.lo)*p))))}catch(e){console.warn('launch wave:',e.message)}
 L.forEach(([t,n],i)=>spawnQ.push({t,at:time+i*Math.min(1,18/L.length),n}));END.engW=(END.engW||0)+1}
{const _s=step;step=function(dt){if(SHP.fly)return;_s(dt);if(over||!grid||!shpOn())return;waveT=Math.max(waveT,75);warned=false; // the engines' waves take the place of raids
  if(END.eng>0){const was=END.eng;END.eng=Math.max(0,END.eng-dt);if((SHP.warm-END.eng)>=(END.engW||0)*SHP.gap)shpWave();if(was>60&&END.eng<=60)toast('The engines are ready in 1 minute',1);if(!END.eng){snd('w_tier');toast('The engines are ready. Step into the bay and press Leave at the HQ',1)}}
  else if((SHP.w=(SHP.w||0)+dt)>SHP.gap){SHP.w=0;shpWave()}}}
function shpStart(){END.eng=SHP.warm;END.engW=0;SHP.w=0;snd('w_go',{at:[hq.cx*S,4,hq.cy*S]});toast('The engines are warming up, and every fabricator can hear them. Hold the HQ for '+Math.round(SHP.warm/60)+' minutes',1)}
function shpStop(){END.eng=null;toast('Engines off. You can start them again at any time')}
// ---- at the HQ ----
function shpPanel(){const n=shpFit(),L=[];if(!IT[SHP.parts[0][0]])return'';let h='<div class="lbl">Dropship repair: '+n+' of 3</div>';
 for(const[k,t]of SHP.parts)h+=`<div class="shp">${ic(k)} ${t} ${END.fit&&END.fit[k]?'<b>fitted</b>':shpHas(k)?`<button data-a="shfit" data-k="${k}">Fit</button>`:'<i>lost in the crash: search ruins, 800 m and further out</i>'}</div>`;
 if(n===3)h+=!shpOn()?'<div>Warming up takes '+Math.round(SHP.warm/60)+' minutes, and every fabricator will send what it can. Have loaded turrets round the HQ and about ten times the ammo of a usual raid.</div><div class="row"><button data-a="sheng">Start the engines</button></div>'
  :END.eng>0?`<div>Engines ready in <b>${shpClock(END.eng)}</b></div><div class="row"><button data-a="shoff">Shut them down</button></div>`:`<div>The engines are ready.${hqBay()?'':' Step into the bay to leave.'}</div><div class="row"><button data-a="shgo"${hqBay()?'':' disabled'}>Leave this world</button><button data-a="shoff">Shut them down</button></div>`;
 return h}
{const _p=hqPanel;hqPanel=function(){return shpPanel()+_p.apply(this,arguments)};
 const _a=hqAction;hqAction=function(a,k){if(!/^sh(fit|eng|off|go)$/.test(a))return _a.apply(this,arguments);lastInfo='';
  if(!nearHQ()){toast('Get within '+HQ_REACH+' m of the HQ',1);return}
  if(a==='shfit'){if(!SHP.parts.some(p=>p[0]===k)||END.fit&&END.fit[k]||!shpHas(k))return;if(pack[k]>0){if(!--pack[k])delete pack[k]}else inv[k]--;(END.fit=END.fit||{})[k]=1;snd('c_fit',{at:[hq.cx*S,2,hq.cy*S]});const n=shpFit();toast(IT[k].n+' fitted. '+(n<3?3-n+' to go':'The dropship can fly again: start its engines at the HQ'),n===3?1:0);if(n===3)snd('w_tier')}
  if(a==='sheng'&&shpFit()===3&&!shpOn())shpStart();if(a==='shoff'&&shpOn())shpStop();if(a==='shgo'&&shpOn()&&!END.eng&&hqBay())shpFly()}}
{const _g=endGoal;endGoal=function(){const L=_g();if(shpOn())L.unshift(END.eng>0?'Hold the HQ: engines ready in '+shpClock(END.eng):'Engines ready: step into the bay and leave');else if(shpKnown()){const n=shpFit();L.push(n<3?'Dropship: '+n+' of 3 parts fitted':'Dropship repaired: start its engines at the HQ')}return L};
 const _h=hud;hud=function(){_h.apply(this,arguments);if(TUT.on||!grid||!TIERS[tier]||END.known||!shpKnown())return;const h=$('goal').innerHTML+' · '+endGoal().join(' · ');if($('goal').innerHTML!==h)$('goal').innerHTML=h}}
// ---- the flight ----
function shpFly(){const B=hq,c=[B.cx*S,B.cy*S];let best=null,bs=1e9;
 // stand where the least is in the way
 for(let i=0;i<16;i++){const a=i*PI/8+.35,r=23,x=c[0]+Math.cos(a)*r,z=c[1]+Math.sin(a)*r;let s=Math.abs(gY(x,z)-gY(...c))*2+Math.abs(Math.abs(Math.cos(a))-.62)*14;for(let q=1;q<8;q++){const X=Math.floor((c[0]+Math.cos(a)*(8+q*2.8))/S),Y=Math.floor((c[1]+Math.sin(a)*(8+q*2.8))/S);if(grid.get(Y*W+X))s+=q>4?6:2;if(rock.get(Y*W+X))s+=8}if(s<bs){bs=s;best=[x,z]}}
 actUp();for(const k in keys)keys[k]=0;sel=null;lastInfo='';if(MP.open)mapToggle(0);SHP.fly={t:0,c,cam:best,e:0};HQD.feed=[];document.body.classList.add('fly');let f=$('flyf');if(!f){f=document.createElement('div');f.id='flyf';document.body.append(f)}f.style.opacity=0;snd('h_shut',{at:[c[0],3,c[1]]})}
// height: the engines build up for 3.5 s, then it climbs faster and faster and leans into its way
const shpUp=t=>{const u=Math.max(0,t-3.5);return[.02*u**3,.62*u*u*Math.min(1,.35+u/6),0]};
function shpEnd(){SHP.fly=null;SHP.off=[0,0,0];HQD.open=[0,0];END.eng=null;END.won.ship=time;endShow('ship');const g=$('go'),_o=g.onclick;g.textContent='Keep playing, as if you had stayed';g.onclick=()=>{_o();document.body.classList.remove('fly');$('flyf').style.opacity=0}}
END_TXT.ship=['You leave','The dropship climbs out of the dust, and the ground lets go. Down there your machines go on working for a while, until the swarm finds them. Up here it is quiet. You are one more light among many, and nobody is looking for one light.'];
// fire under the four engine pods. k = how hard they burn, 0..1
function shpFire(k,dt,o,fly){const M=SHP._e=SHP._e||{n:0};M.n+=dt*(fly?150:34)*k;const C=[1,.6,.26],g=gY(hq.cx*S,hq.cy*S),jet=zhReady();
 while(M.n>1){M.n--;const p=SHP.pods[Math.random()*4|0],x=hq.cx*S+p[0]+o[0],z=hq.cy*S+p[1]+o[2],y=SHP.podY+o[1];if(fly)wfxAdd(1,x+wrR(-.3,.3),y,z+wrR(-.3,.3),wrR(-1,1),-wrR(9,15)*k,wrR(-1,1),wrR(.3,.6),.6,1.5,[.4,.27,.17,.3]);else wfxAdd(1,x+wrR(-.15,.15),y,z+wrR(-.15,.15),wrR(-.3,.3),-wrR(3,5)*k,wrR(-.3,.3),wrR(.2,.35),.35,.7,[.4,.27,.17,.3]);
  // dust rolls away along the ground while the ship is low
  const h=o[1];if(h<16&&Math.random()<(fly?.55:.5)){const a=Math.random()*6.283,v=wrR(3,fly?11:4)*k*(1-h/20),q=wrR(.26,.36)/(fly?Math.max(.16,Math.min(1,.18+.82*EF.day)):1);wfxAdd(0,hq.cx*S+p[0]+Math.cos(a)*1.2,wrR(.3,.8),hq.cy*S+p[1]+Math.sin(a)*1.2,Math.cos(a)*v,wrR(.3,1.4),Math.sin(a)*v,wrR(2.4,4.5),wrR(.8,1.4),wrR(3,5.5)*(.6+.4*k),[q,q*.8,q*.64])}}
 for(const p of SHP.pods){const x=hq.cx*S+p[0]+o[0],z=hq.cy*S+p[1]+o[2],y=SHP.podY+o[1];if(jet)for(const[w,c]of[[.5,C],[.27,[1,.92,.72]]])mfJet('mz_jet',[x,y,z],[0,-1,0],(fly?3.6:1)*k*(.85+zhR()*.3),w*(.5+.5*k),c,.95,.05)}
 for(const s of[1,-1])dlHold([hq.cx*S+o[0]+s*4.95,SHP.podY-1+o[1],hq.cy*S+o[2]],fly?26:11,C,(fly?5:2.6)*k*(.9+zhR()*.2))}
// the ship and all that is bolted to it moves by SHP.off
{const _d=hqDraw;hqDraw=function(b,T){const o=SHP.off;if(!SHP.fly)return _d.apply(this,arguments);const _p=txPut;txPut=function(key,A,...r){const B=A.slice();for(let i=0;i<3;i++)B[9+i]+=o[i];_p(key,B,...r)};try{return _d.apply(this,arguments)}finally{txPut=_p}};
 const _o=hqDoors;hqDoors=function(){if(!SHP.fly)return _o();for(const i of[0,1])HQD.open[i]=Math.max(0,HQD.open[i]-.012)};
 const _z=zapDraw;zapDraw=function(){if(!SHP.fly)return _z.apply(this,arguments)};const _f=fire;fire=function(){if(!SHP.fly)return _f.apply(this,arguments)};const _m=movePlayer;movePlayer=function(dt){if(!SHP.fly)return _m(dt)};
 const _k=damage;damage=function(){if(!SHP.fly)return _k.apply(this,arguments)};
 const _r=render;render=function(T,rdt){const F=SHP.fly,dt=paused?0:Math.min(.1,rdt||0);if(!F){if(grid&&started&&!over&&shpOn()&&!paused){const k=1-END.eng/SHP.warm;if(Math.hypot(P.x-hq.cx*S,P.z-hq.cy*S)<130)try{shpFire(.12+.4*k,dt,SHP.off,false)}catch(e){if(!SHP.err)console.warn('engine fire:',SHP.err=e.message)}}return _r.apply(this,arguments)}
  F.t+=dt;const o=SHP.off=shpUp(F.t),k=Math.min(1,F.t/3),c=F.c,K=[P.x,P.y,P.z,P.yaw,P.pitch,P.dead];try{shpFire(.35+.65*k,dt,o,true)}catch(e){if(!SHP.err)console.warn('launch fire:',SHP.err=e.message)}
  const sh=F.t>1?.02*k*Math.max(0,1-o[1]/60):0;P.x=F.cam[0];P.z=F.cam[1];P.y=0;P.dead=0;const ey=1.7+gY(P.x,P.z),dx=c[0]+o[0]*.8-P.x,dz=c[1]-P.z;P.yaw=Math.atan2(-dx,-dz)+efR(-sh,sh)*.4;P.pitch=Math.min(1.35,Math.atan2(gY(...c)+3.2+o[1]-ey,Math.hypot(dx,dz)))+efR(-sh,sh)*.4;
  try{_r.apply(this,arguments)}finally{[P.x,P.y,P.z,P.yaw,P.pitch,P.dead]=K}
  $('flyf').style.opacity=F.t<.5?F.t*2:F.t<1.1?Math.max(0,1-(F.t-.5)/.6):Math.max(0,Math.min(1,(F.t-SHP.len+2.4)/2));if(F.t>=SHP.len)shpEnd()};
 // the roar: the flamethrower's, deeper
 const _q=render;render=function(){_q.apply(this,arguments);if(!SND.ctx||!grid)return;const F=SHP.fly,on=started&&!over&&!paused&&(F||shpOn());sndLoop('shp','g_flame',!!on,on?{at:[hq.cx*S+SHP.off[0],3+SHP.off[1],hq.cy*S],vol:F?2.2*Math.min(1,.3+F.t/3):.35+.5*(1-END.eng/SHP.warm),rate:F?.5+.12*Math.min(1,F.t/5):.42,fade:.3}:{fade:.4})}}
// a new or loaded world stands on the ground
{const _n=newGame;newGame=function(){SHP.fly=null;SHP.off=[0,0,0];SHP.w=0;document.body.classList.remove('fly');return _n.apply(this,arguments)}}
