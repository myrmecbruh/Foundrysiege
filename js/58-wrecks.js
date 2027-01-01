// ---------- dramatic wrecks (v1.64) ----------
// A destroyed machine now leaves its own textured frame and modules behind: collapsed, tilted, charred black and hot red,
// burning with yellow-white fire (additive, so it blooms), throwing sparks and a tall smoke column. The fire dies down over
// a minute or two to a smoulder that keeps smoking. Knocked-out modules on a standing machine burn and spark too.
// Visual only: salvage, rebuild and refit rules are unchanged (20-damage.js).
// v1.86: fire and smoke are pictures from a gas simulation in Blender (models/fire): tx/fx_fire.webp and tx/fx_smoke.webp, 6 x 6 frames each,
// one flame from catching to burning out, one puff from birth to thinning away. A particle plays its strip once over its life. Sparks: 64-zap-hits.js.
const WFX={a:[],P:null,vao:null,buf:null,u:{},arr:new Float32Array(10*1024),tex:{}};
// remember the dead machine itself on its wreck so the wreck can be drawn from its real modules
const _wkDestroy=destroy;destroy=function(b,silent){const live=!b.dead;_wkDestroy.apply(this,arguments);if(!live||silent||b.t==='hq')return;
 const w=b.sto?null:BELTY[b.t]?wrecks.get(laneKey(b.x,b.y)):wrecks.get(b.y*W+b.x);if(w&&!w.src)w.src=b;
 const x=b.cx*S,z=b.cy*S,big=FR[b.t]?Math.min(3,1+b.fw*b.fh/6):.5,h=FR[b.t]?Math.min(4,fdim(b)[2]*.6):.4;wfxBoom(x,h+(b.sto?b.up:0),z,big)};
// --- particles: k 0 smoke, 1 fire; s0 -> s1 = half height in metres at birth and at the end ---
function wfxAdd(k,x,y,z,vx,vy,vz,t,s0,s1,c){if(WFX.a.length>(SMALL?1200:2400))return;WFX.a.push({k,x,y,z,vx,vy,vz,t,t0:t,s0,s1,c,sd:Math.random()*40})}
const wrR=(a,b)=>a+Math.random()*(b-a);
function wfxFire(x,y,z,I,r){const s=wrR(.7,1.3)*(.55+I*.75);wfxAdd(1,x+wrR(-r,r),y+s*.55,z+wrR(-r,r),wrR(-.12,.12),wrR(.35,.8),wrR(-.12,.12),wrR(.75,1.25),s,s*1.15,null)}
function wfxSmoke(x,y,z,I,g=wrR(.11,.19)){wfxAdd(0,x+wrR(-.4,.4),y+.8,z+wrR(-.4,.4),wrR(-.2,.2)+.35,wrR(1.2,2.2),wrR(-.2,.2)+.15,wrR(4,7),wrR(.7,1.1),wrR(2.6,4.2)*(.7+I*.5),[g,g*.96,g*.92])}
function wfxSparks(x,y,z,n,sp){if(!zhReady())return;for(let i=0;i<Math.min(n,46);i++){const a=Math.random()*6.283,v=wrR(.3,1)*sp;zhSp('spark','st',[x,y,z],[Math.cos(a)*v,wrR(2,6)*sp/3,Math.sin(a)*v],wrR(.08,.15),Math.random()<.5?[1,.9,.62]:[1,.68,.3],1,wrR(.5,1.2),true,0,.6)}}
function wfxBoom(x,y,z,k){for(let i=0;i<14*k;i++){const a=Math.random()*6.283,v=wrR(.6,3.2)*k,s=wrR(.8,1.5)*(.45+.55*k);wfxAdd(1,x+Math.cos(a)*v*.1,y+s*.3,z+Math.sin(a)*v*.1,Math.cos(a)*v,wrR(.4,2.2),Math.sin(a)*v,wrR(.55,1),s*.7,s*1.3,null)}
 if(zhReady()){zhSp('flash','b',[x,y,z],[0,0,0],1.6*k,[1,.86,.6],1,.2,true,1.4);dlFlash([x,y+.5,z],9+5*k,[1,.62,.26],2.6,.5)}
 wfxSparks(x,y,z,Math.round(40*k),9);for(let i=0;i<10*k;i++)wfxSmoke(x+wrR(-k,k),y,z+wrR(-k,k),1)}
// a working generator's chimney: a thin grey plume, only near the player
function wfxChimney(m,p){const now=time;if(m._ch===undefined||now<m._ch)m._ch=now-Math.random();if(now-m._ch<.55||paused)return;m._ch=now-Math.random()*.15;if(!wrNear(p[0],p[2],140))return;const g=wrR(.34,.44);wfxAdd(0,p[0]+wrR(-.08,.08),p[1]+.3,p[2]+wrR(-.08,.08),wrR(-.08,.08)+.3,wrR(1.3,1.9),wrR(-.08,.08)+.12,wrR(3.4,4.8),.38,wrR(1.3,1.9),[g,g*.98,g*.94])}
// emit from one burning spot: I = fire strength 0..1 (0 = only smoke)
function wfxEmit(e,I,dt){const r=e[3]||.4;if(I>.05){e.f=(e.f||0)+dt*11*I;while(e.f>1){e.f--;wfxFire(e[0],e[1],e[2],I,r)}}
 e.s=(e.s||0)+dt*(2+5*I);while(e.s>1){e.s--;wfxSmoke(e[0],e[1],e[2],I)}if(Math.random()<dt*(.15+.9*I))wfxSparks(e[0],e[1]+.2,e[2],5+Math.random()*18*I|0,4)}
function wfxStep(dt){const A=WFX.a;for(const p of A){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
 if(p.k===1){p.vx*=1-dt*1.8;p.vz*=1-dt*1.8}else{if(p.d){const e=Math.exp(-p.d*dt);p.vx*=e;p.vz*=e} // d: blown dust slows down
  p.vy*=1-dt*.25;p.vx+=dt*.05}}
 WFX.a=A.filter(p=>p.t>0)}
// --- wreck pose: deterministic tilt and collapse per piece ---
function wrRot(ax,an){const l=Math.hypot(...ax),[x,y,z]=ax.map(v=>v/l),c=Math.cos(an),s=Math.sin(an),C1=1-c;
 return[[c+x*x*C1,x*y*C1-z*s,x*z*C1+y*s],[y*x*C1+z*s,c+y*y*C1,y*z*C1-x*s],[z*x*C1-y*s,z*y*C1+x*s,c+z*z*C1]]}
const wrMul=(M,v)=>[M[0][0]*v[0]+M[0][1]*v[1]+M[0][2]*v[2],M[1][0]*v[0]+M[1][1]*v[1]+M[1][2]*v[2],M[2][0]*v[0]+M[2][1]*v[1]+M[2][2]*v[2]];
// turn A (three world columns + origin) by M about pivot p, then move it by d
function wrPose(A,M,p,d){const B=A.slice();for(let c=0;c<3;c++){const v=wrMul(M,[A[c*3],A[c*3+1],A[c*3+2]]);B[c*3]=v[0];B[c*3+1]=v[1];B[c*3+2]=v[2]}
 const o=wrMul(M,[A[9]-p[0],A[10]-p[1],A[11]-p[2]]);B[9]=o[0]+p[0]+d[0];B[10]=o[1]+p[1]+d[1];B[11]=o[2]+p[2]+d[2];return B}
function wrTurn(seed,lo,hi){const a=hash(seed)*6.283;return wrRot([Math.cos(a),(hash(seed+7)-.5)*.6,Math.sin(a)],(lo+(hi-lo)*hash(seed+3))*(hash(seed+5)<.5?-1:1))}
// a module's placement, the same sum as frame3 in 32-textured.js
function wrModA(b,m){const r=txR(b,m);if(!r)return null;const{R,cb,cw}=r,[nx,ny,nz]=fdim(b),x0=b.x*S,z0=b.y*S,port=!!TXPORT[m.k],sc=port?[1,1,1]:[1-.12/nx,1-.12/ny,1-.11/nz],A=new Array(12);
 const fr=q=>[x0+nx/2+(q[0]-nx/2)*sc[0],(port?0:.05)+(b.up||0)+q[2]*sc[2],z0+ny/2+(q[1]-ny/2)*sc[1]],O=rv(R,[-cb[0],-cb[1],-cb[2]]).map((v,i)=>v+cw[i]),o=fr(O);
 for(let a=0;a<3;a++){const e=fr([0,1,2].map(i=>O[i]+R[i][a]));for(let i=0;i<3;i++)A[a*3+i]=e[i]-o[i]}for(let i=0;i<3;i++)A[9+i]=o[i];return A}
// build the frozen pose once per wreck: list of [key, A, burnt?] plus burning spots
function wrBuild(w){if(w.src.t==='wall')return wallWreck(w);const b=w.src,P=[],E=[],sd=w.x*977+w.y*131;
 if(BELTY[b.t]){const k=b.t==='belt'?(b.cv?'curve':'belt'):b.t==='split'?'router':b.t==='junc'?'junc':'';if(!k||!txOK(k))return null;const cx=b.cx*S,cz=b.cy*S,dx=DX[b.d],dz=DY[b.d];let X,Y;
  if(k==='curve'){X=[dx,dz];const q=b.cv>0?1:-1;Y=[-dz*q,dx*q]}else{X=[-dz,dx];Y=[-dx,-dz]}
  const A=[X[0],0,X[1],Y[0],0,Y[1],0,1,0,cx-(X[0]+Y[0])/2,0,cz-(X[1]+Y[1])/2];if(TXR.vao[k+'B'])P.push([k+'B',wrPose(A,wrTurn(sd,.04,.12),[cx,0,cz],[0,-.04,0]),2]);else{P.push([k+'0',wrPose(A,wrTurn(sd,.12,.3),[cx,0,cz],[0,-.06,0]),1]);if(k==='belt'||k==='curve')P.push([k+'1',wrPose(A,wrTurn(sd,.12,.3),[cx,0,cz],[0,-.06,0]),1])}
  E.push([cx,.25,cz,.25]);return{P,E,small:.6}}
 if(!FR[b.t]||!txOK('frame'))return null;const[nx,ny,nz]=fdim(b),x0=b.x*S,z0=b.y*S,cx=x0+nx/2,cz=z0+ny/2,U=b.up||0,V=hash(sd+99)<.5?'B':'C',FV=TXR.vao['frame'+V];
 // frame cells: the ground row leans, upper rows fall most of the way down and lie at steep angles
 for(let h=0;h<nz;h+=2)for(let i=0;i<nx;i+=2)for(let j=0;j<ny;j+=2){const s=sd+h*31+i*7+j*3;if(h&&hash(s+11)<.35)continue;const A=[1,0,0,0,0,1,0,1,0,x0+i,h+U,z0+j],p=[x0+i+1,h+U,z0+j+1];
  const M=h?wrTurn(s,.35,.9):wrTurn(s,.03,.1),d=h?[(p[0]-cx)*.35,-h*.7-U,(p[2]-cz)*.35]:[0,-.04-U,0];if(FV)P.push(['frame'+V,wrPose(A,M,p,d),2]);else{P.push(['frame0',wrPose(A,M,p,d),1]);if(!h)P.push(['frame1',wrPose(A,M,p,d),1])}}
 if(U)stiltsWreck(b,P,sd);
 // modules: knocked loose, tumbled and dropped toward the ground; survivors (salvageable) less so
 (b.mods||[]).forEach((m,n)=>{if(m.ghost)return;const k=txName(m.k);if(!txOK(k))return;const A=wrModA(b,m);if(!A)return;const s=sd+n*131+17,c=m.vx.reduce((a,v)=>{const q=slotW(b,v);return a.map((t,i)=>t+q[i]/m.vx.length)},[0,0,0]),lo=Math.min(...m.vx.map(v=>v[2]));
  const DV=TXR.vao[k+V]?k+V:null,M=DV?wrTurn(s,.04,.2):m.ko?wrTurn(s,.2,.65):wrTurn(s,.08,.3),drop=lo*(m.ko?.75:.6)+.08+U,d=[(c[0]-cx)*(.15+.1*lo)+(hash(s+9)-.5)*.6,-drop,(c[2]-cz)*(.15+.1*lo)+(hash(s+13)-.5)*.6];
  if(k==='drill'&&txOK('tricone'))tcParts(txAdd(A,[1,1,TRC.IN]),0,(q,B)=>P.push([q,wrPose(B,M,c,d),2]));
  if(DV)P.push([DV,wrPose(A,M,c,d),2]);else{P.push([k+'0',wrPose(A,M,c,d),m.ko?1:.7]);if(k!=='drill'&&TXM[k].m[1][1])P.push([k+'1',wrPose(A,M,c,d),m.ko?1:.7])}
  if(m.ko||hash(s+21)<.5)E.push([c[0]+d[0],Math.max(.3,c[1]+d[1]+.4),c[2]+d[2],.45])});
 if(!E.length)E.push([cx,.5,cz,.6]);E.sort((a,c)=>hash(a[0]*13+a[2])-hash(c[0]*13+c[2]));E.length=Math.min(E.length,2+Math.min(4,nx*ny/8|0));return{P,E}}
// fire strength of a wreck over its life: blazing for ~40 s, dying to a smoulder by ~2 min, never quite out
const wrHeat=w=>{const a=time-(w.t0||0);return Math.max(.12,Math.exp(-a/55))};
// called from render (11-render.js) for each wreck near the player
function wreck3(w,T,rdt){const dt=paused?0:rdt;if(w.src&&(w.vis===undefined||w.visV!==TXL.v)){w.visV=TXL.v;w.vis=wrBuild(w)||null}const V=w.vis,I=wrHeat(w);
 if(V){const fl=.75+.25*Math.sin(T*9+w.x)*Math.sin(T*5.3+w.y);for(const[k,A,bt]of V.P){if(!TXR.vao[k])continue;if(bt===3)txPut(k,A,.95,0,.04*I*fl,10.3);else if(bt===2)txPut(k,A,.9,.25+.75*I*fl,.02+.06*I*fl,10.62);else txPut(k,A,.42-.2*bt,0,(.03+.12*I*fl)*bt,0,k==='belt1'?1:k==='curve1'?2:0,0)}}
 const E=V?V.E:[[(w.x+w.fw/2)*S,.5,(w.y+w.fh/2)*S,BELTY[w.of]?.25:.6]];for(const e of E)wfxEmit(e,V&&V.small?I*V.small:I,dt);}
// knocked-out modules on standing machines burn and spark; a badly hurt frame smokes
function wfxLive(dt){for(const b of blds){if(!b.mods||b.ghost||!wrNear(b.cx*S,b.cy*S,150))continue;
 for(const m of b.mods){if(m.ghost)continue;if(!m.ko){m._wk=0;continue}if(!m._wk){m._wk=1;const q=slotW(b,m.vx[0]);wfxBoom(q[0],q[1],q[2],.5)}
  if(!m._e){const c=m.vx.reduce((a,v)=>{const q=slotW(b,v);return a.map((t,i)=>t+q[i]/m.vx.length)},[0,0,0]);m._e=[c[0],c[1]+.3,c[2],.35]}else{const q=slotW(b,m.vx[0]);if(Math.abs(q[0]-m._e[0])>3||Math.abs(q[2]-m._e[2])>3)m._e=null}if(m._e)wfxEmit(m._e,.55,dt)}
 if(FR[b.t]&&b.hp<b.mhp*.5){const e=b._se||(b._se=[b.cx*S,fdim(b)[2]+.3,b.cy*S,.8]);e[0]=b.cx*S;e[2]=b.cy*S;e.s=(e.s||0)+dt*3*(1-b.hp/b.mhp);while(e.s>1){e.s--;wfxSmoke(e[0],e[1],e[2],.3)}}}}
// --- drawing: soft camera-facing sprites after the see-through pass, smoke blended, fire and sparks added (bloom picks them up) ---
function wfxInit(){const VS=`#version 300 es
layout(location=0)in vec2 aQ;layout(location=1)in vec4 aP;layout(location=2)in vec4 aC;layout(location=3)in vec2 aS;uniform mat4 uVP;uniform vec3 uR,uU;out vec2 vQ;out vec4 vC;out float vF;out vec3 vA,vB;
void main(){vC=aC;vF=aS.y;float fl=aS.x<0.?-1.:1.,a=abs(aS.x)-1.,c=cos(a),s=sin(a);vQ=vec2(aQ.x*fl*.5+.5,.5-aQ.y*.5);vec2 q=vec2(c*aQ.x-s*aQ.y,s*aQ.x+c*aQ.y);vA=(uR*c+uU*s)*fl;vB=uU*c-uR*s;gl_Position=uVP*vec4(aP.xyz+(uR*q.x+uU*q.y)*aP.w,1.);}`;
 // vF = place on the strip, 0..35: two neighbouring frames are blended, so the motion stays smooth
 const FS=`#version 300 es
precision highp float;in vec2 vQ;in vec4 vC;in float vF;in vec3 vA,vB;uniform float uM,uLit;uniform vec3 uL,uF;uniform sampler2D uS,uN;out vec4 o;
vec4 fr(sampler2D S,float i){return texture(S,(vec2(mod(i,6.),floor(i/6.))+clamp(vQ,.008,.992))/6.);}
void main(){float i=floor(vF);vec4 t=mix(fr(uS,i),fr(uS,min(i+1.,35.)),vF-i);if(uM<.5){o=vec4(t.rgb*vC.rgb,t.a*vC.a);
 if(uLit>.5){vec2 q=mix(fr(uN,i),fr(uN,min(i+1.,35.)),vF-i).xy*3.4-1.7;vec3 n=normalize(vA*q.x+vB*q.y+uF*sqrt(max(.05,1.-dot(q,q))));o.rgb*=.35+1.1*(dot(n,normalize(uL))*.5+.5);}} // v3.04: a bright side and a shade side
 else o=vec4(t.rgb*t.a*vC.rgb*vC.a,1.);}`;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 for(const n of['uVP','uR','uU','uM','uS','uN','uL','uF','uLit'])WFX.u[n]=gl.getUniformLocation(p,n);WFX.P=p;WFX.vao=gl.createVertexArray();gl.bindVertexArray(WFX.vao);
 const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 WFX.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,WFX.buf);for(const[l,n,o]of[[1,4,0],[2,4,16],[3,2,32]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,40,o);gl.vertexAttribDivisor(l,1)}gl.bindVertexArray(null);
 for(const n of['fire','smoke','smoke_n'])txWait(txRetry(()=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,n==='smoke_n'?gl.NONE:gl.BROWSER_DEFAULT_WEBGL);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.BROWSER_DEFAULT_WEBGL);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0);ok(t)};i.onerror=()=>no(new Error('missing picture fx_'+n));i.src='tx/fx_'+n+(n==='smoke_n'?'.jpg':'.webp')}),n).then(t=>{if(t)WFX.tex[n]=t}))}
function wfxDraw(){const A=WFX.a;if(!A.length||!WFX.P)return;const e=eye(),cam=[VP[0],VP[4],VP[8]],up=[VP[1],VP[5],VP[9]],nr=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},R=nr(cam),U=nr(up);
 gl.useProgram(WFX.P);gl.uniformMatrix4fv(WFX.u.uVP,false,VP);gl.uniform3fv(WFX.u.uR,R);gl.uniform3fv(WFX.u.uU,U);gl.uniform1i(WFX.u.uS,9);const nt=WFX.tex.smoke_n,K=skyState(time);gl.activeTexture(gl.TEXTURE8);const o8=gl.getParameter(gl.TEXTURE_BINDING_2D);if(nt)gl.bindTexture(gl.TEXTURE_2D,nt);gl.uniform1i(WFX.u.uN,8);gl.uniform1f(WFX.u.uLit,nt?1:0);gl.uniform3f(WFX.u.uL,K.L[0],Math.max(.05,K.L[1]),K.L[2]);gl.uniform3fv(WFX.u.uF,[R[1]*U[2]-R[2]*U[1],R[2]*U[0]-R[0]*U[2],R[0]*U[1]-R[1]*U[0]]);gl.activeTexture(gl.TEXTURE9);gl.bindVertexArray(WFX.vao);gl.bindBuffer(gl.ARRAY_BUFFER,WFX.buf);
 const day=.2+.8*(EF.day??1),pass=k=>{const tx=WFX.tex[k?'fire':'smoke'];if(!tx)return;let n=0,a=WFX.arr;const ps=A.filter(p=>p.k===k);if(!k)ps.sort((p,q)=>((q.x-e[0])**2+(q.z-e[2])**2)-((p.x-e[0])**2+(p.z-e[2])**2));
  if(ps.length*10>a.length)a=WFX.arr=new Float32Array(ps.length*20);
  for(const p of ps){const l=p.t/p.t0,v=1-l,o=n++*10;a[o]=p.x;a[o+1]=p.y+gY(p.x,p.z);a[o+2]=p.z;a[o+3]=p.s0+(p.s1-p.s0)*(k?v:Math.sqrt(v));
   // smoke starts lit orange by the fire under it (dark smoke only), then takes the daylight; fire keeps its own colours, or is tinted by c (c[3]: how far along the strip it starts)
   if(!k){const u=p.c[0]<.2?Math.max(0,(l-.72)/.28):0;a[o+4]=p.c[0]*day+.42*u;a[o+5]=p.c[1]*day+.17*u;a[o+6]=p.c[2]*day+.04*u;a[o+7]=Math.min(1,v*7)*Math.min(1,l*2.2)*.92}else{const f=p.c;a[o+4]=f?f[0]:1;a[o+5]=f?f[1]:1;a[o+6]=f?f[2]:1;a[o+7]=.8*Math.min(1,v*9)*Math.min(1,l*5)}
   a[o+8]=(p.sd%1<.5?-1:1)*(1+(k?(p.sd-20)*.012:p.sd*.157));a[o+9]=k?30*((p.c&&p.c[3]||0)*l+v):v*35} // the flame has burnt out by frame 30
  if(!n)return;gl.bindTexture(gl.TEXTURE_2D,tx);gl.bufferData(gl.ARRAY_BUFFER,a.subarray(0,n*10),gl.DYNAMIC_DRAW);gl.uniform1f(WFX.u.uM,k);gl.drawArraysInstanced(gl.TRIANGLES,0,6,n)};
 gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);pass(0);gl.blendFunc(gl.ONE,gl.ONE);pass(1);
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,o8);gl.activeTexture(gl.TEXTURE0);gl.useProgram(prog)}
let wfxLast=0;const wrNear=(x,z,r)=>(x-P.x)**2+(z-P.z)**2<r*r;
const _wfxFlush=flush;flush=function(L,tr,scr=false){_wfxFlush(L,tr,scr);if(L!==''||!tr||scr)return;const now=performance.now(),rdt=wfxLast?Math.min(.1,(now-wfxLast)/1000):0;wfxLast=now;
 if(!paused&&grid){wfxLive(rdt);wfxStep(rdt)}wfxDraw()};
// vertex layout for one packed mesh (16 bytes a corner, starting at byte off of buffer vb) plus the shared instance data
function txVao(vb,off){const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);
 for(const[l,c,t,nr,o]of[[0,3,gl.SHORT,false,0],[1,1,gl.UNSIGNED_BYTE,false,6],[2,3,gl.BYTE,true,8],[3,2,gl.UNSIGNED_SHORT,true,12]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,nr,16,off+o)}
 gl.bindBuffer(gl.ARRAY_BUFFER,TXR.ib);for(let j=0;j<5;j++){gl.enableVertexAttribArray(4+j);gl.vertexAttribPointer(4+j,4,gl.FLOAT,false,80,j*16);gl.vertexAttribDivisor(4+j,1)}gl.bindVertexArray(null);return a}
// damaged meshes (59-wreck-data.js) get their own vertex buffer; same corner layout and instance data as the intact ones
function txwInit(){if(typeof TXWB64==='undefined'||!TXR.P)return;const raw=atob(TXWB64),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,u8,gl.STATIC_DRAW);
 for(const k in TXW)for(const v in TXW[k]){const[off,n]=TXW[k][v];if(!n)continue;TXR.vao[k+v]=[txVao(vb,off),n]}}
try{if(gl){wfxInit();txLateJs('js/59-wreck-data.js',txwInit)}}catch(e){console.error('wreck fire off:',e);WFX.P=null}
