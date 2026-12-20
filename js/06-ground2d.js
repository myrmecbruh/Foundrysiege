// ---------- 2D ground texture + icons ----------
const ground=document.createElement('canvas');ground.width=W*TS;ground.height=H*TS;
let gBase=null;const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const GPAL=[[98,82,60],[110,94,67],[118,106,72],[106,106,66],[92,100,60]].map(c=>c.map(x=>x/255));
function buildGroundBase(){const w=W*TS,h=H*TS,cv=document.createElement('canvas');cv.width=w;cv.height=h;const cx=cv.getContext('2d'),im=cx.createImageData(w,h),D=im.data;
 for(let py=0;py<h;py++)for(let px=0;px<w;px++){const fx=px/TS,fy=py/TS,n=vnoise(fx,fy,9),m=vnoise(fx+500,fy,23),q=vnoise(fx+90,fy+40,3.5);
  let t=Math.min(.999,Math.max(0,(n*.65+m*.55+q*.25-.35)*1.35))*(GPAL.length-1);const i=Math.floor(t),f=t-i,c0=GPAL[i],c1=GPAL[Math.min(GPAL.length-1,i+1)],c=GSTYLE?c0.map((x,q)=>x+(c1[q]-x)*f):GPAL[Math.min(GPAL.length-1,f>hash(py*w+px+911)?i+1:i)];
  const j=GSTYLE?1:(hash(py*w+px)-.5)*.06+1,o=(py*w+px)*4;D[o]=Math.min(255,c[0]*j*255);D[o+1]=Math.min(255,c[1]*j*255);D[o+2]=Math.min(255,c[2]*j*255);D[o+3]=255}
 cx.putImageData(im,0,0);gBase=cv}
function renderGround(){grassDirty=true;const g=ground.getContext('2d');if(!gBase)buildGroundBase();g.drawImage(gBase,0,0);
 const im=g.getImageData(0,0,W*TS,H*TS),D=im.data,w=W*TS;for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!rock[y*W+x]||GSTYLE)continue; /* procedural ground draws rock as scree instead of square grey tiles */
  for(let py=y*TS-2;py<(y+1)*TS+2;py++)for(let px=x*TS-2;px<(x+1)*TS+2;px++){if(px<0||py<0||px>=w||py>=H*TS)continue;const edge=(px<x*TS||px>=(x+1)*TS||py<y*TS||py>=(y+1)*TS);if(edge&&hash(py*w+px+433)>.45)continue;const o=(py*w+px)*4,sh=.82+hash(py*w+px+7)*.12;D[o]=66*sh;D[o+1]=62*sh;D[o+2]=56*sh}}
 g.putImageData(im,0,0);
 if(VIS.clut)floraStain(g); // soil stained under flora clusters (16-grass.js)
 for(const nd of nodes){const o=ore[nd[1]*W+nd[0]];if(!o)continue;const c=o.t==='coal'?'#111111':IT[o.t].c,px=(nd[0]+.5)*TS,py=(nd[1]+.5)*TS,gr=g.createRadialGradient(px,py,1,px,py,TS*2.5);gr.addColorStop(0,c);gr.addColorStop(1,c+'00');g.fillStyle=gr;g.fillRect(px-TS*3,py-TS*3,TS*6,TS*6)}
 for(const n of nests){const px=n.cx*TS,py=n.cy*TS,gr=g.createRadialGradient(px,py,2,px,py,TS*5);gr.addColorStop(0,'#2a0d3a');gr.addColorStop(1,'#2a0d3a00');g.fillStyle=gr;g.fillRect(px-TS*5,py-TS*5,TS*10,TS*10)}}
// ground debug settings (Ground tab, 45-ground-dbg.js)
const GRDDEF={v:2,on:1,solo:0,cell:1.1,bump:100,patch:1,soft:150,rock:50,flora:50,ore:50,floraM:.3,oreM:4.5,myc:100,nod:23,bright:100,sat:67,warm:0,tint:0,spec:100,gloss:100}; // absolute units: metres and percent
let GRD=Object.assign({},GRDDEF);try{const sv=JSON.parse(localStorage.getItem('fs-ground2')||'{}');if(sv.soft!=null&&!sv.v)sv.soft=Math.round(sv.soft*1.5);Object.assign(GRD,sv,{v:2})}catch(e){} // v2: blend softness in cm
// splat map for the procedural ground (07-gl.js gnd()): r = rock, g = flora clusters, b = ore. 2 texels per tile, blurred.
const gSplat=document.createElement('canvas');gSplat.width=W*4;gSplat.height=H*4;
function renderSplat(){const K=4,g=gSplat.getContext('2d'),t=document.createElement('canvas');t.width=W*K;t.height=H*K;const c=t.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,W*K,H*K);c.globalCompositeOperation='lighter';
 const blob=(px,py,R,col)=>{const gr=c.createRadialGradient(px,py,0,px,py,R);gr.addColorStop(0,col+'ff');gr.addColorStop(.5,col+'99');gr.addColorStop(1,col+'00');c.fillStyle=gr;c.fillRect(px-R,py-R,2*R,2*R)};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(rock[y*W+x])blob((x+.5)*K,(y+.5)*K,K*1.5,'#ff0000'); // round, overlapping blobs: no square tile edges
 if(VIS.clut&&typeof floraClusters==='function')for(const cl of floraClusters())blob(cl.x/S*K,cl.z/S*K,Math.max(.2,cl.rad+GRD.floraM)/S*K,'#00ff00');
 for(const nd of nodes)if(ore[nd[1]*W+nd[0]])blob((nd[0]+.5)*K,(nd[1]+.5)*K,GRD.oreM/S*K,'#0000ff');
 g.clearRect(0,0,W*K,H*K);g.filter='blur(3px)';g.drawImage(t,0,0);g.filter='none'}
// does n push items into belt b? A frame does through an output port that faces b's lane.
function feeds(n,b,dp){if(!n||n.dead)return false;if(n.t==='belt')return n.lx+DX[n.d]===b.lx&&n.ly+DY[n.d]===b.ly;
 if(FR[n.t])return !n.ghost&&n.mods.some(m=>m.k==='out'&&!m.ghost&&portLane(n,m).join()===b.lx+','+b.ly);
 if(n.t!=='junc'&&n.t!=='split')return false;const dx=b.lx-n.lx,dy=b.ly-n.ly;if(Math.abs(dx)+Math.abs(dy)!==1||(b.t==='belt'&&b.lx+DX[b.d]===n.lx&&b.ly+DY[b.d]===n.ly))return false;
 return n.t==='split'||((dp|0)<=3&&feeds(laneAt(n.lx-dx,n.ly-dy),n,(dp|0)+1))}
// the lane in front of a port
const portLane=(b,m)=>[b.x*2+m.vx[0][0]+DX[m.face],b.y*2+m.vx[0][1]+DY[m.face]];
const laneNb=(b,d)=>laneAt(b.lx+DX[d],b.ly+DY[d]);
function curveOf(b){if(b.straight||feeds(laneNb(b,(b.d+2)%4),b))return 0;const fl=feeds(laneNb(b,(b.d+3)%4),b),fr=feeds(laneNb(b,(b.d+1)%4),b);return fl&&!fr?-1:fr&&!fl?1:0}
// where an item sits on a belt, in tiles; p runs 0-1 over one lane
function beltPtV(b,p){if(!b.cv){const bk=laneNb(b,(b.d+2)%4),fr=laneNb(b,b.d),a=bk&&FR[bk.t]&&feeds(bk,b)?-.25:0,z=fr&&FR[fr.t]?1.25:fr&&fr.t==='belt'&&fr.d%2!==b.d%2&&!fr.cv?1.5:1,u=(a+p*(z-a)-.5)/2;return[b.cx+DX[b.d]*u,b.cy+DY[b.d]*u]}return beltPt(b,p)}
function beltPt(b,p){let x,y;if(!b.cv){x=p-.5;y=0}else{const t=Math.PI-p*Math.PI/2;x=.5+.5*Math.cos(t);y=(-.5+.5*Math.sin(t))*-b.cv}x/=2;y/=2;const a=b.d*Math.PI/2,c=Math.cos(a),n=Math.sin(a);return[b.cx+x*c-y*n,b.cy+x*n+y*c]}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)}
function drawItem(c,it,x,y,s){const r=s*.15;c.fillStyle=IT[it].c;if(it==='io'||it==='co'||it==='coal'){c.beginPath();c.arc(x,y,r,0,7);c.fill();if(it==='coal'){c.strokeStyle='#666';c.lineWidth=1;c.stroke()}}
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



