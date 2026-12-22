// ---------- half-size belts: 1 m lanes (v1.23) ----------
// Belts, routers and junctions sit on a 1 m lane grid LG, so a 2 m tile holds up to 2x2 of them and an input and an output port fit on one side of a frame.
// They carry lx,ly (lane numbers) and keep x,y,fw,fh in tiles (halves), so everything that only draws or measures works unchanged.
const laneTool=()=>!!BELTY[tool]||tool==='del',laneKey=(x,y)=>'L'+(Math.round(y*2)*LW+Math.round(x*2)),laneB=(x,y)=>laneAt(Math.round(x*2),Math.round(y*2));
const tileLanes=(x,y)=>[0,1,2,3].map(k=>LG[(y*2+(k>>1))*LW+x*2+(k&1)]).filter(Boolean);
let beltHalf=false; // one iron plate lays two lanes: true while the second one is still owed
const _lnNewGame=newGame;newGame=function(){LG=new Array(LW*LH).fill(null);beltHalf=false;_lnNewGame()};
// a new fabricator clears every lane around it, not just one per tile
const _lnNest=addNest;addNest=function(s){_lnNest(s);const n=nests[nests.length-1];for(let y=Math.max(0,n.y-2);y<=Math.min(H-1,n.y+2);y++)for(let x=Math.max(0,n.x-2);x<=Math.min(W-1,n.x+2);x++)for(const b of tileLanes(x,y))destroy(b,true)};
const laneCost=t=>t==='belt'&&beltHalf?{}:DEF[t].cost;
function laneErr(t,x,y){const tx=Math.floor(x),ty=Math.floor(y);if(x<0||y<0||x>=W||y>=H)return 'Out of bounds';const i=ty*W+tx;if(rock[i])return 'Rock in the way';if(laneB(x,y))return 'Occupied';if(ore[i])return 'Ore node in the way';
 if(wrecks.has(i))return 'Wreck in the way — salvage it first';for(const n of nests)if(n.x>=tx-2&&n.x<tx+3&&n.y>=ty-2&&n.y<ty+3)return 'Too close to a fabricator';const c=laneCost(t);return affordP(c)?null:'Need '+costStr(c)}
const _lnCan=canPlace;canPlace=function(t,x,y,d){return BELTY[t]?laneErr(t,x,y):_lnCan(t,x,y,d)};
const _lnPlace=place;place=function(t,x,y,d,quiet){
 if(!BELTY[t]){const b=_lnPlace(t,x,y,d,quiet);if(b)for(let j=b.y;j<b.y+b.fh;j++)for(let i=b.x;i<b.x+b.fw;i++)for(const[u,v]of[[0,0],[.5,0],[0,.5],[.5,.5]])wrecks.delete(laneKey(i+u,j+v));return b}
 const e=laneErr(t,x,y);if(e){if(!quiet)toast(e,1);return null}const c=laneCost(t);payParts(c,true);if(t==='belt')beltHalf=!beltHalf;
 const b=mk(t,x,y,d),i=Math.floor(y)*W+Math.floor(x);b.cost=Object.assign({},c);wrecks.delete(laneKey(x,y));LG[b.ly*LW+b.lx]=b;if(!grid[i])grid[i]=b;blds.push(b);flowDirty=true;orderDirty=true;P.kick=.6;return b};
const _lnDestroy=destroy;destroy=function(b,silent){if(!BELTY[b.t])return _lnDestroy(b,silent);if(b.dead)return;
 LG[b.ly*LW+b.lx]=null;const tx=b.lx>>1,ty=b.ly>>1,i=ty*W+tx;if(grid[i]===b)grid[i]=tileLanes(tx,ty)[0]||null;const k=blds.indexOf(b);if(k>=0)blds.splice(k,1);b.dead=true;flowDirty=true;orderDirty=true;if(sel===b)sel=null;
 if(!silent){burst(b.cx,b.cy,.5,8,'#ff9a3c',5);wrecks.set(laneKey(b.x,b.y),{of:b.t,x:b.x,y:b.y,d:b.d,fw:b.fw,fh:b.fh,t0:time})}}; // belt rubble only marks the spot: anything can be built over it
const _lnSalvage=salvage;salvage=function(x,y){if(wrecks.delete(laneKey(x,y)))return;_lnSalvage(Math.floor(x),Math.floor(y))};
// ---------- aiming: the ray reports the lane it is in, and belts are hit one lane at a time ----------
doAim=function(){const o=eye(),f=fwd();let cur=-1,prev=-1,lc=-1,lp=-1;
 for(let t=.2;t<60;t+=.05+t*.002){const x=o[0]+f[0]*t,y=o[1]+f[1]*t,z=o[2]+f[2]*t;if(y<-.05)break;const tx=Math.floor(x/S),ty=Math.floor(z/S);
  if(tx<0||ty<0||tx>=W||ty>=H)continue;const i=ty*W+tx,li=Math.floor(z)*LW+Math.floor(x);if(i!==cur){prev=cur;cur=i}if(li!==lc){lp=lc;lc=li}let b=grid[i];if(b&&BELTY[b.t])b=LG[li];
  if(b===hq&&!hqSolid(x,y,z))b=null;if(b&&b.up&&y<b.up&&tool==='gun'&&!legAt(b,x,z))b=null;const wk=!b&&(wrecks.get('L'+li)||wrecks.get(i)),h=b?(b===hq?99:BH[b.t]+(b.up||0)):(rock[i]||nodes.some(n=>Math.abs(n[0]-tx)<=1&&Math.abs(n[1]-ty)<=1&&ore[n[1]*W+n[0]]&&(tool==='gun'||!grid[n[1]*W+n[0]])))?terrH(x,z):wk?(BELTY[wk.of]?.2:.8):0;
  if(y<=h)return aim={hit:true,t,b,w:wk||null,rock:!b&&!!rock[i],cell:[tx,ty],prev:prev>=0?[prev%W,prev/W|0]:null,lane:[lc%LW/2,(lc/LW|0)/2],lprev:lp>=0?[lp%LW/2,(lp/LW|0)/2]:null,p:[x,y,z]}}return aim={hit:false}};
const _lnCur=curCell;curCell=function(){if(!BELTY[tool])return _lnCur();if(!aim.hit)return null;if(aim.b)return aim.b.t==='belt'?[aim.b.x,aim.b.y]:aim.lprev;return aim.rock?aim.lprev:aim.lane};
const _lnGround=groundCell;groundCell=function(){if(!laneTool())return _lnGround();const o=eye(),f=fwd();if(f[1]>-.02)return null;const t=-o[1]/f[1];return t>60?null:[Math.floor(o[0]+f[0]*t)/2,Math.floor(o[2]+f[2]*t)/2]};
// ---------- placing and sweeping, one lane at a time ----------
const _lnAct=act;act=function(x,y,first,dir){if(!laneTool())return _lnAct(x,y,first,dir);if(over||!started)return;dir=dir??buildDir();const ex=laneB(x,y);
 if(tool==='del'){if(first){const md=delMod(ex);if(md){modGrind(ex,md);return}}if(ex)remove(ex);else salvage(x,y);return}
 if(tool==='belt'&&ex&&ex.t==='junc')return ex;
 if(tool==='belt'&&ex&&ex.t==='belt'){if(!first&&G&&!G.mine.has(ex)){G.pend={b:ex,d:dir};return null}ex.d=dir;ex.straight=false;orderDirty=true;return ex}
 if(tool==='junc'&&ex&&ex.t==='belt')return toJunc(ex,first);const wk=wrecks.get(laneKey(x,y));if(wk&&wk.of===tool&&first)dir=wk.d;
 if(tool==='split'&&ex&&ex.t==='belt'){if(!affordP(DEF.split.cost)){if(first)toast('Need '+costStr(DEF.split.cost),1);return null}const it=ex.it,iv=ex.iv,d=ex.d;remove(ex);const b=place('split',x,y,d,!first);if(b){b.it=it;b.iv=iv;b.p=0}return b}
 return place(tool,x,y,dir,!first)};
const _lnDo=doPaint;doPaint=function(first){if(first||tool!=='del')return _lnDo(first);if(!G.last)return;const c=groundCell();if(!c||(G.g0&&c[0]===G.g0[0]&&c[1]===G.g0[1]))return;G.g0=null;const b=laneB(c[0],c[1]);if(b)remove(b);else salvage(c[0],c[1])};
const _lnPaint=paintTo;paintTo=function(c){if(!BELTY[tool])return _lnPaint(c);let[x,y]=G.last;while(x!==c[0]||y!==c[1]){const dx=Math.sign(c[0]-x),dy=Math.sign(c[1]-y),d=dx?(dx>0?0:2):(dy>0?1:3);if(dx)x+=dx/2;else y+=dy/2;
  if(tool==='belt'){const pb=laneB(x-DX[d]/2,y-DY[d]/2);if(pb&&pb.t==='belt'&&G.mine.has(pb)){pb.d=d;orderDirty=true}}
  if(G.pend){const q=G.pend;G.pend=null;if(q.d===d&&!q.b.dead&&q.b.d%2!==d%2)toJunc(q.b,false)}
  const b=act(x,y,false,tool==='belt'?d:undefined);if(b)G.mine.add(b)}G.last=c};
