// ---------- the flamethrower's jet: burning liquid, not gas [user, Dec 27: "make sure it's liquid fuel: coherent jet of burning liquid rather than a short puff of gas"; amounts are Claude's] ----------
// Parcels of fuel leave the muzzle 60 times a second and fall like any liquid. Parcels that left one after another are joined into one rope, so the jet bends when the lance turns
// and its tail flies on when the valve shuts. The rope leaves whole and dark, catches fire in the first metre, turns uneven, breaks up, and splashes on whatever it meets: ground, machines, enemies.
// What lands burns on in puddles for a few seconds (looks only: damage is in 97-flame.js). Flames trail behind the moving fuel and rise where it slows.
// Pictures from Blender and Photoshop (models/flame/jet): tx/fx_fuel.webp = rope whole, uneven, broken, and four gobs; tx/fx_fuelpool.webp = a puddle. Red = heat, green = wet shine, blue = thickness.
// All places here are true heights (01-plateau.js).
const FJ={v:15.5,g:9.8,J:[],fl:[],dr:[],pl:[],last:0,tex:{},P:null,vao:null,vb:null,u:{},a:new Float32Array(9*6*600),n:0,foe:[],C:[1,.5,.16]};
const fjN=(T,s)=>.5+.5*(Math.sin(T*11.3+s*5.1)*.45+Math.sin(T*17.9+s*2.3+1.7*Math.sin(T*3.1+s))*.35+Math.sin(T*29.7+s*7.7)*.2); // a flicker that never repeats, 0..1
// how far up to aim so that the jet comes down on something d metres off and h higher than the hinge
function fjPitch(d,h){let a=Math.atan2(h,d);for(let i=0;i<2;i++){const r=Math.max(.8,d-1.6*Math.cos(a)),y=h-1.6*Math.sin(a),v=FJ.v*FJ.v,q=v*v-FJ.g*(FJ.g*r*r+2*y*v);a=q>0?Math.atan((v-Math.sqrt(q))/(FJ.g*r)):.75}return a}
// called for every flamethrower drawn. M = muzzle (height above the ground at gx, gz), ax = where it points, on = the valve is open
function fjEmit(s,own,M,ax,gx,gz,on,dt,T){let j=s.jet;if(!on){if(j){j.on=false;s.jet=null}return}
 const y=M[1]+gY(gx,gz);if(!j){j=s.jet={p:[],id:0,on:true,own,s:Math.random()*99,e:1,m:null,ax:null,hit:null,sm:0};FJ.J.push(j)}
 const m0=j.m||[M[0],y,M[2]],a0=j.ax||ax;j.e+=dt*60;const n=Math.floor(j.e);j.e-=n;
 for(let i=1;i<=n;i++){const f=i/n,back=(1-f)*dt,t=T-back,w=j.s,ro=.024,q=.5+.5*f,v=FJ.v*(1+.035*Math.sin(t*23+w)+wrR(-.012,.012)),d=ax.map((c,k)=>a0[k]*(1-f)+c*f),l=Math.hypot(...d)||1;
  const V=[d[0]/l+ro*Math.sin(t*31+w)*q+wrR(-.008,.008),d[1]/l+ro*Math.sin(t*37+w*2)*.8+wrR(-.008,.008),d[2]/l+ro*Math.sin(t*29+w*3)*q+wrR(-.008,.008)].map(c=>c*v),P=[M[0],y,M[2]].map((c,k)=>m0[k]*(1-f)+c*f+V[k]*back);
  j.p.push({x:P[0],y:P[1],z:P[2],vx:V[0],vy:V[1],vz:V[2],t:back,id:j.id++,lit:wrR(.018,.075),r:wrR(.92,1.1)})}
 j.m=[M[0],y,M[2]];j.ax=ax.slice();j.T=T}
// ---- moving ----
function fjFlame(p,v,s,t,k){if(FJ.fl.length<520)FJ.fl.push({x:p[0],y:p[1],z:p[2],vx:v[0],vy:v[1],vz:v[2],s,t,t0:t,k,m:Math.random()<.5?-1:1,f:Math.random()<.45,l:wrR(-.25,.25)})}
function fjDrop(p,v,s){if(FJ.dr.length<220)FJ.dr.push({x:p[0],y:p[1],z:p[2],vx:v[0],vy:v[1],vz:v[2],s,t:2.5,c:Math.random()*4|0})}
function fjPool(x,z,y,r){let b=null,bd=1e9;for(const q of FJ.pl){const d=Math.hypot(q.x-x,q.z-z);if(d<bd&&Math.abs(q.y-y)<.5){bd=d;b=q}}if(b&&bd<.35+b.r*.55){b.r=Math.min(1.5,Math.hypot(b.r,r*.55));b.t=Math.min(6,b.t+.35+r);return}
 if(FJ.pl.length>=26){const w=FJ.pl.reduce((a,q)=>q.t<a.t?q:a);FJ.pl.splice(FJ.pl.indexOf(w),1)}FJ.pl.push({x,z,y,r,t:2.2+r*2,a:0,rot:Math.random()*6.283,e:0,s:Math.random()*99})}
// what a bit of fuel at x, y, z has run into: null, 0 = ground or a machine's top, else an enemy
function fjMeet(p,own){for(const f of FJ.foe)if(p.y<f[4]&&p.y>f[3]&&(p.x-f[0])**2+(p.z-f[1])**2<f[2])return f;const g=gY(p.x,p.z);if(p.y<g+.05){p.y=g;return 0}
 const b=grid.get(Math.floor(p.z/S)*W+Math.floor(p.x/S));if(b&&b!==own&&!b.dead&&!b.ghost&&p.y<g+(b.up||0)+(BH[b.t]||2)&&p.y>g+(b.up||0)-.1)return 0;return null}
function fjSplash(p,h,k,far){const V=Math.hypot(p.vx,p.vz)||1,gy=h?p.y:gY(p.x,p.z);
 if(!h&&p.y<=gy+.1)fjPool(p.x+wrR(-.25,.25),p.z+wrR(-.25,.25),gy,.42*k);
 for(let i=h?2:1;i>0;i--)if(Math.random()<(far?.25:.62)*k){const a=Math.random()*6.283,w=wrR(.8,3.6);fjDrop([p.x,p.y+.08,p.z],[p.vx*(h?-.06:.24)+Math.cos(a)*w,wrR(1.2,4.6),p.vz*(h?-.06:.24)+Math.sin(a)*w],wrR(.10,.24))}
 if(Math.random()<.6*k)fjFlame([p.x+wrR(-.2,.2),p.y+.05,p.z+wrR(-.2,.2)],[p.vx*.16+wrR(-1.2,1.2),wrR(1,2.6),p.vz*.16+wrR(-1.2,1.2)],wrR(.75,1.35),wrR(.45,.8),.62);
 if(Math.random()<.05*k)wfxSparks(p.x,p.y+.2-gY(p.x,p.z),p.z,3,4)}
function fjStep(dt,T){const G=FJ.g;FJ.foe=[];if(FJ.J.length||FJ.dr.length){for(const e of enemies){if(e.dead)continue;const x=e.vx??e.x*S,z=e.vz??e.y*S;if(!wrNear(x,z,170))continue;const g=gY(x,z),h=EH[e.t]||1,r=(EN[e.t].r||.3)*S+.12;FJ.foe.push([x,z,r*r,EN[e.t].fly?g+h-1.1:g-.2,EN[e.t].fly?g+h+.9:g+h*1.5+.2,e])}
   for(const n of nests)FJ.foe.push([n.cx*S,n.cy*S,(1.15*S)**2,gY(n.cx*S,n.cy*S)-.2,gY(n.cx*S,n.cy*S)+3.4,n])}
 for(const j of FJ.J){const far=j.p.length&&!wrNear(j.p[0].x,j.p[0].z,75);let hx=0,hy=0,hz=0,hn=0;
  for(const p of j.p){p.t+=dt;p.vy-=G*dt;const d=1-dt*(.05+.25*Math.min(1,p.t));p.vx*=d;p.vz*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.t>3){p.x_=1;continue}
   if(p.t>.085){const h=fjMeet(p,j.own);if(h!==null){p.x_=1;fjSplash(p,h,1,far);hx+=p.x;hy+=p.y;hz+=p.z;hn++;continue}}
   if(p.t>p.lit){const a=Math.min(1,p.t/.45),q=dt*(far?5:13)*(.45+.75*a);if(Math.random()<q)fjFlame([p.x+wrR(-.06,.06),p.y+.03,p.z+wrR(-.06,.06)],[p.vx*wrR(.55,.9),p.vy*.6+wrR(0,.8),p.vz*wrR(.55,.9)],(.2+.62*a)*wrR(.75,1.3),wrR(.24,.5),.42+.2*a);
    if(p.t>.16&&Math.random()<dt*1.7*a)fjDrop([p.x,p.y-.05,p.z],[p.vx*wrR(.55,.95)+wrR(-.7,.7),p.vy-wrR(0,1.4),p.vz*wrR(.55,.95)+wrR(-.7,.7)],wrR(.07,.17))}}
  if(hn){const k=j.hit?.35:1,q=j.hit||(j.hit=[0,0,0,0]);[hx/hn,hy/hn,hz/hn].forEach((c,i)=>q[i]+=(c-q[i])*k);q[3]=1}else if(j.hit)j.hit[3]*=Math.exp(-dt*5);
  j.p=j.p.filter(p=>!p.x_);
  // black oily smoke over the far half and where it lands
  j.sm+=dt*(far?3:9);while(j.sm>1){j.sm--;const p=j.hit&&j.hit[3]>.3&&Math.random()<.6?{x:j.hit[0],y:j.hit[1]+.3,z:j.hit[2],vx:0,vz:0}:j.p[Math.random()*j.p.length*.6|0];if(!p)break;const g=wrR(.035,.075),x=p.x+wrR(-.3,.3),z=p.z+wrR(-.3,.3);wfxAdd(0,x,p.y-gY(x,z)+wrR(.5,1),z,p.vx*.14+.3,wrR(1.5,2.6),p.vz*.14+.12,wrR(2,3.6),wrR(.4,.7),wrR(1.7,3),[g,g*.92,g*.86])}
  fjLight(j,T)}
 FJ.J=FJ.J.filter(j=>j.on||j.p.length);for(const j of FJ.J)if(j.on&&T-j.T>.3)j.on=false; // a machine that is no longer drawn
 for(const q of FJ.dr){q.t-=dt;q.vy-=G*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(Math.random()<dt*9)fjFlame([q.x,q.y,q.z],[q.vx*.4,q.vy*.4+.5,q.vz*.4],wrR(.16,.34)+q.s*.6,wrR(.2,.36),.5);if(q.vy<0&&fjMeet(q,null)!==null){const g=gY(q.x,q.z);if(q.y<=g+.1)fjPool(q.x,q.z,g,q.s*.95);q.t=0}}
 FJ.dr=FJ.dr.filter(q=>q.t>0);
 for(const f of FJ.fl){f.t-=dt;const d=Math.exp(-dt*3.2);f.vx*=d;f.vz*=d;f.vy=f.vy*d+dt*5.5;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt}FJ.fl=FJ.fl.filter(f=>f.t>0);
 for(const q of FJ.pl){q.t-=dt;q.a+=dt;const I=Math.min(1,q.t/1.6)*Math.min(1,q.a*4),far=!wrNear(q.x,q.z,60);q.e+=dt*(far?3:7)*(.35+q.r*1.5)*I;while(q.e>1){q.e--;const a=Math.random()*6.283,d=Math.sqrt(Math.random())*q.r*.8;fjFlame([q.x+Math.cos(a)*d,q.y+.02,q.z+Math.sin(a)*d],[wrR(-.1,.1),wrR(.1,.5),wrR(-.1,.1)],(.32+.62*q.r)*wrR(.7,1.25)*(.5+.5*I),wrR(.5,.95),.62)}
  if(Math.random()<dt*.5*q.r*I)wfxSmoke(q.x,.2,q.z,.1,wrR(.05,.09));if(q.t<1&&!q.sc&&q.r>.35&&zhReady()){q.sc=1;zhSp('scorch','fl',[q.x,.02,q.z],[0,0,0],q.r*1.1,[1,1,1],.8,9,false)}}
 FJ.pl=FJ.pl.filter(q=>q.t>0);
 // the three strongest puddles light what stands round them
 const o=SPT;SPT=1;FJ.pl.slice().sort((a,b)=>b.r*Math.min(1,b.t/1.5)-a.r*Math.min(1,a.t/1.5)).slice(0,3).forEach(q=>dlHold([q.x+.15*Math.sin(T*9+q.s),q.y+.55,q.z+.15*Math.cos(T*7+q.s)],5+5*q.r,FJ.C,(1-.45*(EF.day??1))*2.5*Math.min(1,q.t/1.5)*Math.min(1,q.a*3)*Math.min(1,.4+q.r)*(.62+.55*fjN(T,q.s))));SPT=o}
// the light runs with the fuel: at the lance, twice along the jet, and strongest where it lands
function fjLight(j,T){const o=SPT;SPT=1;const L=j.p,at=t=>{let b=null,d=.09;for(const p of L){const q=Math.abs(p.t-t);if(q<d){d=q;b=p}}return b};[[.07,6,1.7],[.27,9.5,3],[.5,12,3.6]].forEach(([t,r,k],i)=>{const p=at(t);if(p)dlHold([p.x,p.y+.2+.15*fjN(T,j.s+i),p.z],r,i?FJ.C:[1,.62,.3],(1-.45*(EF.day??1))*k*(.6+.6*fjN(T*1.15,j.s+i*3)))});
 const h=j.hit;if(h&&h[3]>.05)dlHold([h[0]+.3*Math.sin(T*8.3+j.s),h[1]+.9+.35*fjN(T,j.s+7),h[2]+.3*Math.cos(T*6.7+j.s)],18,FJ.C,(1-.45*(EF.day??1))*5.6*h[3]*(.55+.7*fjN(T,j.s+11)));SPT=o}
// ---- drawing ----
function fjInit(){const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;layout(location=2)in vec4 aC;uniform mat4 uVP;out vec2 vU;out vec4 vC;void main(){vU=aU;vC=aC;gl_Position=uVP*vec4(aP,1.);}`;
 // uM 0 = flames: vC = frame, strength, front, 0. 1 = rope and gobs, 2 = puddles: vC = how far it has broken up (rows), burning, alpha, -
 const FS=`#version 300 es
precision mediump float;in vec2 vU;in vec4 vC;uniform sampler2D uS;uniform float uM,uDay;uniform highp float uT;out vec4 o;
vec4 fr(float i){return texture(uS,(vec2(mod(i,6.),floor(i/6.))+clamp(vU,.008,.992))/6.);}
vec4 rw(float r){return texture(uS,vec2(vU.x,(r+clamp(vU.y,.02,.98))*.25));}
void main(){if(uM<.5){float i=floor(vC.x);vec4 t=mix(fr(i),fr(min(i+1.,35.)),vC.x-i);vec3 c=t.rgb*t.a*(1.-smoothstep(.6,.96,vU.y));float l=max(c.r,max(c.g,c.b));o=vec4(c*mix(vec3(1.,.52,.22),vec3(1.,.78,.5),smoothstep(.45,1.,l))*vC.y,l*vC.y*.62);return;} // partly solid, so many flames over one another stay orange instead of adding up to white
 vec4 t,q;if(uM>1.5){t=texture(uS,vU);q=texture(uS,(vU-.5)*.8+.5+vec2(.02*sin(uT*2.),.02*cos(uT*1.7)));}
 else{float r=floor(vC.x+.004),f=max(vC.x-r,0.);t=mix(rw(r),rw(min(r+1.,2.)),r>2.5?0.:smoothstep(0.,1.,f));q=texture(uS,vec2(vU.x*.61-uT*.8,(min(r,2.)+clamp(vU.y,.02,.98))*.25));if(q.a<.5||r>2.5)q.r=t.r;}
 float a=smoothstep(.3,.62,t.a)*vC.z;if(a<.01)discard;float h=clamp(t.r*.62+q.r*.55-.08,0.,1.),lit=vC.y;
 vec3 raw=vec3(.20,.075,.014)*(.35+uDay)*(.4+t.b)+vec3(1.,.86,.62)*max(t.g-.42,0.)*(.35+.9*uDay)+vec3(.9,.32,.05)*lit*1.2;
 vec3 hot=mix(vec3(.62,.13,.01),vec3(1.,.40,.05),smoothstep(.08,.34,h));hot=mix(hot,vec3(1.,.74,.26),smoothstep(.34,.6,h));hot=mix(hot,vec3(1.,.95,.74),smoothstep(.6,.92,h));hot+=vec3(1.,.8,.5)*max(t.g-.5,0.)*.35;
 o=vec4(mix(raw,hot,smoothstep(.25,.8,lit+(t.r-.5)*.5*step(.02,lit)))*a,a);}`;
 const sh=(ty,src)=>{const x=gl.createShader(ty);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(P));
 for(const n of['uVP','uS','uM','uDay','uT'])FJ.u[n]=gl.getUniformLocation(P,n);FJ.vao=gl.createVertexArray();gl.bindVertexArray(FJ.vao);FJ.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,FJ.vb);for(const[l,n,o]of[[0,3,0],[1,2,12],[2,4,20]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,o)}gl.bindVertexArray(null);
 for(const n of['fuel','fuelpool']){const i=new Image();i.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,n==='fuel'?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0);FJ.tex[n]=t};i.onerror=()=>console.warn('missing picture fx_'+n);i.src='tx/fx_'+n+'.webp'}
 FJ.P=P}
const fjCr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function fjV(x,y,z,u,v,a,b,c,d){let A=FJ.a;if(FJ.n+9>A.length){const q=new Float32Array(A.length*2);q.set(A);A=FJ.a=q}A[FJ.n]=x;A[FJ.n+1]=y;A[FJ.n+2]=z;A[FJ.n+3]=u;A[FJ.n+4]=v;A[FJ.n+5]=a;A[FJ.n+6]=b;A[FJ.n+7]=c;A[FJ.n+8]=d;FJ.n+=9}
// a flat piece round p: half sides A and B (metres), part of the picture u0..u1, v0..v1
function fjQuad(p,A,B,u0,u1,v0,v1,a,b,c){const V=(s,t,u,v)=>fjV(p[0]+A[0]*s+B[0]*t,p[1]+A[1]*s+B[1]*t,p[2]+A[2]*s+B[2]*t,u,v,a,b,c,0);V(-1,-1,u0,v1);V(1,-1,u1,v1);V(1,1,u1,v0);V(-1,-1,u0,v1);V(1,1,u1,v0);V(-1,1,u0,v0)}
function fjSend(m,tx){if(!FJ.n||!tx){FJ.n=0;return}gl.uniform1f(FJ.u.uM,m);gl.bindTexture(gl.TEXTURE_2D,tx);gl.bufferData(gl.ARRAY_BUFFER,FJ.a.subarray(0,FJ.n),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLES,0,FJ.n/9);FJ.n=0}
// flames: the tip of each points where the air blows it: up when it stands still, backwards while the fuel under it flies
function fjFlames(front,e){for(const f of FJ.fl){if(f.f!==front)continue;const l=1-f.t/f.t0,tip=zhN([-f.vx*.32,1.9-f.vy*.12,-f.vz*.32]),to=zhN([e[0]-f.x,e[1]-f.y,e[2]-f.z]),sd=zhN(fjCr(tip,to)),h=f.s*(.75+.5*l),w=h*.62*f.m;
  fjQuad([f.x+tip[0]*h*.62,f.y+tip[1]*h*.62,f.z+tip[2]*h*.62],sd.map(c=>c*w),tip.map(c=>c*h),0,1,0,1,4+25*l,f.k*Math.min(1,l*9)*Math.min(1,(1-l)*3.5),0)}}
// the rope of one jet, seen from e. The newest parcel is tied to the muzzle while the valve is open
function fjRope(j,e){const L=j.p,n=L.length;if(!n)return;let run=[];const out=()=>{const N=run.length;if(N>1){let P=null;for(let i=0;i<N;i++){const p=run[i],a=run[Math.max(0,i-1)],b=run[Math.min(N-1,i+1)],ax=zhN([b.x-a.x,b.y-a.y,b.z-a.z]),to=zhN([e[0]-p.x,e[1]-p.y,e[2]-p.z]),sd=zhN(fjCr(ax,to)),g=Math.min(1,p.t/.5),w=(.145+.22*g)*(p.r||1),row=Math.min(2,Math.max(0,(p.t-.08)/.24)),lit=Math.max(0,Math.min(1,(p.t-(p.lit||.05))/.07)),end=(i===0||i===N-1)&&!p.mz?0:1,q=[p.x+sd[0]*w,p.y+sd[1]*w,p.z+sd[2]*w,p.x-sd[0]*w,p.y-sd[1]*w,p.z-sd[2]*w,-p.id/60*FJ.v/2.1,row,lit,end];
    if(P){const v=(Q,k)=>fjV(Q[k*3],Q[k*3+1],Q[k*3+2],Q[6],k,Math.min(P[7],q[7]),Q[8],Q[9],0);v(P,0);v(P,1);v(q,1);v(P,0);v(q,1);v(q,0)}P=q}}run=[]};
 for(const p of L){const q=run[run.length-1];if(q&&(p.id!==q.id+1||Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)>1.3))out();run.push(p)}
 if(j.on&&j.m&&L[n-1].id===j.id-1)run.push({x:j.m[0],y:j.m[1],z:j.m[2],t:0,id:j.id-1+j.e,r:.8,mz:1});out()}
function fjDraw(T){if(!FJ.J.length&&!FJ.fl.length&&!FJ.dr.length&&!FJ.pl.length)return;if(!FJ.P)fjInit();const e=eye(),cull=gl.isEnabled(gl.CULL_FACE),fire=WFX.tex.fire,day=EF.day??1;
 gl.useProgram(FJ.P);gl.uniformMatrix4fv(FJ.u.uVP,false,VP);gl.uniform1i(FJ.u.uS,9);gl.uniform1f(FJ.u.uDay,day);gl.uniform1f(FJ.u.uT,T%1000);gl.bindVertexArray(FJ.vao);gl.bindBuffer(gl.ARRAY_BUFFER,FJ.vb);gl.enable(gl.BLEND);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.activeTexture(gl.TEXTURE9);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 // puddles lie on the slope of the ground
 for(const q of FJ.pl){const r=q.r*1.25*Math.min(1,.45+q.a*3),c=Math.cos(q.rot)*r,s=Math.sin(q.rot)*r,k=.4,dx=(gY(q.x+k,q.z)-gY(q.x-k,q.z))/(2*k),dz=(gY(q.x,q.z+k)-gY(q.x,q.z-k))/(2*k);fjQuad([q.x,q.y+.025,q.z],[c,c*dx+s*dz,s],[-s,-s*dx+c*dz,c],0,1,0,1,0,Math.min(1,q.t/1.3),Math.min(1,q.t/.5)*.95)}
 gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-3,-3);fjSend(2,FJ.tex.fuelpool);gl.disable(gl.POLYGON_OFFSET_FILL);
 fjFlames(false,e);fjSend(0,fire);
 for(const j of FJ.J)fjRope(j,e);
 for(const q of FJ.dr){const v=Math.hypot(q.vx,q.vy,q.vz)||1,ax=[q.vx/v,q.vy/v,q.vz/v],to=zhN([e[0]-q.x,e[1]-q.y,e[2]-q.z]),sd=zhN(fjCr(ax,to)),l=q.s*(1+Math.min(.8,v*.07));fjQuad([q.x,q.y,q.z],ax.map(c=>c*l),sd.map(c=>c*q.s),q.c/4+.004,q.c/4+.246,0,1,3,1,1)}
 fjSend(1,FJ.tex.fuel);fjFlames(true,e);fjSend(0,fire);
 gl.activeTexture(gl.TEXTURE0);if(cull)gl.enable(gl.CULL_FACE);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);gl.useProgram(prog)}
{const _f=flush;flush=function(L,tr,scr=false){_f(L,tr,scr);if(L!==''||!tr||scr||!grid)return;const now=performance.now(),dt=FJ.last?Math.min(.1,(now-FJ.last)/1000):0;FJ.last=now;
 try{if(!paused)for(let k=Math.max(1,Math.ceil(dt/.034)),i=0;i<k;i++)fjStep(dt/k,time);fjDraw(time)}catch(e){if(!FJ.err)console.warn('fuel jet:',FJ.err=e.message);FJ.J=[];FJ.fl=[];FJ.dr=[];FJ.pl=[]}}}
{const _n=newGame;newGame=function(){FJ.J=[];FJ.fl=[];FJ.dr=[];FJ.pl=[];return _n.apply(this,arguments)}}
