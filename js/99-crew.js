// ---------- the Dwarves: ground drones that carry and build (v2.77) ----------
// [gospel] (user, Dec 25): "Desynced style. (Ground pathing till upper tiers, they hold a charge within power range, module(s) on their backs). To compensate, items in your pack cannot stack - drones
// carry most resources. Belts get ghosts, drones drag build items to them." Orders: "Own work, plus your orders". Look C of three. Every number here is [slop].
// CW.L: the drones, saved: {id, x, z in metres, l storey it is on, h heading, e charge 0..1, hp, ld {k, n} what lies on it or null, ord what the player told it or null}. Names with _ are worked out again.
//   ord: {m:'go', x, z, l} | {m:'fol'} | {m:'route', a, b, k} (a, b: buildings, k: an item).   _s: what it does, for the panel. _j: the job in hand. _p: the way there, [[x, y, l] tiles].
// CW.P: heaps of parts on the ground: {x, z, l, it: {item: n}}.
// Work, in this order: parts from the HQ to every ghost, heaps to the HQ, liquid metal to the HQ. Belts, pipes, walls and structures (CW_SELF) are done once they have their parts; machines wait for the Zapper.
// Kinds of drones. [gospel] (user, Dec 26): "Drones need health, power, etc. dupe roles from Desynced (we will reskin, rename)", and the Rover is the equivalent of its Worker.
// One visible item per claw, nothing stacks, and of all kinds only the Imp (its Runner) is built at the Anvil: [gospel] (user, Dec 26). Imp: 0.03 of the Dwarf's health, 1.5 times its speed, half its sight.
// n name, hp health, v metres a second, turn radians a second, mw power it draws in range, chg more while it charges, T seconds a full charge lasts outside, cap claws, so items a trip, eye metres it uncovers on the map.
// 150 health and the ratio of power use are the Worker's own; the other numbers are [slop]. The list of all roles is in the project's design doc.
// Speed: [gospel] (user, Dec 28): these are MAX SPEEDS, 5 m/s for each point of Desynced's; every drone needs 12 m to reach it and 6 m to stop from it.
// cwSpd: Desynced's points by our name, also of the kinds that aren't in the game yet. The three flyers at the end were not in the user's list, theirs follow Desynced's proportions
const cwSpd=(P=>k=>P[k]*5)({rover:2,imp:3,salam:4,journ:3,pig:2,porter:4,ram:3,mule:6,golem:2,pilot:4,tinker:2,overseer:5,moth:6,knocker:3,gremlin:6}),CW_UP=12,CW_DN=6;
const CWT={rover:{n:'Dwarf',hp:150,v:cwSpd('rover'),turn:3.4,mw:1,chg:4,T:180,cap:1,eye:24},imp:{n:'Imp',hp:5,v:cwSpd('imp'),turn:5,mw:1,chg:4,T:180,cap:1,eye:12}};let cwRide=(d,A)=>A/* 99-ride.js: how the body moves on its wheels */;let cwT=d=>CWT[d.k]; // 99-backs.js: what is on its back can change them

const CW={L:[],P:[],chg:8,max:24,lift:6,near:2.9,R:90,safe:14,free:45,nid:1,t:0,gh:[],pw:[],pick:null,ft:0,met:0,q:0,told:{}};
const CW_N=1<<30,cwKey=(x,y,l)=>l*4398046511104+y*W+x,cwL=k=>Math.round(k/4398046511104);
Object.assign(IT,{rover:{n:'Dwarf',c:'#8fb04a'},imp:{n:'Imp',c:'#8fb04a'}});
// a new kind: its name, colour and picture everywhere
function cwKind(k){IT[k]=IT[k]||{n:CWT[k].n,c:'#8fb04a'};COL[k]=hx(IT[k].c);ICON[k]='tx/'+k+'.webp';const cv=ICV[k]=document.createElement('canvas');cv.width=cv.height=48;const i=new Image();i.onload=()=>cv.getContext('2d').drawImage(i,0,0,48,48);i.src=ICON[k]}
for(const k in CWT)cwKind(k);
// where each kind is built, as in Desynced: its Worker comes out of an assembler for 1 circuit and 5 metal bars in 7 seconds. [gospel] (user, Dec 26): of all kinds only the Runner's counterpart is buildable at the Anvil.
const CWR=CWT.rover.rec={n:'Dwarf',in:{ic:1,fe:5},out:'rover',k:1,tm:7};if(!CW_OFF)REC.push(CWR);
// the Imp: 3 iron and 3 copper plates in 3 seconds, by hand at the Anvil's workbench
CWT.imp.rec={in:{fe:3,cu:3},k:1,tm:3};if(!CW_OFF)WB.imp=CWT.imp.rec;
DEF.crew={n:'Dwarf',cost:{},hp:CWT.rover.hp,d:''};BH.crew=1;
// ---------- where they can drive ----------
// cost of a tile of open ground: 0 = no way through, 2 = over a belt or a pipe
function cwG(x,y){const i=y*W+x;if(rock.get(i)||plK(x,y)===1)return 0;const b=grid.get(i);if(b&&!BELTY[b.t])return 0;const X=(x+.5)*S,Z=(y+.5)*S;if(nodeBy(x,y)&&terrH(X,Z)>.35)return 0;if(RG.on&&rgLiq(X,Z)>.45)return 0;return b||wrecks.has(i)?2:1}
const cwRamp=(l,x,y)=>STR.R.size?stB(STR.R.get(stK(l,x,y))):null;
function cwFlat(l,x,y){if(cwRamp(l,x,y))return 0;if(!l)return cwG(x,y);if(!stFlB(l,x,y)||STR.U.get(stK(l,x,y)))return 0;for(let q=0;q<4;q++)if(evLst(x*2+(q&1),y*2+(q>>1)).some(b=>Math.abs(evLow(b)-STH*l)<1.5))return 2;return 1}
const cwOn=(l,x,y)=>cwRamp(l,x,y)?1:cwFlat(l,x,y);
const cwWall=(l,x,y,q)=>STR.E.size&&!!stB(STR.E.get(q%2?l+',h,'+x+','+(q===1?y+1:y):l+',v,'+(q===0?x+1:x)+','+y));
// from tile x, y on storey l one step in way q: [storey, cost], or null. Ramps are entered and left at their two ends only
function cwEdge(l,x,y,q){if(cwWall(l,x,y,q))return null;const X=x+DX[q],Y=y+DY[q],r=cwRamp(l,x,y),cx=(X+.5)*S,cz=(Y+.5)*S;
 if(r){if(cwRamp(l,X,Y)===r)return[l,1.2];const h=stSurf(r,(x+.5)*S,(y+.5)*S)-STH*l;if(q===r.d&&h>STH-1.1){const c=cwFlat(l+1,X,Y);return c?[l+1,c]:null}if(q===(r.d+2)%4&&h<1.1){const c=cwFlat(l,X,Y);return c?[l,c]:null}return null}
 const u=cwRamp(l,X,Y);if(u)return q===u.d&&stSurf(u,cx,cz)-STH*l<1.1?[l,1.2]:null;const c=cwFlat(l,X,Y);if(c)return[l,c];
 const w=l&&cwRamp(l-1,X,Y);return w&&q===(w.d+2)%4&&stSurf(w,cx,cz)>STH*l-1.1?[l-1,1.2]:null}
// the way from x, y, l to the first tile goal() likes; tx, ty steer the search. null = none
function cwPath(x,y,l,goal,tx,ty,max=14000){const s=cwKey(x,y,l),D=new Map([[s,0]]),F=new Map(),done=new Set(),H=[];CW.q++;
 const hv=(a,b)=>{const u=Math.abs(a-tx),v=Math.abs(b-ty);return Math.max(u,v)+.42*Math.min(u,v)};
 const push=(f,k,a,b,c)=>{H.push([f,k,a,b,c]);let i=H.length-1;while(i){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}};
 const pop=()=>{const t=H[0],e=H.pop();if(H.length){H[0]=e;let i=0;for(;;){let m=i;const a=2*i+1,b=a+1;if(a<H.length&&H[a][0]<H[m][0])m=a;if(b<H.length&&H[b][0]<H[m][0])m=b;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return t};
 push(hv(x,y),s,x,y,l);let n=0;while(H.length&&n<max){const[,k,a,b,c]=pop();if(done.has(k))continue;done.add(k);n++;
  if(goal(a,b,c)){const o=[];for(let q=k;q!==undefined;q=F.get(q)){const L=cwL(q),i=q-L*4398046511104;o.push([tX(i),tY(i),L])}return o.reverse()}
  const d=D.get(k),st=[];for(let q=0;q<4;q++){const e=cwEdge(c,a,b,q);st[q]=e;if(e)add(a+DX[q],b+DY[q],e[0],e[1])}
  if(!cwRamp(c,a,b))for(let q=0;q<4;q++){const r=(q+1)%4,A=st[q],B=st[r];if(!A||!B||A[0]!==c||B[0]!==c||A[1]!==1&&A[1]!==2||B[1]!==1&&B[1]!==2)continue;const e=cwEdge(c,a+DX[q],b+DY[q],r),f=cwEdge(c,a+DX[r],b+DY[r],q);if(e&&f&&e[0]===c&&e[1]!==1.2&&f[1]!==1.2)add(a+DX[q]+DX[r],b+DY[q]+DY[r],c,e[1]*1.42)}
  function add(X,Y,L,w){const K=cwKey(X,Y,L),g=d+w;if(done.has(K)||g>=(D.get(K)??1e9))return;D.set(K,g);F.set(K,k);push(g+hv(X,Y),K,X,Y,L)}}
 return null}
// a straight drive between two points on one storey, three tracks wide
function cwClear(l,x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0,D=Math.hypot(dx,dz);if(D<.01)return true;const n=Math.ceil(D/.4);for(const o of[-.6,0,.6]){let a=null,b=null;for(let i=0;i<=n;i++){const X=Math.floor((x0+dx*i/n-dz/D*o)/S),Y=Math.floor((z0+dz*i/n+dx/D*o)/S);if(X===a&&Y===b)continue;
  if(!cwFlat(l,X,Y))return false;if(a!==null){const u=X-a,v=Y-b;if(u&&v){if(!cwEdge(l,a,b,u>0?0:2)||!cwEdge(l,a,b,v>0?1:3))return false}else{const e=cwEdge(l,a,b,u?u>0?0:2:v>0?1:3);if(!e||e[0]!==l)return false}}a=X;b=Y}}return true}
const cwTile=d=>[Math.floor(d.x/S),Math.floor(d.z/S)];
// height above the ground of what a wheel stands on
function cwH(d,x,z){const i=Math.floor(x/S),j=Math.floor(z/S),r=cwRamp(d.l,i,j);if(r)return stSurf(r,x,z);const b=d.l?null:LG.get(Math.floor(z)*LW+Math.floor(x));return STH*d.l+(b&&!b.ghost&&evLow(b)<=0?b.t==='pipe'?.3:.22:stFlB(d.l,i,j)?.05:0)}
// ---------- power ----------
// what the drones in range take from the HQ's grid, in MW (05-sim.js)
const cwMW=()=>{let s=0;for(const d of CW.L)if(d._in)s+=cwT(d).mw+(d.e<.98?cwT(d).chg:0);return s};
// what they see: places for the map in tiles, moved on by whole map cells (87-map.js)
const cwEyes=()=>CW.L.filter(d=>d.e>0).map(d=>{const c=v=>(Math.floor(v/S/MPC)+.5)*MPC;return[c(d.x),c(d.z),cwT(d).eye/S]});
const cwIn=(x,z)=>CW.pw.some(s=>(s.p[0]-x)**2+(s.p[1]-z)**2<=(s.hq?HQ_R:s.r)**2);
// ---------- what there is to do ----------
// ghosts: {o, x, z, y height, r half size, w what it lacks}
const cwOwed=o=>{if(!STT[o.t])return ghostOwed(o);const w={};if(o.ghost)for(const k in o.cost){const n=o.cost[k]-(o.got&&o.got[k]||0);if(n>0)w[k]=n}return w};
const cwBox=o=>({x0:o.x*S,z0:o.y*S,x1:(o.x+(o.fw||0))*S,z1:(o.y+(o.fh||0))*S,y:STT[o.t]?STH*o.l:BELTY[o.t]?evLow(o):o.up||0});
const cwGap=(q,x,z)=>Math.hypot(Math.max(q.x0-x,0,x-q.x1),Math.max(q.z0-z,0,z-q.z1));
function cwScan(){const L=[];const add=o=>{const w=cwOwed(o);if(!Object.keys(w).length){if(CW_SELF[o.t]&&o.ghost)L.push({o,w:null});return}const q=cwBox(o);L.push({o,w,q,x:(q.x0+q.x1)/2,z:(q.z0+q.z1)/2})};
 for(const b of blds)if(!b.dead&&(b.ghost||b.mods&&b.mods.some(m=>m.ghost&&!m.paid)))add(b);for(const p of STR.L)if(p.ghost)add(p);CW.gh=L;
 CW.st=blds.filter(b=>!b.dead&&!b.ghost&&b.fx&&b.st&&b.mods&&b.mods.some(m=>m.k==='store'&&!m.ghost)).map(b=>{const q=cwBox(b);return{o:b,q,x:(q.x0+q.x1)/2,z:(q.z0+q.z1)/2}});
 // one iron plate lays two belts: the second one is done together with its neighbour
 for(const g of L)if(!g.w){const b=g.o;if(!b.cost||!Object.keys(b.cost).length){const n=b.lx!==undefined&&[0,1,2,3].some(q=>[LG.get((b.ly+DY[q])*LW+b.lx+DX[q]),...evLst(b.lx+DX[q],b.ly+DY[q])].some(c=>c&&c.ghost&&c.t===b.t&&Object.keys(cwOwed(c)).length));if(n)continue}cwDone(b)}}
// everything is there: belts, walls and the like finish by themselves
function cwDone(o){if(STT[o.t]){o.ghost=0;delete o.got;delete o.cost;delete o.wp;stDirty();burst(o.cx,o.cy,STH*o.l+.5,8,'built',2);snd('c_frame',{at:[o.cx*S,STH*o.l+.5,o.cy*S]});return}o.paid=1;weld(o,1e6)}
function cwGive(o,k,n){let g=0;const put=(h,c)=>{const m=Math.min(n-g,(c[k]||0)-(h.got&&h.got[k]||0));if(m>0){h.got=h.got||{};h.got[k]=(h.got[k]||0)+m;g+=m}};if(o.ghost&&!o.paid&&o.cost)put(o,o.cost);if(o.mods)for(const m of o.mods)if(m.ghost&&!m.paid)put(m,MOD[m.k].cost);
 if(CW_SELF[o.t]&&o.ghost&&!Object.keys(cwOwed(o)).length)cwDone(o);return g}
// parts already on their way to o
const cwComing=(o,k,not)=>CW.L.reduce((s,d)=>d===not||!d._j||d._j.t!=='haul'||d._j.k!==k?s:s+d._j.st.reduce((a,q)=>q.o===o?a+q.n:a,0),0);
const cwLacks=(g,k,d)=>Math.max(0,(g.w[k]||0)-cwComing(g.o,k,d));
const cwSafe=(x,z)=>!enemies.some(e=>!e.dead&&Math.hypot(e.x*S-x,e.y*S-z)<CW.safe);
// may stand at a tile to hand something over at box q?
const cwBy=(q,r)=>(x,y,l)=>Math.abs(STH*l-q.y)<=CW.lift&&cwGap(q,(x+.5)*S,(y+.5)*S)<=(r||CW.near)&&!cwRamp(l,x,y);
const cwHQ=()=>({x0:hq.x*S,z0:hq.y*S,x1:(hq.x+hq.fw)*S,z1:(hq.y+hq.fh)*S,y:0});
// a free tile beside the HQ, to start looking from
function cwDoor(n=0){const c=[];for(let y=hq.y-1;y<=hq.y+hq.fh;y++)for(let x=hq.x-1;x<=hq.x+hq.fw;x++)if(x<hq.x||y<hq.y||x>=hq.x+hq.fw||y>=hq.y+hq.fh)if(cwG(x,y)===1)c.push([x,y]);if(c.length)return c[(n*7)%c.length];for(let r=2;r<9;r++)for(let j=-r;j<hq.fh+r;j++)for(let i=-r;i<hq.fw+r;i++)if(cwG(hq.x+i,hq.y+j))return[hq.x+i,hq.y+j];return[hq.x-1,hq.y-1]}
// can a drone get from the HQ to box q and back on one charge? Kept for a while; asked for one thing at a time, because a search takes a moment. 1 yes, 0 not known yet, else a sentence
let cwAsk=0;
function cwReach(o,q){const c=o._cw;if(c&&(c.w===1?time-c.t<60:time-c.t<8&&time>=c.t))return c.w;if(cwAsk>0)return c?c.w:0;cwAsk=1;const s=cwDoor(),cx=(q.x0+q.x1)/2/S,cy=(q.z0+q.z1)/2/S;let w=1;
 const p=cwPath(s[0],s[1],0,cwBy(q),cx,cy);if(!p)w=q.y>CW.lift?'It is '+Math.round(q.y)+' m up: drones need a ramp to a floor near it':'No way there for a drone: cliffs, water or machines are in the way';
 else{let n=0;for(const t of p)if(!cwIn((t[0]+.5)*S,(t[1]+.5)*S))n+=S*1.12;if(2*n/CWT.rover.v>CWT.rover.T*.7)w='Too far for a drone\'s charge: bring power closer with relays'}
 o._cw={t:time,w};return w}
// ---------- where parts come from: the HQ and storages ----------
// [gospel] (user, Dec 28): "belts should be off limits to drones. They can access resources waiting in storages. Outputs get priority over drones when it comes to moving resources, as players deliberately built them."
// How many of k a drone may take from machine b: none while an output port that sends k is moving things out (b._ot, 19-frames.js), else all but the one the port sends next. own: for its own work it also leaves what the machine works with
function cwFree(b,k,own){let n=b.st&&b.st[k]||0;if(!n||!b.fx||b.dead||b.ghost)return 0;const uses=frameUses(b).has(k)&&!b.fx.prod.has(k);if(own&&uses)return 0;
 if(b.fx.outs.length&&(b.fout==='any'||b.fout===k)&&!(b.fx.prod.size&&uses)){if(time>=b._ot&&time-b._ot<2)return 0;if(b.fx.outs.some(p=>{const l=portLane(b,p);return laneIn(l[0],l[1],portH(b,p))}))n--}return n}
// the best place to take up to `most` of k from, for something at x, z: {o: hq or a machine, n}. near: metres a trip may be longer for each more item
function cwFrom(d,k,x,z,most){const C=[];const add=(o,n,a,b)=>{n=Math.min(n,most);if(n>0)C.push([Math.hypot(a-d.x,b-d.z)+Math.hypot(a-x,b-z)-12*n,o,n])};add(hq,inv[k]||0,hq.cx*S,hq.cy*S);
 for(const s of CW.st||[]){const n=cwFree(s.o,k,1);if(n>0&&cwSafe(s.x,s.z)&&cwReach(s.o,s.q)===1)add(s.o,n,s.x,s.z)}if(!C.length)return null;C.sort((a,b)=>a[0]-b[0]);return{o:C[0][1],n:C[0][2]}}
const cwAny=k=>Math.max(inv[k]||0,...(CW.st||[]).map(s=>cwFree(s.o,k,1)));
// drives to the HQ or to machine b. true = there
function cwAtSrc(d,b,dt){if(!b||b===hq)return cwAtHQ(d,dt);const g=cwGo(d,cwBy(cwBox(b)),b.cx*S,b.cy*S,b);if(g===1&&cwDrive(d,dt)){d._p=[];return true}return g===2}
const cwTake=(b,k,n)=>{if(!b||b===hq)inv[k]-=n;else stTake(b,k,n)};
// ---------- choosing work ----------
function cwPlanFor(d,k,g0,most){const st=[],used=new Set();let left=most,x=g0.x,z=g0.z,g=g0;while(g&&left>0){const n=Math.min(left,cwLacks(g,k,d));used.add(g);if(n>0){st.push({o:g.o,q:g.q,n});left-=n;x=g.x;z=g.z}
  g=null;let bd=26;for(const c of CW.gh){if(!c.w||used.has(c)||!c.w[k])continue;const u=Math.hypot(c.x-x,c.z-z)+Math.abs(c.q.y-g0.q.y)*2;if(u<bd&&(!c.o._cw||c.o._cw.w===1||c.o._cw.w===0)&&cwLacks(c,k,d)>0){bd=u;g=c}}}return{st,n:most-left}}
function cwThink(d){const hx_=hq.cx*S,hz=hq.cy*S,sc=g=>Math.hypot(g.x-hx_,g.z-hz)+g.q.y*3;
 if(d.ld){const k=d.ld.k;let best=null,bs=1e9;for(const g of CW.gh)if(g.w&&g.w[k]&&cwLacks(g,k,d)>0&&cwSafe(g.x,g.z)&&cwReach(g.o,g.q)===1){const s=Math.hypot(g.x-d.x,g.z-d.z);if(s<bs){bs=s;best=g}}
  if(best){const p=cwPlanFor(d,k,best,d.ld.n);if(p.n){d._j={t:'haul',k,st:p.st,n:p.n};return}}d._j={t:'home'};return}
 if(d.e<.3){d._j=cwIn(d.x,d.z)?null:{t:'park'};return}
 let best=null,bk=null,bs=1e9;for(const g of CW.gh){if(!g.w)continue;const s=sc(g);if(s>=bs||!cwSafe(g.x,g.z))continue;let k=null,m=0;for(const i in g.w){const n=Math.min(cwAny(i),cwLacks(g,i,d));if(n>m){m=n;k=i}}if(!k||cwReach(g.o,g.q)!==1)continue;best=g;bk=k;bs=s}
 if(best){const f=cwFrom(d,bk,best.x,best.z,cwT(d).cap),p=f&&cwPlanFor(d,bk,best,f.n);if(p&&p.n){d._j={t:'haul',k:bk,st:p.st,n:p.n,get:1,src:f.o};return}}
 for(const h of CW.P)if(!CW.L.some(o=>o!==d&&o._j&&o._j.h===h)&&cwSafe(h.x,h.z)&&cwReach(h,cwPt(h))===1){d._j={t:'pile',h};return}
 // [gospel] (user, Dec 30): anything within 90 m of the Anvil or in reach of the power network, away from enemies unless the drone is armed
 let lb=null,ls=1e9;const arm=typeof bkArm==='function'&&bkArm(d)&&d.mg>0;for(const q of LQ.L){if(q.f||q.at>time||q.n<=0||q._by||q._cw&&q._cw!==d&&q._cw._j&&q._cw._j.h===q)continue;const x=q.x*S,z=q.y*S,s=Math.hypot(x-hx_,z-hz);if(s<ls&&(s<CW.R||cwIn(x,z))&&(arm||cwSafe(x,z))&&cwReach(q,cwPt({x,z,l:0}))===1){ls=s;lb=q}}
 if(lb){lb._cw=d;d._j={t:'lm',h:lb};return}
 d._j=null}
const cwPt=h=>({x0:h.x,z0:h.z,x1:h.x,z1:h.z,y:STH*(h.l||0)});
// ---------- driving ----------
function cwGo(d,goal,x,z,key){if(d._gk===key&&d._p)return d._p.length?1:2;if(d._gk===key&&d._nt>time)return 0;const[a,b]=cwTile(d);d._gk=key;d._i=0;
 let s=[a,b,d.l];if(!cwOn(d.l,a,b)){s=null;for(let r=1;r<6&&!s;r++)for(let j=-r;j<=r&&!s;j++)for(let i=-r;i<=r;i++)if(cwOn(d.l,a+i,b+j)||d.l&&!stFlB(d.l,a,b)&&cwG(a+i,b+j)){s=[a+i,b+j,cwOn(d.l,a+i,b+j)?d.l:0];break}if(!s){d._p=null;d._nt=time+3;return 0}}
 const p=cwPath(...s,goal,x/S,z/S);if(!p){d._p=null;d._nt=time+3;return 0}d._p=p;return 1}
// drives along d._p; true = there. In short steps, so that a fast one doesn't jump past a corner
function cwDrive(d,dt){const n=Math.min(12,Math.ceil(Math.max(.01,(d.v||0)*dt/.3)));for(let i=0;i<n;i++){if(cwRoll(d,dt/n))return true;if(!d._p)return false}return false}
function cwRoll(d,dt){const p=d._p;if(!p)return false;let i=d._i||0;const at=k=>[(p[k][0]+.5)*S,(p[k][1]+.5)*S];
 // look ahead: the furthest of the next tiles in a straight drive
 if((d._lk=(d._lk||0)-dt)<=0||d._to===undefined||d._to<i||d._pp!==p){d._pp=p;d._lk=Math.min(.25,1.5/(d.v||1));let t=i;if(!cwRamp(d.l,...cwTile(d)))for(let k=i+1;k<Math.min(p.length,i+14);k++){if(p[k][2]!==d.l||cwRamp(p[k][2],p[k][0],p[k][1]))break;if(cwClear(d.l,d.x,d.z,...at(k)))t=k}d._to=t;
  // something was built in the way since
  for(let k=i;k<Math.min(p.length,t+3);k++)if(!cwOn(p[k][2],p[k][0],p[k][1])){d._p=null;d._gk=null;d.v=0;return false}}
 const t=d._to,[X,Z]=at(t),dx=X-d.x,dz=Z-d.z,D=Math.hypot(dx,dz),last=t>=p.length-1;d.l=p[Math.min(t,p.length-1)][2]===d.l?d.l:D<1.35?p[t][2]:d.l;
 // two that want the same spot push each other off it for ever: close by for a second and a half is there
 d._cl=last&&D<1.7?(d._cl||0)+dt:0;
 if(D<(last?.25:.7)||d._cl>1.5&&d.l===p[t][2]){d._cl=0;if(last){d.v=0;d._i=t;return true}d._i=t+1;d._to=t+1;return false}
 const w=Math.atan2(dz,dx),a=Math.atan2(Math.sin(w-d.h),Math.cos(w-d.h)),tr=Math.max(-cwT(d).turn*dt,Math.min(cwT(d).turn*dt,a*7*dt));d.h+=tr;d._tr=tr/dt;
 const over=!d.l&&LG.get(Math.floor(d.z)*LW+Math.floor(d.x))?.6:1,vm=cwT(d).v,up=vm*vm/2/CW_UP,dn=vm*vm/2/CW_DN;
 // as fast as it may be here to stop at the end, and to be slow enough for the turn at the next corner
 let lim;if(last)lim=.25+Math.sqrt(1.8*dn*Math.max(0,D-.2));else{const[u,v]=at(t+1),q=Math.atan2(v-Z,u-X)-w,c=Math.abs(Math.tan(Math.atan2(Math.sin(q),Math.cos(q))/2)),vc=c<.05?1e3:Math.max(1.2,cwT(d).turn*.9/c);lim=Math.sqrt(vc*vc+1.8*dn*Math.max(0,D-.7));
  let r=D;for(let k=t+1;k<p.length&&r<8;k++)r+=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1])*S;if(r<8)lim=Math.min(lim,.25+Math.sqrt(1.8*dn*r))}
 const want=Math.min(lim,(d.e>0?vm:0)*over)*Math.max(0,Math.cos(a))**3;d.v=(d.v||0)+Math.max(-dn*dt,Math.min(up*dt,want-(d.v||0)));
 let nx=d.x+Math.cos(d.h)*d.v*dt,nz=d.z+Math.sin(d.h)*d.v*dt;
 // two of them give way to the right
 for(const o of CW.L)if(o!==d&&o.l===d.l){const u=o.x-nx,v=o.z-nz,q=Math.hypot(u,v);if(q<1.5&&q>.01){const f=(1.5-q)*1.6*dt;const ax=nx-u/q*f+Math.sin(d.h)*-f,az=nz-v/q*f+Math.cos(d.h)*f;if(cwOn(d.l,Math.floor(ax/S),Math.floor(az/S))){nx=ax;nz=az}}}
 d.x=nx;d.z=nz;return false}
const cwStop=d=>{d.v=0;d._tr=0;d._p=null;d._gk=null};
const cwDrop=(d,x=d.x,z=d.z)=>{if(d.ld){cwHeap(x,z,d.l,{[d.ld.k]:d.ld.n});d.ld=null}};
function cwHeap(x,z,l,it){if(!l){const[a,b]=lqSpot(x/S,z/S);x=a*S;z=b*S}let h=CW.P.find(h=>h.l===l&&Math.hypot(h.x-x,h.z-z)<3);if(!h)CW.P.push(h={x,z,l,it:{}});for(const k in it)h.it[k]=(h.it[k]||0)+it[k]}
partsOver=(k,n,o)=>{if(CW_OFF||nearHQ()||!o||!hq||!CW.L){inv[k]=(inv[k]||0)+n;return}const l=o.l!==undefined&&STT[o.t]?Math.max(0,o.l-(o.t==='stfloor'&&o.l?1:0)):o.sto||0,p=Math.hypot(P.x-o.cx*S,P.z-o.cy*S)<30;cwHeap(p?P.x*.3+o.cx*S*.7:o.cx*S,p?P.z*.3+o.cy*S*.7:o.cy*S,l,{[k]:n});if(!CW.told.heap){CW.told.heap=1;toast('Your backpack is full: the rest lies in a heap, and a drone brings it to the HQ')}};
// ---------- one drone, one step ----------
function cwOne(d,dt){const inP=cwIn(d.x,d.z),was=d.e;d._in=inP;d.hit=Math.max(0,(d.hit||0)-dt);d._w=(d._w||0)-dt;d._tr=0;
 if(inP)d.e=Math.min(1,d.e+dt/CW.chg*Math.min(1,pf));else d.e=Math.max(0,d.e-dt/cwT(d).T*(d.v>.1?1:.35));
 if(inP&&d.hp<cwT(d).hp&&!enemies.some(e=>!e.gd))d.hp=Math.min(cwT(d).hp,d.hp+dt*4);
 if(d.e<=0){if(was>0){cwStop(d);d._j=null;toast(cwNm(d)+' is out of charge. It wakes when power reaches it: build a relay near it',1)}d._s='out of charge';return}
 if(was>.22&&d.e<=.22&&d.ord)toast(cwNm(d)+' runs low on charge',1);
 // enemies: unarmed drones run home, unless you told them where to be
 const foe=!d.ord&&enemies.some(e=>!e.dead&&!e.gd&&Math.hypot(e.x*S-d.x,e.y*S-d.z)<CW.safe+6);if(foe&&!d._fl){d._fl=1;d._j=null;cwStop(d)}else if(!foe&&d._fl&&(d._fw=(d._fw||0)+dt)>3){d._fl=0;d._fw=0;cwStop(d)}if(foe)d._fw=0;
 if(d._fl){d._s='hiding at the HQ';cwAtHQ(d,dt);return}
 if(d.ord)return cwOrder(d,dt);
 if(d.e<.2&&!inP&&!(d._j&&(d._j.t==='home'||d._j.t==='park'))){d._j={t:'park'};cwStop(d)}
 if(!d._j&&d._w<=0){d._w=.45;cwThink(d);if(d._j)cwStop(d)}
 const j=d._j;if(!j){d._s=inP?d.e<.95?'charging':'waiting for work':'driving home';if(!inP||d._idle===undefined){d._idle=1;d._j={t:'park'}}return}
 cwJob(d,j,dt)}
// drives to the HQ. true = there
function cwAtHQ(d,dt){const q=cwHQ();const g=cwGo(d,cwBy(q,2.4),hq.cx*S,hq.cy*S,'hq');if(g===1&&cwDrive(d,dt)){d._p=[];return true}return g===2}
const cwPop=(d,k,up)=>{d._rch=time+.3;if(pops.length<40)pops.push({x:d.x,y:STH*d.l+1.1,z:d.z,t:1,i:k});if(Math.hypot(d.x-P.x,d.z-P.z)<40)snd('p_item',{at:[d.x,STH*d.l+.7,d.z],rate:up?1.1:.9})};
const cwEnd=d=>{if(d._j&&d._j.t!=='park')d._idle=undefined;d._j=null;d._w=0;cwStop(d)};
function cwJob(d,j,dt){const K=j.k&&IT[j.k].n.toLowerCase();
 if(j.t==='haul'){j.st=j.st.filter(s=>!s.o.dead&&(cwOwed(s.o)[j.k]||0)>0&&(s.n=Math.min(s.n,cwOwed(s.o)[j.k]))>0);if(!j.st.length){cwEnd(d);return}
  if(!d.ld&&j.raw)return cwRaw(d,j,dt);if(!d.ld){const b=j.src||hq,has=()=>b===hq?inv[j.k]||0:cwFree(b,j.k,1);d._s='fetching '+K+(b===hq?'':' from a storage');if(has()<=0){cwEnd(d);return}if(!cwAtSrc(d,b,dt)){cwNoWay(d);return}const n=Math.min(cwT(d).cap,has(),j.st.reduce((a,s)=>a+s.n,0));if((d._ld=(d._ld||0)+dt)<.35){d.v=0;return}d._ld=0;cwTake(b,j.k,n);d.ld={k:j.k,n};cwPop(d,j.k,1);cwStop(d);return}
  const s=j.st[0];d._s='bringing '+K;if(!cwSafe(s.q.x0,s.q.z0)){cwEnd(d);d._j={t:'home'};return}
  // whatever of the load belongs within reach is handed over on the way past
  const by=q=>Math.abs(STH*d.l-q.y)<=CW.lift&&cwGap(q,d.x,d.z)<=CW.near+.2;d._gv=(d._gv||0)-dt;const near=j.st.find(q=>by(q.q));
  if(near&&cwBusy(d,j.k)){d.v=0;return}if(near){if(d._gv>0){if(near===s)d.v=0;else cwMove(d,s,dt);return}d._gv=.16;const n=cwGive(near.o,j.k,Math.min(near.n,d.ld.n));d.ld.n-=n;near.n-=n;if(n)cwPop(d,j.k);if(n<=0||near.n<=0)j.st=j.st.filter(q=>q!==near);if(d.ld.n<=0){d.ld=null;cwEnd(d)}return}
  cwMove(d,s,dt);return}
 if(j.t==='home'){if(!d.ld){cwEnd(d);return}d._s='bringing '+IT[d.ld.k].n.toLowerCase()+' to the HQ';if(!cwAtHQ(d,dt)){cwNoWay(d);return}inv[d.ld.k]=(inv[d.ld.k]||0)+d.ld.n;cwPop(d,d.ld.k);d.ld=null;cwEnd(d);return}
 if(j.t==='park'){d._s=d._in&&d.e<.95?'charging':'driving home';const p=cwPark(d);if(cwGo(d,(x,y,l)=>!l&&Math.hypot(x-p[0],y-p[1])<1.6,p[0]*S,p[1]*S,'park')===1&&!cwDrive(d,dt)){if((d._w)<=0&&d._in&&d.e>.3){d._w=.6;cwThink(d);if(d._j)cwStop(d);else d._j=j}return}if(!d._p){cwNoWay(d);if(!d._j)d._idle=1;return}cwEnd(d);d._w=.3;return}
 if(j.t==='pile'||j.t==='lm'){const h=j.h,lm=j.t==='lm',x=lm?h.x*S:h.x,z=lm?h.y*S:h.z;if(lm?!LQ.L.includes(h)||h.f||h.n<=0:!CW.P.includes(h)||!Object.keys(h.it).length){cwEnd(d);return}d._s=lm?'collecting liquid metal':'collecting parts';if(!cwSafe(x,z)&&!(typeof bkArm==='function'&&bkArm(d)&&d.mg>0)){cwEnd(d);return}
  if(Math.hypot(d.x-x,d.z-z)>1.9||d.l!==(h.l||0)&&!lm&&Math.abs(d.l-h.l)>1){const q=cwPt({x,z,l:lm?0:h.l}),g=cwGo(d,cwBy(q,1.8),x,z,'h'+x+','+z);if(g===1&&!cwDrive(d,dt))return;if(!g){h._cw=lm?h._cw:null;cwEnd(d);return}}
  if((d._ld=(d._ld||0)+dt)<.4){d.v=0;return}d._ld=0;const k=lm?'lm':Object.keys(h.it)[0],n=Math.min(cwT(d).cap,lm?h.n:h.it[k]);if(lm){h.n-=n;if(h.n<=0)LQ.L.splice(LQ.L.indexOf(h),1)}else{h.it[k]-=n;if(!h.it[k])delete h.it[k];if(!Object.keys(h.it).length)CW.P.splice(CW.P.indexOf(h),1)}
  d.ld={k,n};cwPop(d,k,1);cwEnd(d)}}
function cwMove(d,s,dt){const g=cwGo(d,cwBy(s.q),(s.q.x0+s.q.x1)/2,(s.q.z0+s.q.z1)/2,s.o);if(g)cwDrive(d,dt)&&(d._p=null,d._gk=null);else{s.o._cw={t:time,w:'No way there for a drone: something is in the way'};cwEnd(d)}}
// nothing leads on from here: wait a little, then think again
function cwNoWay(d){if(d._p||d._nt<=time)return;d._s='no way from here';d.v=0;d._j=d._j&&d._j.t==='haul'&&!d.ld?null:d._j;d._w=2}
// where a drone without work waits: a ring round the HQ, inside its power
function cwPark(d){const c=d._pk;if(c&&cwG(...c)===1&&!nodeBy(...c))return c;const n=CW.L.indexOf(d);for(let r=5;r<12;r++)for(let i=0;i<16;i++){const a=(n*2.2+i*.39)+.6,x=Math.floor(hq.cx+Math.cos(a)*(r+hq.fw/2-2)),y=Math.floor(hq.cy+Math.sin(a)*(r+hq.fh/2-2));if(cwG(x,y)===1&&!CW.L.some(o=>o!==d&&o._pk&&Math.hypot(o._pk[0]-x,o._pk[1]-y)<1.5))return d._pk=[x,y]}return d._pk=cwDoor(n)}
// ---------- orders ----------
const cwTk=(b,k)=>b===hq?inv[k]||0:cwFree(b,k);
// what a module on its back makes of k (99-backs-work.js): the product, how many of k it may load for that; is it still at it
let cwMade=(d,k)=>k,cwMost=(d,k)=>cwT(d).cap,cwBusy=(d,k)=>false,cwRaw=(d,j,dt)=>cwEnd(d);
function cwOrder(d,dt){const o=d.ord;d._j=null;
 if(o.m==='go'){d._s='where you sent it';if(d._gt===o){d.v=0;return}const x=Math.floor(o.x/S),y=Math.floor(o.z/S),g=cwGo(d,(a,b,l)=>a===x&&b===y&&l===o.l,o.x,o.z,o);if(!g){toast(cwNm(d)+' finds no way there',1);d.ord=null;return}d._s='driving where you sent it';if(cwDrive(d,dt)){d._gt=o;cwStop(d)}return}
 if(o.m==='fol'){d._s='following you';const l=stMe(),D=Math.hypot(P.x-d.x,P.z-d.z);if(P.dead>0||D<4.2&&l===d.l){d.v=0;cwStop(d);return}d._ft=(d._ft||0)-dt;if(!d._p||d._ft<=0&&Math.hypot(P.x-d._fx,P.z-d._fz)>2){d._ft=.6;d._fx=P.x;d._fz=P.z;const tx=P.x/S,ty=P.z/S;d._gk=null;d._nt=0;
   if(!cwGo(d,(x,y,q)=>q===l&&Math.hypot(x+.5-tx,y+.5-ty)<1.7,P.x,P.z,'fol')){d._s='can\'t reach you';d._ft=2;d._p=null;d.v=0}}if(d._p)cwDrive(d,dt);return}
 // a route: one item from a to b
 if(o.a.dead||o.b.dead){toast(cwNm(d)+'\'s route has lost '+(o.a.dead?'its start':'its end')+': back to work');d.ord=null;cwStop(d);return}
 const nm=b=>b===hq?'the HQ':DEF[b.t].n,go=b=>{const q=b===hq?cwHQ():cwBox(b);const g=cwGo(d,cwBy(q,b===hq?2.4:CW.near),b.cx*S,b.cy*S,b);if(!g){d._s='no way to '+nm(b);return false}if(d._p.length&&!cwDrive(d,dt))return false;d._p=[];return true};
 const ok=cwMade(d,o.k),cap=cwMost(d,o.k);if(d.ld&&d.ld.k!==o.k&&d.ld.k!==ok){d._s='bringing '+IT[d.ld.k].n.toLowerCase()+' to the HQ first';if(go(hq)){inv[d.ld.k]=(inv[d.ld.k]||0)+d.ld.n;cwPop(d,d.ld.k);d.ld=null}return}
 const it=IT[o.k].n.toLowerCase();
 if(!d._in&&d.e<.25&&!d.ld||d._cg){d._cg=d.e<.9;d._s='charging, then on with its route';if(cwAtHQ(d,dt)&&d._in)d.v=0;return}
 if(!d.ld||d._fill&&d.ld.k===o.k&&!d.ld.q&&d.ld.n<cap){d._s='fetching '+it+' from '+nm(o.a);if(!go(o.a))return;d.v=0;if((d._ld=(d._ld||0)+dt)<.3)return;d._ld=0;const n=Math.min(cap-(d.ld?d.ld.n:0),cwTk(o.a,o.k));
  if(n>0){if(o.a===hq)inv[o.k]-=n;else stTake(o.a,o.k,n);d.ld={k:o.k,n:n+(d.ld?d.ld.n:0)};cwPop(d,o.k,1)}d._wt=(d._wt||0)+.3;if(d.ld&&(d.ld.n>=cap||d._wt>6&&ok===o.k)){d._fill=0;d._wt=0}else d._fill=1;if(!d.ld)d._s='waiting for '+it+' at '+nm(o.a);return}
 if(d.ld)d._fill=0;d._s='bringing '+IT[d.ld.k].n.toLowerCase()+' to '+nm(o.b);if(!go(o.b))return;d.v=0;if(cwBusy(d,ok))return;const K=d.ld.k;if((d._ld=(d._ld||0)+dt)<.12)return;d._ld=0;
 if(o.b===hq){inv[K]=(inv[K]||0)+d.ld.n;d.ld.n=0}else if(o.b.ghost||!frameTakes(o.b,K)||!stAdd(o.b,K)){d._s=nm(o.b)+' takes no more '+IT[K].n.toLowerCase();return}else d.ld.n--;
 if(d.ld.n<=0){cwPop(d,K);d.ld=null}}
const cwNm=d=>cwT(d).n+' '+d.id;
function cwSet(d,ord){d.ord=ord;d._j=null;d._gt=null;d._cg=0;d._fill=0;d._w=0;cwStop(d);if(ord&&ord.m==='go'&&!cwIn(ord.x,ord.z)&&time>=(CW.told.far||0)){CW.told.far=time+60;toast('Out of power range there: '+cwNm(d)+' has charge for about '+Math.round(d.e*cwT(d).T/60*2)/2+' minutes of driving')}if(sel===d)lastInfo=''}
// ---------- all of them ----------
function cwNew(x,z,k){const d={id:CW.nid++,k,x,z,l:0,h:Math.random()*6.28,e:1,hp:CWT[k].hp,ld:null,ord:null};CW.L.push(cwDress(d));return d}
// a finished one drives out of the assembler that made it; at the limit it waits inside
const cwFull=()=>toast('You have '+CW.max+' drones, that is as many as the HQ can guide',1);
function cwOut(b,k){if(CW.L.length>=CW.max){if(time>(CW.told.full||0)){CW.told.full=time+90;cwFull()}return}
 for(let r=1;r<9;r++)for(let j=-r;j<b.fh+r;j++)for(let i=-r;i<b.fw+r;i++){if(i>-r&&j>-r&&i<b.fw+r-1&&j<b.fh+r-1)continue;const x=Math.floor(b.x)+i,y=Math.floor(b.y)+j;if(cwG(x,y)!==1||!cwPath(x,y,0,(p,q)=>Math.hypot(p-hq.cx,q-hq.cy)<6,hq.cx,hq.cy))continue;stTake(b,k);const d=cwNew((x+.5)*S,(y+.5)*S,k);toast(cwNm(d)+' is ready');snd('c_frame',{at:[d.x,.6,d.z]});return}}
// what the panel code wants to know about something you can click
function cwDress(d){Object.defineProperties(d,{t:{value:'crew'},mhp:{get(){return cwT(this).hp}},cx:{get(){return this.x/S}},cy:{get(){return this.z/S}},fw:{value:.7},fh:{value:.7}});return d}
function cwStart(){CW.roll=null;CW.L=[];CW.P=[];CW.gh=[];CW.nid=1;CW.pick=null;CW.ft=0;CW.t=0;CW.met=0;CW.told={};if(CW_OFF)return;CW.pw=[{hq:1,p:[hq.cx*S,hq.cy*S]}];cwFirst()}
// a game starts with two of each
function cwFirst(L=['rover','rover','imp','imp']){for(const k of L){const d=cwNew(0,0,k),p=cwPark(d);d.x=(p[0]+.5)*S;d.z=(p[1]+.5)*S;d.h=Math.atan2(d.z-hq.cy*S,d.x-hq.cx*S);d._idle=1}}
// the opening: nobody stands about before the Anvil has landed. Once its doors are open they drive out of it one by one [gospel] (user, Dec 30), on the side you look from [slop].
// t = seconds in the opening over the ground (js/99-hammer.js); Infinity = it is over or skipped: whoever isn't out yet is
function cwOutRoll(t,cam){if(CW_OFF||!CW.L.length)return;if(!CW.roll){const s=cam&&cam[1]<hq.cy*S?-1:1,X=hq.cx*S,Z=hq.cy*S,far=hq.fh*S/2,used=[];
  CW.roll=CW.L.map((d,i)=>{let to=null;for(let r=3;r<9&&!to;r++)for(const k of[i%2?1:-1,i%2?-1:1]){const x=X+k*(2+2.6*(i>>1)),z=Z+s*(far+r),q=[Math.floor(x/S),Math.floor(z/S)];if(cwG(...q)===1&&!used.some(u=>Math.hypot(u[0]-x,u[1]-z)<2)){to=[x,z];used.push(to);break}}
   if(!to)to=[d.x,d.z];d._away=1;d.v=0;d.x=to[0];d.z=to[1];return{d,at:12.4+i*1.4,w:[[X,Z+s*.5],[X,Z+s*(far+1.2)],to]}})}
 for(const{d,at,w}of CW.roll){let m=(t-at)*4.2;if(m<=0)continue;d._away=0;let i=0,l=0;while(i<w.length-1&&m>(l=Math.hypot(w[i+1][0]-w[i][0],w[i+1][1]-w[i][1]))){m-=l;i++}const a=w[Math.min(i,w.length-2)],b=w[Math.min(i+1,w.length-1)],k=i>=w.length-1?1:m/l;
  d.x=a[0]+(b[0]-a[0])*k;d.z=a[1]+(b[1]-a[1])*k;const h=Math.atan2(b[1]-a[1],b[0]-a[0]),q=Math.atan2(Math.sin(h-d.h),Math.cos(h-d.h));d.h=t===Infinity||!(d._out)?h:d.h+q*.18;d._out=1;d.v=k<1?4.2:0;d._idle=k<1?0:1}
 if(t===Infinity){for(const{d}of CW.roll){d._away=d._out=0;d.v=0}CW.roll=null}}
let cwHurt=(d,a)=>{d.hp-=a;d.hit=.15}; // armour on its back: 99-backs-frame.js
function cwStep(dt){CW.t-=dt;cwAsk-=1;if(CW.t<=0){CW.t=.4;CW.pw=pwSources();cwScan();cwTell();for(const b of blds)if(b.st)for(const k in CWT)if(b.st[k]>=1)cwOut(b,k);for(const d of CW.L){const q=mpCell(d.x/S,d.z/S);if(d._mc!==q&&d.e>0){d._mc=q;mpShow(d.x/S,d.z/S,cwT(d).eye/S)}}}
 for(const k in CWT)if(inv[k]>0){inv[k]--;const r=CWT[k].rec.in;if(CW.L.length>=CW.max){for(const i in r)inv[i]=(inv[i]||0)+r[i];cwFull()}else{const s=cwDoor(CW.nid),d=cwNew((s[0]+.5)*S,(s[1]+.5)*S,k);toast(cwNm(d)+' is ready');snd('c_frame',{at:[d.x,.6,d.z]})}}
 if(!CW.L.length){CW.ft+=dt;if(CW.ft>CW.free){CW.ft=0;const s=cwDoor(),d=cwNew((s[0]+.5)*S,(s[1]+.5)*S,'imp');toast('The HQ has put together a new Imp for you: '+cwNm(d))}}
 for(const d of CW.L.slice()){cwOne(d,dt);
  for(const e of enemies)if(!e.dead&&!EN[e.t].fly&&!d.l&&Math.hypot(e.x*S-d.x,e.y*S-d.z)<1.5+EN[e.t].r){const a=EN[e.t].dmg/EN[e.t].rate*dt,h=d.hp;cwHurt(d,a);evDrone(e,d,a,h)}
  if(d.hp<=0){cwDrop(d);CW.L.splice(CW.L.indexOf(d),1);d.dead=true;burst(d.x/S,d.z/S,STH*d.l+.6,16,'blast',5);toast(cwNm(d)+' was destroyed'+(CW.L.length?'':'. The HQ builds a new one, it takes a moment'),1)}}
 cwPick()}
// you pick up a heap you stand on, as far as it fits
function cwPick(){if(!(P.dead>0)){bpFar();for(const h of CW.P.slice()){if(Math.hypot(h.x-P.x,h.z-P.z)>1.3||bpLeft(h)||Math.abs(P.y-STH*h.l)>2)continue;let g=0;for(const k in h.it){const m=packAdd(k,h.it[k]);g+=m;h.it[k]-=m;if(!h.it[k])delete h.it[k]}if(g)snd('p_item',{rate:.8});if(!Object.keys(h.it).length)CW.P.splice(CW.P.indexOf(h),1)}}}
// the pack is full and you look at something on the ground: say so there [gospel] (user, Dec 28)
function packWarn(){if(!started||over||P.dead>0||OH.on||packUsed()<PACK_STACKS)return;let b=null,bs=70;for(const h of[...CW.P.map(h=>[h.x,h.z,STH*h.l]),...LQ.L.filter(q=>q.at<=time&&q.n>0).map(q=>[q.x*S,q.y*S,0])]){if(Math.hypot(h[0]-P.x,h[1]-P.z)>12)continue;const q=proj(h[0],h[2]+.3,h[1]);if(!q)continue;const d=Math.hypot(q[0]-VW/2,q[1]-VH/2);if(d<bs){bs=d;b=q}}
 if(b)rich(['Backpack full: store or drop something'],b[0],b[1]-26,'#ff8a7a')}
{const _o=overlay;overlay=function(T){_o(T);packWarn()}}
// say once in a while why a ghost gets nothing
function cwTell(){if(time<(CW.told.why||0))return;const g=CW.gh.find(g=>g.w&&g.o._cw&&typeof g.o._cw.w==='string'&&time-g.o._cw.t<9);if(g){CW.told.why=time+45;toast('Your drones can\'t supply '+(DEF[g.o.t].n||'a ghost').toLowerCase()+': '+g.o._cw.w,1)}}
// a line for a ghost: what the drones are doing about it. '' = all its parts are there
function cwState(o){if(CW_OFF||o.paid&&!(o.mods&&o.mods.some(m=>m.ghost&&!m.paid)))return'';const w=cwOwed(o),ks=Object.keys(w);if(!ks.length)return o.ghost?'Parts are here: weld it with the Zapper':'';
 if(o._cw&&typeof o._cw.w==='string')return o._cw.w;const c=ks.reduce((a,k)=>a+cwComing(o,k),0),m=ks.filter(k=>!(cwAny(k)>0)&&!cwComing(o,k));return c?'Drones are bringing '+c+' part'+(c>1?'s':''):m.length===ks.length?'Waiting for '+m.map(k=>IT[k].n.toLowerCase()).join(', ')+' at the HQ or in a storage':'Waiting for a drone'}
if(!CW_OFF){const _s=step;step=function(dt){_s(dt);if(!over)cwStep(dt)};const _n=newGame;newGame=function(){CW.L=[];const r=_n.apply(this,arguments);for(const k in CWT)inv[k]=0;cwStart();return r};
 // the zapper builds a floor, wall, ramp or roof from your own parts
 const _f=fire;fire=function(){const p=tool==='gun'&&aim.hit&&!aim.b&&aim.st;if(!p||!p.ghost||aim.t>16)return _f.apply(this,arguments);zapFire('weld',aim.t);P.kick=1;const miss=payParts(cwOwed(p),nearHQ());if(miss){if(time>weldMsgT){weldMsgT=time+2;toast('Need '+costStr(miss)+', or wait for your drones',1)}return}cwDone(p)};
 // old saves: what no longer fits in the pack goes to the HQ, and the first drones are waiting there
 const _a=svApply;svApply=function(s){cwStart();const r=_a.apply(this,arguments);let n=0;for(const k in pack){const room=Math.max(0,PACK_STACKS-n),m=Math.min(room,pack[k]);if(pack[k]>m)inv[k]=(inv[k]||0)+pack[k]-m;if(m)pack[k]=m;else delete pack[k];n+=m}return r}}
SV_W.crew=[()=>({L:CW.L.map(d=>({id:d.id,k:d.k,x:d.x,z:d.z,l:d.l,h:d.h,e:d.e,hp:d.hp,ld:d.ld,ord:d.ord&&{...d.ord}})),P:CW.P,nid:CW.nid,met:CW.met,ft:CW.ft,imp:1}),v=>{if(!v||CW_OFF)return;CW.L=v.L.map(d=>{const q=cwDress({...d,k:CWT[d.k]?d.k:'rover',h:d.h||0});if(q.ord&&q.ord.m==='route'&&(!q.ord.a||!q.ord.b))q.ord=null;q._idle=1;return q});CW.P=(v.P||[]).filter(h=>h&&h.it);CW.nid=v.nid||CW.L.length+1;if(!v.imp&&CW.L.length)cwFirst(['imp','imp']);CW.met=v.met||0;CW.ft=v.ft||0}];
// ---------- clicking on one, and giving orders ----------
function cwAim(R){const o=eye(),f=fwd();let b=null,bt=R;for(const d of CW.L){const t=raySph(o,f,[d.x,gY(d.x,d.z)+cwH(d,d.x,d.z)+.55,d.z],.95);if(t>0&&t<bt){bt=t;b=d}}return b&&(!aim.hit||bt<aim.t+.8)?b:null}
const CW_ASK={go:'Aim at the place and click',a:'Click the machine or the HQ it should take from',b:'Click the machine or the HQ it should bring it to'};
function cwPickHint(){const p=CW.pick;if(!p)return;$('hint').innerHTML=`<b>${cwNm(p.d)}</b>: ${isTouch()?CW_ASK[p.m].replace('click','tap FIRE').replace('Click','Tap FIRE on'):CW_ASK[p.m]}. ${isTouch()?'Any tool':'Right click'} cancels.`}
function cwPickAt(){const p=CW.pick,d=p.d;if(!CW.L.includes(d)){CW.pick=null;return}if(!aim.hit){toast('Aim at the ground',1);return}
 if(p.m==='go'){const l=aim.fl||(aim.st&&aim.st.t==='stramp'?aim.st.l:0),x=Math.floor(aim.p[0]/S),y=Math.floor(aim.p[2]/S);if(!cwOn(l,x,y)){toast('A drone can\'t stand there',1);return}CW.pick=null;cwSet(d,{m:'go',x:(x+.5)*S,z:(y+.5)*S,l});setTool('gun');toast(cwNm(d)+' is on its way');return}
 const b=aim.b;if(!b||b.ghost||b!==hq&&!b.fx){toast('That holds no items: take a finished machine or the HQ',1);return}
 if(p.m==='a'){CW.pick={d,m:'b',a:b};cwPickHint();toast('From '+(b===hq?'the HQ':DEF[b.t].n)+'. Now the other end');return}
 if(b===p.a){toast('Take another machine for the other end',1);return}CW.pick=null;const ks=cwItems(p.a,b,d);cwSet(d,{m:'route',a:p.a,b,k:ks[0]||'fe'});setTool('gun');sel=d;lastInfo='';toast(cwNm(d)+' has a route. Pick what it carries in its panel')}
// what could travel from a to b, the likely ones first
function cwItems(a,b,d){const s=new Set();const tk=k=>b===hq||frameUses(b).has(k)||d&&frameUses(b).has(cwMade(d,k))||b.fx&&b.fx.cap>20;if(a!==hq)for(const k of a.fx.prod)s.add(k);if(b!==hq)for(const k of frameUses(b))s.add(k);for(const k in a===hq?inv:a.st)if((a===hq?inv:a.st)[k]>0&&!CWT[k])s.add(k);return[...s].filter(k=>IT[k]&&tk(k)).sort((x,y)=>(cwTk(a,y)>0)-(cwTk(a,x)>0)).slice(0,14)}
if(!CW_OFF){const _d=actDown;actDown=function(){if(CW.pick&&started&&!over&&!(P.dead>0)){doAim();cwPickAt();return}_d();CLK.cw=tool==='gun'&&!CLK.foe?cwAim(aimR(18)):null};
 const _u=actUp;actUp=function(){const was=acting,d=CLK.cw;CLK.cw=null;if(was&&d&&tool==='gun'&&performance.now()-CLK.t0<=300){CLK.b=null;CLK.foe=1;_u();if(CW.L.includes(d)){sel=d;lastInfo='';CW.met=1;if(locked)try{document.exitPointerLock()}catch(e){}}return}_u()};
 const _t=setTool;setTool=function(t){CW.pick=null;_t(t)};
 const _r=renderInfo;renderInfo=function(){const d=infoB;if(!d||d.t!=='crew')return _r();$('info').style.display='block';const b=(a,l,on)=>`<button data-a="cw${a}"${on?' class="on"':''}>${l}</button>`,o=d.ord,L=t=>`<div class="lbl">${t}</div>`,nm=q=>q===hq?'HQ':DEF[q.t].n;
  let h=`<h3><button data-a="close" class="ix" title="Close">✕</button>${cwNm(d)}</h3><div class="hpb"><i style="width:${Math.max(0,d.hp/d.mhp*100)|0}%"></i></div><div>${(d._s||'waiting')[0].toUpperCase()+(d._s||'waiting').slice(1)}</div><div>Health ${Math.ceil(d.hp)}/${d.mhp}</div><div>${ic('pow')} Charge ${Math.round(d.e*100)}%${d._in?` · draws ${cwT(d).mw+(d.e<.98?cwT(d).chg:0)} MW`:' · '+(d.e*cwT(d).T/60).toFixed(1)+' min left'}</div><div>${cwT(d).cap>1?"Claws":"Claw"}: ${d.ld?ic(d.ld.k)+' '+IT[d.ld.k].n.toLowerCase()+(d.ld.n>1?' ×'+d.ld.n:''):'empty'}</div><div>Speed ${cwT(d).v} m/s · sees ${cwT(d).eye} m</div>`;
  h+=L('Orders')+`<div class="seg" style="flex-wrap:wrap">${b('work','Own work',!o)}${b('go','Go there',o&&o.m==='go')}${b('fol','Follow me',o&&o.m==='fol')}${b('route','Route',o&&o.m==='route')}</div>`;
  if(o&&o.m==='route'&&!o.a.dead&&!o.b.dead)h+=L(`From ${nm(o.a)} to ${nm(o.b)}, until you say otherwise`)+`<div class="seg" style="flex-wrap:wrap">${[...new Set([o.k,...cwItems(o.a,o.b,d)])].map(k=>`<button data-a="cwk" data-k="${k}"${k===o.k?' class="on"':''}>${ic(k)}</button>`).join('')}</div>`;
  else h+=`<div class="lbl">${['','One item','Two items','Three items','Four items','Five items','Six items'][cwT(d).cap]||cwT(d).cap+' items'} a trip. On its own it brings parts from the HQ and from storages to ghosts, then heaps and liquid metal to the HQ. In power range it charges.</div>`;
  if(h!==lastInfo){$('info').innerHTML=h;lastInfo=h}};
 $('info').addEventListener('click',e=>{const bt=e.target.closest('button'),d=infoB;if(!bt||!d||d.t!=='crew')return;const a=bt.dataset.a;if(a==='cwwork')cwSet(d,null);else if(a==='cwfol')cwSet(d,{m:'fol'});else if(a==='cwk')cwSet(d,{...d.ord,k:bt.dataset.k});else if(a==='cwgo'||a==='cwroute'){setTool('gun');CW.pick={d,m:a==='cwgo'?'go':'a'};sel=null;cwPickHint()}lastInfo='';if(sel)renderInfo()});
 const _x=clickExtra;clickExtra=function(b){const s=b!==hq&&isGhost(b)?cwState(b):'';return(s?`<div style="color:#cfe8a0">${s}</div>`:'')+_x(b)};
 const _rot=rotBld;rotBld=function(b){if(b&&b.t==='crew')return;_rot(b)}}
// ---------- looks: 99-crew-data.js, tx/rover_* (models/drone, rover.py) ----------
const RVK={},RV={x:.36,y:.16,z:.4,L:Math.hypot(.31,.16),a:Math.atan2(-.16,.31),w:.245,o:.125};try{if(gl&&TXR.P)setInit('rover',RVM,RVB64,RVK,'rover')}catch(e){console.error('rover model off:',e)}
const IMK={};try{if(gl&&TXR.P)setInit('imp',IMM,IMB64,IMK,'imp')}catch(e){console.error('imp model off:',e)}
// A: right, forward, up, where it stands, at true height. hs: how far the ground under each wheel (right front, left front, right back, left back) is above that. rs, rl: turn of the wheels right and left
function cwPut(A,hs,rs,rl,hit,far,g){if(!txOK('rover'))return;const f=far?'f':'',p=(k,B)=>txPut(RVK[k+f],B,1,g,hit,2);p('rbody',A);
 for(let i=0;i<4;i++){const s=i%2?-1:1,fr=i<2,m=fr===(s>0)?'rarm':'rarmb',B=txSpin(txAdd(A,[s*RV.x,(fr?1:-1)*RV.y,RV.z]),2,[0,0,0],s<0?PI:0),d=Math.max(-.95,Math.min(.75,(RV.w+hs[i]-RV.z)/RV.L)),t=Math.asin(d)-RV.a,q=m==='rarm'?1:-1,C=txSpin(B,0,[0,0,0],t*q);p(m,C);
  p('rwheel',txSpin(txAdd(C,[RV.o,.31*q,-.16]),0,[0,0,0],-t*q-(s>0?rs:-rl)))}}
// the Imp, by imp_game.py: the wheels' middle, the joints of the tail and the claw's wrist, in metres. rs, rl as above; u 0 the tail as built, 1 stretched to the ground in front; f how far the fingers are out (radians)
const IM={x:.225,y:.01,z:.23,w:.225,sk:.33,J:[[0,-.15,.51],[0,-.085,.19],[0,.225,.135],[0,.27,-.075]],W:[0,.035,-.085],H:[0,.055,-.035]};
function cwPutImp(A,rs,rl,u,f,hit,far,g,O=A,sw){if(!txOK('imp'))return null;const p=(k,B)=>txPut(IMK[k],B,1,g,hit,2);for(const s of[1,-1])p(far?'iwheelf':'iwheel',txSpin(txSpin(txAdd(A,[s*IM.x,IM.y,IM.z]),2,[0,0,0],s<0?PI:0),0,[0,0,0],s>0?-rs:rl));
 let B=O;const t=[-1.29,.576,.2,.514];if(far)p('ifar',O);else p('ibody',O);for(let i=0;i<4;i++){B=txSpin(txAdd(B,IM.J[i]),0,[0,0,0],t[i]*u);if(!far&&i<3)p('iarm'+(i+1),B)}
 let C=txAdd(B,IM.W);if(sw)C=txSpin(txSpin(C,0,[0,0,0],sw[0]),1,[0,0,0],sw[1]);if(!far){p('iclaw',C);for(let i=0;i<3;i++)p('ifing',txSpin(txAdd(txSpin(C,2,[0,0,0],PI/3+i*PI*2/3),IM.H),0,[0,0,0],f))}return C}
// what it holds: on the Dwarf's bed in front or in the Imp's claw (at), the way belts show it
function cwLoad(A,ld,at){const k=ld.k;{const B=txAdd(A,at);if(ITK[k]&&txOK(ITK[k].slice(0,-1))){const s=.075;for(let j=0;j<9;j++)B[j]*=s;txPut(ITK[k],B,1,k==='cell'?.1:1,0,0);const Q=TXR.q[ITK[k]],o=(Q.n-1)*20;Q.a[o+13]-=gY(B[9],B[11])}else if(k==='lm'){if(FOE.ok&&FOE.K.lm)foeAdd('lm',B[9],B[10]-gY(B[9],B[11]),B[11],0,1,0,0,0,0,-.17)}else item3(k,B[9],B[11],B[10]-gY(B[9],B[11]),.2)}}
// the Imp stands on two wheels and the little one at its tail
function cwDrawImp(d,D,k){const c=Math.cos(d.h),s=Math.sin(d.h),R0=[-s,c],h=(a,b)=>{const x=d.x+c*b+R0[0]*a,z=d.z+s*b+R0[1]*a;return gY(x,z)+cwH(d,x,z)},r=h(IM.x,0),l=h(-IM.x,0),m=(r+l)/2,e=k*(1.5+(d.v||0)/6),to=(q,v)=>d[q]=(d[q]||0)+(v-(d[q]||0))*Math.min(1,e);
 d._y=d._y===undefined||Math.abs(d._y-m)>1.5?m:d._y+(m-d._y)*Math.min(1,e);to('_pi',Math.max(-.7,Math.min(.7,(m-h(0,-IM.sk))/IM.sk)));to('_ro',Math.max(-.7,Math.min(.7,(r-l)/2/IM.x)));
 const F=zhN([c,d._pi,s]),U=zhN([-c*d._pi-R0[0]*d._ro,1,-s*d._pi-R0[1]*d._ro]),X=zhN([F[1]*U[2]-F[2]*U[1],F[2]*U[0]-F[0]*U[2],F[0]*U[1]-F[1]*U[0]]),A=[...X,...F,...U,d.x,d._y,d.z];
 if(!paused){const w=(d.v||0)/IM.w/60,u=(d._tr||0)*IM.x/IM.w/60;d._rs=((d._rs||0)+w-u)%6.2832;d._rl=((d._rl||0)+w+u)%6.2832;const go=!d.ld&&d._ld>0,rc=go||time<(d._rch||0);to('_u',rc?1:0);to('_f',go?.35:d.ld?0:rc?.3:-.3)}
 const C=cwPutImp(A,d._rs||0,d._rl||0,d._u||0,d._f||0,d.hit>0?.55:0,D>30,d.e>0?1:.05,cwRide(d,A,D),d._q&&D<30?d._q.sw:0);if(d.ld&&C)cwLoad(C,d.ld,[0,0,-.172]);if(!d.l&&!cwRamp(0,...cwTile(d)))mkShade('imp',d.x,d.z,d.h,1);
 if(D<50&&d.e>0)dlHold([d.x+c*1.6,d._y+.35,d.z+s*1.6],3.2,[1,.88,.62],.3);}
const CW_DR={imp:cwDrawImp};       // kinds with their own way of drawing (d, distance, share of a step)
const cwGoing=(d,D)=>{if(d.ord&&d.ord.m==='go'&&d._gt!==d.ord&&D<90)markRing(d.ord.x,d.ord.z,1.4,[.6,.9,.3])};
function cwDraw(T){for(const d of CW.L){if(d._away)continue;const k=paused?0:Math.min(1,.2+(d.v||0)/40);const D=Math.hypot(d.x-P.x,d.z-P.z);if(D>190)continue;cwGoing(d,D);if(CW_DR[d.k]){CW_DR[d.k](d,D,k);continue}const c=Math.cos(d.h),s=Math.sin(d.h),R0=[-s,c],hw=[[1,1],[-1,1],[1,-1],[-1,-1]].map(([a,b])=>{const x=d.x+c*b*.47+R0[0]*a*.485,z=d.z+s*b*.47+R0[1]*a*.485;return gY(x,z)+cwH(d,x,z)});
  const mean=(hw[0]+hw[1]+hw[2]+hw[3])/4,pi=(hw[0]+hw[1]-hw[2]-hw[3])/2/.94,ro=(hw[0]+hw[2]-hw[1]-hw[3])/2/.97;d._y=d._y===undefined||Math.abs(d._y-mean)>1.5?mean:d._y+(mean-d._y)*k;d._pi=(d._pi||0)+(pi*.75-(d._pi||0))*k;d._ro=(d._ro||0)+(ro*.75-(d._ro||0))*k;
  const F=zhN([c,d._pi,s]),U0=zhN([-c*d._pi-R0[0]*d._ro,1,-s*d._pi-R0[1]*d._ro]),R=[U0[1]*F[2]-U0[2]*F[1],U0[2]*F[0]-U0[0]*F[2],U0[0]*F[1]-U0[1]*F[0]].map(v=>-v),q=R[0]*R0[0]+R[2]*R0[1]<0?-1:1,X=zhN(R.map(v=>v*q)),A0=[...X,...F,...U0,d.x,d._y,d.z],A=cwRide(d,A0,D);
  // the wheels stay on the ground, whatever the body does
  const hs=[[1,1],[-1,1],[1,-1],[-1,-1]].map(([a,b],i)=>hw[i]-A[10]-(A[4]*b*.47+A[1]*a*.485));d._hs=(d._hs||hs).map((v,i)=>v+(hs[i]-v)*Math.min(1,k*2.5));
  if(!paused){const w=(d.v||0)/RV.w/60,u=(d._tr||0)*.485/RV.w/60;d._rs=((d._rs||0)+w-u)%6.2832;d._rl=((d._rl||0)+w+u)%6.2832}
  cwPut(A,d._hs,d._rs||0,d._rl||0,d.hit>0?.55:0,D>38,d.e>0?1:.05);bkDraw(d,A,d.hit>0?.55:0,d.e>0?1:.05);if(d.ld)cwLoad(A,d.ld,[0,.39,.6]);if(!d.l&&!cwRamp(0,...cwTile(d)))mkShade('rover',d.x,d.z,d.h,1);
  if(D<50&&d.e>0)dlHold([d.x+c*2.3,d._y+.45,d.z+s*2.3],4.5,[1,.88,.62],.4);}
 for(const h of CW.P){if(Math.hypot(h.x-P.x,h.z-P.z)>90)continue;let i=0;for(const k in h.it)for(let n=Math.min(4,Math.ceil(h.it[k]/6));n>0&&i<14;n--,i++){const a=i*2.4,r=.16*Math.sqrt(i)*1.6;item3(k,h.x+Math.cos(a)*r,h.z+Math.sin(a)*r,STH*h.l+.03+(i%3===2?.12:0),(i*.37)%1)}}}
MK_SH.rover=[1.6,.8];MK_SH.imp=[1.6,.8];
if(!CW_OFF){const _z=zhDraw;zhDraw=function(T){_z(T);cwDraw(T)};
 const _m=minimap;minimap=function(){_m();if(!grid)return;for(const d of CW.L){mc.fillStyle=d.e>0?'#ffe07a':'#ff6b5a';mc.strokeStyle='#000a';mc.lineWidth=1;mc.beginPath();mc.arc(d.x/S*2,d.z/S*2,2.3,0,7);mc.fill();mc.stroke()}};
 const _g=mapDraw;mapDraw=function(){_g();const g=mapC,z=MP.z;for(const d of CW.L){g.fillStyle=d.e>0?'#ffe07a':'#ff6b5a';g.strokeStyle='#000c';g.lineWidth=1.5;g.beginPath();g.arc((d.x/S-MP.x)*z+VW/2,(d.z/S-MP.y)*z+VH/2,Math.max(4,Math.min(7,z)),0,7);g.fill();g.stroke()}};
 const _o=overlay;overlay=function(T){_o(T);if(!grid||!started||over||P.dead>0)return;const at=tool==='gun'?cwAim(aimR(18)):null;for(const d of CW.L){const D=Math.hypot(d.x-P.x,d.z-P.z);if(d.hp<d.mhp&&D<70){const q=projT(d.x,(d._y??gY(d.x,d.z))+1.1,d.z);if(q)bar2(q[0],q[1],34,d.hp/d.mhp)}if(d!==at&&!(d.e<=0&&D<60))continue;const q=projT(d.x,(d._y??gY(d.x,d.z))+1.35,d.z);if(q)rich([cwNm(d)+' · ',{i:'pow'},Math.round(d.e*100)+'% · '+(d._s||'waiting')],q[0],q[1],d.e<=0?'#ff8a7a':'#e8f2c8')}
  if(CW.pick)rich([CW_ASK[CW.pick.m]],OH.on?OH.mx:VW/2,(OH.on?OH.my:VH/2)+28*SCR.ui,'#ffe07a')};
 // motors: the nearest two
 const _r=render,ids=['rv0','rv1'];render=function(T,rdt){_r(T,rdt);if(!SND.ctx)return;const L=!started||over||paused?[]:CW.L.filter(d=>d.v>.3).map(d=>[Math.hypot(d.x-P.x,d.z-P.z),d]).filter(q=>q[0]<35).sort((a,b)=>a[0]-b[0]);ids.forEach((id,i)=>{const q=L[i];sndLoop(id,'m_speed',!!q,q?{at:[q[1].x,(q[1]._y||0)+.5,q[1].z],vol:1.2,rate:.8+Math.min(.9,q[1].v*.05),fade:.2}:{fade:.2})})}}
