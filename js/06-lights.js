// ---------- real light from flashes, beams and glowing enemies (v1.79) ----------
// A few point lights light the ground, plants, machines, enemies and rocks: every shader adds ptL() from DL_GLSL.
// dlFlash(p, r, c, k, t): a flash at p = [x, y, z] metres that reaches r metres, colour c (0..1), strength k, fading over t seconds.
// dlHold(p, r, c, k): a light for this frame only; call it every frame while something glows.
// Only the DL_N lights that matter most to the camera are used; the rest fade out by rank, so none pops on or off.
const DL_N=matchMedia('(pointer:coarse)').matches?5:10;
const DL_GLSL=`uniform int uPn;uniform vec4 uPp[${DL_N}];uniform vec3 uPc[${DL_N}];
vec3 ptL(vec3 w,vec3 n,vec3 V,float sh,out vec3 sp){vec3 s=vec3(0.);sp=vec3(0.);for(int i=0;i<uPn;i++){vec3 d=uPp[i].xyz-w;float q=dot(d,d),r=uPp[i].w,a=1.-q/(r*r);if(a<=0.)continue;a=a*a/(1.+q*7./(r*r));d*=inversesqrt(max(q,1e-4));
 float nl=dot(n,d);s+=uPc[i]*a*(max(nl,0.)*.88+.12);sp+=uPc[i]*a*pow(max(dot(n,normalize(d+V)),0.),sh)*step(0.,nl);}float m=max(s.r,max(s.g,s.b));return s/(1.+m*m*.12);}
`;
const DL={fl:[],now:[],n:0,p:new Float32Array(DL_N*4),c:new Float32Array(DL_N*3)};
function dlFlash(p,r,c,k,t){DL.fl.push({T:SPT,p:[p[0],p[1],p[2]],r,c,k,t,t0:t});if(DL.fl.length>80)DL.fl.shift()}
function dlHold(p,r,c,k){DL.now.push({T:SPT,p,r,c,k})}
// the magenta glow of each kind: height (m), reach (m), strength
const DL_FOE={crawl:[.75,6.5,2.1],fly:[-.3,9,2.6],brute:[1.7,11,2.9],nest:[3.2,20,3.8]},DL_MAG=[1,.2,.86];
// once a frame, before anything is drawn
function dlPick(T,rdt){const L=DL.now;DL.now=[];const dt=paused?0:Math.min(.1,rdt||0);for(const q of DL.fl){const a=q.t/q.t0;L.push({T:q.T,p:q.p,r:q.r,c:q.c,k:q.k*a*a});q.t-=dt}DL.fl=DL.fl.filter(q=>q.t>0);
 if(grid&&typeof FOE!=='undefined'&&FOE.ok){for(const e of enemies){if(e.dead)continue;const f=DL_FOE[e.t],x=(e.vx??e.x*S),z=(e.vz??e.y*S);L.push({p:[x,f[0]+(EN[e.t].fly?EH.fly:e.up||0),z],r:f[1],c:DL_MAG,k:f[2]*foeGlow(e.hp/e.mhp,T,e.ph)})}
  if(nests.length){const hot=hotNests();for(const n of nests){const f=DL_FOE.nest,b=fbOf(n);L.push({p:[n.cx*S,f[0]*b.z,n.cy*S],r:f[1]*b.z,c:DL_MAG,k:f[2]*b.g*(hot.has(n)?.75+.35*Math.sin(T*9):foeGlow(n.hp/n.mhp,T,n.x))})}}}
 const e=eye(),f=fwd();let A=[];for(const q of L){if(q.k<=.004)continue;if(!q.T&&PL.on)q.p=[q.p[0],q.p[1]+gY(q.p[0],q.p[2]),q.p[2]];const x=q.p[0]-e[0],y=q.p[1]-e[1],z=q.p[2]-e[2],d=x*x+y*y+z*z;if(d>16900||x*f[0]+y*f[1]+z*f[2]<-q.r)continue;q.s=q.k*q.r*q.r/(d+q.r*q.r*.25);A.push(q)}
 A.sort((a,b)=>b.s-a.s);const cut=A.length>DL_N?A[DL_N].s:0;A.length=Math.min(A.length,DL_N);
 A.forEach((q,i)=>{const w=cut?Math.min(1,(q.s-cut)/(cut*.35)):1,k=q.k*w*Math.min(1,(130-Math.sqrt((q.p[0]-e[0])**2+(q.p[2]-e[2])**2))/30);DL.p.set([...q.p,q.r],i*4);DL.c.set(q.c.map(v=>v*Math.max(0,k)),i*3)});DL.n=A.length}
// hand the chosen lights to the shader program in use; u = its uniform locations
function dlSet(u){plSet(u);gl.uniform1i(u.uPn,DL.n);if(DL.n){gl.uniform4fv(u.uPp,DL.p);gl.uniform3fv(u.uPc,DL.c)}}
