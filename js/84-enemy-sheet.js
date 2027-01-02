// ---------- the enemy sheets (v3.49) [gospel, Dec 31: "put this into a spreadsheet that I can modify on my own that the game draws from"] ----------
// balance/enemy_traits.csv and balance/enemy_rules.csv belong to the user: never overwrite their numbers, only add rows. The game fetches them at every start.
// The copies below are what counts until they arrive, if they can't be read, and for every cell that makes no sense. A new trait or setting needs its row in BOTH places.
// Traits: numbers are for full strength on a small crawler. Every column works for every trait; an empty cell is 0, but an empty cost keeps the built-in price (0 makes it free).
const ES={bad:[],on:0,T:{},R:{},
 traits:`Trait,Threat cost,Health,Speed %,Bite damage,Reach m,Attack wait %,Gun damage blocked %,Lightning blocked %,Notices you further m,What it is
Plain body,0.25,16.5,,3.6,,,,,,What every enemy has before anything else
Bulk,0.275,21,-15.1,,,,,,,A fatter body
Length,0.15,9,,,,,,,,A longer body
Thick legs,0.1,7.5,,,,,,,,
Pair of legs,0.0275,,8,,,,,,,For each pair; up to 4
Long legs,0.055,,40,,,,,,,Cost is for each pair
Flight,1.3,,,,,,,,,Flies over walls and cliffs
Big wings,0.6,,34.8,,,,,,,On top of Flight
Wing stubs,0.4,,,,,,,,,Wings too small to fly with
Jaws,0.4,,,8.8,,,,,,
Blade arms,0.6,,,10.4,0.343,,,,,
Armour plates,0.55,,-25,,,,60,,,
Lightning spikes,0.45,,,,,,,65,,
Tail,0.25,,,,,-30,,,,
Neck,0.12,,,,,,,,,Reaches higher modules
Moving in packs,0.16,,,,,,,,,Front ones wait for the rest
Avoiding turrets,0.2,,,,,,,,,Walks around their range
Hunting you,0.14,,,,,,,,24,
Dodging,0.4,,,,,,,,,Sidesteps shots; lightning always hits
Climbing,0.35,,,,,,,,,Goes over walls and cliffs; the higher the slower
Retreating,0.3,,,,,,,,,Turns back when badly hurt; home again it returns its Threat and reports
Healing,0.35,,,,,,,,,Mends itself when nothing has hit it for a while; strong ones mend those near them too
Spitting metal,0.8,,-8,,,,,,,Throws liquid metal in an arc; needs to see the target or a radar ping
Lightning strike,0.6,,,,,,,,,Hits at once at short range; only what it sees itself
Radar ping,0.45,,,,,,,,,Sends out a pulse that marks what it sees for the others; shares the credit for their hits
Extra segment,0.19,13.5,-5,,,,,,,Can grow several
Extra head,0.34,,-3,6.4,,,,,,Can grow several
Extra limb,0.3,,,4.8,0.343,,,,,Can grow several
Extra legs,0.055,0.9,,,,,,,,For each pair; speed counts as Pair of legs`,
 rules:`Setting,Value,Unit,What it does
Walking speed,5.3,m/s,Before legs and size
Flying speed,4.6,m/s,Before wings and size
Size price growth,1.35,power,How fast every price rises with size
Behaviour price growth,0.7,power,The same for packs; avoiding; hunting and dodging. Lower is cheaper on big ones
Giant size,3.4,x a crawler,Beyond this size prices rise even faster
Giant extra price,0.4,power,How much faster
Cheapest enemy,0.3,Threat,No enemy costs less than this
Results fade by half,15,minutes,How long fabricators remember what worked
Learned from neighbours,50,%,How much of what those near it know a new fabricator starts with
Experiments,25,%,Share of a raid's Threat spent on trying new things
Designs in a raid,6,designs,How many kinds 100 Threat can feed; the number grows with the root of Threat
Dearest design,40,%,Most of its share a fabricator may spend on one enemy
Change chance,30,%,Chance that a trait changes in a new design
Change size,14,%,How big such a change usually is
Saving chance,20,%,Chance after a raid to start saving for a giant
Saving starts after,3,raids,
Giant price at least,2.2,raid shares,
Giant price at most,4,raid shares,
Dodge length,0.28,seconds,
Dodge speed,8,m/s,For a small crawler
Dodge reaction,0.14,seconds,Lower sees shots sooner
Dodge rest,2.1,seconds,Pause between two dodges at no strength
Dodge rest saved,1.4,seconds,Taken off that pause at full strength
Climbing speed,0.8,m/s,Up a wall or cliff at no strength
Climbing speed gained,1.6,m/s,Added at full strength
Savings at the start,6,Threat,What every fabricator out in the regions begins with
Savings gained,3,% of Threat,What each one puts by every 5 minutes
Savings for a raid,25,%,Part of its savings a fabricator adds to a raid
Savings for guards,30,%,Part of its savings spent each time it sends guards
Neighbours send,33,%,Part of their savings neighbours spend when a fabricator is attacked
Weight of what killed them,200,%,How much outlasting your weapons counts next to the damage they do
Worth of the Anvil,100,points,What damage to it counts when a fabricator judges a design
Worth of a drone,50,points,
Worth of a building,25,points,Power counts half more; belts half; walls little
Worth of you,10,points,
Worth of getting close,20,points,
Fabricator size,80,%,How big one is when Threat is 6; 100 = the old size
Fabricator growth,13,% of that size,Added each time Threat doubles
Largest fabricator,180,%,No bigger than this
Healing speed,5,% a second,Of its full health at full strength
Healing wait,4,seconds,How long nothing may have hit it
Healing others from,50,% strength,Stronger healers also mend enemies near them
Healing others reach,8,m,
Healing others speed,50,%,Of the speed at which it mends itself
Sight of the Tide,26,m,How far an enemy sees a target to shoot at; Notices you further adds to it
Spotters heard within,60,m,How far an enemy can be from the spotter that marked a target for it
Spit range,15,m,At no strength; a gun turret reaches 30 m
Spit range gained,23,m,Added at full strength
Spit speed,100,%,100 = a true throw along its barrel; lower hangs in the air longer and is easier to dodge
Spit lead-up,1,seconds,Pressure builds up before it throws
Spit damage,14,health,At full strength; small crawler
Spit splash,1.7,m,What lands within this is hurt too
Spit pause,2.6,seconds,Between two shots
Lightning strike range,5,m,At no strength
Lightning strike range gained,5,m,Added at full strength
Lightning strike damage,11,health,At full strength; small crawler
Lightning strike pause,2.1,seconds,Between two strikes
Lightning strike lead-up,0.8,seconds,It stops and turns to you first
Ping range,22,m,How far a radar pulse reaches at no strength
Ping range gained,26,m,Added at full strength
Ping speed,24,m/s,How fast the pulse runs over the ground
Ping pause,6,seconds,Between two pulses
Ping lead-up,0.9,seconds,The cradle closes before the pulse leaves
Ping mark lasts,8,seconds,How long the others know where a target is; ends at once when the spotter dies`,
 // column: [key, least, most]
 C:{'threat cost':['c',0,100],health:['hp',-1000,10000],'speed %':['v',-90,500],'bite damage':['b',-100,10000],'reach m':['r',0,20],'attack wait %':['w',-90,500],'gun damage blocked %':['gun',-300,95],'lightning blocked %':['arc',-300,95],'notices you further m':['see',0,500]},
 // setting: least, most, and where it goes
 S:{'walking speed':[.5,40],'flying speed':[.5,40],'size price growth':[0,4],'behaviour price growth':[0,3],'giant size':[1,1000],'giant extra price':[0,5],'cheapest enemy':[.05,20],
  'results fade by half':[.5,1000,v=>EV.half=v*60],'learned from neighbours':[0,100,v=>EV.near=v/100],experiments:[0,90,v=>EV.lab=v/100],'designs in a raid':[2,20,v=>EV.kinds=v],'dearest design':[5,100,v=>EV.cap=v/100],'change chance':[0,100,v=>EV.mut=v/100],'change size':[0,100,v=>EV.step=v/100],
  'saving chance':[0,100,v=>{if(SU.p)SU.p0=1;if(SU.p0)SU.p=v/100}],'saving starts after':[0,1000,v=>SU.from=v],'giant price at least':[1,50,v=>SU.n[0]=v],'giant price at most':[1,50,v=>SU.n[1]=Math.max(SU.n[0],v)],
  'dodge length':[.05,2,v=>DG.t=v],'dodge speed':[0,60,v=>DG.v=v/2],'dodge reaction':[0,2,v=>DG.see=v],'dodge rest':[0,60,v=>DG.rest=v],'dodge rest saved':[0,60,v=>DG.quick=v],'climbing speed':[.1,40,v=>CLB.v=v],'climbing speed gained':[0,40,v=>CLB.g=v],
  'savings at the start':[0,10000,v=>HO.h0=v],'fabricator size':[30,300,v=>FB.s0=v/100],'fabricator growth':[0,100,v=>FB.up=v/100],'largest fabricator':[30,400,v=>FB.top=v/100],'savings gained':[0,100,v=>HO.r=v/100],'savings for a raid':[0,100,v=>HO.raid=v/100],'savings for guards':[0,100,v=>HO.guard=v/100],'neighbours send':[0,100,v=>HO.help=v/100],'weight of what killed them':[0,1000,v=>EV.kill=v/100],
  'worth of the anvil':[0,1e4,v=>esWorth('hq',v)],'worth of a drone':[0,1e4,v=>esWorth('drone',v)],'worth of a building':[.1,1e4,v=>esWorth('one',v)],'worth of you':[0,1e4,v=>esWorth('you',v)],'worth of getting close':[0,1e4,v=>esWorth('near',v)],
  'healing speed':[0,100,v=>0],'healing wait':[0,1000,v=>0],'healing others from':[0,101,v=>0],'healing others reach':[0,200,v=>0],'healing others speed':[0,1000,v=>0]/* 99-heal.js reads these itself */,
  'sight of the tide':[0,300],'spotters heard within':[0,2000],'spit range':[0,200],'spit range gained':[0,200],'spit speed':[20,400],'spit lead-up':[.1,10],'spit damage':[0,10000],'spit splash':[.3,30],'spit pause':[.2,100],'lightning strike range':[0,100],'lightning strike range gained':[0,100],'lightning strike damage':[0,10000],'lightning strike pause':[.2,100],'lightning strike lead-up':[.1,10]/* 99-ranged.js */,'ping range':[0,300],'ping range gained':[0,300],'ping speed':[1,300],'ping pause':[.5,300],'ping lead-up':[.1,10],'ping mark lasts':[.5,90]/* 99-ping.js */}};
// the sheet has points, the game multiples of a building
const ES_W={hq:100,drone:50,one:25,you:10,near:20};function esWorth(k,v){ES_W[k]=v;for(const q in EVW)EVW[q]=ES_W[q]/ES_W.one}
const esKey=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
// Excel may save with ; or tabs, decimal commas, quotes and a mark at the front
function esRows(s){s=s.replace(/^\uFEFF/,'').replace(/^sep=.*\r?\n/i,'');const h=s.split(/\r?\n/)[0],D=[';','\t',','].map(c=>[h.split(c).length,c]).sort((a,b)=>b[0]-a[0])[0][1],R=[];let r=[],c='',q=0;
 for(let i=0;i<s.length;i++){const x=s[i];if(q){if(x==='"'){if(s[i+1]==='"'){c+=x;i++}else q=0}else c+=x}else if(x==='"'&&!c)q=1;else if(x===D){r.push(c);c=''}else if(x==='\n'){r.push(c);R.push(r);r=[];c=''}else if(x!=='\r')c+=x}
 r.push(c);R.push(r);return R.filter(r=>r.some(c=>c.trim()))}
// a number, null for an empty cell, NaN for anything else
const esNum=s=>{s=String(s??'').trim().replace(/%$/,'').trim().replace(/\u2212/g,'-');if(!s)return null;if(/^[-+]?\d*,\d+$/.test(s))s=s.replace(',','.');return/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)?+s:NaN};
function esRead(text,cols,old,what){const R=esRows(text),H=(R[0]||[]).map(esKey),out={},first=!Object.keys(old).length,bad=m=>{if(!first)ES.bad.push(m)};for(const k in old)out[k]={...old[k]};
 const at=Object.keys(cols).map(c=>[c,H.indexOf(c)]);if(at.every(q=>q[1]<0)){bad('The '+what+' sheet has no columns the game knows');return out}
 for(const[c,i]of at)if(i<0)bad('The column "'+c+'" is missing');const seen=new Set;
 for(const r of R.slice(1)){const k=esKey(r[0]);if(!k)continue;if(!first&&!old[k]){bad('Unknown '+what+' "'+r[0].trim()+'"');continue}if(seen.has(k)){bad('"'+r[0].trim()+'" is there twice');continue}seen.add(k);const o=out[k]=out[k]||{};
  for(const[c,i]of at){if(i<0)continue;const lim=what==='setting'?ES.S[k]:cols[c],[lo,hi]=what==='setting'?lim:lim.slice(1),K=what==='setting'?'v':lim[0],v=esNum(r[i]);
   if(v===null){if(K==='c'||what==='setting'){if(!first)bad(r[0].trim()+', '+c+': empty')}else o[K]=0}else if(!(v>=lo&&v<=hi))bad(r[0].trim()+', '+c+': "'+String(r[i]).trim()+'" is not a number from '+lo+' to '+hi);else o[K]=v}}
 for(const k in old)if(!seen.has(k))bad('The row "'+k+'" is missing');return out}
ES.T0=ES.T=esRead(ES.traits,ES.C,{},'trait');ES.R0=ES.R=esRead(ES.rules,{value:1},{},'setting');
const esR=k=>ES.R[k].v;
// the sheets' numbers take over: rules go where they are used, and every design already in the game is worked out again
function esUse(t,r){ES.bad=[];ES.T=t?esRead(t,ES.C,ES.T0,'trait'):ES.T0;ES.R=r?esRead(r,{value:1},ES.R0,'setting'):ES.R0;for(const k in ES.S)if(ES.S[k][2])ES.S[k][2](esR(k));for(const id in EN)if(EN[id].g)Object.assign(EN[id],evStats(EN[id].g,EN[id].app));
 esTell('esbad','Enemy sheet',ES.bad)}
// names what could not be used on the welcome card
function esTell(id,name,bad){let p=document.getElementById(id);if(!bad.length){if(p)p.remove();return}console.warn(name+': '+bad.join(' | '));const c=document.querySelector('#ov .card');if(!c)return;if(!p){p=document.createElement('p');p.id=id;p.style.cssText='color:#ff8a7a;font-size:12px;margin:6px 0';c.insertBefore(p,c.children[2]||null)}
 p.textContent=name+': '+bad.slice(0,3).join('. ')+(bad.length>3?'. And '+(bad.length-3)+' more':'')+'. The built-in numbers are used there.'}
// index.html asks the server at every start whether the files changed. Every script must be there before the numbers are put in place
{const go=()=>Promise.all([SHEET.enemy_traits,SHEET.enemy_rules]).then(([t,r])=>{esUse(t,r);ES.on=1});if(document.readyState==='complete')go();else addEventListener('load',go)}
