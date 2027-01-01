// ---------- the Droneworks: builds the tier 2 drones (js/99-tier2.js) and, from tier 3 on, those of js/99-tier3.js ----------
// [gospel] (user, Dec 26 and 27): the name, its 14 slots (2 wide, 3 long on the bottom layer, 4 long on the one above), look B with the door in the flat end and the turbine in the slanting back, and that this is where the Salamander, Journeyman and Pig are built. Price, power and room are Claude's.
// b.dw is the kind it builds. Parts come from the frame's storage, and what is finished drives out of the gate. A 1x2x1 frame holds it and, under its overhang, an input port.
// Model: js/99-works-data.js (building works0, rotor works1), tx/works_*, made by models/drone (works_game.py).
const DWK={kinds:['salam','journ','pig'],tier:{},room:60,cen:[1,.58,1.39],up:[0,-.7001,.7141],out:[0,-.7141,-.7001],at:[1,2.95,.145]}; // room: extra storage; cen, up, out: how the rotor sits in the back; at: where the drone stands inside (slots)
// the Pig is also in the Assembler's list (99-tier2.js)
const wkLock=k=>(DWK.tier[k]||2)>Math.max(2,tier); // a kind you can't pick yet
const WK_NO={in:{},tm:1,no:1},wkOff=b=>b.mods.some(m=>m.k==='works'&&m.mk===null),wkRec=b=>wkOff(b)?WK_NO:CWT[b.dw]&&CWT[b.dw].rec||CWT.salam.rec;
{const rows=(y0,y1,z)=>{const o=[];for(let y=y0;y<y1;y++)for(const x of[0,1])o.push([x,y,z]);return o},V=rows(1,4,0).concat(rows(0,4,1)),rz=v=>[-v[1],v[0],v[2]];
 Object.assign(MOD,{works:{n:'Droneworks',v:V,cost:{motor:4,gear:4,ic:6,arm:6},rule:'gate',pow:15,tier:2,c:'#538200',d:'Builds bigger drones (click it to pick one): Salamander, Journeyman and Pig, and from tier 3 on Porter, Ram, Mule, Golem, Pilot, Overseer and Tinker. Bottom layer, its gate on an outer face: finished drones drive out there. The room under its overhanging back takes an input port.'}});
 MOD.works.or=[V.slice()];for(let i=0;i<3;i++)MOD.works.or.push(MODNORM(MOD.works.or[i].map(rz)));
 WORK.works=1;TXV.works=V;MODS.push('works');MC.works=hx(MOD.works.c);BM_ICON.push('works');BM_FAM.find(f=>f.n==='Logistics').k.push('works');BM_SUB.Logistics.find(g=>g[0]==='Transport')[1].push('works');SCR_BAD.works=1;WK_LOOP.works='m_hum';BP_SET.push('dw')}
// the way the gate looks: away from the overhang. [dx, dy, middle of the door's edge in slots]
function wkGate(vx){const mean=(L,i)=>L.reduce((a,v)=>a+v[i]+.5,0)/L.length,lo=Math.min(...vx.map(v=>v[2])),B=vx.filter(v=>v[2]===lo),T=vx.filter(v=>v[2]>lo),d=[mean(B,0)-mean(T,0),mean(B,1)-mean(T,1)],dx=Math.abs(d[0])>.1?Math.sign(d[0]):0,dy=dx?0:Math.sign(d[1]),i=dx?0:1,s=dx||dy,e=B.map(v=>v[i]),end=s>0?Math.max(...e)+1:Math.min(...e),c=[mean(B,0),mean(B,1)];c[i]=end;return{dx,dy,lo,c}}
{const _f=modFit;modFit=function(b,k,vx,face){const e=_f(b,k,vx,face);if(e||k!=='works')return e;const g=wkGate(vx),[nx,ny]=fdim(b);if(g.lo)return'Must be on the bottom layer';
  return(g.dx?g.c[0]===(g.dx>0?nx:0):g.c[1]===(g.dy>0?ny:0))?null:'Its gate must be on an outer face'};
 const _i=frameInit;frameInit=function(b,p){_i(b,p);if(!b.dw)b.dw='salam'};
 const has=b=>b.fx&&b.fx.work.some(m=>m.k==='works');
 const _c=frameCalc;frameCalc=function(b){_c(b);for(const m of b.fx.work)if(m.k==='works'){b.fx.cap+=DWK.room;b.dw=DWK.kinds.includes(b.dw)?b.dw:'salam'}};
 const _u=frameUses;frameUses=function(b){const u=_u(b);if(has(b))for(const i in wkRec(b).in)u.add(i);return u};
 const _n=frameIns;frameIns=function(b){const s=_n(b);if(has(b))for(const i in wkRec(b).in)if(!s.includes(i))s.push(i);return s};
 const _s=setOpt;setOpt=function(b,k,v){if(k!=='dw')return _s(b,k,v);if(!DWK.kinds.includes(v)||wkLock(v)||v===b.dw&&!wkOff(b))return;b.dw=v;for(const m of b.mods)if(m.k==='works'){m.p=0;delete m.mk}frameCalc(b)};
 const _g=pgItem;pgItem=function(b,m){return m.k==='works'&&!m.ghost&&!m.ko?m.mk===null?null:b.dw:_g(b,m)};
 const _w=vmIdle;vmIdle=function(b,m){if(m.k!=='works'||m.on||m.mk===null)return _w(b,m);const n=MOD.works.n+': ',r=wkRec(b).in,l=Object.keys(r).filter(i=>(b.st[i]||0)<r[i]).map(i=>(r[i]-(b.st[i]||0))+' '+IT[i].n.toLowerCase());return n+(l.length?'waiting for '+vmAnd(l,'and'):m.wy||'about to start')};
 const _p=framePanel;framePanel=function(b){let h=_p(b);if(b.ghost||!has(b))return h;const r=wkRec(b),T=CWT[b.dw],m=b.fx.work.find(m=>m.k==='works');
  return`<div class="lbl">Droneworks builds</div><div class="seg" style="flex-wrap:wrap">${DWK.kinds.filter(k=>!wkLock(k)).map(k=>`<button data-a="set" data-k="dw" data-v="${k}" class="${k===b.dw&&!r.no?'on':''}">${ic(k)} ${CWT[k].n}</button>`).join('')}</div>${DWK.kinds.some(wkLock)?`<div class="lbl">From tier 3 on also: ${DWK.kinds.filter(wkLock).map(k=>CWT[k].n).join(', ')}.</div>`:''}${r.no?'<div style="color:#ffc24a">Nothing picked yet, so it stands still.</div>'+h:`<div>${Object.entries(r.in).map(([k,n])=>`${ic(k)} ${Math.min(n,b.st[k]||0)}/${n}`).join(' ')} · ${r.tm} s</div><div>${T.cap} claws · health ${T.hp} · ${T.v} m/s · sees ${T.eye} m · ${T.mw} MW</div>${m.wy&&!m.on?`<div style="color:#ffc24a">${m.wy}</div>`:''}`+h}`};
 const _b=bpSuggest;bpSuggest=function(d,skip){return d.m.some(m=>m[0]==='works')&&!BPS.some(q=>q!==skip&&q.name==='Droneworks')?'Droneworks':_b(d,skip)}}
// ---------- building ----------
// the tile in front of the gate, on the storey the frame stands on
function wkExit(b,m){const g=wkGate(m.vx),X=b.x+(g.c[0]+g.dx)/2,Y=b.y+(g.c[1]+g.dy)/2;return{l:b.sto||0,x:Math.floor(X),y:Math.floor(Y),dx:g.dx,dy:g.dy}}
{const _u=frameUpd;frameUpd=function(b,dt){_u.apply(this,arguments);for(const m of b.fx.work){if(m.k!=='works')continue;const was=m.wy;m.on=false;m.wy='';if(b.off||!b.fx.power||b.fx.sw&&!swOK(b))continue;const pw=b.npf??0;if(pw<=0||CW_OFF)continue;
  const r=wkRec(b);if(r.no||!Object.keys(r.in).every(i=>(b.st[i]||0)>=r.in[i]))continue;
  if(m.p>=1){const e=wkExit(b,m);if(CW.L.length>=CW.max){m.wy='you have '+CW.max+' drones, as many as the HQ can guide';if(!was)cwFull();continue}
   if(!cwOn(e.l,e.x,e.y)||CW.L.some(d=>d.l===e.l&&Math.hypot(d.x-(e.x+.5)*S,d.z-(e.y+.5)*S)<1.1)){m.wy='something is in front of the gate';continue}
   for(const i in r.in)stTake(b,i,r.in[i]);m.p=0;const d=cwNew((e.x+.5-e.dx*.35)*S,(e.y+.5-e.dy*.35)*S,b.dw);d.l=e.l;d.h=Math.atan2(e.dy,e.dx);toast(cwNm(d)+' is ready');snd('c_frame',{at:[d.x,STH*d.l+.6,d.z]});continue}
  m.p=Math.min(1,m.p+dt*m.mult*pw/r.tm);m.on=true;m._dw=b.dw;b.work=true;b.fpw+=MOD.works.pow}}}
// ---------- looks ----------
try{if(gl&&TXR.P&&typeof WKM!=='undefined'){const K={};setInit('works',WKM,WKB64,K,'works');for(const i of[0,1])TXR.vao['works'+i]=TXR.vao[K['works'+i]];TXM.works={m:[WKM.works0,WKM.works1]}}}catch(e){console.error('Droneworks model off:',e)}
// the rotor's place in the building
function wkRotor(A){const C=txAdd(A,DWK.cen),m=v=>[0,1,2].map(r=>A[r]*v[0]+A[3+r]*v[1]+A[6+r]*v[2]);return[A[0],A[1],A[2],...m(DWK.up),...m(DWK.out),C[9],C[10],C[11]]}
{const _l=txLook;txLook=(b,m)=>m.k==='works'?[m.on?1:b.npf>0?.6:.05,m.on?2:0]:_l(b,m);
 const _t=txTurn;txTurn=(m,A,T)=>{if(m.k!=='works')return _t(m,A,T);const dt=Math.max(0,Math.min(.1,T-(m._t??T)));m._t=T;if(!paused){m._w=(m._w||0)+((m.on&&!m.ko?1:0)-(m._w||0))*Math.min(1,dt*1.4);m._a=((m._a||0)+m._w*9*dt)%(2*PI)}
  // the drone on the stocks: first the body, then wheels, then arms
  if(!TXG&&m.p>.04&&CWT[m._dw]){const C=txAdd(A,DWK.at);C[10]+=gY(C[9],C[11]);t2Part(m._dw,C,m.p);if(m.on&&!paused&&(C[9]-P.x)**2+(C[11]-P.z)**2<1600){const s=Math.random();if(s<.12)burst((C[9]+A[0]*(Math.random()-.5)*.8+A[3]*(Math.random()-.5))/S,(C[11]+A[2]*(Math.random()-.5)*.8+A[5]*(Math.random()-.5))/S,.6,2,'spark',2);dlHold([C[9],C[10]+.9,C[11]],3,[.6,.8,1],.25+.5*s)}}
  return txSpin(wkRotor(A),2,[0,0,0],m._a||0)}}
