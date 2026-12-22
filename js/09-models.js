// ---------- 3D models ----------
// ores ride as chunks broken off the minerals (41-minerals.js); iv = the item's own number (0-1), kept as it moves belt to belt, picks the chunk and its turn.
// They bump and rock with the distance travelled, so a stopped chunk sits still.
const ONE3=[1,1,1];function item3(it,x,z,y,iv){const c=COL[it];if((it==='io'||it==='co'||it==='coal')&&MESH['m_'+it+'k0']){const s=iv??.37,nm='m_'+it+'k'+((s*997|0)%CHUNKS),M=MESH[nm],sc=.36*(.9+.2*((s*7919)%1)),ph=(x+z)*4.2+s*50,bump=Math.max(0,Math.sin(ph*2.3))**8*.03;
  put(nm,x,y+M.lift*sc+bump+.005,z,s*6.283+.1*Math.sin(ph*.6),M.rest[0]+.1*Math.sin(ph*1.3+s*9)+bump*2,M.rest[1]+.1*Math.sin(ph*1.7+s*5),sc,sc,sc,ONE3,0);return}
 if(it==='io'||it==='co'||it==='coal')put('sph',x,y+.14,z,0,0,0,.34,.28,.34,c,0);else if(it==='am')put('cyl',x,y,z,0,0,0,.2,.42,.2,c,.25);else if(it==='ic')put('box',x,y,z,0,0,0,.44,.08,.44,c,.4);else put('box',x,y,z,0,0,0,.44,.14,.44,c,.08)}
function gunHead(b,y,col,s){s=s||1;at(b.cx*S,b.cy*S,-b.ang);pt('box',0,y,0,2*s,1.1*s,2*s,col);pt('box',-1.1*s,y+.2*s,0,.3*s,.8*s,1.4*s,C.yel,.25);for(const z of[-.38,.38])pt('box',1.5*s,y+.4*s,z*s,1.6*s,.26*s,.26*s,C.barrel);pt('box',2.3*s,y+.37*s,0,.2*s,.36*s,1.1*s,C.dark)}
function slab(f,Lm,Wd){const e=.06;pt('box',0,0,0,Lm-2*e,.12,Wd-2*e,C.slab);
 for(const s of[-1,1]){pt('box',s*(Lm/2-e-.12),.12,0,.24,.025,Wd-2*e,C.yel,.15);pt('box',0,.12,s*(Wd/2-e-.12),Lm-2*e,.025,.24,C.yel,.15)}
 for(let i=1;i<f[1];i++)pt('box',-Lm/2+i*S,.12,0,.05,.012,Wd-.6,C.dark);for(let i=1;i<f[0];i++)pt('box',0,.12,-Wd/2+i*S,Lm-.6,.012,.05,C.dark)}
function ports3(b,T){const d=b.d,yaw=-d*PI/2,pulse=.55+Math.sin(T*4)*.35;
 const dock=(c,out)=>{const iw=out?-1:1,bx=c[0]+.5+DX[d]*.5*iw,bz=c[1]+.5+DY[d]*.5*iw,lx=(bx+DX[d]*iw*INSET/2/S)*S,lz=(bz+DY[d]*iw*INSET/2/S)*S,wx=(bx+DX[d]*iw*INSET/S)*S,wz=(bz+DY[d]*iw*INSET/S)*S,gx=(c[0]+.5)*S,gz=(c[1]+.5)*S,col=out?C.yel:C.inport;
  put('box',lx,0,lz,yaw,0,0,INSET,.35,1.6,C.dark,0);put('box',lx,.35,lz,yaw,0,0,INSET,.05,1.2,col,.5);put('box',wx,.3,wz,yaw,0,0,.12,1.8,1.7,col,.45);put('box',wx-DX[d]*iw*.08,.15,wz-DY[d]*iw*.08,yaw,0,0,.06,.75,1.1,C.dark,0);
  put('box',gx,.01,gz,0,0,0,1.85,.02,1.85,col,.15);put('tri',gx,.03,gz,yaw,0,0,1.3,.04,1.3,col,pulse)};
 if(OUTS[b.t])dock(outCell(b),true);for(const c of inCells(b))dock(c,false)}
function port(lx,lz,out){pt(out?'tri':'box',lx,.72,lz,out?1.4:.5,.08,out?1.4:1.6,out?C.yel:C.inport,.7)}
function bld3(b,T){if(FR[b.t]){frame3(b,T);return}const hit=b.hit>0,hc=c=>hit?C.hit:c,yaw=-b.d*PI/2;at(b.cx*S,b.cy*S,yaw);const f=FP[b.t]||[1,1],Lm=f[1]*S,Wd=f[0]*S,K=kf(b.t);const scl=()=>{PB.kx=K[0];PB.kz=K[1]};
 if(K[0]!==1&&!BELTY[b.t]&&b.t!=='hq')slab(f,Lm,Wd);scl();
 switch(b.t){
 case 'belt':{
  if(!b.cv){pt('box',0,0,0,S,.2,S*.72,hc(C.beltD));for(const sd of[1,-1]){const dd=(b.d+(sd>0?1:3))%4,n=laneNb(b,dd);if(feeds(n,b)){pt('box',0,0,sd*.86,S*.72,.2,.28,hc(C.beltD));pt('box',0,.205,sd*.86,S*.62,.035,.28,C.plate);const ncv=n.t==='belt'&&!n.straight&&curveOf(n);for(const e of[1,-1]){pt('box',e*.86,0,sd*.78,.28,.3,.12,C.rail);if(!ncv)pt('box',e*.78,0,sd*.92,.12,.3,.16,C.rail)}}else pt('box',0,0,sd*.78,S,.3,.12,C.rail)}
   pt('plate',0,.205,0,S+.04,.033,S*.62,C.plate);const ph=(T*BS)%1;for(let k=0;k<4;k++){const u=(k*.25+ph)%1;pt('box',(u-.5)*S,.2,0,.035,.05,S*.62,C.beltD)}}
  else{const m=b.cv<0?1:-1,cz=-S/2*m;pt('curve',0,0,0,1,.2,m,hc(C.beltD));pt('curverail',0,0,0,1,.3,m,C.rail);
   pt('curvetop',0,0,0,1,.24,m,C.plate);const Q=PI/2,ph=(T*BS)%1,R=S/2;for(let k=0;k<4;k++){const a0=((k*.25+ph)%1)*Q,th=PI-a0,c=Math.cos(th),sn=Math.sin(th);pt('box',S/2+R*c,.2,cz+m*R*sn,S*.62,.05,.035,C.beltD,0,Math.atan2(-m*sn,c))}}break}
 case 'junc':pt('box',0,0,0,1.9,.5,1.9,hc(C.steel));pt('box',0,.5,0,1.9,.06,.55,C.yel,.4);pt('box',0,.5,0,.55,.07,1.9,C.inport,.4);pt('box',0,.5,0,.7,.1,.7,C.dark);break;
 case 'split':at(b.cx*S,b.cy*S,0);scl();pt('box',0,0,0,1.75,.5,1.75,hc(C.steel));pt('box',0,.5,0,.8,.12,.8,C.dark);for(let k=0;k<4;k++)pt('tri',[.6,0,-.6,0][k],.5,[0,.6,0,-.6][k],.45,.05,.5,C.yel,.6,-k*PI/2);break;
 case 'miner':pt('box',0,0,0,5.8,.6,5.8,hc(C.steel));pt('box',0,.6,0,5.9,.12,5.9,C.yel,.15);for(const[a,c]of[[1,1],[1,-1],[-1,1],[-1,-1]])pt('box',a*2.3,.6,c*2.3,.6,3,.6,C.dark);
  pt('cyl',0,.6,0,1.2,2.6,1.2,C.light);pt('box',0,1.6,0,2.2,.35,.35,C.dark,0,b.anim);pt('box',0,2.4,0,.35,.35,2.2,C.dark,0,b.anim*1.3);
  pt('box',0,3.2,0,4,2.4,4,hc(C.minerC));pt('box',0,5.6,0,2.2,.9,2.2,C.dark);pt('cyl',.6,6.5,.6,.2,.8,.2,C.steel);pt('box',2.03,3.8,0,.06,.9,2.4,C.win,.5);break;
 case 'smelter':pt('box',0,0,0,Lm-.2,.4,Wd-.2,C.dark);pt('box',-.4,.4,0,Lm-1.6,3.8,Wd-1.2,hc(C.brick));pt('box',-.4,4.2,0,Lm-1.2,.35,Wd-.8,C.roof);
  pt('cyl',-2.4,4.5,1.4,1.4,3.2,1.4,C.dark);pt('cyl',-2.4,7.5,1.4,1.7,.3,1.7,C.steel);pt('box',(Lm-1.6)/2-.35,1,0,.1,1.8,2.6,b.work?C.glow:C.dark,b.work?.9+Math.sin(T*9)*.1:0);
  break;
 case 'asm':pt('box',0,0,0,Lm-.2,.4,Wd-.2,C.dark);pt('box',-.3,.4,0,Lm-2,4.4,Wd-1.4,hc(C.blue));pt('box',-.3,4.8,0,4.2,1.4,4.2,C.steel);
  pt('cyl',-.3,6.2,0,3.4,.45,3.4,C.gear,0,b.anim);for(let k=0;k<8;k++){const a=b.anim+k*PI/4;pt('box',-.3+Math.cos(a)*1.75,6.2,-Math.sin(a)*1.75,.5,.45,.5,C.gear,0,a)}
  for(const s of[-1,1])pt('box',-.3,2.8,s*((Wd-1.4)/2+.03),Lm-3,.7,.06,C.win,.4);
  pt('box',(Lm-2)/2-.25,2.4,0,.1,1,1.8,b.r?COL.ic:COL.am,.9);break;
 case 'gen':pt('box',0,0,0,Lm-.2,.4,Wd-.2,C.dark);pt('box',-.4,.4,0,Lm-2.2,3.4,Wd-1.6,hc(C.olive));for(const z of[-1.6,1.6]){pt('cyl',-2,3.8,z,1.3,3.6,1.3,C.dark);pt('cyl',-2,7.3,z,1.5,.25,1.5,C.steel)}
  pt('box',(Lm-2.2)/2-.35,.8,0,.1,1.8,2.6,b.burn>0?C.fire:C.dark,b.burn>0?.9+Math.sin(T*13)*.1:0);pt('box',1.2,3.8,0,1,.3,1,b.burn>0?C.yel:C.dark,b.burn>0?.8:0);break;
 case 'turret':pt('cyl',0,0,0,3.4,1.2,3.4,hc(C.tgreen));pt('cyl',0,1.2,0,3.5,.15,3.5,C.yel,.2);pt('box',-1.5,1.35,0,.12,1.2*Math.max(.04,b.am/100),.9,C.yel,.8);gunHead(b,1.5,hc(C.tgun),.6);break;
 case 'wall':pt('box',0,0,0,1.98,3,1.98,hc(C.concrete));pt('box',0,2.7,0,2.02,.3,2.02,C.dark);pt('box',0,.4,0,2.02,.2,2.02,C.yel,.2);break;
 case 'tesla':pt('cyl',0,0,0,3.2,.8,3.2,hc(C.dark));pt('cyl',0,.8,0,.6,4.4,.6,C.steel);[1.4,1.1,.8].forEach((r,k)=>pt('ring',0,2.6+k*.8,0,r,.18,r,C.copper));pt('sph',0,5.6,0,1.2,1.2,1.2,pf>.2?C.purple:C.dark,pf>.2?.7+Math.sin(T*6)*.3:0);break;
 case 'scrub':pt('box',0,0,0,5.6,.4,5.6,C.dark);pt('box',0,.4,0,4.8,3,4.8,hc(C.scrubC));pt('cyl',0,3.4,0,4.2,.8,4.2,C.dark);pt('box',0,4.25,0,3.8,.12,.6,C.fan,0,b.anim);pt('box',0,4.25,0,.6,.12,3.8,C.fan,0,b.anim);pt('sph',2.45,2.4,0,.4,.4,.4,COL.ic,b.work?1:0);break;
 case 'uplink':pt('box',0,0,0,11.6,1.2,11.6,hc(C.white));pt('box',0,1.2,0,11.7,.15,11.7,C.yel,.2);pt('cyl',0,1.2,0,1.2,10.5,1.2,C.steel);for(const[a,c]of[[1,1],[1,-1],[-1,1],[-1,-1]])pt('box',a*1.6,1.2,c*1.6,.3,6,.3,C.steel);
  pt('cone',0,14,0,8,2.2,8,C.white,0,b.anim*.3,0,PI);pt('sph',0,14.4,0,.9,.9,.9,COL.ic,.6+Math.sin(T*4)*.4);pt('box',-5,1.2,-5,.6,10*Math.min(1,b.n/WIN)+.05,.6,COL.ic,.8);break;}}
const SCR={miner:1,smelter:1,asm:1,gen:1};
function screen3(b){let key,prog;const o=ore[b.ni];
 if(b.t==='miner'){key=o?o.t:(b.ot||'io');prog=1-Math.max(0,b.cd)}else if(b.t==='smelter'){key=b.work?(b.in==='io'?'fe':'cu'):(b.ot||(b.sel==='co'?'cu':'fe'));prog=b.prog}
 else if(b.t==='asm'){key=REC[b.r].out;prog=b.prog}else{key='pow';prog=b.burn/4}
 const on=b.work&&!b.off;if(b.off)key='off';const f=FP[b.t],Wd=f[0]*S,half=(Wd-2*INSET)/2+.07,yaw=-b.d*PI/2,cx=b.cx*S,cz=b.cy*S,sz=Math.min(2.6,BH[b.t]*.42),y=Math.max(.9,BH[b.t]*.33);
 for(const sd of[1,-1]){const ry=sd>0?yaw:yaw+PI,nx=Math.sin(ry),nz=Math.cos(ry),x=cx+nx*half,z=cz+nz*half,rx=Math.cos(ry),rz=-Math.sin(ry);
  put('boxc',x-nx*.03,y+.45*sz,z-nz*.03,ry,0,0,sz*1.06,sz*1.06,.08,C.dark,0);
  put('scr_'+key,x+nx*.02,y,z+nz*.02,ry,0,0,sz,sz,1,on||b.off?[1,1,1]:[.45,.45,.45],on||b.off?1:.7);
  if(on&&prog>0){const w=.86*sz*Math.min(1,prog),o=-.43*sz+w/2;put('boxc',x+nx*.05+rx*o,y+.07*sz,z+nz*.05+rz*o,ry,0,0,w,.05*sz,.03,[.3,1,.55],1)}}}
// lim: draw mesh m (x 0..1 along its length) from local point a to b, thickness th; roll rotates it about its own axis
function lim(m,a,b,th,col,e,roll,tw){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],h=Math.hypot(dx,dz);pt(m,a[0],a[1],a[2],Math.hypot(h,dy),th,tw||th,col,e||0,Math.atan2(-dz,dx),Math.atan2(dy,h),roll||0)}
// two-bone leg from hip to foot target; knee bends up (and outward with the foot)
function leg3(hip,foot,l1,l2,th,col,jc){let dx=foot[0]-hip[0],dy=foot[1]-hip[1],dz=foot[2]-hip[2];const L=Math.hypot(dx,dy,dz)||1,D=Math.min(L,(l1+l2)*.999),ux=dx/L,uy=dy/L,uz=dz/L;
 const a=(l1*l1-l2*l2+D*D)/(2*D),hh=Math.sqrt(Math.max(0,l1*l1-a*a));let bx=-ux*uy,by=1-uy*uy,bz=-uz*uy;const bl=Math.hypot(bx,by,bz)||1;
 const kn=[hip[0]+ux*a+bx/bl*hh,hip[1]+uy*a+by/bl*hh,hip[2]+uz*a+bz/bl*hh],ft=[hip[0]+ux*D,hip[1]+uy*D,hip[2]+uz*D];
 lim('seg',hip,kn,th,col);lim('seg',kn,ft,th*.72,col);pt('sph',kn[0],kn[1],kn[2],th*.9,th*.9,th*.9,jc);
 lim('spike',ft,[ft[0]+(ft[0]-kn[0])*.25,ft[1]-th*.4,ft[2]+(ft[2]-kn[2])*.25],th*.45,jc)}
// biomechanical leg: sleek thigh, blade shin that tapers to a point, glowing knee ring
function legB(hip,foot,l1,l2,th,A,B,G){let dx=foot[0]-hip[0],dy=foot[1]-hip[1],dz=foot[2]-hip[2];const L=Math.hypot(dx,dy,dz)||1,D=Math.min(L,(l1+l2)*.999),ux=dx/L,uy=dy/L,uz=dz/L;
 const a=(l1*l1-l2*l2+D*D)/(2*D),hh=Math.sqrt(Math.max(0,l1*l1-a*a));let bx=-ux*uy,by=1-uy*uy,bz=-uz*uy;const bl=Math.hypot(bx,by,bz)||1;
 const kn=[hip[0]+ux*a+bx/bl*hh,hip[1]+uy*a+by/bl*hh,hip[2]+uz*a+bz/bl*hh],ft=[hip[0]+ux*D,hip[1]+uy*D,hip[2]+uz*D];
 lim('seg',hip,kn,th,A);lim('spike',kn,[ft[0]+(ft[0]-kn[0])*.08,ft[1]-th*.3,ft[2]+(ft[2]-kn[2])*.08],th*.95,B);
 const t=[kn[0]-ux*.0,kn[1],kn[2]];lim('band',[kn[0]+(hip[0]-kn[0])*.06,kn[1]+(hip[1]-kn[1])*.06,kn[2]+(hip[2]-kn[2])*.06],[kn[0]+(hip[0]-kn[0])*.14,kn[1]+(hip[1]-kn[1])*.14,kn[2]+(hip[2]-kn[2])*.14],th*1.05,G,.9);
 pt('sph',kn[0],kn[1],kn[2],th*.95,th*.95,th*.95,B)}
// enemies and fabricators are drawn by 34-enemies.js (the Blender models); the old block models are gone (v1.65)
function enemy3(e,T){}
function fab3(n,T,rdt){}

