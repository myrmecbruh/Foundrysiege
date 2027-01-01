// ---------- what the second set of player equipment does ----------
// The user, Dec 27: "Start them all", to a list of eleven pieces and a fifth slot, the belt, for one-use items. That they exist is [gospel]; how each works, keys and every number here are [slop].
// The pieces are lines of EQ_L (99-equipment.js), and players get one once its key is in EQ_NOW. Everything here asks eqHas(...), so without the piece nothing changes.
// HR reach of the hook, HV its reeling speed; GV how fast you sink gliding, GF how much faster you go; RR, FR sight in metres; WR reach of the wide welder; AR arc jump, AD its damage;
// KR loot reach; TR reach of the tap to drones, TT seconds it runs a machine, TC seconds to fill it in power range; DR how far the decoy is heard, DH its health, DT how long it lasts, DC seconds until the next;
// LB what lava does a second without the jacket; PR repair reach; MR a mine's trigger, MB its blast, MD its damage; FT seconds a flare lasts; RK how far the rack's Imps go; DV how fast the decoy walks, DW how far from where you put it
const GR={HR:45,HV:16,GV:2.2,GF:2.1,RR:120,FR:90,WR:7,AR:10,AD:6,KR:40,TR:15,TT:180,TC:20,DR:45,DH:200,DT:30,DC:60,LB:14,PR:14,MR:2.2,MB:6,MD:70,FT:60,RK:35,DV:.8,DW:25,h:null,hc:0,gl:false,tq:1,tb:null,T:[],D:[],dc:0,m:[],fl:null,ft:0,F:[],t:0,lv:0,lt:-99,f:0,hit:null,btn:false};
// co-op (99-net.js): on a guest, work on many machines at once must be marked, else it is not sent; grTell passes on what only the host may do
const grG=()=>typeof NT!=='undefined'&&ntG(),grMark=b=>{if(grG()&&b!==hq){ntBase1(b);NT.hot.add(b)}},grTell=(...a)=>{if(grG())NT.ops.push(a)};
// The rack, the tap and the decoy work on the host for every player. A guest tells what it wears and carries (grSay, op 'eg'); p.eg: r rack, t tap, q charge in it, pk the pack, rm its free slots
const grMe=()=>grG()?NT.me:0,grId=p=>p===P?0:p.i,grSt=p=>p===P?stMe():Math.max(0,Math.floor((p.y+.6)/STH)),grTo=(p,x,z)=>Math.hypot(x-p.x,z-p.z);
const grEq=()=>({r:eqHas('rack')?1:0,t:eqHas('tap')?1:0,q:GR.tq>0?1:0,pk:eqHas('rack')?{...pack}:{},rm:eqHas('rack')?PACK_STACKS-packUsed():0}),grOf=p=>p===P?grEq():p.eg||{pk:{}};
function grSay(){const v=JSON.stringify(grEq());if(v===GR.said&&GR.saidTo===NT.link)return;GR.said=v;GR.saidTo=NT.link;grTell('eg',JSON.parse(v))}
// n of k into the pack of p, or out of it (n<0); what does not fit lies at its feet
function grPack(p,k,n){if(p!==P){if(p.eg){p.eg.pk[k]=(p.eg.pk[k]||0)+n;p.eg.rm-=n;if(!(p.eg.pk[k]>0))delete p.eg.pk[k]}p.link.send({t:'r',o:[['pk',k,n]]});return}
 if(n<0){pack[k]=(pack[k]||0)+n;if(!(pack[k]>0))delete pack[k];return}const m=packAdd(k,n);if(m)snd('p_item',{rate:.9});if(n>m)cwHeap(P.x,P.z,stMe(),{[k]:n-m})}
function grGot(k,n){if(!IT[k]||!(Math.abs(n)<99))return;if(n<0){if(pack[k]>0&&!((pack[k]+=n)>0))delete pack[k];return}const m=packAdd(k,n);if(m)snd('p_item',{rate:.9});if(n>m)grTell('h',P.x,P.z,stMe(),{[k]:n-m})}
const grUse=k=>EQ_K.includes(k),grP=()=>P.y+gY(P.x,P.z),grD=(x,z)=>Math.hypot(x-P.x,z-P.z),grFree=()=>started&&!over&&!paused&&!(P.dead>0)&&!OH.on&&!SHP.fly;
const grClear=()=>Object.assign(GR,{h:null,hc:0,gl:false,tq:1,tb:null,T:[],D:[],dc:0,m:[],fl:null,F:[],lv:0,f:0,hit:null});
// decoys lie in GR.D, one each: o whose. GR.d is yours
Object.defineProperty(GR,'d',{get:()=>GR.D.find(d=>d.o===grMe())||null,set:v=>{GR.D=GR.D.filter(d=>d.o!==grMe());if(v)GR.D.push(Object.assign(v,{o:grMe()}))}});
// ---------- grapple winch ----------
function grHook(){if(!eqHas('hook')||!grFree()||GR.hc>0)return;if(GR.h){GR.h=null;return}doAim();if(!aim.hit||aim.t>GR.HR){toast('Nothing to hook on within '+GR.HR+' m',1);GR.hc=.4;return}
 const f=fwd(),o=eye(),t=Math.max(0,aim.t-.15);GR.h={p:o.map((v,i)=>v+f[i]*t),o,k:0,n:Math.max(.08,aim.t/70),s:0,e:0};GR.hc=.5;snd('p_item',{rate:.6})}
// one step of reeling in. You go straight for the hook; ground, machines and cliffs in the way are climbed
function grReel(dt){const h=GR.h;h.e+=dt;if(h.k<1){h.k=Math.min(1,h.k+dt/h.n);if(h.k===1)snd('c_frame',{at:h.p.slice(),vol:.5});return false}
 const y=grP(),dx=h.p[0]-P.x,dz=h.p[2]-P.z,dy=h.p[1]-1-y,dh=Math.hypot(dx,dz),D=Math.hypot(dh,dy),v=GR.HV*dt;if(h.e>9)return grLet(3);
 const[ux,uz]=h.u=h.u||(dh>.5?[dx/dh,dz/dh]:[-Math.sin(P.yaw),-Math.cos(P.yaw)]); // the way you set out
 // there: while the ground ahead is a wall it takes you up and over, then it lets go with a hop
 if(D<1.3||h.up){const at=q=>gY(P.x+ux*q,P.z+uz*q),g=at(.7);if((h.up=(h.up||0)+v)<30&&Math.max(g,at(1.3)-.4,at(2.2)-1)>y+.3){P.y+=v*.6;return true}if(h.up>v*1.5&&h.up<30&&penAt(P.x+ux*.7,P.z+uz*.7)>0){P.y+=v*.6;return true}if(h.up>v*1.5&&penAt(P.x+ux*.7,P.z+uz*.7)<=0){P.y=Math.max(0,y-g);P.x+=ux*.7;P.z+=uz*.7;if(h.up<30&&at(1.3)>grP()+.6)return true}return grLet(4)}
 const nx=P.x+dx/D*Math.min(v,D),nz=P.z+dz/D*Math.min(v,D),ny=y+dy/D*Math.min(v,D),g=gY(nx,nz),b=P.y;
 if(g>ny+.9){P.y+=v*.7;return true}
 P.y=Math.max(0,ny-g);if(penAt(nx,nz)>0&&penAt(P.x,P.z)<=0){P.y=b+v*.7;h.st=(h.st||0)+dt;if(h.st>1.2)return grLet(4);return true}
 P.x=nx;P.z=nz;return true}
function grLet(v){GR.h=null;P.vy=v;P.ground=false;return false}
// ---------- moving: hook, glider, jacket ----------
{const _m=movePlayer,go=['w','a','s','d','arrowup','arrowdown'];movePlayer=function(dt){GR.hc-=dt;GR.gl=false;if(GR.h&&(P.dead>0||OH.on||!eqHas('hook')))GR.h=null;
  if(GR.h){const was=GR.h.k<1;if(grReel(dt)){const o=go.map(k=>keys[k]);for(const k of go)keys[k]=0;P.vy=22*dt;try{return _m.apply(this,arguments)}finally{go.forEach((k,i)=>keys[k]=o[i]);if(GR.h)P.vy=0}}if(!was)return _m.apply(this,arguments)}
  const b=BOON.run,w=keys.w;if(eqHas('heat')){const s=wtSlow();if(s<1)BOON.run/=s}
  if(eqHas('glide')&&!P.ground&&!(P.dead>0)&&!OH.on&&(keys[' ']||GR.btn)&&P.vy<-1){GR.gl=true;P.vy=-GR.GV+22*dt;BOON.run*=GR.GF;if(!go.some(k=>keys[k])&&![...touches.values()].some(t=>t.kind==='joy'))keys.w=1}
  try{return _m.apply(this,arguments)}finally{BOON.run=b;keys.w=w}}}
// ---------- the Zapper's three ----------
{const _h=hurt;hurt=function(t){if(GR.f&&!GR.hit)GR.hit=t;return _h.apply(this,arguments)};
 const _f=fire;fire=function(){if(OH.on||!eqHas('wide')&&!eqHas('arcs')&&!eqHas('harp'))return _f.apply(this,arguments);
  const w=eqHas('wide')&&aim.hit&&aim.t<16&&aim.b&&frameNeedsWork(aim.b)?aim.b:null,o=eye(),f=fwd();GR.f=1;GR.hit=null;try{_f.apply(this,arguments)}finally{GR.f=0}const e=GR.hit;GR.hit=null;
  if(w&&!e)grWide(w);if(e&&eqHas('arcs'))grArc(e);if(eqHas('harp'))e?grDrag(e):grLoot(o,f)}}
function grWide(b){const q=cwBox(b),L=[];for(const o of blds){if(o===b||o.dead||!frameNeedsWork(o))continue;const c=cwBox(o),d=Math.hypot(Math.max(c.x0-q.x1,q.x0-c.x1,0),Math.max(c.z0-q.z1,q.z0-c.z1,0));if(d<=GR.WR&&Math.abs(c.y-q.y)<6)L.push([d,o])}
 const m=weldMsgT;weldMsgT=1e12;try{for(const[,o]of L.sort((a,b)=>a[0]-b[0]).slice(0,8)){grMark(o);(o.ghost?weld:modWeld)(o,BAL.zapCd*BOON.weld)}}finally{weldMsgT=m}return L.length}
const grAt=e=>e.nest?[e.cx*S,1.4,e.cy*S]:[e.x*S,eH(e),e.y*S];
function grArc(e){const a=grAt(e),L=enemies.filter(o=>o!==e&&!o.dead).map(o=>{const p=grAt(o);return[Math.hypot(p[0]-a[0],p[2]-a[2]),o,p]}).filter(o=>o[0]<GR.AR).sort((x,y)=>x[0]-y[0]).slice(0,2);for(const[,o,p]of L){try{mfArc([a,p])}catch(_){}hurt(o,GR.AD,'zap')}return L.length}
// small enemies only: those that cost less than two points of Threat
function grDrag(e){const s=!e.nest&&EN[e.t];if(!s||s.cost===undefined||s.cost>=2||e.dead)return false;const dx=P.x/S-e.x,dy=P.z/S-e.y,d=Math.hypot(dx,dy);if(d<1.8)return false;const k=Math.min(1.3,d-1.6)/d,x=e.x+dx*k,y=e.y+dy*k;if(!s.fly&&(plCross(e.x,e.y,x,y)||enB(Math.floor(y)*W+Math.floor(x))||rock.get(Math.floor(y)*W+Math.floor(x))))return false;e.x=x;e.y=y;grTell('dr',e._n,x,y);return true}
function grLoot(o,f){const far=aim.hit?Math.min(GR.KR,aim.t+1.5):GR.KR;let b=null,bt=far;const at=(q,x,z,l)=>{const t=raySph(o,f,[x,gY(x,z)+STH*(l||0)+.4,z],1.1);if(t>0&&t<bt){bt=t;b=q}};for(const q of LQ.L)if(!q.f&&q.at<=time)at({q},q.x*S,q.y*S);for(const h of CW.P)at({h},h.x,h.z,h.l);if(!b)return false;
 if(b.q){if(packRoom('lm')<1){toast('Backpack full',1);return false}b.q.f=1e-3}else{const h=b.h;if(grG())NT.took.set(ntTk('h',h.x,h.z),performance.now());grTell('hm',h.x,h.z,P.x,P.z,stMe());h.x=P.x;h.z=P.z;h.l=stMe()}return true}
// ---------- sight ----------
const GR_PT=(p,q)=>p&&q&&p[0]>0&&p[0]<VW&&p[1]>50&&p[1]<VH-70;
function grSee(){const L=enemies.filter(e=>!e.dead).map(e=>[grD(e.x*S,e.y*S),e]).filter(q=>q[0]<GR.RR).sort((a,b)=>a[0]-b[0]).slice(0,24);let n=0,on=null,to=1e9;for(const[d,e]of L){const p=proj(e.x*S,eH(e)+EN[e.t].k,e.y*S);if(!GR_PT(p,1))continue;n++;const s=Math.max(8,Math.min(46,420/Math.max(4,d)))*SCR.ui,c=proj(e.x*S,eH(e)-.3*EH[e.t],e.y*S)||p;
  oc.strokeStyle='#ff7a6a';oc.lineWidth=2*SCR.ui;oc.beginPath();for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const X=c[0]+x*s,Y=c[1]+y*s;oc.moveTo(X-x*s*.4,Y);oc.lineTo(X,Y);oc.lineTo(X,Y-y*s*.4)}oc.stroke();
  if(!OH.on){const o=Math.hypot(c[0]-VW/2,c[1]-VH/2);if(o<Math.max(s,24*SCR.ui)&&o<to){to=o;on=[e,c[0]+s,c[1]-s,d]}}
  bar2(p[0],p[1],30,e.hp/e.mhp);if(n<=8)rich([Math.ceil(e.hp)+' health · '+Math.round(d)+' m'],p[0],p[1]-12*SCR.ui,'#ffd0c8')}if(on)grCard(grStats(on[0],on[3]),on[1],on[2]);return n}
// the combat visor (user, Dec 30, note 11 [gospel]: highlights enemies nearby, stats when pointed at), as part of the Rangefinder, which already did the first half [slop]
// what it reads off an enemy: worth in Threat, health, speed, bite, the traits that cost the most, what its hide keeps out, what it goes for
const GR_APP={power:'power machines',guns:'turrets',belts:'belts',ghosts:'ghosts',drones:'drones'};
function grStats(e,d){const s=EN[e.t],o=[(s.cost?'Worth '+(s.cost<10?s.cost.toFixed(1):Math.round(s.cost))+' Threat':'Enemy')+' · '+Math.round(d)+' m',Math.ceil(e.hp)+' of '+Math.ceil(e.mhp)+' health',(s.spd*S).toFixed(1)+' m/s'+(s.fly?', flies':'')+' · bites for '+Math.round(s.dmg)];
 if(s.g){const t=Object.entries(evAmt(s.g)).sort((a,b)=>b[1]-a[1]).slice(0,4).map(q=>q[0]+' '+evLv(q[1]));if(t.length)o.push('Levels, 1 to 6:');for(let i=0;i<t.length;i+=2)o.push(t.slice(i,i+2).join(', ')+(i+2<t.length?',':''))}
 if(s.gun<.95)o.push('Guns do '+Math.round(s.gun*100)+'% damage');if(s.arc<.95)o.push('Lightning does '+Math.round(s.arc*100)+'% damage');if(GR_APP[s.app])o.push('Goes for '+GR_APP[s.app]);return o}
function grCard(L,x,y){const u=SCR.ui,h=17*u;oc.save();oc.font=fpx(12);oc.textAlign='left';const w=Math.max(...L.map(t=>oc.measureText(t).width))+16*u,H=L.length*h+10*u;x=Math.min(x+10*u,VW-w-8*u);y=Math.max(56*u,Math.min(y,VH-H-80*u));oc.fillStyle='#0b0d10d8';oc.fillRect(x,y,w,H);oc.fillStyle='#ff7a6a';oc.fillRect(x,y,2*u,H);L.forEach((t,i)=>{oc.fillStyle=i?'#e8ddd8':'#ffb0a4';oc.fillText(t,x+9*u,y+(i+1)*h)});oc.restore();GR.card=L}
function grFaults(){const L=[];for(const b of blds){if(!b.mods||b.dead||b.ghost||b===hq)continue;const d=grD(b.cx*S,b.cy*S);if(d>GR.FR)continue;const w=vmWhy(b);if(!w||w[0]!=='bad'&&w[0]!=='warn')continue;L.push({d,x:b.cx*S,z:b.cy*S,y:BH[b.t]+(b.up||0)+.9,p:[w[1]==='Has power, but is waiting'?w[2].split('. ')[0].replace(/\.$/,''):w[1]],c:VM_H[w[0]]})}return L}
{const _o=overlay;overlay=function(T){_o(T);if(!started||over||P.dead>0||MP.open)return;if(eqHas('range'))grSee();if(eqHas('fault')){const n=performance.now();if(n-GR.ft>500){GR.ft=n;GR.F=grFaults()}if(!vmOn())vmTags(GR.F.slice(),14)}}}
// ---------- drone rack: d.rk = rides on it, d.rk 1 on board, 2 out working ----------
// d.rw whose rack
const rkL=(i=grMe())=>CW.L.filter(d=>d.rk&&(d.rw||0)===i);
function rkStep(){const L=allP();for(const d of CW.L)if(d.rk){const p=L.find(p=>grId(p)===(d.rw||0));if(!p||p.dead>0||!grOf(p).r){d.rk=0;d.rw=0;d._j=null;d._idle=1;cwStop(d)}}
 for(const p of L){const me=grId(p);if(p.dead>0||!grOf(p).r)continue;let n=rkL(me).length;for(const d of CW.L){if(n>=2)break;if(d.k==='imp'&&!d.rk&&!d.ord&&!d.ld&&(!d._j||d._j.t==='park')&&d.l===grSt(p)&&grTo(p,d.x,d.z)<14){d.rk=1;d.rw=me;d._j=null;d._w=1;cwStop(d);n++}}}}
function rkJob(d,p){const q=grOf(p),near=(x,z)=>grTo(p,x,z)<GR.RK&&cwSafe(x,z);let b=null,bs=1e9,bk=null;for(const g of CW.gh){if(!g.w||!near(g.x,g.z))continue;const k=Object.keys(g.w).find(k=>q.pk[k]>0&&cwLacks(g,k,d)>0),s=grTo(p,g.x,g.z);if(k&&s<bs){bs=s;b=g;bk=k}}
 if(b){grPack(p,bk,-1);d.ld={k:bk,n:1};return{t:'haul',k:bk,st:[{o:b.o,q:b.q,n:1}],n:1}}
 if(q.rm<1)return null;for(const h of CW.P)if(near(h.x,h.z)&&grTo(p,h.x,h.z)>2&&Object.keys(h.it).length&&!CW.L.some(o=>o._j&&o._j.h===h))return{t:'pile',h};
 for(const h of LQ.L)if(!h.f&&h.at<=time&&!h._by&&near(h.x*S,h.y*S)&&!CW.L.some(o=>o!==d&&o._j&&o._j.h===h)){h._cw=d;return{t:'lm',h}}return null}
function rkOne(d,dt){d.hit=0;d._tr=0;d._w=(d._w||0)-dt;d._in=false;const p=allP().find(p=>grId(p)===(d.rw||0));if(!p){d.rk=0;d.rw=0;d._j=null;cwStop(d);return}
 if(d.rk===1){d.x=p.x;d.z=p.z;d.l=grSt(p);d.h=-p.yaw-PI/2;d.v=0;d.hp=cwT(d).hp;d.e=Math.min(1,d.e+dt/20);d._s='riding on '+(d.rw?p.name+'\'s':'your')+' Drone rack';if(d._w>0||!p.ground||d.e<.15)return;d._w=.6;const j=rkJob(d,p);if(j){d._j=j;d.rk=2;d._rt=0;cwStop(d)}return}
 d.e=Math.max(.02,d.e-dt/cwT(d).T);d._rt=(d._rt||0)+dt;if(d._j&&d._rt<25&&grTo(p,d.x,d.z)<GR.RK*1.6){cwJob(d,d._j,dt);return}d._j=null;
 const o=d.ord;d.ord={m:'fol',who:d.rw||0};cwOrder(d,dt);d.ord=o;d._s='coming back to '+(d.rw?p.name:'you');
 if(grTo(p,d.x,d.z)<4.4&&d.l===grSt(p)||d._rt>45){if(d.ld){grPack(p,d.ld.k,d.ld.n);d.ld=null}d.rk=1;d._w=.5;cwStop(d)}}
{const _o=cwOne;cwOne=function(d,dt){return d.rk?rkOne(d,dt):_o(d,dt)};
 const _d=cwDraw;cwDraw=function(){const L=CW.L;if(!L.some(d=>d.rk===1))return _d.apply(this,arguments);CW.L=L.filter(d=>d.rk!==1);try{return _d.apply(this,arguments)}finally{CW.L=L}};
 const _a=cwAim;cwAim=function(){const L=CW.L;CW.L=L.filter(d=>d.rk!==1);try{return _a.apply(this,arguments)}finally{CW.L=L}};
 const _s=cwSet;cwSet=function(d){d.rk=0;d.rw=0;return _s.apply(this,arguments)}}
// ---------- power tap ----------
// GR.T: which machine runs on whose tap: i the player, b the machine, w it is working. A guest hears it from the host
const grOn=b=>GR.T.find(q=>q.b===b),grMyTap=()=>{const q=GR.T.find(q=>q.i===grMe());GR.tb=q?q.b:null;return q};
function grPlug(p){let bd=4.5,f=null;for(const b of blds){if(!b.mods||b.ghost||b.dead||b.off||b===hq||b.npf>0&&b.fx.power||!b.mods.some(m=>MOD[m.k].pow&&!m.ghost&&!m.ko))continue;const q=cwBox(b),d=cwGap(q,p.x,p.z);if(d<bd&&Math.abs(q.y-p.y)<6){bd=d;f=b}}return f}
{const _p=powerStep;powerStep=function(){const r=_p.apply(this,arguments);if(!grG()){const T=[];for(const p of allP()){const q=grOf(p);if(!q.t||!q.q||p.dead>0)continue;const b=grPlug(p);if(b)T.push({i:grId(p),b,w:b.work?1:0})}GR.T=T}else GR.T=GR.T.filter(q=>q.b&&!q.b.dead);
  for(const q of GR.T)q.b.npf=1;grMyTap();return r};
 const _f=frameUpd;frameUpd=function(b,dt){const q=b.fx&&grOn(b);if(!q)return _f.apply(this,arguments);const F=b.fx,p=F.power;b.npf=1;F.power=true;try{return _f.apply(this,arguments)}finally{F.power=p;if(!grG()&&b.work&&GR.tb===b)GR.tq=Math.max(0,GR.tq-dt/GR.TT)}};
 const _w=vmWhy;vmWhy=function(b){if(b&&grOn(b)){const w=b.fx.work.map(m=>vmIdle(b,m)).filter(Boolean),y=b===GR.tb?'your':'a';return w.length?['warn','On '+y+' Power tap, but waiting',w.join('. ')+'.']:['good','Runs on '+y+' Power tap','']}return _w.apply(this,arguments)}}
// ---------- decoy: a clockwork band that walks off making noise ("Goofy clockwork walking distraction machine with horn and cymbals" [gospel]); enemies that hear it go for it. Drawn and heard in 99-band.js ----------
function grDecoy(){if(!eqHas('decoy')||!grFree())return;if(GR.dc>0){toast('The Decoy winds up again: '+Math.ceil(GR.dc)+' s',1);return}const d={x:P.x-Math.sin(P.yaw)*1.4,z:P.z-Math.cos(P.yaw)*1.4,y:P.y>.3?P.y:0,hp:GR.DH,t:GR.DT,h:P.yaw};if(grG())d._at=performance.now();if(!grWay(P.x,P.z,d.x,d.z)){d.x=P.x;d.z=P.z}
 GR.d=d;grTell('dc',d.x,d.z,d.y,d.h);GR.dc=GR.DC;snd('c_frame',{at:[d.x,d.y+.5,d.z]});toast('The Decoy marches off: enemies that hear it go for it')}
// can it walk from here to there? Machines, rocks, cliffs, steep ground and liquids are in the way
function grWay(x0,z0,x,z){const X=Math.floor(x/S),Y=Math.floor(z/S),i=Y*W+X,b=grid.get(i);if(b&&!WALK[b.t]||rock.get(i)||plCross(x0/S,z0/S,x/S,z/S))return false;return Math.abs(gY(x,z)-gY(x0,z0))<.7&&rgLiq(x,z)<.4}
// it marches ahead; at an obstacle, or too far from where it started, it turns on the spot until the way is free. On a floor above ground it marks time
function grMarch(d,dt){d.ox=d.ox??d.x;d.oz=d.oz??d.z;if(d.y>.3)return;const v=(x,z)=>grWay(d.x,d.z,x,z),a=q=>[d.x-Math.sin(d.h)*q,d.z-Math.cos(d.h)*q],[ax,az]=a(1.1),far=(x,z)=>Math.hypot(x-d.ox,z-d.oz),out=far(ax,az)>GR.DW&&far(ax,az)>far(d.x,d.z);
 // d.s the way it turns, kept until it has walked freely for two seconds, so that a corner can't trap it; d.tn a little further round than just free
 if(out||!v(ax,az)&&grWay(d.x,d.z,d.x,d.z)){d.s=d.s||(Math.sin(d.x*7+d.z*3)>0?1:-1);d.fr=0;d.tn=.25}if(d.tn>0){d.tn-=dt;d.h+=d.s*dt*2.2;return}if((d.fr=(d.fr||0)+dt)>2)d.s=0;d.h+=Math.sin(d.t*1.3)*dt*.35;const[x,z]=a(GR.DV*dt);d.x=x;d.z=z}
{const _u=updEnemy;updEnemy=function(e,dt){const s=EN[e.t];if(!GR.D.length||!s||e.core||e.cw)return _u.apply(this,arguments);let d=null,D=GR.DR/S;for(const q of GR.D){const w=Math.hypot(q.x/S-e.x,q.z/S-e.y);if(w<=D){D=w;d=q}}if(!d)return _u.apply(this,arguments);const x=d.x/S,y=d.z/S;if(!s.fly&&plCross(e.x,e.y,x,y))return _u.apply(this,arguments);
  if(e.hit>0)e.hit-=dt;if(D<1.1+s.r){e.ac-=dt;e.hd=Math.atan2(y-e.y,x-e.x);if(e.ac<=0){e.ac=s.rate;d.hp-=s.dmg}return}
  if(!s.fly){const i=Math.floor(e.y+(y-e.y)/D*.8)*W+Math.floor(e.x+(x-e.x)/D*.8),b=enB(i);if(rock.get(i))return _u.apply(this,arguments);if(b)return bite(e,b,dt)}moveTo(e,x,y,dt)}}
const grBang=d=>{burst(d.x/S,d.z/S,.6,12,'blast',4);snd('d_clash',{at:[d.x,d.y+.6,d.z],rate:.7})};
// what a guest hears of the decoys: they glide on to the new place (grOwn); one that is gone before its time was broken
function grDecoys(v){for(const d of GR.D){if(v.some(q=>q.o===d.o))continue;if(d._at&&performance.now()-d._at<2500)v.push(d);else if(d.t>1.5)grBang(d)}GR.D=v.map(q=>{const d=GR.D.find(d=>d.o===q.o);if(!d||d===q)return q;const{x,z,h,...r}=q;return Object.assign(d,r,{_x:x,_z:z,_h:h})})}

// ---------- the belt ----------
const grBelt=()=>{const k=EQ.on.belt;return k&&EQ.own[k]?k:null};
function grItem(){const k=grBelt();if(!k||!grFree())return false;if(!(EQ.n[k]>0)){toast('No '+IT[k].n.toLowerCase()+' left: make more at the HQ workbench',1);return false}
 const g=EQ_L[k].g;if(g==='patch'?!grPatch():g==='mineb'?!grMine():!grFlare())return false;EQ.n[k]--;eqBench();EQ.html='';return true}
const grHurt=b=>!b.dead&&!b.ghost&&b!==hq&&(b.hp<b.mhp||b.mods&&b.mods.some(m=>!m.ghost&&m.hp!==undefined&&m.hp<modMax(m)));
function grPatch(){const L=blds.filter(b=>grHurt(b)&&cwGap(cwBox(b),P.x,P.z)<=GR.PR);if(hq&&hq.hp<hq.mhp&&cwGap(cwHQ(),P.x,P.z)<=GR.PR)L.push(hq);if(!L.length){toast('Nothing within '+GR.PR+' m is damaged',1);return false}
 for(const b of L){if(b===hq){b.hp=Math.min(b.mhp,b.hp+b.mhp*.15);grTell('pq');continue}grMark(b);b.hp=b.mhp;let ko=0;for(const m of b.mods||[])if(!m.ghost&&m.hp!==undefined){m.hp=modMax(m);if(m.ko){m.ko=0;ko=1}}if(ko){frameCalc(b);orderDirty=true}burst(b.cx,b.cy,1+(b.up||0),8,'spark',3)}snd('c_frame',{at:[P.x,P.y+1,P.z]});toast('Mended '+L.length+' machine'+(L.length>1?'s':''));return true}
function grMine(){if(GR.m.length>=20){toast('20 mines lie out already',1);return false}if(!P.ground||P.y>1){toast('Lay it on the ground',1);return false}GR.m.push({x:P.x,z:P.z,t:1.5,_at:performance.now()});grTell('mi',P.x,P.z);snd('p_item',{rate:.7});return true}
function grBlow(m){burst(m.x/S,m.z/S,.5,18,'blast',6);snd('c_frame',{at:[m.x,.5,m.z],rate:.5});for(const e of enemies.slice()){const d=Math.hypot(e.x*S-m.x,e.y*S-m.z);if(!e.dead&&!EN[e.t].fly&&d<GR.MB+EN[e.t].r*S)hurt(e,GR.MD*(1-.5*Math.min(1,d/GR.MB)))}}
function grFlare(){const L=CW.L.filter(d=>!d.rk&&!d.ord&&d.e>0);if(!L.length){toast('No free drone to call',1);return false}for(const d of L)cwSet(d,{m:'fol'});GR.fl={t:GR.FT,l:L.map(d=>d.id)};dlFlash([P.x,P.y+6,P.z],40,[.6,1,.4],4,1.5);toast(L.length+' drone'+(L.length>1?'s are':' is')+' on the way to you');return true}
const grHome=()=>{if(GR.fl)for(const d of CW.L)if(GR.fl.l.includes(d.id)&&d.ord&&d.ord.m==='fol')cwSet(d,null);GR.fl=null};
// ---------- each step ----------
// what is on you, also on a co-op guest, who does not run step()
function grOwn(dt){if(over||!grid||!hq)return;if(grG()){grSay();const q=grMyTap();if(q&&q.w)GR.tq=Math.max(0,GR.tq-dt/GR.TT);const k=Math.min(1,dt*4);for(const d of GR.D){d.t-=dt;if(d._x===undefined)continue;d.x+=(d._x-d.x)*k;d.z+=(d._z-d.z)*k;d.h+=Math.atan2(Math.sin(d._h-d.h),Math.cos(d._h-d.h))*k}}
  if(eqHas('tap')&&cwIn(P.x,P.z))GR.tq=Math.min(1,GR.tq+dt/GR.TC);if(GR.dc>0)GR.dc-=dt;if(GR.fl&&(GR.fl.t-=dt)<=0)grHome();
  // lava burns, now that there is a jacket against it
  if(grUse('eqheat')&&RG.on&&!(P.dead>0)&&!SHP.fly&&!GR.h&&!eqHas('heat')&&rgLiq(P.x,P.z)>P.y+.1&&WLQ[rgLiqKind(Math.floor(P.x/S),Math.floor(P.z/S))]?.pump==='heat'){GR.lv+=dt;if(GR.lv>=.5){GR.lv=0;hurtPlayer(GR.LB*.5);if(time-GR.lt>20){GR.lt=time;toast('Lava burns you. Get out, or wear a Heat jacket',1)}}}else GR.lv=.4}
{const _s=step;step=function(dt){_s(dt);if(over||!grid||!hq)return;grOwn(dt);GR.t-=dt;if(GR.t<=0){GR.t=.5;rkStep()}
  for(const p of allP())if(grOf(p).t&&!(p.dead>0))for(const d of CW.L)if(!d.rk&&grTo(p,d.x,d.z)<GR.TR)d.e=Math.min(1,d.e+dt/CW.chg);
  for(const d of GR.D.slice()){d.t-=dt;if(d.t>0&&d.hp>0){grMarch(d,dt);continue}if(d.hp<=0)grBang(d);GR.D.splice(GR.D.indexOf(d),1)}
  for(const m of GR.m.slice()){if(m.t>0){m.t-=dt;continue}if(enemies.some(e=>!e.dead&&!EN[e.t].fly&&Math.hypot(e.x*S-m.x,e.y*S-m.z)<GR.MR+EN[e.t].r)){GR.m.splice(GR.m.indexOf(m),1);grBlow(m)}}}}
// a guest hears which mines lie; one that is gone went off
function grMines(v){for(const m of GR.m)if(!v.some(q=>Math.hypot(q.x-m.x,q.z-m.z)<.1)&&performance.now()-(m._at||-1e9)>2500){burst(m.x/S,m.z/S,.5,18,'blast',6);snd('c_frame',{at:[m.x,.5,m.z],rate:.5})}
 GR.m=v.concat(GR.m.filter(m=>performance.now()-(m._at||-1e9)<=2500&&!v.some(q=>Math.hypot(q.x-m.x,q.z-m.z)<.1)))}
// ---------- the hook's rope: the game's own cable (82-cables.js) ----------
{const _d=drawCables;drawCables=function(){_d();const h=GR.h;if(!h||!txOK('cable'))return;const c=Math.cos(P.yaw),s=Math.sin(P.yaw),a=[P.x+c*.45-s*.3,grP()+1.05,P.z-s*.45-c*.3],e=h.o.map((v,i)=>v+(h.p[i]-v)*h.k),n=Math.max(6,Math.ceil(Math.hypot(...e.map((v,i)=>v-a[i]))/2)),p=[];for(let i=0;i<=n;i++)p.push(a.map((v,k)=>v+(e[k]-v)*i/n));cbDraw({A:{hq:1},B:{hq:1},n,p,t:0})}}
// ---------- keys, buttons, what the chip shows ----------
const GR_KEYS=[['eqwinch','z','Fire the grapple hook',grHook],['eqpatch','j','Use the belt item',grItem],['eqdecoy','k','Put down the decoy',grDecoy]].filter(q=>grUse(q[0]));
for(const[,k,n]of GR_KEYS){KEYS.find(q=>q[0]==='Base')[1].push([k,n]);KEY_ALL.add(k)}
addEventListener('keydown',e=>{if(e.repeat||!started||e.target&&e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||MP.open||bm.open||OM.open)return;const q=GR_KEYS.find(q=>q[1]===e.key.toLowerCase());if(q)q[3]()});
EQ.chips.push(L=>{if(eqHas('hook'))L.push(isTouch()?'Hook':'Hook '+KL('z'));if(eqHas('rack'))L.push('Imps '+rkL().length+'/2');if(eqHas('tap'))L.push(ic('pow')+' Tap '+Math.round(GR.tq*100)+'%');if(eqHas('decoy'))L.push(GR.d?'Decoy '+Math.ceil(GR.d.t)+' s':GR.dc>0?'Decoy in '+Math.ceil(GR.dc)+' s':isTouch()?'Decoy':'Decoy '+KL('k'));const k=grBelt();if(k)L.push(ic(k)+'×'+(EQ.n[k]||0)+(isTouch()?'':' '+KL('j')))});
const grBx=document.createElement('div');grBx.id='grb';document.body.appendChild(grBx);const grBt={};
for(const[k,t,f]of[['hook','Hook',grHook],['decoy','Decoy',grDecoy],['belt','Belt',grItem],['glide','Glide',null]]){const b=grBt[k]=document.createElement('button');b.textContent=t;b.style.display='none';b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(f)f();else{GR.btn=true;try{b.setPointerCapture(e.pointerId)}catch(_){}}});if(!f)for(const u of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(u,()=>GR.btn=false);grBx.appendChild(b)}
{const _h=hud;hud=function(){_h();const on=isTouch()&&started&&!over&&!OH.on&&!(BP.v>0)&&!MP.open;for(const k in grBt){const v=on&&(k==='belt'?!!grBelt():eqHas(k));if(grBt[k]._v!==v){grBt[k]._v=v;grBt[k].style.display=v?'block':'none'}}const b=grBelt();if(b&&grBt.belt._k!==b){grBt.belt._k=b;grBt.belt.innerHTML=ic(b)}}}
// ---------- saving ----------
{const _n=newGame;newGame=function(){grClear();return _n.apply(this,arguments)};
 const _w=svMake;svMake=function(){const r=_w.apply(this,arguments);r.players[0].gear={tq:GR.tq,dc:GR.dc,d:GR.d&&{...GR.d},m:GR.m.map(({x,z,t})=>({x,z,t})),fl:GR.fl&&{...GR.fl}};return r};
 const _a=svApply;svApply=function(s){grClear();const r=_a.apply(this,arguments),q=s&&s.players&&s.players[0].gear;if(q){GR.tq=q.tq??1;GR.dc=q.dc||0;GR.d=q.d||null;GR.m=q.m||[];GR.fl=q.fl||null}return r}}
