// ---------- the stats sheet (v3.50) [gospel, Dec 31: "create another spreadsheet that is editable and the game draws from, that lists all gameplay stats for buildings, drones, players etc"] ----------
// balance/game_stats.csv: one number (or cost) a row. The values belong to the user: never change them. `node dev/stats-sheet.js .` adds the rows of new things and keeps every value that is there.
// The list below says what can be edited and where it lives; the built-in number is simply what the game's own code says. A new module, recipe, drone or piece of equipment gets its basic rows by itself; other numbers need a line here.
// The game waits for the sheet before it starts (txWait). A row that is missing or makes no sense keeps the built-in number; nonsense is named on the welcome card.
const GT={L:[],bad:[],on:0,ch:new Map()};
{const A=(g,th,st,u,o,k,lo,hi,f=1,more)=>GT.L.push({g,th,st,u,o,k,lo,hi,f,...more}),C=(g,th,o,k,more)=>A(g,th,'Cost','items',o,k,1,9999,1,{cost:1,...more}),B=(g,th,st,u,k,lo,hi,f)=>A(g,th,st,u,BAL,k,lo,hi,f);
 // the player
 const Y='Player';B(Y,'You','Health','','hp',1,1e5);B(Y,'You','Healing','health/s','heal',0,1e4);B(Y,'You','Heals after','s without a hit','healT',0,600);B(Y,'You','Back after going down','s','down',.5,600);B(Y,'You','Walking speed','m/s','walk',1,60);B(Y,'You','Running speed','m/s','run',1,60);B(Y,'You','Jump','m/s upwards','jump',0,40);
 B(Y,'Zapper','Damage','a hit','zap',0,1e5);B(Y,'Zapper','Time between hits','s','zapCd',.05,5);B(Y,'Zapper','Hits for one ore','','mine',1,100);
 // the Anvil
 const H='Anvil';B(H,'Anvil','Health','','hqHp',1,1e7);B(H,'Anvil','Smelting','ore/min','hqSm',.1,6000);B(H,'Anvil','Power','MW','hqMW',0,1e5);B(H,'Anvil','Extra power from coal','MW','hqCoal',0,1e5);B(H,'Anvil','One coal lasts','s','hqCoalT',.1,3600);
 GT.L.push({g:H,th:'Anvil',st:'Power range',u:'m',lo:1,hi:500,f:1,get:()=>HQ_R,set:v=>HQ_R=v});
 TIERS.forEach((t,i)=>{if(t)C(H,'Tier '+(i+1)+' goal',TIERS,i)});
 const gun=(g,th,t)=>{if(t.dmg!==undefined)A(g,th,'Damage',t===TUR.flame?'a second':'a shot',t,'dmg',0,1e5);A(g,th,'Reach','m',t,'R',1,400,2);if(t.cd)A(g,th,'Time between shots','s',t,'cd',.05,60);if(t.turn)A(g,th,'Turning speed','turns/s',t,'turn',.01,20,1/(2*PI));if(t.v)A(g,th,'Shot speed','m/s',t,'v',5,2000)};
 gun(H,'Anvil guns',TUR.hq);
 // modules
 const M='Module',n=k=>MOD[k].n;for(const k of MODS){const m=MOD[k];C(M,n(k),m,'cost',{m:k});GT.L.push({g:M,th:n(k),st:'Health',u:'',lo:1,hi:1e6,f:1,m:k,get:()=>modMax({k}),set:v=>m.mhp=v});
  if(m.pow&&k!=='charg')A(M,n(k),'Power use','MW',m,'pow',0,1e4,1,{m:k});if(m.pol>0)A(M,n(k),'Smoke and Threat','',m,'pol',0,1e3,1,{m:k});if(!LB_M[k])A(M,n(k),'Tier','1 to 3',{get t(){return m.tier||1},set t(v){m.tier=Math.round(v)}},'t',1,3,1,{m:k})}
 const Q=(k,...r)=>{const i=GT.L.length;A(M,n(k),...r);GT.L[i].m=k},b=(k,st,u,key,lo,hi,f)=>Q(k,st,u,BAL,key,lo,hi,f);
 b('store','Extra storage','items','store',0,1e5);b('drill','Speed','ore/min','drill',.1,6000);b('furnace','Plates','ore/min','smelt',.1,6000);b('drawer','Copper used','plates/min','draw',.1,6000);b('drawer','Wire from one plate','','drawK',1,100);b('speed','Speed of the module it touches','times','speed',1,20);
 b('gencore','Power','MW','gen',0,1e5);b('gencore','One coal lasts','s','genT',.1,3600);b('gencore','Power from an ember core','MW','core',0,1e5);b('battery','Stores','MJ','bat',0,1e6);b('repair','Healing','health/s','mend',0,1e4);b('repair','One iron plate heals','health','plate',1,1e5);b('filter','Cleaning','','clean',0,1e3);b('arc','Enemies hit at once','','arcN',1,50);
 GT.L.push({g:M,th:n('relay'),st:'Reach',u:'m',lo:1,hi:500,f:1,m:'relay',get:()=>RELAY_R,set:v=>RELAY_R=v});
 {const i=GT.L.length;gun(M,n('gun'),TUR.gun);gun(M,n('arc'),TUR.arc);gun(M,n('flame'),TUR.flame);for(const r of GT.L.slice(i))r.m=r.th===n('gun')?'gun':r.th===n('arc')?'arc':'flame'}
 Q('flame','Burning on','damage/s',TUR.flame,'burn',0,1e5);Q('flame','Burns on for','s',TUR.flame,'burnT',0,600);Q('flame','One resin fuel lasts','s',TUR.flame,'fuel',.1,600);
 Q('cond','Water','a minute',FL,'cond',0,1e5);Q('pump','Liquid','a minute',FL,'pump',0,1e5);Q('jacket','Water use','a minute',FL,'jacket',0,1e4);Q('jacket','Speed with water','times',HEAT.wet,'w',.1,20);Q('jacket','Speed with ferrofluid','times',HEAT.wet,'m',.1,20);
 Q('fill','Bottles','a minute',BOT,'rate',.1,6000);Q('fill','In one bottle','',BOT,'vol',.1,1e3);Q('charg','Energy in a cell','MJ',BOT,'mj',1,1e6);GT.L.push({g:M,th:n('charg'),st:'Power, also of a socket',u:'MW',lo:.1,hi:1e4,f:1,m:'charg',get:()=>BOT.mw,set:v=>{BOT.mw=v;MOD.charg.pow=v}});
 Q('burn','Heat','a minute',GAS,'burn',0,1e5);Q('burn','Heat in one coal','',GAS,'coal',.1,1e4);Q('turb','Power','MW',GAS,'mw',0,1e5);Q('turb','Water use','a minute',GAS,'steam',0,1e4);Q('sep','Oxygen','a minute',GAS,'oxy',0,1e5);Q('sep','Nitrogen','a minute',GAS,'nit',0,1e5);Q('gun','Speed with nitrogen','times',GAS,'rate',.1,20);Q('harm','Closes its holes','health/s',GAS,'heal',0,1e4);
 Q('bed','Power of the lamps','MW',FARM,'mw',0,1e4);Q('bed','Harvests to a new seed','',FARM,'every',1,1e3);Q('welder','Reach','m',WLD,'R',1,200);Q('welder','Healing','health/s',WLD,'heal',0,1e4);Q('welder','One iron plate heals','health',WLD,'plate',1,1e5);Q('welder','Building speed','times yours',WLD,'rate',.01,50);
 Q('radar','Reach','m',RD,'R',14,500,2);Q('radar','Time to full reach','s',RD,'t',.1,1e4);Q('works','Extra storage','items',DWK,'room',0,1e5);for(const k in UPG)if(UPG[k].x)Q(k,'Speed with a fitted '+IT[UPG[k].i].n.toLowerCase(),'times',UPG[k],'x',1,50);
 Q('bay','Reach of its drone','m',DR,'R',5,1000);Q('bay','Load of its drone','liquid metal',DR,'cap',1,1e4);Q('bay','Speed of its drone','m/s',DR,'v',1,100);Q('bay','Flying time of its drone','s',DR,'fly',5,1e5);Q('bay','Charging time of its drone','s',DR,'chg',.1,1e4);
 // frames, belts, structures
 const U='Building';for(const k of[...Object.keys(FR),'belt','split','junc','pipe','bmot','wall','stfloor','stwall','stramp','stroof'])if(DEF[k]){C(U,DEF[k].n,DEF[k],'cost',{d:k});A(U,DEF[k].n,'Health','',DEF[k],'hp',1,1e6,1,{d:k})}
 B(U,'Every frame','Storage','items','room',5,1e5);GT.L.push({g:U,th:DEF.belt.n,st:'Speed',u:'items/min',lo:6,hi:600,f:60,d:'belt',get:()=>BS,set:v=>BS=v});A(U,DEF.pipe.n,'Holds','',FL,'pipe',.1,1e4,1,{d:'pipe'});
 // drones
 const D='Drone';for(const k in CWT){const c=CWT[k];if(c.rec)C(D,c.n,c.rec,'in');A(D,c.n,'Building time','s',c.rec||{},'tm',.1,1e4);A(D,c.n,'Health','',c,'hp',1,1e6);A(D,c.n,'Speed','m/s',c,'v',.5,100);A(D,c.n,'Items it carries','claws',c,'cap',1,20);A(D,c.n,'Power use','MW',c,'mw',0,1e3);A(D,c.n,'Power while charging','MW',c,'chg',0,1e3);A(D,c.n,'Runs without power for','s',c,'T',1,1e5)}
 A(D,'All drones','Most you can have','',CW,'max',1,200);A(D,'All drones','Charging time','s',CW,'chg',.1,1e4);A(D,'Gun on a drone','Rounds it holds','',BKN,'mag',1,1e4);A(D,'Mender on a drone','Healing','health/s',BKN,'heal',0,1e4);A(D,'Small Battery on a drone','Stores','MJ',BKN,'bat',0,1e6);
 // recipes
 const own=new Set(Object.values(CWT).map(c=>c.rec)),rec=(g,th,r,k)=>{C(g,th,r,'in');A(g,th,'Makes','',r,'k',1,1e3,1,{int:1});A(g,th,k==='rate'?'Speed':'Time',k==='rate'?'batches/min':'s',r,k,.05,6000);for(const i in r.fl||{})A(g,th,i==='heat'?'Heat needed':IT[i]?IT[i].n+' needed':i+' needed','',r.fl,i,0,1e3)};
 for(const k of Object.keys(WB))if(!own.has(WB[k]))rec('Recipe, Anvil workbench',IT[k].n,WB[k],'tm');for(const r of REC)if(!r.old&&!own.has(r))rec('Recipe, Assembler',r.n,r,'tm');for(const k in PRESS)rec('Recipe, Press',IT[k].n,PRESS[k],'rate');for(const k in FURN)rec('Recipe, Furnace',IT[k].n,FURN[k],'rate');
 for(const k in CROP){const c=CROP[k];A('Crop',c.n,'Harvest','items',c,'k',1,1e3,1,{int:1});A('Crop',c.n,'Time to grow','s',c,'t',1,1e5);A('Crop',c.n,'Water for one harvest','',c,'w',0,1e4)}
 // equipment
 const E='Equipment';for(const k in EQ_L){const q=EQ_L[k];C(E,q.n,q,'in');A(E,q.n,'Building time','s',q,'tm',.1,1e4)}
 const e=(k,st,u,o,key,lo,hi)=>A(E,EQ_L[k].n,st,u,o,key,lo,hi);e('eqshield','Takes','damage',EQ,'SH',0,1e5);e('eqshield','Recharges after','s',EQ,'SW',0,600);e('eqshield','Recharging','a second',EQ,'SR',0,1e4);e('eqlift','One resin lifts for','s',EQ,'FT',.1,600);e('eqstride','Speed','times',EQ,'RUN',1,10);e('eqstride','Jump','m/s upwards',EQ,'JUMP',0,40);
 e('eqwinch','Reach','m',GR,'HR',1,500);e('eqwinch','Reeling speed','m/s',GR,'HV',1,100);e('eqglide','Sinking','m/s',GR,'GV',.1,20);e('eqglide','Speed','times',GR,'GF',1,10);e('eqrange','Reach','m',GR,'RR',1,1000);e('eqfault','Reach','m',GR,'FR',1,1000);e('eqwelds','Reach','m',GR,'WR',0,200);e('eqarcs','Reach of a jump','m',GR,'AR',0,200);e('eqarcs','Damage of a jump','',GR,'AD',0,1e5);e('eqtap','Reach to drones','m',GR,'TR',0,500);e('eqtap','Runs a machine for','s',GR,'TT',0,1e5);
 e('eqdecoy','Heard within','m',GR,'DR',0,1000);e('eqdecoy','Health','',GR,'DH',1,1e6);e('eqdecoy','Lasts','s',GR,'DT',1,1e4);e('eqdecoy','Time to the next','s',GR,'DC',0,1e4);e('eqpatch','Reach','m',GR,'PR',0,500);e('eqmineb','Blast','m',GR,'MB',0,200);e('eqmineb','Damage','',GR,'MD',0,1e5);e('eqflareb','Lasts','s',GR,'FT',1,1e4);
 LB_C.forEach((c,i)=>{if(c){C('Lab','Package of tier '+i,c,'in');A('Lab','Package of tier '+i,'Time','s',c,'tm',.1,1e5)}});
 const F='Enemy buildings';A(F,'Fabricator','Health','',TR,'hp',1,1e7);A(F,'Enemy core','Health','',CORE,'hp',1,1e8)}
// ---------- reading ----------
// "1 Motor + 2 Gear": names as in the game, singular or plural
const GT_IT=new Map();for(const k in IT){const s=esKey(IT[k].n);if(!GT_IT.has(s))GT_IT.set(s,k)}for(const k in IT)if(!GT_IT.has(k))GT_IT.set(k,k);
const gtTxt=c=>Object.entries(c).map(([k,v])=>v+' '+IT[k].n).join(' + ');
function gtCost(s){const o={};for(const p of String(s).split(/[+,;]/)){if(!p.trim())continue;const m=/^\s*(\d+)\s*x?\s+(.+?)\s*$/i.exec(p);if(!m||!(+m[1]>0&&+m[1]<=9999))return null;const n=esKey(m[2]),k=GT_IT.get(n)||GT_IT.get(n.replace(/s$/,''));if(!k||o[k])return null;o[k]=+m[1]}return Object.keys(o).length?o:null}
const gtId=r=>[r.g,r.th,r.st].map(esKey).join('|'),gtRaw=r=>r.get?r.get():r.o[r.k],gtVal=r=>r.cost?gtTxt(r.o[r.k]):Math.round(gtRaw(r)*r.f*1e4)/1e4;
for(const r of GT.L)r.th=r.th.replace(/\u00d7/g,'x'); // plain letters only: Excel garbles others
GT.L=GT.L.filter(r=>{const v=gtRaw(r);return v!==undefined&&v!==null});for(const r of GT.L){r.def=gtVal(r);r.was=r.cost?{...gtRaw(r)}:gtRaw(r)}
function gtPut(r,v){if(r.cost){const c=r.o[r.k];for(const i in c)delete c[i];Object.assign(c,v);return}if(r.set)r.set(v);else r.o[r.k]=v}
function gtUse(text){GT.bad=[];GT.ch=new Map;const M=new Map(GT.L.map(r=>[gtId(r),r])),seen=new Set,R=text?esRows(text):[],H=(R[0]||[]).map(esKey),[g,th,st,va]=['group','thing','stat','value'].map(c=>H.indexOf(c));
 for(const r of GT.L)gtPut(r,r.was);
 if(text&&Math.min(g,th,st,va)<0)GT.bad.push('It needs the columns Group, Thing, Stat and Value');else for(const q of R.slice(1)){const id=[q[g],q[th],q[st]].map(esKey).join('|'),r=M.get(id),nm=[q[th],q[st]].map(s=>String(s||'').trim()).join(', ');if(id==='||')continue;if(!r){GT.bad.push('Unknown row "'+nm+'"');continue}if(seen.has(id)){GT.bad.push('"'+nm+'" is there twice');continue}seen.add(id);
  const s=String(q[va]??'').trim();if(r.cost){const c=gtCost(s);if(!c){GT.bad.push(nm+': "'+s+'" is not a list like "1 Motor + 2 Gear"');continue}if(gtTxt(c)===r.def)continue;gtPut(r,c)}
  else{const v=esNum(s);if(v===null||!(v>=r.lo&&v<=r.hi)||r.int&&v%1){GT.bad.push(nm+': "'+s+'" is not a '+(r.int?'whole ':'')+'number from '+r.lo+' to '+r.hi);continue}if(v===r.def)continue;gtPut(r,v/r.f)}
  GT.ch.set(r,s)}
 if(text)for(const r of GT.L)if(!seen.has(gtId(r)))console.info('stats sheet has no row for',gtId(r));
 // what follows from them
 for(const k of['stwall2','stwall3'])DEF[k].hp=DEF.stwall.hp;for(const t in PRESET){const p=PRESET[t],c={...DEF[p.fr].cost};for(const[k]of p.m)for(const i in MOD[k].cost)c[i]=(c[i]||0)+MOD[k].cost[i];DEF[t].cost=c}
 for(const t in tbs){const e=tbs[t].querySelector&&tbs[t].querySelector('.k');if(e&&DEF[t])e.innerHTML=costStr(DEF[t].cost)}
 // the descriptions tell the built-in numbers: say what is different
 const T=new Map;for(const[r,s]of GT.ch){const o=r.m?MOD[r.m]:r.d?DEF[r.d]:null;if(o&&!r.cost)T.set(o,[...(T.get(o)||[]),r.st.toLowerCase()+' '+s+(r.u&&!/\d/.test(r.u)?' '+r.u:'')])}
 for(const o of[...Object.values(MOD),...Object.values(DEF)]){if(o.d0!==undefined){o.d=o.d0;delete o.d0}if(T.has(o)){o.d0=o.d;o.d+=' Changed in your sheet: '+T.get(o).join(', ').replace(/[<>&]/g,'')+'.'}}
 gtWorld();esTell('gsbad','Stats sheet',GT.bad)}
// things that keep their own full health follow the sheet and stay as healthy as they were
function gtWorld(){const fit=(o,m)=>{if(o&&o.mhp&&o.mhp!==m){o.hp=o.hp/o.mhp*m;o.mhp=m}};if(hq)fit(hq,BAL.hqHp);for(const d of CW.L)d.hp=Math.min(d.hp,d.mhp);for(const b of blds||[])if(b.mods)frameCalc(b);else if(b!==hq&&DEF[b.t])fit(b,DEF[b.t].hp);if(P.dead<=0)P.hp=P.hurtT>BAL.healT?BAL.hp:Math.min(P.hp,BAL.hp);flowDirty=true;pnetT=0}
{const _a=svApply;svApply=function(){const r=_a.apply(this,arguments);gtWorld();return r};
 txWait(fetch('balance/game_stats.csv',{cache:'no-cache',signal:AbortSignal.timeout?AbortSignal.timeout(8000):undefined}).then(r=>{if(!r.ok)throw Error(r.status);return r.text()}).catch(e=>{console.warn('stats sheet not read:',e.message);return null}).then(t=>{gtUse(t);GT.on=1}))}
