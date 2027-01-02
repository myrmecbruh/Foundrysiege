// ---------- modules that rise out of the frame (v3.03) ----------
// The user's rules [gospel, Dec 27]: the modules that need the open sky pop up while they are powered and active and tuck fully into the frame the rest of the time; whatever moves stays over the frame's own footprint;
// every base holds on to the frame; no two modules share a lift. Looks and lifts are the user's picks. What counts as active, the times and the pause before a turret fires are Claude's [slop].
// Active: turrets when loaded and an enemy is within reach + PU.far tiles, the drone bay while its drone is about to leave, out or landing (it charges tucked away), dish and bed while they work, radar and relay as long as they have power.
// How far one is out is worked out from the game's clock whenever somebody asks (puP), so it is never saved or sent, and is the same for the simulation and the picture.
// Meshes and movement: 99-popup-data.js, pictures tx/popup_* (the new steel; the heads keep their own), made by models/popup. The gun's turret is still drawn from gun1 and gun2, as on ships and drones.
const PU={t:{gun:1.2,flame:1.3,arc:1.3,radar:2.2,dish:2.6,relay:2.2,bay:2,bed:2.4,solar:3.4},far:10,hold:{gun:5,flame:5,arc:5,dish:6,bed:6,bay:1},up:{gun:.76,flame:.74,arc:.96,relay:.9,bay:.84,bed:.52,dish:.96},gate:{gun:.86,flame:.74},
 shoe:{gun:['shoe_big',0],flame:['shoe_big',0],bay:['shoe_big',0],bed:['shoe_big',0],dish:['shoe_big',0],radar:['shoe_small',0],relay:['shoe_small',0],arc:['shoe_small',.66]},s:new WeakMap(),K:null,V:[],N:{},ok:false};
const puIs=m=>!!PU.t[m.k],puE=(p,a,b)=>{const t=Math.min(1,Math.max(0,(p-a)/(b-a)));return t*t*t*(t*(6*t-15)+10)};
const puS=m=>{let s=PU.s.get(m);if(!s)PU.s.set(m,s={p:0,t:time,c:-9,w:false,l:-99,a:0});return s};
const puPow=(b,m)=>!m.ghost&&!m.ko&&!b.dead&&!b.ghost&&!b.off&&!!b.fx&&!!b.fx.power&&b.npf>0&&!(b.fx.sw&&!swOK(b));
const puFoe=(b,R)=>{const r=(R+PU.far)**2,n=(R+1)**2;return enemies.some(e=>!e.dead&&(e.x-b.cx)**2+(e.y-b.cy)**2<r)||nests.some(e=>(e.cx-b.cx)**2+(e.cy-b.cy)**2<n)};
function puWant(b,m){if(m.k==='bay')return!!m.dr&&(m.dr.s!=='dock'||m.dr._up>time&&puPow(b,m));if(m.k==='solar')return weaUp(b,m);if(!puPow(b,m))return false; // a solar panel waits for the sun (99-sunwind.js), a bay waits for its drone, power or not
 switch(m.k){case 'gun':return(b.st.am>0||b.st.amp>0)&&puFoe(b,gunR(b));case 'flame':return(m.fuel>0||b.st.resin>0)&&puFoe(b,TUR.flame.R);case 'arc':return puFoe(b,TUR.arc.R);case 'dish':case 'bed':return!!m.on}return true}
// how far out, 0 tucked away .. 1 up
function puP(b,m){if(!puIs(m)||m.ghost||m.ko||!b.fx)return 0;const s=puS(m);if(time<s.t){s.t=time;s.c=-9;s.l=-99}if(time-s.c>=.2){s.c=time;if(puWant(b,m)){s.w=true;s.l=time}else s.w=(puPow(b,m)||m.k==='bay')&&time-s.l<(PU.hold[m.k]||0)}
 const d=(time-s.t)/PU.t[m.k];s.t=time;if(d>0){const g=PU.gate[m.k];if(s.w)s.p=Math.min(1,s.p+d);else{const q=s.p-d;s.p=g&&s.p>=g&&q<g&&Math.abs(s.a)>.04?g:Math.max(0,q)}}return s.p} // a turret turns back to the front before it goes down
const puUp=(b,m)=>!puIs(m)||puP(b,m)>.97;
// ---------- where it stands: the frame's own space, not the slightly smaller one of the other modules, because the lifts hold on to the frame ----------
function puR(b,m){if(m._pk===m.vx)return m._pT;m._pk=m.vx;const T0=txR(b,m);m._pT=T0;const base=TXV[m.k];if(!T0||base.length!==m.vx.length)return T0;const cb=bbC(base),cw=bbC(m.vx),set=new Set(m.vx.map(v=>v.join()));
 // the slots are the same turned round, but the frame's posts are not: arc and dish are built with a post at y = 2, the relay with one at its far corner
 const good=R=>{if(R[2][2]<.5||!base.every(v=>{const p=rv(R,[v[0]+.5-cb[0],v[1]+.5-cb[1],v[2]+.5-cb[2]]);return set.has(p.map((x,i)=>Math.round(x+cw[i]-.5)).join())}))return false;if(m.k==='relay'){const p=rv(R,[1,1,0]);return p[0]*(m.vx[0][0]%2?1:-1)>0&&p[1]*(m.vx[0][1]%2?1:-1)>0}
  if(m.k!=='arc'&&m.k!=='dish')return true;const p=rv(R,[1-cb[0],2-cb[1],0]),l=Math.abs(R[0][1])>.5?0:1;return Math.abs((p[l]+cw[l])%2)<.01};
 const R=good(T0.R)?T0.R:TXROT.find(good);if(R)m._pT={R,cb,cw};return m._pT}
function puA(b,T){const{R,cb,cw}=T,O=rv(R,[-cb[0],-cb[1],-cb[2]]);return[R[0][0],R[2][0],R[1][0],R[0][1],R[2][1],R[1][1],R[0][2],R[2][2],R[1][2],b.x*S+O[0]+cw[0],(b.up||0)+O[2]+cw[2],b.y*S+O[1]+cw[1]]}
const puMul=(A,K,o,n,f)=>{const B=new Array(12);for(let c=0;c<4;c++){let x=K[o+c*3],y=K[o+c*3+1],z=K[o+c*3+2];if(f){x+=(K[n+c*3]-x)*f;y+=(K[n+c*3+1]-y)*f;z+=(K[n+c*3+2]-z)*f}for(let r=0;r<3;r++)B[c*3+r]=A[r]*x+A[3+r]*y+A[6+r]*z+(c===3?A[9+r]:0)}return B};
// the way the turret faces in its frame's space, eased; s.a = where the picture has it now
function puTurn(s,p,A,ang,g){let to=0;const live=ang!==null&&ang!==undefined&&s.w;if(live){const x=Math.cos(ang),z=Math.sin(ang);to=Math.atan2(-(x*A[0]+z*A[2]),x*A[3]+z*A[5])}if(p<g)s.a=0;else if(!paused)s.a+=fltDA(to,s.a)*(live?.3:.12);if(Math.abs(s.a)>PI)s.a-=2*PI*Math.sign(s.a);return s.a}
// draws the module; returns false if the old way has to do (txMod in 32-textured.js). L = brightness, glow, hit, lamp
function puDraw(b,m,T,L,live){if(!PU.ok||!txOK('popup')||!PU.N[m.k])return false;const Q=puR(b,m);if(!Q)return false;const A=puA(b,Q),real=live&&!m.ghost&&!GH,p=real?puP(b,m):0,s=real?puS(m):null,k=m.k,far=(A[9]-P.x)**2+(A[11]-P.z)**2>8100;
 let yaw=0,pit=0,hy=0,hz=0,D=null;
 if(k==='gun'){if(s)yaw=puTurn(s,p,A,b.ang,PU.gate.gun);const th=Math.asin((PU.up.gun*puE(p,0,1)-.3)/.8),B=txSpin(A,2,[1,.35+.8*Math.cos(th),0],yaw),e=.74,z=.257+PU.up.gun*puE(p,0,1),y=.35+.8*Math.cos(th),G=txAdd(B,[1-e,y-e-.01,z]);for(let i=0;i<9;i++)G[i]*=e;
  const was=b.pit;b.pit=(was||0)*Math.max(0,p*4-3);gunTilt(G,b,L);b.pit=was;txPut('gun1',G,...L)}
 else if(k==='flame'){const f=s?fltS(m):null;if(s){const w=f.ang===null?null:f.ang+(m.on?.05*Math.sin(time*2.9+b.cx)+.02*Math.sin(time*7.3):0);yaw=puTurn(s,p,A,w,PU.gate.flame);f.vp+=(((m.on||time-f.last<2)&&p>.95?Math.max(-.7,Math.min(.8,f.pit)):0)-f.vp)*.15;pit=f.vp}hy=1.1;hz=.745+PU.up.flame*puE(p,0,.7)}
 else if(k==='radar'){if(live||m._a)txTurn(m,A,T);yaw=m._a||0}
 else if(k==='dish'){if(s&&m.on&&!paused)s.n=(s.n||0)+.004;if(s)pit=.081*(1-Math.cos(s.n||0))*(p>.99?1:puE(p,.6,1));hy=1.86;hz=2.57+PU.up.dish*puE(p,0,.6)}
 else if(k==='bay')puDrone(m,A,p);
 const Y=yaw?txSpin(A,2,[1,1,0],yaw):A,X=pit?txSpin(Y,0,[0,hy,hz],pit):Y;
 for(const[i,kind,n,o]of PU.N[k]){const hose=kind&&kind<1;if(hose&&far)continue;let a=o*12,c=a,f=0;if(n){const u=p*n,j=Math.min(n-1,Math.floor(u));a+=j*12;c=a+12;f=u-j}const M=kind===2?X:kind===1?Y:hose?(pit?txSpin(Y,0,[0,hy,hz],pit*kind):Y):A;txPut(PU.V[i],puMul(M,PU.K,a,c,f),...L)}
 if(k==='flame'&&s&&!m.ko){D=X.slice();try{fltFlame(b,m,fltS(m),txAdd(X,[0,0,PU.up.flame*puE(p,0,.7)]),T)}catch(e){if(!FLT.err)console.warn('flames:',FLT.err=e.message)}}
 // a shoe at every post of the frame that this module stands at: each slot has one corner of its tile
 const[sh,dz]=PU.shoe[k],lo=Math.min(...m.vx.map(v=>v[2])),V=PU.V[PU.N[sh][0][0]];for(const v of m.vx){if(v[2]!==lo&&!(k==='dish'&&v[2]===lo+2&&m.vx.some(w=>w[2]===lo&&w[0]===v[0]&&w[1]===v[1])))continue;const x=v[0]%2?-1:1,y=v[1]%2?-1:1;txPut(V,[x,0,0,0,0,y,0,1,0,b.x*S+v[0]+(x<0?1:0),(b.up||0)+v[2]+dz,b.y*S+v[1]+(y<0?1:0)],...L)}
 return true}
// the parked drone sits on the pad, legs folded while it is tucked away
const puDeck=p=>.4+PU.up.bay*puE(p,0,1)-.099*(1-puE(p,.3,1));
function puDrone(m,A,p){const d=m.dr;if(d&&d.s!=='dock'||!d&&!TXG)return;const B=txAdd(A,[1,1,puDeck(p)]);B[10]+=gY(B[9],B[11]);if(d&&!paused)d._r=(d._r||0)+(d._rv=(d._rv||0)*.96);drPut(B,0,d&&d._r||0,-.69*(1-puE(p,.3,1)),d?d.lm/DR.cap:0,0,(A[9]-P.x)**2+(A[11]-P.z)**2>3600,!TXG&&d)}
// where a point of the bed or the arc tower is now, in the world (without the ground's height)
const puAt=(b,m,v)=>{const A=puA(b,puR(b,m));return[0,1,2].map(i=>A[9+i]+A[i]*v[0]+A[3+i]*v[1]+A[6+i]*v[2])};
// what goes on around it: idle sparks between the arc tower's coils, spitting metal when it is knocked out
function puTail(b,m,A,on){if(on&&m.k==='arc'){const z=1.85+PU.up.arc*puE(puP(b,m),0,1);buIdle(m,puAt(b,m,[1.5,.5,z]),puAt(b,m,[.5,2.5,z]))}if(m.ko&&!TXG&&Math.random()<.04)burst(A[9]/S,A[11]/S,A[10]+.5,2,'spark',3)}
const puSmall=A=>{const B=txAdd(A,[.26,.26,0]);for(let i=0;i<9;i++)B[i]*=.74;return B};      // a gun's wreck fits over its frame too
// ---------- the beam across the top of a longer frame is left out where a module rises through it ----------
// for the tile at i, j: 0 = whole, else the picture's key and whether it lies along x
function puTile(b,i,j){if(!PU.ok||!b.mods)return null;const L=b.mods;if(b._pfn!==L.length||b._pfl!==L[L.length-1]){b._pfn=L.length;b._pfl=L[L.length-1];const nz=fdim(b)[2],c=[new Set(),new Set()];for(const m of L)if(puIs(m)&&m.vx.length>1&&Math.max(...m.vx.map(v=>v[2]))===nz-1)for(const a of[0,1]){const q=m.vx.map(v=>v[a]),lo=Math.min(...q),hi=Math.max(...q);for(let e=2;e<=hi;e+=2)if(e>lo)c[a].add(e)}b._pf=c[0].size||c[1].size?c:null}
 const c=b._pf;if(!c)return null;for(const a of[0,1]){const e=a?j:i,lo=c[a].has(e),hi=c[a].has(e+2);if(lo||hi)return[PU.V[PU.N[lo&&hi?'frame_both':lo?'frame_lo':'frame_hi'][0][0]],!a]}return null}
// ---------- the models ----------
try{if(gl&&TXR.P&&typeof PUM!=='undefined'){const u8=Uint8Array.from(atob(PUB64),c=>c.charCodeAt(0));PU.K=new Float32Array(Uint8Array.from(atob(PUK64),c=>c.charCodeAt(0)).buffer);PU.N={};for(const k in PUN)PU.N[k]=PUN[k].map(q=>[q[0],q[1]||0,q[2]||0,q[3]/12]);
 const vb=gl.createBuffer(),c={};gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,u8,gl.STATIC_DRAW);
 PUM.forEach(([t,off,n])=>{const set=t?'pu'+PUT[t]:'popup',key=set+String.fromCharCode(97+(c[set]=(c[set]??-1)+1)),a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);for(const[l,z,y,nr,o]of[[0,3,gl.SHORT,false,0],[1,1,gl.UNSIGNED_BYTE,false,6],[2,3,gl.BYTE,true,8],[3,2,gl.UNSIGNED_SHORT,true,12]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,z,y,nr,16,off+o)}
  gl.bindBuffer(gl.ARRAY_BUFFER,TXR.ib);for(let j=0;j<5;j++){gl.enableVertexAttribArray(4+j);gl.vertexAttribPointer(4+j,4,gl.FLOAT,false,80,j*16);gl.vertexAttribDivisor(4+j,1)}gl.bindVertexArray(null);TXR.vao[key]=[a,n];txReach(key,u8,off,n);PU.V.push(key);
  if(t)TXL.of[set]=PUT[t];
  if(t&&!Object.getOwnPropertyDescriptor(TXR.tex,set))Object.defineProperty(TXR.tex,set,{get:()=>TXR.tex[PUT[t]],enumerable:false})});
 txSet('popup',()=>txRetry(()=>Promise.all(['c','n','m'].map(s=>txPic('tx/popup_'+s+'.jpg',TX_SMALL?s==='m'?512:1024:0))),'lifts').then(t=>{if(t)TXR.tex.popup=t}),['popup','gun','flame','radar','dish','arc','relay','bay','bed']);PU.ok=true}}catch(e){console.error('lifts off:',e)}
