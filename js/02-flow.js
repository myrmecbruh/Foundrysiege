// ---------- flow field ----------
function solid(x,y){if(x<0||y<0||x>=W||y>=H)return true;const i=y*W+x;return rock[i]||(grid[i]&&grid[i].t!=='hq')}
function tcost(i){const b=grid[i];if(!b||b.t==='hq')return 1;return b.t==='wall'?16:b.t==='belt'||b.t==='junc'?2.5:5}
function buildFlow(){dist=new Float64Array(W*H).fill(1e9);const hi=[],hd=[];
 const sw=(a,b)=>{let t=hi[a];hi[a]=hi[b];hi[b]=t;t=hd[a];hd[a]=hd[b];hd[b]=t};
 const push=(i,d)=>{hi.push(i);hd.push(d);let k=hi.length-1;while(k>0){const p=(k-1)>>1;if(hd[p]<=hd[k])break;sw(p,k);k=p}};
 const pop=()=>{const i=hi[0],d=hd[0],li=hi.pop(),ld=hd.pop();if(hi.length){hi[0]=li;hd[0]=ld;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<hi.length&&hd[l]<hd[m])m=l;if(r<hi.length&&hd[r]<hd[m])m=r;if(m===k)break;sw(m,k);k=m}}return[i,d]};
 for(let y=hq.y;y<hq.y+hq.fh;y++)for(let x=hq.x;x<hq.x+hq.fw;x++){dist[y*W+x]=0;push(y*W+x,0)}
 while(hi.length){const[i,d]=pop();if(d>dist[i])continue;const x=i%W,y=i/W|0;
  for(let k=0;k<8;k++){const nx=x+N8x[k],ny=y+N8y[k];if(nx<0||ny<0||nx>=W||ny>=H)continue;const ni=ny*W+nx;if(rock[ni])continue;
   if(k>=4&&(solid(x+N8x[k],y)||solid(x,y+N8y[k])))continue;const nd=d+tcost(ni)*(k>=4?1.42:1);if(nd<dist[ni]){dist[ni]=nd;push(ni,nd)}}}}

