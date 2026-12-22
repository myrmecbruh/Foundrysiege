// ---------- world ----------
function blob(x,y,r,f){for(let j=Math.floor(y-r-1);j<=y+r+1;j++)for(let i=Math.floor(x-r-1);i<=x+r+1;i++){if(i<1||j<1||i>=W-1||j>=H-1)continue;if(Math.hypot(i+.5-x,j+.5-y)<r+(rnd()-.5)*.9)f(j*W+i)}}
function vnoise(x,y,s){const gx=Math.floor(x/s),gy=Math.floor(y/s),fx=x/s-gx,fy=y/s-gy,h=(a,b)=>hash(a*7919+b*104729),sm=t=>t*t*(3-2*t),u=sm(fx),v=sm(fy);return(h(gx,gy)*(1-u)+h(gx+1,gy)*u)*(1-v)+(h(gx,gy+1)*(1-u)+h(gx+1,gy+1)*u)*v}
const nodes=[];
function node(t,d0,d1){for(let k=0;k<300;k++){const a=rnd()*6.28,d=d0+rnd()*(d1-d0),x=Math.round(W/2+Math.cos(a)*d),y=Math.round(H/2+Math.sin(a)*d*.66);if(x<5||y<5||x>=W-5||y>=H-5)continue;if(nodes.some(n=>Math.hypot(n[0]-x,n[1]-y)<14))continue;
 for(let j=y-2;j<=y+2;j++)for(let i=x-2;i<=x+2;i++)rock[j*W+i]=0;nodes.push([x,y]);ore[y*W+x]={t,a:(3000+rnd()*2000)|0};return}}
// the stone models standing on the rock tiles
function rocksBuild(){rocksL=[];const rk=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&rock[y*W+x];for(let i=0;i<W*H;i++)if(rock[i]){const x=i%W,y=i/W|0;let ox=0,oz=0,nb=0;for(let d=0;d<4;d++)if(rk(x+DX[d],y+DY[d])){ox+=DX[d];oz+=DY[d];nb++}
  const n=nb>=2&&hash(i*3)<.4?2:1;for(let k=0;k<n;k++){const h=hash(i*3+k*17),sz=S*(n>1?.8:1)*(.95+nb*.09+h*.12),sh=.82+hash(i*13+k)*.3,jx=(hash(i*5+k)-.5)*.25+ox*.18+(n>1?(k?.22:-.22):0),jz=(hash(i*7+k)-.5)*.25+oz*.18+(n>1?(k?-.12:.12):0);
   rocksL.push([(x+.5+jx)*S,(y+.5+jz)*S,sz,sz*(.6+nb*.12+hash(i*11+k)*.45),hash(i*19+k)*6.283,((nb>=3&&hash(i*41+k)<.42||hash(i*41+k)<.06?ROCKLOW:0)+hash(i*23+k)*ROCKLOW)|0,(hash(i*29+k)-.5)*.16,(hash(i*31+k)-.5)*.16,[sh,sh,sh*(.97+hash(i*37+k)*.06)]])}}}
function newGame(){
 seed=(Math.random()*1e9)|0;mapSeed=seed;gBase=null;grid=new Array(W*H).fill(null);rock=new Uint8Array(W*H);ore=new Array(W*H).fill(null);
 blds=[];enemies=[];nests=[];fx=[];wrecks=new Map();order=[];orderDirty=true;flowT=0;inv={fe:180,cu:180,ic:0,am:80,io:0,co:0,coal:0};deliv={fe:0,cu:0,ic:0};tier=1;pollution=0;waveN=0;waveT=600;spawnQ=[];plan=null;raidNest=null;time=0;pf=1;raidT=200;over=false;sel=null;kills=0;hqBurn=0;
 for(let k=0;k<34;k++){const x=rnd()*W,y=rnd()*H;if(Math.hypot(x-W/2,(y-H/2)*1.4)<14)continue;blob(x,y,1+rnd()*2.6,i=>rock[i]=1)}
 nodes.length=0;{const hx=W/2-3,hy=H/2-3;{const a0=rnd()*6.28;['io','co','coal'].forEach((t,k)=>{for(let tr=0;tr<40;tr++){const a=a0+k*2.094+(rnd()-.5)*.5,d=14+rnd()*3+tr*.15,x=Math.round(W/2+Math.cos(a)*d),y=Math.round(H/2+Math.sin(a)*d*.75);
  if(x>=hx-4&&x<hx+10&&y>=hy-4&&y<hy+14)continue;const ex=nodes.findIndex(n=>Math.hypot(n[0]-x,n[1]-y)<8);if(ex>=0){const n=nodes[ex];if(!ore[n[1]*W+n[0]]||ore[n[1]*W+n[0]].t!==t)continue}
  for(let j=y-2;j<=y+2;j++)for(let i=x-2;i<=x+2;i++)rock[j*W+i]=0;if(!nodes.some(n=>n[0]===x&&n[1]===y))nodes.push([x,y]);ore[y*W+x]={t,a:(3000+rnd()*2000)|0};break}})}}['io','co','coal','io','co','io','coal','co','io','co','coal','io','co','io'].forEach(t=>node(t,24,72));
 const hx=W/2-3,hy=H/2-3;for(let y=hy-2;y<hy+12;y++)for(let x=hx-2;x<hx+8;x++){rock[y*W+x]=0;ore[y*W+x]=null}

 hq={t:'hq',x:hx,y:hy,d:0,fw:6,fh:6,hp:3000,mhp:3000,cx:hx+3,cy:hy+3,cd:0,ang:-1.57,tgt:null,tc:0};blds.push(hq);
 for(let y=hy;y<hy+6;y++)for(let x=hx;x<hx+6;x++)grid[y*W+x]=hq;
 for(let k=0;k<4;k++)addNest(k);flowDirty=true;groundDirty=true;
 clutL=[]; // ground props removed in v0.79: the shell grass (16-grass.js) is the ground cover
 rocksBuild();
 respawn();partsInit()}
function respawn(){P.x=hq.cx*S;P.z=(hq.y+hq.fh+3)*S;P.y=0;P.vy=0;P.yaw=0;P.pitch=-.05;P.hp=100;P.dead=0;P.hurtT=9}
function addNest(side){side=side??(rnd()*4|0);let x,y,tries=0;
 do{const s=(side+tries)%4;if(s===0){x=2;y=4+rnd()*(H-8)|0}else if(s===1){x=W-3;y=4+rnd()*(H-8)|0}else if(s===2){y=2;x=4+rnd()*(W-8)|0}else{y=H-3;x=4+rnd()*(W-8)|0}tries++}
 while(tries<16&&(grid[y*W+x]||nests.some(n=>Math.hypot(n.x-x,n.y-y)<20)));
 for(let j=y-2;j<=y+2;j++)for(let i=x-2;i<=x+2;i++)if(i>=0&&j>=0&&i<W&&j<H){if(rock[j*W+i]){rock[j*W+i]=0;rocksL=rocksL.filter(r=>Math.floor(r[0]/S)!==i||Math.floor(r[1]/S)!==j)}const b=grid[j*W+i];if(b&&b.t!=='hq')destroy(b,true)}
 nests.push({nest:1,x,y,cx:x+.5,cy:y+.5,hp:1200,mhp:1200});groundDirty=true;flowDirty=true}


function hxC(h){return hx(h)} // hx is shadowed inside newGame