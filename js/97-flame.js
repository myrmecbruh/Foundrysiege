// ---------- flamethrower: a turret that burns resin fuel (v2.23) [the user asked for a "fueled flamethrower"; that it is a turret, its fuel, every number and the look are Claude's] ----------
// Sits where a gun sits. Its lance turns to the nearest enemy it can see, and burns everything in a cone in front of it. What it touches goes on burning for a while.
// 'fire' and 'burn' are kinds of damage of their own: neither armour plates (guns) nor spikes (lightning) in 85-evolve.js weaken them. Numbers: TUR.flame in 00-core.js.
// Model: 97-flame-data.js (bed, turntable, lance), pictures tx/flame_*, made by models/flame. Flames and smoke: the simulated strips of 58-wrecks.js.
MOD.flame={n:'Flamethrower',v:SLAB,cost:{motor:2,steel:4,cu:4},rule:'top',pow:2,c:'#a3283a',d:`Turret. Top layer with nothing above. Burns resin fuel from storage, one every ${TUR.flame.fuel} seconds, and only while it fires. It sets fire to every enemy in a wide cone, 12 m reach, and they go on burning. Armour plates and lightning spikes do not help against it. Walls, machines and rock block its flames.`};
MOD.flame.or=MOD.gun.or;WORK.flame=1;TXV.flame=TXV.gun;TXFRONT.flame=1;MODS.push('flame');MC.flame=hx(MOD.flame.c);BM_ICON.push('flame');
{const k=BM_FAM.find(f=>f.n==='Defence').k;k.splice(k.indexOf('gun')+1,0,'flame')}
const FLT={c:[.4,.25,.15,.3],s:new WeakMap(),of:new WeakMap(),t:0,snd:0}; // s: what a module aims at and how it stands (never saved), of: module -> its machine
const fltS=m=>{let s=FLT.s.get(m);if(!s)FLT.s.set(m,s={ang:null,pit:0,vp:0,tc:0,tgt:null,cd:0,far:TUR.flame.R*S,last:-9,on0:false,e:0});return s};
const fltH=(b,m)=>(b.up||0)+Math.max(...m.vx.map(v=>v[2]))+1.16; // height of the lance's hinge
const fltIs=m=>m.k==='flame'&&!m.ghost&&!m.ko,fltFuel=m=>m.fuel>0;
const fltHurt=(e,d,k)=>{const h=e.hit;hurt(e,d,k);e.hit=h}; // no white flash: it would stay lit as long as the fire lasts
const fltDA=(a,b)=>((a-b)%(2*PI)+3*PI)%(2*PI)-PI;
// is t (enemy or fabricator) in the cone? Its own width counts, so nothing big or close slips past
function fltHit(b,s,t){const x=tgtX(t)-b.cx,y=tgtY(t)-b.cy,d=Math.hypot(x,y),r=t.nest?1.3:EN[t.t].r||.3;return d<=TUR.flame.R+r&&(d<1||Math.abs(fltDA(Math.atan2(y,x),s.ang))<=TUR.flame.cone+Math.atan2(r,d))}
{const _u=frameUpd;frameUpd=function(b,dt){_u.apply(this,arguments);if(!b.fx||b.ghost)return;const T=TUR.flame,F=b.fx;let pw=null;
  for(const m of b.mods){if(m.k!=='flame')continue;m.on=false;if(m.ghost||m.ko||b.off||!F.power||(F.sw&&!swOK(b)))continue;pw??=b.npf??0;if(pw<=0||!(fltFuel(m)||b.st.resin>0))continue;
   const s=fltS(m),mh=fltH(b,m);s.tc-=dt;if(s.tc<=0||s.tgt&&(s.tgt.dead||s.tgt.hp<=0)){s.tc=.2;s.tgt=findTarget(b,T.R,b.pri,mh)}
   b.fpw+=MOD.flame.pow;const t=s.tgt;if(!t)continue;b.work=true;
   const tx=tgtX(t),ty=tgtY(t),to=Math.atan2(ty-b.cy,tx-b.cx),d=Math.hypot(tx-b.cx,ty-b.cy)*S,q=s.ang===null?0:fltDA(to,s.ang);s.ang=s.ang===null?to:s.ang+Math.max(-T.turn*dt,Math.min(T.turn*dt,q));
   s.pit=Math.atan2(tgtH(t)*.8+gY(tx*S,ty*S)-mh-gY(b.cx*S,b.cy*S),Math.max(1,d-1));s.far=Math.min(T.R*S,d+3);
   if(Math.abs(fltDA(to,s.ang))>.3)continue; // still turning
   if(!fltFuel(m)){if(!stTake(b,'resin'))continue;m.fuel=T.fuel}m.fuel-=dt;m.on=true;s.last=time;
   s.cd-=dt;if(s.cd<=0){s.cd=Math.max(0,s.cd+T.tick);const dmg=T.dmg*T.tick*pw*(m.mult||1);for(const e of enemies.concat(nests)){if(e.dead||!fltHit(b,s,e)||e!==t&&!sees(b,mh,e))continue;if(!e.nest)e.burn=T.burnT;fltHurt(e,dmg,'fire')}}}};
 // on fire: goes on for a while after the flames have let go
 const _e=updEnemy;updEnemy=function(e,dt){_e.apply(this,arguments);if(!(e.burn>0)||e.dead)return;e.burn-=dt;e.bt=(e.bt||0)+dt;if(e.bt>=.5){e.bt-=.5;fltHurt(e,TUR.flame.burn*.5,'burn')}};
 const _s=frameUses;frameUses=function(b){const u=_s(b);if(b.mods.some(fltIs))u.add('resin');return u};
 // a gun in the same machine: ammo and fuel share the room, so one can't lock out the other
 const _i=frameIns;frameIns=function(b){const s=_i(b);if(b.fx.work.some(m=>m.k==='flame'))for(const k of b.fx.work.some(m=>m.k==='gun')?['am','resin']:s.length?['resin']:[])if(!s.includes(k))s.push(k);return s};
 // loading by hand with the Zapper, as ammo
 const room=b=>Math.min(20,(b.st.resin||0)+b.fx.cap-stN(b)),low=b=>b.mods&&!b.ghost&&b.fx&&b.mods.some(fltIs)&&(b.st.resin||0)<room(b)&&((pack.resin||0)>0||nearHQ()&&inv.resin>0);
 const _n=frameNeedsWork;frameNeedsWork=b=>_n(b)||low(b);
 const _w=modWeld;modWeld=function(b,dt){if(_w.apply(this,arguments))return true;if(!low(b))return false;const n=Math.floor(Math.min(5,room(b)-(b.st.resin||0)));if(n<1)return false;const a=Math.min(n,pack.resin||0);if(a){pack.resin-=a;if(!pack.resin)delete pack.resin}const c=nearHQ()?Math.min(n-a,inv.resin||0):0;inv.resin-=c;stAdd(b,'resin',a+c);if(time>weldMsgT){weldMsgT=time+1;toast('Loading resin fuel: '+b.st.resin+'/'+room(b))}return true};
 const _v=vmIdle;vmIdle=function(b,m){return m.k==='flame'?m.on||fltFuel(m)||b.st.resin>0?null:MOD.flame.n+': no resin fuel':_v(b,m)};
 const _p=framePanel;framePanel=function(b){let h=_p(b);if(b.ghost||!b.fx||!b.mods.some(fltIs))return h;const k=Math.round((b.st.resin||0)*TUR.flame.fuel/b.mods.filter(fltIs).length);
  h=`<div>${ic('resin')} ${k?'Fuel for '+k+' s of fire':'<span style="color:#ffc24a">No resin fuel: belt some in, or hold the Zapper on it with some in your backpack</span>'}</div>`+h;
  if(!b.mods.some(m=>m.k==='gun'))h+=`<div class="lbl">Target</div>`+seg('pri',[['near','Nearest'],['tough','Toughest'],['fly','Flyers']],b.pri);return h}}
// ---------- looks ----------
try{if(gl&&TXR.P){const K={};setInit('flame',FLTM,FLTB64,K,'flamethrower');for(const i of[0,1,2])TXR.vao['flame'+i]=TXR.vao[K['flame'+i]];TXM.flame={m:[FLTM.flame0,FLTM.flame1]}}}catch(e){console.error('flamethrower model off:',e)}
{const _l=txLook;txLook=function(b,m){if(m.k!=='flame')return _l(b,m);FLT.of.set(m,b);const f=fltFuel(m)||b.st.resin>0;return[m.on?1:f&&b.npf>0?.55+.1*Math.sin(time*5+b.cx):f?.25:.05,m.on?2:b.npf>0?f?2:3:0]};
 const _t=txTurn;txTurn=function(m,A,T){if(m.k!=='flame')return _t(m,A,T);const b=FLT.of.get(m),s=b&&!TXG?fltS(m):null,yl=Math.hypot(A[3],A[5])||1,xl=Math.hypot(A[0],A[2])||1;let a=0;
  if(s){if(s.va===undefined||s.ang===null)s.va=s.ang;else s.va+=fltDA(s.ang,s.va)*.3;if(s.va!==null){const x=Math.cos(s.va),z=Math.sin(s.va);a=Math.atan2(-(x*A[0]+z*A[2])/xl,(x*A[3]+z*A[5])/yl)}s.vp+=((m.on||time-s.last<2?Math.max(-.7,Math.min(1.1,s.pit)):0)-s.vp)*.15}
  const B=txSpin(A,2,[1,1,0],a),D=txSpin(B,0,[0,1.15,1.16],s?s.vp:0),k=s?txLook(b,m):[1,2];txPut('flame2',D,m.ko?.35:1,m.ko?0:k[0],m.hit>0?.55:0,m.ko?3:k[1]);
  if(s&&!m.ko)try{fltFlame(b,m,s,D,T)}catch(e){if(!FLT.err)console.warn('flames:',FLT.err=e.message)}return B}}
// the stream: burning puffs leave the mouth fast, slow down in the air and end about s.far metres out. D = the lance's matrix
function fltFlame(b,m,s,D,T){const dt=Math.max(0,Math.min(.1,T-(s.t??T)));s.t=T;if(paused)return;const at=v=>[0,1,2].map(i=>D[9+i]+D[i]*v[0]+D[3+i]*v[1]+D[6+i]*v[2]),ax=zhN([D[3],D[4],D[5]]),M=at([1,2.7,1.16]);
 if(!wrNear(M[0],M[2],150))return;const f=fltFuel(m)||b.st.resin>0;
 // the pilot flame
 if(f&&b.npf>0&&!m.on&&zhReady()&&wrNear(M[0],M[2],45)&&Math.random()<dt*20)mfJet('mz_jet',at([1,2.78,1.0]),ax,.16+zhR()*.1,.035,[1,.6,.25],.8,.09);
 if(!m.on){s.e=0;return}
 const life=.72,v=(s.far-1.2)*2.48,yE=M[1]+ax[1]/Math.max(.2,Math.hypot(ax[0],ax[2]))*(s.far-1.2),vy=(Math.max(.45,yE)-M[1])/life;s.e+=dt*120;
 while(s.e>1){s.e--;const sp=()=>wrR(-.075,.075),k=wrR(.82,1.06),h=Math.hypot(ax[0],ax[2])||1,x=ax[0]/h+sp(),z=ax[2]/h+sp(),g=wrR(0,dt);wfxAdd(1,M[0]+x*v*k*g,M[1]+vy*g,M[2]+z*v*k*g,x*v*k,vy*k+wrR(-.1,.9),z*v*k,life*wrR(.85,1.2),.42,wrR(1.2,1.9)*Math.min(1,.45+s.far/16),FLT.c)}
 const E=[M[0]+ax[0]*s.far*.8,Math.max(.5,yE),M[2]+ax[2]*s.far*.8],q=.8+.2*Math.sin(T*31)+zhR()*.15,C=[1,.56,.2];
 dlHold(M.map((c,i)=>c+ax[i]*.6),8,C,1.7*q);dlHold(E,12,C,2.6*q);
 if(zhReady()){for(const w of[.17,.09])mfJet('mz_jet',M.map((c,i)=>c+ax[i]*.85),ax,2.1+zhR()*.5,w,w>.1?C:[1,.9,.65],.9,.05);
  if(Math.random()<dt*7)wfxSparks(...E,4,3);if(Math.random()<dt*2.2&&!s.fly)zhSp('scorch','fl',[E[0]+zhV(2),.02,E[2]+zhV(2)],[0,0,0],.7+zhR()*.6,[1,1,1],.75,9,false)}
 if(Math.random()<dt*5)wfxSmoke(E[0],E[1]+.4,E[2],.4)}
// whatever burns carries its own flames and light
function fltBurning(dt){for(const e of enemies){if(!(e.burn>0)||e.dead)continue;const x=e.vx??e.x*S,z=e.vz??e.y*S;if(!wrNear(x,z,110))continue;const h=EH[e.t],y=EN[e.t].fly?h-.4:h*.35,I=Math.min(1,e.burn),r=.25+(EN[e.t].r||.3)*S*.5;e._bf=(e._bf||0)+dt*15*I;while(e._bf>1){e._bf--;wfxFire(x,y,z,.25+.2*h,r)}if(Math.random()<dt*2.5)wfxSmoke(x,y+h*.4,z,.2);dlHold([x,y+.5,z],5+h,[1,.56,.2],1.1*I*(.85+.15*Math.sin(time*23+e.ph)))}}
// ---------- sound: one roar for all that fire near you, a burst when one lights ----------
Object.assign(SFX,{g_flame:{n:1,bus:'m',pri:3,vol:.45,loop:1,ref:8},g_flame_on:{n:2,bus:'m',pri:3,vol:.6,pit:.05,max:3,ref:8}});
{const _r=render;render=function(T,rdt){if(grid&&started&&!over&&!paused)fltBurning(Math.min(.1,rdt||0));_r.apply(this,arguments);if(!SND.ctx||!grid)return;if(!started||over){sndLoop('flg_flame','g_flame',false);return}if(paused)return;const n=acNow();if(n-FLT.snd<.1)return;FLT.snd=n;
  const o={};for(const b of blds){if(!b.mods||b.dead||!wkNear(b,70))continue;for(const m of b.mods){if(m.k!=='flame')continue;const s=fltS(m),at=[b.cx*S,fltH(b,m),b.cy*S],on=m.on||time-s.last<.15;if(on){wkAdd(o,'g_flame',at,1);if(!s.on0)snd('g_flame_on',{at})}s.on0=on}}
  wkLoops('fl',o,['g_flame'],1)}}
