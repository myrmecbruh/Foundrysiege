// ---------- what an enemy is doing, seen on its body ----------
// [gospel] (user, Jan 1): "clear visuals to player on special abilities. (Combat visor can show stats) must follow style guide for Tide": smooth liquid metal and magenta light, nothing stuck on. The looks are Claude's [slop].
// The shader of 34-enemies.js does most of it from FOE.e (iE there): healing, armour that took a shot, retreating, the trail of a dodge. FOE.g: brightness of the nerves.
// Healing is read off its health going up, so a guest in co-op sees it too.
const MO={far:60,drop:1.1,trail:.9};
// liquid beads that run from a to b along the ground or through the air, and join the body there
function moDrops(a,b,n,T,s,hop){for(let i=0;i<n;i++){const t=((T/MO.drop+i/n)%1),w=t*t*(3-2*t),x=a[0]+(b[0]-a[0])*w,z=a[2]+(b[2]-a[2])*w,y=a[1]+(b[1]-a[1])*w+Math.sin(t*PI)*hop;foeAdd('drop0',x,y,z,i*2.4,1,0,0,0,0,-s*Math.max(.05,Math.min(1,t*6,(1-t)*5+.25)))}}
function moHeal(e,T,k,D){const x=e.vx,z=e.vz,z_=EN[e.t].z||1,h=EN[e.t].fly?EH.fly:(e.up||0)+.55*z_,s=.105*Math.sqrt(z_)*k;if(D>35||!FOE.K.drop0)return;
 const q=e._mf&&!e._mf.dead?e._mf:null;if(q){const H=EN[q.t].fly?EH.fly:(q.up||0)+.6*(EN[q.t].z||1);moDrops([q.vx??q.x*S,H,q.vz??q.y*S],[x,h,z],9,T,s*1.25,.7);return}
 for(let i=0;i<9;i++){const a=i*2.4+e.ph,r=(1.5+.5*Math.sin(i*5.1))*z_;moDrops([x+Math.cos(a)*r,.03,z+Math.sin(a)*r],[x,h,z],1,T+i*.37,s,.1)}}
// who mends it: a strong healer near enough, unless it heals by itself
function moFrom(e){const s=EN[e.t];if(s.heal>0)return null;const R=esR('healing others reach')/S*1.2;let b=null,bd=R;for(const o of enemies){if(o===e||o.dead||!(EN[o.t].heal*100>=esR('healing others from')))continue;const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<bd){bd=d;b=o}}return b}
{const _e=enemy3;enemy3=function(e,T){const s=EN[e.t],E=FOE.e;if(!FOE.ok||!s||e.dead)return _e.apply(this,arguments);const D=Math.hypot(e.x*S-P.x,e.y*S-P.z);if(D>MO.far)return _e.apply(this,arguments);
 const dt=Math.max(0,Math.min(.1,T-(e._mT??T)));e._mT=T;const ease=(a,b,r)=>a+(b-a)*(1-Math.exp(-dt*r));
 if(e.hp>(e._mh??e.hp)+1e-6){if(!(T-e._mt<1))e._mf=moFrom(e);e._mt=T}else if(e.hp<e._mh-1e-6){e._mt=-9;if(s.gun<.95)e._ma=1}e._mh=e.hp;
 e._mk=ease(e._mk||0,T-e._mt<.8?1:0,5);e._mb=ease(e._mb||0,e.bk===1?1:0,2.5);e._ma=Math.max(0,(e._ma||0)-dt*2.2);
 // the trail grows while it darts and catches up after
 const q=e.dg>0?1:0,l=MO.trail*(s.z||1);e._mx=ease(e._mx||0,q*(e.dgx||0)*l,q?16:9);e._mz=ease(e._mz||0,q*(e.dgy||0)*l,q?16:9);
 E[0]=e._ma>.02?-e._ma*Math.min(1,1.6*(1-s.gun)):e._mk>.02?e._mk:0;E[1]=e._mb>.01?e._mb:0;E[2]=Math.abs(e._mx)>.01?e._mx:0;E[3]=Math.abs(e._mz)>.01?e._mz:0;
 FOE.g=(1-.7*e._mb)*(1+.6*q)*(s.pack>0&&!e.bk?1+s.pack*(1.5*Math.pow(.5+.5*Math.sin(T*3.2+(e.fam||0)*1.7),4)-.45):1);/* a pack's nerves beat as one */
 try{return _e.apply(this,arguments)}finally{E[0]=E[1]=E[2]=E[3]=0;FOE.g=1;if(e._mk>.05&&e.vx!==undefined)moHeal(e,T,e._mk,D)}}}
