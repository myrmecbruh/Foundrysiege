// ---------- the opening's first half: the Hammer leaves a mothership, falls into the air and through the clouds [gospel: "Start showing the Hammer leaving a MASSIVE mothership, Dune style. A few shots of entering the atmosphere, turbulence"] ----------
// The shots themselves (how long, from where, the look of the ship) are Claude's [slop]. The second half, over the ground, is in 99-hammer.js.
// Nothing of the world is drawn here: mshRender() makes its own picture: the planet (worked out per dot, a small world so that its curve shows), the mothership (js/99-mothership-data.js, on phones the light -lite.js, tile tx/mother_*), the Hammer with its real pods, flames and glowing air.
// Places are metres, y up and away from the planet. The mothership (25 km, a wheel 17 km wide behind a tug) lies along x; its hangar bay, 2 km wide, opens at x = 9880, y = -600 to 280, z = -1040 to 1040; the Hammer keeps close to its side wall and floor.
// [gospel, Dec 27]: "too close to a Heighliner - cross it with Nostromo and WH40k cathedral ship. Bigger.", "mix what you have with the two things I mentioned", "Closest to nostromo". From the fall on the Hammer stays at 0,0,0 and the world goes by.
const MSH={len:35,ok:false,sp:[],n:0,cut:[5,10.2,16,23,27,31.2],k:0};
// Out in space the sun stands low behind the mothership, so that it is a black shape against the glow [gospel, Dec 27: "Change sun position in that shot to provide dramatic silhouette"]
const MSH_SUN=[-.72,.10,-.68].map(v=>v/Math.hypot(.72,.10,.68));
let MSH_MESH;
const MSH_PAL=[.36,.345,.315,.27,.27,.275,.40,.34,.26,.44,.41,.36]; // the hull's colours: most pieces, others, a few, trim
const vSub=(a,b)=>a.map((v,i)=>v-b[i]),vDot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],vMix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const mshReady=()=>MSH.ok&&HAM.ok&&!!TXR.tex.hammer;
function mshProg(vs,fs,us){const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,'#version 300 es\nprecision highp float;precision highp int;\n'+s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x},p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};for(const n of us)u[n]=gl.getUniformLocation(p,n);return{p,u}}
const MSH_N=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*vn(p);p=p*2.03+vec3(3.1,1.7,5.3);a*=.5;}return s;}
`;
// a cloud as a film camera sees it at MSH_SPD: its picture (tx/fx_cloud*) smeared along its length, soft at every edge
function mshSmear(im){const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.globalAlpha=.09;for(let i=0;i<48;i++){const k=(i+.5)/48-.5;x.drawImage(im,(Math.sin(i*2.4)*.03)*n,k*n*1.1,n,n)}
 x.globalAlpha=1;x.globalCompositeOperation='destination-in';for(const h of[0,1]){const g=x.createLinearGradient(0,0,h?n:0,h?0:n);for(let i=0;i<=8;i++)g.addColorStop(i/8,`rgba(0,0,0,${(Math.sin(Math.PI*i/8)**1.6).toFixed(3)})`);x.fillStyle=g;x.fillRect(0,0,n,n)}return c}
function mshInit(){const[h,B]=MSH_MESH;MSH_MESH=null;const u8=Uint8Array.from(atob(B),c=>c.charCodeAt(0));
 MSH.h=h;MSH.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,MSH.vb);gl.bufferData(gl.ARRAY_BUFFER,u8.subarray(0,h.v*12),gl.STATIC_DRAW);
 MSH.part=h.ch.map(([v,i],k)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,MSH.vb);const o=v*12,n=(h.ch[k+1]||[0,h.n])[1]-i;for(const[l,c,t,nr,q]of[[0,3,gl.SHORT,false,0],[1,2,gl.UNSIGNED_BYTE,false,6],[2,4,gl.BYTE,true,8]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,nr,12,o+q)}
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,u8.slice(h.v*12+i*2,h.v*12+(i+n)*2),gl.STATIC_DRAW);gl.bindVertexArray(null);return[a,n,ib]});
 // ---- the sky: stars, a ringless giant, the planet with land, seas, clouds and its air ----
 MSH.sky=mshProg(`layout(location=0)in vec2 aP;out vec2 vP;void main(){vP=aP;gl_Position=vec4(aP,1.,1.);}`,`in vec2 vP;out vec4 o;uniform vec3 uR,uU,uF,uSun;uniform vec2 uTan;uniform float uH,uRoll,uT,uDim,uGl;
#define RP 2600.
#define OC ${SMALL?4:6}
${MSH_N}
vec3 stars(vec3 d){vec3 c=vec3(0.);for(int k=0;k<2;k++){vec3 p=d*(k==0?190.:90.),i=floor(p),f=fract(p)-.5;float r=h3(i+float(k)*31.);if(r>.965){float b=smoothstep(.32,.0,length(f))*(r-.965)/.035;c+=b*b*mix(vec3(1.,.8,.66),vec3(.7,.82,1.),fract(r*91.))*(k==0?.8:1.5);}}
 float m=exp(-pow(dot(d,normalize(vec3(.35,.55,-.76)))*3.4,2.));c+=m*(.05+.22*pow(fb(d*5.+2.,5),2.))*vec3(.62,.52,.95);return c;}
void main(){vec3 d=normalize(uF+uR*vP.x*uTan.x+uU*vP.y*uTan.y);vec3 c=stars(d)*uDim;
 {vec3 g=normalize(vec3(-.55,.30,-.78));float q=dot(d,g),rr=.150;if(q>cos(rr)){vec3 e=(d-g*q)/sin(rr);float z=sqrt(max(0.,1.-dot(e,e)));vec3 n=normalize(e-g*z);float l=smoothstep(-.12,.7,dot(n,uSun)),y=n.y*.92+n.x*.38;vec3 b=mix(vec3(.80,.52,.42),vec3(.42,.32,.52),.5+.5*sin(y*17.+fb(n*vec3(3.,9.,3.),4)*5.));c=mix(c,b*l*.85,smoothstep(1.,.955,length(e)));}}
 float s=max(dot(d,uSun),0.);c+=vec3(1.,.88,.72)*(smoothstep(mix(.99955,.99900,uGl),mix(.9998,.99935,uGl),s)*(3.+3.*uGl)+pow(s,900.)*.9+pow(s,60.)*.13);
 c+=uGl*(vec3(1.,.62,.36)*pow(s,26.)*.42+vec3(.86,.36,.28)*pow(s,5.)*.40*(.6+.8*fb(d*3.+1.,4))+vec3(.30,.16,.34)*pow(s,2.)*.07); // the glow it stands against
 float r0=RP+uH,b=r0*d.y,cc=uH*(2.*RP+uH),ds=b*b-cc;float HA=70.,ca=(uH-HA)*(2.*RP+uH+HA),da=b*b-ca;
 float tg=-1.;if(ds>0.&&b<0.)tg=cc/(-b+sqrt(ds));
 if(tg>0.){vec3 n=normalize(vec3(0.,r0,0.)+d*tg);float dl=dot(n,uSun);vec3 m=n;{float a=uRoll,cs=cos(a),sn=sin(a);m.xy=vec2(cs*n.x-sn*n.y,sn*n.x+cs*n.y);}
  float w=fb(m*3.1+4.,OC),v=fb(m*11.+w*2.,OC),x=fb(m*46.+v*3.,OC-1);vec3 g=mix(vec3(.30,.19,.15),vec3(.52,.36,.24),smoothstep(.35,.65,v));g=mix(g,vec3(.25,.17,.32),smoothstep(.5,.72,w));g=mix(g,vec3(.10,.27,.27),smoothstep(.60,.72,fb(m*7.+9.,4))*.75);
  if(uH<70.){float y=fb(m*420.+x*4.,4),z=uH<24.?fb(m*2300.,4):.5;g*=mix(1.,.45+1.1*y,smoothstep(75.,25.,uH))*mix(1.,.6+.8*z,smoothstep(26.,9.,uH));}g*=.55+.9*x;float sea=smoothstep(.43,.38,w);vec3 hv=normalize(uSun-d);g=mix(g,vec3(.02,.035,.075),sea);
  float nr=smoothstep(150.,60.,uH),lit=smoothstep(mix(-.10,-.16,nr),mix(.45,.20,nr),dl);c=g*lit*vec3(1.05,.93,.80)*1.25;c+=sea*pow(max(dot(n,hv),0.),90.)*vec3(1.,.75,.5)*.8*lit;
  vec3 q=m*13.+vec3(uT*.002,0.,0.);float wp=fb(q*.55,4);q+=wp*2.6;float k=smoothstep(.50,.72,fb(q,OC)+(wp-.5)*.45),sd=smoothstep(.50,.72,fb(q+uSun*.10,3)+(wp-.5)*.45);k*=smoothstep(2.,14.,uH);
  c=mix(c,vec3(.98,.92,.94)*lit*(1.-.45*sd*(1.-k*.4))+vec3(.02,.02,.05),k*.93);}
 // air: how much of it the ray goes through, thicker below; lit where the sun reaches
 if(da>0.){float sq=sqrt(da),t0=max(0.,-b-sq),t1=-b+sq;if(tg>0.)t1=min(t1,tg);if(t1>t0){float tau=0.;vec3 li=vec3(0.);float st=(t1-t0)/10.;for(int i=0;i<10;i++){float t=t0+(float(i)+.5)*st;vec3 p=vec3(0.,r0,0.)+d*t;float al=(2.*b*t+t*t+uH*(2.*RP+uH))/(length(p)+RP),de=exp(-max(al,0.)/11.)*st*.011;vec3 n=p/length(p);float l=smoothstep(-.22,.34,dot(n,uSun));
   vec3 col=mix(vec3(.95,.42,.30),vec3(.36,.42,.92),smoothstep(-.05,.45,dot(n,uSun)));li+=col*l*de*exp(-tau*.8);tau+=de;}
   c=c*exp(-tau*vec3(.55,.75,1.05))+li*(1.+1.2*pow(s,5.))*(1.-.5*smoothstep(150.,60.,uH)*pow(s,2.));}}
 c+=(h3(vec3(gl_FragCoord.xy,uT))-.5)/160.;o=vec4(c,1.);}`,['uR','uU','uF','uSun','uTan','uH','uRoll','uT','uDim','uGl']);
 // ---- the mothership ----
 // Its skin is worked out per dot, nothing is a picture and nothing repeats: plates of four sizes in rows of uneven height and width, each piece of the model with a number of its own (aN.w) that shifts them. hullSkin gives colour, bumps (normal), roughness and metal (shine), small lights
 const MV=`layout(location=0)in vec3 aP;layout(location=1)in vec2 aM;layout(location=2)in vec4 aN;uniform mat4 uVP;out vec3 vS,vN,vW;out float vA;flat out int vM;flat out float vP;void main(){vS=aP/${h.s}.;vN=aN.xyz;vP=fract(aN.w*127./251.+1.);vW=vec3((vS.x-40.5)*400.+4050.,vS.z*400.,-vS.y*400.);vA=aM.y/255.;vM=int(aM.x);gl_Position=uVP*vec4(vW,1.);}`;
 MSH.dep=mshProg(MV,`out vec4 o;void main(){o=vec4(1.);}`,['uVP']);
 MSH.hull=mshProg(MV,`in vec3 vS,vN,vW;in float vA;flat in int vM;flat in float vP;out vec4 o;uniform vec3 uCam,uSun,uPal[4];uniform mat4 uSM;uniform highp sampler2DShadow uSh;uniform float uT,uPx,uAm,uCut;
const vec3 BA=vec3(53.10,-2.62,-1.52),BB=vec3(55.40,2.62,.72); // the hangar bay, in the ship's own measure: a room with lamps along its ceiling
${MSH_N}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// uneven steps along a line: number of the step, how far from its lower and its upper end
vec3 cel(float x,float s){float i=floor(x),f=x-i,a=(h2(vec2(i,s))-.5)*.7,b=1.+(h2(vec2(i+1.,s))-.5)*.7;if(f<a){b=a;i-=1.;a=-1.+(h2(vec2(i,s))-.5)*.7;}else if(f>b){a=b;i+=1.;b=2.+(h2(vec2(i+1.,s))-.5)*.7;}return vec3(i,f-a,b-f);}
struct Plate{float id;vec4 e;}; // e: distance to its four sides (left, right, low, high)
Plate plate(vec2 p,vec2 z,float s){vec3 r=cel(p.y/z.y,s);float q=h2(vec2(r.x,s+3.7)),w=z.x*(.55+1.3*q);vec3 c=cel(p.x/w+q*19.,s+r.x*1.37);return Plate(h2(vec2(c.x+.5,r.x*3.1+s)),vec4(c.yz*w,r.yz*z.y));}
vec3 T_,B_;
struct Skin{vec3 c,n;float r,m,l,d;}; // colour, bumps, roughness, metal, light, hollows
void joint(inout Skin k,vec4 e,float g,float px,float str){float G=max(g,px*1.2),f=min(1.,g/px)*str;vec4 q=smoothstep(G,G*.25,e);k.n+=(T_*(q.y-q.x)+B_*(q.w-q.z))*f*.75;k.d*=1.-.62*f*smoothstep(G*.55,0.,min(min(e.x,e.y),min(e.z,e.w)));}
Skin hullSkin(vec2 uv,float s,float px,float dirt,float wear){Skin k=Skin(vec3(1.),vec3(0.),.5,.5,0.,1.);
 Plate a=plate(uv,vec2(.95,.46),s);joint(k,a.e,.012,px,1.);float t=a.id;k.c*=.80+.38*t;k.r+=(fract(t*7.3)-.5)*.34;k.m=.35+.6*step(.45,fract(t*13.1));
 float edge=min(min(a.e.x,a.e.y),min(a.e.z,a.e.w));k.c*=1.+.5*wear*smoothstep(.05,.012,edge)*smoothstep(.004,.012,edge);
 vec2 u=fract(t*5.7)<.5?uv:uv.yx;if(fract(t*5.7)>=.5){vec3 z=T_;T_=B_;B_=z;}
 if(px<.12){float f=smoothstep(.12,.03,px);Plate b=plate(u,mix(vec2(.24,.115),vec2(.15,.15),fract(t*3.9)),s+t*91.);float q=b.id,on=step(.16,fract(t*17.));joint(k,b.e,.0055,px,on*f);k.c*=mix(1.,.80+.40*q,f*on);k.r+=(fract(q*9.1)-.5)*.26*f*on;edge=min(min(b.e.x,b.e.y),min(b.e.z,b.e.w));
  float ty=fract(q*23.7)*on,in_=smoothstep(.010,.016,edge);
  if(ty<.13&&px<.02){float w=6.2832/.021,v=smoothstep(.02,.006,px)*in_;k.n+=B_*cos(b.e.z*w)*.75*v;k.d*=mix(1.,.55+.45*sin(b.e.z*w),v);k.r=mix(k.r,.75,v*.6);} // louvres
  else if(ty<.20){vec2 c=vec2(b.e.x-b.e.y,b.e.z-b.e.w)*.5;float R=min(b.e.x+b.e.y,b.e.z+b.e.w)*.33,l=length(c),g=max(.005,px*1.2),v=f*min(1.,.005/px);k.n+=(T_*c.x+B_*c.y)/max(l,1e-4)*(smoothstep(g,0.,abs(l-R))-smoothstep(g,0.,abs(l-R*.6))*.7)*.7*v;k.c*=1.-.3*v*smoothstep(g,0.,l-R*.6);} // round hatches
  else if(ty<.27){float v=smoothstep(.03,.008,px)*in_;k.c*=1.-.62*v;k.d*=1.-.25*v;k.r=mix(k.r,.8,v);} // openings
  else if(ty>.945){vec2 z=vec2(.0135,.019),c=vec2(b.e.x,b.e.z)/z,i=floor(c),g=abs(fract(c)-.5);float v=smoothstep(.36,.22,g.x)*smoothstep(.32,.18,g.y),y=smoothstep(.006,.016,px);k.l=mix(v*step(.45,h2(i+q*57.)),.10,y)*in_*f;} // rows of small windows
  if(px<.030){f=smoothstep(.030,.008,px);Plate d=plate(u+.37,vec2(.052,.027),s+q*53.);on=step(.38,fract(q*31.));joint(k,d.e,.0014,px,on*f*.9);k.c*=mix(1.,.84+.32*d.id,f*on);k.r+=(d.id-.5)*.20*f*on;
   ${SMALL?'':'if(px<.0036){f=smoothstep(.0036,.0009,px);Plate g=plate(u.yx+.11,vec2(.0105,.0062),s+d.id*77.);vec3 z=T_;T_=B_;B_=z;on=step(.4,fract(d.id*37.));joint(k,g.e,.00028,px,on*f*.8);k.c*=mix(1.,.88+.24*g.id,f*on);k.r+=(g.id-.5)*.16*f*on;}'}}}
 k.c*=mix(1.,.62,dirt);k.r=clamp(k.r+dirt*.25-wear*.10,.16,.95);k.m*=1.-.5*dirt;return k;}
void main(){float gone=uCut-vW.x+(vn(vW*.004+uT*2.)-.5)*420.;if(gone<0.)discard;vec3 N=normalize(vN),V=normalize(uCam-vW);float dist=length(uCam-vW);int M=vM&7;bool rd=vM>7;float in_=M==3||M==6?1.:0.;vec3 gn=vec3(N.x,N.z,-N.y);
 float px=dist*uPx/400./max(.25,abs(dot(gn,V)));vec2 uv;
 if(rd){float a=atan(vS.y,vS.z);uv=vec2(vS.x,a*(in_>.5?3.2:4.3));T_=vec3(1,0,0);B_=vec3(0.,cos(a),-sin(a));}
 else{vec3 q=abs(N);if(q.x>q.y&&q.x>q.z){uv=vS.yz;T_=vec3(0,1,0);B_=vec3(0,0,1);}else if(q.y>q.z){uv=vS.xz;T_=vec3(1,0,0);B_=vec3(0,0,1);}else{uv=vS.xy;T_=vec3(1,0,0);B_=vec3(0,1,0);}uv+=vP*vec2(37.1,23.3);}
 float big=fb(vS*vec3(.35,.9,.9),${SMALL?2:4}),st=fb(vec3(vS.x*.5,vS.y*6.,vS.z*6.),${SMALL?2:4}),fi=fb(vS*vec3(9.,13.,13.)+vP*9.,${SMALL?2:3});
 float dirt=clamp(smoothstep(.42,.72,st)*.7+smoothstep(.5,.75,big)*.5+(1.-vA)*.55+(fi-.45)*.6,0.,1.),wear=smoothstep(.36,.62,fi)*(1.-dirt*.6);
 Skin k=hullSkin(uv,floor(vP*250.)+1.,px,dirt,wear);
 float pk=fract(vP*7.77);vec3 b=M==0?(pk<.62?uPal[0]:pk<.90?uPal[1]:uPal[2]):M==1?uPal[3]:M==2?vec3(.12,.12,.13):M==5?mix(vec3(.30,.23,.13),vec3(.15,.25,.22),smoothstep(.40,.62,big+fi*.3-.12)):vec3(.27,.255,.24);
 b*=k.c*(.80+.4*big)*(in_>.5?.55:.47);vec3 n=normalize(N+k.n),wn=vec3(n.x,n.z,-n.y);
 vec4 s=uSM*vec4(vW+gn*14.,1.);vec3 q=s.xyz*.5+.5;float sh=0.;for(int i=0;i<4;i++)sh+=texture(uSh,vec3(q.xy+vec2(i&1,i>>1)*.0004-.0002,q.z-.0006));sh*=.25;if(in_>.5)sh*=smoothstep(34.,40.,vS.x);bool bay=all(greaterThan(vS+N*.02,BA))&&all(lessThan(vS+N*.02,BB));if(bay||(all(greaterThan(vS,BA-.31))&&all(lessThan(vS,BB+.31))))sh=0.; // the sun stands behind the ship
 float d=max(dot(wn,uSun),0.)*sh*smoothstep(-.02,.12,dot(gn,uSun)),ao=vA*vA*k.d;vec3 amb=uAm*mix(vec3(.30,.27,.46)*.62,vec3(.05,.05,.09),smoothstep(-.7,.5,wn.y));
 // shine: a GGX highlight of the sun, rough or polished plate by plate; metal takes the plate's own colour. The planet and the sky are mirrored faintly
 vec3 H=normalize(uSun+V),F0=mix(vec3(.04),b*1.8+.03,k.m);float nv=max(dot(wn,V),.05),nh=max(dot(wn,H),0.),al=k.r*k.r,a2=al*al,D=a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.)),fr=pow(1.-max(dot(V,H),0.),5.),G=.25/max(mix(nv,1.,al*.5)*mix(max(dot(wn,uSun),.05),1.,al*.5),.05);
 vec3 r=b*(1.-.45*k.m)*(d*vec3(4.4,3.9,3.5)+amb*ao*1.5)+min(D*G,7.)*.55*(F0+(1.-F0)*fr)*d*vec3(4.6,4.0,3.5);
 vec3 R=reflect(-V,wn);r+=(F0+(1.-F0)*pow(1.-nv,5.)*(1.-k.r))*mix(vec3(.30,.20,.24),vec3(.015,.015,.035),smoothstep(-.55,.15,R.y))*ao*(1.-.7*k.r)*(1.-in_)*1.6*uAm;
 if(in_>.5){float lp=pow(.5+.5*cos((vS.x-39.74)*8.7266),5.);r+=b*vec3(1.,.60,.28)*(.25+vA)*k.d*(.6+3.6*lp)*(.72+.5*dot(n,normalize(vec3(sin((vS.x-39.74)*8.7266)*-.8,-vS.yz/max(length(vS.yz),.1)))));r+=vec3(1.,.62,.30)*(1.-k.r)*lp*.35*k.d;}   // lamplight in the tunnel
 if(bay&&M!=4){float lp=pow(.5+.5*cos(vS.x*19.),6.)*step(.12,fract(vS.y*3.1)),up=smoothstep(BA.z,BB.z,vS.z);r+=b*vec3(1.,.64,.32)*k.d*(1.7+1.2*up)*(.55+.45*vA)+(N.z<-.5?vec3(1.,.74,.42)*lp*2.6:vec3(0.));}
 float far=smoothstep(1200.,5000.,dist);vec3 cell=floor(vS*14.);float hl=h3(cell+3.);vec3 lamp=vec3(1.,.72,.40);r+=lamp*k.l*(M<3||in_>.5?1.5:0.);
 if(M<2)r+=lamp*far*step(.994,hl)*smoothstep(.5,.1,length(fract(vS*14.)-.5))*.9;
 if(M==4){ // the windows are walls of rooms: storeys and bays, some dark; close by each has its own light
  vec2 w=abs(N.x)>.6?vS.yz:vS.xz;vec2 g=w*vec2(41.6,27.),i=floor(g),f=abs(fract(g)-.5);float px=dist*uPx*.8*27./400.,k=smoothstep(.46,.36,f.x)*smoothstep(.42,.30,f.y);k=mix(k,.42,smoothstep(.35,1.6,px));
  float on=h3(vec3(i,3.)),lv=mix(on<.34?.05:.35+on,.62,smoothstep(.6,2.2,px)),zone=.35+.9*smoothstep(.3,.7,fb(vec3(w*1.7,1.),3));vec3 hu=mix(vec3(1.,.62,.28),vec3(1.,.84,.60),h3(vec3(i,7.)));r=hu*(k*lv*zone*1.9+.03);if(vS.x>26.&&vS.x<40.4&&length(vS.yz)<3.3)r=vec3(1.,.78,.48)*1.1;}
 fr=pow(1.-max(dot(wn,V),0.),4.);r+=amb*fr*.35*ao;r=mix(r,vec3(.17,.15,.27)*uAm,.22*smoothstep(3000.,18000.,dist));r+=vec3(1.,.60,.38)*(1.-uAm)*pow(1.-abs(dot(wn,V)),3.)*pow(max(-dot(V,uSun),0.),3.)*vA*(1.-in_)*.75;r+=vec3(.55,.34,1.)*(exp(-gone/60.)*2.6+exp(-gone/420.)*.5+exp(-gone/2200.)*.10);o=vec4(r,1.);}`,['uAm','uCut','uVP','uCam','uSun','uSM','uSh','uT','uPx','uPal[0]']);
 // ---- glowing air round the Hammer: its own shape blown up and drawn out behind it. Reads the same copies as txPut (32-textured.js) ----
 MSH.air=mshProg(`layout(location=0)in vec3 aP;layout(location=2)in vec3 aN;layout(location=4)in vec4 m0;layout(location=5)in vec4 m1;layout(location=6)in vec4 m2;layout(location=7)in vec4 m3;uniform mat4 uVP;uniform vec3 uV;uniform float uT,uL,uK;out vec3 vN,vW;out float vD,vL;
${MSH_N}void main(){mat3 M=mat3(m0.xyz,m1.xyz,m2.xyz);vec3 w=M*(aP/8192.)+m3.xyz,n=normalize(M*aN);float f=dot(n,uV),b=smoothstep(.25,-.6,f);vec3 a=w-uV*dot(w,uV);float t=vn(a*.33+vec3(uT*9.,0.,uT*4.))*.75+vn(a*1.3-uT*17.)*.4;vD=b*(.35+t)*uL;vL=max(f,0.);w+=n*(.22+.5*b)*uK-uV*vD*uK+uV*vL*.5;vN=n;vW=w;gl_Position=uVP*vec4(w,1.);}`,`in vec3 vN,vW;in float vD,vL;out vec4 o;uniform vec3 uCam,uV;uniform float uT,uL,uI;
${MSH_N}void main(){vec3 V=normalize(uCam-vW);float e=1.-abs(dot(normalize(vN),V)),s=vn(vW*vec3(.7)+uV*uT*46.)*.7+vn(vW*2.1+uV*uT*70.)*.5,q=clamp(vD/max(uL,.1),0.,1.4);
 vec3 c=mix(vec3(1.,.86,.72),mix(vec3(1.,.42,.14),vec3(.86,.16,.34),smoothstep(.2,1.,q)),smoothstep(0.,.35,q));float a=(vL*vL*.34+.30*pow(e,1.6)+.34*smoothstep(0.,.2,q)*(1.-smoothstep(.45,1.3,q)))*(.45+.8*s)*uI;o=vec4(c*a,1.);}`,['uVP','uV','uT','uL','uK','uI','uCam']);
 for(let i=0;i<3;i++){const im=new Image(),t=gl.createTexture();im.onload=()=>{gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mshSmear(im));gl.generateMipmap(gl.TEXTURE_2D);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.activeTexture(gl.TEXTURE0);ZH.tex['cloud'+i]=t};im.src='tx/fx_cloud'+i+'.png'}
 MSH.ok=true}
// ---- matrices ----
const mMul=(A,B)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let v=0;for(let k=0;k<4;k++)v+=A[k*4+r]*B[c*4+k];o[c*4+r]=v}return o};
function mshView(e,look,roll){const F=zhN(vSub(look,e));let R=zhN(vX(F,[0,1,0])),U=vX(R,F);const c=Math.cos(roll),s=Math.sin(roll);[R,U]=[R.map((v,i)=>v*c+U[i]*s),U.map((v,i)=>v*c-R[i]*s)];return{F,R,U,V:[R[0],U[0],-F[0],0,R[1],U[1],-F[1],0,R[2],U[2],-F[2],0,-vDot(R,e),-vDot(U,e),vDot(F,e),1]}}
const mshLens=(t,a,n,f)=>[1/(t*a),0,0,0,0,1/t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0];
// what the sun sees of the mothership, once: neither ever turns
function mshShade(sun){const V=mshView([-2500+sun[0]*22000,600+sun[1]*22000,sun[2]*22000],[-2500,600,0],0),w=15500,o=[1/w,0,0,0,0,1/w,0,0,0,0,-2/44000,0,0,0,-1,1],n=SMALL?1024:4096;MSH.SM=mMul(o,V.V);const t=MSH.sm=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,n,n,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.viewport(0,0,n,n);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.CULL_FACE);gl.useProgram(MSH.dep.p);gl.uniformMatrix4fv(MSH.dep.u.uVP,false,MSH.SM);for(const[a,c]of MSH.part){gl.bindVertexArray(a);gl.drawElements(gl.TRIANGLES,c,gl.UNSIGNED_SHORT,0)}gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f)}
// ---- the shots: where the camera is, what it looks at, the Hammer's pose, how high (km), heat of the air 0..1, shaking 0..1 ----
const mshJ=(t,f,s)=>Math.sin(t*f+s)*.6+Math.sin(t*f*2.3+s*1.7)*.4;
// One world on one clock [gospel, Dec 28: "maintain consistent positions and animation for mothership, Hammer, planets and sun, etc. Only camera can teleport around for the shots"]. mshWorld(t) says where everything is; mshShot(t) only adds a camera. The one leap in time is the cut at C[3], once the mothership is gone: from orbit down to where the air begins.
// The Hammer always flies along +x and the sun never moves. It waits in its berth until MSH_GO, then gathers speed evenly; from C[3] on the picture's middle travels with it.
const MSH_GO=6.03,MSH_LAND=.62,MSH_SPD=7800,MSH_JUMP=19.6; // m/s: 17,500 mph [gospel]
function mshWorld(t){const C=MSH.cut,s=t<C[3],r=Math.max(0,t-MSH_GO),d=Math.max(0,t-13.2),b=Math.max(0,t-14.6), // b: clear of the bay, full burn
  J=plS(C[3]+.3,C[4]+.6,t)*(1-.6*plS(C[5]-.4,C[5]+2.4,t)), // how hard the air shakes it
  k=Math.max(0,t-C[3])/(MSH.len-C[3]);
 return{sun:MSH_SUN,ship:s?1:0,V:[.9326,-.361,0],J,
  h:s?420:2.5+85.5*Math.pow(Math.max(0,1-k),1.6),roll0:s?.2+t*.0006:MSH_LAND+(t-C[3])*.003,
  heat:plS(C[3]+.2,C[4]-.3,t)*(1-plS(C[5]-1.8,C[5]+1.3,t)),
  tl:1.35-1.2*plS(13.5,21,t)+.40*mshJ(t,7,3)*J-.35*plS(C[5]+.6,MSH.len,t),th:.45-.25*plS(18,C[3],t)+.45*Math.max(0,mshJ(t,8,1))*J+.7*plS(C[5]+1,C[5]+3,t),
  q:{p:s?[9384+9*r*r+100*b*b,-515+5*plS(MSH_GO,10,t)-1.6*d*d,930+3*Math.max(0,t-10.2)*plS(10.2,12,t)+3*d*d]:[.8*mshJ(t,5.3,0)*J,.9*mshJ(t,6.7,3)*J,.7*mshJ(t,4.7,5)*J],
   yaw:-.16*plS(10.4,16,t)*(1-plS(20,C[3]+.5,t))+.05*mshJ(t,3.7,2)*J,
   pitch:-.10*plS(12.6,15.5,t)+.38*plS(20,C[3],t)-.40*plS(C[4]+1.5,C[5]+.8,t)+.26*plS(C[5]+1.2,MSH.len,t)+.10*mshJ(t,4.3,1)*J,
   roll:.12*plS(12,15,t)*(1-plS(19,C[3],t))+.21*mshJ(t,3.3,6)*J,
   main:t<C[3]?(.3+.7*plS(MSH_GO-.6,12.5,t))*(1-plS(21.6,22.6,t)):0}}}
function mshShot(t){const C=MSH.cut,W=mshWorld(t),P=W.q.p;
 if(t<C[0]){const u=t/C[0];return{...W,n:0,far_:1,e:[12100-1300*u,1900-200*u,14600-1500*u],look:[-2300-200*u,-1500,-300],fov:.60,roll:-.05+.03*u,near:60,far:70000,shake:0}}
 if(t<C[1]){const u=t-C[0],k=plS(-.6,4.4,u);return{...W,n:0,e:vMix([1500,2700,12800],[13300,-250,3300],k),look:vMix([-4700,1700,0],[9500,-230,150],k),fov:.62,roll:.07-.06*k,near:14,far:60000,shake:0}}
 if(t<C[2]){const u=t-C[1],f=plS(3.6,5.6,u);return{...W,n:1,e:[9905+16*u,-540+3*u,1000+4*u],look:vMix([P[0],P[1]+4,P[2]],[P[0]+20,P[1]-13,P[2]-10],f),fov:.52-.32*plS(3.9,5.6,u),roll:.05-.07*f,near:1.2,far:30000,shake:.12*Math.exp(-(((P[0]-9920)/60)**2))}}
 // the Hammer gets well away first; then the mothership, which stands still, goes into subspace: the jump runs along it from bow to stern, and the sun it hid blazes out [gospel, Dec 28: "let hammer get away from mothership before mothership transcends", "mothership doesn't move, the jump just moves across the mothership"]
 if(t<C[3]){const u=t-C[2],f=MSH_JUMP,k=Math.min(1,Math.max(0,(t-f)/2.6)),w=k*(.35+.65*k),sl={slip:{x:10350-29300*w,k:plS(f-.7,f,t)*(1-plS(f+2.6,f+3,t)),pop:t-f-2.6},shake:.03+.5*Math.exp(-(((t-f-2.65)/.22)**2))};
  if(t<MSH_JUMP-.8){const k=plS(.4,2.7,u),o=vMix([-60,-14,95],[62,9,46],k),l=vMix([-74,18,-10],[-46,2,-16],k);return{...W,shake:.05,n:5,e:P.map((v,i)=>v+o[i]),look:P.map((v,i)=>v+l[i]),fov:.66,roll:-.04+.02*u,near:5,far:60000}}
  const e=[17000,-2200,19500],a=zhN(vSub([-2300,700,0],e)),h=zhN(vSub(P,e)),d=vMix(a,h,.30+.12*plS(f,f+3,t));
  return{...W,...sl,n:0,far_:1,e,look:e.map((v,i)=>v+d[i]*1e4),fov:.50,roll:-.03,near:60,far:80000}}
 if(t<C[4]){const u=t-C[3],k=u/(C[4]-C[3]);return{...W,n:2,e:[-34+14*k,15-5*k,-47+8*k],look:[7+3*k,1-1*k,0],fov:.50,roll:.16+.05*mshJ(t,1.3,2)*k,near:.6,far:1400,shake:.12+.55*k*k,air:.10+.35*k}}
 if(t<C[5]){const u=t-C[4],k=u/(C[5]-C[4]);return{...W,n:3,e:[37-3*k,-5.5+2*k,20-9*k],look:[5,3.6,-1],fov:.47,roll:-.12+.08*mshJ(t,2.1,2),near:.6,far:1400,shake:1,air:.4+.3*k}}
 const u=t-C[5],k=u/(MSH.len-C[5]);return{...W,n:4,e:[-39+8*k,10+4*k,-26-10*k],look:[9,1-3*k,0],fov:.52,roll:.07*mshJ(t,1.1,2),near:.6,far:1400,shake:.7*(1-.5*k),air:1.2+.9*k,cloud:1}}
// ---- one picture ----
// on phones everything it holds is given back when the opening is over: about 60 MB. Another new game there starts over the landing place
function mshFree(){if(!SMALL||!MSH.part)return;const D=(t)=>t&&gl.deleteTexture(t);D(MSH.sm);gl.deleteBuffer(MSH.vb);for(const[a,,b]of MSH.part){gl.deleteVertexArray(a);gl.deleteBuffer(b)}for(let i=0;i<3;i++){D(ZH.tex['cloud'+i]);delete ZH.tex['cloud'+i]}MSH.part=MSH.vb=MSH.sm=null;MSH.ok=false;MSH.gone=true}
function mshSprite(k,p,s,c,a,add,ax,l,fx){MSH.sp.push([k,p,s,c,a,add,ax,l,fx])}
function mshFlame(p,ax,l,h,T){const at=n=>p.map((v,i)=>v+ax[i]*n),j=(T*24+p[2]*3|0)%3;mshSprite('plume'+(j+3)%3,at(l*.5-.1),l*.235,[1,.84,.7],.62*h,1,ax,l*(.95+.1*Math.random()));mshSprite('plume'+(j+4)%3,at(l*.27),l*.1,[1,.9,.78],.5*h,1,ax,l*.55);mshSprite('flash',at(.25),1.5+.09*l,[1,.7,.4],.5*h,1)}
// things that rush by in the air: sparks of burnt armour, and clouds. They live in metres round the Hammer
// Clouds are only blurs [gospel, Dec 28: "so close to camera", "17,500 mph"]: each is the cloud picture drawn out along the flight for as long as a film camera's shutter stays open, and gone after two or three pictures. They come in gusts, S_.air says how thick (0..1)
function mshFly(S_,dt){const L=MSH.fl||(MSH.fl=[]);if(MSH.was!==S_.n){MSH.was=S_.n;L.length=0;MSH.acc=MSH.ac2=0}
 if(S_.ship)return;const B=S_.V.map(v=>-v);if(S_.heat>.25){MSH.acc+=dt*(S_.n===3?150:80)*S_.heat*(SMALL?.5:1);while(MSH.acc>1){MSH.acc--;const a=Math.random()*6.28,r=1+Math.random()*6;L.push({k:'spark',p:[10-Math.random()*22,Math.sin(a)*r+3,Math.cos(a)*r],v:B.map(v=>v*(60+Math.random()*90)+(Math.random()-.5)*14),s:.05+Math.random()*.13,t:.25+Math.random()*.5,c:Math.random()<.5?[1,.75,.4]:[1,.45,.2],l:1})}}
 const g=Math.max(0,.5+.5*mshJ(MSH.T,5.1,2)+.35*mshJ(MSH.T,13,4)),n=S_.air*(.35+1.1*g)*(SMALL?300:600);MSH.ac2+=Math.min(dt,.05)*n;while(MSH.ac2>1){MSH.ac2--;mshBank(L,S_,Math.random()*dt)}
 for(const o of L){o.t-=dt;for(let i=0;i<3;i++)o.p[i]+=o.v[i]*dt}MSH.fl=L.filter(o=>o.t>0)}
const mshCl=S_=>{const h=S_.heat;return[.66+.25*h,.64-.02*h,.70-.18*h]};
function mshBank(L,S_,t0){const V=S_.V,U=[-V[1],V[0],0],a=Math.random()*6.28,r=9+Math.random()**.8*120,x=Math.cos(a)*r,y=Math.sin(a)*r,d=420-MSH_SPD*t0;L.push({k:'cloud'+(Math.random()*3|0),p:[V[0]*d+U[0]*y,V[1]*d+U[1]*y,x],v:V.map(v=>-v*MSH_SPD),s:(5+Math.random()*13)*(.6+r/55),t:.115,bank:1,a:.35+.6*Math.random(),l:380+Math.random()*260})}
// the Anvil in the Hammer's hold: the HQ's own parts (38-hq.js) with its doors shut, moved along with the Hammer
function mshAnvil(q){if(!TXR.tex.hqhull||!TXR.tex.hqbay)return;const X=hamAxes(q),f=X[0],r=X[1],u=X[2],m=(x,y,z)=>f.map((v,i)=>v*x+u[i]*y+r[i]*z),put=(k,a,b,c,o,l)=>{hqPut(k,[...m(...a),...m(...b),...m(...c),...m(...o).map((v,i)=>v+q.p[i])],0,l||0);const Q=TXR.q[k];Q.a[(Q.n-1)*20+16]=.42}; // in the shade of the hold
 for(const s of[1,-1])put('hqhull0',[2,0,0],[0,0,2*s],[0,2,0],[0,0,0]);put('hqbay0',[2,0,0],[0,0,2],[0,2,0],[0,0,0],2.1);
 for(const s of[1,-1])for(let k=0;k<6;k++)put(k<4?'hqhull1':'hqhull2',[2,0,0],[0,0,2*s],[0,2,0],[0,4.24-.6667*k,s*(3.53-.052*k)]);
 for(const[x,z,dx,dz]of HQP)put('hqhull3',[2*dz,0,-2*dx],[2*dx,0,2*dz],[0,2,0],[x,0,z])
 if(HPLK.base&&txOK('hqplug'))hplParts([0,0,0,0],put)}
function mshRender(F,dt){const T=F.t,S_=mshShot(Math.min(T,MSH.len-.001)),A=VW/VH,q=S_.q;MSH.T=T;mshFly(S_,dt);if(!MSH.sm)mshShade(MSH_SUN);
 bloomBegin();gl.viewport(0,0,gc.width,gc.height);gl.clearColor(0,0,0,1);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const sk=S_.shake,tm=T*1.,j=i=>(mshJ(tm,31+i*5,i*2)+mshJ(tm,47,i*3)*.6)*sk,e=S_.e.map((v,i)=>v+j(i)*.10),lk=S_.look.map((v,i)=>v+j(i+3)*(S_.ship?.5:.55)),C=mshView(e,lk,S_.roll+j(6)*.012),tn=S_.fov*(A<1.5?1.1:1),P_=mshLens(tn,A,S_.near,S_.far),M=mMul(P_,C.V);MSH.S=S_;
 // sky
 {const u=MSH.sky.u;gl.useProgram(MSH.sky.p);gl.depthMask(false);gl.disable(gl.DEPTH_TEST);gl.uniform3fv(u.uR,C.R);gl.uniform3fv(u.uU,C.U);gl.uniform3fv(u.uF,C.F);gl.uniform3fv(u.uSun,S_.sun);gl.uniform2f(u.uTan,tn*A,tn);gl.uniform1f(u.uH,S_.h);gl.uniform1f(u.uRoll,S_.roll0);gl.uniform1f(u.uT,T);gl.uniform1f(u.uGl,S_.ship?1:0);gl.uniform1f(u.uDim,S_.ship?.8:Math.max(0,(S_.h-40)/60));gl.bindVertexArray(skyVAO);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.enable(gl.DEPTH_TEST);gl.depthMask(true)}
 const cull=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);
 if(S_.ship&&!(S_.slip&&S_.slip.pop>0)){const u=MSH.hull.u;gl.useProgram(MSH.hull.p);gl.uniformMatrix4fv(u.uVP,false,M);gl.uniform3f(u.uCam,...e);gl.uniform1f(u.uCut,S_.slip?S_.slip.x:1e9);gl.uniform1f(u.uAm,S_.n===1?.8:.4);gl.uniform3fv(u.uSun,S_.sun);gl.uniformMatrix4fv(u.uSM,false,MSH.SM);gl.uniform1f(u.uT,T);gl.uniform1f(u.uPx,1.5*tn/gc.height);gl.uniform3fv(u['uPal[0]'],MSH.h.pal||MSH_PAL);gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,MSH.sm);gl.uniform1i(u.uSh,9);for(const[a,n]of MSH.part){gl.bindVertexArray(a);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0)}gl.bindVertexArray(null)}
 // the Hammer, with the game's own surface but this sun
 const st=HAM.st;HAM.st={tl:[0,1,2,3].map(i=>S_.tl+(S_.heat>.3?.12*mshJ(T,11+i*2,i):0))};const on=CAM.on;CAM.on=false;for(const k in TXR.q)TXR.q[k].n=0;hamPut(q);mshAnvil(q);
 // its sisters in the berths
 if(S_.ship&&!S_.far_)for(let i=0;i<(SMALL?1:10);i++){const b={p:[9790-(i%5)*95,-589,(i>4?700:835)-(i%2)*8],yaw:0,pitch:0,roll:0,main:0,k:0};hamPut(b);mshAnvil(b)}
 CAM.on=on;const keys=['hammera','hammerb','hammerc',...HAM_GEAR,'hqhull0','hqbay0','hqhull1','hqhull2','hqhull3'],hot=S_.heat||0,u=TXR.u;
 gl.useProgram(TXR.P);gl.uniformMatrix4fv(u.uVP,false,M);gl.uniform3fv(u.uL,S_.sun);gl.uniform3fv(u.uLC,S_.cloud?[1.6,1.35,1.2]:[1.5+hot*.2,1.3,1.12]);gl.uniform3fv(u.uCam,e);gl.uniform3f(u.uFog,.2,.16,.3);const wm=S_.n===1?[.52,.40,.30]:null,am=S_.ship?.8:S_.cloud?2.6:.9;gl.uniform3f(u.uSky,...(wm||[.13*am,.13*am,.24*am]));gl.uniform3f(u.uGnd,...(wm?wm.map(v=>v*.6):[.26*am+hot*1.1,.2*am+hot*.42,.3*am+hot*.14]));gl.uniform1f(u.uFD,0);gl.uniform1i(u.uPn,0);gl.uniform1f(u._lf,0);gl.uniform1i(u.uC,7);gl.uniform1i(u.uNr,8);gl.uniform1i(u.uM,9);
 const each=n_=>{for(const k of keys){const Q=TXR.q[k],v=TXR.vao[k];if(!Q||!Q.n||!v||n_&&k==='hqbay0')continue;const n=n_?Math.min(n_,Q.n):Q.n;if(!n_)TXR.tex[k.slice(0,-1)].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE7+i);gl.bindTexture(gl.TEXTURE_2D,x)});gl.bindVertexArray(v[0]);gl.bindBuffer(gl.ARRAY_BUFFER,TXR.ib);gl.bufferData(gl.ARRAY_BUFFER,Q.a.subarray(0,n*20),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,v[1],n)}gl.bindVertexArray(null)};each();
 // see-through: glowing air, flames, sparks, clouds
 gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE);
 if(hot>.02){const a=MSH.air.u;gl.useProgram(MSH.air.p);gl.uniformMatrix4fv(a.uVP,false,M);gl.uniform3fv(a.uV,S_.V);gl.uniform3fv(a.uCam,e);gl.uniform1f(a.uT,T);const fl=.85+.15*mshJ(T,23,1);for(const[l,k,i]of SMALL?[[13,1,.62]]:[[5,.6,.42],[13,1,.32],[26,1.7,.18]]){gl.uniform1f(a.uL,l*(.4+.6*hot));gl.uniform1f(a.uK,k);gl.uniform1f(a.uI,i*hot*fl*(S_.cloud?.45:1));each(2)}}
 for(const k of keys)if(TXR.q[k])TXR.q[k].n=0;
 MSH.sp.length=0;const X=hamAxes(q);if(S_.th>.05)for(let i=0;i<4;i++){const d=i%2?-1:1,o=HAM_POD[i>>1],w=hamUp(d,HAM.st.tl[i]),N=hamP(q,X,[o[0]-w[0]*HAM_NOZ,o[1]*d-w[1]*HAM_NOZ,o[2]-w[2]*HAM_NOZ]);mshFlame(N,[0,1,2].map(j=>-(X[0][j]*w[0]+X[1][j]*w[1]+X[2][j]*w[2])),4+11*S_.th,Math.min(1,.4+S_.th),T)}
 if(q.main>.03)for(const e_ of[1,-1])for(const[x,y,z]of HAM_JET)mshFlame(hamP(q,X,[x,y*e_,z]),X[0].map(v=>-v),30*(.35+.65*q.main),.5+.6*q.main,T);
 HAM.st=st;if(S_.n===0){const p=hamP(q,X,[-16,0,6]),z=S_.slip?7:1;mshSprite('flash',p,60*z,S_.slip?[1,.8,.58]:[1,.62,.34],(S_.slip?1.6:.55)*q.main,1);mshSprite('flare',p,95*z,[1,.7,.45],.28*q.main,1)}
 if(hot>.1){mshSprite('flash',[S_.V[0]*13,S_.V[1]*13+3,0],9+2*mshJ(T,19,2),[1,.55,.3],.32*hot,1);if(S_.n===3)mshSprite('flash',[4,2,0],30,[1,.36,.2],.13*hot*(.8+.2*mshJ(T,27,1)),1)}
 for(const o of MSH.fl||[])if(o.bank)mshSprite(o.k,o.p,o.s,mshCl(S_),o.a*(.35+.65*Math.min(1,S_.air))*Math.min(1,o.t/.03)*Math.min(1,(.115-o.t)/.035),0,S_.V,o.l);else mshSprite(o.k,o.p,o.s,o.c,Math.min(1,o.t*4),1,zhN(o.v),o.s*34);
 if(S_.slip){const L=S_.slip,z=L.k*(.92+.08*mshJ(T,31,2)),o=[L.x,600,0],v=[.62,.45,1];if(z>.01){mshSprite('flash',o,420*z,v,.9*z,1,[0,1,0],15000*z);mshSprite('flash',o,1500*z,v,.35*z,1,[0,1,0],13000*z);mshSprite('flash',o,6200*z,[.45,.3,.95],.20*z,1)}
  if(L.pop>0&&L.pop<1.2){const f=Math.exp(-L.pop*4);mshSprite('flash',o,9000*(1-.4*f),[.75,.62,1],.9*f,1);mshSprite('flash',o,260,[.9,.8,1],f,1,[0,1,0],24000*f)}}
 mshSprites(M,e,C);
 gl.disable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);if(cull)gl.enable(gl.CULL_FACE);gl.activeTexture(gl.TEXTURE0);gl.useProgram(prog);bloomEnd(time)}
function mshSprites(M,e,C){if(!ZH.ok||!MSH.sp.length)return;const G_=[];let last=null;const srt=MSH.sp.filter(q=>ZH.tex[q[0]]).map(q=>[q,q[5]?1e9:Math.hypot(...vSub(q[1],e))]).sort((a,b)=>b[1]-a[1]).map(q=>q[0]).sort((a,b)=>a[5]-b[5]);
 for(const[k,p,s,c,a,add,ax,l,fx=1]of srt){let A,B;if(ax){const to=zhN(vSub(e,p)),sd=zhN(vX(ax,to));A=ax.map(v=>v*l*.5);B=sd.map(v=>v*s)}else{const r=l||0,x=Math.cos(r)*s,y=Math.sin(r)*s;A=C.R.map((v,i)=>(v*x+C.U[i]*y)*fx);B=C.U.map((v,i)=>v*x-C.R[i]*y)}
  if(!last||last.k!==k||last.add!==add){last={k,add,g:[]};G_.push(last)}const V=(u,v,U_,W_)=>last.g.push(p[0]+A[0]*u+B[0]*v,p[1]+A[1]*u+B[1]*v,p[2]+A[2]*u+B[2]*v,U_,W_,...c,a);V(-1,-1,0,1);V(1,-1,1,1);V(1,1,1,0);V(-1,-1,0,1);V(1,1,1,0);V(-1,1,0,0)}
 gl.useProgram(ZH.P);gl.uniformMatrix4fv(ZH.u.vp,false,M);gl.uniform1i(ZH.u.s,0);gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(ZH.vao);gl.bindBuffer(gl.ARRAY_BUFFER,ZH.vb);
 for(const g of G_){gl.uniform1f(ZH.u.add,g.add?1:0);gl.blendFunc(g.add?gl.ONE:gl.SRC_ALPHA,g.add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);gl.bindTexture(gl.TEXTURE_2D,ZH.tex[g.k]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.g),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,g.g.length/9)}gl.bindVertexArray(null)}

// ---- its part of the opening (99-hammer.js): true while it still draws ----
// sounds of the opening are heard as made, not from a place; a skip fades them out
MSH.snds=[];function mshSnd(n,o){const v=snd(n,o);if(v)MSH.snds.push(v);return v}
const MSH_CUE=[[.05,'i_space'],[.7,'i_horn'],[10.25,'i_pass'],[19.25,'i_slip'],[23,'i_entry'],[27.3,'i_stress'],[31.1,'i_cloud']];
function mshScene(F,dt){try{sndFrame()}catch(e){}const f=$('flyf'),t=F.t;if(F.wait()){F.t=F.sp-.01;F.warm=(F.warm||0)+1;f.style.background='';return false} // while it waits, the place where it lands is drawn behind the black, so that nothing stutters at that cut
 if(!mshReady()||t>=F.sp){if(t<F.sp)F.t=F.sp;const u=F.t-F.sp;if(u<.6){f.style.background='#d9d3e6'}else if(f.style.background)f.style.background='';return false}
 $('flyn').textContent=F.note;if(F.t>0)for(const[a,n]of MSH_CUE)if(t>=a&&!F['c'+n]){F['c'+n]=1;if(t<a+1.2)mshSnd(n)}
 mshRender(F,dt);const cut=MSH.cut.reduce((m,c)=>Math.max(m,1-Math.abs(t-c)/.10),0),end=plS(F.sp-.5,F.sp-.05,t),off=F.t>F.len-.7?1:0;f.style.background=end>0&&!off?'#d9d3e6':'';f.style.opacity=off?1:Math.max(end,F.t<=0?1:1-t/1.6,cut*.85,0);HAM.pose=null;return true}
