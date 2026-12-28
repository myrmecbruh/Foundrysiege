// ---------- radar (user, Dec 25: "radar (reveals map, indicates enemies on compass)") [gospel: those two things; that it is a module, its reach, speed, cost and power are Claude's] ----------
// Module radar, top layer, open sky. While it has power its reach m.r grows from RD.r0 to RD.R tiles; what it has reached stays uncovered on the map.
// What a running radar reaches is in sight (MP.eyes in 87-map.js: lit, enemies drawn on the map), its enemies stand on the compass wherever you are, and fabricators that hold land there are marked on the map (trReveal in 99-territory.js).
// Without power it goes blind at once. m.r is saved with the module, so it picks up where it was.
// Model: 99-radar-data.js (bed 0, turning head 1), pictures tx/radar_*, made by models/radar.
const RD={R:150,r0:14,t:120,turn:.95,N:24,L:[],k:0,n:0}; // tiles, tiles, seconds to full reach, radians a second, compass sectors
Object.assign(MOD,{radar:{n:'Radar',v:SLAB,cost:{motor:2,gear:4,ic:6,cu:8},rule:'top',pow:12,tier:2,c:'#611ba7',d:`Top layer, under open sky. Uncovers the map around it, ${RD.R*S} m each way after ${RD.t/60} minutes, and keeps that land in sight: enemies on it show on the map and as small red marks on your compass.`}});
MOD.radar.or=[SLAB.map(v=>v.slice())];WORK.radar=1;TXV.radar=SLAB;TXFRONT.radar=1;MODS.push('radar');MC.radar=hx(MOD.radar.c);BM_ICON.push('radar');BM_FAM.find(f=>f.n==='Research').k.push('radar');SCR_BAD.radar=1;WK_LOOP.radar='m_hum';
{const _f=modFit;modFit=function(b,k,vx,face){return _f(b,k,vx,face)||(k==='radar'&&drRoof((b.x+b.fw/2)*S,(b.y+b.fh/2)*S)?'Needs open sky above it':null)};
 const _u=frameUpd;frameUpd=function(b,dt){_u.apply(this,arguments);for(const m of b.fx.work){if(m.k!=='radar')continue;const pw=!b.off&&b.fx.power&&!(b.fx.sw&&!swOK(b))?b.npf??0:0;m.on=pw>0;if(!m.on)continue;
  b.work=true;b.fpw+=MOD.radar.pow*m.mult;m.r=Math.min(RD.R,(m.r||RD.r0)+(RD.R-RD.r0)/RD.t*dt*pw*m.mult)}}}
// ---- the running ones as [x, y, reach], reach in whole map cells so the map's masks are not redrawn for every step ----
function rdScan(){const L=[];for(const b of[...blds,...bkFrames('work')])if(b.mods&&!b.dead&&!b.ghost)for(const m of b.mods)if(m.k==='radar'&&!m.ghost&&!m.ko&&m.on){const r=Math.floor((m.r||RD.r0)/MPC)*MPC;const c=b.dr?mpCell(b.cx,b.cy):0;L.push([b.cx,b.cy,r]);if(m._r!==r||m._rc!==c){m._r=r;m._rc=c;mpShow(b.cx,b.cy,r)}}
 RD.L=L;MP.eyes=L;if(++RD.n%4===1)for(const q of L)trReveal(...q)} // fabricators in reach: once a second, new places turn up on a later call
{const _s=step;step=function(dt){_s(dt);if(over||!grid)return;if((RD.k-=dt)<=0){RD.k=.25;rdScan()}};
 const clear=()=>{RD.L=MP.eyes=[];RD.k=0};const _n=newGame;newGame=function(){clear();return _n.apply(this,arguments)};const _a=svApply;svApply=function(){clear();return _a.apply(this,arguments)}}
const rdSees=e=>RD.L.some(q=>Math.hypot(e.x-q[0],e.y-q[1])<=q[2]);
// ---- compass: one small red mark for each of RD.N directions with enemies in it, brighter the nearer, bigger the more ----
function rdMarks(n){if(!RD.L.length)return n;const B=new Map(),px=P.x/S,py=P.z/S;for(const e of enemies){if(e.dead||!rdSees(e))continue;const a=Math.atan2(e.y-py,e.x-px),k=mod(Math.round(a/(2*PI)*RD.N),RD.N),d=Math.hypot(e.x-px,e.y-py);let q=B.get(k);if(!q)B.set(k,q={x:0,y:0,n:0,d:1e9});q.x+=Math.cos(a);q.y+=Math.sin(a);q.n++;q.d=Math.min(q.d,d)}
 for(const q of B.values()){const h=Math.hypot(q.x,q.y)||1;n=cpMark(n,P.x+q.x/h*99,P.z+q.y/h*99,false,CP.HOT,1.35-.75*Math.min(1,q.d/RD.R),.5+.05*Math.min(5,q.n-1))}return n}
// ---- the map: how far each one reaches ----
{const _d=mapDraw;mapDraw=function(){_d();for(const[x,y,r]of RD.L){mapC.beginPath();mapC.arc((x-MP.x)*MP.z+VW/2,(y-MP.y)*MP.z+VH/2,r*MP.z,0,7);mapC.strokeStyle='#b98cff90';mapC.lineWidth=1.5;mapC.stroke()}}}
// ---- panel ----
{const _p=framePanel;framePanel=function(b){let h=_p(b);if(b.ghost||!b.fx)return h;const m=b.mods.find(m=>m.k==='radar'&&!m.ghost);if(!m)return h;const r=m.r||RD.r0,n=m.on?enemies.filter(e=>!e.dead&&Math.hypot(e.x-b.cx,e.y-b.cy)<=r).length:0;
  return h+`<div class="lbl">Radar</div><div>${m.on?`Sees ${Math.round(r*S/10)*10} m${r<RD.R?` of ${RD.R*S} m, still reaching out`:''} · ${n||'no'} ${n===1?'enemy':'enemies'} in sight`:'<span style="color:#ffc24a">Blind: it needs power</span>'}</div>`}}
// ---- looks ----
try{if(gl&&TXR.P&&typeof RADM!=='undefined'){const K={};setInit('radar',RADM,RADB64,K,'radar');for(const i of[0,1])TXR.vao['radar'+i]=TXR.vao[K['radar'+i]];TXM.radar={m:[RADM.radar0,RADM.radar1]}}}catch(e){console.error('radar model off:',e)}
{const _l=txLook;txLook=(b,m)=>m.k==='radar'?[m.on?1:.05,m.on?2:0]:_l(b,m);
 // runs up and down slowly; a ghost stands still
 const _t=txTurn;txTurn=(m,A,T)=>{if(m.k!=='radar')return _t(m,A,T);const dt=Math.max(0,Math.min(.1,T-(m._t??T)));m._t=T;if(!paused){m._w=(m._w||0)+((m.on&&!m.ko?1:0)-(m._w||0))*Math.min(1,dt*1.2);m._a=((m._a||0)+m._w*RD.turn*dt)%(2*PI)}return txSpin(A,2,[1,1,0],m._a||0)}}
