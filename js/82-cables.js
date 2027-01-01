// ---------- power cables: braided hoses that hang, sway, get pushed and tear loose (v1.87) ----------
// Models: 81-cable-data.js and tx/cable_*, made in Blender and Photoshop by models/cable. Looks only: which machines are linked is still decided by buildNets (21-gaps.js).
// Cable points are true heights (01-plateau.js): a cable may hang over the cliff's edge. 32-textured.js draws the cable set with no ground height added.
// Every link is a chain of points moved by Verlet steps of 1/60 s in game time. Forces: weight, the same wind gusts as the plants (16-grass.js),
// you and passing enemies, jolts when a machine at either end is hit, blasts nearby. When an end is destroyed, knocked out or taken apart the cable lets go there,
// whips back, falls and sparks for as long as the other end still has power.
const CBK={},CB={on:new Map(),off:[],sig:null,hq:null,t:0,acc:0,snap:0};
const CB_R=1.15,CB_STEP=1/60,CB_G=9.8,CB_NEAR=75,CB_LIFE=26; // CB_R = thickness, beyond CB_NEAR metres they hang still, fallen ones are gone after CB_LIFE s
let cbId=0;const cbIds=new WeakMap(),cbB=b=>{let i=cbIds.get(b);if(!i)cbIds.set(b,i=++cbId);return i};
const cbKey=n=>n.hq?'hq':cbB(n.b)+':'+(n.leaf?'top':n.m.vx[0].join()),cbLive=n=>n.hq?!!hq&&!hq.dead:n.leaf?pwLeaf(n.b)||!n.b.dead&&n.b.mods.some(m=>m.k==='relay'&&!m.ghost&&!m.ko)/* it got a relay of its own: the cable moves there, it doesn't tear */:!n.b.dead&&!n.m.ko&&!n.m.ghost&&n.b.mods.includes(n.m);
const cbPow=n=>n.hq||!n.b.dead&&n.b.npf>0;
// where a cable plugs in
// the Anvil has a connector on each corner of its roof (models/hqplug): HQ_PLUG = [metres from its middle along x and z, height of the sockets, how far out they sit]. A cable takes the corner on the side it goes to, and the socket that looks that way, one of eight
const HQ_PLUG=[5.1,2.68,7.175,.23];
const hqCorner=(x,z)=>(x<hq.cx*S?2:0)+(z<hq.cy*S?1:0);
// up = as if the post were up already; it sinks into the roof while no cable hangs on it (83-hqplug.js), and a new cable rides up with it
function hqPlug(x,z,up){const i=hqCorner(x,z),px=hq.cx*S+(i>1?-1:1)*HQ_PLUG[0],pz=hq.cy*S+(i&1?-1:1)*HQ_PLUG[1],a=(Math.floor(Math.atan2(z-pz,x-px)/(PI/4))+.5)*PI/4;return[px+Math.cos(a)*HQ_PLUG[3],Math.max(6.3,HQ_PLUG[2]-(up?0:hplSink(i)))+gY(hq.cx*S,hq.cy*S),pz+Math.sin(a)*HQ_PLUG[3]]}
// o = what the other end hangs on
const cbEnd=(n,o,up)=>n.hq?hqPlug(o.p[0],o.p[1],up):[n.p[0],(n.leaf?n.y:n.y+.5+(n.relay?.9*puE(puP(n.b,n.m),0,1):0))+gY(n.p[0],n.p[1]),n.p[1]];
function cbMake(A,B){const a=cbEnd(A,B),b=cbEnd(B,A),d0=cbEnd(A,B,1),d1=cbEnd(B,A,1),D=Math.hypot(d1[0]-d0[0],d1[1]-d0[1],d1[2]-d0[2]),d=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(5,Math.min(46,Math.round(d/.7))),sag=Math.max(.034*d,Math.min(.06*d,Math.min(a[1]-gY(a[0],a[2]),b[1]-gY(b[0],b[2]))-2.3)),p=[],o=[];
 for(let i=0;i<=n;i++){const t=i/n,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*sag*t*(1-t),a[2]+(b[2]-a[2])*t];p.push(q);o.push(q.slice())}
 const c={A,B,n,p,o,l:D*(1+8/3*(sag/d)**2)/n,fa:0,fb:0,ja:0,jb:0,t:0,arc:0,far:false};for(let i=0;i<40;i++)cbStep(c,null);for(let i=0;i<=n;i++)o[i]=p[i].slice();return c}
// the gust at a place, 0..1: the plants' own formula
const cbGust=(x,z)=>(Math.sin(time*1.3*Math.max(GRS.gust,.2)/3+x*.45+z*.3)*.5+.5)*.7+.3*Math.sin(time*3.7+x*.2); // a hose is stiffer than a stalk: the quick part comes in longer waves
// things that push: [x, y0, y1, z, radius, vx, vz]
function cbPushers(){const L=[];const py=P.y+gY(P.x,P.z);if(P.dead<=0)L.push([P.x,py,py+2.05,P.z,.45,CB.pv?(P.x-CB.pv[0])/CB.dt:0,CB.pv?(P.z-CB.pv[1])/CB.dt:0]);
 for(const e of enemies){if(e.dead)continue;const x=e.vx??e.x*S,z=e.vz??e.y*S,f=EN[e.t].fly,big=enS(e.t)==='brute',v=e.cbv,g=gY(x,z);L.push([x,g+(f?EH.fly-.6:.2),g+(f?EH.fly+.5:big?3.7:1.3),z,f?1.4:big?1.9:.9,v?(x-v[0])/CB.dt:0,v?(z-v[1])/CB.dt:0])}return L}
// height a loose cable comes to rest on: ground, stones, or the top of a machine it falls onto
function cbFloor(x,z,y){const g=gY(x,z);let h=terrH(x,z)+g;const b=grid.get(Math.floor(z/S)*W+Math.floor(x/S));if(b&&!b.dead&&!b.ghost){const t=g+(b===hq?6.5:BH[b.t]+(b.up||0));if(y>t-.5)h=Math.max(h,t)}return h+.05}
function cbStep(c,push){const{n,p,o}=c,h=CB_STEP,wd=GRS.wdir*PI/180,wx=Math.cos(wd),wz=Math.sin(wd),ws=push?GRS.sway/.06*4.6:0,loose=c.fa||c.fb;
 for(let i=0;i<=n;i++){const q=p[i],r=o[i];if(!i&&!c.fa||i===n&&!c.fb)continue;let ax=0,ay=-CB_G,az=0;if(ws){const g=cbGust(q[0],q[2])*ws,s=Math.sin(time*2.3+q[0]*.7+q[2]*.9)*ws*.22;ax=wx*g-wz*s;az=wz*g+wx*s;ay+=s*.6}
  if(push)for(const u of push){const dx=q[0]-u[0],dz=q[2]-u[3],R=u[4]+1.9,d=dx*dx+dz*dz;if(d<R*R&&q[1]>u[1]-1.5&&q[1]<u[2]+1.6){const k=(1-Math.sqrt(d)/R)*2.2;ax+=Math.max(-9,Math.min(9,u[5]))*k;az+=Math.max(-9,Math.min(9,u[6]))*k}} // the air a passing body drags along
  const f=q[3]?.8:.988;for(let k=0;k<3;k++){const v=Math.max(-.5,Math.min(.5,(q[k]-r[k])*f));r[k]=q[k];q[k]+=v+[ax,ay,az][k]*h*h}q[3]=0;
  if(push)for(const u of push){const cy=Math.max(u[1]+u[4],Math.min(u[2]-u[4],q[1])),dx=q[0]-u[0],dy=q[1]-cy,dz=q[2]-u[3],d=Math.hypot(dx,dy,dz),R=u[4]+.05;if(d<R&&d>1e-5){const k=(R-d)/d*.6;q[0]+=dx*k;q[1]+=dy*k;q[2]+=dz*k}}
  if(loose){const f=cbFloor(q[0],q[2],r[1]);if(q[1]<f){q[1]=f;q[3]=1;if(r[1]>f+.02)r[1]=f+(r[1]-f)*.3}}}
 for(let it=0;it<(loose?8:12);it++)for(let j=0;j<n;j++){const i=it&1?n-1-j:j,a=p[i],b=p[i+1],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dy,dz)||1e-6;if(loose&&d<c.l)continue;const wa=!i&&!c.fa?0:1,wb=i+1===n&&!c.fb?0:1;if(!(wa+wb))continue;const k=(d-c.l)/d/(wa+wb);
   if(wa){a[0]+=dx*k;a[1]+=dy*k;a[2]+=dz*k}if(wb){b[0]-=dx*k;b[1]-=dy*k;b[2]-=dz*k}}
 // a hose does not fold: points two apart keep some distance
 if(loose)for(let i=0;i<n-1;i++){const a=p[i],b=p[i+2],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dy,dz)||1e-6;if(d<c.l*1.7){const wa=!i&&!c.fa?0:.5,wb=i+2===n&&!c.fb?0:.5,k=(d-c.l*1.7)/d*.35;for(let q=0;q<3;q++){const v=[dx,dy,dz][q]*k;a[q]+=v*wa;b[q]-=v*wb}}}}
// a knock at one end (0 = A, 1 = B): runs along the cable as a wave
function cbKick(c,e,k){const n=c.n,m=Math.min(n,8),a=c.p[0],b=c.p[n],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,s=zhV(1.6),d=[-(b[2]-a[2])/l*s,.8,(b[0]-a[0])/l*s];
 for(let i=1;i<m;i++){const o=c.o[e?n-i:i],f=k*.075*Math.sin(PI*i/m);for(let q=0;q<3;q++)o[q]-=d[q]*f}if(e)c.jb=Math.max(c.jb,k);else c.ja=Math.max(c.ja,k)}
function cbSpark(...a){SPT=1;try{cbSparkT(...a)}finally{SPT=0}}
function cbSparkT(p,k){if(!wrNear(p[0],p[2],90)||!zhReady())return;const c=[.62,.85,1];zhSparks(p,Math.round(6+10*k),[0,1,0],2+2.5*k);zhSp('mz_star','b',p,[0,0,0],.35+.4*k,c,1,.1,true,1);dlFlash(p,5+4*k,c,1.6+1.4*k,.16);
 for(let i=0;i<1+2*k;i++){const g=[p[0]+zhV(1.3),0,p[2]+zhV(1.3)];const gy=gY(g[0],g[2]);g[1]=p[1]<gy+1.4&&zhR()<.7?gy+terrH(g[0],g[2])+.03:p[1]+zhV(1.2);zhSp('bolt0','ab',p,[0,0,0],.12+.1*k,c,.95,.09+zhR()*.09,true);const q=ZH.sp[ZH.sp.length-1];q.b=g;q.crk=['bolt',3]}
 if(typeof snd==='function'&&time-CB.snap>.12){CB.snap=time;snd('d_spark',{at:p,vol:.7+.5*k})}}
// let go at the ends that are gone
function cbDrop(c,quiet){const a=cbLive(c.A),b=cbLive(c.B);c.fa=a?c.fa:1;c.fb=b?c.fb:1;if(a&&b)c.fa=c.fb=1;c.t=0;const n=c.n;
 for(const e of[0,1]){if(!(e?c.fb:c.fa)||(e?c.db:c.da))continue;if(e)c.db=1;else c.da=1;if(quiet)continue;const i=e?n:0,q=c.p[i],r=c.p[e?n-2:2],d=zhN([r[0]-q[0],r[1]-q[1],r[2]-q[2]]);
  for(let j=0;j<5;j++){const o=c.o[e?n-j:j],k=(1-j/5)*.075;o[0]-=d[0]*k+zhV(.05);o[1]-=(d[1]+.5)*k;o[2]-=d[2]*k+zhV(.05)}cbSpark(q,1)}
 c.arc=quiet?0:7}
// once a frame: match the cables to the links, then move them
function cbTick(){const dt=Math.max(0,Math.min(.1,time-CB.t));CB.t=time;CB.dt=Math.max(dt,1/240);
 if(CB.hq!==hq){CB.hq=hq;CB.on.clear();CB.off=[];CB.sig=null;CB.pv=null}
 if(CB.sig!==pnLinks){CB.sig=pnLinks;const was=CB.on;CB.on=new Map();for(const[A,B]of pnLinks){if(!cbLive(A)||!cbLive(B))continue;const k=cbKey(A)+'|'+cbKey(B),c=was.get(k);if(c){c.A=A;c.B=B;CB.on.set(k,c);was.delete(k)}
   else{CB.off=CB.off.filter(q=>q.k!==k);const q=cbMake(A,B);q.k=k;CB.on.set(k,q)}}
  // a machine that found a nearer relay changes its cable without a crash: the old one is just gone
  const got=new Set();for(const c of CB.on.values())for(const n of[c.A,c.B])got.add(n.hq?'hq':n.b);const has=n=>cbLive(n)&&(n.hq||got.has(n.b));
  for(const c of was.values()){if(has(c.A)&&has(c.B))continue;cbDrop(c);CB.off.push(c)}}
 for(const[k,c]of CB.on)if(!cbLive(c.A)||!cbLive(c.B)){CB.on.delete(k);cbDrop(c);CB.off.push(c)}
 while(CB.off.length>24)CB.off.shift();CB.off=CB.off.filter(c=>(c.t+=dt)<CB_LIFE);if(!dt)return;
 CB.acc=Math.min(.05,CB.acc+dt);let ns=0;while(CB.acc>=CB_STEP){CB.acc-=CB_STEP;ns++}const push=cbPushers();CB.pv=[P.x,P.z];for(const e of enemies){(e.cbv??=[0,0])[0]=e.vx??e.x*S;e.cbv[1]=e.vz??e.y*S}
 const each=c=>{const m=c.p[c.n>>1],a=c.p[0],b=c.p[c.n],nr=q=>(q[0]-P.x)**2+(q[2]-P.z)**2<CB_NEAR**2;if(!nr(m)&&!nr(a)&&!nr(b)&&c.t<CB_LIFE-1)return;
  // the plugs shake with the machine they sit on
  for(const[i,N,k]of[[0,c.A,'ja'],[c.n,c.B,'jb']])if(!(i?c.fb:c.fa)){const e=cbEnd(N,i?c.A:c.B),j=c[k];if(j>.01){for(let q=0;q<3;q++)e[q]+=zhV(.18)*j;c[k]*=Math.exp(-dt*9)}for(let q=0;q<3;q++)c.p[i][q]=c.o[i][q]=e[q]}
  const x0=Math.min(a[0],b[0],m[0])-4,x1=Math.max(a[0],b[0],m[0])+4,z0=Math.min(a[2],b[2],m[2])-4,z1=Math.max(a[2],b[2],m[2])+4,pu=push.filter(u=>u[0]>x0&&u[0]<x1&&u[3]>z0&&u[3]<z1);for(let i=0;i<ns;i++)cbStep(c,pu)};
 for(const c of CB.on.values())each(c);
 for(const c of CB.off){each(c);if(c.arc>0){c.arc-=dt;const live=!c.fa&&cbPow(c.A)||!c.fb&&cbPow(c.B);if(!live&&c.t>.6)c.arc=0;else if(Math.random()<dt*(.5+c.arc*.65)){const e=c.fa&&(!c.fb||Math.random()<.5)?0:c.n,q=c.p[e];cbSpark(q,.25+zhR()*.5);for(let j=0;j<4;j++){const o=c.o[e?e-j:j];o[0]-=zhV(.07);o[1]-=zhR()*.07;o[2]-=zhV(.07)}}}}}
// ---------- drawing ----------
const cbCr=(a,b,c,d,t)=>[0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t));
function cbDraw(c){const m=c.p[c.n>>1],dx=m[0]-P.x,dz=m[2]-P.z,D=Math.min(Math.hypot(dx,dz),Math.hypot(c.p[0][0]-P.x,c.p[0][2]-P.z),Math.hypot(c.p[c.n][0]-P.x,c.p[c.n][2]-P.z));if(D>125)return;
 const n=c.n,go=Math.max(0,c.t-(CB_LIFE-3))/3,at=i=>c.p[Math.max(0,Math.min(n,i))];let L=[];
 if(D<26)for(let i=0;i<n;i++){L.push(at(i));L.push(cbCr(at(i-1),at(i),at(i+1),at(i+2),.5))}else for(let i=0;i<n;i+=D>55?3:1)L.push(at(i));L.push(at(n));if(go)L=L.map(q=>[q[0],q[1]-go*.25,q[2]]); // fallen ones sink into the soil at the end
 const N=L.length-1,near=D<48,key=near?CBK.seg:CBK.segl;let X=null;const len=[0];for(let i=0;i<N;i++)len.push(len[i]+Math.hypot(L[i+1][0]-L[i][0],L[i+1][1]-L[i][1],L[i+1][2]-L[i][2]));let nc=2.2;const F=[];
 for(let i=0;i<N;i++){const a=L[i],b=L[i+1],l=len[i+1]-len[i]||1e-5,y=[(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l];if(!X)X=Math.abs(y[1])<.95?zhN([-y[2],0,y[0]]):[1,0,0];else{const q=X[0]*y[0]+X[1]*y[1]+X[2]*y[2];X=zhN(X.map((v,k)=>v-y[k]*q))}
  const Z=[X[1]*y[2]-X[2]*y[1],X[2]*y[0]-X[0]*y[2],X[0]*y[1]-X[1]*y[0]];F.push([X,y,Z]);const r=CB_R,e=l+.012;txPut(key,[X[0]*r,X[1]*r,X[2]*r,y[0]*e,y[1]*e,y[2]*e,Z[0]*r,Z[1]*r,Z[2]*r,a[0]-y[0]*.006,a[1]-y[1]*.006,a[2]-y[2]*.006],1,0,0,0);
  if(near)while(nc<len[i+1]&&nc<len[N]-1.4){const t=nc-len[i];txPut(CBK.collar,[X[0]*r,X[1]*r,X[2]*r,y[0],y[1],y[2],Z[0]*r,Z[1]*r,Z[2]*r,a[0]+y[0]*t,a[1]+y[1]*t,a[2]+y[2]*t],1,0,0,0);nc+=3.4}}
 if(D<70)for(const s of[1,-1]){const[x,y,z]=F[s>0?0:N-1],o=L[s>0?0:N],r=1.25;txPut(CBK.gland,[x[0]*r*s,x[1]*r*s,x[2]*r*s,y[0]*r*s,y[1]*r*s,y[2]*r*s,z[0]*r,z[1]*r,z[2]*r,...o],1,0,0,0)}}
drawCables=(old=>function(){old();cbTick();if(!txOK('cable'))return;for(const c of CB.on.values())cbDraw(c);for(const c of CB.off)cbDraw(c)})(drawCables);
// ---------- what shakes them ----------
{const _d=damage;damage=function(b,d,src){if(d>0&&!b.dead)for(const c of CB.on.values()){if(c.A.b===b||c.A.hq&&b===hq)cbKick(c,0,Math.min(1.2,.25+d/40));if(c.B.b===b||c.B.hq&&b===hq)cbKick(c,1,Math.min(1.2,.25+d/40))}return _d.apply(this,arguments)};
 const _x=destroy;destroy=function(b,silent){const boom=!silent&&!b.ghost&&!b.dead,x=b.cx*S,z=b.cy*S,y=gY(x,z)+1;_x.apply(this,arguments);if(!boom||BELTY[b.t])return;for(const c of[...CB.on.values(),...CB.off])for(let i=0;i<=c.n;i++){const q=c.p[i],dx=q[0]-x,dy=q[1]-y,dz=q[2]-z,d=Math.hypot(dx,dy,dz)||1;if(d<11){const k=(1-d/11)*.13/d;c.o[i][0]-=dx*k;c.o[i][1]-=dy*k;c.o[i][2]-=dz*k}}}}
try{if(gl&&TXR.P)setInit('cable',CBLM,CBLB64,CBK,'power cables')}catch(e){console.error('cable models off:',e)}
