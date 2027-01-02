// ---------- attacks from afar (v3.78) [gospel, Jan 2: "Both ranged attack options. But remember ranged attacks require vision or communication with a spotter"] ----------
// Two genes (88-grow.js), found by chance and paid with Threat like every trait; prices in the traits sheet, all numbers in the rules sheet ("Sight of the Tide" to "Lightning strike pause"). Numbers and the how are Claude's [slop].
//   spit: a sac on the back throws a glob of its own metal in an arc. It lands where the target was going, so a change of direction dodges it. It stands still while it has something to throw at; strong ones reach further than a gun turret.
//   volt: two horns, and lightning between them that hits at once, but near only. It strikes on the move.
// Sight: raSees = within its sight and nothing in between (sees() in 68-stilts.js). Lightning needs its own eyes. A spitter may also throw at what another enemy sees, if that one is near enough to be heard: kill the spotter and it is blind.
//   Nobody is made a spotter: whoever happens to see, tells. Flyers see over walls, so they are good at it.
// What it shoots at: near things first, by what they are worth to the Tide (EVW, the user's ranking), and what the design has a taste for (EN[t].app).
// On the enemy: sn, vn = game time the next shot is ready. _rt = its target, _rs = 1 if it sees it itself, 2 if it was told.
// Globs in the air: RA.G, where a glob is follows from when it left, so a guest in co-op draws them from one message. Not saved.
const RA={G:[],D:[],seen:new Map,vel:new WeakMap,pts:new Map,g:10,near:5,miss:3,sulk:7};
const raZ=e=>(EN[e.t].z||1)/.78,raR=(e,k)=>k==='spit'?(esR('spit range')+esR('spit range gained')*EN[e.t].spit)*raZ(e)**.25/S:(esR('lightning strike range')+esR('lightning strike range gained')*EN[e.t].volt)*raZ(e)**.25/S;
const raSight=e=>esR('sight of the tide')/S+(EN[e.t].see||0);
// a target: o = the thing, x, y in tiles, h = metres above the ground
const raP=p=>({o:p,k:'p',x:p.x/S,y:p.z/S,h:p.y+1}),raD=d=>({o:d,k:'d',x:d.x/S,y:d.z/S,h:STH*(d.l||0)+.6}),raB=(e,b)=>{const q=rectD(e,b);return{o:b,k:'b',x:q[0],y:q[1],h:Math.min(1.2,(BH[b.t]||2)*.5),cx:b.cx,cy:b.cy}};
const raOn=T=>T.k==='p'?!(T.o.dead>0):T.k==='d'?T.o.hp>0&&!T.o.dead:!T.o.dead&&!T.o.brk;
const raNow=(e,T)=>T.k==='p'?raP(T.o):T.k==='d'?raD(T.o):raB(e,T.o);
function raSees(e,T){const d=Math.hypot(T.x-e.x,T.y-e.y);if(d>raSight(e))return false;return sees({t:'foe',cx:e.x,cy:e.y},Math.max(eH(e),.6)+.35*(EN[e.t].z||1),{nest:1,cx:T.x,cy:T.y,th:T.h})}
// who sees it: at most the four nearest to it are asked, once every half second for everybody
function raEyes(T){const c=RA.seen.get(T.o);if(c&&time-c.at<.5&&time>=c.at)return c.L;const L=[];for(const e of enemies){if(e.dead||!EN[e.t]||e.bk===1)continue;const d=Math.hypot(e.x-T.x,e.y-T.y);if(d<=raSight(e))L.push([d,e])}
 const r=L.sort((a,b)=>a[0]-b[0]).slice(0,4).map(q=>q[1]).filter(e=>raSees(e,raNow(e,T)));RA.seen.set(T.o,{at:time,L:r});return r}
// 1: sees it itself, 2: was told, 0: blind
function raKnow(e,T,own){if(raSees(e,T))return 1;if(own)return 0;const R=esR('spotters heard within')/S;return raEyes(T).some(o=>o!==e&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<=R)?2:0}
const raTaste=(a,b)=>{const has=(...k)=>b.mods&&b.mods.some(m=>k.includes(m.k)&&!m.ghost&&!m.ko);return a==='power'?evPow(b):a==='guns'?b.t==='turret'||b.t==='tesla'||has('gun','arc','flame'):a==='belts'?!!BELTY[b.t]&&!b.mods:false};
// guards shoot at what is on their land only
const raMay=(e,x,y)=>e.gd===2?Math.hypot(x-e.hx,y-e.hy)<e.hr+3:e.gd===1?coreOff(x,y)<CORE.wake+12:true;
function raPick(e,R,own){const a=EN[e.t].app,L=[],put=(T,w)=>{const d=Math.hypot(T.x-e.x,T.y-e.y);if(d<=R&&raMay(e,T.x,T.y))L.push([d/Math.sqrt(Math.max(.05,w)),T])};
 for(const p of allP())if(!(p.dead>0))put(raP(p),EVW.you*(EN[e.t].see?2:1));for(const d of CW.L)if(d.hp>0&&!d.dead)put(raD(d),EVW.drone*(a==='drones'?5:1));
 for(const b of blds){if(b.dead||b.brk||b.ghost||b.t==='wall'||Math.abs(b.cx-e.x)>R+6||Math.abs(b.cy-e.y)>R+6)continue;put(raB(e,b),evWorth(b)*(raTaste(a,b)?5:1))}
 L.sort((p,q)=>p[0]-q[0]);for(const[,T]of L.slice(0,7)){const k=raKnow(e,T,own);if(k){T.by=k;return T}}return null}
// how fast a target has been going lately, tiles a second
function raVel(o){const v=RA.vel.get(o);return v&&time-v.t<1?v:{x:0,y:0}}
function raWatch(dt){const f=(o,x,y)=>{const v=RA.vel.get(o);if(!v||time-v.t>1){RA.vel.set(o,{x:0,y:0,X:x,Y:y,t:time});return}const k=Math.min(1,dt/.25),a=(x-v.X)/dt,b=(y-v.Y)/dt;if(Math.hypot(a,b)<12){v.x+=(a-v.x)*k;v.y+=(b-v.y)*k}v.X=x;v.Y=y;v.t=time};for(const p of allP())f(p,p.x/S,p.z/S);for(const d of CW.L)f(d,d.x/S,d.z/S)}
// where its mouth and its horns are at rest: metres, x ahead, y up, z right. Worked out once for a design
function raPts(t){let p=RA.pts.get(t);if(!p){const o=GROW.limbs(evO(EN[t].g),null);RA.pts.set(t,p={m:o.mz?o.mz[0]:[0,.5,0],v:o.vt||[[.3,.5,0],[.3,.5,0]]});if(RA.pts.size>200)RA.pts.delete(RA.pts.keys().next().value)}return p}
// true place of such a point, its height above the ground there
function raAt(e,p,seen){const x=seen&&e.vx!==undefined?e.vx:e.x*S,z=seen&&e.vz!==undefined?e.vz:e.y*S,a=seen&&e.vh!==undefined?e.vh:e.hd,c=Math.cos(a),s=Math.sin(a);return[x+c*p[0]-s*p[2],(EN[e.t].fly?EH.fly:e.up||0)+p[1],z+s*p[0]+c*p[2]]}
// ---- spitting ----
function raSpit(e,T){const s=EN[e.t],o=raAt(e,raPts(e.t).m);o[1]+=gY(o[0],o[2]);const v=esR('spit speed'),D=Math.hypot(T.x*S-o[0],T.y*S-o[2]),t=Math.max(.7,D/v),w=raVel(T.o),off=D*(e._rs===2?.06:.025)*Math.sqrt(Math.random()),a=Math.random()*2*PI,x=(T.x+w.x*t)*S+Math.cos(a)*off,z=(T.y+w.y*t)*S+Math.sin(a)*off,y=T.h*(T.k==='b'?1:.4)+gY(x,z);
 const g={o,v:[(x-o[0])/t,(y-o[1])/t+RA.g*t/2,(z-o[2])/t],t0:time,z:raZ(e),e,T};raPut(g);if(typeof NT!=='undefined'&&ntH()&&ntNear().length)NT.ops.push(['tg',o.map(q=>Math.round(q*50)/50),g.v.map(q=>Math.round(q*100)/100),Math.round(g.z*100)/100])}
function raPut(g){RA.G.push(g);if(RA.G.length>160)RA.G.shift();snd('e_fizz',{at:[g.o[0],g.o[1]-gY(g.o[0],g.o[2]),g.o[2]],rate:.62/Math.sqrt(g.z),vol:.8})}
const raPos=(g,t)=>[g.o[0]+g.v[0]*t,g.o[1]+g.v[1]*t-RA.g*t*t/2,g.o[2]+g.v[2]*t];
// has it met something: the ground, rock, a machine, a floor
function raHit(p){const h=p[1]-gY(p[0],p[2]);if(h<.12)return true;const i=Math.floor(p[2]/S)*W+Math.floor(p[0]/S);if((rock.get(i)||nodeB.has(i))&&h<terrH(p[0],p[2]))return true;if(stShot(p[0],h,p[2],null))return true;const b=grid.get(i);if(!b||b.ghost)return false;
 if(b===hq)return hqSolid(p[0],h,p[2]);if(FR[b.t]){const u=h-(b.up||0);return u>=0&&u<fdim(b)[2]&&!!(m=>m&&!m.ghost)(fOcc(b).get([Math.floor(p[0]-b.x*S),Math.floor(p[2]-b.y*S),Math.floor(u)].join()))}return h<(BELTY[b.t]?.45:Math.min(2.8,BH[b.t]||2))}
// it lands: what is right there takes all of it, what is within the splash half
function raLand(g,p){const e=g.e,s=EN[e.t];if(!s)return;const D=esR('spit damage')*s.spit*g.z**1.3,R=esR('spit splash')*g.z**.3,X=p[0]/S,Y=p[2]/S,h=p[1]-gY(p[0],p[2]),src=Object.assign(Object.create(e),{x:X,y:Y,did:0}),done=new Set;let hit=0;
 for(let j=Math.floor(Y-R/S);j<=Math.floor(Y+R/S);j++)for(let i=Math.floor(X-R/S);i<=Math.floor(X+R/S);i++){const b=enB(j*W+i);if(!b||b.dead||b.ghost||done.has(b))continue;done.add(b);const d=rectD(src,b)[2]*S;if(d<R){damage(b,d<.3?D:D*.5,src);hit=1}}
 for(const d of CW.L)if(d.hp>0&&!d.dead){const q=Math.hypot(d.x-p[0],d.z-p[2],STH*(d.l||0)+.5-h);if(q<R+.5){const a=q<1?D:D*.5,w=d.hp;cwHurt(d,a);evDrone(src,d,a,w);hit=1}}
 for(const q of allP())if(!(q.dead>0)){const r=Math.hypot(q.x-p[0],q.z-p[2],Math.max(0,Math.abs(q.y+.9-h)-.9));if(r<R+.2){raMan(q,(r<.9?D:D*.5)*.6,src);hit=1}}
 e.did=(e.did||0)+src.did;e.rm=hit?0:(e.rm||0)+1;if(e.rm>=RA.miss){e.rm=0;e.ru=time+RA.sulk}} // nothing but misses: it walks on for a while
const raMan=(p,d,e)=>typeof ntAs==='function'?ntAs(p,()=>hurtPlayer(d,e)):hurtPlayer(d,e);
function raFly(){if(!RA.G.length)return;const guest=typeof NT!=='undefined'&&ntG();RA.G=RA.G.filter(g=>{const t=time-g.t0;if(t<0||t>8)return false;const a=g.at||0;g.at=t;for(let s=Math.max(a,.18);s<=t;s+=.03){const p=raPos(g,s);let hit=raHit(p);if(!hit&&!guest)for(const q of allP())if(!(q.dead>0)&&Math.hypot(q.x-p[0],q.z-p[2])<.55&&Math.abs(p[1]-gY(p[0],p[2])-q.y-.9)<1)hit=true;
   if(hit){RA.D.push({p,t0:time,z:g.z,v:g.v});if(RA.D.length>60)RA.D.shift();snd('e_fabhit',{at:[p[0],p[1]-gY(p[0],p[2]),p[2]],rate:1.5/Math.sqrt(g.z),vol:.55});if(!guest)raLand(g,p);return false}}return true})}
// ---- lightning ----
function raVolt(e,T){const s=EN[e.t],D=esR('lightning strike damage')*s.volt*raZ(e)**1.3;if(T.k==='p')raMan(T.o,D*.6,e);else if(T.k==='d'){const w=T.o.hp;cwHurt(T.o,D);evDrone(e,T.o,D,w)}else damage(T.o,D,e);
 const V=raPts(e.t).v.map(p=>raAt(e,p,1)),b=[T.x*S,T.h,T.y*S];raBolt(V,b,raZ(e));if(typeof NT!=='undefined'&&ntH()&&ntNear().length)NT.ops.push(['tv',V.map(p=>p.map(q=>Math.round(q*50)/50)),b.map(q=>Math.round(q*50)/50),Math.round(raZ(e)*100)/100])}
const RA_C=[1,.42,.92];
function raArc(a,b,w,t,al=1){zhSp('arc'+(zhR()*4|0),'ab',a,[0,0,0],w*(zhR()<.5?-1:1),RA_C,al,t,true);const q=ZH.sp[ZH.sp.length-1];q.b=b.slice();q.crk=['arc',4]}
function raBolt(V,b,z){snd('g_arc',{at:b,rate:1.35/z**.2,vol:.7});if(!zhReady())return;const a=V[0].map((v,i)=>(v+V[1][i])/2);raArc(V[0],V[1],.3*z**.5,.2);for(const o of V)raArc(o,a,.16,.14);
 const n=Math.max(2,Math.round(Math.hypot(...b.map((v,i)=>v-a[i]))/2)),J=[a];for(let k=1;k<n;k++)J.push(a.map((v,i)=>v+(b[i]-v)*k/n+zhV(.7)));J.push(b);for(let k=1;k<=n;k++){raArc(J[k-1],J[k],.5,.24);raArc(J[k-1],J[k],.26,.13)}
 zhSp('mz_arc','b',b,[0,0,0],1,RA_C,1,.2,true,.35);zhSparks(b,6,[0,1,0],3);dlFlash([a[0],a[1],a[2]],6,DL_MAG,2.2,.2);dlFlash(b,7,DL_MAG,2.8,.26)}
// ---- what it does with them ----
{const _u=updEnemy;updEnemy=function(e,dt){const s=EN[e.t];if(!s||!(s.spit||s.volt)||e.dead||e.cw||e.bk===1||e.dg>0||e.core)return _u.apply(this,arguments);
  if((e._rk=(e._rk??Math.random()*.5)-dt)<=0){e._rk=.4+Math.random()*.2;e._vt=s.volt?raPick(e,raR(e,'volt'),1):null;e._rt=s.spit&&!(time<e.ru)?raPick(e,raR(e,'spit'),0):null;e._rs=e._rt?e._rt.by:0}
  if(e._vt){if(!raOn(e._vt))e._vt=null;else if(!(time<e.vn)){const T=raNow(e,e._vt);e.vn=time+esR('lightning strike pause')*(.9+.2*Math.random());raVolt(e,T);if(e.dead)return}}
  if(e._rt){const T=raOn(e._rt)?raNow(e,e._rt):null,d=T?Math.hypot(T.x-e.x,T.y-e.y):0;if(!T)e._rt=null;
   else if(d>RA.near/S){if(e.sn===undefined)e.sn=time+.8;const a=Math.atan2(T.y-e.y,T.x-e.x),q=Math.atan2(Math.sin(a-e.hd),Math.cos(a-e.hd));e.hd+=Math.sign(q)*Math.min(Math.abs(q),dt*4);
    if(!(time<e.sn)&&Math.abs(q)<.3){e.sn=time+esR('spit pause')*(.9+.2*Math.random());raSpit(e,T)}
    if(e.hit>0)e.hit-=dt;if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)+dt;if(e.bt>=.5){e.bt-=.5;fltHurt(e,TUR.flame.burn*.5,'burn')}}if(s.fly)e.ph+=dt*10;if(e.gd===2)e.aw=0;return}} // stands and throws
  return _u.apply(this,arguments)};
 const _s=step;step=function(dt){_s(dt);if(over||!grid)return;raWatch(dt);raFly();if(RA.seen.size>400)RA.seen.clear()};
 const _n=newGame;newGame=function(){RA.G=[];RA.D=[];RA.seen.clear();return _n.apply(this,arguments)};const _a=svApply;svApply=function(){RA.G=[];RA.D=[];RA.seen.clear();return _a.apply(this,arguments)}}
// ---- looks: one mesh, shaped in the vertex shader and lit like the bodies, so glob, tail and splash are one liquid ----
// Instance: A = where it began (or landed) + age in seconds, B = its speed + size, C = kind (0 a glob with its tail, 1 a splash), a number of its own, slope of the ground under a splash
const RAD={B:[],ok:false,S:56,N:24};
function raInit(){const VS=`#version 300 es
precision highp float;layout(location=0)in vec2 aV;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;layout(location=3)in vec4 iC;
uniform mat4 uVP;out vec3 vN,vW,vP;out vec2 vH;out float vM,vE,vS,vPl;flat out vec2 vI,vD;float t,z,sd;
vec3 path(float q){return iA.xyz+iB.xyz*q-vec3(0.,${RA.g.toFixed(1)}*q*q*.5,0.);}
float a_(){return .20*z*min(1.,.3+t*7.);}
vec3 glob(float s,float h){float a=a_(),sp=max(length(iB.xyz-vec3(0.,${RA.g.toFixed(1)}*t,0.)),1.),L=2.*a+min(sp*min(t,.17),6.*a),d=L*pow(s,1.45),q=t-(d-a)/sp;vec3 T=normalize(iB.xyz-vec3(0.,${RA.g.toFixed(1)}*q,0.)),U=normalize(cross(T,vec3(.05,1.,.02))),V=cross(T,U);
 float y=(d-a)/a,hd=a*sqrt(max(0.,1.-y*y))*(1.+.10*sin(t*17.+sd)*cos(h*2.)+.05*sin(h*3.-t*11.)),f=d/L,tl=a*.58*pow(max(0.,1.-f),.75)*(.62+.38*sin(d/a*2.9-t*13.+sd))*smoothstep(.15,.5,f*L/a*.5),R=pow(pow(hd,3.)+pow(tl,3.),1./3.);
 return path(q)+(U*cos(h)+V*sin(h))*R+V*sin(d/a*1.3-t*15.)*a*.14*f;}
vec3 splash(float s,float h){float k=1.-smoothstep(1.2,2.5,t),R=z*(.16+.80*(1.-exp(-t*6.)))*(.45+.55*k),A=z*max(0.,3.1*t-5.4*t*t),c=.5+.5*sin(h*9.+sd*7.+.5*sin(h*4.+sd)),w=(s-.70)/.13;
 float e=s*(1.+.07*sin(h*5.+sd)+.05*sin(h*11.-sd*3.)),y=A*exp(-w*w)*(.30+.70*c*c)+z*.075*k*sqrt(max(0.,1.-s*s*s*s))*(1.+.35*sin(s*13.-t*15.)*exp(-t*2.6)),r=R*e+y*.34*s;vec2 p=vec2(cos(h),sin(h))*r;return iA.xyz+vec3(p.x,y-.012+dot(p,iC.zw),p.y);}
vec3 at(float s,float h){return iC.x<.5?glob(s,h):splash(s,h);}
void main(){t=iA.w;z=iB.w;sd=iC.y;float s=clamp(aV.x,.004,.996),h=aV.y,e=.004;vec3 p=at(s,h),n=cross(at(s,h+.03)-at(s,h-.03),at(min(s+e,1.),h)-at(max(s-e,0.),h));
 if(iC.x<.5)n=-n;else if(n.y<0.)n=-n;if(aV.x<.5/${RAD.S}.||aV.x>1.-.5/${RAD.S}.)p=at(aV.x<.5?0.:1.,0.);float l=length(n);vN=l>1e-12?n/l:vec3(0.,1.,0.);
 vW=p;vP=p-iA.xyz;vH=vec2(0.);vM=0.;vE=0.;vPl=0.;vD=vec2(0.);vI=vec2(0.,iC.x<.5?1.:1.-smoothstep(.2,1.6,t));
 vS=iC.x<.5?sin(h+aV.x*7.+sd+t*5.)*a_()*.8:(s-.33-.05*sin(h*5.+sd*3.))*z*.9;gl_Position=uVP*vec4(p,1.);}`;
 const sh=(t,src)=>{const x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x},p=RAD.p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FOE.FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 RAD.u={};for(const n in FOE.u)RAD.u[n]=gl.getUniformLocation(p,n);const v=[],x=[],n=RAD.N;for(let i=0;i<=RAD.S;i++)for(let j=0;j<=n;j++)v.push(i/RAD.S,j/n*PI*2);for(let i=0;i<RAD.S;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,c=a+n+1;x.push(a,a+1,c,a+1,c+1,c)}
 RAD.vao=gl.createVertexArray();gl.bindVertexArray(RAD.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(x),gl.STATIC_DRAW);RAD.n=x.length;
 RAD.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,RAD.ib);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i+1,1)}gl.bindVertexArray(null);RAD.ok=true}
if(gl&&FOE.ok)try{raInit()}catch(e){console.warn('globs off:',e.message)}
function raFlush(SKY,fog,fd){const a=RAD.B;if(!RAD.ok||!a.length)return;const u=RAD.u,L=SKY.L;gl.useProgram(RAD.p);dlSet(u);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform3fv(u.uCam,eye());gl.uniform3f(u.uL,L[0],Math.max(.05,L[1]),L[2]);gl.uniform3fv(u.uLC,SKY.LC);gl.uniform3fv(u.uHor,SKY.hor);gl.uniform3fv(u.uZen,SKY.zen);gl.uniform3fv(u.uFog,fog);gl.uniform3f(u.uGl,1,.27,.92);gl.uniform1f(u.uFD,fd);gl.uniform1f(u.uDay,SKY.day);gl.uniform1f(u.uT,time%628.3185);gl.uniform1f(u.uLandOK,landOK);gl.uniform1i(u.uLand,3);gl.uniform1f(u.uNv,.014);gl.uniform1f(u.uNv0,.014);
 const cf=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);gl.bindVertexArray(RAD.vao);gl.bindBuffer(gl.ARRAY_BUFFER,RAD.ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);gl.drawElementsInstanced(gl.TRIANGLES,RAD.n,gl.UNSIGNED_SHORT,0,a.length/12);FOE.stats.calls++;FOE.stats.tris+=RAD.n/3*a.length/12;a.length=0;gl.bindVertexArray(null);if(cf)gl.enable(gl.CULL_FACE);gl.useProgram(prog)}
{const _d=drawFoes;drawFoes=function(SKY,fog,fd){_d.apply(this,arguments);raFlush(SKY,fog,fd)}}
const raBig=z=>1.6*Math.cbrt(z),raFar=(x,z)=>Math.hypot(x-P.x,z-P.z);
function raDraw(){if(typeof NT!=='undefined'&&ntG())raFly();RAD.B.length=0;
 for(const g of RA.G){const t=time-g.t0;if(t<0||raFar(g.o[0],g.o[2])>190)continue;const p=raPos(g,t);RAD.B.push(...g.o,t,...g.v,raBig(g.z),0,g.t0*7%6,0,0);dlHold([p[0],p[1]-gY(p[0],p[2]),p[2]],4,DL_MAG,1.1)}
 RA.D=RA.D.filter(d=>{const t=time-d.t0;if(t<0||t>2.5)return false;const[x,y,z]=d.p,f=raFar(x,z),g=gY(x,z),h=y-g;if(f>150)return true;const b=raBig(d.z),q=d.t0*7%6;if(h<.6)RAD.B.push(x,g,z,t,0,0,0,b*1.15,1,q,gY(x+.5,z)-gY(x-.5,z),gY(x,z+.5)-gY(x,z-.5));
  // drops thrown off by the crown
  if(t<.9&&f<80)for(let i=0;i<7;i++){const a=i*.898+q,v=1.6+1.5*((i*37%11)/11),w=2.4+2*((i*53%7)/7);if(w*t-RA.g/2*t*t<-h)continue;RAD.B.push(x,y+.05,z,t,Math.cos(a)*v,w,Math.sin(a)*v,b*(.22+.2*((i*29%5)/5)),0,i+q,0,0)}
  if(t<.35)dlHold([x,h+.3,z],4.5,DL_MAG,2*(1-t/.35));return true});
 // a spark keeps jumping between the horns; more of them just before it strikes
 if(!zhReady()||paused)return;const now=performance.now()/1000;let n=0;for(const e of enemies){if(e.dead||!EN[e.t].volt||e.vx===undefined||n>10||Math.hypot(e.vx-P.x,e.vz-P.z)>60||!FOE.K[e.t])continue;if(now<(e._rz||0)&&e._rz-now<2)continue;n++;const hot=e.vn-time<.35&&e._vt;e._rz=now+(hot?.03:.07+zhR()*(zhR()<.3?.5:.12));const V=raPts(e.t).v.map(p=>raAt(e,p,1));raArc(V[0],V[1],hot?.26:.15,.06+zhR()*.08,hot?1:.8)}}
{const _z=zhDraw;zhDraw=function(T){_z(T);raDraw()}}
