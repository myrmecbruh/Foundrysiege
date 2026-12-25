// ---------- belt motor (v2.52 as a part in a belt; its own piece since v2.65) ----------
// [gospel, tentative] (user, Dec 25): "an item you build like a junction or router, but it must highlight the affected belts during placement. Once active, those belts must
// have an indicator light on them so player can find gaps." How it plays is to be reviewed at the end of the roadmap. [slop]: twice the speed, 20 m each way, one heavy motor, ground belts only.
// It goes down as a ghost of its own kind (t 'bmot') that keeps the belt's items moving, like a router ghost (35-lanes.js). Welded, it is a belt again, with b.drv = 1, so everything
// that knows belts knows it. It drives the line through it DRV_N metres each way, round bends and up ramps, not through routers, junctions or machines.
// b._fast = 2 on every driven belt (worked out by drvScan, never saved); lifts go as fast as the belt they meet (77-lift.js). Models: 98-beltmotor-data.js, models/options/scripts/opt_drive.py, opt_lamp.py
const DRV_N=20,DRV={t:0,on:[]};
DEF.bmot={n:'Belt motor',cost:{servo:1},hp:60,d:'Aim at a straight belt on the ground: the belts it will drive light up. It runs up to 20 m of the line each way twice as fast, 240 items/min. Routers, junctions and machines stop it. Weld it with the Zapper. Lights show which belts are driven.'};
FP.bmot=[.5,.5];BH.bmot=BH.belt;WALK.bmot=1;BELTY.bmot=1;
const drvBelt=n=>n&&!n.dead&&(n.t==='belt'&&!n.ghost||n.t==='bmot');
const drvNext=b=>{const n=laneIn(b.lx+DX[b.d],b.ly+DY[b.d],evOut(b));return n!==b&&drvBelt(n)&&feeds(b,n)?n:null},
 drvPrev=b=>{for(const d of[2,3,1]){const n=laneOut(b.lx+DX[(b.d+d)%4],b.ly+DY[(b.d+d)%4],evIn(b));if(n!==b&&drvBelt(n)&&drvNext(n)===b)return n}return null}; // the line itself: from behind, else round the bend
function drvLine(b){const s=new Set([b]);for(const f of[drvNext,drvPrev]){let c=b;for(let i=0;i<DRV_N;i++){c=f(c);if(!c||s.has(c))break;s.add(c)}}return s}
function drvScan(){for(const b of DRV.on)b._fast=0;const s=new Set();for(const b of blds)if(b.drv&&!b.dead&&!b.ghost){b.straight=true;for(const c of drvLine(b))s.add(c)}for(const b of s)b._fast=2;DRV.on=[...s];
 // where each belt comes in its line, for the blink that runs with the flow
 const seen=new Set(),walk=b=>{let i=0;while(b&&s.has(b)&&!seen.has(b)){seen.add(b);b._li=i++;b=drvNext(b)}};for(const b of s){const p=drvPrev(b);if(!p||!s.has(p))walk(b)}for(const b of s)walk(b)}
// why a motor can't go on belt b, or null
const drvErr=b=>b.lv||b.sl?'Belt motors stand on the ground, not on raised belts or ramps':b.drv?'There is a motor on this belt already':curveOf(b)?'A belt motor needs a straight belt':null;
function drvBack(b){partsBack('servo',1,b);b.drv=0;b.straight=false;DRV.t=0}
// the ghost, finished or given up, is a belt again
function drvToBelt(b){b.t='belt';b.ghost=0;b.paid=1;b.d=b.und??b.d;delete b.und;b.cost={...DEF.belt.cost};b.mhp=DEF.belt.hp;b.hp=Math.min(b.hp,b.mhp);orderDirty=flowDirty=true;DRV.t=0}
{const _a=act;act=function(x,y,first,dir){if(over||!started||tool!=='bmot'&&tool!=='del')return _a.apply(this,arguments);const ex=first&&evTop()||laneB(x,y);
  if(tool==='del'){if(first&&ex&&ex.drv){drvBack(ex);toast('Belt motor taken off, the belt stays');return}if(first&&ex&&ex.t==='bmot'){for(const k in ex.got||{})partsBack(k,ex.got[k],ex);delete ex.got;drvToBelt(ex);toast('Belt motor taken off, the belt stays');return}return _a.apply(this,arguments)}
  if(!first)return null; // one at a time: holding the button must not lay a row of motors
  if(!ex||ex.t!=='belt'){toast(ex?ex.t==='bmot'?'This one waits for its parts':'Aim at a belt':'Aim at a belt: a motor drives the line it stands on',1);return null}
  const e=drvErr(ex);if(e){toast(e,1);return null}const n=drvLine(ex).size,b=laneSwap(ex,'bmot',true);if(b){DRV.t=0;toast('Belt motor: will drive '+n+' m. '+(CW_OFF?'Weld it with the Zapper':'Your drones bring it'))}return b};
 const _w=weld;weld=function(b,dt){_w(b,dt);if(b.t!=='bmot'||b.ghost)return;drvToBelt(b);b.drv=1;b.straight=true;b.hp=b.mhp=DEF.bmot.hp};
 const _s=step;step=function(dt){DRV.t-=dt;if(DRV.t<=0){DRV.t=.5;drvScan()}_s(dt)};
 const _r=refundParts;refundParts=function(b){if(b.drv)drvBack(b);_r(b)};const _n=newGame;newGame=function(){DRV.on=[];DRV.t=0;return _n.apply(this,arguments)};
 const _o=setOpt;setOpt=function(b,k,v){if(k!=='drv')return _o(b,k,v);if(b.drv)drvBack(b)}}
function drvPanel(b){return b.drv?`<div>${ic('servo')} Belt motor: drives ${drvLine(b).size} m of this line twice as fast</div><div class="seg"><button data-a="set" data-k="drv" data-v="0">Take the motor off</button></div>`:b._fast?`<div>${ic('servo')} Driven by a belt motor</div>`:''}
{const b=tbs.bmot=mkTool('Belt motor',()=>setTool('bmot')),h=document.createElement('div');b.querySelector('.k').innerHTML=costStr(DEF.bmot.cost);bar.insertBefore(b,tbs.junc.nextSibling);h.className='hk';h.innerHTML=KH('9');b.appendChild(h);HOTBAR.push(()=>setTool('bmot'))}
// ---------- looks ----------
// belts a motor would drive while it is being placed, and while its ghost waits to be welded
let drvLit=new Set();
{const _p=portPreviewAll;portPreviewAll=function(T){_p(T);drvLit=new Set();if(tool==='bmot'&&aim.hit){const c=curCell(),ex=c&&laneB(c[0],c[1]);if(ex&&ex.t==='belt'&&!drvErr(ex))drvLit=drvLine(ex)}
  for(const b of blds)if(b.t==='bmot'&&!b.dead&&Math.hypot(b.cx*S-P.x,b.cy*S-P.z)<40)for(const q of drvLine(b))drvLit.add(q)}}
// the motor (body, drum, cogs, chain) on its belt, and a pair of lights on every other driven belt. Space of the models: one lane, x to the belt's right, y against its flow, metres
const BMK={};let bmOK=false;
try{if(gl&&TXR.P&&typeof BMM!=='undefined'){setInit('bmot',BMM,BMB64,BMK,'belt motor');bmOK=true}}catch(e){console.error('belt motor models off:',e)}
const bmAt=(b,x,y,z)=>{const X=[-DZ_(b),DX[b.d]],Y=[-DX[b.d],-DZ_(b)],cx=b.cx*S-(X[0]+Y[0])/2,cz=b.cy*S-(X[1]+Y[1])/2,s=b.sl||0;return[X[0],0,X[1],Y[0],-s,Y[1],0,1,0,cx+X[0]*x+Y[0]*y,evOut(b)-s*y+z,cz+X[1]*x+Y[1]*y]},DZ_=b=>DY[b.d];
const BM_Y=1.03,BM_Z=.385,BM_R=.135,BM_P=.106; // heights of the upper and lower cogs, pitch radius of the upper cog, pitch of the chain
function bmMotor(b,T,run){const a=run?T*4*Math.PI:0,sh=run?(T*4*Math.PI*BM_R)%BM_P:0,p=(k,A,g)=>txPut(BMK[k],A,1,g||0,b.hit>0?.55:0,0),spin=(y,z)=>{const A=bmAt(b,0,y,z),c=Math.cos(a),n=Math.sin(a),Y=[A[3],A[4],A[5]];return[A[0],A[1],A[2],Y[0]*c,n,Y[2]*c,-Y[0]*n,c,-Y[2]*n,A[9],A[10],A[11]]};
 p('body',bmAt(b,0,0,0));p('drum',spin(.5,BM_Y));p('cogs',spin(.5,BM_Z));p('chain',bmAt(b,0,.405,sh));p('chain',bmAt(b,0,.595,-sh))}
// [gospel] (user, Dec 25): "like B but thinner. Have them blink in sequence". One flash runs down the line every BM_GAP metres, BM_BL times a second; between flashes they glow faintly, so a belt without lights still shows
const BM_BL=1.3,BM_GAP=6,bmBlink=(b,T)=>{const f=((T*BM_BL-(b._li||0)/BM_GAP)%1+1)%1;return f<.16?1.3:.28+1.02*Math.max(0,1-(f-.16)/.3)**2};
function bmLamps(b,T){const L=b.hit>0?.55:0,g=bmBlink(b,T);if(!b.cv){for(const x of[.115,.885])txPut(BMK.lamp,bmAt(b,x,.5,.33),1,g,L,0);return}
 // round a bend: one on the outer rail, half way, along the curve
 const q=b.cv>0?1:-1,D=[DX[b.d],DY[b.d]],R=[-D[1],D[0]],k=-.126,u=[D[0]*k+R[0]*k*q,D[1]*k+R[1]*k*q],h=.7071,Y=[(D[0]-R[0]*q)*h,(D[1]-R[1]*q)*h];txPut(BMK.lamp,[-Y[1],0,Y[0],Y[0]*.75,0,Y[1]*.75,0,1,0,b.cx*S+u[0],evOut(b)+.33,b.cy*S+u[1]],1,g,L,0)}
{const _b=bld3;bld3=function(b,T){if(b.t!=='bmot'&&b.t!=='belt')return _b(b,T);const ok=bmOK&&txOK('bmot');
  if(b.t==='belt'){const lit=!GH&&drvLit.has(b),o=VMT;if(lit)VMT=VM_C.good;try{_b(b,T)}finally{VMT=o}if(ok&&!GH)b.drv?bmMotor(b,T,!paused):b._fast&&bmLamps(b,T);return}
  // a ghost: the belt under it runs on and looks like one; only the motor is see-through
  const g=GH,pre=GH&&!b.ghost;if(!pre){GH=null;b.t='belt';b.ghost=0;try{const o=VMT;if(drvLit.has(b))VMT=VM_C.good;_b(b,T);VMT=o}finally{b.t='bmot';b.ghost=1;GH=g}}
  if(ok){TXG=pre?txTint(GH,GH[3]+.42):txTintF('bmot',.3+.4*(b.wp||0));bmMotor(b,T,false);TXG=0}}}
