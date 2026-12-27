// ---------- the Decoy walking about, the Glider's wings, the Power tap's cable ----------
// Looks picked by the user, Dec 27 [gospel]: Decoy C (a one-machine band: drum on three legs, two horns, cymbals over its head), Glider A (two pairs of dragonfly wings on telescopes), Power tap A. How they move is [slop].
// Meshes: 99-band-data.js (loaded late), pictures tx/eqband_*, both from models/equipment (band.py). What they do: 99-gear.js.
const BD={ok:false,K:{},k:.36,u:.3,W:{},we:0,last:0,wt:0,yw:0,rl:0};
if(gl&&TXR.P)txLateJs('js/99-band-data.js',()=>{setInit('eqband',BDM,BDB64,BD.K,'equipment');BD.ok=true});
const bdOK=()=>BD.ok&&txOK('eqband');
// one Decoy. Lengths here in units of its drawing, .108 m; frame: x right, y ahead, z up. s its own clock: c seconds, w steps taken, b beat
const BD_LEG=[60,-60,180],BD_H=3.75,BD_ST=2.9,BD_BEAT=.42;
function bdStep(d,dt){const s=BD.W[d.o]=BD.W[d.o]||{c:0,w:0,b:-1,x:d.x,z:d.z,h:d.h};const go=Math.min(1,Math.hypot(d.x-s.x,d.z-s.z)),tu=Math.abs(Math.atan2(Math.sin(d.h-s.h),Math.cos(d.h-s.h)));s.x=d.x;s.z=d.z;s.h=d.h;s.c+=dt;
 s.w+=(go+tu*.25+(d.y>.3?dt*.5:0))/(BD_ST/.62*.108);const b=Math.floor(s.c/BD_BEAT),n=b%8;if(b!==s.b){s.b=b;const at=[d.x,d.y+gY(d.x,d.z)+1,d.z];if(dt>0){if(n<3||n===4)snd('d_clash',{at});if(n===5)snd('d_honk',{at})}}return s}
function bdDraw(d,dt){const s=bdStep(d,dt),q=BD.u,k=BD.k,f=[-Math.sin(d.h),-Math.cos(d.h)],r=[Math.cos(d.h),-Math.sin(d.h)],A=[r[0]*k,0,r[1]*k,f[0]*k,0,f[1]*k,0,k,0,d.x,d.y,d.z],put=(n,M,g=0)=>txPut(BD.K[n],zM(A,M),1,g,d.hit>0?1:0,0),T=(x,y,z)=>zT(x*q,y*q,z*q);
 const w=s.w*2*PI,n=Math.floor(s.c/BD_BEAT)%8,t=s.c/BD_BEAT%1,B=zM(T(0,0,BD_H+.22*Math.sin(w*3)),zM(zR(1,7*Math.sin(w)),zR(0,4*Math.cos(w*2)-3)));put('dbody',B,1);
 // cymbals: apart, then slammed; horns: both blare, thrown up and swollen
 const cl=n<3||n===4?t<.55?-6.4+36*(1-Math.exp(-t*7)):Math.max(-6.4,29-36*((t-.55)/.45)**2):-6.4+20*Math.sin(Math.min(1,t)*PI)*(n===7),ho=n===5||n===6?Math.abs(Math.sin((n===5?t:1+t)*PI)):0;
 put('darm',zM(B,zM(T(.5,0,2.9),zR(1,cl))));put('darm',zM(B,zM(T(-.5,0,2.9),zM(zR(2,180),zR(1,cl)))));const e=1+.16*ho,H=[e,0,0,0,e,0,0,0,e,0,0,0];
 put('dhorn',zM(B,zM(T(1.4,0,1.5),zM(zR(1,-10*ho+4*Math.sin(w)),H))));put('dhorn',zM(B,zM(T(-1.4,0,1.5),zM([-1,0,0,0,1,0,0,0,1,0,0,0],zM(zR(1,-10*ho-4*Math.sin(w)),H)))));put('dkey',zM(B,zM(T(0,-1.55,1.3),zR(1,s.c*200%360))));
 // legs: two bars each from the hip to where the foot stands; a foot rests for 62 of 100 of a step, then swings ahead
 const L1=2.15,L2=2.1;BD_LEG.forEach((a,i)=>{const R=a*PI/180,o=[-Math.sin(R),Math.cos(R),0],p=(s.w+i/3)%1,sw=p>.62?(p-.62)/.38:0,y=sw?-BD_ST/2+BD_ST*zSm(sw):BD_ST/2-BD_ST*p/.62,E=[o[0]*2.1,o[1]*2.1+y,.6+1.15*Math.sin(sw*PI)],hp=zAp(B,[o[0]*.9*q,o[1]*.9*q,0]).map(v=>v/q);
  let u=E.map((v,j)=>v-hp[j]),D=Math.hypot(...u);u=u.map(v=>v/D);D=Math.min(D,L1+L2-.02);const a1=(D*D+L1*L1-L2*L2)/(2*D),h=Math.sqrt(Math.max(0,L1*L1-a1*a1)),c=o[0]*u[0]+o[1]*u[1],pl=nrm3([o[0]-u[0]*c,o[1]-u[1]*c,-u[2]*c]),K=hp.map((v,j)=>v+u[j]*a1+pl[j]*h),F=hp.map((v,j)=>v+u[j]*D);
  const bar=(m,P0,P1)=>{const z=nrm3(P0.map((v,j)=>v-P1[j])),x=nrm3(zCr(o,z)),y=zCr(z,x);put(m,[...x,...y,...z,...P0.map(v=>v*q)])};bar('dthigh',hp,K);bar('dshin',K,F);put('dfoot',zM(T(...F),zM(zR(2,a),zR(0,sw?22*Math.sin(sw*2*PI):0))))})}
// your own wings: they run out at your sides while you glide, tip with your turns, tremble in the wind
function bdWings(dt){BD.we=Math.max(0,Math.min(1,BD.we+(GR.gl?dt/.35:-dt/.3)));let dy=P.yaw-BD.yw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));BD.yw=P.yaw;BD.rl+=(Math.max(-14,Math.min(14,dt>0?dy/dt*9:0))-BD.rl)*Math.min(1,dt*4);if(!BD.we||OH.on||P.dead>0)return;const e=zSm(BD.we);BD.wt+=dt;
 const f=[-Math.sin(P.yaw),0,-Math.cos(P.yaw)],r=[Math.cos(P.yaw),0,-Math.sin(P.yaw)];for(const s of[-1,1])for(const[n,sw,di,y,b]of[['gwfore',60,5,1.95,.1],['gwhind',30,-3,1.6,.3]]){const a=(-75+(75+sw)*e)*PI/180,h=(di*e+s*BD.rl+1.3*Math.sin(BD.wt*(n==='gwfore'?17:15)+s))*PI/180,c=Math.cos(h),X=[0,1,2].map(i=>(r[i]*s*Math.cos(a)+f[i]*Math.sin(a))*c+(i===1?Math.sin(h):0)),Y0=[0,1,2].map(i=>f[i]*Math.cos(a)-r[i]*s*Math.sin(a)),Z=zCr(X,Y0).map(v=>v*s),l=1.05*(.35+.65*e),w=1.05*(.5+.5*e);
  txPut(BD.K[n],[...X.map(v=>v*l),...Y0.map(v=>v*w),...Z,P.x+r[0]*s*.2-f[0]*b,P.y+y,P.z+r[2]*s*.2-f[2]*b],1,0,0,0)}}
// from the tap on somebody's core to the machine it runs
function bdTap(){if(!txOK('cable'))return;for(const t of GR.T){const p=t.i===grMe()?P:NT.pl.get(t.i);if(!p||!t.b||t.b.dead)continue;const q=cwBox(t.b),c=Math.cos(p.yaw||0),s=Math.sin(p.yaw||0),a=[p.x+c*.35,p.y+gY(p.x,p.z)+.95,p.z-s*.35],x=Math.max(q.x0+.12,Math.min(q.x1-.12,p.x)),z=Math.max(q.z0+.12,Math.min(q.z1-.12,p.z)),e=[x,gY(x,z)+q.y+.75,z],n=10,L=[];
  for(let i=0;i<=n;i++){const k=i/n;L.push(a.map((v,j)=>v+(e[j]-v)*k-(j===1?.35*4*k*(1-k):0)))}cbDraw({A:{hq:1},B:{hq:1},n,p:L,t:0})}}
{const _d=drawCables;drawCables=function(){_d();const now=performance.now()/1000,dt=paused?0:Math.max(0,Math.min(.05,now-BD.last));BD.last=now;bdTap();if(!bdOK())return;for(const d of GR.D)if(grD(d.x,d.z)<120)bdDraw(d,dt);for(const o in BD.W)if(!GR.D.some(d=>d.o==o))delete BD.W[o];bdWings(dt)}}
