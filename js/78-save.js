// ---------- saving and loading (v1.84) ----------
// One saved game per browser, in localStorage 'fs-save1' (a new key: blueprints 'fs-bp' and all settings keys stay as they were).
// {v, gen, at, meta, world:{...}, players:[{id, ...}]}: what belongs to the world and what belongs to a player are kept apart, so more players can join a world later.
// Buildings, wrecks and enemies are written as they are, minus what the game works out again by itself, so fields added later are saved without touching this file:
//   - a field that points at a live building, enemy or fabricator becomes {$b|$e|$n: number}
//   - fields starting with '_' and those in SV_SKIP are left out. Put anything there (or give it a leading '_') that must not be saved.
//   - places are always saved as x,y, never as tile numbers, so the size of the map can change.
// Changing the format: raise SV_V and turn old saves into the new form in svUpgrade().
const SV_KEY='fs-save1',SV_V=1,SV={last:0,at:0,full:false,busy:false};
const SV_SKIP=new Set(['net','fx','tgt','tg','pt','vis','fl','tf','hit','ni']);
// ---- values in and out ----
let svRef=null;const svNum=n=>Number.isInteger(n)?n:Number.isFinite(n)?+n.toFixed(5):n>0?{$i:1}:n<0?{$i:-1}:null;
function svRefs(){svRef=new Map();blds.forEach((b,i)=>svRef.set(b,{$b:i}));enemies.forEach((e,i)=>svRef.set(e,{$e:i}));nests.forEach((n,i)=>svRef.set(n,{$n:i}))}
function svEnc(v,dp){dp=dp|0;if(typeof v==='number')return svNum(v);if(v===null||typeof v==='string'||typeof v==='boolean')return v;if(typeof v!=='object'||dp>9)return undefined;
 const r=dp>0&&svRef.get(v);if(r)return r;if(Array.isArray(v))return v.map(x=>{const e=svEnc(x,dp+1);return e===undefined?null:e});if(v instanceof Set)return{$s:svEnc([...v],dp+1)};
 const q=Object.getPrototypeOf(v);if(q!==Object.prototype&&q!==null)return undefined;const o={};
 for(const k in v){if(k[0]==='_'||SV_SKIP.has(k)||(k==='r'&&v[k]&&typeof v[k]==='object'))continue;const e=svEnc(v[k],dp+1);if(e!==undefined)o[k]=e}return o}
let svAt=(k,i)=>(k==='b'?blds:k==='e'?enemies:nests)[i]; // a shared game numbers them its own way (99-net.js)
function svDec(v){if(v===null||typeof v!=='object')return v;if(Array.isArray(v))return v.map(svDec);if('$b'in v)return svAt('b',v.$b)||null;if('$e'in v)return svAt('e',v.$e)||null;if('$n'in v)return svAt('n',v.$n)||null;if('$s'in v)return new Set(svDec(v.$s));if('$i'in v)return v.$i*Infinity;
 const o={};for(const k in v)if(k!=='__proto__')o[k]=svDec(v[k]);return o}
// a building is saved as what makes it differ from a new one of its kind in that place (a belt is about 30 letters)
function svB(b){const o=svEnc(b),n=svEnc(mk(b.t,b.x,b.y,b.d)),d={t:b.t,x:b.x,y:b.y,d:b.d};for(const k in o)if(!(k in d)&&JSON.stringify(o[k])!==JSON.stringify(n[k]))d[k]=o[k];const gone=Object.keys(n).filter(k=>!(k in o));if(gone.length)d.$x=gone;return d}
const PW_OLD=[]; // the power hookups of older games: 98-unpowered.js
const svMods=b=>{if(b.mods){const h=b.mods.filter(m=>m.k==='power'&&m.vx);if(h.length)PW_OLD.push([b,h]);b.mods=b.mods.filter(m=>MOD[m.k]&&m.vx);frameCalc(b)}if(b.preset&&!DEF[b.preset])b.preset=null;return b};
function svNewB(d){if(!DEF[d.t])return null;const b=mk(d.t,d.x,d.y,d.d),o=svDec(d);for(const k of o.$x||[])delete b[k];delete o.$x;return Object.assign(b,o)}
const svBits=a=>{let s='';for(let i=0;i<a.length;i+=8){let c=0;for(let j=0;j<8;j++)if(a[i+j])c|=1<<j;s+=String.fromCharCode(c)}return btoa(s)},svUnbits=(s,a)=>{const r=atob(s);for(let i=0;i<a.length;i++)a[i]=r.charCodeAt(i>>3)>>(i&7)&1;return a};
// ---- the whole game ----
const SV_W={mapSeed:[()=>mapSeed,v=>mapSeed=v],seed:[()=>seed,v=>seed=v],time:[()=>time,v=>time=v],hour:[()=>grsHour(),v=>grsSetHour(v)],inv:[()=>inv,v=>inv=v],deliv:[()=>deliv,v=>deliv=v],tier:[()=>tier,v=>tier=v],pollution:[()=>pollution,v=>pollution=v],
 waveN:[()=>waveN,v=>waveN=v],waveT:[()=>waveT,v=>waveT=v],warned:[()=>warned,v=>warned=v],kills:[()=>kills,v=>kills=v],hqBurn:[()=>hqBurn,v=>hqBurn=v],hqF:[()=>hqF,v=>hqF=v],wbQ:[()=>wbQ,v=>wbQ=v.filter(k=>WB[k])],wbP:[()=>wbP,v=>wbP=v],wbO:[()=>wbO,v=>{if(v&&v.a&&v.b&&v.t)wbO=v}],beltHalf:[()=>beltHalf,v=>beltHalf=v],
 spawnQ:[()=>spawnQ,v=>spawnQ=v],plan:[()=>plan,v=>plan=v&&v.filter(Boolean)],raidThreat:[()=>TH.raid,v=>TH.raid=v||0],ev:[()=>1,()=>{}]}; // the first two of these point at fabricators
// what one player has: place, health, backpack, tutorial progress
const svPlayer=()=>{const t=svEnc(TUT);delete t.seed;delete t.html;delete t.shown;return{id:'p1',P:svEnc(P),pack:svEnc(pack),tut:t}};
// the starting area is saved whole. Further out only what differs from what the seed makes: ore that was mined there, [x, y, left]
function svTerrain(){const o=[],a=new Uint8Array(HW*HH);for(let i=0;i<a.length;i++)a[i]=rock.get((i/HW|0)*W+i%HW)?1:0;const od=new Map(oreD);for(const c of chunks.values())chOre(c,od);for(const n of homeN){const q=ore.get(n[1]*W+n[0]);o.push(q?[n[0],n[1],q.t,q.a]:[n[0],n[1]])}return{w:HW,h:HH,rock:svBits(a),nodes:o,gen:!RG.on?2:RG.dep?GEN_V:3,keep:RG.on?[...RG.keep]:[],spare:RG.spare,solo:[...RG.solo],built:RG.built,flat:PL.on?0:1,wild:[...od].map(([i,a])=>[tX(i),tY(i),a])}}
function svSetTerrain(t){if(t.w!==HW||t.h!==HH||t.gen>GEN_V)throw new Error('map size');const a=svUnbits(t.rock,new Uint8Array(HW*HH));rock=new TileMap();for(let i=0;i<a.length;i++)if(a[i])rock.set((i/HW|0)*W+i%HW,1);nodes.length=0;ore=new TileMap();for(const[x,y,k,a]of t.nodes){nodes.push([x,y]);if(k)ore.set(y*W+x,{t:k,a})}RG.on=t.gen>=3&&!t.flat;RG.dep=!(t.gen<4);RG.keep=new Set(t.keep||[]);RG.spare=t.spare||[];RG.solo=new Set(t.solo||[]);RG.built=t.built||[];chNdS=null;RG.seed=null;plMake(!t.flat);chReset(new Map((t.wild||[]).map(([x,y,a])=>[y*W+x,a])))}
function svMake(){svRefs();const w={};for(const k in SV_W)w[k]=svEnc(SV_W[k][0](),1);w.terrain=svTerrain();w.hq=svEnc(hq);w.blds=blds.map(b=>b===hq?0:svB(b));w.nests=nests.map(n=>svEnc(n));w.enemies=enemies.map(e=>svEnc(e));w.designs=evDesigns();
 const at=new Map();for(const[k,q]of wrecks){if(!at.has(q))at.set(q,[]);if(typeof k==='number')at.get(q).push([tX(k),tY(k)])}
 w.wrecks=[...at].map(([q,c])=>{const o=svEnc(q);if(q.src)o.src=svB(q.src);return[o,c]});
 return{v:SV_V,at:Date.now(),meta:{wave:waveN,time:Math.round(time),blds:blds.length-1},world:w,players:[svPlayer()]}}
const svUpgrade=s=>s; // old formats become the current one here
function svApply(s){wbAll=true;s=svUpgrade(s);const w=s.world;mapSeed=w.mapSeed;const old=!(w.terrain.gen>=2);if(old){plMake(true);w.terrain.flat=plFree([...w.blds,...w.wrecks.map(q=>q[0])].filter(Boolean).map(d=>[d.x,d.y,...(d.fw?[d.fw,d.fh]:fpOf(d.t,d.d))]))?0:1} // from before the plateau (v1.88)
 if(!(w.terrain.gen>=3)&&!w.terrain.flat){const far=(x,y)=>x<-FM||y<-FM||x>=HW+FM||y>=HH+FM;if(![...w.blds,...w.wrecks.map(q=>q[0])].some(d=>d&&(far(d.x,d.y)||far(d.x+(d.fw||1),d.y+(d.fh||1))))){w.terrain.gen=GEN_V;w.terrain.wild=(w.terrain.wild||[]).filter(q=>!far(q[0],q[1]))}} // from before the regions (v1.91): they appear, unless something is built out there
 if(w.terrain.gen===3){const k=new Set();for(const d of[...w.blds,...w.wrecks.map(q=>q[0])])if(d)for(const a of[0,d.fw||5])for(const b of[0,d.fh||5])k.add(chK(Math.floor((d.x+a)/CS),Math.floor((d.y+b)/CS)));w.terrain.keep=[...k];w.terrain.gen=4} // from before the regions' own deposits (v2.03): they appear in every chunk where nothing is built
 if(w.terrain.gen>=4&&w.terrain.gen<=14){w.terrain.spare=[...w.blds,...w.wrecks.map(q=>q[0])].filter(d=>d&&(d.x<-FM||d.y<-FM||d.x>=HW+FM||d.y>=HH+FM)).map(d=>{const q=d.fw?[d.fw,d.fh]:fpOf(d.t,d.d);return[Math.floor(d.x),Math.floor(d.y),Math.ceil(q[0]),Math.ceil(q[1])]});w.terrain.gen=15} // landmarks block their true shape (v2.04), Parasol Reef (v2.05) and Giants' Rest (v2.06) stand in thickets, Glass Surf (v2.11) has fronts and hollows: none may stand in what is already built, and no valley, lake or pond (v2.23) may cut into it
 if(w.terrain.gen===15){const k=new Set(),L=[...w.blds,...w.wrecks.map(q=>q[0])].filter(Boolean).map(d=>{const q=d.fw?[d.fw,d.fh]:fpOf(d.t,d.d);return[Math.floor(d.x),Math.floor(d.y),Math.ceil(q[0]),Math.ceil(q[1])]}).concat((w.st||[]).map(p=>[p[1],p[2],2,2]));for(const[x,y,a,b]of L)for(const u of[0,a])for(const v of[0,b])k.add(chK(Math.floor((x+u)/CS),Math.floor((y+v)/CS)));
  const st=(w.terr&&w.terr.st)||{};for(const q in st)if(st[q]&&st[q].p)k.add(chK(Math.floor(st[q].p[0]/CS),Math.floor(st[q].p[1]/CS)));for(const q of['got','seen'])for(const c in(w.ruins&&w.ruins[q])||{})k.add(chK(...c.split(',').map(Number)));
  w.terrain.solo=[...k];w.terrain.built=L.filter(([x,y])=>x<-FM||y<-FM||x>=HW+FM||y>=HH+FM);w.terrain.wild=(w.terrain.wild||[]).filter(q=>k.has(chK(Math.floor(q[0]/CS),Math.floor(q[1]/CS))));w.terrain.gen=16} // from before the clusters of ore (v2.73): they appear, except in chunks where something is built, a fabricator stands or a ruin was found
 svSetTerrain(w.terrain);for(const d of[...w.blds,...w.wrecks.flatMap(q=>q[1].map(([x,y])=>({x,y})))])if(d)for(const k of[0,5])chLoad(Math.floor((d.x+k)/CS),Math.floor((d.y+k)/CS)); // land first: buildings look at the ore under them
 wrecks=new Map();
 evRestore(w.designs);nests=w.nests.map(svDec);const q=w.hq;delete q.t;blds=[hq];
 // two passes, so that things may point at each other
 const L=w.blds.map(d=>d===0?hq:svNewB(d));Object.assign(hq,svDec(q));enemies=w.enemies.map(e=>EN[e.t]?svDec(e):null).filter(Boolean);const adopt=old&&PL.on;
 grid=new TileMap();LG=new TileMap();EVL.clear();for(let y=hq.y;y<hq.y+hq.fh;y++)for(let x=hq.x;x<hq.x+hq.fw;x++)grid.set(y*W+x,hq);
 blds=L.filter(Boolean);for(const b of blds){if(b===hq)continue;svMods(b);
  if(BELTY[b.t])laneOn(b);else bOn(b)}
 for(const[o,c]of w.wrecks){if(!DEF[o.of])continue;const src=o.src&&svNewB(o.src);delete o.src;const k=svDec(o);if(src){src.dead=true;k.src=svMods(src)}if(k.mods)k.mods=k.mods.filter(m=>MOD[m.k]);if(BELTY[k.of])wrecks.set(laneKey(k.x,k.y),k);for(const[x,y]of c)wrecks.set(y*W+x,k)}
 TH.raid=0;LQ.L=[];for(const k in SV_W)if(k in w)SV_W[k][1](svDec(w[k]));if(!('hour'in w))grsSetHour(DAWN);for(const k in WB)inv[k]=inv[k]||0;spawnQ=spawnQ.filter(q=>EN[q.t]);evModern();if(plan&&!plan.length)plan=null;if(adopt)plAdopt();
 const p=s.players[0];Object.assign(P,svDec(p.P));pack=svDec(p.pack);tutInit();Object.assign(TUT,svDec(p.tut),{on:TUT.on,shown:-1});
 pnets=[];pnLinks=[];pnetT=0;sel=null;orderDirty=flowDirty=groundDirty=true;flowT=0;chLast='';chTick();if(!w.ev)evAdopt();lfScan()}
// ---- storage ----
function svRead(){try{const s=JSON.parse(localStorage.getItem(SV_KEY)||'null');return s&&s.v>=1&&s.v<=SV_V&&s.world&&s.players?s:null}catch(e){return null}}
function saveGame(say){if(!started||over||SV.busy)return false;try{localStorage.setItem(SV_KEY,JSON.stringify(svMake()));SV.last=performance.now();SV.full=false;if(say)toast('Game saved');return true}
 catch(e){console.error('save failed:',e);if(say||!SV.full){SV.full=true;toast('Could not save: '+(e&&/quota/i.test(e.name+e.message)?'this browser\'s storage is full':'something went wrong'),1)}return false}finally{svRef=null}}
// the run is over (lose() in 05-sim.js): its save goes. A save of another world stays
function svDrop(){const s=svRead();if(s&&s.world.mapSeed===mapSeed)try{localStorage.removeItem(SV_KEY)}catch(e){}}
// puts the saved game into a fresh world; false = it could not be read (it is kept, under another key)
function loadGame(s){if(!s)return false;const raw=JSON.stringify(s);try{SV.busy=true;svApply(s);return true}catch(e){console.error('load failed:',e);try{localStorage.setItem(SV_KEY+'-bad',raw)}catch(_){}newGame();return false}finally{SV.busy=false;SV.last=performance.now()}}
// timers that compare against the game clock start over with every game
{const _svNew=newGame;newGame=function(){_svNew.apply(this,arguments);weldMsgT=0;lastBrown=-99;HQD.warn=-99;if(typeof MU!=='undefined')MU.hold=-99;SV.last=performance.now()}}
// saves by itself: every minute while no drones are about (at the latest after five), when you pause, and when the page is hidden or closed
function svTick(){if(!started||over||paused)return;const a=performance.now()-SV.last;if(a>300000||(a>60000&&!enemies.some(e=>!e.gd)&&!spawnQ.length))saveGame()}
setInterval(svTick,2000);addEventListener('pagehide',()=>saveGame());document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame()});
$('bP').addEventListener('click',()=>{if(paused)saveGame()});
{const b=document.createElement('button');b.id='bSv';b.textContent='Save';b.title='Save now (it also saves by itself every minute)';b.onclick=()=>saveGame(1);$('bP').before(b)}
// ---- start card: continue, or start over (asks once more, because there is one saved game) ----
const svAgo=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' days ago'};
function saveUI(){const go=$('go'),s=svRead();if(!go||!s)return;const c=document.createElement('button');c.id='cont';c.innerHTML=`Continue <small>raid ${+s.meta.wave||0} <span class="lg">· ${Math.floor(s.meta.time/60)} min played </span>· saved ${svAgo(s.at)}</small>`;c.onclick=()=>begin(svRead());go.before(c);
 const txt=over?go.textContent:'Start a new game';go.textContent=txt;go.classList.add('alt');let ask=false;go.onclick=()=>{if(!ask){ask=true;go.textContent='Replace your saved game? Press again';setTimeout(()=>{ask=false;go.textContent=txt},4000);return}begin()}}
{const _so=showOv;showOv=function(){_so.apply(this,arguments);saveUI()}}
