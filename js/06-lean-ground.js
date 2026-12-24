// ---------- the ground on phones and tablets (v2.42) ----------
// The ground shader works out six layers of soil and stone for every dot of the picture, every frame: far too much for a phone. The game already keeps a picture
// of the ground from above round the player (GC, 06-mineral-ground.js), drawn by that same shader, a few squares at a time, only where the ground is new. Here the
// ground is drawn from it: near, far and wide pictures (GC_L) and what glows. Until they are complete, and with ?ground=0, the full shader is used.
// PCs keep the full shader, which is sharper up close. ?lean=1 shows this one on a PC, ?lean=0 the full one on a phone.
const GL_ON=(new URLSearchParams(location.search).get('lean')??(matchMedia('(pointer:coarse)').matches?'1':'0'))==='1',GL={p:null,f:null,u:{}};
// vs: the vertex shader of 07-gl.js, shared
function glInit(vs){if(!GL_ON)return;const w=GC_L.map(L=>(L.c*L.n).toFixed(1)),r=GC_L.map(L=>L.c*(L.n/2-1)),FS=`#version 300 es
precision highp float;in vec3 vN,vW;in vec4 vC;flat in float vGb;uniform vec3 uL,uLC,uCam,uFog,uSky,uGnd;uniform float uFD,uPit;uniform sampler2D uS,uA0,uA1,uA2,uB0,uB1,uB2,uC0;layout(location=0)out vec4 o;
${LIFT_GLSL}bool pit(vec2 p){vec2 q=abs(p-uLc);if(max(q.x,q.y)>${(CH_N*CM/2-1).toFixed(1)})return false;q=floor(p);ivec2 i=ivec2(mod(q,${RG_NM.toFixed(1)})),j=ivec2(mod(q+1.,${RG_NM.toFixed(1)}));return min(min(texelFetch(uHt,i,0).r,texelFetch(uHt,ivec2(j.x,i.y),0).r),min(texelFetch(uHt,ivec2(i.x,j.y),0).r,texelFetch(uHt,j,0).r))<${(-PL.H-.001).toFixed(3)};}
${DL_GLSL}float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h3(vec3(i,1.7)),h3(vec3(i+vec2(1,0),1.7)),f.x),mix(h3(vec3(i+vec2(0,1),1.7)),h3(vec3(i+vec2(1,1),1.7)),f.x),f.y);}
void main(){if(uPit>.5&&pit(vW.xz))discard;vec2 p=vW.xz,q=abs(p-uCam.xz);float dm=max(q.x,q.y),dist=length(uCam-vW);
 /* the wide picture under all, the far one over it, the near one over that; a = 0 where a square isn't drawn yet */
 vec4 c=vec4(vC.rgb*texture(uS,p/${(CH_N*CM).toFixed(2)}).rgb*.62,1.),n=vec4(.5,.5,.03,.1),t;vec3 em=vec3(0.);
 float k=1.-smoothstep(${(r[2]*.85).toFixed(1)},${(r[2]-8).toFixed(1)},dm);if(k>0.){t=textureLod(uC0,p/${w[2]},0.);c=mix(c,t,k*step(.2,t.a));}
 k=1.-smoothstep(${(r[1]*.8).toFixed(1)},${(r[1]-3).toFixed(1)},dm);if(k>0.){t=textureLod(uB0,p/${w[1]},0.);k*=step(.2,t.a);if(k>0.){c=mix(c,t,k);n=mix(n,textureLod(uB1,p/${w[1]},0.),k);em=textureLod(uB2,p/${w[1]},0.).rgb*2.*k;}}
 k=1.-smoothstep(${(r[0]*.7).toFixed(1)},${(r[0]-.6).toFixed(1)},dm);if(k>0.){t=textureLod(uA0,p/${w[0]},0.);k*=step(.2,t.a);if(k>0.){c=mix(c,t,k);n=mix(n,textureLod(uA1,p/${w[0]},0.),k);em=mix(em,textureLod(uA2,p/${w[0]},0.).rgb*2.,k);}}
 vec3 b=c.rgb,g=normalize(vN);if(g.y<0.)g=-g;
 /* steep faces are smeared when seen from above: plain layered rock there. Grain under your feet, finer than the picture is */
 float sl=vGb>20.?0.:smoothstep(.84,.62,g.y);if(sl>0.){float h=abs(g.x)>abs(g.z)?vW.z:vW.x,y=n2(vec2(vW.y*1.7+n2(vec2(h*.35,vW.y*.2))*2.6,h*.05));b*=mix(1.,(.5+.6*y)*(.75+.45*n2(vec2(h*2.7,vW.y*2.7))),sl*.8);}
 if(dist<9.)b*=mix(1.,.9+.12*n2(p*46.)+.08*n2(p*17.),1.-smoothstep(4.,9.,dist));
 vec2 x=n.xy*2.-1.;vec3 m=vec3(x.x,sqrt(max(.05,1.-dot(x,x))),x.y);if(vGb>20.)m=normalize(vec3(m.x+g.x,m.y*g.y,m.z+g.z));else m=normalize(mix(m,g,sl));
 vec3 V=normalize(uCam-vW);float d=max(dot(m,uL),0.),sp=pow(max(dot(m,normalize(uL+V)),0.),max(1.,n.w*100.))*n.z*d;
 vec3 l=b*(mix(uGnd,uSky,m.y*.5+.5)*.8+d*uLC)+sp*uLC+em*(1.-sl);if(uPn>0){vec3 ps;l+=b*ptL(vW,m,V,14.,ps);l+=ps*n.z;}
 float f=1.-exp(-pow(uFD*dist,2.));o=vec4(mix(l,uFog,clamp(f,0.,1.)),1.);}`;
 const p=GL.p=gl.createProgram(),f=GL.f=gl.createShader(gl.FRAGMENT_SHADER);gl.shaderSource(f,FS);gl.compileShader(f);gl.attachShader(p,vs);gl.attachShader(p,f);gl.linkProgram(p)}
// are the pictures complete? They are drawn again on a new map
function glReady(){if(!GL_ON||!GL.p||GSTYLE<.5||GRD.solo||VIS.wire||!GC.T||!GC.T.every(t=>t.full))return false;
 if(!GL.ok){if(!gl.getProgramParameter(GL.p,gl.LINK_STATUS)){console.warn('lean ground off:',gl.getShaderInfoLog(GL.f)||gl.getProgramInfoLog(GL.p));GL.p=null;return false}
  GL.ok=true;gl.useProgram(GL.p);for(const u of['uVP','uL','uLC','uCam','uFog','uSky','uGnd','uFD','uPit','uPn','uPp','uPc'])GL.u[u]=gl.getUniformLocation(GL.p,u);
  [['uS',0],['uA0',8],['uA1',9],['uA2',10],['uB0',5],['uB1',11],['uB2',12],['uC0',7]].forEach(([n,i])=>gl.uniform1i(gl.getUniformLocation(GL.p,n),i))}return true}
function glBegin(G,L,SKY,SG,fog,fd,k){const u=GL.u,T=GC.T;gl.useProgram(GL.p);LV=0;dlSet(u);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform3f(u.uL,L[0],Math.max(.05,L[1]),L[2]);gl.uniform3fv(u.uLC,SKY.LC.map(x=>x*(1-k*.3)));gl.uniform3fv(u.uCam,eye());gl.uniform3fv(u.uFog,fog);gl.uniform3fv(u.uSky,SG[0]);gl.uniform3fv(u.uGnd,SG[1]);gl.uniform1f(u.uFD,fd);
 for(const[i,t]of[[8,T[0].t[0]],[9,T[0].t[1]],[10,T[0].t[2]],[5,T[1].t[0]],[11,T[1].t[1]],[12,T[1].t[2]],[7,T[2].t[0]]]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex)}
// new squares are drawn after the picture is finished: switching away in the middle of it makes a phone save and load the whole screen
function glTick(){gl.useProgram(progG);[MG.c,MG.n].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE10+i);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t)});gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,MG.sp);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);rgSet(UG);gl.bindBuffer(gl.ARRAY_BUFFER,IB);gl.bufferData(gl.ARRAY_BUFFER,BT.ground.arr.subarray(0,20),gl.DYNAMIC_DRAW);gcTick()}
