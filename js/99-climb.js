// ---------- climbing (v3.51) [gospel, Dec 31: climbers go over walls and cliffs; the higher the climb, the longer they are slow, easy targets; found by chance and paid for with Threat. Spikes on top of walls come later, with their own art] ----------
// The gene is climb (88-grow.js), its price and strength (EN[t].climb) come from the sheet of enemy traits. All numbers here are Claude's [slop].
// Cliffs: climbers have a way to the HQ of their own (evShy in 85-evolve.js, buildFlow(add,1)), where cliffs are open; on a cliff they are as fast as the slope lets them (moveTo below).
// Walls: whatever would bite through a wall that is only in its way goes over it instead. e.cw = {x,y: where it started, u,v: which way, n: tiles across, h: height, p: metres done}, e.up = how high it is.
//   Up at climbing speed, across the top, down again a little faster. No dodging and no biting on the way. A wall it came for, or one with a machine right behind it, is bitten like before.
const CL={v:.8,g:1.6,top:1.2,down:1.6,most:4}; // metres a second: v + g x strength; top: across the top; down: how much faster down; most: tiles of wall in a row
const clV=e=>(CL.v+CL.g*EN[e.t].climb)*Math.max(.5,(EN[e.t].z/.78)**.2),clCan=e=>EN[e.t].climb>0&&!EN[e.t].fly;
const clWall=b=>b&&!b.ghost&&!b.dead&&(b.t==='wall'||b.t==='stwall');
function clGo(e,b){if(e.cw||e.gd||!clCan(e)||!clWall(b)||[e.pt,e.mt,e.tg].includes(b))return false;const q=rectD(e,b);let u=q[0]-e.x,v=q[1]-e.y;if(Math.hypot(u,v)<.05){u=b.cx-e.x;v=b.cy-e.y}if(Math.abs(u)>=Math.abs(v)){u=Math.sign(u)||1;v=0}else{v=Math.sign(v);u=0}
 let x=Math.floor(q[0]-(u<0?.01:0)),y=Math.floor(q[1]-(v<0?.01:0)),h=0,n=0;for(;n<CL.most;n++,x+=u,y+=v){const w=enB(y*W+x);if(!clWall(w))break;h=Math.max(h,BH[w.t]||3)}
 if(!n||solid(x,y))return false;const far=u?Math.abs(x+.5-e.x):Math.abs(y+.5-e.y);e.cw={x:e.x,y:e.y,u,v,h,l:far*S,p:0};e.hd=Math.atan2(v,u);return true}
function clStep(e,dt){const c=e.cw,V=clV(e);if(e.hit>0)e.hit-=dt;e.ph+=dt*10;e.hd=Math.atan2(c.v,c.u);
 // p runs over up (h), across (l) and down (h)
 c.p+=dt*(c.p<c.h?V:c.p<c.h+c.l?Math.min(CL.top*V,EN[e.t].spd*S):V*CL.down);const a=Math.max(0,Math.min(c.l,c.p-c.h));e.x=c.x+c.u*a/S;e.y=c.y+c.v*a/S;e.up=c.p<c.h?c.p:c.p<c.h+c.l?c.h:Math.max(0,2*c.h+c.l-c.p);
 if(c.p>=2*c.h+c.l){e.cw=null;e.up=0}}
{const _b=bite;bite=function(e,b){if(clGo(e,b))return;return _b.apply(this,arguments)};
 const _m=moveTo;moveTo=function(e,x,y,dt){if(clCan(e)&&plK(Math.floor(e.x),Math.floor(e.y))===1){const l=Math.hypot(x-e.x,y-e.y)||1,X=e.x*S,Z=e.y*S,g=Math.abs(gY(X+(x-e.x)/l*.4,Z+(y-e.y)/l*.4)-gY(X,Z))/.4;dt*=Math.min(1,clV(e)/Math.max(.01,g*EN[e.t].spd*(e.sp||1)*S))}return _m(e,x,y,dt)};
 // a friend's screen only knows where it is: over a wall it is up there
 const _e=enemy3;enemy3=function(e,T){if(typeof ntG==='function'&&ntG()&&clCan(e)){const b=enB(Math.floor(e.y)*W+Math.floor(e.x)),to=clWall(b)?BH[b.t]||3:0;e.up=(e.up||0)+(to-(e.up||0))*.15;if(e.up<.02)e.up=0}return _e.apply(this,arguments)}}
