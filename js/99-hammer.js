// ---------- the Hammer: the opening, and finding and repairing it [gospel: it sets the Anvil down, is swatted by a huge thing of liquid metal and crashes far away; finding it, guarded by the Tide's pillagers, is part of leaving] ----------
// Claude's own [slop]: distances, how strong the guards are, that the three parts are fitted at the wreck, the smoke that shows the way.
// Model: js/99-hammer-data.js (one side, a fifth of its size, z up; pictures tx/hammer_*), the arm: js/99-tide-data.js; both from models/hq (game.py, tide.py).
// The Hammer is drawn at true heights (32-textured.js knows the key 'hammer'), a pose is {p: [x, height, z] of the ground point of the Anvil it would hold, yaw, pitch, roll, k: lifting rockets 0..1, main: jets 0..1, dm: damage 0..1}.
// It lies HAM.R tiles out, on a block of land kept flat and free like the enemy core's. hamAt() = its middle in tiles. Saved: END.ham {seen, up: repaired, clr: when its guards were last beaten}, terrain.hk.
const HAM={R:400,k:0,key:'',at:null,pose:null,wreck:null,lift:null,see:110,sleep:75,share:.22,least:7,cap:45,back:900,fit:7,reach:9,p:0,g:null,smk:0,said:-9,ok:false,arm:false,err:0};
let HAM_MESH,HAM_ARM;
// its four thruster boxes swivel on their bearings (parts hammerb = front, hammerc = rear): HAM_POD = bearing [x, across, height] of one side, leaning by HAM_LEAN; the nozzle hangs HAM_NOZ below it. HAM_JET: the tail engines [x, across, height, size]
const HAM_LEAN=[Math.sin(.14),Math.cos(.14)],HAM_POD=[[8.7,8.778,3.698],[-9.6,8.928,5.798]],HAM_NOZ=2.3,HAM_JET=[[-15.6,1.2,6.1,1]],HAM_HANG=[.52,-.38,.8,-.62];
// ---- where it lies ----
function hamSpot(seed,k){const c=coreAt(),a=Math.atan2(c[1]-HH/2,c[0]-HW/2)+PI*(.45+1.1*hash(Math.abs(seed)%99991+911))+k*.7,B=2*CS;return[(Math.floor((HW/2+Math.cos(a)*HAM.R)/B)+.5)*B,(Math.floor((HH/2+Math.sin(a)*HAM.R)/B)+.5)*B]}
function hamAt(){const k=mapSeed+','+CORE.k+','+HAM.k;if(HAM.key!==k){HAM.key=k;HAM.at=hamSpot(mapSeed,HAM.k)}return HAM.at}
const hamBlk=(bx,by)=>{const c=hamAt();return c[0]===(bx*2+1)*CS&&c[1]===(by*2+1)*CS},hamCh=(cx,cy)=>hamBlk(Math.floor(cx/2),Math.floor(cy/2)),hamOff=(x,y)=>{const c=hamAt();return Math.hypot(x-c[0],y-c[1])};
{const _b=rgBlock;rgBlock=function(bx,by){return hamBlk(bx,by)?[]:_b(bx,by)};const _w=wtBlock;wtBlock=function(bx,by){return hamBlk(bx,by)?null:_w(bx,by)};
 const _p=rgPit;rgPit=function(cx,cy){return hamCh(cx,cy)?null:_p(cx,cy)};const _q=wtPond;wtPond=function(cx,cy){return hamCh(cx,cy)?null:_q(cx,cy)};
 const _n=chNodes;chNodes=function(cx,cy){const a=_n(cx,cy);return hamCh(cx,cy)?a.filter(q=>hamOff(q[0],q[1])>20):a};
 const _r=chRock;chRock=function(x,y){return hamOff(x,y)<17?false:_r(x,y)};
 const _m=rgMarksDo;rgMarksDo=function*(cx,cy,key){const l=yield*_m(cx,cy,key);if(!hamCh(cx,cy))return l;const g=l.filter(m=>m.feet.every(f=>hamOff(f[0]/S,f[1]/S)-f[2]/S>(m.wall?18:12))&&!(m.wall&&hamOff(m.feet[0][0]/S,m.feet[0][1]/S)<18+m.s/S&&[...rgTiles(m)].some(q=>hamOff(q[0],q[1])<18)));RG.land.set(key,g);return g};
 const _t=trSpot;trSpot=function(cx,cy){const p=_t(cx,cy);return p&&hamOff(...p)<55?null:p}}
// which way it went down, as seen from the HQ
const hamDir=()=>{const c=hamAt();return Math.atan2(c[1]-hq.cy,c[0]-hq.cx)},HAM_WIND=['east','south-east','south','south-west','west','north-west','north','north-east'],hamWind=()=>HAM_WIND[mod(Math.round(hamDir()/(PI/4)),8)];
const hamWhere=()=>{const c=hamAt();return hamSt().seen?'It lies '+endWay(...c)+' of here, where the Tide\'s arm knocked it down. Bring it the parts it lost.':'The Tide knocked it out of the sky. It went down to the <b>'+hamWind()+'</b>, about '+Math.round(Math.hypot(c[0]-hq.cx,c[1]-hq.cy)*S/100)*100+' m out: follow the smoke.'};
const hamGoal=()=>{const n=shpFit();return hamSt().seen?'The Hammer: '+n+' of 3 parts fitted, '+endWay(...hamAt()):'Find the Hammer: it crashed to the '+hamWind()};
{const _m=endMarks;endMarks=()=>{const L=_m();if(grid&&hamSt().seen&&!shpUpNow())L.push([...hamAt(),'#ffb13c','The Hammer']);return L}}
// ---- drawing it ----
// its three axes in the world: forward, across (the model's +y), up
function hamAxes(q){const cy=Math.cos(q.yaw),sy=Math.sin(q.yaw),cp=Math.cos(q.pitch),sp=Math.sin(q.pitch),cr=Math.cos(q.roll),sr=Math.sin(q.roll),F=[cy*cp,sp,sy*cp],U=[-cy*sp,cp,-sy*sp],R=[-sy,0,cy];return[F,R.map((v,i)=>v*cr+U[i]*sr),U.map((v,i)=>v*cr-R[i]*sr)]}
const hamP=(q,M,a)=>q.p.map((v,i)=>v+M[0][i]*a[0]+M[1][i]*a[1]+M[2][i]*a[2]);
// where box n (0 front, 1 rear) of side s pushes when it is swung by a (to the front +), in the model's own axes
const hamUp=(s,a)=>[Math.sin(a),HAM_LEAN[0]*s*Math.cos(a),HAM_LEAN[1]*Math.cos(a)];
function hamPut(q){if(!HAM.ok||!txOK('hammer'))return false;const M=q.M=hamAxes(q),[F,R,U]=M,g=q.dm?q.heat||0:Math.max(.35,q.main||0),h=q.dm?12+q.dm:0,T=q.dm&&!q.heat?HAM_HANG:q.dm&&HAM.wreck===q?HAM_HANG:HAM.st?HAM.st.tl:[0,0,0,0],[n,c]=HAM_LEAN;
 for(const s of[1,-1]){txPut('hammera',[...F.map(v=>v*5),...R.map(v=>v*5*s),...U.map(v=>v*5),...q.p],1,g,0,h);
  for(const e of[0,1]){const t=T[e*2+(s<0)],C=Math.cos(t),N=Math.sin(t),o=HAM_POD[e], // turned about the bearing's axis (0, c, -n): the three columns, then the bearing stays where it is
   X=[C,-N*n,-N*c],Y=[N*n,c*c*(1-C)+C,-c*n*(1-C)],Z=[N*c,-c*n*(1-C),n*n*(1-C)+C],w=v=>F.map((f,i)=>f*v[0]+R[i]*s*v[1]+U[i]*v[2]),d=o.map((v,i)=>v-X[i]*o[0]-Y[i]*o[1]-Z[i]*o[2]);
   txPut(e?'hammerc':'hammerb',[...w(X).map(v=>v*5),...w(Y).map(v=>v*5),...w(Z).map(v=>v*5),...w(d).map((v,i)=>v+q.p[i])],1,g,0,h)}}
 hamGear(q,M,g,h);return true}
// ---- steering: the boxes swing and throttle to give the push its movement needs. The force is worked out from how it really moves: speeding up + holding its weight + air drag, turning by swinging left and right apart, rolling and pitching by pushing harder on one side or end ----
const HAM_ANG=['yaw','pitch','roll'],angD=(a,b)=>{const d=(a-b)%(2*PI);return d>PI?d-2*PI:d<-PI?d+2*PI:d};
function hamSteer(q,dt){let s=HAM.st;const A=HAM_ANG.map(k=>q[k]||0);if(!s||Math.hypot(...q.p.map((v,i)=>v-s.p[i]))>8+130*dt)s=HAM.st={p:q.p.slice(),A,v:null,a:[0,0,0],w:[0,0,0],b:[0,0,0],tl:HAM.lift?HAM_HANG.slice():[0,0,0,0],th:[0,0,0,0],n:[0,0,0,0],t:Math.random()*9,age:0};
 if(!(dt>0))return s;s.t+=dt;s.age+=dt;const f=n=>1-Math.exp(-dt*n),v=q.p.map((x,i)=>(x-s.p[i])/dt),w=A.map((x,i)=>angD(x,s.A[i])/dt);s.p=q.p.slice();s.A=A;
 if(!s.v)s.v=v;else{const o=s.v,W=s.w;s.v=o.map((x,i)=>x+(v[i]-x)*f(12));s.a=s.a.map((x,i)=>x+(Math.max(-30,Math.min(30,(s.v[i]-o[i])/dt))-x)*f(6));s.w=W.map((x,i)=>x+(w[i]-x)*f(12));s.b=s.b.map((x,i)=>x+(Math.max(-4,Math.min(4,(s.w[i]-W[i])/dt))-x)*f(6));if(s.age<.35)s.a=s.b=[0,0,0]}
 const M=q.M||hamAxes(q),m=q.main||0,G=[s.a[0]+s.v[0]*.12,s.a[1]+9.8+s.v[1]*.1,s.a[2]+s.v[2]*.12],on=i=>G[0]*M[i][0]+G[1]*M[i][1]+G[2]*M[i][2],fx=on(0)*(1-.35*m),fu=Math.max(4,on(2)),base=Math.atan2(fx*1.7,fu),up=fu/9.8;
 for(let i=0;i<4;i++){const e=i<2?1:-1,d=i%2?-1:1,n=s.t*(1.7+i*.23)+i*2.1;let t,h;
  if(q.dm){t=1.25*Math.sin(s.t*(5+i*1.3)+i*2);h=i===2?0:Math.max(0,Math.sin(s.t*(17+i*5)+i))*(Math.random()<.75?1.1:0)} // hit: they flail and sputter, one is out
  else{t=base-d*(s.b[0]*.9+s.w[0]*.45)+.045*Math.sin(n)+.03*Math.sin(n*2.3);h=(q.k||0)*Math.max(.3,Math.min(1.8,.35+.65*up+d*(s.b[2]*.35+s.w[2]*.12)+e*(s.b[1]*.6+s.w[1]*.25)+.05*Math.sin(n*1.9)))}
  t=Math.max(-1,Math.min(1,t));const mx=(q.dm?7:1.9)*dt;s.tl[i]+=Math.max(-mx,Math.min(mx,(t-s.tl[i])*f(9)));s.th[i]+=(h-s.th[i])*f(q.dm?30:8)}
 return s}
// ---- one flame: a rendered plume (models/plume) from the nozzle p along ax, l long; all of them are thrown out and lit anew for every picture, so they are as bright at any speed ----
const HAM_T=.2,hamLit=()=>{const L=ZH.sp;L[L.length-1].ham=1};
function hamFlame(p,ax,l,h){const at=n=>p.map((v,i)=>v+ax[i]*n),t=HAM_T,j=(time*24+p[0]*3|0)%3,F=(k,n,L,w,c,a)=>{mfJet('plume'+k,at(n+L/2),ax,L,w,c,a,t);hamLit()};
 F(j,-.1,l*(.93+zhR()*.14),l*.235*(.95+zhR()*.1),[1,.84,.7],.62*h);F((j+1)%3,-.1,l*.55,l*.1,[1,.9,.78],.5*h);zhSp('flash','b',at(.25),[0,0,0],1.5+.09*l,[1,.7,.4],.5*h,t,true,0);hamLit()}
// a puff that is blown out along the ground and slows down
function hamDust(x,z,vx,vz,vy,t,a,b,c,d){const n=WFX.a.length;wfxAdd(0,x,wrR(.3,1),z,vx,vy,vz,t,a,b,c);if(WFX.a.length>n)WFX.a[n].d=d}
// flames of its rockets and jets, what they do to the ground, light, dust
function hamJets(q,dt){const M=q.M||hamAxes(q),k=q.k||0,m=q.main||0,s=hamSteer(q,dt),W=[1,.6,.26],E=eye(),full=(q.over?.4:q.haze??1)*(SMALL?.4:1),day=Math.max(.34,Math.min(1,.18+.82*(EF.day??1)));q.n=q.n||0;SPT=1;
 try{const Z=zhReady(),lit=[[],[]];if(Z&&dt>0)ZH.sp=ZH.sp.filter(p=>!p.ham);
  for(let i=0;i<4;i++){const h=s.th[i];if(h<.04)continue;const d=i%2?-1:1,o=HAM_POD[i>>1],u=hamUp(d,s.tl[i]),N=hamP(q,M,[o[0]-u[0]*HAM_NOZ,o[1]*d-u[1]*HAM_NOZ,o[2]-u[2]*HAM_NOZ]),ax=[0,1,2].map(j=>-(M[0][j]*u[0]+M[1][j]*u[1]+M[2][j]*u[2])),b=Math.min(1.25,.45+.7*h),L=17*b;
   if(Z&&dt>0)hamFlame(N,ax,L,Math.min(1.15,.55+.6*h));lit[i>>1].push([N.map((v,j)=>v+ax[j]*4),h]);
   // where the blast meets the ground: it splashes out flat, glows, and drives dust and grit away in a ring
   if(ax[1]>-.3)continue;const g0=gY(N[0],N[2]),D=(N[1]-g0)/-ax[1];if(D>34||D<0)continue;const X=N[0]+ax[0]*D,Y=N[2]+ax[2]*D,g=gY(X,Y),near=Math.max(0,1-D/L),str=Math.min(1.3,h)*(1-D/34);
   if(Z&&dt>0&&near>.02){const t=HAM_T;zhSp('flash','fl',[X,g+.15,Y],[0,0,0],(3+5*near)*b,[1,.55,.22],.6*near,t,true,0);hamLit();for(let j=0;j<(SMALL?2:4);j++){const a=zhR()*6.283,l=(2.5+5.5*near)*(.6+zhR()*.7),A=[Math.cos(a),.1,Math.sin(a)];mfJet('plume'+j%3,[X+A[0]*l*.5,g+.35+l*.05,Y+A[2]*l*.5],A,l,l*.3,[1,.8,.62],.36*near,t);hamLit()}}
   s.n[i]+=Math.min(dt,.05)*(q.big?84:52)*str*full;while(s.n[i]>1){s.n[i]--;const a=Math.random()*6.283,ca=Math.cos(a),sa=Math.sin(a),v=wrR(13,30)*(.35+.75*str),dx=E[0]-X,dz=E[2]-Y,dl=Math.hypot(dx,dz)||1,to=(ca*dx+sa*dz)/dl;if(to>.35&&Math.random()<.35+.7*to)continue; // most of what would blow into our face is left out
    if(q.big)hamDirt(X,g,Y,ca,sa,str,near);const c=wrR(.4,.56)*day,big=wrR(.8,1.25)*(q.big?1.5:1);hamDust(X+ca*2+ax[0]*D*.1,Y+sa*2,ca*v+ax[0]*9,sa*v+ax[2]*9,wrR(.3,1.5)*(q.big?1.5:1),q.big?wrR(3.6,7):wrR(1.5,3.1),1.4*big,wrR(4.2,7.4)*big*(.6+.4*str)*(q.big?1.15:1),[c,c*.8,c*.63],q.big?wrR(.75,1.4):wrR(1.1,1.7));
    if(Z&&Math.random()<.5){const w=wrR(16,34)*str;zhSp('spark','st',[X+ca*1.5,g+.3,Y+sa*1.5],[ca*w,wrR(1.5,7),sa*w],wrR(.1,.22),near>.2&&Math.random()<.4?[1,.6,.25]:[.42*day,.33*day,.26*day],1,wrR(.4,1),near>.2,0,.7)}}}
  if(Z&&dt>0&&m>.03)for(const e of[1,-1])for(const[x,y,z,r]of HAM_JET)hamFlame(hamP(q,M,[x,y*e,z]),M[0].map(v=>-v),24*r*(.35+.65*m),.45+.75*m);
  for(const l of lit)if(l.length){const n=l.length,h=l.reduce((v,x)=>v+x[1],0)/n;dlHold([0,1,2].map(i=>l.reduce((v,x)=>v+x[0][i],0)/n),46,W,6.5*Math.min(1.2,h)*(.88+zhR()*.24))}
  if(m>.1)dlHold(hamP(q,M,[-20,0,6]),42,W,7*m)}finally{SPT=0}}
// what the blast tears out of the ground (Blender's stones, clods and shreds, models/hit_fx) and a low skirt of dust that rolls on outwards
function hamDirt(x,g,z,ca,sa,str,near){if(!zhReady())return;const t=SPT;SPT=1;const n=SMALL?1:2;for(let i=0;i<n;i++){const v=wrR(9,30)*(.4+.7*str),k=Math.random(),w=[ca*v+wrR(-4,4),wrR(3,15)*(.4+.7*str),sa*v+wrR(-4,4)],p=[x+ca*2.5,g+.4,z+sa*2.5],b=ZH.bits.length;
  if(k<.45)zhBit('hfx_soil'+(Math.random()*3|0),p,w,wrR(.18,.62),ZH_SOIL.map(c=>c*wrR(.7,1.3)),wrR(2,4));else if(k<.8)zhBit('hfx_stone'+(Math.random()*3|0),p,w,wrR(.12,.5)**1.15,[.36,.32,.3].map(c=>c*wrR(.7,1.3)),wrR(2,4));else zhBit('hfx_shred'+(Math.random()*3|0),p,w.map(q=>q*.7),wrR(.25,.6),[[.32,.5,.16],[.5,.42,.2],[.3,.26,.4]][Math.random()*3|0],wrR(2,4.5))}SPT=t}
// puffs at a true height
// something huge breaks the ground far away [gospel, Dec 28: "distant huge dust plumes like Shai Hulud / with atom bomb shockwave", then Jan 1: "dust waves are great but we don't need the white shockwaves"]: a column of dust and a wall of it that runs outwards over the ground. k = size (1: about 500 m high), up = how high above the ground it starts
function hamBlast(x,z,k,up=0){const q=Math.max(.3,EF.day??1),n=SMALL?.45:1,C=c=>[c,c*.84,c*.74].map(v=>v*q);
 for(let i=0;i<90*n;i++){const a=Math.random()*6.283,h=Math.random(),r=Math.sqrt(Math.random())*(26+34*h)*k;wfxAdd(0,x+Math.cos(a)*r,up,z+Math.sin(a)*r,Math.cos(a)*wrR(2,16)*k,(18+118*(1-h)**1.3+wrR(0,20))*k,Math.sin(a)*wrR(2,16)*k,wrR(9,15),wrR(34,60)*k,wrR(120,210)*k,C(wrR(.40,.56)))}
 for(let i=0,m=84*n|0;i<m;i++){const a=(i+Math.random())/m*6.283,v=wrR(170,215)*k,l=WFX.a.length;wfxAdd(0,x+Math.cos(a)*30*k,up*.5+2,z+Math.sin(a)*30*k,Math.cos(a)*v,wrR(2,13)*k,Math.sin(a)*v,wrR(7,11),wrR(26,40)*k,wrR(90,150)*k,C(wrR(.46,.60)));if(WFX.a[l])WFX.a[l].d=.28}}
const hamPuff=(k,p,v,t,a,b,c)=>wfxAdd(k,p[0],p[1]-gY(p[0],p[2]),p[2],...v,t,a,b,c);
// ---- the wreck: on its belly, nose dug in, one side low ----
const hamYaw=()=>hash(Math.abs(mapSeed)%9973+77)*2*PI;
function hamRest(){const c=hamAt(),x=c[0]*S,z=c[1]*S;return{p:[x,gY(x,z)-1.5,z],yaw:hamYaw(),pitch:-.075,roll:.16,dm:.42-.08*shpFit(),heat:0,k:0,main:0}}
// solid balls along it: [forward, across, radius] in metres
const HAM_SOLID=[[-12.4,0,3],[-9,0,5.2],[-5.5,0,6.2],[-2,0,6.6],[1.5,0,6.6],[5,0,6.4],[8.5,0,5.8],[11.6,0,4.6],[13.6,0,3.2],[8.7,8.6,1.9],[8.7,-8.6,1.9],[-9.6,8.7,1.9],[-9.6,-8.7,1.9]];
const hamThere=()=>!!grid&&RG.on&&!shpUpNow()&&!HAM.lift;
function hamPush(x,z,r){const c=hamAt(),u=Math.cos(hamYaw()),v=Math.sin(hamYaw());for(const[a,b,R]of HAM_SOLID){const X=c[0]*S+u*a-v*b,Z=c[1]*S+v*a+u*b,dx=x-X,dz=z-Z,l=Math.hypot(dx,dz),q=R+r;if(l<q){x=X+(l>.01?dx/l:1)*q;z=Z+(l>.01?dz/l:0)*q}}return[x,z]}
{const _m=movePlayer;movePlayer=function(dt){_m(dt);if(P.dead<=0&&hamThere()&&hamOff(P.x/S,P.z/S)<14)[P.x,P.z]=hamPush(P.x,P.z,.45)};
 const _p=canPlace;canPlace=function(t,x,y,d){if(!shpUpNow()&&RG.on&&hamOff(x+1,y+1)<11)return'Too close to the Hammer';return _p.apply(this,arguments)};
 const _d=drawFoes;drawFoes=function(){if(HAM.foe&&FOE.K.tide)foeAdd('tide',...HAM.foe);if(HAM.drops&&SHP.fly&&FOE.K.drop0){const q=HAM.pose,M=q&&hamAxes(q);for(const d of HAM.drops){const p=d.v?d.p:q&&hamP(q,M,d.on);if(p&&p[1]>gY(p[0],p[2])-1)foeAdd('drop'+d.k,p[0],p[1]-gY(p[0],p[2]),p[2],d.s*9,d.v?1:.45,0,0,0,0,-d.s)}}return _d.apply(this,arguments)};
 const _h=hqDraw;hqDraw=function(){_h.apply(this,arguments);if(HAM.pose)hamPut(HAM.pose);if(HAM.wreck)hamPut(HAM.wreck)}}
// ---- every frame outside a scene: the Hammer overhead, the wreck, its smoke ----
function hamTick(dt){HAM.foe=null;const H=HAM,c=hamAt(),x=c[0]*S,z=c[1]*S,d=Math.hypot(x-P.x,z-P.z);
 // overhead: called and close, or going away again
 const c0=[hq.cx*S,hq.cy*S],g=gY(...c0);let h=null;if(shpOn()&&END.eng<24){const u=END.eng/24;h=SHP.hover+230*u*u;H.gone=0}else if(!shpOn()&&H.pose&&H.pose.over){H.gone=(H.gone||0)+dt*(6+H.gone*.8);h=H.pose.p[1]-g+dt*(6+H.gone);if(h>240)h=null}
 if(h!==null){const b=.12*Math.sin(time*1.3),o=H.pose;H.pose={over:1,p:[c0[0],g+h+(shpOn()?b:0),c0[1]],yaw:0,pitch:.012*Math.sin(time*.9),roll:.014*Math.sin(time*1.1),k:.55,main:0,n:o&&o.n||0};if(d2(P,c0)<230)hamJets(H.pose,dt)}else if(!H.lift)H.pose=null;
 // repaired: off it goes
 if(H.lift){const L=H.lift,t=L.t+=dt,q=plS(.5,4,t),R=L.from,u=Math.max(0,t-2.5),a=u*u*(1.1+.12*u);H.pose={p:[R.p[0]+Math.cos(R.yaw)*.5*Math.max(0,t-7)**2.4,R.p[1]+3.4*q+a,R.p[2]+Math.sin(R.yaw)*.5*Math.max(0,t-7)**2.4],yaw:R.yaw,pitch:R.pitch*(1-q)+.25*plS(6.5,9,t),roll:R.roll*(1-q)+.03*Math.sin(t*2.6)*(1-q),k:Math.min(1,t/2),main:plS(6.5,8,t),n:H.pose&&H.pose.n||0};hamJets(H.pose,dt);if(t>15){H.lift=null;H.pose=null}}
 H.wreck=null;if(!hamThere())return;
 if(d<260){H.wreck=hamRest();H.wreck.heat=.25+.2*Math.sin(time*3)*Math.sin(time*7.1)}
 const day=.3+.7*(EF.day??1);
 if(d<240){// close by: smoke from the back and the jets it lost, fire at the root of a pod, sparks
  H.e=H.e||[[-9.5,4.6,7.4],[1,-1,10.6],[9,3,8]];const M=hamAxes(H.wreck),n=3-shpFit();H.smk+=dt*(1+n);while(H.smk>1){H.smk--;const p=hamP(H.wreck,M,H.e[Math.random()*3|0]),s=wrR(.09,.15);hamPuff(0,p,[wrR(-.2,.2)+.4,wrR(1.6,2.8),wrR(-.2,.2)+.2],wrR(6,10),wrR(.8,1.3),wrR(4,7.5),[s,s,s])}
  if(n>0&&d<150){H.f=(H.f||0)+dt*9;while(H.f>1){H.f--;const p=hamP(H.wreck,M,[-9.6,6.2,5.4]);wfxFire(p[0],p[1]-gY(p[0],p[2]),p[2],.8,.5)}}
  if(Math.random()<dt*.5*n){const p=hamP(H.wreck,M,[4,5.6,7.6]);wfxSparks(p[0],p[1]-gY(p[0],p[2]),p[2],8,4)}}
 else{// far off: a column low over the land, always drawn at the same distance
  H.far=(H.far||0)+dt*1.1;while(H.far>1){H.far--;const u=(x-P.x)/d,v=(z-P.z)/d,q=.2*day*wrR(.8,1.15),X=P.x+u*165+wrR(-2,2),Z=P.z+v*165+wrR(-2,2);wfxAdd(0,X,-gY(X,Z)+gY(P.x,P.z)+2,Z,1.1,wrR(3.6,4.6),.5,20,3,15,[q,q*.98,q*.96])}}}
const d2=(p,c)=>Math.hypot(p.x-c[0],p.z-c[1]);
// ---- its guards: pillagers of the Tide, there when you come near; beaten, they stay away for HAM.back seconds ----
const hamGd=()=>enemies.filter(e=>e.tr==='ham'&&!e.dead);
function hamGuards(){const c=hamAt(),B=Math.max(HAM.least,Math.min(HAM.cap,threat()*HAM.share)),g={nest:1,x:Math.floor(c[0]),y:Math.floor(c[1]),cx:c[0],cy:c[1],hp:1,mhp:1},was=nests;nests=was.concat(g);let n=0;
 try{const L=evBuy([g],B),v=evFam(g);for(const[t]of L.slice(0,TR.most+4)){spawn(t,g);const e=enemies[enemies.length-1],a=Math.random()*2*PI,r=8+Math.random()*4;e.x=c[0]+Math.cos(a)*r;e.y=c[1]+Math.sin(a)*r;Object.assign(e,{gd:2,tr:'ham',fam:v.id,hx:c[0],hy:c[1],hr:34});n++}}catch(e){console.warn('pillagers:',e.message)}finally{nests=was}evGrow();return n}
{const _e=updEnemy;updEnemy=function(e,dt){if(e.tr!=='ham')return _e(e,dt);e.aw=0;_e(e,dt);const q=hamPush(e.x*S,e.y*S,EN[e.t].r*S*.5);if(!EN[e.t].fly&&hamThere()){e.x=q[0]/S;e.y=q[1]/S}}} // they never give up and go: it is theirs
{const _s=step;step=function(dt){_s(dt);if(over||!grid||!RG.on||shpUpNow()||SHP.fly)return;if((HAM.nt=(HAM.nt||0)-dt)>0)return;HAM.nt=.5;const h=hamSt(),d=pNear(hamOff);
  if(!h.seen&&d<HAM.see){h.seen=1;toast('There is the Hammer! It is on your map now. The Tide\'s pillagers are picking it over'+(shpFit()<3?': drive them off, then fit the parts it lost':''),1);snd('w_new')}
  const L=hamGd();if(d<HAM.sleep){if(HAM.g===null&&!(time-h.clr<HAM.back))HAM.g=hamGuards()?1:null;else if(HAM.g&&!L.length){HAM.g=null;h.clr=time;toast('The pillagers are gone, for now. '+(hamNeed()||'Hold the Zapper on the Hammer to fit the parts'));snd('w_clear')}}
  else if(d>HAM.sleep+30&&HAM.g){for(const e of L)e.dead=true;HAM.g=null}}}
// ---- repairing: hold the Zapper on it with a part in your backpack ----
const hamNext=()=>SHP.parts.find(([k])=>!(END.fit&&END.fit[k])&&pack[k]>0),hamMiss=()=>SHP.parts.filter(([k])=>!(END.fit&&END.fit[k]));
function hamNeed(){if(hamNext())return'';const L=hamMiss();return'It still lacks: '+L.map(([k,t])=>ic(k)+' '+t.toLowerCase()+(inv[k]>0?' (at the HQ)':'')).join(', ')+'. Crashed ships, 800 m and further out, have them'}
function hamAim(){if(!hamThere()||hamOff(P.x/S,P.z/S)>18)return 0;const o=eye(),f=fwd(),c=hamAt(),u=Math.cos(hamYaw()),v=Math.sin(hamYaw());let b=0;for(const[a,s,R]of HAM_SOLID){const x=c[0]*S+u*a-v*s,z=c[1]*S+v*a+u*s,w=[x-o[0],gY(x,z)+3.6-o[1],z-o[2]],q=w[0]*f[0]+w[1]*f[1]+w[2]*f[2],m=w[0]**2+w[1]**2+w[2]**2-q*q,r=R+.6;if(m>r*r||q<=0)continue;const t=Math.max(.6,q-Math.sqrt(r*r-m));if(t<HAM.reach&&(!b||t<b))b=t}return b}
const hamSay=(t,bad)=>{if(time<HAM.said+4&&time>=HAM.said)return;HAM.said=time;toast(t,bad)};
{const _f=fire;fire=function(){const t=started&&!over&&!SHP.fly&&!(P.dead>0)&&tool==='gun'?hamAim():0;if(!t||enemies.some(e=>{const q=raySph(eye(),fwd(),[e.x*S,eH(e),e.y*S],EN[e.t].hr);return q>0&&q<t}))return _f.apply(this,arguments);
  const L=hamGd().length;if(L){hamSay('The Tide still holds it: '+L+' pillager'+(L>1?'s':'')+' left',1);return _f.apply(this,arguments)}const N=hamNext();if(!N){hamSay(hamNeed(),1);return}
  zapFire('weld',t);P.kick=1;const e=eye(),d=fwd(),p=e.map((v,i)=>v+d[i]*t);HAM.p+=.17/HAM.fit;if(Math.random()<.5)burst(p[0]/S,p[2]/S,p[1]-gY(p[0],p[2]),2,'spark',3);if(HAM.p<1)return;HAM.p=0;const[k]=N;if(!--pack[k])delete pack[k];(END.fit=END.fit||{})[k]=1;snd('c_fit',{at:p});const n=shpFit();burst(p[0]/S,p[2]/S,2.5,16,'built',4);
  if(n<3)toast(IT[k].n+' fitted. '+(3-n)+' to go'+(hamNext()?'':'. '+hamNeed()));else hamRise()}}
function hamRise(){const R=hamRest();hamSt().up=1;R.dm=0;HAM.st=null;HAM.lift={t:0,from:R};HAM.wreck=null;snd('w_tier');const c=hamAt();snd('d_boom_s',{at:[c[0]*S,2,c[1]*S]});toast('The Hammer flies again! It goes up into orbit and waits there. Call it at the HQ when you are ready to leave',1)}
// ---- the opening ----
// First MSH.len seconds in space and in the air (99-mothership.js). Then, counted from there: 0 to 5.5 s it brings the Anvil down, lets go at 6.4 and rises straight up.
// It turns only once it is clear of the Anvil, its tail engines light up fully when the turn is nearly done, it climbs away [gospel]; at HAM_HIT the tip of the arm, huge and far off, only grazes and splashes it [gospel]; it falls out of sight and burns on the horizon
// with a saved game its models come while you play: until they are here the opening waits (a minute at most, then there is none), it never plays without them
// If the page dies during the opening (a phone runs out of memory and loads it anew), the next game shows only the part over the ground, and after that none: the mark is only taken away when it ends or the page is left in the usual way
const HAM_MK='fs-intro',HAM_MV='2.91:',hamBad=(()=>{try{const v=localStorage.getItem(HAM_MK)||'';return v.startsWith(HAM_MV)?+v.slice(HAM_MV.length)||0:0}catch(e){return 0}})(),hamMark=on=>{try{if(on)localStorage.setItem(HAM_MK,HAM_MV+(hamBad+1));else if(hamBad)localStorage.setItem(HAM_MK,HAM_MV+hamBad);else localStorage.removeItem(HAM_MK)}catch(e){}};
addEventListener('pagehide',()=>{if(SHP.fly&&SHP.fly.intro)hamMark(0)});
const MSH_FILE='js/99-mothership-'+(SMALL?'lite':'data')+'.js';
const HAM_LATE=['js/99-hammer-data.js','js/99-tide-data.js',...(hamBad?[]:[MSH_FILE]),'hammer'],hamHere=()=>HAM.ok&&!!TXR.tex.hammer&&!!FOE.K.tide&&(MSH.gone||hamBad>0||mshReady());
// HAM_ARMK: how many times bigger the arm is drawn than it was made (112 m). HAM_ARMT: seconds of its one sweep and of the way back into its hole, HAM_GRZ of the way through it comes the blow, HAM_ARMP: where the tip of its longest lash is then, which brushes the belly [gospel, Dec 28: "tentacle tip should barely brush hammer - we do have to recover it after all"]: [along the blow, height, away from us], in its own metres (models/hq/tide.py prints it)
// HAM_FAR: how far out that is. HAM_CUT: from when to when the camera sits on the Hammer's flank. HAM_DOWN: seconds from the blow until it is behind the horizon, HAM_AWAY: [radians beside the strike, metres out]
const HAM_HIT=26,HAM_LEN=42,HAM_ARMK=20,HAM_ARMT=27,HAM_GRZ=.4356,HAM_ARMP=[23.7,102.9,3.3],HAM_FAR=2000,HAM_SIDE=.42,HAM_CUT=[15.7,21.4],HAM_DOWN=8,HAM_AWAY=[.55,4200];
// the way up: [height, metres away], t seconds after it came in
const hamUpW=t=>{const u=Math.max(0,t-6.4),c=Math.max(0,t-12.9),n=HAM_HIT-12.9;return[(u<2.6?1.3*u*u:8.8+6.76*(u-2.6))+(HAM_ARMP[1]*HAM_ARMK-55-6.76*n)*(c/n)**2,HAM_FAR*(c/n)**2.1]};
// the camera that stands still for the landing and the strike: [turned from the line Anvil to strike, metres away, metres up, looks this far beside the Anvil (radians), looks up]
// From left to right: where the Hammer goes down, the arm, the Anvil, none behind another [gospel, Jan 1: "tentacle emerges tangent right behind anvil, frame the action differently"]
const HAM_VIEW=[.68,37,1.5,-.59,.39];
function hamCam(D,g){const v=HAM_VIEW,c=[hq.cx*S,hq.cy*S];let best=null,bs=1e9;for(let i=-2;i<=5;i++){const a=D+PI+v[0]+i*.05,x=c[0]+Math.cos(a)*v[1],z=c[1]+Math.sin(a)*v[1],y=Math.max(g+v[2],gY(x,z)+v[2]);let s=Math.abs(i)*.6;
  for(let r=0;r<9;r++)for(const o of[-1,0,1]){const w=a+PI+o*.22,X=x+Math.cos(w)*(1+r*v[1]*.085),Z=z+Math.sin(w)*(1+r*v[1]*.085);s+=(o?2:4)*Math.min(3,Math.max(0,terrH(X,Z)+gY(X,Z)-y+.7))} // no stone between it and the Anvil
  if(s<bs){bs=s;const w=a+PI+v[3];best={cam:[x,z,y],look:[x+Math.cos(w)*100,y+Math.tan(v[4])*100,z+Math.sin(w)*100]}}}return best}
const HAM_SND=['space','horn','pass','slip','entry','stress','cloud','come','land','free','servo','burner','arm','whip','splash','fall','crash'].map(n=>'i_'+n);
// the camera sits on the climbing Hammer's right flank, behind the front thruster box, and looks forward past it
function hamSide(F,t,q){const M=hamAxes(q),n=k=>(.05*Math.sin(t*k)+.03*Math.sin(t*k*2.3+1)),at=o=>[0,1,2].map(i=>q.p[i]+M[0][i]*o[0]+M[1][i]*o[1]+M[2][i]*o[2]),e=at([-5.5+n(31),14.6+n(37),6.1+n(43)]),l=at([14,12.4,3.1]);
 F.cam=[e[0],e[2],e[1]];F.shake=Math.max(F.shake,.35);FOGK=.05;return l}
function hamIntro(say){if(hamBad>1){if(say)say();return}hamMark(1);const c=[hq.cx*S,hq.cy*S],g=gY(...c),D=hamDir()+HAM_SIDE,dx=Math.cos(D),dz=Math.sin(D),V=hamCam(D,g),cam=V.cam,yaw0=cam[0]<c[0]?PI:0,nx=yaw0?-1:1;let turn=((D-yaw0)%(2*PI)+3*PI)%(2*PI)-PI; // it comes in with its face to us
 const side=turn>=0?1:-1; // which way it leans while it turns
 const at=hamUpW,[hh,hd]=at(HAM_HIT),H=[c[0]+dx*hd,g+hh,c[1]+dz*hd],K=HAM_ARMK;
 // the blow (wx, wz) goes across the picture, towards where the Hammer falls; (nx_, nz_): from the arm to us
 const wx=dz,wz=-dx,nx_=-dx,nz_=-dz,A=[H[0]-wx*HAM_ARMP[0]*K-dx*HAM_ARMP[2]*K,H[2]-wz*HAM_ARMP[0]*K-dz*HAM_ARMP[2]*K],Ay=H[1]-38-HAM_ARMP[1]*K-gY(...A),G=A; // A: its foot, beyond the plain
 const far=[c[0]+Math.cos(D-HAM_AWAY[0])*HAM_AWAY[1],g-120,c[1]+Math.sin(D-HAM_AWAY[0])*HAM_AWAY[1]]; // out of sight behind the horizon: you have to go and look for it
 let ended=false;
 const end=()=>{if(ended)return;ended=true;cwOutRoll(Infinity,[cam[0],cam[1]]);hamMark(0);if(TXL.hold){TXL.hold=0;txNext()}removeEventListener('keydown',skip,true);removeEventListener('pointerdown',skip,true);HAM.pose=null;HAM.foe=null;HAM.drops=null;FOGK=1;FARK=450;mshFree();for(const v of[...(MSH.snds||[])])sndStop(v,.4);MSH.snds=[];setTimeout(()=>{if(!SHP.fly)sndDrop(HAM_SND)},1500);$('flyf').style.background='';flyStop();HQD.open=[1,1];if(say)say();toast('The Tide has knocked the <b>Hammer</b> out of the sky. It went down to the <b>'+hamWind()+'</b>. The <b>Anvil</b> is all you have now',1)};
 const skip=e=>{const F=SHP.fly;if(!F||e.repeat)return;e.stopPropagation();e.preventDefault();if(F.wait()){F.off=1;F.t=F.len}else if(F.t<F.len-.65)F.t=F.len-.65};addEventListener('keydown',skip,true);addEventListener('pointerdown',skip,true);
 const t0=performance.now();HQD.open=[0,0];cwOutRoll(-1,[cam[0],cam[1]]);if(SMALL)TXL.hold=1; // the files that can wait do, until it is over
 flyStart({len:MSH.len+HAM_LEN,sp:MSH.len,cam,dark:1,intro:1,space:mshScene,note:(isTouch()?'Tap':'Any key')+' to skip',done:end,wait(){const F=SHP.fly;if(F.off)return false;const snOk=sndNow(HAM_SND);if(hamHere()){if(F.go||snOk||!SND.ctx)F.go=1;else{F.sw=F.sw||performance.now();if(performance.now()-F.sw>5000)F.go=1}if(!F.go||!(F.warm>3))return true;if(!F.beg){F.beg=1;F.t=0}return false}for(const k of HAM_LATE)txWant(k);if(performance.now()-t0<60000)return true;F.off=1;F.t=F.len;return false},doors:t=>plS(7,8.4,t-MSH.len),run(F,dt){const w=F.wait(),s=(w?'Loading the opening. ':'')+F.note;if($('flyn').textContent!==s)$('flyn').textContent=s;const t=F.t-F.sp,ev=(k,f)=>{if(!F[k]&&t<HAM_LEN-.7){F[k]=1;f()}};let look;F.shake=Math.max(0,F.shake-dt*1.6);cwOutRoll(t,[cam[0],cam[1]]);HAM.foe=null;FARK=6500;F.cam=cam;FOGK=1-.95*plS(6.5,10,t);
  // the arm: its baked movement runs so that HAM_GRZ of it is the blow
  const T=HAM_ARMT,f=(t-HAM_HIT)/T+HAM_GRZ;if(f>0&&f<1){HAM.foe=[A[0],Ay,A[1],Math.atan2(wz,wx),f,0,0,0,1.1];{F.d=(F.d||0)+dt*(SMALL?12:26);while(F.d>1){F.d--;const a=Math.random()*6.283,q=wrR(.4,.54)*Math.max(.3,EF.day??1),v=wrR(20,70),r=wrR(.7,1.1)*13*K;hamDust(G[0]+Math.cos(a)*r+wx*300*f,G[1]+Math.sin(a)*r*.5+wz*300*f,Math.cos(a)*v,Math.sin(a)*v,wrR(8,30),wrR(6,10),90,wrR(190,300),[q,q*.86,q*.8],.4)}F.shake=Math.max(F.shake,.16+.22*plS(.23,.44,f)*(1-plS(.55,.8,f)))}}
  if(f>0)ev('rise',()=>{mshSnd('i_arm');hamBlast(G[0],G[1],2.4)});if(t>HAM_HIT-HAM_GRZ*HAM_ARMT+HAM_FAR/340)ev('wave',()=>{F.shake=1.1});if(f>.9)ev('gone',()=>hamBlast(G[0],G[1],1.3));if(t>HAM_HIT-3.2)ev('whip',()=>mshSnd('i_whip'));
  if(t<HAM_HIT){const s=1-Math.min(1,t/5.5),q=plS(9.5,13.5,t),[u,v]=at(t),burn=plS(12.7,13.7,t),climb=plS(12.9,15.2,t),drop=120*s**2.5,back=-46*s*s*nx,P0=[c[0]+back+dx*v,g+drop+u,c[1]+dz*v];HAM.pose={p:P0,yaw:yaw0+turn*q,pitch:.13*Math.min(1,s*2)-.06*burn*(1-climb)+.60*climb,roll:.17*Math.sin(q*PI)*side,k:t<5.5?.55+.45*Math.sin(Math.min(1,t/5.5)*PI):t<6.3?.3:Math.max(.45,1-.45*plS(13.5,15,t)),main:.10*plS(11,12.4,t)+.90*burn,g:plS(.8,3.6,t)*(1-plS(7.3,10,t)),big:1,haze:1-.6*plS(8.5,11.5,t),n:HAM.pose&&HAM.pose.n||0};SHP.off=t<5.5?[back,drop,0]:[0,0,0];
   if(t>=0)ev('come',()=>mshSnd('i_come'));if(t>9.3)ev('servo',()=>mshSnd('i_servo'));if(t>12.55)ev('burn',()=>{mshSnd('i_burner');F.shake=Math.max(F.shake,.9)});if(t>=5.5)ev('down',()=>{mshSnd('i_land');F.shake=1;for(let i=0,n=SMALL?44:130;i<n;i++){const a=i/n*6.283,q=wrR(.4,.56)*Math.max(.25,EF.day??1),v=wrR(14,34),r=wrR(0,3);hamDust(c[0]+Math.cos(a)*(5.5+r),c[1]+Math.sin(a)*(4.5+r),Math.cos(a)*v,Math.sin(a)*v,wrR(.4,3.4),wrR(4,8),2.2,wrR(6,12),[q,q*.8,q*.64],1.3);if(i%2)hamDirt(c[0]+Math.cos(a)*5,g,c[1]+Math.sin(a)*4,Math.cos(a),Math.sin(a),1.2,1)}});if(t>=6.3)ev('free',()=>mshSnd('i_free'));
   if(t>HAM_CUT[1]-1.5){F.tr=(F.tr||0)+dt*(SMALL?16:30);while(F.tr>1){F.tr--;const M=hamAxes(HAM.pose),q=.62*(.3+.7*(EF.day??1));hamPuff(0,hamP(HAM.pose,M,[-30-wrR(0,8),0,4]),[wrR(-2,2),wrR(-2,2),wrR(-2,2)],wrR(3,5),3,wrR(9,15),[q,q,q*1.05])}}
   F.last=HAM.pose}
  else{const w=t-HAM_HIT,b=F.last,u=Math.min(1,w/HAM_DOWN),kn=150*(1-Math.exp(-.9*w))*(1-u),e=u*(1.2-.2*u),cx=b.p[0]+(far[0]-b.p[0])*e+wx*kn,cy=b.p[1]+20*w-(b.p[1]+20*HAM_DOWN-far[1])*u*u,cz=b.p[2]+(far[2]-b.p[2])*e+wz*kn,spin=w*w/(w+1.2),q={p:[0,0,0],yaw:b.yaw+.55*spin*side,pitch:b.pitch-.42*w+.12*Math.sin(w*5),roll:b.roll+1.75*spin*side,k:Math.random()<.5?.7:.1,main:Math.random()<.5*Math.exp(-w*.5)?.8:0,dm:.12+.3*plS(.4,2,w),heat:1},M=hamAxes(q);q.p=[cx-M[2][0]*6,cy-M[2][1]*6,cz-M[2][2]*6];HAM.pose=w<HAM_DOWN?q:null;
   // the tip only brushes its belly: a sheet of liquid metal bursts over it, some of it stays on
   ev('hit',()=>{F.shake=1.2;const p=[H[0]-nx_*6,H[1]+4,H[2]-nz_*6];mshSnd('i_splash');SPT=1;dlFlash(p,300,[1,.45,.9],5,.5);if(zhReady()){zhSp('flash','b',p,[0,0,0],22,[1,.6,.95],.7,.3,true,1.6);for(let i=0;i<26;i++)zhSp('spark','st',p.slice(),[wx*20+zhV(30),zhV(22)+10,wz*20+zhV(30)],.4+zhR()*.4,[1,.6,.9],1,.6+zhR()*.9,true,0,.4)}SPT=0;
    HAM.drops=[];for(let i=0;i<(SMALL?24:44);i++){const a=Math.random()*6.283,v=wrR(4,24);HAM.drops.push({p:[p[0]+wrR(-5,5),p[1]-8+wrR(-4,3),p[2]+wrR(-5,5)],v:[wx*wrR(40,120)+Math.cos(a)*v*2,wrR(-10,90),wz*wrR(60,190)+Math.sin(a)*v*2],s:(wrR(.25,1)**2*2.1+.25)*3.4,k:i%3})}for(let i=0;i<8;i++)HAM.drops.push({on:[wrR(-11,12),wrR(-5.4,5.4),wrR(1.2,3.4)],s:wrR(.8,2.2),k:i%3})});
   if(w<HAM_DOWN){if(w>HAM_DOWN-5.7)ev('fail',()=>mshSnd('i_fall'));F.s=(F.s||0)+dt*44;while(F.s>1){F.s--;const s=wrR(.1,.17);hamPuff(0,[cx+wrR(-2,2),cy+wrR(-2,2),cz+wrR(-2,2)],[wrR(-1,1),wrR(0,1.5),wrR(-1,1)],wrR(6,9),wrR(9,13),wrR(24,42),[s,s,s]);if(w>.4&&Math.random()<.5)hamPuff(1,[cx,cy,cz].map(v=>v+wrR(-3,3)),[dx*20,wrR(-1,3),dz*20],wrR(.25,.6),9,15,null)}}
   // it went down behind the horizon: a glow, and later the thunder of it
   if(w>HAM_DOWN)ev('glow',()=>{if(zhReady()){SPT=1;zhSp('flash','b',[far[0],g+20,far[2]],[0,0,0],420,[1,.62,.34],.8,1.6,true,.5);SPT=0}hamBlast(far[0],far[2],3.2,-60)});if(w>HAM_DOWN+1.1)ev('crash',()=>{F.shake=.7;mshSnd('i_crash')})}
  look=V.look;if(HAM_CUT&&t>HAM_CUT[0]&&t<HAM_CUT[1])look=hamSide(F,t,HAM.pose);
  for(const d of HAM.drops||[])if(d.v){for(let i=0;i<3;i++)d.p[i]+=d.v[i]*dt;d.v[1]-=16*dt}return look}})}
const hamFx=dt=>{HAM.wreck=null;const q=HAM.pose,F=SHP.fly;if(q&&!q.dm&&F&&(q.k||0)>.1)F.shake=Math.max(F.shake,.3*q.k*Math.max(0,1-(q.p[1]-gY(q.p[0],q.p[2]))/45)); // the ground trembles under its blasts
 if(HAM.pose)hamJets(HAM.pose,dt)};
// a new game opens with it (not the tests, /?all, unless /?intro)
const hamOpens=()=>!!gl&&!!TXR.P&&FOE.ok&&RG.on&&(/[?&]intro\b/.test(location.search)||!TXL.all);
// ---- loading: before the start when there is no saved game, else in the background ----
function hamInit(){const K={};setInit('hammer',{hull:HAM_MESH[0][0],podf:HAM_MESH[0][1],podr:HAM_MESH[0][2],...Object.fromEntries(HAM_MESH[0].slice(3).map((m,i)=>['g'+i,m]))},HAM_MESH[1],K,'Hammer');HAM_MESH=null;HAM.ok=true;txWant('hammer')}
function hamArmInit(){const[h,B]=HAM_ARM,K=HAM_ARMK,bin=Uint8Array.from(atob(B),c=>c.charCodeAt(0)),w=h.nb*12*(h.F+h.D),bones=new Uint16Array(bin.buffer,h.b,w);
 // drawn K times as big: its corners by their scale, and where each bone stands (every fourth number, in half precision) with it
 h.scale*=K;const un=x=>{const e=x>>10&31,m=x&1023;return(x&32768?-1:1)*(e?2**(e-15)*(1+m/1024):2**-14*m/1024)},hf=v=>{const s=v<0?32768:0;v=Math.abs(v);if(v<2**-14)return s|Math.round(v*2**24);let e=Math.floor(Math.log2(v)),m=Math.round((v/2**e-1)*1024);if(m===1024){m=0;e++}return s|e+15<<10|m};for(let i=3;i<w;i+=4)bones[i]=hf(un(bones[i])*K);
 foeGrown('tide',{h,bin,bones,nerve:.012,walk:0,loop:1,z:1});Object.assign(FOE_SET.tide,{lod:[2600,4000,6000],mid:45*HAM_ARMK});HAM_ARM=null}
if(gl&&TXR.P){const now=!TXL.sv&&!TXL.all;if(now){TXL.first.add('hammer');}const go=(src,f)=>{if(!now)return txLateJs(src,f);txWait(txRetry(()=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>{e.remove();no(new Error('missing '+src))};document.head.appendChild(e)}).then(f),src))};go('js/99-hammer-data.js',hamInit);if(FOE.ok)go('js/99-tide-data.js',hamArmInit);if(!hamBad)go(MSH_FILE,mshInit)}
// ---- saving ----
{const _n=newGame;newGame=function(){HAM.k=0;HAM.g=null;HAM.p=0;HAM.lift=HAM.pose=HAM.wreck=null;return _n.apply(this,arguments)};
 const _t=svTerrain;svTerrain=function(){return{..._t(),hk:HAM.k}};const _s=svSetTerrain;svSetTerrain=function(t){HAM.k=t.hk||0;return _s(t)};
 // saves from before: it lies where nothing has been built. Whoever had fitted all three parts at the HQ has it in orbit already
 const _a=svApply;svApply=function(s){const w=s.world;HAM.g=null;HAM.p=0;HAM.lift=HAM.pose=HAM.wreck=null;if(w.terrain.hk===undefined){const B=[...w.blds,...w.wrecks.map(q=>q[0])].filter(Boolean),ck=CORE.k;CORE.k=w.terrain.ck||0;const ms=mapSeed;mapSeed=w.mapSeed;CORE.key='';let k=0;while(k<9){const c=hamSpot(w.mapSeed,k);if(!B.some(b=>Math.hypot(b.x-c[0],b.y-c[1])<70))break;k++}w.terrain.hk=k;CORE.k=ck;mapSeed=ms;CORE.key=''}
  const r=_a.apply(this,arguments);if(shpFit()===3)hamSt().up=1;return r}}
