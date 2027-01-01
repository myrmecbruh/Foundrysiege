// ---------- muzzle flashes: gun turrets, ship guns, lightning and the Zapper (v1.79) ----------
// Pictures from Photoshop (tx/fx_mz_*: jet = flame along the barrel, star = seen from the front, arc = electric burst, shot = glowing round), shell casing from
// Blender (74-flash-data.js). Sources: models/flash. All four pictures are white and take their colour here. The light itself is in 06-lights.js.
const MF={vm:[],act:-9,actC:null,col:{gun:[1,.62,.24],arc:[.6,.42,1],shoot:[.36,.68,1],mine:[.42,.9,1],mineHit:[1,.66,.26],weld:[1,.5,.14],build:[.4,1,.72],del:[1,.3,.14]}};
const mfW=(c,k)=>c.map(v=>v+(1-v)*k); // toward white-hot
// sprite along an axis: p = its middle
function mfJet(k,p,ax,l,s,c,a,t,v){zhSp(k,'jet',p,v||[0,0,0],s,c,a,t,true,0);const q=ZH.sp[ZH.sp.length-1];q.ax=ax;q.l=l;return q}
// ---- guns: the shot leaves from the pair of barrels whose turn it is. D = the tilted barrels' matrix (slot space), L[2] = hit tint ----
const MF_TIP=[[.3,.215,.385],[1.7,1.615,1.785]];
function mfShot(b,D){const to=b.fl;b.fl=null;if(!zhReady())return;const at=v=>[0,1,2].map(i=>D[9+i]+D[i]*v[0]+D[3+i]*v[1]+D[6+i]*v[2]),sd=b.fs=b.fs?0:1,T=MF_TIP[sd],c=MF.col.gun,ax=zhN([D[3],D[4],D[5]]),up=gY(b.cx*S,b.cy*S),m=at([T[0],1.98,.58]).map((v,i)=>i===1?v+up:v),far=Math.hypot(m[0]-P.x,m[2]-P.z);
 dlFlash(m.map((v,i)=>v+ax[i]*.45),11,c,2.3,.13);if(far>120)return;
 for(const x of T.slice(1)){const q=at([x,1.98,.58]).map((v,i)=>i===1?v+up:v),l=1.25+zhR()*.6;mfJet('mz_jet',q.map((v,i)=>v+ax[i]*l*.42),ax,l,.3+zhR()*.1,mfW(c,.25),1,.085);
  // the round: a glowing streak that flies with the shot itself (99-shots.js)
  const g=to.s;if(!g||g.end)continue;const d=to.map((v,i)=>v-q[i]),n=Math.hypot(...d)||1,u=d.map(v=>v/n);(g.sp=g.sp||[]).push([mfJet('mz_shot',q,u,Math.min(2.6,n*.5),.085,mfW(c,.35),1,3),q.map((v,i)=>v-g.o[i])]);gsDraw(g)}
 zhSp('mz_star','b',m.map((v,i)=>v+ax[i]*.12),[0,0,0],.62+zhR()*.15,mfW(c,.35),1,.075,true,.5);
 for(let i=0;i<2;i++)zhSp('dust','b',m.map((v,j)=>v+ax[j]*(.2+i*.35)),ax.map((v,j)=>v*(1.6+i*1.4)+(j===1?.35:zhV(.3))),.2+i*.07,zhDim([.5,.49,.48]),.34,.7+zhR()*.5,false,2.4,2.6);
 // an empty casing drops from the pod's outer side
 if(far<45&&MESH.hfx_casing){const o=sd?1:-1,sx=zhN([D[0],D[1],D[2]]),q=at([T[0]+o*.2,1.3,.66]).map((v,i)=>i===1?v+up:v);zhBit('hfx_casing',q,[0,1,2].map(i=>sx[i]*o*(1.5+zhR())+(i===1?1.6+zhR():zhV(.5))),.125,[.8,.56,.22],2.6)}}
// where a shot lands: metal sparks on an enemy, a little dust on the ground. bk = back along its path
function mfLand(to,bk,foe){if(!zhReady())return;const c=MF.col.gun,far=Math.hypot(to[0]-P.x,to[2]-P.z);if(far>120)return;const was=SPT;SPT=1;try{
 if(!foe){if(far<60)for(let i=0;i<2;i++)zhSp('dust','b',to,[zhV(.6),.9+zhR(),zhV(.6)],.16,zhDim([.5,.47,.42]),.4,.6+zhR()*.4,false,2.2,2.4);return}
 if(far<90){zhSparks(to.map((v,i)=>v+bk[i]*.35),7,bk,4);zhSp('mz_star','b',to.map((v,i)=>v+bk[i]*.4),[0,0,0],.5,mfW(c,.3),.9,.1,true,1)}dlFlash(to.map((v,i)=>v+bk[i]*.6),5,c,1.3,.12)}finally{SPT=was}}
{const _g=gunTilt;gunTilt=function(B,b,L){const live=!TXG&&!GH,a=live&&b.tf!==undefined?time-b.tf:9,k=a<.34&&a>=0?(1-a/.34)**2:0; // the barrels kick back and slide home
 const to=Math.max(-1.1,Math.min(1.4,b.pit||0)),vp=(b.vp||0)+(to-(b.vp||0))*.2,D=txSpin(B,0,[0,1.2,.57],vp);
 if(k>0){const _p=txPut;txPut=function(key,A,...r){_p(key,key==='gun2'?txAdd(A,[0,-.2*k,0]):A,...r)};try{_g(B,b,L)}finally{txPut=_p}}else _g(B,b,L);
 if(live&&b.fl){const was=b.fl;try{SPT=1;mfShot(b,D)}catch(e){b.fl=null;if(!MF.err)console.warn('muzzle flash:',MF.err=e.message)}finally{SPT=0}}}}
// ---- lightning: a burst at the tower and at every drone it jumps to ----
function mfArc(pts){if(!zhReady())return;pts=pts.map(p=>[p[0],p[1]+gY(p[0],p[2]),p[2]]);SPT=1;try{mfArcT(pts)}finally{SPT=0}}
function mfArcT(pts){const c=MF.col.arc;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],n=Math.max(1,Math.round(Math.hypot(...b.map((v,j)=>v-a[j]))/6)),J=[a];for(let k=1;k<n;k++)J.push(a.map((v,j)=>v+(b[j]-v)*k/n+zhV(.9)));J.push(b);
  for(let k=1;k<=n;k++){mfBolt('arcv',J[k-1],J[k],.2,.26);mfBolt('arcv',J[k-1],J[k],.13,.14)}} // two strands: a long one and a short bright one
 pts.forEach((p,i)=>{dlFlash(i?[p[0],p[1]+.3,p[2]]:p,i?6:11,c,i?2:3,.26);zhSp('mz_arc','b',p,[0,0,0],i?.8:1.3,mfW(c,.4),1,.2,true,.35);if(i)zhSparks(p,5,[0,1,0],3.5)})}
// one stretch of lightning from a to b; w = half width as a part of its length, t = seconds
function mfBolt(k,a,b,w,t){const l=Math.hypot(...b.map((v,i)=>v-a[i]));zhSp(k+(zhR()*3|0),'ab',a,[0,0,0],Math.min(1.1,l*w)*(zhR()<.5?-1:1),[1,1,1],1,t,true);const q=ZH.sp[ZH.sp.length-1];q.b=b.slice();q.crk=[k,3]}
// the arc tower at rest: a spark keeps jumping between its two poles a and b
function buIdle(m,a,b){if(!zhReady()||paused||!wrNear(a[0],a[2],110))return;const n=performance.now()/1000;if(n<(m._az||0)&&n>m._az-1)return;m._az=n+.05+zhR()*(zhR()<.2?.3:.07);mfBolt('arcv',a.map(v=>v+zhV(.1)),b.map(v=>v+zhV(.1)),.17,.09+zhR()*.13)}
// ---- Zapper: drawn over the tool in your view, once a frame while it works ----
// beam from a to b over the tool: half width s0 at a and s at b; sl = lengths of picture a second it slides, tl = metres a picture covers
const mfB=(k,a,b,s0,s,c,al,tl,sl)=>{const u=tl?-(performance.now()/1000*sl)%1:0;MF.vm.push({T:1,k,mode:'ab',p:a,b,s0,s,c,a:al,t:1,t0:1,grow:0,rot:0,add:true,u0:u,u1:tl?u+Math.hypot(...b.map((v,i)=>v-a[i]))/tl:1})};
const mfV=(k,p,s,c,a)=>MF.vm.push({T:1,k,mode:'b',p,s,c,a,t:1,t0:1,grow:0,rot:zhR()*6.3,add:true});
function mfZap(...a){SPT=1;try{mfZapT(...a)}finally{SPT=0}} // works with true places: they come from the tool and the aim
function mfZapT(firing,ready,mz,hit,f,tips,now){if(!zhReady())return;mfTrail(now);mfHeatDraw(now);const K=ZP.kind,r=zhR(),fl=.72+.28*r,out=(p,d)=>p.map((v,i)=>v+f[i]*d),bd=zhN(hit.map((v,i)=>v-mz[i])),mo=d=>mz.map((v,i)=>v+bd[i]*d); // mo = d metres out of the muzzle, along the beam
 if(firing&&ready){const back=out(hit,-.25);
  if(K==='weld'){const c=MF.col.weld,z=Math.max(.05,Math.min(.34,ZP.d*.05));for(const q of tips)mfB('beam_weld',q,hit,.02,.02+ZP.d*.01,mfW(c,.12),.95,1.6,3);
   if(zhR()<.8)zhSparks(back,1+(zhR()*2|0),f.map(v=>-v),2.2);if(!MF.tr.length||Math.hypot(...MF.tr[MF.tr.length-1].p.map((v,i)=>v-hit[i]))>.03)MF.tr.push({p:hit.slice(),t:now,n:MF.tn+=.1});
   for(const q of tips)mfV('mz_star',q,.028+.012*zhR(),mfW(c,.3),.9);dlHold(mo(.15),3.5,c,.55*fl);dlHold(back,7,c,2.3*fl);mfV('mz_star',hit,z*(.8+.5*r),mfW(c,.45),1)}
  else if(K==='mine'){const c=MF.col.mine,w=.9+.2*r;mfHeat(hit,MF.hd,f.map(v=>-v));mfB('beam_mine',mo(.02),hit,.045*w,(.05+ZP.d*.018)*w,mfW(c,.3),1,2.4,2.6);mfB('beam_mine',mo(.02),hit,-.03,-(.035+ZP.d*.011),mfW(c,.6),.7,1.5,4.1);
   if(zhR()<.55)zhSparks(back,2,f.map(v=>-v),3);
   mfV('mz_star',mo(.02),.10+.04*r,mfW(c,.35),1);dlHold(mo(.15),4.5,c,1*fl);dlHold(back,6.5,MF.col.mineHit,2*fl);mfV('mz_star',hit,Math.min(.5,.12+ZP.d*.035)*(.8+.4*r),mfW(MF.col.mineHit,.4),1)}
  else{const a=Math.max(0,1-(now-ZP.ft)/.15),c=MF.col.shoot;if(a>0){const n=Math.max(1,Math.min(6,Math.round(ZP.d/4)));let p0=mo(.02);for(let i=1;i<=n;i++){const u=i/n,p1=mz.map((v,j)=>v+(hit[j]-v)*u+(i<n?zhV(.05*ZP.d/n):0)),l=ZP.d/n,sg=zhR()<.5?-1:1,w=j=>sg*Math.min(l*.2,.05+ZP.d*j*.022);mfB('bolt'+(zhR()*3|0),p0,p1,w((i-1)/n),w(u),[1,1,1],Math.min(1,a*1.4));p0=p1}
   mfV('mz_arc',mo(.03),(.13+.07*r)*(.6+.4*a),mfW(c,.4),a);mfV('mz_star',mo(.02),.12*a,mfW(c,.5),a);dlHold(mo(.2),8,c,2.6*a*fl);if(ZP.d<39.9){dlHold(back,6.5,c,2.2*a*fl);mfV('mz_arc',out(hit,-.05),Math.min(.9,.2+ZP.d*.03)*(.7+.4*r),mfW(c,.35),a)}}}}
 // building and disassembling: one pulse from the nozzle for each thing placed or taken apart
 const q=(now-MF.act)/.22;if(q>=0&&q<1&&!firing){const a=(1-q)**2,c=MF.actC;mfV('mz_star',mo(.03),.16*(.5+.5*a),mfW(c,.35),a);dlHold(mo(.25),6,c,1.8*a)}}
// the seam the welding leaves: white-hot, then yellow, orange and dull red within a second
MF.tr=[];MF.tn=0;function mfTrail(now){const L=MF.tr=MF.tr.filter(q=>now-q.t<1.1&&q.t<=now).slice(-60);for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];if(b.t-a.t>.2||Math.hypot(...b.p.map((v,j)=>v-a.p[j]))>.5)continue;const h=1-(now-b.t)/1.1,w=.02+ZP.d*.0035;
 MF.vm.push({T:1,k:'bead',mode:'ab',p:a.p,b:b.p,s0:w,s:w,c:[1,.16+.76*h*h,.03+.6*h**4],a:Math.min(1,h*1.5),t:1,t0:1,grow:0,rot:0,add:true,u0:a.n,u1:b.n})}}
// ore under the mining beam heats up and stays hot for a while, like the welder's seam but in the beam's blue, white-blue when hottest and deep blue as it cools [gospel] (user, Dec 30: "show residual heat when you are mining ore ... Maybe in a different color"; how long and how big is Claude's)
// MF.ht: spots {p, h heat 0..1, r metres across the middle}: a second of beam makes one fully hot, MF.HT seconds cool it
MF.ht=[];MF.HT=5;function mfHeat(p,dt,out){let q=null,d=.22;for(const o of MF.ht){const e=Math.hypot(o.p[0]-p[0],o.p[1]-p[1],o.p[2]-p[2]);if(e<d){d=e;q=o}}if(!q){MF.ht.push(q={p:p.map((v,i)=>v+out[i]*.05),h:0,rot:zhR()*6.3});if(MF.ht.length>40)MF.ht.shift()}q.h=Math.min(1,q.h+dt*(1+1/MF.HT))}
function mfHeatDraw(now){const dt=paused?0:Math.min(.05,Math.max(0,now-(MF.hl||now)));MF.hl=now;MF.hd=dt;const c=MF.col.mine;let top=null;for(const q of MF.ht){q.h-=dt/MF.HT;if(q.h>0&&(!top||q.h>top.h))top=q}MF.ht=MF.ht.filter(q=>q.h>0);
 const e=eye();for(const q of MF.ht){const h=q.h,w=h*h*h,d=q.p.map((v,i)=>e[i]-v),D=Math.max(.8,Math.hypot(...d)),n=Math.min(.55,D*.4)/D;/* drawn a little nearer to the eye, and as much smaller: the ore's shape stands out of the round it is hit on */MF.vm.push({T:1,k:'dust',mode:'b',p:q.p.map((v,i)=>v+d[i]*n),s:(.2+.2*Math.sqrt(h))*(1-n),c:[.03+.3*w,.16+.6*h*h,1],a:Math.min(1,h*1.6),t:.8,t0:1,grow:0,rot:q.rot,add:true})}
 if(top)dlHold(top.p,3,c,.7*top.h)}
const mfAct=(c,p)=>{MF.act=performance.now()/1000;MF.actC=c;if(p){dlFlash(p,6,c,2.2,.3);if(zhReady())zhSp('mz_star','b',p,[0,0,0],.7,mfW(c,.3),.8,.16,true,.8)}};
{const _p=place;place=function(t,x,y){const n=blds.length,b=_p.apply(this,arguments);if(b&&acting&&blds.length!==n)mfAct(MF.col.build,[b.cx*S,.7+(b.up||0),b.cy*S]);return b};
 const _r=remove;remove=function(b){const y=acting&&tool==='del'&&b&&!b.dead;const r=_r.apply(this,arguments);if(y)mfAct(MF.col.del,[b.cx*S,.8+(b.up||0),b.cy*S]);return r};
 const _m=modGrind;modGrind=function(b,m){const w=acting&&tool==='del'?slotW(b,m.vx[0]):null;const r=_m.apply(this,arguments);if(w){mfAct(MF.col.del,[w[0],w[1]+.3,w[2]]);if(ZH.ok)zhSparks(w,10,[0,1,0],3)}return r}}
{const _f=flush;flush=function(L,tr,scr=false){_f(L,tr,scr);if(L!=='vm'||tr||scr||!MF.vm.length)return;const k=ZH.sp;ZH.sp=MF.vm;MF.vm=[];try{zhSprites()}catch(e){if(!MF.err)console.warn('zapper flash:',MF.err=e.message)}ZH.sp=k;gl.disable(gl.BLEND);gl.depthMask(true)}}
