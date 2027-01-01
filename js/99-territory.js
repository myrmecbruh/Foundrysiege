// ---------- fabricators all over the world, and the land they hold (roadmap phase 4) ----------
// [gospel, Dec 25] Fabricators are placed all over, but only some of them activate for a raid. Destroying one raises Threat. [gospel] The more you spread, the more they fight back.
// [slop] How: they sleep. Each raid wakes one to four of those nearest to anything you have built (trPlan), the ones at the ramps included, so on the plateau raids come from the ramps at first.
// Land is the roadmap's proposal [slop]: out in the regions each holds a round piece. Whatever of yours is on it, you or a machine, brings out guards, asleep or not. Left alone it slowly grows.
// A destroyed one is gone for good, the ramps' too; its land is free and gives parts, more for a bigger land.
// The seed picks where they stand (trFind): at most one in every TR.B x TR.B chunks, never near the plateau or the enemy core. Only what differs from the seed is kept, in TR.st by 'block x,block y':
//   p = its place in tiles (null: no room there), hp = what is left (0..1), thr = Threat its fall added, hold = seconds its land did not grow, seen = on your map, dead = destroyed, ev = what its family learnt, while asleep.
// Saved in SV_W.terr. TR.p = those near you or your machines, and all that are awake, as targets. The ones awake are also in `nests`, like the ramps' own, until their raid is over.
// The others are not in `nests`: whatever aims, or must see them, runs inside trIn(). Guards carry gd:2 (the core's have 1).
// Switch: Options > Game > Fabricators everywhere (OPT.terr). Off = only the ones at the ramps, which come back; nothing is lost.
const TR={B:2,some:.85,r0:14,r1:30,grow:16/7200,clear:34,thr:3,core:100,hp:1200,gap:60,most:10,rest:300,wake:4,far:200,t0:0,xt:0,st:{},p:[],t:0,q:[],want:new Set(),wg:null,sig:''};
const trNew=t=>{TR.st={};TR.t0=t;TR.xt=0;TR.p=[];TR.t=0;TR.q=[];TR.want=new Set();TR.wg=null;TR.sig=''};
const trOn=()=>!!OPT.terr&&RG.on&&PL.on&&!END.dead;
// ---- where they stand. Pure: the same whatever is loaded ----
// its chunks in the order they are tried, none where the block stays empty
function trChunks(bx,by){const r=chRand(bx,by,81);if(r()>TR.some)return[];const L=[];for(let j=0;j<TR.B;j++)for(let i=0;i<TR.B;i++)L.push([r(),bx*TR.B+i,by*TR.B+j]);return L.sort((a,b)=>a[0]-b[0]).map(l=>[l[1],l[2]]).filter(c=>!rgHome(...c))}
// a flat, open spot of 7 x 7 tiles in a chunk
function trSpot(cx,cy){const r=chRand(cx,cy,82),m=FM+TR.clear,N=chNodes(cx,cy);
 for(let n=0;n<40;n++){const x=cx*CS+5+Math.floor(r()*(CS-10)),y=cy*CS+5+Math.floor(r()*(CS-10));if(x>-m&&y>-m&&x<HW+m&&y<HH+m||coreOff(x,y)<TR.core||N.some(q=>Math.hypot(q[0]-x,q[1]-y)<6))continue;
  const h=gY((x+.5)*S,(y+.5)*S);let ok=true;for(let j=-3;j<=3&&ok;j++)for(let i=-3;i<=3;i++){const X=x+i,Y=y+j,a=(X+.5)*S,b=(Y+.5)*S;if(plK(X,Y)||Math.abs(gY(a,b)-h)>.15||rgLiq(a,b)>0||chRock(X,Y)||rgFoot(X,Y)||rgRoom(X,Y)<6){ok=false;break}}
  if(ok)return[x,y]}
 return null}
function trFind(bx,by){for(const c of trChunks(bx,by)){const p=trSpot(...c);if(p)return p}return null}
const trAt=(bx,by)=>{const k=bx+','+by;let s=TR.st[k];if(s&&s.p!==undefined)return s;s=TR.st[k]=Object.assign({hp:1,hold:0},s,{p:trFind(bx,by)});return s};
const trR=s=>Math.max(TR.r0,Math.min(TR.r1,TR.r0+(time-TR.t0-s.hold)*TR.grow));
// blocks that may hold a fabricator within R tiles of a place
function trBlocks(x,y,R,f){const q=TR.B*CS;for(let b=Math.floor((y-R)/q);b<=Math.floor((y+R)/q);b++)for(let a=Math.floor((x-R)/q);a<=Math.floor((x+R)/q);a++)f(a,b)}
// where your machines stand, in cells of 8 tiles
function trMine(){const m=new Map();for(const b of blds)if(b!==hq&&!b.dead&&!b.ghost&&(b.cx<-FM||b.cy<-FM||b.cx>=HW+FM||b.cy>=HH+FM))m.set(Math.floor(b.cx/8)+','+Math.floor(b.cy/8),b);return[...m.values()]}
// none stands where something was built before there were any: older saves, and switching it on later
function trAdopt(){if(!trOn())return;for(const b of trMine())trBlocks(b.cx,b.cy,TR.r1+4,(x,y)=>{const s=trAt(x,y);if(s.p&&Math.hypot(s.p[0]-b.cx,s.p[1]-b.cy)<trR(s)+4)s.dead=1})}
// ---- the ones near you or your machines, as targets ----
// looking for a place means making the land there: a little every step, nearest first, never while the land round you is being made
function*trSeek(bx,by){let p=null;for(const c of trChunks(bx,by)){for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)yield*rgWarm(c[0]+i,c[1]+j);if(p=trSpot(...c))break;yield}const k=bx+','+by;if(!trKnown(k))TR.st[k]=Object.assign({hp:1,hold:0},TR.st[k],{p})}
function trWarm(ms){const t=performance.now();while((TR.wg||TR.q.length)&&performance.now()-t<ms){if(!TR.wg){const k=TR.q.shift();if(TR.st[k]&&TR.st[k].p!==undefined)continue;TR.wg=trSeek(...k.split(',').map(Number))}if(TR.wg.next().done)TR.wg=null}}
const trKnown=k=>TR.st[k]&&TR.st[k].p!==undefined;
// puts the living ones within R tiles on the map; those not looked for yet follow, so call it again now and then
function trReveal(x,y,R){if(trOn())trBlocks(x,y,R,(a,b)=>{const k=a+','+b,s=TR.st[k];if(!trKnown(k))TR.want.add(k);else if(s.p&&!s.dead&&Math.hypot(s.p[0]-x,s.p[1]-y)<R)s.seen=1})}
function trMake(k){const s=TR.st[k],[x,y]=s.p,n={nest:1,terr:k,x,y,cx:x+.5,cy:y+.5,hp:1,mhp:1,hit:0,g:4,ht:-1e9};n.mhp=TR.hp*trR(s)/TR.r0;n.hp=n.mhp*s.hp;return n}
function trList(){const K=new Set(),far=new Set();if(trOn()){for(const p of allP())trBlocks(p.x/S,p.z/S,150,(x,y)=>K.add(x+','+y));for(const b of trMine()){trBlocks(b.cx,b.cy,TR.r1+2,(x,y)=>K.add(x+','+y));trBlocks(b.cx,b.cy,130,(x,y)=>far.add(x+','+y))}trBlocks(hq.cx,hq.cy,TR.far,(x,y)=>far.add(x+','+y));for(const k of TR.want)if(trKnown(k))TR.want.delete(k);else far.add(k)}
 const q=k=>{const[x,y]=k.split(',').map(Number),B=TR.B*CS;return Math.hypot((x+.5)*B-P.x/S,(y+.5)*B-P.z/S)};TR.q=[...new Set([...K,...far])].filter(k=>!trKnown(k)).map(k=>[q(k),k]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
 const old=new Map([...TR.p,...nests].filter(n=>n.terr).map(n=>[n.terr,n])),L=nests.filter(n=>n.terr);for(const k of K){if(!trKnown(k))continue;const s=TR.st[k];if(!s.p||s.dead)continue;const n=old.get(k)||trMake(k);if(!L.includes(n))L.push(n)}
 TR.p=L;const sig=L.map(n=>n.terr).join(' ');if(sig!==TR.sig){TR.sig=sig;floraAt=[1e9,1e9]}}
// ---- waking up for a raid ----
function trRise(k){let n=nests.find(n=>n.terr===k);if(n)return n;n=TR.p.find(n=>n.terr===k)||trMake(k);const s=TR.st[k];if(s.ev){n.ev=s.ev;n.ev.id=1+Math.max(0,...nests.map(q=>q.ev?q.ev.id:0),...enemies.map(e=>e.fam||0));n.ev.next=n.ev.said=null;n.ev.out=0;delete s.ev}else n.ev=undefined;nests.push(n);if(!TR.p.includes(n))TR.p.push(n);return n}
// back to sleep once its raid is over; what its family learnt stays
function trRest(){for(const n of nests.slice()){if(!n.terr||plan&&plan.includes(n)||spawnQ.some(q=>q.n===n)||n.ev&&(n.ev.out||enemies.some(e=>!e.dead&&e.fam===n.ev.id)))continue;nests=nests.filter(q=>q!==n);const v=n.ev;n.ev=undefined;if(v&&v.obs&&(v.obs.length||v.goal)){v.next=v.said=null;for(const o of v.obs)o.t=null;TR.st[n.terr].ev=v}}}
// k of the k + 2 nearest to what you have built, by chance
function trPick(k){const M=trMine();M.push(hq);const L=nests.filter(n=>!n.terr).map(n=>[n.cx,n.cy,()=>n]);if(trOn())for(const key in TR.st){const s=TR.st[key];if(s.p&&!s.dead)L.push([s.p[0]+.5,s.p[1]+.5,()=>trRise(key)])}
 const near=L.map(l=>[M.reduce((d,b)=>Math.min(d,Math.hypot(b.cx-l[0],b.cy-l[1])),1e9),l[2]]).sort((a,b)=>a[0]-b[0]).slice(0,k+2),out=[];while(out.length<k&&near.length)out.push(near.splice(Math.random()*near.length|0,1)[0][1]());return out}
function trPlan(){if(!trOn()||plan&&plan.some(n=>nests.includes(n)))return;const L=trPick(Math.min(TR.wake,1+Math.floor(waveN/3)));if(L.length){plan=L;warned=false}}
{const _w=startWave;startWave=function(){trPlan();return _w.apply(this,arguments)}}
function trIn(f){if(!TR.p.length)return f();const n=nests,add=TR.p.filter(q=>!n.includes(q)),k=n.length+add.length;nests=n.concat(add);try{return f()}finally{nests=nests.length===k?n:nests.filter(q=>!add.includes(q))}} // one of the ramps' own may have fallen meanwhile
const trNear=(x,y,R)=>TR.p.some(n=>Math.hypot(n.cx-x,n.cy-y)<R);
{const _f=fire;fire=function(){return trIn(()=>_f.apply(this,arguments))};const _z=zapSee;zapSee=function(){return trIn(()=>_z.apply(this,arguments))};const _o=overlay;overlay=function(T){return trIn(()=>_o(T))};
 const _u=upd;upd=function(b,dt){return TR.p.length&&b.mods&&trNear(b.cx,b.cy,30)?trIn(()=>_u(b,dt)):_u(b,dt)};const _c=floraCull;floraCull=function(){return trIn(()=>_c.apply(this,arguments))};
 const _p=canPlace;canPlace=function(){return trIn(()=>_p.apply(this,arguments))};const _l=laneErr;laneErr=function(){return trIn(()=>_l.apply(this,arguments))};const _e=evErr;evErr=function(){return trIn(()=>_e.apply(this,arguments))};
 const _s=fgFoes;fgFoes=function(){return trIn(()=>_s.apply(this,arguments))};
 const _h=hurt;hurt=function(t,d){if(!t.terr){const was=t.nest&&!t.core&&trOn()&&nests.includes(t);_h.apply(this,arguments);if(was&&!nests.includes(t)){TR.xt+=TR.thr;thCalc();toast('That raises Threat by '+TR.thr)}return}if(!(t.hp>0)||!TR.p.includes(t))return;const s=TR.st[t.terr];t.hp-=d;t.hit=.1;t.ht=time;s.hp=Math.max(0,t.hp/t.mhp);if(wkGap('fab',.12))snd('e_fabhit',{at:[t.cx*S,3,t.cy*S]});if(t.hp<=0)trFall(t,s)}}
function trFall(t,s){const k=trR(s)/TR.r0,G={kit:3,motor:3,gear:8,fe:40,cu:40},say=[];for(const i in G){const n=Math.round(G[i]*k);inv[i]=(inv[i]||0)+n;say.push('+'+n+ic(i))}s.dead=1;s.seen=1;s.thr=Math.round(TR.thr*k);thCalc();TR.p=TR.p.filter(n=>n!==t);nests=nests.filter(n=>n!==t);delete s.ev;TR.t=0;ST().fab++;
 snd('e_fabdie',{at:[t.cx*S,3,t.cy*S]});try{efDie(t)}catch(e){console.warn('fabricator falls:',e.message)}lqDrop(t.cx,t.cy,Math.round(LQ.nest*k),time+1);toast('Fabricator destroyed, its land is free! '+say.join(' ')+'. +'+s.thr+' Threat')}
// each one destroyed raises Threat for good [gospel, Dec 25], by TR.thr times the size of its land [slop]
{const _t=thCalc;thCalc=function(){_t();TH.v+=TR.xt;for(const k in TR.st)TH.v+=TR.st[k].thr||0;return TH.v}}
// ---- guards ----
function trGuards(n){const B=Math.max(3,Math.min(40,threat()*.12)),room=TR.most-enemies.filter(e=>e.tr===n.terr&&!e.dead).length;if(room<=0||enemies.length>=RAID.alive)return;const R=trR(TR.st[n.terr]);
 const u=n.ev||TR.st[n.terr].ev,g={...n,ev:{id:n.ev&&n.ev.id||(n.fid=n.fid||1e6+Math.floor(Math.random()*1e6)),gen:0,obs:u?u.obs.slice():[],mem:{gun:0,arc:0,zap:0},next:null,bank:0,said:null}},was=nests;nests=was.concat(g); // a stand-in: what the fabricator itself has ready for a raid stays
 try{const L=evBuy([g],B),v=g.ev;
  for(const[t]of L.slice(0,room)){spawn(t,g);const e=enemies[enemies.length-1],a=Math.random()*2*PI,r=2.2+Math.random();e.x=n.cx+Math.cos(a)*r;e.y=n.cy+Math.sin(a)*r;Object.assign(e,{gd:2,tr:n.terr,fam:v.id,hx:n.cx,hy:n.cy,hr:R})}}catch(e){console.warn('guards:',e.message)}finally{nests=was}evGrow()}
// straight there, round stone and landmarks; stuck for 5 seconds, it flows over what is in the way
function trGo(e,x,y,dt){if(!EN[e.t].fly&&!((e.bl=e.bl||0)>5)){const a=Math.atan2(y-e.y,x-e.x),free=q=>!(plK(Math.floor(e.x+Math.cos(q)*.9),Math.floor(e.y+Math.sin(q)*.9))===1)&&!rock.get(Math.floor(e.y+Math.sin(q)*.9)*W+Math.floor(e.x+Math.cos(q)*.9));
  if(!free(a)){e.sd=e.sd||(e.ph%2<1?1:-1);e.bl+=dt;for(const k of[.6,1.2,1.8,2.4,-.6,-1.2,-1.8]){const q=a+k*e.sd;if(free(q))return moveTo(e,e.x+Math.cos(q)*2,e.y+Math.sin(q)*2,dt)}}else e.bl=Math.max(0,e.bl-dt*.3)}
 else if(e.bl>5&&(e.bl+=dt)>8)e.bl=0;moveTo(e,x,y,dt)}
// raiders still far from the plateau: machines within 40 tiles first, then on to the HQ
function trMarch(e,dt){if(e.cw)return false;if(P.dead<=0&&Math.hypot(P.x/S-e.x,P.z/S-e.y)<foeSee(e))return false;if((e.rt=(e.rt||0)-dt)<=0||e.mt&&e.mt.dead){e.rt=1+Math.random();e.mt=null;let bd=40;for(const b of blds){if(b.dead||b.ghost||b===hq)continue;const d=Math.hypot(b.cx-e.x,b.cy-e.y);if(d<bd){bd=d;e.mt=b}}}
 if(e.hit>0)e.hit-=dt;if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)+dt;if(e.bt>=.5){e.bt-=.5;fltHurt(e,TUR.flame.burn*.5,'burn');if(e.dead)return true}}
 if(e.mt){const q=rectD(e,e.mt);if(q[2]<.45+EN[e.t].r)bite(e,e.mt,dt);else trGo(e,q[0],q[1],dt)}else trGo(e,hq.cx,hq.cy,dt);return true}
{const _e=updEnemy;updEnemy=function(e,dt){if(e.gd!==2)return!e.gd&&PL.on&&!EN[e.t].fly&&fI(Math.floor(e.x),Math.floor(e.y))<0&&trMarch(e,dt)?undefined:_e(e,dt);if(e.hit>0)e.hit-=dt;const s=EN[e.t],on=(x,y)=>Math.hypot(x-e.hx,y-e.hy)<e.hr+3;
 if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)+dt;if(e.bt>=.5){e.bt-=.5;fltHurt(e,TUR.flame.burn*.5,'burn');if(e.dead)return}}
 const px=P.x/S,py=P.z/S,pd=P.dead>0||!on(px,py)?1e9:Math.hypot(px-e.x,py-e.y);
 if((e.rt=(e.rt||0)-dt)<=0||e.tg&&e.tg.dead){e.rt=1+Math.random();e.tg=null;let bd=1e9;for(const b of blds){if(b.dead||b.ghost||b===hq||!on(b.cx,b.cy))continue;const d=Math.hypot(b.cx-e.x,b.cy-e.y);if(d<bd){bd=d;e.tg=b}}}
 if(pd<(e.tg?6:1e8)){e.aw=0;if(pd<.45+s.r){e.ac-=dt;e.hd=Math.atan2(py-e.y,px-e.x);if(e.ac<=0){e.ac=s.rate;hurtPlayer(s.dmg*.6,e)}}else trGo(e,px,py,dt);return}
 if(e.tg){e.aw=0;const q=rectD(e,e.tg);if(q[2]<.45+s.r)bite(e,e.tg,dt);else trGo(e,q[0],q[1],dt);return}
 if((e.aw=(e.aw||0)+dt)>25){e.dead=true;return} // nothing left to drive off: back into the metal it came from
 const a=Math.atan2(e.y-e.hy,e.x-e.hx)+.4,r=4+(e.ph*7%4);trGo(e,e.hx+Math.cos(a)*r,e.hy+Math.sin(a)*r,dt*.5)}}
{const _s=step;step=function(dt){if(!over&&grid&&(!plan||!plan.length))trPlan();_s(dt);if(over||!grid)return;if(!RG.wg&&!RG.wl.length)trWarm(1.5);if((TR.t-=dt)<=0){TR.t=.5;if(!OPT.terr&&nests.some(n=>n.terr)){nests=nests.filter(n=>!n.terr);spawnQ=spawnQ.filter(q=>nests.includes(q.n));plan=null}trRest();trList();if(!OPT.terr)for(const e of enemies)if(e.gd===2)e.dead=true;trMarks()}
  for(const n of TR.p){if(n.hit>0)n.hit-=dt;if(time-n.ht<TR.rest)TR.st[n.terr].hold+=dt;if(n.you||n.b){if((n.g-=dt)<=0){n.g=TR.gap;trGuards(n)}}else n.g=Math.max(4,n.g-dt)}}}
// what each of them has on its land
function trMarks(){const px=P.x/S,py=P.z/S,M=TR.p.length?trMine():[];
   for(const n of TR.p){const s=TR.st[n.terr],R=trR(s),me=Math.hypot(px-n.cx,py-n.cy),d=pNear((x,y)=>Math.hypot(x-n.cx,y-n.cy));n.mhp=TR.hp*R/TR.r0;n.hp=n.mhp*s.hp;if(!s.seen&&(d<R+12||mpSeen(n.cx,n.cy)))s.seen=1;
    n.you=d<R;n.b=M.length?blds.find(b=>b!==hq&&!b.dead&&!b.ghost&&Math.hypot(b.cx-n.cx,b.cy-n.cy)<R):null;
    if(P.dead<=0&&me<R&&!n.told){n.told=1;toast('You are on a fabricator\'s land: guards are coming. Destroy it to free the land and gain parts',1)}if(me>R+20)n.told=0;
    if(n.b&&!n.toldB){n.toldB=1;s.seen=1;toast('Your machines stand on a fabricator\'s land, '+endWay(n.cx,n.cy)+'. Its guards attack them until it is destroyed',1)}if(!n.b)n.toldB=0}}
// ---- looks: the fabricator's own model, and along the edge of its land the marker of 83-markers.js in the enemies' magenta ----
{const _d=drawFoes;drawFoes=function(){for(const n of TR.p){const x=n.cx*S,z=n.cy*S;if(!nests.includes(n)&&Math.hypot(x-P.x,z-P.z)<230){fab3(n,time,0);dlHold([x,3.2,z],20,DL_MAG,3.8*foeGlow(n.hp/n.mhp,time,n.x))}}return _d.apply(this,arguments)};
 const _z=zhDraw;zhDraw=function(T){_z(T);for(const n of TR.p){const x=n.cx*S,z=n.cy*S,d=Math.hypot(x-P.x,z-P.z),R=trR(TR.st[n.terr])*S;if(!MK.ok||Math.abs(d-R)>60)continue;const N=Math.round(2*PI*R/5);for(let i=0;i<N;i++){const a=i/N*2*PI,X=x+Math.cos(a)*R,Z=z+Math.sin(a)*R;if((X-P.x)**2+(Z-P.z)**2<3600&&!(rgLiq(X,Z)>0))mkPut('warn',X,terrH(X,Z)+.02,Z,-a-PI/2,0,1.1,1.3,1.1,[1,.2,.86],.55)}}}}
// ---- maps ----
const trSeen=()=>trOn()?Object.values(TR.st).filter(s=>s.seen&&s.p&&!s.dead):[];
function trRound(g,x,y,r){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#ff4fe026';g.fill();g.strokeStyle='#ff4fe0b0';g.lineWidth=1.5;g.stroke()}
{const _m=minimap;minimap=function(){trIn(_m);if(!grid)return;mc.save();mc.setTransform(1,0,0,1,0,0);for(const n of TR.p)trRound(mc,144+(n.cx-P.x/S)*2,96+(n.cy-P.z/S)*2,trR(TR.st[n.terr])*2);mc.restore()/* what draws after this uses world coordinates */};
 const _d=mapDraw;mapDraw=function(){_d();for(const s of trSeen()){const x=(s.p[0]+.5-MP.x)*MP.z+VW/2,y=(s.p[1]+.5-MP.y)*MP.z+VH/2,r=trR(s)*MP.z;if(x<-r||y<-r||x>VW+r||y>VH+r)continue;trRound(mapC,x,y,r);mpMark(1,x,y,Math.max(38*Math.max(.62,Math.min(1.3,.55+MP.z/12)),6*MP.z))}};
 const _k=mpKey;mpKey=function(){_k();if(!trSeen().length)return;const e=mapEl.querySelector('.mpk'),t='<span><b style="background:#ff4fe040;box-shadow:inset 0 0 0 1.5px #ff4fe0"></b>Its land</span>',m=e.querySelector('em');if(m)m.insertAdjacentHTML('beforebegin',t);else e.insertAdjacentHTML('beforeend',t)}}
// ---- saving. A save from before gets them wherever nothing is built ----
SV_W.terr=[()=>{const st={};for(const k in TR.st){const s=TR.st[k];if(s.dead||s.seen||s.hold||s.hp<1||s.ev||nests.some(n=>n.terr===k))st[k]=s}return{B:TR.B,t0:TR.t0,xt:TR.xt,st}},v=>{trNew(v&&v.t0||0);if(!v||!v.st)return;TR.xt=v.xt||0;if(v.B===TR.B){TR.st=v.st;return}
 // saved when they stood further apart (v2.62 to v2.69): freed land stays free, the rest is placed anew
 for(const k in v.st){const s=v.st[k];TR.xt+=s.thr||0;if(s.dead&&s.p)trBlocks(s.p[0],s.p[1],TR.r1,(x,y)=>{const n=trAt(x,y);if(n.p&&Math.hypot(n.p[0]-s.p[0],n.p[1]-s.p[1])<TR.r1)n.dead=1})}TR.anew=1}];
{const _n=newGame;newGame=function(){trNew(0);return _n.apply(this,arguments)};const _a=svApply;svApply=function(s){const old=!s.world.terr;trNew(s.world.time||0);const r=_a.apply(this,arguments);if(old||TR.anew)trAdopt();TR.anew=0;return r};
 const _o=omSet;omSet=function(id,v){const was=OPT.terr;_o.apply(this,arguments);if(id==='terr'&&v&&!was&&grid){trAdopt();TR.t=0}}}
