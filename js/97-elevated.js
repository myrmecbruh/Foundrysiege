// ---------- elevated belts (v2.22) [gospel: they replace the vertical belts of raised ports; heights, slopes, looks and controls are Claude's] ----------
// Heights, lane lists and hand-over: 03-buildings.js. A ramp is one lane long and one metre high, so a port 3 m up needs 3 m of straight belt.
// Nobody has to build ramps by hand: a line laid on the ground from or to a raised port is lifted by evConnect(), which bends the straight belts nearest the port.
// For belts that stay up: E, or the Height button beside the Conveyor, sets a height (EVB.z); the line climbs to it and runs level, over belts, walls and low machines.
// Supports are drawn only: they stand where the ground below is free and never block building (nothing "needs support").
// Models: 97-elevated-data.js, tx/elev_*, made by models/elevated.
let stBtw=(x,y,a,b)=>false; // does a floor lie between the heights a and b in this lane
let stBelt=(x,y,lo,hi)=>null,stUnder=(x,y,h)=>0; // floors and ramps in a belt's way; the height of the floor below a belt (99-structures.js)
const EVK={},EVMAX=6,EVTOP=46,EVB={z:-1,far:[]}; // z: -1 = by itself (ground, or level with the belt you go on from), 0 = down to the ground, 1 to 6 metres
const evUp=b=>!!b&&b.t==='belt'&&!!(b.lv||b.sl),evAlong=(b,x,z)=>(x-b.lx-.5)*DX[b.d]+(z-b.ly-.5)*DY[b.d]+.5,evTopAt=(b,x,z)=>evIn(b)+(b.sl||0)*Math.max(0,Math.min(1,evAlong(b,x,z)));
// belts off the ground in a lane, ramps that touch the ground included
const evAny=(x,y)=>{const g=LG.get(y*LW+x);return evUp(g)?[g,...evLst(x,y)]:evLst(x,y)};
const evY=b=>{ITS=b.sl||0;return .25+evIn(b)+(b.sl||0)*b.p};
// ---------- what fits where ----------
// a level belt fills the metre above its floor, a ramp two. skip = belts that are about to move
function evErr(x,y,lv,sl,skip){const lo=Math.min(lv,lv+sl),hi=Math.max(lv,lv+sl)+1,tx=x>>1,ty=y>>1,i=ty*W+tx;if(lo<0||hi>EVTOP+1)return 'Too high';{const e=stBelt(x,y,lo,hi);if(e)return e}
 for(const b of[LG.get(y*LW+x),...evLst(x,y)])if(b&&!(skip&&skip.has(b))&&evLow(b)<hi&&evHigh(b)+1>lo)return b.mods?'Occupied':b.t==='pipe'?'Pipe in the way':'Another belt in the way';
 const g=grid.get(i);if(g&&!BELTY[g.t]&&(g===hq?BH.hq:BH[g.t]+(g.up||0)+(g.t==='wall'?0:1))>lo)return 'Occupied';
 const st=plErr('belt',tx,ty);if(st)return st;const own=LG.get(y*LW+x);if(own&&own.mods&&BH[own.t]>lo)return 'Occupied';if(!(skip&&own&&skip.has(own))&&(rock.get(i)||ore.get(i)||RG.on&&!inHome(tx,ty))&&terrH(x+.5,y+.5)>Math.max(.3,lo-.2))return 'Something tall is in the way';if(!lo&&(rock.get(i)||ore.get(i)))return 'Rock in the way';
 for(const n of nests)if(n.x>=tx-2&&n.x<tx+3&&n.y>=ty-2&&n.y<ty+3)return 'Too close to a fabricator';return null}
function evBend(b,lv,sl){laneOff(b);b.lv=lv;b.sl=sl;laneOn(b);b._m=0;orderDirty=true;flowDirty=true}
// nothing may be built up into a belt overhead
{const _c=canPlace;canPlace=function(t,x,y,d){const e=_c(t,x,y,d);if(BELTY[t]||!EVL.size||e&&!String(e).startsWith('Need '))return e;const[fw,fh]=fpOf(t,d);let lo=99,up=0;for(let j=y;j<y+fh;j++)for(let i=x;i<x+fw;i++){if((FR[t]||PRESET[t])&&ore.get(j*W+i))up=UPH;for(let k=0;k<4;k++)for(const b of evLst(i*2+(k&1),j*2+(k>>1)))lo=Math.min(lo,evLow(b))}
  return BH[t]+up>lo?'Elevated belt in the way':e};
 const _n=addNest;addNest=function(s){_n(s);const n=nests[nests.length-1];for(let y=n.y*2-4;y<n.y*2+6;y++)for(let x=n.x*2-4;x<n.x*2+6;x++)for(const b of evLst(x,y).slice())destroy(b,true)}}
// ---------- ramps to raised ports ----------
const evFeed=b=>[1,2,3].map(k=>laneNb(b,(b.d+k)%4)).filter(n=>feeds(n,b));
// the line b belongs to: belts in a row, each fed by the one before and by nothing else
function evPath(b){const seen=new Set([b]);let a=b;for(let n=0;n<400;n++){const F=evFeed(a);if(F.length!==1||F[0].t!=='belt'||seen.has(F[0]))break;a=F[0];seen.add(a)}
 const L=[a],in_=new Set(L);for(let n=0;n<800;n++){const c=laneNb(a,a.d);if(!c||c.t!=='belt'||in_.has(c)||!feeds(a,c)||evFeed(c).length!==1)break;L.push(a=c);in_.add(c)}return L}
// every live port by the lane in front of it: lane number -> [[machine, port, height]]
function evPorts(){const I=new Map(),O=new Map();for(const b of blds)if(b.mods&&!b.ghost&&!b.dead)for(const m of b.mods){if(m.ghost||m.lift===1||m.k!=='in'&&m.k!=='out'||!(m.face>=0&&m.face<4))continue;const l=portLane(b,m),k=l[1]*LW+l[0],M=m.k==='in'?I:O;if(!M.has(k))M.set(k,[]);M.get(k).push([b,m,portH(b,m)])}return{I,O}}
const evNearH=(L,h)=>L.reduce((a,q)=>a===null||Math.abs(q[2]-h)<Math.abs(a-h)?q[2]:a,null);
// bend a line so that its ends meet the ports they face; low = let it down to the ground in between instead of keeping the heights it has. 0 = nothing to do, 1 = done, else what is wrong: ['far', metres needed, height] or ['bad', reason]
function evFit(L,Q,low){const a=L[0],z=L[L.length-1],F=evFeed(a),n=L.length;let h0=evIn(a),h1=evOut(z),free0=true;
 if(!F.length){const c=(Q.O.get(a.ly*LW+a.lx)||[]).filter(q=>a.d!==(q[1].face+2)%4&&!stBtw(a.lx,a.ly,h0,q[2])),v=evNearH(c,h0);if(v!==null){h0=v;const p=c.find(q=>q[2]===v);free0=p[1].face===a.d}}else free0=F.length===1&&(a.lx-DX[a.d]===F[0].lx&&a.ly-DY[a.d]===F[0].ly||!!F[0].mods&&F[0].mods.some(m=>m.k==='out'&&m.face===a.d&&portLane(F[0],m).join()===a.lx+','+a.ly));
 const v=evNearH((Q.I.get(z.ly*LW+z.lx)||[]).filter(q=>(q[1].face+2)%4===z.d&&!stBtw(z.lx,z.ly,h1,q[2])),h1);if(v!==null)h1=v;else if(h1&&grid.get(((z.ly+DY[z.d])>>1)*W+((z.lx+DX[z.d])>>1))===hq&&hqPort(z.lx,z.ly)>=0)h1=0;
 if(!low&&h0===evIn(a)&&h1===evOut(z))return 0;
 const ok=L.map((b,i)=>i?L[i-1].d===b.d:free0),s=[0];for(let i=0;i<n;i++)s.push(s[i]+(ok[i]?1:0));const S_=s[n];if(Math.abs(h0-h1)>S_)return['far',Math.abs(h0-h1),Math.max(h0,h1)];
 const cl=(v,c,r)=>Math.max(c-r,Math.min(c+r,v)),H=s.map((q,i)=>cl(cl(low?0:i?evOut(L[i-1]):evIn(a),h0,q),h1,S_-q)),ch=[];
 for(let i=0;i<n;i++){const d=H[i+1]-H[i];if(d&&!ok[i]||Math.abs(d)>1)return['far',Math.abs(h0-h1)+1,Math.max(h0,h1)];if(H[i]!==evIn(L[i])||d!==(L[i].sl||0))ch.push([L[i],H[i],d])}
 const skip=new Set(ch.map(c=>c[0]));for(const[b,lv,sl]of ch){const e=evErr(b.lx,b.ly,lv,sl,skip);if(e)return['bad',e]}
 for(const c of ch)laneOff(c[0]);for(const[b,lv,sl]of ch){b.lv=lv;b.sl=sl;laneOn(b)}orderDirty=flowDirty=true;return 1}
// look at every port: a line whose near end doesn't meet it gets its ramp. EVB.far = lines that are too short: [line, metres, height, reason]
function evConnect(){const Q=evPorts(),seen=new Set();EVB.far=[];
 const go=b=>{if(seen.has(b))return;const L=evPath(b),r=evFit(L,Q);for(const c of L)seen.add(c);if(Array.isArray(r))EVB.far.push([L,r])};
 for(const[k,q]of Q.O){const L=[LG.get(k),...(EVL.get(k)||[])].filter(b=>b&&b.t==='belt');for(const b of L)if(q.some(p=>!stBtw(b.lx,b.ly,evIn(b),p[2]))&&!q.some(p=>p[2]===evIn(b))&&!evFeed(b).length&&!q.some(p=>L.some(c=>c!==b&&evIn(c)===p[2])))go(b)}
 for(const[k,q]of Q.I)for(const b of[LG.get(k),...(EVL.get(k)||[])])if(b&&b.t==='belt'&&q.some(p=>(p[1].face+2)%4===b.d&&!stBtw(b.lx,b.ly,evOut(b),p[2]))&&!q.some(p=>p[2]===evOut(b)))go(b);
 if(EVL.size&&hq)for(const[x,y,d]of hqLanes())for(const b of evLst(x,y))if(b.d===d&&evOut(b))go(b);evLifts(Q)}
// ---------- lifts of older saves ----------
// each becomes a ramp as soon as there is room for one; what was riding on it goes back into the machine. A lift whose belt is gone goes too
// (m.lift 1). A lift the player built (m.lift 2, 97-liftpart.js) is left alone
const evOff=(b,m)=>{m.lift=0;if(m.lf){for(const q of m.lf.q)b.st[q.k]=(b.st[q.k]||0)+1;m.lf=null}orderDirty=true};
function evLifts(){for(const b of blds)if(b.mods&&!b.ghost)for(const m of b.mods){if(m.lift!==1)continue;const l=portLane(b,m),g=laneAt(l[0],l[1]);let done=!g||!BELTY[g.t];
  if(!done&&g.t==='belt'){m.lift=0;const h=portH(b,m),r=evFit(evPath(g),evPorts());done=(m.k==='out'?laneIn:laneOut)(l[0],l[1],h)===g&&h>0&&r===1;if(!done)m.lift=1}
  if(done)evOff(b,m)}}
function evAdopt(){for(const b of blds)if(b.mods&&!b.ghost)for(const m of b.mods)if((m.k==='in'||m.k==='out')&&!m.ghost&&m.lift!==2&&m.face>=0&&m.face<4&&lfUp(b,m)){const l=portLane(b,m),g=laneAt(l[0],l[1]);if(g&&BELTY[g.t]&&!g.mods&&!b.mods.some(n=>n!==m&&n.k===m.k&&!n.ghost&&!lfUp(b,n)&&n.face===m.face&&portLane(b,n).join()===l.join()))m.lift=1;else if(m.lf){for(const q of m.lf.q)b.st[q.k]=(b.st[q.k]||0)+1;m.lf=null}}
 evLifts();const n=blds.reduce((a,b)=>a+(b.mods?b.mods.filter(m=>m.lift===1).length:0),0);if(blds.some(evUp)||n)setTimeout(()=>toast('Raised ports now use elevated belts. '+(n?n+(n>1?' lifts stay':' lift stays')+' where there was no room for a ramp':'Your lifts became ramps')),1500)}
// ---------- supports ----------
function evMasts(){const L=blds.filter(evUp),done=new Set();for(const b of L)b._m=0;const starts=L.filter(b=>!evFeed(b).some(evUp));
 for(const s of starts.concat(L)){let b=s,c=1,last=null;while(evUp(b)&&!done.has(b)){done.add(b);c++;const h=evIn(b)+(b.sl||0)/2,i=(b.ly>>1)*W+(b.lx>>1);
   const free=evLow(b)>0&&!LG.get(b.ly*LW+b.lx)&&!(grid.get(i)&&!BELTY[grid.get(i).t])&&!rock.get(i)&&!ore.get(i)&&!evLst(b.lx,b.ly).some(q=>evLow(q)<evLow(b));const u=stUnder(b.lx,b.ly,evLow(b));b._mb=u;if(u>=evLow(b)&&u>0){b=laneNb(b,b.d);c=0;last=null;continue}if(free&&c>=3){b._m=h;c=0}else if(free)last=b;b=laneNb(b,b.d)}
  if(c>1&&last&&!evUp(b)&&!(b&&(b.mods||b===hq))&&!done.has(b))last._m=evIn(last)+(last.sl||0)/2}}
{const _o=buildOrder;buildOrder=function(){if(grid)evConnect();_o();evMasts()}}
// girder, hinge at the ends of a ramp, and the support under a belt. A = the belt's own matrix, sheared on a ramp
function evBits(b,A,curve,hit){if(!txOK('elev'))return;const cx=b.cx*S,cz=b.cy*S,far=(cx-P.x)**2+(cz-P.z)**2;if(far>25600)return;if(far<8100)txPut(EVK[curve?'keelc':'keel'],A,1,1,hit,2);
 const d=[DX[b.d],DY[b.d]],X=[-d[1],d[0]],M=(k,y,o,s)=>txPut(EVK[k],[X[0],0,X[1],-d[0],0,-d[1],0,s||1,0,cx-X[0]/2+d[0]*o,y,cz-X[1]/2+d[1]*o],1,1,hit,2);
 if(!TXG&&evOut(b)>0&&far<3600){const n=laneNb(b,b.d);if(n&&n.t==='belt'&&feeds(b,n)&&(n.sl||0)!==(b.sl||0))M('knee',evOut(b),.5)}
 if(!b._m)return;const h=b._m,t=h-.38;M('head',h,.5);for(let z=t,g=b._mb||0;z>g+.02;){const s=Math.min(1,z-g);z-=s;M('mast',z,.5,s)}M('foot',b._mb||0,.5)}
// ---------- aiming, walking ----------
const evTop=()=>aim.hit&&aim.b&&(evUp(aim.b)||LGH[aim.b.t]&&aim.b.lv)?aim.b:null;
const evAt=(li,x,z,y)=>{const g=LG.get(li),L=EVL.size?EVL.get(li):null;if(evUp(g)){const t=evTopAt(g,x,z);if(y<=t+.28&&y>=t-.3)return g}if(L)for(const b of L){const t=evTopAt(b,x,z);if(y<=t+.28&&y>=t-.3)return b}return null};
const evNear=(x,y,h)=>evAny(Math.round(x*2),Math.round(y*2)).filter(b=>Math.abs(evLow(b)-h)<=1).sort((a,b)=>Math.abs(evLow(a)-h)-Math.abs(evLow(b)-h))[0]||null;
// while a line runs above the ground the crosshair moves over a plane at its height, from above or below; looking elsewhere it points at the ground as usual
function evCell(o,f){if(!G||!G.z||Math.abs(f[1])<.02)return null;const t=(gY(P.x,P.z)+G.z+.2-o[1])/f[1];return t>0&&t<aimR(60)?[Math.floor(o[0]+f[0]*t)/2,Math.floor(o[2]+f[2]*t)/2]:null}
// the highest belt here that feet at most `max` high can stand on
function evFloor(x,z,max){let h=0;for(const b of evAny(Math.floor(x),Math.floor(z))){const t=evTopAt(b,x,z)+.22;if(t<=max)h=Math.max(h,t)}return h}
function evPen(x,z){if(!EVL.size)return -9;let d=-9;const lx=Math.floor(x),lz=Math.floor(z);for(let j=lz-1;j<=lz+1;j++)for(let i=lx-1;i<=lx+1;i++)for(const b of evAny(i,j)){const t=evTopAt(b,Math.max(i,Math.min(i+1,x)),Math.max(j,Math.min(j+1,z)))+.22;
  if(t>P.y+.7&&t-.45<P.y+1.75)d=Math.max(d,boxPen(x,z,i,i+1,j,j+1,.3));if(b._m&&P.y<b._m-.5&&P.y>(b._mb||0)-1.7)d=Math.max(d,boxPen(x,z,i+.25,i+.75,j+.25,j+.75,.25))}return d}
// walking down a ramp keeps your feet on it
{const _m=movePlayer;movePlayer=function(dt){const g=P.ground,y=P.y;_m(dt);if(g&&!P.ground&&P.vy<=0&&EVL.size&&y>.1){const h=evFloor(P.x,P.z,P.y+.1);if(h>0&&P.y-h<.7){P.y=h;P.vy=0;P.ground=true}}}}
// ---------- laying ----------
let EVP=null; // [height, slope] of the belt place() puts down next
const evPlace=(x,y,d,lv,sl)=>{EVP=[lv,sl];try{return place('belt',x/2,y/2,d,true)}finally{EVP=null}};
// a raised output port over this lane that no belt serves yet
function evOutAt(c){if(!c)return null;const x=Math.round(c[0]*2),y=Math.round(c[1]*2),q=(evPorts().O.get(y*LW+x)||[]).filter(p=>p[2]&&!laneIn(x,y,p[2]));if(!q.length)return null;const h=aim.hit?aim.p[1]:0;return q.sort((a,b)=>Math.abs(a[2]-h)-Math.abs(b[2]-h))[0]}
// press: go on from a belt you aim at up there, or, with a height set, start right at a raised output
function evBegin(){const q=evTop(),go=(b,z)=>{G.last=[b.x,b.y];G.o=G.end=[b.lx,b.ly];G.d0=b.d;G.n=0;G.z=G.tz=z;G.mine.add(b);G.g0=groundCell();return true};if(q)return go(q,evOut(q));
 if(EVB.z<=0)return false;const c=curCell(),p=evOutAt(c);if(!p)return false;const b=evPlace(Math.round(c[0]*2),Math.round(c[1]*2),p[1].face,p[2],0);return b?go(b,p[2]):false}
// the next lane of a line in way d. 1 = laid, -1 = the line stops here, 0 = lay it on the ground as before
function evLay(d){const z=G.z||0,to=EVB.z<0?G.tz||0:EVB.z+(G.f0||0);if(!z&&!to)return 0;const s=Math.sign(to-z),stop=e=>{if(e&&G.told!==e){G.told=e;toast(e+': the belt stops here',1)}return -1};let pb=laneOut(G.end[0],G.end[1],z),h=z;
 if(pb&&pb.t==='belt'&&G.mine.has(pb)&&pb.d!==d){if(pb.sl)return stop('A ramp can\'t turn');if((pb.d+2)%4===d&&!z)return 0;pb.d=d;orderDirty=true}
 // the first belt of the line climbs or drops already, if it is new and nothing joins it from the side
 if(!G.n&&s&&pb&&pb.t==='belt'&&G.mine.has(pb)&&!pb.sl&&!pb.it&&!evFeed(pb).some(n=>n.t!=='belt'&&!n.mods||n.t==='belt'&&n.d!==d)&&!(evPorts().O.get(pb.ly*LW+pb.lx)||[]).some(q=>q[2]===z&&q[1].face!==d)&&!evErr(pb.lx,pb.ly,z,s,new Set([pb]))){evBend(pb,z,s);h=G.z=z+s}
 const x=G.end[0]+DX[d],y=G.end[1]+DY[d],on=b=>{G.mine.add(b);G.end=[x,y];G.z=evOut(b);G.n++;return 1};let e=null;
 const ex=h?laneIn(x,y,h):null;if(ex&&ex.t==='belt'){if(ex.d===d)return on(ex);if(ex.d%2===d%2||ex.sl)return -1;const j=toJunc(ex,false);return j?on(j):-1}if(ex&&ex.t==='junc')return on(ex);if(ex)return -1;
 for(const k of s&&h!==to?[Math.sign(to-h),0]:[0]){if(!h&&!k)return 0;e=evErr(x,y,h,k);if(!e){const c=laneCost('belt');if(!cwGhost('belt')&&!affordP(c))return stop('Need '+costStr(c));const b=evPlace(x,y,d,h,k);return b?on(b):-1}}
 return stop(e)}
{const _u=actUp;actUp=function(){const g=G;_u();if(!g||tool!=='belt'||!g.o||!grid)return;evConnect();for(const[L,r]of EVB.far)if(L.some(b=>g.mine.has(b))){toast(r[0]==='far'?`This port is ${r[2]} m up. A ramp rises 1 m per metre: give it ${r[1]} m of straight belt${tier>1?', or fit a Conveyor lift':''}`:'No ramp to the port: '+r[1].toLowerCase()+(tier>1?'. A Conveyor lift needs no ramp':''),1);break}};
 // the message above is gone in 3 s, so the machine's panel and the tutorial keep saying it (v2.51)
 window.evFarAt=b=>{if(!b||!b.mods)return null;for(const[L,r]of EVB.far)for(const m of b.mods){if(m.ghost||m.k!=='in'&&m.k!=='out')continue;const q=portLane(b,m),e=m.k==='in'?L[L.length-1]:L[0];if(!e.dead&&e.lx===q[0]&&e.ly===q[1]&&portH(b,m))return r}return null};
 window.evFarTxt=r=>r[0]==='far'?`Belt too low for this port, ${r[2]} m up. It needs ${r[1]} m of straight belt between the port and the nearest junction or router; corners do not climb`:'No ramp to the port: '+r[1].toLowerCase();
 const _p=framePanel;framePanel=function(b){const r=b.ghost?null:evFarAt(b);return(r?`<div style="color:#ffc24a">${evFarTxt(r)}.</div>`:'')+_p(b)};
 // reversing a ramp keeps its shape
 window.evBack=b=>{b.d=(b.d+2)%4;if(b.sl){b.lv+=b.sl;b.sl=-b.sl}orderDirty=true}}
// what the preview shows: null = a belt on the ground
function evPrev(sp){if(G&&G.n){const b=laneOut(G.end[0],G.end[1],G.z||0);return evUp(b)?{lv:evIn(b),sl:b.sl||0,d:b.d,err:null}:null}const q=evTop();if(q)return{lv:evIn(q),sl:q.sl||0,d:q.d,err:null};
 if(EVB.z<=0||!sp)return null;const p=evOutAt([sp.x,sp.y]);return p?{lv:p[2],sl:0,d:p[1].face,err:evErr(Math.round(sp.x*2),Math.round(sp.y*2),p[2],0)}:null}
// ---------- the height setting ----------
function evCycle(){EVB.z=EVB.z<0?1:EVB.z===EVMAX?0:EVB.z===0?-1:EVB.z+1;evHint()}
const evTxt=()=>EVB.z<0?'by itself':EVB.z?EVB.z+' m up':'down to the ground';
// its own button: until v2.91 the Conveyor button did it, and picking the Conveyor twice on a phone raised the belt unnoticed
const evBtn=document.createElement('button');evBtn.className='tb evb';evBtn.title='How high the belt runs';evBtn.innerHTML='<i>↕</i><div>By itself</div><div class="k">Height</div>';evBtn.onclick=()=>{if(tool!=='belt')setTool('belt');evCycle();if(typeof TG!=='undefined'){TG.open=tgOf('belt');uiPlace()}};
function evHint(){if(tool==='belt')$('hint').innerHTML=`${DEF.belt.n}, height: <b>${evTxt()}</b> · ${isTouch()?'<b>Belts</b>, then <b>Height</b>':KL('e')+' or the Height button'} changes it. ${DEF.belt.d}`;const k=tbs.belt.querySelector('.k');k.innerHTML=costStr(DEF.belt.cost)+(EVB.z<0?'':' '+(EVB.z?'↑'+EVB.z+' m':'↓ 0'));evBtn.children[1].textContent=EVB.z<0?'By itself':EVB.z?EVB.z+' m up':'Ground';evBtn.classList.toggle('on',EVB.z>=0);if(typeof TG!=='undefined')tgFace()}
DEF.belt.d='1 m wide, 120 items/min; one plate lays 2 m. Pick the start, then the end, and it finds its way; or hold and drag a straight line. At a raised port the belt makes its own ramp, 1 m up per metre. No room? Tier 2 brings the Conveyor lift.';
{const _s=setTool;setTool=function(t){const was=tool;_s(t);if(t!=='belt'&&EVB.z>=0){EVB.z=-1;tool==='belt'||evHint()}if(t==='belt')evHint()};
 // the Conveyor button always gives a plain belt
 tbs.belt.onclick=()=>{if(tool==='belt'){EVB.z=-1;evHint();if(SCR.ph&&typeof TG!=='undefined'){TG.open=null;uiPlace()}}else setTool('belt')};
 addEventListener('keydown',e=>{if(!started||tool!=='belt'||e.target&&e.target.tagName==='INPUT'||e.key.toLowerCase()!=='e'||typeof bm!=='undefined'&&bm.open)return;e.stopImmediatePropagation();e.preventDefault();evCycle()},true);
 const _o=overlay;overlay=function(T){_o(T);if(!started||P.dead>0||tool!=='belt'||!grid||SCR.ph&&TG.on)return;const q=evTop();if(EVB.z>=0||G&&G.z||q)rich([EVB.z>=0?'Belt height: '+evTxt():'Belt '+(G&&G.z||evOut(q||{}))+' m up'],VW/2,VH/2+(SCR.ph?-30:28)*SCR.ui)}}
try{if(gl&&TXR.P)setInit('elev',EVM,EVB64,EVK,'elevated belts')}catch(e){console.error('elevated belts off:',e)}
