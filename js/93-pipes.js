// ---------- pipes and water (v2.13) [gospel: pipes that share one tank and leak until welded, water cooling; amounts and shapes are Claude's] ----------
// A pipe is a lane piece like a belt (35-lanes.js), laid by dragging. Pipes that touch, and the machines on them, are one network with one shared amount of one fluid: no flow to work out.
// A pipe line that meets belts arches over them (b.hop = {way: lanes to the other end}); a belt dragged across a straight pipe lifts it into an arch.
// A pipe with no health left stays as a torn piece (b.brk) that drains its network until the Zapper has welded it.
// Machines: pipe port (joins a frame to the pipe in front of it), condenser and pump (make water), water jacket (cools a furnace or generator, 94-heat.js).
// b.vol = a member's share, so a cut line keeps what is in each half and a save keeps it all. Names with _ are worked out again.
const FL={pipe:10,frame:20,cond:30,pump:240,jacket:10,leak:2,arch:3}; // held by a pipe / a machine; made or used a minute; lost a second per torn pipe; belts one arch can cross
const FLN={list:[],t:0,dirty:true,told:-1e9};
const FLM_K=['pport','cond','pump','jacket'],flLive=(b,...k)=>b.mods?b.mods.filter(m=>k.includes(m.k)&&!m.ghost&&!m.ko):[];
// ---------- the pieces ----------
DEF.pipe={n:'Pipe',cost:{cu:1},hp:40,d:'1 m wide. Hold and drag to lay a straight line, like a belt; it arches over belts in its way. Pipes that touch share one tank. A torn pipe leaks until you weld it.'};
FP.pipe=[.5,.5];BH.pipe=.47;WALK.pipe=1;BELTY.pipe=1;PAINT.pipe=1;
Object.assign(MOD,{
 pport:{n:'Pipe port',v:[[0,0,0]],cost:{fe:2,cu:1},rule:'port',c:'#6a9c12',d:'Joins the machine to the pipe on the side it faces. Bottom layer.'},
 jacket:{n:'Water jacket',v:MOD.fan.or[0],cost:{cu:6,fe:4},c:'#2d8fc6',d:'Cools the furnace or generator it touches with water, and lets it run at 1.5 times its speed. Uses 10 water a minute while the machine works. It replaces the fan and needs no outer face, but the machine needs a pipe port.'},
 cond:{n:'Condenser',v:CUBE,cost:{motor:1,fe:8,cu:8},pow:20,c:'#5f7f9a',d:'Pulls water out of the air anywhere: 30 a minute, for a lot of power. Enough for three water jackets.'},
 pump:{n:'Water pump',v:SLAB,cost:{motor:2,gear:2,fe:6},rule:'bottom',pow:10,c:'#5f7f9a',d:'Bottom layer, on a brine pool of the Brine Stairs: 240 water a minute.'}});
MOD.pport.or=MOD.power.or;MOD.jacket.or=MOD.fan.or;MOD.cond.or=[CUBE.map(v=>v.slice())];MOD.pump.or=MOD.drill.or;WORK.cond=WORK.pump=1;
for(const k of FLM_K){MODS.push(k);MC[k]=hx(MOD[k].c);BM_ICON.push(k)}BM_ICON.push('pipe');
BM_FAM.find(f=>f.n==='Logistics').k.push('pport');BM_FAM.find(f=>f.n==='Environment').k.splice(1,0,'jacket','cond','pump');
{const _f=modFit;modFit=function(b,k,vx,face){const e=_f(b,k,vx,face);if(e)return e;
  if(k==='pport'){if(vx[0][2])return 'Pipe ports go on the bottom layer';if(b.up)return 'Pipes can\'t reach a machine on legs'}
  if(k==='pump'&&!vx.every(v=>rgPool(b.x+(v[0]>>1),b.y+(v[1]>>1))))return 'The whole pump must stand on a brine pool';return null}}
// ---------- networks ----------
const flPipe=b=>!!b&&b.t==='pipe'&&!b.dead,flAt=(x,y)=>{const b=LG.get(y*LW+x);return flPipe(b)?b:null};
// what a pipe joins on side d: [kind, the other one], kind 1 pipe, 2 pipe at the far end of an arch, 3 machine; null = nothing
function flSide(b,d){const n=b.hop&&b.hop[d];if(n){const o=flAt(b.lx+DX[d]*n,b.ly+DY[d]*n);if(o&&o.hop&&o.hop[(d+2)%4]===n)return[2,o];delete b.hop[d]}
 const x=b.lx+DX[d],y=b.ly+DY[d],o=laneAt(x,y);if(!o||o.dead||o.ghost)return null;if(o.t==='pipe')return o.hop&&o.hop[(d+2)%4]?null:[1,o];
 return FR[o.t]&&flLive(o,'pport').some(m=>{const l=portLane(o,m);return l[0]===b.lx&&l[1]===b.ly&&(m.face+2)%4===d})?[3,o]:null}
function flShare(){for(const N of FLN.list)for(const b of N.b)b.vol=N.cap?N.vol*flCap(b)/N.cap:0}
const flCap=b=>b.t==='pipe'?FL.pipe:FL.frame;
function flBuild(){flShare();const el=Math.max(.05,FLN.t),old=new Map();for(const N of FLN.list){N.rin=N.add/el*60;N.rout=N.use/el*60;for(const b of N.b)old.set(b,N)}
 const mem=[];for(const b of blds){if(b.dead)continue;if(b.t==='pipe'||(FR[b.t]&&!b.ghost&&flLive(b,...FLM_K).length))mem.push(b);else if(b._fl)b._fl=null}
 const seen=new Set();FLN.list=[];for(const s of mem){if(seen.has(s))continue;const N={b:[],vol:0,cap:0,add:0,use:0,rin:0,rout:0,brk:0},q=[s],was=new Set();seen.add(s);
  while(q.length){const b=q.pop();N.b.push(b);b._fl=N;N.cap+=flCap(b);N.vol+=b.vol||0;if(b.brk)N.brk++;if(old.has(b))was.add(old.get(b));let to;
   if(b.t==='pipe'){b._ln=[0,1,2,3].map(d=>flSide(b,d));to=b._ln.filter(Boolean).map(l=>l[1])}
   else to=flLive(b,'pport').map(m=>{const l=portLane(b,m),o=laneAt(l[0],l[1]);if(!o||o===b||o.dead||o.ghost)return null;if(o.t==='pipe')return o;
     return FR[o.t]&&flLive(o,'pport').some(p=>{const k=portLane(o,p);return b===laneAt(k[0],k[1])&&(p.face+2)%4===m.face&&k[0]===l[0]-DX[m.face]&&k[1]===l[1]-DY[m.face]})?o:null}).filter(Boolean);
   for(const o of to)if(!seen.has(o)){seen.add(o);q.push(o)}}
  N.vol=Math.min(N.vol,N.cap);for(const o of was){N.rin+=o.rin;N.rout+=o.rout}FLN.list.push(N)}
 FLN.t=0;FLN.dirty=false}
function flStep(dt){FLN.t+=dt;if(FLN.dirty||FLN.t>=1)flBuild();for(const N of FLN.list)if(N.brk&&N.vol>0){const v=Math.min(N.vol,FL.leak*N.brk*dt);N.vol-=v;N.use+=v}}
const flGive=(b,v)=>{const N=b._fl;if(!N)return 0;v=Math.min(v,N.cap-N.vol);N.vol+=v;N.add+=v;return v},flTake=(b,v)=>{const N=b._fl;if(!N)return 0;v=Math.min(v,N.vol);N.vol-=v;N.use+=v;return v},flHas=b=>!!b._fl&&b._fl.vol>.01;
{const _o=buildOrder;buildOrder=function(){_o();FLN.dirty=true};const _s=step;step=function(dt){if(!over)flStep(dt);_s(dt)};
 const _n=newGame;newGame=function(){FLN.list=[];FLN.dirty=true;return _n.apply(this,arguments)};
 const _c=frameCalc;frameCalc=function(b){_c(b);if(b._fl||b.mods.some(m=>FLM_K.includes(m.k)))FLN.dirty=true};
 const _u=frameUpd;frameUpd=function(b,dt){_u.apply(this,arguments);const F=b.fx;if(b.off||!F.power||(F.sw&&!swOK(b)))return;const pw=b.npf??0;if(!(pw>0))return;
  for(const m of F.work)if(m.k==='cond'||m.k==='pump'){const N=b._fl;m.on=!!N&&N.vol<N.cap-.01;if(m.on){flGive(b,FL[m.k]/60*m.mult*pw*dt);b.work=true;b.fpw+=MOD[m.k].pow}}}}
// ---------- tearing and welding ----------
{const _d=damage;damage=function(b,d,src){if(b.t!=='pipe')return _d.apply(this,arguments);if(!(d>0)||b.brk||b.dead)return;b.hp-=d;b.hit=.15;if(b.hp>0){burst(b.cx,b.cy,.3,2,'hit',3);return}
  b.hp=0;b.brk=1;b.wp=0;flowDirty=true;FLN.dirty=true;burst(b.cx,b.cy,.3,8,'ko',4);if(time>FLN.told+8){FLN.told=time;toast('A pipe is torn and leaks. Weld it with the Zapper',1)}};
 const _n=frameNeedsWork;frameNeedsWork=b=>b.t==='pipe'?!!b.brk||b.hp<b.mhp:_n(b);
 const _w=modWeld;modWeld=function(b,dt){if(b.t!=='pipe')return _w.apply(this,arguments);b.hp=Math.min(b.mhp,b.hp+b.mhp*dt/.9);if(b.brk){b.wp=(b.wp||0)+dt/.9;if(b.wp>=1){b.brk=0;b.wp=0;b.hp=b.mhp;flowDirty=true;FLN.dirty=true;snd('c_fix',{at:acAt(b)});burst(b.cx,b.cy,.4,5,'built',2)}}return true}}
// ---------- laying ----------
// a line of pipes works like a line of belts: straight, only growing, stopping at what is in the way. Belts are arched over if there is room for a pipe behind them
{const _c=curCell;curCell=function(){return tool==='pipe'&&aim.hit&&flPipe(aim.b)?[aim.b.x,aim.b.y]:_c()};
 const _a=act;act=function(x,y,first,dir){if(tool==='pipe'&&started&&!over){const b=laneB(x,y);if(flPipe(b))return b}return _a(x,y,first,dir)};
 const _p=doPaint;doPaint=function(first){if(tool!=='pipe')return _p(first);if(first){const d=buildDir();_p(true);if(G&&G.last&&flPipe(laneB(G.last[0],G.last[1]))){G.o=G.end=G.last.map(v=>Math.round(v*2));G.d0=d;G.n=0}return}
  if(!G||!G.o)return;const c=groundCell();if(!c||(G.g0&&c[0]===G.g0[0]&&c[1]===G.g0[1]))return;G.g0=null;if(Math.hypot(c[0]*2-P.x,c[1]*2-P.z)>LINE_FAR)return;const u=c[0]*2-G.o[0],v=c[1]*2-G.o[1];
  if(!G.n){const a=Math.abs(u),b=Math.abs(v);if(!Math.max(a,b)||a===b)return;G.d=a>b?(u>0?0:2):v>0?1:3}
  flLay(u*DX[G.d]+v*DY[G.d])}}
function flLay(far){const d=G.d,stop=e=>{if(e&&G.told!==e){G.told=e;toast(e+': the pipe stops here',1)}};let at=(G.end[0]-G.o[0])*DX[d]+(G.end[1]-G.o[1])*DY[d];
 while(at<far){let n=1,ex;while((ex=laneAt(G.end[0]+DX[d]*n,G.end[1]+DY[d]*n))&&BELTY[ex.t]&&ex.t!=='pipe')n++;if(n>FL.arch+1)return stop('More than '+FL.arch+' belts side by side');if(at+n>far)return;
  const X=G.end[0]+DX[d]*n,Y=G.end[1]+DY[d]*n;let b=flAt(X,Y);const a=flAt(G.end[0],G.end[1]);if(!a)return;
  if(!b){const e=laneErr('pipe',X/2,Y/2);if(e)return stop(FR[ex&&ex.t]?'':e);b=place('pipe',X/2,Y/2,d,true);if(!b)return}
  if(n>1)flArch(a,b,d,n);FLN.dirty=true;G.mine.add(b);G.end=[X,Y];G.n++;at+=n}}
function flArch(a,b,d,n){(a.hop=a.hop||{})[d]=n;(b.hop=b.hop||{})[(d+2)%4]=n;FLN.dirty=true}
// a belt laid in way d across the straight pipe ex: the pipe goes and its two neighbours arch over the belt. false = it can't
function flDuck(ex,d){if(!flPipe(ex)||ex.brk)return false;const L=[0,1,2,3].map(q=>flSide(ex,q)),p=(d+1)%4,q=(p+2)%4,A=L[p],B=L[q];if(!A||!B||A[0]===3||B[0]===3||L[d]||L[(d+2)%4])return false;
 const na=ex.hop&&ex.hop[p]||1,nb=ex.hop&&ex.hop[q]||1;if(na+nb>FL.arch+1)return false;const v=(ex.vol||0)/2;refundParts(ex);destroy(ex,true);A[1].vol=(A[1].vol||0)+v;B[1].vol=(B[1].vol||0)+v;flArch(A[1],B[1],q,na+nb);return true}
{const b=tbs.pipe=mkTool('Pipe',()=>setTool('pipe'),()=>{}),k=b.querySelector('.k');k.innerHTML=costStr(DEF.pipe.cost);bar.insertBefore(b,tbs.belt.nextSibling);const h=document.createElement('div');h.className='hk';h.innerHTML=KH('8');b.appendChild(h);HOTBAR.push(()=>setTool('pipe'));
 const pic=()=>{const n=BM_ICON.indexOf('pipe'),w=bmImg.naturalWidth/BM_COLS,c=b.querySelector('canvas').getContext('2d');c.clearRect(0,0,56,56);c.drawImage(bmImg,(n%BM_COLS)*w,(n/BM_COLS|0)*w,w,w,0,0,56,56)};if(bmImg.complete&&bmImg.naturalWidth)pic();else bmImg.addEventListener('load',pic)}
// ---------- looks: meshes 92-pipes-data.js, pictures tx/fluid_* (models/pipes) ----------
const FLK={};Object.assign(TXV,{pport:[[0,0,0]],jacket:TXV.fan,cond:CUBE,pump:SLAB});TXFRONT.jacket=1;TXPORT.pport=1;
try{if(gl&&TXR.P){setInit('fluid',FLM,FLB64,FLK,'pipes');for(const[k,a,b]of[['pport','m_port'],['jacket','m_jacket'],['cond','m_cond','m_cond1'],['pump','m_pump','m_pump1']]){TXR.vao[k+'0']=TXR.vao[FLK[a]];if(b)TXR.vao[k+'1']=TXR.vao[FLK[b]];TXM[k]={m:[FLM[a],b?FLM[b]:[0,0]]};Object.defineProperty(TXR.tex,k,{get:()=>TXR.tex.fluid,enumerable:false})}}}catch(e){console.error('pipe models off:',e)}
// glow and lamp of the water machines; their moving part
txLook=(b,m)=>{if(!FLM_K.includes(m.k))return null;const w=!!b._fl&&b._fl.vol>.5;return WORK[m.k]?[m.on?1:w?.5:.08,m.on?2:b.npf>0?1:0]:[w?1:.08,w?2:3]};
txTurn=(m,A,T)=>m.k==='cond'?txSpin(A,2,[1,1,1],m.on?T*7:0):m.k==='pump'?txSpin(A,0,[0,.51,.5],m.on?T*6:0):A;
function flPut(k,x,z,d,hit){const X=[DX[d],DY[d]];txPut(FLK[k],[X[0],0,X[1],-X[1],0,X[0],0,1,0,x,0,z],1,1,hit,2)}
{const _b=bld3;bld3=function(b,T){if(b.t!=='pipe')return _b(b,T);if(!txOK('fluid'))return;TXG=GH?txTint(GH,GH[3]+.2):0;const x=b.cx*S,z=b.cy*S,h=b.hit>0?.55:0,L=b._ln||[],g=[0,1,2,3].filter(d=>L[d]&&L[d][0]!==2),up=[0,1,2,3].filter(d=>L[d]&&L[d][0]===2);
  if(b.brk){for(const d of g.length?g:up.length?[]:[b.d,(b.d+2)%4])flPut('p_torn',x,z,d,h);if(up.length)flPut('p_joint',x,z,0,h);flSpray(b)}
  else if(!up.length&&(!g.length||g.length===2&&g[1]-g[0]===2))flPut('p_str',x,z,g.length?g[0]:b.d,h);
  else if(!up.length&&g.length===2)flPut('p_elbow',x,z,g[1]-g[0]===1?g[1]:g[0],h); // joins side d and side d - 1
  else{flPut('p_joint',x,z,0,h);for(const d of g)flPut('p_arm',x,z,d,h)}
  for(const d of up){flPut('p_rise',x,z,d,h);if(d<2)for(let n=1;n<b.hop[d];n++)flPut('p_span',x+DX[d]*n,z+DY[d]*n,d,h)}
  TXG=0}}
// water shooting out of a torn pipe, while there is any
function flSpray(b){const N=b._fl;if(paused||!N||N.vol<.5||GH||!zhReady()||!wrNear(b.cx*S,b.cy*S,70)||zhR()>.55)return;const l=.22+.78*(EF.day??1),c=[.62*l,.8*l,.95*l],p=[b.cx*S+zhV(.4),.35,b.cy*S+zhV(.4)];
 zhSp('spark','st',p,[zhV(2.6),2.2+zhR()*2.4,zhV(2.6)],.07+zhR()*.05,c,.85,.5+zhR()*.4,false,0,.6);if(zhR()<.3)zhSp('dust','b',p,[zhV(.8),.7+zhR()*.6,zhV(.8)],.5+zhR()*.4,c,.3,.8+zhR()*.5,false,1.6,1.4)}
// ---------- panels ----------
const flLine=N=>`<div>Water ${Math.floor(N.vol)}/${N.cap}${N.rin>=1?' · +'+Math.round(N.rin):''}${N.rout>=1?' · −'+Math.round(N.rout):''}${N.rin>=1||N.rout>=1?' a minute':''}${N.brk?` · <span style="color:#ff6b5a">${N.brk} torn pipe${N.brk>1?'s':''}: weld with the Zapper</span>`:''}</div>`;
const pipePanel=b=>b._fl?flLine(b._fl)+`<div class="lbl">${b._fl.b.filter(c=>c.t==='pipe').length} m of pipe, ${b._fl.b.filter(c=>c.mods).length} machines share it</div>`:'';
{const _p=framePanel;framePanel=function(b){return(!b.ghost&&b._fl?flLine(b._fl):'')+_p(b)};
 const _i=vmIdle;vmIdle=function(b,m){if(m.k!=='cond'&&m.k!=='pump')return _i(b,m);return m.on?null:MOD[m.k].n+': the water has nowhere to go. '+(flLive(b,'pport').length?'The pipes are full':'Fit a pipe port and lay a pipe')}}
