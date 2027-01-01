// The tier 2 drones: Salamander, Journeyman and Pig. How they work is js/99-crew.js, this file adds the kinds and draws them. Models: models/drone (tier2_game.py), js/99-tier2-data.js, tx/tier2_*.
// ---------- the kinds ----------
Object.assign(CWT,{
 salam:{n:'Salamander',hp:200,v:cwSpd('salam'),turn:4.2,mw:1.5,chg:6,T:180,cap:2,eye:24},
 journ:{n:'Journeyman',hp:250,v:cwSpd('journ'),turn:3,mw:1.5,chg:6,T:180,cap:4,eye:24},
 pig:{n:'Pig',hp:350,v:cwSpd('pig'),turn:2.6,mw:2,chg:8,T:180,cap:2,eye:36}});
CWT.salam.rec={n:'Salamander',in:{ic:5,arm:1},out:'salam',k:1,tm:6};CWT.journ.rec={n:'Journeyman',in:{ic:5,arm:10,wire:10},out:'journ',k:1,tm:12};CWT.pig.rec={n:'Pig',in:{ic:10,arm:10,wire:10},out:'pig',k:1,tm:12};
for(const k of['salam','journ','pig'])cwKind(k);
// [gospel] (user, Dec 30): the Pig is made at the Assembler too, by the same recipe, so it comes sooner than the Droneworks
if(!CW_OFF)REC.push(CWT.pig.rec);
// ---------- looks ----------
// wh: wheels [right, forward, up, radius, mesh, both sides alike]; bx, by: where the ground is measured; arms: root, elbow and wrist joint in rest, turn of the claw, thickness; reach: how far the claw goes forward and down to take something; lamp: forward, up
const T2F={d:34},T2K={},T2={      // T2F.d: from how far the simple versions are shown
 salam:{b:'s',wh:[[0,.66,.195,.19,'sfront',1],[.295,-.3,.255,.25,'srear'],[-.295,-.3,.255,.25,'srear']],bx:.3,by:.5,arms:[[[-.11,.1,.38],[-.22,.17,.51],[-.275,.3,.435],PI/4,.88],[[.11,.1,.38],[.22,.17,.51],[.275,.3,.435],PI/4,.88]],lamp:[.45,.5]},
 journ:{b:'j',wh:[-.32,0,.32].flatMap(y=>[[.275,y,.142,.135,'jwheel'],[-.275,y,.142,.135,'jwheel']]),sus:.07,bx:.275,by:.32,arms:[[1,1],[-1,1],[1,-1],[-1,-1]].map(([s,q])=>[[s*.135,q*.395,.48],[s*.23,q*.49,.63],[s*.33,q*.6,.51],PI/4,.85]),lamp:[.6,.35]},
 pig:{b:'p',wh:[],tr:{x:.355,a:-.35,b:.33,r:.145,z:.167,n:38},bx:.355,by:.35,arms:[[[-.165,.275,.535],[-.23,.44,.67],[-.22,.67,.51],PI/2,1.1],[[.165,.275,.535],[.23,.44,.67],[.22,.67,.51],PI/2,1.1]],lamp:[1.5,.2]}};
for(const k in T2)for(const a of T2[k].arms){const[R,E,Q]=a,D=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);a.L=[D(R,E),D(E,Q)];const o=Math.hypot(Q[0]-R[0],Q[1]-R[1]);a.o=[(Q[0]-R[0])/o,(Q[1]-R[1])/o]}
try{if(gl&&TXR.P)setInit('tier2',T2M,T2B64,T2K,'tier2')}catch(e){console.error('tier 2 drones off:',e)}
// a link from p to q in the body's space, its back up; the mesh is .2 long along forward
function t2Link(A,p,q,w){const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)||1e-6,y=d.map(v=>v/l),n=Math.hypot(y[0],y[1])||1e-6,x=[y[1]/n,-y[0]/n,0],z=[x[1]*y[2],-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],B=new Array(12),P=txAdd(A,p);
 for(let r=0;r<3;r++){const m=v=>A[r]*v[0]+A[3+r]*v[1]+A[6+r]*v[2];B[r]=m(x)*w;B[3+r]=m(y)*l/.2;B[6+r]=m(z)*w;B[9+r]=P[9+r]}return B}
// the elbow for a hand at q: two links of fixed length, bent upwards. Moves q in when it is out of reach
function t2Elbow(a,q){const R=a[0],[l,m]=a.L,d=[q[0]-R[0],q[1]-R[1],q[2]-R[2]];let D=Math.hypot(...d);const M=(l+m)*.995,k=D>M?M/D:1;for(let i=0;i<3;i++){d[i]*=k;q[i]=R[i]+d[i]}D=Math.max(Math.abs(l-m)+.001,D*k);
 const s=(l*l-m*m+D*D)/2/D,h=Math.sqrt(Math.max(0,l*l-s*s)),u=d.map(v=>v/D),o=a.o,c=Math.hypot(u[0],u[1]),f=c>.05?[u[0]/c,u[1]/c]:o,g=u[2];return[R[0]+u[0]*s-f[0]*g*h,R[1]+u[1]*s-f[1]*g*h,R[2]+u[2]*s+c*h]}
// one arm. u: 0 at rest, 1 down at the thing it takes; f: how far its fingers are open (radians). Gives the place of its claw
function t2Arm(A,a,u,f,p,far){const Q=a[2],q=[Q[0]+a.o[0]*.06*u,Q[1]+a.o[1]*.06*u,Q[2]-(Q[2]-.36)*u],C=txSpin(p.sw?txSpin(txSpin(txAdd(A,q),0,[0,0,0],p.sw[0]),1,[0,0,0],p.sw[1]):txAdd(A,q),2,[0,0,0],a[3]);for(let i=0;i<9;i++)C[i]*=.94;const W=txAdd(C,[0,.035,-.085]);if(far)return W;
 const e=t2Elbow(a,q);p('alow',t2Link(A,a[0],e,a[4]));p('atop',t2Link(A,e,q,a[4]));const G=txOK("imp")?B=>txPut(IMK.iclaw,B,1,p.g,p.hit,2):0;if(G){G(W);for(let i=0;i<3;i++)txPut(IMK.ifing,txSpin(txAdd(txSpin(W,2,[0,0,0],PI/3+i*PI*2/3),IM.H),0,[0,0,0],f),1,p.g,p.hit,2)}return W}
// the links of a tread, s metres along
function t2Tread(A,t,x,s,p){const L=t.b-t.a,c=PI*t.r,per=2*(L+c);for(let i=0;i<t.n;i++){let d=(per*i/t.n+s)%per;if(d<0)d+=per;let y,z,a;if(d<L){y=t.a+d;z=t.z-t.r;a=PI}else if(d<L+c){const q=(d-L)/t.r;y=t.b+Math.sin(q)*t.r;z=t.z-Math.cos(q)*t.r;a=PI+q}else if(d<2*L+c){y=t.b-(d-L-c);z=t.z+t.r;a=0}else{const q=(d-2*L-c)/t.r;y=t.a-Math.sin(q)*t.r;z=t.z+Math.cos(q)*t.r;a=q}
 p('plink',txSpin(txAdd(A,[x,y,z]),0,[0,0,0],a))}}
function t2Draw(d,D,k){if(!txOK('tier2'))return;const m=T2[d.k],c=Math.cos(d.h),s=Math.sin(d.h),R0=[-s,c],G=(a,b)=>{const x=d.x+c*b+R0[0]*a,z=d.z+s*b+R0[1]*a;return gY(x,z)+cwH(d,x,z)},e=Math.min(1,k),far=D>T2F.d,hw=[[1,1],[-1,1],[1,-1],[-1,-1]].map(([a,b])=>G(a*m.bx,b*m.by));
 const mean=(hw[0]+hw[1]+hw[2]+hw[3])/4,to=(q,v,w=1)=>d[q]=(d[q]||0)+(v-(d[q]||0))*Math.min(1,e*w),lim=v=>Math.max(-.7,Math.min(.7,v));d._y=d._y===undefined||Math.abs(d._y-mean)>1.5?mean:d._y+(mean-d._y)*e;to('_pi',lim((hw[0]+hw[1]-hw[2]-hw[3])/4/m.by));to('_ro',lim((hw[0]+hw[2]-hw[1]-hw[3])/4/m.bx));
 const F=zhN([c,d._pi,s]),U=zhN([-c*d._pi-R0[0]*d._ro,1,-s*d._pi-R0[1]*d._ro]),X=zhN([F[1]*U[2]-F[2]*U[1],F[2]*U[0]-F[0]*U[2],F[0]*U[1]-F[1]*U[0]]),A=[...X,...F,...U,d.x,d._y,d.z],O=cwRide(d,A,D);
 // how far the right and the left side have rolled, in metres
 if(!paused){const w=(d.v||0)/60,u=(d._tr||0)*m.bx/60;d._mr=((d._mr||0)+w-u)%1e4;d._ml=((d._ml||0)+w+u)%1e4}
 const hit=d.hit>0?.55:0,g=d.e>0?1:.05,p=(q,B)=>txPut(T2K[q],B,1,g,hit,2);p.g=g;p.hit=hit;p.sw=d._q&&!far?d._q.sw:0;p(m.b+(far?'far':'body'),O);bkDraw(d,O,hit,g);
 for(let i=0;i<m.wh.length;i++){const[x,y,z,r,q,both]=m.wh[i],sd=both?0:x>0?1:-1,roll=(sd>0?d._mr:sd<0?d._ml:(d._mr+d._ml)/2)||0;let up=0;if(m.sus&&!far){const v=Math.max(-m.sus,Math.min(m.sus,G(x,y)-d._y-F[1]*y-X[1]*x)),K='_w'+i;up=to(K,v,2.5)}
  p(q+(far?'f':''),txSpin(txSpin(txAdd(A,[x,y,z+up]),2,[0,0,0],sd<0?PI:0),0,[0,0,0],(sd<0?1:-1)*(roll/r%6.2832)))}
 if(m.tr&&!far){t2Tread(A,m.tr,m.tr.x,-(d._mr||0),p);t2Tread(A,m.tr,-m.tr.x,-(d._ml||0),p)}
 // one item to a claw: the first empty claw takes, the last full one gives
 const n=d.ld?Math.min(d.ld.n,m.arms.length):0,go=d._ld>0||time<(d._rch||0),C=[];
 m.arms.forEach((a,i)=>{const full=i<n,act=go&&(i===n||i===n-1),U='_u'+i,Fg='_f'+i;if(!paused){to(U,act?1:0,1.5);to(Fg,full?0:act?.35:-.3,1.5)}C[i]=t2Arm(O,a,d[U]||0,d[Fg]||0,p,far);if(full)cwLoad(C[i],d.ld,[0,0,-.172])});
 if(!d.l&&!cwRamp(0,...cwTile(d)))mkShade(d.k,d.x,d.z,d.h,1);
 if(D<50&&d.e>0)dlHold([d.x+c*(m.lamp[0]+1.6),d._y+m.lamp[1],d.z+s*(m.lamp[0]+1.6)],4,[1,.88,.62],.35);}
for(const k in T2){CW_DR[k]=t2Draw;MK_SH[k]=[1.6,.8]}
// one that is still being built, standing at A (right, forward, up, place): its parts by how far it is, 0..1
function t2Part(k,A,u){if(!T2[k]||!txOK('tier2'))return;const m=T2[k],p=(q,B)=>txPut(T2K[q],B,1,.05,0,0);p.g=.05;p.hit=0;p(m.b+'body',A);if(u>.3)for(const[x,y,z,r,q,both]of m.wh)p(q,txSpin(txAdd(A,[x,y,z]),2,[0,0,0],both||x>0?0:PI));if(u>.3&&m.tr)for(const s of[1,-1])t2Tread(A,m.tr,s*m.tr.x,0,p);if(u>.6)m.arms.forEach((a,i)=>{if(u>.6+.3*i/m.arms.length)t2Arm(A,a,0,-.3,p)})}
