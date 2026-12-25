// ---------- fabricator territory (roadmap phase 4) [gospel: spawns to kill out in the world, and the more you spread the more they fight back; the rest is the roadmap's proposal, slop] ----------
// Out in the regions wild fabricators hold round pieces of land. Whatever of yours is on that land, you or a machine, brings out guards. Left alone the land slowly grows.
// Destroying one frees its land for good and gives parts, more for a bigger land. They send no raids: those still come only from the fabricators at the foot of the ramps, which hold no land.
// The seed picks where they stand (trFind): at most one in every TR.B x TR.B chunks, never near the plateau or the enemy core. Only what differs from the seed is kept, in TR.st by 'block x,block y':
//   p = its place in tiles (null: no room there), hp = what is left (0..1), thr = Threat its fall added, hold = seconds its land did not grow, seen = on your map, dead = destroyed. Saved in SV_W.terr.
// Like the core's wells they are not in `nests`: whatever aims, or must see them, runs inside trIn(). Guards carry gd:2 (the core's have 1).
// Switch: Options > Game > Fabricator territory (OPT.terr). Off = none of them exist; nothing of it is lost.
const TR={B:3,some:.8,r0:18,r1:40,grow:22/7200,clear:46,thr:3,core:115,hp:1200,gap:60,most:10,rest:300,t0:0,st:{},p:[],t:0,n:0,sig:''};
const trNew=t=>{TR.st={};TR.t0=t;TR.p=[];TR.t=0;TR.sig=''};
const trOn=()=>!!OPT.terr&&RG.on&&PL.on&&!END.dead;
// ---- where they stand. Pure: the same whatever is loaded ----
function trFind(bx,by){const r=chRand(bx,by,81);if(r()>TR.some)return null;const cx=bx*TR.B+Math.floor(r()*TR.B),cy=by*TR.B+Math.floor(r()*TR.B),m=FM+TR.clear;if(rgHome(cx,cy))return null;const N=chNodes(cx,cy);
 for(let n=0;n<40;n++){const x=cx*CS+5+Math.floor(r()*(CS-10)),y=cy*CS+5+Math.floor(r()*(CS-10));if(x>-m&&y>-m&&x<HW+m&&y<HH+m||coreOff(x,y)<TR.core||N.some(q=>Math.hypot(q[0]-x,q[1]-y)<6))continue;
  const h=gY((x+.5)*S,(y+.5)*S);let ok=true;for(let j=-3;j<=3&&ok;j++)for(let i=-3;i<=3;i++){const X=x+i,Y=y+j,a=(X+.5)*S,b=(Y+.5)*S;if(plK(X,Y)||Math.abs(gY(a,b)-h)>.15||rgLiq(a,b)>0||chRock(X,Y)||rgFoot(X,Y)||rgRoom(X,Y)<6){ok=false;break}}
  if(ok)return[x,y]}
 return null}
const trAt=(bx,by)=>{const k=bx+','+by;let s=TR.st[k];if(s&&s.p!==undefined)return s;s=TR.st[k]=Object.assign({hp:1,hold:0},s,{p:trFind(bx,by)});return s};
const trR=s=>Math.max(TR.r0,Math.min(TR.r1,TR.r0+(time-TR.t0-s.hold)*TR.grow));
// blocks that may hold a fabricator within R tiles of a place
function trBlocks(x,y,R,f){const q=TR.B*CS;for(let b=Math.floor((y-R)/q);b<=Math.floor((y+R)/q);b++)for(let a=Math.floor((x-R)/q);a<=Math.floor((x+R)/q);a++)f(a,b)}
// where your machines stand, in cells of 8 tiles
function trMine(){const m=new Map();for(const b of blds)if(b!==hq&&!b.dead&&!b.ghost&&(b.cx<-FM||b.cy<-FM||b.cx>=HW+FM||b.cy>=HH+FM))m.set(Math.floor(b.cx/8)+','+Math.floor(b.cy/8),b);return[...m.values()]}
// none stands where something was built before there were any: older saves, and switching it on later
function trAdopt(){if(!trOn())return;for(const b of trMine())trBlocks(b.cx,b.cy,TR.r1+4,(x,y)=>{const s=trAt(x,y);if(s.p&&Math.hypot(s.p[0]-b.cx,s.p[1]-b.cy)<trR(s)+4)s.dead=1})}
// ---- the ones near you or your machines, as targets ----
function trList(){const K=new Set();if(trOn()){trBlocks(P.x/S,P.z/S,150,(x,y)=>K.add(x+','+y));for(const b of trMine())trBlocks(b.cx,b.cy,TR.r1+2,(x,y)=>K.add(x+','+y))}
 const old=new Map(TR.p.map(n=>[n.terr,n])),L=[];for(const k of K){const s=trAt(...k.split(',').map(Number));if(!s.p||s.dead)continue;let n=old.get(k);if(!n){const[x,y]=s.p;n={nest:1,terr:k,x,y,cx:x+.5,cy:y+.5,hp:1,mhp:1,hit:0,g:4,ht:-1e9};n.mhp=TR.hp*trR(s)/TR.r0;n.hp=n.mhp*s.hp}L.push(n)}
 TR.p=L;const sig=L.map(n=>n.terr).join(' ');if(sig!==TR.sig){TR.sig=sig;floraAt=[1e9,1e9]}}
function trIn(f){if(!TR.p.length)return f();const n=nests,k=n.length+TR.p.length;nests=n.concat(TR.p);try{return f()}finally{nests=nests.length===k?n:nests.filter(q=>!q.terr)}} // one of the ramps' own may have fallen meanwhile
const trNear=(x,y,R)=>TR.p.some(n=>Math.hypot(n.cx-x,n.cy-y)<R);
{const _f=fire;fire=function(){return trIn(()=>_f.apply(this,arguments))};const _z=zapSee;zapSee=function(){return trIn(()=>_z.apply(this,arguments))};const _o=overlay;overlay=function(T){return trIn(()=>_o(T))};
 const _u=upd;upd=function(b,dt){return TR.p.length&&b.mods&&trNear(b.cx,b.cy,30)?trIn(()=>_u(b,dt)):_u(b,dt)};const _c=floraCull;floraCull=function(){return trIn(()=>_c.apply(this,arguments))};
 const _p=canPlace;canPlace=function(){return trIn(()=>_p.apply(this,arguments))};const _l=laneErr;laneErr=function(){return trIn(()=>_l.apply(this,arguments))};const _e=evErr;evErr=function(){return trIn(()=>_e.apply(this,arguments))};
 const _s=fgFoes;fgFoes=function(){return trIn(()=>_s.apply(this,arguments))};
 const _h=hurt;hurt=function(t,d){if(!t.terr)return _h.apply(this,arguments);if(!(t.hp>0)||!TR.p.includes(t))return;const s=TR.st[t.terr];t.hp-=d;t.hit=.1;t.ht=time;s.hp=Math.max(0,t.hp/t.mhp);if(wkGap('fab',.12))snd('e_fabhit',{at:[t.cx*S,3,t.cy*S]});if(t.hp<=0)trFall(t,s)}}
function trFall(t,s){const k=trR(s)/TR.r0,G={kit:3,motor:3,gear:8,fe:40,cu:40},say=[];for(const i in G){const n=Math.round(G[i]*k);inv[i]=(inv[i]||0)+n;say.push('+'+n+ic(i))}s.dead=1;s.seen=1;s.thr=Math.round(TR.thr*k);thCalc();TR.p=TR.p.filter(n=>n!==t);TR.t=0;ST().fab++;
 snd('e_fabdie',{at:[t.cx*S,3,t.cy*S]});try{efDie(t)}catch(e){console.warn('fabricator falls:',e.message)}lqDrop(t.cx,t.cy,Math.round(LQ.nest*k),time+1);toast('Fabricator destroyed, its land is free! '+say.join(' ')+'. +'+s.thr+' Threat')}
// each one destroyed raises Threat for good [gospel, Dec 25], by TR.thr times the size of its land [slop]
{const _t=thCalc;thCalc=function(){_t();for(const k in TR.st)TH.v+=TR.st[k].thr||0;return TH.v}}
// ---- guards ----
function trGuards(n){const B=Math.max(3,Math.min(40,threat()*.12)),room=TR.most-enemies.filter(e=>e.tr===n.terr&&!e.dead).length;if(room<=0||enemies.length>=RAID.alive)return;const R=trR(TR.st[n.terr]);
 trIn(()=>{const v=evFam(n);v.id=n.fid=n.fid||1e6+(++TR.n);v.said=v.next=null;let L;try{L=evBuy([n],B)}catch(e){console.warn('guards:',e.message);return}v.said=null;
  for(const[t]of L.slice(0,room)){spawn(t,n);const e=enemies[enemies.length-1],a=Math.random()*2*PI,r=2.2+Math.random();e.x=n.cx+Math.cos(a)*r;e.y=n.cy+Math.sin(a)*r;Object.assign(e,{gd:2,tr:n.terr,fam:v.id,hx:n.cx,hy:n.cy,hr:R})}});evGrow()}
// straight there, round stone and landmarks; stuck for 5 seconds, it flows over what is in the way
function trGo(e,x,y,dt){if(!EN[e.t].fly&&!((e.bl=e.bl||0)>5)){const a=Math.atan2(y-e.y,x-e.x),free=q=>!rock.get(Math.floor(e.y+Math.sin(q)*.9)*W+Math.floor(e.x+Math.cos(q)*.9));
  if(!free(a)){e.sd=e.sd||(e.ph%2<1?1:-1);e.bl+=dt;for(const k of[.6,1.2,1.8,2.4,-.6,-1.2,-1.8]){const q=a+k*e.sd;if(free(q))return moveTo(e,e.x+Math.cos(q)*2,e.y+Math.sin(q)*2,dt)}}else e.bl=Math.max(0,e.bl-dt*.3)}
 else if(e.bl>5&&(e.bl+=dt)>8)e.bl=0;moveTo(e,x,y,dt)}
{const _e=updEnemy;updEnemy=function(e,dt){if(e.gd!==2)return _e(e,dt);if(e.hit>0)e.hit-=dt;const s=EN[e.t],on=(x,y)=>Math.hypot(x-e.hx,y-e.hy)<e.hr+3;
 if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)+dt;if(e.bt>=.5){e.bt-=.5;fltHurt(e,TUR.flame.burn*.5,'burn');if(e.dead)return}}
 const px=P.x/S,py=P.z/S,pd=P.dead>0||!on(px,py)?1e9:Math.hypot(px-e.x,py-e.y);
 if((e.rt=(e.rt||0)-dt)<=0||e.tg&&e.tg.dead){e.rt=1+Math.random();e.tg=null;let bd=1e9;for(const b of blds){if(b.dead||b.ghost||b===hq||!on(b.cx,b.cy))continue;const d=Math.hypot(b.cx-e.x,b.cy-e.y);if(d<bd){bd=d;e.tg=b}}}
 if(pd<(e.tg?6:1e8)){e.aw=0;if(pd<.45+s.r){e.ac-=dt;e.hd=Math.atan2(py-e.y,px-e.x);if(e.ac<=0){e.ac=s.rate;hurtPlayer(s.dmg*.6,e)}}else trGo(e,px,py,dt);return}
 if(e.tg){e.aw=0;const q=rectD(e,e.tg);if(q[2]<.45+s.r)bite(e,e.tg,dt);else trGo(e,q[0],q[1],dt);return}
 if((e.aw=(e.aw||0)+dt)>25){e.dead=true;return} // nothing left to drive off: back into the metal it came from
 const a=Math.atan2(e.y-e.hy,e.x-e.hx)+.4,r=4+(e.ph*7%4);trGo(e,e.hx+Math.cos(a)*r,e.hy+Math.sin(a)*r,dt*.5)}}
{const _s=step;step=function(dt){_s(dt);if(over||!grid)return;if((TR.t-=dt)<=0){TR.t=.5;trList();if(!OPT.terr)for(const e of enemies)if(e.gd===2)e.dead=true;const px=P.x/S,py=P.z/S,M=TR.p.length?trMine():[];
   for(const n of TR.p){const s=TR.st[n.terr],R=trR(s),d=Math.hypot(px-n.cx,py-n.cy);n.mhp=TR.hp*R/TR.r0;n.hp=n.mhp*s.hp;if(!s.seen&&(d<R+12||mpSeen(n.cx,n.cy)))s.seen=1;
    n.you=P.dead<=0&&d<R;n.b=M.length?blds.find(b=>b!==hq&&!b.dead&&!b.ghost&&Math.hypot(b.cx-n.cx,b.cy-n.cy)<R):null;
    if(n.you&&!n.told){n.told=1;toast('You are on a fabricator\'s land: guards are coming. Destroy it to free the land and gain parts',1)}if(d>R+20)n.told=0;
    if(n.b&&!n.toldB){n.toldB=1;s.seen=1;toast('Your machines stand on a fabricator\'s land, '+endWay(n.cx,n.cy)+'. Its guards attack them until it is destroyed',1)}if(!n.b)n.toldB=0}}
  for(const n of TR.p){if(n.hit>0)n.hit-=dt;if(time-n.ht<TR.rest)TR.st[n.terr].hold+=dt;if(n.you||n.b){if((n.g-=dt)<=0){n.g=TR.gap;trGuards(n)}}else n.g=Math.max(4,n.g-dt)}}}
// ---- looks: the fabricator's own model, and along the edge of its land the marker of 83-markers.js in the enemies' magenta ----
{const _d=drawFoes;drawFoes=function(){for(const n of TR.p){const x=n.cx*S,z=n.cy*S;if(Math.hypot(x-P.x,z-P.z)<230){fab3(n,time,0);dlHold([x,3.2,z],20,DL_MAG,3.8*foeGlow(n.hp/n.mhp,time,n.x))}}return _d.apply(this,arguments)};
 const _z=zhDraw;zhDraw=function(T){_z(T);for(const n of TR.p){const x=n.cx*S,z=n.cy*S,d=Math.hypot(x-P.x,z-P.z),R=trR(TR.st[n.terr])*S;if(!MK.ok||Math.abs(d-R)>60)continue;const N=Math.round(2*PI*R/5);for(let i=0;i<N;i++){const a=i/N*2*PI,X=x+Math.cos(a)*R,Z=z+Math.sin(a)*R;if((X-P.x)**2+(Z-P.z)**2<3600&&!(rgLiq(X,Z)>0))mkPut('warn',X,terrH(X,Z)+.02,Z,-a-PI/2,0,1.1,1.3,1.1,[1,.2,.86],.55)}}}}
// ---- maps ----
const trSeen=()=>trOn()?Object.values(TR.st).filter(s=>s.seen&&s.p&&!s.dead):[];
function trRound(g,x,y,r){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#ff4fe026';g.fill();g.strokeStyle='#ff4fe0b0';g.lineWidth=1.5;g.stroke()}
{const _m=minimap;minimap=function(){trIn(_m);if(!grid)return;mc.setTransform(1,0,0,1,0,0);for(const n of TR.p)trRound(mc,144+(n.cx-P.x/S)*2,96+(n.cy-P.z/S)*2,trR(TR.st[n.terr])*2)};
 const _d=mapDraw;mapDraw=function(){_d();for(const s of trSeen()){const x=(s.p[0]+.5-MP.x)*MP.z+VW/2,y=(s.p[1]+.5-MP.y)*MP.z+VH/2,r=trR(s)*MP.z;if(x<-r||y<-r||x>VW+r||y>VH+r)continue;trRound(mapC,x,y,r);mpMark(1,x,y,Math.max(38*Math.max(.62,Math.min(1.3,.55+MP.z/12)),6*MP.z))}};
 const _k=mpKey;mpKey=function(){_k();if(!trSeen().length)return;const e=mapEl.querySelector('.mpk'),t='<span><b style="background:#ff4fe040;box-shadow:inset 0 0 0 1.5px #ff4fe0"></b>Its land</span>',m=e.querySelector('em');if(m)m.insertAdjacentHTML('beforebegin',t);else e.insertAdjacentHTML('beforeend',t)}}
// ---- saving. A save from before gets them wherever nothing is built ----
SV_W.terr=[()=>{const st={};for(const k in TR.st){const s=TR.st[k];if(s.dead||s.seen||s.hold||s.hp<1)st[k]=s}return{t0:TR.t0,st}},v=>{trNew(v&&v.t0||0);if(v&&v.st)TR.st=v.st}];
{const _n=newGame;newGame=function(){trNew(0);return _n.apply(this,arguments)};const _a=svApply;svApply=function(s){const old=!s.world.terr;trNew(s.world.time||0);const r=_a.apply(this,arguments);if(old)trAdopt();return r};
 const _o=omSet;omSet=function(id,v){const was=OPT.terr;_o.apply(this,arguments);if(id==='terr'&&v&&!was&&grid){trAdopt();TR.t=0}}}
