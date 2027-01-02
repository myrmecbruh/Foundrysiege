// ---------- the antenna on every drone's back ----------
// [gospel] (user, Jan 2): "let's put a flexible antenna on the back of each drone with a light at the tip indicating if its in-network (green) out of network (running on battery, yellow) or dead battery (red)".
// Places, length and how it sways are [slop]. Three pieces of the ladder set (ladder_game.py): antfoot, antw (a length of whip, 1 dm along +y), anttip (its lamp is coloured by the shader: 1 yellow, 2 green, 3 red).
// Looks only: nothing here is saved or goes over the net; a guest works the colour out from where the drone is and its charge.
// where its foot stands on the body, in metres: right, forward, up (RES ANT of whole=...). The Mule's is on its last cart. A NEW KIND needs a line here
const AN={L:.31,far:95,at:{rover:[.15,-.3,.875],pig:[-.19,-.415,.695],imp:[.095,-.19,.412],journ:[0,-.1,.421],salam:[.055,-.42,.384],porter:[.125,-.535,.475],ram:[.1,-.56,.567],mule:[0,-.23,.594],golem:[.16,-.5,.793],pilot:[0,-.32,.631],overseer:[.1,-.435,.848],tinker:[-.33,-.19,.72],moth:[.1,-.095,.735]}};
cwLamp=d=>!(d.e>0)?3:cwIn(d.x,d.z)?2:1;
// the tip is a weight on a spring, in the world: it stays behind when the drone pulls away, swings on when it stops, and the wind of the ride holds it back. q keeps it: x y z, its speed, B where the foot was
function anSway(d,B,T,V,dt){let q=d._an;if(!q||Math.hypot(B[0]-q.B[0],B[1]-q.B[1],B[2]-q.B[2])>3)q=d._an={p:T.slice(),v:[0,0,0],B};
 if(dt>0){const u=[0,1,2].map(i=>(B[i]-q.B[i])/dt),n=Math.ceil(dt/.012),h=dt/n;let a=0;for(let j=1;j<=n;j++){const s=(n-j)/n;for(let i=0;i<3;i++){const r=T[i]-(B[i]-q.B[i])*s;q.v[i]+=((r-q.p[i])*420-(q.v[i]-u[i])*4.2-u[i]*3.4*(i===1?0:1))*h;q.p[i]+=q.v[i]*h}}
  // the whip doesn't get longer, and bends over 60 degrees at most
  let w=v3a(q.p,B,-1),l=Math.hypot(...w)||1;const c=v3d(w,V)/l;if(c<.5){const y=v3a(w,V,-c*l),k=Math.hypot(...y)||1;w=v3a(v3m(V,.5),y,.866/k);l=1}for(let i=0;i<3;i++)q.p[i]=B[i]+w[i]/l*AN.L;q.B=B}
 return q.p}
// on a body whose frame is O. s: its light, D: how far away
function anPut(O,at,tip,s,g,hit,D){const p=(k,B,l)=>txPut(LGK[k],B,1,g,hit,l),b=[at[0],at[1],at[2]+.06],n=D>32?2:6;if(D<=32)p('antfoot',txAdd(O,at),0);
 const e=i=>{const t=i/n,a=(1-t)*(1-t),m=2*t*(1-t),z=t*t;return[a*b[0]+m*b[0]+z*tip[0],a*b[1]+m*b[1]+z*tip[1],a*b[2]+m*(b[2]+AN.L*.55)+z*tip[2]]};let l=b;for(let i=1;i<=n;i++){const q=e(i);p('antw',t3Span(O,l,q,.1,[1,0,0],1-.5*(i-.5)/n),0);if(i===n){const y=zhN(v3a(q,l,-1)),x=zhN(v3a([1,0,0],y,-y[0])),w=Math.max(1,D/16);p('anttip',t3F(O,q,v3m(x,w),v3m(v3x(y,x),w),v3m(y,w)),s)}l=q}}
anDraw=function(d,O,D,g,hit,k=d.k,s=cwLamp(d)){const at=AN.at[k];if(!at||D>AN.far||!txOK('ladder')||!LDM.antfoot)return;const now=performance.now()/1000,dt=paused?0:Math.min(.1,now-(d._at||now));d._at=now;
 const z=Math.hypot(O[6],O[7],O[8])||1,W=q=>[0,1,2].map(i=>O[9+i]+O[i]*q[0]+O[3+i]*q[1]+O[6+i]*q[2]),b=[at[0],at[1],at[2]+.06],r=[b[0],b[1]-.085,b[2]+.298];let tip=r;
 if(D<32){const w=v3a(anSway(d,W(b),W(r),[O[6]/z,O[7]/z,O[8]/z],dt),W([0,0,0]),-1);tip=[0,1,2].map(j=>(w[0]*O[j*3]+w[1]*O[j*3+1]+w[2]*O[j*3+2])/z/z)}
 anPut(O,at,tip,s,g,hit,D)};
// one that is still being built gets it last, its light off
{const _t=t2Part;t2Part=function(k,A,u){_t(k,A,u);const at=AN.at[k];if(!at||u<.9||!txOK('ladder')||!LDM.antfoot)return;const O=k==='mule'?txAdd(A,[0,-T3.mule.cart,0]):A;anPut(O,at,[at[0],at[1]-.085,at[2]+.358],0,.05,0,0)}}
