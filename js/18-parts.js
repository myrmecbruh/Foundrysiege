// ---------- stage 1: parts, backpack, HQ workbench + furnace, ghost frames welded with the zapper ----------
Object.assign(IT,{rod:{n:'Rod',c:'#9aa6b4'},gear:{n:'Gear',c:'#c3cad3'},wire:{n:'Wire',c:'#e0894a'},kit:{n:'Frame kit',c:'#7f8ea3'},motor:{n:'Motor',c:'#4f7fb0'},arm:{n:'Armour plate',c:'#6c7480'}});
for(const k of['rod','gear','wire','kit','motor','arm'])COL[k]=hx(IT[k].c);
// steel and the six region materials (v2.02): RAWS are dug in the regions (keys = ore types, any drill), MADE come from the furnace (steel, resin: FURN in 19-frames.js) and the assembler (REC below). Looks: 88-materials.js
Object.assign(IT,{sap:{n:'Sap',c:'#e8790f'},shell:{n:'Shell',c:'#d9dbe6'},quartz:{n:'Quartz',c:'#8fdccb'},salt:{n:'Salt',c:'#cfe4ec'},lode:{n:'Lodestone',c:'#5a5cc4'},ember:{n:'Ember crystal',c:'#ffc65c'},
 steel:{n:'Steel',c:'#7d90a8'},resin:{n:'Resin fuel',c:'#f59a2a'},lam:{n:'Shell plate',c:'#cfc4dc'},cell:{n:'Power cell',c:'#ff9f80'},proc:{n:'Processor',c:'#7dffd8'},servo:{n:'Heavy motor',c:'#7277c9'},core:{n:'Ember core',c:'#ffe28a'},bot:{n:'Empty bottle',c:'#4d6a5a'},botw:{n:'Bottle of water',c:'#3fa9e0'},celc:{n:'Charged cell',c:'#ffe88a'}, // these three: 95-bottles.js
 tank:{n:'Empty gas tank',c:'#5a6064'},tanko:{n:'Tank of oxygen',c:'#c4ecf4'},tankn:{n:'Tank of nitrogen',c:'#5a68d0'},botl:{n:'Bottle of liquid metal',c:'#a99fc0'},amp:{n:'Piercing rounds',c:'#c9b8f0'}, // 96-gases.js
 sdp:{n:'Lantern pod seed',c:'#f0912a'},sdm:{n:'Coil moss seed',c:'#b9764a'},sdg:{n:'Glass needle seed',c:'#6fc3dc'}}); // 97-farm.js
const RAWS=['sap','shell','quartz','salt','lode','ember'],MADE=['steel','resin','lam','cell','proc','servo','core','bot','botw','celc','tank','tanko','tankn','botl','amp','sdp','sdm','sdg'],MATS=RAWS.concat(MADE);for(const k of MATS)COL[k]=hx(IT[k].c);
const PARTS=['fe','cu','rod','gear','wire','kit','motor','ic','arm',...MATS];
// buildings that go down as a ghost and are welded; small blocks are placed instantly
const BIG={miner:1,smelter:1,asm:1,gen:1,turret:1,tesla:1,scrub:1,uplink:1};
Object.assign(DEF.belt,{cost:{fe:1}});Object.assign(DEF.wall,{cost:{arm:1}});Object.assign(DEF.junc,{cost:{fe:2,gear:1}});Object.assign(DEF.split,{cost:{fe:2,gear:1}});
Object.assign(DEF.miner,{cost:{kit:1,motor:1,gear:2}});Object.assign(DEF.smelter,{cost:{kit:1,fe:6,arm:2}});Object.assign(DEF.asm,{cost:{kit:2,motor:2,ic:2}});
Object.assign(DEF.gen,{cost:{kit:1,motor:1,wire:4,arm:4}});Object.assign(DEF.turret,{cost:{kit:1,motor:1,gear:2,arm:2}});
Object.assign(DEF.tesla,{cost:{kit:1,motor:1,ic:10,wire:10}});Object.assign(DEF.scrub,{cost:{kit:1,motor:2,ic:5}});Object.assign(DEF.uplink,{cost:{kit:10,motor:20,ic:150,arm:40}});
for(const k in BIG)DEF[k].d+=' Places a ghost frame: weld it with the Zapper.';
// assembler gains part recipes (ammo and circuit keep indices 0 and 1). old: the press or the drawer makes it now; only assemblers from older saves still carry on with one until it is changed. Every item has one recipe, the same at the HQ bench (WB)
REC.push({n:'Rod',in:{fe:1},out:'rod',k:2,tm:1,old:'press'},{n:'Gear',in:{fe:2},out:'gear',k:1,tm:1,old:'press'},{n:'Wire',in:{cu:1},out:'wire',k:2,tm:1,old:'drawer'},{n:'Armour plate',in:{fe:3},out:'arm',k:1,tm:1.5,old:'press'},{n:'Frame kit',in:{rod:4,fe:2},out:'kit',k:1,tm:3},{n:'Motor',in:{gear:2,wire:3,fe:1},out:'motor',k:1,tm:3},
 // region parts; new recipes go at the end, saves and blueprints store the index
 {n:'Shell plate',in:{shell:2,steel:1},out:'lam',k:1,tm:6},{n:'Power cell',in:{salt:2,cu:1,resin:1},out:'cell',k:1,tm:6},{n:'Processor',in:{ic:2,quartz:2},out:'proc',k:1,tm:12},{n:'Heavy motor',in:{motor:1,lode:2,steel:1},out:'servo',k:1,tm:12},{n:'Ember core',in:{ember:1,cell:1,lam:1},out:'core',k:1,tm:30,fl:{heat:20,lm:5}},{n:'Bottle',in:{fe:1,cu:1},out:'bot',k:1,tm:2},{n:'Gas tank',in:{steel:1,cu:1},out:'tank',k:1,tm:4},{n:'Piercing rounds',in:{am:8},out:'amp',k:8,tm:4,fl:{lm:1}});
// HQ workbench (hand-craft from HQ stock)
const WB={rod:{in:{fe:1},k:2,tm:1},gear:{in:{fe:2},k:1,tm:2},wire:{in:{cu:1},k:2,tm:1},kit:{in:{rod:4,fe:2},k:1,tm:4},motor:{in:{gear:2,wire:3,fe:1},k:1,tm:6},ic:{in:{wire:3,fe:1},k:1,tm:5},arm:{in:{fe:3},k:1,tm:3},bot:{in:{fe:1,cu:1},k:1,tm:3},tank:{in:{steel:1,cu:1},k:1,tm:5}};
let pack={},wbQ=[],wbP=-1,wbO={a:{},b:{},t:{}}/* what ghosts ordered: 30-workbench.js */,hqF=0,weldMsgT=0;const PACK_STACKS=20,STACK=CW_OFF?50:1,HQ_REACH=16;
const packUsed=()=>Object.values(pack).reduce((s,n)=>s+Math.ceil(n/STACK),0);
const nearHQ=()=>Math.hypot(P.x-hq.cx*S,P.z-hq.cy*S)<HQ_REACH;
function packRoom(k){let r=0;const n=pack[k]||0,partial=n%STACK?STACK-n%STACK:0;r+=partial;r+=(PACK_STACKS-packUsed())*STACK;return r}
function packAdd(k,n){const m=Math.min(n,packRoom(k));if(m>0)pack[k]=(pack[k]||0)+m;return m}
// parts that don't fit in the backpack go to the HQ if you stand near it, else they lie in a heap at o (a building, or {cx, cy} in tiles) for the drones to bring home (99-crew.js)
let partsOver=(k,n,o)=>{inv[k]=(inv[k]||0)+n};
const partsBack=(k,n,o)=>{const m=packAdd(k,n);if(n>m)partsOver(k,n-m,o)};
function partsInit(){pack={};wbQ=[];wbP=-1;wbO={a:{},b:{},t:{}};hqF=0;for(const k of PARTS)inv[k]=inv[k]||0;inv.fe=40;inv.cu=20;inv.io=0;inv.co=0}
// pay a cost from the backpack, then from HQ stock if you are near the HQ; returns missing items or null
function payParts(c,src){const have=k=>(pack[k]||0)+(src?inv[k]||0:0),miss={};for(const k in c)if(have(k)<c[k])miss[k]=c[k]-have(k);if(Object.keys(miss).length)return miss;
 for(const k in c){let n=c[k];const a=Math.min(n,pack[k]||0);pack[k]=(pack[k]||0)-a;if(!pack[k])delete pack[k];n-=a;if(n>0)inv[k]-=n}return null}
// weld a ghost: called from fire() while the zapper is on it
function weld(b,dt){if(!b.paid){const need={};for(const k in b.cost){const n=b.cost[k]-((b.got&&b.got[k])||0);if(n>0)need[k]=n}const miss=payParts(need,nearHQ());if(miss){if(time>weldMsgT){weldMsgT=time+2;toast('Need '+costStr(miss)+(nearHQ()?'':' in your backpack (refill at the HQ)'),1)}return}b.paid=1}
 const self=CW_SELF[b.t]&&!CW_OFF;b.wp=Math.min(1,b.wp+dt/b.wt);b.hp=b.mhp*(.15+.85*b.wp);if(b.wp>=1){b.ghost=0;b.hp=b.mhp;flowDirty=true;orderDirty=true;burst(b.cx,b.cy,self?.5+(b.up||0):1.5,self?4:24,'built',self?2:5);if(!self)toast(DEF[b.t].n+' built')}}
// grinding (Disassemble): every part back, into the backpack first, overflow to HQ stock
function refundParts(b){if(b.mods)for(const m of b.mods.slice())modGrind(b,m);if(b.st){for(const k in b.st){const n=Math.floor(b.st[k]);if(n>0)partsBack(k,n,b)}b.st={}}if(b.ghost&&!b.paid){if(b.got)for(const k in b.got)partsBack(k,b.got[k],b);return}const c=b.cost||DEF[b.t].cost;for(const k in c)partsBack(k,c[k],b)}
function partsStep(dt){// HQ furnace: 15 ore/min, never faster (user, [gospel]); plates count as delivered
 if((inv.io||0)>0||(inv.co||0)>0){hqF+=dt;if(hqF>=60/BAL.hqSm){hqF=0;const k=(inv.io||0)>=(inv.co||0)?'io':'co',p=k==='io'?'fe':'cu';inv[k]--;inv[p]++;deliv[p]=(deliv[p]||0)+1}}else hqF=0;
 // workbench queue
 if(wbQ.length){const k=wbQ[0],r=WB[k];if(wbP<0){if(Object.keys(r.in).every(i=>(inv[i]||0)>=r.in[i])){for(const i in r.in)inv[i]-=r.in[i];wbP=0}}
  if(wbP>=0){wbP+=dt/r.tm;if(wbP>=1){inv[k]=(inv[k]||0)+r.k;wbQ.shift();wbP=-1}}}}
function wbMissing(){if(!wbQ.length||wbP>=0)return null;const r=WB[wbQ[0]],m={};for(const i in r.in)if((inv[i]||0)<r.in[i])m[i]=r.in[i]-(inv[i]||0);return m}
// HQ panel: stock, workbench, backpack
// Each part says which tab it goes to (js/99-menus.js); panels that other files add are sorted there by their heading.
function hqPanel(){const L=t=>`<div class="lbl">${t}</div>`,got=(c)=>Object.entries(c).map(([i,n])=>`<span class="cst${(inv[i]||0)<n?' no':''}">${n}${ic(i)}</span>`).join('');
 let h='<div data-tab="Craft">'+L('Workbench, from HQ stock')+`<div class="mug">${Object.keys(WB).map(k=>`<button data-a="craft" data-k="${k}" title="${Object.entries(WB[k].in).map(([i,n])=>n+' '+IT[i].n).join(', ')} · ${WB[k].tm}s">${ic(k)}<span>${IT[k].n}</span><small>${got(WB[k].in)}</small></button>`).join('')}</div>${TIERS[tier]?L(`Tier ${tier+1} counts only parts brought in by belt, not what you craft here`):''}</div>`;
 const m=wbMissing();h+=`<div data-foot="Craft" class="muq"><span>${wbQ.length?'Queue: '+wbQ.slice(0,10).map(k=>ic(k)).join('')+(wbQ.length>10?' +'+(wbQ.length-10):'')+(wbP>=0?' '+pgBar('wb'):m&&Object.keys(m).length?' · waiting for '+costStr(m):''):'Queue empty'}</span>${wbQ.length?'<button data-a="wbclr">Clear</button>':''}</div>`;
 const K=RU_KEYS.filter(k=>inv[k]>0).concat(['io','co','coal','am'],PARTS.filter(k=>!MATS.includes(k)||inv[k]>0&&!RU_KEYS.includes(k)),inv.lm?['lm']:[]);
 h+='<div data-tab="Stock">'+L('HQ stock: '+(isTouch()?'tap':'click')+' an item to take 10')+`<div class="mug">${K.map(k=>`<button data-a="take" data-k="${k}" title="${IT[k].n}"${inv[k]>0?'':' disabled'}>${ic(k)}<span>${IT[k].n}</span><b>${inv[k]||0}</b></button>`).join('')}</div>`;
 h+=`<div>HQ furnace: ${(inv.io||0)+(inv.co||0)?ic((inv.io||0)>=(inv.co||0)?'io':'co')+' smelting, '+BAL.hqSm+'/min':'idle (belt or zap ore in)'}</div>`;
 h+=L(`Your backpack ${packUsed()}/${PACK_STACKS}`+(nearHQ()?'':' · get within '+HQ_REACH+' m of the HQ to swap'))+`<div>${Object.keys(pack).length?Object.keys(pack).map(k=>`<span class="cst">${ic(k)}${pack[k]}</span>`).join(''):'empty'}</div>`;
 h+=L('Belts go to the six lit ports: two on each open side, two at the tail. Under Ports you can turn each one round, so that it sends an item out.')+'</div>';
 h+=`<div data-foot="Stock" class="row"><button data-a="tkg">Take for ghosts${isTouch()?'':` (${KL('g')})`}</button><button data-a="stash">Store all</button></div>`;
 return h}
function hqAction(a,k){if(a==='craft'){wbQ.push(k);return}if(a==='wbclr'){wbQ=[];wbP=-1;wbO={a:{},b:{},t:{}};return}
 if(!nearHQ()){toast('Get within '+HQ_REACH+' m of the HQ',1);return}
 if(a==='take'){const n=Math.min(10,inv[k]||0),m=packAdd(k,n);inv[k]-=m;if(m<n)toast('Backpack full',1)}
 if(a==='stash'){for(const i in pack)inv[i]=(inv[i]||0)+pack[i];pack={}}
 if(a==='tkg'){const need={};for(const b of blds)if(b.ghost&&!b.paid)for(const i in b.cost)need[i]=(need[i]||0)+b.cost[i];let got=0;for(const i in need){const n=Math.max(0,Math.min(need[i]-(pack[i]||0),inv[i]||0)),m=packAdd(i,n);inv[i]-=m;got+=m}toast(got?'Took '+got+' parts for your ghosts':'Nothing to take')}}
function affordP(c){return Object.keys(c).every(k=>(pack[k]||0)+(inv[k]||0)>=c[k])}
// icons for the new parts, and refresh the toolbar costs (the toolbar was built before these costs existed)
for(const k of['rod','gear','wire','kit','motor','arm']){const cv=document.createElement('canvas');cv.width=cv.height=48;drawIcon(cv.getContext('2d'),k,24,24,44);ICV[k]=cv;ICON[k]=cv.toDataURL()}
for(const t in tbs){const e=tbs[t].querySelector('.k');if(DEF[t])e.innerHTML=costStr(DEF[t].cost);else if(t==='del')e.textContent='all back'}
