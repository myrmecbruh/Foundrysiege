// ---------- breeding fabricators (v1.91) ----------
// [gospel] every fabricator breeds its own family from the drones that hurt your factory most. The genes and numbers are Claude's proposal, all in EV.
// A drone carries e.g={shell,limb,app} and e.fam (its family's number); a fabricator keeps its family in n.ev. Both are saved by themselves (78-save.js).
//   shell 0..1  shots from guns do less, but it is slower. Arc towers and the Zapper ignore it: that is the counter
//   limb  0..1  faster, but less health
//   app         what it goes for: '' = as its kind always did, 'power', 'guns', 'belts'
// Raids are too small to learn from alone, so between raids a family also tries out made-up drones against what it remembers: which weapons hurt it and which targets paid off.
// Destroy a fabricator and its family is gone. Raid sizes are not touched (RAID in 04-enemies.js).
const EV={shell:.5,shellSlow:.25,limb:.4,limbFrail:.3,plain:.2,brood:16,keep:14,dream:40,mut:.2,rate:.4,appMut:.12,cap0:.25,capUp:.12,fade:.6};
const EV_APP=['','power','guns','belts'],evR=Math.random,evC=(v,m=1)=>Math.max(0,Math.min(m,v)),evN=()=>{let u=0;for(let i=0;i<6;i++)u+=evR();return(u-3)/.707};
const evFirst=()=>({shell:evR()*.1,limb:evR()*.1,app:''});
function evFam(n){if(!n.ev)n.ev={id:1+nests.reduce((m,q)=>Math.max(m,q.ev?q.ev.id:0),enemies.reduce((m,e)=>Math.max(m,e.fam||0),0)),gen:0,brood:Array.from({length:EV.brood},evFirst),pop:[],mem:{gun:0,arc:0,zap:0},pay:{},out:0,said:{shell:0,limb:0,app:''}};return n.ev}
const evPace=g=>(1+EV.limb*g.limb)*(1-EV.shellSlow*g.shell);
{const _s=spawn;spawn=function(t,n){_s(t,n);const e=enemies[enemies.length-1];if(!n||!n.nest)return;const v=evFam(n);v.out++;e.fam=v.id;e.d0=Math.max(1,Math.hypot(e.x-hq.cx,e.y-hq.cy));
  if(evR()<EV.plain)return; // some always come plain
  const g=v.brood[evR()*v.brood.length|0];e.g={shell:g.shell,limb:g.limb,app:g.app};e.sp=evPace(g);e.hp=e.mhp=e.mhp*(1-EV.limbFrail*g.limb)}}
// ---- what a drone achieves: damage that matters to the factory, and how close it came ----
const evWorth=b=>b.ghost?0:b.t==='wall'?.2:BELTY[b.t]?.5:1;
{const _d=damage;damage=function(b,d,src){if(src&&src.fam&&d>0&&!b.dead)src.did=(src.did||0)+d*evWorth(b);return _d.apply(this,arguments)};
 const _p=hurtPlayer;hurtPlayer=function(d,e){if(e&&e.fam&&P.dead<=0)e.did=(e.did||0)+d;return _p.apply(this,arguments)};
 const _u=updEnemy;updEnemy=function(e,dt){_u(e,dt);if(e.fam){const d=Math.hypot(e.x-hq.cx,e.y-hq.cy);if(!(e.near<d))e.near=d}};
 const _h=hurt;hurt=function(t,d,src){if(t.nest||!t.fam)return _h.apply(this,arguments);if(t.g&&src==='gun')d*=1-EV.shell*t.g.shell;const was=t.dead,n=nests.find(n=>n.ev&&n.ev.id===t.fam);
  if(!was&&n&&n.ev.mem[src]!==undefined)n.ev.mem[src]+=Math.min(d,Math.max(0,t.hp));_h.call(this,t,d,src);if(t.dead&&!was&&n)evScore(t,n.ev)}}
function evScore(e,v){if(e.done)return;e.done=1;if(!e.g)return;const s=Math.min(2,(e.did||0)/(EN[e.t].dmg*12))+evC(1-(e.near??e.d0)/e.d0)*.5;v.pop.push({g:e.g,s});if(v.pop.length>EV.keep)v.pop.shift();
 const p=v.pay[e.g.app]||(v.pay[e.g.app]=[s,0]);p[1]++;p[0]+=(s-p[0])/Math.min(p[1],8)}
// ---- appetites: a target its kind would not have picked, else what it always did ----
{const _t=prefTarget;prefTarget=function(e){const a=e.g&&e.g.app;if(!a)return _t(e);const R=e.t==='fly'?60:14;let best=null,bd=R;
  for(const b of blds){if(b.dead||b.ghost||b.brk)continue;const d=Math.hypot(b.cx-e.x,b.cy-e.y);if(d>=bd)continue;const has=(...k)=>b.mods&&b.mods.some(m=>k.includes(m.k)&&!m.ghost&&!m.ko);
   if(!(a==='power'?b.t==='gen'||has('gencore'):a==='guns'?b.t==='turret'||b.t==='tesla'||has('gun','arc'):BELTY[b.t]))continue;if(e.t!=='fly'&&plCross(e.x,e.y,b.cx,b.cy))continue;bd=d;best=b}
  return best||_t(e)}}
// ---- breeding ----
// how far a body gets under the fire this family remembers, 1 = a plain one
function evTough(g,mem){const all=mem.gun+mem.arc+mem.zap,k=all?mem.gun/all:0;return(1-EV.limbFrail*g.limb)*evPace(g)/(1-k*EV.shell*g.shell)}
function evKids(S,n,cap){const pick=()=>{let b=null;for(let i=0;i<3;i++){const c=S[evR()*S.length|0];if(!b||c.s>b.s)b=c}return b.g},mix=(a,b)=>evC((evR()<.5?a:b)+(evR()<EV.rate?evN()*EV.mut:0),cap);
 return Array.from({length:n},()=>{const a=pick(),b=pick();return{shell:mix(a.shell,b.shell),limb:mix(a.limb,b.limb),app:evR()<EV.appMut?EV_APP[evR()*EV_APP.length|0]:evR()<.5?a.app:b.app}})}
function evBreed(n){const v=evFam(n);v.out=0;if(v.pop.length<2)return false;v.gen++;const cap=Math.min(1,EV.cap0+EV.capUp*v.gen),R=v.pop,avg=f=>R.reduce((a,q)=>a+f(q),0)/R.length,ms=avg(q=>q.s),mt=avg(q=>evTough(q.g,v.mem));
 const dream=evKids(R,EV.dream,cap).map(g=>({g,s:ms+(evTough(g,v.mem)-mt)*1.5+(v.pay[g.app]?(v.pay[g.app][0]-ms)*.5:0)+evN()*.15}));
 v.brood=evKids(R.concat(dream),EV.brood,cap);for(const q of v.pop)q.s*=.7;for(const k in v.mem)v.mem[k]*=EV.fade;evTell(n);return true}
const evMean=v=>{const m={shell:0,limb:0,app:''},c={};for(const g of v.brood){m.shell+=g.shell/v.brood.length;m.limb+=g.limb/v.brood.length;c[g.app]=(c[g.app]||0)+1}for(const a in c)if(c[a]>v.brood.length*.45)m.app=a;return m};
// north = -y, as on the compass
const evSide=n=>{const x=n.cx-hq.cx,y=n.cy-hq.cy;return Math.abs(x)>Math.abs(y)?x>0?'east':'west':y>0?'south':'north'};
// says what changed since the last time it said something
function evTell(n){const v=n.ev,m=evMean(v),o=v.said,w=[];if(Math.abs(m.shell-o.shell)>.12){w.push(m.shell>o.shell?'thicker shells against guns':'thinner shells, quicker steps');o.shell=m.shell}
 if(Math.abs(m.limb-o.limb)>.12){w.push(m.limb>o.limb?'longer, faster limbs':'shorter, sturdier limbs');o.limb=m.limb}
 if(m.app!==o.app){w.push(m.app?'a taste for '+{power:'generators',guns:'turrets',belts:'belts'}[m.app]:'no favourite target');o.app=m.app}
 if(w.length)toast('The '+evSide(n)+' fabricator is breeding: '+w.join(', '),1)}
// a family breeds once its last drone of a raid is gone, or at the latest when the next raid starts
const evAll=(n,force)=>{const v=n.ev;if(!v||!v.out)return;const L=enemies.filter(e=>!e.dead&&e.fam===v.id);if(!force&&(L.length||spawnQ.some(q=>q.n===n)))return;for(const e of L)evScore(e,v);evBreed(n)};
{let t=0;const _s=step;step=function(dt){_s(dt);if(over||(t-=dt)>0)return;t=1;for(const n of nests)evAll(n)};const _w=startWave;startWave=function(){for(const n of nests)evAll(n,true);return _w.apply(this,arguments)}}
