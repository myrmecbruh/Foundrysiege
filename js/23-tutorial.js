// ---------- tutorial: step by step from zapping ore by hand to an ammo production line (v1.50) ----------
// RULE (user): the tutorial must reflect every new change. When a module, cost, recipe, tool or control changes, update these steps and dev/tutorial-test.js.
// Shown under the HUD. Steps only advance, each one auto-skips when its result already exists. Finished or skipped is remembered in localStorage 'fs-tut'
// ('done2' = this version finished, 'skip'); an old 'done' from the first-miner tutorial shows this one again.
let TUT={on:false,i:0,seed:null,mined:0,belted:0,oreIn:{io:0,co:0},pl:{fe:0,cu:0},am:0,amIn:0,coalIn:0,armed:0,shown:-1};
const TUT_MODS=['drill','out'];
const TUT_NEED=()=>{const c={};for(const k in DEF.fr1.cost)c[k]=(c[k]||0)+DEF.fr1.cost[k];for(const m of TUT_MODS)for(const k in MOD[m].cost)c[k]=(c[k]||0)+MOD[m].cost[k];return c};
const tutOreAt=b=>{for(let j=b.y;j<b.y+b.fh;j++)for(let i=b.x;i<b.x+b.fw;i++){const o=ore.get(j*W+i);if(o)return o.t}return null};
const onOre=b=>!!tutOreAt(b);
// the ore a miner sits on, remembered so it still counts once the node runs dry
const tutOre=b=>b.tOre||(b.tOre=tutOreAt(b));
const tutLive=b=>!b.dead&&FR[b.t]&&b.mods;
const tutHas=(f,k,built)=>!!f&&f.mods.some(m=>m.k===k&&(!built||!m.ghost));
const tutFrame=()=>{const c=blds.filter(b=>tutLive(b)&&(b.preset==='miner'||!b.preset)&&!tutHas(b,'furnace')&&!tutHas(b,'arm')&&onOre(b));return c.find(b=>!b.ghost)||c[0]};
const tutBuilt=f=>!!f&&!f.ghost&&TUT_MODS.every(k=>tutHas(f,k,1));
const tutMiners=()=>blds.filter(b=>tutLive(b)&&tutHas(b,'drill')&&tutOre(b));
const tutOresMined=()=>{const s=new Set();for(const b of tutMiners())if(tutBuilt(b))s.add(tutOre(b));return s};
const tutTwoOres=()=>{const s=tutOresMined();return s.has('io')&&s.has('co')};
// the smelter: a frame with a furnace, else an empty-ish tower frame; the ammo maker: a frame with an assembler arm, else a 1×2×2 frame
const tutPick=c=>c.find(b=>!b.ghost)||c[0];
const tutSmAll=()=>blds.filter(b=>tutLive(b)&&!tutHas(b,'drill')&&!tutHas(b,'arm')&&(tutHas(b,'furnace')||b.t==='fr5'));
const tutSm=()=>tutPick(tutSmAll());
const tutSms=()=>tutSmAll().filter(b=>tutDone(b,SM_MODS));
const tutAsm=()=>tutPick(blds.filter(b=>tutLive(b)&&!tutHas(b,'drill')&&!tutHas(b,'furnace')&&(tutHas(b,'arm')||b.t==='fr4')));
const SM_MODS=['furnace','fan','in','out'],ASM_MODS=['arm','in','out'];
// the turret: any gun frame, else an empty 1×1×1 that isn't on ore
const TUR_MODS=['gun','in','armor'],tutGun=(b)=>tutHas(b,'gun');
const tutTurs=()=>{const c=blds.filter(b=>tutLive(b)&&(tutGun(b)||b.t==='fr1'&&!onOre(b)&&!b.mods.some(m=>WORK[m.k]||m.k==='relay')));return[...c.filter(tutGun),...c.filter(b=>!tutGun(b))]};
const tutTur=()=>tutPick(tutTurs());
const tutArmed=()=>tutTurs().some(b=>tutDone(b,TUR_MODS)&&((b.st.am||0)>=10||TUT.armed));
// ammo waits or runs on the lane in front of a turret's input port
const tutTurFed=()=>tutTurs().some(b=>!b.ghost&&tutGun(b)&&b.mods.some(m=>{if(m.k!=='in'||m.ghost)return false;const l=laneAt(...portLane(b,m));return!!l&&l.it==='am'}));
const tutRaid=()=>enemies.length?'<b>A raid is under way.</b>':`Raid ${waveN+1} comes in <b>${waveT<90?'about a minute':'about '+Math.round(waveT/60)+' minutes'}</b>.`;
const tutAll=(f,ks,built)=>!!f&&ks.every(k=>tutHas(f,k,built));
const tut2in=(f,built)=>!!f&&f.mods.filter(m=>m.k==='in'&&(!built||!m.ghost)).length>=2;
// is the module that makes things set to what the line needs? Nothing is picked for you since v3.35
const tutMk=(f,k,v)=>!!f&&f.mods.some(m=>m.k===k)&&f.mods.every(m=>m.k!==k||mMk(f,m)===v),tutPickTxt=(f,k,v,n)=>f&&!f.ghost&&!tutMk(f,k,v)?` <b>Then choose what it makes: ${tK('click the frame with the Zapper','tap FIRE on the frame')} and pick ${n}.</b> A new machine stands still until you do.`:'';
const tutDone=(f,ks)=>!!f&&!f.ghost&&tutAll(f,ks,1);
const tutPow=f=>!!f&&(f.npf||0)>0;
// what the first miner still needs paid: whole cost before the frame is placed, else the unpaid frame plus modules not yet fitted or paid
function tutOwed(){const f=tutFrame();if(!f)return TUT_NEED();const c={};const add=o=>{for(const k in o)c[k]=(c[k]||0)+o[k]};
 if(f.ghost&&!f.paid){const g=f.got||{};for(const k in f.cost){const n=f.cost[k]-(g[k]||0);if(n>0)c[k]=(c[k]||0)+n}}
 for(const k of TUT_MODS){const m=f.mods.find(m=>m.k===k);if(!m)add(MOD[k].cost);else if(m.ghost)add(modOwed(m))}return c}
const tutHave=(c,src)=>Object.keys(c).every(k=>(src(k))>=c[k]);
const tK=(d,t)=>isTouch()?t:d;
const tutChk=ok=>ok?'<span style="color:#7dff9a">✓</span>':'<span style="color:#8a94a3">☐</span>';
const tutChips=(f,ks)=>ks.map(k=>`<button class="tutmk" data-mk="${k}">${tutChk(tutHas(f,k))} ${MOD[k].n}</button>`).join(' ');
const tutLayBtn=w=>`<button class="tutmk" data-lay="${w}">Lay them out for me</button>`;
const oreN=t=>t==='io'?'iron':'copper';
const tutCraft=()=>' Missing parts are queued at the HQ workbench by themselves, and the drones bring them. The workbench is slow: a factory makes them faster.';
// an empty frame of another shape than the step asks for doesn't count: say so instead of waiting in silence (v2.30)
const tutWrong=t=>{const f=blds.filter(b=>tutLive(b)&&!b.mods.length&&(b.t!==t||t==='fr1'&&onOre(b))).pop();return !f?'':` <b>${f.t===t?'That frame stands on ore: this one goes on open ground.':`That is a ${DEF[f.t].n}, this needs a ${DEF[t].n}.`}</b> Take it back with Disassemble${tK(` (${KL('x')})`,'')}${f.t===t?'':', then pick the right shape under <b>Build</b>, Frames'}.`};
// a belt that can't climb to its port stalls in silence: keep saying why (v2.51)
const tutFar=L=>{const r=L.map(b=>typeof evFarAt==='function'&&evFarAt(b)).find(Boolean);return r?` <b>${evFarTxt(r)}.</b>`:''};
const tutWeldTxt=(f,ks)=>{const n=f?f.mods.filter(m=>!m.ghost).length:0,all=Math.max(ks.length,f?f.mods.length:0);return `${f&&f.ghost?'Weld the frame, then e':'E'}ach module: hold the Zapper on it until it is solid, in any order. <b>${n}/${all}</b>${tutSt(f)}`};
// what the drones are doing about a ghost
const tutSt=f=>{const s=f&&typeof cwState==='function'&&cwState(f);return s?` <i>${s}.</i>`:''};
const TUT_STEPS=[
 // 1 · by hand
 {c:'By hand',t:'mine',hl:'gun',txt:()=>`Zap ore: ${tK('pick the Zapper ('+KL('f')+') and hold fire','pick the Zapper and hold the yellow button')} on an iron or copper crystal; aim at one to read its name. 3 zaps = 1 ore, and the HQ furnace smelts it into plates. <b>${Math.min(TUT.mined,5)}/5</b>`,done:()=>TUT.mined>=5||!!tutFrame()},
 {c:'By hand',t:'craft',hl:'gun',txt:()=>{const c=TUT_NEED();return `Craft parts for a miner: walk into the Anvil, the pod the Hammer set down and your HQ from now on, ${tK('click its workbench with the Zapper','tap FIRE on its workbench')}, then press <b>Queue miner parts</b>. The bench's screens show what it is making and what comes next. The amber mark on the compass, top of the screen, points to the HQ. Need ${Object.keys(c).map(k=>ic(k)+Math.min((inv[k]||0)+(pack[k]||0),c[k])+'/'+c[k]).join(' ')}`},done:()=>!!tutFrame()||tutHave(TUT_NEED(),k=>(inv[k]||0)+(pack[k]||0))},
 {c:'By hand',t:'rover',hl:'gun',txt:()=>`Meet your drones, waiting beside the HQ: two sturdy <b>Dwarves</b> and two <b>Imps</b>, small, fast and fragile. ${tK('Click one with the Zapper','Tap FIRE on one')}. They carry the parts of everything you place from the HQ, one item per claw, so you never haul them yourself: your backpack holds just ${PACK_STACKS} single items (${tK(KL('tab')+' or ','')}<b>Backpack</b>). They work on their own. In the panel you can also send one somewhere, have it follow you, or give it a route. In power range each draws 1 MW and stays charged; outside, its charge lasts about 3 minutes. Damaged ones mend in power range between raids.`,done:()=>CW_OFF||CW.met>0||tutBuilt(tutFrame())},
 // 2 · first miner
 {c:'First miner',t:'frame',hl:'frame',txt:()=>`Place a frame: open <b>Build</b>${tK(` (${KL('b')}, or ${KL('4')} takes a frame at once)`,'')}, Frames, take the <b>1×1×1</b>${tK('',' with <b>Place</b>')} and put it over an ore node, ideally ${ic('io')} iron. It goes down as a see-through ghost, standing on legs over the ore, and your drones set off with its parts.`,done:()=>!!tutFrame()},
 {c:'First miner',t:'weldf',hl:'gun',txt:()=>`A drone brings the frame kit. Then weld the frame: hold the Zapper on the ghost, up above the ore, until it turns solid.${tutSt(tutFrame())}`,done:()=>{const f=tutFrame();return f&&!f.ghost}},
 {c:'First miner',t:'fit',hl:'module',txt:()=>{const f=tutFrame();return `Fit modules: pick one here${tK(`, or in the Build menu (${KL('b')}: a family, then the piece)`,', or under <b>Build</b>: tap a piece to read about it, then <b>Place</b>')}, aim into the frame and ${tK('click','tap the yellow button')}. ${tutChips(f,TUT_MODS)} The drill goes on the bottom, all of it directly over the ore, and reaches down to it; ${tK(KL('r'),'<b>Rotate</b>')} turns a port to face where its belt will go. Ghosts wear the colour of what they are: orange makes things, yellow makes and carries power, green moves items, dark red defends.`},done:()=>tutAll(tutFrame(),TUT_MODS)},
 {c:'First miner',t:'weldm',hl:'gun',txt:()=>'The drones bring the parts, you weld. '+tutWeldTxt(tutFrame(),TUT_MODS),done:()=>tutBuilt(tutFrame())},
 {c:'First miner',t:'power',hl:null,txt:()=>`Power comes by cable, by itself: from the HQ to every frame within 34 m that needs some, onto its closest upper corner. Further out, build a <b>Power relay</b> (12 m reach, on top of a frame) and chain more: each frame hangs on the nearest one. While you hold a frame, blueprint or module, yellow tiles on the ground have power and red ones have none; a blinking red lamp or an open plug means no power. <b>Frames that touch do not share power</b>: each gets its own cable. The <b>Power</b> view (${tK(KL('v')+' or ','')}<b>View</b>, top right) colours every machine by its power; look at one there to read why it is not working, or open its panel: the problem stands on top. The screen on top lights up with what it digs.`,done:()=>tutPow(tutFrame())},
 {c:'First miner',t:'belt',hl:'belt',txt:()=>`Belt (${tK(KL('1'),'<b>Belts</b>, then <b>Conveyor</b>')}) from in front of the yellow output port to one of the HQ's six lit intakes (blue arrows climb into them while you hold the Conveyor; yellow arrows slide out of outputs). ${tK('Click','Tap BUILD on')} the miner, then ${tK('click','tap BUILD on')} the intake: the belt finds its way and shows it before you lay it. ${tK('Click','Tap')} open ground on the way to set a corner yourself, or ${tK('hold and drag','hold the button and drag')} to lay a straight line by hand. Belts go down as ghosts too: the drones build them by themselves, one iron plate for two belts. The big arrow shows which way the belt will run. The port sits up high: the belt ramps down from it by itself, 1 m per metre. The <b>Belts</b> view (${tK(KL('v')+' again','under <b>View</b>')}) shows where items move or stand still.`,done:()=>TUT.belted>0||tutTwoOres()},
 // 3 · second ore, also into the HQ for now: the HQ needs both plates to craft everything that follows
 {c:'Second ore',t:'bp',hl:null,txt:()=>`Ammo needs ${ic('fe')} iron and ${ic('cu')} copper. Save your miner: ${tK('click it with the Zapper','tap FIRE on it')} and press <b>Blueprint</b> at the bottom of its panel. It is named after what it does; type over the name to change it.`,done:()=>(typeof BPS!=='undefined'&&BPS.length>0)||tutTwoOres()},
 {c:'Second ore',t:'miner2',hl:'bp',txt:()=>{const s=tutOresMined(),need=s.has('io')?'co':'io';return `Pick <b>Blueprints</b>${tK(` (${KL('3')})`,'')} and place a copy over a ${ic(need)} ${oreN(need)} ore node (${tK('<b>'+KL('m')+'</b> opens the map','tap the minimap for the map')}: it shows the ore you have uncovered so far, and the fog lifts as you walk; the <b>Ore</b> view, ${tK(KL('v'),'under <b>View</b>')}, marks the deposits round you), then weld the frame and its modules. Deposits run out in time: <b>Alerts</b>, ${tK('under','beside')} the minimap, warns you at 30 and at 5 minutes left (${tK('click','tap')} it to open).${tutCraft()}`},done:tutTwoOres},
 {c:'Second ore',t:'belt2',hl:'belt',txt:()=>`Belt it to an HQ intake too. For now both ores feed the HQ, which smelts them into the plates you craft with.`,done:()=>(TUT.oreIn.io>0&&TUT.oreIn.co>0)||TUT.pl.fe+TUT.pl.cu>0},
 {c:'Second ore',t:'imp',hl:'gun',txt:()=>`More claws, faster building: at the HQ workbench, press <b>Imp</b>. It takes 3 ${ic('fe')} iron and 3 ${ic('cu')} copper plates, and the finished Imp drives off to work by itself. Imps are the only drones the Anvil can build. Any hit breaks one, but it is quick to replace.`,done:()=>CW_OFF||CW.L.filter(d=>d.k==='imp').length>2||tutAll(tutTur(),TUR_MODS)},
 // 4 · a turret before the first raid (10:00). It is loaded by hand here; the ammo line feeds it later
 {c:'Defence',t:'tuf',hl:'frame',txt:()=>`${tutRaid()} It walks up from the blinking red mark on the compass and the minimap, and early raids are small: a warning of what is to come. If the HQ falls, the game is over and the save is gone. Its roof guns reach 28 m, so anything further out needs a turret. Place a <b>1×1×1 Frame</b> on open ground on that side of your base, on yellow power tiles, and weld it.${tutCraft()}${tutWrong('fr1')}`,done:()=>{const f=tutTur();return f&&!f.ghost}},
 {c:'Defence',t:'tufit',hl:'module',txt:()=>{const f=tutTur();return `${tutRaid()} Make it a turret: ${tutChips(f,TUR_MODS)} or ${tutLayBtn('turret')}. The gun goes on top, reaches 30 m and takes a moment to swing round; walls, machines and rock block its shots. It stays tucked into the frame and rises when enemies come near.`},done:()=>tutAll(tutTur(),TUR_MODS)},
 {c:'Defence',t:'tuweld',hl:'gun',txt:()=>tutRaid()+' '+tutWeldTxt(tutTur(),TUR_MODS)+tutCraft(),done:()=>tutDone(tutTur(),TUR_MODS)},
 {c:'Defence',t:'tuload',hl:'gun',txt:()=>{const f=tutTur();return `${tutRaid()} Load it: take ${ic('am')} ammo at the HQ (<b>Stock</b>, then ${tK('click','tap')} the ammo), then hold the Zapper on the turret. Or give a drone a <b>Route</b> from the HQ to the turret. <b>${Math.min(f?f.st.am||0:0,10)}/10</b>`+(tutPow(f)?'':' <b>It has no power yet.</b>')},done:()=>tutArmed()&&(TUT.armed=1)},
 // 5 · smelters, one per ore, so each plate gets its own belt to the assembler
 {c:'Smelter',t:'smf',hl:'frame',txt:()=>`A smelter turns ore into plates. Open <b>Build</b>, Frames, and take the <b>1×1×2</b>, a tower${tK(` (or ${KL('4')} until you hold it)`,'')}. Place it on open ground between your miners, inside the yellow power range markers, and weld it. You can plan its modules inside the ghost first.${tutCraft()}${tutWrong('fr5')}`,done:()=>{const f=tutSm();return f&&!f.ghost}},
 {c:'Smelter',t:'smfit',hl:'module',txt:()=>{const f=tutSm();return `Fit the smelter: ${tutChips(f,SM_MODS)} or ${tutLayBtn('smelter')}. The fan must touch the furnace: without it the furnace overheats, slows down and in the end burns out.`},done:()=>tutAll(tutSm(),SM_MODS)},
 {c:'Smelter',t:'smweld',hl:'gun',txt:()=>tutWeldTxt(tutSm(),SM_MODS)+tutCraft()+tutPickTxt(tutSm(),'furnace','plate','Plates')+(tutPow(tutSm())||tutSm()&&tutSm().ghost?'':' Keep it within 34 m of the HQ for power.'),done:()=>tutDone(tutSm(),SM_MODS)&&tutMk(tutSm(),'furnace','plate')},
 {c:'Smelter',t:'sm2',hl:'bp',txt:()=>`One smelter per ore keeps iron and copper on separate belts. Save this smelter as a blueprint (${tK('click it','tap FIRE on it')}, <b>Blueprint</b>) and place a copy beside it, facing the same way. Weld it. <b>${Math.min(tutSms().length,2)}/2</b>${tutCraft()}`,done:()=>tutSms().length>=2},
 // 6 · assembler
 {c:'Assembler',t:'asf',hl:'frame',txt:()=>`An assembler turns 1 iron + 1 copper plate into 8 ${ic('am')} ammo. Open <b>Build</b>, Frames, take the <b>1×2×2</b>, place it in front of the smelters' yellow outputs and weld it.${tutCraft()}${tutWrong('fr4')}`,done:()=>{const f=tutAsm();return f&&!f.ghost}},
 {c:'Assembler',t:'asfit',hl:'module',txt:()=>{const f=tutAsm();return `Fit the assembler: ${tutChips(f,ASM_MODS)} or ${tutLayBtn('asm')}. Two input ports, one per plate. The arm needs the 2 slots beside its column clear to swing.`},done:()=>tutAll(tutAsm(),ASM_MODS)&&tut2in(tutAsm())},
 {c:'Assembler',t:'asweld',hl:'gun',txt:()=>tutWeldTxt(tutAsm(),ASM_MODS)+' The arm takes a circuit and 2 motors.'+tutPickTxt(tutAsm(),'arm',0,'Ammo')+tutCraft(),done:()=>tutDone(tutAsm(),ASM_MODS)&&tutMk(tutAsm(),'arm',0)&&tut2in(tutAsm(),1)},
 // 7 · the line
 {c:'Ammo line',t:'smfeed',hl:'belt',txt:()=>`Now switch the ore over: take up the miners' belts to the HQ (${tK('Disassemble, '+KL('x'),'Disassemble')}), then belt the iron miner into one smelter and the copper miner into the other. Belts may cross: pick the start and the end, and where the line meets another belt the drones build a junction. Or go over: ${tK(KL('e')+' or the <b>Height</b> button','<b>Belts</b>, then <b>Height</b>,')} while you hold the Conveyor sets how high it runs. A smelter's input sits 2 m up, and the belt climbs there by itself: leave 2 m of straight belt between it and the last junction.${tutFar(tutSmAll())} Plates made: ${ic('fe')}${TUT.pl.fe?'✓':'☐'} ${ic('cu')}${TUT.pl.cu?'✓':'☐'}`+(tutSms().some(b=>FURN[b.fu])?' <b>A furnace is not set to Plates: click it and pick Plates.</b>':''),done:()=>TUT.pl.fe>0&&TUT.pl.cu>0},
 {c:'Ammo line',t:'asfeed',hl:'belt',txt:()=>{const f=tutAsm();return `Belt each smelter's yellow output into its own blue input on the assembler. Look at a machine to see its progress bar. First ammo: ${ic('am')} <b>${Math.min(TUT.am,8)}/8</b>`+(f&&!tutMk(f,'arm',0)?' <b>It is not set to Ammo: click it and pick Ammo.</b>':'')+(tutPow(f)?'':' <b>It has no power yet.</b>')},done:()=>TUT.am>=8},
 {c:'Ammo line',t:'ammo',hl:'belt',txt:()=>`Belt the ammo from the assembler's yellow output to an HQ intake. The HQ's roof guns fire it, and you can take some along for turrets. ${ic('am')} delivered <b>${Math.min(TUT.amIn,8)}/8</b>`,done:()=>TUT.amIn>=8},
 // 8 · what comes after
 {c:'Hold the line',t:'tufeed',hl:'split',txt:()=>`${tutRaid()} Feed your turret: aim a <b>Router</b> (${tK(KL('6')+', ','')}in the <b>Belts</b> row) at the ammo belt, let the drones build it, and belt from the router to the turret's blue input.`,done:tutTurFed},
 {c:'Hold the line',t:'coal',hl:'bp',txt:()=>`More power: the HQ gives 30 MW, and an ammo line with a turret wants about <b>40 MW</b>, and every drone 1 MW more. Put a miner on ${ic('coal')} coal and belt it to an HQ intake: burning it adds 75 MW. Out of power range? Chain relays to it. Out of room? <b>Structures</b>${tK(` (${KL('0')})`,'')}, in the Build menu, are floors, walls, ramps and roofs: machines and belts stand on any floor.`,done:()=>TUT.coalIn>0||blds.some(b=>tutLive(b)&&b.fsup>0)},
 {c:'Next goal',t:'goal',hl:'module',txt:()=>`Tier 2 opens when belts bring the HQ ${Object.entries(TIERS[1]).map(([k,v])=>v+' '+ic(k)+' '+IT[k].n.toLowerCase()+'s').join(', ')}. <b>Only parts that arrive by belt count</b>, not what you craft at the workbench. Start with rods: a <b>1×2×1 Frame</b> with a Press and two ports turns iron plates into them. More <b>Dwarves</b> come out of an assembler set to Dwarf (a circuit and 5 iron plates each), up to ${CW.max} drones in all. Tier 2 also brings the <b>Conveyor lift</b>, which takes a belt straight up to a high port where a ramp has no room. The Anvil's ports work both ways: in the HQ panel under <b>Ports</b> you can turn one round, and a belt takes an item out, such as raw ore for your smelters. Drones carry modules too: aim the <b>Build</b> menu's Small Battery, beacon, Mender or gun mount at one, and build it there just as in a frame. A <b>Welder</b> on a drone (research package Fast hands) welds your ghosts and repairs your machines without you. Much else comes from <b>research</b>: build a <b>Lab</b> (Research in the build menu, in a 1×2×2 frame), carry an artifact from a ruin to it, click it to pick a package, and belt in the parts it asks for. The first supply pod, from 450 m out, holds a ${ic('armap')} Survey glass, and every crashed ship and outpost one artifact. Each new tier also gives you one package without an artifact.${ohOK()?` Your equipment also lets you build from above: ${tK('<b>'+KL('q')+'</b>','<b>View</b>, then <b>Overhead</b>,')} lifts the view, and the drones bring the parts while you plan.`:''} Rods delivered <b>${Math.min(deliv.rod||0,10)}/10</b>`,done:()=>tier>1||['rod','gear','motor'].some(k=>(deliv[k]||0)>=10)},
];
const tutBtns=()=>Object.assign({},tbs,{frame:modBtn,module:modBtn,bp:typeof bpBtn!=='undefined'?bpBtn:null});
const tutClear=()=>{const B=tutBtns();for(const k in B)if(B[k])B[k].classList.remove('tut')};
const tutOff=s=>s==='skip'||s==='done2';
function tutInit(){TUT={on:false,i:0,seed:hq,mined:0,belted:0,oreIn:{io:0,co:0},pl:{fe:0,cu:0},am:0,amIn:0,coalIn:0,armed:0,shown:-1};let s=null;try{s=localStorage.getItem('fs-tut')}catch(e){}TUT.on=!tutOff(s);tutClear()}
function tutEnd(how){TUT.on=false;try{localStorage.setItem('fs-tut',how==='done'?'done2':how)}catch(e){}tutClear();
 if(how==='done')toast('Tutorial done. The next goal is on top of the screen; far out waits the enemy core. Ready for a bigger fight? '+(isTouch()?'Tap Threat under the minimap, then Taunt':KL('n')+' calls the next raid at once')+'. When a raid stays away, a fabricator is saving for a giant: watch the Threat bar swell. From 450 m out lie supply pods: the first one you search holds a Survey glass. Carry it to a <b>Lab</b> and research Field survey: it teaches you to make the Spotter at the HQ workbench, a camera drone that opens an overhead view for building. Every ship and outpost holds another artifact, for packages of machines, equipment and upgrades. Far out in the regions, 800 m and more, lie crashed ships and outposts of your own kind: hold the Zapper on their blinking lamp to search them. The ships hold the parts your own dropship needs: the Hammer lies to the '+(typeof hamWind==='function'?hamWind():'')+', where its smoke stands, and once repaired it can take you away. Fabricators stand all over out there, each on its own land, ringed in magenta: anything of yours on it gets attacked. The ones nearest to what you build send the raids, so guard your outposts. Destroying one is for good, but raises Threat')}
// counters: hand-mined ore, belt deliveries into the HQ, plates the smelter makes, ammo the arm makes
const _tutFire=fire;fire=function(){const n=()=>(inv.io||0)+(inv.co||0),h=n();_tutFire.apply(this,arguments);if(n()>h)TUT.mined++};
const _tutAccept=accept;accept=function(t,item,sx,sy){const r=_tutAccept(t,item,sx,sy);if(r&&t===hq){const s=laneAt(sx,sy);if(s&&BELTY[s.t]&&s.t!=='pipe'){/* a junction or router may be the last piece before the HQ */TUT.belted++;if(item==='am')TUT.amIn++;if(item==='coal')TUT.coalIn++;if(item in TUT.oreIn)TUT.oreIn[item]++}}return r};
let tutIn=false;const _tutFA=frameAccept;frameAccept=function(){tutIn=true;try{return _tutFA.apply(this,arguments)}finally{tutIn=false}};
const _tutSt=stAdd;stAdd=function(b,k,n){const r=_tutSt(b,k,n);if(r&&!tutIn&&TUT.on&&b.mods){if((k==='fe'||k==='cu')&&tutHas(b,'furnace',1))TUT.pl[k]+=n||1;if(k==='am'&&tutHas(b,'arm',1))TUT.am+=n||1}return r};
// "Lay them out for me": ghosts the missing modules where the preset puts them (the drones bring the parts, the player welds each one)
function tutLay(w){const f=w==='smelter'?tutSm():w==='turret'?tutTur():tutAsm(),P_=PRESET[w];if(!f){toast('Place the frame first',1);return}if(f.t!==P_.fr){toast('That only works on a '+DEF[P_.fr].n+'; fit the modules by hand',1);return}
 const left={};for(const m of f.mods)left[m.k]=(left[m.k]||0)+1;let n=0,blocked=0;
 for(const[k,cv,cd]of P_.m){if(left[k]>0){left[k]--;continue}const vx=cv.map(c=>canon(f,c[0],c[1],c[2])),face=MOD[k].rule==='port'?cdir(f,cd||'front'):k==='fan'?fanFace(f,vx):-1;
  if(modFit(f,k,vx,face)){blocked++;continue}f.mods.push({k,vx,face,ghost:1,paid:0,wp:0,p:0,...mkNew(k)});frameCalc(f);n++}
 toast(n?'Laid out '+n+' module'+(n>1?'s':'')+' as ghosts: weld each one'+(blocked?' ('+blocked+' blocked by what is there)':''):blocked?'Something is in the way: remove it, or fit them by hand':'All there',1)}
// workbench helper: queue everything a cost still needs, ingredients first (from HQ stock + backpack)
function queueFor(c){const st={};for(const k in inv)st[k]=inv[k];for(const k in pack)st[k]=(st[k]||0)+pack[k];for(const k of wbQ)st[k]=(st[k]||0)+((WB[k]&&WB[k].k)||1);
 const q=[],short={};const need=(k,n,d)=>{const u=Math.min(st[k]||0,n);st[k]=(st[k]||0)-u;n-=u;if(n<=0)return;const r=WB[k];if(!r||d>6){short[k]=(short[k]||0)+n;return}
  const per=r.k||1,b=Math.ceil(n/per);for(let i=0;i<b;i++){for(const j in r.in)need(j,r.in[j],d+1);q.push(k);st[k]=(st[k]||0)+per}st[k]-=n};
 for(const k in c)need(k,c[k],0);wbQ.push(...q);
 toast(q.length?'Queued '+Math.min(q.length,room)+' crafts'+(Object.keys(short).length?' — short of '+costStr(short)+', zap more ore':''):Object.keys(short).length?'Short of '+costStr(short)+' — zap more ore':'You already have them',1)}
const _tutHqPanel=hqPanel;hqPanel=function(){let h=_tutHqPanel();if(TUT.on&&TUT.i<=2)h=`<div class="row"><button data-a="tutq" class="tutb">Queue miner parts</button></div>`+h;return h};
const _tutHqAction=hqAction;hqAction=function(a,k){if(a==='tutq'){queueFor(tutOwed());lastInfo='';return}
 if(a==='tkg'){// include unbuilt modules, not just ghost frames
  const need={};for(const b of blds){if(b.dead)continue;if(b.ghost&&!b.paid)for(const i in b.cost)need[i]=(need[i]||0)+b.cost[i]-((b.got&&b.got[i])||0);if(b.mods)for(const m of b.mods)if(m.ghost&&!m.paid){const c=modOwed(m);for(const i in c)need[i]=(need[i]||0)+c[i]}}
  let got=0;for(const i in need){const n=Math.max(0,Math.min(need[i]-(pack[i]||0),inv[i]||0)),m=packAdd(i,n);inv[i]-=m;got+=m}toast(got?'Took '+got+' parts for your ghosts':'Nothing to take');lastInfo='';return}
 return _tutHqAction(a,k)};
const tutEl=(()=>{const e=document.createElement('div');e.id='tut';$('goal').after(e);return e})();
tutEl.addEventListener('click',e=>{const bt=e.target.closest('button[data-mk],button[data-lay]');if(!bt)return;e.stopPropagation();if(bt.dataset.lay){tutLay(bt.dataset.lay);TUT.html='';return}modK=bt.dataset.mk;modRot=0;setTool('module')});
$('info').addEventListener('click',e=>{const bt=e.target.closest('button');if(bt&&(bt.dataset.a==='tutq')){hqAction(bt.dataset.a);lastInfo='';renderInfo()}});
const _tutHud=hud;hud=function(){_tutHud();if(TUT.seed!==hq)tutInit();
 if(TUT.on){while(TUT.i<TUT_STEPS.length&&TUT_STEPS[TUT.i].done())TUT.i++;if(TUT.i>=TUT_STEPS.length)tutEnd('done')}
 $('goal').style.display=TUT.on?'none':'';tutEl.style.display=TUT.on?'':'none';if(!TUT.on){TUT.html='';return}
 const s=TUT_STEPS[TUT.i];if(TUT.shown!==TUT.i){TUT.shown=TUT.i;const B=tutBtns();for(const k in B)if(B[k])B[k].classList.remove('tut');if(s.hl&&B[s.hl])B[s.hl].classList.add('tut')}
 const html=`<span class="tutg"><b>Tutorial ${TUT.i+1}/${TUT_STEPS.length} · ${s.c}</b> · ${s.txt()} <button id="tutX" title="Skip tutorial">Skip</button></span>`;
 if(html!==TUT.html){TUT.html=html;tutEl.innerHTML=html;$('tutX').onclick=e=>{e.stopPropagation();tutEnd('skip')}}};
// start card: "Show tutorial" toggle (re-enables after finishing or skipping)
(function(){const go=$('go');if(!go)return;const l=document.createElement('label');l.className='tutopt';let s=null;try{s=localStorage.getItem('fs-tut')}catch(e){}
 l.innerHTML=`<input type="checkbox" id="tutOn"${tutOff(s)?'':' checked'}> Show tutorial`;go.parentNode.insertBefore(l,go);
 $('tutOn').onchange=e=>{try{if(e.target.checked)localStorage.removeItem('fs-tut');else localStorage.setItem('fs-tut','skip')}catch(_){}TUT.seed=null}})();
