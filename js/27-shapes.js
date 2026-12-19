// ---------- module shapes from the shape editor (v1.16) + presets rebuilt for them ----------
// Coordinates are canonical: x across the frame (0-1), y along it, z up. Shapes keep their slot costs and stats.
(function(){
 const box=(x0,x1,y0,y1,z0,z1)=>{const o=[];for(let z=z0;z<=z1;z++)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)o.push([x,y,z]);return o};
 Object.assign(MOD.arc,{v:box(0,1,0,2,0,0).concat([[1,0,1],[0,2,1]]),d:'Top of the frame: a slab with two posts, chain lightning arcs across the gap between them (keep it clear). 30 damage to up to 5 drones, 16 m, every 1.2 s.'});
 Object.assign(MOD.arm,{v:box(0,1,0,1,0,1).concat([[0,0,2],[0,1,2]]),d:'Builds parts, ammo and circuits (click it to pick the recipe). A base block with the arm column on one side; the 2 slots beside the column must stay clear for it to swing.'});
 Object.assign(MOD.beacon,{rule:'outer',d:'Any outer face. Light at night and a marker on the minimap.'});
 Object.assign(MOD.dish,{v:box(0,1,1,1,0,1).concat(box(0,1,0,2,2,3)),d:'A pedestal with a big dish head; its top must be the frame\'s top layer. Sends circuits from storage, 120/min: 500 sent wins.'});
 Object.assign(MOD.drawer,{v:[[0,0,0],[1,0,0],[0,0,1]],d:'A small lathe: copper plates to wire, 30 wire/min.'});
 Object.assign(MOD.filter,{v:box(0,1,0,2,0,1),rule:'outer',d:'An air handler on an outer face. Pulls 8 smog/s out of the air (half without a fan touching it).'});
 Object.assign(MOD.furnace,{v:box(0,1,0,1,0,0).concat([[0,0,1],[1,0,1],[0,1,1],[1,0,2]]),d:'Stepped furnace with a chimney. Ore to plates, 15/min. Half speed unless a fan touches it.'});
 Object.assign(MOD.gencore,{v:box(0,1,0,1,0,0).concat([[0,0,1],[0,1,1]]),d:'Engine block with a raised head. Burns 15 coal/min for 40 MW (half without a fan). Needs a power hookup to export.'});
 Object.assign(MOD.power,{rule:'outer',d:'Any outer face. Connects the frame to the power grid; every powered module needs one.'});
 Object.assign(MOD.repair,{v:[[0,0,0],[0,0,1],[0,0,2]],d:'A docking mast for a repair drone: heals the frame and its modules 5 HP/s, using 1 iron plate per 25 HP from storage.'});
 Object.assign(MOD.sw,{rule:'outer',d:'Any outer face. Runs the frame only when its rule is true (click it to set it).'});
 // one model for both ports: same housing, opposite markings and belt direction
 MC.in=MC.out=hx('#8a929c');
 // orientations: 24 turns, but tall machines stay upright (chimney, dish, arm column and arc posts point up)
 const rx=v=>[v[0],-v[2],v[1]],ry=v=>[v[2],v[1],-v[0]],rz=v=>[-v[1],v[0],v[2]],norm=vs=>{const m=[0,1,2].map(i=>Math.min(...vs.map(v=>v[i])));return vs.map(v=>v.map((x,i)=>x-m[i])).sort((a,b)=>a[2]-b[2]||a[1]-b[1]||a[0]-b[0])};
 const UP={arm:1,arc:1,dish:1,furnace:1},seqs=[[]];for(let i=0;i<6;i++){const n=seqs.length;for(let j=0;j<n;j++)for(const f of[rx,ry,rz])seqs.push(seqs[j].concat([f]))}
 for(const k of MODS){const out=[],keys=new Set(),base=norm(MOD[k].v),bz=Math.max(...base.map(v=>v[2])),bc=base.filter(v=>v[2]===0).length;
  for(const s of seqs){const vs=norm(MOD[k].v.map(v=>s.reduce((a,f)=>f(a),v))),key=JSON.stringify(vs);if(keys.has(key))continue;
   if(UP[k]&&(Math.max(...vs.map(v=>v[2]))!==bz||vs.filter(v=>v[2]===0).length!==bc))continue;keys.add(key);out.push(vs)}
  MOD[k].or=out}
 window.MODNORM=norm;window.MODROT={rx,rz};
})();
// R turns a module about the vertical axis (and cycles a port's facing); M tips it over
let modFi=0;
function modTurn(how){const ors=MOD[modK].or,cur=ors[modRot%ors.length],key=v=>JSON.stringify(MODNORM(v));
 if(how==='yaw'&&MOD[modK].rule==='port'){modFi++;setTool('module');return}
 const f=how==='yaw'?MODROT.rz:MODROT.rx;let s=cur;for(let i=0;i<4;i++){s=s.map(f);const j=ors.findIndex(o=>key(o)===key(s));if(j>=0&&(j!==modRot%ors.length||i===3)){if(j===modRot%ors.length&&how==='tip'){toast(MOD[modK].n+' stays upright',1);return}modRot=j;setTool('module');return}}
 if(how==='tip')toast(MOD[modK].n+' stays upright',1)}
const _shFlip=flip;flip=function(){if(tool==='module'){modTurn('tip');return}_shFlip()};
// presets rebuilt around the new shapes
{const box=(x0,x1,y0,y1,z0,z1)=>{const o=[];for(let z=z0;z<=z1;z++)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)o.push([x,y,z]);return o},sh=(k,dx,dy,dz)=>MOD[k].v.map(v=>[v[0]+dx,v[1]+dy,v[2]+dz]);
 PRESET.miner.m=[['drill',box(0,1,0,1,0,0)],['power',[[0,0,1]]],['out',[[1,1,1]],'front']];
 PRESET.turret.m=[['in',[[0,0,0]],'back'],['power',[[1,0,0]]],['armor',[[0,1,0],[1,1,0]]],['gun',box(0,1,0,1,1,1)]];
 PRESET.smelter={fr:'fr5',m:[['furnace',sh('furnace',0,0,0)],['out',[[1,1,1]],'front'],['in',[[0,0,2]],'back'],['fan',[[0,1,2],[1,1,2],[0,1,3],[1,1,3]]],['power',[[0,0,3]]]]};
 PRESET.gen={fr:'fr3',m:[['in',[[0,0,0]],'back'],['power',[[1,0,0]]],['gencore',sh('gencore',0,1,0)],['fan',[[1,3,0],[1,4,0],[1,3,1],[1,4,1]]]]};
 PRESET.press={fr:'fr2',m:[['in',[[0,0,0]],'back'],['power',[[1,0,0]]],['press',[[0,1,0],[0,2,0],[0,3,0],[1,2,0]]],['drawer',[[0,2,1],[0,3,1],[1,2,1]]],['out',[[1,3,0]],'front']]};
 PRESET.asm={fr:'fr4',m:[['in',[[0,0,0]],'back'],['in',[[1,0,0]],'back'],['power',[[0,0,1]]],['arm',sh('arm',0,1,0)],['out',[[1,3,0]],'front']]};
 PRESET.tesla={fr:'fr2',m:[['power',[[0,0,0]]],['sw',[[1,0,0]]],['armor',[[0,0,1],[1,0,1]]],['arc',sh('arc',0,1,0)]]};
 PRESET.scrub={fr:'fr3',m:[['filter',sh('filter',0,0,0)],['power',[[0,3,0]]],['fan',[[1,3,0],[1,4,0],[1,3,1],[1,4,1]]]]};
 PRESET.uplink={fr:'fr4',m:[['in',[[0,0,0]],'back'],['power',[[1,0,0]]],['armor',[[0,0,1],[1,0,1]]],['store',box(0,1,2,3,0,0)],['store',box(0,1,2,3,1,1)],['store',[[0,3,2],[1,3,2],[0,3,3],[1,3,3]]],['dish',sh('dish',0,0,0)]]};
 PRESET.pole.m=[['armor',[[0,0,0],[1,0,0]]],['relay',[[0,0,1]]]];
 for(const t in PRESET){const p=PRESET[t];if(p.bp)continue;FP[t]=FP[p.fr];BH[t]=BH[p.fr];const c=Object.assign({},DEF[p.fr].cost);for(const[k]of p.m)for(const i in MOD[k].cost)c[i]=(c[i]||0)+MOD[k].cost[i];DEF[t].cost=c;
  DEF[t].d=`Preset: ${DEF[p.fr].n} frame with `+p.m.map(m=>MOD[m[0]].n.toLowerCase()).join(', ')+'. Place it, then weld the frame and each module with the Zapper.'}
 for(const t in tbs){const e=tbs[t].querySelector('.k');if(e&&DEF[t])e.innerHTML=costStr(DEF[t].cost)}if(typeof prBtn!=='undefined')prBtn.querySelector('.k').innerHTML=costStr(DEF.press.cost)}
// ports: one roll-up door housing for both; input = blue markings, belt running in; output = yellow markings, belt running out
function portModel(b,m,T){const w=slotW(b,m.vx[0]),f=m.face,dx=DX[f],dz=DY[f],out=m.k==='out',mk=out?C.yel:C.inport,yaw=-(out?f:(f+2)%4)*PI/2,on=!m.ghost&&!m.ko;
 const B=(a,h,o,dep,hh,wid,col,e)=>{const x=w[0]+dx*a-dz*o,z=w[2]+dz*a+dx*o;if(dx)put('boxc',x,w[1]+h,z,0,0,0,dep,hh,wid,col,e||0);else put('boxc',x,w[1]+h,z,0,0,0,wid,hh,dep,col,e||0)};
 B(.47,0,-.41,.1,.9,.1,C.dark);B(.47,0,.41,.1,.9,.1,C.dark);B(.47,.41,0,.1,.1,.92,C.dark); // door frame
 B(.5,.33,0,.04,.08,.8,mk,.6);                                                                // marking stripe on the lintel
 B(.45,.17,0,.04,.34,.74,C.steel);                                                            // roll-up door, half open
 for(const s of[-.42,.42])B(.52,-.2,s,.04,.36,.06,mk,.4);                                    // hazard posts each side
 B(.72,-.4,0,.5,.06,.62,C.beltD);                                                            // belt tongue
 const ph=on?(T*(out?1:-1)*.8)%1:0;for(let i=0;i<2;i++){const t=((i*.5+ph)%1+1)%1,a=.5+t*.45;put('chev',w[0]+dx*a,w[1]-.36,w[2]+dz*a,yaw,0,0,.42,.03,.42,mk,.7)}
 if(m.vx[0][2]>0)put('box',w[0]+dx*.8,0,w[2]+dz*.8,0,0,0,.32,w[1]-.42,.32,C.dark)}            // chute / lift down to the belt
// buttons call the current rotate/flip (they were bound to the first versions, so the Rotate button could not turn modules)
rotB.onclick=()=>rotate();flipB.onclick=()=>flip();
