// ---------- shots that take time to fly (v3.45) [gospel, Dec 31: turrets were aimbots; they get a turning speed and real shots that aim ahead, so that enemies can learn to dodge] ----------
// Speeds are Claude's [slop], in TUR (00-core.js): turn = radians a second, v = metres a second. gun() in 03-buildings.js aims and calls gsFire().
// A shot flies straight to where its target would be if it kept going, and hurts the first enemy it comes near. Arc towers still hit at once, on purpose: they are the answer to dodgers.
// Everything here runs inside step(). Shots in the air are not saved or sent: a guest's own guns fire their own, which hurt nobody (99-net.js).
const GS={L:[],over:6}; // over: how many metres a shot flies on past the place it was aimed at
const gsDA=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// where to aim: tiles and true height. e._vx, e._vy = how fast it has been going lately, tiles a second
function gsLead(b,t,mh,v){const x=tgtX(t),y=tgtY(t);let a=x,c=y;if(!t.nest&&(t._vx||t._vy))for(let i=0;i<2;i++){const s=Math.hypot(a-b.cx,c-b.cy)*S/v;a=x+t._vx*s;c=y+t._vy*s}return[a,c,tgtH(t)+gY(a*S,c*S)]}
// o, to: true places in metres
function gsFire(o,to,v,dmg,t,amp){const d=to.map((q,i)=>q-o[i]),l=Math.hypot(...d)||1,g={o,p:o.slice(),u:d.map(q=>q/l),v,s:0,far:l+GS.over,dmg:dmg*(amp?1+GAS.pierce:1),src:amp?'pierce':'gun',n:t.nest?t:null};GS.L.push(g);return g}
// how near an enemy a shot must pass to hit, in metres: the ball the Zapper aims at (85-evolve.js)
const gsR=e=>{const s=EN[e.t];return s.hr||s.k*.6},gsAt=e=>[e.x*S,tgtH(e)+gY(e.x*S,e.y*S),e.y*S];
function gsDraw(g){for(const[q,off]of g.sp||[]){const k=g.end?1:Math.max(0,1-g.s/(g.far-GS.over));q.p=g.p.map((v,i)=>v+off[i]*k);q.t=g.end?0:3}}
function gsEnd(g,foe){g.end=1;gsDraw(g);try{mfLand(g.p,g.u.map(v=>-v),foe)}catch(e){if(!GS.err)console.warn('shot:',GS.err=e.message)}}
function gsStep(dt){
 const k=Math.min(1,dt/.12);for(const e of enemies){if(Math.hypot(e.x-e._lx,e.y-e._ly)<1){e._vx=(e._vx||0)+((e.x-e._lx)/dt-(e._vx||0))*k;e._vy=(e._vy||0)+((e.y-e._ly)/dt-(e._vy||0))*k}e._lx=e.x;e._ly=e.y}
 if(!GS.L.length)return;const F=enemies.filter(e=>!e.dead&&e.hp>0).map(e=>[e,gsAt(e),gsR(e)]);
 for(const g of GS.L){const d=Math.min(g.v*dt,g.far-g.s);let hit=null,at=1e9;
  for(const[e,c,r]of F){if(e.dead)continue;const q=c.map((v,i)=>v-g.p[i]),a=Math.max(0,Math.min(d,q[0]*g.u[0]+q[1]*g.u[1]+q[2]*g.u[2]));if(a<at&&Math.hypot(...q.map((v,i)=>v-g.u[i]*a))<r){at=a;hit=e}}
  if(!hit&&g.n&&g.n.hp>0&&g.s+d>=g.far-GS.over-1.5){hit=g.n;at=Math.max(0,g.far-GS.over-1.5-g.s)}
  const m=hit?at:d;g.s+=m;for(let i=0;i<3;i++)g.p[i]+=g.u[i]*m;
  if(hit){gsEnd(g,true);hurt(hit,g.dmg,g.src)}else if(g.p[1]<gY(g.p[0],g.p[2])+.05)gsEnd(g,false);else if(g.s>=g.far-.01){g.end=1;gsDraw(g)}else gsDraw(g)}
 GS.L=GS.L.filter(g=>!g.end)}
{const _s=step;step=function(dt){_s(dt);if(!over&&grid)gsStep(dt)};const _n=newGame;newGame=function(){GS.L=[];return _n.apply(this,arguments)};const _a=svApply;svApply=function(){GS.L=[];return _a.apply(this,arguments)}}
