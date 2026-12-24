// ---------- the Conveyor lift as a part to unlock (v2.41) [gospel, Dec 24: "keep conveyor lifts as unlockable tech"; tier, cost and how it is fitted are Claude's proposal] ----------
// Belts make ramps to raised ports by themselves (97-elevated.js). From tier 2 a port can get a lift instead: the belt stays on the ground right below it. How the lift runs and looks: 77-lift.js.
// While it waits for the Zapper the lift is a ghost module of its own that shares the port's slot. Once welded it is no module any more but a property of its port: m.lift=2.
Object.assign(MOD,{lift:{n:'Conveyor lift',v:[[0,0,0]],cost:{motor:1,gear:2,fe:2},rule:'port',pow:0,tier:2,c:'#538200',d:'Aim at an input or output port above the ground: carries items straight up or down between it and a belt on the ground, where a ramp has no room. Needs no power.'}});
MOD.lift.or=[[[0,0,0]]];MODS.push('lift');MC.lift=hx(MOD.lift.c);BM_ICON.push('lift');BM_FAM.find(f=>f.n==='Logistics').k.push('lift');
const lpAt=(b,vx,k)=>b.mods.find(m=>(k?m.k===k:m.k==='in'||m.k==='out')&&m.vx[0].join()===vx[0].join()); // the port (or the lift ghost, k = 'lift') in a slot
fOcc=function(b){const o=new Map();for(const m of b.mods)if(m.k!=='lift')for(const v of m.vx)o.set(v.join(),m);return o};
{const _f=modFit;modFit=function(b,k,vx,face){if(k!=='lift')return _f(b,k,vx,face);if(MOD.lift.tier>tier)return'Locked — reach tier '+MOD.lift.tier;
  const p=lpAt(b,vx);if(!p||!(p.face>=0&&p.face<4))return'Aim at an input or output port above the ground';if(!lfUp(b,p))return'This port is on the ground, a belt reaches it without a lift';return p.lift===2||lpAt(b,vx,'lift')?'This port has a lift already':null};
 const _c=modCandidate;modCandidate=function(){if(modK!=='lift')return _c();const r=frameRay();if(!r)return null;if(r.b.ghost)return{b:r.b,hit:r.hit,err:'Weld the frame first'};
  const p=r.hit&&lpAt(r.b,r.hit.v?[r.hit.v]:r.hit.m.vx);if(!p)return{b:r.b,hit:r.hit,err:'Aim at an input or output port above the ground'};const vx=p.vx.map(v=>v.slice());return{b:r.b,vx,face:p.face,hit:r.hit,err:modFit(r.b,'lift',vx,p.face)||undefined}};
 // welded: the ghost goes, its port has the lift, and a ramp that led up to it comes down
 const _w=modWeld;modWeld=function(b,dt){const r=_w.apply(this,arguments),g=b.mods&&b.mods.filter(m=>m.k==='lift'&&!m.ghost);if(g&&g.length){b.mods=b.mods.filter(m=>!g.includes(m));for(const m of g){const p=lpAt(b,m.vx);if(!p)continue;p.lift=2;const l=portLane(b,p);up=laneAny(l,lfUp(b,p),p);orderDirty=true;if(!up||up.t!=='belt'||evFit(evPath(up),evPorts(),1)!==1)evConnect();
    if(!laneAt(l[0],l[1])&&laneAny(l,lfUp(b,p),p))toast('The belt up here can\'t come down to the lift: lay one on the ground below it',1)}frameCalc(b)}return r};
 const laneAny=(l,h,p)=>(p.k==='out'?laneIn:laneOut)(l[0],l[1],h);
 // taking apart: the lift first, then its port. All of it is given back
 const _d=delMod;delMod=function(b){const m=_d(b);if(!m||m.k!=='in'&&m.k!=='out')return m;return lpAt(b,m.vx,'lift')||(m.lift===2?{k:'lift',vx:m.vx,face:m.face,ghost:0,paid:1,wp:1,of:m}:m)};
 const _g=modGrind;modGrind=function(b,m){if(m.of){const p=m.of;evOff(b,p);b.mods.push(m);return _g.call(this,b,m)}
  if(m.k==='in'||m.k==='out'){const g=lpAt(b,m.vx,'lift');if(g)_g.call(this,b,g);if(m.lift===2)modGrind(b,{k:'lift',vx:m.vx,face:m.face,ghost:0,paid:1,wp:1,of:m})}
  if(b.mods.includes(m))_g.apply(this,arguments)};
 // so does a wreck
 const _s=salvage;salvage=function(x,y){const w=wrecks.get(y*W+x);if(w&&w.mods)for(const m of w.mods)if(m.lift===2)for(const k in MOD.lift.cost){const n=MOD.lift.cost[k],p=packAdd(k,n);if(n>p)inv[k]=(inv[k]||0)+n-p}_s(x,y)};
 // a blueprint lists the lifts as parts of their own, so they are paid and welded like the rest
 const _b=bpFromFrame;bpFromFrame=function(b){const d=_b(b);if(d)b.mods.forEach((m,i)=>{if(m.lift===2)d.m.push(['lift',d.m[i][1],d.m[i][2]])});return d};
 // the ghost and the preview are drawn as the lift will stand
 const _t=txMod;txMod=function(b,m,T){if(m.k!=='lift')return _t(b,m,T);const p=lpAt(b,m.vx);if(p)lfDraw(b,{k:p.k,vx:p.vx,face:p.face,lift:2},0)};
 const _p=modPreview;modPreview=function(){if(modK!=='lift')return _p();if(!started)return;const c=modCandidate();modAim=c;if(!c||!c.vx)return;TXG=txTint(c.err?[1,.35,.3,.45]:[.35,1,.5,.45],.55);txMod(c.b,{k:'lift',vx:c.vx,face:c.face},0);TXG=0}}
