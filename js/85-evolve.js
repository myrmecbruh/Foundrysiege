// ---------- evolving enemies without classes ----------
// [gospel, Dec 24] No enemy classes: every enemy is a design made of traits, and every trait costs Threat. A fabricator spends its Threat on the traits that did well
//   and saves by giving up the ones that did not. Several designs in every raid, so there is something to compare. Results count for less and less as they age, without steps.
//   Bodies are grown from the genes between raids (88-grow.js). The gene list, prices and all numbers are Claude's proposal, all in EV, evStats and evParts.
// A design is an entry of EN like any other kind ({hp,spd,...}) under its own name (d1, d2...), so e.t, spawnQ and the rest of the game need no special case. It is saved with the world.
//   g    26 genes 0..1 in the order of GROW.GENES. arch, front and splay are looks only: they cost nothing and drift. pack, wary, hunt, dodge, climb, flee and heal are behaviour
//        spit and volt are weapons that reach far (99-ranged.js). After them any number of parts, 8 numbers each (GROW.PKEY): segments, heads, legs and limbs that can grow anywhere, also on each other
//   app  what it goes for: '' = nearest way to the HQ (flyers: generators, then guns), 'power', 'guns', 'belts', 'ghosts', 'drones' (99-hunt.js)
// A fabricator keeps its family in n.ev: {id, gen, obs, mem, next, bank, said}
//   obs  what designs achieved: W = Threat spent on it, A = what it achieved, both fading. A/W is what one point brought
//   mem  damage taken from guns, arc towers and the Zapper, fading too
const EV={half:900,kinds:6,lab:.25,cap:.4,capMin:1.3,mut:.3,step:.14,appMut:.1,trust:2,kin:.3,add:.1,dup:.1,del:.14,see:.3,kill:2,near:.5,niche:.25,one:.22};
const EV_APP=['','power','guns','belts','ghosts','drones'],EV_GN=GROW.GENES,evR=Math.random,evC=(v,m=1)=>Math.max(0,Math.min(m,v)),evN=()=>{let u=0;for(let i=0;i<6;i++)u+=evR();return(u-3)/.707},EV_N=EV_GN.length,EV_P=GROW.PKEY.length;
const evX=g=>{const o=[];for(let i=EV_N;i+EV_P<=g.length;i+=EV_P)o.push(g.slice(i,i+EV_P));return o},evFix=g=>{if(g.length===16)return g.concat(Array(EV_N-16).fill(0));const k=(EV_N-g.length%EV_P+EV_P*3)%EV_P;/* genes it lacks */return k?[...g.slice(0,EV_N-k),...Array(k).fill(0),...g.slice(EV_N-k)]:g}; // designs from before v2.22 have 16 genes, from before v3.46 19 and then their parts, from before v3.50 20, from before v3.60 21, from before v3.78 23, from before v3.79 25. The next gene needs another way: 8 missing ones look like a part
const evO=g=>{const o=Object.fromEntries(EV_GN.map((k,i)=>[k,g[i]||0]));o.x=evX(g).map(q=>Object.fromEntries(GROW.PKEY.map((k,i)=>[k,q[i]])));return o};
// what the first fabricators start from: roughly the old Stalker, Wraith and Colossus
//          size long bulk front arch neck tail legs legL legW splay wing jaw arm spike plate
const EV_OLD=[[.33,.45,.35,.5,.35,.3,.3,.75,.5,.25,.5,0,.5,0,0,0],[.36,.55,.15,.4,.1,.4,.55,0,.4,.2,.4,.8,.4,0,0,0],[.86,.3,.75,.75,.6,.15,0,.5,.45,.8,.35,0,.35,.5,0,.25]].map(evFix);
// ---- what traits do and what they cost ----
// a trait too small to be seen on the body does nothing and costs nothing (the limits are the grower's)
const evT=(v,min)=>v>min?v:0;
// what the free parts add up to: s segments, h heads, l legs (pairs), b limbs, r how far the longest limb reaches
const evSum=p=>{const m={s:0,h:0,l:p.xl,lc:0,b:0,r:0};for(const q of p.X){if(q.k===0)m.s+=q.n*q.size*(.5+.5*q.len);else if(q.k===1)m.h+=q.n*q.size;else if(q.k===2)m.lc+=q.n/2*(.5+q.len);else{m.b+=q.n*q.size*(.75+.4*q.len);m.r=Math.max(m.r,q.len*(.4+.6*q.size))}}return m};
// prices and effects come from the user's sheet balance/enemy_traits.csv (84-enemy-sheet.js): every trait by its row name, with how strong it is here (0..1, or how many)
//   [strength, for the price if it differs, for the reach if it differs]
function evHas(o,p,x){const f=p.fly,see=k=>evT(o[k],EV.see);return{'plain body':[1],bulk:[o.bulk],length:[o.long],'thick legs':[o.legW],'pair of legs':[f?0:p.legs],'long legs':[f?0:o.legL,f?0:p.legs*o.legL],flight:[f?1:0],'big wings':[f?o.wing:0],'wing stubs':[f?0:o.wing],
 jaws:[evT(o.jaw,.25)],'blade arms':[evT(o.arm,.3)],'armour plates':[evT(o.plate,.2)],'lightning spikes':[evT(o.spike,.3)],tail:[evT(o.tail,.2)],neck:[o.neck],'moving in packs':[see('pack')],'avoiding turrets':[see('wary')],'hunting you':[see('hunt')],dodging:[see('dodge')],climbing:[f?0:see('climb')],retreating:[see('flee')],healing:[see('heal')],'spitting metal':[see('spit')],'lightning strike':[see('volt')],'radar ping':[see('ping')],
 'extra segment':[x.s],'extra head':[x.h],'extra limb':[x.b,x.b,x.r],'extra legs':[x.l,x.lc]}}
// what the fabricators talk about: a part and the rows it is made of. How its price grows with size: a like the body, m less (behaviour), k in step
const EV_PR={'extra segments':['a','extra segment'],'extra heads':['a','extra head'],'extra legs':['a','extra legs'],'extra limbs':['a','extra limb'],'moving in packs':['m','moving in packs'],'avoiding turrets':['m','avoiding turrets'],'hunting you':['m','hunting you'],dodging:['m','dodging'],climbing:['m','climbing'],retreating:['m','retreating'],healing:['m','healing'],body:['a','plain body','bulk','length','thick legs'],legs:['a','pair of legs','long legs'],wings:['k','flight','big wings'],'wing stubs':['a','wing stubs'],jaws:['a','jaws'],'blade arms':['a','blade arms'],'armour plates':['a','armour plates'],'lightning spikes':['a','lightning spikes'],'spitting metal':['a','spitting metal'],'lightning strike':['a','lightning strike'],'radar ping':['a','radar ping'],tails:['a','tail'],necks:['a','neck']};
function evParts(o,p=GROW.plan(o),H=evHas(o,p,evSum(p))){const k=p.z/.78,big=esR('giant size'),a=k**esR('size price growth')*(k>big?(k/big)**esR('giant extra price'):1),/* no limit to size, but beyond what one raid could ever pay (v3.47) it gets dearer still */F={a,k,m:a**esR('behaviour price growth')},out={};
 for(const n in EV_PR){const[f,...L]=EV_PR[n];out[n]=F[f]*L.reduce((s,t)=>s+ES.T[t].c*(H[t][1]??H[t][0]),0)}out.wings+=out['wing stubs'];delete out['wing stubs'];return out}
const EV_MANY=['extra segment','extra head','extra limb','extra legs'],EV_WALK=['pair of legs','long legs','big wings']; // parts there can be many of slow it down less and less; the speed of legs and wings is worked out by itself
function evStats(g,app){const o=evO(g),p=GROW.plan(o),k=p.z/.78,fly=p.fly,x=evSum(p),H=evHas(o,p,x),T=ES.T,parts=evParts(o,p,H),L=p.legs+x.l,leg=T['pair of legs'].v/100,sum=(c,i=0)=>{let s=0;for(const t in H)s+=T[t][c]*(H[t][i]??H[t][0]);return s};
 const walk=L?Math.max(.1,.66+leg*(Math.min(3,L)+.375*Math.min(4,Math.max(0,L-3))))*Math.max(.1,.7+T['long legs'].v/100*o.legL):.62;
 let sp=1.06,slow=1,wait=1,reach=0;for(const t in H){const h=H[t][0],v=T[t].v/100*h;if(!EV_WALK.includes(t)){if(v<0&&EV_MANY.includes(t))slow-=v;else sp*=Math.max(.1,1+v)}wait*=Math.max(.1,1+T[t].w/100*h);reach=Math.max(reach,T[t].r*(H[t][2]??h))}
 const arm=evT(o.arm,.3);
 return{hp:k*k*Math.max(3,sum('hp')),spd:(fly?esR('flying speed')/2*Math.max(.1,1+T['big wings'].v/100*o.wing):esR('walking speed')/2*walk)*k**-.45*sp/slow,dmg:k**1.6*Math.max(.5,sum('b')),rate:.6*k**.55*Math.max(.1,wait),
  r:.3*k**.67+reach/2*k,k:fly?1.2+.4*p.z:.5+.75*p.z,hr:.45+(.62+.05*Math.min(4,x.s+x.h))*p.z,h:fly?EH.fly:Math.max(.35,p.H+p.R*.4),fly:fly?1:0,tall:Math.max(1,Math.min(6,Math.round((p.H+p.R+(.5*o.neck+.7*arm)*p.z)*1.35))),
  gun:Math.max(.05,1-sum('gun')/100),arc:Math.max(.05,1-sum('arc')/100),like:fly?'fly':p.z>1.45?'brute':'crawl',parts,cost:Math.max(esR('cheapest enemy'),Object.values(parts).reduce((a,b)=>a+b,0)),g,app,z:p.z,
  pack:H['moving in packs'][0],wary:H['avoiding turrets'][0],see:sum('see')/2,dodge:H.dodging[0],climb:H.climbing[0],flee:H.retreating[0],heal:H.healing[0],spit:H['spitting metal'][0],volt:H['lightning strike'][0],ping:H['radar ping'][0]}}
// ---- the designs in the game ----
const EVD={n:0,ask:new Set,wk:null};
function evAdd(id,g,app){const s=EN[id]=evStats(g,app);EH[id]=s.h;const L=s.like,big=L==='brute',b=DL_FOE[L];FOE_KIND[id]=FOE_KIND[L];DL_FOE[id]=[s.fly?-.3:s.h*.9,b[1]*(.7+.3*s.z),b[2]];return id}
const evNew=(g,app)=>{while(EN['d'+(++EVD.n)]||nests.some(n=>n.ev&&n.ev.obs&&n.ev.obs.some(o=>o.t==='d'+EVD.n)));return evAdd('d'+EVD.n,g.map(v=>Math.round(v*100)/100),app)};
let evUsed=alive=>{const u=new Set;for(const e of enemies)u.add(e.t);for(const q of spawnQ)u.add(q.t);for(const n of nests)if(n.ev&&n.ev.next)for(const q of n.ev.next)u.add(q.t);for(const[,v]of suAll())if(v.goal.t)u.add(v.goal.t);if(!alive&&typeof EF!=='undefined')for(const c of EF.dead)u.add(c.k);return u};
const evDesigns=()=>[...evUsed(1)].filter(t=>EN[t]&&EN[t].g).map(t=>[t,EN[t].g,EN[t].app]);
function evDrop(t){foeFree(t);for(const o of[EN,EH,FOE_KIND,DL_FOE,EF_SET,EF_FEET,EF_STAIN,MK_SH,FXD_HEAD.anim])delete o[t];EVD.ask.delete(t)}
function evTidy(){const u=evUsed();for(const t in EN)if(EN[t].g&&!u.has(t))evDrop(t)}
function evRestore(L){for(const t in EN)if(EN[t].g)evDrop(t);if(typeof EF!=='undefined')EF.dead=[];for(const[t,g,a]of L||[])if(Array.isArray(g)&&g.length>=16){evAdd(t,evFix(g),a);EVD.n=Math.max(EVD.n,+t.slice(1)||0)}}
// saves from before v2.12: the three old kinds become the designs the families start from
function evModern(){const m={};for(const q of[...enemies,...spawnQ])if(q.t==='crawl'||q.t==='fly'||q.t==='brute'){q.t=m[q.t]||(m[q.t]=evNew(EV_OLD[{crawl:0,fly:1,brute:2}[q.t]],''));delete q.g;delete q.sp}}
// ---- bodies: grown by a worker while you play, long before they are needed. Until one is ready a drop of metal stands in ----
const EV_LIKE={crawl:'stalker',fly:'wraith',brute:'colossus'}; // whose puddle and shadow picture it borrows
function evBody(t,b){if(!EN[t]||!EN[t].g||FOE.K[t])return;foeGrown(t,b);const s=EN[t],k=s.z,o=evO(s.g),L=EV_LIKE[s.like],q=EF_STAIN[L],z0={stalker:.78,wraith:1,colossus:2.2}[L],pk=Math.max(.45,k/z0),n=b.feet.length;
 // prints: how thick the foot is and how much weight stands on it. Legless bodies draw a trail as wide as their belly
 const load=n?evC((s.hp/30/n*4-.35)/9):evC((k-.5)/2),th=k*(.028+.075*o.legW),pr=!n?2:th*(1+load)>.13?1:0,half=pr===2?k*(.15+.2*o.bulk)*2:pr?Math.max(.34,Math.min(1.25,5*th*(1+.35*load))):Math.max(.17,Math.min(.55,8.6*th));
 FXD_HEAD.anim[t]=b.anim;EF_FEET[t]=b.feet;EF_SET[t]={pr,half,load,step:b.walk*.5,life:pr===2?16:16+34*load,stay:8+3.5*k,sink:.05+.06*k,sz:.65*k,puddle:'puddle_'+L,pk};EF_STAIN[t]=[q[0]*pk,q[1]*pk,q[2]*pk];
 MK_SH[t]=[MK_SH[L][0]*pk,MK_SH[L][1],L];FOE_KIND[t]=t}
function evGrow(){if(!FOE.ok)return;for(const n of nests)if(n.ev)for(const q of n.ev.next||[])evAsk(q.t);for(const q of spawnQ)evAsk(q.t);for(const e of enemies)evAsk(e.t);for(const[,v]of suAll())evAsk(v.goal.t)}
function evAsk(t){const s=EN[t];if(!s||!s.g||FOE.K[t]||EVD.ask.has(t))return;if(EVD.wk===null)try{EVD.wk=new Worker('js/88-grow.js');EVD.wk.onmessage=e=>evBody(e.data.id,e.data.b);EVD.wk.onerror=e=>{console.warn('body worker off:',e.message);EVD.wk=false;EVD.ask.clear()}}catch(e){EVD.wk=false}
 if(EVD.wk){EVD.ask.add(t);EVD.wk.postMessage({id:t,g:evO(s.g)})}else if(!EVD.busy){EVD.busy=1;setTimeout(()=>{EVD.busy=0;if(EN[t])evBody(t,GROW.grow(evO(EN[t].g)))},30)}} // no worker: here, one at a time
// ---- a family ----
// What a fabricator knows that never fought [gospel, Jan 2: "What its neighbours learned"]: the results of the three nearest that know anything, EV.near of them at most and less the further off they are,
// so its own soon count for more and it goes its own way. Nothing is sent out for it: it learns what to make, it still pays with its own Threat
function evHeir(n){if(n.cx===undefined)return[];const L=[],far=(x,y)=>Math.hypot(x-n.cx,y-n.cy),add=(x,y,v)=>{if(v&&v.obs&&v.obs.length)L.push([far(x,y),v.obs])};
 for(const q of nests)if(q!==n&&!(n.terr&&q.terr===n.terr)&&(q.cx!==n.cx||q.cy!==n.cy))add(q.cx,q.cy,q.ev);if(typeof TR!=='undefined')for(const k in TR.st){const s=TR.st[k];if(s.p&&!s.dead&&k!==n.terr&&s.ev)add(s.p[0]+.5,s.p[1]+.5,s.ev)}
 return L.sort((a,b)=>a[0]-b[0]).slice(0,3).flatMap(([d,obs],_,a)=>{const w=EV.near/a.length/(1+d/150);return obs.map(o=>{const c={t:null,g:o.g.slice(),a:o.a,W:o.W*w,A:o.A*w};if(o.K){c.K={};for(const z in o.K)c.K[z]=o.K[z].map(x=>x*w)}return c})}).filter(o=>o.W>.02)}
function evFam(n){if(!n.ev||!n.ev.obs){n.ev={id:1+nests.reduce((m,q)=>Math.max(m,q.ev?q.ev.id:0),enemies.reduce((m,e)=>Math.max(m,e.fam||0),0)),gen:0,obs:evHeir(n),mem:{gun:0,arc:0,zap:0},next:null,bank:0,said:null}}for(const o of n.ev.obs)o.g=evFix(o.g);return n.ev}
{const _s=spawn;spawn=function(t,n){_s(t,n);if(!n||!n.nest||!EN[t].g)return;const e=enemies[enemies.length-1];e.fam=evFam(n).id;{const q=(n.ev.next||[]).find(q=>q.t===t);if(q&&q.f)e.grp=q.f}e.d0=Math.max(1,Math.hypot(e.x-hq.cx,e.y-hq.cy))}}
// ---- what one achieves: damage that matters to the factory, and how much bite it brought how close ----
// What counts how much is the user's ranking [gospel, Jan 1]: the Anvil, drones, other buildings, the player, closeness; here as multiples of a building. Within buildings: power counts half more, belts half, walls and ghosts little [slop]
const EVW={hq:4,drone:2,you:.4,near:.8},evPow=b=>b.t==='gen'||b.t==='pole'||!!b.mods&&b.mods.some(m=>(m.k==='gencore'||m.k==='relay')&&!m.ghost);
const evWorth=b=>b===hq?EVW.hq:b.ghost?.2:b.t==='wall'?.2:BELTY[b.t]&&!b.mods?.5:evPow(b)?1.5:1;
// a drone hurt by e: what it loses, and as much as 50 damage more if that is its end
const evDrone=(e,d,a,hp)=>{if(e.fam&&hp>0){const was=e.did||0;e.did=was+EVW.drone*(Math.min(a,hp)+(d.hp<=0?50:0));pgLed(e,'d',was)}};
const evGot=e=>{const s=EN[e.t];return Math.min(6*s.cost,(e.did||0)/100)+evC(1-(e.near??e.d0)/e.d0)*.5*EVW.near*s.dmg/s.rate/13.3};
{const _d=damage;damage=function(b,d,src){if(src&&src.fam&&d>0&&!b.dead){src.did=(src.did||0)+d*evWorth(b);const w=evWorth(b),r=_d.apply(this,arguments);if(b.dead&&!b.ghost)src.did+=25*w;return r}return _d.apply(this,arguments)};
 const _p=hurtPlayer;hurtPlayer=function(d,e){if(e&&e.fam&&P.dead<=0)e.did=(e.did||0)+d*EVW.you;return _p.apply(this,arguments)};
 const _u=updEnemy;updEnemy=function(e,dt){evMove(e,_u,dt);if(e.fam){const d=Math.hypot(e.x-hq.cx,e.y-hq.cy);if(!(e.near<d))e.near=d}};
 const _h=hurt;hurt=function(t,d,src){const s=!t.nest&&EN[t.t];if(!s||!s.g)return _h.apply(this,arguments);const n=nests.find(n=>n.ev&&n.ev.id===t.fam),was=t.dead;
  if(!was)evFire(t,d,src);if(src==='gun')d*=s.gun;else if(src==='arc')d*=s.arc;_h.call(this,t,d,src);if(t.dead&&!was&&n)evScore(t,n.ev)}}
// what it took to bring one down: all the fire spent on it, by weapon, misses it was meant for included (99-shots.js). What is beyond its last health does not count
const evArm=src=>src==='burn'||src==='fire'?'fire':src;
function evFire(t,d,src){const k=evArm(src),s=EN[t.t];if(!k||!s||!s.g||!(d>0)||!(t.hp>0))return;const m=k==='gun'?s.gun:k==='arc'?s.arc:1,f=t.fh=t.fh||{};f[k]=(f[k]||0)+Math.min(d,t.hp/Math.max(.05,m))}
function evScore(e,v){const s=EN[e.t];if(e.done||!s||!s.g||!v.obs)return;e.done=1;let o=v.obs.find(o=>o.t===e.t);if(!o)v.obs.push(o={t:e.t,g:s.g,a:s.app,W:0,A:0});o.W+=s.cost;o.A+=evGot(e);
 if(e.fh&&!(e.hp>0)){let all=0;for(const k in e.fh)all+=e.fh[k];o.K=o.K||{};for(const k in e.fh){const q=o.K[k]=o.K[k]||[0,0],x=e.fh[k]/all;q[0]+=s.cost*x;q[1]+=all*x}}}
// results fade all the time, by half every EV.half seconds: the older, the less they say
function evFade(v,dt){const f=2**(-dt/EV.half);for(const o of v.obs){o.W*=f;o.A*=f;for(const k in o.K){o.K[k][0]*=f;o.K[k][1]*=f}}for(const k in v.mem)v.mem[k]*=f;v.obs=v.obs.filter(o=>o.W>.02)}
// ---- how it moves ----
// packs: those ahead slow down and those behind hurry, until the middle of the pack is EV_RUSH tiles from the HQ. They never stop, so a raid always arrives
const EV_RUSH=20,EV_SK={t:-9,L:[],flow:null,of:null,key:'',c:{}};
function evPacks(){const m=new Map;for(const e of enemies){const p=EN[e.t].pack;e.sp=1;if(!p||e.dead||!e.fam)continue;const id=e.fam+':'+(e.grp||0),q=m.get(id)||[];q.push([e,p,Math.hypot(e.x-hq.cx,e.y-hq.cy)]);m.set(id,q)}
 for(const q of m.values()){const c=q.reduce((a,r)=>a+r[2],0)/q.length;if(c>EV_RUSH)for(const[e,p,d]of q)e.sp=Math.max(1-.65*p,Math.min(1+.15*p,1+p*(d-c)*.06))}}
// avoiding turrets: the way to the HQ once more, but every tile a standing turret covers is dear. Each one decides at birth, as likely as its gene is strong
const evGuns=()=>{const o=[];for(const b of blds)if(b.mods&&!b.ghost&&!b.dead){const a=k=>b.mods.some(m=>m.k===k&&!m.ghost&&!m.ko),R=a('gun')?gunR(b):a('arc')?TUR.arc.R:a('flame')?TUR.flame.R:0;if(R)o.push([b.cx,b.cy,R])}return o};
function evDear(){const S1=EV_SK;if(Math.abs(time-S1.t)>1){S1.t=time;S1.L=evGuns();const k=S1.L.join(';');if(k!==S1.key){S1.key=k;S1.flow=S1.add=null;S1.c[1]=null}}if(!S1.L.length)return null;
 if(!S1.add){const add=S1.add=new Float32Array(FW*FHH);for(const[x,y,R]of S1.L)for(let j=Math.max(0,Math.floor(y-R)+FM);j<=Math.min(FHH-1,y+R+FM);j++)for(let i=Math.max(0,Math.floor(x-R)+FM);i<=Math.min(FW-1,x+R+FM);i++)if((i-FM+.5-x)**2+(j-FM+.5-y)**2<=R*R)add[j*FW+i]+=3}return S1.add}
const evFlow=(add,cl)=>{const d=dist;buildFlow(add,cl);const f=dist;dist=d;return f};
function evShy(){const S1=EV_SK,add=evDear();if(!add)return dist;if(!S1.flow||S1.of!==dist){S1.of=dist;S1.flow=evFlow(add)}return S1.flow}
// the same for climbers, over cliffs and walls (99-climb.js), with or without avoiding turrets
function evClimb(shy){const S1=EV_SK,add=shy?evDear():null,k=add?1:0,c=S1.c[k];if(c&&c[0]===dist)return c[1];const f=evFlow(add,1);S1.c[k]=[dist,f];return f}
// in the air and far out, where there is no such map: round the nearest turret in the way, unless it covers the goal itself
{const _m=moveTo;moveTo=function(e,x,y,dt){if(e.shy&&(EN[e.t].fly||distAt(Math.floor(e.x),Math.floor(e.y))>=1e9)){evShy();const dx=x-e.x,dy=y-e.y,l=dx*dx+dy*dy;let b=null,bd=1e9;if(l>9)for(const g of EV_SK.L){if(Math.hypot(x-g[0],y-g[1])<g[2])continue;const t=evC(((g[0]-e.x)*dx+(g[1]-e.y)*dy)/l),px=e.x+dx*t-g[0],py=e.y+dy*t-g[1],d=Math.hypot(px,py),q=Math.hypot(e.x-g[0],e.y-g[1]);if(d<g[2]&&q<bd){bd=q;b=[g,d>.1?px/d:-dy/Math.sqrt(l),d>.1?py/d:dx/Math.sqrt(l)]}}
  if(b){x=b[0][0]+b[1]*(b[0][2]+2);y=b[0][1]+b[2]*(b[0][2]+2)}}return _m(e,x,y,dt)}}
function evMove(e,go,dt){if(!e.fam)return go(e,dt);if(e.shy===undefined)e.shy=Math.random()<EN[e.t].wary?1:0;if(e.cw)return clStep(e,dt);const cl=clCan(e);if(!cl&&!e.shy||EN[e.t].fly)return go(e,dt);const d=dist,f=cl?evClimb(e.shy):evShy();dist=f;try{go(e,dt)}finally{if(dist===f)dist=d}}
// ---- where it goes ----
{const _t=prefTarget;prefTarget=function(e){const s=EN[e.t],a=s.app;if(!a||a==='drones')return s.g&&!s.fly?null:_t(e);let best=null,bd=s.fly?60:14;
  for(const b of blds){if(b.dead||b.brk||!!b.ghost!==(a==='ghosts'))continue;const d=Math.hypot(b.cx-e.x,b.cy-e.y);if(d>=bd)continue;const has=(...k)=>b.mods&&b.mods.some(m=>k.includes(m.k)&&!m.ghost&&!m.ko);
   if(!(a==='ghosts'||(a==='power'?b.t==='gen'||has('gencore'):a==='guns'?b.t==='turret'||b.t==='tesla'||has('gun','arc','flame'):BELTY[b.t]&&!b.mods)))continue;if(!s.fly&&plCross(e.x,e.y,b.cx,b.cy))continue;bd=d;best=b}
  return best||(s.fly?_t(e):null)}}
// ---- choosing the next designs ----
// how unlike two designs are, by what shows
const EV_XS=new WeakMap,evXs=g=>{let r=EV_XS.get(g);if(!r){const m=evSum(GROW.plan(evO(g)));EV_XS.set(g,r=[m.s,m.h,m.l*.5,m.b])}return r};
const evFar=(g,a,h,b)=>{let d=0;if(g.length>EV_N||h.length>EV_N){const p=evXs(g),q=evXs(h);for(let i=0;i<4;i++)d+=.4*Math.min(1.5,Math.abs(p[i]-q[i]))**2}for(let i=0;i<EV_N;i++){const w=i===3||i===4||i===10?.15:i===0||i===11?2:1;d+=w*(g[i]-h[i])**2}return d+(a===b?0:.12)};
// what a point spent on this design should bring: the results of designs like it, pulled towards the family's average while there are few
// two memories, both of designs like it only, and both fading (v3.59) [gospel, Jan 1: dual-channel evolution, no fixed numbers, emergent]:
//   what worked: o.A for o.W Threat. What killed us: o.K[weapon] = [Threat that fell to it, fire that took]. What took more fire per Threat than the family's average, against the weapons that kill its like, is worth more.
// So nobody tells them which trait answers which weapon: plates, dodging, size or numbers all show in the same figure
function evGuess(g,a,v){let W=0,A=0,w=0,s=0;const K={};for(const o of v.obs){W+=o.W;A+=o.A;const k=Math.exp(-evFar(g,a,o.g,o.a)/EV.kin);w+=o.W*k;s+=o.A*k;for(const z in o.K){const q=K[z]=K[z]||[0,0,0,0],p=o.K[z];q[0]+=p[0];q[1]+=p[1];q[2]+=p[0]*k;q[3]+=p[1]*k}}const m=W?A/W:.3,tr=EV.trust;
 let all=0,mine=0,x=0;for(const z in K){all+=K[z][0];mine+=K[z][2]}if(all>.05)for(const z in K){const[c,f,n,d]=K[z];if(!(c>1e-6))continue;const av=f/c;x+=(n+tr*c/all)/(mine+tr)*((d+tr*av)/(n+tr)/av-1)}
 return{s:(s+m*tr)/(w+tr)+EV.kill*m*Math.max(-.9,Math.min(3,x)),cost:evStats(g,a).cost}}
// the free parts of a child: one parent's, sometimes with one of the other's, then small changes, and now and then a part copied, added or lost
function evLimbs(g,h,wild){const X=evX(evR()<.7?g:h).map(q=>q.slice()),Y=evX(h),m=wild?2.5:1,put=q=>{if(X.length<GROW.PMAX)X.push(q)},root=()=>X.length&&evR()<.35?1+(evR()*X.length|0):0;
 if(evR()<EV.del*m&&X.length){const k=evR()*X.length|0,on=X[k][1];X.splice(k,1);for(const q of X)if(q[1]===k+1)q[1]=on;else if(q[1]>k+1)q[1]--}
 if(evR()<.1&&Y.length){const q=Y[evR()*Y.length|0].slice();q[1]=root();put(q)}
 if(evR()<EV.dup*m&&X.length){const q=X[evR()*X.length|0].slice();q[2]=evR();put(q)}
 if(evR()<EV.add*m)put([evR(),root(),evR(),evR(),evR(),evR(),.2+.45*evR(),evR()]);
 return X.flatMap(q=>q.map((x,i)=>i===1?x:evC(x+(evR()<EV.mut?evN()*EV.step*(wild?2:1)*(i===0?.5:1):0))))}
// like mates with like, so families drift apart by themselves
function evMate(a,pick){if(evR()<.5)return a;for(let i=0;i<5;i++){const c=pick();if(evR()<Math.exp(-evFar(a.g,a.a,c.g,c.a)/EV.niche))return c}return a}
function evKid(L,wild){const pick=()=>{let b=null;for(let i=0;i<3;i++){const c=L[evR()*L.length|0];if(!b||(c.p??c.s)>(b.p??b.s))b=c}return b},a=pick(),b=evMate(a,pick),g=a.g.slice(0,EV_N).map((x,i)=>{if(wild&&evR()<.25)return evR();const y=evR()<.7?x:b.g[i];return evC(y+(evR()<EV.mut?evN()*EV.step*(wild?2:1)*(i?1:Math.max(1,y)):0),i?1:99)});if(g[11]>.45)g[0]=Math.min(1,g[0]);/* only walkers have no limit to their size: a flyer's height is fixed */g.push(...evLimbs(a.g,b.g,wild));return{g,a:evR()<(wild?.4:EV.appMut)?EV_APP[evR()*EV_APP.length|0]:evR()<.7?a.a:b.a}}
// The next designs, none dearer than cap, for about b Threat. There is no number of families: each bit of Threat goes where it promises most, and a design promises less the more
// has already gone to its like (they would meet the same guns, and get in each other's way). So a second kind is fed once the first has had its fill, if it does well enough. n = how many fills b holds, see evRoom.
function evPick(v,n,cap,b){const L=[...v.obs.map(o=>({g:o.g,a:o.a,t:o.t})),...EV_OLD.map(g=>({g:g.map(x=>evC(x+(x?evN()*.06:0))),a:''}))].map(o=>({...o,...evGuess(o.g,o.a,v)})),C=L.filter(o=>o.cost<=cap),like=(c,o)=>Math.exp(-evFar(c.g,c.a,o.g,o.a)/EV.niche);
 for(const c of L)c.p=c.s/L.reduce((q,o)=>q+like(c,o),0); // small families get children too
 for(let i=0,k=0;i<600&&k<50+6*n;i++){const c=evKid(L);Object.assign(c,evGuess(c.g,c.a,v));for(let j=0;j<(c.g[0]>1?6:1)&&c.cost>cap;j++){c.g[0]*=.6;Object.assign(c,evGuess(c.g,c.a,v))}if(c.cost<=cap){C.push(c);k++}}
 const out=[],U=b/n;let left=b*(1-EV.lab);for(const c of C){c.x=0;c.y=0}
 for(let i=0;i<400&&left>0;i++){let k=null,ks=0;for(const c of C){const q=c.x?0:c.cost;if(q>left&&out.length)continue;const r=Math.max(1e-3,c.s)/(1+c.y);if(r>ks){ks=r;k=c}}if(!k)break;const q=Math.min(left,Math.max(U/2,k.x?0:k.cost));if(!k.x)out.push(k);k.x+=q;left-=q;for(const c of C)c.y+=q/U*like(c,k)}
 for(const c of out)c.w=c.x/b;evKinship(out);const near=c=>out.reduce((m,o)=>Math.min(m,evFar(c.g,c.a,o.g,o.a)),9),labs=Math.max(1,Math.round(n/5));
 for(let l=0;l<labs;l++)for(let i=0;i<300;i++){const c=evKid(L,true);c.cost=evStats(c.g,c.a).cost;for(let j=0;j<(c.g[0]>1?6:1)&&c.cost>cap;j++){c.g[0]*=.5;c.cost=evStats(c.g,c.a).cost}if(c.cost<=cap&&(near(c)>.2||i>250)){c.lab=1;c.s=0;c.w=EV.lab/labs;out.push(c);break}}
 return out}
// which of the chosen belong together: f = 1, 2, 3...; two are of one family if there is a chain of likeness between them
function evKinship(L){let n=0;for(const c of L)c.f=0;for(const c of L){if(c.f)continue;const q=[c];c.f=++n;while(q.length){const a=q.pop();for(const o of L)if(!o.f&&evFar(a.g,a.a,o.g,o.a)<EV.one){o.f=n;q.push(o)}}}return n}
// how many fills b Threat holds: EV.kinds at 100, and with the root of the Threat, as the number of species grows with the land they have
const evRoom=b=>Math.max(1,EV.kinds*Math.sqrt(b/100));
// next raid's designs. Called when the last raid's results are in, so the bodies have minutes to grow
function evPlan(n){const v=evFam(n),share=Math.max(1,threat()/Math.max(1,Math.min(nests.length,1+Math.floor((waveN+1)/3))));v.next=evPick(v,evRoom(share),Math.max(EV.capMin,share*EV.cap),share).map(c=>({t:c.t&&EN[c.t]?c.t:evNew(c.g,c.a),s:c.s,lab:c.lab||0,w:c.w,f:c.f||0}));v.gen++;evTidy();evTell(n)}
// ---- buying: the share of a design follows what it promises, a quarter goes to the experiment. What is left over is kept for the next raid ----
function evBuy(src,T){const out=[];for(const n of src){const v=evFam(n);if(!v.next)evPlan(n);let b=T/src.length+Math.min(v.bank,1);const top=Math.max(1e-6,...v.next.map(q=>q.s)),D=v.next.map(q=>({t:q.t,c:EN[q.t].cost,w:q.w||(q.lab?EV.lab:.15+(q.s/top)**3),x:0}));
  const mine=[];for(;;){let k=null;for(const q of D)if(q.c<=b+1e-9&&(!k||(q.x+q.c*.5)/q.w<(k.x+k.c*.5)/k.w))k=q;if(!k)break;b-=k.c;k.x+=k.c;mine.push([k.t,n])}
  v.bank=b;for(let i=mine.length-1;i>0;i--){const j=evR()*(i+1)|0;[mine[i],mine[j]]=[mine[j],mine[i]]}out.push(...mine);v.out=1}
 return out}
// ---- telling the player ----
// north = -y, as on the compass
const evSide=n=>{const x=n.cx-hq.cx,y=n.cy-hq.cy;return Math.abs(x)>Math.abs(y)?x>0?'east':'west':y>0?'south':'north'};
// traits grow smoothly; players read them as levels 1 to 6 [gospel, Jan 1]. Nothing switches on at a level. Left out: what one sees on the body anyway
const EV_MUTE=new Set(['plain body','length','thick legs','pair of legs','long legs','flight','neck']);
const evAmt=g=>{const o=evO(g),H=evHas(o,...(p=>[p,evSum(p)])(GROW.plan(o))),m={};for(const k in H)if(!EV_MUTE.has(k)&&H[k][0]>.05)m[k]=H[k][0];return m},evLv=a=>a>0?Math.max(1,Math.min(6,Math.round(1+5*a))):0;
// what a fabricator's designs have on average, each by its part of the Threat, experiments left out
function evMean(v){const m={};let all=0;for(const q of v.next)if(!q.lab){const w=q.w||q.s+.01,h=evAmt(EN[q.t].g);all+=w;for(const k in h)m[k]=(m[k]||0)+w*h[k]}for(const k in m)m[k]/=all||1;m.lv=1;return m}
function evTell(n){const v=n.ev,fam=v.next.reduce((a,q)=>Math.max(a,q.f||0),0);if(!v.fams)v.fams=fam;else if(fam>v.fams){v.fams=fam;if(v.gen>2&&v.said)toast('The '+evSide(n)+' fabricator\u2019s enemies have split into '+fam+' families',1)}const m=evMean(v),o=v.said;if(!o||!o.lv){v.said=m;return}
 const L=[...new Set([...Object.keys(m),...Object.keys(o)])].filter(k=>k!=='lv'&&k!=='moving in packs').map(k=>[k,(m[k]||0)-(o[k]||0),evLv(o[k]||0),evLv(m[k]||0)]).filter(q=>Math.abs(q[1])>.15&&q[2]!==q[3]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,2);
 if(!L.length)return;v.said=m;toast('The '+evSide(n)+' fabricator: '+L.map(q=>q[0]+(q[2]&&q[3]?' level '+q[2]+' \u2192 '+q[3]:q[3]?' is new, level '+q[3]:' given up')).join(', '),1)}
// a raid is judged once its last enemy is gone, or at the latest when the next raid starts
const evAll=(n,force)=>{const v=evFam(n);if(!v.next&&!force)return evPlan(n);if(!v.out)return;const L=enemies.filter(e=>!e.dead&&e.fam===v.id);if(!force&&(L.length||spawnQ.some(q=>q.n===n)))return;for(const e of L)evScore(e,v);v.out=0;evPlan(n)};
{let t=0;const _s=step;step=function(dt){_s(dt);if(over)return;for(const n of nests)if(n.ev&&n.ev.obs)evFade(n.ev,dt);if((t-=dt)>0)return;t=1;for(const n of nests)evAll(n);evPacks();evGrow()};
 const _w=startWave;startWave=function(){for(const n of nests)evAll(n,true);const r=_w.apply(this,arguments);evGrow();return r};const _n=newGame;newGame=function(){evRestore();return _n.apply(this,arguments)}}
