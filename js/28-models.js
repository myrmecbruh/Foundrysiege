// ---------- module models (v1.17) ----------
// Each model is authored once in the module's own slot space (x across, y along, z up; 1 = one slot, origin at the
// shape's min corner, as in MOD[k].v) and turned to match however the module was placed (one of 24 orientations).
// Ghost modules keep the plain see-through block; knocked-out modules draw dark and still.
const ROT24=(()=>{const mul=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j])),X=[[1,0,0],[0,0,-1],[0,1,0]],Y=[[0,0,1],[0,1,0],[-1,0,0]],Z=[[0,-1,0],[1,0,0],[0,0,1]];
 const out=[[[1,0,0],[0,1,0],[0,0,1]]],seen=new Set([JSON.stringify(out[0])]);for(let i=0;i<out.length;i++)for(const g of[X,Y,Z]){const m=mul(g,out[i]),k=JSON.stringify(m);if(!seen.has(k)){seen.add(k);out.push(m)}}return out.concat(out.map(m=>m.map(r=>[-r[0],r[1],r[2]])))})(); // 24 turns + their mirror images (frames lay presets out mirrored)
const rv=(R,v)=>[0,1,2].map(i=>R[i][0]*v[0]+R[i][1]*v[1]+R[i][2]*v[2]);
const bbC=vs=>[0,1,2].map(i=>(Math.min(...vs.map(v=>v[i]))+Math.max(...vs.map(v=>v[i]))+1)/2);
function modR(m){if(m._rk===m.vx)return m._R;m._rk=m.vx;m._R=null;m._K=null;m._F=null;const base=MOD[m.k].v;if(base.length!==m.vx.length)return null;
 const cb=bbC(base),cw=bbC(m.vx),set=new Set(m.vx.map(v=>v.join()));
 for(const R of ROT24){if(base.every(v=>{const p=rv(R,[v[0]+.5-cb[0],v[1]+.5-cb[1],v[2]+.5-cb[2]]);return set.has([p[0]+cw[0]-.5,p[1]+cw[1]-.5,p[2]+cw[2]-.5].map(Math.round).join())})){m._R={R,cb,cw};break}}return m._R}
const mulc=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
// local drawing kit. Slot axes: 0 = x, 1 = y (world z), 2 = z (up). World axes for put(): x, up, z.
function modKit(b,m,o){const{R,cb,cw}=o,ox=b.x*S,oz=b.y*S,W=p=>{const q=rv(R,[p[0]-cb[0],p[1]-cb[1],p[2]-cb[2]]);return[ox+q[0]+cw[0],q[2]+cw[2],oz+q[1]+cw[1]]};
 const ax=a=>{const v=[0,0,0];v[a]=1;const q=rv(R,v),i=q.findIndex(x=>x!==0);return{i,s:q[i]}},wsz=s=>{const q=rv(R,s).map(Math.abs);return[q[0],q[2],q[1]]};
 const WA=[0,2,1]; // slot axis -> world axis index (x, z, up) as used by put(): 0 = x, 1 = up, 2 = z
 const K={p:W,
  box(x,y,z,sx,sy,sz,col,e){const w=W([x,y,z]),s=wsz([sx,sy,sz]);put('boxc',w[0],w[1],w[2],0,0,0,s[0],s[1],s[2],col,e||0)},
  cyl(x,y,z,a,len,d,col,e){const w=W([x,y,z]),A=ax(a),wa=WA[A.i];if(wa===1)put('cyl',w[0],w[1]-len/2,w[2],0,0,0,d,len,d,col,e||0);else if(wa===0)put('cyl',w[0]-len/2,w[1],w[2],0,-PI/2,0,d,len,d,col,e||0);else put('cyl',w[0],w[1],w[2]-len/2,0,0,PI/2,d,len,d,col,e||0)},
  cone(x,y,z,a,sg,len,dx,dy,col,e){const w=W([x,y,z]),A=ax(a),wa=WA[A.i],s=A.s*sg;let rz=0,rx=0;if(wa===1)rz=s>0?0:PI;else if(wa===0)rz=s>0?-PI/2:PI/2;else rx=s>0?PI/2:-PI/2;const q=wsz([dx,dy,0]);put('cone',w[0],w[1],w[2],0,rz,rx,q[0]||dx,len,q[2]||dy,col,e||0)},
  sph(x,y,z,d,col,e,tr){const w=W([x,y,z]);put('sph',w[0],w[1],w[2],0,0,0,d,d,d,col,e||0,tr)},
  dir(x,y,z){const q=rv(R,[x,y,z]);return[q[0],q[2],q[1]]},
  up:ax(2).i===2&&ax(2).s>0};
 return K}
// the outward side of a module sitting on an outer face (slot coords), preferring walls over the roof
function outN(b,m){const[nx,ny,nz]=fdim(b),c={};for(const v of m.vx){if(v[0]===0)c['-x']=(c['-x']||0)+1;if(v[0]===nx-1)c['+x']=(c['+x']||0)+1;if(v[1]===0)c['-y']=(c['-y']||0)+1;if(v[1]===ny-1)c['+y']=(c['+y']||0)+1;if(v[2]===nz-1)c['+z']=(c['+z']||0)+.5}
 const k=Object.keys(c).sort((a,b_)=>c[b_]-c[a])[0]||'+z';return{'-x':[-1,0,0],'+x':[1,0,0],'-y':[0,-1,0],'+y':[0,1,0],'+z':[0,0,1]}[k]}
// world-space helpers for face-mounted parts: box centred at slot point p, half-thickness along n
function wFace(b,m){if(m._F&&m._Fb===b&&m._Fx===b.x)return m._F;m._Fb=b;m._Fx=b.x;return m._F=wFace0(b,m)}
function wFace0(b,m){const lo=[0,1,2].map(i=>Math.min(...m.vx.map(v=>v[i]))),hi=[0,1,2].map(i=>Math.max(...m.vx.map(v=>v[i]))+1),n=outN(b,m),c=[0,1,2].map(i=>(lo[i]+hi[i])/2),ext=[0,1,2].map(i=>hi[i]-lo[i]);
 const W=p=>[b.x*S+p[0],p[2],b.y*S+p[1]],sz=s=>[s[0],s[2],s[1]];
 return{n,c,ext,at:(d,lat)=>{const p=[0,1,2].map(i=>c[i]+n[i]*(ext[i]/2+d)+((lat&&lat[i])||0));return W(p)},
  slab(d,th,shrink,col,e){const s=[0,1,2].map(i=>n[i]?th:ext[i]-shrink),w=W([0,1,2].map(i=>c[i]+n[i]*(ext[i]/2+d))),q=sz(s);put('boxc',w[0],w[1],w[2],0,0,0,q[0],q[1],q[2],col,e||0)},
  cylN(d,len,dia,col,e,lat){const w=W([0,1,2].map(i=>c[i]+n[i]*(ext[i]/2+d)+((lat&&lat[i])||0)));if(n[2])put('cyl',w[0],w[1]-len/2,w[2],0,0,0,dia,len,dia,col,e||0);else if(n[0])put('cyl',w[0]-len/2,w[1],w[2],0,-PI/2,0,dia,len,dia,col,e||0);else put('cyl',w[0],w[1],w[2]-len/2,0,0,PI/2,dia,len,dia,col,e||0)}}}
const LAMP={on:[.3,1,.45],idle:[1,.7,.2],ko:[1,.2,.15],off:[.15,.16,.18]};
function lamp(K,x,y,z,st){const c=st.ko?LAMP.ko:st.on?LAMP.on:st.pw?LAMP.idle:LAMP.off;K.sph(x,y,z,.12,c,st.ko||st.on||st.pw?.9:0)}
const MODEL={
 power(K,b,m,s,T){const F=wFace(b,m);K.box(.5,.5,.5,.72,.72,.72,s.col);F.slab(-.12,.08,.1,C.dark);F.cylN(-.05,.12,.46,C.dark);F.cylN(.02,.05,.58,MC.power,s.pw&&!s.ko?.6+.3*Math.sin(T*3):0);F.cylN(.05,.04,.22,C.black);K.box(.5,.5,.9,.16,.16,.2,C.dark)},
 in(K,b,m,s){K.box(.5,.5,.5,.86,.86,.86,s.col);K.box(.5,.5,.06,.9,.9,.12,C.dark)},
 out(K,b,m,s){K.box(.5,.5,.5,.86,.86,.86,s.col);K.box(.5,.5,.06,.9,.9,.12,C.dark)},
 store(K,b,m,s){const dk=mulc(s.col,.7);K.box(1,1,.45,1.9,1.9,.86,s.col);K.box(1,1,.92,1.55,1.55,.07,C.dark);
  for(let i=0;i<4;i++){const t=.27+i*.49;K.box(t,.03,.45,.08,.06,.84,dk);K.box(t,1.97,.45,.08,.06,.84,dk);K.box(.03,t,.45,.06,.08,.84,dk);K.box(1.97,t,.45,.06,.08,.84,dk)}
  const f=b.fx&&b.fx.cap?Math.min(1,stN(b)/b.fx.cap):0;K.box(1.6,-.01,.45,.26,.04,.78,C.dark);if(f>0)K.box(1.6,-.03,.08+.37*f,.18,.04,.74*f,C.yel,.55)},
 armor(K,b,m,s){const F=wFace(b,m),hp=m.hp===undefined?1:m.hp/modMax(m),c=s.ko?C.dark:mulc(s.col,.6+.4*hp);K.box(1,.5,.5,1.86,.8,.8,mulc(c,.7));
  F.slab(-.2,.22,.06,c);F.slab(-.05,.12,.34,mulc(c,1.15));const ip=[0,1,2].filter(i=>!F.n[i]);
  for(const a of[-1,1])for(const z of[-1,1]){const lat=[0,0,0];lat[ip[0]]=a*(F.ext[ip[0]]/2-.14);lat[ip[1]]=z*(F.ext[ip[1]]/2-.14);put('sph',...F.at(.0,lat),0,0,0,.08,.08,.08,C.steel,0)}},
 drill(K,b,m,s,T){const on=s.on;K.box(1,1,.72,1.9,1.9,.5,s.col);K.box(1,1,.98,1.5,1.5,.06,C.dark);K.cyl(1,1,.42,2,.14,1.5,C.dark);
  K.cone(1,1,.42,2,-1,1.6,1.15,1.15,C.light);const w=K.p([1,1,0]),a0=T*(on?7:0)+b.x;
  for(let i=0;i<5;i++){const a=a0+i*1.3,h=.3-i*.3,r=.5-i*.09;put('boxc',w[0]+Math.cos(a)*r,w[1]+h,w[2]+Math.sin(a)*r,-a,0,.35,.36,.07,.14,C.dark)}
  if(on&&Math.random()<.06)burst(w[0]/S,w[2]/S,.2,2,'#9a8a74',3);lamp(K,1.82,.18,1.02,s)},
 furnace(K,b,m,s,T){const on=s.on,dk=mulc(s.col,.75);K.box(1,1,.5,1.96,1.96,.98,s.col);K.box(1,.5,1.48,1.9,.92,.96,s.col);K.box(.5,1.5,1.48,.92,.94,.96,s.col);
  for(const z of[.06,.98])K.box(1,1,z,2,2,.08,C.dark);K.box(1,.5,1.96,1.94,.96,.06,C.dark);
  K.cyl(1.5,.5,2.5,2,1,.5,C.dark);K.cyl(1.5,.5,2.96,2,.08,.62,dk);K.box(1.5,1.5,1.02,.6,.6,.05,C.dark);
  K.box(1.5,1.985,.45,.72,.04,.58,C.dark);K.box(1.5,1.995,.45,.56,.03,.4,on?C.glow:C.char,on?.75+.25*Math.sin(T*7):0);
  if(on&&Math.random()<.05){const w=K.p([1.5,.5,3]);burst(w[0]/S,w[2]/S,w[1],1,'#ff9a40',2)}lamp(K,.12,.12,1.9,s)},
 press(K,b,m,s,T){const on=s.on,h=on?.42+.3*(.5+.5*Math.sin(T*6)):.72;K.box(1.5,.5,.12,2.9,.9,.24,C.dark);for(const x of[.25,2.75])K.box(x,.5,.55,.26,.6,.9,s.col);
  K.box(1.5,.5,.93,2.9,.62,.14,s.col);K.cyl(1.5,.5,.93,2,.18,.55,C.steel);K.cyl(1.5,.5,(h+.86)/2,2,.86-h,.18,C.light);K.box(1.5,.5,h,.8,.56,.1,C.steel);K.box(1.5,.5,.29,.72,.56,.1,C.yel);
  K.box(1.5,1.5,.14,.86,.86,.28,C.dark);if(Object.keys(b.st||{}).length)K.box(1.5,1.5,.33,.4,.4,.12,C.gear);lamp(K,2.85,.15,.98,s)},
 drawer(K,b,m,s,T){const on=s.on;K.box(1,.5,.25,1.9,.7,.5,s.col);K.box(.5,.5,1.4,.86,.86,.86,mulc(s.col,.8));K.box(.5,.5,.78,.6,.6,.56,mulc(s.col,.8));
  K.cyl(1.25,.5,.75,0,.9,.22,C.copper,on?.2:0);K.cyl(.88,.5,.75,0,.14,.42,C.dark);K.box(1.82,.5,.72,.22,.38,.44,C.dark);
  const w=K.p([.88,.5,.75]),a=T*(on?14:0);put('boxc',w[0],w[1]+Math.cos(a)*.16,w[2]+Math.sin(a)*.16,0,0,0,.1,.08,.08,C.light);lamp(K,.12,.12,1.9,s)},
 fan(K,b,m,s){const f=m.face,n=f===4?[0,0,1]:[DX[f],DY[f],0],lo=[0,1,2].map(i=>Math.min(...m.vx.map(v=>v[i]))),hi=[0,1,2].map(i=>Math.max(...m.vx.map(v=>v[i]))+1),c=[0,1,2].map(i=>(lo[i]+hi[i])/2),ext=[0,1,2].map(i=>hi[i]-lo[i]);
  const W=p=>[b.x*S+p[0],p[2],b.y*S+p[1]];for(const d of[-.3,.3]){const s2=[0,1,2].map(i=>n[i]?.4:ext[i]-.06),w=W([0,1,2].map(i=>c[i]+n[i]*d)),q=[s2[0],s2[2],s2[1]];put('boxc',w[0],w[1],w[2],0,0,0,q[0],q[1],q[2],d<0?mulc(s.col,.7):s.col,0)}
  const w=W([0,1,2].map(i=>c[i]+n[i]*.48));if(n[2])put('ring',w[0],w[1],w[2],0,0,0,.9,.1,.9,C.dark);else if(n[0])put('ring',w[0],w[1],w[2],0,PI/2,0,.9,.1,.9,C.dark);else put('ring',w[0],w[1],w[2],0,0,PI/2,.9,.1,.9,C.dark);put('sph',w[0],w[1],w[2],0,0,0,.3,.3,.3,C.steel)},
 gun(K,b,m,s){K.cyl(1,1,.15,2,.3,1.85,C.dark);K.cyl(1,1,.36,2,.14,1.5,s.col);K.box(1,1,.06,1.9,1.9,.12,C.dark)},
 gencore(K,b,m,s,T){const on=s.on;K.box(1,1,.28,1.96,1.96,.56,C.dark);K.box(.5,1,1.25,.9,1.9,1.38,s.col);K.box(.5,1,1.96,.7,1.7,.08,C.steel);
  for(let i=0;i<3;i++)K.cyl(.5,.45+i*.55,1.98+(on?.06*Math.sin(T*14+i*2.1):0),2,.12,.24,C.light);K.cyl(.06,.3,1.3,2,1.3,.14,C.dark);
  K.cyl(1.5,1,.8,1,1.8,.8,C.dark);for(let i=0;i<3;i++)K.cyl(1.5,.4+i*.6,.8,1,.07,.86,[1,.25,.15],on?.85:.08);
  if(on&&Math.random()<.04){const w=K.p([.06,.3,1.96]);burst(w[0]/S,w[2]/S,w[1],1,'#5a5550',1.5)}lamp(K,.9,.1,1.95,s)},
 speed(K,b,m,s,T){K.box(.5,1,.08,.7,1.4,.16,C.dark);K.cyl(.5,1,.52,1,1.45,.72,s.col);for(let i=0;i<5;i++)K.cyl(.5,.45+i*.27,.52,1,.05,.84,mulc(s.col,.7));
  K.cyl(.5,1.8,.52,1,.16,.6,C.dark);K.cyl(.5,1.95,.52,1,.1,.2,C.light)},
 arm(K,b,m,s,T){const on=s.on;K.box(1,1,.9,1.96,1.96,1.8,s.col);K.box(1,1,1.86,1.96,1.96,.12,C.dark);for(const y of[.25,1.75])K.box(1.99,y,.9,.03,.3,1.5,mulc(s.col,.7));
  K.cyl(.5,1,2.02,2,.16,.86,C.dark);K.box(.5,1,2.45,.42,.42,.74,C.yel);K.sph(.5,1,2.84,.42,C.dark);
  const a=on?Math.sin(T*2)*.9:0,d=K.dir(Math.cos(a),Math.sin(a),0),p=K.p([.5,1,2.84]),L=1.05,e=[p[0]+d[0]*L,p[1],p[2]+d[2]*L],ry=Math.atan2(-d[2],d[0]);
  put('boxc',(p[0]+e[0])/2,p[1],(p[2]+e[2])/2,ry,0,0,L,.26,.26,C.yel,0);put('boxc',e[0],p[1]-.2,e[2],ry,0,0,.18,.4,.18,C.dark,0);for(const q of[-1,1])put('boxc',e[0]-d[2]*.1*q,p[1]-.46,e[2]+d[0]*.1*q,ry,0,0,.06,.18,.06,C.steel,0);
  if(on){K.box(1.5,1,1.97,.22,.22,.1,C.yel,.4);if(Math.random()<.05)burst(e[0]/S,e[2]/S,p[1]-.6,1,'#9fe8ff',2)}lamp(K,1.85,.12,1.95,s)},
 relay(K,b,m,s,T){K.box(.5,.5,.06,.6,.6,.12,C.dark);K.cyl(.5,.5,1,2,1.9,.1,C.steel);for(let i=0;i<5;i++)K.cyl(.5,.5,.35+i*.3,2,.07,.56-i*.03,[.62,.22,.16]);
  K.sph(.5,.5,1.95,.26,MC.relay,s.pw&&!s.ko?.55+.35*Math.sin(T*5):0)},
 battery(K,b,m,s,T){const f=b.fx&&b.fx.bat?(b.batE||0)/(400*b.fx.bat):0;K.cyl(.5,.5,1,2,1.8,.78,C.dark);for(const z of[.16,1.84])K.cyl(.5,.5,z,2,.14,.84,C.yel);
  for(const q of[[.5,.09],[.09,.5]]){K.box(q[0],q[1],1,q[0]===.5?.12:.04,q[0]===.5?.04:.12,1.4,C.black);if(f>0)K.box(q[0],q[1]-(q[0]===.5?.01:0),.3+.7*f,q[0]===.5?.08:.05,q[0]===.5?.05:.08,1.4*f,[.3,1,.55],.6+.2*Math.sin(T*3))}
  K.cyl(.5,.5,1.95,2,.08,.3,C.light)},
 sw(K,b,m,s){const F=wFace(b,m),on=b.sw===undefined||typeof swOK!=='function'?true:!!swOK(b);K.box(.5,.5,.5,.66,.66,.66,s.col);F.slab(-.1,.1,.12,C.dark);
  const lat=F.n[2]?[.22*(on?1:-1),0,0]:[0,0,.22*(on?1:-1)],w=F.at(.08,lat);put('boxc',w[0],w[1],w[2],0,0,0,.08,.08,.08,C.steel);const k=F.at(.12,lat.map(x=>x*1.6));put('sph',k[0],k[1],k[2],0,0,0,.14,.14,.14,C.red);
  const l=F.at(.03,F.n[2]?[0,.28,0]:[0,0,-.3]);put('sph',l[0],l[1],l[2],0,0,0,.1,.1,.1,on?LAMP.on:LAMP.ko,.9)},
 repair(K,b,m,s,T){const heal=s.on;K.box(.5,.5,.06,.7,.7,.12,C.dark);K.cyl(.5,.5,1.25,2,2.3,.22,C.dark);K.cyl(.5,.5,2.38,2,.08,.8,C.steel);K.box(.5,.5,1.2,.26,.02,.26,C.red);
  if(!K.up){K.sph(.5,.5,2.68,.5,s.col);return}const w=K.p([.5,.5,2.68]),a=heal?T*2:0,r=heal?.6:0,bob=.05*Math.sin(T*3),dx=Math.cos(a)*r,dz=Math.sin(a)*r;
  put('sph',w[0]+dx,w[1]+bob,w[2]+dz,0,0,0,.5,.44,.5,C.yel,.05);put('sph',w[0]+dx+.18,w[1]+bob+.05,w[2]+dz,0,0,0,.14,.14,.14,[.4,.9,1],.9);for(const q of[-1,1])put('boxc',w[0]+dx,w[1]+bob-.18,w[2]+dz+q*.24,0,0,0,.08,.22,.06,C.dark);
  if(heal&&Math.random()<.15)burst((w[0]+dx)/S,(w[2]+dz)/S,w[1]-.3,1,'#bfefff',2)},
 beacon(K,b,m,s,T){const night=1-skyState(time).day,p=.6+.4*Math.sin(T*3);K.cyl(.5,.5,.08,2,.16,.52,C.dark);K.cyl(.5,.5,.45,2,.58,.34,MC.beacon,s.ko?0:.35+.6*p*(.3+.7*night));
  for(const q of[[.25,.25],[.75,.25],[.25,.75],[.75,.75]])K.box(q[0],q[1],.45,.05,.05,.6,C.dark);K.cyl(.5,.5,.78,2,.07,.5,C.dark);K.sph(.5,.5,.86,.16,C.dark)},
 arc(K,b,m,s,T){const on=s.on;K.box(1,1.5,.25,1.96,2.96,.5,C.dark);K.box(1,1.5,.52,1.8,2.8,.05,s.col);for(const q of[[.3,.3],[.3,1.5],[1.7,1.5],[1.7,2.7]])K.cyl(q[0],q[1],.65,2,.25,.3,C.steel);
  const posts=[[1.5,.5],[.5,2.5]];for(const[x,y]of posts){K.cyl(x,y,1,2,1,.42,C.copper);for(let i=0;i<4;i++)K.cyl(x,y,.62+i*.24,2,.05,.5,C.dark);K.cyl(x,y,1.58,2,.1,.74,C.steel);K.sph(x,y,1.78,.34,[.85,.75,1],on?.5+.4*Math.random():.15)}
  if(on&&K.up){const A=K.p([1.5,.5,1.78]),B=K.p([.5,2.5,1.78]),n=6;let prev=A;for(let i=1;i<=n;i++){const t=i/n,j=i<n?.22:0,q=[A[0]+(B[0]-A[0])*t+(Math.random()-.5)*j,A[1]+(B[1]-A[1])*t+(Math.random()-.5)*j,A[2]+(B[2]-A[2])*t+(Math.random()-.5)*j];
   const dx=q[0]-prev[0],dy=q[1]-prev[1],dz=q[2]-prev[2],L=Math.hypot(dx,dy,dz);put('boxc',(q[0]+prev[0])/2,(q[1]+prev[1])/2,(q[2]+prev[2])/2,Math.atan2(-dz,dx),Math.atan2(dy,Math.hypot(dx,dz)),0,L,.05,.05,[.8,.7,1],1);prev=q}}
  lamp(K,1.85,.12,.58,s)},
 filter(K,b,m,s,T){const on=s.on,F=wFace(b,m);K.box(1,1.5,1,1.96,2.96,1.96,s.col);K.box(1,1.5,1.97,1.9,2.9,.06,C.dark);
  for(let i=0;i<6;i++){const lat=[0,0,-.7+i*.28];put('boxc',...F.at(.02,lat),0,0,0,...(F.n[0]?[.06,.08,F.ext[2]?F.ext[1]-.3:1]:[F.ext[0]-.3,.08,.06]),C.dark,0)}
  if(K.up){const w=K.p([1,1.5,2]),a=T*(on?9:.5);put('ring',w[0],w[1]+.02,w[2],0,0,0,.75,.08,.75,C.dark);for(let i=0;i<3;i++)put('boxc',w[0],w[1]+.04,w[2],a+i*2.09,0,0,1.3,.03,.2,C.steel)}
  if(on){const ph=(T*.5)%1,w=F.at(1.4-ph*1.3);put('sph',w[0],w[1],w[2],0,0,0,.9-ph*.6,.9-ph*.6,.9-ph*.6,[.55,.85,.45],.1,true)}lamp(K,.12,.12,1.95,s)},
 dish(K,b,m,s,T){const on=s.on;K.box(1,1.5,.06,1.8,.9,.12,C.dark);K.cyl(1,1.5,1.3,2,2.5,.8,C.steel);K.box(1,1.5,2.62,1.3,.45,.3,C.dark);
  K.cone(1,1.5,3.92,2,-1,.9,1.94,2.9,C.white);K.cyl(1,1.5,3.45,2,.9,.07,C.steel);K.sph(1,1.5,3.92,.24,[1,.8,.3],on?.9:.25);
  if(on){const w=K.p([1,1.5,3.95]);put('cyl',w[0],w[1],w[2],0,0,0,.18,7,.18,[1,.85,.45],.6+.3*Math.sin(T*8),true)}lamp(K,.15,1.1,.2,s)}};
// state used by models: on, powered, knocked out, colour
function modDraw(b,m,T,col){const o=modR(m);if(!o)return false;if(!m._K||m._Kb!==b||m._Kx!==b.x||m._Ky!==b.y){m._K=modKit(b,m,o);m._Kb=b;m._Kx=b.x;m._Ky=b.y;m._F=null}const K=m._K,s={col,on:!!m.on&&!m.ko,ko:!!m.ko,pw:b.npf>0};MODEL[m.k](K,b,m,s,T);return true}
// Module tool: if the current turn does not fit where you aim, try the other turns (same tip) before giving up
{const _mc=modCandidate,key=v=>JSON.stringify(MODNORM(v));modCandidate=function(){const c=_mc();if(tool!=='module'||!c||!c.err||!/fit inside the frame|Slots taken/.test(c.err))return c;
 const ors=MOD[modK].or,start=modRot;let s=ors[modRot%ors.length];for(let i=0;i<3;i++){s=s.map(MODROT.rz);const j=ors.findIndex(o=>key(o)===key(s));if(j<0||j===start%ors.length)continue;modRot=j;const c2=_mc();if(c2&&!c2.err)return c2}modRot=start;return c}}
