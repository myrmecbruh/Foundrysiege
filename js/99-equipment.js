// ---------- player equipment ----------
// [gospel] (user, Dec 26): "player equipment, researchable and craftable: look at inspo games", and recipes are learned from ruins (picked on a card). The six pieces, slots, costs and every number are [slop].
// Searching a ruin (99-ruins.js) teaches the next recipe of EQ_L you don't know: your first supply pod one, then every ship and outpost one. Then the HQ workbench makes it; you pick it up by being near the HQ, and it takes no room in the backpack.
// One piece a slot. The backpack view (Tab) shows the slots: number keys or a tap change what is in them. EQ.own, on, kn belong to the player (saved with the player), names of pieces are never renamed: they are in saves.
// eqHas(what) = a piece that gives `what` is owned and worn. Other files ask only that ('overhead': 99-overhead.js).
const EQ_S={sight:'Sight',back:'Back',core:'Core',zap:'Zapper',belt:'Belt'};
const EQ_L={
 eqspot:{n:'Spotter',s:'sight',g:'overhead',c:'#8fc24a',tm:20,in:{ic:4,motor:3,arm:4,wire:10},d:()=>`Camera drone on a cable. Opens the overhead build view: ${isTouch()?'the Top button':KL('q')}`},
 eqdrill:{n:'Drill head',s:'zap',g:'mine',c:'#ff9a3c',tm:15,in:{motor:2,gear:6,arm:6},d:()=>'The Zapper mines ore half again as fast'},
 eqstride:{n:'Stride drive',s:'back',g:'run',c:'#6ab0ff',tm:20,in:{motor:6,gear:10,steel:4},d:()=>'You move 35% faster and jump higher'},
 eqprosp:{n:'Prospector',s:'sight',g:'seek',c:'#c9a0ff',tm:20,in:{ic:8,quartz:4,wire:10},d:()=>'Points to the nearest deposit of the ore you choose, on the compass'},
 eqshield:{n:'Shield plates',s:'core',g:'shield',c:'#e0564a',tm:30,in:{lm:10,steel:8,cell:1},d:()=>`Take the first ${EQ.SH} damage, then recharge`},
 eqlift:{n:'Lift pack',s:'back',g:'lift',c:'#ffd76a',tm:30,in:{steel:8,motor:4,tank:1,resin:4},d:()=>`Hold ${isTouch()?'the Lift button':KL(' ')} in the air to climb. Burns resin from your backpack`},
 // the second set (user, Dec 27: "Start them all"): what they do is in 99-gear.js, details and numbers [slop]. use = a belt item: made in twos, carried up to EQ.MAX of a kind, gone when used
 eqwinch:{n:'Grapple winch',s:'back',g:'hook',c:'#8fc24a',tm:25,in:{motor:4,steel:8,wire:20},d:()=>`${isTouch()?'The Hook button':KL('z')} fires a hook at what you aim at, up to ${GR.HR} m away, and reels you there`},
 eqglide:{n:'Glider frame',s:'back',g:'glide',c:'#c8b07a',tm:20,in:{steel:6,arm:6,wire:10},d:()=>`Hold ${isTouch()?'the Glide button':KL(' ')} while you fall to glide. Needs no fuel`},
 eqrack:{n:'Drone rack',s:'back',g:'rack',c:'#8fc24a',tm:30,in:{motor:6,ic:6,steel:8},d:()=>'Carries two Imps. They bring parts from your backpack to ghosts near you, and fetch what lies about'},
 eqwelds:{n:'Wide welder',s:'zap',g:'wide',c:'#ffe14d',tm:20,in:{ic:4,wire:20,steel:6},d:()=>`The Zapper also welds what stands within ${GR.WR} m of the machine you aim at`},
 eqarcs:{n:'Arc splitter',s:'zap',g:'arcs',c:'#e0564a',tm:25,in:{wire:30,ic:6,quartz:2},d:()=>'Each hit of the Zapper jumps to two more enemies'},
 eqharp:{n:'Harpoon',s:'zap',g:'harp',c:'#8fc24a',tm:20,in:{motor:3,steel:6,wire:10},d:()=>'The Zapper drags small enemies towards you, and brings loose items to you when you hit them'},
 eqrange:{n:'Rangefinder',s:'sight',g:'range',c:'#e0564a',tm:20,in:{ic:6,quartz:2,arm:4},d:()=>`Shows every enemy within ${GR.RR} m through walls, with its health`},
 eqfault:{n:'Fault finder',s:'sight',g:'fault',c:'#ffe14d',tm:20,in:{ic:6,wire:16,arm:4},d:()=>`Marks machines within ${GR.FR} m that stand still, and says why`},
 eqtap:{n:'Power tap',s:'core',g:'tap',c:'#ffe14d',tm:25,in:{cell:1,wire:20,ic:4},d:()=>'Charges drones near you, and runs the machine you stand at when it has no power'},
 eqheat:{n:'Heat jacket',s:'core',g:'heat',c:'#6ab0ff',tm:30,in:{steel:10,lm:6,wire:10},d:()=>'Lava does not burn you, and no liquid slows you down'},
 eqdecoy:{n:'Decoy beacon',s:'core',g:'decoy',c:'#e0564a',tm:25,in:{motor:2,ic:4,wire:10},d:()=>`${isTouch()?'The Decoy button':KL('k')} puts it down: enemies near it go for it instead of you`},
 eqpatch:{n:'Repair charge',s:'belt',g:'patch',use:1,c:'#ffe14d',tm:10,in:{steel:2,wire:4,fe:4},d:()=>`${isTouch()?'The belt button':KL('j')} mends every machine within ${GR.PR} m. Used up`},
 eqmineb:{n:'Mine',s:'belt',g:'mineb',use:1,c:'#e0564a',tm:10,in:{steel:2,am:10,coal:4},d:()=>`${isTouch()?'The belt button':KL('j')} lays it where you stand. It goes off under the first enemy`},
 eqflareb:{n:'Drone flare',s:'belt',g:'flareb',use:1,c:'#8fc24a',tm:8,in:{coal:4,cu:4,wire:2},d:()=>`${isTouch()?'The belt button':KL('j')} calls your free drones to you for a minute`}};
// in the game: the pieces whose look the user has picked (Dec 26: the first six; Dec 27: ten more). A new piece joins EQ_NOW once its look is; /?all, for tests, has it before
const EQ_NOW=['eqspot','eqdrill','eqstride','eqprosp','eqshield','eqlift','eqwinch','eqwelds','eqarcs','eqharp','eqrange','eqfault','eqheat','eqpatch','eqmineb','eqflareb'],EQ_K=/[?&]all\b/.test(location.search)?Object.keys(EQ_L):Object.keys(EQ_L).filter(k=>EQ_NOW.includes(k)),EQ_SK=Object.keys(EQ_S).filter(s=>EQ_K.some(k=>EQ_L[k].s===s));
// SH shield strength, SW seconds without a hit before it recharges, SR a second; FT seconds of lift on one resin; SEE chunks the prospector reaches
const EQ={SH:60,SW:6,SR:12,FT:2.6,RUN:1.35,JUMP:10,SEE:8,MAX:6,n:{},chips:[],kn:{},own:{},on:{},seek:'io',sh:0,ft:0,up:false,f:null,scan:null,html:''};
const eqWorn=g=>{for(const s in EQ.on){const k=EQ.on[s];if(k&&EQ.own[k]&&EQ_L[k].g===g)return k}return null};function eqHas(g){return !!eqWorn(g)}
for(const k of EQ_K){const q=EQ_L[k];IT[k]={n:q.n,c:q.c};COL[k]=hx(q.c);ICON[k]='tx/ic_'+(EQ_NOW.includes(k)?k:'eqspot')+'.webp';const cv=ICV[k]=document.createElement('canvas');cv.width=cv.height=48;const i=new Image();i.onload=()=>cv.getContext('2d').drawImage(i,0,0,48,48);i.src=ICON[k];
 Object.defineProperty(WB,k,{value:{in:q.in,k:q.use?2:1,tm:q.tm},enumerable:false,configurable:true})} // not enumerable = not listed on the bench, yet a queue from a save still finds it
// the bench lists what you know and neither have nor are making
function eqBench(){for(const k of EQ_K){const e=!!EQ.kn[k]&&(EQ_L[k].use?(EQ.n[k]||0)+2<=EQ.MAX:!EQ.own[k])&&!(inv[k]>0)&&!wbQ.includes(k);if(Object.prototype.propertyIsEnumerable.call(WB,k)!==e)Object.defineProperty(WB,k,{enumerable:e})}}
function eqLearn(){const k=EQ_K.find(k=>!EQ.kn[k]);if(!k)return null;EQ.kn[k]=1;eqBench();return k}
// how many recipes a set of searched ruins has taught: the first pod and every ship and outpost
const eqDue=()=>{let pod=0,big=0;for(const key in RU.got){const s=RU.seen[key];if(!s)continue;if(ruPod(s[0]))pod=1;else big++}return Math.min(EQ_K.length,pod+big)};
{const _o=ruOpen;ruOpen=function(m){_o.apply(this,arguments);if(!RU.got[m.key])return;while(Object.keys(EQ.kn).length<eqDue()){const k=eqLearn();if(!k)break;setTimeout(()=>{if(EQ.kn[k])toast(`Recipe found: ${ic(k)} <b>${IT[k].n}</b>. ${EQ_L[k].d()}. Make it at the HQ workbench`)},900)}}}
// ---------- owning and wearing ----------
function eqWear(s,k){if(k&&(!EQ.own[k]||EQ_L[k].s!==s))return;EQ.on[s]=k||null;EQ.sh=Math.min(EQ.sh,eqHas('shield')?EQ.SH:0);if(!eqHas('seek'))EQ.f=EQ.scan=null;EQ.html='';lastInfo=''}
const eqOf=s=>EQ_K.filter(k=>EQ.own[k]&&EQ_L[k].s===s);
// the next piece for this slot, nothing after the last
function eqNext(s){const l=eqOf(s);if(!l.length)return;const i=l.indexOf(EQ.on[s]);eqWear(s,i+1<l.length?l[i+1]:null)}
const EQ_ORE=()=>['io','co','coal',...RAWS];
function eqSeek(){const l=EQ_ORE();EQ.seek=l[(l.indexOf(EQ.seek)+1)%l.length];EQ.f=EQ.scan=null;EQ.html=''}
function eqTake(){for(const k of EQ_K)if(inv[k]>0){const n=inv[k],had=EQ.own[k];inv[k]=0;EQ.own[k]=1;if(EQ_L[k].use){EQ.n[k]=Math.min(EQ.MAX,(EQ.n[k]||0)+n);if(had){eqBench();EQ.html='';toast(`${ic(k)} ${IT[k].n}: ${EQ.n[k]} on you`);continue}}const s=EQ_L[k].s,free=!EQ.on[s];if(free)eqWear(s,k);eqBench();EQ.html='';toast(`${ic(k)} <b>${IT[k].n}</b> ${free?'is on. ':'is in your pack: open it to change your '+EQ_S[s].toLowerCase()+' slot. '}${EQ_L[k].d()}`)}}
// ---------- what they do ----------
// drill head: every other hit on ore counts twice (three hits make one ore)
{const _f=fire;fire=function(){const h=mineHits,r=_f.apply(this,arguments);if(h===0&&mineHits===1&&eqHas('mine'))mineHits=2;return r}}
// shield plates
{const _h=hurtPlayer;hurtPlayer=function(d,...a){if(P.dead>0||!(EQ.sh>0)||!eqHas('shield'))return _h.call(this,d,...a);const t=Math.min(EQ.sh,d);EQ.sh-=t;EQ.st=0;if(d-t>0)return _h.call(this,d-t,...a);P.hurtFx=Math.max(P.hurtFx,.35);if(EQ.sh<=0)toast('Shield plates are down',1)}}
// stride drive and lift pack
const eqJump=()=>keys[' ']||EQ.btn;
{const _m=movePlayer;movePlayer=function(dt){const run=eqHas('run'),b=BOON.run;if(run){BOON.run=b*EQ.RUN;if(P.vy===7.5)P.vy=EQ.JUMP}
  EQ.up=false;if(eqHas('lift')&&!(P.dead>0)&&!OH.on){const res=(pack.resin||0)>0;
   if(P.ground){EQ.air=0;if(EQ.ft<=0&&res){pack.resin--;if(!pack.resin)delete pack.resin;EQ.ft=EQ.FT}if(EQ.btn&&EQ.ft>0){P.vy=7.5}}
   else{EQ.air=(EQ.air||0)+dt;if(eqJump()&&EQ.air>.22&&EQ.ft>0){EQ.up=true;EQ.ft=Math.max(0,EQ.ft-dt);P.vy=Math.min(6,P.vy+(22+26)*dt)}}}
  try{return _m.apply(this,arguments)}finally{BOON.run=b}}}
// prospector: nearest deposit in ring after ring of chunks, about a millisecond a step
function eqScan(){const s=EQ.scan;if(!s)return;const t0=performance.now();while(s.i<s.l.length&&performance.now()-t0<1){const[x,y,r]=s.l[s.i++];if(s.b&&s.b[2]<(r-1)*CM){s.i=s.l.length;break}for(const[a,b,t]of mpOre(s.x+x,s.y+y))if(t===s.t){const d=Math.hypot((a+.5)*S-P.x,(b+.5)*S-P.z);if(!s.b||d<s.b[2])s.b=[(a+.5)*S,(b+.5)*S,d]}}
 if(s.i>=s.l.length){EQ.f=s.b||0;EQ.scan=null;EQ.wait=2}}
const EQ_R=[];for(let y=-EQ.SEE;y<=EQ.SEE;y++)for(let x=-EQ.SEE;x<=EQ.SEE;x++)EQ_R.push([x,y,Math.max(Math.abs(x),Math.abs(y))]);EQ_R.sort((a,b)=>a[2]-b[2]);
{const _s=step;step=function(dt){_s(dt);eqStep(dt)}}
// what is on you: runs on every player's own machine
function eqStep(dt){if(over||!grid||!hq)return;if(nearHQ())eqTake();eqBench();
  if(eqHas('shield')){EQ.st=(EQ.st||0)+dt;if(P.dead>0)EQ.sh=0;else if(EQ.st>EQ.SW)EQ.sh=Math.min(EQ.SH,EQ.sh+EQ.SR*dt)}
  if(eqHas('seek')){if(EQ.scan)eqScan();else if((EQ.wait=(EQ.wait||0)-dt)<=0)EQ.scan={t:EQ.seek,l:EQ_R,i:0,b:null,x:Math.floor(P.x/CM),y:Math.floor(P.z/CM)}}}
{const _h=cpMark;let on=false;cpMark=function(n,x,z,left,c,k){n=_h.apply(this,arguments);if(on||!left||!EQ.f||!eqHas('seek')||n>=CP.MAX)return n;on=true;try{return _h(n,EQ.f[0],EQ.f[1],false,EQ.seek==='coal'?[.8,.84,.9]:COL[EQ.seek],1.4)}finally{on=false}}}
// ---------- on the screen ----------
const eqChip=document.createElement('span');eqChip.className='chip';eqChip.id='hEq';$('hYou').after(eqChip);
const eqBt=document.createElement('button');eqBt.id='eqL';eqBt.textContent='Lift';eqBt.setAttribute('aria-label','Hold to climb');document.body.appendChild(eqBt);
for(const[t,v]of[['pointerdown',1],['pointerup',0],['pointercancel',0],['lostpointercapture',0]])eqBt.addEventListener(t,e=>{e.preventDefault();e.stopPropagation();if(v)try{eqBt.setPointerCapture(e.pointerId)}catch(_){}EQ.btn=!!v});
function eqHud(){const L=[];if(eqHas('shield'))L.push('Shield '+Math.ceil(EQ.sh));if(eqHas('lift'))L.push(EQ.ft>0||pack.resin>0?`Lift ${Math.round(EQ.ft/EQ.FT*100)}% ${ic('resin')}${pack.resin||0}`:'Lift: no resin');
 if(eqHas('seek'))L.push(ic(EQ.seek)+' '+(EQ.f?Math.round(Math.hypot(EQ.f[0]-P.x,EQ.f[1]-P.z)/10)*10+' m':EQ.f===0?'none near':'…'));for(const f of EQ.chips)f(L);const h=L.join(' · ');if(eqChip._h!==h){eqChip._h=h;eqChip.innerHTML=h;eqChip.style.display=h?'':'none'}
 eqBt.style.display=isTouch()&&eqHas('lift')&&started&&!over&&!OH.on&&!(BP.v>0)&&!MP.open?'block':'none'}
{const _h=hud;hud=function(){_h();eqHud()}}
// the slots, under the open backpack
const eqRow=document.createElement('div');eqRow.id='eqr';eqRow.setAttribute('role','group');eqRow.setAttribute('aria-label','Equipment');document.body.appendChild(eqRow);
function eqSlots(){const show=BP.want&&BP.o>.4&&started&&!over;if(!show){if(eqRow._on){eqRow._on=0;eqRow.style.display='none'}return}
 const key=JSON.stringify([EQ.own,EQ.on,EQ.kn,EQ.seek,EQ.n]);if(EQ.html!==key){EQ.html=key;const any=Object.keys(EQ.own).length;
  eqRow.innerHTML=any?EQ_SK.map((s,i)=>{const l=eqOf(s),k=EQ.on[s];return`<button data-s="${s}"${l.length?'':' disabled'} title="${k?EQ_L[k].d():EQ_S[s]}"><i>${i+1}</i>${k?ic(k):'<span class="em"></span>'}<span><b>${EQ_S[s]}</b>${k?IT[k].n+(EQ_L[k].use?' ×'+(EQ.n[k]||0):''):l.length?'Nothing on':'Empty'}</span></button>`}).join('')+(eqHas('seek')?`<button data-s="seek" title="Ore the Prospector points to"><i>${EQ_SK.length+1}</i>${ic(EQ.seek)}<span><b>Seeks</b>${IT[EQ.seek].n}</span></button>`:'')
   :`<p>${Object.keys(EQ.kn).length?'Make equipment at the HQ workbench: you know '+Object.keys(EQ.kn).map(k=>IT[k].n).join(', '):'No equipment yet. Recipes lie in ruins: supply pods from 450 m out, ships and outposts further away'}</p>`}
 if(!eqRow._on){eqRow._on=1;eqRow.style.display='flex'}}
const eqDo=s=>s==='seek'?eqHas('seek')&&eqSeek():eqNext(s);
eqRow.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(b&&!b.disabled){b.blur();eqDo(b.dataset.s)}});
// the number keys while the pack is open; called by the hotbar's key listener (29-needs.js), true = used
function eqKey(k,rep){if(!(BP.want&&started&&!over)||!/^[0-9]$/.test(k))return false;const s=[...EQ_SK,'seek'][+k-1];if(s&&!rep)eqDo(s);return true}
{const _r=render;render=function(){const r=_r.apply(this,arguments);eqSlots();return r}}
{const _p=hqPanel;hqPanel=function(){const h=_p(),l=EQ_K.filter(k=>EQ.kn[k]);return l.length?h+'<div class="lbl">Your equipment</div>'+l.map(k=>`<div>${ic(k)} <b>${IT[k].n}</b>${EQ.own[k]?EQ.on[EQ_L[k].s]===k?' (worn)':' (in your pack)':''}: ${EQ_L[k].d()}</div>`).join(''):h}}
// ---------- saving ----------
const eqClear=()=>{Object.assign(EQ,{n:{},kn:{},own:{},on:{},seek:'io',sh:0,ft:0,up:false,f:null,scan:null,html:'',st:0,btn:false});eqBench()};
{const _n=newGame;newGame=function(){eqClear();const r=_n.apply(this,arguments);for(const k of EQ_K)inv[k]=0;eqBench();return r};
 const _w=svMake;svMake=function(){const r=_w.apply(this,arguments);r.players[0].equip={kn:{...EQ.kn},own:{...EQ.own},on:{...EQ.on},seek:EQ.seek,ft:EQ.ft,n:{...EQ.n}};return r};
 const _a=svApply;svApply=function(s){eqClear();const r=_a.apply(this,arguments),q=s&&s.players&&s.players[0].equip;for(const k of EQ_K)inv[k]=inv[k]||0;
  if(q){for(const f of['kn','own'])for(const k in q[f]||{})if(EQ_K.includes(k))EQ[f][k]=1;for(const s in q.on||{})if(EQ_S[s]&&EQ.own[q.on[s]])EQ.on[s]=q.on[s];if(EQ_ORE().includes(q.seek))EQ.seek=q.seek;EQ.ft=+q.ft||0;for(const k in q.n||{})if(EQ.own[k])EQ.n[k]=Math.min(EQ.MAX,+q.n[k]||0)}
  while(Object.keys(EQ.kn).length<eqDue()&&eqLearn());eqBench();return r}} // ruins searched before v2.83 count too
