// ---------- world markers and enemy shadows (v1.87) ----------
// Markers are Blender models (models/markers, 81-marker-data.js) in a plain colour that says what they mean; the invasion pillar and the shadows are Photoshop pictures
// (tx/fx_pillar.png, tx/fx_shade_*.png), the shadows taken from the real enemy models in Blender (models/enemy_fx/shadows.py).
const MK={ok:false,q:{},sh:[]};
function mkInit(){zhMesh(MKB64,MKIDX);MK.ok=true}
const mkPut=(m,x,y,z,ry,rx,sx,sy,sz,c,g)=>put('hfx_'+m,x,y,z,ry,0,rx,sx,sy,sz,c,g);
// range ring: dashes whose barb points at the middle. R in metres
function markRing(x,z,R,c){const n=Math.round(2*PI*R/2.5);for(let i=0;i<n;i++){const a=i/n*2*PI,X=x+Math.cos(a)*R,Z=z+Math.sin(a)*R;if((X-P.x)**2+(Z-P.z)**2<14400)mkPut('dash',X,terrH(X,Z)+.02,Z,-a-PI/2,0,1.05,1.3,1.25,c,.5)}}
// eight clamps round what is about to be taken apart: middle, half sizes
function markBox(x,y,z,hx_,hy,hz,c){const s=Math.max(.2,Math.min(.95,Math.min(hx_,hy,hz)*.62)),g=.5+.2*Math.sin(performance.now()/160);
 for(let k=0;k<4;k++){const a=k*PI/2,C=Math.cos(a),D=Math.sin(a);for(const t of[0,1]){const dx=C+(t?D:-D),dz=-D+(t?C:-C);mkPut('corner',x-Math.sign(dx)*hx_,y+(t?hy:-hy),z-Math.sign(dz)*hz,a,t?PI:0,s,s,s,c,g)}}}
// the module or building aimed at with Disassemble also turns red itself; set by render(), used on the next frame
let MKD=null;
{const _b=bld3;bld3=function(b,T){if(!MKD||MKD.b!==b||MKD.m||GH)return _b(b,T);const h=b.hit;b.hit=1;try{_b(b,T)}finally{b.hit=h}};
 const _m=txMod;txMod=function(b,m,T){if(!MKD||MKD.m!==m||TXG)return _m(b,m,T);const h=m.hit;m.hit=1;try{_m(b,m,T)}finally{m.hit=h}}}
// a sign at a port: ground frame, post with a sloping guide rail, two arrows riding along it. d = way the items go. The rail's high end with the gate is at the
// machine, so arrows climb into an input and slide down out of an output: that shows at eye level from the front as well as from the side (v1.89)
const MK_SL=40*PI/180;const mkSigns=new Set;
function portSign(x,z,d,c,T,busy,out,up){const m=out?(d+2)%4:d,ph=(T*.9)%1,y=up||terrH(x,z);if(mkSigns.add(x+','+z)&&!busy)mkPut('pad',x,y+.02,z,0,0,1,1,1,c,.45);mkPut('post',x,y,z,-m*PI/2,0,1,1,1,c,.3);
 for(let k=0;k<2;k++){const o=((k*.5+ph)%1-.5)*1.04,s=Math.min(1,(.52-Math.abs(o))*8),h=o*(out?-1:1);put('hfx_arrow',x+DX[d]*o*Math.cos(MK_SL)-DX[m]*.1,y+1.3+h*Math.sin(MK_SL)+.12,z+DY[d]*o*Math.cos(MK_SL)-DY[m]*.1,-d*PI/2,out?-MK_SL:MK_SL,0,.92*s,s,s,c,.75)}}
// the big arrow over a conveyor preview. It leans towards you when you look at it flat, so its shape is always in view: up the screen = away from you.
// Smaller and lower where a port's sign stands in the same lane (mkSigns: the signs drawn so far this frame)
function beltArrow(x,z,d,T,ok,up){const e=eye(),sg=mkSigns.has(x+','+z),q=sg?.62:.9,y=(up||terrH(x,z))+(sg?.55:.8),o=((T*1.1)%1-.5)*.36,X=x+DX[d]*o,Z=z+DY[d]*o,D=Math.hypot(X-e[0],Z-e[2])||1,v=[(X-e[0])/D,(Z-e[2])/D],t=Math.max(0,Math.min(1,.95-Math.atan2(e[1]-gY(X,Z)-y,D))),
 a=DX[d]*v[0]+DY[d]*v[1],C=Math.cos(t),s=Math.sin(t),f=[DX[d]+a*v[0]*(C-1),a*s,DY[d]+a*v[1]*(C-1)],n=[-v[0]*s,C,-v[1]*s],ry=Math.atan2(-f[2],f[0]),rz=Math.asin(Math.max(-1,Math.min(1,f[1]))),
 rx=Math.atan2(n[0]*Math.sin(ry)+n[2]*Math.cos(ry),-n[0]*Math.cos(ry)*Math.sin(rz)+n[1]*Math.cos(rz)+n[2]*Math.sin(ry)*Math.sin(rz));
 put('hfx_arrow',X,y,Z,ry,rz,rx,2*q,1.6*q,1.75*q,ok?[.5,.62,.5]:[.8,.14,.1],.4);mkSigns.clear()}
// the ring and light pillar at the nest that sends the next wave
function markNest(n,T,blink){const x=n.cx*S,z=n.cy*S,c=blink?[1,.2,.15]:[1,.8,.2],N=16;for(let i=0;i<N;i++){const a=i/N*2*PI+T*.12,X=x+Math.cos(a)*8,Z=z+Math.sin(a)*8;mkPut('warn',X,terrH(X,Z)+.02,Z,-a-PI/2,0,1.25,1.5,1.25,c,blink?.85:.5)}
 MK.pil=MK.pil||[];MK.pil.push([x,z,c,blink?1.25:.75]);dlHold([x,2.5,z],16,c,blink?1.5:.8)}
// ---------- pictures: shadows on the ground, light pillars. Same small shader as the hit sprites ----------
const MK_SH={drop0:[1.3,.6,'stalker'],stalker:[2.2,.72],wraith:[3.2,.5],colossus:[4.6,.85],fabricator:[6.4,.85]}; // half size of the picture in metres, strength
function mkShade(k,x,z,h,a,s=1){if((x-P.x)**2+(z-P.z)**2<13000)MK.sh.push([k,x,z,h,a,s])}
{const _e=enemy3;enemy3=function(e,T){_e(e,T);if(FOE.ok&&e.vh!==undefined)mkShade(MK_SH[FOE_KIND[e.t]]?FOE_KIND[e.t]:'drop0',e.vx,e.vz,e.vh,1)};
 const _f=fab3;fab3=function(n,T,rdt){_f(n,T,rdt);if(FOE.ok)mkShade('fabricator',n.cx*S,n.cy*S,-n.x*.7,1,fbOf(n).z)}}
function mkQuads(k,add,g,off){if(!g.length||!ZH.tex[k])return;gl.uniform1f(ZH.u.add,add?1:0);gl.blendFunc(add?gl.ONE:gl.SRC_ALPHA,add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);gl.bindTexture(gl.TEXTURE_2D,ZH.tex[k]);if(off){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-2)}
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLES,0,g.length/9);if(off)gl.disable(gl.POLYGON_OFFSET_FILL)}
function mkPics(){const sh=MK.sh,pil=MK.pil||[];MK.sh=[];MK.pil=[];if(typeof EF!=='undefined')for(const c of EF.dead)if(c.t<2.5)sh.push([c.k,c.x,c.z,c.h,1-c.t/2.5,1-.25*c.t]);if(!ZH.ok||!sh.length&&!pil.length)return;
 const G={},day=.5+.5*(EF.day??1),e=eye(),cull=gl.isEnabled(gl.CULL_FACE);
 for(const[k,x,z,h,a,s]of sh){const[H,st,pic=k]=MK_SH[k],g=G[pic]||(G[pic]=[]),q=H*s,C=Math.cos(h),D=Math.sin(h),V=(f,r)=>{const X=x+C*f*q-D*r*q,Z=z+D*f*q+C*r*q;g.push(X,gY(X,Z)+terrH(X,Z)+.02,Z,(f+1)/2,(r+1)/2,1,1,1,a*st*day)};V(-1,-1);V(1,-1);V(1,1);V(-1,-1);V(1,1);V(-1,1)}
 gl.useProgram(ZH.P);gl.uniformMatrix4fv(ZH.u.vp,false,VP);gl.uniform1i(ZH.u.s,9);gl.bindVertexArray(ZH.vao);gl.bindBuffer(gl.ARRAY_BUFFER,ZH.vb);gl.enable(gl.BLEND);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.activeTexture(gl.TEXTURE9);
 for(const k in G)mkQuads('shade_'+k,false,G[k],true);
 const p=[];for(const[x,z,c,a]of pil){const d=zhN([e[2]-z,0,x-e[0]]),w=1.5,M=7,H=64,sc=-performance.now()/1000*.35;for(let i=0;i<M;i++){const y0=H*i/M,y1=H*(i+1)/M,a0=a*(1-i/M)**1.3,a1=a*(1-(i+1)/M)**1.3,V=(y,s,A)=>p.push(x+d[0]*w*s,y+gY(x,z),z+d[2]*w*s,y/(w*4)+sc,s*.5+.5,...c,A);V(y0,-1,a0);V(y0,1,a0);V(y1,1,a1);V(y0,-1,a0);V(y1,1,a1);V(y1,-1,a1)}}
 mkQuads('pillar',true,p);gl.activeTexture(gl.TEXTURE0);if(cull)gl.enable(gl.CULL_FACE);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(null);gl.useProgram(prog)}
{const _fl=flush;flush=function(L,tr,scr=false){if(L===''&&tr&&!scr)try{mkPics()}catch(e){if(!MK.err)console.warn('markers:',MK.err=e.message)}_fl(L,tr,scr)};
 const _r=render;render=function(){if(!MK.ok&&gl&&IB)mkInit();_r.apply(this,arguments)}}
// pictures: loaded with the enemy pictures' own loader settings
for(const n of['pillar','shade_stalker','shade_wraith','shade_colossus','shade_fabricator','shade_drone','shade_rover','shade_imp','shade_salam','shade_journ','shade_pig','shade_porter','shade_ram','shade_mule','shade_golem','shade_pilot','shade_overseer','shade_tinker','shade_wander'])if(gl)txWait(txRetry(()=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);
 for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,n==='pillar'?gl.REPEAT:gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.activeTexture(gl.TEXTURE0);ZH.tex[n]=t;ok(t)};i.onerror=()=>no(new Error('missing picture fx_'+n));i.src='tx/fx_'+n+'.png'}),'fx_'+n));
