// ---------- compass: a faint dial floating level around you, seen in perspective (v1.71) ----------
// Picture: tx/compass.jpg, made in Blender and finished in Photoshop (models/compass). Bright on black, added over the scene.
// Dial north = -Z = up on the minimap. The picture's corners hold the marker glyphs: home (upper left) and incoming wave (upper right).
// It hangs above eye level, across the top of the screen (user, v1.80), and barely leans with your pitch, so it stays in view wherever you look. Visuals > Compass turns it off.
const CP={ok:false,H:.42,LEAN:.03,UP:.03,A:.42,dy:0,RN:120,MAX:40,COL:[.42,.84,1],HOME:[1,.72,.25],HOT:[1,.25,.18],buf:null};
function cpInit(){const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec2 aT;layout(location=2)in vec3 aC;uniform vec3 uR,uU,uF;uniform vec2 uK;uniform float uY;out vec2 vT;out vec3 vC;
void main(){float w=dot(aP,uF);vT=aT;vC=aC*smoothstep(.45,.95,w/length(aP.xz));gl_Position=vec4(dot(aP,uR)*uK.x,dot(aP,uU)*uK.y-uY*w,0.,w);}`,
 FS=`#version 300 es
precision mediump float;in vec2 vT;in vec3 vC;uniform sampler2D uS;uniform float uA,uO;out vec4 o;void main(){float t=texture(uS,vT).r;o=vec4(t*vC*uA,min(1.,t*uO));}`;
 const sh=(ty,src)=>{const x=gl.createShader(ty);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
 const p=CP.p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);CP.u={};for(const n of['uR','uU','uF','uK','uS','uA','uO','uY'])CP.u[n]=gl.getUniformLocation(p,n);
 // the ring, then room for the markers; 8 numbers a corner: place, picture, colour
 CP.buf=new Float32Array((CP.RN+CP.MAX)*48);let at=0;const v=(r,a)=>{const x=Math.sin(a)*r,z=-Math.cos(a)*r;CP.buf.set([x,CP.H,z,.5+x/2,.5-z/2,...CP.COL],at);at+=8};
 for(let i=0;i<CP.RN;i++){const a=i/CP.RN*2*PI,b=(i+1)/CP.RN*2*PI;for(const[r,q]of[[.8,a],[.99,a],[.99,b],[.8,a],[.99,b],[.8,b]])v(r,q)}
 CP.vao=gl.createVertexArray();gl.bindVertexArray(CP.vao);CP.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,CP.vb);gl.bufferData(gl.ARRAY_BUFFER,CP.buf,gl.DYNAMIC_DRAW);
 for(const[l,n,o]of[[0,3,0],[1,2,12],[2,3,20]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o)}gl.bindVertexArray(null);
 const load=()=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=gl.createTexture(),an=gl.getExtension('EXT_texture_filter_anisotropic');gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);let src=i;if(TX_SMALL){src=document.createElement('canvas');src.width=src.height=1024;src.getContext('2d').drawImage(i,0,0,1024,1024)}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0);ok(t)};i.onerror=()=>no(new Error('missing picture compass'));i.src='tx/compass.jpg'});
 txWait(txRetry(load,'compass').then(t=>{if(t){CP.tex=t;CP.ok=true}}))}
// a marker hanging under the dial, its point up against it, at the bearing of world point (x,z); left = which corner glyph, z_ = size
function cpMark(n,x,z,left,c,k,z_=1){const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d<3||n>=CP.MAX)return n;const X=dx/d,Z=dz/d,u0=left?.02:.88,s=.042*z_,r=.93,y=CP.H-.03;let at=(CP.RN+n)*48;
 for(const[a,b]of[[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){CP.buf.set([X*r-Z*a*s,y-b*2*s,Z*r+X*a*s,u0+(a+1)*.05,.88+b*.1,c[0]*k,c[1]*k,c[2]*k],at);at+=8}return n+1}
function cpDraw(){if(!CP.ok||!VIS.comp)return;let n=0;n=cpMark(n,hq.cx*S,hq.cy*S,true,CP.HOME,1.5);const bl=.9+.7*Math.sin(performance.now()/220);for(const q of hotNests())n=cpMark(n,q.cx*S,q.cy*S,false,CP.HOT,bl);for(const[x,y]of endMarks())n=cpMark(n,x*S,y*S,false,[1,.3,.88],1.3);if(typeof rdMarks==='function')n=rdMarks(n);
 const pt=P.pitch*(P.pitch>0?CP.UP:CP.LEAN),c=Math.cos(P.yaw),s=Math.sin(P.yaw),cp=Math.cos(pt),sp=Math.sin(pt),f=1/fovT(),U_=CP.u;
 gl.useProgram(CP.p);gl.uniform3f(U_.uR,c,0,-s);gl.uniform3f(U_.uU,s*sp,cp,c*sp);gl.uniform3f(U_.uF,-s*cp,sp,-c*cp);gl.uniform2f(U_.uK,f*VH/VW,f);gl.uniform1f(U_.uA,CP.A);gl.uniform1i(U_.uS,7);gl.uniform1f(U_.uY,2*CP.dy/VH);gl.uniform1f(U_.uO,0);
 gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,CP.tex);gl.bindVertexArray(CP.vao);gl.bindBuffer(gl.ARRAY_BUFFER,CP.vb);const o=CP.RN*48;if(n)gl.bufferSubData(gl.ARRAY_BUFFER,o*4,CP.buf.subarray(o,o+n*48));
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,0,CP.RN*6);
 // the dial is pure light; the markers also cover what is behind them, so amber and red stay readable against a bright sky
 if(n){gl.uniform1f(U_.uO,.85);gl.uniform1f(U_.uA,.6);gl.drawArrays(gl.TRIANGLES,CP.RN*6,n*6)}
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);gl.useProgram(prog);gl.bindTexture(gl.TEXTURE_2D,tex)}
// drawn last, over the zapper too, so the whole arc can be read; plain boxes the zapper queues (its cable) still draw after it
{const _cpZ=zapDraw;zapDraw=function(T){const r=_cpZ(T);cpDraw();return r}}
// slides down clear of the tutorial line while that is showing
{const _cpH=hud;hud=function(){_cpH();CP.dy=TUT.on?Math.max(0,$('hud').offsetHeight-48)*SCR.ui:0}}
try{if(gl&&TXR.P)cpInit()}catch(e){console.error('compass off:',e)}
