// ---------- filling the design gaps: assembler arm, power networks + relays, battery, switch, Mender (`repair`: called Repair kit until v3.08), beacon ----------
Object.assign(MOD,{
 arm:{n:'Assembler arm',v:[0,1].flatMap(x=>[0,1,2].flatMap(y=>[0,1].map(z=>[x,y,z]))).filter(v=>!(v[0]===1&&v[1]===2&&v[2]===1)),cost:{motor:2,ic:1},rule:'arm',pow:12,pol:3,c:'#6f8fb0',d:'Builds parts, ammo and circuits (click it to pick the recipe). Needs empty space directly above it for the arm to swing.'},
 relay:{n:'Power relay',v:[[0,0,0]],cost:{wire:3,rod:1},rule:'top',c:'#e6c84a',d:'Top layer. Its cables carry power to other relays and to every frame up to 12 m away that needs some. Green lamp: linked. Red lamp: out of reach.'},
 battery:{n:'Small Battery',v:[[0,0,0]],cost:{wire:2,fe:4},tier:2,c:'#3fa86a',d:'Stores 400 MJ for its power network: about 30 s of ride-through.'},
 sw:{n:'Switch',v:[[0,0,0]],cost:{wire:2,fe:1},tier:2,c:'#8a7fd0',d:'Runs the frame only when its rule is true (click it to set it).'},
 repair:{n:'Mender',v:[[0,0,0]],cost:{gear:1,wire:2,fe:2},pow:1,tier:2,c:'#930027',d:'Heals the frame and its modules 5 HP/s, using 1 iron plate per 25 HP from storage.'},
 beacon:{n:'Beacon',v:[[0,0,0]],cost:{wire:1,fe:1},rule:'top',pow:.5,c:'#7ff0ff',d:'Top layer. Light at night and a marker on the minimap.'}});
WORK.arm=1;WORK.repair=1;
for(const k of['arm','relay','battery','sw','repair','beacon']){MODS.push(k);MC[k]=hx(MOD[k].c)}
// orientations for the new shapes (same generator as in 19-frames)
(function(){const rx=v=>[v[0],-v[2],v[1]],ry=v=>[v[2],v[1],-v[0]],rz=v=>[-v[1],v[0],v[2]],seqs=[[]];for(let i=0;i<6;i++){const n=seqs.length;for(let j=0;j<n;j++)for(const f of[rx,ry,rz])seqs.push(seqs[j].concat([f]))}
 for(const k of['arm','relay','battery','sw','repair','beacon']){const out=[],keys=new Set();for(const s of seqs){let vs=MOD[k].v.map(v=>s.reduce((a,f)=>f(a),v));const m=[0,1,2].map(i=>Math.min(...vs.map(v=>v[i])));vs=vs.map(v=>v.map((x,i)=>x-m[i]));vs.sort((a,b)=>a[2]-b[2]||a[1]-b[1]||a[0]-b[0]);const key=JSON.stringify(vs);if(!keys.has(key)){keys.add(key);out.push(vs)}if(out.length>=24)break}MOD[k].or=k==='arm'?out.filter(o=>o.filter(v=>v[2]===0).length===6):out}})();
// arm swing space: the slots directly above the arm's top layer (its notch is free for a port)
// reserved space of an arm or arc emitter: the empty slots of its top layer inside its own footprint (beside the arm's column, between the arc's posts)
function armSwing(m){const t=Math.max(...m.vx.map(v=>v[2])),own=new Set(m.vx.map(v=>v.join())),xs=m.vx.map(v=>v[0]),ys=m.vx.map(v=>v[1]),out=[];for(let x=Math.min(...xs);x<=Math.max(...xs);x++)for(let y=Math.min(...ys);y<=Math.max(...ys);y++)if(!own.has([x,y,t].join()))out.push([x,y,t]);return out}
const _modFit=modFit;modFit=function(b,k,vx,face){const[nx,ny,nz]=fdim(b);
 const res=new Set();for(const m of b.mods)if(m.k==='arm'||m.k==='arc')for(const v of armSwing(m))res.add(v.join());
 if(vx.some(v=>res.has(v.join())))return 'Keep the arm\'s swing space and the arc gap clear';
 if(k==='arm'||k==='arc'){const sw=armSwing({vx});if(sw.some(v=>v[2]>=nz))return 'Needs its clear space inside the frame';const occ=fOcc(b);if(sw.some(v=>occ.has(v.join())))return k==='arc'?'Keep the gap between its posts clear':'Needs clear space beside its column to swing'}
 if(MOD[k].rule==='top'&&Math.max(...vx.map(v=>v[2]))!==nz-1)return 'Its top must be the frame\'s top layer';
 return _modFit(b,k,vx,face)};
// presets: assembler (replaces the old fixed assembler) and power pole
PRESET.asm={fr:'fr4',m:[['in',[[0,0,0]],'back'],['in',[[1,0,0]],'back'],['arm',[0,1].flatMap(u=>[1,2,3].flatMap(v=>[0,1].map(z=>[u,v,z]))).filter(c=>!(c[0]===1&&c[1]===3&&c[2]===1))],['out',[[1,3,1]],'front']]};
DEF.pole={n:'Power pole',cost:{},hp:150,d:''};BIG.pole=1;PRESET.pole={fr:'fr1',m:[['armor',[[0,0,0],[1,0,0]]],['relay',[[0,0,1]]]]};
for(const t of['asm','pole']){const p=PRESET[t];FP[t]=FP[p.fr];BH[t]=BH[p.fr];const c=Object.assign({},DEF[p.fr].cost);for(const[k]of p.m)for(const i in MOD[k].cost)c[i]=(c[i]||0)+MOD[k].cost[i];DEF[t].cost=c;DEF[t].d=`Preset: ${DEF[p.fr].n} frame with `+p.m.map(m=>MOD[m[0]].n.toLowerCase()).join(', ')+'. Place it, then weld the frame and each module with the Zapper.'}
delete DEF.asm.pow;delete DEF.asm.pol;
const _frameInit=frameInit;frameInit=function(b,preset){_frameInit(b,preset);b.ar=0;b.sw='always'};
// frameCalc additions: arm products, switch, battery count, relays
const _frameCalc=frameCalc;frameCalc=function(b){_frameCalc(b);const F=b.fx,live=b.mods.filter(m=>!m.ghost&&!m.ko);
 for(const m of F.work)if(m.k==='arm')F.prod.add(REC[b.ar||0].out);F.sw=live.some(m=>m.k==='sw');F.bat=live.filter(m=>m.k==='battery').length;F.relay=live.filter(m=>m.k==='relay');F.beacon=live.some(m=>m.k==='beacon')};
for(const b of blds||[])if(b.mods)frameCalc(b);
// switch rules
function swOK(b){switch(b.sw){case 'notfull':return stN(b)<b.fx.cap*.9;case 'spare':return (b.npf??0)>=1&&(b.netSpare||0)>0;case 'wave':return enemies.length>0;default:return true}}
// frameUpd: network power, switch gate, arm and Mender
const _frameUpd=frameUpd;frameUpd=function(b,dt){const F=b.fx,saved=pf;const gate=!F.sw||swOK(b);pf=gate?(b.npf??0):0;
 try{_frameUpd(b,dt)}finally{pf=saved}
 if(b.off||!F.power||!gate)return;const pw=b.npf??0;if(pw<=0)return;
 for(const m of F.work){if(m.k==='arm'){const r=REC[b.ar||0];let on=false;const fit=stN(b)-Object.values(r.in).reduce((a,v)=>a+v,0)+r.k<=F.cap;if(Object.keys(r.in).every(i=>(b.st[i]||0)>=r.in[i])&&(fit||!(b.st[r.out]>0))){const q=flUse(b,r,dt*m.mult*pw/r.tm);m.p+=q;on=q>0;if(m.p>=1){m.p=0;for(const i in r.in)stTake(b,i,r.in[i]);const c=F.cap;if(!fit)F.cap=1e9;/* inputs filled the storage: the first piece still gets out, or the arm would stop for good */stAdd(b,r.out,r.k);F.cap=c}}m.on=on;if(on){b.work=true;b.fpw+=MOD.arm.pow;b.fpol+=MOD.arm.pol}}
  if(m.k==='repair'){const hurtM=b.mods.find(x=>!x.ghost&&x.hp!==undefined&&x.hp<modMax(x));let on=false;if((b.hp<b.mhp||hurtM)&&(b.st.fe||m.acc>0)){if(!(m.acc>0)&&stTake(b,'fe'))m.acc=25;const h=Math.min(5*dt*pw,m.acc);m.acc-=h;on=true;if(hurtM){hurtM.hp=Math.min(modMax(hurtM),hurtM.hp+h);if(hurtM.ko&&hurtM.hp>=modMax(hurtM)){hurtM.ko=0;frameCalc(b)}}else b.hp=Math.min(b.mhp,b.hp+h)}m.on=on;if(on){b.fpw+=1}}}};
// the old frameUpd pushed pf into modules via the global; drills etc. read it through pf, which now carries the frame's network power
// ---------- power networks ----------
// [gospel] (user, Dec 28): no power hookups. Cables run from the Anvil (HQ) or the nearest relay to the closest upper corner of every frame that needs power, so sources, relays and frames form a branching tree with the frames as its leaves.
// Nodes: the HQ (reaches 34 m) and every relay (12 m, 24 with a power cell). They are joined by the shortest set of cables that reaches them all, never in a ring. Frames conduct nothing: each hangs on one relay or the HQ.
// A frame is in reach when any part of its footprint is. A frame with a relay in it needs no cable of its own. Generators, sockets and batteries are leaves too: what they give flows up the same cable. Relays on drones reach frames without a cable.
let pnets=[],pnetT=0;const RELAY_R=12,HQ_R=34,relR=m=>m&&m.up?RELAY_R*2:RELAY_R/* a power cell doubles a relay's reach, both ways: 98-upgrades.js */; // the HQ powers everything within 34 m, so the guaranteed starting nodes (~30 m) work without poles
let bkFrames=()=>[],bkSize=()=>1; // drones with modules, each as a stand-in frame: 99-backs-frame.js
// modules that take power from the network or give it: a frame with one of them gets a cable, knocked out or not
const PW_GIVE={gencore:1,turb:1,sock:1},pwNeeds=m=>!m.ghost&&!!(MOD[m.k].pow>0||PW_GIVE[m.k]||m.k==='battery'||m.k==='bed');
const pwLeaf=b=>!!b.mods&&!b.ghost&&!b.dead&&!b.dr&&!b.mods.some(m=>m.k==='relay'&&!m.ghost&&!m.ko)&&b.mods.some(pwNeeds);
// metres from a point to a frame's footprint
const pwRect=(b,x,z)=>Math.hypot(Math.max(b.x*S-x,0,x-(b.x+b.fw)*S),Math.max(b.y*S-z,0,z-(b.y+b.fh)*S));
// the upper corner of a frame that is closest to a point: [x, z]
const pwCorner=(b,x,z)=>{const e=.09,x0=b.x*S+e,x1=(b.x+b.fw)*S-e,z0=b.y*S+e,z1=(b.y+b.fh)*S-e;return[Math.abs(x-x0)<=Math.abs(x-x1)?x0:x1,Math.abs(z-z0)<=Math.abs(z-z1)?z0:z1]};
function buildNets(){const nodes=[{hq:1,p:[hq.cx*S,hq.cy*S]}],leaves=[];for(const b of[...blds,...bkFrames('net')]){if(!b.mods||b.ghost||b.dead)continue;if(pwLeaf(b)){leaves.push(b);continue}for(const m of b.mods)if(m.k==='relay'&&!m.ghost&&!m.ko){const w=slotW(b,m.vx[0]);nodes.push({b,m,relay:true,r:relR(m),p:[w[0],w[2]],y:w[1]})}}
 const par=nodes.map((_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i])),air=n=>!!(n.b&&n.b.dr)/* no cable to a drone: it drives about */,E=[];pnLinks=[];
 for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const A=nodes[i],B=nodes[j],d=Math.hypot(A.p[0]-B.p[0],A.p[1]-B.p[1]);
  if(A.b&&A.b===B.b)E.push([-1,i,j]);else if(d<=(A.hq?Math.max(HQ_R,B.r+4):Math.max(A.r,B.r)))E.push([d+(air(A)||air(B)?1e4:0),i,j])}
 // shortest first, and only where it joins two parts that are still apart: a tree
 for(const[d,i,j]of E.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]))if(f(i)!==f(j)){par[f(j)]=f(i);if(d>=0&&d<1e4)pnLinks.push([nodes[i],nodes[j]])}
 // the leaves, those that give power first; the others prefer a relay that has some, then the nearest, a drone's relay last
 const live=new Set([f(0)]),gives=b=>b.mods.some(m=>PW_GIVE[m.k]&&!m.ghost&&!m.ko),mark=(b,i)=>{if(gives(b)||b.fx&&b.fx.bat>0)live.add(f(i))};nodes.forEach((n,i)=>{if(n.b)mark(n.b,i)});
 const on=new Map();for(const g of[true,false])for(const b of leaves){if(gives(b)!==g)continue;let k=-1,bs=1e9;nodes.forEach((n,i)=>{const d=pwRect(b,n.p[0],n.p[1]);if(d>(n.hq?HQ_R:n.r))return;const s=d+(air(n)?1e3:0)+(g||live.has(f(i))?0:1e6);if(s<bs){bs=s;k=i}});
  on.set(b,k);if(k<0)continue;mark(b,k);const n=nodes[k];if(!air(n))pnLinks.push([n,{b,leaf:1,p:pwCorner(b,n.p[0],n.p[1]),y:BH[b.t]+(b.up||0)}])}
 const nets=new Map();nodes.forEach((n,i)=>{const r=f(i);if(!nets.has(r))nets.set(r,{frames:new Set(),hq:false,stored:0});const N=nets.get(r);if(n.hq)N.hq=true;else N.frames.add(n.b)});
 for(const[b,k]of on){if(k>=0)nets.get(f(k)).frames.add(b);else nets.set(b,{frames:new Set([b]),hq:false,stored:0})}
 const old=pnets;pnets=[...nets.values()];// carry battery charge over by matching frames
 for(const N of pnets){let s=0;for(const b of N.frames)s+=b.batE||0;N.stored=s}}
let pnLinks=[];
function powerStep(dt,legacySup,legacyDem){pnetT-=dt;if(pnetT<=0){pnetT=.5;buildNets()}
 for(const b of[...blds,...bkFrames('net')])if(b.mods)b.npf=0;let hqNet=null;
 for(const N of pnets){let sup=N.hq?legacySup:0,dem=N.hq?legacyDem:0,cap=0;for(const b of N.frames){if(b.dead||!b.fx)continue;sup+=b.fsup||0;dem+=b.fpw||0;cap+=400*(b.fx.bat||0)}
  let stored=0;for(const b of N.frames)stored+=b.batE||0;let npf=sup>0||stored>0?1:0; // a network with nothing to draw on is dead, even when idle
  if(dem>sup){const need=(dem-sup)*dt;if(stored>=need){stored-=need}else{npf=dem>0?Math.min(1,(sup+stored/dt)/dem):1;stored=0}}else stored=Math.min(cap,stored+(sup-dem)*dt);
  // spread the charge back over the network's batteries
  const bats=[...N.frames].filter(b=>b.fx&&b.fx.bat);for(const b of N.frames)b.batE=0;for(const b of bats)b.batE=stored*b.fx.bat/Math.max(1,bats.reduce((a,c)=>a+c.fx.bat,0));
  N.sup=sup;N.dem=dem;N.cap=cap;N.stored=stored;N.pf=npf;for(const b of N.frames){b.npf=npf;b.netSpare=sup-dem;b.net=N}if(N.hq)hqNet=N}
 return hqNet||{sup:legacySup,dem:legacyDem,pf:legacyDem>0?Math.min(1,legacySup/legacyDem):1}}
// ---------- drawing: relay masts, cables, beacons, batteries, arm ----------
function drawCables(){} // 82-cables.js
// ---------- toolbar + Inspect ----------
const poBtn=mkTool('Pole',()=>setTool('pole'));
const _setTool3=setTool;setTool=function(t){_setTool3(t);poBtn.classList.toggle('on',t==='pole');if(t==='pole')$('hint').innerHTML=`${DEF.pole.n} — ${costStr(DEF.pole.cost)} · ${DEF.pole.d}`};
for(const t in tbs){const e=tbs[t].querySelector('.k');if(DEF[t])e.innerHTML=costStr(DEF[t].cost)}poBtn.querySelector('.k').innerHTML=costStr(DEF.pole.cost);
{const nm=tbs.asm&&tbs.asm.querySelector('div');if(nm)nm.textContent='Assembler'}
const _framePanel=framePanel;framePanel=function(b){let h=_framePanel(b);if(b.ghost)return h;const L=t=>`<div class="lbl">${t}</div>`,F=b.fx;
 const N=b.net;h=(pwLeaf(b)||F.relay.length?(N&&b.npf>0?`<div>${ic('pow')} network ${Math.round(N.sup)}/${Math.round(N.dem)} MW${N.cap?' · battery '+Math.round(N.stored)+'/'+N.cap+' MJ':''}${b.npf<1?' · <span style="color:#ffc24a">'+Math.round(b.npf*100)+'%</span>':''}</div>`:''):'')+h;
 if(b.mods.some(m=>m.k==='arm'&&!m.ghost))h+=L('Assembler makes')+`<div class="seg" style="flex-wrap:wrap">`+REC.map((x,i)=>x.old&&i!==b.ar?'':`<button data-a="set" data-k="ar" data-v="${i}" class="${i===(b.ar||0)?'on':''}">${ic(x.out)} ${x.n}</button>`).join('')+`</div>`+(REC[b.ar||0].old?`<div>The ${REC[b.ar].old} makes ${IT[REC[b.ar].out].n.toLowerCase()} now. This assembler carries on until you change it.</div>`:'');
 if(F.sw)h+=L('Switch: run only when')+seg('sw',[['always','Always'],['notfull','Output not full'],['spare','Spare power'],['wave','During a wave']],b.sw);if(F.beacon)h+=bcRow(b,'set');return h};
const _setOpt=setOpt;setOpt=function(b,k,v){if(k==='ar'||k==='fu'){if(k==='ar'){if(REC[+v]?.old)return;b.ar=+v}else b.fu=v;/* a press: below */for(const m of b.mods)m.p=0;frameCalc(b);return}if(k==='pr'&&v!==b.pr)for(const m of b.mods||[])if(m.k==='press')m.p=0;_setOpt(b,k,v)};
// beacon colours [gospel] (user, Dec 30: "player can change beacon color"); which ones is [slop]. id, name, map colour, lamp code for the shader (4 and up: 32-textured.js), light
const BC={blue:['Blue','#7ff0ff',4,[.35,.85,1]],white:['White','#ffffff',5,[1,.96,.88]],yellow:['Yellow','#ffd84a',6,[1,.8,.2]],orange:['Orange','#ff9340',7,[1,.45,.1]],red:['Red','#ff5648',8,[1,.16,.1]],green:['Green','#6dff7a',9,[.3,1,.35]]};
const bcOf=o=>BC[o.bc]||BC.blue,bcRow=(o,a)=>`<div class="lbl">Beacon colour</div><div class="seg" style="flex-wrap:wrap">${Object.entries(BC).map(([k,c])=>`<button data-a="${a}" data-k="bc" data-v="${k}" title="${c[0]}" aria-label="${c[0]}"${bcOf(o)===c?' class="on"':''}><span style="display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:middle;background:${c[1]}"></span></button>`).join('')}</div>`;
const _minimap=minimap;minimap=function(){_minimap();if(!grid)return;const k=2;for(const b of blds)if(b.fx&&b.fx.beacon&&!b.dead){mc.strokeStyle=bcOf(b)[1];mc.lineWidth=1.5;mc.beginPath();mc.arc(b.cx*k,b.cy*k,5,0,7);mc.stroke()}};
