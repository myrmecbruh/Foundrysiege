// ---------- WebGL renderer ----------
const gc=$('gl'),gl=gc.getContext('webgl2',{antialias:!matchMedia('(pointer:coarse)').matches,powerPreference:'high-performance'}),o2=$('o2'),oc=o2.getContext('2d');
function hx(h){return[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255]}
const C={};Object.entries({beltD:'#2a2e35',belt:'#454c57',rail:'#7b8594',chev:'#c3cbd6',steel:'#6b7584',light:'#c9d1dc',dark:'#2b2f36',yel:'#f2b33d',minerC:'#7d8796',brick:'#8a5038',roof:'#3a2a24',glow:'#ff8a2a',blue:'#44698f',gear:'#a9bfd8',olive:'#55553e',fire:'#ffb02e',tgreen:'#4e5e43',tgun:'#93a37f',barrel:'#2b2f36',concrete:'#8d8a83',copper:'#d08040',purple:'#c9a2ff',scrubC:'#3f7a62',fan:'#bfe8d4',white:'#dfe3e8',hq:'#5c636e',hq2:'#7a838f',red:'#d84040',brute:'#9a2a66',fly:'#ff9a2e',eye:'#ffe36b',nest:'#4d1c66',nestIn:'#140419',rock:'#6a6660',hit:'#ff5040',black:'#000000',out:'#24221f',vm:'#3b414b',flora1:'#2f5b4a',flora2:'#7af0ff',flora3:'#6b3fa0',flora4:'#4a6a3a',flora5:'#c04a8a',flora6:'#9ad04a',plate:'#aab2bc',plate2:'#9ba3ae',slab:'#57534b',inport:'#3a8fd8',win:'#cfe6ff',rust:'#6b3d24',char:'#2a2623',vm2:'#596170'}).forEach(([k,v])=>C[k]=hx(v));
const COL={};for(const k in IT)COL[k]=hx(IT[k].c);COL.io=hx('#4a515c');COL.co=hx('#98502c');COL.coal=hx('#1c1c20');
// the ground's depth alone, drawn just before its colours so that no ground behind other ground is worked out (render). Phones do that by themselves
const GPIT=`bool pit(vec2 p){vec2 q=abs(p-uLc);if(max(q.x,q.y)>${(CH_N*CM/2-1).toFixed(1)})return false;q=floor(p);ivec2 i=ivec2(mod(q,${RG_NM.toFixed(1)})),j=ivec2(mod(q+1.,${RG_NM.toFixed(1)}));return min(min(texelFetch(uHt,i,0).r,texelFetch(uHt,ivec2(j.x,i.y),0).r),min(texelFetch(uHt,ivec2(i.x,j.y),0).r,texelFetch(uHt,j,0).r))<${(-PL.H-.001).toFixed(3)};}`,GPRE={p:null,u:{}};
function gPreInit(vs){const p=gl.createProgram(),f=gl.createShader(gl.FRAGMENT_SHADER);gl.shaderSource(f,`#version 300 es
precision highp float;in vec3 vW;uniform float uPit;layout(location=0)out vec4 o;
${LIFT_GLSL}${GPIT}
void main(){if(uPit>.5&&pit(vW.xz))discard;o=vec4(0.);}`);gl.compileShader(f);gl.attachShader(p,vs);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return console.warn('ground depth off:',gl.getShaderInfoLog(f)||gl.getProgramInfoLog(p));
 GPRE.p=p;for(const u of['uVP','uPit'])GPRE.u[u]=gl.getUniformLocation(p,u)}
let MESH={},BT={},IB,prog,progG,U={},UG={},tex,LAYER='',GH=null;
function initGL(){if(!gl)return false;
 const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 m0;layout(location=4)in vec4 m1;layout(location=5)in vec4 m2;layout(location=6)in vec4 m3;layout(location=7)in vec4 iC;layout(location=8)in vec3 aB;layout(location=9)in vec3 aH;layout(location=10)in vec3 aK;
uniform mat4 uVP;${LIFT_GLSL}out vec3 vL;flat out vec3 vD;flat out vec3 vE;out vec3 vN;out vec3 vW;out vec4 vC;out vec2 vU;out vec3 vB;flat out vec3 vH;flat out vec3 vK;out vec3 vO;flat out float vS;flat out vec2 vDk;flat out float vGb;invariant gl_Position; /* the ground is drawn twice and must land on the same depth */
void main(){vDk=vec2(m0.w,m1.w);vGb=m2.w;mat4 M=mat4(vec4(m0.xyz,0.),vec4(m1.xyz,0.),vec4(m2.xyz,0.),m3);vec4 w=M*vec4(aP,1.);w.y+=gH(w.xz);vW=w.xyz;vN=mat3(M)*(m2.w>20.?aN/vec3(dot(m0.xyz,m0.xyz),dot(m1.xyz,m1.xyz),dot(m2.xyz,m2.xyz)):aN);vC=iC;vU=aU;vB=aB;vH=aH;vL=aP;vD=normalize(m0.xyz);vE=normalize(m1.xyz);vK=aK;vO=m3.xyz;vS=(length(m0.xyz)+length(m1.xyz)+length(m2.xyz))/3.;gl_Position=uVP*w;}`;
 /* Two programs from one source: GROUND fixes the switches for the ground draw, the other leaves the ground code out. Each then compiles much faster. */
 const FSof=g=>`#version 300 es
${g?"#define GROUND\n#define uGS 1.\n#define uTex 1.\n#define uMoss 0.\n#define uVM 0.\n#define uPl 0.\n#define uTr 0.":"#define uGS 0."}
precision highp float;in vec3 vL;flat in vec3 vD;flat in vec3 vE;in vec3 vN;in vec3 vW;in vec4 vC;in vec2 vU;in vec3 vB;flat in vec3 vH;flat in vec3 vK;in vec3 vO;flat in float vS;flat in vec2 vDk;flat in float vGb;uniform vec3 uL,uCam,uFog,uSky,uGnd;uniform vec3 uLC;uniform float uWire,uBump,uTm,uWA,uWL,uFD,uRB,uRS,uMA,uMS,uMF,uEW,uES,uSpS,uSpH;
#ifndef GROUND
uniform float uPl,uTex,uTr,uMoss,uVM;
#endif
uniform vec3 uPC,uPD,uPE;uniform float uCv,uMt,uSS;uniform vec3 uEC;uniform sampler2D uS,uXC,uXN,uXM,uXD;uniform vec2 uDt;uniform sampler2D uSp;uniform vec4 uG0,uG1,uG2,uG3;uniform int uN;layout(location=0)out vec4 o;
uniform float uPit;
${LIFT_GLSL}${g?'layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;'+(GL_ON?'layout(location=3)out vec4 o3;':'')+'':GC_GLSL}
/* the big flat square of ground is open where the land goes below it (hollows, 86-landmarks.js) */
${GPIT}
${DL_GLSL}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
/* noise: h3 at the eight corners round x, with what they share worked out once */
float vn(vec3 x){vec3 i=floor(x),f=x-i,a=fract(i*.3183099+.1)*17.,b=fract((i+1.)*.3183099+.1)*17.;f=f*f*(3.-2.*f);vec4 q=vec4(a.x,b.x,a.x,b.x),r=vec4(a.yy,b.yy),m=q*r,s=q+r,v=mix(fract(m*a.z*(s+a.z)),fract(m*b.z*(s+b.z)),f.z);vec2 w=mix(v.xz,v.yw,f.x);return mix(w.x,w.y,f.y);}
${GL_ON&&!g?'/* phones: two layers of noise on rocks and ore, not three */float fb(vec3 p){return vn(p)*.62+vn(p*3.1)*.38;}':'float fb(vec3 p){return vn(p)*.55+vn(p*2.3)*.3+vn(p*5.7)*.15;}'}
vec2 h2(vec2 p){p=fract(p*.3183099+.1)*17.;vec2 z=fract(vec2(1.3,7.9)*.3183099+.1)*17.;return fract(p.x*p.y*z*(p.x+p.y+z));} /* = h3(p,1.3), h3(p.yx,7.9) */
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.;vec2 m=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+h2(i+g)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;m=g;}else if(d<d2)d2=d;}return vec3(sqrt(d1),sqrt(d2)-sqrt(d1),h3(vec3(i+m,7.)));}
float rdg(vec2 p){return 1.-abs(2.*vn(vec3(p,1.7))-1.);}

#ifdef GROUND
/* procedural ground: 6 surface layers blended by a splat map (uSp: r = rock, g = flora, b = ore) plus noise */
/* cracks of the ground itself, for the magma of Ember Columns (01-regions.js): xy metres to the nearest one in the ore crust and between the stones, zw how much of each there is here */
vec4 gCk=vec4(9.,9.,0.,0.);float lkD;
vec3 lay(int s,vec2 p,float fn,float lg,float fd,float aw,out float h,out vec2 sp){vec3 c;sp=vec2(.06,12.);
 if(s==0){vec3 v=vor(p*.9+vec2(fb(vec3(p*.7,1.))*.6));float cr=1.-smoothstep(.0,.05,v.y),lip=smoothstep(.18,.02,v.y)*(1.-cr);lkD=v.y*.55;c=mix(vec3(.4,.38,.28),vec3(.36,.36,.27),v.z)*(.88+.14*fn);c=mix(c,c*1.1,lip);c=mix(c,vec3(.13,.11,.08),cr);h=.3+(1.-v.x)*.3+lip*.3-cr*.8+fn*.12*fd;sp=vec2(.15*(1.-cr),20.);}
 else if(s==1){vec3 v=vor(p*2.4),w=vor(p*7.+3.);float gap=1.-smoothstep(.02,.09,v.y);lkD=v.y*.21;c=mix(vec3(.14,.12,.095),vec3(.22,.19,.14),v.z)*(.8+.3*w.z);c=mix(c,vec3(.27,.23,.17)*(.8+.4*fn),gap);h=.2+v.z*.5+w.z*.15*fd-gap*.5+(1.-v.x)*.2;sp=vec2(.55*(1.-gap)+.05,50.);}
 else if(s==2){float m=fb(vec3(p*.45,9.))+fn*.15,lic=smoothstep(.55,.62,m),rim=smoothstep(.52,.58,m)-lic;vec3 v=vor(p*9.);c=mix(vec3(.27,.21,.14),vec3(.33,.26,.17),lg)*(.85+.25*fn);vec3 lc=mix(vec3(.24,.28,.15),vec3(.3,.33,.19),fb(vec3(p*2.,4.)))*(.85+.3*(1.-v.x));c=mix(c,lc,lic);c=mix(c,vec3(.36,.36,.26),rim*.6);h=.25+lic*.3+rim*.15+(1.-v.x)*lic*.2*fd+fn*.15*fd;sp=vec2(.06+.12*lic,16.);}
 else if(s==3){float w1=fb(vec3(p*.5,8.)),r1=rdg(p*.7+w1),r2=rdg(p*2.3+4.+w1*.5),vein=max(smoothstep(.975-aw,.99,r1),smoothstep(.985-aw,.995,r2)*.6)*mix(.4,1.,smoothstep(.3,.6,lg));c=mix(vec3(.19,.15,.1),vec3(.24,.19,.12),lg)*(.85+.3*fn);c=mix(c,vec3(.36,.35,.25),vein*.5);h=.3+vein*.35+fn*.12*fd;sp=vec2(.08+.25*vein,30.);}
 else if(s==4){vec3 v=vor(p*3.2);float nod=smoothstep(.55,.05,v.x);c=mix(vec3(.22,.21,.14),mix(vec3(.29,.28,.17),vec3(.32,.29,.18),v.z),nod*.7)*(.9+.15*fn);h=.15+nod*.3+fn*.08*fd;sp=vec2(.05+.25*nod,36.);}
 else {vec2 q=vec2(p.x*.8+p.y*.6,-p.x*.6+p.y*.8);float rp=sin(q.x*5.+fb(vec3(p*.6,3.))*6.)*.5+.5;vec3 v=vor(p*2.2);float pit=(1.-smoothstep(.06,.13,v.x))*step(.85,v.z);c=mix(vec3(.3,.28,.19),vec3(.36,.34,.23),rp)*(.9+.15*fn);c=mix(c,vec3(.2,.18,.12),pit*.7);h=.1+rp*.3*(.5+.5*fd)-pit*.4+fn*.06*fd;sp=vec2(.03,8.);}
 return c;}
vec3 gnd(vec2 p0,float dist,out float h,out vec2 sp,out vec3 em,out vec3 gn){gn=vec3(0.,1.,0.);em=vec3(0.);vec2 p=p0*uG0.x;float fn=fb(vec3(p*6.,2.)),lg=fb(vec3(p*.15,5.)),fd=1.-smoothstep(10.,40.,dist);
 vec2 wp=p0+(vec2(fb(vec3(p0*.22,21.)),fb(vec3(p0*.22,37.)))-.5)*3.5+(vec2(vn(vec3(p0*.9,5.)),vn(vec3(p0*.9,9.)))-.5)*.8;vec3 S=textureLod(uSp,wp/${(CH_N*CM).toFixed(2)},0.).rgb;float 
 rk=smoothstep(.15,.7,S.r*uG1.x+(lg-.5)*.3),fl=smoothstep(.3,.75,S.g*uG1.y+(fn-.5)*.15)*(1.-rk),or=smoothstep(.1,.6,S.b*uG1.z+(lg-.5)*.3)*(1.-rk)*(1.-fl),op=max(0.,1.-rk-fl-or),n1=op>0.?smoothstep(.35,.65,fb(vec3(p0*.035/uG2.x,11.))):0.,n2=fl>0.?smoothstep(.4,.6,fb(vec3(p0*.05/uG2.x,13.))+uG2.y-.5):0.;
 float w[6];w[0]=or;w[1]=rk;w[2]=fl*(1.-n2);w[3]=fl*n2;w[4]=op*(1.-n1)*uG1.w*2.;w[5]=op*(1.-(1.-n1)*uG1.w*2.);if(uG3.x>.5){for(int i=0;i<6;i++)w[i]=float(i==int(uG3.x+.5)-1);}
 vec3 c=vec3(0.),cs[6];float tw=0.,hs[6],hr[6];vec2 sps=vec2(0.),ss[6];float hmax=-9.;
 float e=.03;float aw=fwidth(rdg(p*.7+fb(vec3(p*.5,8.))))*1.5+.004;int nt=dist<35.?uN:1;vec2 hd[6];vec3 fq=vec3(fn,0.,0.);if(nt>1){fq.y=fb(vec3((p+vec2(e*uG0.x,0.))*6.,2.));fq.z=fb(vec3((p+vec2(0.,e*uG0.x))*6.,2.));}
 /* The sample loop's limit is a uniform (uN = 3) so the compiler can't unroll it: 18 inlined copies of lay() took about 30 s to compile on Windows. Keep the layer loop at a constant 6: with a uniform limit there too, the salt crust cracks came out thinner. j: 0 = here, 1 = a step in x, 2 = a step in z */
 for(int i=0;i<6;i++){hs[i]=-9.;hd[i]=vec2(0.);if(w[i]>.02){for(int j=0;j<nt;j++){float t;vec2 st;vec3 cl=lay(i,p+vec2(j==1?e*uG0.x:0.,j==2?e*uG0.x:0.),j==0?fq.x:j==1?fq.y:fq.z,lg,fd,j==0?aw:.004,t,st);if(j==0){cs[i]=cl;hr[i]=t;ss[i]=st;if(i==0)gCk.x=lkD/uG0.x;else if(i==1)gCk.y=lkD/uG0.x;}else if(j==1)hd[i].x=t;else hd[i].y=t;}hs[i]=hr[i]+w[i]*1.6;hmax=max(hmax,hs[i]);}}
 h=0.;vec2 hx=vec2(0.);for(int i=0;i<6;i++){if(hs[i]<-8.)continue;float k=max(0.,hs[i]-hmax+uG0.w)*w[i];c+=cs[i]*k;h+=hr[i]*k;sps+=ss[i]*k;hx+=hd[i]*k;tw+=k;if(i==0)gCk.z=k;else if(i==1)gCk.w=k;}
 tw=max(tw,1e-4);gCk.zw/=tw;c/=tw;h/=tw;sp=sps/tw;
 if(nt>1){float D=.15*uG0.y;gn=normalize(vec3(-(hx.x/tw-h)/e*D,1.,-(hx.y/tw-h)/e*D));} /* real surface normal from the height field, ~15 cm deep at 100% */
 h*=uG0.y;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,uG2.w)*uG2.z*vec3(1.+.15*uG3.y,1.-.04*uG3.y,1.-.12*uG3.y);return max(c,0.);}
${RG_GLSL}${MG_GLSL()}${WT_GLSL}#endif
void main(){
#ifdef GROUND
if(uPit>.5&&pit(vW.xz))discard;
#endif
 vec3 Vv=normalize(uCam-vW),fn=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(fn,Vv)<0.)fn=-fn;float ndv=dot(fn,Vv);vec3 n=normalize(vN+vec3(0.,1e-5,0.));if(dot(n,fn)<0.&&(ndv>.2||dot(n,Vv)<-.05))n=-n;vec3 gn0=n,b=vC.rgb,xm=vec3(1.,0.,0.);if(uTex>.5)b*=texture(uS,vW.xz/${(CH_N*CM).toFixed(2)}).rgb;
 float dist=length(uCam-vW),fade=1.-smoothstep(25.,90.,dist),dt=0.,dk=0.,gw=0.;
 if(uMoss>.5){float fr=step(1.5,vU.x);vec2 mU=vU-vec2(2.*fr,0.);b*=texture(uXC,mU).rgb*(1.+.12*fr);vec4 xt=texture(uXM,mU);gw=(1.-xt.a)*2.*(1.-fr);xm=mix(xt.rgb,vec3(1.,.15,.75),fr);vec3 q=normalize(texture(uXN,mU).rgb*2.-1.),lz=cross(vD,vE),lp=vW-vO;lp=vec3(dot(lp,vD),dot(lp,vE),dot(lp,lz))*uDt.x;vec3 px=dFdx(lp),py=dFdy(lp);
  if(dist<24.&&uBump>.5){vec3 w=pow(abs(q),vec3(5.));w/=w.x+w.y+w.z;vec3 a=textureGrad(uXD,lp.zy,px.zy,py.zy).rgb-.5,e=textureGrad(uXD,lp.xz+.37,px.xz,py.xz).rgb-.5,g=textureGrad(uXD,lp.xy+.71,px.xy,py.xy).rgb-.5;float k=1.-smoothstep(14.,24.,dist);dk=k;dt=(a.r*w.x+e.r*w.y+g.r*w.z)*k;vec3 s=(vec3(0.,a.b,a.g)*w.x+vec3(e.g,0.,e.b)*w.y+vec3(g.g,g.b,0.)*w.z)*4.*k*uDt.y;q=normalize(q-(s-dot(s,q)*q));b*=1.+dt*1.35;xm.g=clamp(xm.g+dt*1.1*smoothstep(.02,.3,xm.g),0.,1.);xm.b=clamp(xm.b+dt*.8,0.,1.);}
  q=normalize(vD*q.x+vE*q.y+lz*q.z);n=normalize(mix(n,q,uRB*(1.-fr)));} /* fr: a fresh break on an ore chunk keeps its own flat face */ /* painted minerals, with a repeating close-up picture on top: see 41-minerals.js */
 vec3 P=vW*(uTex>.5?vec3(1.6):(uMoss>.5?vec3(uRS*14.):vec3(2.2)));if(uPl>.5){vec2 q;if(uPl<1.5){vec3 sd=normalize(cross(vec3(0.,1.,0.),vD));q=vec2(dot(vW,vD)-uTm*2.,dot(vW,sd));}else{vec2 rl=vL.xz-vec2(1.,-1.);q=vec2((3.14159265-atan(rl.y,rl.x)-1.5707963*uTm)*1.,length(rl));}P=vec3(q*2.2,0.);}float bh=${GL_ON&&!g?'dist>30.?.5:':''}fb(P);vec3 gE=vec3(0.),gN=vec3(0.,1.,0.);vec2 gSp=vec2(0.);float gNf=0.;
#ifdef GROUND
 {float gh;vec3 A=gnd(vW.xz,dist,gh,gSp,gE,gN);b=A*mix(vec3(1.),clamp(b/vec3(.41,.37,.25),.3,1.5),uG0.z);
  /* cliffs: bare layered rock, seen from the side */ float sl=vGb>20.?0.:smoothstep(.84,.62,gn0.y);if(sl>0.){float hz=abs(gn0.x)>abs(gn0.z)?vW.z:vW.x,wb=fb(vW*.35)*2.6,bd=vn(vec3(vW.y*1.7+wb,hz*.05,3.)),cr=vn(vec3(hz*1.9+wb*.6,vW.y*.35,9.));vec3 rk=mix(vec3(.15,.13,.105),vec3(.33,.29,.215),bd)*(.72+.5*fb(vW*2.7))*(.6+.4*smoothstep(.12,.4,cr));b=mix(b,rk,sl);gh=mix(gh,bd*.8+cr*.5+fb(vW*5.)*.3,sl);gSp*=1.-.6*sl;}if(uRO>.5)rgG(vW,sl,gn0.y,dist,gN,b,gh,gSp,gE);mgG(vW.xz,1.-sl,b,gh,gSp,gN,gE);{float wn=1.-textureLod(uSp,(vW.xz+(vec2(vn(vec3(vW.xz*1.3,5.)),vn(vec3(vW.xz*1.3,9.)))-.5)*1.1)/${(CH_N*CM).toFixed(2)},0.).a;if(wn>.02){float wf=fb(vec3(vW.xz*2.2,31.)),wk=smoothstep(.12,.7,wn+(wf-.5)*.5)*(1.-sl);vec3 wc=(mix(vec3(dot(b,vec3(.3,.59,.11))),b,.65)*1.2+vec3(.04,.032,.02))*(.84+.32*wf);b=mix(b,wc,wk*.85);gh=mix(gh,.35+.25*wf,wk*.75);gSp.x*=1.-.6*wk;gN=normalize(mix(gN,vec3(0.,1.,0.),wk*.75));}} /* worn by traffic: packed, pale and smooth (99-tracks.js) */ gNf=1.-smoothstep(25.,35.,dist);{float se=gSho(vW.xz);if(se>-5.&&dist<260.&&uLft<1.){shoreG(vW.xz,se,sl,b,gSp,gE,gh);gN=normalize(mix(gN,vec3(0.,1.,0.),smoothstep(-1.,.8,se)*.6));}}bh=gh*(1.-gNf)+.5*gNf;}
#endif
 if(uMoss>.5){}
 else if(uBump>.5&&fade>0.&&uVM<.5&&uPl<.5){vec3 dpx=dFdx(vW),dpy=dFdy(vW);float bx=dFdx(bh),by=dFdy(bh);vec3 r1=cross(dpy,n),r2=cross(n,dpx);float det=dot(dpx,r1);
  vec3 gr=sign(det)*(bx*r1+by*r2);float k=(uTex>.5?.4:.06)*fade*smoothstep(.1,.4,ndv);if(abs(det)>1e-9)n=normalize(abs(det)*n-k*gr);}
 if(gNf>0.)n=normalize(mix(n,normalize(vec3(gn0.x+gN.x,gn0.y*gN.y,gn0.z+gN.z)),gNf));
 float moss=0.,cav=uMoss>.5?1.-xm.r:0.;if(uMoss>.5&&(uMA>0.||xm.g>0.)){vec2 mq=(vW.xz-vO.xz)*uMS+vO.xz*.173;float tp=(uMA>0.?fb(vec3(mq.x,mq.y,3.)):0.)+cav*.28+dt*.6;float down=max(1.-smoothstep(uMF-.3,uMF+.3,n.y),cav*uCv),th=mix(.8,.15,uMA);moss=clamp(down*1.3*smoothstep(th+.05*dk,th+.17-.05*dk,tp),0.,1.)*step(.001,uMA);float tn=moss>0.?clamp((fb(vW*4.3+9.)-.28)*2.3,0.,1.):0.;float we=uMoss>.5?clamp(smoothstep(max(.02,.5-.42*uEW),.95-.45*min(uEW,1.6)*.6,xm.g)*uES,0.,1.):0.;we=mix(we,smoothstep(.2,.95,we+dt*1.3*step(.02,we))*min(uES*1.1,1.),dk*.75);b=mix(b*(1.-cav*.35),uEC*vC.rgb*(1.+dt*1.3),we);moss*=1.-we*.75;b=mix(b,mix(mix(uPD,uPC,min(tn*2.,1.)),uPE,max(tn*2.-1.,0.))*(1.-cav*.3)*(1.+dt*1.5),moss);}
 float ed=99.;if(vH.x>0.)ed=min(ed,vB.x*vH.x);if(vH.y>0.)ed=min(ed,vB.y*vH.y);if(vH.z>0.)ed=min(ed,vB.z*vH.z);if(vK.x>0.)ed=min(ed,(1.-vB.x)*vK.x);if(vK.y>0.)ed=min(ed,(1.-vB.y)*vK.y);if(vK.z>0.)ed=min(ed,(1.-vB.z)*vK.z);ed*=vS;
 if(ed<99.&&uES>0.){float ch=vn(vW/uWL+11.)*.7+vn(vW/uWL*3.1+5.)*.3,W=uEW*max(.04,1.+uWA*(ch-.5)*2.),aa=fwidth(ed);float t_=clamp(ed/W,0.,1.),soft=1.-t_*t_*t_*(t_*(t_*6.-15.)+10.);float bw=soft;b=mix(b,min(b*1.5+.1,vec3(1.)),bw*uES);moss*=1.-soft;}
 b*=uMoss>.5||uTex>.5||uPl>.5?.9+bh*.2:.97+bh*.06;
 float gk=0.;vec2 gcS=vec2(0.);
#ifdef GROUND
 o1=vec4(b,.25+.75*clamp(bh,0.,1.));o2=vec4(n.xz*.5+.5,gSp.x*uG3.z,gSp.y*uG3.w/100.);${GL_ON?'o3=vec4(gE*.5,1.);':''}
#else
 /* the foot: the ground's own colour, relief and shine where it stands, up to a ragged line; higher on what faces up, where soil settles */
 if(vGb>0.&&dist<150.){float ab=vW.y-gHt(vW.xz)-(vDk.x==0.?vDk.y:0.);if(ab<vGb*3.5){vec4 q,w;if(gcAt(vW.xz-normalize(vN).xz*max(ab,0.)*(.9+smoothstep(.1,-.4,normalize(vN).y)*1.2),q,w)){float r=vn(vW*7.)*.6+vn(vW*19.+3.)*.4,up=smoothstep(.35,.9,n.y);gk=1.-smoothstep(-.1,.28,ab/(vGb*(1.+1.6*up))-r*.62-(q.a-.6)*.35*step(ab,vGb));gk=max(gk,1.-smoothstep(0.,.18*vGb,ab));gk*=min(1.,uGcP.z);
  b=mix(b,q.rgb,gk);vec2 g=w.rg*2.-1.;vec3 gn_=vec3(g.x,sqrt(max(.1,1.-dot(g,g))),g.y);n=normalize(mix(n,gn_,gk*(1.-.45*smoothstep(0.,vGb,ab))));gcS=vec2(w.b*(1.-.75*smoothstep(0.,vGb,ab)),w.a*100.);xm.b*=1.-gk;xm.g*=1.-gk;gw*=1.-gk;moss*=1.-gk;}}}
#endif
 float d=max(dot(n,uL),0.);vec3 V=normalize(uCam-vW),Hh=normalize(uL+V);float spS=(uGS>.5&&uTex>.5?gSp.x*uG3.z:uTex>.5?.08:uMoss>.5?uSpS*(.3+1.2*xm.b):.35)*(1.-moss*.8),sh_=uGS>.5&&uTex>.5?max(1.,gSp.y*uG3.w):uTex>.5?12.:uMoss>.5?uSpH:40.;spS=mix(spS,gcS.x,gk);sh_=mix(sh_,max(1.,gcS.y),gk);float sp=pow(max(dot(n,Hh),0.),sh_)*spS*d;
 vec3 c=b*(mix(uGnd,uSky,n.y*.5+.5)*.8+d*uLC)+sp*uLC+gE+b*gw*2.2*(1.-abs(uSS));
 /* glass the light goes into (Glass Surf): gw is how thin it is there, baked in Blender. It comes out again where the sun stands behind, a little all round, the sky's too; thick parts swallow all but the deep colours */
 float fz=.3+xm.b;if(uSS<0.){float th=gw*(1.-gk);c+=b*vec3(1.05,.66,.52)*((pow(max(dot(V,-normalize(uL+n*.35)),0.),2.5)*.9+max(.5-.5*dot(n,uL),0.)*.35)*uLC+.25*mix(uGnd,uSky,.5))*th*-uSS;float l=dot(c,vec3(.33)),e=max(l-.22,0.);c*=(l-e+e/(1.+1.6*e))/max(l,1e-4);}if(uSS>0.){float th=gw*(1.-gk),bk=pow(max(dot(V,-normalize(uL+n*.35)),0.),2.5),wr=max(.55-.45*dot(n,uL),0.);vec3 tn=mix(vec3(.004,.045,.075),vec3(.10,.40,.42),th)*(.4+.8*min(b.g,.7));c+=tn*((bk*.95+wr*.30)*th*uLC+(.16+.8*th)*mix(uGnd,uSky,.6-.4*n.y))*uSS;vec3 rd=normalize(-V-n*.4);c=mix(c,mix(uGnd*.6,uSky*1.1+uFog*.4,smoothstep(-.2,.45,rd.y))*mix(vec3(.18,.55,.62),vec3(.6,.93,.92),th),min(th*th*.55*uSS,.6)*(1.-gk));fz=mix(fz,(.2+2.1*pow(1.-max(dot(n,V),0.),4.))*(.3+xm.b),uSS);}if(uMoss>.5&&uMt>0.){vec3 rf=reflect(-V,n);c+=(b*.9+.012)*uMt*(1.-gk)*fz*(1.-moss)*(1.-cav*.8)*mix(uGnd*.5,uSky*1.4+uFog*.5,smoothstep(-.15,.5,rf.y));}
 if(uPn>0&&uVM<.5){vec3 ps;c+=b*ptL(vW,n,V,uTex>.5?14.:36.,ps);c+=ps*spS;} /* flashes and glowing enemies: 06-lights.js */
 float vm=uTr<.5&&vC.a>1.5?1.:0.,e=uTr>.5?.35:vC.a-2.*vm; /* view modes: 90-views.js */ c=mix(c,b*1.25,e);if(vDk.x!=0.){float q=(abs(vDk.x)<1.5?vW.x:vW.z)-vDk.y;c*=1.-smoothstep(.06,.42,q*sign(vDk.x));} /* inside a port: see 39-dark.js */ float f=1.-exp(-pow(uFD*length(uCam-vW),2.));vec3 oc_=mix(c,uFog,clamp(f,0.,1.));if(uWire>.5){float e_=min(vB.x,min(vB.y,vB.z)),w_=1.-smoothstep(0.,fwidth(e_)*1.5,e_);oc_=mix(oc_*.35,vec3(.4,1.,.6),w_);}o=vec4(oc_,uTr>.5?vC.a:1.-vm);}`;
 const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
 const vs=sh(gl.VERTEX_SHADER,VS);if(!GL_ON)gPreInit(vs);const mk=g=>{const p=gl.createProgram(),f=gl.createShader(gl.FRAGMENT_SHADER);gl.shaderSource(f,FSof(g));gl.compileShader(f);gl.attachShader(p,vs);gl.attachShader(p,f);gl.linkProgram(p);return[p,f]};
 const ok=([p,f])=>{if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getShaderInfoLog(f)||gl.getProgramInfoLog(p));return p};
 const pm=mk(0),pg=mk(1);glInit(vs);prog=ok(pm);progG=ok(pg); /* both start compiling before either is waited for */
 for(const[p,T]of[[prog,U],[progG,UG]]){gl.useProgram(p);for(const u of['uVP','uL','uCam','uFog','uSky','uGnd','uFD','uTex','uTr','uS','uMoss','uVM','uRB','uRS','uMA','uMS','uMF','uEW','uES','uWA','uWL','uPl','uTm','uWire','uBump','uLC','uSpS','uSpH','uPC','uPD','uPE','uCv','uMt','uSS','uPit','uEC','uXC','uXN','uXM','uXD','uDt','uSp','uG0','uG1','uG2','uG3','uN','uMgC','uMgN','uMgS','uMgA','uPn','uPp','uPc'])T[u]=gl.getUniformLocation(p,u)}gl.uniform1i(UG.uN,3);gl.useProgram(prog);
 IB=gl.createBuffer();
 tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 buildMeshes();initSky();gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);return true}
let skyP,skyU={},skyVAO,landOK=0;
function initSky(){const VS=`#version 300 es
layout(location=0)in vec2 aP;out vec2 vP;void main(){vP=aP;gl_Position=vec4(aP,1.,1.);}`;
 const FS=`#version 300 es
precision highp float;in vec2 vP;out vec4 o;uniform vec3 uR,uUp,uF,uSun,uM1,uM2,uM3,uHor,uZen,uFogC;uniform vec2 uTan;uniform float uT,uDay,uFogK,uLandOK;uniform vec4 uRg;uniform sampler2D uLand;
float h1(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb3(vec3 p){float s=0.,w=.5;for(int i=0;i<4;i++){s+=w*n3(p);p=p*2.07+vec3(1.7,9.2,3.1);w*=.5;}return s/.94;}
float ridge(float a,float s,float amp){float h=0.,w=.5,f=1.;for(int i=0;i<5;i++){h+=w*n1(a*f+s);f*=2.1;w*=.5;}return amp*(h-.3);}
vec3 stars(vec3 d,float sc,float th,float sz,float fl){vec3 p=d*sc,c=floor(p);float h=h3(c);if(h<th)return vec3(0.);
 vec3 q=p-(c+.5+(vec3(h3(c+1.),h3(c+2.),h3(c+3.))-.5)*.6);q-=d*dot(q,d);float r=length(q),hb=h3(c+5.);
 float b=smoothstep(sz,0.,r)*(.35+.65*hb*hb);
 if(fl>0.&&hb>.8){float qx=abs(dot(q,uR)),qy=abs(dot(q,uUp));b+=fl*(max(0.,1.-qx/(sz*9.))*smoothstep(sz*.35,0.,qy)+max(0.,1.-qy/(sz*9.))*smoothstep(sz*.35,0.,qx))+fl*.4*smoothstep(sz*4.,0.,r);}
 return mix(vec3(.7,.82,1.),vec3(1.,.9,.78),h3(c+7.))*b*(.85+.15*sin(uT*(1.+hb*4.)+hb*50.));}
// sphere at distance 1 in direction m, angular radius r: returns hit t (or -1) and normal
float lum(vec3 c){return dot(c,vec3(.3,.5,.2));}
float sph(vec3 d,vec3 m,float r,out vec3 n,out float aa){float c=dot(d,m),q=r*r-(1.-c*c);aa=0.;if(c<0.||q<0.)return -1.;float t=c-sqrt(q);n=(d*t-m)/r;aa=smoothstep(0.,r*r*.02+1e-6,q);return t;}
vec3 moonC(vec3 n,vec3 m,vec3 tint){float li=max(dot(n,uSun),0.);float cr=.72+.28*fb3(n*5.+m*9.)-.25*smoothstep(.55,.7,n3(n*9.+m*3.));return tint*cr*(li*1.05+.025)+vec3(.35,.3,.55)*pow(1.-max(dot(n,-normalize(m)),0.),3.)*.25;}
void main(){vec3 d=normalize(uF+vP.x*uTan.x*uR+vP.y*uTan.y*uUp);float el=d.y,az=atan(d.z,d.x);
 float hh=max(el,0.);vec3 col=mix(uHor,uZen,pow(hh,.3));
 float sd=dot(d,uSun),sunUp=smoothstep(-.12,.05,uSun.y),dusk=smoothstep(.5,0.,abs(uSun.y+.02));
 vec2 dh=normalize(d.xz+1e-5),sh=normalize(uSun.xz+1e-5);float saz=max(dot(dh,sh),0.);
 col+=vec3(1.,.42,.14)*exp(-hh*7.)*pow(saz,3.)*dusk*.9;
 col+=vec3(1.,.55,.28)*pow(max(sd,0.),5.)*.45*(1.-uDay*.6)*smoothstep(-.3,.1,uSun.y);
 float vis=(1.-uDay)*.92+.08,hz0=smoothstep(-.01,.22,el);
 if(el>-.02){vec3 nB=normalize(vec3(.42,.5,-.76));float x=dot(d,nB),band=exp(-x*x*7.),core=exp(-x*x*35.);
  vec3 dw=d+.15*vec3(n3(d*4.),n3(d*4.+7.),n3(d*4.+13.));float f=fb3(dw*3.)*.7+.3*fb3(dw*11.),g=fb3(dw*8.+5.),du=fb3(dw*6.+11.)*.75+.25*fb3(dw*20.);
  float dens=band*smoothstep(.35,.85,f+.25*band);float dust=smoothstep(.45,.68,du)*exp(-x*x*22.);
  vec3 gal=vec3(.42,.18,.68)*dens*.75+vec3(.18,.42,.85)*g*g*band*.55+vec3(.9,.82,1.)*pow(dens*g,2.)*core*1.4;
  gal*=1.-dust*.85;col+=gal*vis*hz0*.8;
  vec3 st=stars(d,380.,.93-band*.1,.09,0.)*.9+stars(d,160.,.975,.07,.5)*1.5+stars(d,700.,.9-band*.25,.12,0.)*.5*band;
  col+=st*vis*hz0*(1.-dust*.6);}
 // ringed giant (uM1) and two small moons
 vec3 pn;float pa;float tp=sph(d,uM1,.17,pn,pa);
 vec3 ta=normalize(cross(uM1,vec3(0,1,0))+1e-5),tb=cross(ta,uM1),rn=normalize(uM1*.3+tb*.82+ta*.48);
 float dr=dot(d,rn),tr=abs(dr)>1e-4?dot(uM1,rn)/dr:-1.;vec3 pr=d*tr-uM1;float rd=length(pr)/.17;
 float ra=0.;if(tr>0.&&rd>1.22&&rd<2.35){ra=smoothstep(1.22,1.3,rd)*smoothstep(2.35,2.2,rd)*(.45+.55*n1(rd*28.))*(1.-.85*smoothstep(.04,0.,abs(rd-1.86)))*.85;
  vec3 pw=pr+uM1;float sc=dot(pw-uM1,uSun);vec3 cl=pw-uM1-uSun*sc;if(sc<0.&&length(cl)<.17)ra*=.35;}
 vec3 rc=vec3(.82,.76,.84)*(.22+.85*max(abs(dot(rn,uSun)),.25));
 float dayK=1.-uDay*.35,occ=0.;
 if(ra>0.)col=mix(col,rc,ra*dayK);
 if(tp>0.){occ=pa;float lat=dot(pn,rn),li=max(dot(pn,uSun),0.);
  float bnd=n1(lat*13.+fb3(pn*3.)*1.6),sw=fb3(vec3(lat*22.,pn.x*4.,pn.z*4.));
  vec3 tx=mix(vec3(.5,.4,.46),vec3(.86,.72,.62),bnd);tx=mix(tx,vec3(.62,.55,.72),sw*.5);
  vec3 pc=tx*(li*1.1+.02)+vec3(.45,.4,.85)*pow(1.-max(dot(pn,-d),0.),3.)*(.25+li*.6);
  if(ra>0.&&tr<tp)pc=mix(pc,rc,ra);
  float da=mix(1.,smoothstep(0.,.3,li+ra),clamp(lum(col)*2.5,0.,1.));col=mix(col,mix(pc,col+pc*.5,uDay*.35),pa*dayK*da);}
 vec3 mn;float ma;float tm=sph(d,uM2,.04,mn,ma);if(tm>0.)occ=max(occ,ma);if(tm>0.)col=mix(col,moonC(mn,uM2,vec3(.78,.72,.74)),ma*dayK*mix(1.,smoothstep(0.,.3,dot(mn,uSun)),clamp(lum(col)*2.5,0.,1.)));
 tm=sph(d,uM3,.022,mn,ma);if(tm>0.)occ=max(occ,ma);if(tm>0.)col=mix(col,moonC(mn,uM3,vec3(.6,.75,.9)),ma*dayK*mix(1.,smoothstep(0.,.3,dot(mn,uSun)),clamp(lum(col)*2.5,0.,1.)));
 col+=vec3(1.,.9,.72)*(smoothstep(.9993,.9997,sd)*4.+pow(max(sd,0.),300.)*1.6)*sunUp*(1.-occ);
 // clouds: perspective sheet near the horizon, lit orange toward the sun
 if(el>0.){vec2 cu=d.xz/(el+.06)*.55+vec2(uT*.004,0.);float c=fb3(vec3(cu,uT*.003))*.8+.2*fb3(vec3(cu*3.,1.));
  float cm=smoothstep(.42,.72,c)*smoothstep(0.,.05,el)*smoothstep(.5,.12,el);
  vec3 cb=mix(vec3(.07,.055,.12),vec3(.5,.46,.62),uDay);vec3 cg=vec3(1.,.5,.24)*(pow(saz,2.)*dusk*1.3+pow(max(sd,0.),6.)*.6*sunUp);
  vec3 cc=cb+cg*(.5+.8*smoothstep(.5,.85,c));col=mix(col,cc,cm*.82);}
 // distant landscape: 4 layers, 0 farthest
 vec3 lc=vec3(0.);float lay=0.;vec3 hzC=mix(uFogC,vec3(.4,.34,.58)*(.32+.68*uDay)+uHor*.3,.5);
 if(uLandOK>.5){float u=az/3.14159265,v=(380.-asin(clamp(el,-1.,1.))*564.68)/500.;
  if(v>0.){float dux=dFdx(u),duy=dFdy(u);dux-=2.*sign(dux)*step(1.,abs(dux));duy-=2.*sign(duy)*step(1.,abs(duy));
   vec4 tx=textureGrad(uLand,vec2(u,min(v,.998)),vec2(dux,dFdx(v)),vec2(duy,dFdy(v)));if(v>.998)tx.a=1.;
   float lv=.3+.78*uDay+.12*dusk;vec3 lt=tx.rgb*lv*mix(vec3(.8,.82,1.),vec3(1.06,1.,.95),uDay);
   lt=mix(lt,dot(lt,vec3(.4,.4,.2))*uRg.rgb,uRg.a*.8);lt=mix(lt,mix(hzC,uFogC,uRg.a),.1+.3*exp(-max(el,0.)*12.)+.22*uRg.a);col=mix(col,lt,tx.a);}}
 else{
 for(int i=0;i<4;i++){float fi=float(i),S_=fi*17.3+3.,fr=1.6+fi*1.7,amp=.42-fi*.1;
  float t=ridge(az*fr,S_,amp*.4)+ridge(az*fr*4.,S_+5.,amp*.06)+.01;
  float mq=n1(az*fr*.6+S_*2.),mz=smoothstep(.6,.64,mq);t=mix(t,amp*(.3+.3*h1(floor(az*fr*.6+S_*2.)))+.006*n1(az*120.),mz);
  float cq=az*fr*.45+S_*1.3,cI=floor(cq),cu=fract(cq)-.5;
  if(h1(cI+2.)>.35){float E=pow(max(0.,1.-abs(cu)*2.4),1.4)*(.5+.8*h1(cI+3.));float sp=az*fr*6.+S_,si=floor(sp),sf=fract(sp);float sk=h1(si+4.)>.45?1.:0.;
   float sh_=pow(max(0.,1.-abs(sf-.5)*2.),1.5)*sk;float s2=pow(max(0.,1.-abs(fract(sp*2.7+.4)-.5)*2.),1.8);
   t=max(t,t*.6+amp*E*(sh_*(.5+.9*h1(si))+s2*.3*h1(floor(sp*2.7+.4)+9.))*(1.+.06*n1(az*fr*90.)));}
  bool solid=el<t;
  float ac=az*fr*.3+S_*.37,aI=floor(ac),au=(fract(ac)-.5)/.16;
  if(abs(au)<1.&&h1(aI+9.)>.55&&i>0){float ah=amp*(.3+.25*h1(aI)),th=ah*(.45+.25*h1(aI+3.)),k=sqrt(max(0.,1.-au*au));float top=(ah+th)*sqrt(max(0.,1.-au*au*.7))*(.93+.1*n1(az*fr*25.));
   if(el<top&&el>ah*k)solid=true;if(el<ah*k&&el>-.02&&abs(au)<.96)solid=false;}
  if(solid){float lv=.38+.62*uDay+.15*dusk,hr=clamp(el/max(t,.01),0.,1.);
   vec3 base=mix(vec3(.13,.09,.12),vec3(.3,.24,.3),hr)*lv;
   base*=.78+.32*n2(vec2(az*fr*70.,el*9.));base*=.92+.08*sin(el*90.+n1(az*fr*9.)*5.);
   base=mix(base,vec3(.52,.52,.68)*lv,smoothstep(.7,.95,hr)*smoothstep(.5,.7,n2(vec2(az*fr*40.,el*60.)))*.45);
   float edge=smoothstep(.025,0.,t-el);base+=vec3(1.,.55,.3)*(edge*.5+.12*hr)*pow(saz,2.)*(sunUp*.6+dusk*.6);
   float fis=step(.985,n1(az*300.+S_))*step(el,t*.7)*(.5+.5*sin(uT*1.3+az*40.));base+=vec3(.55,.45,1.)*fis*(.2+.6*(1.-uDay))*step(2.,fi);
   float hzA=.74-fi*.21,mist=n2(vec2(az*6.+uT*.02*(fi+1.),el*30.))*exp(-max(el,0.)*14.);
   lc=mix(base,hzC,clamp(hzA+mist*.45,0.,1.));lay=1.;}}
 if(lay>.5)col=lc;}
 col=mix(col,uFogC,uFogK*exp(-max(el,0.)*25.));
 o=vec4(col,1.);}`;
 const sh=(t,src)=>{const x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
 skyP=gl.createProgram();gl.attachShader(skyP,sh(gl.VERTEX_SHADER,VS));gl.attachShader(skyP,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(skyP);
 for(const u of['uR','uUp','uF','uSun','uM1','uM2','uM3','uHor','uZen','uFogC','uTan','uT','uDay','uFogK','uLandOK','uLand','uRg'])skyU[u]=gl.getUniformLocation(skyP,u);
 // painted 360° backdrop (land.webp: 180° wide, mirrored); procedural layers until it loads
 const li=new Image();li.crossOrigin='anonymous';li.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,li);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.activeTexture(gl.TEXTURE0);landOK=1};li.src='land.webp';
 skyVAO=gl.createVertexArray();gl.bindVertexArray(skyVAO);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null)}
let tod0=Math.random();const lerp3=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),nrm3=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
let todFrozen=null;function skyState(T){const dl=(typeof GRS!=='undefined'?GRS.daylen:480),live=tod0+T/dl+.03*Math.sin(T/97);if(typeof GRS!=='undefined'&&GRS.freeze){if(todFrozen===null)todFrozen=live;}else if(todFrozen!==null){tod0+=todFrozen-live;todFrozen=null}const tod=todFrozen!==null?todFrozen:(tod0+T/dl+.03*Math.sin(T/97)),a=tod*PI*2,sun=nrm3([Math.cos(a)*.75,Math.sin(a)*.85,.35+.2*Math.sin(a*.5)]);
 const mo=(per,ph,tilt,az)=>{const b=T/per+ph;return nrm3([Math.cos(b)*Math.cos(az)-Math.sin(b)*Math.sin(tilt)*Math.sin(az),Math.sin(b)*Math.cos(tilt)*.9+.15,Math.cos(b)*Math.sin(az)+Math.sin(b)*Math.sin(tilt)*Math.cos(az)])};
 const m1=mo(300,1.3,.4,.6),m2=mo(170,4.1,.9,2.2),m3=mo(620,2.6,.2,4.1);
 const e=sun[1],day=Math.max(0,Math.min(1,(e+.08)/.35)),dusk=Math.max(0,1-Math.abs(e-.02)/.22);
 let zen=lerp3([.01,.01,.04],[.2,.28,.55],day),hor=lerp3([.06,.045,.11],[.62,.63,.76],day);zen=lerp3(zen,[.17,.08,.3],dusk*.6);hor=lerp3(hor,[.9,.48,.32],dusk*.55);
 // smooth light: sunlight fades out through dusk while a blend of the moons (weighted by height) fades in; no hard switches
 const ks=Math.max(0,Math.min(1,(e+.12)/.37)),sm=ks*ks*(3-2*ks),sk=Math.max(0,Math.min(1,(e+.04)/.25));
 let mv=[0,0,0],mw=0;for(const m of[m1,m2,m3]){const w=Math.max(0,m[1])**1.5;mw+=w;mv=mv.map((x,i)=>x+m[i]*w)}
 const Lm=mw>1e-4?nrm3(mv):[0,1,0],ma=Math.min(1,mw*3);
 const LCs=lerp3([1.,.55,.35],[1,.93,.8],Math.min(1,sk*1.4)).map(x=>x*(.95*sm)),LCm=[.22,.3,.38].map(x=>x*ma*(1-sm));
 const L=nrm3(lerp3(Lm,sun[1]>0?sun:[sun[0],.05,sun[2]],sm)),LC=LCs.map((x,i)=>x+LCm[i]);
 return{sun,m1,m2,m3,zen,hor,day,L,LC}}
