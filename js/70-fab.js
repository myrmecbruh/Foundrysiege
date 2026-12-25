// ---------- products on show: the workbench, the storage bay and the machines' screens ----------
// Models: 69-fab-data.js (models/fab: fab.py, fab_bake.py, fab_pack.py), pictures tx/fab_* (bench, arms, screens), tx/store_* (storage bay, in 31-textured-data.js)
// and tx/scr_* (the screens' pictures: Blender stills put together in Photoshop). Drawn with the shader of 32-textured.js. Looks only, no rule changes here.
const FBK={},SCK={},SCK2={},SCK3={}; // piece -> drawing key
const SCR_CELL=['io','co','coal','fe','cu','rod','gear','wire','kit','motor','arm','ic','am',...MATS],SCR_ONE=13; // order on the picture sheets, 4 a row from the top; from SCR_ONE on they are on the second sheet (88-materials.js)
// the last two spare numbers of a copy: mode (3 item, 4 item being built up to a height, 5 screen) and indoor lamp light (above 1.2 = inside the ship)
function fabPut(key,A,mode,lamp,p0,p1){const q=(TXG?TXR.qg:TXR.q)[key],o=(q.n-1)*20;q.a[o+11]=lamp||0;if(mode){q.a[o+15]=mode;q.a[o+3]=p0||0;q.a[o+7]=p1||0}}
// the workbench pieces are stored in metres, their space is in decimetres
function fbDraw(k,A,lamp,hit,glow){A=A.map((v,i)=>i<9?v*10:v);txPut(FBK[k],A,1,glow??1,hit||0,0);fabPut(FBK[k],A,0,lamp)}
// matrices are 12 numbers: three columns and the origin (32-textured.js); this one adds a turn, a size and a place inside A
const fabAt=(A,p,turn,k)=>{let B=txAdd(A,p);if(turn)B=txSpin(B,2,[0,0,0],turn);if(k)for(let i=0;i<9;i++)B[i]*=k;return B};
// an item standing in the space of A. unit = item decimetres in units of A; top = world height it is built up to so far (undefined: finished)
function fabItem(it,A,p,turn,unit,lamp,top){const key=ITK[it];if(!key||!txOK(key.slice(0,-1)))return;const B=fabAt(A,p,turn,unit);txPut(key,B,1,it==='cell'?.1:1,0,0);fabPut(key,B,top===undefined?3:4,lamp,top)}
// one screen face. A: x = right, z = up, y = into the screen; w x h in units of A. fill 0-1 = how much of the picture is lit, br = brightness (0 = off)
function scrPut(it,A,w,h,fill,br){const i=SCR_CELL.indexOf(it);if(i<0)return;/* ship parts and artifacts have no screen picture */const two=i>=SCR_ONE,B=A.slice(),K3=i>=SCR_ONE+16,K=K3?SCK3.face:two?SCK2.face:SCK.face;if(!txOK(K3?'scr3':two?'scr2':'scr'))return; // sheets of 16; the first one's last places stay empty
 for(let j=0;j<3;j++){B[j]*=w;B[6+j]*=h}
 const c=i<0?15:two?i-SCR_ONE:i;txPut(K,B,i<0?0:br,fill,0,0);fabPut(K,B,5,0,(c&15)%4,3-((c&15)>>2))}
// how tall each item is, in decimetres, read from its mesh
const FAB_H={};function fabHeights(M,b64){const raw=atob(b64);for(const k in M){const[off,n]=M[k];let z=0;for(let i=0;i<n;i++){const o=off+i*16+4;z=Math.max(z,((raw.charCodeAt(o)|raw.charCodeAt(o+1)<<8)<<16>>16)/8192)}FAB_H[k]=z}}

// ---------- the workbench in the ship ----------
// Bench space (decimetres): x along the bench, y away from you, z up. The left arm fetches the parts of the recipe from the bins, the turntable turns,
// the right arm welds the product up layer by layer, then a pusher shoves it onto the rollers. The last ones made wait there until they leave the stock.
const WBF={t:-1,out:[],spin:0,jaw:0,push:9,arm:[[-11.6,-1.9,15],[7.5,1,16]],roll:0,grip:0};
const WBC=[0,-1,10.05],WBIN=[-15.6,-11.65,-7.7];
{const _st=partsStep;partsStep=function(dt){const k=wbQ[0],p=wbP;_st(dt);if(p>=0&&wbP===-1&&k){WBF.out.unshift({k,x:0});if(WBF.out.length>4)WBF.out.length=4;WBF.push=0}}}
// a two-link arm on a post at x: tool tip at t, hanging straight down
function wbArm(A,x,t,tool,lamp,hit,grip){const L1=7.2,L2=7,dx=t[0]-x,dy=t[1]-4.4,r=Math.hypot(dx,dy),z=t[2]+3-13.1,yaw=Math.atan2(dy,dx),D=Math.min(Math.hypot(r,z),L1+L2-.01),a=Math.atan2(z,r)+Math.acos(Math.max(-1,Math.min(1,(L1*L1+D*D-L2*L2)/(2*L1*D)))),ex=L1*Math.cos(a),ez=L1*Math.sin(a),b=Math.atan2(z-ez,r-ex);
 const B=fabAt(A,[x,4.4,10.5],yaw),up=(p,q)=>txSpin(txAdd(B,p),1,[0,0,0],-q);fbDraw('abase',B,lamp,hit);fbDraw('aup',up([0,0,2.6],a),lamp,hit);fbDraw('afo',up([ex,0,2.6+ez],b),lamp,hit);
 const Q=txAdd(B,[ex+L2*Math.cos(b),0,2.6+ez+L2*Math.sin(b)]);fbDraw(tool,Q,lamp,hit);if(tool==='agrip')for(const s of[0,Math.PI])fbDraw('afing',fabAt(txSpin(Q,2,[0,0,0],s),[grip,0,0]),lamp,hit);return Q}
function benchDraw(ox,oz,T,hit){if(!txOK('fab'))return;const dt=paused?0:Math.max(0,Math.min(.1,T-WBF.t));if(T<WBF.t)WBF.out=[];WBF.t=T;
 const near=Math.hypot(P.x-ox-2.7,P.z-oz)<40,A=[0,0,.1,.1,0,0,0,.1,0,ox+2.72,.16,oz],LM=1.35;fbDraw('bench',A,LM,hit);
 const k=wbQ[0],r=k&&WB[k],on=!!r&&wbP>=0,p=on?wbP:0,tm=r?r.tm:1,F=WBF;
 // screens: what is being made, then the next two different things in the queue
 const nx=[];for(const q of wbQ)if(q!==(nx.length?nx[nx.length-1]:null))nx.push(q);
 [[-9,21,7.9,6.7],[1.5,20.6,6.1,5.3],[10.4,20.2,4.7,4.1]].forEach(([x,z,w,h],i)=>scrPut(nx[i],txAdd(A,[x,4.8,z]),w,h,i?1:p,i?.7:on?1:.5));
 F.push+=dt;const pt=Math.min(.45,tm*.22),pushing=F.push<pt,ease=v=>v*v*(3-2*v);
 // the finished ones on the rollers; an item that has left the ship's stock leaves the bench too
 F.out=F.out.filter(o=>(inv[o.k]||0)>0&&o.x<17.4);let mv=false;F.out.forEach((o,i)=>{const g=i?8.2+4.5*i:pushing?8.2*ease(F.push/pt):8.2;if(o.x<g-.01){const s=i||!pushing?Math.min(g-o.x,dt*(14+20/tm)):g-o.x;o.x+=Math.max(0,s);mv=true}});if(mv)F.roll+=dt*9;
 if(!near){for(const o of F.out)fabItem(o.k,A,[o.x,-1,10.2],0,1,LM);return}
 for(const o of F.out)if(o.x<15.4)fabItem(o.k,A,[o.x,-1,10.15+Math.min(1,Math.max(0,(o.x-3)/2))*.25],0,1,LM);
 for(let i=0;i<10;i++)fbDraw('roller',txSpin(txAdd(A,[5.9+1.02*i,-1,9.95]),1,[0,0,0],F.roll),LM,hit);
 const px=pushing?-4.9+8.4*ease(F.push/pt):Math.max(-5.6,3.5-(F.push-pt)*26);fbDraw('pusher',txAdd(A,[px,-1,10.05]),LM,hit);
 // turntable: turns while something is built, and comes to rest squarely for the pusher
 const build=on&&p>.12&&p<.93;if(build)F.spin+=dt*2.2;else{const g=Math.ceil(F.spin/(PI*2/3)-.02)*PI*2/3;F.spin=Math.min(g,F.spin+dt*5)}
 const tb=fabAt(A,WBC,F.spin);fbDraw('table',tb,LM,hit);const jw=on&&p>.05&&p<.95?1:0;F.jaw+=(jw-F.jaw)*Math.min(1,dt*12);
 for(let i=0;i<3;i++)fbDraw('jaw',txAdd(fabAt(tb,[0,0,0],PI/2+i*PI*2/3),[3.3-.95*F.jaw,0,-1.35*(1-Math.min(1,F.jaw*2))]),LM,hit);
 // the product grows from the turntable up, with a hot edge where the welder works
 const h=k&&FAB_H[k]||1,gp=Math.max(0,Math.min(1,(p-.12)/.8)),top=WBC[2]+.1+h*gp;if(on&&gp>0)fabItem(k,tb,[0,0,.1],0,1,LM,gp<1?.16+top*.1:undefined);
 // bins: the ingredients of this recipe, as far as the stock has them
 const ing=r?Object.keys(r.in):[];ing.slice(0,3).forEach((it,i)=>{const n=Math.min(2,(inv[it]||0)+(on?1:0));for(let j=0;j<n;j++)fabItem(it,A,[WBIN[i],-1.9,9.8+j*(FAB_H[it]||.8)*.62],j*.4+i,.62,LM)});
 // left arm: one trip per ingredient during the first three quarters of the job
 const N=Math.max(1,ing.length),q=Math.min(.999,p/.75)*N,j=Math.floor(q),f=q-j,it=ing[j],trip=on&&p<.75;let g0=[-10.5,.5,16],hold=false;
 if(trip){const bx=WBIN[Math.min(2,j)];g0=f<.4?[bx,-1.9,10.6+(f<.25?2.5:0)]:f<.8?[-3.1,-.9,13.2]:[-6,-.4,15];hold=f>.34&&f<.78}
 let g1=[7.6,1.2,16];if(build)g1=[1.5*Math.cos(T*3.1),-1+1.5*Math.sin(T*3.1),top+.12];
 [g0,g1].forEach((g,i)=>{const a=F.arm[i],d=Math.hypot(g[0]-a[0],g[1]-a[1]),lift=Math.min(3,d*.45),s=Math.min(1,dt*Math.max(7,(i?8:11*N)/tm));for(let c=0;c<3;c++)a[c]+=(g[c]+(c===2&&!(i&&build&&d<2)?lift:0)-a[c])*s});
 F.grip+=((hold?.95:1.7)-F.grip)*Math.min(1,dt*16);const Q=wbArm(A,-8,F.arm[0],'agrip',LM,hit,F.grip);if(hold&&it)fabItem(it,Q,[0,0,-3.1],0,.5,LM);
 wbArm(A,7.5,F.arm[1],'aweld',LM,hit);const w=F.arm[1];if(build&&dt&&Math.hypot(w[0]-g1[0],w[1]-g1[1])<1.2&&ZH.ok&&Math.random()<dt*26){const wp=[A[9]+w[1]*.1,A[10]+top*.1+.01,A[11]+w[0]*.1];zhSparks(wp,1,[-.3,.6,0],1);if(Math.random()<.5)zhSp('flash','b',wp,[0,0,0],.12,[1,.93,.75],.9,.07,true,.5)}}

// ---------- storage bays show what is in them ----------
// Every bay has four cells of 50. The frame's stock is dealt out over the cells of all its bays, each cell holding one kind, piled up to how full it is.
const STO_K=.74,STO_N=8;
function stoPlan(b){if(b._sp&&time-b._spT<.3&&time>=b._spT&&b._spN===b.mods.length)return b._sp;b._spT=time;b._spN=b.mods.length;const bays=b.mods.filter(m=>m.k==='store'&&!m.ghost&&!m.ko),C=bays.length*4,ks=SCR_CELL.filter(k=>b.st[k]>=1),need=ks.map(k=>Math.ceil(b.st[k]/50));
 while(need.reduce((a,v)=>a+v,0)>C){const i=need.indexOf(Math.max(...need));if(need[i]<=1){need.pop();ks.pop()}else need[i]--}
 const cells=[];ks.forEach((k,i)=>{let n=b.st[k];for(let c=0;c<need[i];c++){const u=Math.min(50,n);n-=u;cells.push([k,u])}});const M=new Map();bays.forEach((m,i)=>M.set(m,cells.slice(i*4,i*4+4)));return b._sp=M}
function stoShow(b,m,A){const L=stoPlan(b).get(m);if(!L||!L.length)return;const far=(A[9]-P.x)**2+(A[11]-P.z)**2;if(far>8100)return;
 L.forEach(([k,u],c)=>{const cx=(c&1)?1.47:.53,cy=(c&2)?1.47:.53,H=FAB_H[k]?FAB_H[k]*STO_K*.1:.24,lay=Math.max(1,Math.min(5,Math.floor(.62/H))),n=Math.max(1,Math.ceil(u/50*4*lay));
  for(let i=0;i<n;i++){if(far>324&&i<n-4)continue;const h=hash(c*31+i*7+m.vx[0][0]*97+m.vx[0][1]*57),p=[cx+((i&1)?.2:-.2)+(h-.5)*.03,cy+((i&2)?.2:-.2)+(h*7%1-.5)*.03,.165+(i>>2)*H];
   if(ITK[k])fabItem(k,A,p,(h*13%1-.5)*.5,STO_K*.1,0);
   else{const nm='m_'+k+'k'+((h*997|0)%CHUNKS),M=MESH[nm];if(!M)continue;const w=[0,1,2].map(j=>A[9+j]+A[j]*p[0]+A[3+j]*p[1]+A[6+j]*p[2]),sc=.33*(.9+.2*(h*17%1));put(nm,w[0],w[1]+M.lift*sc,w[2],h*6.283,M.rest[0],M.rest[1],sc,sc,sc,ONE3,0)}}})}

// ---------- screens on the machines ----------
// A machine that makes something carries a screen on a swivel, clamped to the top of one of its corner posts. It picks the corner itself: clear of what sits
// on top, of taller neighbours and of other screens, and close to an output. It turns to face you, shows the next product and lights up as that gets done.
function scrGoods(b){const out=[],W=b.fx.work;for(const m of W){let k=null,p=m.p||0;
  if(m.k==='drill'){const v=m.vx.find(v=>ore.get((b.y+(v[1]>>1))*W_+b.x+(v[0]>>1))),o=v&&ore.get((b.y+(v[1]>>1))*W_+b.x+(v[0]>>1));k=o?o.t:null}
  else if(m.k==='furnace'&&FURN[b.fu])k=b.fu;
  else if(m.k==='furnace'){const s=b.st,i=s.io||0,c=s.co||0;k=i||c?(i>=c?'fe':'cu'):m._lk||null;m._lk=k}
  else if(m.k==='press')k=b.pr;else if(m.k==='drawer')k='wire';else if(m.k==='arm')k=REC[b.ar||0].out;else continue;
  out.push({k,p:Math.min(1,p),on:!!m.on})}
 // something another module here turns into the real product is not the product
 if(out.length>1){const u=frameUses(b),o=out.filter(q=>!u.has(q.k));if(o.length)return o}return out}
const W_=W,SCR_BAD={relay:1,beacon:1,gun:1,dish:1,arc:1};
function scrSpot(b){const[nx,ny,nz]=fdim(b),occ=fOcc(b);let best=null,bs=-6;
 for(const[u,v]of[[0,0],[1,0],[0,1],[1,1]]){const m=occ.get([u*(nx-1),v*(ny-1),nz-1].join()),X=b.x*S+u*nx,Z=b.y*S+v*ny;let s=m?0:3;if(m&&(SCR_BAD[m.k]||m.face===4))s-=10;
  // the three tiles that meet at this corner outside the frame
  for(const[i,j]of[[-1,-1],[0,-1],[-1,0],[0,0]]){const n=cellB(Math.round(X/S)+i,Math.round(Z/S)+j);if(n&&n!==b&&!n.dead&&(BH[n.t]||0)+(n.up||0)>nz+(b.up||0)+.4)s-=8}
  for(const o of blds)if(o!==b&&o._sc&&!o.dead&&Math.hypot(o._sc.x-X,o._sc.z-Z)<1.1)s-=6;
  for(const p of b.fx.outs){const w=slotW(b,p.vx[0]);s+=2-Math.min(2,Math.hypot(w[0]-X,w[2]-Z)*.4)}
  if(b._sc&&b._sc.u===u&&b._sc.v===v)s+=1.5;
  if(s>bs){bs=s;best={u,v,x:X+(u?-.11:.11),z:Z+(v?-.11:.11),y:nz+(b.up||0),out:Math.atan2(-(u-.5),v-.5)}}}
 return best}
function scrDraw(b,T){if(!b.fx||!txOK('fab'))return;const d2=(b.cx*S-P.x)**2+(b.cy*S-P.z)**2;if(d2>10000)return;
 // look for a better corner now and then, and at once when the machine changes
 const sig=b.mods.length*64+b.fx.work.length*8+b.d;if(b._scS!==sig||!(T<b._scT)||T<b._scT-9){b._scS=sig;b._scT=T+2+hash(b.x*31+b.y);const makes=b.fx.work.some(m=>m.k!=='gun'&&m.k!=='flame'&&m.k!=='gencore'&&m.k!=='arc'&&m.k!=='fan'&&m.k!=='cond'&&m.k!=='pump'&&m.k!=='drain'&&m.k!=='sock'&&m.k!=='burn'&&m.k!=='turb'&&m.k!=='sep'),o=b._sc;b._sc=makes?scrSpot(b):null;if(b._sc)b._sc.a=o&&o.a===o.a?o.a??b._sc.out:b._sc.out}
 const c=b._sc;if(!c)return;const g=scrGoods(b);if(!g.length)return;const q=g[Math.floor(T/3)%g.length],pw=b.npf>0&&!b.off&&b.fx.power;
 const dx=P.x-c.x,dz=P.z-c.z,dh=Math.hypot(dx,dz),K=c.y>4.5?.16:c.y>2?.13:.1,want=dh<32&&dh>.4?Math.atan2(-dx,dz):c.out,dt=paused?0:Math.max(0,Math.min(.1,T-(c.t??T)));c.t=T;let e=((want-c.a)%(2*PI)+3*PI)%(2*PI)-PI;if(pw)c.a+=Math.max(-2.4*dt,Math.min(2.4*dt,e*Math.min(1,dt*6)));
 const hit=b.hit>0?.55:0,A=[Math.cos(c.a)*K,0,Math.sin(c.a)*K,Math.sin(c.a)*K,0,-Math.cos(c.a)*K,0,K,0,c.x,c.y,c.z],M=[K,0,0,0,0,-K,0,K,0,c.x,c.y,c.z];fbDraw('mast',M,0,hit);
 const tilt=dh<32?Math.max(-.25,Math.min(.5,Math.atan2(c.y+.6-P.y-1.7,Math.max(1,dh)))):.1;c.p=(c.p??0)+(tilt-(c.p??0))*(pw?Math.min(1,dt*4):0);
 const B=txSpin(txAdd(A,[0,0,2.6]),0,[0,0,.4],c.p);fbDraw('head',B,0,hit);scrPut(q.k,txAdd(B,[0,-.93,3.68]),6.5,5.6,q.p,pw?q.on?1:.55:0)}
{const _fr=frame3;frame3=function(b,T){_fr(b,T);if(!GH&&!b.ghost&&b.mods&&b.mods.length)scrDraw(b,T)}}
try{if(gl&&TXR.P){setInit('fab',FABM,FABB64,FBK,'workbench and screens');setInit('scr',SCRM,SCRB64,SCK,'screen pictures');fabHeights(ITM,ITB64)}}catch(e){console.error('workbench models off:',e)}
