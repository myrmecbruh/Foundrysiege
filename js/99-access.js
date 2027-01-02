// ---------- drone access port; the reshaped pump and water jacket (v3.75) ----------
// [gospel] (user, Dec 30 and 31): "drone access port (lets drones access frame inventory)", needed on EVERY frame, a Storage bay or not. So drones on their own (CW.st) and on a Route load and unload a machine only at its port. Parts for what is being built, welding and the HQ need none.
// Where a drone stands for it: in front of the long side (cwPort, asked for in 99-crew.js). Slots and looks are the user's picks; price, that the long side has to face out, and the words are Claude's [slop].
// [gospel] (user, Jan 1, Module shape editor): the pump takes three slots, the water jacket five. Older games: accOld().
// Models: 99-portw-data.js, pictures tx/portw_*, made by models/solar_wind.
Object.assign(MOD,{access:{n:'Access port',v:[[0,0,0],[1,0,0]],cost:{fe:4},rule:'outer',c:'#538200',d:'For ground drones: they take from and bring to a machine only where it has one of these. Its long side must face out of the frame, with room for a drone in front.'}});
MOD.access.or=[[[0,0,0],[1,0,0]],[[0,0,0],[0,1,0]]];TXV.access=MOD.access.v;TXFRONT.access=1;SCR_BAD.access=1;MODS.push('access');MC.access=hx(MOD.access.c);BM_ICON.push('access');BM_FAM.find(f=>f.n==='Logistics').k.push('access');BM_SUB.Logistics.find(s=>s[0]==='Ports')[1].push('access');
// the side it opens to: 0 .. 3 like the faces of ports, or -1
function accSide(b,vx){const[nx,ny]=fdim(b),x=vx.map(v=>v[0]),y=vx.map(v=>v[1]);if(y[0]===y[1])return y[0]===ny-1?1:y[0]===0?3:-1;return x[0]===nx-1?0:x[0]===0?2:-1}
{const _f=modFit;modFit=function(b,k,vx,face){return _f(b,k,vx,face)||(k==='access'&&accSide(b,vx)<0?'Its long side must be on an outer face':null)}}
const accLive=b=>b.mods?b.mods.filter(m=>m.k==='access'&&!m.ghost&&!m.ko):[];
// where drones serve machine b: a box like cwBox with f = the ports, each with its box and the way it faces; null = it has none
cwPort=function(b){const L=accLive(b);if(!L.length)return null;const y=b.up||0,f=L.map(m=>{const s=accSide(b,m.vx),X=m.vx.map(v=>v[0]),Y=m.vx.map(v=>v[1]);return{x0:b.x*S+Math.min(...X),x1:b.x*S+Math.max(...X)+1,z0:b.y*S+Math.min(...Y),z1:b.y*S+Math.max(...Y)+1,nx:DX[s]||0,nz:DY[s]||0}}).filter(p=>p.nx||p.nz);if(!f.length)return null;
 return{x0:Math.min(...f.map(p=>p.x0)),x1:Math.max(...f.map(p=>p.x1)),z0:Math.min(...f.map(p=>p.z0)),z1:Math.max(...f.map(p=>p.z1)),y,f}};
// ---------- words ----------
const accWants=b=>!!b.fx&&!b.ghost&&!b.dead&&!accLive(b).length&&b.mods.some(m=>m.k==='store'&&!m.ghost);
{const _p=framePanel;framePanel=function(b){const h=_p(b);if(!b.fx||b.ghost)return h;const q=cwPort(b);if(q){const w=b._ca&&b._ca.w;return h+(typeof w==='string'?`<div style="color:#ffc24a">Access port: ${w[0].toLowerCase()+w.slice(1)}</div>`:'')}return accWants(b)?h+'<div style="color:#ffc24a">Drones can\'t get at this storage: fit an Access port (Logistics)</div>':h};
 const _a=svApply;svApply=function(s){const old=!s.world.acc,r=_a.apply(this,arguments);if(old){const R=new Set();for(const d of CW.L)if(d.ord&&d.ord.m==='route')for(const b of[d.ord.a,d.ord.b])if(b!==hq&&!accLive(b).length)R.add(b);for(const b of blds)if(b.mods&&accWants(b))R.add(b);if(R.size)toast('New: drones load and unload a machine only at an Access port. '+R.size+' of your machines need'+(R.size>1?'':'s')+' one (Build, Logistics)',1)}return r}}
BKNO.access='An Access port only serves a machine: a drone is loaded by its claws';
SV_W.acc=[()=>1,()=>{}];
// ---------- the pump and the jacket in their new shapes ----------
{const turn=(v0,fs)=>{const out=[],seen=new Set(),q=[MODNORM(v0)];while(q.length){const v=q.shift(),k=JSON.stringify(v);if(seen.has(k))continue;seen.add(k);out.push(v);for(const f of fs)q.push(MODNORM(v.map(f)))}return out};
 MOD.pump.v=[[0,0,0],[1,0,0],[0,1,0]];MOD.pump.or=turn(MOD.pump.v,[MODROT.rz]);MOD.jacket.v=[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,0,1]];MOD.jacket.or=turn(MOD.jacket.v,[MODROT.rz,MODROT.rx]);TXV.pump=MOD.pump.v;TXV.jacket=MOD.jacket.v;delete TXFRONT.jacket;
 MOD.jacket.d='A coil plate with its pump at the back. '+MOD.jacket.d.replace(' Also fits on the back of a Pig and of bigger drones.',' Also fits on a Golem\'s back.')}
// from before v3.75: the pump gives one slot back; the jacket takes one beside it for its pump if there is room, else it stays flat and only its picture reaches over
function accOld(b){if(!b.mods||!FR[b.t])return;const D=fdim(b);for(const m of b.mods){if(!m.vx)continue;if(m.k==='pump'&&m.vx.length===4)m.vx=m.vx.slice(0,3);if(m.k!=='jacket'||m.vx.length!==4)continue;const has=new Set(m.vx.map(v=>v.join())),occ=fOcc(b);let best=null;
  for(const o of MOD.jacket.or)for(let x=-1;x<D[0];x++)for(let y=-1;y<D[1];y++)for(let z=-1;z<D[2];z++){const vx=o.map(v=>[v[0]+x,v[1]+y,v[2]+z]),e=vx.filter(v=>!has.has(v.join()));if(e.length!==1||e[0].some((c,i)=>c<0||c>=D[i])||occ.has(e[0].join()))continue;if(!best||e[0][2]<best[1])best=[vx,e[0][2]]}
  if(best)m.vx=best[0]}}
{const _s=svMods;svMods=b=>{accOld(b);return _s(b)};
 const _r=txR;txR=function(b,m){if(m.k!=='jacket'||m.vx.length!==4||m._tk===m.vx&&m._tf===m.face)return _r(b,m);const v=TXV.jacket,D=FR[b.t]?fdim(b):[9,9,9];m._tk=m.vx;m._tf=m.face;m._T=null;const cb=bbC(TXV.fan),cw=bbC(m.vx),set=new Set(m.vx.map(q=>q.join()));let bs=-1;
  for(const R of TXROT){const at=q=>rv(R,[q[0]+.5-cb[0],q[1]+.5-cb[1],q[2]+.5-cb[2]]).map((c,i)=>Math.round(c+cw[i]-.5));if(!TXV.fan.every(q=>set.has(at(q).join())))continue;const f=at([0,1,0]),s=(f.every((c,i)=>c>=0&&c<D[i])?9:0)+R[2][2];if(s>bs){bs=s;m._T={R,cb,cw}}}return m._T}}
// ---------- looks ----------
const POWK={};try{if(gl&&TXR.P&&typeof POWM!=='undefined'){setInit('portw',POWM,POWB64,POWK,'access port and pumps');for(const[k,a,b]of[['access','access0','accessv'],['pump','pump0','pump1'],['jacket','jacket0']]){TXR.vao[k+'0']=TXR.vao[POWK[a]];if(b)TXR.vao[k+'1']=TXR.vao[POWK[b]];TXM[k]={m:[POWM[a],b?POWM[b]:[0,0]]};TXL.of[k]='portw';Object.defineProperty(TXR.tex,k,{get:()=>TXR.tex.portw,enumerable:false,configurable:true})}}}catch(e){console.error('access port model off:',e)}
// where the moving part sits: the visor, a: how far open 0 .. 1; the pump's beam
const accVisor=(A,a)=>txSpin(txAdd(A,[1,.5,.5]),0,[0,0,0],a*.23*2*PI),accBeam=(A,T,on)=>txSpin(txAdd(A,[0,1,.8]),0,[0,0,0],on?.085*Math.sin(T*3.4):0);
{const _l=txLook;txLook=(b,m)=>m.k==='access'?[1,2]:_l(b,m);
 const _t=txTurn;txTurn=(m,A,T)=>{if(m.k==='pump')return accBeam(A,T,m.on);if(m.k!=='access')return _t(m,A,T);if(TXG||m.ko)return accVisor(A,0);const dt=paused?0:Math.max(0,Math.min(.1,T-(m._t??T)));m._t=T;const C=txAdd(A,[1,1.9,0]),o=CW.L.some(d=>d.v<2.5&&Math.abs(d.x-C[9])+Math.abs(d.z-C[11])<3.4&&Math.hypot(d.x-C[9],d.z-C[11])<2.6);
  m._o=Math.max(0,Math.min(1,(m._o||0)+(o?dt:-dt)/.5));return accVisor(A,m._o*m._o*(3-2*m._o))}}
