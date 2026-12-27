// ---------- what the second set looks like in the world ----------
// Looks picked by the user, Dec 27 [gospel]: Wide welder C (a fan of five torches), Arc splitter A (three horns with copper balls), Harpoon A (a barbed bolt with its reel), the Mine A, the claw of Grapple winch C.
// How they sit on the Zapper and move is [slop]. Meshes: 99-heads-data.js (loaded late), pictures tx/eqhead_*, both from models/equipment (heads.py). Tool space as in 43-zapper.js.
// A head rides on the Rock bit's telescope (99-bit.js): drawn in it sits folded between the four arms, for its work it runs out past them and unfolds.
const HD={ok:false,K:{},G:1.3,X0:.72,on:null,e:0,last:0,a:0,L:{
 wide:{pose:'weld',base:'wbase',out:3.3,mz:6.9,tilt:70,sh:[30,15,13,0,-1.55,27]},
 arcs:{pose:'shoot',base:'abase',out:2.5,mz:6},
 harp:{pose:'shoot',base:'hbase',out:2.3,mz:6.6}},IDLE:[45,20,19,0,-1.55,0]};
if(gl&&TXR.P&&BIT.ok)txLateJs('js/99-heads-data.js',()=>{setInit('eqhead',HDM,HDB64,HD.K,'equipment');HD.ok=true});
const hdOK=()=>HD.ok&&txOK('eqhead')&&txOK('eqbit');
{const SH0={...ZP.SH},MZ0={...ZP.MZ},_z=zapParts,NZ=/^noz/,tip=(A,x,y=0)=>zM(A,zT(x-3.58,y,-.1)); // the flashes of 75-flashes.js start at [3.58,0,.1] of what zapParts returns
 zapParts=function(J,spin,hot,dr){const w=!BIT.on&&hdOK()?Object.keys(HD.L).find(eqHas)||null:null,now=performance.now()/1000,dt=paused?0:Math.max(0,Math.min(.05,now-HD.last));HD.last=now;
  if(w!==HD.on){for(const k of['idle','weld','shoot']){ZP.SH[k]=SH0[k];ZP.MZ[k]=MZ0[k]}if(w){const q=HD.L[w];ZP.SH.idle=HD.IDLE;if(q.sh)ZP.SH[q.pose]=q.sh;ZP.MZ[q.pose]=q.mz}HD.on=w;HD.e=0;if(ZP.pose==='idle'||ZP.pose==='weld'||ZP.pose==='shoot')zapGo(ZP.pose)}
  if(!w)return _z(J,spin,hot,dr);
  const q=HD.L[w],out=ZP.pose===q.pose&&ZP.t>.3;HD.e=Math.max(0,Math.min(1,HD.e+(out?dt:-dt)/.24));const e=zSm(HD.e),fire=now-ZP.ft<.2&&!paused&&ZP.pose===q.pose&&ZP.t>.8;
  const r=_z(J,spin,hot,(n,A,g,i)=>{if(!NZ.test(n))dr(n,A,g,i)}),x=q.out*e,g=fire?1:hot;HD.a+=dt*(w==='arcs'&&fire?300:0);
  const H=zM(zT(HD.X0+x,0,0),zR(0,(q.tilt||0)*e+HD.a*(w==='arcs'))),h=(n,A,l)=>zHead(n,A,l,dr);for(let i=0;i<9;i++)H[i]*=HD.G;
  dr('bsh1',zT(HD.X0-1.86+x*.5,0,0));dr('bsh2',zT(HD.X0-1.84+x,0,0));h(q.base,H,g);
  if(w==='wide'){const T=[-2,-1,0,1,2].map(k=>zM(H,zM(zT(.853,0,0),zR(2,k*(9+19*e)))));for(const A of T)h('wtor',A,g);return e>.5?T.map(A=>tip(A,1.42)):r}
  if(w==='arcs'){const T=[0,1,2].map(k=>zM(H,zM(zR(0,k*120),zM(zT(1.287,.248,0),zR(2,-24*(1-e))))));for(const A of T)h('ahorn',A,g);return e>.5?T.map(A=>tip(A,1.2,.403)):r}
  const j=fire?Math.max(0,1-(now-ZP.ft)/.16):0;h('hbolt',zM(H,zT(1.75+.84*e+1.1*j,0,0)),g);return r}}
// the tool's own draw call only knows the Zapper's parts: ours go through it under their own names
function zHead(n,A,g,dr){ZP.key[n]=HD.K[n];dr(n,A,g)}
// ---------- mines on the ground, the claw at the end of the hook's rope ----------
{const _d=drawCables;drawCables=function(){_d();if(!hdOK())return;
  for(const m of GR.m){if(grD(m.x,m.z)>120)continue;const k=.35,on=!(m.t>0),b=on?.35+.65*Math.max(0,Math.sin(time*5+m.x)):.05;txPut(HD.K.gmine,[k,0,0,0,0,-k,0,k,0,m.x,.01,m.z],1,b,0,0)}
  const h=GR.h;if(!h)return;const p=h.o.map((v,i)=>v+(h.p[i]-v)*h.k),d=nrm3(h.p.map((v,i)=>v-h.o[i])),A=zLook(p.map((v,i)=>v-d[i]*.33),d,Math.abs(d[1])>.95?[1,0,0]:[0,1,0],.5),y=gY(p[0],p[2]);A[10]-=y;txPut(HD.K.gclaw,A,1,0,0,0);
  for(let k=0;k<3;k++)txPut(HD.K.gfing,zM(A,zM(zR(0,k*120),zM(zT(.316,.13,0),zR(2,h.k<1?16:-10)))),1,0,0,0)}}
