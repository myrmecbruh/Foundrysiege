// ---------- stage 2: frames with slot grids, shaped modules, in-world fitting, presets ----------
// A frame is 1 tile (2 m) wide, L tiles long, H cubes tall; each 2 m cube = 2x2x2 slots of 1 m.
// Module voxels are stored in world-aligned slot coords (ix along x, iy along y, iz up) relative to the frame's corner.
const FR={fr1:{L:1,H:1},fr2:{L:2,H:1},fr3:{L:3,H:1},fr4:{L:2,H:2},fr5:{L:1,H:2}};
for(const k in FR){const f=FR[k];DEF[k]={n:'Frame 1×'+f.L+'×'+f.H,cost:{kit:f.L*f.H},hp:150*f.L*f.H,d:`Empty frame, ${2}×${2*f.L}×${2*f.H} slots. Fit modules into it from the Build menu, then weld them.`};FP[k]=[1,f.L];BH[k]=2*f.H;BIG[k]=1}
const SLAB=[[0,0,0],[1,0,0],[0,1,0],[1,1,0]],CUBE=SLAB.concat(SLAB.map(v=>[v[0],v[1],1]));
const MOD={
 in:{n:'Input port',v:[[0,0,0]],cost:{fe:2},rule:'port',c:'#3f7fd0',d:'Accepts items from a belt on the side it faces, at its own height.'},
 out:{n:'Output port',v:[[0,0,0]],cost:{fe:2},rule:'port',c:'#e8a030',d:'Pushes products onto a belt on the side it faces. The belt starts at its own height.'},
 store:{n:'Storage bay',v:SLAB,cost:{fe:4},c:'#7a8494',d:'+200 item storage.'},
 armor:{n:'Armour',v:[[0,0,0],[1,0,0]],cost:{arm:2},rule:'outer',c:'#5c636d',d:'200 HP shield: absorbs hits from its side before they reach what is behind it. Must sit on an outer face.'},
 drill:{n:'Drill head',v:SLAB,cost:{motor:1,gear:2,fe:2},rule:'bottom',pow:8,pol:1,c:'#c48a3a',d:'Bottom layer, whole drill directly over an ore node: 30 ore/min. The frame stands on legs over the ore and the bit reaches down to it.'},
 furnace:{n:'Furnace',v:CUBE,cost:{fe:6,arm:2},pow:10,pol:2,c:'#8a4a2a',d:'Ore to plates, 15/min. Click it to make steel (2 iron plates and 1 coal, and heat from a burner) or resin fuel (2 sap) instead. It gets hot: a fan or a water jacket must touch it, or it slows down and then burns out.'},
 press:{n:'Press',v:[[0,0,0],[1,0,0],[2,0,0],[1,1,0]],cost:{motor:1,fe:4},pow:6,pol:1,c:'#5f7f9a',d:'Iron plates to rods (60/min), gears (30/min) or armour (20/min); click it to pick.'},
 drawer:{n:'Drawer',v:[[0,0,0],[1,0,0]],cost:{motor:1,fe:2},pow:4,c:'#b0703a',d:'Copper plates to wire, 60 wire/min.'},
 fan:{n:'Fan',v:[[0,0,0],[1,0,0],[0,0,1],[1,0,1]],cost:{motor:1,fe:2},rule:'fan',pow:2,c:'#9fb0c0',d:'Cools the furnace or generator it touches. Outer face, facing out sideways or up, never down.'},
 gun:{n:'Gun mount',v:SLAB,cost:{motor:1,gear:2,arm:2},rule:'top',pow:4,c:'#454a52',d:'Turret. Top layer with nothing above. Rises out of the frame when loaded and enemies come near. Fires ammo from storage: 50 damage a shot, 150 shots a minute, 30 m reach. Takes a moment to swing round, and its shots aim ahead of moving enemies. Walls, machines and rock block its shots, so mount it high.'},
 gencore:{n:'Generator core',v:CUBE,cost:{motor:1,wire:4,arm:4},pol:5,c:'#6a5a4a',d:'Burns 15 coal/min for 40 MW and gets hot: a fan or a water jacket must touch it. Resin fuel lasts twice as long and makes half the pollution; an ember core burns 10 minutes for 120 MW without smoke. A cable takes its power to the nearest relay or the HQ.'},
 speed:{n:'Speed motor',v:[[0,0,0],[0,1,0]],cost:{motor:1,wire:2},pow:5,tier:2,c:'#4f7fb0',d:'+50% speed for the work module it touches.'}};
const MODS=Object.keys(MOD),WORK={drill:1,furnace:1,press:1,drawer:1,gencore:1,gun:1};
// all distinct orientations of each shape (24 rotations, deduped)
(function(){const R=[];const rx=v=>[v[0],-v[2],v[1]],ry=v=>[v[2],v[1],-v[0]],rz=v=>[-v[1],v[0],v[2]];
 const seen=new Set(),seqs=[[]];for(let i=0;i<6;i++){const n=seqs.length;for(let j=0;j<n;j++)for(const f of[rx,ry,rz])seqs.push(seqs[j].concat([f]))}
 for(const k of MODS){const out=[],keys=new Set();for(const s of seqs){let vs=MOD[k].v.map(v=>s.reduce((a,f)=>f(a),v));const m=[0,1,2].map(i=>Math.min(...vs.map(v=>v[i])));vs=vs.map(v=>v.map((x,i)=>x-m[i]));vs.sort((a,b)=>a[2]-b[2]||a[1]-b[1]||a[0]-b[0]);const key=JSON.stringify(vs);if(!keys.has(key)){keys.add(key);out.push(vs)}if(out.length>=24)break}MOD[k].or=out}})();
const fdim=b=>[2*b.fw,2*b.fh,2*FR[b.t].H];
function fOcc(b){const o=new Map();for(const m of b.mods)for(const v of m.vx)o.set(v.join(),m);return o}
// null, or why a module can't be built yet: {s: a word for its button, t: the sentence}. The Lab adds its own locks (99-research.js)
let modLock=k=>{const t=MOD[k].tier||1;return t>tier?{s:'Tier '+t,t:'Locked — reach tier '+t}:null};
// place-check: returns reason string or null
function modFit(b,k,vx,face){const[nx,ny,nz]=fdim(b),M=MOD[k],occ=fOcc(b),set=new Set(vx.map(v=>v.join()));
 for(const v of vx){if(v[0]<0||v[1]<0||v[2]<0||v[0]>=nx||v[1]>=ny||v[2]>=nz)return 'Does not fit inside the frame';if(occ.has(v.join()))return 'Slots taken'}
 const lk=modLock(k);if(lk)return lk.t;
 const outer=v=>v[0]===0||v[1]===0||v[0]===nx-1||v[1]===ny-1||v[2]===nz-1;
 if(M.rule==='bottom'){if(vx.some(v=>v[2]!==0))return 'Must be on the bottom layer';if(k==='drill'&&(b.sto||!vx.every(v=>ore.get((b.y+(v[1]>>1))*W+b.x+(v[0]>>1)))))return 'The whole drill must sit directly over an ore node'}
 if(M.rule==='top'&&Math.max(...vx.map(v=>v[2]))!==nz-1)return 'Its top must be the frame\'s top layer';
 if(M.rule==='outer'&&!vx.some(outer))return 'Must be on an outer face';
 if(M.rule==='port'){if(face<0)return 'No outer face here'}
 if(M.rule==='fan'){if(face<0)return 'Must be on an outer face, not facing down'}
 return null}
// facing for ports (cycle with R) and fans (from their thin axis)
function portFaces(b,v){const[nx,ny]=fdim(b),f=[];if(v[0]===nx-1)f.push(0);if(v[1]===ny-1)f.push(1);if(v[0]===0)f.push(2);if(v[1]===0)f.push(3);return f}
function fanFace(b,vx){const[nx,ny,nz]=fdim(b),ext=[0,1,2].map(i=>Math.max(...vx.map(v=>v[i]))-Math.min(...vx.map(v=>v[i])));
 if(ext[0]===0){if(vx[0][0]===nx-1)return 0;if(vx[0][0]===0)return 2}if(ext[1]===0){if(vx[0][1]===ny-1)return 1;if(vx[0][1]===0)return 3}if(ext[2]===0&&vx[0][2]===nz-1)return 4;return -1}
// world-aligned slot coords of a canonical (u across, v along the length toward the front, z up) slot, and canonical dir → world dir
function canon(b,u,v,z){const[nx,ny]=fdim(b);switch(b.d){case 0:return[v,u,z];case 1:return[1-u,v,z];case 2:return[nx-1-v,1-u,z];default:return[u,ny-1-v,z]}}
const cdir=(b,c)=>c==='front'?b.d:c==='back'?(b.d+2)%4:c==='right'?(b.d+1)%4:(b.d+3)%4;
// presets: frame shape + module layout in canonical coords
const PRESET={
 miner:{fr:'fr1',m:[['drill',[[0,0,0],[1,0,0],[0,1,0],[1,1,0]]],['out',[[1,1,1]],'front']]},
 turret:{fr:'fr1',m:[['in',[[0,0,0]],'back'],['armor',[[0,1,0],[1,1,0]]],['gun',[[0,0,1],[1,0,1],[0,1,1],[1,1,1]]]]},
 smelter:{fr:'fr3',m:[['in',[[0,0,0]],'back'],['furnace',[[0,1,0],[1,1,0],[0,2,0],[1,2,0],[0,1,1],[1,1,1],[0,2,1],[1,2,1]]],['fan',[[1,3,0],[1,4,0],[1,3,1],[1,4,1]]],['out',[[0,5,0]],'front']]},
 gen:{fr:'fr3',m:[['in',[[0,0,0]],'back'],['gencore',[[0,1,0],[1,1,0],[0,2,0],[1,2,0],[0,1,1],[1,1,1],[0,2,1],[1,2,1]]],['fan',[[1,3,0],[1,4,0],[1,3,1],[1,4,1]]]]},
 press:{fr:'fr2',m:[['in',[[0,0,0]],'back'],['press',[[0,1,0],[0,2,0],[0,3,0],[1,2,0]]],['drawer',[[0,1,1],[0,2,1]]],['out',[[1,3,0]],'front']]}};
DEF.press={n:'Parts press',cost:{kit:2},hp:300,d:'Preset: 1×2×1 frame with press + drawer: plates to rods, gears or armour, and copper to wire.'};FP.press=[1,2];BIG.press=1;/* goes down as a ghost like every machine, so its parts are paid once, while welding */
for(const t in PRESET){const p=PRESET[t];FP[t]=FP[p.fr];BH[t]=BH[p.fr];const c=Object.assign({},DEF[p.fr].cost);for(const[k]of p.m)for(const i in MOD[k].cost)c[i]=(c[i]||0)+MOD[k].cost[i];DEF[t].cost=c;DEF[t].d=`Preset: ${DEF[p.fr].n} frame with `+p.m.map(m=>MOD[m[0]].n.toLowerCase()).join(', ')+'. Place it, then weld the frame and each module with the Zapper.'}
// make a frame building (from a frame tool or a preset)
// ---------- what a module makes: each furnace, press and assembler has its own setting ----------
// [gospel] (user, Dec 30): "each module picks its own product", "they should not have a default setting and warn they need assignment".
// m.mk = the item (furnace, press) or the number in REC (arm); null = nothing picked yet, it stands still. Not there at all: built before v3.35, it follows the frame's old setting (b.fu, b.pr, b.ar)
const MKK={furnace:'fu',press:'pr',arm:'ar'},mMk=(b,m)=>m.mk!==undefined?m.mk:m.k==='arm'?b.ar||0:m.k==='furnace'?b.fu||'plate':b.pr,mUnset=(b,m)=>m.mk===null||!!MKK[m.k]&&mMk(b,m)==null,mkNew=k=>MKK[k]||k==='works'?{mk:null}:{};
const mRec=(b,m)=>{const v=mMk(b,m);return v==null?null:(m.k==='arm'?REC[v]:m.k==='press'?PRESS[v]:FURN[v])||null},mOut=(b,m)=>{const r=mRec(b,m);return r?r.out||mMk(b,m):null},mPlates=(b,m)=>m.k==='furnace'&&mMk(b,m)==='plate';
const mkAll=(b,k,v)=>{for(const m of b.mods||[])if(MKK[m.k]===k){m.mk=v;m.p=0}};
function mkRows(b){const n={};for(const m of b.mods)if(MKK[m.k])n[m.k]=(n[m.k]||0)+1;const c={};return b.mods.map((m,i)=>{if(!MKK[m.k]||m.ko)return'';c[m.k]=(c[m.k]||0)+1;const v=mMk(b,m),bt=(q,t)=>`<button data-a="set" data-k="mk${i}" data-v="${q}" class="${q===v?'on':''}">${t}</button>`,
 /* what each costs, as the workbench shows it [gospel] (user, Dec 31); red = neither here nor in your backpack */pr=(q,o,t,n)=>`<button data-a="set" data-k="mk${i}" data-v="${q}" class="${q===v?'on':''}" title="${Object.entries(o.in).map(([k,c])=>c+' '+IT[k].n).join(', ')}${o.tm?' · '+o.tm+'s':''}">${ic(t)}<span>${n}${(o.k||1)>1?' ×'+o.k:''}</span><small>${Object.entries(o.in).map(([k,c])=>`<span class="cst${(b.st[k]||0)+(pack[k]||0)<c?' no':''}">${c}${ic(k)}</span>`).join('')}</small></button>`,r=mRec(b,m);
 return`<div class="lbl">${m.k==='arm'?'Assembler':MOD[m.k].n}${n[m.k]>1?' '+c[m.k]:''} makes</div>`+(v==null?'<div style="color:#ffc24a">Nothing picked yet, so it stands still. Choose:</div>':'')+(m.k==='furnace'?`<div class="seg" style="flex-wrap:wrap">`:`<div class="mug">`)+(m.k==='arm'?REC.map((x,j)=>x.old&&j!==v?'':pr(j,x,x.out,x.n)).join(''):m.k==='press'?[['rod','Rods'],['gear','Gears'],['arm','Armour']].map(([q,t])=>pr(q,PRESS[q],q,t)).join(''):bt('plate',ic('fe')+ic('cu')+' Plates')+bt('steel',ic('steel')+' Steel')+bt('resin',ic('resin')+' Resin fuel'))+'</div>'
 +(m.k==='furnace'&&r?`<div>${costStr(r.in)} each</div>`:'')+(r&&r.old?`<div>The ${r.old} makes ${IT[r.out].n.toLowerCase()} now. This assembler carries on until you change it.</div>`:'')}).join('')}
function frameInit(b,preset){b.mods=[];b.st={};b.fin='any';b.fout='any';b.pr='rod';b.fu='plate';b.fx=null;b.am=0;b.ang=-1.57;b.tc=0;b.tgt=null;b.pri='near';
 if(preset){const P_=PRESET[preset];b.preset=preset;for(const[k,cv,cd,mk]of P_.m){const vx=cv.map(c=>canon(b,c[0],c[1],c[2]));b.mods.push({k,vx,face:cd?cdir(b,cd):(k==='fan'?fanFace(b,vx):-1),ghost:1,paid:0,wp:0,p:0,...(mk!==undefined?{mk}:{})})}}
 frameCalc(b)}
function frameCalc(b){const built=b.mods.filter(m=>!m.ghost&&!m.ko),touch=(a,c)=>a.vx.some(v=>c.vx.some(w=>Math.abs(v[0]-w[0])+Math.abs(v[1]-w[1])+Math.abs(v[2]-w[2])===1));
 const F={power:true,ins:built.filter(m=>m.k==='in'),outs:built.filter(m=>m.k==='out'),cap:BAL.room+BAL.store*built.filter(m=>m.k==='store').length,work:[]};
 for(const m of built)if(WORK[m.k]){let mult=1;if(built.some(s=>s.k==='speed'&&touch(s,m)))mult*=BAL.speed;m.mult=mult;F.work.push(m)}
 F.prod=new Set();for(const m of F.work){if(m.k==='drill'){F.prod.add('io').add('co').add('coal');for(const v of m.vx){const o=ore.get((b.y+(v[1]>>1))*W+b.x+(v[0]>>1));if(o)F.prod.add(o.t)}}if(mPlates(b,m))F.prod.add('fe').add('cu');else if(m.k==='furnace'||m.k==='press'){const o=mOut(b,m);if(o)F.prod.add(o)}if(m.k==='drawer')F.prod.add('wire')}
 for(const m of F.work)if(m.k==='arm'&&mRec(b,m)){const n=Object.values(mRec(b,m).in).reduce((a,v)=>a+v,0);if(n>14)F.cap+=2*n}/* a big recipe, the Pig's, brings room for two of its loads */
 const base=DEF[b.t].hp;b.mhp=base;if(!b.ghost)b.hp=Math.min(b.hp,b.mhp);b.fx=F}
const stN=b=>Object.values(b.st).reduce((a,v)=>a+v,0);
function stAdd(b,k,n){n=n||1;if(stN(b)+n>b.fx.cap)return false;b.st[k]=(b.st[k]||0)+n;return true}
function stTake(b,k,n){n=n||1;if((b.st[k]||0)<n)return false;b.st[k]-=n;if(!b.st[k])delete b.st[k];return true}
// items the frame's built modules consume right now (with their current settings); anything else in storage is unusable and leaves through the output ports
function frameUses(b){const u=new Set(),add=o=>{for(const i in o)u.add(i)};
 for(const m of b.mods){if(m.ghost||m.ko)continue;switch(m.k){case 'furnace':case 'press':case 'arm':if(mPlates(b,m))u.add('io').add('co');else add(mRec(b,m)?.in);break;case 'drawer':u.add('cu');break;case 'gencore':u.add('coal').add('resin').add('core');break;case 'gun':u.add('am');break;case 'repair':u.add('fe');break;case 'dish':u.add('ic');break}}
 return u}
// item arriving from a belt in lane (sx,sy)
function frameAccept(b,item,sx,sy){if(b.ghost||!b.fx)return false;
 for(const p of b.fx.ins){const l=portLane(b,p);if((IVH<0||portH(b,p)===IVH)&&l[0]===sx&&l[1]===sy)return frameTakes(b,item)&&stAdd(b,item)}return false}
// is there room for one more of item? Inputs leave a quarter of storage free for products. Items still on a lift to this machine count as stored (77-lift.js)
let lfTransit=b=>null;
function frameTakes(b,item){if(b.ghost||!b.fx||(b.fin!=='any'&&item!==b.fin))return false;if(b.fx.work.some(m=>mUnset(b,m))&&!frameUses(b).has(item)&&!b.mods.some(m=>m.k==='store'&&!m.ghost&&!m.ko))return false;/* nothing picked yet: it takes nothing in for that module */const tr=lfTransit(b),n=stN(b)+(tr?Object.values(tr).reduce((a,v)=>a+v,0):0);if(n+1>b.fx.cap)return false;
 if(b.fx.prod.size&&!b.fx.prod.has(item)&&n>=b.fx.cap*.75)return false;
 // [gospel] (user, Dec 30): a machine takes only what its next 2 crafts need. One with a Storage module fills that as before
 const q=frameCraft(b)[item];if(q&&(b.st[item]||0)+(tr&&tr[item]||0)>=2*q&&!b.mods.some(m=>m.k==='store'&&!m.ghost&&!m.ko))return false;
 const ks=frameIns(b);return!(ks.length>1&&ks.includes(item)&&(b.st[item]||0)+(tr&&tr[item]||0)>=b.fx.cap*.75/ks.length)}
// what one craft of every module takes together: {item: n}
const pressIn=(b,m)=>m.k==='drawer'?{cu:1}:MKK[m.k]?mRec(b,m)?.in||null:m.k==='works'?wkRec(b).in:null;
function frameCraft(b){const o={};for(const m of b.fx.work){const r=pressIn(b,m)||(mPlates(b,m)?{io:1,co:1}:null);for(const i in r)o[i]=(o[i]||0)+r[i]}return o}
// an output port hands one item to t, the belt or machine in its lane; ports with a lift: 77-lift.js
let outPut=(b,p,t,k,l)=>accept(t,k,l[0]-DX[p.face],l[1]-DY[p.face]);
// ingredients the work modules use; with two or more, each gets an equal share of the input room, so a pile of one (iron) can't lock out the other (copper)
function frameIns(b){const s=new Set();for(const m of b.fx.work){if(mPlates(b,m))s.add('io').add('co');else if(MKK[m.k])for(const i in mRec(b,m)?.in)s.add(i);if(m.k==='drawer')s.add('cu');if(m.k==='gencore')s.add('coal')}return[...s]}
const PRESS={rod:{in:{fe:1},k:2,rate:30},gear:{in:{fe:2},k:1,rate:30},arm:{in:{fe:3},k:1,rate:20}};
// what a furnace can be set to besides plates (b.fu = the item it makes, 'plate' = ore to plates); rates per minute at full speed
// fl = what else one piece takes from the machine's pipes (93-pipes.js), bo = what doubles the speed as long as there is some
let flUse=(b,r,p)=>p; // how far a step of p (1 = one piece) gets with what the pipes hold
const CORE_T=600; // seconds an ember core burns in a generator core
const FURN={steel:{in:{fe:2,coal:1},k:1,rate:15,fl:{heat:2},bo:{oxy:1}},resin:{in:{sap:2},k:1,rate:15}};
function frameUpd(b,dt){const F=b.fx;b.work=false;b.fpw=0;b.fsup=0;b.fpol=0;if(b.hit>0)b.hit-=dt;if(b.off)return;const pw=F.power?pf:0,rs={};/* parts the presses before this one are working on */
 for(const m of F.work){const M=MOD[m.k];let on=false;
  if(m.k==='gencore'){if(!F.power)continue;if((m.fuel||0)<=0){m.co=stTake(b,'core')?1:0;m.rs=!m.co&&stTake(b,'resin');if(m.co)m.fuel=CORE_T;else if(m.rs||stTake(b,'coal'))m.fuel=(m.rs?2:1)*BAL.genT/m.mult}/* an ember core first: three times the power for ten minutes, no smoke; then resin: twice as long as coal, half the pollution */if(m.fuel>0){m.fuel-=dt;b.fsup+=(m.co?BAL.core:BAL.gen)*m.mult*BOON.pow;on=true}}
  else if(m.k==='gun'){const ak=b.st.amp?'amp':'am';if(!F.power||!b.st[ak])continue;b._amp=ak==='amp';if(!puUp(b,m))b.cd=Math.max(b.cd,dt+.01);/* 99-popup.js: aims, but fires only once it is up *//* piercing rounds go first */const used=gun(b,gunR(b),b.st[ak],dt,TUR.gun.dmg*pw,gunH(b,m));if(used>0){stTake(b,ak,Math.min(used,b.st[ak]));on=true}else on=!!b.tgt}
  else if(pw>0){const rate=m.mult*pw/60;
   if(m.k==='drill'){const v=m.vx.find(v=>ore.get((b.y+(v[1]>>1))*W+b.x+(v[0]>>1))),ni=v&&(b.y+(v[1]>>1))*W+b.x+(v[0]>>1),o=v&&ore.get(ni);if(o&&o.a>0&&stN(b)<F.cap){m.p+=dt*BAL.drill*rate*BOON.drill;on=true;while(m.p>=1&&stN(b)<F.cap){m.p--;o.a--;stAdd(b,o.t);if(o.a<=0){ore.set(ni,null);groundDirty=true;break}}}}
   if(m.k==='furnace'&&mRec(b,m)){const r=mRec(b,m),fo=mOut(b,m);if(Object.keys(r.in).every(i=>(b.st[i]||0)>=r.in[i])&&(b.st[fo]||0)<F.cap*.25){const q=flUse(b,r,dt*r.rate*rate);m.p+=q;on=q>0;if(m.p>=1){m.p=0;for(const i in r.in)stTake(b,i,r.in[i]);stAdd(b,fo,r.k)}}}
   else if(mPlates(b,m)){const lim=F.cap*.125,ok=o=>(b.st[o]||0)>0&&(b.st[o==='io'?'fe':'cu']||0)<lim,k=m.p>0&&m.ck&&ok(m.ck)?m.ck:ok('io')&&ok('co')?m.ck==='io'?'co':'io':ok('io')?'io':ok('co')?'co':null;/* both ores there: in turns. By the bigger pile, a belt that kept one topped up starved the other */if(k){m.ck=k;/* a plate that can't leave pauses that ore, so the other ore still gets smelted */m.p+=dt*BAL.smelt*rate;on=true;if(m.p>=1){m.p=0;stTake(b,k);stAdd(b,k==='io'?'fe':'cu')}}}
   if(m.k==='press'&&mRec(b,m)){const r=mRec(b,m),has=Object.keys(r.in).every(i=>(b.st[i]||0)-(rs[i]||0)>=r.in[i]);if(has)for(const i in r.in)rs[i]=(rs[i]||0)+r.in[i];if(has&&stN(b)<F.cap){m.p+=dt*r.rate*rate;on=true;if(m.p>=1){m.p=0;for(const i in r.in){stTake(b,i,r.in[i]);rs[i]-=r.in[i]}stAdd(b,mOut(b,m),r.k)}}}
   if(m.k==='drawer'){if(b.st.cu&&stN(b)<F.cap){m.p+=dt*BAL.draw*rate;on=true;if(m.p>=1){m.p=0;stTake(b,'cu');stAdd(b,'wire',BAL.drawK)}}}}
  m.on=on;if(on){b.work=true;b.fpw+=M.pow||0;b.fpol+=(M.pol||0)*(m.co?0:m.rs?.5:1)}}
 // output ports push products (anything, if the frame makes nothing)
 for(const p of F.outs){p.cd=(p.cd||0)-dt;if(p.cd>0)continue;const l=portLane(b,p),h=portH(b,p),t=laneIn(l[0],l[1],h);if(!t||t===b)continue;
  const use=F.prod.size?frameUses(b):null,cr=use&&F.work.length>1?frameCraft(b):null;for(const k of Object.keys(b.st)){if(use&&!F.prod.has(k)&&use.has(k))continue;if(cr&&cr[k]&&F.prod.has(k)&&b.st[k]<=2*cr[k])continue;/* made here and used here: enough for 2 crafts stays */if(b.fout!=='any'&&k!==b.fout)continue;IVH=FR[t.t]?-1:h;const ok=outPut(b,p,t,k,l);IVH=0;if(ok){stTake(b,k);p.cd=.25;b._ot=time;break}}}}
// ---------- aiming into a frame's slots ----------
function frameRay(){const o=eye(),f=fwd();let best=null;
 for(const b of blds){if(!FR[b.t]||b.dead)continue;const[nx,ny,nz]=fdim(b),x0=b.x*S,z0=b.y*S,mn=[x0,0,z0],mx=[x0+nx,nz,z0+ny];
  let t0=0,t1=aimR(30);const oo=[o[0],o[1]-(b.up||0)-gY(b.cx*S,b.cy*S),o[2]],ff=[f[0],f[1],f[2]];let ok=true;for(let i=0;i<3;i++){if(Math.abs(ff[i])<1e-9){if(oo[i]<mn[i]||oo[i]>mx[i]){ok=false;break}continue}let a=(mn[i]-oo[i])/ff[i],c=(mx[i]-oo[i])/ff[i];if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>t1){ok=false;break}}
  if(!ok||(best&&t0>best.t))continue;
  const occ=fOcc(b);let t=t0+1e-4,prev=null,hit=null,last=null;for(let s=0;s<40&&t<t1;s++){const p=[oo[0]+ff[0]*t-x0,oo[1]+ff[1]*t,oo[2]+ff[2]*t-z0],v=[Math.floor(p[0]),Math.floor(p[2]),Math.floor(p[1])];
   if(v[0]>=0&&v[1]>=0&&v[2]>=0&&v[0]<nx&&v[1]<ny&&v[2]<nz){if(occ.has(v.join())){hit={v,m:occ.get(v.join())};break}last=v;prev=v}
   // step to next voxel boundary
   let dt_=1e9;for(const[i,c]of[[0,p[0]],[1,p[1]],[2,p[2]]]){const fi=ff[i];if(Math.abs(fi)<1e-9)continue;const nb=fi>0?Math.floor(c)+1:Math.ceil(c)-1;dt_=Math.min(dt_,(nb-c)/fi)}t+=Math.max(dt_,1e-4)+1e-4}
  // entry point on a post or beam (frame edges) targets the whole machine, not the module behind it
  let edge=false;if(t0>1e-3){const e=[oo[0]+ff[0]*t0-x0,oo[1]+ff[1]*t0,oo[2]+ff[2]*t0-z0],dm=[nx,nz,ny];let fa=0,fd=9;for(let i=0;i<3;i++){const d=Math.min(Math.abs(e[i]),Math.abs(e[i]-dm[i]));if(d<fd){fd=d;fa=i}}
   for(let i=0;i<3;i++)if(i!==fa&&Math.abs(e[i]-2*Math.round(e[i]/2))<.2)edge=true}
  best={b,t:t0,hit,edge,anchor:hit?prev:last}}
 return best}
// ---------- Frame tool and Module tool ----------
let frShape='fr1',modK='drill',modRot=0,modAim=null;const FRS=Object.keys(FR);
function modCandidate(){const r=frameRay();if(!r||!r.anchor)return r?{b:r.b,hit:r.hit,err:'Aim at an empty slot'}:null;/* a ghost frame takes them too: planned now, welded after the frame (v3.36) */
 const ors=MOD[modK].or,o=ors[modRot%ors.length];let firstErr=null;
 for(const anchorV of o){const vx=o.map(v=>[v[0]-anchorV[0]+r.anchor[0],v[1]-anchorV[1]+r.anchor[1],v[2]-anchorV[2]+r.anchor[2]]);
  let face=-1;if(MOD[modK].rule==='port'){const fs=portFaces(r.b,vx[0]);face=fs.length?fs[modFi%fs.length]:-1}if(modK==='fan'){face=fanFace(r.b,vx)}
  const e=modFit(r.b,modK,vx,face);if(!e)return{b:r.b,vx,face,hit:r.hit};if(!firstErr)firstErr={b:r.b,vx,face,err:e}}
 return firstErr}
function modPlace(){const c=modCandidate();if(!c||!c.vx||c.err){if(c&&c.err)toast(c.err,1);return}c.b.mods.push({k:modK,vx:c.vx,face:c.face,ghost:1,paid:0,wp:0,p:0,...mkNew(modK)});frameCalc(c.b);P.kick=.5}
// what a ghost module still lacks (m.got: what the drones have brought)
const modOwed=m=>{const c=MOD[m.k].cost,o={};if(!m.paid)for(const k in c){const n=c[k]-(m.got&&m.got[k]||0);if(n>0)o[k]=n}return o};
// which ghost module the Zapper works on: the one you aim at if its parts are paid or in reach, else one already started, else any you have the parts for (v1.73: was strictly in order)
function modNext(b){const g=b.mods.filter(m=>m.ghost);if(g.length<2)return g[0]||null;
 const near=nearHQ(),ok=m=>{if(m.paid)return true;const c=modOwed(m);for(const k in c)if((pack[k]||0)+(near?inv[k]||0:0)<c[k])return false;return true};
 const r=frameRay(),a=r&&r.b===b&&r.hit&&r.hit.m.ghost?r.hit.m:null;if(a&&ok(a))return a;return g.find(m=>m.paid)||g.find(ok)||a||g[0]}
function modWeld(b,dt){const m=modNext(b);if(!m)return false;
 if(!m.paid){const miss=payParts(modOwed(m),nearHQ());if(miss){if(time>weldMsgT){weldMsgT=time+2;toast('Need '+costStr(miss)+' for '+MOD[m.k].n+(nearHQ()?'':' (refill at the HQ)'),1)}return true}m.paid=1}
 m.wp=Math.min(1,m.wp+dt/(1+Object.values(MOD[m.k].cost).reduce((a,v)=>a+v,0)*.15));if(m.wp>=1){m.ghost=0;frameCalc(b);burst(b.cx,b.cy,1,10,'built',3);toast(MOD[m.k].n+' fitted'+(mUnset(b,m)?'. It has nothing to make yet: click it and choose':''),mUnset(b,m)?1:0)}return true}
// Disassemble tool target: the module under the crosshair, or null for the whole machine (frame edges, empty slots)
function delMod(b){if(!b||!b.mods)return null;const r=frameRay();return r&&r.b===b&&r.hit&&!r.edge?r.hit.m:null}
function modGrind(b,m){{const c=m.paid||!m.ghost?MOD[m.k].cost:m.got||{};for(const k in c)partsBack(k,c[k],b)}b.mods.splice(b.mods.indexOf(m),1);frameCalc(b)}
// ---------- drawing ----------
const MC={};for(const k of MODS)MC[k]=hx(MOD[k].c);
function slotW(b,v){return[b.x*S+v[0]+.5,v[2]+.5+(b.up||0),b.y*S+v[1]+.5]} // world centre of a slot
// frames and modules are drawn by 32-textured.js (the Blender models); the old block models are gone (v1.65)
function frame3(b,T){}
function modPreview(){if(!started)return;const c=modCandidate();modAim=c;if(!c||!c.vx)return;const ok=!c.err;GH=ok?[.35,1,.5,.45]:[1,.35,.3,.45];
 // the module's own model, tinted green or red (v1.63: was plain blocks)
 const m={k:modK,vx:c.vx,face:c.face};if(typeof txMod==='function'&&txR(c.b,m)){TXG=txTint(GH,.55);txMod(c.b,m,0);TXG=0}GH=null}
// ---------- toolbar: Frame and Module tools ----------
function mkTool(lbl,onclick){const b=document.createElement('button');b.className='tb';b.innerHTML=`<canvas width="56" height="56"></canvas><div>${lbl}</div><div class="k"></div>`;b.onclick=onclick;bar.insertBefore(b,tbs.miner);return b}
const frBtn=mkTool('Frame',()=>{if(FR[tool])frShape=FRS[(FRS.indexOf(frShape)+1)%FRS.length];setTool(frShape)});
const modBtn=mkTool('Module',()=>bmToggle()); // the build menu; what you pick there is the tool
const _setTool=setTool;setTool=function(t){if(t==='module'){tool='module';actUp();for(const k in tbs)tbs[k].classList.remove('on');sel=null;$('act').textContent='FIT';$('act').classList.remove('sm')}else _setTool(t);frBtn.classList.toggle('on',!!FR[t]);modBtn.classList.toggle('on',t==='module');
 frBtn.querySelector('.k').innerHTML=FR[t]||tool===frShape?DEF[frShape].n.replace('Frame ',''):'';modBtn.querySelector('.k').innerHTML=MOD[modK].n.split(' ')[0];
 if(FR[t])$('hint').innerHTML=`${DEF[t].n} — ${costStr(DEF[t].cost)} · ${isTouch()?'<b>Change</b> has the other shapes':KL('e')+' or '+KL('4')+' takes the next shape'}. ${DEF[t].d}`;
 if(t==='module'){const M=MOD[modK];$('hint').innerHTML=`${M.n} — ${costStr(M.cost)} · ${M.d} Aim into a frame${typeof BKM!=='undefined'&&BKM[modK]?' or at a drone':''} and click to place, then weld it with the Zapper. ${isTouch()?'<b>Rotate</b>':KL('r')} turns${modTips()?` · ${isTouch()?'<b>Tip</b>':KL('h')} tips it over`:''} · ${isTouch()?'<b>Change</b>':KL('2')+' or '+KL('b')} opens the build menu · ${KL('e')} next in its family.`}};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(k==='e'&&FR[tool]){frShape=FRS[(FRS.indexOf(frShape)+1)%FRS.length];setTool(frShape)}if(k==='e'&&tool==='module')bmNext()});
const _rotate=rotate;rotate=function(){if(tool==='module'){modTurn('yaw');return}_rotate()};
const _rotBld=rotBld;rotBld=function(b){if(b&&b.mods&&b.mods.length){toast('Disassemble the modules before rotating a frame',1);return}_rotBld(b)};
// ---------- panel for frames ----------
// extra choices for the port filters: circuits, motors and so on only when this machine holds, uses or makes them, so the list stays short
const portItems=b=>[...new Set([...Object.keys(b.st),...frameUses(b),...b.fx.prod,b.fin,b.fout])].filter(k=>IT[k]&&!['io','co','coal','fe','cu','am','rod','gear','wire'].includes(k));
function framePanel(b){const F=b.fx,L=t=>`<div class="lbl">${t}</div>`;let h='';
 if(b.ghost)return L(b.mods.length?'Ghost frame: weld it with the Zapper, then its modules.':'Ghost frame: weld it with the Zapper. You can plan its modules before that: hold one and aim inside.')+(b.mods.length?L('Planned')+b.mods.map(m=>`<div>◌ ${MOD[m.k].n}${m.lift?' with lift':''}</div>`).join('')+mkRows(b):'');
 h+=`<div>Storage ${stN(b)}/${F.cap}</div>`; // power and everything that stops it: the strip on top (vmWhy)
 h+=`<div>${Object.keys(b.st).length?Object.keys(b.st).map(k=>`<span class="cst">${ic(k)}${b.st[k]}</span>`).join(''):'empty'}</div>`;
 h+=L('Modules')+b.mods.map(m=>`<div>${m.ghost?'◌ ':m.ko?'✖ ':m.on?'● ':'○ '}${MOD[m.k].n}${m.lift?' with lift':''}${m.ghost?' (weld it)':m.ko?' <span style="color:#ff6b5a">knocked out — weld to repair</span>':m.hp!==undefined&&m.hp<modMax(m)?' '+Math.round(m.hp/modMax(m)*100)+'%':''}${m.mult&&Math.abs(m.mult-1)>.004&&!m.ghost?' ×'+ +m.mult.toFixed(2):''}</div>`).join('');
 h+=mkRows(b);
 const opts=[['any','Any']].concat(['io','co','coal','fe','cu','am','rod','gear','wire',...portItems(b)].map(k=>[k,ic(k)]));
 if(F.ins.length)h+=L('Input ports accept')+seg('fin',opts,b.fin).replace('class="seg"','class="seg" style="flex-wrap:wrap"');if(F.outs.length)h+=L('Output ports send')+seg('fout',opts,b.fout).replace('class="seg"','class="seg" style="flex-wrap:wrap"');
 if(b.mods.some(m=>m.k==='gun'))h+=L('Target')+seg('pri',[['near','Nearest'],['tough','Toughest'],['fly','Flyers']],b.pri)+(b.blk?'<div style="color:#ffc24a">Enemies in range, but something blocks the shot. Mount the gun higher or clear its view.</div>':'');
 return h+L('Disassemble a module to take just that one apart; aim at the frame edges to take the whole machine apart.')}
for(const k in FR)OFFABLE[k]=1;
const prBtn=mkTool('Press',()=>setTool('press'));
const _setTool2=setTool;setTool=function(t){_setTool2(t);prBtn.classList.toggle('on',t==='press');if(t==='press')$('hint').innerHTML=`${DEF.press.n} — ${costStr(DEF.press.cost)} · ${DEF.press.d}`};
for(const t in tbs){const e=tbs[t].querySelector('.k');if(DEF[t])e.innerHTML=costStr(DEF[t].cost)}prBtn.querySelector('.k').innerHTML=costStr(DEF.press.cost);
