// ---------- flow field ----------
// the way to the HQ, for the starting area and FM tiles around it (01-plateau.js). Cliffs are closed, so they come up the ramps. Further out drones head straight for the HQ until they get there
const fI=(x,y)=>x<-FM||y<-FM||x>=HW+FM||y>=HH+FM?-1:(y+FM)*FW+x+FM;
const distAt=(x,y)=>{const i=fI(x,y);return i<0?1e9:dist[i]};
// what stands on a tile for enemies: they step over a torn pipe
let stLow=i=>null; // a wall or ramp the player built on the ground (99-structures.js)
const enB=i=>{const b=grid.get(i)||stLow(i);return b&&b.brk?tileLanes(tX(i),tY(i)).find(q=>!q.brk)||null:b};
function solid(x,y){const i=y*W+x,b=enB(i);return!!rock.get(i)||plK(x,y)===1||!!(b&&b.t!=='hq')}
function tcost(i){const b=enB(i);if(!b||b.t==='hq')return 1;return b.t==='wall'||b.t==='stwall'?16:b.t==='belt'||b.t==='junc'||b.t==='pipe'?2.5:5}
// add = extra cost per tile (enemies that avoid turrets, 85-evolve.js)
// cl = for climbers (99-climb.js): cliffs are open but slow, walls cost what climbing them takes
function buildFlow(add,cl){dist=new Float64Array(FW*FHH).fill(1e9);const cost=new Uint8Array(FW*FHH);for(let y=0,i=0;y<FHH;y++)for(let x=0;x<FW;x++,i++){const w=(y-FM)*W+x-FM;const k=plK(x-FM,y-FM)===1,c=k?0:tcost(w);cost[i]=rock.get(w)?0:k?cl?16:0:cl&&c===16?8:2*c}const free=(x,y)=>cost[y*FW+x]===2; // cost: twice tcost, 0 = stone
const hi=[],hd=[];
 const sw=(a,b)=>{let t=hi[a];hi[a]=hi[b];hi[b]=t;t=hd[a];hd[a]=hd[b];hd[b]=t};
 const push=(i,d)=>{hi.push(i);hd.push(d);let k=hi.length-1;while(k>0){const p=(k-1)>>1;if(hd[p]<=hd[k])break;sw(p,k);k=p}};
 const pop=()=>{const i=hi[0],d=hd[0],li=hi.pop(),ld=hd.pop();if(hi.length){hi[0]=li;hd[0]=ld;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<hi.length&&hd[l]<hd[m])m=l;if(r<hi.length&&hd[r]<hd[m])m=r;if(m===k)break;sw(m,k);k=m}}return[i,d]};
 for(let y=hq.y;y<hq.y+hq.fh;y++)for(let x=hq.x;x<hq.x+hq.fw;x++){dist[fI(x,y)]=0;push(fI(x,y),0)}
 while(hi.length){const[i,d]=pop();if(d>dist[i])continue;const x=i%FW,y=i/FW|0;
  for(let k=0;k<8;k++){const nx=x+N8x[k],ny=y+N8y[k];if(nx<0||ny<0||nx>=FW||ny>=FHH)continue;const ni=ny*FW+nx;if(!cost[ni])continue;
   if(k>=4&&(!free(nx,y)||!free(x,ny)))continue;const nd=d+(cost[ni]/2+(add?add[ni]:0))*(k>=4?1.42:1);if(nd<dist[ni]){dist[ni]=nd;push(ni,nd)}}}}

