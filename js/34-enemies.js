// ---------- liquid-metal enemies ----------
// Replaces enemy3() and fab3() with the rigged Blender models in 33-enemies-data.js. Every bone matrix of every animation frame
// sits in one texture per kind, so all enemies of a kind and detail level go out in a single instanced draw, each on its own frame.
// Walkers advance their loop by the distance they cover, so feet stay planted. If anything fails, the old box-built enemies show.
const FOE={e:[0,0,0,0],g:1,crowd:1,ok:false,off:false,K:{},list:{},stats:{calls:0,tris:0}};
// bred enemies stand under their own name once their body is grown (85-evolve.js); until then a drop of metal stands in
const FOE_KIND={crawl:'drop0',fly:'drop0',brute:'drop0',nest:'fabricator'};
// per kind: metres walked per loop (0 = runs on time, seconds per loop), where levels 1-3 start (m), size for culling, strike reach (m) and dip (rad)
const FOE_SET={fabricator:{loop:3,lod:[15,45,110],r:7.5,reach:0,dip:0}};
// one mesh (20 bytes a corner) hooked to the shared instance buffer
function foeVao(bin,l){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const vb=gl.createBuffer(),ib=gl.createBuffer(),fr_=[vb,ib];gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,bin.subarray(l.v,l.v+l.nv*20),gl.STATIC_DRAW);
   gl.vertexAttribPointer(0,4,gl.SHORT,true,20,0);gl.vertexAttribPointer(1,4,gl.BYTE,true,20,8);gl.vertexAttribIPointer(2,4,gl.UNSIGNED_BYTE,20,12);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,20,16);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(bin.buffer,l.i,l.ni),gl.STATIC_DRAW);
   gl.bindBuffer(gl.ARRAY_BUFFER,FOE.ib);gl.vertexAttribPointer(4,4,gl.FLOAT,false,64,0);gl.vertexAttribPointer(5,4,gl.FLOAT,false,64,16);gl.vertexAttribPointer(6,2,gl.FLOAT,false,64,32);gl.vertexAttribPointer(7,2,gl.FLOAT,false,64,40);gl.vertexAttribPointer(8,4,gl.FLOAT,false,64,48);
   if(l.h){const hb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,hb);gl.bufferData(gl.ARRAY_BUFFER,bin.subarray(l.h,l.h+l.nv*4),gl.STATIC_DRAW);gl.enableVertexAttribArray(9);gl.vertexAttribPointer(9,2,gl.SHORT,false,4,0);fr_.push(hb)}for(let a=0;a<9;a++)gl.enableVertexAttribArray(a);for(let a=4;a<9;a++)gl.vertexAttribDivisor(a,1);gl.bindVertexArray(null);return{vao,n:l.ni,free:fr_}}
// corners that lie on the glowing nerves, kept for the arcs of 72-enemy-fx.js: position (m), normal, four bones, four weights
function foeSeams(bin,h){const l=h.lods[1],dv=new DataView(bin.buffer,bin.byteOffset),o=[];for(let i=0;i<l.nv;i++){const a=l.v+i*20;if(dv.getInt16(a+6,true)<1)continue;const g=(n,k)=>dv.getInt16(a+n*2,true)/32767*k;
 o.push([g(0,h.scale),g(1,h.scale),g(2,h.scale),dv.getInt8(a+8)/127,dv.getInt8(a+9)/127,dv.getInt8(a+10)/127,bin[a+12],bin[a+13],bin[a+14],bin[a+15],bin[a+16]/255,bin[a+17]/255,bin[a+18]/255,bin[a+19]/255])}return o}
function foeInit(){const bin=Uint8Array.from(atob(FOE_BIN),c=>c.charCodeAt(0));
 const VS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
layout(location=0)in vec4 aP;layout(location=1)in vec4 aN;layout(location=2)in uvec4 aJ;layout(location=3)in vec4 aW;layout(location=4)in vec4 iA;layout(location=5)in vec4 iB;layout(location=6)in vec2 iC;layout(location=7)in vec2 iD;layout(location=8)in vec4 iE;layout(location=9)in vec2 aH; // iE: what it is doing, 99-moods.js: x healing (below 0: a shot runs off its armour), y free, zw how far its body trails behind a dodge

uniform mat4 uVP;uniform sampler2D uB;uniform float uS,uF,uD,uDB,uSw;uniform vec2 uGe;uniform float uNv;uniform vec4 uO0,uO1,uO3;uniform vec3 uO2;uniform float uO4;out vec3 vN,vW,vP;out vec2 vH;out float vM,vE,vS,vPl,vG;flat out vec2 vI,vD;
${LIFT_GLSL}
mat3x4 bone(int i,int f){return mat3x4(texelFetch(uB,ivec2(i*3,f),0),texelFetch(uB,ivec2(i*3+1,f),0),texelFetch(uB,ivec2(i*3+2,f),0));}
mat3x4 pose(int f){return bone(int(aJ.x),f)*aW.x+bone(int(aJ.y),f)*aW.y+bone(int(aJ.z),f)*aW.z+bone(int(aJ.w),f)*aW.w;}
// what it throws and strikes with (99-ranged.js). iE.y: 0..1 pressure builds up in the sac, 1..2 after the throw; the same below 0 for the horns. uO0 = first and last bone of the sac, its foot; uO1 = of the horns; uO2 = length of each, size of the body
float sacD(float h,float c){float g=exp(-pow((h-.26)/.27,2.));if(c>1.)return-.075*g*exp(-(c-1.)*6.)*cos((c-1.)*26.)+.03*sin(h*13.-(c-1.)*30.)*exp(-(c-1.)*5.);
 return.075*c*g+.040*smoothstep(0.,.25,c)*(1.-.45*h)*sin(h*12.-c*c*40.)+.105*smoothstep(.66,.74,c)*(1.-.35*h)*exp(-pow((h-mix(.18,1.08,smoothstep(.70,1.,c)))/.13,2.));}
float sacA(float c){return c>1.?.62*exp(-(c-1.)*4.)*sin((c-1.)*13.):-.13*smoothstep(.45,1.,c);}
// the whip forward ends, at its furthest, the moment it strikes (c = 1)
float hornA(float c){float q=max(0.,c-1.08),k=clamp((c-.85)/.15,0.,1.);return c>1.?-.42*exp(-q*4.)*cos(q*8.):mix(.36*smoothstep(0.,.8,c)+.022*c*sin(c*95.),-.42,k*k);}
// iC.y: 0 alive, 0..1 = how far through dying (rows after the walk loop, see 72-enemy-fx.js), below 0 = a loose piece without bones, size -iC.y, squashed to iB.x
void main(){vec3 p,n;vE=0.;vG=0.;if(iC.y<0.){p=aP.xyz*uS*-iC.y;p.y*=iB.x;n=normalize(vec3(aN.x,aN.y/max(iB.x,.03),aN.z));}else{
 float ft=fract(iB.x)*uF;int f0=int(ft)%int(uF),f1=(f0+1)%int(uF);mat3x4 M=pose(f0)*(1.-fract(ft))+pose(f1)*fract(ft);
 if(iC.y>0.){float d=iC.y*(uD-1.);int g0=int(uF)+int(d),g1=min(g0+1,int(uF+uD)-1);float k=smoothstep(0.,uDB,d);M=M*(1.-k)+(pose(g0)*(1.-fract(d))+pose(g1)*fract(d))*k;
  n=vec3(dot(cross(M[1].xyz,M[2].xyz),aN.xyz),dot(cross(M[2].xyz,M[0].xyz),aN.xyz),dot(cross(M[0].xyz,M[1].xyz),aN.xyz));n/=max(length(n),1e-6);}
 else n=vec4(aN.xyz,0.)*M;p=vec4(aP.xyz*uS,1.)*M;
 // dying: surges of energy race along the glowing nerves, which swell and burn white where one passes
 if(iC.y>0.&&aP.w*32767.>.5){float d=iC.y*(uD-1.),q=dot(aP.xyz,vec3(5.1,3.7,4.3))+sin(aP.x*9.+aP.z*7.)*.6;
  vE=(pow(.5+.5*sin(q*2.2-d*.62),7.)+.7*pow(.5+.5*sin(q*3.7+d*.93+2.),11.))*min(iC.x*1.3,1.);p+=n*vE*uSw;}}
 // bred bodies (85-evolve.js): iD.x stretches the legs up to the belly (a Wraith's limbs outwards), iD.y swells the shell
 if(iC.y>=0.){n=normalize(n);if(uGe.x>0.)p.y+=iD.x*.45*clamp(p.y,0.,uGe.x);else p.xz*=1.+iD.x*.3;p+=n*iD.y*uGe.y;vec4 O=iE.y>0.?uO0:uO1;
  // the radar (99-ping.js), 3 + phase: the cradle closes while the core swells, then flies open. uO3 = its bones, middle of the core; uO4 = its length
  if(iE.y>2.5){float c=iE.y-3.,om=0.,ow=0.;for(int i=0;i<4;i++){float j=float(aJ[i]);om+=aW[i]*step(uO3.x-.5,j)*step(j,uO3.y+.5);ow+=aW[i]*step(abs(j-uO3.y),.5);}
   if(om>.01){vec3 q=p-vec3(uO3.zw,0.);float b=c-1.,sq=c<1.?1.-.40*smoothstep(0.,.8,c)+.03*c*sin(c*80.):1.+.75*smoothstep(0.,.07,b)*exp(-b*4.)*cos(b*9.)-.40*(1.-smoothstep(0.,.07,b)),co=c<1.?1.+.35*c*c+.08*c*sin(c*60.):1.-.55*exp(-b*5.)*cos(b*8.),up=q.y/uO4,k=om*smoothstep(-.45,-.05,up);
    q.xz*=mix(1.,sq,k*(1.-ow));q.y*=mix(1.,2.-sq,k*(1.-ow)*step(0.,q.y)*.35);q*=mix(1.,co,ow);p=vec3(uO3.zw,0.)+q;
    vG=om*(c<1.?c*.25+1.3*c*pow(.5+.5*sin(up*13.-c*c*40.),6.)+ow*(.6+1.6*c*c):1.7*exp(-b*5.)+ow*.6);}}
  else if(iE.y!=0.&&O.y>0.){float om=0.,hh=0.;for(int i=0;i<4;i++){float j=float(aJ[i]),w=aW[i]*step(O.x-.5,j)*step(j,O.y+.5);om+=w;hh+=w*(mod(j-O.x,8.)+.5)/8.;}
   if(om>.01){float c=abs(iE.y),A=0.,z=uO2.z;vec2 r=p.xy-O.zw;if(iE.y>0.){vec2 ax=vec2(.45,.893);float L=uO2.x,h=clamp(dot(r,ax)/L,0.,1.25),d=sacD(h,c)*z*om,e=(sacD(h+.03,c)-sacD(h-.03,c))*z*om/(.06*L);p+=n*d;n=normalize(n-vec3(ax,0.)*e*.8);r=p.xy-O.zw;A=sacA(c)*om*smoothstep(-.05,.35,h);
     vG=om*(c>1.?.9*exp(-(c-1.)*7.):c*c*.22+1.5*smoothstep(.02,.10,sacD(h,c))*c*c);}
    else{float h=hh/om;A=hornA(c)*om;p.z*=1.+.22*om*h*(c>1.?exp(-(c-1.)*9.):smoothstep(0.,.8,c));vG=om*(c>1.?1.4*exp(-(c-1.)*8.):c*.18+1.5*c*pow(.5+.5*sin(h*8.-c*c*46.),5.));}
    float ca=cos(A),sa=sin(A);p.xy=O.zw+vec2(ca*r.x-sa*r.y,sa*r.x+ca*r.y);n.xy=vec2(ca*n.x-sa*n.y,sa*n.x+ca*n.y);}}else p*=1.+iE.y;} // iE.y: a fabricator grows with Threat (99-fab-looks.js)
 float c=cos(iB.z),s=sin(iB.z);p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);
 c=cos(iB.y);s=sin(iB.y);p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y);n.xy=vec2(c*n.x-s*n.y,s*n.x+c*n.y);
 c=cos(iA.w);s=sin(iA.w);p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z);n.xz=vec2(c*n.x-s*n.z,s*n.x+c*n.z);
 // a dodge: the liquid is left behind in strands and catches up
 if(iE.z!=0.||iE.w!=0.){float q=.5+.5*sin(p.y*11.+sin(p.x*4.+p.z*5.)*1.6);p.xz-=iE.zw*(.12+.88*q*q*q);}
 vW=p+iA.xyz;vP=p;vPl=aN.w;vH=aH/512.;vD=iE.xy;
 // a loose piece lying on the ground (a puddle, a heap) follows the slope under each of its corners
 if(iC.y<0.&&iA.y<.05){float g0=gH(iA.xz),g1=.8*length(p.xz);vW.y+=g0+clamp(gH(vW.xz)-g0,-g1,g1);n=normalize(n-vec3(gH(vW.xz+vec2(.5,0.))-gH(vW.xz-vec2(.5,0.)),0.,gH(vW.xz+vec2(0.,.5))-gH(vW.xz-vec2(0.,.5)))*max(n.y,0.));}else vW.y+=gH(iA.xz);vN=n;vM=uNv>0.?0.:aP.w*32767.;vS=aP.w*4.096;vI=vec2(iB.w,iC.x);gl_Position=uVP*vec4(vW,1.);}`;
 const FS=`#version 300 es
precision highp float;in vec3 vN,vW,vP;in vec2 vH;in float vM,vE,vS,vPl,vG;uniform float uNv0,uT,uCh;flat in vec2 vI,vD;out vec4 o;float uNv;
uniform vec3 uCam,uL,uLC,uHor,uZen,uFog,uGl;uniform float uFD,uDay,uLandOK;uniform sampler2D uLand;
${DL_GLSL}// ballistic armour: six-sided plates, q runs -1..1 over one. How far in from the edge (hexO in 88-grow.js)
float shE(vec2 q){vec2 a=abs(q);return .9-max(a.y,a.y*.5+a.x*.866);}
vec2 shD(vec2 q){vec2 a=abs(q),g=sign(q);return a.y>a.y*.5+a.x*.866?vec2(0.,g.y):vec2(.866,.5)*g;} // the way to that edge
float h1(vec2 p){p=fract(p*vec2(.1031,.1130)+.31);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.);}
vec3 vnz(vec2 p){vec2 i=floor(p),f=p-i,u=f*f*(3.-2.*f),d=6.*f*(1.-f);float a=h1(i),b=h1(i+vec2(1.,0.)),c=h1(i+vec2(0.,1.)),e=h1(i+1.),k=a-b-c+e;return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y,d*(vec2(b-a,c-a)+k*u.yx));} // value and slope
// what the mirror sees: sky, painted horizon, sun or moon, dark ground
vec3 env(vec3 r){float el=r.y,h=max(el,0.);vec3 c=mix(uHor,uZen,pow(h,.45));
 float b1=smoothstep(.40,.46,el)*smoothstep(.66,.58,el),b2=smoothstep(.80,.86,el);c+=(uHor*.9+vec3(.17,.15,.22))*(b1*(.55+.45*sin(atan(r.z,r.x)*2.+1.))+b2*.6); // soft light panels, so the metal still reads as a mirror after dark
 
 if(uLandOK>.5){float u=atan(r.z,r.x)/3.14159265,v=(380.-asin(clamp(el,-1.,1.))*564.68)/500.;if(v>0.&&el>-.15){vec4 t=textureLod(uLand,vec2(u,min(v,.98)),3.);c=mix(c,t.rgb*(.3+.78*uDay),t.a*.9);}}
 vec3 g=(uHor*.10+uLC*max(uL.y,0.)*.07+.012)*mix(1.,.45,clamp(-el,0.,1.));return mix(g,c,smoothstep(-.05,.02,el));}
void main(){uNv=uNv0*mix(1.,clamp(vI.y*1.05,.35,2.1),uCh);vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);
 if(vD.x<0.){float q=acos(clamp(dot(N,V),0.,1.));N=normalize(N+normalize(N-V*dot(N,V)+1e-4)*sin(q*11.+vD.x*16.)*.5*-vD.x);} // armour: rings run over the liquid where a shot came in
 float nv=max(dot(N,V),0.),fr=pow(1.-nv,5.);vec3 R=reflect(-V,N);
 vec3 c=env(R)*mix(vec3(.42,.41,.47),vec3(1.),fr)+uLC*(pow(max(dot(R,uL),0.),420.)*5.+pow(max(dot(R,uL),0.),28.)*.22);
 c+=uGl*.10*(1.-nv)*(1.-nv);                                         // faint spill of its own light along the rim
 if(uPn>0){vec3 ps;vec3 pd=ptL(vW,N,V,60.,ps);c+=pd*.10+ps*1.1;}                 // flashes and its neighbours' glow
 vec3 e=vM>1.5?vec3(1.,.80,.98):uGl;if(vM>.5)c=e*vI.y+vec3(1.,.62,.97)*vE*2.2;
 if(uNv>0.){float a=abs(vS),w=fwidth(vS);c=mix(c,mix(uGl,vec3(1.,.80,.98),.55*smoothstep(uNv*.5,0.,a))*vI.y,(1.-smoothstep(uNv,uNv+max(w,uNv*.3),a))*min(1.,uNv/max(w,1e-5)));c+=uGl*.16*vI.y*exp(-a/uNv*.45);} // grown bodies (88-grow.js): the nerve is a distance, so it stays a clean line
if(vD.x<0.)c+=uGl*.9*-vD.x*pow(.5+.5*sin(acos(clamp(dot(N,V),0.,1.))*11.+vD.x*16.),5.);
 if(vD.x>0.){float q=length(vP),b=pow(.5+.5*sin(q*9.+uT*7.),3.)*vD.x,a=uNv>0.?exp(-abs(vS)/uNv*.9):step(.5,vM);c+=mix(uGl,vec3(1.,.85,.98),b)*(b*(1.1*a+.06)+.5*pow(1.-nv,2.)*vD.x);} // healing: light runs in along the nerves
 if(uNv>0.){vec3 px=dFdx(vW),py=dFdy(vW);vec2 tx=dFdx(vH),ty=dFdy(vH);if(vPl>.02){ // an inert plate: the liquid goes rough and dull from its edge inwards
  vec2 id=floor((vH+4.)/8.),q=vH-id*8.;float w=clamp(length(tx)+length(ty),.002,.5),far=1.-smoothstep(.06,.25,w),dt=tx.x*ty.y-tx.y*ty.x;dt=abs(dt)<1e-9?1e-9:dt;
  vec3 T=(px*ty.y-py*tx.y)/dt,B=(py*tx.x-px*ty.x)/dt;T/=max(length(T),1e-5);B/=max(length(B),1e-5);if(!(dot(T,T)<2.&&dot(B,B)<2.)){T=vec3(0.);B=T;}
  float d=shE(q);vec2 o_=id*5.3+2.;vec3 dn=vnz(q*2.3+o_)+vnz(q*5.1+o_+4.)*.45;
  {float bv=smoothstep(-.07,-.01,d)*smoothstep(.16,.04,d)*.42+smoothstep(.24,.28,d)*smoothstep(.37,.33,d)*.45;vec2 hd=shD(q)*bv*far*smoothstep(.2,.8,vPl);N=normalize(N+T*hd.x+B*hd.y);if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);vec3 R2=reflect(-V,N);float n2=max(dot(N,V),0.);if(bv>.01)c=mix(c,env(R2)*mix(vec3(.42,.41,.47),vec3(1.),pow(1.-n2,5.))+uLC*pow(max(dot(R2,uL),0.),60.)*.6,min(1.,bv*1.6)*smoothstep(.2,.8,vPl)*far);c*=1.-.14*far*smoothstep(.2,.8,vPl)*smoothstep(.035,.0,abs(d+.055));} // the six edges stay clear: a bevel in the mirror and a dark line round it
  float sc=0.;for(int i=0;i<4;i++){float a=6.28*h1(id+float(i)*2.7),ca=cos(a),sa=sin(a);vec2 k=vec2(ca*q.x+sa*q.y,ca*q.y-sa*q.x)*vec2(1.1,9.+float(i)*5.)+float(i)*3.7+id.x;vec2 c2=floor(k);float v=abs(k.y-c2.y-.5+(fract(k.x)-.5)*.5*(h1(c2+1.)-.5));sc+=step(.70,h1(c2))*smoothstep(.12,.03,v)*smoothstep(.0,.25,fract(k.x))*smoothstep(1.,.6,fract(k.x));}sc=min(sc,1.)*far;
  float pit=smoothstep(.80,.9,vnz(q*4.3+o_*1.7).x);float rg=clamp((d+.06+(vnz(q*3.1+o_).x-.5)*.10+(vnz(q*8.+o_).x-.5)*.05)/.36,0.,1.)*vPl;rg=rg*rg*(3.-2.*rg); // 0 liquid .. 1 rough
  vec2 sl=(dn.yz*.13+(vnz(q*17.+o_).yz)*.035+vec2(pit*.15))*far*rg;vec3 M=normalize(N-T*sl.x-B*sl.y);if(dot(M,V)<0.)M=N;float dl=max(dot(M,uL),0.),ew=(smoothstep(.07,.02,abs(d-.09))+smoothstep(.04,.01,abs(d-.30))*.6)*(.2+.5*vnz(q*9.+o_).x)*far;
  vec3 al=vec3(.225,.22,.235)*(.8+.35*h1(id+.7))*(.80+.40*dn.x);al=mix(al,vec3(.42,.41,.44),clamp(sc*.5+ew*.65,0.,.8));vec3 H=normalize(uL+V);
  vec3 m=al*(uHor*.75+uZen*(.45+.55*M.y)+uLC*dl*1.15)+uLC*pow(max(dot(M,H),0.),22.)*dl*(.10+.35*ew+.2*sc)+uHor*.10*pow(1.-max(dot(M,V),0.),4.);if(uPn>0){vec3 ps;vec3 pd=ptL(vW,M,V,12.,ps);m+=al*pd+ps*.15;}
  // half way the mirror is only blurred: soft light of sky and ground, still tinted like the liquid
  vec3 bl=mix(uHor*.16+vec3(.02),mix(uHor,uZen,.5)*.55,smoothstep(-.5,.7,R.y))*vec3(.62,.60,.70)+uLC*pow(max(dot(M,H),0.),40.)*.5;c=mix(mix(c,bl,smoothstep(.0,.55,rg)),m,smoothstep(.25,1.,rg));}}
if(vG>.003)c+=mix(uGl,vec3(1.,.82,.98),clamp(vG*.45-.15,0.,.8))*vG*(.30+.9*pow(1.-nv,1.6)); // pressure and charge shine through the metal
c=mix(c,vec3(1.),vD.x<0.?vI.x*.2:vI.x);
 float f=1.-exp(-pow(uFD*length(uCam-vW),2.));o=vec4(mix(c,uFog,clamp(f*(vM>.5?.7:1.),0.,1.)),1.);}`;
 FOE.FS=FS;const sh=(t,src)=>{const x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
 const p=FOE.p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 FOE.u={};for(const n of['uVP','uB','uS','uF','uD','uDB','uSw','uGe','uNv','uNv0','uCh','uCam','uL','uLC','uHor','uZen','uFog','uGl','uO0','uO1','uO2','uO3','uO4','uFD','uDay','uLandOK','uLand','uPn','uPp','uPc','uT'])FOE.u[n]=gl.getUniformLocation(p,n);
 FOE.ib=gl.createBuffer();FOE.ia=new Float32Array(16*64);gl.activeTexture(gl.TEXTURE5);
 for(const k in FOE_HEAD){const h=FOE_HEAD[k],t=gl.createTexture(),D=typeof FXD_HEAD!=='undefined'&&FXD_HEAD.anim[k],w=h.nb*12,B=new Uint16Array(w*(h.F+(D?D.F:0)));B.set(new Uint16Array(bin.buffer,h.b,w*h.F));if(D){h.D=D.F;B.set(new Uint16Array(FXD_BIN.buffer,D.b,w*D.F),w*h.F)}h.B=B;gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,h.nb*3,h.F+(h.D||0),0,gl.RGBA,gl.HALF_FLOAT,B);
  for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  FOE.K[k]={h,t,L:h.lods.map(l=>foeVao(bin,l)),seams:foeSeams(bin,h)}}
 gl.activeTexture(gl.TEXTURE0);FOE.coarse=matchMedia('(pointer:coarse)').matches?.6:1;FOE.ok=true}
// queue one enemy for this frame: x,y,z, yaw, loop phase 0..1, pitch, roll, white flash 0..1, glow
function foeAdd(k,x,y,z,yaw,ph,pitch,roll,flash,glow,dd=0,lm=0,sh=0){if(EN[k]&&!FOE.K[k]){k='drop0';y=Math.max(y,.3);sh=-.55}/* an enemy without a body is a drop of metal, never nothing (v3.52) */const s=FOE_SET[k];if(!s||!FOE.K[k])return;const ch=y+(s.mid??(k==='fabricator'?3.4:.4)),cy=ch+gY(x,z),w=VP[3]*x+VP[7]*cy+VP[11]*z+VP[15];if(w<-s.r)return;
 if(w>s.r){const m=1.9*s.r;if(Math.abs(VP[0]*x+VP[4]*cy+VP[8]*z+VP[12])>w+m||Math.abs(VP[1]*x+VP[5]*cy+VP[9]*z+VP[13])>w+m)return}
 const d=Math.hypot(x-P.x,ch-P.y-1.7,z-P.z)/FOE.coarse/FOE.crowd;let L=0;while(L<3&&d>=s.lod[L])L++;(FOE.list[k+L]??=[]).push(x,y,z,yaw,ph,pitch,roll,flash,glow*FOE.g,dd,lm,sh,...FOE.e)}
const foeGlow=(f,T,s)=>f<.35?(Math.sin(T*31+s*9)*Math.sin(T*17+s*5)>-.1?1:.25):.88+.12*Math.sin(T*4+s); // lights stutter when badly hurt
const _enemy3=enemy3;enemy3=function(e,T){if(!FOE.ok)return;let k=FOE_KIND[e.t];const s=FOE_SET[k]||{loop:2,reach:0,dip:0},x=e.x*S,z=e.y*S,TAU=PI*2;
 if(e.vT===undefined){e.vT=T;e.vx=x;e.vz=z;e.vh=e.hd;e.vp=e.ph/6;e.vb=0;e.vs=0}
 const dt=Math.max(0,Math.min(.1,T-e.vT)),go=Math.hypot(x-e.vx,z-e.vz);e.vT=T;e.vx=x;e.vz=z;
 let dh=((e.hd-e.vh)%TAU+TAU*1.5)%TAU-PI;const turn=dh*(1-Math.exp(-dt*9));e.vh+=turn;
 if(dt>0){e.vs+=((go>.002?0:1)-e.vs)*(1-Math.exp(-dt*8));e.vb+=((Math.max(-1,Math.min(1,turn/dt*.22)))-e.vb)*(1-Math.exp(-dt*5))} // vs 1 = standing still, vb = bank into turns
 e.vp+=s.walk?Math.min(go,1)/s.walk+dt*.22*e.vs:dt/s.loop;
 const b=Math.max(0,Math.min(1,(e.ac||0)/EN[e.t].rate))**2*e.vs,fx=Math.cos(e.vh),fz=Math.sin(e.vh);
 if(k==='drop0'){if(FOE.K.drop0){const z_=EN[e.t].z||1;foeAdd(k,x,(EN[e.t].fly?EH.fly:.3*z_)+.05*Math.sin(T*3+e.ph),z,e.vh,1.05+.12*Math.sin(T*5+e.ph),0,0,e.hit>0?.45:0,0,-.55*z_)}return}
 foeAdd(k,x+fx*s.reach*b,EN[e.t].fly?EH.fly-.15-b*.5:e.up||0,z+fz*s.reach*b,e.vh,e.vp,(!EN[e.t].fly&&[1,2,4].includes(plK(Math.floor(e.x),Math.floor(e.y)))?Math.atan((gY(x+fx*.8,z+fz*.8)-gY(x-fx*.8,z-fz*.8))/1.6):0)-s.dip*b,EN[e.t].fly?e.vb*.6:0,e.hit>0?.45:0,foeGlow(e.hp/e.mhp,T,e.ph),0);};
// what one looks like: k its body, z how big, g how bright (99-fab-looks.js says it for real)
let fbOf=n=>({k:'fabricator',z:1,g:1}),fbBig=(x,z)=>1;
const _fab3=fab3;fab3=function(n,T,rdt){if(!FOE.ok)return;const x=n.cx*S,z=n.cy*S;
 const b=fbOf(n);FOE.e=[0,b.z-1,0,0];foeAdd(b.k,x,0,z,-n.x*.7,T/FOE_SET.fabricator.loop+n.y*.13,0,0,n.hit>0?.35:0,b.g*(hotNests().has(n)?.75+.35*Math.sin(T*9):foeGlow(n.hp/n.mhp,T,n.x)));FOE.e=[0,0,0,0];if(n.hit>0)n.hit-=rdt};
// all queued enemies, one draw per kind and level; runs with the other solid things, just before the plants
function drawFoes(SKY,fog,fd){FOE.crowd=Math.min(1,Math.max(.5,Math.sqrt(40/Math.max(1,enemies.length)))); // more than 40 at once: the lighter models start nearer (v2.27)
 const l=FOE.list;FOE.stats.calls=FOE.stats.tris=0;if(!FOE.ok||!Object.values(l).some(a=>a.length))return;const u=FOE.u,L=SKY.L;
 gl.useProgram(FOE.p);dlSet(u);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform3fv(u.uCam,eye());gl.uniform3f(u.uL,L[0],Math.max(.05,L[1]),L[2]);gl.uniform3fv(u.uLC,SKY.LC);gl.uniform3fv(u.uHor,SKY.hor);gl.uniform3fv(u.uZen,SKY.zen);gl.uniform3fv(u.uFog,fog);gl.uniform3f(u.uGl,1,.27,.92);gl.uniform1f(u.uFD,fd);gl.uniform1f(u.uDay,SKY.day);gl.uniform1f(u.uT,time%628.3185);gl.uniform1f(u.uLandOK,landOK);gl.uniform1i(u.uLand,3);gl.uniform1i(u.uB,5);
 gl.activeTexture(gl.TEXTURE5);for(const k in FOE.K){const K=FOE.K[k];let first=true;for(let i=0;i<4;i++){const a=l[k+i];if(!a||!a.length)continue;if(first){gl.bindTexture(gl.TEXTURE_2D,K.t);gl.uniform1f(u.uS,K.h.scale);gl.uniform1f(u.uF,K.h.F);gl.uniform1f(u.uD,K.h.D||1);gl.uniform1f(u.uDB,5.);gl.uniform1f(u.uSw,.032*(FOE_SET[k].r||1)**.7);gl.uniform2fv(u.uGe,FOE_SET[k].gene||[0,0]);gl.uniform1f(u.uNv,K.nerve||0);gl.uniform1f(u.uNv0,K.nerve||0);gl.uniform1f(u.uCh,K.charge||0);{const a=K.h.og,b=K.h.ov;gl.uniform4f(u.uO0,...(a?a.slice(0,4):[0,0,0,0]));gl.uniform4f(u.uO1,...(b?b.slice(0,4):[0,0,0,0]));{const c=K.h.op||[0,-1,0,0,1];gl.uniform4f(u.uO3,c[0],c[1],c[2],c[3]);gl.uniform1f(u.uO4,c[4])}gl.uniform3f(u.uO2,a?a[4]:1,b?b[4]:1,K.h.z||1)}first=false}
  if(FOE.ia.length<a.length)FOE.ia=new Float32Array(a.length*2);FOE.ia.set(a);gl.bindVertexArray(K.L[i].vao);gl.bindBuffer(gl.ARRAY_BUFFER,FOE.ib);gl.bufferData(gl.ARRAY_BUFFER,FOE.ia.subarray(0,a.length),gl.DYNAMIC_DRAW);
  gl.drawElementsInstanced(gl.TRIANGLES,K.L[i].n,gl.UNSIGNED_SHORT,0,a.length/16);FOE.stats.calls++;FOE.stats.tris+=K.L[i].n/3*a.length/16;a.length=0}}
 gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(null);gl.useProgram(prog)}
const _foeGrass=drawGrass;drawGrass=function(SKY,fog,fd,T){drawFoes(SKY,fog,fd);_foeGrass(SKY,fog,fd,T)};
// aim where the bodies are (EN.hr = radius of the ball that counts as a hit), and the Fabricator can be hit anywhere on its mound or spires
EH.brute=1.9;EH.crawl=.65;EN.crawl.hr=.95;EN.brute.hr=2.3;EN.fly.hr=1.25;
const _raySph=raySph;raySph=function(o,f,c,r){o=[o[0],o[1]-gY(c[0],c[2]),o[2]]; // c is counted from the ground, o is true
 if(!FOE.ok||FOE.off)return _raySph(o,f,c,r);
 if(r===1.5&&c[1]===.6){let b=-1;const k=fbBig(c[0],c[2]);for(const[y,q]of[[.6,3],[3.2,2.3],[5.6,1.7]]){const t=_raySph(o,f,[c[0],y*k,c[2]],q*k);if(t>0&&(b<0||t<b))b=t}return b}
 return _raySph(o,f,c,r)};
try{foeInit()}catch(e){console.warn('new enemies off:',e);FOE.ok=false;try{gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(null)}catch(_){}}
// a grown body (88-grow.js) takes its place among the kinds
function foeGrown(k,b){const t=gl.createTexture(),h={...b.h,B:b.bones};gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,h.nb*3,h.F+h.D,0,gl.RGBA,gl.HALF_FLOAT,b.bones);
 for(const[a,c]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,c);gl.activeTexture(gl.TEXTURE0);
 FOE.K[k]={h,t,L:h.lods.map(l=>foeVao(b.bin,l)),seams:foeSeams2(b),skin:foeSkin(b),nerve:b.nerve};FOE_SET[k]={walk:b.walk,loop:b.loop,lod:[8+6*b.z,20+12*b.z,50+22*b.z],r:h.scale,reach:.3*b.z,dip:.1,mid:b.fly?0:.7*b.z}}
// where the liquid can rise out of a body (88-grow.js skin), the same numbers a corner as the seams
function foeSkin(b){const h=b.h,l=h.lods[1],dv=new DataView(b.bin.buffer,b.bin.byteOffset),S=b.skin||[],o=[],st=Math.max(1,S.length/160);for(let j=0;j<S.length;j+=st){const a=l.v+S[j|0]*20,g=n=>dv.getInt16(a+n*2,true)/32767*h.scale,c=i=>dv.getInt8(a+i)/127;o.push([g(0),g(1),g(2),c(8),c(9),c(10),...b.bin.subarray(a+12,a+16),...Array.from(b.bin.subarray(a+16,a+20),v=>v/255),c(11)])}
 const f=o.filter(q=>q[14]<.05);return f.length>12?f:o}
// a few hundred corners close to a grown body's nerve, for the arcs when it dies
function foeSeams2(b){const h=b.h,l=h.lods[1],dv=new DataView(b.bin.buffer,b.bin.byteOffset),o=[];for(let i=0;i<l.nv;i++){const a=l.v+i*20;if(Math.abs(dv.getInt16(a+6,true))>120*(1+b.z))continue;const g=(n,k)=>dv.getInt16(a+n*2,true)/32767*k;
 o.push([g(0,h.scale),g(1,h.scale),g(2,h.scale),dv.getInt8(a+8)/127,dv.getInt8(a+9)/127,dv.getInt8(a+10)/127,b.bin[a+12],b.bin[a+13],b.bin[a+14],b.bin[a+15],b.bin[a+16]/255,b.bin[a+17]/255,b.bin[a+18]/255,b.bin[a+19]/255])}
 while(o.length<8)o.push([0,.3,0,0,1,0,0,0,0,0,1,0,0,0]);return o}
function foeFree(k){const K=FOE.K[k];if(!K)return;gl.deleteTexture(K.t);for(const l of K.L){gl.deleteVertexArray(l.vao);for(const b of l.free)gl.deleteBuffer(b)}delete FOE.K[k];delete FOE_SET[k];for(let i=0;i<4;i++)delete FOE.list[k+i]}
