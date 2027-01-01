// ---------- shots that take time to fly (v3.45) [gospel, Dec 31: turrets were aimbots; they get a turning speed and real shots that aim ahead, so that enemies can learn to dodge] ----------
// Speeds are Claude's [slop], in TUR (00-core.js): turn = radians a second, v = metres a second. gun() in 03-buildings.js aims and calls gsFire().
// A shot flies straight to where its target would be if it kept going, and hurts the first enemy it comes near. Arc towers still hit at once, on purpose: they are the answer to dodgers.
// Everything here runs inside step(). Shots in the air are not saved or sent: a guest's own guns fire their own, which hurt nobody (99-net.js).
const GS={L:[],over:6}; // over: how many metres a shot flies on past the place it was aimed at
const gsDA=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// where to aim: tiles and true height. e._vx, e._vy = how fast it has been going lately, tiles a second
function gsLead(b,t,mh,v){const x=tgtX(t),y=tgtY(t);let a=x,c=y;if(!t.nest&&(t._vx||t._vy))for(let i=0;i<2;i++){const s=Math.hypot(a-b.cx,c-b.cy)*S/v;a=x+t._vx*s;c=y+t._vy*s}return[a,c,tgtH(t)+gY(a*S,c*S)]}
// o, to: true places in metres
function gsFire(o,to,v,dmg,t,amp){const d=to.map((q,i)=>q-o[i]),l=Math.hypot(...d)||1,g={o,p:o.slice(),u:d.map(q=>q/l),v,s:0,far:l+GS.over,dmg:dmg*(amp?1+GAS.pierce:1),src:amp?'pierce':'gun',n:t.nest?t:null,t:t.nest?null:t};GS.L.push(g);return g}
// how near an enemy a shot must pass to hit, in metres: the ball the Zapper aims at (85-evolve.js)
const gsR=e=>{const s=EN[e.t];return s.hr||s.k*.6},gsAt=e=>[e.x*S,tgtH(e)+gY(e.x*S,e.y*S),e.y*S];
function gsDraw(g){for(const[q,off]of g.sp||[]){const k=g.end?1:Math.max(0,1-g.s/(g.far-GS.over));q.p=g.p.map((v,i)=>v+off[i]*k);q.t=g.end?0:3}}
function gsEnd(g,foe){g.end=1;gsDraw(g);try{mfLand(g.p,g.u.map(v=>-v),foe)}catch(e){if(!GS.err)console.warn('shot:',GS.err=e.message)}}
// a shot that went past the one it was meant for still cost the defender a shot
const gsMiss=g=>{if(g.t&&!g.t.dead&&g.t.fam)evFire(g.t,g.dmg,g.src)};
function gsStep(dt){
 const k=Math.min(1,dt/.12);for(const e of enemies){if(Math.hypot(e.x-e._lx,e.y-e._ly)<1){e._vx=(e._vx||0)+((e.x-e._lx)/dt-(e._vx||0))*k;e._vy=(e._vy||0)+((e.y-e._ly)/dt-(e._vy||0))*k}e._lx=e.x;e._ly=e.y}
 if(!GS.L.length)return;const F=enemies.filter(e=>!e.dead&&e.hp>0).map(e=>[e,gsAt(e),gsR(e)]);
 for(const g of GS.L){const d=Math.min(g.v*dt,g.far-g.s);let hit=null,at=1e9;
  for(const[e,c,r]of F){if(e.dead)continue;const q=c.map((v,i)=>v-g.p[i]),a=Math.max(0,Math.min(d,q[0]*g.u[0]+q[1]*g.u[1]+q[2]*g.u[2]));if(a<at&&Math.hypot(...q.map((v,i)=>v-g.u[i]*a))<r){at=a;hit=e}}
  if(!hit&&g.n&&g.n.hp>0&&g.s+d>=g.far-GS.over-1.5){hit=g.n;at=Math.max(0,g.far-GS.over-1.5-g.s)}
  const m=hit?at:d;g.s+=m;g.age=(g.age||0)+dt;for(let i=0;i<3;i++)g.p[i]+=g.u[i]*m;
  if(hit){gsEnd(g,true);hurt(hit,g.dmg,g.src)}else if(g.p[1]<gY(g.p[0],g.p[2])+.05){gsMiss(g);gsEnd(g,false)}else if(g.s>=g.far-.01){gsMiss(g);g.end=1;gsDraw(g)}else gsDraw(g)}
 GS.L=GS.L.filter(g=>!g.end);dgWatch(F)}
{const _s=step;step=function(dt){_s(dt);if(!over&&grid)gsStep(dt)};const _n=newGame;newGame=function(){GS.L=[];return _n.apply(this,arguments)};const _a=svApply;svApply=function(){GS.L=[];return _a.apply(this,arguments)}}
// ---------- dodging (v3.46) [gospel, Dec 31: "should try dodging anything they can get away with"; found by chance and paid for with Threat like every trait] ----------
// The gene is called dodge (88-grow.js), its price and strength (EN[t].dodge) are in 85-evolve.js. All numbers here are Claude's [slop].
// It sees a shot coming that would hit, needs a moment to react, then darts sideways and has to catch its breath. So from close by, or by several guns at once, it is still hit.
// A bolt from the Zapper or a flame can't be seen coming: the first one hits, and makes it dart. Lightning from an arc tower never does. Not while it is biting something.
// Kept on the enemy: dg = seconds of darting left, dgx, dgy = which way, dgn = game time it is ready again.
const DG={t:.28,see:.14,rest:2.1,quick:1.4,v:4,far:.55}; // see: reaction time of the slowest, rest - quick x gene: seconds between two darts, v: tiles a second for one the size of a first crawler, far: how many seconds ahead it looks
const dgSpd=e=>{const s=EN[e.t];return DG.v*(.7+.6*s.dodge)*(s.z?(s.z/.78)**-.45:1)};
const dgCan=e=>EN[e.t].dodge>0&&!(e.dg>0)&&!(time<e.dgn)&&!(time-e._bt<.5)&&!e.dead&&!e.cw;
function dgWay(e,x,y){const s=EN[e.t],l=dgSpd(e)*DG.t;for(const k of[.5,1]){const X=e.x+x*l*k,Y=e.y+y*l*k;if(!s.fly&&solid(Math.floor(X),Math.floor(Y)))return false}return s.fly||!plCross(e.x,e.y,e.x+x*l,e.y+y*l)}
// (x,y): the side to try first; the other one if there is no room
function dgGo(e,x,y){const l=Math.hypot(x,y)||1;x/=l;y/=l;if(!dgWay(e,x,y)){x=-x;y=-y;if(!dgWay(e,x,y))return false}e.dg=DG.t;e.dgx=x;e.dgy=y;e.dgn=time+DG.t+DG.rest-DG.quick*EN[e.t].dodge;return true}
function dgWatch(F){if(!GS.L.length)return;for(const[e,c,r]of F){if(!dgCan(e))continue;const see=DG.see*(1.4-EN[e.t].dodge);
  for(const g of GS.L){if(g.age<see)continue;const q=c.map((v,i)=>v-g.p[i]),a=q[0]*g.u[0]+q[1]*g.u[1]+q[2]*g.u[2],T=a/g.v;if(a<0||T>DG.far||a>g.far-g.s+r)continue;const vx=(e._vx||0)*S,vz=(e._vy||0)*S,m=[q[0]+vx*T-g.u[0]*a,q[1]-g.u[1]*a,q[2]+vz*T-g.u[2]*a];if(Math.hypot(...m)>r)continue;
   const n=[-g.u[2],g.u[0]],k=m[0]*n[0]+m[2]*n[1],w=vx*n[0]+vz*n[1],sd=Math.abs(w)>.8?-Math.sign(w):Math.abs(k)>.15?Math.sign(k):rnd()<.5?1:-1;/* against the way it was going, which the gun counted on */if(dgGo(e,n[0]*sd,n[1]*sd))break}}}
{const _u=updEnemy;updEnemy=function(e,dt){if(!(e.dg>0)||e.dead)return _u.apply(this,arguments);const s=Math.min(dt,e.dg)*dgSpd(e),x=e.x+e.dgx*s,y=e.y+e.dgy*s;e.dg-=dt;if(e.hit>0)e.hit-=dt;e.ph+=dt*16;if(EN[e.t].fly||!solid(Math.floor(x),Math.floor(y))){e.x=x;e.y=y}else e.dg=0};
 const _b=bite;bite=function(e){e._bt=time;return _b.apply(this,arguments)};
 const _h=hurt;hurt=function(t,d,src){const r=_h.apply(this,arguments);if(t&&!t.nest&&!t.dead&&EN[t.t]&&(src==='zap'||src==='fire')&&dgCan(t)){const a=rnd()*2*PI;dgGo(t,Math.cos(a),Math.sin(a))}return r}}
