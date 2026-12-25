// ---------- sounds of liquids (Dec 24): lake shores, streams, lava, ferrofluid, and wading through them ----------
// Four times a second it looks round the player (only at land already made, so it never makes the game build land) and runs one loop per kind of liquid,
// heard from where most of that liquid is. The player wades with one unbroken sound, no strokes, so the body stays a mystery; a splash marks going in.
const WSND={t:0,o:{},inn:false,R:42,st:6};
function wsAt(x,z){if(!RG.on)return null;const L=RG.land.get(chK(Math.floor(x/CM),Math.floor(z/CM)));if(!L||!L.wet)return null;const d=L.lv-gY(x,z);if(d<=0)return null;
 const k=rgLiqR(Math.floor(x/S),Math.floor(z/S));return[k===6?'w_lava':k===5?'w_ferro':L.dig==='v'?'w_stream':'w_lap',L.lv]}
function wsScan(){const o={},R=WSND.R,st=WSND.st;for(let dz=-R;dz<=R;dz+=st)for(let dx=-R;dx<=R;dx+=st){if(dx*dx+dz*dz>R*R)continue;const x=P.x+dx,z=P.z+dz,q=wsAt(x,z);if(q)wkAdd(o,q[0],[x,P.y,z],1)}return o}
const WS_N=['w_lap','w_stream','w_lava','w_ferro'];
// under the surface the ground loops give way to wading
{const _f=acFloor;acFloor=function(){const d=rgLiq(P.x,P.z);return d>.25&&P.y<d?null:_f()}}
{const _r=render;render=function(T,rdt){_r(T,rdt);if(!SND.ctx)return;try{const live=started&&!over&&!paused;
  if(!live){if(WSND.on){WSND.on=false;wkLoops('lq',{},WS_N,2);sndLoop('wade','p_wade',false)}return}
  const now=performance.now();if(now-WSND.t>250){WSND.t=now;WSND.o=wsScan();wkLoops('lq',WSND.o,WS_N,2);WSND.on=true}
  const d=rgLiq(P.x,P.z),inn=d>.1&&P.y<d&&P.dead<=0;if(inn&&!WSND.inn)snd('p_splash',{vol:Math.min(1.3,.6+Math.abs(P.vy||0)*.08)});WSND.inn=inn;
  const k=typeof WTW!=='undefined'?WTW.k:0;sndLoop('wade','p_wade',inn&&k>.05,{vol:Math.min(1.3,k*1.4),rate:.9+.2*k,fade:.12})}catch(e){}}}
