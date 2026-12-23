// ---------- enemies ----------
function spawn(t,n){const s=EN[t],m=1+Math.min(waveN,RAID.tough)*.1;enemies.push({t,x:n.cx+(rnd()-.5)*1.5,y:n.cy+(rnd()-.5)*1.5,hp:s.hp*m,mhp:s.hp*m,ac:0,ox:(rnd()-.5)*.5,oy:(rnd()-.5)*.5,ph:rnd()*6,tg:null,hd:0,hit:0})}
function moveTo(e,tx,ty,dt){const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||1,s=Math.min(d,EN[e.t].spd*(e.sp||1)*dt);e.x+=dx/d*s;e.y+=dy/d*s;e.ph+=dt*10;if(d>.01)e.hd=Math.atan2(dy,dx)}
function bite(e,b,dt){e.ac-=dt;if(e.ac<=0){e.ac=EN[e.t].rate;damage(b,EN[e.t].dmg)}}
function hurtPlayer(d){if(P.dead>0)return;P.hp-=d;P.hurtT=0;P.hurtFx=1;if(P.hp<=0){P.dead=6;P.hp=0;toast('You went down. Respawning at HQ…',1)}}
function rectD(e,b){const tx=Math.max(b.x,Math.min(b.x+b.fw,e.x)),ty=Math.max(b.y,Math.min(b.y+b.fh,e.y));return[tx,ty,Math.hypot(tx-e.x,ty-e.y)]}
function updEnemy(e,dt){if(e.hit>0)e.hit-=dt;
 const px=P.x/S,py=P.z/S,pw=P.dead>0?99:Math.hypot(px-e.x,py-e.y),pd=pw<5&&e.t!=='fly'&&plCross(e.x,e.y,px,py)?99:pw; // not up or down a cliff
 if(pd<(e.t==='fly'?3:5)){if(pd<.45+EN[e.t].r){e.ac-=dt;e.hd=Math.atan2(py-e.y,px-e.x);if(e.ac<=0){e.ac=EN[e.t].rate;hurtPlayer(EN[e.t].dmg*.6,e)}}else moveTo(e,px,py,dt);return}
 if(e.t==='fly'){if(!e.tg||e.tg.dead){let best=hq,bd=1e9;for(const b of blds)if(b.t==='turret'||b.t==='tesla'){const d=(b.cx-e.x)**2+(b.cy-e.y)**2;if(d<bd){bd=d;best=b}}e.tg=best}
  if(rectD(e,e.tg)[2]<.6)bite(e,e.tg,dt);else moveTo(e,e.tg.cx,e.tg.cy,dt);return}
 const cx=Math.floor(e.x),cy=Math.floor(e.y),ci=cy*W+cx,here=grid.get(ci);if(here)return bite(e,here,dt);
 let best=null,bd=distAt(cx,cy);for(let k=0;k<8;k++){const nx=cx+N8x[k],ny=cy+N8y[k];const ni=ny*W+nx;if(rock.get(ni))continue;if(k>=4&&(solid(nx,cy)||solid(cx,ny)))continue;const dn=distAt(nx,ny);if(dn<bd){bd=dn;best=ni}}
 if(best===null)return moveTo(e,hq.cx,hq.cy,dt);const b=grid.get(best),bx=tX(best)+.5,by=tY(best)+.5;
 if(b){const q=rectD(e,b);if(q[2]<.4+EN[e.t].r)return bite(e,b,dt);moveTo(e,q[0],q[1],dt)}
 else moveTo(e,bx+e.ox,by+e.oy,dt)}
// raids on the starting area stay small [gospel]: they grow to RAID.max points of drones (Stalker 1, Wraith 3, Colossus 4) and no further, smog or not.
// Every finished machine below the plateau adds RAID.low points [gospel, Dec 22: "First two options"], a stand-in until enemies hold land of their own (roadmap phase 4)
const RAID={first:4,max:12,low:1,top:60,smog:3,smogMax:6,gap:240,tough:10};
const raidLow=()=>blds.reduce((n,b)=>n+(b.mods&&!b.ghost&&!b.dead&&(PL.on?gY(b.cx*S,b.cy*S)<-PL.H/2:!inHome(b.cx,b.cy))?1:0),0);
function startWave(){waveN++;if(!nests.length||(waveN%3===0&&nests.length<(PL.ramps.length||4))){addNest();toast('A new fabricator has come online',1)}
 let budget=Math.min(RAID.top,Math.min(RAID.max,RAID.first+waveN-1+threat()*.05)+raidLow()*RAID.low);const list=[];while(budget>0){const r=rnd();let t='crawl';if(waveN>=4&&r<.15)t='fly';else if(waveN>=2&&r<.35)t='brute';if(EN[t].cost>budget+.5)t='crawl';budget-=EN[t].cost;list.push(t)}
 const src=plan&&plan.filter(n=>nests.includes(n)).length?plan.filter(n=>nests.includes(n)):nests;plan=null;list.forEach((t,k)=>spawnQ.push({t,at:time+k*25/list.length,n:src[Math.floor(k*src.length/list.length)]})); // fabricators launch one after another, so the single blinker always shows where drones come from
 waveT=Math.max(RAID.gap,360-threat()-waveN*4);toast('Raid '+waveN+': '+list.length+' drones are coming'+(PL.on?' up the ramp':'')+'!',1)}

