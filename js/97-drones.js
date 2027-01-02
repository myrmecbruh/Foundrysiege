// ---------- the player's own drones (v2.26) [gospel, Dec 23: collecting what enemies drop is a top job of player drones; everything else here is Claude's proposal] ----------
// A Drone bay (module bay, top layer) holds one drone. It flies on three ducted rotors, grabs heaps of liquid metal (LQ.L, 87-liquid.js) round its bay, pours them into the HQ, and charges at the bay.
// m.dr = the drone, in metres at true heights, saved with its module: s what it does (dock, go, load, give, back), x y z, vx vy vz, h its heading ((cos h, sin h) in x, z), lm aboard, e charge 0..1, n brought home so far.
// Names with _ are worked out again after loading: _q the heap it is after (that heap's _by = the drone).
const DR={R:80,cap:8,v:10,acc:7,climb:6,fly:150,chg:30,low:.3,go:.95,suck:4,pour:5,safe:16,L:[],t:0}; // reach of a bay, load, m/s, m/s2, m/s; seconds a full charge flies and takes to fill; heads home below; leaves from; pieces a second in and out; metres it keeps from enemies
const DR_P={duct:[30,150,270].map(a=>[.515*Math.cos(a*Math.PI/180),.515*Math.sin(a*Math.PI/180),.62]),leg:[0,.27,.4],shut:63*Math.PI/180,liq:[0,0,.075],deck:.43}; // where its parts sit: TRI in models/drone/scripts/drone.py. Its three legs are also its claw: 0 = standing on them, 1 = shut into a bowl
Object.assign(MOD,{bay:{n:'Drone bay',v:SLAB,cost:{motor:4,gear:4,ic:4,cu:8},rule:'top',pow:6,tier:2,c:'#538200',d:'Top layer, under open sky. Its drone collects the liquid metal enemies leave within '+DR.R+' m, '+DR.cap+' at a time, and pours it into the HQ. It keeps away from living enemies and charges here.'}});
MOD.bay.or=[SLAB.map(v=>v.slice())];WORK.bay=1;TXV.bay=SLAB;TXFRONT.bay=1;MODS.push('bay');MC.bay=hx(MOD.bay.c);BM_ICON.push('bay');BM_FAM.find(f=>f.n==='Logistics').k.push('bay');
const drRoof=(x,z)=>RG.on&&rgRoom(Math.floor(x/S),Math.floor(z/S))<Infinity;
{const _f=modFit;modFit=function(b,k,vx,face){const e=_f(b,k,vx,face);return e||(k==='bay'&&drRoof((b.x+b.fw/2)*S,(b.y+b.fh/2)*S)?'Needs open sky above it':null)}}
// ---------- where things are ----------
// the bay's landing place [x, y, z] and the heading a parked drone has
function drHome(b,m){const lo=[0,1,2].map(i=>Math.min(...m.vx.map(v=>v[i]))),x=b.x*S+lo[0]+1,z=b.y*S+lo[1]+1,T=txR(b,m);return[x,gY(x,z)+(b.up||0)+lo[2]+puDeck(1),z,T?Math.atan2(T.R[1][1],T.R[0][1]):0]}
// true height of whatever stands at a place: ground, machines, the giant things of the regions
function drTop(x,z){const g=gY(x,z),b=grid.get(Math.floor(z/S)*W+Math.floor(x/S));let h=g+(b&&!b.dead?(BH[b.t]||2)+(b.up||0):0);if(!RG.on)return h;const cx=Math.floor(x/CM),cy=Math.floor(z/CM);
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(rgHome(cx+i,cy+j))continue;for(const m of rgMarks(cx+i,cy+j)){if(!m.wall)continue;const tl=m.tilt[0]||m.tilt[1]?m.tilt:null;for(const p of m.parts){const s=p[3],a=x-p[1],c=z-p[2];if(a*a+c*c>2.1*s*s*4)continue;const G=rgGrid(p[0],tl),C=Math.cos(p[4])/s,D=Math.sin(p[4])/s,k=G.N/(2*G.R),u=Math.floor((C*a-D*c+G.R)*k),v=Math.floor((D*a+C*c+G.R)*k);if(u>=0&&v>=0&&u<G.N&&v<G.N)h=Math.max(h,rgBase(m)+G.hi[v*G.N+u]*s)}}}
 return h}
const drSafe=(x,z)=>!enemies.some(e=>!e.dead&&Math.hypot(e.x*S-x,e.y*S-z)<DR.safe);
const drFree=(q,m)=>!q.f&&!q._cw&&q.at<=time&&q.n>0&&(!q._by||q._by===m||!q._by.dr||q._by.dr._q!==q||!DR.L.some(o=>o.m===q._by));
// the next heap: near the drone, big ones a little further off count as nearer. why (an object) learns what stood in the way
function drPick(b,m,why){const d=m.dr,H=drHome(b,m);let best=null,bs=1e9;for(const q of LQ.L){if(!drFree(q,m))continue;const x=q.x*S,z=q.y*S;if(Math.hypot(x-H[0],z-H[2])>DR.R)continue;const s=Math.hypot(x-d.x,z-d.z)-3*Math.min(q.n,DR.cap);if(s>=bs)continue;
  if(q._rf===undefined)q._rf=drRoof(x,z);if(q._rf){if(why)why.roof=1;continue}if(!drSafe(x,z)){if(why)why.foe=1;continue}best=q;bs=s}return best}
// ---------- flying ----------
// one step towards x, y, z: up over what is in the way first, across, then down. Returns true once it is there
function drFly(d,x,y,z,dt,h){const dx=x-d.x,dz=z-d.z,D=Math.hypot(dx,dz),sp=Math.hypot(d.vx,d.vz),ux=D>1e-6?dx/D:0,uz=D>1e-6?dz/D:0;
 d._ct=(d._ct||0)-dt;if(d._ct<=0||Math.abs(d._tx-x)+Math.abs(d._tz-z)>1){d._ct=.2;d._tx=x;d._tz=z;let t=Math.max(drTop(d.x,d.z),drTop(x,z)-3);for(let s=2;s<=Math.min(D,16);s+=2)t=Math.max(t,drTop(d.x+ux*s,d.z+uz*s));d._cr=t+4}
 const near=D<.35&&sp<.8,ty=near?y:D<3?Math.max(y+1.2,Math.min(d._cr,y+D*2.5)):Math.max(d._cr,y+1.5),low=ty-d.y;
 let v=Math.min(DR.v,Math.sqrt(2*DR.acc*.55*Math.max(0,D-.02)),D*3);if(low>1)v*=Math.max(0,1-(low-1)/2.5); // climbs before it crosses
 const ax=ux*v-d.vx,az=uz*v-d.vz,A=Math.hypot(ax,az),m=Math.min(1,DR.acc*dt/(A||1));d.vx+=ax*m;d.vz+=az*m;
 const wy=Math.max(-DR.climb*.6,Math.min(DR.climb,low*2.2));d.vy+=Math.max(-9*dt,Math.min(9*dt,wy-d.vy));d.x+=d.vx*dt;d.z+=d.vz*dt;d.y+=d.vy*dt;
 const w=D>2.5?Math.atan2(dz,dx):h;if(w!==undefined){const a=Math.atan2(Math.sin(w-d.h),Math.cos(w-d.h));d.h+=Math.max(-2.6*dt,Math.min(2.6*dt,a*4*dt))}
 return near&&Math.abs(y-d.y)<.05&&(h===undefined||Math.abs(Math.sin((h-d.h)/2))<.03)}
const drLeave=d=>{if(d._q&&d._q._by)d._q._by=null;d._q=null},drGoal=(d,s)=>{drLeave(d);d.s=s;d.a=0};
function drTake(b,m){const d=m.dr,q=d.lm<DR.cap&&d.e>DR.low?drPick(b,m):null;drLeave(d);if(!q)return false;d._q=q;q._by=m;d.s='go';d.a=0;return true}
function drOne(b,m,dt){const d=m.dr,H=drHome(b,m);if(d.s==='dock'){d.x=H[0];d.y=H[1];d.z=H[2];d.h=H[3];d.vx=d.vy=d.vz=0;
  d._w=(d._w||0)-dt;if(d.e>=DR.go&&!m.ko&&!b.off&&b.npf>0&&d._w<=0){d._w=.5;if(d.lm<DR.cap&&drPick(b,m)){d._up=time+2;if(puUp(b,m))drTake(b,m)}}return}
 d.e=Math.max(0,d.e-dt/DR.fly);
 if(d.s==='go'||d.s==='load'){const q=d._q;if(!q||!LQ.L.includes(q)||q.f||d.e<DR.low||(d._sf=(d._sf||0)-dt)<=0&&(d._sf=.4,!drSafe(q.x*S,q.y*S))){if(!drTake(b,m))drGoal(d,d.lm?'give':'back');return}
  const x=q.x*S,z=q.y*S,at=drFly(d,x,gY(x,z)+.08+lqSize(q.n)*.4,z,dt);if(d.s==='go'){if(at)d.s='load';return}
  d.a+=dt*DR.suck;while(d.a>=1&&q.n>0&&d.lm<DR.cap){d.a--;q.n--;d.lm++}if(q.n<=0||d.lm>=DR.cap)if(!drTake(b,m))drGoal(d,'give');return}
 if(d.s==='give'){const hx_=hq.cx*S,hz=hq.cy*S;if(drFly(d,hx_,gY(hx_,hz)+BH.hq+.75,hz,dt)||d._po){d._po=1;d.a+=dt*DR.pour;while(d.a>=1&&d.lm>0){d.a--;d.lm--;d.n++;inv.lm=(inv.lm||0)+1}if(d.lm<=0){d._po=0;if(!drTake(b,m))drGoal(d,'back')}}return}
 if(drFly(d,H[0],H[1],H[2],dt,H[3])){d.s='dock';d.vx=d.vy=d.vz=0;return}
 if((d._w=(d._w||0)-dt)<=0){d._w=1;if(d.e>.6&&!m.ko&&!b.off)drTake(b,m)}}
function drStep(dt){const L=[];for(const b of[...blds,...bkFrames('bay')]){if(!b.mods||b.dead||b.ghost)continue;for(const m of b.mods)if(m.k==='bay'&&!m.ghost){if(!m.dr){const H=drHome(b,m);m.dr={s:'dock',x:H[0],y:H[1],z:H[2],vx:0,vy:0,vz:0,h:H[3],lm:0,e:.5,a:0,n:0}}L.push({b,m})}}
 // a bay that is gone takes its drone with it; what the drone carried falls down
 for(const o of DR.L)if(!L.some(p=>p.m===o.m)){const d=o.m.dr;drLeave(d);if(d.lm>0){lqDrop(d.x/S,d.z/S,d.lm,time,d.h);d.lm=0}if(d.s!=='dock')burst(d.x/S,d.z/S,d.y-gY(d.x,d.z),14,'scrap',4);o.m.dr=null}
 DR.L=L;for(const o of L)drOne(o.b,o.m,dt)}
{const _s=step;step=function(dt){_s(dt);if(!over)drStep(dt)};const _n=newGame;newGame=function(){DR.L=[];return _n.apply(this,arguments)};const _a=svApply;svApply=function(){DR.L=[];return _a.apply(this,arguments)};
 const _u=frameUpd;frameUpd=function(b,dt){_u.apply(this,arguments);for(const m of b.fx.work){if(m.k!=='bay')continue;const d=m.dr,pw=!b.off&&b.fx.power&&!(b.fx.sw&&!swOK(b))?b.npf??0:0;let c=false;if(d&&d.s==='dock'&&d.e<1&&pw>0){d.e=Math.min(1,d.e+dt/DR.chg*m.mult*pw);c=true;b.fpw+=MOD.bay.pow*m.mult}m._ch=c;m.on=!!d&&(c||d.s!=='dock');if(m.on)b.work=true}}}
// ---------- looks: meshes 97-drones-data.js, pictures tx/drone_* (models/drone) ----------
const DRK={};try{if(gl&&TXR.P){setInit('drone',DRM,DRB64,DRK,'drones');TXR.vao.bay0=TXR.vao[DRK.d_bay];TXR.vao.bay1=TXR.vao[DRK.d_bay1];TXL.of.bay='drone';TXM.bay={m:[DRM.d_bay,DRM.d_bay1]};Object.defineProperty(TXR.tex,'bay',{get:()=>TXR.tex.drone,enumerable:false})}}catch(e){console.error('drone models off:',e)}
// the whole drone; A = right, forward, up, origin at its feet, at true height (32-textured.js adds no ground to these). tilt of the ducts, turn of the rotors, claw 0 standing on its legs .. 1 shut, share of a full load it holds
function drPut(A,tilt,rot,claw,fill,hit,far,d){if(!txOK('drone'))return;A=A.map((v,i)=>i<9?v*.86:v);/* so it fits over its bay's frame (99-popup.js) */const p=(k,B,g=1)=>txPut(DRK['d_'+k],B,1,g,hit,2);p('body',A);if(d)anDraw(d,A,Math.hypot(A[9]-P.x,A[11]-P.z),1,hit,'moth');DR_P.duct.forEach((c,i)=>{const B=txSpin(txAdd(A,c),0,[0,0,0],tilt);p('duct',B);if(!far)p('rot',txSpin(B,2,[0,0,0],i?rot:-rot));
  p('leg',txSpin(txAdd(txSpin(A,2,[0,0,0],(i*120-60)*Math.PI/180),DR_P.leg),0,[0,0,0],-DR_P.shut*claw))});
 if(!far&&fill>.01){const B=txAdd(A,DR_P.liq),k=Math.cbrt(Math.min(1,fill));for(let i=0;i<9;i++)B[i]*=k;p('liq',B)}}
{const _l=txLook;txLook=(b,m)=>m.k==='bay'?[m._ch?.6+.4*Math.sin(time*5):b.npf>0?1:.05,m.on?2:b.npf>0?1:0]:_l(b,m);
 // the plug in the middle rises into the parked drone's belly. The parked drone, also of a ghost or a preview, is drawn here, with the bay's own frame of reference
 const _t=txTurn;txTurn=(m,A,T)=>{if(m.k!=='bay')return _t(m,A,T);const d=m.dr,in_=!d||d.s==='dock';if(!paused||m._pl===undefined)m._pl=(m._pl??1)+((in_?1:0)-(m._pl??1))*.12;
  if(in_&&(d||TXG)){const B=txAdd(A,[1,1,DR_P.deck]);B[10]+=gY(B[9],B[11]);if(d&&!paused)d._r=(d._r||0)+(d._rv=(d._rv||0)*.96);drPut(B,0,d&&d._r||0,0,d?d.lm/DR.cap:0,0,(A[9]-P.x)**2+(A[11]-P.z)**2>3600)}return txAdd(A,[0,0,.25*m._pl])}}
function drDraw(T){for(const{b,m}of DR.L){const d=m.dr,sz=b.dr?bkSize(b.dr,m):1;if(!d||d.s==='dock')continue;const D=Math.hypot(d.x-P.x,d.z-P.z);if(D>190)continue;const k=paused?0:.12,c=Math.cos(d.h),s=Math.sin(d.h),vf=d.vx*c+d.vz*s;
  // it leans into the way it goes, the ducts tilt further; a slow sway while it hovers
  const lx=d.vx*.028+Math.sin(T*1.7+d.x)*.012,lz=d.vz*.028+Math.sin(T*1.3+d.z)*.012;d._lx=(d._lx||0)+(lx-(d._lx||0))*k;d._lz=(d._lz||0)+(lz-(d._lz||0))*k;const n=Math.hypot(d._lx,1,d._lz),U=[d._lx/n,1/n,d._lz/n],q=c*U[0]+s*U[2],F=zhN([c-U[0]*q,-U[1]*q,s-U[2]*q]),R=[U[1]*F[2]-U[2]*F[1],U[2]*F[0]-U[0]*F[2],U[0]*F[1]-U[1]*F[0]];
  d._ti=(d._ti||0)+(vf*.045-(d._ti||0))*k;d._rv=.62;d._r=(d._r||0)+(paused?0:.62);// the claw: open to land and over a heap (not wide while it holds something), shut round its load
  const near=d._q&&d.s==='go'&&Math.hypot(d._q.x*S-d.x,d._q.y*S-d.z)<3,H=d.s==='back'&&drHome(b,m),claw=H&&Math.hypot(H[0]-d.x,H[2]-d.z)<3?0:near?d.lm?.6:0:d.s==='give'&&d._po?.6:1;d._pr=(d._pr||0)+(claw-(d._pr||0))*k*.6;d._fl=(d._fl||0)+(d.lm/DR.cap-(d._fl||0))*k;
  const y=d.y+Math.sin(T*2.1+d.z)*.02;const O=[...[...R,...F,...U].map(v=>v*sz),d.x,y,d.z];drPut(O,-d._ti,d._r,d._pr,d._fl,0,D>70,d);
  const g=gY(d.x,d.z),up=y-g;if(up<14)mkShade('drone',d.x,d.z,d.h,Math.max(0,1-up/14),1+up*.05);
  if(D<60)dlHold([d.x+c*.8,y+.5,d.z+s*.8],4,[1,.85,.55],.5);
  // drops climb into the claw, or fall from it into the HQ
  if(D<60&&FOE.ok&&FOE.K.lm&&(d.s==='load'||d.s==='give'&&d._po)&&!paused){const x=d.x,z=d.z,gg=gY(x,z);for(let i=0;i<4;i++){const t=(T*2.6+i/4)%1,a=i*2.4+T*3,w=d.s==='load'?t:1-t,r=.16*(1-w);foeAdd('lm',x+Math.cos(a)*r,y-gg-(d.s==='load'?.22:.55)*(1-w)+.02,z+Math.sin(a)*r,a,1.5,0,0,0,0,-.075*(1.2-w*.5))}}
  // downwash stirs up dust close to the ground
  if(!paused&&up<2.2&&D<45&&Math.random()<.16){const a=Math.random()*6.283;buDust([d.x+Math.cos(a)*1.1,.1,d.z+Math.sin(a)*1.1],1,.5,ZH_DUST,.22)}}}
MK_SH.drone=[1.6,.75];
{const _z=zhDraw;zhDraw=function(T){_z(T);drDraw(T)};
 // the ring a bay's drone reaches: while you place one, and for the machine you look into
 const _m=modPreview;modPreview=function(){_m();if(modK==='bay'&&modAim&&modAim.b)markRing(modAim.b.cx*S,modAim.b.cy*S,DR.R,[.45,.8,.2])};
 const _d=drDraw;drDraw=function(T){_d(T);if(sel&&!sel.dead&&sel.mods&&sel.mods.some(m=>m.k==='bay'&&!m.ghost))markRing(sel.cx*S,sel.cy*S,DR.R,[.45,.8,.2])}}
// ---------- maps, panel, Power view, sound ----------
{const _m=minimap;minimap=function(){_m();if(!grid)return;for(const{m}of DR.L)if(m.dr&&m.dr.s!=='dock'){mc.fillStyle='#b6f05a';mc.strokeStyle='#000a';mc.lineWidth=1;mc.beginPath();mc.arc(m.dr.x/S*2,m.dr.z/S*2,2.6,0,7);mc.fill();mc.stroke()}};
 const _g=mapDraw;mapDraw=function(){_g();const g=mapC,z=MP.z;for(const{m}of DR.L)if(m.dr&&m.dr.s!=='dock'){g.fillStyle='#b6f05a';g.strokeStyle='#000c';g.lineWidth=1.5;g.beginPath();g.arc((m.dr.x/S-MP.x)*z+VW/2,(m.dr.z/S-MP.y)*z+VH/2,Math.max(4,Math.min(7,z)),0,7);g.fill();g.stroke()}};
 const W_=(b,m)=>{const w={};if(m.dr&&drPick(b,m,w))return null;return w.foe?'enemies are too close to the liquid metal':w.roof?'the only liquid metal in reach lies under a landmark, where it can\'t fly':'no liquid metal within '+DR.R+' m'};
 const _i=vmIdle;vmIdle=function(b,m){if(m.k!=='bay')return _i(b,m);if(m.on||!m.dr)return null;const w=W_(b,m);return w?'Drone bay: '+w:null};
 const _p=framePanel;framePanel=function(b){const h=_p(b);if(b.ghost||!b.fx)return h;return b.mods.filter(m=>m.k==='bay'&&!m.ghost&&m.dr).map(m=>{const d=m.dr,t={go:'on its way to liquid metal',load:'collecting',give:'bringing it to the HQ',back:'coming home'}[d.s]||(m.ko?'parked, its bay is knocked out':m._ch&&d.e<DR.go?'charging':b.npf>0?W_(b,m)||'about to leave':'parked, no power to charge');
   return`<div>Drone: ${t}</div><div>${ic('lm')}${d.lm}/${DR.cap} aboard · charge ${Math.round(d.e*100)}% · ${d.n} brought home</div>`}).join('')+h};
 // the nearest three hum
 const _r=render,ids=['dr0','dr1','dr2'];render=function(T,rdt){_r(T,rdt);if(!SND.ctx)return;const L=!started||over||paused?[]:DR.L.map(o=>o.m.dr).filter(d=>d&&d.s!=='dock').map(d=>[Math.hypot(d.x-P.x,d.z-P.z),d]).filter(q=>q[0]<60).sort((a,b)=>a[0]-b[0]);
  ids.forEach((id,i)=>{const q=L[i];sndLoop(id,'m_drone',!!q,q?{at:[q[1].x,q[1].y,q[1].z],vol:1,rate:.95+.012*Math.hypot(q[1].vx,q[1].vz)+.035*Math.max(-2,Math.min(3,q[1].vy)),fade:.15}:{fade:.15})})}}
