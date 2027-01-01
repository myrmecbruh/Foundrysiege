// ---------- world ----------
function blob(x,y,r,f){for(let j=Math.floor(y-r-1);j<=y+r+1;j++)for(let i=Math.floor(x-r-1);i<=x+r+1;i++){if(i<1||j<1||i>=HW-1||j>=HH-1)continue;if(Math.hypot(i+.5-x,j+.5-y)<r+(rnd()-.5)*.9)f(j*W+i)}}
function vnoise(x,y,s){const gx=Math.floor(x/s),gy=Math.floor(y/s),fx=x/s-gx,fy=y/s-gy,h=(a,b)=>hash(a*7919+b*104729),sm=t=>t*t*(3-2*t),u=sm(fx),v=sm(fy);return(h(gx,gy)*(1-u)+h(gx+1,gy)*u)*(1-v)+(h(gx,gy+1)*(1-u)+h(gx+1,gy+1)*u)*v}
const nodes=[];
// a cluster of n deposits on the plateau, d0 to d1 tiles from the HQ (clGrow: 01-chunks.js). The three beside the HQ stand alone
function cluster(t,n,d0,d1){const in_=(x,y)=>x>=5&&y>=5&&x<HW-5&&y<HH-5&&Math.hypot(x-HW/2,y-HH/2)>18&&nodes.every(q=>Math.hypot(q[0]-x,q[1]-y)>=14);let best=[];
 for(let k=0;k<60&&best.length<n;k++){const a=rnd()*6.28,d=d0+rnd()*(d1-d0),x=Math.round(HW/2+Math.cos(a)*d),y=Math.round(HH/2+Math.sin(a)*d*.66);if(!in_(x,y))continue;const c=clGrow(rnd,x,y,n,in_);if(c.length>best.length)best=c}
 for(const[x,y]of best){for(let j=y-2;j<=y+2;j++)for(let i=x-2;i<=x+2;i++)rock.set(j*W+i,0);nodes.push([x,y]);ore.set(y*W+x,{t,a:(3000+rnd()*2000)|0})}}
function newGame(){
 seed=(Math.random()*1e9)|0;mapSeed=seed;grid=new TileMap();rock=new TileMap();ore=new TileMap();
 blds=[];enemies=[];nests=[];wrecks=new Map();order=[];orderDirty=true;flowT=0;inv={fe:180,cu:180,ic:0,am:80,io:0,co:0,coal:0};deliv={fe:0,cu:0,ic:0};tier=1;pollution=0;TH.raid=0;waveN=0;waveT=600;spawnQ=[];plan=null;time=0;pf=1;over=false;sel=null;kills=0;hqBurn=0;
 for(let k=0;k<34;k++){const x=rnd()*HW,y=rnd()*HH;if(Math.hypot(x-HW/2,(y-HH/2)*1.4)<14)continue;blob(x,y,1+rnd()*2.6,i=>rock.set(i,1))}
 nodes.length=0;{const hx=HW/2-3,hy=HH/2-3;{const a0=rnd()*6.28;['io','co','coal'].forEach((t,k)=>{for(let tr=0;tr<40;tr++){const a=a0+k*2.094+(rnd()-.5)*.5,d=14+rnd()*3+tr*.15,x=Math.round(HW/2+Math.cos(a)*d),y=Math.round(HH/2+Math.sin(a)*d*.75);
  if(x>=hx-4&&x<hx+10&&y>=hy-4&&y<hy+14)continue;const ex=nodes.findIndex(n=>Math.hypot(n[0]-x,n[1]-y)<8);if(ex>=0){const n=nodes[ex];if(!ore.get(n[1]*W+n[0])||ore.get(n[1]*W+n[0]).t!==t)continue}
  for(let j=y-2;j<=y+2;j++)for(let i=x-2;i<=x+2;i++)rock.set(j*W+i,0);if(!nodes.some(n=>n[0]===x&&n[1]===y))nodes.push([x,y]);ore.set(y*W+x,{t,a:(3000+rnd()*2000)|0});break}})}}[['io',3],['co',5],['coal',3],['io',3]].forEach(([t,n])=>cluster(t,n,28,64));
 const hx=HW/2-3,hy=HH/2-3;for(let y=hy-2;y<hy+12;y++)for(let x=hx-2;x<hx+8;x++){rock.set(y*W+x,0);ore.set(y*W+x,null)}

 hq={t:'hq',x:hx,y:hy,d:0,fw:6,fh:6,hp:BAL.hqHp,mhp:BAL.hqHp,cx:hx+3,cy:hy+3,cd:0,ang:-1.57,tgt:null,tc:0};blds.push(hq);
 for(let y=hy;y<hy+6;y++)for(let x=hx;x<hx+6;x++)grid.set(y*W+x,hq);
 RG.on=RG.dep=true;RG.keep=new Set();RG.spare=[];RG.solo=new Set();RG.built=[];plMake(true);chReset();for(let k=0;k<PL.ramps.length;k++)addNest(k);flowDirty=true;groundDirty=true;
 clutL=[]; // ground props removed in v0.79: the shell grass (16-grass.js) is the ground cover
 respawn();partsInit();chTick()}
function respawn(){P.x=hq.cx*S;P.z=(hq.y+hq.fh+3)*S;P.y=0;P.vy=0;P.yaw=0;P.pitch=-.05;P.hp=BAL.hp;P.dead=0;P.hurtT=9}
function addNest(side){side=side??(rnd()*4|0);let x,y,tries=0;
 if(PL.on){let k=0;while(k<PL.ramps.length*3-1&&nests.some(n=>n.x===plNest(k)[0]&&n.y===plNest(k)[1]))k++;[x,y]=plNest(k)}else do{const s=(side+tries)%4;if(s===0){x=2;y=4+rnd()*(HH-8)|0}else if(s===1){x=HW-3;y=4+rnd()*(HH-8)|0}else if(s===2){y=2;x=4+rnd()*(HW-8)|0}else{y=HH-3;x=4+rnd()*(HW-8)|0}tries++}
 while(tries<16&&(grid.get(y*W+x)||nests.some(n=>Math.hypot(n.x-x,n.y-y)<20)));
 for(let j=y-2;j<=y+2;j++)for(let i=x-2;i<=x+2;i++){rockClear(i,j);const b=grid.get(j*W+i);if(b&&b.t!=='hq')destroy(b,true)}
 nests.push({nest:1,x,y,cx:x+.5,cy:y+.5,hp:BAL.nest,mhp:BAL.nest});groundDirty=true;flowDirty=true}


function hxC(h){return hx(h)} // hx is shadowed inside newGame