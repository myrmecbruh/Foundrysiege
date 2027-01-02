// ---------- enemy footprints, step dust, Wraith downwash and deaths ----------
// Assets: death movements, puddles and droplets from Blender (71-enemy-death-data.js), footprints pressed in Blender and finished
// in Photoshop, kicked dust and stain from Photoshop (tx/fx_print_*, fx_kick, fx_stain). Sources: models/enemy_fx.
// A killed enemy leaves the game at once, as before; what falls, melts and soaks into the soil here is only for the eye.
const EF={dead:[],drops:[],sp:[],last:0,hq:null,day:1,P:null,n:0,ok:false,tex:{}};
// feet at touchdown, metres in the walker's own frame (forward, right), and where in the walk loop each one lands. All filled in when a body is grown (evBody, 85-evolve.js)
const EF_FEET={};
// sz = size of its effects; pr = print picture (0 light point, 1 heavy point, 2 trail), half = half its size in metres, load 0..1 = how hard a foot comes down
const EF_SET={fabricator:{stay:34,sink:.45,sz:2.2}};
const efR=(a,b)=>a+Math.random()*(b-a),efS=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const efAt=(x,z,h,f,r)=>[x+Math.cos(h)*f-Math.sin(h)*r,z+Math.sin(h)*f+Math.cos(h)*r];
const EF_DUST=[.62,.55,.48],EF_SOIL=[.30,.24,.20];
function efSp(k,mode,p,v,s,c,a,t,add,grow,drag,rot){const d=add?1:.22+.78*EF.day;if(EF.sp.length>420)EF.sp.shift();EF.sp.push({k,mode,p,v,s,c:c.map(x=>x*d),a,t,t0:t,add,grow:grow||0,drag:drag||0,rot:rot??Math.random()*6.3})}
// dust thrown outward from a spot on the ground: n puffs, size s, speed v
function efDust(x,z,n,s,v,a=.5,D=EF_DUST){for(let i=0;i<n;i++){const q=Math.random()*6.283,w=efR(.4,1)*v;
 if(i%2)efSp('dust','b',[x+Math.cos(q)*s*.4,s*.35,z+Math.sin(q)*s*.4],[Math.cos(q)*w,efR(.15,.5)*Math.sqrt(s),Math.sin(q)*w],s*efR(.5,.9),D,a*.8,efR(.9,1.7)*Math.sqrt(1+s),false,1.7,1.8);
 else efSp('kick','b',[x+Math.cos(q)*s*.3,s*.34,z+Math.sin(q)*s*.3],[Math.cos(q)*w*.6,.12*s,Math.sin(q)*w*.6],s*efR(.7,1.05),D,a,efR(.6,1.1)*Math.sqrt(1+s),false,.9,2,0)}}
function efClods(x,z,n,s,v,g=EF_GR.soil){for(let i=0;i<n;i++)zhBit((g.m||'hfx_soil')+(Math.random()*(g.mn||3)|0),[x+efR(-s,s),.08,z+efR(-s,s)],[efR(-v,v)*.6,efR(.4,1)*v,efR(-v,v)*.6],efR(.05,.12)*(1+s*.4),(g.c||EF_SOIL).map(c=>c*efR(.7,1.2)*(.3+.7*EF.day)),efR(1,1.9))}
function efDrops(x,y,z,n,s,v){for(let i=0;i<n;i++){const q=Math.random()*6.283,w=efR(.2,1)*v;if(EF.drops.length>220)EF.drops.shift();EF.drops.push({k:'drop'+(i%3),p:[x,y,z],v:[Math.cos(q)*w,efR(.3,1)*v,Math.sin(q)*w],s:s*efR(.4,1.2),a:q,b:efR(0,6),w:efR(-9,9),t:efR(2.2,4),g:0})}}
const efFree=(x,z)=>{const i=Math.floor(x/S),j=Math.floor(z/S);return !grid.get(j*W+i)};
// ---- footprints: instanced squares on the ground that re-light the soil under them (they multiply it, so they fit any ground) ----
const EF_MAX=3600;
function efInit(){const VS=`#version 300 es
precision highp float;layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;uniform mat4 uVP;${LIFT_GLSL}uniform float uT;uniform vec3 uCam;out vec2 vU;out float vF;flat out vec2 vR;
void main(){float c=cos(iA.z),s=sin(iA.z),a=(uT-iB.x)/iB.y;vec2 q=vec2(aQ.x,-aQ.y)*iA.w;vec3 w=vec3(iA.x+c*q.x-s*q.y,.014,iA.y+s*q.x+c*q.y);w.y+=gH(w.xz);
 vU=(vec2(aQ.x*.5+.5,.5-aQ.y*.5)*.996+.002+vec2(mod(iB.z,2.),floor(iB.z*.5)))*.5;vR=vec2(c,s);vF=a<0.||a>1.?0.:iB.w*smoothstep(1.,.45,a)*smoothstep(75.,45.,distance(uCam,w));gl_Position=vF<=0.?vec4(2.,2.,2.,1.):uVP*vec4(w,1.);}`;
 const FS=`#version 300 es
precision highp float;in vec2 vU;in float vF;flat in vec2 vR;uniform sampler2D uS0;uniform vec3 uL;out vec4 o;
void main(){vec4 t=texture(uS0,vU);t.rgb/=max(t.a,.004);vec2 b=(t.rg*2.-1.)*2.;vec3 n=vec3(b.x,sqrt(max(.12,1.-dot(b,b))),-b.y);n.xz=vec2(vR.x*n.x-vR.y*n.z,vR.y*n.x+vR.x*n.z);
 float k=1.6*max(uL.y,.12),l=(.55+k*max(dot(n,normalize(uL)),0.))/(.55+k*normalize(uL).y);float f=clamp(l,.2,1.8)*mix(.2,1.,t.b);o=vec4(vec3(mix(.5,.5*f,t.a*vF)),1.);}`;
 const sh=(ty,src)=>{const x=gl.createShader(ty);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 EF.u={};for(const n of['uVP','uT','uCam','uL','uS0'])EF.u[n]=gl.getUniformLocation(p,n);EF.vao=gl.createVertexArray();gl.bindVertexArray(EF.vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 EF.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,EF.vb);gl.bufferData(gl.ARRAY_BUFFER,EF_MAX*32,gl.DYNAMIC_DRAW);for(const[l,o]of[[1,0],[2,16]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o);gl.vertexAttribDivisor(l,1)}gl.bindVertexArray(null);
 const load=(n,put_)=>txWait(txRetry(()=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);const fl=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n==='prints');
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,fl);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.BROWSER_DEFAULT_WEBGL);gl.generateMipmap(gl.TEXTURE_2D);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.activeTexture(gl.TEXTURE0);put_(t);ok(t)};i.onerror=no;i.src='tx/fx_'+n+(n==='prints'?'.webp':'.png')}),'fx_'+n));
 load('prints',t=>EF.tex.prints=t);for(const n of['kick','stain','arc0','arc1','arc2','arc3','flare'])load(n,t=>ZH.tex[n]=t);
 // puddles and droplets go through the enemies' own mirror shader
 for(const k in FXD_HEAD.mesh){const m=FXD_HEAD.mesh[k],v=foeVao(FXD_BIN,m);FOE.K[k]={h:{scale:m.scale,F:1},t:FOE.K.fabricator.t,L:[v,v,v,v]};FOE_SET[k]={lod:[1e9,1e9,1e9],r:k.startsWith('drop')?1:m.scale*1.3}}
 EF.P=p;EF.ok=true}
function efPrint(q,x,z,h,k){const a=new Float32Array([x,z,q.pr===2?h:h+efR(-.12,.12),q.half*(q.pr===2?1:efR(.92,1.08)),time,q.life,q.pr,k]);gl.bindBuffer(gl.ARRAY_BUFFER,EF.vb);gl.bufferSubData(gl.ARRAY_BUFFER,(EF.n++%EF_MAX)*32,a)}
function efPrints(SKY){if(!EF.n||!EF.tex.prints)return;gl.useProgram(EF.P);plSet(EF.u);gl.uniformMatrix4fv(EF.u.uVP,false,VP);gl.uniform1f(EF.u.uT,time);gl.uniform3fv(EF.u.uCam,eye());gl.uniform3f(EF.u.uL,SKY.L[0],Math.max(.05,SKY.L[1]),SKY.L[2]);gl.uniform1i(EF.u.uS0,8);
 const u8=gl.getParameter(gl.ACTIVE_TEXTURE);gl.activeTexture(gl.TEXTURE8);const o8=gl.getParameter(gl.TEXTURE_BINDING_2D);gl.bindTexture(gl.TEXTURE_2D,EF.tex.prints);
 const cull=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.DST_COLOR,gl.SRC_COLOR);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-2);gl.bindVertexArray(EF.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,6,Math.min(EF.n,EF_MAX));gl.bindVertexArray(null);
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.BLEND);gl.depthMask(true);if(cull)gl.enable(gl.CULL_FACE);gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,o8);gl.activeTexture(u8);gl.useProgram(prog)}
// ---- what the ground does when something steps on it [gospel, Dec 24: dust as appropriate per biome; the mix for each is Claude's proposal] ----
// d dust colour, n how much of it, c clods: colour and mesh, p how clearly a print shows, x what else flies up, snd which step sound (53-sound-fight.js)
const EF_GR={soil:{d:EF_DUST,n:1,c:EF_SOIL,p:1,snd:'soil'},
 sap:{d:[.46,.38,.22],n:.45,c:[.19,.13,.07],p:1,x:'spore',snd:'moss'},shell:{d:[.9,.84,.72],n:1.5,c:[.62,.57,.47],p:1,snd:'grit'},quartz:{d:[.72,.78,.72],n:.3,c:[.5,.68,.62],m:'hfx_sliver',mn:2,p:.45,x:'glint',snd:'glass'},
 salt:{d:[.95,.88,.84],n:.8,c:[.8,.72,.68],m:'hfx_stone',mn:3,p:.8,snd:'crust'},brine:{d:[.8,.76,.8],n:0,c:null,p:0,x:'splash',snd:'splash'},lode:{d:[.26,.23,.28],n:.6,c:[.1,.09,.11],m:'hfx_sliver',mn:2,p:.8,x:'filings',snd:'grit'},
 ember:{d:[.34,.3,.28],n:1.25,c:[.12,.1,.09],p:.9,snd:'ash'},hot:{d:[.34,.3,.28],n:1,c:[.12,.1,.09],p:0,x:'ember',snd:'ash'},
 io:{d:[.55,.33,.22],n:1,c:[.26,.15,.1],p:1,snd:'grit'},co:{d:[.5,.46,.32],n:1,c:[.25,.23,.16],p:1,snd:'grit'},coal:{d:[.16,.15,.15],n:1.3,c:[.09,.085,.08],p:.9,snd:'ash'}};
// liquid a foot or wheel goes through (WLQ, 01-water.js): no print, it splashes. sc its colour; lava spits embers instead
const EF_WET=[null,[.55,.72,.6],[.8,.84,.8],[.6,.8,.84],[.86,.74,.7],[.12,.1,.14]].map(c=>c&&{d:c,n:0,c:null,p:0,x:'splash',sc:c,snd:'splash'}).concat({d:[.34,.3,.28],n:0,c:null,p:0,x:'ember',snd:'ash'});
const EF_RG=[null,'sap','shell','quartz','salt','lode','ember'];
// the ground at a place in metres: a deposit within reach first, then the region, else the plain soil
function efGround(x,z){if(rgLiq(x,z)>.06){const w=EF_WET[rgLiqR(Math.floor(x/S),Math.floor(z/S))||1];if(w)return w}const X=x/S,Y=z/S,i=Math.floor(X),j=Math.floor(Y);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const o=ore.get((j+b)*W+i+a);if(o&&EF_GR[o.t])return EF_GR[o.t]}
 const t=RG.on?rgMain(X,Y):0;return t===4&&rgPool(X,Y)?EF_GR.brine:t===6&&rgHot(X,Y)>.58?EF_GR.hot:EF_GR[EF_RG[t]]||EF_GR.soil}
// something heavy or light (q 0..1) comes down at x, z: up = the foot tears free again, less of everything
function efStepFx(g,x,z,q,up){const k=(up?.4:1),s=.22+.8*q,v=(.6+1.6*q)*(up?.6:1),D=Math.hypot(x-P.x,z-P.z);let n=g.n*k*(.45+5.5*q);n=Math.floor(n+Math.random());
 if(n)efDust(x,z,n,s,v,.38+.17*q,g.d);if(g.c){let m=k*(.35+4*q);m=Math.floor(m+Math.random());if(m)efClods(x,z,m,.05+.5*q,1.5+1.1*q,g)}
 if(!g.x||D>45)return;const m=Math.floor(k*(1.2+6*q)*(D>25?.5:1)+Math.random());
 for(let i=0;i<m;i++){const a=Math.random()*6.283,w=efR(.3,1)*v,p=[x+Math.cos(a)*s*.5,.06,z+Math.sin(a)*s*.5];
  if(g.x==='splash'){efSp('dust','st',p,[Math.cos(a)*w*1.4,efR(1.2,2.6)*(.6+q),Math.sin(a)*w*1.4],efR(.035,.07)*(1+q),g.sc||[.86,.84,.9],.8,efR(.35,.6)*(1+.4*q),false,0,.4);if(i%3===0)efSp('kick','b',[p[0],s*.3,p[2]],[Math.cos(a)*w*.4,.3+.5*q,Math.sin(a)*w*.4],s*efR(.35,.6),g.sc||[.86,.84,.9],.32,efR(.25,.45),false,1.3,2,0)}
  else if(g.x==='spore')efSp('spore','b',p,[Math.cos(a)*w*.5,efR(.15,.5),Math.sin(a)*w*.5],efR(.05,.11),[.62,.95,.55],.8,efR(1.4,2.8),true,.3,1.4);
  else if(g.x==='glint')efSp('spark','st',p,[Math.cos(a)*w,efR(.8,2)*(.6+q),Math.sin(a)*w],efR(.02,.045),[.7,1,.92],.8,efR(.25,.5),true,0,.6);
  else if(g.x==='filings')efSp('dust','b',p,[Math.cos(a)*w*.35,efR(.35,1),Math.sin(a)*w*.35],efR(.018,.04)*(1+q),[.2,.18,.23],1,efR(1.2,2.6),false,0,.9); // iron filings do not fall back at once here: the ground itself is magnetic
  else efSp('spark','b',p,[Math.cos(a)*w*.4,efR(.4,1.3),Math.sin(a)*w*.4],efR(.025,.055),[1,.55,.16],1,efR(.7,1.6),true,0,.7)}}
// ---- walking: the loop position moved from e._ep to e.vp this frame, so every foot whose landing lies between has just come down ----
function efWalk(e,T){const t=e.t,k=EF_SET[t],s=EN[t],x=e.vx,z=e.vz,d=Math.hypot(x-P.x,z-P.z),far=d>70;if(!k||!s.g)return;
 if(s.fly){if(far||paused)return;const dt=Math.max(0,Math.min(.1,T-(e._et??T)));e._et=T;e._ew=(e._ew||0)+dt*(5+6*s.z);
  while(e._ew>1){e._ew--;if(!efFree(x,z))continue;const q=Math.random()*6.283,r=efR(.3,1)*(.6+.8*s.z),c=Math.cos(q),n=Math.sin(q),g=efGround(x+c*r,z+n*r);if(Math.random()<g.n)efSp(Math.random()<.5?'dust':'kick','b',[x+c*r,.3,z+n*r],[c*3.4,.12,n*3.4],efR(.3,.55)*(.6+.5*s.z),g.d,.3,efR(.8,1.3),false,1.5,1.6,Math.random()<.5?0:undefined);if(g.x&&Math.random()<.25)efStepFx({...g,n:0,c:null},x+c*r,z+n*r,.15,true)}return}
 const a=e._ep??e.vp,b=e.vp;e._ep=b;
 if(!EF_FEET[t].length){ // no legs: a trail, one piece after another, each laid along the way it really went
  const l=e._tr;if(!l||Math.hypot(x-l[0],z-l[1])>3){e._tr=[x,z];return}const L=Math.hypot(x-l[0],z-l[1]);if(far||L<k.half)return;const h=Math.atan2(z-l[1],x-l[0]),mx=(x+l[0])/2,mz=(z+l[1])/2;e._tr=[x,z];if(!efFree(mx,mz))return;const g=efGround(mx,mz);if(g.p)efPrint({...k,half:L},mx,mz,h,g.p);
  if(Math.random()<.35+.4*k.load){const sd=Math.random()<.5?-1:1,[px,pz]=efAt(mx,mz,h,0,sd*k.half*.45);efStepFx(g,px,pz,k.load*.35,true)}return}
 if(!(b>a)||b-a>.6||far||e.vs>.6)return;
 for(const[f,r,ph]of EF_FEET[t]){if(Math.floor(b+ph)>Math.floor(a+ph)){const[px,pz]=efAt(x,z,e.vh,f,r),fr=efFree(px,pz),g=fr?efGround(px,pz):null;if(typeof fgStep==='function'&&d<34)fgStep(e,px,pz,d,g);if(!fr)continue;
   if(g.p)efPrint(k,px,pz,e.vh,g.p*(.75+.25*k.load)*efR(.85,1));if(d<45||k.load>.4)efStepFx(g,px,pz,k.load)}
  // the foot tears free again: a little soil comes up with it
  if(Math.floor(b+ph-.5)>Math.floor(a+ph-.5)&&d<45&&Math.random()<.2+k.load){const[px,pz]=efAt(x,z,e.vh,f-k.step,r);if(efFree(px,pz))efStepFx(efGround(px,pz),px,pz,k.load,true)}}}
{const _e=enemy3;enemy3=function(e,T){_e(e,T);if(EF.ok&&e.vh!==undefined)efWalk(e,T)}}
// ---- dying ----
function efDie(t){const fb=t.nest&&!t.core?fbOf(t):null,k=fb?fb.k:t.nest?'fabricator':FOE_KIND[t.t],x=(t.nest?t.cx:t.x)*S,z=(t.nest?t.cy:t.y)*S;if(Math.hypot(x-P.x,z-P.z)>190)return;
 const S0=EF_SET[k],A0=FXD_HEAD.anim[k];if(EF.dead.length>45)EF.dead.shift();if(S0&&A0)EF.dead.push({k,x,z,y:!t.nest&&EN[t.t].fly?EH.fly-.15:0,h:t.nest?-t.x*.7:t.vh??t.hd,ph:t.nest?EF.T/FOE_SET.fabricator.loop+t.y*.13:t.vp??0,roll:!t.nest&&EN[t.t].fly?(t.vb||0)*.6:0,t:0,i:0,sd:Math.random()*9,lm:0,sh:0,fz:fb?fb.z-1:0});
 const s=S0?S0.sz:.6*(EN[t.t].z||1),y=t.nest?3.4*(fb?fb.z:1):eH(t);efDrops(x,y,z,Math.round(5+7*s),.06+.05*s,2.5+1.5*s);
 efSp('flash','b',[x,y,z],[0,0,0],.8*s+.3,[1,.55,.95],1,.2,true,1.6);for(let i=0;i<8+8*s;i++)efSp('spark','st',[x,y,z],[efR(-1,1)*5,efR(-.2,1)*5,efR(-1,1)*5],efR(.06,.12)*(1+s*.3),Math.random()<.4?[1,.9,1]:[1,.35,.9],1,efR(.3,.7),true,0,1)}
{const _h=hurt;hurt=function(t){const was=t.dead||(t.nest&&!nests.includes(t));if(!EF.ok||was)return _h.apply(this,arguments);_h.apply(this,arguments);if(t.dead||(t.nest&&!nests.includes(t)))efDie(t)}}
// ---- the glowing nerves short out: arcs jump between them, to the ground and into the air while the body falls and melts ----
// Arcs and flares are Photoshop pictures (fx_arc0-3, fx_flare). Their ends are real corners of the nerves, moved by the same baked
// bones as the body on screen, so they stay attached while it collapses.
const efHalf=h=>{const e=h>>10&31,m=h&1023;return(h&32768?-1:1)*(e?2**(e-15)*(1+m/1024):m*2**-24)};
const efSurge=(c,t)=>Math.max(0,Math.sin(t*5.3+c.sd*2))**4; // 0..1, a few times a second at most
// where nerve corner i of corpse c is now (world metres, lifted l off the skin)
function efSeam(c,i,l){const K=FOE.K[c.k],h=K.h,q=K.seams[i],B=h.B,d=Math.max(1e-4,Math.min(1,c.t/FXD_HEAD.anim[c.k].T))*(h.D-1),k=efS(d/5),w0=((c.ph%1+1)%1*h.F|0)%h.F,g0=h.F+Math.min(h.D-1,Math.round(d)),p=[0,0,0],n=[0,0,0];
 for(const[f,wf]of k<1?[[w0,1-k],[g0,k]]:[[g0,1]])for(let b=0;b<4;b++){const w=q[10+b]*wf;if(!w)continue;const o=(f*h.nb+q[6+b])*12;for(let r=0;r<3;r++){const m=o+r*4,x=efHalf(B[m]),y=efHalf(B[m+1]),z=efHalf(B[m+2]);p[r]+=w*(x*q[0]+y*q[1]+z*q[2]+efHalf(B[m+3]));n[r]+=w*(x*q[3]+y*q[4]+z*q[5])}}
 const nl=Math.hypot(...n)||1,ge=FOE_SET[c.k].gene||[0,0];if(ge[0])p[1]+=c.lm*.45*Math.max(0,Math.min(ge[0],p[1]));else{p[0]*=1+c.lm*.3;p[2]*=1+c.lm*.3}for(let r=0;r<3;r++)p[r]=(p[r]+n[r]/nl*(l+c.sh*ge[1]))*(1+(c.fz||0));const a=c.roll*Math.max(0,1-c.t*4),ca=Math.cos(a),sa=Math.sin(a),y=ca*p[1]-sa*p[2],z=sa*p[1]+ca*p[2],s=EF_SET[c.k],m1=FXD_HEAD.anim[c.k].melt[1];
 const[X,Z]=efAt(c.x,c.z,c.h,p[0],z);return{p:[X,Math.max(.03,c.y-s.sink*efS((c.t-m1+.35)/1.05)+y),Z],n:n.map(x=>x/nl)}}
function efArcMove(q,dt){const a=q.at;q.p=efSeam(a.c,a.i,a.l).p;q.b=a.j>=0?efSeam(a.c,a.j,a.l).p:a.g?a.g:q.p.map((x,i)=>x+a.o[i]);if((a.f-=dt)<0){a.f=efR(.025,.06);q.k='arc'+(Math.random()*4|0);q.a=efR(.55,1.15)}}
// one arc from nerve i: kind 0 to another nerve, 1 to the ground, 2 out into the air
function efArc(c,kind,big){const S_=FOE.K[c.k].seams,z=EF_SET[c.k].sz,l=.03*z,e=eye();let i=0,A=null,bs=-9;
 for(let n=0;n<4;n++){const j=Math.random()*S_.length|0,q=efSeam(c,j,l),v=zhN(e.map((x,r)=>x-q.p[r])),s=v[0]*q.n[0]+v[1]*q.n[1]+v[2]*q.n[2]+efR(0,.5);if(s>bs){bs=s;i=j;A=q}} // mostly on the side that can be seen
 const at={c,i,j:-1,l,f:efR(.03,.06)};let b;
 if(kind===0){let bd=1e9;const want=z*efR(.5,big?2.4:1.4);for(let n=0;n<7;n++){const j=Math.random()*S_.length|0,p=efSeam(c,j,l).p,e=Math.abs(Math.hypot(p[0]-A.p[0],p[1]-A.p[1],p[2]-A.p[2])-want);if(j!==i&&e<bd){bd=e;b=p;at.j=j}}}
 else if(kind===1){const q=Math.random()*6.283,r=efR(.3,1.3)*z+A.p[1]*.25;b=at.g=[A.p[0]+Math.cos(q)*r,.03,A.p[2]+Math.sin(q)*r]}
 else{const L=z*efR(.5,big?1.7:1.1);at.o=[A.n[0]*L+efR(-.5,.5)*L,Math.abs(A.n[1])*L+efR(.1,.7)*L,A.n[2]*L+efR(-.5,.5)*L];b=A.p.map((x,k)=>x+at.o[k])}
 const len=Math.hypot(b[0]-A.p[0],b[1]-A.p[1],b[2]-A.p[2]);if(len<.12)return;efSp('arc'+(Math.random()*4|0),'ab',A.p,[0,0,0],Math.min(len*.32,.55*z)*(Math.random()<.5?-1:1),[1,1,1],1,efR(.09,.24),true);
 const s=EF.sp[EF.sp.length-1];s.b=b;s.at=at;s.near=.3*z;
 efSp('flare','b',A.p,[0,0,0],z*efR(.22,.45)*(big?1.5:1),[1,1,1],1,efR(.07,.16),true,.5);
 if(kind===1){efSp('flare','b',[b[0],.06,b[2]],[0,0,0],z*.16,[1,1,1],.9,.1,true,.6);if(Math.random()<.4)efSp('dust','b',[b[0],.1,b[2]],[0,.3,0],.16*z,EF_DUST,.35,.6,false,1.5,1)}
 if(Math.random()<.6)for(let n=0;n<3;n++)efSp('spark','st',kind===1?b.slice():A.p.slice(),[A.n[0]*2+efR(-2,2),efR(.4,3),A.n[2]*2+efR(-2,2)],efR(.03,.06)*(1+z*.4),Math.random()<.5?[1,.9,1]:[1,.4,.92],1,efR(.25,.6),true,0,1)}
function efNerves(c,t,dt,m0,m1){if(!EF.tex_||dt<=0||t>m1+1.1)return;const D=Math.hypot(c.x-P.x,c.z-P.z);if(D>95)return;const z=EF_SET[c.k].sz,sg=efSurge(c,t),fade=t<m1-.2?1:Math.max(0,1-(t-m1+.2)/1.3);
 c.nv=(c.nv||0)+dt*(t<.3?80:(24+44*sg)*fade)*(.8+.45*z)/Math.max(1,EF.dead.length/5)*(D>45?.5:1);
 while(c.nv>1){c.nv--;const r=Math.random();efArc(c,r<.55?0:r<.78&&(EF.sp.length%3||c.y<1)?1:2,t<.3||sg>.6)}
 // the light it throws on the soil
 if((c.nl=(c.nl||0)-dt)<0){c.nl=efR(.05,.11);const a=(t<.3?1:.45+.55*sg)*fade;if(a>.05)dlFlash([c.x+efR(-.5,.5)*z,.5+.6*z,c.z+efR(-.5,.5)*z],3+4*z,DL_MAG,a*.9,.14)}}
// one frame: queue bodies, puddles and droplets for the mirror shader, move the sprites. Runs with zhDraw inside render()
function efStep(T){EF.T=T;if(!EF.ok){if(!EF.bad&&FOE.ok&&ZH.ok&&typeof FXD_HEAD!=='undefined')try{efInit()}catch(e){EF.bad=1;console.error('enemy effects off:',e)}return}
 EF.tex_=ZH.tex.arc0&&ZH.tex.arc1&&ZH.tex.arc2&&ZH.tex.arc3&&ZH.tex.flare;
 if(EF.hq!==hq){EF.hq=hq;EF.dead=[];EF.drops=[];EF.sp=[];EF.n=0;gl.bindBuffer(gl.ARRAY_BUFFER,EF.vb);gl.bufferData(gl.ARRAY_BUFFER,EF_MAX*32,gl.DYNAMIC_DRAW)}
 const now=performance.now()/1000,dt=(paused?0:Math.min(.05,now-(EF.last||now)))*(typeof speed==='number'?Math.max(1,speed):1);EF.last=now;EF.day=skyState(T).day;
 for(const c of EF.dead){const A=FXD_HEAD.anim[c.k],s=EF_SET[c.k],[m0,m1]=A.melt;c.t+=dt;const t=c.t;
  while(c.i<A.hits.length&&A.hits[c.i][0]<=t){const[,f,l,p]=A.hits[c.i++],[hx_,hz]=efAt(c.x,c.z,c.h,f,-l),q=Math.min(1.6,.35+p*.45);if(!efFree(hx_,hz))continue;const g=efGround(hx_,hz);efStepFx(g,hx_,hz,Math.min(1,q*.75));efDrops(hx_,.15+q*.2,hz,Math.round(2+q*4),.04+q*.06,1.4+q*1.6)}
  const under=m1+.7;if(t<under){const off=Math.min(1,1.6*Math.max(0,1-t/(m0+.8*(m1-m0)))),g=t<.12?2.4:off*(Math.sin(t*37+c.sd)*Math.sin(t*23+c.sd*3)>-.25*off?1.05+1.1*efSurge(c,t):.3);
   {const f=DL_FOE[c.k==='fabricator'?'nest':c.k]||DL_FOE.crawl;dlHold([c.x,c.y+Math.max(.35,f[0]*Math.max(.2,off)),c.z],f[1],DL_MAG,f[2]*Math.min(1.8,g)*.4*Math.min(1,(under-t)*2))} // real light that follows its glow (06-lights.js)
   FOE.e=[0,c.fz||0,0,0];foeAdd(c.k,c.x,c.y-s.sink*efS((t-m1+.35)/1.05),c.z,c.h,c.ph,0,c.roll*Math.max(0,1-t*4),t<.1?.6:0,g,Math.max(1e-4,Math.min(1,t/A.T)),c.lm,c.sh);FOE.e=[0,0,0,0]}
  efNerves(c,t,dt,m0,m1);
  const a=m0+.45*(m1-m0),end=m1+s.stay,up=efS((t-a)/(m1-a+.4)),dry=efS((end-t)/4);if(up>0&&dry>0)foeAdd(s.puddle||'puddle_'+c.k,c.x,.012,c.z,c.h,Math.max(.02,up*dry),0,0,0,0,-(.72+.28*up)*(.86+.14*dry)*(s.pk||1)*(1+(c.fz||0)));
  if(t>m1&&!c.st){c.st=1;const B=EF_STAIN[c.k],[px,pz]=efAt(c.x,c.z,c.h,B[0],B[1]);efSp('stain','fl',[px,.016,pz],[0,0,0],B[2],[1,1,1],.8,s.stay+22,false)}
  if(t>end)c.gone=1}
 EF.dead=EF.dead.filter(c=>!c.gone);
 for(const d of EF.drops){d.t-=dt;if(!d.g){d.v[1]-=9.8*dt;for(let i=0;i<3;i++)d.p[i]+=d.v[i]*dt;d.b+=d.w*dt;if(d.p[1]<=.01){d.p[1]=.01;d.g=1e-3}}else d.g+=dt;const f=d.g?1-.82*efS(d.g/.16):1,s=d.s*(d.g?1+.5*efS(d.g/.16):1)*efS(d.t/.7);if(s>.004)foeAdd(d.k,d.p[0],d.p[1],d.p[2],d.a,f,d.g?0:d.b,0,0,0,-s)}
 EF.drops=EF.drops.filter(d=>d.t>0);
 for(const q of EF.sp){q.t-=dt;if(q.at)efArcMove(q,dt);for(let i=0;i<3;i++)q.p[i]+=q.v[i]*dt;if(q.mode==='st'){q.v[1]-=7*dt;if(q.p[1]<.02){q.p[1]=.02;q.v[1]*=-.35}}if(q.drag){const f=Math.exp(-q.drag*dt);for(let i=0;i<3;i++)q.v[i]*=f}}EF.sp=EF.sp.filter(q=>q.t>0)}
// middle of each puddle (forward, right) and its reach, metres
// the three first are the puddles' own; grown bodies borrow the nearest one, scaled
const EF_STAIN={stalker:[1.5,-.2,1.9],wraith:[4.1,-.1,2.4],colossus:[.85,.2,3.7],fabricator:[.5,-.4,5.4]};
{const _z=zhDraw;zhDraw=function(T){_z(T);efStep(T)};const _d=drawFoes;drawFoes=function(SKY,fog,fd){if(EF.ok)efPrints(SKY);_d(SKY,fog,fd)};
 const _f=flush;flush=function(L,tr,scr=false){_f(L,tr,scr);if(L!==''||!tr||scr||!EF.sp.length)return;const k=ZH.sp;ZH.sp=EF.sp;try{zhSprites()}catch(e){if(!EF.err)console.warn('enemy sprites:',EF.err=e.message)}ZH.sp=k}}
