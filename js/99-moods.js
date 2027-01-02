// ---------- what an enemy is doing, seen on its body ----------
// [gospel] (user, Jan 1): "clear visuals to player on special abilities. (Combat visor can show stats) must follow style guide for Tide"; then, on the first pictures: "snapping drips like LM picks" for healing,
// "no visual needed, running away is enough" for retreating, "add thin faint connective static" for packs, rings "for energy armor", "ballistic armor is inert built-in plates" (those: 88-grow.js, and vPl in the shader). Dodging leaves the liquid behind in strands.
// The shader of 34-enemies.js reads FOE.e (iE there): x healing 0..1 or below 0 the rings on energy armour, zw the trail of a dodge. FOE.g: brightness of the nerves.
// Healing is read off its health going up, so a guest in co-op sees it too.
const MO={far:60,trail:.9,sec:5.5,link:8,arcs:0,at:-1,B:[],ok:false};
// ---- healing [gospel, Jan 1]: "many fine threads, drips go up from the body on self-healing", slow, and "smoothly emerge from the skin of the creature like a blob mesh" ----
// One thread is one mesh, shaped in the vertex shader at every moment, so it has no frames: a foot that swells out of the skin and is tangent to it, and a chain of beads on it. While they hang
// together necks join them; then the necks close one by one, the foot sinks back into the skin and the beads round off and go on, upwards until they are gone, or over into the body being mended.
// Its foot stands on a corner of the body's own skin (FOE.K[k].skin), moved by the same bones. It is lit by the enemies' own shader, so skin and thread are one metal.
const MO_SEG=9,MO_RI=18,MO_SI=12;
function moInit(){const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 aV;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;layout(location=3)in vec4 iC;layout(location=4)in vec4 iD; // foot + how far along 0..1, its normal + size, end + length, the end's normal + healing (below 0: rises free)
uniform mat4 uVP;out vec3 vN,vW,vP;out vec2 vH;out float vM,vE,vS,vPl,vG;flat out vec2 vI,vD;
float u,z,L,N,rs,hd;bool fre;float S0;float ss(float a,float b,float x){return smoothstep(a,b,x);}
float h1(float x){return fract(sin(x*91.7+rs*37.3)*437.5);}
float grow(){return fre?pow(ss(.06,.56,u),1.25):ss(.07,.43,u);}
float thr(){return z*.0185*S0*ss(.03,.16,u)*(1.-.30*grow());} // a free thread: even and thin as honey, until it gives
float bul(){return ss(.47,.60,u);}float ts(float j){return .52+.17*h1(j+2.);}
float snap(float j){return j>N-.5&&fre?1.:fre?ss(0.,.045,u-ts(j)):ss(0.,.085,u-.45-.075*h1(j+2.));} // the neck below bead j, 0 whole .. 1 gone
float foot(){return z*(.046*ss(0.,.12,u)+.050*ss(.10,.3,u)*(1.-snap(0.)))*(1.-ss(.58,.86,u));}
float span(){return L*(fre?.62:1.)*grow();}
float R_(float j){if(fre){float T=thr(),tip=j>N-1.5?1.:0.;return mix(mix(T,z*.040*S0*ss(.05,.25,u),tip),z*.040*S0*(tip>0.?1.12:.42+.62*h1(j)),bul());}return z*.033*ss(.05,.24,u)*(.82+.36*h1(j));}
float E_(float j){float hf=foot(),l=max(span()-hf,0.)/(2.*N);return hf+2.*l*(j+(fre&&j>.5&&j<N-.5?.75*(h1(j+30.)-.5):0.));} // where part j begins
float C_(float j){float q=max(0.,u-.45)/.55,c=.5*(E_(j)+E_(j+1.));if(!fre)return c+L*1.25*pow(q,1.5);
 if(j<.5&&h1(40.)>.45)return mix(c,0.,ss(ts(1.),ts(1.)+.16,u)); // the lowest often falls back into the skin
 return c+L*.72*pow(max(0.,u-ts(j))/.5,1.45)*(.8+.5*h1(j+5.));}
float nk_(){return fre?thr()*(1.-.72*bul()):0.;}
// (along, out) at s in 0..1 on part j: 0 the foot, 1..N the beads, N+1 the swelling where it arrives
vec2 prof(float j,float s){float nk=mix(.86,.40,ss(.22,.42,u));if(j<.5||j>N+.5){bool e=j>.5;float F=z*(e?.125:.14),hf=e?z*.085*ss(.36,.47,u)*(1.-ss(.74,1.,u)):foot(),k=e?ss(.47,.56,u):max(1.-ss(.09,.22,u),snap(0.)),n=(fre?nk_():R_(0.)*nk)*(1.-k);if(e&&fre)return vec2(0.);
  F*=ss(0.,.10,e?u-.34:u);vec2 a=vec2(hf*s*s,n+(F-n)*(1.-s)*(1.-s)),b=vec2(hf*(.5-.5*cos(3.14159*s)),F*(1.-s));vec2 p=mix(a,b,k);return e?vec2(L-p.x,p.y):p;}
 j-=1.;if(j>N-.5)return vec2(0.);float l=.5*(E_(j+1.)-E_(j)),R=R_(j),c=C_(j),k=s<.5?snap(j):snap(j+1.);if(!fre&&j>N-1.5&&s>=.5)k=max(1.-ss(.36,.43,u),snap(j+1.));
 float gone=fre?1.-ss(.76,.99,u+.10*(h1(j+9.)-.5)):1.-ss(L-z*.02,L+z*.05,c);float n=min(R,fre?nk_():R*nk)*(1.-k),q=3.14159*s,sn=sin(q);float w=fre?.38*sin((u-ts(j))*85.)*exp(-max(0.,u-ts(j))*26.)*k:0.,lr=mix(l,R*gone*(1.+w),k);R*=1.-.45*w;
 return vec2(c+lr*mix(2.*s-1.,-cos(q),k),mix(n+(R-n)*pow(sn*sn,fre?clamp(.62*l/max(R,1e-4),1.,5.):1.),R*sn,k)*gone);}
vec3 P0,P1,P2,P3;vec3 bz(float t){float q=1.-t;return P0*q*q*q+3.*P1*q*q*t+3.*P2*q*t*t+P3*t*t*t;}vec3 bt(float t){float q=1.-t;return normalize((P1-P0)*q*q+2.*(P2-P1)*q*t+(P3-P2)*t*t);}
void main(){u=fract(iA.w);rs=floor(iA.w)/64.;z=iB.w;L=iC.w;hd=abs(iD.w);fre=iD.w<0.;S0=fre?.62+.85*h1(21.)*h1(22.)+.25*h1(23.):1.;N=fre?floor(2.+4.99*h1(11.)):7.;vec3 A=iA.xyz,nA=iB.xyz,E=iC.xyz,nE=iD.xyz;P0=A;P3=E;float d=distance(A,E);P1=A+nA*d*.34;P2=fre?mix(A,E,.66):E+nE*d*.34;
 float j=aV.x,s=aV.y,e=.012;vec2 p=prof(j,s),a=prof(j,max(0.,s-e)),b=prof(j,min(1.,s+e));float t=clamp(p.x/L,0.,1.);vec3 T=bt(t),X=bz(t)+T*(p.x-t*L);
 X+=(vec3(sin(t*7.+rs*20.+u*5.),0.,cos(t*6.+rs*9.+u*4.)))*(fre?.02+.05*h1(33.):.022)*z*ss(.08,.4,t)*(fre?1.:ss(1.,.7,t));
 vec3 U=normalize(cross(T,abs(T.y)>.8?vec3(1.,.1,0.):vec3(0.,1.,.1))),V=cross(T,U),O=U*cos(aV.z)+V*sin(aV.z);vec2 D=b-a;
 float ft=j<.5?1.:j>N+.5?-1.:0.,cv=.5/(.30*z);vec3 n=O*D.x*(j>N+.5?-1.:1.)-T*D.y*(j>N+.5?-1.:1.);if(ft!=0.)n=-n*sign(D.x*(j>N+.5?-1.:1.)+1e-9)*-1.;if(ft!=0.){n=normalize(n+T*ft*1e-5);if(dot(n,T)*ft<0.)n-=2.*dot(n,T)*T;n=normalize(n+O*p.y*2.*cv*(1.-s));X-=T*ft*(p.y*p.y*cv+.006*z);} // the foot follows the round of the body
 float ln=length(n);vN=ln>1e-9?n/ln:(s<.5?-T:T);vW=X+O*p.y;vP=vW-A;vH=vec2(0.);vM=0.;vE=0.;vG=0.;vS=9.;vPl=0.;vI=vec2(0.,1.);vD=vec2(hd,0.);gl_Position=uVP*vec4(vW,1.);}`;
 const sh=(t,src)=>{const x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x},p=MO.p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FOE.FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 MO.u={};for(const n in FOE.u)MO.u[n]=gl.getUniformLocation(p,n);const v=[],x=[];for(let j=0;j<MO_SEG;j++){const b=v.length/3;for(let r=0;r<=MO_RI;r++)for(let i=0;i<=MO_SI;i++)v.push(j,r/MO_RI,i/MO_SI*Math.PI*2);for(let r=0;r<MO_RI;r++)for(let i=0;i<MO_SI;i++){const a=b+r*(MO_SI+1)+i,c=a+MO_SI+1;x.push(a,a+1,c,a+1,c+1,c)}}
 MO.vao=gl.createVertexArray();gl.bindVertexArray(MO.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(x),gl.STATIC_DRAW);MO.n=x.length;
 MO.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,MO.ib);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(i+1,1)}gl.bindVertexArray(null);MO.ok=true}
if(gl&&FOE.ok)try{moInit()}catch(e){console.warn('healing threads off:',e.message)}
function moDraw(SKY,fog,fd){const a=MO.B;if(!MO.ok||!a.length)return;const u=MO.u,L=SKY.L;gl.useProgram(MO.p);dlSet(u);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform3fv(u.uCam,eye());gl.uniform3f(u.uL,L[0],Math.max(.05,L[1]),L[2]);gl.uniform3fv(u.uLC,SKY.LC);gl.uniform3fv(u.uHor,SKY.hor);gl.uniform3fv(u.uZen,SKY.zen);gl.uniform3fv(u.uFog,fog);gl.uniform3f(u.uGl,1,.27,.92);gl.uniform1f(u.uFD,fd);gl.uniform1f(u.uDay,SKY.day);gl.uniform1f(u.uT,time%628.3185);gl.uniform1f(u.uLandOK,landOK);gl.uniform1i(u.uLand,3);gl.uniform1f(u.uNv,0);
 gl.bindVertexArray(MO.vao);gl.bindBuffer(gl.ARRAY_BUFFER,MO.ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);gl.drawElementsInstanced(gl.TRIANGLES,MO.n,gl.UNSIGNED_SHORT,0,a.length/16);FOE.stats.calls++;FOE.stats.tris+=MO.n/3*a.length/16;a.length=0;gl.bindVertexArray(null);gl.useProgram(prog)}
{const _d=drawFoes;drawFoes=function(SKY,fog,fd){_d.apply(this,arguments);moDraw(SKY,fog,fd)}}
// where corner i of a living body's skin is now, in world metres, and which way it faces. I = the 16 numbers foeAdd queued for it
function moSkin(k,I,i){const K=FOE.K[k],h=K.h,q=K.skin[i%K.skin.length],B=h.B,ft=((I[4]%1+1)%1)*h.F,f0=Math.floor(ft)%h.F,w1=ft-Math.floor(ft),p=[0,0,0],n=[0,0,0];
 for(const[f,wf]of[[f0,1-w1],[(f0+1)%h.F,w1]])for(let b=0;b<4;b++){const w=q[10+b]*wf;if(!w)continue;const o=(f*h.nb+q[6+b])*12;for(let r=0;r<3;r++){const m=o+r*4,x=efHalf(B[m]),y=efHalf(B[m+1]),z=efHalf(B[m+2]);p[r]+=w*(x*q[0]+y*q[1]+z*q[2]+efHalf(B[m+3]));n[r]+=w*(x*q[3]+y*q[4]+z*q[5])}}
 const nl=Math.hypot(...n)||1,ge=FOE_SET[k].gene||[0,0];if(ge[0])p[1]+=I[10]*.45*Math.max(0,Math.min(ge[0],p[1]));for(let r=0;r<3;r++)p[r]+=n[r]/nl*I[11]*ge[1];
 const R=v=>{let[x,y,z]=v,c=Math.cos(I[6]),s=Math.sin(I[6]);[y,z]=[c*y-s*z,s*y+c*z];c=Math.cos(I[5]);s=Math.sin(I[5]);[x,y]=[c*x-s*y,s*x+c*y];c=Math.cos(I[3]);s=Math.sin(I[3]);return[c*x-s*z,y,s*x+c*z]},a=R(p),g=gY(I[0],I[2]);return{p:[a[0]+I[0],a[1]+I[1]+g,a[2]+I[2]],n:R(n).map(v=>v/nl)}}
// the 16 numbers of the enemy that was just queued; none if it is out of sight or still a drop
function moLast(e){for(let L=0;L<4;L++){const a=FOE.list[e.t+L];if(a&&a.length&&a[a.length-16]===e.vx&&a[a.length-14]===e.vz)return a.slice(-16)}return null}
function moHeal(e,T,D){const K=FOE.K[e.t];if(!MO.ok||D>40||!K||!K.skin||!K.skin.length)return;const I=e._mI;if(!I)return;const z=EN[e.t].z||1,q=e._mf&&!e._mf.dead&&e._mf._mI?e._mf:null,H=e._mk,t=T/MO.sec+(e.ph||0),pk=(i,c)=>Math.floor(Math.abs(Math.sin(i*12.9898+c*78.233+(e.ph||0)*9.1)*43758.5453)%1*997);
 if(q){for(let i=0;i<4;i++){const v=t+i/4,c=Math.floor(v),Q=FOE.K[q.t];if(!Q||!Q.skin||!Q.skin.length)return;let a,b,bd=1e9;for(let k=0;k<6;k++){const s=moSkin(q.t,q._mI,pk(i*7+k,c)),d=Math.hypot(s.p[0]-I[0],s.p[2]-I[2]);if(d<bd){bd=d;a=s}}bd=1e9;for(let k=0;k<6;k++){const s=moSkin(e.t,I,pk(i*7+k,c+40)),d=Math.hypot(s.p[0]-a.p[0],s.p[2]-a.p[2]);if(d<bd){bd=d;b=s}}
   const d=Math.hypot(...a.p.map((v,r)=>v-b.p[r]));MO.B.push(...a.p,v-c+(pk(i+50,c)%64),...a.n,z*Math.min(1,H*1.5),...b.p,d*1.12,...b.n,Math.max(.01,H))}return}
 // itself: no two alike. Each place has its own pace and rests in between; where, how tall, how thick, how many beads and which way it leans are drawn anew every time
 const R=(i,c,k)=>{const x=Math.sin(i*41.3+c*17.9+k*7.7+(e.ph||0)*5.3)*9631.7;return x-Math.floor(x)};
 for(let i=0;i<11;i++){const v=T/(MO.sec*(.72+.13*((i*5)%11)*.85))+(e.ph||0)*3+i*.618,c=Math.floor(v),u=(v-c)*(1.05+.5*R(i,c,0));if(u>=1)continue;const s=moSkin(e.t,I,pk(i,c)),q=R(i,c,1),h=(.55+1.05*q*q+.3*R(i,c,2))*z,a=R(i,c,3)*6.283,l=(.05+.28*R(i,c,4))*h,o=.14*z;
  MO.B.push(...s.p,u+(pk(i+50,c)%64),...s.n,z*Math.min(1,H*1.5),s.p[0]+s.n[0]*o+Math.cos(a)*l,s.p[1]+h,s.p[2]+s.n[2]*o+Math.sin(a)*l,h*1.04,0,1,0,-Math.max(.01,H))}}
// who mends it: a strong healer near enough, unless it heals by itself
function moFrom(e){const s=EN[e.t];if(s.heal>0)return null;const R=esR('healing others reach')/S*1.2;let b=null,bd=R;for(const o of enemies){if(o===e||o.dead||!(EN[o.t].heal*100>=esR('healing others from')))continue;const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<bd){bd=d;b=o}}return b}
// ---- a pack: thin, faint static from each to the nearest mate that it isn't linked with already ----
function moPack(e,T,D){if(D>45||!ZH.tex.arc0||T===e._ps)return;if(MO.at!==T){MO.at=T;MO.arcs=0}if(T<(e._pn||0)&&e._pn-T<1)return;e._ps=T;e._pn=T+.05+Math.random()*.09;if(!(T<e._pf&&e._pf-T<2)){e._pf=T+.5+Math.random()*.3;let b=null,bd=MO.link/S;for(const o of enemies){if(o===e||o.dead||!(EN[o.t].pack>0)||o.fam!==e.fam||o._pm===e&&!o.dead||o.vx===undefined)continue;const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<bd){bd=d;b=o}}e._pm=b}
 const o=e._pm;if(!o||o.dead||MO.arcs++>12)return;const p=q=>[q.vx,(EN[q.t].fly?EH.fly:(q.up||0)+.7*(EN[q.t].z||1))+(PL.on?0:0),q.vz],a=p(e),b=p(o),m=a.map((v,i)=>(v+b[i])/2+(i===1?.15:0)+zhV(.35));
 for(const[u,v]of[[a,m],[m,b]]){zhSp('arc'+(zhR()*4|0),'ab',u,[0,0,0],.17*(zhR()<.5?-1:1),[1,.5,.95],.30,.09+zhR()*.05,true);ZH.sp[ZH.sp.length-1].b=v}}
// ---- energy armour: rings where lightning or the Zapper came in ----
{const _h=hurt;hurt=function(t,d,k){if(k==='arc'&&t&&!t.nest&&EN[t.t]&&EN[t.t].arc<.95)t._ma=1;return _h.apply(this,arguments)}}
{const _e=enemy3;enemy3=function(e,T){const s=EN[e.t],E=FOE.e;if(!FOE.ok||!s||e.dead)return _e.apply(this,arguments);const D=Math.hypot(e.x*S-P.x,e.y*S-P.z);if(D>MO.far)return _e.apply(this,arguments);
 const dt=Math.max(0,Math.min(.1,T-(e._mT??T)));e._mT=T;const ease=(a,b,r)=>a+(b-a)*(1-Math.exp(-dt*r));
 if(e.hp>(e._mh??e.hp)+1e-6){if(!(T-e._mt<1))e._mf=moFrom(e);e._mt=T}else if(e.hp<e._mh-1e-6)e._mt=-9;e._mh=e.hp;
 e._mk=ease(e._mk||0,T-e._mt<.8?1:0,5);e._ma=Math.max(0,(e._ma||0)-dt*2.2);
 // the trail grows while it darts and catches up after
 const q=e.dg>0?1:0,l=MO.trail*(s.z||1);e._mx=ease(e._mx||0,q*(e.dgx||0)*l,q?16:9);e._mz=ease(e._mz||0,q*(e.dgy||0)*l,q?16:9);
 E[0]=e._ma>.02?-e._ma*Math.min(1,1.6*(1-s.arc)):e._mk>.02?e._mk:0;E[2]=Math.abs(e._mx)>.01?e._mx:0;E[3]=Math.abs(e._mz)>.01?e._mz:0;FOE.g=1+.6*q;
 try{return _e.apply(this,arguments)}finally{E[0]=E[2]=E[3]=0;FOE.g=1;if(e.vx!==undefined){if(e._mk>.05||s.heal>0)e._mI=moLast(e);if(e._mk>.05)moHeal(e,T,D);if(s.pack>0&&e.bk!==1)moPack(e,T,D)}}}}
// the threads take the place of the magenta sparks of 99-heal.js
{const _b=burst;burst=function(x,y,h,n,k){if(k==='mend'&&MO.ok)return;return _b.apply(this,arguments)}}
