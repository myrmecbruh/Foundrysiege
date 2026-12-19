// ---------- the zapper: a transforming tool on a tentacle cable (v1.26) ----------
// Meshes: 42-zapper-data.js, pictures: tx/zapper_*. Drawn with the shader of 32-textured.js after the world, like the old five boxes.
// Purely mechanical: a geared ring turns on the core, four arms hinge on the ring, pistons drive every hinge, nothing floats.
// Tool space: decimetres, x away from the player, y left, z up. Eye space: metres, same directions, origin at the eye.
const ZP={ok:false,pose:'idle',from:null,J:null,B:null,t:1,at:null,pf:null,spin:0,w:0,last:0,kind:'shoot',ft:-9,d:5,see:null,seeT:0,trail:[],lag:0,yaw:null,land:9,sway:0,tab:0,tabOf:null,lit:.5,
 AX:-.1,AZ:1.9,LA:2.2,PX:1,PZ:1.12,K:.092,DUR:.55,
 // ring turn, arm angle up from forward, plate pitch, turntable, nozzle travel, slide of the arms into two pairs
 SH:{idle:[45,11.8,26,0,-1.55,0],mine:[0,-4.2,0,0,-1.55,0],weld:[0,14.2,12.5,0,-1.55,20],shoot:[45,40,-62,0,.75,0],build:[0,32,0,90,-1.55,0]},
 // where the cable holds the tool for each pose: position (dm, eye space), then rotation about x, y, z in degrees
 AT:{idle:[10.2,-4.6,-3,0,-6,30],mine:[11.2,-5,-3,0,0,19],weld:[13.4,-6.2,-2.9,0,0,31],shoot:[10.2,-4.4,-2.9,0,-3,9],build:[9.4,-3.9,-2.7,0,-3,11]},
 MZ:{mine:4.6,weld:4.4,shoot:3.2,build:1.8,idle:4.4}};
// 3x4 matrices: three columns, then the origin
const zM=(A,B)=>{const C=new Array(12);for(let c=0;c<4;c++)for(let r=0;r<3;r++)C[c*3+r]=A[r]*B[c*3]+A[3+r]*B[c*3+1]+A[6+r]*B[c*3+2]+(c>2?A[9+r]:0);return C},zT=(x,y,z)=>[1,0,0,0,1,0,0,0,1,x,y,z],zAp=(A,v)=>[0,1,2].map(r=>A[r]*v[0]+A[3+r]*v[1]+A[6+r]*v[2]+A[9+r]);
const zR=(ax,deg)=>{const a=deg*PI/180,c=Math.cos(a),s=Math.sin(a);return ax===0?[1,0,0,0,c,s,0,-s,c,0,0,0]:ax===1?[c,0,-s,0,1,0,s,0,c,0,0,0]:[c,s,0,-s,c,0,0,0,1,0,0,0]};
const zCr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],zSm=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)},zW=(t,a,b)=>zSm((t-a)/(b-a)),zBump=t=>Math.sin(PI*Math.min(1,Math.max(0,t)))**2;
// x axis along d, z axis as near to up as it goes, origin p, uniform scale k
const zLook=(p,d,up,k=1)=>{const x=nrm3(d),y=nrm3(zCr(up,x)),z=zCr(x,y);return[...x.map(v=>v*k),...y.map(v=>v*k),...z.map(v=>v*k),...p]};
function zapInit(){const raw=atob(ZPB64),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,u8,gl.STATIC_DRAW);
 ZP.key={};Object.keys(ZPM).forEach((k,i)=>{const[off,n]=ZPM[k],a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);for(const[l,c,t,nr,o]of[[0,3,gl.SHORT,false,0],[1,1,gl.UNSIGNED_BYTE,false,6],[2,3,gl.BYTE,true,8],[3,2,gl.UNSIGNED_SHORT,true,12]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,nr,16,off+o)}
  gl.bindBuffer(gl.ARRAY_BUFFER,TXR.ib);for(let j=0;j<5;j++){gl.enableVertexAttribArray(4+j);gl.vertexAttribPointer(4+j,4,gl.FLOAT,false,80,j*16);gl.vertexAttribDivisor(4+j,1)}gl.bindVertexArray(null);
  ZP.key[k]='zapper'+String.fromCharCode(97+i);TXR.vao[ZP.key[k]]=[a,n]});
 const an=gl.getExtension('EXT_texture_filter_anisotropic'),small=matchMedia('(pointer:coarse)').matches;
 const load=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=gl.createTexture();let src=i;if(small){const q=s==='m'?512:1024;src=document.createElement('canvas');src.width=src.height=q;src.getContext('2d').drawImage(i,0,0,q,q)}
  gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0);ok(t)};i.onerror=()=>no(new Error('missing picture zapper_'+s));i.src='tx/zapper_'+s+'.jpg'});
 Promise.all(['c','n','m'].map(load)).then(t=>{TXR.tex.zapper=t;ZP.ok=true}).catch(e=>console.warn(e.message))}
// ---------- which pose ----------
// what the Zapper would do to the thing under the crosshair; same order as fire()
function zapSee(){const o=eye(),f=fwd();let t=40,k=null;for(const e of enemies){const q=raySph(o,f,[e.x*S,EH[e.t],e.y*S],EN[e.t].r*S*1.4);if(q>0&&q<t){t=q;k='shoot'}}for(const n of nests){const q=raySph(o,f,[n.cx*S,.6,n.cy*S],1.5);if(q>0&&q<t){t=q;k='shoot'}}
 if(aim.hit&&aim.t<t){k=null;if(aim.b&&frameNeedsWork(aim.b)&&aim.t<16)k='weld';else if(!aim.b&&aim.t<20&&nodes.some(n=>Math.abs(n[0]-aim.cell[0])<=1&&Math.abs(n[1]-aim.cell[1])<=1&&ore[n[1]*W+n[0]]))k='mine'}return k}
function zapWant(now){if(tool==='inspect')return'idle';if(tool!=='gun')return'build';if(now-ZP.ft<.5)return ZP.kind;const k=zapSee();if(k!==ZP.see){ZP.see=k;ZP.seeT=now}return now-ZP.seeT>.12?k||'idle':ZP.pose==='build'?'idle':ZP.pose}
// called by fire() instead of the old tracer
function zapFire(kind,dist){if(!ZP.ok||!TXR.on)return false;ZP.kind=kind;ZP.d=dist;ZP.ft=performance.now()/1000;return true}
function zapGo(p){const c=ZP.J.slice();c[0]+=ZP.spin;ZP.spin=0;ZP.w=0;const q=Math.round(c[0]/360)*360;c[0]-=q;const b=ZP.SH[p].slice();b[0]+=180*Math.round((c[0]-b[0])/180); // the tool looks the same after half a turn
 ZP.from=c;ZP.pf=ZP.at.slice();ZP.B=b;ZP.pose=p;ZP.t=0}
// each motor has its own turn: unlock and lift, then turn the ring and tables, then close and lock
function zapJoints(A,B,t,p){if(t>=1)return B.slice();const m=(k,a,b)=>A[k]+(B[k]-A[k])*zW(t,a,b),top=Math.max(A[1],B[1],40),cl=-14;
 return[m(0,.30,.70),A[1]+(top-A[1])*zW(t,.02,.34)+(B[1]-top)*zW(t,.64,.96),A[2]+(cl-A[2])*zW(t,.08,.38)+(B[2]-cl)*zW(t,.62,.95),m(3,.34,.68),p==='shoot'?m(4,.55,.95):m(4,.05,.45),m(5,.30,.66)]}
// ---------- drawing ----------
const zPut=(k,A,g)=>txPut(ZP.key[k],A,.74,g===undefined?ZP.lit:g,0,0);
function zLine(a,b,w,col){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],h=Math.hypot(dx,dz),l=Math.hypot(h,dy);if(l>1e-4)put('boxc',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.atan2(-dz,dx),Math.atan2(dy,h),0,l,w,w,col,1)}
function zapDraw(T){if(!ZP.ok||!TXR.on||!TXR.P)return false;const now=performance.now()/1000,dt=paused?0:Math.min(.05,now-ZP.last);ZP.last=now;
 if(!ZP.J){ZP.J=ZP.SH.idle.slice();ZP.B=ZP.J.slice();ZP.from=ZP.J.slice();ZP.at=ZP.AT.idle.slice();ZP.pf=ZP.at.slice()}
 if(!paused){const p=zapWant(now);if(p!==ZP.pose)zapGo(p)}
 if(ZP.t<1){ZP.t=Math.min(1,ZP.t+dt/ZP.DUR);if(ZP.t>=1)ZP.land=0}else ZP.land+=dt;const t=ZP.t,pose=ZP.pose,firing=now-ZP.ft<.2&&!paused&&tool==='gun',ready=t>.8&&pose===ZP.kind;
 const J=ZP.J=zapJoints(ZP.from,ZP.B,t,pose),g=zSm(t);ZP.at=ZP.pf.map((v,i)=>v+(ZP.AT[pose][i]-v)*g);
 ZP.w+=((firing&&ready&&pose==='mine'?540:0)-ZP.w)*Math.min(1,dt*6);ZP.spin=(ZP.spin+ZP.w*dt)%360;ZP.lit+=((firing?1:.5)-ZP.lit)*Math.min(1,dt*14);
 // ---- the cable carries the tool: pull back during a change, bob, sway, lag behind quick turns
 if(ZP.yaw===null)ZP.yaw=P.yaw;let dy=P.yaw-ZP.yaw;ZP.yaw=P.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));if(dt>0)ZP.lag+=(Math.max(-1,Math.min(1,-dy/dt*.22))-ZP.lag)*Math.min(1,dt*9);
 const b=t<1?zBump(t):0,walk=P.ground===false?0:Math.min(1,Math.hypot(mvx,mvz)/7),thud=Math.exp(-ZP.land*22)*Math.sin(ZP.land*70)*.18,rec=P.kick*(pose==='shoot'?.55:pose==='mine'?.18:pose==='weld'?.03:.1),W_=VW/VH,side=Math.max(.42,Math.min(1,W_/1.5)),a=ZP.at;
 const px=a[0]-b*1.15-rec+thud,py=a[1]*side+ZP.lag*.5-.08*Math.sin(T*1.1),pz=a[2]+.08*Math.sin(T*1.7)+.35*b+Math.sin(T*9)*.13*walk,k=ZP.K*(.5+.5*Math.min(1,W_/1.3));ZP.sway=.04*Math.sin(T*1.3)+.10*b+.03*Math.sin(T*9+1)*walk;
 let M=zM(zT(px*.1,py*.1,pz*.1),zM(zR(2,a[5]*side+ZP.lag*7),zM(zR(1,a[4]+3*b+rec*3),zR(0,a[3]+14*b+ZP.lag*6))));for(let i=0;i<9;i++)M[i]*=k; // tool -> eye space
 const e=eye(),f=fwd(),cy=Math.cos(P.yaw),sy=Math.sin(P.yaw),cp=Math.cos(P.pitch),sp=Math.sin(P.pitch),E=[...f,-cy,0,sy,sy*sp,cp,cy*sp,...e],R=zM(E,M),dr=(n,A,gl_)=>zPut(n,zM(R,A),gl_);ZP.R=R;
 // ---- core, pinion, nozzle, tabs
 const I=zT(0,0,0),r=J[0]+ZP.spin,arm=J[1]+(pose==='idle'&&t>=1?.8*(1-Math.cos(T*1.4)):0),pit=J[2],nz=J[4];dr('core',I);dr('cable_sw',I);const q0=112.5*PI/180;dr('pinion',zM(zT(-.76,1.86*Math.cos(q0),1.86*Math.sin(q0)),zR(0,-r*4+5.6)));
 dr('noz1',zT(Math.max(-.6,nz*.55-.25),0,0));dr('noz2',zT(Math.max(-.6,nz*1.1+.25),0,0));dr('noz3',zT(Math.max(-.6,nz*1.65+.75),0,0),pose==='shoot'?1:.2);
 if(t>.5||ZP.tabOf===null)ZP.tabOf=pose;ZP.tab=t>.5?zW(t,.75,1):ZP.tabOf===pose?1:1-zW(t,0,.25);const hub=zM(zT(-1.3,-.48,1.16),zR(0,22.5));for(const m of['mine','weld','shoot','build'])dr('flag_'+m,zM(hub,zT(0,0,-.22+(m===ZP.tabOf?.34*ZP.tab:0))));
 // ---- ring with four arms
 const ring=zR(0,r);dr('ring',ring);const D=PI/180,qa=arm*D,qf=(pit+arm)*D,AX=ZP.AX,AZ=ZP.AZ,LA=ZP.LA,up=[0,0,1],tips=[],sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]];
 const s1=[.2,0,1.6],e1=[AX+Math.cos(qa)-.36*Math.sin(qa),0,AZ+Math.sin(qa)+.36*Math.cos(qa)],s2=[.2,0,.5],e2=[LA+.55*Math.sin(qf),0,.55*Math.cos(qf)];
 for(let i=0;i<4;i++){const H=zM(ring,zR(0,90*i+45+(i%2?1:-1)*J[5])),Ar=zM(H,zM(zT(AX,0,AZ),zR(1,-arm))),Y=zM(Ar,zM(zT(LA,0,0),zR(1,pit+arm))),Pl=zM(Y,zM(zR(2,J[3]),zT(-ZP.PX,0,-ZP.PZ)));
  dr('lug0',H);dr('arm'+i%2,Ar);dr('yoke0',Y);dr('p'+i%2,Pl);dr('cyA0',zM(H,zLook(s1,sub(e1,s1),up)));dr('rdA0',zM(H,zLook(e1,sub(s1,e1),up)));dr('cyB0',zM(Ar,zLook(s2,sub(e2,s2),up)));dr('rdB0',zM(Ar,zLook(e2,sub(s2,e2),up)));tips.push(zAp(R,zAp(Pl,[3.58,0,.1])))}
 // ---- tentacle: rings strung along a curve from the swivel to a point off screen; only the ones in view are drawn
 {const p0=zAp(M,[-2.5,0,0]),p1=zAp(M,[-2.5-.36/k,0,0]),p2=[.62,-.8,.26+ZP.sway],p3=[.42,-1.02,-.62],N=90,Q=[],L=[0],tz=[M[6],M[7],M[8]];for(let i=0;i<=N;i++){const u=i/N,v=1-u;Q.push([0,1,2].map(c=>p0[c]*v*v*v+3*p1[c]*u*v*v+3*p2[c]*u*u*v+p3[c]*u*u*u));if(i)L.push(L[i-1]+Math.hypot(...sub(Q[i],Q[i-1])))}
  const th=Math.tan(35*D)*W_;let j=0;for(let i=0;i<40;i++){const w=(.12+i*.42)*k;if(w>L[N])break;while(j<N-1&&L[j+1]<w)j++;const u=(w-L[j])/Math.max(1e-6,L[j+1]-L[j]),p=[0,1,2].map(c=>Q[j][c]+(Q[j+1][c]-Q[j][c])*u);if(p[0]<.1||(-p[1]-.09)/p[0]>th)continue;zPut(i&&i%4?'cable_0':'cable_1',zM(E,zLook(p,sub(Q[j+1],Q[Math.max(0,j-1)]),tz,k)))}}
 // ---- beams
 const hit=[e[0]+f[0]*ZP.d,e[1]+f[1]*ZP.d,e[2]+f[2]*ZP.d],mz=zAp(R,[ready?ZP.MZ[pose]:1.2,0,0]),near=Math.max(.35,Math.min(1,ZP.d/4)),J3=s=>[0,1,2].map(()=>(Math.random()-.5)*s);
 if(firing){if(ZP.kind==='weld'&&ready){const z=Math.max(.012,ZP.d*.005);for(const q of tips)zLine(q,hit,.0032,[1,.42,.12]);put('boxc',...hit,T*9,T*7,0,z,z,z,[1,.97,.85],1);for(let i=0;i<5;i++){const v=J3(.16),w=.6+Math.random()*.5,A=hit.map((c,n)=>c+v[n]*w),B_=hit.map((c,n)=>c+v[n]*(w+.2));zLine(A,B_,.004,[1,.75,.35])}
   const lt=ZP.trail[ZP.trail.length-1];if(!lt||Math.hypot(...sub(lt.p,hit))>.02)ZP.trail.push({p:hit,t:now})}
  else if(ZP.kind==='mine'&&ready){const w=.032+.01*Math.random();zLine(mz,hit,w*near,[.85,.96,1]);for(let i=0;i<4;i++){const v=J3(.5);zLine(hit.map((c,n)=>c+v[n]*.4),hit.map((c,n)=>c+v[n]*.62),.008,[1,.78,.36])}}
  else if(now-ZP.ft<.13){let a_=mz;const n=Math.max(5,Math.min(16,Math.round(ZP.d*1.4)));for(let i=1;i<=n;i++){const u=i/n,q=J3(i<n?.16*near:0),b_=[0,1,2].map(c=>mz[c]+(hit[c]-mz[c])*u+q[c]);zLine(a_,b_,ready?.018:.01,[.78,.92,1]);a_=b_}}}
 ZP.trail=ZP.trail.filter(q=>now-q.t<.9).slice(-60);for(let i=1;i<ZP.trail.length;i++){const a_=ZP.trail[i-1],b_=ZP.trail[i],h=1-(now-b_.t)/.9;if(b_.t-a_.t<.2&&Math.hypot(...sub(a_.p,b_.p))<.5)zLine(a_.p,b_.p,.012,[1,.25+.45*h,.08+.2*h*h])}
 txDraw();return true}
try{if(gl&&TXR.P)zapInit()}catch(e){console.error('zapper model off:',e)}
