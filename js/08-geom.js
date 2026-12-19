function Gm(){return{p:[],n:[],u:[]}}
function tri(g,a,b,c,ctr,ua,ub,uc){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
 if(ctr){const mx=(a[0]+b[0]+c[0])/3-ctr[0],my=(a[1]+b[1]+c[1])/3-ctr[1],mz=(a[2]+b[2]+c[2])/3-ctr[2];if(nx*mx+ny*my+nz*mz<0){nx=-nx;ny=-ny;nz=-nz}}
 g.p.push(...a,...b,...c);for(let k=0;k<3;k++)g.n.push(nx,ny,nz);g.u.push(...(ua||[0,0]),...(ub||[0,0]),...(uc||[0,0]))}
function prism(g,polys,y0,y1){for(const Q of polys){let cx=0,cz=0;Q.forEach(q=>{cx+=q[0];cz+=q[1]});cx/=Q.length;cz/=Q.length;const ctr=[cx,(y0+y1)/2,cz];
 for(let i=1;i<Q.length-1;i++){tri(g,[Q[0][0],y1,Q[0][1]],[Q[i][0],y1,Q[i][1]],[Q[i+1][0],y1,Q[i+1][1]],ctr);tri(g,[Q[0][0],y0,Q[0][1]],[Q[i][0],y0,Q[i][1]],[Q[i+1][0],y0,Q[i+1][1]],ctr)}
 for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];tri(g,[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],ctr);tri(g,[a[0],y0,a[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],ctr)}}return g}
const circ=(n,r)=>Array.from({length:n},(_,i)=>[Math.cos(i/n*2*PI)*r,Math.sin(i/n*2*PI)*r]);
function arcSegs(cx,cz,r0,r1,a0,a1,n){const out=[];for(let i=0;i<n;i++){const t0=a0+(a1-a0)*i/n,t1=a0+(a1-a0)*(i+1)/n;out.push([[cx+Math.cos(t0)*r0,cz+Math.sin(t0)*r0],[cx+Math.cos(t0)*r1,cz+Math.sin(t0)*r1],[cx+Math.cos(t1)*r1,cz+Math.sin(t1)*r1],[cx+Math.cos(t1)*r0,cz+Math.sin(t1)*r0]])}return out}
function buildMeshes(){
 creatureMeshes();floraMeshes();
 const sq=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
 mesh('box',prism(Gm(),[sq],0,1));mesh('plate',prism(Gm(),[sq],0,1));mesh('boxc',prism(Gm(),[sq],-.5,.5));{const g=Gm(),n=24,P_=(i,y)=>[Math.cos(i/n*2*PI)*.5,y,Math.sin(i/n*2*PI)*.5],Nn=i=>[Math.cos(i/n*2*PI),0,Math.sin(i/n*2*PI)];
  for(let i=0;i<n;i++){const a0=P_(i,0),a1=P_(i+1,0),b1=P_(i+1,1),b0=P_(i,1);g.p.push(...a0,...a1,...b1,...a0,...b1,...b0);g.n.push(...Nn(i),...Nn(i+1),...Nn(i+1),...Nn(i),...Nn(i+1),...Nn(i));
   g.p.push(0,1,0,...b0,...b1,0,0,0,...a0,...a1);g.n.push(0,1,0,0,1,0,0,1,0,0,-1,0,0,-1,0,0,-1,0);for(let k=0;k<24;k++)g.u.push(0)}mesh('cyl',g)}
 {const g=Gm(),n=24,k_=.5/Math.hypot(.5,1),ny=.5*k_*2/1,Nc=t=>{const l=Math.hypot(1,.5);return[Math.cos(t)/l,.5/l,Math.sin(t)/l]};
  for(let i=0;i<n;i++){const t0=i/n*2*PI,t1=(i+1)/n*2*PI,tm=(t0+t1)/2,a=[Math.cos(t0)*.5,0,Math.sin(t0)*.5],b=[Math.cos(t1)*.5,0,Math.sin(t1)*.5];
   g.p.push(...a,...b,0,1,0,...a,...b,0,0,0);g.n.push(...Nc(t0),...Nc(t1),...Nc(tm),0,-1,0,0,-1,0,0,-1,0);for(let k=0;k<12;k++)g.u.push(0)}mesh('cone',g)}
 {const g=Gm(),la=6,lo=10,Pt=(i,j)=>{const t=i/la*PI,f=j/lo*2*PI;return[.5*Math.sin(t)*Math.cos(f),.5*Math.cos(t),.5*Math.sin(t)*Math.sin(f)]};
  for(let i=0;i<la;i++)for(let j=0;j<lo;j++){const a=Pt(i,j),b=Pt(i+1,j),c=Pt(i+1,j+1),d=Pt(i,j+1);if(i<la-1)tri(g,a,b,c,[0,0,0]);if(i>0)tri(g,a,c,d,[0,0,0])}mesh('rock',g)}
 {const g=Gm(),la=10,lo=18,Pt=(i,j)=>{const t=i/la*PI,f=j/lo*2*PI;return[Math.sin(t)*Math.cos(f),Math.cos(t),Math.sin(t)*Math.sin(f)]},h=v=>v.map(x=>x*.5);
  for(let i=0;i<la;i++)for(let j=0;j<lo;j++){const A=Pt(i,j),B=Pt(i+1,j),Cc=Pt(i+1,j+1),D=Pt(i,j+1);g.p.push(...h(A),...h(B),...h(Cc),...h(A),...h(Cc),...h(D));g.n.push(...A,...B,...Cc,...A,...Cc,...D);for(let k=0;k<12;k++)g.u.push(0)}mesh('sph',g)}
 mesh('chev',prism(Gm(),[[[-.2,-.35],[-.05,-.35],[.2,0],[.05,0]],[[.05,0],[.2,0],[-.05,.35],[-.2,.35]]],0,1));
 {const g=Gm();smoothRail(g,S/2,-S/2,S*.14,S*.86,PI/2,PI,24);mesh('curve',g)}
 {const g=Gm(),n=24,cx=S/2,cz=-S/2,r0=S/2-S*.31,r1=S/2+S*.31;for(let i=0;i<n;i++){const t0=PI/2+PI/2*i/n,t1=PI/2+PI/2*(i+1)/n,V=(r,t)=>[cx+Math.cos(t)*r,1,cz+Math.sin(t)*r],a=V(r0,t0),b=V(r1,t0),c=V(r1,t1),d=V(r0,t1);g.p.push(...a,...b,...c,...a,...c,...d);for(let k=0;k<6;k++)g.n.push(0,1,0);for(let k=0;k<12;k++)g.u.push(0);for(const[r,sg]of[[r0,-1],[r1,1]]){const y0=.2/.24,P_=(t,y)=>[cx+Math.cos(t)*r,y,cz+Math.sin(t)*r],N_=t=>[Math.cos(t)*sg,0,Math.sin(t)*sg];g.p.push(...P_(t0,y0),...P_(t1,y0),...P_(t1,1),...P_(t0,y0),...P_(t1,1),...P_(t0,1));g.n.push(...N_(t0),...N_(t1),...N_(t1),...N_(t0),...N_(t1),...N_(t0));for(let k=0;k<12;k++)g.u.push(0)}}mesh('curvetop',g)}
 {const g=Gm();smoothRail(g,S/2,-S/2,.16,.28,PI/2,PI,24);smoothRail(g,S/2,-S/2,1.72,1.84,PI/2,PI,24);mesh('curverail',g)}
 mesh('wedge',prism(Gm(),arcSegs(0,0,S*.19,S*.81,0,PI/48,1),0,1));
 {const g=Gm();smoothRail(g,0,0,.93,1,0,2*PI,64);for(let v=0;v<ROCKV;v++)mesh('rock'+v,rockMesh(v+1));for(let v=0;v<3;v++){mesh('m_io'+v,ironMesh(v+3));mesh('m_co'+v,copperMesh(v+5));mesh('m_coal'+v,coalMesh(v+9))}
 mesh('ring',g)}
 mesh('tri',prism(Gm(),[[[.5,0],[-.3,-.35],[-.3,.35]]],0,1));
 SK.forEach((k,i)=>{const g=Gm(),u0=i/SK.length,u1=(i+1)/SK.length;tri(g,[-.45,0,0],[.45,0,0],[.45,.9,0],null,[u0,1],[u1,1],[u1,0]);tri(g,[-.45,0,0],[.45,.9,0],[-.45,.9,0],null,[u0,1],[u1,0],[u0,0]);mesh('scr_'+k,g)});
 const ac=document.createElement('canvas');ac.width=64*SK.length;ac.height=64;const x=ac.getContext('2d');SK.forEach((k,i)=>{x.fillStyle='#0b1511';x.fillRect(i*64,0,64,64);x.strokeStyle='#2fbf71';x.lineWidth=3;x.strokeRect(i*64+2,2,60,60);x.fillStyle='#ffffff08';for(let y=4;y<60;y+=4)x.fillRect(i*64+3,y,58,1);drawIcon(x,k,i*64+32,32,40)});
 atlas=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,atlas);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ac);
 {const g=Gm(),X=W*S,Z=H*S;tri(g,[0,0,0],[X,0,0],[X,0,Z],[X/2,-1,Z/2],[0,0],[1,0],[1,1]);tri(g,[0,0,0],[X,0,Z],[0,0,Z],[X/2,-1,Z/2],[0,0],[1,1],[0,1]);mesh('ground',g)}}
function smoothRail(g,cx,cz,r0,r1,a0,a1,n){const V=(r,t,y)=>[cx+Math.cos(t)*r,y,cz+Math.sin(t)*r],N=(t,sg)=>[Math.cos(t)*sg,0,Math.sin(t)*sg],
 q=(A,B,C,D,nA,nB,nC,nD)=>{g.p.push(...A,...B,...C,...A,...C,...D);g.n.push(...nA,...nB,...nC,...nA,...nC,...nD);for(let k=0;k<12;k++)g.u.push(0)};const up=[0,1,0];
 for(let i=0;i<n;i++){const t0=a0+(a1-a0)*i/n,t1=a0+(a1-a0)*(i+1)/n;
  q(V(r1,t0,0),V(r1,t1,0),V(r1,t1,1),V(r1,t0,1),N(t0,1),N(t1,1),N(t1,1),N(t0,1));
  q(V(r0,t0,0),V(r0,t1,0),V(r0,t1,1),V(r0,t0,1),N(t0,-1),N(t1,-1),N(t1,-1),N(t0,-1));
  q(V(r0,t0,1),V(r1,t0,1),V(r1,t1,1),V(r0,t1,1),up,up,up,up)}
 for(const t of[a0,a1]){const nn=[-Math.sin(t)*(t===a0?-1:1),0,Math.cos(t)*(t===a0?-1:1)];q(V(r0,t,0),V(r1,t,0),V(r1,t,1),V(r0,t,1),nn,nn,nn,nn)}}
const ROCKV=6;const DBGDEF={rb:1.1,rs:1.1,sa:38,ma:.55,ms:.6,mf:-.05,ew:.22,es:.7,wa:.45,wl:.45};let DBG=Object.assign({},DBGDEF);try{Object.assign(DBG,JSON.parse(localStorage.getItem('fs-dbg')||'{}'))}catch(e){}
const DBGS=[['rb','Rock bump strength',0,3,.05],['rs','Rock bump scale',.2,4,.05],['sa','Rock smoothing angle °',0,90,1],['ma','Moss amount',0,1,.01],['ms','Moss patch size',.1,2,.01],['mf','Moss facing (down ↔ up)',-.8,.8,.01],['ew','Edge burnish width (m)',0,.8,.01],['es','Edge burnish strength',0,1,.01],['wa','Burnish wobble amount',0,1,.01],['wl','Burnish wobble length (m)',.05,3,.01]];
function rockMesh(seed){let sd=seed*7919+13;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 const t=(1+Math.sqrt(5))/2;let V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(v=>{const l=Math.hypot(...v);return v.map(x=>x/l)});
 const F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]],mid={};
 const M=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(mid[k]!=null)return mid[k];const v=V[a].map((x,i)=>(x+V[b][i])/2),l=Math.hypot(...v);V.push(v.map(x=>x/l));return mid[k]=V.length-1};
 const F2=[];for(const[a,b,c]of F){const ab=M(a,b),bc=M(b,c),ca=M(c,a);F2.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca])}
 const k=V.map(()=>.8+r()*.35),planes=[...Array(3+(r()*3|0))].map(()=>{const n=[r()-.5,r()*.6-.1,r()-.5],l=Math.hypot(...n);return[n.map(x=>x/l),.5+r()*.3]});
 V=V.map((v,i)=>{let w=v.map(x=>x*k[i]);for(const[n,d]of planes){const dd=w[0]*n[0]+w[1]*n[1]+w[2]*n[2];if(dd>d)w=w.map((x,j)=>x-n[j]*(dd-d))}if(w[1]<-.3)w[1]=-.3;return w.map(x=>x*.5)});
 return facetGeom(V,F2,DBG.sa)}
function mRng(seed){let sd=seed*48271+7;return()=>{sd=(sd*16807)%2147483647;return sd/2147483647}}
function xform(v,sc,rx,ry,rz,t){let[x,y,z]=[v[0]*sc[0],v[1]*sc[1],v[2]*sc[2]];let c=Math.cos(rx),s_=Math.sin(rx);[y,z]=[y*c-z*s_,y*s_+z*c];c=Math.cos(ry);s_=Math.sin(ry);[x,z]=[x*c+z*s_,-x*s_+z*c];c=Math.cos(rz);s_=Math.sin(rz);[x,y]=[x*c-y*s_,x*s_+y*c];return[x+t[0],y+t[1],z+t[2]]}
function addPart(V,F,pv,pf,tf){const o=V.length;pv.forEach(v=>V.push(tf(v)));pf.forEach(f=>F.push(f.map(i=>i+o)))}
function subdiv(pv,pf,sph){const V=pv.map(v=>v.slice()),mid={},F=[];const M=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(mid[k]!=null)return mid[k];let v=V[a].map((x,i)=>(x+V[b][i])/2);if(sph){const l=Math.hypot(...v);v=v.map(x=>x/l)}V.push(v);return mid[k]=V.length-1};
 for(const[a,b,c]of pf){const ab=M(a,b),bc=M(b,c),ca=M(c,a);F.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca])}return[V,F]}
const OCT=[[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]]];
const BOX=[[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[0,1,2],[0,2,3],[4,6,5],[4,7,6],[0,4,5],[0,5,1],[3,2,6],[3,6,7],[0,3,7],[0,7,4],[1,5,6],[1,6,2]]];
const ICO=(()=>{const t=(1+Math.sqrt(5))/2,v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(v=>{const l=Math.hypot(...v);return v.map(x=>x/l)});return[v,[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]]})();
function floorClamp(V,y0){return V.map(v=>[v[0],Math.max(y0,v[1]),v[2]])}
// iron (magnetite): interpenetrating octahedral crystals, crisp
function ironMesh(seed){const r=mRng(seed),V=[],F=[];const[ov,of]=subdiv(...OCT,false);const n=4+(r()*3|0);
 for(let i=0;i<n;i++){const big=i===0,s=big?.42+r()*.1:.16+r()*.16,a=r()*6.28,d=big?0:.22+r()*.28,sy=s*(1.05+r()*.35),rx=r()*.6-.3,ry=r()*6.28,rz=r()*.6-.3,T=[Math.cos(a)*d,sy*.42-(big?0:.04),Math.sin(a)*d];addPart(V,F,ov,of,v=>xform(v,[s,sy,s],rx,ry,rz,T))}
 return facetGeom(floorClamp(V,-.02),F,18*DBG.sa/38)}
// copper (malachite / native copper): botryoidal rounded nodules
function copperMesh(seed){const r=mRng(seed),V=[],F=[];const[iv,ifc]=subdiv(...ICO,true);const n=6+(r()*4|0);
 for(let i=0;i<n;i++){const s=i?.12+r()*.14:.3+r()*.06,a=r()*6.28,d=i?.18+r()*.3:0,ry=r()*6.28,T=[Math.cos(a)*d,s*.85*(i?.25+r()*.3:.45),Math.sin(a)*d],kv=iv.map(()=>.94+r()*.08);let vi=0;addPart(V,F,iv,ifc,v=>{const k=kv[vi++];return xform(v.map(x=>x*k),[s,s*.85,s],0,ry,0,T)})}
 return facetGeom(floorClamp(V,-.02),F,Math.min(89,70*DBG.sa/38))}
// coal: layered slabs with conchoidal chips
function coalMesh(seed){const r=mRng(seed),V=[],F=[];const n=3+(r()*2|0);let y=0;
 for(let i=0;i<n;i++){const w=.42-i*.07+r()*.08,h=.07+r()*.05,dd=.34-i*.05+r()*.08,pl=[...Array(2+(r()*2|0))].map(()=>{const q=[r()-.5,r()*.4,r()-.5],l=Math.hypot(...q);return[q.map(x=>x/l),.55+r()*.35]});
  const[bv,bf]=subdiv(...BOX,false),rx=(r()-.5)*.12,ry=r()*6.28,rz=(r()-.5)*.12,T=[(r()-.5)*.12,y+h,(r()-.5)*.12];addPart(V,F,bv,bf,v=>{let w_=[v[0],v[1],v[2]];for(const[q,d]of pl){const t=w_[0]*q[0]+w_[1]*q[1]+w_[2]*q[2];if(t>d)w_=w_.map((x,j)=>x-q[j]*(t-d))}return xform(w_,[w,h,dd],rx,ry,rz,T)});y+=h*1.7}
 return facetGeom(V,F,22*DBG.sa/38)}
function facetGeom(V,F2,sa){const sub=(a,b)=>a.map((x,i)=>x-b[i]);
 const FN=F2.map(([a,b,c])=>{const u=V[b].map((x,i)=>x-V[a][i]),w=V[c].map((x,i)=>x-V[a][i]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);const m=[0,1,2].map(i=>(V[a][i]+V[b][i]+V[c][i])/3);if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)n=n.map(x=>-x);return n});
 const adj=V.map(()=>[]);F2.forEach((f,i)=>f.forEach(v=>adj[v].push(i)));const ct=Math.cos(sa*PI/180),g=Gm();
 const ek=(a,b)=>a<b?a+'_'+b:b+'_'+a,EF={};F2.forEach((f,i)=>{for(let j=0;j<3;j++){const k=ek(f[j],f[(j+1)%3]);(EF[k]=EF[k]||[]).push(i)}});
 const nbr=F2.map((f,i)=>{const r=[];for(let j=0;j<3;j++)for(const o of EF[ek(f[j],f[(j+1)%3])])if(o!==i)r.push(o);return r});
 const grp=new Array(F2.length).fill(-1),area=F2.map(([a,b,c])=>{const u=V[b].map((x,i)=>x-V[a][i]),w=V[c].map((x,i)=>x-V[a][i]);return Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])});
 const orderF=F2.map((_,i)=>i).sort((a,b)=>area[b]-area[a]);let G=0;
 for(const seedF of orderF){if(grp[seedF]>=0)continue;const id=G++;grp[seedF]=id;let avg=FN[seedF].map(x=>x*area[seedF]);const q=[seedF];
  while(q.length){const f=q.shift();for(const o of nbr[f]){if(grp[o]>=0)continue;const l=Math.hypot(...avg)||1,an=avg.map(x=>x/l);if(FN[o][0]*an[0]+FN[o][1]*an[1]+FN[o][2]*an[2]>=ct){grp[o]=id;avg=avg.map((x,i)=>x+FN[o][i]*area[o]);q.push(o)}}}}
 F2.forEach((f,fi)=>{const n0=FN[fi],flip=(()=>{const u=V[f[1]].map((x,i)=>x-V[f[0]][i]),w=V[f[2]].map((x,i)=>x-V[f[0]][i]);return(u[1]*w[2]-u[2]*w[1])*n0[0]+(u[2]*w[0]-u[0]*w[2])*n0[1]+(u[0]*w[1]-u[1]*w[0])*n0[2]<0})(),ord=flip?[f[0],f[2],f[1]]:f;
  const hard=[0,1,2].map(j=>{const a_=ord[(j+1)%3],b_=ord[(j+2)%3],o=(EF[ek(a_,b_)]||[]).find(x=>x!==fi);return o==null||grp[o]!==grp[fi]?1:0});const P3=ord.map(v=>V[v]),cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((x,i)=>x-b[i]),area2=Math.hypot(...cr(sub(P3[1],P3[0]),sub(P3[2],P3[0]))),alt=[0,1,2].map(j=>hard[j]?area2/(Math.hypot(...sub(P3[(j+1)%3],P3[(j+2)%3]))||1):0);const bv=ord.map(v=>new Set(adj[v].map(j=>grp[j])).size>1),kk=[0,1,2].map(j=>bv[j]?(Math.hypot(...sub(P3[(j+1)%3],P3[j]))+Math.hypot(...sub(P3[(j+2)%3],P3[j])))/2:0);g.b=g.b||[];g.h=g.h||[];g.k=g.k||[];
  ord.forEach((v,j)=>{g.b.push(j===0?1:0,j===1?1:0,j===2?1:0);g.h.push(...alt);g.k.push(...kk)});
  for(const v of ord){let n=[0,0,0];for(const j of adj[v]){if(grp[j]!==grp[fi])continue;const m=FN[j];n=n.map((x,i)=>x+m[i]*area[j])}const l=Math.hypot(...n)||1;g.p.push(...V[v]);g.n.push(...n.map(x=>x/l));g.u.push(0,0)}});return g}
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
function matOf(m){if(m.startsWith('rock'))return{rb:DBG.rb,rs:DBG.rs,ma:DBG.ma,mf:DBG.mf,sp:.12,sh:18,pc:[.27,.38,.16],ms:DBG.ms};
 const kb=DBG.rb/1.1,ks=DBG.rs/1.1,ka=x=>Math.min(1,x*DBG.ma/.55),km=DBG.ms/.6,kf=DBG.mf+.05;
 if(m.startsWith('m_coal'))return{rb:.15*kb,rs:1.4*ks,ma:ka(.22),mf:-.1+kf,sp:.9,sh:90,pc:[.42,.41,.37],ms:.9*km};
 if(m.startsWith('m_io'))return{rb:.12*kb,rs:1.2*ks,ma:ka(.72),mf:.35+kf,sp:.55,sh:50,pc:[.5,.24,.1],ms:.8*km};
 if(m.startsWith('m_co'))return{rb:.1*kb,rs:1.2*ks,ma:ka(.62),mf:.2+kf,sp:.5,sh:40,pc:[.2,.55,.44],ms:1.1*km};return null}
function flush(L,tr,scr=false){for(const k in BT){const b=BT[k];if(b.L!==L||b.tr!==tr||!b.n||b.m==='ground'||(scr!==b.m.startsWith('scr_')))continue;const M=MESH[b.m],mt=matOf(b.m);gl.uniform1f(U.uPl,b.m==='plate'?1:b.m==='curvetop'?2:0);gl.uniform1f(U.uMoss,mt?1:0);if(mt){gl.uniform1f(U.uRB,mt.rb);gl.uniform1f(U.uRS,mt.rs);gl.uniform1f(U.uMA,mt.ma);gl.uniform1f(U.uMF,mt.mf);gl.uniform1f(U.uSpS,mt.sp);gl.uniform1f(U.uSpH,mt.sh);gl.uniform3fv(U.uPC,mt.pc);gl.uniform1f(U.uMS,mt.ms)}gl.uniform1f(U.uVM,L==='vm'?1:0);gl.bindVertexArray(M.vao);gl.bindBuffer(gl.ARRAY_BUFFER,IB);gl.bufferData(gl.ARRAY_BUFFER,b.arr.subarray(0,b.n*20),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,M.count,b.n)}}

// ---------- organic primitives (creatures) ----------
// lathe(): sweep a circle of radius rf(t,f) along centreline cf(t) (t 0..1, in the xy plane), f from f0 to f1; smooth normals.
// f=0 points up (+y), f=PI/2 points +z. close: fill the open side (half shells) with a flat underside.
function lathe(cf,rf,m,n,f0=0,f1=2*PI,close=false){const g=Gm(),G=[];
 for(let i=0;i<=m;i++){const t=i/m,c=cf(t),a=cf(Math.max(0,t-.002)),b=cf(Math.min(1,t+.002));let tx=b[0]-a[0],ty=b[1]-a[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;const row=[];
  for(let j=0;j<=n;j++){const f=f0+(f1-f0)*j/n,r=rf(t,f),cs=Math.cos(f),sn=Math.sin(f);row.push([c[0]-ty*cs*r,c[1]+tx*cs*r,sn*r])}G.push(row)}
 const P=(i,j)=>G[Math.max(0,Math.min(m,i))][Math.max(0,Math.min(n,j))],full=f1-f0>6.2;
 const N=(i,j)=>{const a=P(i+1,j),b=P(i-1,j),jn=full?(j+1)%n:j+1,jp=full?(j-1+n)%n:j-1,c=P(i,jn),d=P(i,jp);let u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];
  let x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0],L=Math.hypot(x,y,z);
  if(L<1e-9){const e=i===0?-1:1,tt=cf(i/m),t2=cf(Math.max(0,Math.min(1,i/m+e*.01)));x=t2[0]-tt[0];y=t2[1]-tt[1];z=0;L=Math.hypot(x,y)||1}
  const p=P(i,j),cc=cf(i/m);if((p[0]-cc[0])*x+(p[1]-cc[1])*y+p[2]*z<0){x=-x;y=-y;z=-z}return[x/L,y/L,z/L]};
 const NN=G.map((r,i)=>r.map((_,j)=>N(i,j)));
 const q=(a,b,c)=>{for(const[i,j]of[a,b,c]){g.p.push(...G[i][j]);g.n.push(...NN[i][j]);g.u.push(0,0)}};
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){q([i,j],[i+1,j],[i+1,j+1]);q([i,j],[i+1,j+1],[i,j+1])}
 if(close)for(let i=0;i<m;i++){const A=G[i][0],B=G[i+1][0],C_=G[i+1][n],D=G[i][n];g.p.push(...A,...C_,...B,...A,...D,...C_);for(let k=0;k<6;k++){g.n.push(0,-1,0);g.u.push(0,0)}}
 return g}
function creatureMeshes(){const sm=x=>x<0?0:x>1?1:x*x*(3-2*x),line=t=>[t,0];
 // seg: limb segment x 0..1, rounded ends, gentle taper
 mesh('seg',lathe(line,t=>.5*(1-.35*t)*Math.pow(Math.sin(PI*(.03+.94*t)),.3),12,10));
 // spike: straight-ish horn/stinger, curling up a little at the tip
 mesh('spike',lathe(t=>[t,.18*t*t],t=>.5*Math.pow(1-t,.85)*Math.min(1,.35+t*6),12,10));
 // hook: claw/mandible, a 100-degree arc curving toward +y
 {const A=1.75;mesh('hook',lathe(t=>[Math.sin(A*t)/A*1.15,(1-Math.cos(A*t))/A*1.15],t=>.5*Math.pow(1-t,.8)*Math.min(1,.4+t*5),14,10))}
 // shell: carapace dome (upper half), plated bands and a keel ridge, flat underside
 mesh('shell',lathe(line,(t,f)=>{const e=Math.sqrt(Math.max(0,1-(2*t-1)**2));const band=Math.exp(-(Math.sin(PI*t*4)**2)*40)*(t>.1&&t<.9?1:0);return .5*Math.pow(e,.7)*(1-.07*band)*(1+.07*Math.exp(-f*f*18))},20,16,-PI/2,PI/2,true));
 // abd: segmented abdomen (full ellipsoid with ring grooves)
 mesh('abd',lathe(line,t=>{const e=Math.sqrt(Math.max(0,1-(2*t-1)**2));return .5*Math.pow(e,.8)*(1-.09*Math.exp(-(Math.sin(PI*t*6)**2)*25))},24,14));
 // pod: smooth egg, fatter at the back (heads, thoraxes)
 mesh('pod',lathe(line,t=>.5*Math.pow(Math.sqrt(Math.max(0,1-(2*t-1)**2)),.85)*(1.08-.16*t),14,14));
 // band: open tube ring (stripes, collars), x 0..1, radius .5
 mesh('band',lathe(line,t=>.5*(1+.06*Math.sin(PI*t)),4,18));
 // ---- hard-surface (robots) ----
 // beam: box along x 0..1, cross-section 1x1 centred
 mesh('beam',prism(Gm(),[[[0,-.5],[1,-.5],[1,.5],[0,.5]]],-.5,.5));
 // rodx: closed cylinder along x 0..1, radius .5
 {const g=Gm(),n=16;for(let i=0;i<n;i++){const a0=i/n*2*PI,a1=(i+1)/n*2*PI,P_=(x,a)=>[x,Math.cos(a)*.5,Math.sin(a)*.5],N_=a=>[0,Math.cos(a),Math.sin(a)];
  g.p.push(...P_(0,a0),...P_(1,a0),...P_(1,a1),...P_(0,a0),...P_(1,a1),...P_(0,a1));g.n.push(...N_(a0),...N_(a0),...N_(a1),...N_(a0),...N_(a1),...N_(a1));
  g.p.push(0,0,0,...P_(0,a1),...P_(0,a0),1,0,0,...P_(1,a0),...P_(1,a1));for(let k=0;k<3;k++)g.n.push(-1,0,0);for(let k=0;k<3;k++)g.n.push(1,0,0);for(let k=0;k<24;k++)g.u.push(0)}mesh('rodx',g)}
 // hexp: hexagonal plate, radius .5, y -.5..5
 mesh('hexp',prism(Gm(),[circ(6,.5)],-.5,.5));
 // tbox: armour block, y 0..1, top face 70% of the base, front (+x) sloped more
 {const g=Gm(),b=[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5]],t=[[-.4,1,-.35],[.25,1,-.35],[.25,1,.35],[-.4,1,.35]],c=[0,.5,0],F=(a,b_,c_,d)=>{tri(g,a,b_,c_,c);tri(g,a,c_,d,c)};
  F(b[0],b[1],b[2],b[3]);F(t[0],t[1],t[2],t[3]);for(let i=0;i<4;i++){const j=(i+1)%4;F(b[i],b[j],t[j],t[i])}mesh('tbox',g)}
 // blade: thin rotor blade along x 0..1, twisted look via taper
 mesh('blade',prism(Gm(),[[[0,-.5],[1,-.25],[1,.25],[0,.5]]],-.5,.5));
 // wingm: flat wing membrane along x with a rounded tip, xz plane
 {const g=Gm(),n=14,w=t=>.26*Math.pow(Math.sin(PI*Math.min(t,.999)),.6)*(.75+.5*t);for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n;const a=[t0,0,-w(t0)*.35],b=[t1,0,-w(t1)*.35],c=[t1,0,w(t1)],d=[t0,0,w(t0)];tri(g,a,b,c);tri(g,a,c,d)}mesh('wingm',g)}}
// ---------- alien ground clutter (soft, Ico-like meadow) ----------
// addG: append geometry src into g, scaled by s, tilted by tl (about z) then turned by ry, then moved by off
function addG(g,src,s,ry,tl,off){const cy=Math.cos(ry),sy=Math.sin(ry),ct=Math.cos(tl),st=Math.sin(tl);
 const R=v=>{let x=v[0]*ct-v[1]*st,y=v[0]*st+v[1]*ct,z=v[2];return[x*cy+z*sy,y,-x*sy+z*cy]};
 for(let i=0;i<src.p.length;i+=3){const p=R([src.p[i]*s[0],src.p[i+1]*s[1],src.p[i+2]*s[2]]),n=R([src.n[i]/s[0],src.n[i+1]/s[1],src.n[i+2]/s[2]]),l=Math.hypot(...n)||1;
  g.p.push(p[0]+off[0],p[1]+off[1],p[2]+off[2]);g.n.push(n[0]/l,n[1]/l,n[2]/l)}for(let i=0;i<src.u.length;i++)g.u.push(src.u[i]);return g}
function floraMeshes(){let sd=7;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 // tuft: ~16 tapered curved blades leaning out; normals lean up for soft lighting
 const tuft=(nb,hMin,hMax,bend)=>{const g=Gm();for(let b=0;b<nb;b++){const a=r()*2*PI,r0=r()*.22,h=hMin+r()*(hMax-hMin),w=.05+r()*.04,lean=.25+r()*bend,ca=Math.cos(a),sa=Math.sin(a),px=-sa,pz=ca,m=5;
   const P=t=>{const o=r0+lean*h*t*t;return[ca*o,h*t*(1-.15*t*lean),sa*o]};
   for(let i=0;i<m;i++){const t0=i/m,t1=(i+1)/m,A=P(t0),B=P(t1),w0=w*(1-t0),w1=w*(1-t1)*.9,n0=[ca*.35,1,sa*.35];
    const q=[[A[0]-px*w0,A[1],A[2]-pz*w0],[A[0]+px*w0,A[1],A[2]+pz*w0],[B[0]+px*w1,B[1],B[2]+pz*w1],[B[0]-px*w1,B[1],B[2]-pz*w1]];
    for(const v of[q[0],q[1],q[2],q[0],q[2],q[3]]){g.p.push(...v);g.n.push(...n0);g.u.push(0,0)}}}return g};
 mesh('tuft',tuft(26,.3,.8,.55));mesh('tuftT',tuft(16,.7,1.35,.4));
 // curl: fiddlehead stalk that rises then rolls into a spiral, as a polyline lathe
 const pts=[[0,0]];let ang=PI/2,x=0,y=0;for(let i=1;i<=60;i++){const t=i/60,step=.018*(1-t*.6);ang-=t>.4?(t-.4)*.55:0;x+=Math.cos(ang)*step;y+=Math.sin(ang)*step;pts.push([x,y])}
 const cf=t=>{const f=t*60,i=Math.min(59,f|0),u=f-i;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*u,pts[i][1]+(pts[i+1][1]-pts[i][1])*u]};
 const curl=lathe(cf,t=>.022*(1-t*.6),40,6);{const g=Gm();for(let k=0;k<3;k++)addG(g,curl,[1.1,1.1,1.1],k*2.1+r(),(r()-.5)*.3,[(r()-.5)*.15,0,(r()-.5)*.15]);mesh('curl',g)}
 // bloom: cluster of thin stems with round glowing bulbs (bulbs separate mesh so they can glow)
 {const st=lathe(t=>[t,0],t=>.5,3,5),bu=lathe(t=>[t,0],t=>.5*Math.sqrt(Math.max(0,1-(2*t-1)**2)),8,8),g=Gm(),gb=Gm();
  for(let k=0;k<6;k++){const a=r()*2*PI,tl=PI/2-.15-r()*.35,h=.35+r()*.45,dx=Math.cos(tl)*h,dy=Math.sin(tl)*h;addG(g,st,[h,.025,.025],a,tl,[0,0,0]);
   const c=[Math.cos(-a)*dx,dy,Math.sin(-a)*dx];addG(gb,bu,[.14,.11,.11],a,tl,[c[0]-Math.cos(-a)*Math.cos(tl)*.05,c[1]-Math.sin(tl)*.05,c[2]-Math.sin(-a)*Math.cos(tl)*.05])}
  mesh('bloomS',g);mesh('bloomB',gb)}
 // mound: soft moss hump
 mesh('mound',lathe(t=>[t,0],(t,f)=>.5*Math.pow(Math.sqrt(Math.max(0,1-(2*t-1)**2)),.6)*(1+.08*Math.sin(f*5+t*7)),12,14,-PI/2,PI/2,true))}
