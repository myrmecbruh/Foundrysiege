// ---------- 2D ground texture + icons ----------
let gBase=null; // set to null to have every ground picture drawn again
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const GPAL=[[98,82,60],[110,94,67],[118,106,72],[106,106,66],[92,100,60]].map(c=>c.map(x=>x/255));
// the soil colours of a chunk with stains and ore glow, for the minimap and the plain ground (Ground tab off): c.cv, 2 or 4 pixels a tile
function chColour(c){const K=GSTYLE?2:4,B=GSTYLE?1:K,w=CS*B,x0=c.cx*CS,y0=c.cy*CS;
 if(!c.base||c.base.width!==w){const cv=c.base=document.createElement('canvas');cv.width=cv.height=w;const cx=cv.getContext('2d'),im=cx.createImageData(w,w),D=im.data;
  for(let py=0;py<w;py++)for(let px=0;px<w;px++){const fx=x0+px/B,fy=y0+py/B,n=vnoise(fx,fy,9),m=vnoise(fx+500,fy,23),q=vnoise(fx+90,fy+40,3.5),t=Math.min(.999,Math.max(0,(n*.65+m*.55+q*.25-.35)*1.35))*(GPAL.length-1),i=Math.floor(t),f=t-i,c0=GPAL[i],c1=GPAL[Math.min(GPAL.length-1,i+1)],h=(y0*B+py)*7919+(x0*B+px)*31,
   k=GSTYLE?c0.map((x,q)=>x+(c1[q]-x)*f):GPAL[Math.min(GPAL.length-1,f>hash(h+911)?i+1:i)],st=!GSTYLE&&rock.get((y0+Math.floor(py/B))*W+x0+Math.floor(px/B)),j=GSTYLE?1:(hash(h)-.5)*.06+1,o=(py*w+px)*4;D[o]=(st?66:k[0]*255)*j;D[o+1]=(st?62:k[1]*255)*j;D[o+2]=(st?56:k[2]*255)*j;D[o+3]=255}
  if(RG.on&&!rgHome(c.cx,c.cy)){const L=rgLand(c.cx,c.cy),M=[],mix4=(u,v)=>{const i=Math.floor(u),j=Math.floor(v),a=M[j*13+i],b=M[j*13+i+1],e=M[j*13+13+i],f=M[j*13+14+i];u-=i;v-=j;return a.map((q,k)=>(q*(1-u)+b[k]*u)*(1-v)+(e[k]*(1-u)+f[k]*u)*v)};for(let j=0;j<=12;j++)for(let i=0;i<=12;i++)M.push(rgMix(rgW(x0+i*4,y0+j*4),RG_MAP,[0,0,0]).concat(rgW(x0+i*4,y0+j*4).reduce((a,v)=>a+v,0)));
   for(let py=0;py<w;py++)for(let px=0;px<w;px++){const o=(py*w+px)*4,X=px/B,Y=py/B,m=mix4(X/4,Y/4),k=L?L.k[Math.floor(Y)*CS+Math.floor(X)]:0,h=L?L.h[2*Math.floor(Y)*(2*CS+1)+2*Math.floor(X)]:-PL.H,v=GSTYLE?(k===1?.3:k===2?1.45:1+(h+PL.H)/RG.T*.16)*(.75+(D[o]-90)/90):1;for(let q=0;q<3;q++)D[o+q]=(D[o+q]*(1-m[3])+m[q])*v}}
  cx.putImageData(im,0,0)}
 const cv=c.cv||document.createElement('canvas');cv.width=cv.height=CS*K;const g=cv.getContext('2d');g.drawImage(c.base,0,0,CS*K,CS*K);g.translate(-x0*K,-y0*K);
 const dot=(x,y,r0,R,a,b)=>{const px=x*K,py=y*K,gr=g.createRadialGradient(px,py,r0*K,px,py,R*K);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(px-R*K,py-R*K,2*R*K,2*R*K)};
 if(VIS.clut)chAround(c,q=>floraStain(g,floraClusters(q),K,c)); // soil stained under flora clusters (16-grass.js)
 chAround(c,q=>{for(const n of q.nodes){const o=ore.get(n[1]*W+n[0]);if(!o)continue;const l=o.t==='coal'?'#111111':IT[o.t].c;dot(n[0]+.5,n[1]+.5,.08,2.5,l,l+'00')}});
 for(const n of nests)if(chNear(c,n.cx,n.cy,5))dot(n.cx,n.cy,.16,5,'#2a0d3a','#2a0d3a00');c.cv=cv}
const chAround=(c,f)=>{for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){const q=chunks.get(chK(c.cx+x,c.cy+y));if(q)f(q)}};
// is a tile place within m tiles of a chunk?
const chNear=(c,x,y,m)=>x>c.cx*CS-m&&y>c.cy*CS-m&&x<(c.cx+1)*CS+m&&y<(c.cy+1)*CS+m;
// ground debug settings (Ground tab, 45-ground-dbg.js)
const GRDDEF={v:2,on:1,solo:0,cell:1.1,bump:100,patch:1,soft:150,rock:50,flora:50,ore:50,floraM:.3,oreM:4.5,minM:7,min:100,feet:100,rub:100,heap:100,myc:100,nod:23,bright:100,sat:67,warm:0,tint:0,spec:100,gloss:100}; // absolute units: metres and percent
let GRD=Object.assign({},GRDDEF);try{const sv=JSON.parse(localStorage.getItem('fs-ground2')||'{}');if(sv.soft!=null&&!sv.v)sv.soft=Math.round(sv.soft*1.5);Object.assign(GRD,sv,{v:2})}catch(e){} // v2: blend softness in cm
// splat map for the procedural ground (07-gl.js gnd()): r = rock, g = flora clusters, b = ore. 4 texels a tile, blurred, one square per chunk.
// The texture holds the CH_N x CH_N chunks round you and wraps: chunk cx,cy lives in square cx mod CH_N, cy mod CH_N, so walking only draws the chunks that come into view.
const SPK=4,SPM=4,gSplat=document.createElement('canvas'),gSpRaw=document.createElement('canvas');gSplat.width=gSplat.height=CS*SPK;gSpRaw.width=gSpRaw.height=(CS+2*SPM)*SPK;
function chSplat(ch){const K=SPK,w=gSpRaw.width,c=gSpRaw.getContext('2d'),g=gSplat.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.fillStyle='#000';c.fillRect(0,0,w,w);c.globalCompositeOperation='lighter';c.translate((SPM-ch.cx*CS)*K,(SPM-ch.cy*CS)*K);
 const blob=(x,y,R,col)=>{if(!chNear(ch,x,y,SPM+R))return;const px=x*K,py=y*K;R*=K;const gr=c.createRadialGradient(px,py,0,px,py,R);gr.addColorStop(0,col+'ff');gr.addColorStop(.5,col+'99');gr.addColorStop(1,col+'00');c.fillStyle=gr;c.fillRect(px-R,py-R,2*R,2*R)};
 chAround(ch,q=>{for(const i of q.tiles)blob(tX(i)+.5,tY(i)+.5,1.5,'#ff0000')}); // round, overlapping blobs: no square tile edges
 if(VIS.clut)chAround(ch,q=>{for(const cl of floraClusters(q))blob(cl.x/S,cl.z/S,Math.max(.2,cl.rad+GRD.floraM)/S,'#00ff00')});
 chAround(ch,q=>{for(const n of q.nodes)if(ore.get(n[1]*W+n[0]))blob(n[0]+.5,n[1]+.5,GRD.oreM/S,'#0000ff')});
 g.clearRect(0,0,CS*K,CS*K);g.filter='blur(3px)';g.drawImage(gSpRaw,-SPM*K,-SPM*K);g.filter='none'}
// ---- keeps the ground pictures up to date: all of them for a new map, later a third of a chunk a frame, nearest first ----
let gvVer=0,gvSlots=[],gvKey='',gvDirty=true; // gvSlots: which chunk each square of the textures shows, and what it looked like when it was drawn
function chSig(c){let s=c.tiles.length+'';chAround(c,q=>{for(const n of q.nodes)if(chNear(c,n[0],n[1],10)&&ore.get(n[1]*W+n[0]))s+=','+n[0]+'.'+n[1]});return s}
function groundTick(){if(!splatTex){splatTex=gl.createTexture();MG.sp=gl.createTexture();for(const[u,t,f]of[[gl.TEXTURE14,splatTex,gl.LINEAR],[gl.TEXTURE12,MG.sp,gl.LINEAR],[gl.TEXTURE0,tex,gl.LINEAR]]){gl.activeTexture(u);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,CH_N*CS*SPK,CH_N*CS*SPK,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT)}}
 if(!gBase){gBase=1;groundDirty=true;for(const c of chunks.values())c.base=null}
 if(groundDirty||gvDirty){gvDirty=false;gvKey=[GSTYLE,VIS.clut,GRD.floraM,GRD.oreM,GRD.minM,GRS.clusters,GRS.csize,GRS.colA,GRS.colB].join();if(groundDirty)for(const c of chunks.values())c.sig=null;groundDirty=false;
  const a=Math.floor(P.x/CM),b=Math.floor(P.z/CM);gvTodo=[];for(let y=b-CH_SEEN;y<=b+CH_SEEN;y++)for(let x=a-CH_SEEN;x<=a+CH_SEEN;x++){const c=chunks.get(chK(x,y));if(!c)continue;c.sig=c.sig||chSig(c);const k=gvKey+'|'+c.sig+'|'+nests.filter(n=>chNear(c,n.cx,n.cy,5)).length,q=gvSlots[mod(y,CH_N)*CH_N+mod(x,CH_N)];if(!q||q[0]!==c||q[1]!==k)gvTodo.push([c,k,Math.hypot(x-a,y-b)])}gvTodo.sort((p,q)=>p[2]-q[2])}
 const all=!gvSlots.length;if(!all&&gvTodo.length&&(chQ.length||VIS.clut&&!floraClReady(gvTodo[0][0],performance.now()+3)))return gl.activeTexture(gl.TEXTURE0),gl.bindTexture(gl.TEXTURE_2D,tex); // walking on: first the land beyond it, then its plants, then its pictures, one a frame (v2.27)
 for(let n=all?999:1;n>0&&gvTodo.length;n--){const q=gvTodo[0],[c,k]=q,i=q[3]=(q[3]||0)+1;if(i===3)gvTodo.shift();const x=mod(c.cx,CH_N),y=mod(c.cy,CH_N),put=(u,t,cv)=>{gl.activeTexture(u);gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,x*CS*SPK,y*CS*SPK,gl.RGBA,gl.UNSIGNED_BYTE,cv)};if(i===1){chSplat(c);put(gl.TEXTURE14,splatTex,gSplat)}else if(i===2)put(gl.TEXTURE12,MG.sp,mgSplat(c));else{chColour(c);if(!GSTYLE)put(gl.TEXTURE0,tex,c.cv);gvSlots[y*CH_N+x]=[c,k,++gvVer]}}
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex)}
let gvTodo=[];
// does n push items into belt b? A frame does through an output port that faces b's lane.
function feeds(n,b,dp){if(!n||n.dead)return false;const h=evIn(b);if(b.sl&&(b.lx-DX[b.d]!==n.lx||b.ly-DY[b.d]!==n.ly)&&!FR[n.t])return false; // a ramp only takes from behind
 if(n.t==='belt')return n.lx+DX[n.d]===b.lx&&n.ly+DY[n.d]===b.ly&&evOut(n)===h;
 if(FR[n.t])return !n.ghost&&n.mods.some(m=>m.k==='out'&&!m.ghost&&portH(n,m)===h&&!(b.sl&&m.face!==b.d)&&portLane(n,m).join()===b.lx+','+b.ly);
 if(h||n.t!=='junc'&&n.t!=='split')return false;const dx=b.lx-n.lx,dy=b.ly-n.ly;if(Math.abs(dx)+Math.abs(dy)!==1||(b.t==='belt'&&b.lx+DX[b.d]===n.lx&&b.ly+DY[b.d]===n.ly))return false;
 return n.t==='split'||((dp|0)<=3&&feeds(laneAt(n.lx-dx,n.ly-dy),n,(dp|0)+1))}
// the lane in front of a port
const portLane=(b,m)=>[b.x*2+m.vx[0][0]+DX[m.face],b.y*2+m.vx[0][1]+DY[m.face]];
const laneNb=(b,d)=>d===b.d?laneIn(b.lx+DX[d],b.ly+DY[d],evOut(b)):laneOut(b.lx+DX[d],b.ly+DY[d],evIn(b));
function curveOf(b){if(b.straight||feeds(laneNb(b,(b.d+2)%4),b))return 0;const fl=feeds(laneNb(b,(b.d+3)%4),b),fr=feeds(laneNb(b,(b.d+1)%4),b);return fl&&!fr?-1:fr&&!fl?1:0}
// where an item sits on a belt, in tiles; p runs 0-1 over one lane
function beltPtV(b,p){if(!b.cv){const bk=laneNb(b,(b.d+2)%4),fr=laneNb(b,b.d),a=bk&&FR[bk.t]&&feeds(bk,b)?-.25:0,z=fr&&FR[fr.t]?1.25:fr&&fr.t==='belt'&&fr.d%2!==b.d%2&&!fr.cv?1.5:1,u=(a+p*(z-a)-.5)/2;return[b.cx+DX[b.d]*u,b.cy+DY[b.d]*u]}return beltPt(b,p)}
function beltPt(b,p){let x,y;if(!b.cv){x=p-.5;y=0}else{const t=Math.PI-p*Math.PI/2;x=.5+.5*Math.cos(t);y=(-.5+.5*Math.sin(t))*-b.cv}x/=2;y/=2;const a=b.d*Math.PI/2,c=Math.cos(a),n=Math.sin(a);return[b.cx+x*c-y*n,b.cy+x*n+y*c]}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)}
function drawItem(c,it,x,y,s){const r=s*.15;c.fillStyle=IT[it].c;if(it==='io'||it==='co'||it==='coal'||RAWS.includes(it)){c.beginPath();c.arc(x,y,r,0,7);c.fill();if(it==='coal'){c.strokeStyle='#666';c.lineWidth=1;c.stroke()}}
 else if(it==='am'){c.fillRect(x-r*.5,y-r,r,r*2);c.fillStyle='#a8861e';c.fillRect(x-r*.5,y-r,r,r*.6)}
 else{c.fillRect(x-r,y-r,r*2,r*2);if(it==='ic'){c.strokeStyle='#0b5a33';c.lineWidth=1;c.strokeRect(x-r*.5,y-r*.5,r,r)}}}
function arrow(c,s,d,col){c.save();c.translate(s/2,s/2);c.rotate(d*Math.PI/2);c.fillStyle=col;c.beginPath();c.moveTo(s/2-1,0);c.lineTo(s/2-6*s/32,-4*s/32);c.lineTo(s/2-6*s/32,4*s/32);c.fill();c.restore()}
function box(c,s,col){rr(c,2*s/32,2*s/32,s-4*s/32,s-4*s/32,4*s/32);c.fillStyle=col;c.fill();c.strokeStyle='#00000080';c.lineWidth=1.5;c.stroke();c.fillStyle='#ffffff14';c.fillRect(3*s/32,3*s/32,s-6*s/32,3*s/32)}
function drawB(c,b,x,y,s,T){const m=s/32;c.save();c.translate(x,y);
 switch(b.t){
 case 'belt':{c.fillStyle='#262a30';c.fillRect(0,0,s,s);c.save();c.translate(s/2,s/2);c.rotate(b.d*Math.PI/2);const off=((T*BS)%.5);c.strokeStyle='#58616e';c.lineWidth=2*m;
  const chev=()=>{c.beginPath();c.moveTo(-4*m,-7*m);c.lineTo(2*m,0);c.lineTo(-4*m,7*m);c.stroke()};
  if(!b.cv){c.fillStyle='#363c45';c.fillRect(-s/2,-s*.36,s,s*.72);c.beginPath();c.rect(-s/2,-s*.36,s,s*.72);c.clip();for(let k=-1;k<2;k++){c.save();c.translate(-s/4+(off+k*.5)*s,0);chev();c.restore()}}
  else{if(b.cv>0)c.scale(1,-1);const cx=s/2,cy=-s/2;c.fillStyle='#363c45';c.beginPath();c.arc(cx,cy,s*.86,Math.PI/2,Math.PI);c.arc(cx,cy,s*.14,Math.PI,Math.PI/2,true);c.closePath();c.fill();c.save();c.clip();
   for(let k=0;k<3;k++){const q=(off+k*.5-.1)/.785;if(q<0||q>1)continue;const t=Math.PI-q*Math.PI/2;c.save();c.translate(cx+Math.cos(t)*s/2,cy+Math.sin(t)*s/2);c.rotate(Math.atan2(-Math.cos(t),Math.sin(t)));chev();c.restore()}c.restore()}
  c.restore();break}
 case 'junc':box(c,s,'#4a4f5a');c.fillStyle='#f2b33d';c.fillRect(4*m,13*m,24*m,6*m);c.fillStyle='#3a8fd8';c.fillRect(13*m,4*m,6*m,24*m);break;
 case 'split':box(c,s,'#4a4f5a');for(const k of[0,1,2,3])arrow(c,s,k,'#f2b33d');c.fillStyle='#2b2f36';c.fillRect(11*m,11*m,10*m,10*m);break;
 case 'miner':box(c,s,'#5a6372');c.save();c.translate(s/2,s/2);c.rotate(b.anim||0);c.strokeStyle='#c9d1dc';c.lineWidth=2.5*m;for(let k=0;k<3;k++){c.rotate(2.09);c.beginPath();c.moveTo(0,0);c.lineTo(8*m,0);c.stroke()}c.restore();c.fillStyle='#2b3038';c.beginPath();c.arc(s/2,s/2,3*m,0,7);c.fill();arrow(c,s,b.d,'#f2b33d');break;
 case 'smelter':box(c,s,'#6b4a3a');c.fillStyle=b.work?`hsl(${25+Math.sin(T*9)*8},100%,${55+Math.sin(T*13)*8}%)`:'#2a1d17';rr(c,9*m,11*m,14*m,11*m,3*m);c.fill();c.fillStyle='#3b2a22';c.fillRect(13*m,4*m,6*m,6*m);arrow(c,s,b.d,'#f2b33d');break;
 case 'asm':box(c,s,'#3d5570');c.save();c.translate(s/2,s/2);c.rotate(b.anim||0);c.fillStyle='#9fb6cf';for(let k=0;k<6;k++){c.rotate(1.047);c.fillRect(-2*m,-9*m,4*m,4*m)}c.beginPath();c.arc(0,0,6*m,0,7);c.fill();c.fillStyle='#3d5570';c.beginPath();c.arc(0,0,2.5*m,0,7);c.fill();c.restore();
  c.fillStyle=b.r===1?IT.ic.c:IT.am.c;c.fillRect(4*m,s-8*m,5*m,4*m);arrow(c,s,b.d,'#f2b33d');break;
 case 'gen':box(c,s,'#3d3d33');c.fillStyle='#222';c.fillRect(8*m,8*m,16*m,16*m);if(b.burn>0){c.fillStyle=`hsl(${40+Math.sin(T*11)*10},100%,55%)`;c.beginPath();c.moveTo(11*m,22*m);c.quadraticCurveTo(16*m,(6+Math.sin(T*15)*2)*m,21*m,22*m);c.fill()}
  c.fillStyle='#f2d14b';c.font=`bold ${9*m}px sans-serif`;c.fillText('⚡'.length?'':'',0,0);break;
 case 'turret':c.fillStyle='#2f3a2a';c.beginPath();c.arc(s/2,s/2,13*m,0,7);c.fill();c.strokeStyle='#000a';c.lineWidth=1.5;c.stroke();c.save();c.translate(s/2,s/2);c.rotate(b.ang??-1.57);
  c.fillStyle='#7d8f6a';c.fillRect(-7*m,-7*m,14*m,14*m);c.fillStyle='#b9c4ad';c.fillRect(4*m,-2.5*m,12*m,5*m);c.restore();
  if(b.am!==undefined){c.fillStyle='#0008';c.fillRect(4*m,s-5*m,s-8*m,3*m);c.fillStyle=b.am>0?IT.am.c:'#ff4a3a';c.fillRect(4*m,s-5*m,(s-8*m)*Math.max(.06,b.am/50),3*m)}break;
 case 'wall':c.fillStyle='#6d6a63';c.fillRect(1,1,s-2,s-2);c.strokeStyle='#4a4843';c.lineWidth=1.5*m;for(let k=1;k<4;k++){c.beginPath();c.moveTo(1,k*s/4);c.lineTo(s-1,k*s/4);c.stroke();const o=k%2?s/2:s/4;c.beginPath();c.moveTo(o,(k-1)*s/4);c.lineTo(o,k*s/4);c.stroke()}break;
 case 'tesla':box(c,s,'#3b2f55');c.strokeStyle='#b58cff';c.lineWidth=2*m;for(let k=0;k<3;k++){c.beginPath();c.ellipse(s/2,(20-k*5)*m,(9-k*2)*m,3*m,0,0,7);c.stroke()}c.fillStyle=pf>.2?'#e7d8ff':'#555';c.beginPath();c.arc(s/2,6*m,3.5*m,0,7);c.fill();break;
 case 'scrub':box(c,s,'#2f5546');c.save();c.translate(s/2,s/2);c.rotate(b.anim||0);c.fillStyle='#9fe0c2';for(let k=0;k<4;k++){c.rotate(1.571);c.beginPath();c.ellipse(5*m,0,5*m,2.5*m,0,0,7);c.fill()}c.restore();break;
 case 'uplink':box(c,s,'#cfd4da');c.strokeStyle='#4a5260';c.lineWidth=2*m;c.beginPath();c.arc(s/2,s/2+4*m,9*m,3.4,6.0);c.stroke();c.beginPath();c.moveTo(s/2,s/2+4*m);c.lineTo(s/2,8*m);c.stroke();
  c.fillStyle=IT.ic.c;c.beginPath();c.arc(s/2,8*m,2.5*m+Math.sin(T*4),0,7);c.fill();if(b.n!==undefined){c.fillStyle='#0008';c.fillRect(4*m,s-5*m,s-8*m,3*m);c.fillStyle=IT.ic.c;c.fillRect(4*m,s-5*m,(s-8*m)*Math.min(1,b.n/100),3*m)}break;
 case 'inspect':c.strokeStyle='#ddd';c.lineWidth=2*m;c.beginPath();c.arc(14*m,14*m,7*m,0,7);c.moveTo(19*m,19*m);c.lineTo(26*m,26*m);c.stroke();break;
 case 'del':c.strokeStyle='#ff6b5a';c.lineWidth=3*m;c.beginPath();c.moveTo(8*m,8*m);c.lineTo(24*m,24*m);c.moveTo(24*m,8*m);c.lineTo(8*m,24*m);c.stroke();break}
 if(b.hit>0){c.fillStyle='#ff303060';c.fillRect(0,0,s,s)}c.restore()}



