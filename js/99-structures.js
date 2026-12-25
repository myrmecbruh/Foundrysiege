// ---------- structures the player builds: floors, walls, ramps, roofs, in storeys ----------
// [gospel]: "structure building like satisfactory", "Multi-storey factory" (user, Dec 25). Sizes, costs, controls and every rule here are [slop].
// A storey is STH metres. Storey l has its floor's top at STH*l; storey 0 is the ground. A floor covers 2 x 2 tiles, its slab and girder reach 1 m down, so 4 m are free below: a frame of two layers fits.
// Pieces are kept in STR.L, apart from the machines (blds): {t, x, y, l, d, hp}. x,y = tile of the corner. t: stfloor | stwall (d 0 = runs along x on the line z=y, 1 = along z on x=x) | stramp (climbs one storey towards d over 5 tiles) | stroof (climbs 2 m towards d).
// A machine on storey l > 0 has b.sto = l and b.up = STH*l, stands in STR.U and never in grid. Everything that adds b.up works as it does for frames on legs (b.hole marks those).
// Belts up there are elevated belts (97-elevated.js) whose height is the floor's.
// Hooks set from here: stMach, stUp, bOn (03), stLow (02), stPen, stTop (12), stAim (35), stBelt, stUnder, stBtw (97-elevated), stShot (68).
const STH=5,STMAX=8,STR={L:[],F:new Map(),E:new Map(),R:new Map(),C:new Map(),U:new Map(),z:0,pl:null};
const STT={stfloor:1,stwall:1,stwall2:1,stwall3:1,stramp:1,stroof:1},stT=t=>t[2]==='w'?'stwall':t,stK=(l,x,y)=>l+','+x+','+y;
Object.assign(DEF,{
 stfloor:{n:'Floor',cost:{fe:4},hp:600,d:'4 × 4 m. Machines and belts stand on it, and more fit below: 4 m are free under a floor. Hold and drag to lay more.'},
 stwall:{n:'Armoured wall',cost:{fe:3},hp:900,d:'4 m wide, 4 m high, on the nearest edge. Belts run through it. Stops drones and shots.'},
 stramp:{n:'Ramp',cost:{fe:6},hp:600,d:'Climbs one storey, 5 m, over 10 m, the way you look.'},
 stroof:{n:'Roof',cost:{fe:3},hp:600,d:'4 × 4 m, rests on the walls and climbs 2 m the way you look. Two of them meet in a ridge.'}});
for(const[k,n]of[['stwall2','Braced wall'],['stwall3','Round window wall']])DEF[k]={...DEF.stwall,n};
Object.assign(FP,{stwall2:[2,1],stwall3:[2,1],stfloor:[2,2],stwall:[2,1],stramp:[2,5],stroof:[2,2]});Object.assign(BH,{stwall2:4,stwall3:4,stfloor:.1,stwall:4,stramp:5,stroof:6});
// the tiles or edges a piece takes
function stTiles(p){const[w,h]=p.t==='stramp'?fpOf('stramp',p.d):[2,2],o=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++)o.push([p.x+i,p.y+j]);return o}
const stEdges=p=>[0,1].map(i=>p.d%2?p.l+',v,'+p.x+','+(p.y+i):p.l+',h,'+(p.x+i)+','+p.y);
const stMap=p=>({stfloor:STR.F,stramp:STR.R,stroof:STR.C})[p.t];
const stDirty=()=>{orderDirty=flowDirty=true;STR.v=(STR.v||0)+1;if(typeof floraAt!=='undefined')floraAt=[1e9,1e9]};
function stBox(p){Object.assign(p,p.t==='stwall'?p.d%2?{fw:0,fh:2}:{fw:2,fh:0}:{fw:stTiles(p).at(-1)[0]-p.x+1,fh:stTiles(p).at(-1)[1]-p.y+1});p.cx=p.x+p.fw/2;p.cy=p.y+p.fh/2;return p}
function stOn(p){stBox(p);p.mhp=DEF[p.t].hp;STR.L.push(p);
 if(p.t==='stwall')for(const k of stEdges(p))STR.E.set(k,p);else for(const[x,y]of stTiles(p))stMap(p).set(stK(p.l,x,y),p);stDirty()}
function stOff(p){const i=STR.L.indexOf(p);if(i<0)return;STR.L.splice(i,1);p.dead=true;if(p.t==='stwall')for(const k of stEdges(p))STR.E.delete(k);else for(const[x,y]of stTiles(p))stMap(p).delete(stK(p.l,x,y));stDirty()}
function stClear(){stDirty();STR.L=[];for(const k of['F','E','R','C','U'])STR[k].clear()}
const stFlo=(l,x,y)=>STR.F.get(stK(l,x,y)),stB=p=>p&&!p.ghost?p:null,stFlB=(l,x,y)=>stB(stFlo(l,x,y)); // stB: only what is built; ghosts (p.ghost, p.got) take their place but stop nothing
// height of a ramp's or roof's surface at a place in metres
function stSurf(p,x,z){const q=p.d===0?x/S-p.x:p.d===2?p.x+p.fw-x/S:p.d===1?z/S-p.y:p.y+p.fh-z/S,r=p.t==='stramp';return STH*p.l+(r?q/5*STH:4+q)}
// the lowest and highest point of a ramp over one tile
const stSpan=(p,x,y)=>{const a=stSurf(p,(x+.5)*S,(y+.5)*S);return[a-1,a+1]};
// ---------- machines on upper floors ----------
stMach=(x,y,h)=>{if(!STR.U.size)return null;const b=STR.U.get(stK(Math.floor(h/STH),x,y));return b&&h<b.up+BH[b.t]?b:null};
{const _o=bOn;bOn=b=>{if(!b.sto)return _o(b);for(let j=b.y;j<b.y+b.fh;j++)for(let i=b.x;i<b.x+b.fw;i++)STR.U.set(stK(b.sto,i,j),b)};
 const _d=destroy;destroy=function(b){if(b.sto)for(let j=b.y;j<b.y+b.fh;j++)for(let i=b.x;i<b.x+b.fw;i++){const k=stK(b.sto,i,j);if(STR.U.get(k)===b)STR.U.delete(k)}return _d.apply(this,arguments)}}
// the storey the thing in hand goes to: that of the floor or machine under the crosshair. null when it is not the player's own tool that asks
const stAt=t=>STR.pl!==null?STR.pl:t===tool&&started&&aim.hit?aim.fl||aim.b&&aim.b.sto||0:0;
stUp=b=>{const l=STR.pl;if(!l)return;b.sto=l;b.up=STH*l;delete b.hole};
{const _w=wreckAt;wreckAt=function(t){return stAt(t)?null:_w.apply(this,arguments)}}
const stFit=(lo,hi,a,b)=>lo<b&&a<hi;
function stMissing(t){const c=DEF[t].cost;return PRESET[t]||BIG[t]||cwGhost(t)||affordP(c)?null:'Need '+costStr(c)}
// may machine t stand at x,y on storey l > 0?
function stCan(t,x,y,d,l){const[fw,fh]=fpOf(t,d),h=BH[t],lo=STH*l;if(!FR[PRESET[t]?PRESET[t].fr:t])return 'Only frames stand on floors';
 for(let j=y;j<y+fh;j++)for(let i=x;i<x+fw;i++){{const f=stFlo(l,i,j);if(!f)return 'No floor here';if(f.ghost)return 'This floor is not finished yet'}if(STR.U.get(stK(l,i,j)))return 'Occupied';if(STR.R.get(stK(l,i,j)))return 'A ramp is in the way';if(stFlo(l+1,i,j)&&h>STH-1)return 'Too tall for this storey';
  const r=STR.C.get(stK(l,i,j));if(r&&Math.min(stSpan(r,i,j)[0],99)+.01<lo+h)return 'A roof is in the way';
  if(i>x&&STR.E.get(l+',v,'+i+','+j)||j>y&&STR.E.get(l+',h,'+i+','+j))return 'A wall is in the way';
  for(let q=0;q<4;q++)for(const b of evLst(i*2+(q&1),j*2+(q>>1)))if(stFit(evLow(b),evHigh(b)+1,lo,lo+h))return 'Belt in the way'}
 if(P.y<lo+h&&P.y+1.75>lo&&onPlayer(x,y,fw,fh))return "You're standing there";return null}
// what the structures say about a machine on the ground
function stGround(t,x,y,d){if(!STR.L.length||BELTY[t])return null;const[fw,fh]=fpOf(t,d);let up=0;const fr=FR[t]||PRESET[t];if(fr)for(let j=y;j<y+fh;j++)for(let i=x;i<x+fw;i++)if(ore.get(j*W+i))up=UPH;
 for(let j=y;j<y+fh;j++)for(let i=x;i<x+fw;i++){if(STR.R.get(stK(0,i,j)))return 'A ramp is in the way';for(let l=1;l<=2;l++){if(stFlo(l,i,j)&&BH[t]+up>STH*l-1)return 'Too tall to fit under the floor';const r=STR.C.get(stK(l-1,i,j));if(r&&stSpan(r,i,j)[0]+.01<BH[t]+up)return 'A roof is in the way'}
  if(i>x&&STR.E.get('0,v,'+i+','+j)||j>y&&STR.E.get('0,h,'+i+','+j))return 'A wall is in the way'}return null}
// ---------- where a piece may go ----------
const stLevel=(x,y)=>{const k=plK(x,y);return k===0||k===3};
function stErr(t,x,y,d,l){t=stT(t);const p={t,x,y,d,l};if(l<0||l>STMAX-(t==='stramp'?1:0))return 'Too high';const lo=STH*l;
 if(t==='stwall'){if(stEdges(p).some(k=>STR.E.has(k)))return 'A wall stands here';
  for(let i=0;i<2;i++){const a=d%2?[x-1,y+i]:[x+i,y-1],b=d%2?[x,y+i]:[x+i,y];if(!stLevel(...a)||!stLevel(...b))return 'Only over level ground';
   const on=([u,v])=>l?STR.U.get(stK(l,u,v)):grid.get(v*W+u),m=on(a);if(m&&(m.mods||m===hq)&&m===on(b))return 'Occupied';const r=STR.R.get(stK(l,...a));if(r&&r===STR.R.get(stK(l,...b)))return 'A ramp is in the way';
   if(!l&&(rock.get(a[1]*W+a[0])&&rock.get(b[1]*W+b[0])))return 'Rock in the way'}
  const X=x*S,Z=y*S;if(P.y<lo+4&&P.y+1.75>lo&&(d%2?Math.abs(P.x-X)<.5&&P.z>Z-.3&&P.z<Z+4.3:Math.abs(P.z-Z)<.5&&P.x>X-.3&&P.x<X+4.3))return "You're standing there";return stMissing(t)}
 for(const[i,j]of stTiles(p)){if(!stLevel(i,j))return 'Only over level ground';const e=trIn(()=>plErr('fr1',i,j));if(e)return e;const k=j*W+i,g=grid.get(k),top=g?g===hq?BH.hq:BH[g.t]+(g.up||0):0;
  const high=rock.get(k)||ore.get(k)||nodeB.has(k)?terrH((i+.5)*S,(j+.5)*S):0,lanes=f=>[0,1,2,3].some(q=>f(i*2+(q&1),j*2+(q>>1)));
  if(t==='stfloor'){if(stFlo(l,i,j))return 'A floor lies here';if(!l){if(rock.get(k))return 'Rock in the way';if(ore.get(k))return 'Ore node in the way';continue}
   if(g===hq&&lo<11)return 'Too close over the HQ';if(top>lo-1||high>lo-1)return 'Something below is too tall';const u=STR.U.get(stK(l-1,i,j))||STR.U.get(stK(l-2,i,j));if(u&&u.up+BH[u.t]>lo-1)return 'Something below is too tall';
   const r=STR.R.get(stK(l-1,i,j));if(r&&stSpan(r,i,j)[1]>lo-2.6)return 'A ramp comes up here';const c=STR.C.get(stK(l-1,i,j));if(c)return 'A roof is in the way';
   if(lanes((u,v)=>[LG.get(v*LW+u),...evLst(u,v)].some(b=>b&&stFit(evLow(b),evHigh(b)+1,lo-1,lo))))return 'Belt in the way';if(onPlayer(i,j,1,1)&&P.y<lo-.05&&P.y+1.75>lo-1)return "You're standing there"}
  if(t==='stramp'){if(STR.R.get(stK(l,i,j)))return 'A ramp stands here';const[a,b]=stSpan(p,i,j);if(stFlo(l+1,i,j)&&b>lo+STH-2.6)return 'A floor is in the way';if(STR.C.get(stK(l,i,j)))return 'A roof is in the way';if(l?STR.U.get(stK(l,i,j)):g&&!BELTY[g.t])return 'Occupied';if(!l&&(rock.get(k)||high>.3))return 'Something tall is in the way';
   if(lanes((u,v)=>[LG.get(v*LW+u),...evLst(u,v)].some(q=>q&&stFit(evLow(q),evHigh(q)+1,Math.max(lo,a-.5),b))))return 'Belt in the way';if(onPlayer(i,j,1,1)&&P.y<b&&P.y+1.75>a)return "You're standing there"}
  if(t==='stroof'){if(STR.C.get(stK(l,i,j)))return 'A roof lies here';if(stFlo(l+1,i,j))return 'A floor is in the way';if(STR.R.get(stK(l,i,j)))return 'A ramp comes up here';const u=l?STR.U.get(stK(l,i,j)):g,h=l?u?u.up+BH[u.t]:0:top;if(u&&h>stSpan(p,i,j)[0]+.01||high>lo+4)return 'Something below is too tall';if(l<STMAX&&STR.U.get(stK(l+1,i,j)))return 'Occupied';
   if(lanes((u,v)=>evLst(u,v).some(b=>stFit(evLow(b),evHigh(b)+1,lo+4,stSpan(p,i,j)[1]))))return 'Belt in the way'}}
 return stMissing(t)}
{const _c=canPlace;canPlace=function(t,x,y,d){if(STT[t])return stErr(t,x,y,d,STR.pl!==null?STR.pl:STR.sl||0);if(!BELTY[t]){const l=stAt(t);if(l){const e=stCan(t,x,y,d,l);if(e)return e;if(PRESET[t]&&PRESET[t].bp&&PRESET[t].m.some(m=>m[0]==='drill'))return 'A drill needs an ore node';return null}const e=stGround(t,x,y,d);if(e)return e}
  else{const l=aim.hit&&t===tool&&aim.fl;if(l&&t!=='belt'&&t!=='pipe')return evErr(Math.round(x*2),Math.round(y*2),STH*l,0);if(t!=='pipe'&&!EVP){const e=stBelt(Math.round(x*2),Math.round(y*2),0,1);if(e)return e}}
  return _c.apply(this,arguments)};
 const _e=laneErr;laneErr=function(t,x,y){return stBelt(Math.round(x*2),Math.round(y*2),0,1)||_e.apply(this,arguments)};
 const _p=place;place=function(t,x,y,d,quiet){if(STT[t])return stPlace(t,x,y,d,STR.pl!==null?STR.pl:STR.sl||0,quiet);if(BELTY[t]&&t!=='pipe'&&!EVP&&t===tool&&aim.hit&&aim.fl&&acting&&t!=='belt'){EVP=[STH*aim.fl,0];try{return _p.apply(this,arguments)}finally{EVP=null}}
  if(BELTY[t])return _p.apply(this,arguments);const was=STR.pl;STR.pl=stAt(t);try{return _p.apply(this,arguments)}finally{STR.pl=was}}}
function stPlace(t,x,y,d,l,quiet){const e=stErr(t,x,y,d,l);if(e){if(!quiet)toast(e,1);return null}const gh=cwGhost(t);if(!gh)payParts(DEF[t].cost,true);const p={t:stT(t),x,y,l,d,hp:DEF[t].hp};if(gh){p.ghost=1;p.wp=0;p.cost={...DEF[t].cost}}if(t==='stwall2')p.v=1;if(t==='stwall3')p.v=2;stOn(p);P.kick=.6;if(!gh)burst(p.cx,p.cy,STH*l+.5,6,'built',2);return p}
// ---------- taking apart, damage ----------
// why a floor can't go: something stands on it
function stBusy(p){if(p.t!=='stfloor'||!p.l)return null;for(const[x,y]of stTiles(p)){if(STR.U.get(stK(p.l,x,y)))return 'Machines stand on this floor: take them away first';for(let q=0;q<4;q++)if(evLst(x*2+(q&1),y*2+(q>>1)).some(b=>evLow(b)===STH*p.l))return 'Belts lie on this floor: take them away first'}return null}
function stRemove(p){const e=stBusy(p);if(e){toast(e,1);return false}const c=p.ghost?p.got||{}:DEF[p.t].cost;for(const k in c)partsBack(k,c[k],p);stOff(p);burst(p.cx,p.cy,STH*p.l+.5,8,'scrap',3);return true}
{const _d=damage;damage=function(b,d){if(!STT[b.t])return _d.apply(this,arguments);if(b.dead||!(d>0))return;b.hp-=d;b.hit=.15;if(b.hp<=0){stOff(b);burst(b.cx,b.cy,STH*b.l+1,12,'blast',5)}};
 const _u=doPaint;doPaint=function(first){if(first&&tool==='del'&&aim.hit&&aim.st&&!aim.b){G.z=.5;G.st=1;stRemove(aim.st);return}if(G&&G.st)return;
  if(!STT[tool])return _u(first);const s=spec();if(!s)return;const k=[s.x,s.y,s.d,STR.sl].join();if(!first&&(G.sk===k||tool==='stramp'||G.sl!==undefined&&G.sl!==STR.sl))return;G.sk=k;if(first)G.sl=STR.sl;place(tool,s.x,s.y,s.d,!first)}}
// drones on the ground meet walls and ramps of the lowest storey: the tile on the wall's far side counts as taken
stLow=i=>{if(!STR.L.length)return null;const x=tX(i),y=tY(i);return stB(STR.E.get('0,h,'+x+','+y))||stB(STR.E.get('0,v,'+x+','+y))||stB(STR.R.get(stK(0,x,y)))||null};
// ---------- belts ----------
stBelt=(x,y,lo,hi)=>{if(!STR.L.length)return null;const i=x>>1,j=y>>1;for(let l=1;l<=STMAX&&STH*l-1<hi;l++)if(lo<STH*l&&stFlo(l,i,j))return 'A floor is in the way';
 for(let l=Math.max(0,Math.floor(lo/STH)-1);l<=hi/STH;l++){const r=STR.R.get(stK(l,i,j));if(r){const[a,b]=stSpan(r,i,j);if(stFit(lo,hi,Math.max(STH*l,a-.5),b))return 'A ramp is in the way'}const c=STR.C.get(stK(l,i,j));if(c){const[a,b]=stSpan(c,i,j);if(stFit(lo,hi,a,b))return 'A roof is in the way'}const u=STR.U.get(stK(l,i,j));if(u&&stFit(lo,hi,u.up,u.up+BH[u.t]))return 'Occupied'}return null};
stUnder=(x,y,h)=>{for(let l=Math.floor(h/STH);l>0;l--)if(stFlo(l,x>>1,y>>1))return STH*l;return 0};
stBtw=(x,y,a,b)=>{if(!STR.F.size)return false;if(a>b)[a,b]=[b,a];for(let l=1;l<=STMAX;l++)if(STH*l>a&&STH*l<=b&&stFlo(l,x>>1,y>>1))return true;return false};
// the first belt on a floor
{const _b=evBegin;evBegin=function(){const l=aim.hit&&!aim.b&&aim.fl;if(!l)return _b.apply(this,arguments);const c=aim.lane,h=STH*l,e=evErr(Math.round(c[0]*2),Math.round(c[1]*2),h,0);G.st=0;if(e){toast(e,1);G.o=null;return true}if(!affordP(laneCost('belt'))){toast('Need '+costStr(DEF.belt.cost),1);return true}
  const b=evPlace(Math.round(c[0]*2),Math.round(c[1]*2),buildDir(),h,0);if(!b)return true;G.last=[b.x,b.y];G.o=G.end=[b.lx,b.ly];G.d0=b.d;G.n=0;G.z=G.tz=G.f0=h;G.mine.add(b);G.g0=groundCell();G.t0=performance.now();return true};
 const _p=evPrev;evPrev=function(sp){const l=!(G&&G.n)&&aim.hit&&!aim.b&&aim.fl;return l&&sp?{lv:STH*l,sl:0,d:sp.d,err:evErr(Math.round(sp.x*2),Math.round(sp.y*2),STH*l,0)}:_p(sp)}}
// ---------- walking ----------
stTop=(x,z,max)=>{if(!STR.L.length)return 0;const i=Math.floor(x/S),j=Math.floor(z/S);let h=0;const t=v=>{if(v<=max&&v>h)h=v};if(stFlB(0,i,j))t(.05);for(let l=0;l<=STMAX&&STH*l<=max;l++){if(l&&stFlB(l,i,j))t(STH*l);const r=stB(STR.R.get(stK(l,i,j))),c=stB(STR.C.get(stK(l,i,j))),u=l&&STR.U.get(stK(l,i,j));if(r)t(stSurf(r,x,z));if(c)t(stSurf(c,x,z)+.1);if(u)t(u.up+BH[u.t])}
 const g=grid.get(j*W+i);if(g&&g!==hq&&!BELTY[g.t])t(BH[g.t]+(g.up||0));return h};
stPen=(x,z)=>{if(!STR.L.length)return -9;let d=-9;const r=.35,y0=P.y,y1=P.y+1.75,x0=Math.floor((x-r)/S),x1=Math.floor((x+r)/S),z0=Math.floor((z-r)/S),z1=Math.floor((z+r)/S);
 for(let l=Math.max(0,Math.floor(y0/STH)-1);l<=y1/STH+1;l++){const lo=STH*l;for(let j=z0;j<=z1+1;j++)for(let i=x0;i<=x1+1;i++){
   if(y0<lo+4&&y1>lo){if(stB(STR.E.get(l+',h,'+i+','+j)))d=Math.max(d,boxPen(x,z,i*S,i*S+S,j*S-.15,j*S+.15,r));if(stB(STR.E.get(l+',v,'+i+','+j)))d=Math.max(d,boxPen(x,z,i*S-.15,i*S+.15,j*S,j*S+S,r))}
   if(i>x1||j>z1)continue;const box=()=>boxPen(x,z,i*S,i*S+S,j*S,j*S+S,r),u=l&&STR.U.get(stK(l,i,j));if(u&&y0<u.up+BH[u.t]-.05&&y1>u.up)d=Math.max(d,boxPen(x,z,u.x*S+.1,(u.x+u.fw)*S-.1,u.y*S+.1,(u.y+u.fh)*S-.1,r));
   if(l&&stFlB(l,i,j)&&y0+.7<lo&&y1>lo-.5)d=Math.max(d,box());
   for(const q of[STR.R.get(stK(l,i,j)),STR.C.get(stK(l,i,j))])if(stB(q)){const h=stSurf(q,Math.max(i*S,Math.min(i*S+S,x)),Math.max(j*S,Math.min(j*S+S,z)));if(y0+.7<h&&y1>h-.4)d=Math.max(d,box())}}}return d};
// you can't jump through a floor, and walking down a ramp keeps your feet on it
{const _m=movePlayer;movePlayer=function(dt){const y=P.y,g=P.ground,x=P.x,z=P.z;_m(dt);if(!STR.L.length||P.dead>0)return;const i=Math.floor(P.x/S),j=Math.floor(P.z/S);
  if(P.vy>0)for(let l=1;l<=STMAX;l++)if(stFlB(l,i,j)&&y+1.75<=STH*l-.5+.01&&P.y+1.75>STH*l-.5){P.y=STH*l-2.25;P.vy=0}
  if(g&&!P.ground&&P.vy<=0&&y>.1){const h=stTop(P.x,P.z,P.y+.1);if(h>0&&P.y-h<.6){P.y=h;P.vy=0;P.ground=true}}}}
// ---------- aiming ----------
function stHit(x,y,z){const i=Math.floor(x/S),j=Math.floor(z/S);
 for(let l=Math.max(0,Math.floor(y/STH)-1),e=Math.floor(y/STH)+1;l<=e;l++){const lo=STH*l;if(l){if(y<=lo&&y>lo-.5){const p=stFlo(l,i,j);if(p)return{p,fl:y>lo-.3?l:0}}const u=STR.U.get(stK(l,i,j));if(u&&y>=u.up&&y<=u.up+BH[u.t])return{b:u,fl:l}}else if(y<=.06&&tool==='del'){const p=stFlo(0,i,j);if(p&&!grid.get(j*W+i))return{p,fl:0}}
  if(y>lo&&y<lo+4){const u=Math.round(x/S),v=Math.round(z/S);if(Math.abs(x-u*S)<.15){const p=STR.E.get(l+',v,'+u+','+j);if(p)return{p,fl:0}}if(Math.abs(z-v*S)<.15){const p=STR.E.get(l+',h,'+i+','+v);if(p)return{p,fl:0}}}
  for(const p of[STR.R.get(stK(l,i,j)),STR.C.get(stK(l,i,j))])if(p){const h=stSurf(p,x,z);if(y<=h&&y>h-.4)return{p,fl:0}}}return null}
stAim=(x,y,z)=>STR.L.length?stHit(x,y,z):null;
stShot=(x,y,z,own)=>{if(!STR.L.length)return false;const h=stHit(x,y,z);if(!h)return false;if(!h.b)return!h.p.ghost;if(h.b===own||h.b.ghost)return false;const b=h.b,m=fOcc(b).get([Math.floor(x-b.x*S),Math.floor(z-b.y*S),Math.floor(y-b.up)].join());return!!m&&!m.ghost};
// a module behind a floor or wall is out of reach
{const _f=frameRay;frameRay=function(){const r=_f.apply(this,arguments);return r&&aim.hit&&aim.st&&!aim.b&&aim.t<r.t-.2?null:r}}
// ---------- the piece in hand ----------
const stMe=()=>Math.max(0,Math.floor((P.y+.6)/STH));
// where the ray meets a level plane, in metres; null if it doesn't within reach
function stPlane(h){const o=eye(),f=fwd(),t=(h+gY(P.x,P.z)-o[1])/(f[1]||1e-9);return t>0&&t<28?[o[0]+f[0]*t,o[2]+f[2]*t]:null}
// pieces line up with the floors round them
function stSnap(v,l,x,y){let b=null,bd=5;for(const p of STR.L)if(p.t==='stfloor'&&Math.abs(p.l-l)<2){const q=Math.max(Math.abs(p.x+1-x),Math.abs(p.y+1-y))+Math.abs(p.l-l)*.5;if(q<bd){bd=q;b=p}}return b?[mod(b.x,2),mod(b.y,2)]:[mod(Math.floor(x),2),mod(Math.floor(y),2)]}
function stSpec(){let l=stMe()+STR.z,c=null;const d=buildDir(),a=aim.hit?aim:null;
 if(!STR.z&&a&&a.st&&!a.fl){const p=a.st;if(p.t==='stwall'){l=p.l+(tool==='stroof'?0:1);if(stT(tool)!=='stwall'){const f=fwd();c=[a.p[0]+(p.d%2?Math.sign(f[0])*.6:0),a.p[2]+(p.d%2?0:Math.sign(f[2])*.6)]}else return{x:p.x,y:p.y,d:p.d,l}}else if(p.t==='stramp'&&tool==='stfloor'){l=p.l+1;const e=p.d%2?p.y:p.x;return p.d===0?{x:p.x+5,y:p.y,d,l}:p.d===2?{x:p.x-2,y:p.y,d,l}:p.d===1?{x:p.x,y:p.y+5,d,l}:{x:p.x,y:p.y-2,d,l}}}
 else if(!STR.z&&a&&a.fl){l=a.fl;c=[a.p[0],a.p[2]]}
 if(!c)c=stPlane(STH*l+(tool==='stroof'?4:0))||(a?[a.p[0],a.p[2]]:null);if(!c||Math.hypot(c[0]-P.x,c[1]-P.z)>30)return null;
 const x=c[0]/S,y=c[1]/S,s=stSnap(0,l,x,y),X=Math.floor((x-s[0])/2)*2+s[0],Y=Math.floor((y-s[1])/2)*2+s[1];
 if(stT(tool)==='stwall'){const u=x-X,v=y-Y,m=Math.min(u,2-u,v,2-v);return m===u?{x:X,y:Y,d:1,l}:m===2-u?{x:X+2,y:Y,d:1,l}:m===v?{x:X,y:Y,d:0,l}:{x:X,y:Y+2,d:0,l}}
 if(tool==='stramp')return d===0?{x:X+1,y:Y,d,l}:d===2?{x:X-4,y:Y,d,l}:d===1?{x:X,y:Y+1,d,l}:{x:X,y:Y-4,d,l};return{x:X,y:Y,d,l}}
{const _s=spec;spec=function(){if(!STT[tool])return _s.apply(this,arguments);const s=stSpec();STR.sl=s?s.l:0;return s}}
// ---------- controls ----------
const stHint=()=>{if(STT[tool])$('hint').innerHTML=`${DEF[tool].n} · ${costStr(DEF[tool].cost)} · storey: <b>${STR.z?'one up':'yours'}</b>, ${isTouch()?'aim at a wall or a ramp to go one up':KL('e')+' changes it'}. ${DEF[tool].d}`};
{const _s=setTool;setTool=function(t){if(!STT[t])STR.z=0;_s(t);stHint()};
 addEventListener('keydown',e=>{if(!started||!STT[tool]||e.target&&e.target.tagName==='INPUT'||e.key.toLowerCase()!=='e'||bm.open)return;e.stopImmediatePropagation();e.preventDefault();STR.z=STR.z?0:1;stHint()},true)}
// ---------- new games and saves ----------
{const _n=newGame;newGame=function(){stClear();return _n.apply(this,arguments)};const _a=svApply;svApply=function(s){stClear();return _a.apply(this,arguments)};
 SV_W.st=[()=>STR.L.map(p=>[p.t,p.x,p.y,p.l,p.d,Math.round(p.hp),p.v||0,...(p.ghost?[p.got||{}]:[])]),v=>{for(const[t,x,y,l,d,hp,w,g]of v||[])if(STT[t])stOn({t,x,y,l,d,hp,v:w||0,...(g?{ghost:1,wp:0,got:g,cost:{...DEF[t].cost}}:{})})}]}
// ---------- toolbar: one button for all pieces, pressing it again takes the next one ----------
const STL=['stfloor','stwall','stwall2','stwall3','stramp','stroof'];let stTool='stfloor';
const stBtn=mkTool('Structure',()=>{if(tool===stTool)stTool=STL[(STL.indexOf(stTool)+1)%STL.length];setTool(stTool)}),stImg=new Image();
const stIcon=()=>{tbPic(stBtn,stImg,STL.indexOf(stTool),6);stBtn.querySelector('.k').innerHTML=costStr(DEF[stTool].cost);stBtn.children[1].textContent=['Floor','Wall','Wall','Wall','Ramp','Roof'][STL.indexOf(stTool)]};
{bar.insertBefore(stBtn,tbs.wall);const h=document.createElement('div');h.className='hk';h.innerHTML=KH('0');stBtn.appendChild(h);HOTBAR[9]=()=>stBtn.click();stImg.onload=stIcon;stImg.src='tx/structure_icons.webp';stIcon();
 const _s=setTool;setTool=function(t){if(STT[t])stTool=t;_s(t);stBtn.classList.toggle('on',!!STT[t]);stIcon()}}
// ---------- looks (user's picks, Dec 25: floor B, ramp B, roof C, all three walls) ----------
// Models: 99-structures-str?-data.js and tx/str?_*, made by models/structures, stored at a third of their size. Keys ending in f are the simple shapes seen from STNEAR metres on.
const STA={},STB={},STNEAR=38,STFAR=190;
// matrix of a model whose x runs along (u,v) from the corner x,z (metres) at height y
const stAt3=(u,v,x,y,z)=>[3*u,0,3*v,-3*v,0,3*u,0,3,0,x,y,z];
// climbing pieces: the model climbs along its y
function stUpA(p,len,y){const u=DX[p.d],v=DY[p.d];return stAt3(v,-u,p.cx*S-u*len/2-v*2,y,p.cy*S-v*len/2+u*2)}
// posts under a raised floor's outer corners, where the tile below is free and no wall holds the corner: [height of the foot, 1 = a post, 0 = the metre between two posts]
const stFree=(l,x,y)=>{if(STR.R.get(stK(l,x,y))||STR.U.get(stK(l,x,y)))return false;if(!l){const i=y*W+x;if(grid.get(i)||rock.get(i)||ore.get(i))return false}for(let q=0;q<4;q++){const u=x*2+(q&1),v=y*2+(q>>1);if(!l&&LG.get(v*LW+u)||evLst(u,v).some(b=>stFit(evLow(b),evHigh(b),STH*l,STH*l+STH)))return false}return true};
function stPosts(p){const t=performance.now();if(p._ps&&p._pv===STR.v&&t<p._pt)return p._ps;const L=[];
 for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]]){const x=p.x+i,y=p.y+j,X=x+i,Y=y+j,near4=[[-1,-1],[0,-1],[-1,0],[0,0]].map(([a,b])=>[X+a,Y+b]);if(near4.every(q=>stFlo(p.l,q[0],q[1])))continue;
  const own=near4.find(q=>stFlo(p.l,q[0],q[1])&&stFree(p.l-1,q[0],q[1]));if(!own||own[0]!==x||own[1]!==y)continue;const w=(p.l-1)+',';if(STR.E.has(w+'h,'+(X-1)+','+Y)||STR.E.has(w+'h,'+X+','+Y)||STR.E.has(w+'v,'+X+','+(Y-1))||STR.E.has(w+'v,'+X+','+Y))continue;const px=X*S+(i?-.6:.6),pz=Y*S+(j?-.6:.6);
  for(let l=p.l-1;;l--){L.push(['post',px,STH*l,pz]);if(!l||stFlo(l,x,y)||!stFree(l-1,x,y))break;L.push(['postx',px,STH*l-1,pz])}}
 p._pv=STR.v;p._pt=t+400+hash(p.x*7+p.y)*200;return p._ps=L}
function stPut(p,ghost){const set=p.t==='stwall'?'strb':'stra';if(!txOK(set))return;const d=Math.hypot(p.cx*S-P.x,p.cy*S-P.z),f=ghost||d<STNEAR?'':'f',hit=p.hit>0?.55:0,y=STH*p.l,x=p.x*S,z=p.y*S,q=(K,k,A)=>txPut(K[k],A,1,0,hit,0);if(d>STFAR)return;
 if(p.t==='stwall')return q(STB,'wall'+'abc'[p.v||0]+f,p.d%2?stAt3(0,1,x,y,z):stAt3(1,0,x,y,z));
 if(p.t==='stramp')return q(STA,'ramp'+f,stUpA(p,10,y));if(p.t==='stroof')return q(STA,'roof'+f,stUpA(p,4,y+4));
 q(STA,'deck'+f,stAt3(1,0,x,y||.05,z));if(!p.l)return;
 // edge girders: one between two floors, not two
 const by=(a,b)=>stFlo(p.l,p.x+a,p.y+b),g=(u,v,a,b)=>q(STA,'girder'+f,stAt3(u,v,a,y,b));g(0,1,x+4,z);g(-1,0,x+4,z+4);if(ghost||!(by(0,-1)&&by(1,-1)))g(1,0,x,z);if(ghost||!(by(-1,0)&&by(-1,1)))g(0,-1,x,z+4);
 if(!ghost)for(const[k,a,b,c]of stPosts(p))q(STA,k,stAt3(1,0,a,b,c))}
{const _d=drawCables;drawCables=function(){_d();for(const p of STR.L){if(p.hit>0)p.hit-=1/60;const m=tool==='del'&&aim.hit&&aim.st===p&&!aim.b&&started;TXG=m?txTint([1,.3,.25],.5):p.ghost?txTint([.45,.85,1],.42):0;try{stPut(p)}finally{TXG=0}}}
 // the piece in hand; frames in hand stand on the floor under the crosshair
 const _b=bld3;bld3=function(b,T){if(!STT[b.t])return _b(b,T);TXG=GH?txTint(GH,GH[3]+.2):0;try{stPut(stBox({t:stT(b.t),x:b.x,y:b.y,d:b.d,l:STR.sl,v:b.t==='stwall2'?1:b.t==='stwall3'?2:0}),1)}finally{TXG=0}};
 const _f=prevFrame;prevFrame=function(){const b=_f.apply(this,arguments),l=stAt(tool);if((b.sto||0)!==l){if(l){b.sto=l;b.up=STH*l;b._h=b.hole;delete b.hole}else{delete b.sto;delete b.up;if(b._h)b.hole=b._h}}return b};
 const _m=mk;mk=function(t){const b=_m.apply(this,arguments);if(GH&&FR[t]&&!PRESET[t]&&t===tool&&stAt(t))STR.pl=stAt(t),stUp(b),STR.pl=null;return b}}
try{if(gl&&TXR.P){setInit('stra',STAM,STAB64,STA,'structures');setInit('strb',STBM,STBB64,STB,'structure walls')}}catch(e){console.error('structure models off:',e)}
