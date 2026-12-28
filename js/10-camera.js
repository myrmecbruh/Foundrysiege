// ---------- camera, aim ----------
let VW=0,VH=0,pr=1,autoRes=1,autoN=0;const VP=new Float32Array(16);
// VW, VH: the picture in screen pixels, always landscape on touch screens (lay() in index.html). Layout units are SCR.W, SCR.H = VW, VH / SCR.ui
function resize(){pr=Math.min(1.5,devicePixelRatio||1);VW=SCR.vw;VH=SCR.vh;gc.width=Math.max(1,VW*pr*OPT.res*autoRes|0);gc.height=Math.max(1,VH*pr*OPT.res*autoRes|0);o2.width=VW*pr|0;o2.height=VH*pr|0}
// phones only: once everything is loaded, below 27 pictures a second for 3 seconds on end, the 3D picture gets a step coarser, twice at most, until the page is loaded again. fps: counted every half second in 15-loop.js
function autoStep(fps){if(!SMALL||!started||over||paused||document.hidden||TXL.n||GL_ON&&!glReady()){autoN=0;return}autoN=fps<27?autoN+1:0;if(autoN>=6&&autoRes>.75){autoN=-6;autoRes*=.84;resize()}}
addEventListener('resize',resize);resize();
// OH: the overhead build mode (99-overhead.js). While it is on, P.yaw and P.pitch are the overhead view's, eye() is up there and fwd() goes through the cursor.
// aimR: a reach in metres for aiming, longer from up there
const OH={on:false,e:null,ray:null,R:130,l:9};const aimR=n=>OH.on?OH.R:n;
const eye=()=>OH.on&&OH.e?OH.e:[P.x,P.y+1.7+gY(P.x,P.z),P.z], // true height, see 01-plateau.js
 fwd=()=>{if(OH.on&&OH.ray)return OH.ray();const cp=Math.cos(P.pitch);return[-Math.sin(P.yaw)*cp,Math.sin(P.pitch),-Math.cos(P.yaw)*cp]};
// half the view's height at 1 m (Options > Field of view). The backpack is posed for 70 degrees, so the view eases there while it is open
function fovT(){const v=typeof BP!=='undefined'?BP.v:0;return Math.tan((OPT.fov+(70-OPT.fov)*v)*PI/360)}
function camMat(){const e=eye(),c=Math.cos(P.yaw),s=Math.sin(P.yaw),cp=Math.cos(P.pitch),sp=Math.sin(P.pitch);
 const c0=[c,0,-s],c1=[s*sp,cp,c*sp],c2=[s*cp,-sp,c*cp],dt=(v)=>v[0]*e[0]+v[1]*e[1]+v[2]*e[2];
 const V=[c0[0],c1[0],c2[0],0,c0[1],c1[1],c2[1],0,c0[2],c1[2],c2[2],0,-dt(c0),-dt(c1),-dt(c2),1];
 const f=1/fovT(),n=.08,fa=FARK,asp=VW/VH,Pm=[f/asp,0,0,0,0,f,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0];
 for(let c_=0;c_<4;c_++)for(let r=0;r<4;r++){let v=0;for(let k=0;k<4;k++)v+=Pm[k*4+r]*V[c_*4+k];VP[c_*4+r]=v}
 const tx=asp/f,ty=1/f;CAM.e=e;CAM.f=[-c2[0],-c2[1],-c2[2]];CAM.r=c0;CAM.u=c1;CAM.tx=tx;CAM.ty=ty;CAM.cx=Math.sqrt(1+tx*tx);CAM.cy=Math.sqrt(1+ty*ty);CAM.px=gc.height/2/ty;CAM.on=true}
// What the camera can see (v2.42). camSees: is a ball at a true height in view, and bigger than a speck? put(), txPut() and the plants ask it, so nothing behind you or outside the picture is drawn.
// The slack is for what bends with the land. SMALL: phones and tablets, where the lighter models take over nearer (LODK), because the picture has far fewer dots.
let FARK=450; // how far the picture reaches in metres; a scene can look further
let FOGK=1; // thinner fog while a scene looks far (99-hammer.js)
const CAM={on:false},SMALL=matchMedia('(pointer:coarse)').matches,LODK=SMALL?.5:1;
function camSees(x,y,z,R){const C=CAM,e=C.e,a=x-e[0],b=y-e[1],c=z-e[2],d=a*C.f[0]+b*C.f[1]+c*C.f[2],q=R*1.3+.5;if(d<-q)return false;if(R*C.px<d*1.1)return false;
 return Math.abs(a*C.r[0]+b*C.r[1]+c*C.r[2])-d*C.tx<q*C.cx&&Math.abs(a*C.u[0]+b*C.u[1]+c*C.u[2])-d*C.ty<q*C.cy}
function proj(x,y,z){return projT(x,y+gY(x,z),z)}
function projT(x,y,z){const w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];if(w<=.1)return null;return[((VP[0]*x+VP[4]*y+VP[8]*z+VP[12])/w*.5+.5)*VW,(1-((VP[1]*x+VP[5]*y+VP[9]*z+VP[13])/w*.5+.5))*VH]}
let aim={hit:false};
function doAim(){const o=eye(),f=fwd();let cur=null,prev=null,nd;
 for(let t=.2;t<60;t+=.1){const x=o[0]+f[0]*t,z=o[2]+f[2]*t,y=o[1]+f[1]*t-gY(x,z);if(y<-.05&&!PL.on)break;const tx=Math.floor(x/S),ty=Math.floor(z/S);
  const i=ty*W+tx;if(i!==cur){prev=cur;cur=i}let b=grid.get(i);if(b&&(b.fw>1||b.fh>1)&&!(x>b.x*S+INSET&&x<(b.x+b.fw)*S-INSET&&z>b.y*S+INSET&&z<(b.y+b.fh)*S-INSET))b=null;const wk=!b&&wrecks.get(i),h=b?BH[b.t]:(rock.get(i)||(nd=nodeBy(tx,ty))&&!grid.get(nd[1]*W+nd[0]))?terrH(x,z):wk?.8:0; /* ore crystals block the aim too */
  if(y<=h)return aim={hit:true,t,b,w:wk||null,rock:!b&&!!rock.get(i),cell:[tx,ty],prev:prev!==null?[tX(prev),tY(prev)]:null,p:[x,y,z]}}return aim={hit:false}}
const facing=()=>{const f=OH.on?[-Math.sin(P.yaw),0,-Math.cos(P.yaw)]:fwd();return Math.abs(f[0])>Math.abs(f[2])?(f[0]>0?0:2):(f[2]>0?1:3)};
const buildDir=()=>(facing()+rotOff)%4;
const big=t=>(typeof BIG!=='undefined'&&BIG[t])||(FP[t]&&(FP[t][0]>1||FP[t][1]>1)); // every welded machine snaps via spec(), even 1x1 presets
function curCell(){if(!aim.hit)return null;if(tool==='del'||tool==='inspect')return aim.b?[aim.b.x,aim.b.y]:aim.w?[aim.w.x,aim.w.y]:null;
 if(aim.w)return aim.cell;
 if(aim.b){if((tool==='belt'||tool==='split'||tool==='junc')&&aim.b.t==='belt')return[aim.b.x,aim.b.y];return aim.prev}if(aim.rock)return aim.prev;return aim.cell}
function spec(){if(!aim.hit||!DEF[tool])return null;const d=buildDir();if(aim.w&&aim.w.of===tool)return{x:aim.w.x,y:aim.w.y,d:aim.w.d};
 const c=curCell();if(!c)return null;const[fw,fh]=fpOf(tool,d);
 if(tool==='miner'){let bn=null,bd=10;for(const n of nodes){const dd=(n[0]-c[0])**2+(n[1]-c[1])**2;if(dd<bd&&ore.get(n[1]*W+n[0])){bd=dd;bn=n}}if(bn)return{x:bn[0],y:bn[1],d}}
 return{x:c[0]-(fw>>1),y:c[1]-(fh>>1),d}}

