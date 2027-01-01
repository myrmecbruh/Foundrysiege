// ---------- enemies and your drones (v3.62) [gospel, Jan 1: enemies can evolve going after drones; unarmed drones flee, armed ones engage and try to keep their range] ----------
// 'drones' is one more taste of a design (EV_APP in 85-evolve.js): found by chance, kept if it pays. What a drone is worth to them: EVW.drone. All distances are Claude's [slop].
// Most drones outrun a small crawler, so a hunter must be quick, fly, or catch one that is stuck, out of charge or busy.
const HU={see:14,seeFly:40,keep:[.75,1],run:26}; // tiles a hunter sees a drone; an armed drone backs off closer than keep[0] of its best distance, until keep[1]; how far a flight goes, in metres
// ---- hunters ----
function huPick(e){const s=EN[e.t];let b=null,bs=(s.fly?HU.seeFly:HU.see)*S;for(const d of CW.L){if(!(d.hp>0)||d.dead||!s.fly&&d.l)continue;const q=Math.hypot(d.x-e.x*S,d.z-e.y*S);if(q<bs&&(s.fly||!plCross(e.x,e.y,d.x/S,d.z/S))){bs=q;b=d}}return b}
function huGo(e,dt){const s=EN[e.t];if((e._ht=(e._ht||0)-dt)<=0||e._hd&&(!(e._hd.hp>0)||!CW.L.includes(e._hd))){e._ht=.5+Math.random()*.3;e._hd=huPick(e)}const d=e._hd;if(!d)return false;
 const x=d.x/S,y=d.z/S,D=Math.hypot(x-e.x,y-e.y);if(!(P.dead>0)&&Math.hypot(P.x/S-e.x,P.z/S-e.y)<Math.min(D,foeSee(e)))return false; // you are nearer
 const i=s.fly||D<.5?-1:Math.floor(e.y+(y-e.y)/D*.8)*W+Math.floor(e.x+(x-e.x)/D*.8);if(i>=0&&rock.get(i))return false; // round rock the usual way
 if(e.hit>0)e.hit-=dt;if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)+dt;if(e.bt>=.5){e.bt-=.5;fltHurt(e,TUR.flame.burn*.5,'burn');if(e.dead)return true}}
 const w=i>=0&&enB(i);if(w)bite(e,w,dt);else if(D*S<1.3+s.r)e.hd=Math.atan2(y-e.y,x-e.x);/* in reach: cwStep does the harm */else moveTo(e,x,y,dt);
 const n=Math.hypot(e.x-hq.cx,e.y-hq.cy);if(!(e.near<n))e.near=n;return true}
{const _u=updEnemy;updEnemy=function(e,dt){if(!e.dead&&!e.gd&&!e.cw&&e.bk!==1&&CW.L.length&&EN[e.t].app==='drones'&&huGo(e,dt))return;return _u.apply(this,arguments)}}
// ---- drones that flee ----
const huNear=(d,R)=>{let b=null,bs=R;for(const e of enemies){if(e.dead||e.gd&&!e.tr)continue;const s=Math.hypot(e.x*S-d.x,e.y*S-d.z);if(s<bs){bs=s;b=e}}return b};
// the best of sixteen directions: far from every enemy about, a little towards the HQ
function huAway(d,R){const F=enemies.filter(e=>!e.dead&&Math.hypot(e.x*S-d.x,e.y*S-d.z)<45),h=Math.atan2(hq.cy*S-d.z,hq.cx*S-d.x);let b=null,bs=-1e9;
 for(let k=0;k<16;k++){const a=k*PI/8,x=d.x+Math.cos(a)*R,z=d.z+Math.sin(a)*R,X=Math.floor(x/S),Z=Math.floor(z/S);if(!cwOn(0,X,Z))continue;let m=45;for(const e of F)for(const q of[.35,1])m=Math.min(m,Math.hypot(e.x*S-d.x-Math.cos(a)*R*q,e.y*S-d.z-Math.sin(a)*R*q));const s=m+4*Math.cos(a-h);if(s>bs){bs=s;b=[X,Z]}}return b}
function huRun(d,dt,R){if(!d._hu||time>d._hu[2]||!d._p){const a=huAway(d,R);if(!a)return false;d._hu=[a[0],a[1],time+1.2];d._gk=null;d._nt=0}const[x,y]=d._hu;
 if(!cwGo(d,(a,b,l)=>!l&&Math.hypot(a-x,b-y)<1.6,x*S,y*S,'flee')){d._hu=null;return false}if(cwDrive(d,dt))d._hu=null;return true}
// home while no enemy is in that direction or already close; the HQ has guns. Otherwise away from them
function huFlee(d,dt){const e=huNear(d,30);let home=true;if(e){const a=Math.atan2(e.y*S-d.z,e.x*S-d.x)-Math.atan2(hq.cy*S-d.z,hq.cx*S-d.x),s=Math.hypot(e.x*S-d.x,e.y*S-d.z);home=Math.cos(a)<.35&&!(cwGap(cwHQ(),d.x,d.z)<6&&s<8)}
 if(home!==d._hh){d._hh=home;d._hu=null;cwStop(d)}
 if(!home){d._s='fleeing from the Tide';if(huRun(d,dt,HU.run))return}d._s='fleeing to the HQ';cwAtHQ(d,dt)}
// ---- armed ones keep their range: they back off when one comes close, still shooting ----
function huKeep(d,t,s,near,dt){if(s<near*HU.keep[0])d._kp=1;else if(s>near*HU.keep[1]){if(d._kp){d._hu=null;cwStop(d)}d._kp=0}if(!d._kp)return false;d._s='fighting, keeping its range';return huRun(d,dt,Math.max(10,near))}
