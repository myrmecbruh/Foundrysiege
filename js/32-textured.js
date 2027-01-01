// ---------- textured steel modules ----------
// Draws the Blender-made pieces for frames, modules, belts, routers and junctions. There are no old block models any more (v1.65):
// the loading screen waits for every picture, and ghosts and placement previews are the same models, tinted and see-through.
// Mesh space = slot space: x across, y along (front is the far y end), z up, 1 unit = one slot. Belts fill one 1 m lane.
const TXR={R:{},C:{},on:true,done:false,pend:0,q:{},qg:{},P:null,vao:{},tex:{},ib:null,flat:null};
const TXV={relay:[[0,0,0]],battery:[[0,0,0]],in:[[0,0,0]],out:[[0,0,0]],beacon:[[0,0,0]],sw:[[0,0,0]],repair:[[0,0,0]],speed:[[0,0,0],[0,1,0]],armor:[[0,0,0],[1,0,0]],
 press:[[0,0,0],[0,1,0],[0,2,0],[1,1,0]],drawer:[[0,0,0],[1,0,0],[0,0,1]]};
{const bx=(a,b,c,d,e,f)=>{const o=[];for(let z=e;z<f;z++)for(let y=c;y<d;y++)for(let x=a;x<b;x++)o.push([x,y,z]);return o};
 Object.assign(TXV,{gencore:bx(0,2,0,2,0,1).concat([[0,0,1],[0,1,1]]),store:bx(0,2,0,2,0,1),fan:bx(0,2,0,1,0,2),filter:bx(0,2,0,3,0,2),dish:bx(0,2,1,2,0,2).concat(bx(0,2,0,3,2,4)),gun:bx(0,2,0,2,0,1),arc:bx(0,2,0,3,0,1).concat([[1,0,1],[0,2,1]]),
  drill:bx(0,2,0,2,0,1),furnace:bx(0,2,0,2,0,1).concat([[0,0,1],[1,0,1],[0,1,1],[1,0,2]]),arm:bx(0,2,0,1,0,1).concat(bx(0,2,2,3,0,1),bx(0,2,0,3,1,2))});
 // the assembler is now a gantry over a tunnel, so its slots follow the model; its preset sends products out above the bench
 const rz=v=>[-v[1],v[0],v[2]],nrm=vs=>MODNORM(vs);let v=TXV.arm;MOD.arm.v=TXV.arm;MOD.arm.or=[nrm(v),nrm(v.map(rz))];MOD.arm.d='Builds parts, ammo and circuits (click it to pick the recipe). A gantry bench: the gap under it stays free for other modules.';
 PRESET.asm.m=[['in',[[0,0,0]],'back'],['in',[[1,0,0]],'back'],['arm',TXV.arm.map(c=>[c[0],c[1]+1,c[2]])],['out',[[1,3,2]],'front']]}
const txName=k=>k==='in'?'port_in':k==='out'?'port_out':k;
// modules whose mouth is flush with the frame's side
const TXPORT={in:1,out:1};
// set by 93-pipes.js and 94-heat.js: [glow, lamp] of a water module, how its moving part turns, how red a hot machine is
let txLook=()=>null,txTurn=(m,A)=>A,txHeat=()=>0;
const TXFRONT={in:1,out:1,armor:1,sw:1,filter:1,fan:1,battery:1,repair:1,beacon:1};
// how this module is turned: the turn that covers its slots, keeps it upright if it can, faces outwards and is not mirrored if there is a choice
// turns plus their mirror images: a flipped frame mirrors handed shapes like the furnace, which no turn alone can match (v1.62)
const TXROT=ROT24.concat(ROT24.map(R=>R.map(r=>[-r[0],r[1],r[2]])));
function txR(b,m){if(m._tk===m.vx&&m._tf===m.face)return m._T;m._tk=m.vx;m._tf=m.face;m._T=null;if(!TXV[m.k])return null;txFit(b,m,m.k==='arm');if(!m._T&&m.k!=='arm')txFit(b,m,true);return m._T}
// box=true: fit the model anywhere inside the module's bounding box (older saves and blueprints can hold an older outline, v1.62)
function txFit(b,m,arm){const base=TXV[m.k];if(!arm&&base.length!==m.vx.length)return;
 const cb=bbC(base),cw=bbC(m.vx),set=new Set(m.vx.map(v=>v.join()));if(arm){const r=[0,1,2].map(i=>m.vx.map(v=>v[i])),q=i=>[Math.min(...r[i]),Math.max(...r[i])];for(let x=q(0)[0];x<=q(0)[1];x++)for(let y=q(1)[0];y<=q(1)[1];y++)for(let z=q(2)[0];z<=q(2)[1];z++)set.add([x,y,z].join())} /* older blueprints hold the old arm outline */ let n=null;if(m.face>=0)n=m.face===4?[0,0,1]:[DX[m.face],DY[m.face],0];else if(TXFRONT[m.k])n=outN(b,m);if(m.k==='filter'){const d=fdim(b),o=[[0,1,0],[0,-1,0],[1,0,0],[-1,0,0]].filter(q=>{const i=q[0]?0:1,s=q[i],e=m.vx.map(v=>v[i]),len=Math.max(...e)-Math.min(...e);return len===2&&(s>0?Math.max(...e)===d[i]-1:Math.min(...e)===0)});if(o.length)n=o[0]}let bs=-1e9;
 for(const R of TXROT){if(!base.every(v=>{const p=rv(R,[v[0]+.5-cb[0],v[1]+.5-cb[1],v[2]+.5-cb[2]]);return set.has([p[0]+cw[0]-.5,p[1]+cw[1]-.5,p[2]+cw[2]-.5].map(Math.round).join())}))continue;
  const up=R[2][2],fr=n?R[0][1]*n[0]+R[1][1]*n[1]+R[2][1]*n[2]:0,det=R[0][0]*(R[1][1]*R[2][2]-R[1][2]*R[2][1])-R[0][1]*(R[1][0]*R[2][2]-R[1][2]*R[2][0])+R[0][2]*(R[1][0]*R[2][1]-R[1][1]*R[2][0]);
  const s=fr*(m.face===4?9:3)+up*4+det*.5;if(s>bs+1e-6){bs=s;m._T={R,cb,cw}}}}
// every set of model pictures goes through these: up to 4 tries, and the loading screen stays up until all have settled (v1.65)
async function txRetry(f,name){for(let t=0;;t++){try{return await f()}catch(e){if(t>=3){console.error('model pictures failed: '+name,e);return undefined}console.warn(e.message+', retrying');await new Promise(r=>setTimeout(r,1500*(t+1)))}}}
function txWait(p){TXR.pend++;Promise.resolve(p).catch(()=>{}).then(()=>{TXR.pend--;if(!TXR.pend)TXR.done=true;if(window.__ldCheck)window.__ldCheck()})}
// ---- what can wait (v2.27) ----
// The loading screen only waits for what stands there at the start (TXL.first). Every other set of pictures (txSet), and the data files given to txLateJs, come while you play:
// in the order they were asked for, two at a time, and at once as soon as something wants to draw them (txOK). A saved game's own machines count as first.
// With ?all in the address everything is waited for, as the tests do. n: how many are still to come, v: goes up with each that arrives, of: module -> set, where the names differ.
const TX_SMALL=matchMedia('(pointer:coarse)').matches;
const TXL={on:false,all:/[?&]all\b/.test(location.search),n:0,v:0,busy:0,q:[],j:{},of:{},up:Promise.resolve(),first:new Set(['frame','belt','curve','port_in','port_out','drill','furnace','gun','fab','scr']),sv:''};
try{TXL.sv=localStorage.getItem('fs-save1')||''}catch(e){}
// On phones a set of pictures (lazy) is not fetched until something wants to draw it: all of them together are over a gigabyte, and the browser then loads the page anew (v3.12)
function txLate(name,f,lazy){if(TXL.all)return txWait(f());if(lazy&&TX_SMALL){TXL.j[name]={name,f,st:0,lazy};return}TXL.n++;const j=TXL.j[name]={name,f,st:0,lazy,q:1};TXL.q.push(j);if(TXL.on)txNext()}
function txRun(j){MEM.room(j.lazy?8:0);j.st=1;TXL.busy++;Promise.resolve().then(j.f).catch(e=>console.error('late files:',e)).then(()=>{j.st=2;TXL.busy--;TXL.n--;TXL.v++;txNext()})}
// sets nobody has asked for yet come one by one with a pause between them, so they don't take from the first minutes of play (v3.24)
function txNext(){if(TXL.hold||TXL.nap)return;while(TXL.busy<2){const j=TXL.q.shift();if(!j)return;if(j.st)continue;txRun(j);if(j.lazy){TXL.nap=1;setTimeout(()=>{TXL.nap=0;txNext()},500);return}}}
function txWant(k){if(!TXL.on)return;const j=TXL.j[TXL.of[k]||k];if(j&&!j.st){if(j.lazy&&!j.q)TXL.n++;txRun(j)}}
// a set that is thrown away to save memory (00-memory.js) is asked for again like one that never came; what the HQ and the first machines wear stays
const TX_KEEP=new Set(TXL.first);
function txSet(name,f,keys=[name]){MEM.add(name,()=>{const d=Object.getOwnPropertyDescriptor(TXR.tex,name);return d&&d.value},TX_KEEP.has(name)?null:()=>{delete TXR.tex[name];TXL.j[name]={name,f,st:0,lazy:1}});if(TXL.first.has(name)||keys.some(k=>TXL.sv.includes('"'+k+'"')))txWait(f());else txLate(name,f,1)}
function txLateJs(src,f){txLate(src,()=>txRetry(()=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>{e.remove();no(new Error('missing '+src))};document.head.appendChild(e)}).then(()=>TXL.turn()).then(f),src))}
// one big upload to the graphics card at a time, with a few frames between them
TXL.turn=()=>TXL.up=TXL.up.then(()=>new Promise(r=>setTimeout(r,50)));
// the next picture drawn (or a tenth of a second, if none is)
const txFrame=()=>new Promise(r=>{const t=setTimeout(r,100);requestAnimationFrame(()=>{clearTimeout(t);r()})});
// Puts a decoded picture on the card a strip at a time, one strip of 2 MB a frame, as a 2048 picture in one go costs a whole frame (v3.24). Use this for every picture that comes while you play. Closes b
function txUp(b,unit=gl.TEXTURE7){const T=gl.TEXTURE_2D,w=b.width,h=b.height,on=(t,f)=>{const u=gl.getParameter(gl.ACTIVE_TEXTURE);gl.activeTexture(unit);gl.bindTexture(T,t);f();gl.activeTexture(u)};
 const p=TXL.up.then(async()=>{const t=gl.createTexture(),an=gl.getExtension('EXT_texture_filter_anisotropic'),n=Math.max(64,Math.floor(524288/w));await txFrame();
  on(t,()=>{gl.texStorage2D(T,Math.floor(Math.log2(Math.max(w,h)))+1,gl.RGBA8,w,h);gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameteri(T,an.TEXTURE_MAX_ANISOTROPY_EXT,8)});
  for(let y=0,m=n;y<h;){on(t,()=>{gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y);gl.texSubImage2D(T,0,0,y,w,Math.min(m,h-y),gl.RGBA,gl.UNSIGNED_BYTE,b);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0)});y+=m;const t0=performance.now();await txFrame();m=performance.now()-t0>50?n*4:n} /* long frames: bigger strips, or it would take for ever */
  b.close();on(t,()=>gl.generateMipmap(T));return t});TXL.up=p.catch(()=>{});return p}
// the loading screen is gone (index.html)
window.__ldDone=()=>{if(TXL.on)return;TXL.on=true;TXL.sv='';const o=['items','cable','stilts','bpack','wall'],p=j=>/^js\/99-(hammer|tide|mothership)/.test(j.name)?-2:j.name.startsWith('tx/')?-1:o.includes(j.name)?o.indexOf(j.name):9;TXL.q.sort((a,b)=>p(a)-p(b));txNext()};
// one picture as a texture. size(s): shrink to this on phones. Late ones are decoded off the main thread, so they don't stop the game
function txPic(url,cap,unit){const an=gl.getExtension('EXT_texture_filter_anisotropic'),up=(src,flip)=>{const t=gl.createTexture();gl.activeTexture(unit||gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0);return t};
 if(TXL.on)return fetch(url).then(r=>{if(!r.ok)throw new Error('missing picture '+url);return r.blob()}).then(b=>createImageBitmap(b,Object.assign({premultiplyAlpha:'none',imageOrientation:'flipY'},cap?{resizeWidth:cap,resizeHeight:cap}:{}))).then(b=>txUp(b,unit));
 return new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{let src=i;if(cap){src=document.createElement('canvas');src.width=src.height=cap;src.getContext('2d').drawImage(i,0,0,cap,cap)}ok(up(src,true))};i.onerror=()=>no(new Error('missing picture '+url));i.src=url})}
// how far a model reaches from its corner, for camSees; belts bend round a curve in the shader, cables hang
function txReach(key,u8,off,n){if(/^(cable|drone|ladder|imp|tier2|tier3)/.test(key))return;const v=new DataView(u8.buffer),lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];let r=0;for(let i=0;i<n;i++){const a=off+i*16;for(let j=0;j<3;j++){const q=v.getInt16(a+j*2,true)/8192;if(q<lo[j])lo[j]=q;if(q>hi[j])hi[j]=q}r=Math.max(r,v.getInt16(a,true)**2+v.getInt16(a+2,true)**2+v.getInt16(a+4,true)**2)}TXR.C[key]=lo.map((q,j)=>(q+hi[j])/2);TXR.R[key]=Math.sqrt(r)/8192+(/^(belt|curve)/.test(key)?2:0)}
function txInit(){
 const raw=atob(TXB64),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,u8,gl.STATIC_DRAW);TXR.ib=gl.createBuffer();
 for(const k in TXM)TXM[k].m.forEach(([off,n],i)=>{if(!n)return;const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);
  for(const[l,c,t,nr,o]of[[0,3,gl.SHORT,false,0],[1,1,gl.UNSIGNED_BYTE,false,6],[2,3,gl.BYTE,true,8],[3,2,gl.UNSIGNED_SHORT,true,12]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,nr,16,off+o)}
  gl.bindBuffer(gl.ARRAY_BUFFER,TXR.ib);for(let j=0;j<5;j++){gl.enableVertexAttribArray(4+j);gl.vertexAttribPointer(4+j,4,gl.FLOAT,false,80,j*16);gl.vertexAttribDivisor(4+j,1)}gl.bindVertexArray(null);TXR.vao[k+i]=[a,n];txReach(k+i,u8,off,n)});
 const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in float aL;layout(location=2)in vec3 aN;layout(location=3)in vec2 aU;layout(location=4)in vec4 m0;layout(location=5)in vec4 m1;layout(location=6)in vec4 m2;layout(location=7)in vec4 m3;layout(location=8)in vec4 iA;
uniform mat4 uVP;${LIFT_GLSL}out vec3 vN,vW,vQ;out vec2 vU;flat out vec4 vA;flat out float vL,vC,vO,vP;flat out vec2 vDk;
void main(){vDk=m3.w>2.5?vec2(m0.w,m1.w):vec2(0.);vec3 p=aP/8192.;vQ=p;vec3 q=p;float cl=m3.w>2.5?0.:m0.w;if(cl>.5&&cl<1.5)q.y=p.y-m1.w;else if(cl>1.5){float a=m1.w*1.5707963;vec2 c=vec2(1.,1.),d=p.xy-c;q.xy=c+vec2(cos(a)*d.x-sin(a)*d.y,sin(a)*d.x+cos(a)*d.y);}
 vQ=q;vC=cl;mat3 M=mat3(m0.xyz,m1.xyz,m2.xyz);vec3 w=M*q+m3.xyz;float up=gH(w.xz);w.y+=up;if(m3.w>3.5&&m3.w<4.5)vDk.x+=up;vW=w;mat3 I=mat3(m0.xyz/dot(m0.xyz,m0.xyz),m1.xyz/dot(m1.xyz,m1.xyz),m2.xyz/dot(m2.xyz,m2.xyz));vN=I*aN;vU=m3.w>4.5?(aU*.96+.02+vec2(m0.w,m1.w))*.25:aU;vA=iA;vL=aL;vO=m2.w;vP=m3.w;gl_Position=uVP*vec4(w,1.);}`;
 const FS=`#version 300 es
precision highp float;in vec3 vN,vW,vQ;in vec2 vU;flat in vec4 vA;flat in float vL,vC,vO,vP;flat in vec2 vDk;uniform vec3 uL,uLC,uCam,uFog,uSky,uGnd;uniform float uFD;uniform sampler2D uC,uNr,uM;out vec4 o;
${DL_GLSL}float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.5+vn(p*2.03)*.3+vn(p*4.1)*.2;}
vec3 bcC(float w){return w<4.5?vec3(.4,.9,1.):w<5.5?vec3(1.,.97,.9):w<6.5?vec3(1.,.82,.22):w<7.5?vec3(1.,.5,.12):w<8.5?vec3(1.,.2,.13):vec3(.35,1.,.4);} // beacons: BC in 21-gaps.js
void main(){if(vP>3.5&&vP<4.5&&vW.y>vDk.x)discard;if(vC>.5&&vC<1.5&&(vQ.y<0.||vQ.y>1.))discard;if(vC>1.5){vec2 d=vec2(1.)-vQ.xy;if(d.x<0.||d.y<0.)discard;}
 vec3 b=texture(uC,vU).rgb,nr=texture(uNr,vU).rgb,mm=texture(uM,vU).rgb;vec3 V=normalize(uCam-vW),dx=dFdx(vW),dy=dFdy(vW),fn=normalize(cross(dx,dy));if(dot(fn,V)<0.)fn=-fn;vec3 n=normalize(vN);if(dot(n,fn)<0.)n=-n;
 vec2 ux=dFdx(vU),uy=dFdy(vU);vec3 py=cross(dy,n),px=cross(n,dx),T=py*ux.x+px*uy.x,B=py*ux.y+px*uy.y;float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));vec3 t;t.xy=(nr.xy*2.-1.)*1.25;t.z=sqrt(max(.05,1.-dot(t.xy,t.xy)));n=normalize(T*im*t.x+B*im*t.y+n*t.z);
 float bg=vA.w>11.5?.3:1.,dm=vA.w>11.5?clamp(vA.w-12.,0.,1.):vA.w>9.5?clamp(vA.w-10.,0.,1.):0.,so=0.,em=0.;if(dm>0.){so=smoothstep(.62-dm*.42-(1.-bg)*.1,.72-dm*.42+(1.-bg)*.1,fb(vW*1.6*bg))*(bg<1.?.45+.5*fb(vW*3.1):1.); /* 12 and up: a big ship, wide streaks of soot */ vec3 ht=mix(vec3(.55,.4,.2),vec3(.22,.27,.55),fb(vW*.8+7.));b=mix(b*mix(vec3(1.),ht*1.7,.4*dm),vec3(.02,.018,.016),so);em=max(smoothstep(.66,.72,fb(vW*2.6+3.))*so,smoothstep(.12,.5,mm.y)*.8);}
 float ro=mix(clamp(nr.z,.12,1.),1.,so*.7),me=mm.x*(1.-so),d=max(dot(n,uL),0.);vec3 H=normalize(uL+V),r=reflect(-V,n);b*=vA.x;
 vec3 hemi=mix(uGnd,uSky,n.y*.5+.5);vec3 c=b*(hemi*.8+d*uLC*.85)*mix(1.,.68,me);
 float hz=exp(-abs(r.y)*mix(6.,2.5,ro));vec3 env=mix(uGnd*.7,uSky*1.25,smoothstep(-.35*ro-.05,.35*ro+.1,r.y))+uFog*hz*.2;float fr=pow(1.-max(dot(n,V),0.),5.);vec3 f0=mix(vec3(.05),min(b*1.35,vec3(1.)),me);
 c+=env*(f0+(1.-ro)*fr*.4)*(1.-ro*.55)*.48;float pw=2./(ro*ro*ro*ro+.0015);pw=min(pw,260.);c+=uLC*d*pow(max(dot(n,H),0.),pw)*(f0+.04)*min((pw+8.)*.03,1.5);
 if(vO>1.2)c*=.55;if(uPn>0){vec3 ps;vec3 pd=ptL(vW,n,V,min(pw,90.),ps);c+=b*pd*mix(1.,.6,me)+ps*(f0+.04)*min((min(pw,90.)+8.)*.035,1.4);}c+=b*(vO*min(mm.z*mm.z,.55))*vec3(1.,.82,.58); /* baked lamp light, only the HQ sets vO; above 1.2 = indoors, half the sky */
 float e=dm>0.?0.:smoothstep(.12,.5,mm.y);if(vL>.5){vec3 lc=vA.w>3.5&&vA.w<9.5?bcC(vA.w):vA.w<.5?vec3(.15,.16,.18):vA.w<1.5?vec3(1.,.7,.2):vA.w<2.5?vec3(.3,1.,.45):vec3(1.,.2,.15);c=mix(lc*(.35+.5*hemi),lc*1.2,step(.5,vA.w)*.9);}else {vec3 gb=vA.w>3.5&&vA.w<9.5?bcC(vA.w)*max(b.r,max(b.g,b.b)):b;c=mix(c,mix(gb*.28,gb*1.35+.08,clamp(vA.y,0.,1.)),e);}
 if(vP>3.5&&vP<4.5)c+=vec3(1.,.62,.22)*1.6*smoothstep(.028,0.,vDk.x-vW.y); // 70-fab.js: hot edge of an item being built up
 if(vP>4.5){vec2 q=vQ.xz+.5;float on=step(.01,vA.x),l=dot(b,vec3(.33))/max(vA.x,.01),lit=step(q.y,vA.y),ed=smoothstep(.0,.05,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));vec3 s=mix(vec3(l)*vec3(.28,.42,.46),texture(uC,vU).rgb*.95,lit)*vA.x;
  s+=vec3(1.,.72,.3)*smoothstep(.014,.0,abs(q.y-vA.y))*step(.01,vA.y)*step(vA.y,.99)*vA.x*.8;s*=(.86+.14*sin(q.y*330.))*(.35+.65*ed);c=mix(vec3(.012,.016,.02),s,on)*(1.-.35*smoothstep(.2,.6,nr.z))+env*(.03+fr*.3+.26*smoothstep(.13,.45,nr.z))+uLC*d*(min(pow(max(dot(n,H),0.),pw)*(pw+8.)*.0016,.5)+.22*smoothstep(.13,.45,nr.z)*pow(max(dot(n,H),0.),14.));} // 70-fab.js: a screen, lit from below up to vA.y; smears and dust on its glass catch the light (scr_n: models/surface_maps)
 if(vP<3.5&&vDk.x!=0.){float q=(abs(vDk.x)<1.5?vW.x:vW.z)-vDk.y;c*=1.-smoothstep(.06,.42,q*sign(vDk.x));} // a belt item inside a port, as in 07-gl.js
 if(vP>1.5&&vP<2.5&&vQ.x>.1&&vQ.x<.9&&vQ.z>.16&&vQ.z<.8&&vQ.y>.38)c*=1.-smoothstep(.06,.42,1.-vQ.y); // the tunnel of a port fades to black
 c=mix(c,vec3(1.,.31,.25)*(.4+.6*dot(c,vec3(.33))+.2),vA.z>.9?0.:max(vA.z,0.));if(dm>0.)c+=vec3(1.,.3,.05)*em*vA.y*2.2;float f=1.-exp(-pow(uFD*length(uCam-vW),2.)),al=1.;
 if(vA.z<-.5){float g=-vA.z,id=floor(g);al=1.-pow(1.-fract(g),2.3);/* a ghost shows one layer of itself since v3.32, so that one is denser */vec3 tc=id<1.5?vec3(.6,.76,.9):id<2.5?vec3(.4,1.,.5):id<3.5?vec3(1.,.3,.25):id<4.5?vec3(1.,.84,.2):id<5.5?vec3(.46,.86,.08):id<6.5?vec3(.16,.6,1.):id<7.5?vec3(.62,.26,1.):id<8.5?vec3(.92,.02,.22):id<9.5?vec3(1.,.5,.05):vec3(1.);c=mix(c,tc*(.5+.8*dot(c,vec3(.33))),.6)+tc*.12;} // ghost / preview tint
 if(vA.z<-19.5){float fz=pow(1.-max(dot(n,V),0.),3.),dt=pow(clamp(mm.z,0.,1.),.75);vec3 rf=env*(.5+1.6*fz)+uLC*d*pow(max(dot(n,H),0.),160.)*3.;float rl=dot(rf,vec3(.33));al=clamp(.15+dt*.75+fz*.5+rl*.45,0.,.92);c=mix(vec3(.30,.62,.58)*(hemi*.7+d*uLC*.12)+rf*1.3,b*(hemi*.85+d*uLC*.7),clamp(dt*1.1/max(al,.01),0.,1.)*.85)*mix(.5,1.,step(.5,vA.x));} // glass (txGlass): the dirt on it covers, the rest only mirrors
 if(vA.z>.9){al=0.;f=0.;if(vA.z>1.5){vec3 tc=vA.z<2.5?vec3(.22,1.,.4):vA.z<3.5?vec3(1.,.64,.12):vA.z<4.5?vec3(1.,.2,.14):vA.z<5.5?vec3(.36,.56,1.):vec3(1.,.86,.2);c=tc*(.16+1.1*dot(c,vec3(.33))+.35*pow(1.-max(dot(n,V),0.),3.));}} // view modes: 90-views.js
 o=vec4(mix(c,uFog,clamp(f,0.,1.)),al);}`;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 TXR.u={};for(const n of['uVP','uL','uLC','uCam','uFog','uSky','uGnd','uFD','uC','uNr','uM','uPn','uPp','uPc'])TXR.u[n]=gl.getUniformLocation(p,n);TXR.P=p;
 const ks=['frame','belt','curve','port_in','port_out',...Object.keys(TXM)].filter((k,i,a)=>a.indexOf(k)===i);for(const k of ks)txSet(k,async()=>{TXR.tex[k]=await txRetry(()=>Promise.all(['c','n','m'].map(s=>txPic('tx/'+k+'_'+s+'.jpg',TX_SMALL&&s!=='m'?512:0))),k)},[k,k.replace('port_','')])}
const txOK=k=>{const t=TXR.tex[k];if(t){t.u=MEM.t;return true}txWant(k);return false};
// ghost tint for txPut: 0 = solid; else -(colour + alpha): colour 1 steel (ghost frame), 2 green (preview fits), 3 red (preview doesn't fit), 4.. module families
let TXG=0;// built ghosts wear the colour of their module's family: 4.. in 98-unpowered.js
let txFam=k=>1;const txTintF=(k,a)=>-(txFam(k)+Math.min(.95,Math.max(.05,a)));
const txTint=(G,a)=>-((G[0]>.8?3:G[2]>.8&&G[1]<.95?1:2)+Math.min(.95,Math.max(.05,a)));
// queue one copy. A = three column vectors (slot x, y, up) + origin, all in world space
function txPut(key,A,bright,glow,hit,lampS,clip,off){const cr=TXR.R[key];if(cr&&CAM.on&&LAYER!=='vm'&&!camSees(A[9],A[10]+gY(A[9],A[11]),A[11],cr*Math.sqrt(Math.max(A[0]*A[0]+A[1]*A[1]+A[2]*A[2],A[3]*A[3]+A[4]*A[4]+A[5]*A[5],A[6]*A[6]+A[7]*A[7]+A[8]*A[8]))))return;const Q=TXG?TXR.qg:TXR.q;if(TXG){hit=TXG;lampS=0}let q=Q[key];if(!q)q=Q[key]={a:new Float32Array(20*32),n:0};if((q.n+1)*20>q.a.length){const n=new Float32Array(q.a.length*2);n.set(q.a);q.a=n}const o=q.n++*20,a=q.a;
 a[o]=A[0];a[o+1]=A[1];a[o+2]=A[2];a[o+3]=clip||0;a[o+4]=A[3];a[o+5]=A[4];a[o+6]=A[5];a[o+7]=off||0;a[o+8]=A[6];a[o+9]=A[7];a[o+10]=A[8];a[o+11]=0;a[o+12]=A[9];a[o+13]=A[10];a[o+14]=A[11];a[o+15]=key==='port_in0'||key==='port_out0'?2:1;a[o+16]=bright;a[o+17]=glow;a[o+18]=hit;a[o+19]=lampS}
// a pane of glass: drawn with the see-through things, so what turns behind it shows. key: a mesh whose picture m has the density of its dirt in blue
function txGlass(key,A,br){const g=TXG;if(!g)TXG=-20.5;txPut(key,A,br??1,0,0,0);TXG=g}
const txAdd=(A,v)=>{const B=A.slice();for(let i=0;i<3;i++)B[9+i]+=A[i]*v[0]+A[3+i]*v[1]+A[6+i]*v[2];return B};
// turn about the slot axis ax through point c by angle a
function txSpin(A,ax,c,a){const i=(ax+1)%3,j=(ax+2)%3,s=Math.sin(a),k=Math.cos(a),B=A.slice();for(let r=0;r<3;r++){B[i*3+r]=A[i*3+r]*k+A[j*3+r]*s;B[j*3+r]=A[j*3+r]*k-A[i*3+r]*s}for(let r=0;r<3;r++)B[9+r]=A[9+r]+[0,1,2].reduce((t,q)=>t+(A[q*3+r]-B[q*3+r])*c[q],0);return B}
const _txFlush=flush;flush=function(L,tr,scr=false){_txFlush(L,tr,scr);if(L!==''||tr||scr||!TXR.P)return;txDraw(1)};
// draws everything queued with txPut; also used for the zapper in your view (43-zapper.js)
// w: 1 = only the solid ones; 2 = only the ghosts, which are see-through and must come after everything solid (11-render.js)
const TX_NEAR=80;
function txDraw(w){if(!TXR.P)return;let any=false;if(w!==2)for(const k in TXR.q)if(TXR.q[k].n)any=true;if(w!==1)for(const k in TXR.qg)if(TXR.qg[k].n)any=true;if(!any)return;
 const th=haze(),k=Math.min(1,th/80),SKY=skyState(time),u=TXR.u,fog=lerp3(SKY.hor,[SKY.hor[0]*.7+.08,SKY.hor[1]*.75+.1,SKY.hor[2]*.4+.02],k),amb=.35+.65*SKY.day;gl.useProgram(TXR.P);dlSet(u);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform3f(u.uL,SKY.L[0],Math.max(.05,SKY.L[1]),SKY.L[2]);gl.uniform3fv(u.uLC,SKY.LC.map(x=>x*(1-k*.3)));gl.uniform3fv(u.uCam,eye());gl.uniform3fv(u.uFog,fog);
 gl.uniform3f(u.uSky,Math.max(.12,SKY.zen[0]*1.4+.1*amb),Math.max(.14,SKY.zen[1]*1.3+.1*amb),Math.max(.2,SKY.zen[2]*1.2+.1*amb));gl.uniform3f(u.uGnd,.3*amb+.06,.27*amb+.06,.24*amb+.08);gl.uniform1f(u.uFD,VIS.fog?(.0055+Math.min(th,150)*.00012)*FOGK:0);gl.uniform1i(u.uC,7);gl.uniform1i(u.uNr,8);gl.uniform1i(u.uM,9);
 const one=(key,data,n,twice)=>{const v=TXR.vao[key],t=TXR.tex[key.slice(0,-1)];if(t)t.u=MEM.t;else txWant(key.slice(0,-1));if(v&&t){gl.uniform1f(u._lf,key.startsWith('cable')||key.startsWith('mate')||key.startsWith('drone')||key.startsWith('imp')||key.startsWith('tier2')||key.startsWith('tier3')||key.startsWith('ladder')||key.startsWith('hammer')?0:LV);t.forEach((x,i)=>{gl.activeTexture(gl.TEXTURE7+i);gl.bindTexture(gl.TEXTURE_2D,x)});gl.bindVertexArray(v[0]);gl.bindBuffer(gl.ARRAY_BUFFER,TXR.ib);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);if(twice){gl.colorMask(false,false,false,false);gl.depthMask(true);gl.drawArraysInstanced(gl.TRIANGLES,0,v[1],n);gl.colorMask(true,true,true,true);gl.depthMask(false);gl.depthFunc(gl.LEQUAL)}gl.drawArraysInstanced(gl.TRIANGLES,0,v[1],n);if(twice)gl.depthFunc(dfn)}};
 const pass=Q=>{for(const key in Q){const q=Q[key];if(!q.n)continue;one(key,q.a.subarray(0,q.n*20),q.n);q.n=0}};
 // ghosts: far to near, whatever model they are, and each of the nearest TX_NEAR shows only its own front (first its depth, then its colours), or its far side shines through the near one. A frame counts as behind what stands in it
 const dfn=gl.getParameter(gl.DEPTH_FUNC),ghosts=Q=>{const L=[],e=eye();for(const key in Q){const q=Q[key];for(let i=0;i<q.n;i++){const o=i*20,a=q.a,c=TXR.C[key]||[.5,.5,.5],w=[0,1,2].map(j=>a[o+j]*c[0]+a[o+4+j]*c[1]+a[o+8+j]*c[2]+a[o+12+j]);L.push({key,o,q,d:Math.hypot(w[0]-e[0],w[1]+(LAYER==='vm'?0:gY(w[0],w[2]))-e[1],w[2]-e[2])+(key.startsWith('frame')?2:0)})}}
  L.sort((a,b)=>b.d-a.d);TXR.ord=L.map(g=>g.key);for(let i=0;i<L.length;){const g=L[i],at=k=>L[k].q.a.subarray(L[k].o,L[k].o+20),far=i<L.length-TX_NEAR;let n=1;if(far)while(i+n<L.length-TX_NEAR&&L[i+n].key===g.key)n++;if(n===1)one(g.key,at(i),1,!far&&at(i)[18]>-19.5);else{const b=new Float32Array(n*20);for(let k=0;k<n;k++)b.set(at(i+k),k*20);one(g.key,b,n)}i+=n}for(const key in Q)Q[key].n=0};
 if(w!==2)pass(TXR.q);let g=false;if(w!==1)for(const k in TXR.qg)if(TXR.qg[k].n)g=true;
 if(g){const bl=gl.isEnabled(gl.BLEND);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);ghosts(TXR.qg);gl.depthMask(true);if(!bl)gl.disable(gl.BLEND)}
 gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(null);gl.useProgram(prog)}
// frames and their modules
// ghost frames and placement previews (GH set) draw tinted and see-through; ghost modules in a built frame draw cyan, fuller as they are welded
// a ghost with all its parts there glows up and down: weld it [gospel] (user, Dec 30: "Ghosts should somehow indicate that they are fully supplied and ready to be welded"; how is Claude's)
const ghFull=(o,c)=>!!o.ghost&&(!!o.paid||!!o.got&&Object.keys(c||{}).every(k=>(o.got[k]||0)>=c[k])),ghA=(a,on)=>on?Math.min(.95,a+.3+.3*Math.sin(time*5)):a;
frame3=function(b,T){if(!txOK('frame'))return;const G0=GH?txTint(GH,GH[3]+.2):b.ghost?txTint([.45,.85,1],ghA(.25+.35*(b.wp||0),ghFull(b,b.cost))):0;TXG=G0;
 const[nx,ny,nz]=fdim(b),x0=b.x*S,z0=b.y*S,hit=b.hit>0?.55:0;for(let h=0;h<nz;h+=2)for(let i=0;i<nx;i+=2)for(let j=0;j<ny;j+=2){const A=[1,0,0,0,0,1,0,1,0,x0+i,h+(b.up||0),z0+j];{const q=h===nz-2?puTile(b,i,j):null;txPut(q?q[0]:'frame0',q&&q[1]?[A[6],0,1,1,0,0,0,1,0,A[9],A[10],A[11]]:A,1,0,hit,0)}if(!h)txPut(b.hole&&b.hole.has((i>>1)+','+(j>>1))&&txOK('stilts')?STK.hatch:'frame1',A,1,0,hit,0)}if(b.hole)stiltsDraw(b,hit);
 for(const m of b.mods||[]){TXG=G0<=-2?G0:G0?txTintF(m.k,-G0%1):m.ghost?txTintF(m.k,ghA(.3+.5*(m.wp||0),ghFull(m,MOD[m.k].cost))):0;txMod(b,m,T)}TXG=0};
// a beacon lights what stands around it, more by night
function bcLight(A,o,g,k){const x=A[9]+(A[0]+A[3]+A[6])/2,y=A[10]+(A[1]+A[4]+A[7])/2,z=A[11]+(A[2]+A[5]+A[8])/2;if((x-P.x)**2+(z-P.z)**2<6400)dlHold([x,y+.4,z],9,bcOf(o)[3],k*g*(1.5-1.1*(EF.day??1)))}
// one module, drawn with its Blender model (nothing if its outline can't hold the model; blueprints are brought up to date when loaded)
function txMod(b,m,T){const k=txName(m.k);if(!txOK(k)||!txR(b,m))return;const[nx,ny,nz]=fdim(b),x0=b.x*S,z0=b.y*S,hit=b.hit>0?.55:0;
 {const{R,cb,cw}=txR(b,m),port=!!TXPORT[m.k],out2=m.k==='out',n=[nx,ny,nz],sc=port?[1,1,1]:[1-.12/nx,1-.12/ny,1-.11/nz],A=new Array(12);
  // slot point p -> frame point q = R(p-cb)+cw, squeezed 6 cm in from the frame's outer bars; world = (q.x, q.z, q.y)
  const fr=q=>[x0+nx/2+(q[0]-nx/2)*sc[0],(port?0:.05)+(b.up||0)+q[2]*sc[2],z0+ny/2+(q[1]-ny/2)*sc[1]],O=rv(R,[-cb[0],-cb[1],-cb[2]]).map((v,i)=>v+cw[i]),o=fr(O);for(let a=0;a<3;a++){const e=fr([0,1,2].map(i=>O[i]+R[i][a]));for(let i=0;i<3;i++)A[a*3+i]=e[i]-o[i]}for(let i=0;i<3;i++)A[9+i]=o[i];
  const live=!TXG,on=live&&!!m.on&&!m.ko,pw=live&&b.npf>0&&!m.ko,h=Math.max(m.hit>0?.55:hit,live?txHeat(b,m):0);if(m.hit>0)m.hit-=.016;let br=m.ko?.35:isArm(m)&&m.hp!==undefined?.55+.45*m.hp/modMax(m):1,g=m.ko?0:pw?1:.12;
  if(m.k==='furnace'||m.k==='gencore')g=on?.85+.15*Math.sin(T*7):.1;else if(m.k==='battery')g=m.ko?0:b.fx&&b.fx.bat?Math.min(1,.1+(b.batE||0)/(400*b.fx.bat)):.1;else if(m.k==='beacon')g=m.ko?0:.75+.25*Math.sin(T*3);else if(m.k==='store'||m.k==='repair')g=m.ko?0:1;else if(m.k==='arc'&&on)g=.5+.5*Math.random();
  const lk=live&&!m.ko?txLook(b,m):null;if(lk)g=lk[0];
  const ls=m.ko?3:live&&mUnset(b,m)?(time*1.3)%1<.5?1:0/* nothing picked to make: slow yellow blink */:lk?lk[1]:on?2:WORK[m.k]?(pw?1:0):(m.k==='sw'?(swOK(b)?2:3):live&&m.k==='relay'?(!pw?(time*3+b.x*.37)%1<.5?3:0:b.npf>=.999?2:(time*.6+b.x*.37)%1<.5?1:0)/* green, slow yellow in a brownout, quick red without a link [gospel] (user, Dec 28) */:(pw||m.k==='store'||isArm(m))?m.k==='beacon'?bcOf(b)[2]:2:0);if(m.k==='beacon'&&live&&!m.ko&&pw)bcLight(A,b,g,1);const KA=m.ko&&TXR.vao[k+'A'];if(KA)txPut(k+'A',k==='gun'?puSmall(A):A,.85,.35+.25*Math.sin(T*6+m.vx[0][0]*3)*Math.sin(T*3.7+m.vx[0][1]),h,10.55);else if(PU.t[k]&&puDraw(b,m,T,[br,g,h,ls],live)){puTail(b,m,A,on);return}else txPut(k+'0',A,br,g,h,ls);
  if(k==='store'&&live&&!m.ko)stoShow(b,m,A); // what is in it: 70-fab.js
  if(!KA&&TXM[k].m[1][1]){let B=txTurn(m,A,T);if(m.k==='fan')B=txSpin(A,1,[1,.67,1],m.ko?0:T*(pw?12:0));else if(m.k==='drill')B=drillPose(b,m,A,T,on,pw,[br,g,h,ls]);/* draws its bit itself, 68-tricone.js */
   else if(m.k==='press')B=txAdd(A,[0,on?-.12-.12*Math.sin(T*6):-.2,0]);else if(m.k==='arm')B=txAdd(A,[on?.34*Math.sin(T*1.7):0,0,0]);
   else if(m.k==='gun'){const p=fr([cw[0],cw[1],cw[2]]),c=Math.cos(b.ang||0),s=Math.sin(b.ang||0),e=.94;B=[-s*e,0,c*e,c*e,0,s*e,0,e,0,0,0,0];const y=fr([cw[0],cw[1],cw[2]-.5])[1];B[9]=p[0]-B[0]-B[3];B[10]=y;B[11]=p[2]-B[2]-B[5];gunTilt(B,b,[br,g,h,ls])}
   if(B)txPut(k+'1',B,br,g,h,ls)}else if(KA&&m.k==='drill')drillPose(b,m,A,T,false,false,[.85,.35,h,10.55]);
  if(live&&m.ko&&Math.random()<.04)burst(A[9]/S,A[11]/S,A[10]+.5,2,'spark',3);
  if(on&&m.k==='drill'&&(!b.up||m.ext>.9*m.dep)&&Math.random()<.06)burst((x0+cw[0])/S,(z0+cw[1])/S,b.up?b.up-m.ext:.2,2,'drill',3);if(on&&m.k==='furnace'&&Math.random()<.05)burst((x0+cw[0])/S,(z0+cw[1])/S,cw[2]+1.4+(b.up||0),1,'ember',2);
  if(on&&m.k==='gencore'&&!b.ghost)wfxChimney(m,[(x0+cw[0]),cw[2]+.9+(b.up||0),(z0+cw[1])]); // coal smoke: 58-wrecks.js
  if(on&&m.k==='arc'&&m.vx.length)puTail(b,m,A,on)
  if(port&&(m.vx[0][2]>0||b.up)&&m.face>=0&&m.face<4)lfDraw(b,m,h)}}; // the conveyor lift: 77-lift.js
let liftLane=b=>false;
// belts, corners, routers and junctions: one 1 m lane each, the size they were modelled at
const _txBld3=bld3;bld3=function(b,T){// junctions and routers: a stronger ghost, or it is lost between the solid belts
 const k=b.t==='belt'?(b.cv?'curve':'belt'):b.t==='split'?'router':b.t==='junc'?'junc':'';if(!k){_txBld3(b,T);return}if(!txOK(k))return;TXG=GH?b.ghost&&GH[2]>.8?txTintF(b.t,GH[3]+.42):txTint(GH,GH[3]+(b.ghost?.42:.2)):b.ghost?txTintF(b.t,.25+.35*(b.wp||0)):0;
 const hit=b.hit>0?.55:0,cx=b.cx*S,cz=b.cy*S,dx=DX[b.d],dz=DY[b.d];let X,Y; // X = model's right, Y = slot y (opposite to the belt's flow for straights)
 if(k==='curve'){X=[dx,dz];const q=b.cv>0?1:-1;Y=[-dz*q,dx*q]}else{X=[-dz,dx];Y=[-dx,-dz]}
 const lv=evOut(b),A=[X[0],0,X[1],Y[0],-(b.sl||0),Y[1],0,1,0,cx-(X[0]+Y[0])/2,lv,cz-(X[1]+Y[1])/2];txPut(k+'0',A,1,1,hit,2);if(b.lv||b.sl)evBits(b,A,k==='curve',hit);
 if(k==='belt'||k==='curve'){const ph=paused?0:(T*BS*(b._fast||1))%1,c=k==='belt'?1:2;if(!liftLane(b)){txPut(k+'1',A,1,1,hit,2,c,ph);txPut(k+'1',A,1,1,hit,2,c,ph-1)}
  // something feeding this belt from the side gets a short bridge over the side rail
  if(k==='belt')for(const sd of[1,3]){const d=(b.d+sd)%4,ux=DX[d],uz=DY[d],n=laneNb(b,d);if(!feeds(n,b)||FR[n.t]&&n.mods.some(m=>m.lift&&m.k==='out'&&portLane(n,m).join()===b.lx+','+b.ly))continue;const w=.85,l=.21,tx=-uz,tz=ux;txPut('belt0',[tx*w,0,tz*w,ux*l,0,uz*l,0,.55,0,cx+ux*.31-tx*w/2,.2+lv,cz+uz*.31-tz*w/2],1,1,hit,2);txPut('belt1',[tx*w,0,tz*w,ux*l,0,uz*l,0,.55,0,cx+ux*.31-tx*w/2,.2+lv,cz+uz*.31-tz*w/2],1,1,hit,2,1,0)}}TXG=0};
try{if(gl)txInit()}catch(e){console.error('textured models failed:',e);TXR.P=null;TXR.done=true;if(window.__ldCheck)window.__ldCheck()}
