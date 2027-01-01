// ---------- player ----------
let mvx=0,mvz=0;const keys={};
function terrH(x,z){let h=0;const e=(cx,cz,cy,rx,ry,rz)=>{const dx=(x-cx)/rx,dz=(z-cz)/rz,q=1-dx*dx-dz*dz;if(q>0)h=Math.max(h,cy+ry*Math.sqrt(q))};
 rocksBy(x,z,3,r=>{if(Math.abs(r[0]-x)>r[2]||Math.abs(r[1]-z)>r[2])return;e(r[0],r[1],0,r[2]*.48,r[3]*MESH['rock'+r[5]].top*.96,r[2]*.45)});
 const n=nodeB.get(Math.floor(z/S)*W+Math.floor(x/S)),o=n&&ore.get(n[1]*W+n[0]);if(o){const i=nI(n),nx=(n[0]+.5)*S,nz=(n[1]+.5)*S;  for(let j=0;j<3;j++){const sc=(j?1.7:3.4)*(.85+hash(i*37+j)*.3),a=j/3*6.28+hash(i+j)*2,rr=j?1.6+hash(i*41+j)*.6:0;e(nx+Math.cos(a)*rr,nz+Math.sin(a)*rr,0,sc*.45,sc*MESH['m_'+o.t+((i+j)%3)].top*.95,sc*.45)}}return h}
function blocks(tx,ty){const i=ty*W+tx;const b=grid.get(i);return !!b&&!WALK[b.t]}
// how deep a body at (nx,nz) sits inside things (<=0 = free). Inside a box the depth keeps growing toward its middle, so stepping out always reads as shallower.
function boxPen(x,z,x0,x1,z0,z1,r){const qx=Math.max(x0,Math.min(x1,x)),qz=Math.max(z0,Math.min(z1,z));if(qx!==x||qz!==z)return r-Math.hypot(x-qx,z-qz);return r+Math.min(x-x0,x1-x,z-z0,z1-z)}
function penAt(nx,nz){let d=terrH(nx,nz)-(P.y+.7);const r=.4,x0=Math.floor((nx-r)/S),x1=Math.floor((nx+r)/S),z0=Math.floor((nz-r)/S),z1=Math.floor((nz+r)/S);for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const b=grid.get(z*W+x);if(!b||WALK[b.t]||b===hq||P.y>=BH[b.t]+(b.up||0)-.05)continue;
 const ins=b.fw>1||b.fh>1?.9:0;d=Math.max(d,boxPen(nx,nz,b.x*S+ins,(b.x+b.fw)*S-ins,b.y*S+ins,(b.y+b.fh)*S-ins,r))}return Math.max(d,hqPen(nx,nz),evPen(nx,nz),stPen(nx,nz))}
// structures and machines on upper floors: how deep you stand in them, and the highest thing here that feet at most max high can stand on (99-structures.js)
let stPen=(x,z)=>-9,stTop=(x,z,max)=>0;
function collide(nx,nz){return penAt(nx,nz)>0}
// a step is allowed when it ends free, or (if you are already caught in something) when it gets you no deeper, so you can never be trapped
function canStep(nx,nz,cur){const d=penAt(nx,nz);return d<=0||(cur>0&&d<=cur+1e-6)}
function movePlayer(dt){if(P.dead>0){P.dead-=dt;if(P.dead<=0)respawn();return}
 let f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),s=(keys.d?1:0)-(keys.a?1:0);for(const t of touches.values())if(t.kind==='joy'){const l=Math.max(50,Math.hypot(t.x-t.sx,t.y-t.sy));f=-(t.y-t.sy)/l;s=(t.x-t.sx)/l}
 if(keys.arrowleft)P.yaw+=2*dt;if(keys.arrowright)P.yaw-=2*dt;
 const sp=(keys.shift?BAL.run:BAL.walk)*wtSlow()*BOON.run,c=Math.cos(P.yaw),sn=Math.sin(P.yaw),l=Math.max(1,Math.hypot(f,s));mvx=(-sn*f+c*s)/l*sp;mvz=(-c*f-sn*s)/l*sp;
 const x0=P.x,z0=P.z,nx=P.x+mvx*dt;if(canStep(nx,P.z,penAt(P.x,P.z))&&plStep(P.x,P.z,nx,P.z))P.x=nx;const nz=P.z+mvz*dt;if(canStep(P.x,nz,penAt(P.x,P.z))&&plStep(P.x,P.z,P.x,nz))P.z=nz;
 {const dg=gY(P.x,P.z)-gY(x0,z0);if(dg&&!(P.ground&&Math.abs(dg)<=Math.hypot(P.x-x0,P.z-z0)*.8))P.y=Math.max(0,P.y-dg)} // feet stay on a slope; over an edge you keep your height and fall
 chTick(); // the world grows with you (01-chunks.js)
 const tb=laneAt(Math.floor(P.x),Math.floor(P.z)),fl=Math.max(tb&&WALK[tb.t]?(tb.t==='belt'?.22:.45):0,terrH(P.x,P.z),hqFloor(P.x,P.z),evFloor(P.x,P.z,P.y+.7),stTop(P.x,P.z,P.y+.7));
 P.vy-=22*dt;P.y+=P.vy*dt;P.ground=false;if(P.y<=fl+.02&&P.vy<=0){P.y=fl;P.vy=0;P.ground=true}
 P.hurtT+=dt;if(P.hurtT>BAL.healT&&P.hp<BAL.hp)P.hp=Math.min(BAL.hp,P.hp+BAL.heal*dt);P.hurtFx=Math.max(0,P.hurtFx-dt*1.5);P.kick=Math.max(0,P.kick-dt*6);P.pitch=Math.max(-1.45,Math.min(1.45,P.pitch))}
let acting=false,G=null,fireCd=0;
function actDown(){if(!started||over||P.dead>0)return;acting=true;if(tool==='gun')return;
 if(tool==='module'){modPlace();return}G={mine:new Set(),last:null,g0:groundCell()};doPaint(true)}
function actUp(){acting=false;G=null}
function act(x,y,first,dir){if(over||!started)return;dir=dir??buildDir();if(tool==='del'){const b=cellB(x,y);if(first){const md=delMod(b);if(md){modGrind(b,md);return}}if(b)remove(b);else salvage(x,y);return}
 const ex=cellB(x,y);if(tool==='belt'&&ex&&ex.t==='junc')return ex;
 if(tool==='belt'&&ex&&ex.t==='belt'){if(!first&&G&&!G.mine.has(ex)){G.pend={b:ex,d:dir};return null}ex.d=dir;ex.straight=false;orderDirty=true;return ex}
 if(tool==='junc'&&ex&&ex.t==='belt')return toJunc(ex,first);const wk=wrecks.get(y*W+x);if(wk&&wk.of===tool)dir=wk.d;
 if(tool==='split'&&ex&&ex.t==='belt'){if(!affordP(DEF.split.cost)){if(first)toast('Need '+costStr(DEF.split.cost),1);return null}const it=ex.it,iv=ex.iv,d=ex.d;ex.it=null;remove(ex);const b=place('split',x,y,d,!first);if(b){b.it=it;b.iv=iv;b.p=0}return b}return place(tool,x,y,dir,!first)}
function toJunc(ex,first){if(!affordP(DEF.junc.cost)){if(first)toast('Need '+costStr(DEF.junc.cost),1);return null}const x=ex.x,y=ex.y;remove(ex);return place('junc',x,y,0,!first)}
function groundCell(){const o=eye(),f=fwd();if(f[1]>-.02&&!PL.on)return null;const t=rayGround(o,f,aimR(60));if(t===null)return null;return[Math.floor((o[0]+f[0]*t)/S),Math.floor((o[2]+f[2]*t)/S)]}
const PAINT={belt:1,wall:1,del:1};
function doPaint(first){if(first&&big(tool)){const sp=spec();if(sp)place(tool,sp.x,sp.y,sp.d,false);return}
 let c;if(first)c=curCell();else{if(!PAINT[tool]||!G.last)return;c=groundCell();if(!c||(G.g0&&c[0]===G.g0[0]&&c[1]===G.g0[1]))return;G.g0=null;if(tool==='del'){const b=cellB(c[0],c[1]);if(b)remove(b);else salvage(c[0],c[1]);return}}if(!c)return;if(!G.last||Math.abs(c[0]-G.last[0])+Math.abs(c[1]-G.last[1])>6){G.last=c;const b=act(c[0],c[1],first);if(b)G.mine.add(b);return}if(c[0]!==G.last[0]||c[1]!==G.last[1])paintTo(c)}
function paintTo(c){let[x,y]=G.last;while(x!==c[0]||y!==c[1]){const dx=Math.sign(c[0]-x),dy=Math.sign(c[1]-y),d=dx?(dx>0?0:2):(dy>0?1:3);if(dx)x+=dx;else y+=dy;
  if(tool==='belt'){const pb=cellB(x-DX[d],y-DY[d]);if(pb&&pb.t==='belt'&&G.mine.has(pb)){pb.d=d;orderDirty=true}}
  if(G.pend){const q=G.pend;G.pend=null;if(q.d===d&&!q.b.dead&&q.b.d%2!==d%2)toJunc(q.b,false)}
  const b=act(x,y,false,tool==='belt'?d:undefined);if(b)G.mine.add(b)}G.last=c}
function raySph(o,f,c,r){const lx=c[0]-o[0],ly=c[1]-o[1],lz=c[2]-o[2],t=lx*f[0]+ly*f[1]+lz*f[2],d2=lx*lx+ly*ly+lz*lz-t*t;if(t<0||d2>r*r)return -1;return t-Math.sqrt(r*r-d2)}
let mineHits=0;function fire(){const o=eye(),f=fwd();let best=null,bt=40,zk='shoot';
 for(const e of enemies){const t=raySph(o,f,[e.x*S,EH[e.t],e.y*S],EN[e.t].hr);if(t>0&&t<bt){bt=t;best=e}}
 for(const n of nests){const t=raySph(o,f,[n.cx*S,.6,n.cy*S],1.5);if(t>0&&t<bt){bt=t;best=n}}
 if(aim.hit&&aim.t<bt&&aim.b&&frameNeedsWork(aim.b)&&aim.t<16){zk='weld';if(aim.b.ghost)weld(aim.b,BAL.zapCd*BOON.weld);else modWeld(aim.b,BAL.zapCd*BOON.weld);bt=aim.t;best=null}else if(aim.hit&&aim.t<bt){best=null;bt=aim.t;const nd=!aim.b&&nodes.find(n=>Math.abs(n[0]-aim.cell[0])<=1&&Math.abs(n[1]-aim.cell[1])<=1&&ore.get(n[1]*W+n[0])),i=nd?nd[1]*W+nd[0]:-1,o=nd&&ore.get(i);if(o&&bt<20){zk='mine';burst(aim.p[0]/S,aim.p[2]/S,aim.p[1],2,'ore:'+o.t,3);if(++mineHits>=BAL.mine){mineHits=0;o.a--;const g=o.t;inv[g]=(inv[g]||0)+1;pops.push({x:aim.p[0],y:.8,z:aim.p[2],t:1,i:g});if(o.a<=0){ore.set(i,null);groundDirty=true}}}}
 const cy=Math.cos(P.yaw+PI/2),sy=Math.sin(P.yaw+PI/2),cz=Math.cos(P.pitch),sz=Math.sin(P.pitch),lx=.87,ly=-.19,lz=.2;
 const m=[o[0]+cy*cz*lx-cy*sz*ly+sy*lz,o[1]+sz*lx+cz*ly,o[2]-sy*cz*lx+sy*sz*ly+cy*lz];
 zapFire(zk,bt);P.kick=1;if(best){hurt(best,BAL.zap,'zap');flashT=.12}}

