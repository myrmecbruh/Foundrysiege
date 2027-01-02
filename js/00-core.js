// W, H: the stride of tile numbers, not the size of the map: the world has no edge (01-chunks.js). HW, HH: the starting area
const W=1<<20,H=W,HW=144,HH=96,TS=12,S=2,DX=[1,0,-1,0],DY=[0,1,0,-1],N8x=[1,0,-1,0,1,-1,-1,1],N8y=[0,1,0,-1,1,1,-1,-1],PI=Math.PI;
let BS=2; // belt speed, metres a second
// numbers the game uses in several places. All of them can be changed in the user's sheet balance/game_stats.csv (99-stats-sheet.js), so write BAL.x and never the number
const BAL={hp:100,heal:8,healT:4,down:6,walk:7,run:12,jump:7.5,zap:8,zapCd:.17,mine:3,hqHp:3000,hqSm:15,hqMW:30,hqCoal:75,hqCoalT:4,room:20,store:200,drill:30,smelt:15,draw:30,drawK:2,gen:40,genT:4,core:120,speed:1.5,bat:400,mend:5,plate:25,clean:8,arcN:5,nest:1200};
const $=id=>document.getElementById(id);
const IT={io:{n:'Iron ore',c:'#8f9fb4'},co:{n:'Copper ore',c:'#c77a3e'},coal:{n:'Coal',c:'#1e1e1e'},fe:{n:'Iron plate',c:'#e2e8ef'},cu:{n:'Copper plate',c:'#f09a58'},am:{n:'Ammo',c:'#f4d03f'},ic:{n:'Circuit',c:'#3ee08f'}};
const DEF={
 belt:{n:'Conveyor',cost:{fe:1},hp:20,d:'1 m wide, 120 items/min; one plate lays 2 m. Hold and drag to lay a straight line; let go and drag again to turn.'},
 miner:{n:'Miner',cost:{fe:30,cu:20},hp:300,pow:5,pol:1,d:'3×3, snaps onto an ore node: 60 ore/min out the front.'},
 smelter:{n:'Smelter',cost:{fe:25,cu:25},hp:300,pow:4,pol:2,d:'3×4, one input slot. 30 ore/min in the back → 30 plates/min out the front.'},
 asm:{n:'Assembler',cost:{fe:40,cu:60},hp:400,pow:15,pol:3,d:'5×5, two input slots. Ammo 120/min or circuits 10/min (click it to set it).'},
 gen:{n:'Coal Generator',cost:{fe:30,cu:50},hp:300,pol:5,d:'3×4, one input slot. Burns 15 coal/min for 75 MW.'},
 turret:{n:'Gun Turret',cost:{fe:40,cu:20},hp:350,d:'2×2, 30 m range, 150 ammo/min while firing.'},
 wall:{n:'Wall',cost:{fe:3,cu:3},hp:700,d:'Enemies go round it, chew through it or climb over it.'},
 junc:{n:'Junction',cost:{fe:4,cu:2},hp:60,d:'Belts cross straight through both ways. Drag a belt across another and its ghost goes in by itself, or aim at a belt to swap it in. Weld it with the Zapper.'},
 split:{n:'Router',cost:{fe:4,cu:4},hp:60,d:'Takes items from any side and hands them out to the other three in turn. Goes down as a ghost: aim at a belt to swap it in, then weld it with the Zapper.'},
 tesla:{n:'Tesla Coil',cost:{fe:40,cu:100,ic:20},hp:400,pow:20,tier:2,d:'2×2. Chain lightning, 20 m. Power only.'},
 scrub:{n:'Scrubber',cost:{fe:50,cu:50,ic:10},hp:300,pow:10,pol:-8,tier:2,d:'3×3. Cleans smoke out of the air and lowers Threat while it runs.'},
 uplink:{n:'Uplink',cost:{fe:500,cu:500,ic:150},hp:1500,pow:50,tier:3,d:'6×6. Feed it 500 circuits to win.'}};
const TOOLS=['gun','belt','miner','smelter','asm','gen','turret','wall','split','junc','tesla','scrub','uplink','del'];
const REC=[{n:'Ammo',in:{fe:1,cu:1},out:'am',k:8,tm:4},{n:'Circuit',in:{fe:1,wire:3},out:'ic',k:1,tm:6}];
// guns: damage a shot, seconds between shots, reach in tiles (v1.79: about twice as strong). arc: damage to each drone it jumps to
const BOON={drill:1,gun:1,weld:1,pow:1,map:1,run:1}; // what artifacts have improved (99-ruins.js)
const TUR={gun:{dmg:50,cd:.4,R:15,turn:6,v:75},hq:{dmg:16,cd:.5,R:14,turn:5,v:75},arc:{dmg:60,cd:1.2,R:10},flame:{dmg:70,R:6,cone:.26,burn:14,burnT:4,fuel:2,tick:.2,turn:3.2}}; // flame: damage a second to everything in the cone, reach in tiles, half its angle, damage a second and seconds of burning on, seconds a resin fuel lasts, radians a second it turns
const isTur=m=>m.k==='gun'||m.k==='arc'||m.k==='flame';
const EN={crawl:{hp:30,spd:2.2,dmg:8,rate:.6,r:.3,c:'#e04848',cost:1,k:1.4},brute:{hp:220,spd:1.1,dmg:45,rate:1.1,r:.6,c:'#b02a6e',cost:4,k:2.6,tall:4},fly:{hp:45,spd:2.8,dmg:9,rate:.5,r:.35,c:'#ff9a2e',cost:3,k:1.6,fly:1}};
const enS=t=>EN[t]&&EN[t].like||t; // which of the three old kinds an enemy sounds and moves the air like (bred enemies: 85-evolve.js)
const EH={crawl:.6,brute:1.4,fly:5};
const FP={belt:[.5,.5],split:[.5,.5],junc:[.5,.5],wall:[1,1],miner:[3,3],smelter:[3,4],asm:[5,5],gen:[3,4],turret:[2,2],tesla:[2,2],scrub:[3,3],uplink:[6,6],hq:[6,6]};
const BH={belt:.25,split:.5,junc:.6,miner:7,smelter:6,asm:7,gen:6,turret:3.2,wall:3,tesla:6,scrub:5,uplink:14,hq:7.6};
const WALK={belt:1,split:1,junc:1};const BELTY={belt:1,split:1,junc:1};
const TIERS=[null,{fe:1200,cu:1000,ic:100},{fe:3500,cu:3000,ic:600}],WIN=500;
let warned=false,plan=null,clutL=[],order=[],orderDirty=true,ordT=0,flowT=0,wrecks=new Map(),hqBurn=0,pops=[],seed,grid,rock,ore,blds,enemies,nests,dist,flowDirty,groundDirty,inv,deliv,tier,pollution,waveN,waveT,spawnQ,time=0,pf=1,supply=10,demand=0,hq,started=false,paused=false,over=false,speed=1,tool='gun',rotOff=0,sel=null,infoB=null,lastBrown=0,kills=0,rocksL=[];
const P={x:0,y:0,z:0,vy:0,yaw:0,pitch:-.12,hp:100,dead:0,hurtT:9,hurtFx:0,kick:0,ground:true};
// everyone in this world, you first; more than one only in a shared game (99-net.js). pNear: how far the nearest living one is, f(x, y in tiles) = distance
let allP=()=>[P];const pNear=(f,dead)=>{let m=1e9;for(const p of allP())if(dead||!(p.dead>0))m=Math.min(m,f(p.x/S,p.z/S));return m};
let netFrame=dt=>false; // a guest in a shared game: true = this frame's moving and simulating is done there
let mapSeed=0; // the map's own seed, fixed for a game: seed itself is rnd()'s running state and changes on every roll (flora, ground stains)
function rnd(){seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function hash(i){let t=Math.imul(i^0x9e3779b9,0x85ebca6b);t^=t>>>13;t=Math.imul(t,0xc2b2ae35);return((t^t>>>16)>>>0)/4294967296}
let stormHz=()=>0; // blown dust: 99-sunwind.js
const haze=()=>pollution/250+stormHz(); // haze in the air: looks and sound only. What draws raids is threat(), 04-enemies.js
function toast(m,r){const d=document.createElement('div');d.className='toast'+(r?' r':'');d.innerHTML=m;$('toasts').appendChild(d);setTimeout(()=>d.remove(),3000);while($('toasts').children.length>3)$('toasts').firstChild.remove()}

