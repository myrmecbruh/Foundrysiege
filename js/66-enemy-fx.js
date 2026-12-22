// ---------- enemy footprints, step dust, Wraith downwash and deaths ----------
// Assets: death movements, puddles and droplets from Blender (65-enemy-death-data.js), footprints pressed in Blender and finished
// in Photoshop, kicked dust and stain from Photoshop (tx/fx_print_*, fx_kick, fx_stain). Sources: models/enemy_fx.
// A killed enemy leaves the game at once, as before; what falls, melts and soaks into the soil here is only for the eye.
const EF={dead:[],drops:[],sp:[],last:0,hq:null,day:1,P:null,n:0,ok:false,tex:{}};
// feet at touchdown, metres in the walker's own frame (forward, right), and where in the walk loop each one lands
const EF_FEET={stalker:[[1.395,-.86,0],[1.395,.86,.5],[.515,-1.08,.5],[.515,1.08,0],[-.405,-.86,0],[-.405,.86,.5]],colossus:[[1.825,-1.86,0],[1.825,1.86,.5],[-.995,-1.76,.5],[-.995,1.76,0]]};
const EF_SET={stalker:{half:.32,life:16,stay:9,sink:.09,sz:.5},wraith:{stay:9,sink:.1,sz:.7},colossus:{half:1.15,life:45,stay:16,sink:.24,sz:1.5},fabricator:{stay:34,sink:.45,sz:2.2}};
const efR=(a,b)=>a+Math.random()*(b-a),efS=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const efAt=(x,z,h,f,r)=>[x+Math.cos(h)*f-Math.sin(h)*r,z+Math.sin(h)*f+Math.cos(h)*r];
const EF_DUST=[.62,.55,.48],EF_SOIL=[.30,.24,.20];
function efSp(k,mode,p,v,s,c,a,t,add,grow,drag,rot){const d=add?1:.22+.78*EF.day;if(EF.sp.length>420)EF.sp.shift();EF.sp.push({k,mode,p,v,s,c:c.map(x=>x*d),a,t,t0:t,add,grow:grow||0,drag:drag||0,rot:rot??Math.random()*6.3})}
// dust thrown outward from a spot on the ground: n puffs, size s, speed v
function efDust(x,z,n,s,v,a=.5){for(let i=0;i<n;i++){const q=Math.random()*6.283,w=efR(.4,1)*v;
 if(i%2)efSp('dust','b',[x+Math.cos(q)*s*.4,s*.35,z+Math.sin(q)*s*.4],[Math.cos(q)*w,efR(.15,.5)*Math.sqrt(s),Math.sin(q)*w],s*efR(.5,.9),EF_DUST,a*.8,efR(.9,1.7)*Math.sqrt(1+s),false,1.7,1.8);
 else efSp('kick','b',[x+Math.cos(q)*s*.3,s*.34,z+Math.sin(q)*s*.3],[Math.cos(q)*w*.6,.12*s,Math.sin(q)*w*.6],s*efR(.7,1.05),EF_DUST,a,efR(.6,1.1)*Math.sqrt(1+s),false,.9,2,0)}}
function efClods(x,z,n,s,v){for(let i=0;i<n;i++)zhBit('hfx_soil'+(i%3),[x+efR(-s,s),.08,z+efR(-s,s)],[efR(-v,v)*.6,efR(.4,1)*v,efR(-v,v)*.6],efR(.05,.12)*(1+s*.4),EF_SOIL.map(c=>c*efR(.7,1.2)*(.3+.7*EF.day)),efR(1,1.9))}
function efDrops(x,y,z,n,s,v){for(let i=0;i<n;i++){const q=Math.random()*6.283,w=efR(.2,1)*v;if(EF.drops.length>220)EF.drops.shift();EF.drops.push({k:'drop'+(i%3),p:[x,y,z],v:[Math.cos(q)*w,efR(.3,1)*v,Math.sin(q)*w],s:s*efR(.4,1.2),a:q,b:efR(0,6),w:efR(-9,9),t:efR(2.2,4),g:0})}}
const efFree=(x,z)=>{const i=x/S|0,j=z/S|0;return x>0&&z>0&&i<W&&j<H&&!grid[j*W+i]};
// ---- footprints: instanced squares on the ground that re-light the soil under them (they multiply it, so they fit any ground) ----
const EF_MAX=1600;
function efInit(){const VS=`#version 300 es
precision highp float;layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;uniform mat4 uVP;uniform float uT;uniform vec3 uCam;out vec2 vU;out float vF;flat out vec2 vR;flat out float vK;
void main(){float c=cos(iA.z),s=sin(iA.z),a=(uT-iB.x)/iB.y;vec2 q=vec2(aQ.x,-aQ.y)*iA.w;vec3 w=vec3(iA.x+c*q.x-s*q.y,.014,iA.y+s*q.x+c*q.y);
 vU=aQ*.5+.5;vR=vec2(c,s);vK=iB.z;vF=a<0.||a>1.?0.:iB.w*smoothstep(1.,.45,a)*smoothstep(75.,45.,distance(uCam,w));gl_Position=vF<=0.?vec4(2.,2.,2.,1.):uVP*vec4(w,1.);}`;
 const FS=`#version 300 es
precision highp float;in vec2 vU;in float vF;flat in vec2 vR;flat in float vK;uniform sampler2D uS0,uS1;uniform vec3 uL;out vec4 o;
void main(){vec4 t=vK<.5?texture(uS0,vU):texture(uS1,vU);t.rgb/=max(t.a,.004);vec2 b=(t.rg*2.-1.)*2.;vec3 n=vec3(b.x,sqrt(max(.12,1.-dot(b,b))),-b.y);n.xz=vec2(vR.x*n.x-vR.y*n.z,vR.y*n.x+vR.x*n.z);
 float k=1.6*max(uL.y,.12),l=(.55+k*max(dot(n,normalize(uL)),0.))/(.55+k*normalize(uL).y);float f=clamp(l,.2,1.8)*mix(.2,1.,t.b);o=vec4(vec3(mix(.5,.5*f,t.a*vF)),1.);}`;
 const sh=(ty,src)=>{const x=gl.createShader(ty);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 EF.u={};for(const n of['uVP','uT','uCam','uL','uS0','uS1'])EF.u[n]=gl.getUniformLocation(p,n);EF.vao=gl.createVertexArray();gl.bindVertexArray(EF.vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 EF.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,EF.vb);gl.bufferData(gl.ARRAY_BUFFER,EF_MAX*32,gl.DYNAMIC_DRAW);for(const[l,o]of[[1,0],[2,16]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o);gl.vertexAttribDivisor(l,1)}gl.bindVertexArray(null);
 const load=(n,put_)=>txWait(txRetry(()=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);const fl=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,n.startsWith('print'));gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.startsWith('print'));
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,fl);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.BROWSER_DEFAULT_WEBGL);gl.generateMipmap(gl.TEXTURE_2D);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.activeTexture(gl.TEXTURE0);put_(t);ok(t)};i.onerror=no;i.src='tx/fx_'+n+'.png'}),'fx_'+n));
 for(const n of['print_stalker','print_colossus'])load(n,t=>EF.tex[n]=t);for(const n of['kick','stain'])load(n,t=>ZH.tex[n]=t);
 // puddles and droplets go through the enemies' own mirror shader
 for(const k in FXD_HEAD.mesh){const m=FXD_HEAD.mesh[k],v=foeVao(FXD_BIN,m);FOE.K[k]={h:{scale:m.scale,F:1},t:FOE.K.stalker.t,L:[v,v,v,v]};FOE_SET[k]={lod:[1e9,1e9,1e9],r:k.startsWith('drop')?1:m.scale*1.3}}
 EF.P=p;EF.ok=true}
function efPrint(kind,x,z,h){const s=EF_SET[kind],a=new Float32Array([x,z,h+efR(-.12,.12),s.half*efR(.92,1.08),time,s.life,kind==='colossus'?1:0,efR(.8,1)]);gl.bindBuffer(gl.ARRAY_BUFFER,EF.vb);gl.bufferSubData(gl.ARRAY_BUFFER,(EF.n++%EF_MAX)*32,a)}
function efPrints(SKY){if(!EF.n||!EF.tex.print_stalker||!EF.tex.print_colossus)return;gl.useProgram(EF.P);gl.uniformMatrix4fv(EF.u.uVP,false,VP);gl.uniform1f(EF.u.uT,time);gl.uniform3fv(EF.u.uCam,eye());gl.uniform3f(EF.u.uL,SKY.L[0],Math.max(.05,SKY.L[1]),SKY.L[2]);gl.uniform1i(EF.u.uS0,8);gl.uniform1i(EF.u.uS1,9);
 const u8=gl.getParameter(gl.ACTIVE_TEXTURE);gl.activeTexture(gl.TEXTURE8);const o8=gl.getParameter(gl.TEXTURE_BINDING_2D);gl.bindTexture(gl.TEXTURE_2D,EF.tex.print_stalker);gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,EF.tex.print_colossus);
 const cull=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.DST_COLOR,gl.SRC_COLOR);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-2);gl.bindVertexArray(EF.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,6,Math.min(EF.n,EF_MAX));gl.bindVertexArray(null);
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.BLEND);gl.depthMask(true);if(cull)gl.enable(gl.CULL_FACE);gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,o8);gl.activeTexture(u8);gl.useProgram(prog)}
// ---- walking: the loop position moved from e._ep to e.vp this frame, so every foot whose landing lies between has just come down ----
function efWalk(e,T){const k=FOE_KIND[e.t],x=e.vx,z=e.vz,d=Math.hypot(x-P.x,z-P.z);if(k==='wraith'){if(d>70||paused)return;const dt=Math.max(0,Math.min(.1,T-(e._et??T)));e._et=T;e._ew=(e._ew||0)+dt*9;
  while(e._ew>1){e._ew--;if(!efFree(x,z))continue;const q=Math.random()*6.283,r=efR(.5,1.5),c=Math.cos(q),s=Math.sin(q);efSp(Math.random()<.5?'dust':'kick','b',[x+c*r,.3,z+s*r],[c*3.4,.12,s*3.4],efR(.4,.7),EF_DUST,.3,efR(.8,1.3),false,1.5,1.6,Math.random()<.5?0:undefined)}return}
 const a=e._ep??e.vp,b=e.vp;e._ep=b;if(!(b>a)||b-a>.6||d>70||e.vs>.6)return;const big=k==='colossus';
 for(const[f,r,ph]of EF_FEET[k]){if(Math.floor(b+ph)>Math.floor(a+ph)){const[px,pz]=efAt(x,z,e.vh,f,r);if(!efFree(px,pz))continue;efPrint(k,px,pz,e.vh);
   if(big){efDust(px,pz,6,1.05,2.2,.55);efClods(px,pz,4,.6,2.6)}else if(d<45&&Math.random()<.4){efDust(px,pz,1,.3,.7,.4);if(Math.random()<.35)efClods(px,pz,1,.05,1.6)}}
  // the foot tears free again: a little soil comes up with it
  if(Math.floor(b+ph-.6)>Math.floor(a+ph-.6)&&d<45){const[px,pz]=efAt(x,z,e.vh,f-1.25*(big?1:.76),r);if(!efFree(px,pz))continue;if(big){efDust(px,pz,2,.7,.8,.4);efClods(px,pz,2,.4,1.8)}else if(Math.random()<.2)efSp('kick','b',[px,.1,pz],[-Math.cos(e.vh)*.8,.2,-Math.sin(e.vh)*.8],.22,EF_DUST,.4,.6,false,1,2,0)}}}
{const _e=enemy3;enemy3=function(e,T){_e(e,T);if(EF.ok&&e.vh!==undefined)efWalk(e,T)}}
// ---- dying ----
function efDie(t){const k=t.nest?'fabricator':FOE_KIND[t.t],x=(t.nest?t.cx:t.x)*S,z=(t.nest?t.cy:t.y)*S;if(Math.hypot(x-P.x,z-P.z)>190)return;
 if(EF.dead.length>45)EF.dead.shift();EF.dead.push({k,x,z,y:k==='wraith'?EH.fly-.15:0,h:t.nest?-t.x*.7:t.vh??t.hd,ph:t.nest?EF.T/FOE_SET.fabricator.loop+t.y*.13:t.vp??0,roll:k==='wraith'?(t.vb||0)*.6:0,t:0,i:0,sd:Math.random()*9});
 const s=EF_SET[k].sz,y=k==='fabricator'?3.4:k==='colossus'?1.9:k==='wraith'?EH.fly:.65;efDrops(x,y,z,Math.round(5+7*s),.06+.05*s,2.5+1.5*s);
 efSp('flash','b',[x,y,z],[0,0,0],.8*s+.3,[1,.55,.95],1,.2,true,1.6);for(let i=0;i<8+8*s;i++)efSp('spark','st',[x,y,z],[efR(-1,1)*5,efR(-.2,1)*5,efR(-1,1)*5],efR(.06,.12)*(1+s*.3),Math.random()<.4?[1,.9,1]:[1,.35,.9],1,efR(.3,.7),true,0,1)}
{const _h=hurt;hurt=function(t){const was=t.dead||(t.nest&&!nests.includes(t));if(!EF.ok||was)return _h.apply(this,arguments);const b=burst;burst=()=>{};try{_h.apply(this,arguments)}finally{burst=b}if(t.dead||(t.nest&&!nests.includes(t)))efDie(t)}}
// one frame: queue bodies, puddles and droplets for the mirror shader, move the sprites. Runs with zhDraw inside render()
function efStep(T){EF.T=T;if(!EF.ok){if(!EF.bad&&FOE.ok&&ZH.ok&&typeof FXD_HEAD!=='undefined')try{efInit()}catch(e){EF.bad=1;console.error('enemy effects off:',e)}return}
 if(EF.hq!==hq){EF.hq=hq;EF.dead=[];EF.drops=[];EF.sp=[];EF.n=0;gl.bindBuffer(gl.ARRAY_BUFFER,EF.vb);gl.bufferData(gl.ARRAY_BUFFER,EF_MAX*32,gl.DYNAMIC_DRAW)}
 const now=performance.now()/1000,dt=(paused?0:Math.min(.05,now-(EF.last||now)))*(typeof speed==='number'?Math.max(1,speed):1);EF.last=now;EF.day=skyState(T).day;
 for(const c of EF.dead){const A=FXD_HEAD.anim[c.k],s=EF_SET[c.k],[m0,m1]=A.melt;c.t+=dt;const t=c.t;
  while(c.i<A.hits.length&&A.hits[c.i][0]<=t){const[,f,l,p]=A.hits[c.i++],[hx_,hz]=efAt(c.x,c.z,c.h,f,-l),q=Math.min(1.6,.35+p*.45);if(!efFree(hx_,hz))continue;efDust(hx_,hz,Math.round(3+q*4),.35+q*.75,1.2+q*1.6,.5);efClods(hx_,hz,Math.round(1+q*3),q*.5,1.5+q*1.4);efDrops(hx_,.15+q*.2,hz,Math.round(2+q*4),.04+q*.06,1.4+q*1.6)}
  const under=m1+.7;if(t<under){const off=Math.max(0,1-t/(m0+.6*(m1-m0))),g=t<.12?2.4:off*(Math.sin(t*37+c.sd)*Math.sin(t*23+c.sd*3)>-.25*off?1:.12);
   foeAdd(c.k,c.x,c.y-s.sink*efS((t-m1+.35)/1.05),c.z,c.h,c.ph,0,c.roll*Math.max(0,1-t*4),t<.1?.6:0,g,Math.max(1e-4,Math.min(1,t/A.T)))}
  const a=m0+.45*(m1-m0),end=m1+s.stay,up=efS((t-a)/(m1-a+.4)),dry=efS((end-t)/4);if(up>0&&dry>0)foeAdd('puddle_'+c.k,c.x,.012,c.z,c.h,Math.max(.02,up*dry),0,0,0,0,-(.72+.28*up)*(.86+.14*dry));
  if(t>m1&&!c.st){c.st=1;const B=EF_STAIN[c.k],[px,pz]=efAt(c.x,c.z,c.h,B[0],B[1]);efSp('stain','fl',[px,.016,pz],[0,0,0],B[2],[1,1,1],.8,s.stay+22,false)}
  if(t>end)c.gone=1}
 EF.dead=EF.dead.filter(c=>!c.gone);
 for(const d of EF.drops){d.t-=dt;if(!d.g){d.v[1]-=9.8*dt;for(let i=0;i<3;i++)d.p[i]+=d.v[i]*dt;d.b+=d.w*dt;if(d.p[1]<=.01){d.p[1]=.01;d.g=1e-3}}else d.g+=dt;const f=d.g?1-.82*efS(d.g/.16):1,s=d.s*(d.g?1+.5*efS(d.g/.16):1)*efS(d.t/.7);if(s>.004)foeAdd(d.k,d.p[0],d.p[1],d.p[2],d.a,f,d.g?0:d.b,0,0,0,-s)}
 EF.drops=EF.drops.filter(d=>d.t>0);
 for(const q of EF.sp){q.t-=dt;for(let i=0;i<3;i++)q.p[i]+=q.v[i]*dt;if(q.mode==='st'){q.v[1]-=7*dt;if(q.p[1]<.02){q.p[1]=.02;q.v[1]*=-.35}}if(q.drag){const f=Math.exp(-q.drag*dt);for(let i=0;i<3;i++)q.v[i]*=f}}EF.sp=EF.sp.filter(q=>q.t>0)}
// middle of each puddle (forward, right) and its reach, metres
const EF_STAIN={stalker:[1.5,-.2,1.9],wraith:[4.1,-.1,2.4],colossus:[.85,.2,3.7],fabricator:[.5,-.4,5.4]};
{const _z=zhDraw;zhDraw=function(T){_z(T);efStep(T)};const _d=drawFoes;drawFoes=function(SKY,fog,fd){if(EF.ok)efPrints(SKY);_d(SKY,fog,fd)};
 const _f=flush;flush=function(L,tr,scr=false){_f(L,tr,scr);if(L!==''||!tr||scr||!EF.sp.length)return;const k=ZH.sp;ZH.sp=EF.sp;try{zhSprites()}catch(e){if(!EF.err)console.warn('enemy sprites:',EF.err=e.message)}ZH.sp=k}}
