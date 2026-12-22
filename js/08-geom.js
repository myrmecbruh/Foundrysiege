function Gm(){return{p:[],n:[],u:[]}}
function tri(g,a,b,c,ctr,ua,ub,uc){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
 if(ctr){const mx=(a[0]+b[0]+c[0])/3-ctr[0],my=(a[1]+b[1]+c[1])/3-ctr[1],mz=(a[2]+b[2]+c[2])/3-ctr[2];if(nx*mx+ny*my+nz*mz<0){nx=-nx;ny=-ny;nz=-nz}}
 g.p.push(...a,...b,...c);for(let k=0;k<3;k++)g.n.push(nx,ny,nz);g.u.push(...(ua||[0,0]),...(ub||[0,0]),...(uc||[0,0]))}
function prism(g,polys,y0,y1){for(const Q of polys){let cx=0,cz=0;Q.forEach(q=>{cx+=q[0];cz+=q[1]});cx/=Q.length;cz/=Q.length;const ctr=[cx,(y0+y1)/2,cz];
 for(let i=1;i<Q.length-1;i++){tri(g,[Q[0][0],y1,Q[0][1]],[Q[i][0],y1,Q[i][1]],[Q[i+1][0],y1,Q[i+1][1]],ctr);tri(g,[Q[0][0],y0,Q[0][1]],[Q[i][0],y0,Q[i][1]],[Q[i+1][0],y0,Q[i+1][1]],ctr)}
 for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];tri(g,[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],ctr);tri(g,[a[0],y0,a[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],ctr)}}return g}
function buildMeshes(){
 // rodx: closed cylinder along x 0..1, radius .5 (power cables)
 {const g=Gm(),n=16;for(let i=0;i<n;i++){const a0=i/n*2*PI,a1=(i+1)/n*2*PI,P_=(x,a)=>[x,Math.cos(a)*.5,Math.sin(a)*.5],N_=a=>[0,Math.cos(a),Math.sin(a)];
  g.p.push(...P_(0,a0),...P_(1,a0),...P_(1,a1),...P_(0,a0),...P_(1,a1),...P_(0,a1));g.n.push(...N_(a0),...N_(a0),...N_(a1),...N_(a0),...N_(a1),...N_(a1));
  g.p.push(0,0,0,...P_(0,a1),...P_(0,a0),1,0,0,...P_(1,a0),...P_(1,a1));for(let k=0;k<3;k++)g.n.push(-1,0,0);for(let k=0;k<3;k++)g.n.push(1,0,0);for(let k=0;k<24;k++)g.u.push(0)}mesh('rodx',g)}
 const sq=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
 mesh('box',prism(Gm(),[sq],0,1));mesh('boxc',prism(Gm(),[sq],-.5,.5));{const g=Gm(),n=24,P_=(i,y)=>[Math.cos(i/n*2*PI)*.5,y,Math.sin(i/n*2*PI)*.5],Nn=i=>[Math.cos(i/n*2*PI),0,Math.sin(i/n*2*PI)];
  for(let i=0;i<n;i++){const a0=P_(i,0),a1=P_(i+1,0),b1=P_(i+1,1),b0=P_(i,1);g.p.push(...a0,...a1,...b1,...a0,...b1,...b0);g.n.push(...Nn(i),...Nn(i+1),...Nn(i+1),...Nn(i),...Nn(i+1),...Nn(i));
   g.p.push(0,1,0,...b0,...b1,0,0,0,...a0,...a1);g.n.push(0,1,0,0,1,0,0,1,0,0,-1,0,0,-1,0,0,-1,0);for(let k=0;k<24;k++)g.u.push(0)}mesh('cyl',g)}
 {const g=Gm(),la=10,lo=18,Pt=(i,j)=>{const t=i/la*PI,f=j/lo*2*PI;return[Math.sin(t)*Math.cos(f),Math.cos(t),Math.sin(t)*Math.sin(f)]},h=v=>v.map(x=>x*.5);
  for(let i=0;i<la;i++)for(let j=0;j<lo;j++){const A=Pt(i,j),B=Pt(i+1,j),Cc=Pt(i+1,j+1),D=Pt(i,j+1);g.p.push(...h(A),...h(B),...h(Cc),...h(A),...h(Cc),...h(D));g.n.push(...A,...B,...Cc,...A,...Cc,...D);for(let k=0;k<12;k++)g.u.push(0)}mesh('sph',g)}
 mesh('chev',prism(Gm(),[[[-.2,-.35],[-.05,-.35],[.2,0],[.05,0]],[[.05,0],[.2,0],[-.05,.35],[-.2,.35]]],0,1));
 {const g=Gm();smoothRail(g,0,0,.93,1,0,2*PI,64);mineralMeshes();
 mesh('ring',g)}
 {const g=Gm(),X=W*S,Z=H*S;tri(g,[0,0,0],[X,0,0],[X,0,Z],[X/2,-1,Z/2],[0,0],[1,0],[1,1]);tri(g,[0,0,0],[X,0,Z],[0,0,Z],[X/2,-1,Z/2],[0,0],[1,1],[0,1]);mesh('ground',g)}}
function smoothRail(g,cx,cz,r0,r1,a0,a1,n){const V=(r,t,y)=>[cx+Math.cos(t)*r,y,cz+Math.sin(t)*r],N=(t,sg)=>[Math.cos(t)*sg,0,Math.sin(t)*sg],
 q=(A,B,C,D,nA,nB,nC,nD)=>{g.p.push(...A,...B,...C,...A,...C,...D);g.n.push(...nA,...nB,...nC,...nA,...nC,...nD);for(let k=0;k<12;k++)g.u.push(0)};const up=[0,1,0];
 for(let i=0;i<n;i++){const t0=a0+(a1-a0)*i/n,t1=a0+(a1-a0)*(i+1)/n;
  q(V(r1,t0,0),V(r1,t1,0),V(r1,t1,1),V(r1,t0,1),N(t0,1),N(t1,1),N(t1,1),N(t0,1));
  q(V(r0,t0,0),V(r0,t1,0),V(r0,t1,1),V(r0,t0,1),N(t0,-1),N(t1,-1),N(t1,-1),N(t0,-1));
  q(V(r0,t0,1),V(r1,t0,1),V(r1,t1,1),V(r0,t1,1),up,up,up,up)}
 for(const t of[a0,a1]){const nn=[-Math.sin(t)*(t===a0?-1:1),0,Math.cos(t)*(t===a0?-1:1)];q(V(r0,t,0),V(r1,t,0),V(r1,t,1),V(r0,t,1),nn,nn,nn,nn)}}
const DBGDEF={rb:1.1,rs:1.1,ma:.55,ms:.6,mf:-.05,ew:.22,es:.7,wa:.45,wl:.45};let DBG=Object.assign({},DBGDEF);try{Object.assign(DBG,JSON.parse(localStorage.getItem('fs-dbg')||'{}'))}catch(e){}
const DBGS=[['rb','Rock bump strength',0,3,.05],['rs','Rock bump scale',.2,4,.05],['ma','Moss amount',0,1,.01],['ms','Moss patch size',.1,2,.01],['mf','Moss facing (down ↔ up)',-.8,.8,.01],['ew','Edge burnish width (m)',0,.8,.01],['es','Edge burnish strength',0,1,.01],['wa','Burnish wobble amount',0,1,.01],['wl','Burnish wobble length (m)',.05,3,.01]];
function mesh(name,g){const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const buf=(data,loc,sz)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,sz,gl.FLOAT,false,0,0)};
 buf(g.p,0,3);buf(g.n,1,3);buf(g.u,2,2);const nv=g.p.length/3;buf(g.b||Array.from({length:nv*3},(_,i)=>(i%3)===((i/3|0)%3)?1:0),8,3);buf(g.h||new Array(nv*3).fill(0),9,3);buf(g.k||new Array(nv*3).fill(0),10,3);gl.bindBuffer(gl.ARRAY_BUFFER,IB);
 for(let i=0;i<4;i++){gl.enableVertexAttribArray(3+i);gl.vertexAttribPointer(3+i,4,gl.FLOAT,false,80,i*16);gl.vertexAttribDivisor(3+i,1)}
 gl.enableVertexAttribArray(7);gl.vertexAttribPointer(7,4,gl.FLOAT,false,80,64);gl.vertexAttribDivisor(7,1);gl.bindVertexArray(null);let fr=0,my=0;for(let i=1;i<g.p.length;i+=3)my=Math.max(my,g.p[i]);for(let i=0;i<g.p.length;i+=3)if(g.p[i+1]<my*.3)fr=Math.max(fr,Math.hypot(g.p[i],g.p[i+2]));MESH[name]={vao,count:g.p.length/3,fr}}
let DK=null; // set while drawing something that is passing through a port: [axis and way in (1 = +x, -1 = -x, 2 = +z, -2 = -z), where the mouth is]
function put(m,x,y,z,ry,rz,rx,sx,sy,sz,col,a,tr){if(GH){col=GH;a=GH[3];tr=true}const key=LAYER+m+(tr?'~':'');let b=BT[key];
 if(!b)b=BT[key]={m,tr:!!tr,L:LAYER,arr:new Float32Array(20*128),n:0};if((b.n+1)*20>b.arr.length){const n=new Float32Array(b.arr.length*2);n.set(b.arr);b.arr=n}
 const A=b.arr,o=b.n*20;b.n++;const cy=Math.cos(ry),sy_=Math.sin(ry),cz=Math.cos(rz),sz_=Math.sin(rz),cx=Math.cos(rx),sx_=Math.sin(rx);
 A[o]=cy*cz*sx;A[o+1]=sz_*sx;A[o+2]=-sy_*cz*sx;A[o+3]=DK?DK[0]:0;
 A[o+4]=(-cy*sz_*cx+sy_*sx_)*sy;A[o+5]=cz*cx*sy;A[o+6]=(sy_*sz_*cx+cy*sx_)*sy;A[o+7]=DK?DK[1]:0;
 A[o+8]=(cy*sz_*sx_+sy_*cx)*sz;A[o+9]=-cz*sx_*sz;A[o+10]=(-sy_*sz_*sx_+cy*cx)*sz;A[o+11]=0;
 A[o+12]=x;A[o+13]=y;A[o+14]=z;A[o+15]=1;A[o+16]=col[0];A[o+17]=col[1];A[o+18]=col[2];A[o+19]=a||0}
let PB={x:0,z:0,c:1,s:0,yaw:0,kx:1,kz:1};const INSET=.9;
function kf(t){if(BELTY[t])return[.5,.5];const f=FP[t]||[1,1];if(f[0]<2&&f[1]<2)return[1,1];const L=f[1]*S,Wd=f[0]*S;return[(L-2*INSET)/L,(Wd-2*INSET)/Wd]}
function at(x,z,yaw){PB.x=x;PB.z=z;PB.c=Math.cos(yaw);PB.s=Math.sin(yaw);PB.yaw=yaw;PB.kx=PB.kz=1}
function pt(m,lx,ly,lz,sx,sy,sz,col,a,ry,rz,rx,tr){const kx=PB.kx,kz=PB.kz;if(kx!==1||kz!==1){lx*=kx;lz*=kz;if(ry){const k=Math.min(kx,kz);sx*=k;sz*=k}else{sx*=kx;sz*=kz}}put(m,PB.x+PB.c*lx+PB.s*lz,ly,PB.z-PB.s*lx+PB.c*lz,PB.yaw+(ry||0),rz||0,rx||0,sx,sy,sz,col,a,tr)}
function flush(L,tr,scr=false){for(const k in BT){const b=BT[k];if(b.L!==L||b.tr!==tr||!b.n||b.m==='ground'||(scr!==b.m.startsWith('scr_')))continue;const M=MESH[b.m],mt=matOf(b.m);gl.uniform1f(U.uPl,b.m==='plate'?1:b.m==='curvetop'?2:0);gl.uniform1f(U.uMoss,mt?1:0);if(mt){gl.uniform1f(U.uRB,mt.rb);gl.uniform1f(U.uRS,mt.rs);gl.uniform1f(U.uMA,mt.ma);gl.uniform1f(U.uMF,mt.mf);gl.uniform1f(U.uSpS,mt.sp);gl.uniform1f(U.uSpH,mt.sh);gl.uniform3fv(U.uPC,mt.pc);gl.uniform1f(U.uMS,mt.ms);gl.uniform3fv(U.uPD,mt.pd);gl.uniform3fv(U.uPE,mt.pl);gl.uniform1f(U.uCv,mt.cv);gl.uniform1f(U.uMt,mt.mt);gl.uniform1f(U.uEW,mt.ew);gl.uniform1f(U.uES,mt.es);gl.uniform3fv(U.uEC,mt.ec);gl.uniform2fv(U.uDt,mt.dt);minTex(mt.tx)}else{gl.uniform1f(U.uEW,DBG.ew);gl.uniform1f(U.uES,DBG.es)}gl.uniform1f(U.uVM,L==='vm'?1:0);gl.bindVertexArray(M.vao);gl.bindBuffer(gl.ARRAY_BUFFER,IB);gl.bufferData(gl.ARRAY_BUFFER,b.arr.subarray(0,b.n*20),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,M.count,b.n)}}
