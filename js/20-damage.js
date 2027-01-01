// ---------- stage 3: location-based module damage, knock-outs, repair, wrecks with modules, enemy target preferences ----------
let modMax=m=>MOD[m.k].mhp??(m.k==='armor'?200:40*MOD[m.k].v.length)/* mhp: from the user's sheet */;
// every built module gets hit points
const isArm=m=>m.k==='armor'||m.k==='harm'; // shields: what they stop doesn't reach the frame
function modHp(m){if(m.hp===undefined)m.hp=modMax(m);return m}
// damage a frame from an attacker: find the first live module in the column the hit travels through
function frameHit(b,d,src){const[nx,ny,nz]=fdim(b);let path=[];
 const rnd_=Math.random;
 if(!src||EN[src.t].fly){const ix=rnd_()*nx|0,iy=rnd_()*ny|0;for(let z=nz-1;z>=0;z--)path.push([ix,iy,z])}
 else{const ex=(src.x-b.x)*2,ey=(src.y-b.y)*2,cx=nx/2,cy=ny/2,maxZ=Math.min(nz,EN[src.t].tall||2),iz=rnd_()*maxZ|0;
  if(Math.abs(ex-cx)/nx>Math.abs(ey-cy)/ny){const iy=Math.max(0,Math.min(ny-1,Math.floor(ey+(rnd_()-.5)*1.5)));if(ex<cx)for(let i=0;i<nx;i++)path.push([i,iy,iz]);else for(let i=nx-1;i>=0;i--)path.push([i,iy,iz])}
  else{const ix=Math.max(0,Math.min(nx-1,Math.floor(ex+(rnd_()-.5)*1.5)));if(ey<cy)for(let j=0;j<ny;j++)path.push([ix,j,iz]);else for(let j=ny-1;j>=0;j--)path.push([ix,j,iz])}}
 const occ=fOcc(b);for(const v of path){const m=occ.get(v.join());if(!m||m.ghost||m.ko)continue;modHp(m);m.hp-=d;m.hit=.2;b.hit=.12;
  const w=slotW(b,v);burst(w[0]/S,w[2]/S,w[1],3,isArm(m)?'armor':'hit',3);
  if(m.hp<=0){m.hp=0;m.ko=1;frameCalc(b);burst(w[0]/S,w[2]/S,w[1],12,'ko',5)}
  if(!isArm(m)){b.hp-=d*.25}return}
 b.hp-=d;b.hit=.15}
const _damage=damage;damage=function(b,d,src){if(!(d>0))return;if(FR[b.t]&&!b.ghost){frameHit(b,d,src);if(b.hp<=0)destroy(b);return}_damage(b,d)};
bite=function(e,b,dt){e.ac-=dt;if(e.ac<=0){e.ac=EN[e.t].rate;damage(b,EN[e.t].dmg,e)}};
// anything to weld or repair on this frame?
let frameNeedsWork=b=>b.ghost||(b.mods&&b.mods.some(m=>m.ghost||m.ko||(m.hp!==undefined&&m.hp<modMax(m))))||(FR[b.t]&&b.hp<b.mhp);
// repair after all ghost modules are welded: knocked-out / damaged modules first, then the frame itself (free)
const _modWeld=modWeld;modWeld=function(b,dt){if(b.mods.some(m=>m.ghost))return _modWeld(b,dt);
 const m=b.mods.find(m=>m.ko)||b.mods.find(m=>m.hp!==undefined&&m.hp<modMax(m));
 if(m){m.hp=Math.min(modMax(m),m.hp+modMax(m)*dt/2);if(m.hp>=modMax(m)&&m.ko){m.ko=0;frameCalc(b);toast(MOD[m.k].n+' repaired')}return true}
 if(b.hp<b.mhp){b.hp=Math.min(b.mhp,b.hp+b.mhp*dt/4);return true}return false};
// wrecks keep their surviving modules; grinding gives them back, rebuilding the same frame refits them
const _destroy=destroy;destroy=function(b,silent){const mods=FR[b.t]&&!BELTY[b.t]&&!silent&&!b.sto?b.mods.filter(m=>!m.ghost&&!m.ko):null;_destroy(b,silent);
 if(mods&&mods.length){const w=wrecks.get(b.y*W+b.x);if(w)w.mods=mods.map(m=>Object.assign({},m,{vx:m.vx.map(v=>v.slice())}))}};
const _salvage=salvage;salvage=function(x,y){const w=wrecks.get(y*W+x);if(w&&w.mods){for(const m of w.mods){const c=MOD[m.k].cost;for(const k in c)partsBack(k,c[k],{cx:x+.5,cy:y+.5})}toast('Salvaged '+w.mods.length+' module'+(w.mods.length>1?'s':''))}_salvage(x,y)};
const _place=place;place=function(t,x,y,d,quiet){const w=FR[t]?wreckAt(t,x,y,d):null,b=_place(t,x,y,d,quiet);
 if(b&&w&&w!=='bad'&&w.mods&&b.mods){b.mods=w.mods.map(m=>Object.assign({},m));frameCalc(b);toast(w.mods.length+' modules recovered from the wreck')}return b};
// belts can feed parts straight into a ghost
function ghostAccept(b,item){if(b.paid||!b.cost||!b.cost[item])return false;b.got=b.got||{};if((b.got[item]||0)>=b.cost[item])return false;b.got[item]=(b.got[item]||0)+1;return true}
// enemy preferences: Stalkers cut ghosts first, Colossi go for the biggest powered frame, Wraiths hit generators then guns
function prefTarget(e){let best=null,bs=0;const R=EN[e.t].fly?60:14;
 for(const b of blds){if(b.dead)continue;const d=Math.hypot(b.cx-e.x,b.cy-e.y);if(d>R)continue;let s=0;
  if(e.t==='crawl'&&b.ghost)s=10;
  if(e.t==='brute'&&b.fx&&b.fx.power&&!b.ghost)s=b.mods.filter(m=>!m.ghost&&!m.ko).length;
  if(EN[e.t].fly){if(b.mods&&b.mods.some(m=>m.k==='gencore'&&!m.ghost&&!m.ko))s=20;else if(b.mods&&b.mods.some(m=>isTur(m)&&!m.ghost&&!m.ko))s=10;else if(b.t==='tesla'||b.t==='turret')s=10}
  if(s>0){s-=d*.01;if(s>bs&&(EN[e.t].fly||!plCross(e.x,e.y,b.cx,b.cy))){bs=s;best=b}}}return best}
const _updEnemy=updEnemy;updEnemy=function(e,dt){e.rt=(e.rt||0)-dt;if(e.rt<=0){e.rt=1+Math.random();e.pt=prefTarget(e)}
 const t=e.pt;if(t&&!t.dead&&!t.brk&&P.dead<=0&&Math.hypot(P.x/S-e.x,P.z/S-e.y)>foeSee(e)){if(e.hit>0)e.hit-=dt;
  if(!EN[e.t].fly){const ci=Math.floor(e.y)*W+Math.floor(e.x),here=enB(ci);if(here&&here!==t)return bite(e,here,dt)}
  const q=rectD(e,t);if(q[2]<(EN[e.t].fly?.6:.4+EN[e.t].r))return bite(e,t,dt);return moveTo(e,q[0],q[1],dt)}
 _updEnemy(e,dt)};
// tiers are earned by delivering parts to the HQ by belt (design doc): rods, gears, motors, then motors and circuits
TIERS[1]={rod:300,gear:200,motor:100};TIERS[2]={motor:400,ic:600};
