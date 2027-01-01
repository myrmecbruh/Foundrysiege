// ---------- retreating (v3.61) [gospel, Jan 1: badly hurt enemies can evolve retreating, found by chance and paid with Threat; one that gets home gives its Threat back, and survivors teach their fabricator more than the dead do] ----------
// How it goes is Claude's [slop]. The gene is called flee (88-grow.js, always the last), its price is the row Retreating in the traits sheet.
// A raider with it turns back once its health is under FLE.at[0] + FLE.at[1] x gene, by the way it came: e.tk = a mark every FLE.gap tiles since birth, so it needs no map of its own. Flyers go straight. Nothing stops you shooting it in the back.
// e.bk: 1 on the way home, 2 = the way is shut or there is no home, so it fights on to the end.
// At home its Threat goes back into what the fabricator has not spent (99-hoard.js), and its report counts FLE.say times: what it did, that its Threat is there to spend again, and the fire it took without falling.
// Guards are at home already and never retreat.
const FLE={at:[.15,.4],gap:2.5,most:600,say:2,stuck:6};
const flHome=e=>nests.find(n=>n.ev&&n.ev.id===e.fam);
function flMark(e){const t=e.tk=e.tk||[],l=t.length;if(l&&Math.hypot(t[l-2]-e.x,t[l-1]-e.y)<FLE.gap)return;t.push(Math.round(e.x*10)/10,Math.round(e.y*10)/10);if(t.length>FLE.most*2)for(let i=t.length-4;i>1;i-=4)t.splice(i,2)} // a very long way: every other mark goes
function flReport(e,n){const v=n.ev,s=EN[e.t];if(!v.obs)return;let W=0,A=0;for(const o of v.obs){W+=o.W;A+=o.A}let o=v.obs.find(o=>o.t===e.t);if(!o)v.obs.push(o={t:e.t,g:s.g,a:s.app,W:0,A:0});
 if(!e.done){e.done=1;o.W+=FLE.say*s.cost;o.A+=FLE.say*(evGot(e)+s.cost*(W?A/W:.3))}
 if(e.fh){o.K=o.K||{};for(const k in e.fh){const q=o.K[k]=o.K[k]||[0,0];q[1]+=e.fh[k]}}}
function flStep(e,dt){const n=flHome(e);if(!n){e.bk=2;return false}if(Math.hypot(n.cx-e.x,n.cy-e.y)<4){flReport(e,n);if(trOn())hoPay(n,-EN[e.t].cost);e.dead=true;return true}
 if(e.hit>0)e.hit-=dt;if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)+dt;if(e.bt>=.5){e.bt-=.5;fltHurt(e,TUR.flame.burn*.5,'burn');if(e.dead)return true}}
 if(EN[e.t].fly){moveTo(e,n.cx,n.cy,dt);return true}
 const t=e.tk||[];while(t.length&&Math.hypot(t[t.length-2]-e.x,t[t.length-1]-e.y)<1){t.length-=2;e.fs=0}
 if((e.fs=(e.fs||0)+dt)>FLE.stuck){e.bk=2;return false}
 if(t.length)moveTo(e,t[t.length-2],t[t.length-1],dt);else moveTo(e,n.cx,n.cy,dt);return true}
{const _u=updEnemy;updEnemy=function(e,dt){const f=e.fam&&!e.gd&&!e.dead&&EN[e.t].flee;if(!f||e.cw)return _u.apply(this,arguments);
  if(!e.bk){flMark(e);if(e.hp<e.mhp*(FLE.at[0]+FLE.at[1]*f)){e.bk=1;e.fs=0;e.bl=0}}
  if(e.bk===1&&flStep(e,dt))return;return _u.apply(this,arguments)}}
