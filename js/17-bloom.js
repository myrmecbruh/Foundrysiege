// ---------- bloom (Ico-style glow) ----------
// The scene renders into a multisampled offscreen buffer, resolved to a texture. Bright parts are cut out at
// half resolution, blurred at 1/4 and 1/8 resolution (separable gaussian), and added back over the scene,
// so the sky, sun and lit edges bleed soft light. Options > Glow turns it off: with less than 4x edge smoothing the buffer is still used, because the canvas itself always smooths 4x.
const BL={ok:null,w:0,h:0};
function blInit(){const VS=`#version 300 es
layout(location=0)in vec2 aP;out vec2 vU;void main(){vU=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
 const hd=`#version 300 es
precision highp float;in vec2 vU;out vec4 o;uniform sampler2D uS;uniform vec2 uTx;`;
 const FB=hd+`uniform float uTh;void main(){vec3 c=(texture(uS,vU+uTx*vec2(-.5,-.5)).rgb+texture(uS,vU+uTx*vec2(.5,-.5)).rgb+texture(uS,vU+uTx*vec2(-.5,.5)).rgb+texture(uS,vU+uTx*vec2(.5,.5)).rgb)*.25;
 float l=dot(c,vec3(.3,.55,.15));o=vec4(c*smoothstep(uTh,uTh+.35,l),1.);}`;
 const FG=hd+`uniform vec2 uD;void main(){vec3 c=texture(uS,vU).rgb*.227;c+=(texture(uS,vU+uD*1.385).rgb+texture(uS,vU-uD*1.385).rgb)*.316;c+=(texture(uS,vU+uD*3.231).rgb+texture(uS,vU-uD*3.231).rgb)*.0703;o=vec4(c,1.);}`;
 const FC=hd+`uniform sampler2D uB1,uB2;uniform float uK1,uK2,uVw;void main(){vec4 s=texture(uS,vU);vec3 c=s.rgb,b=texture(uB1,vU).rgb*uK1+texture(uB2,vU).rgb*uK2;
 if(uVw>0.){float g=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(.8,.92,1.1)*(g*.42+.015),uVw*smoothstep(.1,.7,s.a));b*=1.-.6*uVw;} // view modes: 90-views.js
 c=c+b-c*b*.35;float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,.93);o=vec4(c,1.);}`;
 const sh=(ty,src)=>{const x=gl.createShader(ty);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
 const pg=(fs,us)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);const u={};for(const n of us)u[n]=gl.getUniformLocation(p,n);return{p,u}};
 BL.bright=pg(FB,['uS','uTx','uTh']);BL.blur=pg(FG,['uS','uTx','uD']);BL.comp=pg(FC,['uS','uTx','uB1','uB2','uK1','uK2','uVw']);
 BL.vao=gl.createVertexArray();gl.bindVertexArray(BL.vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
 BL.max=gl.getParameter(gl.MAX_SAMPLES)||0}
function blTex(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}}
function blSize(){const w=gc.width,h=gc.height;const s=BL.samples=Math.min(OPT.aa,AQ.aa,BL.max);if(BL.w===w&&BL.h===h&&BL.s===s)return;BL.s=s;
 for(const k of['scene','a','b1','b2','c1','c2'])if(BL[k]){gl.deleteTexture(BL[k].t);gl.deleteFramebuffer(BL[k].f)}if(BL.ms){gl.deleteFramebuffer(BL.ms.f);gl.deleteRenderbuffer(BL.ms.c);gl.deleteRenderbuffer(BL.ms.d)}
 BL.w=w;BL.h=h;const f=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
 gl.bindRenderbuffer(gl.RENDERBUFFER,c);s?gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.RGBA8,w,h):gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);
 gl.bindRenderbuffer(gl.RENDERBUFFER,d);s?gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH_COMPONENT24,w,h):gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
 BL.ms={f,c,d};BL.scene=blTex(w,h);const q=(n)=>[Math.max(1,w>>n),Math.max(1,h>>n)];BL.a=blTex(...q(1));BL.b1=blTex(...q(2));BL.b2=blTex(...q(2));BL.c1=blTex(...q(3));BL.c2=blTex(...q(3));
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null)}
function bloomBegin(){BL.on=false;if((!VIS.bloom&&OPT.aa===4&&AQ.aa===4&&!VMD.k&&!VMD.on&&!SMALL)||BL.ok===false)return;try{if(BL.ok===null){blInit();BL.ok=true}blSize();gl.bindFramebuffer(gl.FRAMEBUFFER,BL.ms.f);BL.on=true}catch(e){console.warn('bloom off:',e);BL.ok=false;gl.bindFramebuffer(gl.FRAMEBUFFER,null)}}
function bloomEnd(T){if(!BL.on)return;BL.on=false;const w=BL.w,h=BL.h;
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,BL.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,BL.scene.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(BL.vao);gl.activeTexture(gl.TEXTURE0);
 const pass=(P_,src,dst,set)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:w,dst?dst.h:h);gl.useProgram(P_.p);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform1i(P_.u.uS,0);gl.uniform2f(P_.u.uTx,1/src.w,1/src.h);set&&set(P_.u);gl.drawArrays(gl.TRIANGLES,0,3)};
 const k=VIS.bloom&&AQ.glow?1:0;if(k){pass(BL.bright,BL.scene,BL.a,u=>gl.uniform1f(u.uTh,.5));
 const blur=(src,tmp,dst)=>{pass(BL.blur,src,tmp,u=>gl.uniform2f(u.uD,1/src.w,0));pass(BL.blur,tmp,dst,u=>gl.uniform2f(u.uD,0,1/tmp.h))};
 blur(BL.a,BL.b1,BL.b2);blur(BL.b2,BL.c1,BL.c2);blur(BL.c2,BL.c1,BL.c2)}
 gl.useProgram(BL.comp.p);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,BL.b2.t);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,BL.c2.t);gl.activeTexture(gl.TEXTURE0);
 pass(BL.comp,BL.scene,null,u=>{gl.uniform1i(u.uB1,1);gl.uniform1i(u.uB2,2);gl.uniform1f(u.uK1,.65*k);gl.uniform1f(u.uK2,.9*k);gl.uniform1f(u.uVw,VMD.k)});
 gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(null);gl.useProgram(prog);gl.bindTexture(gl.TEXTURE_2D,tex)}
