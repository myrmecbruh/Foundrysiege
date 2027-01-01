// ---------- the Hammer's landing gear [gospel: "redesigned thicker Hammer skids with hydraulic landing and retracting landing gear"; the look with four shoes that fold into the belly picked Jan 1] ----------
// Parts in js/99-hammer-data.js after the thruster boxes (models/hq/options/gear.py, legParts and doorPart): d to g the doors (front outer, front inner, rear outer, rear inner), h leg, i rod (1 m, stretched), j shoe, k pair of rams, l their rods (1 m), m scissor link (1 m).
// A pose's q.g says how far it is out: 0 = folded away behind shut doors, 1 = down. Down, the shoes hang HAM_DROOP below the Anvil's floor and the rods give way as they meet the ground, so the Hammer sinks softly onto its legs.
// HAM_CORN, as in gear.py: middle of the well along and across the ship, which way the corner faces, height of the leg's pivot. HAM_HINGE: both ends of each door's hinge (printed by game.py)
const HAM_DROOP=.45,HAM_CORN=[[8.6,3.75,1,2.75],[-9,3.3,-1,4]],HAM_HINGE=[[[6.468,4.72,1.279],[10.748,4.738,2.077]],[[6.467,2.807,.77],[10.739,2.811,.987]],[[-11.163,4.284,3.819],[-6.876,4.268,1.632]],[[-11.159,2.359,2.663],[-6.875,2.355,1.188]]].map(([a,b])=>{const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d);return[a,d.map(v=>v/l)]});
const HAM_GEAR=['d','e','f','g','h','i','j','k','l','m'].map(c=>'hammer'+c);
// where a leg is: g = how far out, D0 = its length when it hangs free, sink = how much of that the ground takes. [swing, length]
function hamLeg(g,tz,sink){const l=plS(.3,1,g),a=1.4-1.33*l,D=1.55+((tz-.62+HAM_DROOP)/Math.cos(.07)-1.55)*l;return[a,Math.max(1.5,D-sink/Math.max(.5,Math.cos(a)))]}
function hamGear(q,M,glow,hit){const g=Math.max(0,Math.min(1,q.g||0)),[F,R,U]=M,d=plS(0,.4,g);
 for(const s of[1,-1]){const w=v=>F.map((f,i)=>f*v[0]+R[i]*s*v[1]+U[i]*v[2]),put=(k,X,Y,Z,o)=>txPut('hammer'+k,[...w(X).map(v=>v*5),...w(Y).map(v=>v*5),...w(Z).map(v=>v*5),...w(o).map((v,i)=>v+q.p[i])],1,glow,0,hit);
  for(let i=0;i<4;i++){const[P,a]=HAM_HINGE[i],t=(i%2?-2.6:2.9)*d,c=Math.cos(t),n=Math.sin(t),k=1-c,[x,y,z]=a,X=[c+x*x*k,y*x*k+z*n,z*x*k-y*n],Y=[x*y*k-z*n,c+y*y*k,z*y*k+x*n],Z=[x*z*k+y*n,y*z*k-x*n,c+z*z*k];put('defg'[i],X,Y,Z,P.map((v,j)=>v-X[j]*P[0]-Y[j]*P[1]-Z[j]*P[2]))}
  if(g<=.01)continue;
  for(const[x,y,e,tz]of HAM_CORN){const T=[x+e*.9,y,tz];let[a,D]=hamLeg(g,tz,0);
   const foot=D=>[T[0]-e*Math.sin(a)*D,y,tz-Math.cos(a)*D];
   if(g>.5){const f=foot(D),W=w([f[0],f[1],f[2]-.62]).map((v,i)=>v+q.p[i]),low=gY(W[0],W[2])-W[1];if(low>0)D=hamLeg(g,tz,low)[1]}
   // from o towards b: a part that hangs down in its own space, drawn l long
   const hang=(k,o,b,l)=>{let dx=b[0]-o[0],dz=b[2]-o[2];const n=Math.hypot(dx,dz)||1;dx/=n;dz/=n;put(k,[-dz,0,dx],[0,1,0],[-dx*(l||1),0,-dz*(l||1)],o);return n},on=(o,b,t)=>o.map((v,i)=>v+(b[i]-v)*t);
   const f=foot(D),at=m=>on(T,f,m/D);hang('h',T,f);hang('i',at(1),f,D-1);put('j',[1,0,0],[0,1,0],[0,0,1],f);
   const B=[T[0]-e*1.95,y,tz+.15],m=at(.92),b=Math.hypot(m[0]-B[0],m[2]-B[2]);hang('k',B,m);if(b>.9)hang('l',on(B,m,.8/b),m,b-.8);
   // the scissor link, on the side that faces the end of the ship
   const A=at(1.2),E=at(D-.22),h=(D-1.42)/2;if(h>.02){const L=D>2.6?1.02:.62,o=Math.sqrt(Math.max(.01,L*L-h*h)),p=on(A,E,.5),c=[Math.cos(a)*e,-Math.sin(a)],k=.4;const A_=[A[0]+c[0]*k,y,A[2]+c[1]*k],E_=[E[0]+c[0]*k,y,E[2]+c[1]*k],m_=[p[0]+c[0]*(k+o*.6),y,p[2]+c[1]*(k+o*.6)],l=Math.hypot(m_[0]-A_[0],m_[2]-A_[2]);hang('m',A_,m_,l);hang('m',E_,m_,l)}}}}
