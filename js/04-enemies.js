// ---------- enemies ----------
const eH=e=>EH[e.t]+(e.up||0); // how high its middle is above the ground: up = metres it has climbed (99-climb.js)
function spawn(t,n){const s=EN[t],m=1+Math.min(waveN,RAID.tough)*.1;enemies.push({t,x:n.cx+(rnd()-.5)*1.5,y:n.cy+(rnd()-.5)*1.5,hp:s.hp*m,mhp:s.hp*m,ac:0,ox:(rnd()-.5)*.5,oy:(rnd()-.5)*.5,ph:rnd()*6,tg:null,hd:0,hit:0})}
function moveTo(e,tx,ty,dt){const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||1,s=Math.min(d,EN[e.t].spd*(e.sp||1)*dt);e.x+=dx/d*s;e.y+=dy/d*s;e.ph+=dt*10;if(d>.01)e.hd=Math.atan2(dy,dx)}
function bite(e,b,dt){e.ac-=dt;if(e.ac<=0){e.ac=EN[e.t].rate;damage(b,EN[e.t].dmg)}}
function hurtPlayer(d){if(P.dead>0)return;P.hp-=d;P.hurtT=0;P.hurtFx=1;if(P.hp<=0){P.dead=BAL.down;P.hp=0;toast('You went down. Respawning at HQ…',1)}}
function rectD(e,b){const tx=Math.max(b.x,Math.min(b.x+b.fw,e.x)),ty=Math.max(b.y,Math.min(b.y+b.fh,e.y));return[tx,ty,Math.hypot(tx-e.x,ty-e.y)]}
// how near you must be for it to come after you, in tiles; hunters see further (85-evolve.js)
// one that hunts you also comes for you from afar while a spotter's mark is on you (99-ping.js)
const foeSee=e=>{const s=(EN[e.t].fly?3:5)+(EN[e.t].see||0);if(!(EN[e.t].see>0)||!PG.M.size)return s;const m=pgBy(e,P);if(!m||m===e)return s;if(Math.hypot(P.x/S-e.x,P.z/S-e.y)>s)e._pm=[m,'p'];return Math.max(s,esR('spotters heard within')/S)};
function updEnemy(e,dt){if(e.hit>0)e.hit-=dt;
 const px=P.x/S,py=P.z/S,pw=P.dead>0||P.y>2.6&&P.ground&&!EN[e.t].fly?99:Math.hypot(px-e.x,py-e.y),see=foeSee(e),pd=pw<see&&!EN[e.t].fly&&plCross(e.x,e.y,px,py)?99:pw; // not up or down a cliff
 const far=pd>=5&&pd<see&&!EN[e.t].fly?Math.floor(e.y+(py-e.y)/pd*.8)*W+Math.floor(e.x+(px-e.x)/pd*.8):-1; // a hunter's next tile: rock sends it the usual way, a machine is bitten
 if(pd<see&&!(far>=0&&rock.get(far))){const w=far>=0&&enB(far);if(w)return bite(e,w,dt);if(pd<.45+EN[e.t].r){e.ac-=dt;e.hd=Math.atan2(py-e.y,px-e.x);if(e.ac<=0){e.ac=EN[e.t].rate;hurtPlayer(EN[e.t].dmg*.6,e)}}else moveTo(e,px,py,dt);return}
 if(EN[e.t].fly){if(!e.tg||e.tg.dead){let best=hq,bd=1e9;for(const b of blds)if(b.t==='turret'||b.t==='tesla'){const d=(b.cx-e.x)**2+(b.cy-e.y)**2;if(d<bd){bd=d;best=b}}e.tg=best}
  if(rectD(e,e.tg)[2]<.6)bite(e,e.tg,dt);else moveTo(e,e.tg.cx,e.tg.cy,dt);return}
 const cx=Math.floor(e.x),cy=Math.floor(e.y),ci=cy*W+cx,here=enB(ci);if(here)return bite(e,here,dt);
 let best=null,bd=distAt(cx,cy);for(let k=0;k<8;k++){const nx=cx+N8x[k],ny=cy+N8y[k];const ni=ny*W+nx;if(rock.get(ni))continue;if(k>=4&&(solid(nx,cy)||solid(cx,ny)))continue;const dn=distAt(nx,ny);if(dn<bd){bd=dn;best=ni}}
 if(best===null)return moveTo(e,hq.cx,hq.cy,dt);const b=enB(best),bx=tX(best)+.5,by=tY(best)+.5;
 if(b){const q=rectD(e,b);if(q[2]<.4+EN[e.t].r)return bite(e,b,dt);moveTo(e,q[0],q[1],dt)}
 else moveTo(e,bx+e.ox,by+e.oy,dt)}
// ---- Threat (v1.93) [gospel, Dec 23]: one number for how much the hivemind sends. It starts at RAID.first and grows as you expand; one point makes about one small enemy; what each trait costs is in 85-evolve.js.
// How it grows is Claude's proposal: a finished machine counts 1, more if it smokes, half on the plateau, where all of them together add RAID.home at most, so raids up there stay small [gospel, Dec 22].
// Below, every machine counts in full [gospel, Dec 22], and more the further out it stands. Turret machines never count. Running air filters count against it.
const RAID={first:6,home:6,half:.5,smoke:4,gap:240,tough:10,alive:150};
const TH={v:RAID.first,home:0,out:0,t:-9,n:-1,hq:null,raid:0,best:0};try{TH.best=+localStorage.getItem('fs-best')||0}catch(e){}
const thBelow=b=>PL.on?b.cx<-FM||b.cy<-FM||b.cx>=HW+FM||b.cy>=HH+FM||gY(b.cx*S,b.cy*S)<-PL.H/2:!inHome(b.cx,b.cy); // table mountains out in the regions are not the plateau
function thOf(b){if(!b.mods||b.ghost||b.dead)return 0;const M=b.mods.filter(m=>!m.ghost);if(!M.length||M.some(isTur))return 0;let s=0;for(const m of M)s+=m.k==='filter'?m.on&&!b.off?-BAL.clean:0:Math.max(0,MOD[m.k].pol||0);return 1+s/RAID.smoke}
function thCalc(){let up=0,out=0;for(const b of blds){const w=thOf(b);if(!w)continue;if(thBelow(b))out+=w;else up+=w}
 TH.home=Math.max(0,Math.min(RAID.home,up*RAID.half));TH.out=Math.max(0,out+Math.min(0,up));TH.v=Math.floor(RAID.first+TH.home+TH.out+1e-6);TH.t=time;TH.n=blds.length;TH.hq=hq;return TH.v}
const threat=()=>Math.abs(time-TH.t)>.5||TH.n!==blds.length||TH.hq!==hq?thCalc():TH.v;
function startWave(){waveN++;if(!nests.length||(waveN%3===0&&!trOn()&&nests.length<(PL.ramps.length||4))){addNest();toast('A new fabricator has come online',1)}
 const T=thCalc(),src=plan&&plan.filter(n=>nests.includes(n)).length?plan.filter(n=>nests.includes(n)):nests.slice(),list=suRaid(src,T),E=Math.round(T-SU.held+SU.out),dur=25*Math.max(1,list.length/40);plan=null;list.forEach(([t,n],k)=>spawnQ.push({t,at:time+k*dur/list.length,n})); // fabricators launch one after another, so the single blinker always shows where enemies come from
 if(list.length)TH.raid=Math.max(TH.raid,E);waveT=Math.max(RAID.gap,360-T)+dur-25;if(!list.length){toast(SU.say,1);return}const K=new Set(list.map(q=>q[0])).size,one=list.length===1;toast('Raid '+waveN+', Threat '+E.toLocaleString('en')+': '+(one?'one enemy is coming':list.length+' enemies of '+K+' kind'+(K>1?'s':'')+' are coming')+(trOn()?' from '+endWay(src[0].cx,src[0].cy):PL.on?' up the ramp':'')+'!',1)}
// Taunt (v1.95) [gospel, Dec 23]: the player calls the next raid at once; again for the one after it. The timer starts over, so nothing is skipped or sent twice
function taunt(){if(started&&!over&&!paused)startWave()}
// a raid is survived once its last drone is gone and the HQ still stands
function thCheck(){if(!TH.raid||over||spawnQ.length||enemies.length)return;const T=TH.raid;TH.raid=0;if(SU.held>0)toast(SU.say,1);if(T>TH.best){TH.best=T;try{localStorage.setItem('fs-best',T)}catch(e){}toast('Survived Threat '+T.toLocaleString('en')+'. That is your new best!')}}
