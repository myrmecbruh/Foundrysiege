// ---------- how drones ride: the body on its springs ----------
// [gospel] (user, Dec 28): "we need to add lots of bumping, swaying, acceleration & deceleration 'squat', and other secondary motion to give them character". Every number is [slop].
// Not a physics engine: six springs a drone (heave, pitch, roll, and two for what hangs in the claws), only for the ones near enough to see it. Looks only: nothing here moves the drone, is saved or goes over the net.
// The wheels stay where the ground is (A), the body, arms, load and modules move on them (what cwRide returns).
// A NEW KIND needs a line here: f how fast it rocks (times a second: heavy = slow), z how soon it settles (0 never, 1 at once), pu nose up when it pulls away, pd nose down when it brakes, r lean in turns (radians), b how rough it rides, c height of its middle, w half its track, l half its wheelbase
const RIDE={rover:{f:2.1,z:.24,pu:.1,pd:.13,r:.09,b:1,c:.3,w:.48,l:.47},
 imp:{f:2.7,z:.17,pu:.05,pd:.34,r:.13,b:1.25,c:.23,w:.22,l:.2}, // on two wheels: its tail comes up when it brakes
 salam:{f:1.9,z:.2,pu:.13,pd:.11,r:.14,b:1.1,c:.28,w:.3,l:.5},
 journ:{f:1.7,z:.27,pu:.06,pd:.08,r:.05,b:.65,c:.2,w:.28,l:.32},
 pig:{f:1.15,z:.3,pu:.06,pd:.075,r:.035,b:.6,c:.25,w:.36,l:.35},
 porter:{f:2,z:.22,pu:.1,pd:.11,r:.1,b:1,c:.35,w:.34,l:.42},
 ram:{f:1.05,z:.32,pu:.045,pd:.06,r:.03,b:.5,c:.4,w:.36,l:.55},
 mule:{f:2.3,z:.2,pu:.06,pd:.08,r:.1,b:.9,c:.35,w:.28,l:.3}, // each of its carts
 golem:{f:1.5,z:.34,pu:.07,pd:.09,r:.06,b:.35,c:.6,w:.6,l:.6}, // its legs take up the ground
 pilot:{f:1.6,z:.16,pu:.11,pd:.11,r:.11,b:1.2,c:.4,w:.38,l:.54}, // soft balloon wheels
 overseer:{f:1.7,z:.24,pu:.09,pd:.11,r:.09,b:.7,c:.55,w:.48,l:.6},
 tinker:{f:2.2,z:.18,pu:.1,pd:.12,r:.1,b:.45,c:.35,w:.45,l:.45}};
const RD_FAR=36,rdTanh=Math.tanh,rdSwell=(x,z)=>Math.sin(x*2.3+1.7*Math.sin(z*.9))*Math.sin(z*2.1+1.3*Math.sin(x*1.1)),rdHash=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
cwRide=function(d,A,D){const R=RIDE[d.k];if(!R)return A;if(D>RD_FAR){d._q=null;return A}const now=performance.now()/1000;let q=d._q;
 if(!q||now-q.t>.4||Math.hypot(d.x-q.x,d.z-q.z)>4)q=d._q={t:now,x:d.x,z:d.z,h:d.h,v:0,a:0,g:0,n:0,mg:d.mg||0,y:0,vy:0,p:0,vp:0,r:0,vr:0,sw:[0,0],ws:[0,0],Y:A[10],P:A[4],O:A[1],dY:0,dP:0,dO:0};
 const dt=now-q.t;if(!paused&&dt>.001){q.t=now;const c=Math.cos(d.h),s=Math.sin(d.h),k=Math.min(1,dt*14);
  // what it does: speed, push, turn, from where it is drawn, so it is the same for a guest
  const v=((d.x-q.x)*c+(d.z-q.z)*s)/dt,v0=q.v;q.v+=(v-q.v)*k;q.a+=((q.v-v0)/dt-q.a)*k;const w=Math.atan2(Math.sin(d.h-q.h),Math.cos(d.h-q.h))/dt;q.g+=(w*q.v-q.g)*k;q.x=d.x;q.z=d.z;q.h=d.h;
  const go=Math.min(1,Math.abs(q.v)/5),am=(d.l?.15:1)*R.b*go*.022,S4=(a,b)=>rdSwell(d.x+c*b*R.l-s*a*R.w,d.z+s*b*R.l+c*a*R.w)*am,g=[S4(1,1),S4(-1,1),S4(1,-1),S4(-1,-1)],on=d.e>0;
  let tp=q.a>0?rdTanh(q.a/7)*R.pu:rdTanh(q.a/11)*R.pd,tr=-rdTanh(q.g/14)*R.r,ty=(g[0]+g[1]+g[2]+g[3])/4-Math.abs(rdTanh(q.a/9))*.014;tp+=(g[0]+g[1]-g[2]-g[3])/4/R.l;tr-=(g[0]-g[1]+g[2]-g[3])/4/R.w;if(!on){ty-=.03;tp-=.05}
  // the ground under it rises or falls away: the body comes after. Kerbs of belts and ramps hit hard
  const lim=(v,m)=>Math.max(-m,Math.min(m,v)),nY=(A[10]-q.Y)/dt,nP=(A[4]-q.P)/dt,nO=(A[1]-q.O)/dt;q.vy-=lim(nY-q.dY,.5)*.6;q.vp-=lim(nP-q.dP,1.2)*.5;q.vr+=lim(nO-q.dO,1.2)*.5;q.Y=A[10];q.P=A[4];q.O=A[1];q.dY=nY;q.dP=nP;q.dO=nO;
  // a stone now and then
  if(!d.l&&go>.3){const i=Math.floor(d.x/1.3),j=Math.floor(d.z/1.3),e=i*8191+j;if(e!==q.e){q.e=e;const u=rdHash(i,j);if(u>.8){const f=R.b*go*(.5+u-.8);q.vy+=.42*f;q.vp+=(rdHash(j,i)-.4)*1.5*f;q.vr+=(rdHash(i+9,j)-.5)*2.2*f}}}
  // it takes something up, puts it down, or fires
  const n=d.ld?d.ld.n:0;if(n!==q.n){q.vy-=.16*Math.sign(n-q.n);q.vp-=.45*Math.sign(n-q.n);q.n=n}const mg=d.mg||0;if(mg<q.mg){q.vp+=.5;q.vy-=.1}q.mg=mg;if(d.hit>0&&!q.hit){q.vr+=(Math.random()-.5)*3;q.vp+=(Math.random()-.5)*2}q.hit=d.hit>0;
  const W=6.2832*R.f/(1+.06*n),W2=W*W,Z=2*R.z*W,L=6.2832*1.5,N=Math.min(8,Math.ceil(dt*120)),h=Math.min(dt,.066)/N,sx=-rdTanh(q.a/9)*.45,sy=rdTanh(q.g/12)*.4;
  for(let i=0;i<N;i++){q.vy+=((ty-q.y)*W2-q.vy*Z)*h;q.y+=q.vy*h;q.vp+=((tp-q.p)*W2-q.vp*Z)*h;q.p+=q.vp*h;q.vr+=((tr-q.r)*W2-q.vr*Z)*h;q.r+=q.vr*h;
   for(let j=0;j<2;j++){q.ws[j]+=(((j?sy:sx)-q.sw[j])*L*L-q.ws[j]*2*.13*L)*h;q.sw[j]+=q.ws[j]*h}}
  // the springs have an end
  if(q.y<-.05){q.y=-.05;q.vy*=-.3}if(q.y>.075){q.y=.075;q.vy=Math.min(0,q.vy)}const e=(o,u,a,b)=>{if(q[o]<a){q[o]=a;q[u]*=-.25}if(q[o]>b){q[o]=b;q[u]*=-.25}};e('p','vp',-R.pd*1.35,R.pu*1.35);e('r','vr',-R.r*1.4-.02,R.r*1.4+.02);for(let j=0;j<2;j++)q.sw[j]=lim(q.sw[j],.6)}
 const m=[0,0,R.c],B=txSpin(txSpin(A,0,m,q.p),1,m,q.r);for(let i=0;i<3;i++)B[9+i]+=A[6+i]*q.y;return B};
// ---------- rolling out ----------
// whatever stops a drone or sends it elsewhere, it needs its way to brake: what the rest of the code takes off its speed at once, it loses over CW_DN metres
// _go: it was driven in this step. Nobody drives a drone that waits, so its speed is what is left over from rolling out: it has to run down here, or the wheels turn for ever
if(!CW_OFF){const _r=cwRoll;cwRoll=function(d,dt){d._go=1;return _r(d,dt)};
const _o=cwOne;cwOne=function(d,dt){const v0=d.v||0;d._go=0;_o(d,dt);if(d.rk===1||d.hp<=0)return;if(!d._go)d.v=0;if(v0<.4)return;const vm=cwT(d).v,v=v0-vm*vm/2/CW_DN*dt*1.05;if(!((d.v||0)<v))return;
 const c=Math.cos(d.h),s=Math.sin(d.h),e=(v-(d.v||0))*dt,x=d.x+c*e,z=d.z+s*e,i=Math.floor((x+c*.5)/S),j=Math.floor((z+s*.5)/S);if(!cwOn(d.l,i,j)||cwRamp(d.l,i,j)&&!cwRamp(d.l,...cwTile(d))){d.v=0;return}d.x=x;d.z=z;d.v=v}}
