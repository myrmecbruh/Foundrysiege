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
// ---- Threat (v1.93) [gospel, Dec 23]: one number for how much the hivemind sends. It starts at RAID.first and grows as you expand; one point makes one Stalker (a Wraith costs 3, a Colossus 4).
// How it grows is Claude's proposal: a finished machine counts 1, more if it smokes, half on the plateau, where all of them together add RAID.home at most, so raids up there stay small [gospel, Dec 22].
// Below, every machine counts in full [gospel, Dec 22], and more the further out it stands. Turret machines never count. Running air filters count against it.
const RAID={first:6,home:6,half:.5,smoke:4,far:200,gap:240,tough:10,alive:150};
const TH={v:RAID.first,home:0,out:0,t:-9,n:-1,hq:null,raid:0,best:0};try{TH.best=+localStorage.getItem('fs-best')||0}catch(e){}
const thBelow=b=>PL.on?b.cx<-FM||b.cy<-FM||b.cx>=HW+FM||b.cy>=HH+FM||gY(b.cx*S,b.cy*S)<-PL.H/2:!inHome(b.cx,b.cy); // table mountains out in the regions are not the plateau
function thOf(b){if(!b.mods||b.ghost||b.dead)return 0;const M=b.mods.filter(m=>!m.ghost);if(!M.length||M.some(m=>m.k==='gun'||m.k==='arc'))return 0;let s=0;for(const m of M)s+=m.k==='filter'?m.on&&!b.off?-8:0:Math.max(0,MOD[m.k].pol||0);return 1+s/RAID.smoke}
function thCalc(){let up=0,out=0;const e=(PL.on&&PL.ramps.length?Math.max(...PL.ramps.map(r=>{const p=plXY(r,PL.E+PL.L,0);return Math.hypot(p[0]-hq.cx,p[1]-hq.cy)})):HW/2)*S;for(const b of blds){const w=thOf(b);if(!w)continue;if(thBelow(b))out+=w*(w>0?1+Math.max(0,Math.hypot(b.cx-hq.cx,b.cy-hq.cy)*S-e)/RAID.far:1);else up+=w}
 TH.home=Math.max(0,Math.min(RAID.home,up*RAID.half));TH.out=Math.max(0,out+Math.min(0,up));TH.v=Math.floor(RAID.first+TH.home+TH.out+1e-6);TH.t=time;TH.n=blds.length;TH.hq=hq;return TH.v}
const threat=()=>Math.abs(time-TH.t)>.5||TH.n!==blds.length||TH.hq!==hq?thCalc():TH.v;
function startWave(){waveN++;if(!nests.length||(waveN%3===0&&nests.length<(PL.ramps.length||4))){addNest();toast('A new fabricator has come online',1)}
 const T=thCalc();let budget=T;const list=[];while(budget>0){const r=rnd();let t='crawl';if(waveN>=4&&r<.15)t='fly';else if(waveN>=2&&r<.35)t='brute';if(EN[t].cost>budget)t='crawl';budget-=EN[t].cost;list.push(t)}
 const src=plan&&plan.filter(n=>nests.includes(n)).length?plan.filter(n=>nests.includes(n)):nests,dur=25*Math.max(1,list.length/40);plan=null;list.forEach((t,k)=>spawnQ.push({t,at:time+k*dur/list.length,n:src[Math.floor(k*src.length/list.length)]})); // fabricators launch one after another, so the single blinker always shows where drones come from
 TH.raid=Math.max(TH.raid,T);waveT=Math.max(RAID.gap,360-T)+dur-25;toast('Raid '+waveN+', Threat '+T.toLocaleString('en')+': '+list.length+' drones are coming'+(PL.on?' up the ramp':'')+'!',1)}
// Taunt (v1.94) [gospel, Dec 23]: the player calls the next raid at once; again for the one after it. The timer starts over, so nothing is skipped or sent twice
function taunt(){if(started&&!over&&!paused)startWave()}
// a raid is survived once its last drone is gone and the HQ still stands
function thCheck(){if(!TH.raid||over||spawnQ.length||enemies.length)return;const T=TH.raid;TH.raid=0;if(T>TH.best){TH.best=T;try{localStorage.setItem('fs-best',T)}catch(e){}toast('Survived Threat '+T.toLocaleString('en')+'. That is your new best!')}}
