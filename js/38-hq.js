// ---------- the HQ is the Anvil, a light pod you can walk into, set down by the Hammer (99-hammer.js) ----------
// Meshes: 37-hq-data.js, pictures: tx/hqhull_*, tx/hqbay_*. Drawn with the shader of 32-textured.js. Nothing on it floats or is animated by magic: doors run in guides.
// Its space: metres from the HQ centre, x = along it (the end with the window +x, the end with the two intakes -x), y = up, z = south. The open sides face north and south.
// One side of the hull is stored and mirrored, the intake is drawn six times, a door is six panels that nest in the roof lip.
const HQD={tex:{},open:[1,1],last:0,feed:[],warn:-99};
// solid parts [x0,x1,y0,y1,z0,z1]: walking, aiming and the stand-in model all use them
const HQB=[[-3.7,3.7,0,.16,-4.05,4.05],[-2.25,2.25,0,.13,4.05,5.75],[-2.25,2.25,0,.13,-5.75,-4.05],
 [3.62,5.85,.15,5.9,-3.6,3.6],[-4.2,-3.4,.15,5.9,-3.6,3.6],[-5.8,-4.2,1.6,5.9,-3.6,3.6],[-5.8,5.8,4.2,5.95,-3.6,3.6],[-3.4,-1.3,5.95,7.5,-1.1,1.1],[1.3,3.4,5.95,7.5,-1.1,1.1],
 [2.07,3.4,.16,1.1,-1.85,1.85],[3.15,3.4,1.1,2.6,-1.85,1.85],[-3.2,-2.3,.16,2.7,.1,2.6],[-3.3,-1.4,.16,2.9,-2.2,-.3],[-2.8,-1.9,.16,.86,-3.4,-2.6],[-.5,.5,2.35,3.25,-1.95,-1.05]];
for(const x of[-1,1])for(const z of[-1,1]){const mm=(s,a,b)=>s>0?[a,b]:[-b,-a];
 HQB.push([...mm(x,3.62,5.85),1.05,4.95,...mm(z,3.55,4.2)],[...mm(x,5,5.7),0,2.1,...mm(z,3.95,4.8)],[...mm(x,2.8,4.2),0,1.5,...mm(z,3.9,5.1)],[...mm(x,3,4),0,.28,...mm(z,5.1,6)])}
for(const z of[-1.5,1.5])HQB.push([-5.1,-3.9,0,1.5,z-.7,z+.7],[-6,-5.1,0,.28,z-.5,z+.5]);
// belt intakes: centre of the hood's inner end, and the way its mouth looks
const HQP=[[-3.5,4,0,1],[3.5,4,0,1],[-3.5,-4,0,-1],[3.5,-4,0,-1],[-4,-1.5,-1,0],[-4,1.5,-1,0]];
const hqLanes=()=>HQP.map(p=>[Math.floor(hq.cx*S+p[0]+p[2]*2.5),Math.floor(hq.cy*S+p[1]+p[3]*2.5),p[2]>0?2:p[2]<0?0:p[3]>0?3:1]); // lane just outside the plot, and the belt direction that feeds it
function hqPort(lx,ly){const i=hqLanes().findIndex(l=>l[0]===lx&&l[1]===ly);return i}
const hqIn=(m=0)=>!!hq&&Math.abs(P.x-hq.cx*S)<6+m&&Math.abs(P.z-hq.cy*S)<6+m;
const hqBay=()=>!!hq&&Math.abs(P.x-hq.cx*S)<3.5&&Math.abs(P.z-hq.cy*S)<4.1;
function hqSolid(x,y,z){x-=hq.cx*S;z-=hq.cy*S;for(const b of HQB)if(x>b[0]&&x<b[1]&&y>b[2]&&y<b[3]&&z>b[4]&&z<b[5])return true;return false}
// walking: parts up to 0.7 m above your feet are steps, anything else at body height blocks
function hqPen(x,z){if(!hq)return -9;x-=hq.cx*S;z-=hq.cy*S;if(Math.abs(x)>6.5||Math.abs(z)>6.5)return -9;let d=-9;
 for(const b of HQB){if(b[3]<=P.y+.7||b[2]>=P.y+1.8)continue;d=Math.max(d,boxPen(x,z,b[0],b[1],b[4],b[5],.4))}return d}
const hqBlock=(x,z)=>hqPen(x,z)>0;
function hqFloor(x,z){if(!hq)return 0;x-=hq.cx*S;z-=hq.cy*S;if(Math.abs(x)>6||Math.abs(z)>6)return 0;let h=0;for(const b of HQB)if(b[3]<=P.y+.7&&b[3]>h&&x>b[0]-.15&&x<b[1]+.15&&z>b[4]-.15&&z<b[5]+.15)h=b[3];return h}
// ---------- belts ----------
// called by accept(): only the six intakes take belt items
function hqTake(item,lx,ly){const i=hqPort(lx,ly);if(i<0){if(time-HQD.warn>45){HQD.warn=time;toast('The HQ takes belts only at its six lit ports: two on each open side, two at the closed end',1)}return false}
 if(hqoOut(i))return false;if(HQD.feed.length<40)HQD.feed.push({i,it:item,t:0});return true}
// a build aimed at the ship lands beside it: belts snap to the nearest intake, other things to the tile where you look onto the plot
const _hqCur=curCell;curCell=function(){const c=_hqCur();if(!hq||tool==='del'||tool==='inspect'||!aim.hit)return c;
 const inside=c?c[0]>=hq.x&&c[0]<hq.x+hq.fw&&c[1]>=hq.y&&c[1]<hq.y+hq.fh:aim.b===hq;if(!inside)return c;
 if(BELTY[tool]){let b=null,bd=2.6;hqLanes().forEach((l,i)=>{const p=HQP[i],d=Math.hypot(aim.p[0]-hq.cx*S-p[0]-p[2],aim.p[2]-hq.cy*S-p[1]-p[3]);if(d<bd){bd=d;b=[l[0]/2,l[1]/2]}});if(b)return b}
 if(hqIn())return null;const o=eye(),f=fwd();let t=0;for(const[a,h]of[[0,hq.cx*S],[2,hq.cy*S]])if(Math.abs(f[a])>1e-6)t=Math.max(t,Math.min((h-6-o[a])/f[a],(h+6-o[a])/f[a]));
 t-=.02;const x=o[0]+f[0]*t,z=o[2]+f[2]*t;return BELTY[tool]?[Math.floor(x)/2,Math.floor(z)/2]:[Math.floor(x/S),Math.floor(z/S)]};
// ---------- two turrets on the spine: each finds its own target and fires at half the old gun's rate ----------
function hqGuns(b,dt){const tl=b.tl||(b.tl=[-1,1].map(s=>({cx:b.cx+s*2.35/S,cy:b.cy,cd:s>0?.25:0,tc:s>0?.1:0,tgt:null,ang:s>0?0:PI,va:s>0?0:PI})));
 for(const t of tl)if(gun(t,TUR.hq.R,inv.am,dt,TUR.hq.dmg,7.1)){inv.am--;t.cd=TUR.hq.cd}b.ang=tl[0].ang}
// drones only follow you into the bay through an open side; the others go for the hull instead of walking through it
const _hqUpd=updEnemy;updEnemy=function(e,dt){if(P.dead<=0&&hqBay()&&(enS(e.t)!=='crawl'||Math.abs(e.x*S-hq.cx*S)>3.2)){const d=P.dead;P.dead=1;try{_hqUpd(e,dt)}finally{P.dead=d}}else _hqUpd(e,dt)};
// ---------- drawing ----------
function hqInit(){const raw=atob(HQB64),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,u8,gl.STATIC_DRAW);
 for(const k in HQM)HQM[k].forEach(([off,n],i)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);for(const[l,c,t,nr,o]of[[0,3,gl.SHORT,false,0],[1,1,gl.UNSIGNED_BYTE,false,6],[2,3,gl.BYTE,true,8],[3,2,gl.UNSIGNED_SHORT,true,12]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,nr,16,off+o)}
  gl.bindBuffer(gl.ARRAY_BUFFER,TXR.ib);for(let j=0;j<5;j++){gl.enableVertexAttribArray(4+j);gl.vertexAttribPointer(4+j,4,gl.FLOAT,false,80,j*16);gl.vertexAttribDivisor(4+j,1)}gl.bindVertexArray(null);TXR.vao[k+i]=[a,n];txReach(k+i,u8,off,n)});
 const an=gl.getExtension('EXT_texture_filter_anisotropic'),small=matchMedia('(pointer:coarse)').matches;
 const load=(k,s)=>new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{const t=gl.createTexture();let src=i;if(small){const q=s==='m'?512:1024;src=document.createElement('canvas');src.width=src.height=q;src.getContext('2d').drawImage(i,0,0,q,q)}
  gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0);ok(t)};i.onerror=()=>no(new Error('missing picture '+k+'_'+s));i.src='tx/'+k+'_'+s+'.jpg'});
 for(const k of['hqhull','hqbay'])MEM.add(k,()=>TXR.tex[k],null);
 txWait((async()=>{for(const k of['hqhull','hqbay'])TXR.tex[k]=await txRetry(()=>Promise.all(['c','n','m'].map(s=>load(k,s))),k)})())}
// one copy of a part; lamp = how strongly the baked lamp light shows
const hqPut=(key,A,hit,lamp)=>{txPut(key,A,1,1,hit,0);const q=TXR.q[key];q.a[(q.n-1)*20+11]=lamp};
function hqDoors(){const now=performance.now(),dt=Math.min(.1,(now-HQD.last)/1000);HQD.last=now;if(paused)return;const dx=P.x-hq.cx*S,dz=P.z-hq.cy*S,near=P.dead<=0&&Math.hypot(dx,dz)<11,foe=enemies.some(e=>!e.dead&&Math.hypot(e.x-hq.cx,e.y-hq.cy)*S<22);
 for(const i of[0,1]){const want=!foe||(near&&(hqBay()||(i?dz<0:dz>0)))?1:0,o=HQD.open[i];HQD.open[i]=want>o?Math.min(want,o+dt/1.6):Math.max(want,o-dt/1.6)}}
function hqDraw(b,T){const ox=b.cx*S,oz=b.cy*S,hit=b.hit>0?.08:0;hqDoors();
 const fdt=paused?0:Math.min(.1,(T-(HQD.ft||T)));HQD.ft=T;for(const f of HQD.feed)f.t+=fdt*BS;HQD.feed=HQD.feed.filter(f=>f.t<1.7&&f.t>=0);
 const tl=b.tl||[];for(const t of tl){let d=((t.ang-t.va)%(2*PI)+3*PI)%(2*PI)-PI;t.va+=d*.18}
 if(!TXR.P||!TXR.tex.hqhull||!TXR.tex.hqbay)return;
 for(const z of[1,-1])hqPut('hqhull0',[2,0,0,0,0,2*z,0,2,0,ox,0,oz],hit,0);
 hqPut('hqbay0',[2,0,0,0,0,2,0,2,0,ox,0,oz],hit,2.1);
 benchDraw(ox,oz,T,hit); // the workbench: 70-fab.js
 // doors: six panels a side, sliding down out of the roof lip one behind the other
 for(const i of[0,1]){const t=HQD.open[i],e=t*t*(3-2*t),s=i?-1:1;for(let k=0;k<6;k++)hqPut(k<4?'hqhull1':'hqhull2',[2,0,0,0,0,2*s,0,2,0,ox,4.24-.6667*k*(1-e)+.7*e-.02*k*e,oz+s*(3.53-.052*k)],hit,0)}
 // belt intakes, each with a built-in metre of running belt
 const ph=paused?0:(T*BS)%1;for(const[pi,[px,pz,dx,dz]]of HQP.entries()){const O=hqoOut(pi),pf=O?1-ph:ph,X=[dz,-dx],cx=ox+px,cz=oz+pz;hqPut('hqhull3',[2*X[0],0,2*X[1],2*dx,0,2*dz,0,2,0,cx,0,cz],hit,0);
  const A=[X[0],0,X[1],dx,0,dz,0,1,0,cx-X[0]*.5,0,cz-X[1]*.5];if(O?txOK('port_out'):txOK('port_in'))txPut(O?'port_out0':'port_in0',A,1,1,hit,2);
  if(txOK('belt')){const B=txAdd(A,[0,1,0]);txPut('belt0',B,1,1,hit,2);txPut('belt1',B,1,1,hit,2,1,pf);txPut('belt1',B,1,1,hit,2,1,pf-1)}}
 for(const f of[...HQD.feed,...HQO.q.flatMap((q,i)=>q.map(g=>({i,it:g.it,t:1.7-g.t})))]){const p=HQP[f.i],d=2-f.t;DK=p[2]?[-p[2],ox+p[0]+p[2]]:[-2*p[3],oz+p[1]+p[3]];item3(f.it,ox+p[0]+p[2]*d,oz+p[1]+p[3]*d,.25,undefined,[-p[2],-p[3]]);DK=null}
 if(TXR.tex.furnace)txPut('furnace0',[.95,0,0,0,0,.95,0,.95,0,ox-3.3,.16,oz-2.2],1,hqBurn>0?.85+.15*Math.sin(T*7):.35,hit,0);
 if(TXR.tex.gun)tl.concat(tl.length?[]:[{va:PI},{va:0}]).forEach((t,i)=>{const c=Math.cos(t.va),s=Math.sin(t.va),e=1.1,x=ox+(i?2.35:-2.35),G=(c,s)=>[-s*e,0,c*e,c*e,0,s*e,0,e,0,x-(-s+c)*e,6.47,oz-(c+s)*e];txPut('gun0',G(1,0),1,1,hit,0);const B=G(c,s),L=[inv.am>0?1:.6,1,hit,inv.am>0?2:3];txPut('gun1',B,...L);gunTilt(B,t,L)})}
const _hqBld=bld3;bld3=function(b,T){if(b.t!=='hq')return _hqBld(b,T);hqDraw(b,T)};
// with the Conveyor tool in hand the six intakes show where a belt has to end
const _hqPrev=portPreviewAll;portPreviewAll=function(T){_hqPrev(T);if(tool!=='belt'||!hq)return;hqLanes().forEach(([lx,ly,d],i)=>{const o=laneAt(lx,ly),O=hqoOut(i),good=o&&o.t==='belt'&&(o.d===d)!==O,col=!o?O?C.yel:C.inport:good?[.35,1,.45]:[1,.3,.25];portSign(lx+.5,ly+.5,O?(d+2)%4:d,col,T,!!o,O)})};
try{if(gl&&TXR.P)hqInit()}catch(e){console.error('HQ model off:',e)}
