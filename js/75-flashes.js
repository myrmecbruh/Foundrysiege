// ---------- muzzle flashes: gun turrets, ship guns, lightning and the Zapper (v1.77) ----------
// Pictures from Photoshop (tx/fx_mz_*: jet = flame along the barrel, star = seen from the front, arc = electric burst, shot = glowing round), shell casing from
// Blender (74-flash-data.js). Sources: models/flash. All four pictures are white and take their colour here. The light itself is in 06-lights.js.
const MF={vm:[],act:-9,actC:null,col:{gun:[1,.62,.24],arc:[.6,.42,1],shoot:[.36,.68,1],mine:[.42,.9,1],mineHit:[1,.66,.26],weld:[1,.5,.14],build:[.4,1,.72],del:[1,.3,.14]}};
const mfW=(c,k)=>c.map(v=>v+(1-v)*k); // toward white-hot
// sprite along an axis: p = its middle
function mfJet(k,p,ax,l,s,c,a,t,v){zhSp(k,'jet',p,v||[0,0,0],s,c,a,t,true,0);const q=ZH.sp[ZH.sp.length-1];q.ax=ax;q.l=l;return q}
// ---- guns: the shot leaves from the pair of barrels whose turn it is. D = the tilted barrels' matrix (slot space), L[2] = hit tint ----
const MF_TIP=[[.3,.215,.385],[1.7,1.615,1.785]];
function mfShot(b,D){const to=b.fl;b.fl=null;if(!zhReady())return;const at=v=>[0,1,2].map(i=>D[9+i]+D[i]*v[0]+D[3+i]*v[1]+D[6+i]*v[2]),sd=b.fs=b.fs?0:1,T=MF_TIP[sd],c=MF.col.gun,ax=zhN([D[3],D[4],D[5]]),m=at([T[0],1.98,.58]),far=Math.hypot(m[0]-P.x,m[2]-P.z);
 dlFlash(m.map((v,i)=>v+ax[i]*.45),11,c,2.3,.13);if(far>120)return;
 for(const x of T.slice(1)){const q=at([x,1.98,.58]),l=1.25+zhR()*.6;mfJet('mz_jet',q.map((v,i)=>v+ax[i]*l*.42),ax,l,.3+zhR()*.1,mfW(c,.25),1,.085);
  // the round: a glowing streak that reaches the target within a tenth of a second
  const d=to.map((v,i)=>v-q[i]),n=Math.hypot(...d),u=d.map(v=>v/n),L=Math.min(2.6,n*.5);mfJet('mz_shot',q.map((v,i)=>v+u[i]*L*.5),u,L,.085,mfW(c,.35),1,Math.max(.03,(n-L)/260),u.map(v=>v*260))}
 zhSp('mz_star','b',m.map((v,i)=>v+ax[i]*.12),[0,0,0],.62+zhR()*.15,mfW(c,.35),1,.075,true,.5);
 for(let i=0;i<2;i++)zhSp('dust','b',m.map((v,j)=>v+ax[j]*(.2+i*.35)),ax.map((v,j)=>v*(1.6+i*1.4)+(j===1?.35:zhV(.3))),.2+i*.07,[.5,.49,.48],.34,.7+zhR()*.5,false,2.4,2.6);
 // an empty casing drops from the pod's outer side, still warm
 if(far<45&&MESH.hfx_casing){const o=sd?1:-1,sx=zhN([D[0],D[1],D[2]]),q=at([T[0]+o*.2,1.3,.66]);zhBit('hfx_casing',q,[0,1,2].map(i=>sx[i]*o*(1.5+zhR())+(i===1?1.6+zhR():zhV(.5))),.15,[.78,.55,.22],2.6,.35)}
 // metal sparks where it lands
 const bk=zhN(m.map((v,i)=>v-to[i]));if(far<90){zhSparks(to.map((v,i)=>v+bk[i]*.35),7,bk,4);zhSp('mz_star','b',to.map((v,i)=>v+bk[i]*.4),[0,0,0],.5,mfW(c,.3),.9,.1,true,1)}dlFlash(to.map((v,i)=>v+bk[i]*.6),5,c,1.3,.12)}
{const _g=gunTilt;gunTilt=function(B,b,L){const live=!TXG&&!GH,a=live&&b.tf!==undefined?time-b.tf:9,k=a<.34&&a>=0?(1-a/.34)**2:0; // the barrels kick back and slide home
 const to=Math.max(-1.1,Math.min(1.4,b.pit||0)),vp=(b.vp||0)+(to-(b.vp||0))*.2,D=txSpin(B,0,[0,1.2,.57],vp);
 if(k>0){const _p=txPut;txPut=function(key,A,...r){_p(key,key==='gun2'?txAdd(A,[0,-.2*k,0]):A,...r)};try{_g(B,b,L)}finally{txPut=_p}}else _g(B,b,L);
 if(live&&b.fl){const was=b.fl;try{mfShot(b,D)}catch(e){b.fl=null;if(!MF.err)console.warn('muzzle flash:',MF.err=e.message)}}}}
// ---- lightning: a burst at the tower and at every drone it jumps to ----
function mfArc(pts){if(!zhReady())return;const c=MF.col.arc;pts.forEach((p,i)=>{dlFlash(i?[p[0],p[1]+.3,p[2]]:p,i?6:11,c,i?2:3,.26);zhSp('mz_arc','b',p,[0,0,0],i?.8:1.3,mfW(c,.4),1,.2,true,.35);if(i)zhSparks(p,5,[0,1,0],3.5)})}
// ---- Zapper: drawn over the tool in your view, once a frame while it works ----
const mfV=(k,p,s,c,a)=>MF.vm.push({k,mode:'b',p,s,c,a,t:1,t0:1,grow:0,rot:zhR()*6.3,add:true});
function mfZap(firing,ready,mz,hit,f,tips,now){if(!ZH.ok)return;const K=ZP.kind,r=zhR(),fl=.72+.28*r,out=(p,d)=>p.map((v,i)=>v+f[i]*d);
 if(firing&&ready){const back=out(hit,-.25);
  if(K==='weld'){const c=MF.col.weld,z=Math.max(.05,Math.min(.34,ZP.d*.05));for(const q of tips)mfV('mz_star',q,.028+.012*zhR(),mfW(c,.3),.9);dlHold(out(mz,.15),3.5,c,.55*fl);dlHold(back,7,c,2.3*fl);mfV('mz_star',hit,z*(.8+.5*r),mfW(c,.45),1)}
  else if(K==='mine'){const c=MF.col.mine;mfV('mz_star',out(mz,.02),.10+.04*r,mfW(c,.35),1);dlHold(out(mz,.15),4.5,c,1*fl);dlHold(back,6.5,MF.col.mineHit,2*fl);mfV('mz_star',hit,Math.min(.5,.12+ZP.d*.035)*(.8+.4*r),mfW(MF.col.mineHit,.4),1)}
  else{const a=Math.max(0,1-(now-ZP.ft)/.15),c=MF.col.shoot;if(a>0){mfV('mz_arc',out(mz,.03),(.13+.07*r)*(.6+.4*a),mfW(c,.4),a);mfV('mz_star',out(mz,.02),.12*a,mfW(c,.5),a);dlHold(out(mz,.2),8,c,2.6*a*fl);if(ZP.d<39.9){dlHold(back,6.5,c,2.2*a*fl);mfV('mz_arc',out(hit,-.05),Math.min(.9,.2+ZP.d*.03)*(.7+.4*r),mfW(c,.35),a)}}}}
 // building and disassembling: one pulse from the nozzle for each thing placed or taken apart
 const q=(now-MF.act)/.22;if(q>=0&&q<1&&!firing){const a=(1-q)**2,c=MF.actC;mfV('mz_star',out(mz,.03),.16*(.5+.5*a),mfW(c,.35),a);dlHold(out(mz,.25),6,c,1.8*a)}}
const mfAct=(c,p)=>{MF.act=performance.now()/1000;MF.actC=c;if(p){dlFlash(p,6,c,2.2,.3);if(zhReady())zhSp('mz_star','b',p,[0,0,0],.7,mfW(c,.3),.8,.16,true,.8)}};
{const _p=place;place=function(t,x,y){const n=blds.length,b=_p.apply(this,arguments);if(b&&acting&&blds.length!==n)mfAct(MF.col.build,[b.cx*S,.7+(b.up||0),b.cy*S]);return b};
 const _r=remove;remove=function(b){const y=acting&&tool==='del'&&b&&!b.dead;const r=_r.apply(this,arguments);if(y)mfAct(MF.col.del,[b.cx*S,.8+(b.up||0),b.cy*S]);return r};
 const _m=modGrind;modGrind=function(b,m){const w=acting&&tool==='del'?slotW(b,m.vx[0]):null;const r=_m.apply(this,arguments);if(w){mfAct(MF.col.del,[w[0],w[1]+.3,w[2]]);if(ZH.ok)zhSparks(w,10,[0,1,0],3)}return r}}
{const _f=flush;flush=function(L,tr,scr=false){_f(L,tr,scr);if(L!=='vm'||tr||scr||!MF.vm.length)return;const k=ZH.sp;ZH.sp=MF.vm;MF.vm=[];try{zhSprites()}catch(e){if(!MF.err)console.warn('zapper flash:',MF.err=e.message)}ZH.sp=k;gl.disable(gl.BLEND);gl.depthMask(true)}}
