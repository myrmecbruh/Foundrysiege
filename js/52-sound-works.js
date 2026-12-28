// ---------- sounds of the works: machines, belts, power, the HQ (sound batches 3 and 5) ----------
// Looks at the factory eight times a second. All machines of one kind near you share one loop, placed where most of them are.
const WK={t:0,fu:null,seen:new WeakMap(),pw:true,nodes:null,left:0,doors:[1,1],dir:[0,0],beac:0,plug:0,alarm:0,err:''};
const WK_LOOP={drill:'m_drill',furnace:'m_furnace',drawer:'m_drawer',gencore:'m_gen',fan:'m_fan',speed:'m_speed',filter:'m_filter',battery:'m_batt',power:'m_hum',relay:'m_hum',repair:'m_repair',dish:'m_uplink'},WK_R=34;
// adds one source to a kind: near ones weigh most
function wkAdd(o,n,p,rate,g){const d=Math.hypot(p[0]-P.x,p[1]-P.y-1.7,p[2]-P.z);const w=(g||1)/(d*d+9),q=o[n]||(o[n]={w:0,m:0,x:0,y:0,z:0,r:0});q.w+=w;q.m=Math.max(q.m,w);q.x+=p[0]*w;q.y+=p[1]*w;q.z+=p[2]*w;q.r+=rate*w}
// runs the loops of a group: many sources are a little louder than one. Phones keep only the strongest few
function wkLoops(tag,o,names,cap,R){const L=names.filter(n=>o[n]).sort((a,b)=>o[b].w*SFX[b].vol-o[a].w*SFX[a].vol).slice(0,cap);
 for(const n of names){const q=o[n];if(!L.includes(n)){sndLoop(tag+n,n,false,{fade:.12});continue}
  sndLoop(tag+n,n,true,{at:[q.x/q.w,q.y/q.w,q.z/q.w],vol:Math.min(1.7,Math.sqrt(q.w/q.m)),rate:q.r/q.w,fade:.12})}}
const wkBig=b=>FR[b.t].H>1||FR[b.t].L>2,wkNear=(b,r)=>Math.abs(b.cx*S-P.x)<r&&Math.abs(b.cy*S-P.z)<r;
const WK_NAMES=[...new Set(Object.values(WK_LOOP))];
function wkMachines(){const o={},far={n:0,x:0,z:0};let hot=0;
 for(const b of blds){if(!b.mods||b.dead)continue;const nr=wkNear(b,WK_R);if(!nr){if(b.work&&!b.ghost){far.n++;far.x+=b.cx*S;far.z+=b.cy*S}WK.seen.delete(b);continue}
  if(b.ghost)continue;const at=acAt(b),pw=b.npf||0,rate=.6+.4*Math.min(1,pw),first=!WK.seen.has(b),s=first?{work:b.work,off:!!b.off,sw:null,n:b.n||0,wt:0,arm:0,spk:1+Math.random()*4,tgt:null,mt:-9,m:new Map()}:WK.seen.get(b);if(first)WK.seen.set(b,s);
  const F=b.fx,runs=F.work.some(m=>m.k!=='gun'&&m.k!=='arc'&&m.k!=='flame'&&m.k!=='repair'&&m.k!=='welder');
  // starts and stops: the change has to last a second and a half, a machine waiting for ore would chatter otherwise
  if(b.work!==s.work){s.wt+=.125*speed;if(s.wt>1.5){s.work=b.work;s.wt=0;if(runs&&!!b.off===s.off){const l=wkBig(b);snd((b.work?'m_start_':'m_stop_')+(l?'l':'s'),{at})}}}else s.wt=0;
  if(!!b.off!==s.off){s.off=!!b.off;s.work=b.work;snd(b.off?'m_off':'m_on',{at})}
  if(F.sw){const k=swOK(b);if(s.sw!==null&&k!==s.sw)snd(k?'m_sw_on':'m_sw_off',{at});s.sw=k}
  let dish=false,ko=0;for(const m of b.mods)if(m.ko&&!m.ghost)ko++;
  for(const m of b.mods){if(m.ghost)continue;if(m.ko){s.spk-=.125*speed/ko;if(s.spk<=0){s.spk=1.2+Math.random()*4;snd('d_spark',{at:slotW(b,m.vx[0])})}continue}
   const n=WK_LOOP[m.k];let on=!!m.on&&!b.off;
   if(m.k==='power'||m.k==='relay')on=pw>0;else if(m.k==='battery')on=pw>0&&(b.batE||0)>1;else if(m.k==='fan'||m.k==='speed')on=b.work&&!b.off;
   const p=s.m.get(m)||{p:m.p||0,on:null};
   if(n&&on)wkAdd(o,n,slotW(b,m.vx[0]),m.k==='relay'||m.k==='power'||m.k==='battery'?1:m.k==='gencore'?1:rate,m.k==='power'?.6:1);
   if(m.k==='gencore'){if(p.on===false&&on)snd('m_light',{at});if(on)hot++}
   if(m.k==='press'&&on&&(m.p||0)<p.p)snd('m_press',{at:slotW(b,m.vx[0]),rate:.92+.08*rate});
   if(m.k==='arm'&&on){s.arm-=.125*speed;if(s.arm<=0){s.arm=.8+Math.random()*.9;snd('m_arm',{at:slotW(b,m.vx[0]),rate})}}
   if(m.k==='beacon'&&pw>0&&WK.beac<=0&&wkNear(b,14)){WK.beac=2.1;snd('m_beacon',{at:slotW(b,m.vx[0])})}
   if(m.k==='dish')dish=true;p.p=m.p||0;p.on=on;s.m.set(m,p)}
  if(dish&&(b.n||0)>s.n)snd('m_chirp',{at});s.n=b.n||0;
  // a gun with nothing to fire while a drone is close clicks on an empty chamber
  if(F.power&&!b.off&&!b.st.am&&F.work.some(m=>m.k==='gun')&&time-(s.mt)>5&&enemies.some(e=>!e.dead&&Math.hypot(e.x-b.cx,e.y-b.cy)<12)){s.mt=time;snd('g_empty',{at})}}
 WK.beac-=.125;wkLoops('m',o,WK_NAMES,SND.max>16?10:5);
 // from outside, the whole plant is one far-off murmur
 const fx_=far.n?far.x/far.n:0,fz=far.n?far.z/far.n:0;sndLoop('far','w_far',far.n>=3&&hot+far.n>=4,{at:[fx_,3,fz],vol:Math.min(1.4,.35+far.n/22),fade:.6})}
// ---------- belts ----------
const WK_ORE={io:1,co:1,coal:1,sap:1,shell:1,quartz:1,salt:1,lode:1,ember:1};
function wkBelts(){const o={};let n=0,pickd=null;for(const b of blds){if(!BELTY[b.t]||b.t==='pipe'||b.dead)continue;const dx=b.cx*S-P.x,dz=b.cy*S-P.z;if(dx>12||dx<-12||dz>12||dz<-12)continue;
  if(b.t==='belt'){if(!b.it)continue;wkAdd(o,'b_belt',[b.cx*S,.3,b.cy*S],1);if(dx*dx+dz*dz<64&&Math.random()<1/++n)pickd=b}
  else{const k=b.t==='split'?b.it:(b.ln[0]&&b.ln[0].it)||(b.ln[1]&&b.ln[1].it),was=WK.seen.get(b);if(k&&was===0&&dx*dx+dz*dz<100)snd('b_route',{at:[b.cx*S,.3,b.cy*S]});WK.seen.set(b,k?1:0)}}
 wkLoops('b',o,['b_belt'],1);if(pickd&&Math.random()<Math.min(.45,.04*n)*Math.min(2,speed))snd(WK_ORE[pickd.it]?'b_ore':'b_part',{at:[pickd.cx*S,.3,pickd.cy*S]})}
const wkTh={};function wkGap(k,g){const n=acNow();if(n-(wkTh[k]||-9)<g)return false;wkTh[k]=n;return true}
{const _u=frameUpd;frameUpd=function(b,dt){WK.fu=b;try{_u.apply(this,arguments)}finally{WK.fu=null}};
 const _a=accept;accept=function(t,item,sx,sy){const r=_a.apply(this,arguments);if(r&&started){if(t===hq){const i=hqPort(sx,sy),p=HQP[i]||[0,0,0,0];if(wkGap('hq'+i,.2))snd('h_take',{at:[hq.cx*S+p[0],1,hq.cy*S+p[1]]})}
   else if(WK.fu&&BELTY[t.t]){if(wkNear(WK.fu,16)&&wkGap('port',.09))snd('m_port',{at:[t.cx*S,.6,t.cy*S],rate:.94})}
   else if(FR[t.t]&&!t.ghost&&wkNear(t,16)&&wkGap('port',.09)){const st=t.mods.some(m=>m.k==='store'&&!m.ghost);snd(st&&Math.random()<.5?'m_store':'m_port',{at:acAt(t)})}}return r};
 const _p=partsStep;partsStep=function(dt){const n=wbQ.length,p=wbP;_p.apply(this,arguments);if(p>=0&&wbQ.length<n)snd('h_done',{at:[hq.cx*S+2.6,1.2,hq.cy*S]})}}
// ---------- power, ore, the ship ----------
function wkOther(){const near=pf<.75?false:pf>.95?true:WK.pw;if(near!==WK.pw){WK.pw=near;snd(near?'n_back':'n_brown')}
 // nodes that ran out since the last look (a new map has a new node list)
 let left=0;const gone=WK.nodes===homeN&&WK.live;const live=new Set();nodes.forEach(n=>{const i=n[1]*W+n[0],a=!!ore.get(i);if(a)live.add(i);if(gone&&gone.has(i)&&!a)snd('b_dry',{at:[(n[0]+.5)*S,.5,(n[1]+.5)*S]})});WK.nodes=homeN;WK.live=live;
 const d=Math.hypot(P.x-hq.cx*S,P.z-hq.cy*S),c=[hq.cx*S,1.5,hq.cy*S],shut=1-(HQD.open[0]+HQD.open[1])/2,inn=hqBay();sndMuffle(inn?shut:0);
 sndLoop('bay','h_bay',inn,{vol:.8+.4*shut,fade:.25});sndLoop('bench','h_bench',wbP>=0&&d<30,{at:[c[0]+2.6,1.2,c[2]],fade:.1});sndLoop('hqf','h_furn',hqBurn>0&&d<26,{at:[c[0]-2.7,1.3,c[2]+1.3],fade:.2});
 // the alarm calls loudly for ten seconds, then sinks to a reminder
 const low=hq.hp>0&&hq.hp<hq.mhp*.4;WK.alarm=low?WK.alarm+.125:0;sndLoop('alarm','h_alarm',low,{at:c,vol:WK.alarm<10?1:.35,fade:.3})}
function wkDoors(){for(const i of[0,1]){const v=HQD.open[i],k=Math.sign(v-WK.doors[i]);if(k&&k!==WK.dir[i]){snd(k>0?'h_open':'h_shut',{at:[hq.cx*S,1.5,hq.cy*S+(i?-4:4)],vol:.8})}WK.dir[i]=k;WK.doors[i]=v}}
function wkQuiet(){for(const id in SND.loops)if(/^[mb](m_|b_)|^(far|bay|bench|hqf|alarm)$/.test(id))sndLoop(id,SND.loops[id].n,false);sndMuffle(0)}
const _wkRender=render;render=function(T,rdt){_wkRender(T,rdt);if(!SND.ctx||!grid)return;try{if(!started||over){if(!WK.q){WK.q=1;wkQuiet()}return}WK.q=0;if(paused)return;wkDoors();const n=acNow();if(n-WK.t>=.125){WK.t=n;wkMachines();wkBelts();wkOther()}}catch(e){WK.err=e.message}};
