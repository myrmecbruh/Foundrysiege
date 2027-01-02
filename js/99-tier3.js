// The tier 3 ground drones: Porter, Ram, Mule, Golem, Pilot, Overseer and Tinker. How they work is js/99-crew.js, this file adds the kinds and draws them.
// Looks [gospel] (user, Dec 28): the picks, the Golem as a crab, and claws on tentacles that "suck into the mounts when idle or holding": a shutter closes over an idle claw, one that holds something sits in its mount, and it comes out on its hose only to take or put down.
// The Tinker's legs [gospel] (user, Jan 1): "Option B but lose the decorative arms on the ring". What it carries works 3 times faster (x in CWT); its ring turns while that is at work.
// Numbers accepted for playtesting (user, Dec 28); speeds are the user's own. They can be edited in balance/game_stats.csv, so read CWT, don't type them. [slop]: turning, power while charging, all movement.
// Models: models/drone (tier3_game.py), js/99-tier3-data.js (Porter, Ram, Mule, shutters, hose) and js/99-tier3b-data.js (Golem, Pilot, Overseer) and js/99-tier3c-data.js (Tinker), loaded after the start; pictures tx/tier3t_*, tx/tier3u_*, tx/tier3v_*.
// ---------- the kinds ----------
{const K=(k,n,hp,turn,mw,chg,cap,eye,tm,i)=>{CWT[k]={n,hp,v:cwSpd(k),turn,mw,chg,T:180,cap,eye};CWT[k].rec={n,in:i,out:k,k:1,tm};cwKind(k)};
 K('porter','Porter',350,3,1.5,6,4,36,16,{ic:5,steel:5,quartz:5});K('ram','Ram',550,2.2,1.5,8,4,36,16,{ic:10,steel:5,quartz:2});K('mule','Mule',100,3,1.5,6,12,24,9,{ic:2,steel:5,quartz:5});
 K('golem','Golem',700,2.8,1.5,8,8,36,16,{proc:5,steel:10,quartz:20});K('pilot','Pilot',250,3.2,1,6,4,24,12,{proc:1,lam:3,cell:2});K('overseer','Overseer',600,3.2,1,8,4,36,16,{proc:5,lam:15,cell:2});
 K('tinker','Tinker',200,3.4,1,6,2,16,12,{proc:1,lam:2,cell:2});CWT.tinker.x=3}
// ---------- looks ----------
// the Golem's legs: hip, where the foot rests, thigh and shin; a: how far a foot steps, be: the least part of a step it stands, pr: its print, near: never closer to its middle
const T3_L={t:.34,s:.915,n:['gthigh','gshin'],a:.27,be:.34,pr:.13,near:.5,leg:[[75,60],[114,108],[153,154]].flatMap(([h,f],i)=>[1,-1].map(s=>{const P=(a,r,z)=>[s*Math.sin(a*PI/180)*r,Math.cos(a*PI/180)*r,z];return{h:P(h,.625,.61),f:P(f,.855,0),g:(i+(s>0?0:1))%2}}))};
// the Tinker's: hip, knee, ankle (e: in and up from the foot), sole. Crosswise pairs step together
const T3_LT={t:.5852,s:.5054,e:[.04,.365],n:['thip','tshin'],a:.34,be:.47,pr:.07,near:.32,leg:[30,150,232,308].map((q,i)=>{const P=(r,z)=>[Math.cos(q*PI/180)*r,Math.sin(q*PI/180)*r,z];return{h:P(.26,.31),f:P(.73,0),g:i%2}})};
// All in metres: right, forward, up. set: its pictures; b: body; wh: wheels; bx, by: where the ground is measured; mt: the claws' mounts [place, way out, size, where it reaches down if not straight out]; lamp: forward, up; sus: how far a wheel follows the ground by itself
const T3F={d:34},T3K={},T3=(()=>{const M=(w,...L)=>L.flatMap(([p,d,t])=>[-1,1].map(s=>[[s*p[0],p[1],p[2]],zhN([s*d[0],d[1],d[2]]),w,t&&[s*t[0],t[1]]])),W=(x,ys,z,r,m)=>ys.flatMap(y=>[[x,y,z,r,m],[-x,y,z,r,m]]);return{
 porter:{set:'tier3t',b:'oneb',wh:W(.335,[.43,-.41],.21,.205,'wpor'),sus:.03,bx:.335,by:.42,mt:M(.85,[[.127,.133,.436],[.498,0,.867]],[[.106,.389,.403],[.491,.13,.861]]),lamp:[.6,.4]},
 ram:{set:'tier3t',b:'twob',wh:[],tr:1,bx:.355,by:.5,mt:[...M(.85,[[.182,0,.439],[.937,0,.349]]),...M(.8,[[.109,-.627,.458],[.402,-.865,.302]])],lamp:[.9,.5]},
 mule:{set:'tier3t',b:'mfront',wh:W(.275,[0],.19,.185,'wmul'),cart:.645,bx:.275,by:.22,mt:M(1,[[.164,.142,.585],[.728,.1,.678]],[[.164,-.142,.585],[.728,-.1,.678]]),lamp:[.95,.45]},
 golem:{set:'tier3u',b:'gbody',wh:[],legs:T3_L,bx:.6,by:.6,mt:M(.74,[[.2551,.5007,.645],[.45,.882,-.139]],[[.4241,.3687,.645],[.747,.65,-.139]],[[.1952,.4187,.45],[.333,.714,-.616]],[[.369,.278,.45],[.629,.474,-.616]]),lamp:[.7,.7]},
 pilot:{set:'tier3u',b:'pbody',wh:W(.38,[.54,-.54],.19,.185,'wpil'),sus:.03,bx:.38,by:.54,mt:M(.72,[[.112,.29,.59],[.62,.67,.41],[.17,.98]],[[.123,-.322,.573],[.752,-.601,.271],[.17,-.98]]),lamp:[.5,.9]},
 overseer:{set:'tier3u',b:'obody',wh:W(.485,[.6,-.6],.175,.17,'wove'),sus:.02,bx:.485,by:.6,mt:M(.82,[[.12,.452,.795],[.602,.431,.672],[.2,1.1]],[[.124,-.45,.784],[.539,-.629,.559],[.2,-1.1]]),lamp:[.6,.8]},
 tinker:{set:'tier3v',b:'tbody',wh:[],legs:T3_LT,ring:.68,bx:.45,by:.45,mt:M(.74,[[.127,.233,.282],[.48,.869,.12],[.2,.62]]),lamp:[.3,.3]}}})();
// the Ram's front tread, the middle of each link; the one behind it is the same .61 further back
const T3_TR=[[-.02,.105],[-.0046,.0563],[.0358,.0252],[.087,.0201],[.1388,.0201],[.1906,.0201],[.2424,.0201],[.2942,.0201],[.346,.0208],[.3923,.0422],[.4179,.0864],[.4136,.1372],[.3842,.1796],[.3518,.22],[.3195,.2605],[.2872,.301],[.2546,.3413],[.2094,.3644],[.1598,.3533],[.1246,.3157],[.0922,.2752],[.0599,.2347],[.0275,.1943],[-.0046,.1537]];
if(gl&&TXR.P){txLateJs('js/99-tier3-data.js',()=>setInit('tier3t',T3M,T3B64,T3K,'tier 3 drones'));txLateJs('js/99-tier3b-data.js',()=>setInit('tier3u',T3N,T3C64,T3K,'tier 3 drones'));txLateJs('js/99-tier3c-data.js',()=>setInit('tier3v',T3O,T3D64,T3K,'tier 3 drones'))}
// a frame at p in A with the axes x, y, z (each as long as the thing is to be stretched)
function t3F(A,p,x,y,z){const B=txAdd(A,p);for(let r=0;r<3;r++){const m=v=>A[r]*v[0]+A[3+r]*v[1]+A[6+r]*v[2];B[r]=m(x);B[3+r]=m(y);B[6+r]=m(z)}return B}
const v3x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],v3d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],v3m=(a,k)=>a.map(v=>v*k),v3a=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k);
// a piece of length L (along its own y) from p to q, its x as near to s as it can be, w thick
function t3Span(A,p,q,L,s,w=1){const d=v3a(q,p,-1),l=Math.hypot(...d)||1e-6,y=v3m(d,1/l),x=zhN(v3a(s,y,-v3d(s,y))),z=v3x(x,y);return t3F(A,p,v3m(x,w),v3m(y,l/L),v3m(z,w))}
// ---------- one claw on its tentacle ----------
// u: -1 gone behind its shutter, 0 sitting in its mount with what it holds, 1 out at the thing it takes; f: how far its fingers are open. Gives the place of the claw
function t3Claw(A,m,u,f,p){const[P0,d,w,t0]=m,o=Math.hypot(d[0],d[1])||1,h=[d[0]/o,d[1]/o,0];
 if(u<-.47){const y=zhN([-d[0]*d[2],-d[1]*d[2],1-d[2]*d[2]]),M=t3F(A,P0,v3m(v3x(y,d),w),v3m(y,w),v3m(d,w));if(u<-.98){p('shut',M);return null}for(let k=0;k<6;k++)p('blade',txSpin(txSpin(txSpin(M,2,[0,0,0],(k*60+30)*PI/180),1,[.078,0,.005],-3*(u+1)),2,[0,0,0],-PI/6))}
 if(u<-.7)return null;const T=t0?[t0[0],t0[1],t0[2]??.36]:[P0[0]+h[0]*.45,P0[1]+h[1]*.45,.36],q=Math.max(0,u),e=q*q*(3-2*q),r=Math.hypot(...v3a(T,P0,-1)),S0=v3a(P0,d,.012*w+Math.min(0,u)*.44),C0=v3a(S0,d,r*.6),c=i=>(1-e)**2*S0[i]+2*e*(1-e)*C0[i]+e*e*T[i],E=[c(0),c(1),c(2)];
 const z=zhN([-d[0]*(1-e),-d[1]*(1-e),-d[2]*(1-e)+e]),y=zhN(v3a(h,z,-v3d(h,z))),s=.94*w,W=t3F(A,E,v3m(v3x(y,z),s),v3m(y,s),v3m(z,s));
 if(e>.02){const a=v3a(P0,d,-.03),R=Math.hypot(...v3a(E,P0,-1)),b=v3a(P0,d,R*.55),g=v3a(E,z,R*.5),N=R>.3?8:4;let l=a;for(let i=1;i<=N;i++){const t=i/N,n=1-t,k=[0,1,2].map(j=>n*n*n*a[j]+3*n*n*t*b[j]+3*n*t*t*g[j]+t*t*t*E[j]);p('hose',t3Span(A,l,k,.2,Math.abs(h[0])<.7?[1,0,0]:[0,1,0],w));l=k}}
 if(txOK('imp')){const G=B=>txPut(IMK.iclaw,B,1,p.g,p.hit,2);G(W);for(let i=0;i<3;i++)txPut(IMK.ifing,txSpin(txAdd(txSpin(W,2,[0,0,0],PI/3+i*PI*2/3),IM.H),0,[0,0,0],f),1,p.g,p.hit,2)}return W}
// all claws of a body at O, the first of them number i0. st: {n: how many hold something, go: one is at work, dt, sh: all shut (a drone on the stocks)}
function t3Claws(d,O,mt,i0,st,p){const tw=d._tow&&!st.far?cwTowAt(d,O,mt,i0):null;mt.forEach((m,j)=>{const i=i0+j,tow=tw&&tw[0]===j,full=i<st.n&&!tow,act=tow||st.go&&(i===st.n||i===st.n-1),U=d._cu,F=d._cf;if(st.far){if(full)cwLoad(t3F(O,v3a(m[0],m[1],.2),[1,0,0],[0,1,0],[0,0,1]),d.ld,[0,0,0]);return}
  const to=(L,v,k)=>{const o=L[i]??v;L[i]=o+Math.max(-k,Math.min(k,v-o))};to(U,act?1:full?0:-1,st.dt*5);to(F,tow?.05:full&&!act?0:act?.35:-.3,st.dt*3);const C=t3Claw(O,tow?[m[0],m[1],m[2],tw[1]]:m,U[i],F[i],p);if(full&&C)cwLoad(C,d.ld,[0,0,-.172])})}
// ---------- treads and legs ----------
// the links of both treads on one side, rolled s metres
function t3Tread(A,x,s,p){const L=T3_TR,N=L.length,a=(((-s/.0519)%N)+N)%N,j=Math.floor(a),f=a-j,P=i=>L[((i%N)+N)%N];for(let i=0;i<N;i++){const q=P(i+j),r=P(i+j+1),u=P(i+j-1),v=P(i+j+2),y=q[0]+(r[0]-q[0])*f,z=q[1]+(r[1]-q[1])*f,g=Math.atan2(-((r[1]-u[1])*(1-f)+(v[1]-q[1])*f),-((r[0]-u[0])*(1-f)+(v[0]-q[0])*f));
 for(const o of[0,-.61])p('rlink',txSpin(txAdd(A,[x,y+o,z]),0,[0,0,0],g))}}
// a leg from its hip to a foot, both in the body's space. The knee points up and out
function t3Leg(A,L,h,f,p){const{t,s,n:N}=L;let F0;if(L.e){/* the Tinker's third link stands nearly upright on its sole */const o=Math.hypot(f[0]-h[0],f[1]-h[1])||1,i=L.e[0]/o;F0=[f[0],f[1],f[2]+.045];p('tsole',txAdd(A,f));f=[f[0]-(f[0]-h[0])*i,f[1]-(f[1]-h[1])*i,f[2]+.045+L.e[1]]}const v=v3a(f,h,-1);let D=Math.hypot(...v);const u=v3m(v,1/D);if(D>(t+s)*.99){D=(t+s)*.99;f=v3a(h,u,D)}D=Math.max(s-t+.001,D);let n=zhN([-u[0]*u[2],-u[1]*u[2],1-u[2]*u[2]]);const o=Math.hypot(v[0],v[1])||1;if(n[2]<=0&&n[0]*v[0]+n[1]*v[1]<0)n=v3m(n,-1);
 const c=(t*t-s*s+D*D)/2/D,k=v3a(v3a(h,u,c),n,Math.sqrt(Math.max(0,t*t-c*c))),x=[v[1]/o,-v[0]/o,0];p(N[0],t3Span(A,h,k,t,x));p(N[1],t3Span(A,k,f,s,x));if(F0)p('tfoot',t3Span(A,f,F0,Math.hypot(...L.e),x))}
// Feet in two groups: three and three, or the Tinker's crosswise pairs. A foot on the ground stays where it is; once it is its group's turn it is lifted and set down ahead of where the body will be. The faster it goes, the shorter the feet stay down.
// Where a foot comes down it leaves a print, throws up what lies there and wears the ground
function t3Feet(d,LG,A,G,dt,D){const c=Math.cos(d.h),s=Math.sin(d.h),W=(x,y)=>[d.x+c*y-s*x,d.z+s*y+c*x],L=LG.leg;let g=d._g6;if(!g||Math.hypot(d.x-g.x,d.z-g.z)>3)g=d._g6={x:d.x,z:d.z,h:d.h,vx:0,vz:0,w:0,ph:0,F:L.map(l=>{const q=W(l.f[0],l.f[1]);return{x:q[0],z:q[1],y:G(l.f[0],l.f[1]),s:0}})};
 if(dt>0){const k=Math.min(1,dt*12);g.vx+=((d.x-g.x)/dt-g.vx)*k;g.vz+=((d.z-g.z)/dt-g.vz)*k;g.w+=(Math.atan2(Math.sin(d.h-g.h),Math.cos(d.h-g.h))/dt-g.w)*k;g.x=d.x;g.z=d.z;g.h=d.h;
  const V=Math.hypot(g.vx,g.vz),sp=V+Math.abs(g.w)*.85,be=Math.max(LG.be,.62-.03*sp),a=LG.a,off=Math.max(...L.map((l,i)=>{const q=W(l.f[0],l.f[1]);return Math.hypot(q[0]-g.F[i].x,q[1]-g.F[i].z)})),f=sp<.15&&off<.07&&!g.F.some(q=>q.s)?0:Math.max(1.3,sp*be/2/a);g.ph=(g.ph+f*dt)%1;const Ts=f?(1-be)/f:1;
  L.forEach((l,i)=>{const q=g.F[i],ph=(g.ph+l.g*.5)%1,up=f>0&&ph>be;if(up){const t=(ph-be)/(1-be),left=(1-t)*Ts+be/f/2,r=W(l.f[0],l.f[1]),wx=g.vx-g.w*(r[1]-d.z),wz=g.vz+g.w*(r[0]-d.x);if(!q.s){q.s=1;q.a=[q.x,q.z,q.y]}const e=t*t*(3-2*t),X=r[0]+wx*left,Z=r[1]+wz*left;q.x=q.a[0]+(X-q.a[0])*e;q.z=q.a[1]+(Z-q.a[1])*e;const gy=gY(q.x,q.z)+cwH(d,q.x,q.z);q.y=Math.max(gy,q.a[2]+(gy-q.a[2])*e)+Math.sin(PI*t)*(.1+.012*sp)}
   else if(q.s){q.s=0;q.y=gY(q.x,q.z)+cwH(d,q.x,q.z);if(D<TK.far&&!d.l&&EF.ok&&tkFree(q.x,q.z)){const m=efGround(q.x,q.z);if(m.p)efPrint({pr:1,half:LG.pr,life:80},q.x,q.z,d.h,m.p*.9);efStepFx(m,q.x,q.z,.1+.02*V);wrAdd(q.x,q.z,3)}}})}
 const X=A.slice(0,3),F=A.slice(3,6),U=A.slice(6,9);return g.F.map((q,i)=>{const v=[q.x-A[9],q.y-A[10],q.z-A[11]],b=[v3d(v,X),v3d(v,F),v3d(v,U)],l=L[i],r=Math.hypot(b[0],b[1]),o=q.s?1.05:1;/* never under its own body */return r<LG.near?[l.f[0],l.f[1],b[2]]:[b[0]*o,b[1]*o,b[2]]})}
// ---------- a whole drone ----------
const t3P=(g,hit,s=2)=>{const p=(q,B)=>txPut(T3K[q],B,1,g,hit,s);p.g=g;p.hit=hit;return p};
function t3Draw(d,D,k){const m=T3[d.k],far=D>T3F.d;if(!txOK(m.set)||!far&&!txOK('tier3t'))return;const now=performance.now()/1000,dt=paused?0:Math.min(.1,now-(d._3t||now));d._3t=now;d._cu=d._cu||[];d._cf=d._cf||[];
 const e=Math.min(1,k),hit=d.hit>0?.55:0,g=d.e>0?1:.05,p=t3P(g,hit,cwLamp(d)),K=d._kc=d._kc||[{},{},{}],cr=d.l||cwRamp(0,...cwTile(d)),st={n:d.ld?Math.min(d.ld.n,cwT(d).cap):0,go:d._ld>0||time<(d._rch||0),dt,far};
 if(!paused){const w=(d.v||0)/60,u=(d._tr||0)*m.bx/60;d._mr=((d._mr||0)+w-u)%1e4;d._ml=((d._ml||0)+w+u)%1e4}
 // where a body at x, z looking h stands on the ground. q keeps what is smoothed
 const stand=(x,z,h,q)=>{const c=Math.cos(h),s=Math.sin(h),R0=[-s,c],G=(a,b)=>{const X=x+c*b+R0[0]*a,Z=z+s*b+R0[1]*a;return gY(X,Z)+cwH(d,X,Z)},hw=[[1,1],[-1,1],[1,-1],[-1,-1]].map(([a,b])=>G(a*m.bx,b*m.by)),mean=(hw[0]+hw[1]+hw[2]+hw[3])/4,to=(n,v)=>q[n]=(q[n]||0)+(Math.max(-.7,Math.min(.7,v))-(q[n]||0))*e;
  q._y=q._y===undefined||Math.abs(q._y-mean)>1.5?mean:q._y+(mean-q._y)*e;to('_pi',(hw[0]+hw[1]-hw[2]-hw[3])/4/m.by);to('_ro',(hw[0]+hw[2]-hw[1]-hw[3])/4/m.bx);const F=zhN([c,q._pi,s]),U=zhN([-c*q._pi-R0[0]*q._ro,1,-s*q._pi-R0[1]*q._ro]),X=zhN(v3x(F,U));return{A:[...X,...F,...U,x,q._y,z],G}};
 const wheels=(A,G,q)=>m.wh.forEach(([x,y,z,r,w],i)=>{const s=x>0?1:-1,roll=(s>0?d._mr:d._ml)||0;let up=0;if(m.sus&&!far){const v=Math.max(-m.sus,Math.min(m.sus,G(x,y)-A[10]-A[4]*y-A[1]*x));up=q['w'+i]=(q['w'+i]||0)+(v-(q['w'+i]||0))*Math.min(1,e*2.5)}p(w+(far?'f':''),txSpin(txSpin(txAdd(A,[x,y,z+up]),2,[0,0,0],s<0?PI:0),0,[0,0,0],-s*(roll/r%6.2832)))});
 if(m.cart){ // the Mule: three carts on a string, each on its own bit of ground. In a bend the first turns in and the last swings out
  const bt=Math.max(-.45,Math.min(.45,(d._tr||0)*.22+(d._q?d._q.g*.012:0)));d._bd=(d._bd||0)+(bt-(d._bd||0))*Math.min(1,e*.7);const C=[0,1,-1].map(i=>{const h=d.h+i*d._bd,j=m.cart/2,x=d.x+i*j*(Math.cos(d.h)+Math.cos(h)),z=d.z+i*j*(Math.sin(d.h)+Math.sin(h));return stand(x,z,h,i?K[i+1]:d)}),O=[cwRide(d,C[0].A,D)];
  for(const i of[1,2]){const q=d._q;let B=C[i].A;if(q&&O[0]!==C[0].A){const s=i===1?1:-1,M=[0,0,.35],y=q.y*(s>0?.9:.7);B=txSpin(txSpin(B,0,M,q.p*(s>0?1:-.6)),1,M,q.r*(s>0?.8:1.15));for(let r=0;r<3;r++)B[9+r]+=C[i].A[6+r]*y}O[i]=B}
  for(const i of[1,0,2]){p((i===1?'mfront':'mcart')+(far?'far':''),O[i]);wheels(C[i].A,C[i].G,K[1])}
  if(!far)for(const[a,b]of[[1,0],[0,2]]){const s=txAdd(O[a],[0,-.19,.44]),t=txAdd(O[b],[0,.19,.44]),f=[t[9]-s[9],t[10]-s[10],t[11]-s[11]],l=Math.hypot(...f)||1,I=[1,0,0,0,1,0,0,0,1,(s[9]+t[9])/2,(s[10]+t[10])/2,(s[11]+t[11])/2],y=v3m(f,1/l),x=zhN(v3a(O[a].slice(0,3),y,-v3d(O[a].slice(0,3),y)));p('mlink',t3F(I,[0,0,0],x,v3m(y,l/.26),v3x(x,y)))}
  [1,0,2].forEach((i,j)=>t3Claws(d,O[i],m.mt,j*4,st,p));anDraw(d,O[2],D,g,hit)}
 else{const{A,G}=stand(d.x,d.z,d.h,d),O=cwRide(d,A,D);p(m.b+(far?'far':''),O);anDraw(d,O,D,g,hit);bkDraw(d,O,hit,g);if(!far||!m.legs)wheels(A,G,K[0]);if(m.tr&&!far){t3Tread(A,.355,d._mr||0,p);t3Tread(A,-.355,d._ml||0,p)}
  if(m.legs&&!far)t3Feet(d,m.legs,O,G,dt,D).forEach((f,i)=>t3Leg(O,m.legs,m.legs.leg[i].h,f,p));if(m.ring&&!far){const on=(d.mods||[]).some(q=>!q.ghost&&!q.ko&&q.on);d._rw=(d._rw||0)+((on?2.4:0)-(d._rw||0))*Math.min(1,dt*3);d._ra=((d._ra||0)+d._rw*dt)%6.2832;p('tring',txSpin(txAdd(O,[0,0,m.ring]),2,[0,0,0],d._ra))};t3Claws(d,O,m.mt,0,st,p)}
 if(!cr)mkShade(d.k,d.x,d.z,d.h,1);const c=Math.cos(d.h),s=Math.sin(d.h);if(D<50&&d.e>0)dlHold([d.x+c*(m.lamp[0]+1.6),d._y+m.lamp[1],d.z+s*(m.lamp[0]+1.6)],4.5,[1,.88,.62],.38)}
for(const k in T3){CW_DR[k]=t3Draw;MK_SH[k]=[1.6,.8]}
// ---------- one that is still being built in the Droneworks, at A, by how far it is ----------
{const _t=t2Part;t2Part=function(k,A,u){const m=T3[k];if(!m)return _t(k,A,u);if(!txOK(m.set)||!txOK('tier3t'))return;const p=t3P(.05,0),s=m.legs===T3_L?.9:1,B=A.slice();for(let i=0;i<9;i++)B[i]*=s;
 const body=(O,q,n)=>{p(q,O);if(u>.3)for(const[x,y,z,r,w]of m.wh)p(w,txSpin(txAdd(O,[x,y,z]),2,[0,0,0],x>0?0:PI));m.mt.forEach((c,i)=>{if(u>.6+.35*(i+n)/12)t3Claw(O,c,-1,0,p)})};
 if(m.cart)[0,1,-1].forEach((i,j)=>{if(u>j*.3)body(txAdd(B,[0,i*m.cart,0]),i>0?'mfront':'mcart',j*4)});else body(B,m.b,0);if(m.tr&&u>.3)for(const x of[1,-1])t3Tread(B,x*.355,0,p);if(m.legs)m.legs.leg.forEach((l,i)=>{if(u>.3+.05*i)t3Leg(B,m.legs,l.h,l.f,p)});if(m.ring&&u>.55)p('tring',txAdd(B,[0,0,m.ring]))}}
// ---------- the Droneworks builds them from tier 3 on ----------
for(const k in T3){DWK.kinds.push(k);DWK.tier[k]=3}
// ---------- what a Tinker carries works faster: CWT.x times as much time goes by for it ----------
const cwX=d=>CWT[d.k].x||1;{const _f=frameUpd;frameUpd=function(b,dt){return _f.call(this,b,b.dr?dt*cwX(b.dr):dt)} // the Mender and the gun: 99-backs.js
}
