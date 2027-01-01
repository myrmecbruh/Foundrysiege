// ---------- tracks, dust and worn paths of everything that moves ----------
// [gospel] (user, Dec 28): "Add tracks and dust up for each drone, player, enemy, all moving things - as appropriate per movement method and terrain" and "high traffic kills grass/ground cover
// dynamically so we will see high traffic areas". Numbers are [slop]. Enemies' feet, trails and downwash are in 72-enemy-fx.js; what each ground does (dust colour, clods, how clear a print stays) is EF_GR there.
// Three parts: strips of track laid by wheels, treads and cloaks (TK), dust thrown up by them, and wear (WR): how much each square metre has been driven and walked on.
// Looks only: every player's browser works all of it out from where things are drawn, so nothing goes over the net. Wear is in the save, and with it in what a joining friend gets.
// A NEW MOVER: wheels or treads = a line in TK_K; anything else = call tkGlide or efStepFx, and wrGo for its wear.
//
// ---- tracks ----
// Strips are in place 3 of tx/fx_prints.webp (prints3.py): row 0 tyre, 1 tread, 2 and 3 cloth. A piece of tyre or tread grows with the wheel until the strip is used up or the wheel turns off.
// at: [right, ahead] of what leaves a track, metres, w half the strip's width (the tyre is .6 of it, the tread .67), L metres one strip covers; k how deep, life seconds, q 0..1 weight for dust and clods, wr wear per metre
const TK_K={rover:{at:[[.485,-.47],[-.485,-.47]],w:.133,L:1.058,k:.85,life:75,q:.2,wr:5},
 imp:{at:[[.225,.01],[-.225,.01]],w:.07,L:.97,k:.6,life:50,q:.08,wr:3},
 salam:{at:[[0,.66,.083,.82],[.295,-.3],[-.295,-.3]],w:.158,L:.96,k:.8,life:75,q:.24,wr:5},
 journ:{at:[[.275,-.32],[-.275,-.32]],w:.092,L:.667,k:.9,life:80,q:.26,wr:7},
 pig:{at:[[.355,-.35],[-.355,-.35]],w:.149,L:1.196,k:1,life:130,q:.5,wr:10,row:1},
 porter:{at:[[.335,-.41],[-.335,-.41]],w:.12,L:.96,k:.9,life:85,q:.3,wr:6},
 ram:{at:[[.355,-.6],[-.355,-.6]],w:.149,L:1.196,k:1.1,life:140,q:.6,wr:12,row:1},
 mule:{at:[[.275,-.645],[-.275,-.645]],w:.06,L:.48,k:.7,life:60,q:.16,wr:4},
 golem:{at:[],foot:1,wr:3}, // six feet: t3Feet (99-tier3.js) makes the prints and the dust where each comes down
 pilot:{at:[[.38,-.54],[-.38,-.54]],w:.167,L:1.33,k:.55,life:65,q:.22,wr:4},
 overseer:{at:[[.485,-.6],[-.485,-.6]],w:.083,L:.66,k:.9,life:85,q:.35,wr:6},
 tinker:{at:[],foot:1,wr:2}};
const TK={N:SMALL?4096:8192,F:12,a:null,n:0,lo:1e9,hi:-1,P:null,u:{},far:75,hq:null,last:0,bad:0};
function tkInit(){TK.a=new Float32Array(TK.N*TK.F);const VS=`#version 300 es
precision highp float;layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;layout(location=3)in vec4 iC;uniform mat4 uVP;${LIFT_GLSL}uniform float uT;uniform vec3 uCam;out vec2 vU;out float vF;flat out vec3 vR;
void main(){float c=cos(iA.z),s=sin(iA.z),a=(uT-iB.x)/iB.y;vec2 q=vec2(aQ.x*iA.w,aQ.y*iC.x);vec3 w=vec3(iA.x+c*q.x-s*q.y,.014,iA.y+s*q.x+c*q.y);w.y+=gH(w.xz);
 float r=mod(iB.z,4.);vU=vec2(mix(iC.y,iC.z,aQ.x*.5+.5)*.996+.002,(r+.5+aQ.y*.49)*.25);vU=vec2(.5)+vU*.5;vR=vec3(c,s,r);vF=a<0.||a>1.?0.:iB.w*smoothstep(1.,.4,a)*(r<1.5?1.:smoothstep(0.,.5,uT-iB.x))*smoothstep(75.,45.,distance(uCam,w));gl_Position=vF<=0.?vec4(2.,2.,2.,1.):uVP*vec4(w,1.);}`;
 const FS=`#version 300 es
precision highp float;in vec2 vU;in float vF;flat in vec3 vR;uniform sampler2D uS0;uniform vec3 uL;out vec4 o;
void main(){vec4 t=texture(uS0,vU);t.rgb/=max(t.a,.004);vec2 b=(t.rg*2.-1.)*(vR.z<1.5?2.6:3.4);b.y=-b.y;vec3 n=vec3(b.x,sqrt(max(.12,1.-dot(b,b))),b.y);n.xz=vec2(vR.x*n.x-vR.y*n.z,vR.y*n.x+vR.x*n.z);
 float k=1.6*max(uL.y,.12),l=(.55+k*max(dot(n,normalize(uL)),0.))/(.55+k*normalize(uL).y);float f=clamp(l,.2,1.8)*mix(.12,1.,t.b)*(vR.z<1.5?.84:.88);o=vec4(vec3(mix(.5,.5*f,t.a*vF)),1.);}`;
 const sh=(ty,s)=>{const x=gl.createShader(ty);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
 const mk_=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p};
 const p=mk_(VS,FS);for(const n of['uVP','uT','uCam','uL','uS0'])TK.u[n]=gl.getUniformLocation(p,n);
 const q=[];for(let i=0;i<4;i++){const a=i/2-1,b=a+.5;q.push(a,-1,b,-1,b,1,a,-1,b,1,a,1)} // four pieces long, so it follows the ground
 TK.vao=gl.createVertexArray();gl.bindVertexArray(TK.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 TK.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,TK.vb);gl.bufferData(gl.ARRAY_BUFFER,TK.a.byteLength,gl.DYNAMIC_DRAW);for(let l=0;l<3;l++){gl.enableVertexAttribArray(l+1);gl.vertexAttribPointer(l+1,4,gl.FLOAT,false,TK.F*4,l*16);gl.vertexAttribDivisor(l+1,1)}gl.bindVertexArray(null);
 // wear goes into the splat map's fourth channel, a point for each square metre
 WR.P=mk_(`#version 300 es
layout(location=0)in vec3 aP;out float vA;void main(){vA=aP.z;gl_PointSize=${(SPK/S).toFixed(1)};gl_Position=vec4(aP.xy,0.,1.);}`,`#version 300 es
precision mediump float;in float vA;out vec4 o;void main(){o=vec4(0.,0.,0.,vA);}`);WR.vao=gl.createVertexArray();gl.bindVertexArray(WR.vao);WR.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,WR.vb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);WR.f=gl.createFramebuffer();TK.P=p}
// writes piece i: middle, direction, half length, half width, which part of the strip (u0..u1)
function tkSet(i,x,z,h,hl,hw,u0,u1,row,k,life){i%=TK.N;TK.a.set([x,z,h,hl,time,life,row,k,hw,u0,u1,0],i*TK.F);TK.lo=Math.min(TK.lo,i);TK.hi=Math.max(TK.hi,i)}
// ground that takes a track: not built on, not under a floor
const tkFree=(x,z)=>efFree(x,z)&&!stFlo(0,Math.floor(x/S),Math.floor(z/S));
// one wheel at x, z; s what is known of its track, or null. Returns that for the next frame
function tkLay(s,m,o,x,z,h){if(!s||s.n<TK.n-TK.N)return{x,z,u:Math.random(),n:-1,h};const w=o[2]||m.w,L=o[3]||m.L,d=Math.hypot(x-s.x,z-s.z);if(d>4)return null;if(d<.03)return s;
 if(s.n<0){if(!tkFree(x,z))return{x,z,u:s.u,n:-1,h};const g=efGround(x,z);if(!g.p)return{x,z,u:s.u,n:-1,h};s.n=TK.n++;s.k=m.k*g.p}
 const u1=Math.min(1,s.u+d/L),b=o[0]<0; // the wheels on the left are turned round, and so are their lugs
 tkSet(s.n,(x+s.x)/2,(z+s.z)/2,Math.atan2(z-s.z,x-s.x),d/2,w,b?1-s.u:s.u,b?1-u1:u1,m.row||0,s.k,m.life);
 return u1>=1?{x,z,u:0,n:-1,h}:Math.abs(Math.sin((h-s.h)/2))>.06&&d>.1?{x,z,u:u1,n:-1,h}:s}
// ---- dust ----
// a mover of weight q goes over ground g at x, z with v m/s along c, s: a puff that hangs behind it, sometimes clods and whatever else lies there. w half its width
const TK_D=SMALL?.6:1;
function tkPuff(g,x,z,c,s,v,q,w,D){const f=Math.min(1.5,v/6),hi=Math.max(...g.d),br=hi>.7?.7/hi:1,r=efR(-w,w),X=x-s*r,Z=z+c*r;if(Math.random()<g.n*TK_D*(.6+.8*q)*(.4+.6*f)){const z_=(.3+.8*q)*(.7+.5*f);
  efSp(Math.random()<.6?'dust':'kick','b',[X,z_*.32,Z],[-c*v*.12+efR(-.3,.3),efR(.2,.55)*(.6+q),-s*v*.12+efR(-.3,.3)],z_*efR(.6,1),br<1?g.d.map(v=>v*br):g.d,(.42+.2*q)*br*Math.min(1,.4+f*.6),efR(.9,1.8)*(1+q*.6),false,2.1,1.2,Math.random()<.5?0:undefined)}
 if(g.c&&D<40&&Math.random()<q*.55*f)efClods(X,Z,1,.04+.1*q,.7+1.3*q+.12*v,g);if(g.x&&D<45&&Math.random()<.3+q)efStepFx({...g,n:0,c:null},X,Z,.04+.25*q,true)}
// ---- each kind of mover, once a frame ----
function tkRoll(d,dt){const m=TK_K[d.k],D=Math.hypot(d.x-P.x,d.z-P.z);if(!m||d.l||cwRamp(0,...cwTile(d))){d._tk=d._to_=null;return}wrGo(d,d.x,d.z,m.wr,m.at[1]?Math.abs(m.at[1][0]):0);if(D>TK.far||m.foot){d._tk=null;return}
 const c=Math.cos(d.h),s=Math.sin(d.h);d._tk=m.at.map((o,i)=>tkLay(d._tk&&d._tk[i],m,o,d.x+c*o[1]-s*o[0],d.z+s*o[1]+c*o[0],d.h));
 const o=d._to_;if(!o){d._to_=[d.x,d.z,0,0];return}const st=Math.hypot(d.x-o[0],d.z-o[1]),v=dt>0?Math.min(20,st/dt):0,a=dt>0?(v-o[3])/dt:0;o[0]=d.x;o[1]=d.z;o[3]+=(v-o[3])*Math.min(1,dt*6);o[2]+=st+(a>6&&v>.4?dt*5:0)+(Math.abs(d._tr||0)>1?dt*1.2:0); // pulling away and turning on the spot scrape more loose
 if(o[2]<.42)return;o[2]=0;const x=d.x-c*.4,z=d.z-s*.4;if(!tkFree(x,z))return;const g=efGround(x,z);tkPuff(g,x,z,c,s,Math.max(v,2.5),m.q,Math.abs(m.at[1][0]),D);if(m.q>.4)tkPuff(g,x,z,c,s,Math.max(v,2.5),m.q,Math.abs(m.at[1][0]),D)}
// a player or friend: only the hem of a cloak brushing by, never a foot. t what is known of its trail, y how high above the ground
const TK_HEM={L:1.5,w:.5,k:.62,life:45};
function tkGlide(t,x,z,y,dt){if(!t||y>.3||Math.hypot(x-t.x,z-t.z)>4)return{x,z,px:x,pz:z,d:0,r:t?t.r:0};const st=Math.hypot(x-t.px,z-t.pz),v=dt>0?st/dt:0;t.px=x;t.pz=z;t.d+=st;const m=TK_HEM,l=Math.hypot(x-t.x,z-t.z);wrGo(t,x,z,3,.2);
 if(l>=m.L/2){const h=Math.atan2(z-t.z,x-t.x);if(tkFree(x,z)){const g=efGround(x,z);if(g.p)tkSet(TK.n++,(x+t.x)/2,(z+t.z)/2,h,m.L/2,m.w,0,1,2+(t.r^=1),m.k*g.p,m.life)}t.x=x;t.z=z}
 if(t.d>.8){t.d=0;if(tkFree(x,z)){const c=Math.cos(Math.atan2(z-t.z,x-t.x)),s=Math.sin(Math.atan2(z-t.z,x-t.x));if(v>4)tkPuff(efGround(x,z),x-c*.5,z-s*.5,c,s,v,v>9?.22:.1,.3,Math.hypot(x-P.x,z-P.z))}}return t}
// coming down from a jump, a fall or a glide: v m/s
function tkLand(x,z,v){if(v<5||!tkFree(x,z))return;const q=Math.min(1,(v-4)/16);efStepFx(efGround(x,z),x,z,.12+.7*q);wrAdd(x,z,4)}
{const _m=movePlayer;movePlayer=function(dt){const v=-P.vy,g=P.ground;_m.apply(this,arguments);if(EF.ok&&!g&&P.ground&&P.y<.05)tkLand(P.x,P.z,v)}}
// the collector's three fans blow the dust outward while it is low
function tkFans(d,dt){const a=d.y-gY(d.x,d.z);if(a>6||Math.hypot(d.x-P.x,d.z-P.z)>TK.far)return;d._fw=(d._fw||0)+dt*14*TK_D*(1-a/6);while(d._fw>1){d._fw--;if(!tkFree(d.x,d.z))continue;const q=Math.random()*6.283,c=Math.cos(q),s=Math.sin(q),r=efR(.3,.9)+a*.18,x=d.x+c*r,z=d.z+s*r,g=efGround(x,z);
  if(Math.random()<g.n)efSp(Math.random()<.5?'dust':'kick','b',[x,.2,z],[c*efR(2,3.6),.12,s*efR(2,3.6)],efR(.25,.5),g.d,.3*(1-a/7),efR(.8,1.4),false,1.6,1.6,Math.random()<.5?0:undefined);if(g.x&&Math.random()<.3)efStepFx({...g,n:0,c:null},x,z,.12,true)}}
// the Decoy's three feet: small prints where each comes down (99-band.js moves them)
function tkDecoy(d){const s=BD.W[d.o];if(!s||d.y>.3)return;const w=s.w,b=d._tw??w;d._tw=w;if(w<=b||w-b>.5)return;const f=[-Math.sin(d.h),-Math.cos(d.h)],r=[Math.cos(d.h),-Math.sin(d.h)];BD_LEG.forEach((a,i)=>{if(Math.floor(w+i/3)===Math.floor(b+i/3))return;const A=a*PI/180,X=-Math.sin(A)*2.1*.108,Y=(Math.cos(A)*2.1+BD_ST/2)*.108,x=d.x+r[0]*X+f[0]*Y,z=d.z+r[1]*X+f[1]*Y;if(!tkFree(x,z))return;
  const g=efGround(x,z);if(g.p)efPrint({pr:1,half:.15,life:40},x,z,Math.atan2(f[1],f[0]),g.p*.7);efStepFx(g,x,z,.05);wrAdd(x,z,2)})}
function tkTick(){if(!EF.ok||!gl||TK.bad)return;if(!TK.P)try{tkInit()}catch(e){TK.bad=1;console.error('tracks off:',e);return}
 if(TK.hq!==hq){TK.hq=hq;TK.a.fill(0);TK.n=0;TK.lo=0;TK.hi=TK.N-1;TK.me=null}
 const now=performance.now()/1000,dt=paused||!started?0:Math.min(.1,now-(TK.last||now));TK.last=now;if(!(dt>0))return;
 for(const d of CW.L)tkRoll(d,dt);for(const{m}of DR.L)if(m.dr&&m.dr.s!=='dock')tkFans(m.dr,dt);if(typeof BD!=='undefined')for(const d of GR.D)tkDecoy(d);
 if(P.dead>0||SHP.fly)TK.me=null;else TK.me=tkGlide(TK.me,P.x,P.z,P.y,dt);
 if(ntOn())for(const p of NT.pl.values())if(p.on&&p.sx!==undefined){const a=p.sy>.3;if(p._ta&&!a)tkLand(p.sx,p.sz,8);p._ta=a;p._tg=p.dead?null:tkGlide(p._tg,p.sx,p.sz,p.sy,dt)}
 for(const e of enemies)if(!e.dead&&!e.nest&&EN[e.t]&&!EN[e.t].fly)wrGo(e,e.x*S,e.y*S,2+8*((EF_SET[e.t]||{}).load||0),.3);
 wrTick(dt)}
{const _z=zhDraw;zhDraw=function(T){_z(T);tkTick()};const _d=drawFoes;drawFoes=function(SKY,fog,fd){if(TK.P)tkDraw(SKY);_d(SKY,fog,fd)}}
function tkDraw(SKY){if(!TK.n||!EF.tex.prints)return;gl.bindBuffer(gl.ARRAY_BUFFER,TK.vb);if(TK.hi>=TK.lo){gl.bufferSubData(gl.ARRAY_BUFFER,TK.lo*TK.F*4,TK.a,TK.lo*TK.F,(TK.hi-TK.lo+1)*TK.F);TK.lo=1e9;TK.hi=-1}
 gl.useProgram(TK.P);plSet(TK.u);gl.uniformMatrix4fv(TK.u.uVP,false,VP);gl.uniform1f(TK.u.uT,time);gl.uniform3fv(TK.u.uCam,eye());gl.uniform3f(TK.u.uL,SKY.L[0],Math.max(.05,SKY.L[1]),SKY.L[2]);gl.uniform1i(TK.u.uS0,8);
 const u8=gl.getParameter(gl.ACTIVE_TEXTURE);gl.activeTexture(gl.TEXTURE8);const o8=gl.getParameter(gl.TEXTURE_BINDING_2D);gl.bindTexture(gl.TEXTURE_2D,EF.tex.prints);
 const cull=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.DST_COLOR,gl.SRC_COLOR);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-2);gl.bindVertexArray(TK.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,24,Math.min(TK.n,TK.N));gl.bindVertexArray(null);
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.BLEND);gl.depthMask(true);if(cull)gl.enable(gl.CULL_FACE);gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,o8);gl.activeTexture(u8);gl.useProgram(prog)}
// ---- worn paths ----
// WR.m: per chunk 96 x 96 square metres, 0 untouched .. 255 bare. Plants shrink and go one after another (wrKeeps, asked by floraCull in 16-grass.js), the soil gets packed and pale (07-gl.js, fourth channel of the splat map).
// BACK: seconds in which every worn metre recovers by one of 255; 0 = never.
const WR={m:new Map(),q:new Map(),v:new Map(),d:new Map(),BACK:12,t:0,b:0,cu:0,near:0,P:null};
function wrAdd(x,z,n){const cx=Math.floor(x/CM),cy=Math.floor(z/CM),k=chK(cx,cy);let a=WR.m.get(k);if(!a){a=new Uint8Array(CM*CM);a.cx=cx;a.cy=cy;WR.m.set(k,a)}const X=Math.floor(x),Z=Math.floor(z),i=(Z-cy*CM)*CM+X-cx*CM,o=a[i],v=Math.min(255,o+n);if(v===o)return;a[i]=v;wrMark(X,Z,v,v-o)}
// a square metre that changed: for the picture, and once enough has changed in its 12 m block, for the ground seen from above (gcTick, 06-mineral-ground.js)
function wrMark(X,Z,v,by){WR.q.set(Z*W+X,v);const b=Math.floor(Z/12)*W+Math.floor(X/12);WR.d.set(b,(WR.d.get(b)||0)+Math.abs(by));if((X-P.x)**2+(Z-P.z)**2<2500)WR.near+=Math.abs(by)}
// o moved to x, z: wear for each metre of the way, on both sides of its middle
function wrGo(o,x,z,n,w){const l=o._wr;if(!l){o._wr=[x,z];return}const dx=x-l[0],dz=z-l[1],d=dx*dx+dz*dz;if(d<1)return;l[0]=x;l[1]=z;if(d>64)return;const L=Math.sqrt(d);if(!tkFree(x,z))return;for(const s of w>.15?[1,-1]:[0])wrAdd(x-dz/L*w*s,z+dx/L*w*s,Math.max(1,Math.round(n*L*(w>.15?.6:1))))}
const wrAt=(x,z)=>{const cx=Math.floor(x/CM),cy=Math.floor(z/CM),a=WR.m.get(chK(cx,cy));return a?a[(Math.floor(z)-cy*CM)*CM+Math.floor(x)-cx*CM]:0};
// how much of a plant is left at x, z, 0..1; r = its own roll, so some hold out longer than others
const wrKeeps=(x,z,r)=>{if(!WR.m.size)return 1;const w=wrAt(x,z);if(w<40)return 1;const e=50+150*mod(r*7.31+x*3.7,1);return Math.max(0,Math.min(1,(e+30-w)/40))};
function wrTick(dt){WR.t+=dt;WR.cu-=dt;if(WR.cu<=0&&WR.near>40){WR.cu=SMALL?5:2.5;WR.near=0;floraAt=[1e9,1e9]}
 if(WR.BACK&&(WR.b+=dt)>=WR.BACK*4){WR.b=0;for(const[k,a]of WR.m){let any=0;for(let i=0;i<a.length;i++)if(a[i]){const v=a[i]=Math.max(0,a[i]-4);any|=v;if(v%16<4)wrMark(a.cx*CM+i%CM,a.cy*CM+Math.floor(i/CM),v,1)}if(!any)WR.m.delete(k)}}
 if(WR.t<8)return;WR.t=0;for(const[b,n]of WR.d)if(n>30){WR.v.set(b,(WR.v.get(b)||0)+1);WR.d.delete(b)}}
// part of a square's name in gcTick: x, z in metres
const wrVer=(x,z)=>WR.v.size?WR.v.get(Math.floor(z/12)*W+Math.floor(x/12))||0:0;
// into the splat map: what changed, and all of a chunk whose picture was just drawn
{const _g=groundTick;let seen=[],at=0;groundTick=function(){_g();if(!WR.P||!splatTex)return;if(!WR.m.size&&!WR.q.size)return;
  for(let i=0;i<gvSlots.length;i++){const s=gvSlots[i],n=s?s[2]:0;if(seen[i]===n)continue;seen[i]=n;const a=s&&WR.m.get(chK(s[0].cx,s[0].cy));if(a)for(let j=0;j<a.length;j++)if(a[j])WR.q.set((a.cy*CM+Math.floor(j/CM))*W+a.cx*CM+j%CM,a[j])}
  const now=performance.now();if(!WR.q.size||now-at<400)return;at=now;const R=CH_N*CM,L=[];
  for(const[i,v]of WR.q){const X=tX(i),Z=tY(i),cx=Math.floor(X/CM),cy=Math.floor(Z/CM),s=gvSlots[mod(cy,CH_N)*CH_N+mod(cx,CH_N)];if(s&&s[0].cx===cx&&s[0].cy===cy)L.push((mod(X,R)+.5)/R*2-1,(mod(Z,R)+.5)/R*2-1,1-v/255)}WR.q.clear();if(!L.length)return;
  const f=gl.getParameter(gl.FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),z=gl.isEnabled(gl.DEPTH_TEST),b=gl.isEnabled(gl.BLEND),pr=gl.getParameter(gl.CURRENT_PROGRAM);gl.bindFramebuffer(gl.FRAMEBUFFER,WR.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,splatTex,0);
  gl.viewport(0,0,CH_N*CS*SPK,CH_N*CS*SPK);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.colorMask(false,false,false,true);gl.useProgram(WR.P);gl.bindVertexArray(WR.vao);gl.bindBuffer(gl.ARRAY_BUFFER,WR.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L),gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,L.length/3);
  gl.bindVertexArray(null);gl.colorMask(true,true,true,true);if(z)gl.enable(gl.DEPTH_TEST);if(b)gl.enable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(...vp);gl.useProgram(pr)};
 const clear=()=>{WR.m.clear();WR.q.clear();WR.v.clear();WR.d.clear();seen=[]};const _n=newGame;newGame=function(){clear();return _n.apply(this,arguments)};const _a=svApply;svApply=function(){clear();return _a.apply(this,arguments)}}
// in the save: per chunk its place and runs of [value in steps of 8, how many], as letters
SV_W.wear=[()=>{const o=[];for(const a of WR.m.values()){let s='',v=-1,n=0;const put_=()=>{if(n)s+=String.fromCharCode(48+v)+(n>1?n.toString(36)+'.':'.')};for(const q of a){const w=q>>3;if(w===v)n++;else{put_();v=w;n=1}}if(v>0)put_();if(s)o.push([a.cx,a.cy,s])}return o},
 L=>{for(const[cx,cy,s]of L||[]){const a=new Uint8Array(CM*CM);a.cx=cx;a.cy=cy;let i=0;for(const m of String(s).matchAll(/([0-O])([0-9a-z]*)\./g)){const n=m[2]?parseInt(m[2],36):1,v=(m[1].charCodeAt(0)-48)*8;a.fill(v,i,i+n);i+=n}WR.m.set(chK(cx,cy),a)}}];
