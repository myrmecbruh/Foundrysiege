// The tier 2 drones: Salamander, Journeyman and Pig. How they work is js/99-crew.js, this file adds the kinds, 99-ladder.js draws them. Models: models/drone (tier2_game.py), js/99-tier2-data.js, tx/tier2_*.
// ---------- the kinds ----------
Object.assign(CWT,{
 salam:{n:'Salamander',hp:200,v:cwSpd('salam'),turn:4.2,mw:1.5,chg:6,T:180,cap:2,eye:24},
 journ:{n:'Journeyman',hp:250,v:cwSpd('journ'),turn:3,mw:1.5,chg:6,T:180,cap:4,eye:24},
 pig:{n:'Pig',hp:350,v:cwSpd('pig'),turn:2.6,mw:2,chg:8,T:180,cap:2,eye:36}});
CWT.salam.rec={n:'Salamander',in:{ic:5,arm:1},out:'salam',k:1,tm:6};CWT.journ.rec={n:'Journeyman',in:{ic:5,arm:10,wire:10},out:'journ',k:1,tm:12};CWT.pig.rec={n:'Pig',in:{ic:10,arm:10,wire:10},out:'pig',k:1,tm:12};
for(const k of['salam','journ','pig'])cwKind(k);
// [gospel] (user, Dec 30): the Pig is made at the Assembler too, by the same recipe, so it comes sooner than the Droneworks
if(!CW_OFF)REC.push(CWT.pig.rec);
// ---------- looks: 99-ladder.js. Only the Salamander's wheels still come from this set ----------
// wh: wheels [right, forward, up, radius, mesh, both sides alike]
const T2K={},T2={salam:{wh:[[0,.66,.195,.19,'sfront',1],[.295,-.3,.255,.25,'srear'],[-.295,-.3,.255,.25,'srear']]}};
try{if(gl&&TXR.P)setInit('tier2',T2M,T2B64,T2K,'tier2')}catch(e){console.error('tier 2 drones off:',e)}
// one that is still being built, standing at A (right, forward, up, place), by how far it is, 0..1: each set of looks adds its own kinds
let t2Part=(k,A,u)=>{};
for(const k of['salam','journ','pig'])MK_SH[k]=[1.6,.8];
