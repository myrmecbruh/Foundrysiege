// ---------- conveyor lifts on raised ports (v1.82) ----------
// Since v2.22 raised ports are served by elevated belts (97-elevated.js). A lift runs where the player fitted one (m.lift 2, 97-liftpart.js) or where an older save has one and there is no room for a ramp (m.lift 1).
// A port above the ground (upper slots, or a frame on legs) carries its items on a lift made of the belt's own blades: they leave the belt one by one, spread out,
// rise or sink level like elevator floors between two rails, and slide back into line at the other end. Every item rides on one blade and really takes the trip:
// it leaves the belt (or the store) when it gets on and is handed over when it gets off. When it can't be handed over, the whole lift waits.
// Parts: 76-lift-data.js and tx/lift_*, made in Blender by models/lift. The blades are cut out of the belt model (32-textured.js).
//
// u = how far along the trip something is, in belt metres: blades are .25 apart and pass at belt speed everywhere, so where the lift runs twice as fast they are .5 apart.
// Going up u is 0 at the lane's far edge, going down it is 0 in the dark of the port. Lift space: x across the lane, o away from the machine, z up.
const LFK={},LFP={},LFC=.24,LFR=.26,LFSTEP=.02,LFBL=.185; // LFC = the column's distance from the machine, LFBL = where the first blade sits on a belt lane
let LFM={in:new Map(),out:new Map(),all:[]}; // lane number -> the lift there
const lfUp=(b,m)=>(b.up||0)+m.vx[0][2]; // height of the port's floor
// how the lift meets what is in its lane: 'run' = straight belt, -1/1 = a belt that turns to that side, 'drop' = no belt running its way (a hopper; z = its height, y = where items lie)
function lfShape(t,out,f){if(!t||!BELTY[t.t])return{k:'drop',z:0,y:.12};if(t.t!=='belt')return{k:'drop',z:.62,y:t.t==='split'?.62:.3};const way=out?f:(f+2)%4,cv=curveOf(t);
 if(out?t.d===f&&!cv:t.d===way&&!cv)return{k:'run'};
 if(cv){const c=(t.d+(cv<0?3:1))%4,g=out?c:t.d,o=out?t.d:c;if(g===(out?(f+2)%4:way))return{k:DX[o]*-DY[f]+DY[o]*DX[f]}} // the side the other end of the turn points to
 return{k:'drop',z:.62,y:.25}}
// the way between ground and port, listed from the ground up. k: shape, h: height, sh: short run-in (both ends of the lane have a lift)
function lfPath(k,h,z0,sh){const key=k+'|'+h+'|'+z0+'|'+sh;if(LFP[key])return LFP[key];const P=[],top=h-LFR,add=(x,o,z,a)=>P.push([x,o,z,a]);let q=0,run=0; // a = turn of the travel direction, 0 = straight to the machine
 if(k==='drop')add(.5,LFC,z0-.22,0);
 else{let Q,a0=0;if(k==='run'){q=sh?.5:.81;Q=[.5,q];if(!sh){for(let o=q;o>.52;o-=.02)add(.5,o,0,0);Q=[.5,.51]}}else{q=.58;const t=q*PI/2;Q=[.5+k*(.5-.5*Math.cos(t)),.5*Math.sin(t)];a0=k*t}
  const l=Math.max(.2,Math.hypot(Q[0]-.5,Q[1]-LFC))*.6,r=.28,p1=[Q[0]-Math.sin(a0)*l,Q[1]-Math.cos(a0)*l];
  for(let i=0;i<=24;i++){const t=i/24,s=1-t,A=s*s*s,B=3*s*s*t,C=3*s*t*t,D=t*t*t;add(A*Q[0]+B*p1[0]+(C+D)*.5,A*Q[1]+B*p1[1]+(C+D)*LFC,C*r*.4+D*r,a0*(1-t*t*(3-2*t)))}}
 for(let z=P[P.length-1][2]+.04;z<top;z+=.04)add(.5,LFC,z,0);const T0=P.length;
 for(let i=0;i<=12;i++){const t=i/12*PI/2;add(.5,LFC-LFR+LFR*Math.cos(t),top+LFR*Math.sin(t),0)}for(let o=LFC-LFR-.04;o>-.72;o-=.04)add(.5,o,h,0);
 // length along the way, then time: the blades speed up from belt speed to twice that, and slow down again in the top bend
 const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2]));const a=L[T0],b=L[T0+12],ramp=k==='run'&&!sh?.42:.34,U=[0];
 const sp=l=>Math.min(k==='drop'?2:1+Math.min(1,l/ramp),l<a?2:1+Math.max(0,1-(l-a)/(b-a)));for(let i=1;i<P.length;i++)U.push(U[i-1]+(L[i]-L[i-1])/sp((L[i]+L[i-1])/2));
 const end=U[U.length-1],S_=[];for(let u=0,i=1;u<end;u+=LFSTEP){while(U[i]<u)i++;const f=(u-U[i-1])/(U[i]-U[i-1]||1);S_.push(P[i].map((v,j)=>P[i-1][j]+(v-P[i-1][j])*f))}
 return LFP[key]={S:S_,end,q,k,h}} // q = distance from the machine's side of the lane where belt and lift meet
const LF_SLIDE=.4; // between a hopper and the middle of the lane
// a place on the trip: [x, o, z, turn]. ground = true: exactly where a belt would have it
function lfAt(r,u){const p=r.p,g=p.k==='drop'?LF_SLIDE:1-p.q;let v=r.out?p.end-u:u-g;if(v>=0){const n=Math.min(p.S.length-1.001,v/LFSTEP),i=n|0,f=n-i,a=p.S[i],b=p.S[i+1];return[0,1,2,3].map(j=>a[j]+(b[j]-a[j])*f)}
 if(p.k==='drop'){const t=Math.min(1,-v/LF_SLIDE),y0=p.S[0][2]+.25,yr=r.sh.z+.36,y=t<.35?y0+(yr-y0)*(t/.35):yr+(r.sh.y-yr)*((t-.35)/.65)**2;return[.5,LFC+(.5-LFC)*Math.max(0,(t-.2)/.8),y-.25,0]}
 const s=p.q-v;if(p.k==='run')return[.5,s,0,0];const t=s*PI/2;return[.5+p.k*(.5-.5*Math.cos(t)),.5*Math.sin(t),0,p.k*t]}
const lfEnd=r=>r.out?r.p.end+(r.p.k==='drop'?LF_SLIDE:0):(r.p.k==='drop'?LF_SLIDE:1-r.p.q)+r.p.end;
// blade places repeat every .25; this is where they start so that they line up with the belts
const lfBase=r=>r.out&&r.p.k!=='drop'?LFBL+r.p.end-r.p.q:LFBL;
// what a port's lift looks like now, or null if the port needs none
function lfOf(b,m){if((m.k!=='in'&&m.k!=='out')||!m.lift||!(m.face>=0&&m.face<4)||!lfUp(b,m))return null;const l=portLane(b,m),t=laneAt(l[0],l[1]);if(t&&!BELTY[t.t])return null; // machine to machine: straight through
 const out=m.k==='out',i=l[1]*LW+l[0],r={b,m,out,t,l,i,f:m.face,h:lfUp(b,m),g:0};r.sh=lfShape(t,out,m.face);return r}
const lfSet=r=>{const o=(r.out?LFM.in:LFM.out).get(r.i);r.p=lfPath(r.sh.k,r.h,r.sh.z||0,!!(o&&o.sh.k==='run'&&r.sh.k==='run'));return r};
function lfScan(){LFM={in:new Map(),out:new Map(),all:[]};for(const b of blds)if(b.mods&&!b.ghost&&!b.dead)for(const m of b.mods){if(m.ghost)continue;const r=lfOf(b,m);if(!r)continue;LFM.all.push(r);const M=r.out?LFM.out:LFM.in,o=M.get(r.i);
  if(!m.ko&&!o&&!b.mods.some(n=>n!==m&&n.k===m.k&&!n.ghost&&!n.ko&&!portH(b,n)&&n!==m&&!n.lift&&n.face===m.face&&portLane(b,n).join()===r.l.join()))M.set(r.i,r)} // a port of the same kind on the ground goes first
 for(const r of LFM.all){lfSet(r);const L=r.m.lf||(r.m.lf={ph:time*BS,q:[]});r.L=L;L.r=r;r.g=LFM}}
const lfLive=m=>m.lf&&m.lf.r&&m.lf.r.g===LFM&&m.lf.r.m===m?m.lf.r:null;
// ---------- the trip ----------
const lfU=(r,q)=>r.L.ph+q.c+q.e*Math.max(0,1-(r.L.ph+q.c-q.u0)/.3); // an item settles onto the middle of its blade over the first 30 cm
function lfRoom(r,u){const q=r.L.q[r.L.q.length-1];return!q||lfU(r,q)-u>=.98}
function lfPut(r,k,u,iv){const ph=r.L.ph,B=lfBase(r)+ph%.25;let v=B+Math.round((u-B)/.25)*.25;if(r.out&&v>u+1e-6)v-=.25;r.L.q.push({k,iv:iv??Math.random(),c:v-ph,e:r.out?0:u-v,u0:v})}
// how many of each item are on the way up to machine b; frameTakes (19-frames.js) counts them as stored
lfTransit=function(b){let o=null;for(const m of b.mods)if(m.k==='in'&&m.lf&&m.lf.q.length){o=o||{};for(const q of m.lf.q)o[q.k]=(o[q.k]||0)+1}return o};
let lfPass=false;
function lfGive(r,q){const{b,l,f,t}=r;IVC=q.iv;let ok;
 if(r.out){ok=!!t&&!t.dead&&laneAt(l[0],l[1])===t&&accept(t,q.k,l[0]-DX[f],l[1]-DY[f]);if(ok&&r.p.k!=='drop'&&t.t==='belt')t.p=Math.min(1,r.p.q+Math.max(0,lfU(r,q)-r.p.end))}
 else{lfPass=true;r.L.q.shift();try{ok=frameAccept(b,q.k,l[0],l[1])}finally{lfPass=false}r.L.q.unshift(q)}
 IVC=null;if(ok)r.L.q.shift();return ok}
function lfStep(r,dt){const L=r.L;if(r.m.ko)return;const v=BS*(r.t&&r.t._fast||1)/* as fast as its belt */,er=((time*v-L.ph)%.25+.375)%.25-.125;let go=dt*v*(1+Math.max(-.15,Math.min(.15,er*6)));if(Math.abs(er)<1e-9)go=dt*v;
 const q=L.q[0],E=lfEnd(r);L.halt=false;if(q){const u=lfU(r,q);
  // an item still waiting on the lane below keeps three quarters of a metre clear behind it
  if(r.out&&r.p.k!=='drop'&&r.t&&r.t.it){const m=r.p.end+Math.min(0,r.t.p-.75-r.p.q);if(u+go>m){go=Math.max(0,m-u);L.halt=!go}}
  if(u+go>=E&&!lfGive(r,q)){go=Math.max(0,E-u);L.halt=true}}L.ph+=go}
const lfActive=r=>(r.out?LFM.out:LFM.in).get(r.i)===r;
{const _st=step;step=function(dt){lfScan();_st(dt)};
 const _up=upd;upd=function(b,dt){
  // a belt that runs into a lift hands its item over at once: the lift carries it from the start of the lane
  if(b.t==='belt'&&b.it&&!b.ghost){const r=LFM.in.get(b.ly*LW+b.lx);if(r&&r.t===b&&!r.b.dead&&b.d===(r.f+2)%4){if(lfRoom(r,b.p)&&frameTakes(r.b,b.it)){lfPut(r,b.it,b.p,b.iv);b.it=null;b.p=0}return}}
  _up(b,dt);if(b.mods&&!b.ghost&&!b.dead)for(const m of b.mods){const r=lfLive(m);if(r&&!m.ghost)lfStep(r,dt)}};
 // routers and junctions hand over through frameAccept
 const _fa=frameAccept;frameAccept=function(b,item,sx,sy){const r=lfPass||IVH?null:LFM.in.get(sy*LW+sx);if(!r||r.b!==b)return _fa(b,item,sx,sy);if(!lfRoom(r,0)||!frameTakes(b,item))return false;lfPut(r,item,0,IVC);return true};
 // output ports load their lift instead of the belt
 const _op=outPut;outPut=function(b,p,t,k,l){const r=LFM.out.get(l[1]*LW+l[0]);if(p.lf&&!t.ghost&&lfOf(b,p)){if(!r||r.m!==p||(t.t==='belt'&&t.d===(p.face+2)%4)||!lfRoom(r,0))return false;lfPut(r,k,0);return true}return _op(b,p,t,k,l)};
 // taking a port apart puts what is on its lift back into the machine's store
 const _mg=modGrind;modGrind=function(b,m){if(m.lf){for(const q of m.lf.q)b.st[q.k]=(b.st[q.k]||0)+1;m.lf=null}_mg.apply(this,arguments)}}
// items on a lane with a lift keep to the plain belt line, without the stretch that leads into a port on the ground
{const _bp=beltPtV;beltPtV=function(b,p){const i=b.ly*LW+b.lx;return LFM.in.has(i)||LFM.out.has(i)?beltPt(b,p):_bp(b,p)}}
// ---------- drawing ----------
// cut one blade out of the straight and the curved belt: keys belt2 and curve2
function lfBlades(){const raw=atob(TXB64),vb=gl.createBuffer();for(const k of['belt','curve']){const[off,n]=TXM[k].m[1],o=[];for(let t=0;t<n;t+=3){const c=[0,1,2].map(j=>{const a=off+(t+j)*16,g=i=>((raw.charCodeAt(a+i)|raw.charCodeAt(a+i+1)<<8)<<16>>16)/8192,x=g(0),y=g(2);return k==='belt'?y:Math.atan2(1-x,1-y)*2/PI});if(Math.min(...c)>.62)o.push(t)}
  const u8=new Uint8Array(o.length*48);o.forEach((t,i)=>{for(let j=0;j<48;j++)u8[i*48+j]=raw.charCodeAt(off+t*16+j)});const b=gl.createBuffer(),a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,u8,gl.STATIC_DRAW);
  for(const[l,c,t,nr,q]of[[0,3,gl.SHORT,false,0],[1,1,gl.UNSIGNED_BYTE,false,6],[2,3,gl.BYTE,true,8],[3,2,gl.UNSIGNED_SHORT,true,12]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,nr,16,q)}
  gl.bindBuffer(gl.ARRAY_BUFFER,TXR.ib);for(let j=0;j<5;j++){gl.enableVertexAttribArray(4+j);gl.vertexAttribPointer(4+j,4,gl.FLOAT,false,80,j*16);gl.vertexAttribDivisor(4+j,1)}gl.bindVertexArray(null);TXR.vao[k+'2']=[a,o.length*3]}}
// which blades of lane b its lifts draw: 0 none, 1 all. 32-textured.js then leaves out the belt's own
liftLane=function(b){const i=b.ly*LW+b.lx,a=LFM.in.get(i),c=LFM.out.get(i),on=r=>r&&r.t===b&&r.p&&r.p.k!=='drop';return!!(on(a)||on(c))};
function lfDraw(b,m,h){const live=TXG?null:lfLive(m),r=live||lfOf(b,m);if(!r||!txOK('lift')||!txOK('belt')||!txOK('curve'))return;if(!live){lfSet(r);r.L={ph:time*BS,q:[]}}
 const n=[DX[r.f],DY[r.f]],t=[-n[1],n[0]],ox=r.l[0]+.5-(n[0]+t[0])*.5,oz=r.l[1]+.5-(n[1]+t[1])*.5,p=r.p,br=m.ko?.35:1,act=!live||lfActive(r);
 const W_=(x,o,z)=>[ox+t[0]*x+n[0]*o,z,oz+t[1]*x+n[1]*o],P0=(k,z,s)=>{if(LFK[k])txPut(LFK[k],[t[0],0,t[1],n[0],0,n[1],0,s||1,0,...W_(0,0,z)],br,1,h,0)};
 // rails: whole sections hang from the port down, the lowest one is cut to fit
 const lo=p.k==='run'?.5:p.k==='drop'?r.sh.z+.3:.75;if(p.k==='run')P0('foot',0);else if(p.k==='drop')P0('hop',r.sh.z);else P0('cap',lo);
 for(let z=r.h;z>lo+.01;){const s=Math.min(.5,z-lo);z-=s;P0('sec',z,s/.5)}P0('head',r.h);
 const spin=r.L.ph*3*(r.out?1:-1);for(const x of[.02,.98]){const w=W_(x,LFC-.02,r.h+.16),c=Math.cos(spin),s=Math.sin(spin);if(LFK.wheel)txPut(LFK.wheel,[t[0],0,t[1],n[0]*c,s,n[1]*c,-n[0]*s,c,-n[1]*s,...w],br,1,h,0)}
 // blades. On the ground part they are drawn as the belt draws them, so nothing shows where belt and lift meet
 const mouth=pdMouth(r.l[0],r.l[1],r.f),sg=r.out?1:-1,E=p.end+(p.k==='drop'?0:1-p.q),B=(((lfBase(r)+r.L.ph)%.25)+.25)%.25,u0=r.out?.02:p.k==='drop'?LF_SLIDE:-.19,u1=r.out?p.end+(p.k==='drop'?0:1.19-p.q):E-.02,g=p.k==='drop'?0:1-p.q;
 const T=p.k==='drop'?null:r.t,dir=T?[DX[T.d],DY[T.d]]:null;let GA=null,gk='belt2',gc=1;if(T){let X,Y;if(p.k==='run'){X=[-dir[1],dir[0]];Y=[-dir[0],-dir[1]]}else{const q=curveOf(T)>0?1:-1;X=dir;Y=[-dir[1]*q,dir[0]*q];gk='curve2';gc=2}GA=[X[0],0,X[1],Y[0],0,Y[1],0,1,0,r.l[0]+.5-(X[0]+Y[0])/2,0,r.l[1]+.5-(X[1]+Y[1])/2]}
 for(let u=B-.25;u<u1;u+=.25){if(u<u0)continue;const v=r.out?p.end-u:u-g;
  if(GA&&v<=0){const s=r.out?p.q-v:1-p.q+v;if(act)txPut(gk,GA,br,1,h,2,gc,s-LFBL);continue} // s = along the belt lane; the model's blade sits at LFBL
  const[x,o,z,a]=lfAt(r,u),w=W_(x,o,z),fa=[Math.sin(a)*sg,Math.cos(a)*sg],F=[t[0]*fa[0]+n[0]*fa[1],t[1]*fa[0]+n[1]*fa[1]],X=[-F[1],F[0]],Y=[-F[0],-F[1]];
  lfPiece('belt2',[X[0],0,X[1],Y[0],0,Y[1],0,1,0,w[0]-X[0]*.5-Y[0]*(1-LFBL),w[1],w[2]-X[1]*.5-Y[1]*(1-LFBL)],br,h,mouth);
  // the carriage under a blade tucks up behind it near the belt and in the port
  const k=Math.min(1,Math.max(0,Math.min(p.k==='drop'?1:z/.12,(r.h-z)/.12)));if(k>.05&&LFK.carr)lfPiece(LFK.carr,[X[0],0,X[1],Y[0],0,Y[1],0,k,0,w[0]-X[0]*.5,w[1]+.218*(1-k),w[2]-X[1]*.5],br,h,mouth)}
 if(!live||TXG||(ox-P.x)**2+(oz-P.z)**2>6400)return;
 for(const q of r.L.q){const u=lfU(r,q),[x,o,z,a]=lfAt(r,u),w=W_(x,o,z),fa=[Math.sin(a)*sg,Math.cos(a)*sg];DK=o<.3&&z>r.h-.3?mouth:null;item3(q.k,w[0],w[2],z+.25,q.iv,[t[0]*fa[0]+n[0]*fa[1],t[1]*fa[0]+n[1]*fa[1]]);DK=null}}
// a piece that fades to black inside the port, like a belt item (mode 3 in 32-textured.js)
function lfPiece(k,A,br,h,mouth){txPut(k,A,br,1,h,0);const q=(TXG?TXR.qg:TXR.q)[k],o=(q.n-1)*20;q.a[o+15]=3;q.a[o+3]=mouth[0];q.a[o+7]=mouth[1]}
{const _rd=render;render=function(){if(grid)lfScan();_rd.apply(this,arguments)}}
try{if(gl&&TXR.P){lfBlades();setInit('lift',LFTM,LFTB64,LFK,'conveyor lift')}}catch(e){console.error('conveyor lift off:',e)}
