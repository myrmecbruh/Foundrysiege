// ---------- half-size belts: 1 m lanes (v1.23) ----------
// Belts, routers and junctions sit on a 1 m lane grid LG, so a 2 m tile holds up to 2x2 of them and an input and an output port fit on one side of a frame.
// They carry lx,ly (lane numbers) and keep x,y,fw,fh in tiles (halves), so everything that only draws or measures works unchanged.
const laneTool=()=>!!BELTY[tool]||tool==='del',laneKey=(x,y)=>'L'+(Math.round(y*2)*LW+Math.round(x*2)),laneB=(x,y)=>laneAt(Math.round(x*2),Math.round(y*2));
const tileLanes=(x,y)=>[0,1,2,3].map(k=>LG.get((y*2+(k>>1))*LW+x*2+(k&1))).filter(Boolean);
let beltHalf=false; // one iron plate lays two lanes: true while the second one is still owed
const _lnNewGame=newGame;newGame=function(){LG=new TileMap();EVL.clear();beltHalf=false;_lnNewGame()};
// a new fabricator clears every lane around it, not just one per tile
const _lnNest=addNest;addNest=function(s){_lnNest(s);const n=nests[nests.length-1];for(let y=n.y-2;y<=n.y+2;y++)for(let x=n.x-2;x<=n.x+2;x++)for(const b of tileLanes(x,y))destroy(b,true)};
// junctions and routers go down as ghosts like every machine: the parts are paid while welding (v2.21). Put over a belt, the ghost remembers that belt's way (b.und) and
// keeps its items moving until it is welded, so a running line never stops. A crossing belt waits at a junction ghost instead of spilling onto the line it crosses.
const LGH={junc:1,split:1,bmot:1},LGH_WT=.8; // seconds of welding: a line can need many of them
const laneCost=t=>t==='belt'&&beltHalf?{}:DEF[t].cost;
function laneErr(t,x,y){const tx=Math.floor(x),ty=Math.floor(y);const i=ty*W+tx,st=plErr(t,tx,ty);if(st)return st;if(rock.get(i))return rgFoot(tx,ty)?'Landmark in the way':'Rock in the way';if(laneB(x,y))return 'Occupied';if(ore.get(i))return 'Ore node in the way';
 if(wrecks.has(i))return 'Wreck in the way — salvage it first';for(const n of nests)if(n.x>=tx-2&&n.x<tx+3&&n.y>=ty-2&&n.y<ty+3)return 'Too close to a fabricator';if(LGH[t]||cwGhost(t)||FR[t])return null;const c=laneCost(t);return affordP(c)?null:'Need '+costStr(c)}
const _lnCan=canPlace;canPlace=function(t,x,y,d){return BELTY[t]?laneErr(t,x,y):_lnCan(t,x,y,d)};
const _lnPlace=place;place=function(t,x,y,d,quiet){
 if(!BELTY[t]){const b=_lnPlace(t,x,y,d,quiet);if(b)for(let j=b.y;j<b.y+b.fh;j++)for(let i=b.x;i<b.x+b.fw;i++)for(const[u,v]of[[0,0],[.5,0],[0,.5],[.5,.5]])wrecks.delete(laneKey(i+u,j+v));return b}
 const ev=t!=='pipe'&&EVP,e=ev?evErr(Math.round(x*2),Math.round(y*2),ev[0],ev[1]):laneErr(t,x,y);if(e){if(!quiet)toast(e,1);return null}const c=laneCost(t),gh=LGH[t]||cwGhost(t)||FR[t]/* a module pole: 99-pole.js */;if(!gh)payParts(c,true);if(t==='belt')beltHalf=!beltHalf;
 const b=mk(t,x,y,d);b.cost=Object.assign({},c);if(gh){b.ghost=1;b.wp=0;b.paid=0;b.wt=LGH[t]||FR[t]?LGH_WT:.35;if(FR[t])frameInit(b,null);b.hp=b.mhp*.15}if(ev){b.lv=ev[0];b.sl=ev[1]}if(!evLow(b))wrecks.delete(laneKey(x,y));laneOn(b);blds.push(b);flowDirty=true;orderDirty=true;P.kick=.6;return b};
// swap a belt for a junction or router ghost; what lay on the belt stays on it
function laneSwap(ex,t,first){if(ex.sl)return null;const{x,y,d,it,iv,p}=ex,ep=EVP;ex.it=null;remove(ex);if(ex.lv)EVP=[ex.lv,0];let b;try{b=place(t,x,y,t==='junc'?0:d,!first)}finally{EVP=ep}if(!b)return null;b.und=d;b.hp=Math.min(b.mhp,DEF.belt.hp*2);if(it){if(t==='junc')b.ln[d%2]={it,d,p,iv};else{b.it=it;b.iv=iv;b.p=p;b.td=d}}return b}
toJunc=(ex,first)=>laneSwap(ex,'junc',first);
const lgOver=b=>b.ghost&&b.und!==undefined&&LGH[b.t];
const _lnAcc=accept;accept=function(t,item,sx,sy){if(!lgOver(t))return _lnAcc(t,item,sx,sy);if(ghostAccept(t,item))return true;const d=t.und;
 if(t.t==='junc'){if(sx!==t.lx-DX[d]||sy!==t.ly-DY[d]||t.ln[d%2])return false;t.ln[d%2]={it:item,d,p:0,iv:IVC??Math.random()};return true}
 if(t.it||(sx===t.lx+DX[d]&&sy===t.ly+DY[d]))return false;t.it=item;t.iv=IVC??Math.random();t.p=0;t.td=d;return true};
const _lnUpd=upd;upd=function(b,dt){_lnUpd(b,dt);if(!lgOver(b))return;const d=b.und;
 if(b.t==='junc'){const l=b.ln[d%2];if(l&&(l.p=Math.min(1,l.p+dt*BS))>=1&&give(b,l.it,d,l.iv))b.ln[d%2]=null}
 else if(b.it&&(b.p=Math.min(1,b.p+dt*BS*(b._fast||1)))>=1&&give(b,b.it,d,b.iv)){b.it=null;b.p=0}};
const _lnDestroy=destroy;destroy=function(b,silent){if(!BELTY[b.t])return _lnDestroy(b,silent);if(b.dead)return;
 const hi=evLow(b);laneOff(b);const k=blds.indexOf(b);if(k>=0)blds.splice(k,1);b.dead=true;flowDirty=true;orderDirty=true;if(sel===b)sel=null;
 if(!silent){burst(b.cx,b.cy,hi+.5,8,'blast',5);if(!hi)wrecks.set(laneKey(b.x,b.y),{of:b.t,x:b.x,y:b.y,d:b.d,fw:b.fw,fh:b.fh,t0:time})}}; // belt rubble only marks the spot: anything can be built over it
const _lnSalvage=salvage;salvage=function(x,y){if(wrecks.delete(laneKey(x,y)))return;_lnSalvage(Math.floor(x),Math.floor(y))};
// what the ray meets of the player's structures (99-structures.js): {p: piece, fl: storey if it is a floor's top} or {b: a machine up there, fl}
let stAim=(x,y,z)=>null;
// ---------- aiming: the ray reports the lane it is in, and belts are hit one lane at a time ----------
doAim=function(){const o=eye(),f=fwd();let cur=null,prev=null,lc=null,lp=null,nd,sp;
 for(let t=.2,R=aimR(60);t<R;t+=.05+t*.002){const x=o[0]+f[0]*t,z=o[2]+f[2]*t,y=o[1]+f[1]*t-gY(x,z);if(y<-.05&&!PL.on)break;const tx=Math.floor(x/S),ty=Math.floor(z/S);
  const i=ty*W+tx,li=Math.floor(z)*LW+Math.floor(x);if(i!==cur){prev=cur;cur=i}if(li!==lc){lp=lc;lc=li}let b=grid.get(i);if(b&&BELTY[b.t])b=LG.get(li);
  if(b===hq&&!hqSolid(x,y,z))b=null;if(b&&b.up&&y<b.up&&tool==='gun'&&!legAt(b,x,z))b=null;const wk=!b&&(wrecks.get('L'+li)||wrecks.get(i));let h=b?(b===hq?99:BH[b.t]+(b.up||0)):(rock.get(i)||(nd=nodeBy(tx,ty))&&(tool==='gun'||!grid.get(nd[1]*W+nd[0])))?terrH(x,z):wk?(BELTY[wk.of]?.2:.8):0;
  {const e=evAt(li,x,z,y);if(e&&!ohHid(e)){b=e;h=y}}sp=stAim(x,y,z);if(sp){b=sp.b||null;h=y}if(y<=h)return aim={hit:true,t,b,st:sp&&sp.p||null,fl:sp&&sp.fl||0,w:sp||b&&evLow(b)>0?null:wk||null,rock:!b&&!!rock.get(i),cell:[tx,ty],prev:prev!==null?[tX(prev),tY(prev)]:null,lane:[lX(lc)/2,lY(lc)/2],lprev:lp!==null?[lX(lp)/2,lY(lp)/2]:null,p:[x,y,z]}}return aim={hit:false}};
const _lnCur=curCell;curCell=function(){if(!BELTY[tool])return _lnCur();if(!aim.hit)return null;if(aim.b)return aim.b.t==='belt'?[aim.b.x,aim.b.y]:aim.lprev;if(aim.st&&!aim.fl)return aim.lprev;return aim.rock?aim.lprev:aim.lane};
const _lnGround=groundCell;groundCell=function(){if(!laneTool())return _lnGround();const o=eye(),f=fwd(),e=evCell(o,f);if(e)return e;if(f[1]>-.02&&!PL.on)return null;const t=rayGround(o,f,aimR(60));return t===null?null:[Math.floor(o[0]+f[0]*t)/2,Math.floor(o[2]+f[2]*t)/2]};
// ---------- placing and sweeping, one lane at a time ----------
const _lnAct=act;act=function(x,y,first,dir){if(!laneTool())return _lnAct(x,y,first,dir);if(over||!started)return;dir=dir??buildDir();const ex=first&&evTop()||(G&&G.z&&tool==='del'?evNear(x,y,G.z):laneB(x,y));if((tool==='split'||tool==='junc')&&ex&&ex.sl){if(first)toast('Not on a ramp: routers and junctions need a level belt',1);return null}
 if(tool==='del'){if(first){const md=delMod(ex);if(md){modGrind(ex,md);return}}if(ex)remove(ex);else salvage(x,y);return}
 if(tool==='belt'&&ex&&ex.t==='junc')return ex;
 if(tool==='belt'&&ex&&ex.t==='belt'){if(!first&&G&&!G.mine.has(ex)){G.pend={b:ex,d:dir};return null}ex.d=dir;ex.straight=false;orderDirty=true;return ex}
 if(tool==='junc'&&ex&&ex.t==='belt')return toJunc(ex,first);const wk=wrecks.get(laneKey(x,y));if(wk&&wk.of===tool&&first)dir=wk.d;
 if(tool==='split'&&ex&&ex.t==='belt'){return laneSwap(ex,'split',first)}
 return place(tool,x,y,dir,!first)};
const _lnDo=doPaint;doPaint=function(first){if(first||tool!=='del')return _lnDo(first);if(!G.last)return;const c=groundCell();if(!c||(G.g0&&c[0]===G.g0[0]&&c[1]===G.g0[1]))return;G.g0=null;const b=G.z?evNear(c[0],c[1],G.z):laneB(c[0],c[1]);if(b)remove(b);else if(!G.z)salvage(c[0],c[1])};
// a held belt drag lays one straight line (v1.90). The way is settled by the drag's first steps (along the first belt's arrow: one lane, across it: two, so a small wobble doesn't
// send it sideways) and stays until you let go. The line only grows: aiming beside or back along it changes nothing. It stops at the first lane that can't take a belt.
// G.o start lane, G.d0 the first belt's way, G.d the line's way, G.end last lane reached, all in lanes; G.n lanes laid
const LINE_FAR=40; // metres: aiming at the horizon must not lay a line to it
const _lnPaint=doPaint;doPaint=function(first){if(tool!=='belt'){if(first&&tool==='del'&&(evTop()||aim.fl||aim.st))G.z=aim.b&&evLow(aim.b)||aim.fl*5||.5;return _lnPaint(first)}if(first){if(evBegin())return;const d=buildDir(),c0=curCell(),b0=c0&&laneB(c0[0],c0[1]),od=b0&&b0.t==='belt'?b0.d:-1;_lnPaint(true);if(G){G.t0=performance.now();if(od>=0&&!b0.dead){G.b0=b0;G.od=od}}if(G&&G.last){G.o=G.end=G.last.map(v=>Math.round(v*2));G.d0=d;G.n=0}return}
 if(!G.o)return;const c=groundCell();if(!c||(G.g0&&c[0]===G.g0[0]&&c[1]===G.g0[1]))return;G.g0=null;if(Math.hypot(c[0]*2-P.x,c[1]*2-P.z)>aimR(LINE_FAR))return;const u=c[0]*2-G.o[0],v=c[1]*2-G.o[1];
 if(!G.n){const a=Math.abs(u),b=Math.abs(v),h=a===b?G.d0%2===0:a>b;if(!Math.max(a,b)||(G.d0%2===0)!==h&&Math.max(a,b)<2&&!G.up)return;G.d=h?(u>0?0:2):v>0?1:3}
 const d=G.d,far=u*DX[d]+v*DY[d];let at=(G.end[0]-G.o[0])*DX[d]+(G.end[1]-G.o[1])*DY[d];
 while(at<far){const e_=evLay(d);if(e_<0)return;if(e_){at++;continue}const x=(G.end[0]+DX[d])/2,y=(G.end[1]+DY[d])/2,pb=laneB(G.end[0]/2,G.end[1]/2),ex0=laneB(x,y),ex=ex0&&ex0.t==='pipe'&&flDuck(ex0,d)?null:ex0;if(pb&&pb.t==='belt'&&G.mine.has(pb)&&pb.d!==d){pb.d=d;orderDirty=true}
  if(ex&&ex.sl&&ex.d%2!==d%2){if(G.told!=='r'){G.told='r';toast('A ramp is in the way: cross where that belt is level, or go over it at a height',1)}return}
  if(G.pend){const q=G.pend;G.pend=null;if(!q.b.dead&&q.b.d%2!==d%2&&toJunc(q.b,false)&&!G.xt){G.xt=1;toast('Belts cross here: '+(CW_OFF?'weld the junction ghost with the Zapper':'your drones bring the junction')+' ('+costStr(DEF.junc.cost)+')',1)}}
  if(!(ex&&BELTY[ex.t]&&ex.t!=='pipe'&&!ex.mods)){const e=ex&&ex.t==='pipe'?'Pipe in the way':laneErr('belt',x,y);if(e){if((!ex||ex.t==='pipe'||FR[ex.t]&&BELTY[ex.t])&&G.told!==e){G.told=e;toast(e+': the belt stops here',1)}return}}
  const b=ex&&ex.t==='split'?null:act(x,y,false,d);if(b)G.mine.add(b);G.end=[x*2,y*2];G.n++;at++}};
// a short drag held on purpose (v2.30): one lane across the arrow counts once you let go, and a belt you only pressed on during a failed drag gets its old way back.
// Quicker than this is a click with a wobble: it turns the belt or lays one, as before
const DRAG_HELD=300,_lnUp=actUp;actUp=function(){const g=G;if(tool==='belt'&&g&&g.o&&!g.n&&performance.now()-g.t0>DRAG_HELD){doAim();const c=groundCell();
  if(c&&(Math.round(c[0]*2)!==g.o[0]||Math.round(c[1]*2)!==g.o[1])){g.up=1;doPaint(false);if(!g.n&&g.b0&&!g.b0.dead){g.b0.d=g.od;orderDirty=true}}}
 _lnUp()};
// while a line is being laid the preview sits on its last belt, not under the crosshair
const _lnSpec=spec,lineEnd=()=>(tool==='belt'||tool==='pipe')&&G&&G.n?G.end:null;spec=function(){const e=lineEnd();return e?{x:e[0]/2,y:e[1]/2,d:G.d}:_lnSpec()};
