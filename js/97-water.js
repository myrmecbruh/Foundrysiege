// ---------- lakes, ponds, valleys and streams: building and moving in them, looks, map. The land itself: 01-water.js ----------
{const _e=plErr;plErr=(t,x,y)=>{if(plK(x,y)===4){const k=rgLiqKind(x,y);if(k)return WLQ[k].bld?WLQ[k].n+' too deep to build in':'Nothing can be built in lava'}return _e(t,x,y)}}
// ---- being in it: you wade, slower the deeper it gets, and swim where the bottom is out of reach ----
{const _t=terrH;terrH=function(x,z){const h=_t(x,z),d=rgLiq(x,z);return d>WT.float?Math.max(h,d-WT.float):h}}
const wtSlow=()=>{const d=Math.min(1.15,rgLiq(P.x,P.z)-P.y);return d>.3?1-.42*Math.min(1,(d-.3)/.85):1};
const WTW={x:0,z:0,k:0,t:0};
{const _m=movePlayer;movePlayer=function(dt){const d0=rgLiq(P.x,P.z),sw=d0>WT.float&&P.ground,x=P.x,z=P.z;_m(dt);if(P.dead>0)return;const d=rgLiq(P.x,P.z);
  if(sw&&d>WT.float&&!P.ground&&P.vy<=0){const f=terrH(P.x,P.z);if(P.y-f<1){P.y=f;P.vy=0;P.ground=true}} // carried by the liquid, not by the ground below
  const v=Math.hypot(P.x-x,P.z-z)/Math.max(dt,1e-3),in_=d>.1&&P.y<d;WTW.k+=((in_?Math.min(1,.25+v/6):0)-WTW.k)*Math.min(1,dt*3);WTW.x+=(P.x-WTW.x)*Math.min(1,dt*9);WTW.z+=(P.z-WTW.z)*Math.min(1,dt*9);
  if(in_&&v>2&&(WTW.t-=dt)<0&&zhReady()){WTW.t=.09;const q=rgLiqR(Math.floor(P.x/S),Math.floor(P.z/S)),l=.25+.75*(EF.day??1),c=q===6?[1.6,.6,.15]:q===5?[.12,.1,.14]:[.75*l,.85*l,.85*l];for(let i=0;i<3;i++)zhSp('dust','b',[P.x+zhV(.8),d+.05,P.z+zhV(.8)],[zhV(1.4),.8+zhR(),zhV(1.4)],.16+zhR()*.18,c,.35,.35+zhR()*.3,q===6,.8,1.4)}}}
// ---------- looks ----------
// One flat sheet per chunk with liquid. The shader knows how deep it is everywhere (the height picture, LIFT_GLSL), which region it lies in, and takes its relief from three seamless tiles
// made in Blender and Photoshop (models/water): waves + foam, ferrofluid spikes, lava crust + heat.
const WTG={p:null,u:{},m:new Map(),tx:[],ok:0};
function wtInit(){const VS=`#version 300 es
layout(location=0)in vec3 aP;uniform mat4 uVP;out vec3 vW;void main(){vW=aP;gl_Position=uVP*vec4(aP,1.);}`;
 const FS=`#version 300 es
precision highp float;in vec3 vW;layout(location=0)out vec4 o;uniform sampler2D uA,uF,uV,uR1,uR2;uniform vec3 uCam,uL,uLC,uFog,uHor,uZen;uniform float uT,uFD,uDay;uniform vec3 uWk;
${LIFT_GLSL}${DL_GLSL}
/* two copies of a tile sliding across each other, so that no repeat shows */
vec4 two(sampler2D t,vec2 p,vec2 a,vec2 b,float s){vec4 x=texture(t,p*s+a),y=texture(t,vec2(-p.y,p.x)*s*.73+b);return(x+y)*.5;}
void main(){vec2 p=vW.xz;float dist=length(uCam-vW),dep=vW.y-gHt(p);if(dep<=0.)discard;vec3 V=normalize(uCam-vW);
 vec4 A=textureLod(uR1,p/${RG_NM.toFixed(1)},0.),B=textureLod(uR2,p/${RG_NM.toFixed(1)},0.);float s=A.x+A.y+A.z+A.w+B.x+B.y;if(s<.004){A.x=1.;s=1.;}A/=s;B/=s;
 /* the borders between two liquids run in tongues, not in a blur */
 vec4 w1=two(uA,p,vec2(uT*.006,uT*.004),vec2(-uT*.005,uT*.007),.031),w2=two(uA,p,vec2(-uT*.019,uT*.013),vec2(uT*.016,uT*.011),.13),w3=two(uA,p,vec2(uT*.03,-uT*.041),vec2(uT*.037,uT*.02),.47);
 float th=(w1.b-.5)*.9;vec2 hot=vec2(smoothstep(.42,.58,B.y+th*.35),smoothstep(.40,.60,B.x+th*.35));float lava=hot.x,fer=hot.y*(1.-lava);float wsum=max(A.x+A.y+A.z+A.w,.001);
 float near=1.-smoothstep(20.,90.,dist);
 vec2 g=(w1.rg-.5)*.55+(w2.rg-.5)*.6*mix(.35,1.,near)+(w3.rg-.5)*.45*near;float calm=clamp((A.x*.75+A.y*.4+A.z*1.15+A.w*.3)/wsum,.2,1.2);g*=calm*(.35+.65*smoothstep(.0,1.2,dep));
 /* rings round whoever wades */
 {vec2 q=p-uWk.xy;float l=length(q);float a=uWk.z*exp(-l*.55)*smoothstep(.2,.7,l);g+=q/max(l,.01)*sin(l*5.5-uT*9.)*.22*a;}
 /* deep colour, how fast it swallows light (red, green, blue, per metre), the glow of what is stirred up in it */
 vec3 dc=(vec3(.025,.115,.06)*A.x+vec3(.36,.40,.36)*A.y+vec3(.012,.135,.175)*A.z+vec3(.40,.17,.13)*A.w)/wsum,ab=(vec3(1.5,.55,.95)*A.x+vec3(1.7,1.55,1.6)*A.y+vec3(1.15,.32,.24)*A.z+vec3(.75,1.5,1.7)*A.w)/wsum;
 vec4 fr=vec4(0.);if(fer>0.){vec4 ws=two(uA,p,vec2(uT*.004,0.),vec2(0.,uT*.005),.012);fr=texture(uF,p*.085+(ws.rg-.5)*.12);float up=smoothstep(.47,.60,ws.b+.10*sin(uT*.35+p.x*.05+p.y*.03));vec2 fg=(fr.rg-.5)*3.6*up*(1.-smoothstep(50.,140.,dist))+(textureLod(uA,p*.02+uT*.003,3.).rg-.5)*.22;g=mix(g,fg,fer);dc=mix(dc,vec3(.006,.005,.008),fer);ab=mix(ab,vec3(14.),fer);}
 vec3 em=vec3(0.);float cr=0.;if(lava>0.){vec2 fl=vec2(uT*.008,uT*.005)+(w1.rg-.5)*.10;vec4 l=texture(uV,p*.085+fl),l2=texture(uV,p.yx*.23-fl*1.7);float ht=clamp(l.a*.85+l2.a*.3*near,0.,1.);ht=mix(ht,1.,smoothstep(.35,.0,dep)*.5);
  em=mix(vec3(.40,.05,.006),vec3(1.9,1.05,.32),ht*ht)*smoothstep(.12,.6,ht);cr=1.-smoothstep(.2,.55,ht);g=mix(g,(l.rg-.5)*1.7,lava);dc=mix(dc,vec3(.028,.023,.024)*(.7+.6*l.b),lava);ab=mix(ab,vec3(30.),lava);}
 vec3 n=normalize(vec3(-g.x,1.,-g.y));if(dot(n,V)<.04)n=normalize(n+V*(.04-dot(n,V)));
 float path=dep*(1.+.5/max(V.y,.25));vec3 tr=exp(-ab*path);float f0=mix(.022,.09,fer),fz=f0+(1.-f0)*pow(1.-max(dot(n,V),0.),5.)*mix(.72,1.,fer);fz*=mix(1.,.12,lava);
 vec3 li=uLC*(.25+.75*max(dot(n,uL),0.))+mix(uHor,uZen,.5)*.75;
 vec3 R=reflect(-V,n);vec3 sky=mix(uHor,uZen,pow(clamp(R.y,0.,1.),.45));float sp=pow(max(dot(R,uL),0.),mix(260.,120.,fer))*mix(1.,.06,lava);
 /* foam: a thin broken line at the shore, and what the waves carry */
 float sw=sin(uT*.7+w1.b*9.)*.5+.5,fo=smoothstep(.20,.02,dep-.035-.05*sw)*smoothstep(.42,.62,w2.b+.25*w3.b*near-.02)*.75;fo+=smoothstep(.70,.86,w2.b)*.10*smoothstep(.5,2.,dep)*calm;fo*=1.-max(fer,lava);
 vec3 c=dc*li;c=mix(c,li*vec3(.62,.66,.62),fo);float a=1.-dot(tr,vec3(.33));a=max(a,fo);
 vec3 ps=vec3(0.),pd=uPn>0?ptL(vW,n,V,60.,ps):vec3(0.);c+=dc*pd;
 float aa=clamp(a+fz,0.,1.);c=(c*a*(1.-fz)+(sky*fz+uLC*sp*1.6+ps*.5))/max(aa,.02);c+=em*lava*(.9+.1*sin(uT*1.3+p.x*.4));aa=mix(aa,1.,max(lava,fer));
 aa*=mix(smoothstep(.0,.05,dep),1.,.0);
 float f=1.-exp(-pow(uFD*dist,2.));o=vec4(mix(c,uFog,clamp(f,0.,1.)),max(aa,clamp(f,0.,1.)*.9));}`;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error('water: '+gl.getShaderInfoLog(x));return x},p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('water: '+gl.getProgramInfoLog(p));
 WTG.p=p;const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);WTG.u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}
 gl.useProgram(p);const u=WTG.u;gl.uniform1i(u.uA,10);gl.uniform1i(u.uF,11);gl.uniform1i(u.uV,12);gl.uniform1i(u.uR1,6);gl.uniform1i(u.uR2,2);
 const an=gl.getExtension('EXT_texture_filter_anisotropic');['waves','ferro','lava'].forEach((k,i)=>{const x=WTG.tx[i]=gl.createTexture();gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,100,60]));gl.activeTexture(gl.TEXTURE0);
  const get=s=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(new Error('tx/liq_'+s));im.src='tx/liq_'+s+'.webp'}).then(im=>createImageBitmap(im,Object.assign({premultiplyAlpha:'none',colorSpaceConversion:'none'},TX_SMALL?{resizeWidth:512,resizeHeight:512}:{})));
  txLate('water '+k,()=>txRetry(()=>get(k),'water '+k).then(b=>{gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);b.close();gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0);WTG.ok++}))})}
// the sheet of a chunk: every tile with liquid on it, rows joined
function wtMesh(L,id){const key=chK(L.cx,L.cy);let m=WTG.m.get(key);if(m&&m.id===id)return m;if(m){gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.vb)}const v=[],n=CM+1;
 for(let y=0;y<CS;y++){let a=-1;for(let x=0;x<=CS;x++){let w=false;if(x<CS)for(let j=0;j<3&&!w;j++)for(let i=0;i<3;i++)if(L.h[(2*y+j)*n+2*x+i]<L.lv)w=true;if(w&&a<0)a=x;if(!w&&a>=0){const X=L.cx*CM+a*2,Y=L.cx*CM+x*2,Z=L.cy*CM+y*2,q=L.lv;v.push(X,q,Z,X,q,Z+2,Y,q,Z,Y,q,Z,X,q,Z+2,Y,q,Z+2);a=-1}}}
 m={id,cx:L.cx,cy:L.cy,vao:gl.createVertexArray(),vb:gl.createBuffer(),n:v.length/3};gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);WTG.m.set(key,m);return m}
function wtDraw(SKY,fog,fd,T){if(!RG.on||!PL.on||WTG.bad)return;const id=mapSeed+'w',a=Math.floor(P.x/CM),b=Math.floor(P.z/CM),l=[];
 for(const[k,m]of WTG.m)if(m.id!==id||Math.abs(m.cx-a)>CH_SEEN||Math.abs(m.cy-b)>CH_SEEN){gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.vb);WTG.m.delete(k)}
 for(let y=b-CH_SEEN;y<=b+CH_SEEN;y++)for(let x=a-CH_SEEN;x<=a+CH_SEEN;x++){const s=RG.slot[mod(y,CH_N)*CH_N+mod(x,CH_N)];if(!s||s[0]!==x||s[1]!==y||rgHome(x,y)||rgBehind((x+.5)*CM,(y+.5)*CM,72))continue;const L=rgLand(x,y);if(L&&L.wet)l.push(L)}if(!l.length)return;
 if(!WTG.p)try{wtInit()}catch(e){console.error('water off:',e);WTG.bad=1;return}
 const u=WTG.u,L=SKY.L,q=Math.hypot(L[0],Math.max(.05,L[1]),L[2]);gl.useProgram(WTG.p);LV=0;dlSet(u);LV=-999;gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform3fv(u.uCam,eye());gl.uniform3f(u.uL,L[0]/q,Math.max(.05,L[1])/q,L[2]/q);gl.uniform3fv(u.uLC,SKY.LC);gl.uniform3fv(u.uFog,fog);gl.uniform3fv(u.uHor,SKY.hor);gl.uniform3fv(u.uZen,SKY.zen);gl.uniform1f(u.uT,T);gl.uniform1f(u.uFD,fd);gl.uniform1f(u.uDay,SKY.day);gl.uniform3f(u.uWk,WTW.x,WTW.z,WTW.k);
 for(let i=0;i<3;i++){gl.activeTexture(gl.TEXTURE10+i);gl.bindTexture(gl.TEXTURE_2D,WTG.tx[i])}gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,RG.t1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,RG.t2);gl.activeTexture(gl.TEXTURE0);
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.disable(gl.CULL_FACE);for(const L of l){const m=wtMesh(L,id);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)}gl.bindVertexArray(null);gl.disable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(prog)}
{const _g=drawGrass;drawGrass=function(SKY,fog,fd,T){_g(SKY,fog,fd,T);wtDraw(SKY,fog,fd,T)}}
// ---- the map: a valley is darker the deeper it lies, liquids in their own colour ----
function wtMap(g,L){const n=CM+1;for(let y=0;y<CS;y++)for(let x=0;x<CS;x++){const h=L.h[(2*y+1)*n+2*x+1];if(h<L.lv){const k=WLQ[rgLiqR(L.cx*CS+x,L.cy*CS+y)]||WLQ[1];g.fillStyle=k.m;g.fillRect(x,y,1,1);const d=Math.min(.45,(L.lv-h)*.14);g.fillStyle=`rgba(0,0,0,${d.toFixed(2)})`;g.fillRect(x,y,1,1)}else if(h<-PL.H-.05){g.fillStyle=`rgba(0,0,0,${Math.min(.34,(-PL.H-h)*.057).toFixed(2)})`;g.fillRect(x,y,1,1)}}}
