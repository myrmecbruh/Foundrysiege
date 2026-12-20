// ---------- alien flora (GPU-instanced clusters) ----------
// Six kinds of alien ground cover grow in mixed clusters with bare soil between them. Each kind is one small mesh
// drawn with drawArraysInstanced (one draw call per kind); wind, the player's push and glow run in the vertex/fragment
// shader. Instances are placed once per map from cluster centres and kept only where grassMaskData() allows growth
// (no buildings, wrecks, fabricator surroundings) and off mineral/rock footprints (grassFootData()). Every few metres the
// player moves, the instances within draw distance are copied into each kind's draw buffer.
// Kinds (mode in the shader): 0 glass needles (tilt away), 1 tube worms (retract), 2 copper coils (bounce),
// 0 ribbon fronds (tilt away, toned down), 3 lantern pods (glow up near you), 4 ash coral (shiver, grey near you).
const FLORA=[
 {k:'needle',den:22,r0:[.5,1],root:[.15,.2,.25],tip:[.75,.95,1],glow:[.5,.9,1],ga:.35,wind:.15,mode:0,spec:1,soil:[38,40,48]},
 {k:'tube',den:5,r0:[.6,1.3],root:[.35,.18,.2],tip:[.9,.75,.6],glow:[1,.55,.25],ga:1.1,wind:.05,mode:1,spec:.3,soil:[52,34,34]},
 {k:'coil',den:9,r0:[1,1.8],root:[.45,.25,.12],tip:[.45,.95,.75],glow:[0,0,0],ga:0,wind:.25,mode:2,spec:.9,soil:[44,36,28]},
 {k:'ribbon',den:12,r0:[.45,.8],root:[.14,.1,.18],tip:[.6,.5,.72],glow:[.9,.85,.7],ga:.08,wind:.3,mode:0,spec:.4,soil:[30,26,38]},
 {k:'bulb',den:6,r0:[.6,1.2],root:[.2,.25,.15],tip:[.85,.95,.55],glow:[.85,1,.4],ga:1.4,wind:.35,mode:3,spec:.2,soil:[30,38,28]},
 {k:'coral',den:2,r0:[.6,1.3],root:[.3,.27,.25],tip:[.92,.88,.82],glow:[1,.4,.15],ga:.6,wind:.04,mode:4,spec:.15,soil:[50,47,44]}];
let grassP=null,grassU={},grassDirty=true,floraAll=null,floraCl=null,floraKey='',floraAt=[1e9,1e9],floraN=0;
// ---- meshes: Float32 [x,y,z, nx,ny,nz, h] per vertex, h = 0 root .. 1 tip (>1 = glowing part) ----
function floraGeo(kind){const T=[];
 const tube=(pts,rad,sides)=>{const ring=[];for(let k=0;k<pts.length;k++){const p=pts[k],q=pts[Math.min(k+1,pts.length-1)],o=pts[Math.max(k-1,0)];
   let t=[q[0]-o[0],q[1]-o[1],q[2]-o[2]];const l=Math.hypot(...t)||1;t=t.map(v=>v/l);const a=Math.abs(t[1])<.9?[0,1,0]:[1,0,0];
   let u=[t[1]*a[2]-t[2]*a[1],t[2]*a[0]-t[0]*a[2],t[0]*a[1]-t[1]*a[0]];const ul=Math.hypot(...u);u=u.map(v=>v/ul);
   const w=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]],r=rad(p[3]),rr=[];
   for(let s=0;s<sides;s++){const an=s/sides*2*PI,c=Math.cos(an),si=Math.sin(an),n=[u[0]*c+w[0]*si,u[1]*c+w[1]*si,u[2]*c+w[2]*si];rr.push([[p[0]+n[0]*r,p[1]+n[1]*r,p[2]+n[2]*r],n,p[3]])}ring.push(rr)}
  for(let k=0;k<ring.length-1;k++)for(let s=0;s<sides;s++){const a=ring[k][s],b=ring[k][(s+1)%sides],c=ring[k+1][s],d=ring[k+1][(s+1)%sides];T.push(a,b,d,a,d,c)}};
 if(kind==='needle'){const pts=[];for(let i=0;i<=3;i++)pts.push([0,i/3*.35,0,i/3]);tube(pts,h=>.012*(1-h)+.001,4)}
 if(kind==='tube'){const pts=[];for(let i=0;i<=6;i++){const h=i/6;pts.push([.02*Math.sin(h*3),h*.3,0,h])}tube(pts,h=>.03+.01*Math.sin(h*9)+(h>.9?.015:0),7);
  const x0=.02*Math.sin(3);for(let s=0;s<7;s++){const a=s/7*2*PI,b=(s+1)/7*2*PI,r=.045,y=.3;T.push([[x0,y+.005,0],[0,1,0],1.2],[[x0+Math.cos(a)*r,y,Math.sin(a)*r],[0,1,0],1.2],[[x0+Math.cos(b)*r,y,Math.sin(b)*r],[0,1,0],1.2])}}
 if(kind==='coil'){const pts=[],N=24;for(let i=0;i<=N;i++){const h=i/N,a=h*2*PI*2.5,r=.035*(1-h*.5);pts.push([Math.cos(a)*r,h*.18,Math.sin(a)*r,h])}tube(pts,()=>.007,4)}
 if(kind==='ribbon'){const N=8,row=h=>{const tw=h*2.2,w=.03*(1-h*.7),c=Math.cos(tw),s=Math.sin(tw);return[[-c*w,h*.45,-s*w],[c*w,h*.45,s*w],[-s,0,c]]};
  for(let i=0;i<N;i++){const h0=i/N,h1=(i+1)/N,a=row(h0),b=row(h1);T.push([a[0],a[2],h0],[a[1],a[2],h0],[b[1],b[2],h1],[a[0],a[2],h0],[b[1],b[2],h1],[b[0],b[2],h1])}}
 if(kind==='bulb'){const pts=[];for(let i=0;i<=5;i++){const h=i/5;pts.push([.03*h*h,h*.3,0,h*.85])}tube(pts,()=>.005,4);
  const cx=.03,cy=.32,R=.035,la=6,lo=8,P_=(a,b)=>{const th=a/la*PI,ph=b/lo*2*PI,n=[Math.sin(th)*Math.cos(ph),Math.cos(th)*1.3,Math.sin(th)*Math.sin(ph)],nl=Math.hypot(...n);return[[cx+n[0]*R,cy+n[1]*R,n[2]*R],n.map(v=>v/nl),1.2]};
  for(let i=0;i<la;i++)for(let j=0;j<lo;j++){const a=P_(i,j),b=P_(i,j+1),c=P_(i+1,j),d=P_(i+1,j+1);T.push(a,c,d,a,d,b)}}
 if(kind==='coral'){const br=(x,y,z,dx,dy,dz,len,h0,dep)=>{const pts=[];for(let i=0;i<=3;i++){const t=i/3;pts.push([x+dx*len*t,y+dy*len*t,z+dz*len*t,h0+(1-h0)*t*(dep?.5:.6)])}
   tube(pts,h=>.018*(1-h*.7),5);if(dep<2)for(let k=0;k<2;k++){const a=k*3.1+dep+x*40,nx=dx*.5+Math.cos(a)*.6,nz=dz*.5+Math.sin(a)*.6,ny=.75,l=Math.hypot(nx,ny,nz);
    br(x+dx*len,y+dy*len,z+dz*len,nx/l,ny/l,nz/l,len*.65,h0+(1-h0)*.55,dep+1)}};br(0,0,0,0,1,0,.14,0,0)}
 const o=new Float32Array(T.length*7);T.forEach((v,i)=>o.set([...v[0],...v[1],v[2]],i*7));return o}
// ---- cluster centres: fixed per map + density; each cluster is mostly one kind ----
function floraClusters(){const key=mapSeed+':'+VIS.clut+':'+GRS.clusters+':'+GRS.csize;if(floraCl&&floraKey===key)return floraCl;floraKey=key;
 let sd=(Math.abs(mapSeed|0)%2147483646)+1;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const area=W*S*H*S/10000,n=Math.round(area*GRS.clusters*Math.min(VIS.clut,3)),cl=[];
 for(let k=0;k<n;k++){const x=r()*W*S,z=r()*H*S,ty=Math.floor(r()*FLORA.length),rad=GRS.csize*(.45+r()*.9);cl.push({x,z,ty,rad})}
 floraAll=null;return floraCl=cl}
// soil stain under each cluster: soft radial gradient on the ground canvas (renderGround, 06-ground2d.js)
function floraStain(g){const ga=hx(GRS.colA),gb=hx(GRS.colB);for(const c of floraClusters()){const so=FLORA[c.ty].soil,m=(c.x*7.3+c.z)%1,col=[0,1,2].map(k=>Math.round(so[k]*.5+(ga[k]*(1-m)+gb[k]*m)*255*.5)),
  px=c.x/S*TS,py=c.z/S*TS,R=c.rad*1.5/S*TS,gr=g.createRadialGradient(px,py,0,px,py,R);gr.addColorStop(0,`rgba(${col},.8)`);gr.addColorStop(.6,`rgba(${col},.45)`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(px-R,py-R,2*R,2*R)}}
function floraBuild(){const cl=floraClusters(),M=grassMaskData(),F=grassFootData(),fw=W*GF,per=FLORA.map(()=>[]);
 // each plant gets its own random stream (map seed, cluster, plant), so a plant skipped near a crystal or building doesn't shift every plant after it
 let sd=1;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,sz=GRS.size,s0=Math.abs(mapSeed|0);
 for(let ci=0;ci<cl.length;ci++){const c=cl[ci],n=Math.round(FLORA[c.ty].den*PI*c.rad*c.rad*GRS.dens/100);
  for(let j=0;j<n;j++){sd=(Math.imul(s0^Math.imul(ci+1,0x9E3779B1)^Math.imul(j+1,0x85EBCA77),0x27D4EB2F)>>>0)%2147483646+1;r();let t2=c.ty;if(r()<.18){t2=Math.floor(r()*FLORA.length);if(r()<.6)continue}const f=FLORA[t2];
   const g=Math.sqrt(-2*Math.log(r()+1e-6))*c.rad*.55,b=r()*2*PI,x=c.x+Math.cos(b)*g,z=c.z+Math.sin(b)*g,tx=Math.floor(x/S),tz=Math.floor(z/S);
   if(tx<0||tz<0||tx>=W||tz>=H||!M[tz*W+tx])continue;const u=Math.floor(x/S*GF),v=Math.floor(z/S*GF);if(F[v*fw+u]>8)continue;
   const edge=Math.exp(-g*g/(c.rad*c.rad));per[t2].push(x,z,r(),(f.r0[0]+(f.r0[1]-f.r0[0])*r())*(.55+.45*edge)*sz)}}
 floraAll=per.map(a=>new Float32Array(a));floraAt=[1e9,1e9]}
function initGrass(){const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aH;layout(location=3)in vec4 iO;
uniform mat4 uVP;uniform float uT,uWind,uMode,uDist,uGust;uniform vec2 uWDir;uniform vec3 uWk,uCam;out vec3 vN,vW;out float vH,vR,vNear;
void main(){float rot=iO.z*6.2832,sc=iO.w;vec3 base=vec3(iO.x,0.,iO.y);float dc=length(base.xz-uCam.xz);sc*=smoothstep(uDist,uDist*.8,dc);
 mat2 R=mat2(cos(rot),-sin(rot),sin(rot),cos(rot));vec3 p=aP*sc;p.xz=R*p.xz;vec3 n=aN;n.xz=R*n.xz;
 float h=clamp(aH,0.,1.),dw=length(base.xz-uWk.xz),near=1.-smoothstep(.3,2.2,dw);vNear=near;
 float g=sin(uT*1.3*max(uGust,.2)/3.+dot(base.xz,vec2(.45,.3)))*.5+.5;g=g*.7+.3*sin(uT*3.7+base.x*1.5);
 vec2 bend=uWDir*g*uWind*h*h;vec2 away=normalize(base.xz-uWk.xz+1e-4);
 if(uMode==2.)p.y*=1.+.25*sin(uT*6.+iO.z*40.)*near+.05*sin(uT*2.+base.x*2.);
 if(uMode==0.)bend+=away*near*h*h*.9*min(p.y,.6)*1.6;
 if(uMode==3.)bend+=away*near*h*h*.35;
 if(uMode==1.)p*=mix(1.,.08,near);
 if(uMode==4.)bend+=vec2(sin(uT*40.+iO.z*90.),cos(uT*37.))*.01*near*h;
 p.xz+=bend*p.y*3./max(sc,.3);p.y*=1.-.15*dot(bend,bend);
 vec3 w=base+p;vW=w;vN=n;vH=aH;vR=iO.z;gl_Position=uVP*vec4(w,1.);}`;
 const FS=`#version 300 es
precision highp float;in vec3 vN,vW;in float vH,vR,vNear;out vec4 o;
uniform vec3 uRoot,uTip,uGlow,uL,uLC,uAmb,uFog,uCam;uniform float uGA,uSpec,uMode,uT,uNight,uFD,uBright;
void main(){vec3 n=normalize(vN),V=normalize(uCam-vW);if(dot(n,V)<0.)n=-n;
 float h=clamp(vH,0.,1.);vec3 col=mix(uRoot,uTip,smoothstep(0.,1.,h))*(.85+.3*fract(vR*13.7));
 if(uMode==4.)col=mix(col,col*.55,vNear);
 float dif=max(dot(n,uL),0.)*.8+.2;vec3 Hh=normalize(uL+V);float sp=pow(max(dot(n,Hh),0.),40.)*uSpec,rim=pow(1.-max(dot(n,V),0.),3.)*uSpec*.6;
 vec3 c=(col*(uAmb*.7+uLC*(.2+.5*dif))+uLC*sp*.35+rim*uTip*.2)*uBright; /* dim like the old grass so bloom doesn't wash it out */
 float gl=uGA*smoothstep(.7,1.2,vH);
 if(uMode==3.)gl*=(.55+.45*sin(uT*2.+vR*30.))*(1.+2.*vNear);
 if(uMode==1.)gl*=1.+vNear;
 if(uMode==0.)gl*=.4+.6*uNight;
 c+=uGlow*gl*(.06+.94*uNight*uNight);
 float fo=1.-exp(-pow(uFD*length(uCam-vW),2.));o=vec4(mix(c,uFog,clamp(fo,0.,1.)),1.);}`;
 const sh=(ty,s)=>{const x=gl.createShader(ty);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
 grassP=gl.createProgram();gl.attachShader(grassP,sh(gl.VERTEX_SHADER,VS));gl.attachShader(grassP,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(grassP);
 const nU=gl.getProgramParameter(grassP,gl.ACTIVE_UNIFORMS);for(let i=0;i<nU;i++){const a=gl.getActiveUniform(grassP,i);grassU[a.name]=gl.getUniformLocation(grassP,a.name)}
 for(const f of FLORA){const geo=floraGeo(f.k);f.n=geo.length/7;f.vao=gl.createVertexArray();gl.bindVertexArray(f.vao);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,geo,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,28,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,1,gl.FLOAT,false,28,24);
  f.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,f.ib);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(3,1);f.inst=0}
 gl.bindVertexArray(null)}
function grassMaskData(){const M=new Uint8Array(W*H),near=new Set();for(const n of nests)for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)near.add((n.y+j)*W+n.x+i);
 for(let i=0;i<W*H;i++){const x=i%W,y=i/W|0;if(grid[i]||wrecks.has(i)||near.has(i))continue;M[i]=Math.round(255*Math.min(1,.3+vnoise(x+300,y+77,7)*.9))}return M}
// footprint: 4 texels per tile, set where a mineral crystal stands (same placement as render), so grass stops right at the crystals
const GF=8,GE=.7;function grassFootData(){const F=new Uint8Array(W*GF*H*GF),fw=W*GF,disc=(cx,cz,R)=>{for(let v=Math.floor((cz-R-GE)/S*GF);v<=Math.ceil((cz+R+GE)/S*GF);v++)for(let u=Math.floor((cx-R-GE)/S*GF);u<=Math.ceil((cx+R+GE)/S*GF);u++){if(u<0||v<0||u>=fw||v>=H*GF)continue;const d=Math.hypot((u+.5)*S/GF-cx,(v+.5)*S/GF-cz),q=Math.round(255*Math.min(1,Math.max(0,(R+GE-d)/GE)));if(q>F[v*fw+u])F[v*fw+u]=q}};
 for(const r of rocksL){const M_=MESH['rock'+r[5]];disc(r[0],r[1],(M_&&M_.fr||.45)*r[2]*.95)}
 for(const n of nodes){const i=n[1]*W+n[0],o=ore[i];if(!o)continue;const x=(n[0]+.5)*S,z=(n[1]+.5)*S;
  for(let j=0;j<3;j++){const sc=(j?1.7:3.4)*(.85+hash(i*37+j)*.3),a=j/3*6.28+hash(i+j)*2,rr=j?1.6+hash(i*41+j)*.6:0,M_=MESH['m_'+o.t+((i+j)%3)],R=(M_&&M_.fr||.45)*sc,cx=x+Math.cos(a)*rr,cz=z+Math.sin(a)*rr;
   disc(cx,cz,R)}}return F}
// copy instances near the player into each kind's draw buffer (only when the player has moved a few metres)
function floraCull(){const R=GRS.dist+4,px=P.x,pz=P.z;floraAt=[px,pz];floraN=0;
 FLORA.forEach((f,k)=>{const A=floraAll[k],o=new Float32Array(A.length);let m=0;for(let i=0;i<A.length;i+=4){const dx=A[i]-px,dz=A[i+1]-pz;if(dx*dx+dz*dz<R*R){o[m]=A[i];o[m+1]=A[i+1];o[m+2]=A[i+2];o[m+3]=A[i+3];m+=4}}
  f.inst=m/4;floraN+=f.inst;gl.bindBuffer(gl.ARRAY_BUFFER,f.ib);gl.bufferData(gl.ARRAY_BUFFER,o.subarray(0,m),gl.DYNAMIC_DRAW)})}
function grassMask(){floraBuild();grassDirty=false}
let grassSig=-1,grassSigT=0;
function drawGrass(SKY,fog,fd,T){if(!VIS.clut)return;if(!grassP)initGrass();
 if(--grassSigT<=0){grassSigT=15;let sg=nests.length*7919+wrecks.size*31+nodes.filter(n=>ore[n[1]*W+n[0]]).length*104729;for(let i=0;i<W*H;i++)if(grid[i])sg=(sg+i*(grid[i].t.length+1))%1000000007;if(sg!==grassSig){grassSig=sg;grassDirty=true}}
 floraClusters();if(grassDirty||!floraAll)grassMask();
 if(Math.hypot(P.x-floraAt[0],P.z-floraAt[1])>3)floraCull();
 gl.useProgram(grassP);const u=grassU;gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform1f(u.uT,T);gl.uniform1f(u.uDist,GRS.dist);gl.uniform1f(u.uGust,GRS.gust);
 {const a=GRS.wdir*PI/180;gl.uniform2f(u.uWDir,Math.cos(a),Math.sin(a))}const e=eye();gl.uniform3fv(u.uCam,e);gl.uniform3f(u.uWk,P.x,0,P.z);
 gl.uniform3fv(u.uFog,fog);gl.uniform3fv(u.uLC,SKY.LC);const L=SKY.L,ll=Math.hypot(L[0],Math.max(.05,L[1]),L[2]);gl.uniform3f(u.uL,L[0]/ll,Math.max(.05,L[1])/ll,L[2]/ll);
 const amb=.25+.5*SKY.day;gl.uniform3f(u.uAmb,amb*.8,amb*.85,amb);gl.uniform1f(u.uNight,1-SKY.day);gl.uniform1f(u.uFD,fd);gl.uniform1f(u.uBright,GRS.bright/100);
 const ws=GRS.sway/.22;gl.disable(gl.CULL_FACE);
 for(const f of FLORA){if(!f.inst)continue;gl.uniform1f(u.uWind,f.wind*ws);gl.uniform1f(u.uMode,f.mode);gl.uniform3fv(u.uRoot,f.root);gl.uniform3fv(u.uTip,f.tip);gl.uniform3fv(u.uGlow,f.glow);
  gl.uniform1f(u.uGA,f.ga*GRS.glow/100);gl.uniform1f(u.uSpec,f.spec);gl.bindVertexArray(f.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,f.n,f.inst)}
 gl.bindVertexArray(null);gl.useProgram(prog)}

// ---------- Grass tab (debug panel): absolute-unit settings, saved in localStorage 'fs-grass' ----------
// defaults = alien flora in mixed clusters (v1.20). colA/colB tint the soil under clusters (06-ground2d.js).
const GRSDEF={look:'alien',size:2,dens:70,clusters:250,csize:2.5,dist:45,bright:100,glow:100,sway:.06,gust:0,wdir:37,hour:12,daylen:480,freeze:0,colA:'#3a3442',colB:'#2c3a30'};
let GRS=Object.assign({},GRSDEF);try{const sv=JSON.parse(localStorage.getItem('fs-grass')||'{}');if(sv.look===GRSDEF.look)Object.assign(GRS,sv)}catch(e){} // settings saved before the alien flora are replaced once
const GRSL=[['Alien flora'],['size','Plant size','x',.5,6,.05],['dens','Plants per cluster','%',10,300,5],['clusters','Clusters per hectare','',5,250,1],['csize','Cluster size','m',.5,8,.1],['dist','Draw distance','m',10,120,1],['bright','Brightness','%',30,200,1],['glow','Glow','%',0,300,5],
 ['Wind'],['sway','Sway in gusts','',0,1.5,.01],['gust','Gust speed','m/s',0,30,.1],['wdir','Wind direction','deg',0,359,1],
 ['Sky'],['hour','Time of day','h',0,24,.1],['daylen','Length of a full day','s',30,1800,10]];
function grsSave(){try{localStorage.setItem('fs-grass',JSON.stringify(GRS))}catch(e){}}
function grsHour(){if(todFrozen!==null)return((((todFrozen)%1)+1)%1*24+6)%24;return((((tod0+time/GRS.daylen+.03*Math.sin(time/97))%1)+1)%1*24+6)%24} // clock hour the sky shows now
function grsSetHour(h){if(todFrozen!==null){todFrozen=(h-6)/24;return}tod0=(h-6)/24-time/GRS.daylen-.03*Math.sin(time/97)}
function grassUI(){const el=$('tabG');if(!el)return;GRS.hour=grsHour();
 el.innerHTML=GRSL.map(r=>r.length===1?`<div class="lbl">${r[0]}</div>`:`<label>${r[1]}<span id="gv_${r[0]}">${(+GRS[r[0]]).toFixed(r[5]<1?2:r[5]<1.5&&r[5]!==1?1:0)} ${r[2]}</span><input type="range" min="${r[3]}" max="${r[4]}" step="${r[5]}" value="${GRS[r[0]]}" data-g="${r[0]}"></label>`).join('')
  +`<div class="lbl">Colours</div><label class="ck">Soil stain A<input type="color" data-g="colA" value="${GRS.colA}"></label><label class="ck">Soil stain B<input type="color" data-g="colB" value="${GRS.colB}"></label><label class="ck">Freeze time of day<input type="checkbox" data-g="freeze" ${GRS.freeze?'checked':''}></label><div class="row"><button id="grReset">Reset flora &amp; sky</button></div><div class="row"><button id="grCopy">Copy settings</button></div>`;
 $('grCopy').onclick=()=>{const t=JSON.stringify(GRS);try{navigator.clipboard.writeText(t).then(()=>toast('Flora settings copied'),()=>toast(t))}catch(e){toast(t)}};
 $('grReset').onclick=()=>{const h=GRS.hour;GRS=Object.assign({},GRSDEF);GRS.hour=h;grsSave();grassUI()}}
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.g;if(!k)return;if(k==='freeze'){GRS.freeze=e.target.checked?1:0}else if(e.target.type==='color'){GRS[k]=e.target.value;groundDirty=true}else{const r=GRSL.find(r=>r[0]===k),v=+e.target.value;
 if(k==='daylen'){const h=grsHour();GRS.daylen=v;grsSetHour(h)}else GRS[k]=v;if(k==='hour')grsSetHour(v);if(['size','dens','clusters','csize'].includes(k)){grassDirty=true;groundDirty=true}if(k==='dist')floraAt=[1e9,1e9];const sp=$('gv_'+k);if(sp)sp.textContent=v.toFixed(r[5]<1?2:r[5]<1.5&&r[5]!==1?1:0)+' '+r[2]}grsSave()});
setInterval(()=>{const el=$('tabG');if(!el||el.style.display==='none')return;const h=grsHour(),i=el.querySelector('[data-g=hour]'),sp=$('gv_hour');if(i&&document.activeElement!==i){i.value=h;if(sp)sp.textContent=h.toFixed(1)+' h'}},500);
