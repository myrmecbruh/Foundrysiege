// ---------- pipes and water (v2.13) [gospel: pipes that share one tank and leak until welded, water cooling; amounts and shapes are Claude's] ----------
// A pipe is a lane piece like a belt (35-lanes.js), laid by dragging. Pipes that touch, and the machines on them, are one network with one shared amount of one fluid: no flow to work out.
// A pipe line that meets belts arches over them (b.hop = {way: lanes to the other end}); a belt dragged across a straight pipe lifts it into an arch.
// A pipe with no health left stays as a torn piece (b.brk) that drains its network until the Zapper has welded it.
// Machines: pipe port (joins a frame to the pipe in front of it), condenser and pump (make water), water jacket (cools a furnace or generator, 94-heat.js).
// Since v2.19 a line carries one of several things (FLUID): what its makers put in, or what is still in it. Lines with different contents don't join. A machine has a small tank for each thing it makes or uses (flKinds):
// b._fk = {what: its network}, b.fv = {what: its share}. A pipe has b.vol and b.fk. b._fl = a pipe's network, or a machine's water (or only) one. Shares are saved, so a cut line keeps what is in each half. Names with _ are worked out again.
// A port takes what its line carries; m.fk = what the player set it to.
const FL={pipe:10,frame:20,cond:30,pump:240,jacket:10,leak:2,arch:3}; // held by a pipe / a machine; made or used a minute; lost a second per torn pipe; belts one arch can cross
const FLN={list:[],t:0,dirty:true,told:-1e9};
const FLUID={water:{n:'Water',c:[.62,.8,.95]},heat:{n:'Heat',c:[1.6,.7,.2]},oxy:{n:'Oxygen',c:[.8,.95,1]},nit:{n:'Nitrogen',c:[.6,.7,1.2]},lm:{n:'Liquid metal',c:[.7,.6,.85]},ferro:{n:'Ferrofluid',c:[.16,.13,.2]}};
// what each module makes and uses; 95-bottles.js and 96-gases.js add theirs. f(b, m) = depends on its recipe
const FLU={cond:{mk:['water']},pump:{f:(b,m)=>({mk:[flPumpK(b,m)]})},jacket:{us:['water']}};
// what a pump draws where it stands (wtPump, 01-water.js). The land never changes under it, so it is asked once
const flPumpK=(b,m)=>m._pk||(m._pk=wtPump(b.x+(m.vx[0][0]>>1),b.y+(m.vx[0][1]>>1))||'water');
const FLM_K=['pport','cond','pump','jacket'],flLive=(b,...k)=>b.mods?b.mods.filter(m=>k.includes(m.k)&&!m.ghost&&!m.ko):[];
// ---------- the pieces ----------
DEF.pipe={n:'Pipe',cost:{cu:1},hp:40,d:'1 m wide. Hold and drag to lay a straight line, like a belt; it arches over belts in its way. Pipes that touch share one tank. A torn pipe leaks until you weld it.'};
FP.pipe=[.5,.5];BH.pipe=.47;WALK.pipe=1;BELTY.pipe=1;PAINT.pipe=1;
Object.assign(MOD,{
 pport:{n:'Pipe port',v:[[0,0,0]],cost:{fe:2,cu:1},rule:'port',c:'#6a9c12',d:'Joins the machine to the pipe on the side it faces. Bottom layer.'},
 jacket:{n:'Water jacket',v:MOD.fan.or[0],cost:{cu:6,fe:4},c:'#2d8fc6',d:'Cools the furnace or generator it touches with water, and lets it run at 1.5 times its speed, or 2 times with ferrofluid. Uses 10 a minute while the machine works. It replaces the fan and needs no outer face, but the machine needs a pipe port.'},
 cond:{n:'Condenser',v:CUBE,cost:{motor:1,fe:8,cu:8},pow:20,c:'#5f7f9a',d:'Pulls water out of the air anywhere: 30 a minute, for a lot of power. Enough for three water jackets.'},
 pump:{n:'Pump',v:SLAB,cost:{motor:2,gear:2,fe:6},rule:'bottom',pow:10,c:'#5f7f9a',d:'Bottom layer. In the shallows of a lake, pond or stream, or on a brine pool: 240 water a minute. In a ferrofluid pool: 240 ferrofluid, for water jackets. On the bank of lava, at most 4 m from it: 240 heat, for steel and ember cores.'}});
MOD.pport.or=MOD.in.or;MOD.jacket.or=MOD.fan.or;MOD.cond.or=[CUBE.map(v=>v.slice())];MOD.pump.or=MOD.drill.or;WORK.cond=WORK.pump=1;
for(const k of FLM_K){MODS.push(k);MC[k]=hx(MOD[k].c);BM_ICON.push(k)}BM_ICON.push('pipe');
BM_FAM.find(f=>f.n==='Logistics').k.push('pport');BM_FAM.find(f=>f.n==='Environment').k.splice(1,0,'jacket','cond','pump');
{const _f=modFit;modFit=function(b,k,vx,face){const e=_f(b,k,vx,face);if(e)return e;
  if(k==='pport'){if(vx[0][2])return 'Pipe ports go on the bottom layer';if(b.up)return 'Pipes can\'t reach a machine on legs'}
  if(k==='pump'){const q=vx.map(v=>wtPump(b.x+(v[0]>>1),b.y+(v[1]>>1)));if(!q[0]||q.some(k=>k!==q[0]))return 'The whole pump must stand in shallow liquid, on a brine pool, or on the bank close to lava'}return null}}
// ---------- networks ----------
const flPipe=b=>!!b&&b.t==='pipe'&&!b.dead,flAt=(x,y)=>{const b=LG.get(y*LW+x);return flPipe(b)?b:null};
// what a pipe joins on side d: [kind, the other one], kind 1 pipe, 2 pipe at the far end of an arch, 3 machine; null = nothing
function flSide(b,d){const n=b.hop&&b.hop[d];if(n){const o=flAt(b.lx+DX[d]*n,b.ly+DY[d]*n);if(o&&o.hop&&o.hop[(d+2)%4]===n)return[2,o];delete b.hop[d]}
 const x=b.lx+DX[d],y=b.ly+DY[d],o=laneAt(x,y);if(!o||o.dead||o.ghost)return null;if(o.t==='pipe')return o.hop&&o.hop[(d+2)%4]?null:[1,o];
 return FR[o.t]&&flLive(o,'pport').some(m=>{const l=portLane(o,m);return l[0]===b.lx&&l[1]===b.ly&&(m.face+2)%4===d})?[3,o]:null}
const flCap=b=>b.t==='pipe'?FL.pipe:FL.frame,flVol=(b,k)=>b.t==='pipe'?b.vol||0:b.fv&&b.fv[k]||0;
function flShare(){for(const N of FLN.list){for(const b of N.b)if(b.t==='pipe'){b.vol=N.cap?N.vol*FL.pipe/N.cap:0;b.fk=N.vol>.01?N.k||'water':null}else if(N.k)(b.fv=b.fv||{})[N.k]=N.vol*FL.frame/N.cap}}
// [made here, made or used here, takes anything]
function flKinds(b){const mk=new Set(),all=new Set();let any=false;for(const m of b.mods){const u=FLU[m.k];if(!u||m.ghost||m.ko)continue;const q=u.f?u.f(b,m):u;for(const k of q.mk||[]){mk.add(k);all.add(k)}for(const k of q.us||[])all.add(k);if(q.any)any=true}return[mk,all,any]}
const flFrame=b=>!!FR[b.t]&&!b.ghost&&!b.dead;
// what port m of machine b passes on: a name, or null = whatever its line carries, as far as the machine has a use for it
// a water jacket takes ferrofluid as well, so where nothing makes water its ports are open to both
const flJack=b=>flLive(b,'jacket').length>0,flPortK=(b,m)=>m.fk&&FLUID[m.fk]?m.fk:b._K[1].size===1&&!b._K[2]&&(b._K[0].size||!flJack(b))?[...b._K[1]][0]:null,flTakes=(b,k)=>b._K[1].has(k)||b._K[2]&&k!=='ferro'||k==='ferro'&&flJack(b);
// the machine or pipe in front of a port; a machine only if its own port faces back
function flFront(b,m){const l=portLane(b,m),o=laneAt(l[0],l[1]);if(!o||o===b||o.dead||o.ghost)return null;if(o.t==='pipe')return[o,null];if(!FR[o.t])return null;
 const p=flLive(o,'pport').find(p=>{const k=portLane(o,p);return b===laneAt(k[0],k[1])&&(p.face+2)%4===m.face&&k[0]===l[0]-DX[m.face]&&k[1]===l[1]-DY[m.face]});return p?[o,p]:null}
function flBuild(){flShare();const el=Math.max(.05,FLN.t),rate=new Map();for(const N of FLN.list){N.rin=N.add/el*60;N.rout=N.use/el*60;for(const b of N.b)rate.set(b.t==='pipe'?b:N.k+blds.indexOf(b),N)}
 const pipes=[],frames=[];for(const b of blds){if(b.dead)continue;if(b.t==='pipe'){b._fl=null;if(b.vol>.01&&!b.fk)b.fk='water';pipes.push(b);b._ln=[0,1,2,3].map(d=>flSide(b,d));if(b.ghost)pipes.pop()}
  else if(FR[b.t]){b._fl=null;b._fk=null;if(b.ghost)continue;b._K=flKinds(b);if(b._K[1].size||b._K[2]||flLive(b,'pport').length){if(b.vol){b.fv={water:b.vol,...b.fv};delete b.vol}b._fk={};frames.push(b)}}}
 FLN.list=[];
 // everything joined to a start: a pipe, or a machine's tank for k. lead = a machine that may fill an empty line through a port nobody has set
 const flood=(b0,k0,lead)=>{const N={b:[],vol:0,cap:0,add:0,use:0,rin:0,rout:0,brk:0,k:k0||null},was=new Set(),q=[],late=[];
  const pipe=o=>{if(o.ghost||o._fl||o.vol>.01&&o.fk&&N.k&&o.fk!==N.k)return;if(o.vol>.01&&o.fk)N.k=N.k||o.fk;o._fl=N;N.b.push(o);N.cap+=FL.pipe;N.vol+=o.vol||0;if(o.brk)N.brk++;if(rate.has(o))was.add(rate.get(o));q.push([o,null])};
  const tank=(o,k,ld)=>{const M=o._fk[k];if(M===N)return;if(M){FLN.list.splice(FLN.list.indexOf(M),1);for(const c of M.b)if(c.t==='pipe')c._fl=N;else c._fk[k]=N;N.b.push(...M.b);N.cap+=M.cap;N.vol+=M.vol;N.brk+=M.brk;N.rin+=M.rin;N.rout+=M.rout;return}
   o._fk[k]=N;N.b.push(o);N.cap+=FL.frame;N.vol+=o.fv&&o.fv[k]||0;const w=rate.get(k+blds.indexOf(o));if(w)was.add(w);q.push([o,k,ld])};
  const enter=(o,m)=>{const f=flPortK(o,m);if(f){if(N.k&&N.k!==f)return;N.k=f;tank(o,f)}else if(N.k){if(flTakes(o,N.k))tank(o,N.k)}else late.push([o,m])};
  if(b0.t==='pipe')pipe(b0);else tank(b0,k0,lead);
  while(q.length||N.k&&late.length){if(!q.length){for(const l of late.splice(0))enter(...l);continue}const[b,k,ld]=q.pop();
   if(b.t==='pipe'){for(let d=0;d<4;d++){const l=b._ln[d];if(!l)continue;if(l[0]===3)for(const m of flLive(l[1],'pport')){const p=portLane(l[1],m);if(p[0]===b.lx&&p[1]===b.ly&&(m.face+2)%4===d)enter(l[1],m)}else if(l[0]<3)pipe(l[1])}}
   else{const mk=[...b._K[0]];let i=0;for(const m of flLive(b,'pport')){const f=flPortK(b,m),t=flFront(b,m),n=f||!mk.length?0:i++;if(!t)continue;
     if(f?f!==k:!(t[0].t==='pipe'&&(t[0].vol>.01?t[0].fk===k:ld&&mk[n%mk.length]===k&&!t[0]._fl)||t[1]))continue;
     if(t[0].t==='pipe')pipe(t[0]);else{const g=flPortK(t[0],t[1]);if(g?g===k:flTakes(t[0],k)&&(f||b._K[0].has(k)||t[0]._K[0].has(k)))tank(t[0],k)}}}}
  N.vol=Math.min(N.vol,N.cap);for(const o of was){N.rin+=o.rin;N.rout+=o.rout}FLN.list.push(N);return N};
 // makers that make one thing first, then lines with something in them, then other makers, the HQ's liquid metal, what is left
 const tanks=(want,ld)=>{for(const b of frames)for(const k of want(b))if(!b._fk[k])flood(b,k,ld)};
 tanks(b=>b._K[1].size===1&&!b._K[2]?b._K[0]:[]);for(const p of pipes)if(!p._fl&&p.vol>.01)flood(p);tanks(b=>b._K[0],true);
 for(const p of pipes)if(!p._fl&&flHq(p)>=0)flood(p,'lm');for(const p of pipes)if(!p._fl)flood(p);tanks(b=>[...b._K[1],...Object.keys(b.fv||{}).filter(k=>b.fv[k]>.01)]);
 for(const N of FLN.list){N.hq=N.k==='lm'&&N.b.some(p=>p.t==='pipe'&&!p.brk&&flHq(p)>=0);if(!N.k)N.vol=0}
 for(const b of frames){b._fl=b._fk.water||Object.values(b._fk)[0]||null}
 // two lines that carry different things only touch
 for(const p of pipes)for(let d=0;d<4;d++){const l=p._ln[d];if(l&&l[0]<3&&l[1]._fl!==p._fl)p._ln[d]=null}
 FLN.t=0;FLN.dirty=false}
// a line that ends head-on at the hull of the HQ can draw its liquid metal: the side it ends on, or -1
function flHq(b){const at=d=>grid.get(Math.floor((b.ly+DY[d])/2)*W+Math.floor((b.lx+DX[d])/2))===hq,L=(b._ln||[]).map(l=>l&&l[0]<3);const n=L.filter(Boolean).length;if(n!==1)return -1;const d=(L.indexOf(true)+2)%4;return at(d)?d:-1}
function flStep(dt){FLN.t+=dt;if(FLN.dirty||FLN.t>=1)flBuild();for(const N of FLN.list){if(N.brk&&N.vol>0){const v=Math.min(N.vol,FL.leak*N.brk*dt);N.vol-=v;N.use+=v}
  // the HQ hands its liquid metal over in whole pieces, two a second at most
  if(N.hq&&inv.lm>=1&&N.cap-N.vol>=1&&time>=(N.ht||0)){N.ht=time+.5;inv.lm--;N.vol++;N.add++}}}
const flNet=(b,k)=>b.t==='pipe'?b._fl:b._fk&&b._fk[k||'water']||null;
const flGive=(b,v,k)=>{const N=flNet(b,k);if(!N)return 0;v=Math.max(0,Math.min(v,N.cap-N.vol));N.vol+=v;N.add+=v;return v},flTake=(b,v,k)=>{const N=flNet(b,k);if(!N)return 0;v=Math.min(v,N.vol);N.vol-=v;N.use+=v;return v},flHas=(b,k)=>{const N=flNet(b,k);return!!N&&N.vol>.01};
{const _o=buildOrder;buildOrder=function(){_o();FLN.dirty=true};const _s=step;step=function(dt){if(!over)flStep(dt);_s(dt)};
 const _n=newGame;newGame=function(){FLN.list=[];FLN.dirty=true;return _n.apply(this,arguments)};
 const _c=frameCalc;frameCalc=function(b){_c(b);if(b._fk||b.mods.some(m=>FLU[m.k]||m.k==='pport'))FLN.dirty=true};
 const _u=frameUpd;frameUpd=function(b,dt){_u.apply(this,arguments);const F=b.fx;if(b.off||!F.power||(F.sw&&!swOK(b)))return;const pw=b.npf??0;if(!(pw>0))return;
  for(const m of F.work)if(m.k==='cond'||m.k==='pump'){const k=m.k==='pump'?flPumpK(b,m):'water',N=flNet(b,k);m.on=!!N&&N.vol<N.cap-.01;if(m.on){flGive(b,FL[m.k]/60*m.mult*pw*dt,k);b.work=true;b.fpw+=MOD[m.k].pow}}}}
// ---------- tearing and welding ----------
{const _d=damage;damage=function(b,d,src){if(b.t!=='pipe'||b.ghost)return _d.apply(this,arguments);if(!(d>0)||b.brk||b.dead)return;b.hp-=d;b.hit=.15;if(b.hp>0){burst(b.cx,b.cy,.3,2,'hit',3);return}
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
 while(at<far){let n=1,ex;while((ex=laneAt(G.end[0]+DX[d]*n,G.end[1]+DY[d]*n))&&BELTY[ex.t]&&ex.t!=='pipe'&&!ex.mods)n++;if(n>FL.arch+1)return stop('More than '+FL.arch+' belts side by side');if(at+n>far)return;
  const X=G.end[0]+DX[d]*n,Y=G.end[1]+DY[d]*n;let b=flAt(X,Y);const a=flAt(G.end[0],G.end[1]);if(!a)return;
  if(!b){const e=laneErr('pipe',X/2,Y/2);if(e)return stop(FR[ex&&ex.t]?'':e);b=place('pipe',X/2,Y/2,d,true);if(!b)return}
  if(n>1)flArch(a,b,d,n);FLN.dirty=true;G.mine.add(b);G.end=[X,Y];G.n++;at+=n}}
function flArch(a,b,d,n){(a.hop=a.hop||{})[d]=n;(b.hop=b.hop||{})[(d+2)%4]=n;FLN.dirty=true}
// a belt laid in way d across the straight pipe ex: the pipe goes and its two neighbours arch over the belt. false = it can't
function flDuck(ex,d){if(!flPipe(ex)||ex.brk)return false;const L=[0,1,2,3].map(q=>flSide(ex,q)),p=(d+1)%4,q=(p+2)%4,A=L[p],B=L[q];if(!A||!B||A[0]===3||B[0]===3||L[d]||L[(d+2)%4])return false;
 const na=ex.hop&&ex.hop[p]||1,nb=ex.hop&&ex.hop[q]||1;if(na+nb>FL.arch+1)return false;const v=(ex.vol||0)/2,fk=ex.fk;refundParts(ex);destroy(ex,true);A[1].vol=(A[1].vol||0)+v;B[1].vol=(B[1].vol||0)+v;A[1].fk=B[1].fk=fk;flArch(A[1],B[1],q,na+nb);return true}
{const b=tbs.pipe=mkTool('Pipe',()=>setTool('pipe')),k=b.querySelector('.k');k.innerHTML=costStr(DEF.pipe.cost);bar.insertBefore(b,tbs.belt.nextSibling);const h=document.createElement('div');h.className='hk';h.innerHTML=KH('8');b.appendChild(h);HOTBAR.push(()=>setTool('pipe'));}
// ---------- looks: meshes 92-pipes-data.js, pictures tx/fluid_* (models/pipes) ----------
const FLK={};Object.assign(TXV,{pport:[[0,0,0]],jacket:TXV.fan,cond:CUBE,pump:SLAB});TXFRONT.jacket=1;TXPORT.pport=1;
try{if(gl&&TXR.P){setInit('fluid',FLM,FLB64,FLK,'pipes');for(const[k,a,b]of[['pport','m_port'],['jacket','m_jacket'],['cond','m_cond','m_cond1'],['pump','m_pump','m_pump1']]){TXR.vao[k+'0']=TXR.vao[FLK[a]];if(b)TXR.vao[k+'1']=TXR.vao[FLK[b]];TXM[k]={m:[FLM[a],b?FLM[b]:[0,0]]};TXL.of[k]='fluid';Object.defineProperty(TXR.tex,k,{get:()=>TXR.tex.fluid,enumerable:false})}}}catch(e){console.error('pipe models off:',e)}
// glow and lamp of the water machines; their moving part
txLook=(b,m)=>{if(!FLM_K.includes(m.k))return null;const w=!!b._fl&&b._fl.vol>.5;return WORK[m.k]?[m.on?1:w?.5:.08,m.on?2:b.npf>0?1:0]:[w?1:.08,w?2:3]};
txTurn=(m,A,T)=>m.k==='cond'?txSpin(A,2,[1,1,1],m.on?T*7:0):m.k==='pump'?txSpin(A,0,[0,1,.8],m.on?.085*Math.sin(T*3.4):0):A; // the pump's beam rocks
function flPut(k,x,z,d,hit){const X=[DX[d],DY[d]];txPut(FLK[k],[X[0],0,X[1],-X[1],0,X[0],0,1,0,x,0,z],1,1,hit,2)}
{const _b=bld3;bld3=function(b,T){if(b.t!=='pipe')return _b(b,T);if(!txOK('fluid'))return;TXG=GH?txTint(GH,GH[3]+.2):0;const x=b.cx*S,z=b.cy*S,h=b.hit>0?.55:b._fl&&b._fl.k==='heat'&&!GH?Math.min(.2,b._fl.vol/b._fl.cap*.5):0,L=(b._ln||[]).slice(),hd=GH?-1:b._fl&&b._fl.hq?flHq(b):-1;if(hd>=0)L[hd]=[1,hq];const g=[0,1,2,3].filter(d=>L[d]&&L[d][0]!==2),up=[0,1,2,3].filter(d=>L[d]&&L[d][0]===2);
  if(b.brk){for(const d of g.length?g:up.length?[]:[b.d,(b.d+2)%4])flPut('p_torn',x,z,d,h);if(up.length)flPut('p_joint',x,z,0,h);flSpray(b)}
  else if(!up.length&&(!g.length||g.length===2&&g[1]-g[0]===2))flPut('p_str',x,z,g.length?g[0]:b.d,h);
  else if(!up.length&&g.length===2)flPut('p_elbow',x,z,g[1]-g[0]===1?g[1]:g[0],h); // joins side d and side d - 1
  else{flPut('p_joint',x,z,0,h);for(const d of g)flPut('p_arm',x,z,d,h)}
  for(const d of up){flPut('p_rise',x,z,d,h);if(d<2)for(let n=1;n<b.hop[d];n++)flPut('p_span',x+DX[d]*n,z+DY[d]*n,d,h)}
  TXG=0}}
// water shooting out of a torn pipe, while there is any
function flSpray(b){const N=b._fl;if(paused||!N||N.vol<.5||GH||!zhReady()||!wrNear(b.cx*S,b.cy*S,70)||zhR()>.55)return;const l=.22+.78*(EF.day??1),c=(FLUID[N.k]||FLUID.water).c.map(v=>v*l),p=[b.cx*S+zhV(.4),.35,b.cy*S+zhV(.4)];
 zhSp('spark','st',p,[zhV(2.6),2.2+zhR()*2.4,zhV(2.6)],.07+zhR()*.05,c,.85,.5+zhR()*.4,false,0,.6);if(zhR()<.3)zhSp('dust','b',p,[zhV(.8),.7+zhR()*.6,zhV(.8)],.5+zhR()*.4,c,.3,.8+zhR()*.5,false,1.6,1.4)}
// ---------- panels ----------
const flLine=N=>`<div>${N.k?FLUID[N.k].n:'Empty pipes'} ${Math.floor(N.vol)}/${N.cap}${N.rin>=1?' · +'+Math.round(N.rin):''}${N.rout>=1?' · −'+Math.round(N.rout):''}${N.rin>=1||N.rout>=1?' a minute':''}${N.hq?' · from the HQ':''}${N.brk?` · <span style="color:#ff6b5a">${N.brk} torn pipe${N.brk>1?'s':''}: weld with the Zapper</span>`:''}</div>`;
const pipePanel=b=>b._fl?flLine(b._fl)+`<div class="lbl">${b._fl.b.filter(c=>c.t==='pipe').length} m of pipe, ${b._fl.b.filter(c=>c.mods).length} machines share it</div>`:'';
// a machine with several ports or several things to pass on: which port carries what
function flPorts(b){const P_=flLive(b,'pport'),K=b._K;if(!K||!P_.length||K[1].size<2&&!K[2])return'';const ks=[...new Set([...K[1],...(K[2]?Object.keys(FLUID).filter(k=>k!=='heat'&&k!=='ferro'):[]),...(b._fk&&b._fk.ferro?['ferro']:[])])];
 return P_.map((m,i)=>`<div class="lbl">Pipe port ${P_.length>1?i+1+' ':''}(${['front','right','back','left'][(m.face-b.d+4)%4]}) carries</div>`+`<div class="seg" style="flex-wrap:wrap">`+[['','What its line carries']].concat(ks.map(k=>[k,FLUID[k].n])).map(([v,l])=>`<button data-a="set" data-k="pk${i}" data-v="${v}" class="${(m.fk||'')===v?'on':''}">${l}</button>`).join('')+'</div>').join('')}
{const _s=setOpt;setOpt=function(b,k,v){if(/^pk\d$/.test(k)){const m=flLive(b,'pport')[+k[2]];if(m){m.fk=v||null;FLN.dirty=true}return}_s(b,k,v)}}
{const _p=framePanel;framePanel=function(b){return(!b.ghost&&b._fk?Object.entries(b._fk).filter(([k,N])=>N.vol>.01||N.b.length>1||b._K[0].has(k)).map(e=>flLine(e[1])).join(''):'')+_p(b)+(b.ghost?'':flPorts(b))};
 const _i=vmIdle;vmIdle=function(b,m){if(m.k!=='cond'&&m.k!=='pump')return _i(b,m);return m.on?null:MOD[m.k].n+': the '+FLUID[m.k==='pump'?flPumpK(b,m):'water'].n.toLowerCase()+' has nowhere to go. '+(flLive(b,'pport').length?'The pipes are full':'Fit a pipe port and lay a pipe')}}
