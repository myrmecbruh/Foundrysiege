// ---------- belts by picking a start and an end (v2.94) [gospel, Dec 27: "just picking the start and ends ... more convenient for player but keep as much control as the player wants"; how it plays is Claude's proposal] ----------
// A click with the Conveyor picks the start, the next one the end; the game finds the way and shows it before anything is laid. An end on open ground is a corner: the line goes on from there
// until it reaches a port, an intake, a router or another belt. R takes the corner the other way round, the height setting (97-elevated.js) counts here too, and holding and dragging lays a straight line as before.
// BLR.s = the start: {x,y,z lane and height, f way out of its port or -1, b the belt to go on from}. BLR.r = the way shown: {c: [cells], e: what is wrong}
const BLR={s:null,r:null,k:'',alt:0,press:null,told:0};
const BLR_C={turn:.8,ramp:.8,high:.3,off:2,junc:1.5,mix:6,port:3},BLR_MAX=60000,BLR_PAD=14; // what the finder avoids, in metres of belt: corners, ramps, metres above the ground, off the set height, junctions, lanes where strangers' items would join, lanes in front of ports
// ports by the lane before them, ghosts included: lane number -> [[machine, port, height]]
function blrPorts(){const I=new Map(),O=new Map();for(const b of blds)if(b.mods&&!b.dead)for(const m of b.mods){if(m.k!=='in'&&m.k!=='out'||!(m.face>=0&&m.face<4))continue;const l=portLane(b,m),k=l[1]*LW+l[0],M=m.k==='in'?I:O;if(!M.has(k))M.set(k,[]);M.get(k).push([b,m,portH(b,m)])}return{I,O}}
// where a click would start or end the line. end: ports that take items, else ports that give them
function blrPick(end){if(!aim.hit)return null;const Q=blrPorts(),M=end?Q.I:Q.O,y=aim.p[1],b=aim.b;
 const port=q=>{const l=portLane(q[0],q[1]);return{x:l[0],y:l[1],z:q[2],f:end?(q[1].face+2)%4:q[1].face,port:1}};
 // aimed at a machine: its nearest port of that kind, free ones first
 if(b&&b.mods){let best=null,bd=1e9;for(const L of M.values())for(const q of L){if(q[0]!==b)continue;const w=slotW(b,q[1].vx[0]),l=portLane(b,q[1]),used=(end?laneOut:laneIn)(l[0],l[1],q[2]),d=Math.hypot(w[0]-aim.p[0],w[1]-y,w[2]-aim.p[2])+(used&&BELTY[used.t]?3:0);if(d<bd){bd=d;best=q}}if(best)return blrAt(port(best),end)}
 if(b&&b.t==='belt')return blrAt({x:b.lx,y:b.ly,z:end?evIn(b):evOut(b),b},end);
 if(b&&b.t==='split'&&end)return{x:b.lx,y:b.ly,z:evIn(b),b,f:-1};
 const u=blrFloor();let c=null;if(!b&&u>0&&!aim.fl){const g=G;G={z:u};try{c=evCell(eye(),fwd())}finally{G=g}}c=c||(aim.fl&&!b?aim.lane:curCell());if(!c)return null;
 const x=Math.round(c[0]*2),z=Math.round(c[1]*2),fl=aim.fl&&!b?STH*aim.fl:0,q=(M.get(z*LW+x)||[]).filter(p=>p[2]>=fl).sort((a,b)=>Math.abs(a[2]-y)-Math.abs(b[2]-y))[0];if(q)return blrAt(port(q),end);
 if(end&&!fl){const h=hqLanes().find(l=>l[0]===x&&l[1]===z);if(h)return blrAt({x,y:z,z:0,f:h[2],port:1},end)}
 return blrAt({x,y:z,z:Math.max(fl,end?u:EVB.z>0?EVB.z+fl:0),f:-1},end)}
// a belt that is there already is gone on from, or joined
function blrAt(p,end){if(!p.b){const b=(end!==!!p.port?laneIn:laneOut)(p.x,p.y,p.z);if(b&&(b.t==='belt'||end&&b.t==='split')){p.b=b;p.z=end?evIn(b):evOut(b)}}if(p.f===undefined)p.f=-1;return p}
// the height the line keeps to when nothing else asks for one
function blrFloor(){const s=BLR.s;if(!s)return 0;const f=stUnder(s.x,s.y,s.z);return EVB.z>=0?EVB.z+f:s.b&&!s.port?s.z:f}
// the way from s to t. Every step fills one lane: level or a ramp when it runs straight on, level in a corner, a junction where it crosses a level belt
function blrFind(s,t){const Q=blrPorts(),want=blrFloor(),off=EVB.z>=0?BLR_C.off:BLR_C.high,x0=Math.min(s.x,t.x)-BLR_PAD,x1=Math.max(s.x,t.x)+BLR_PAD,y0=Math.min(s.y,t.y)-BLR_PAD,y1=Math.max(s.y,t.y)+BLR_PAD,w=x1-x0+1,h=y1-y0+1,top=Math.min(EVTOP,Math.max(s.z,t.z,want)+3),nz=top+1;
 const at=(x,y,z,d)=>(((y-y0)*w+x-x0)*nz+z)*4+d,cost=new Map(),from=new Map(),done=new Set(),heap=[],fits=new Map(),extra=new Map(),ax=BLR.alt?1:0,d0=s.b?s.b.d:s.f>=0?s.f:Math.abs(t.x-s.x)>=Math.abs(t.y-s.y)?0:1;
 const push=(f,n)=>{let i=heap.length;heap.push([f,n]);while(i){const p=i-1>>1;if(heap[p][0]<=f)break;heap[i]=heap[p];heap[p]=[f,n];i=p}},pop=()=>{const r=heap[0],l=heap.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=l[0])break;heap[i]=heap[c];i=c}heap[i]=l}return r[1]};
 // what stands in a lane: 0 = free, 1 = a belt or junction to cross in way d, 2 = no
 const fit=(x,y,z,sl,d)=>{const k=at(x,y,z,d)*3+sl+1;let v=fits.get(k);if(v!==undefined)return v;const b=laneIn(x,y,z);
  if(!sl&&b&&b.t==='belt'&&!b.sl&&b.d%2!==d%2&&!curveOf(b)&&b!==s.b&&b!==t.b)v=1;else if(!sl&&b&&b.t==='junc')v=1;
  else v=(!z&&!sl?blrGround(x,y):evErr(x,y,z,sl)||(!z||!(z+sl))&&wrecks.has((y>>1)*W+(x>>1)))?2:0;fits.set(k,v);return v};
 // lanes where something else would load onto the line, or that a port needs
 const more=(x,y,z)=>{const k=at(x,y,z,0);let v=extra.get(k);if(v!==undefined)return v;v=0;const n=y*LW+x;if(!(x===s.x&&y===s.y)&&!(x===t.x&&y===t.y)){for(const p of Q.O.get(n)||[])v+=p[2]===z?BLR_C.mix:BLR_C.port;if(Q.I.has(n))v+=BLR_C.port}
  for(let d=0;d<4;d++){const b=laneOut(x-DX[d],y-DY[d],z);if(b&&b!==s.b&&(b.t==='belt'&&b.d===d||b.t==='split'))v+=BLR_C.mix}extra.set(k,v);return v};
 const guess=(x,y,z)=>Math.abs(x-t.x)+Math.abs(y-t.y)+Math.abs(z-t.z)*BLR_C.ramp,tb=t.b,go=(g,x,y,z,d,p,cell)=>{if(x<x0||x>x1||y<y0||y>y1||z<0||z>top)return;const n=at(x,y,z,d);if(done.has(n)||(cost.get(n)??1e9)<=g)return;cost.set(n,g);from.set(n,[p,cell,x,y,z,d]);push(g+guess(x,y,z),n)};
 // corners cost the same early or late, so a hair's breadth decides: first straight on, or with R the other axis first
 const lean=(x,y,d)=>((d%2===d0%2)!==!!ax?1:0)*.0004*(Math.abs(x-s.x)+Math.abs(y-s.y));
 if(s.b){const b=s.b,F=evFeed(b);for(let d=0;d<4;d++){if(b.sl&&d!==b.d||F.some(n=>n.t==='belt'&&(n.d+2)%4===d)||s.f>=0&&d===(s.f+2)%4||!F.length&&s.f<0&&d===(b.d+2)%4&&laneNb(b,(b.d+2)%4)===hq)continue;go(d===b.d?0:BLR_C.turn,s.x+DX[d],s.y+DY[d],s.z,d,-1,null)}}
 else for(let d=0;d<4;d++)if(s.f<0||d===s.f)go(0,s.x,s.y,s.z,d,-1,null);
 for(let n=0;heap.length&&n<BLR_MAX;n++){const k=pop();if(done.has(k)){n--;continue}done.add(k);const[,,x,y,z,d]=from.get(k),g=cost.get(k);
  const end=(last)=>{const L=last?[last]:[];let q=k;while(q!==-1){const f=from.get(q);if(f[1])L.push(f[1]);q=f[0]}return L.reverse()};
  if(x===t.x&&y===t.y){if(tb&&tb!==s.b){if(z===t.z&&(tb.t!=='belt'||(tb.sl?d===tb.d:d!==(tb.d+2)%4)))return{c:end()};continue}
   // the last belt faces its port; on open ground it lies the way it came
   for(const e of t.f>=0?[t.f]:[d])for(const sl of e===d?[0,1,-1]:[0])if(e!==(d+2)%4&&z+sl===t.z&&fit(x,y,z,sl,e)===0)return{c:end({x,y,z,sl,d:e,i:d})};
   if(z===t.z)continue}
  if(x===t.x&&y===t.y&&!tb&&t.f>=0)continue;
  const start=!s.b&&x===s.x&&y===s.y&&from.get(k)[0]===-1;
  for(let e=0;e<4;e++){if(e===(d+2)%4||start&&s.f<0&&e!==d)continue;for(const sl of e===d?[0,1,-1]:[0]){const v=fit(x,y,z,sl,e);if(v===2||v===1&&(e!==d||start))continue;const hi=Math.abs(Math.max(z,z+sl)-want);
    go(g+1+(e!==d?BLR_C.turn:0)+(sl?BLR_C.ramp:0)+hi*off+(v===1?BLR_C.junc:more(x,y,z))+lean(x,y,e),x+DX[e],y+DY[e],z+sl,e,k,{x,y,z,sl,d:e,i:d,x_:v})}}}
 return{e:heap.length?'Too long a way: pick a corner on the way':'No way there: pick a corner on the way, or another height'}}
const blrGround=(x,y)=>{const e=laneErr('belt',x/2,y/2);return e&&!e.startsWith('Need ')?e:null};
// what is wrong with a start or an end before looking for a way
function blrBad(p,end){if(!p)return'Aim at the ground, a port or a belt';if(p.b){if(end)return null;if(p.b.sl)return null;const n=laneNb(p.b,p.b.d);return n&&feeds(p.b,n)?'This belt goes on already: put a router on it to branch off':null}return p.z?evErr(p.x,p.y,p.z,0):blrGround(p.x,p.y)}
const blrFree=(p,end)=>{const e=blrBad(p,end);if(!e||p&&p.z&&!evErr(p.x,p.y,p.z,-1))return null;return e};
// the way to what you aim at now; worked out anew only when that, the map or a setting changes
function blrNow(){const s=BLR.s,t=blrPick(true);if(!s)return null;if(!t)return BLR.r={c:null,e:null,t:null};const k=[s.x,s.y,s.z,t.x,t.y,t.z,t.f,t.b?1:0,EVB.z,BLR.alt,blds.length,tier].join();if(k===BLR.k&&BLR.r&&(!BLR.r.c||performance.now()-BLR.at<700))return BLR.r;BLR.k=k;BLR.at=performance.now();
 if(blrSame(s,t))return BLR.r={c:[],t,same:1};const e=blrFree(t,true);const r=e?{e}:blrFind(s,t);
 // a line may not run through itself: over or under it only with a metre between
 if(r.c){const m=new Map();for(const c of r.c){const q=c.y*LW+c.x,lo=Math.min(c.z,c.z+c.sl),hi=Math.max(c.z,c.z+c.sl)+1;if((m.get(q)||[]).some(p=>p[0]<hi&&p[1]>lo)){r.c=null;r.e='No room to climb there: pick a corner on the way';break}m.set(q,(m.get(q)||[]).concat([[lo,hi]]))}}
 r.t=t;return BLR.r=r}
const blrSame=(s,t)=>s.x===t.x&&s.y===t.y&&(s.b?s.b===t.b:!t.b);
function blrStop(){BLR.s=BLR.r=null;BLR.k='';BLR.alt=0;if(tool==='belt')evHint()}
function blrStart(p){BLR.s=p;BLR.r=null;BLR.k='';BLR.alt=0;evHint()}
// lay what is shown. Returns the last belt
function blrLay(r){const s=BLR.s;let last=s.b;if(s.b&&r.c.length&&r.c[0].i!==s.b.d){s.b.d=r.c[0].i;s.b.straight=false;orderDirty=true}
 for(const c of r.c){if(c.x_){const b=laneIn(c.x,c.y,c.z);last=b&&b.t==='junc'?b:b?toJunc(b,false):null}else{const m=laneCost('belt');if(!cwGhost('belt')&&!affordP(m)){toast('Need '+costStr(m)+': the belt stops here',1);return{cut:1,last}}last=c.z||c.sl?evPlace(c.x,c.y,c.d,c.z,c.sl):place('belt',c.x/2,c.y/2,c.d,true)}
  if(!last){toast('Something came in the way: the belt stops here',1);return{cut:1}}}
 orderDirty=flowDirty=true;return{last}}
{const _d=actDown;actDown=function(){if(tool!=='belt'||!started||over||P.dead>0||CW.pick||!grid)return _d.apply(this,arguments);BLR.press=null;
  if(BLR.s&&BLR.s.b&&BLR.s.b.dead)blrStop();
  if(BLR.s){const s=BLR.s,r=blrNow();if(!r||!r.t){toast('Aim at the ground, a port or a belt',1);return}
   if(r.same){blrStop();if(s.b)return;_d.apply(this,arguments);return} // the start once more: just this one belt, or the end of the line
   if(!r.c){toast(r.e,1);return}const q=blrLay(r),t=r.t;if(q.cut||t.port||t.b||!q.last||q.last.t!=='belt')blrStop();else blrStart({x:q.last.lx,y:q.last.ly,z:evOut(q.last),f:-1,b:q.last});P.kick=.6;return}
  // the press itself lays a belt or turns one, as a drag needs it; a click takes that back and makes it the start
  const p=blrPick(false),n=blds.length,half=beltHalf,o=aim.b&&aim.b.t==='belt'?aim.b:p&&p.b,was=o&&[o.d,o.straight],lit=lastBelt();_d.apply(this,arguments);if(G&&(G.o||G.last))BLR.press={g:G,p,o,was,half,b:blds.length>n&&lastBelt()!==lit?lastBelt():null}};
 const lastBelt=()=>blds[blds.length-1];
 const _u=actUp;actUp=function(){const g=G,q=BLR.press;BLR.press=null;_u.apply(this,arguments);if(!q||q.g!==g||g.n||tool!=='belt')return;
  if(q.b&&!q.b.dead){if(q.b.ghost&&!q.b.paid)destroy(q.b,true);else remove(q.b);beltHalf=q.half}if(q.o&&q.was&&!q.o.dead){q.o.d=q.was[0];q.o.straight=q.was[1];orderDirty=true}
  const e=blrBad(q.p,false);if(!q.p||e&&!q.p.b&&blrFree(q.p)||q.p.b&&e){toast(e,1);return}blrStart(q.p);if(BLR.told++<2)toast(isTouch()?'Start set. Aim at the end and tap BUILD again. Zapper cancels':'Start set. Click the end; right-click cancels')};
 const _s=setTool;setTool=function(t){if(t!=='belt'&&BLR.s)blrStop();return _s.apply(this,arguments)};
 const _c=tbs.belt.onclick;tbs.belt.onclick=function(){if(BLR.s)blrStop();return _c.apply(this,arguments)};
 const _r=rotate;rotate=function(){if(tool==='belt'&&BLR.s){BLR.alt^=1;BLR.k='';return}return _r.apply(this,arguments)};
 const _n=newGame;newGame=function(){BLR.s=BLR.r=null;return _n.apply(this,arguments)};const _v=svApply;svApply=function(){BLR.s=BLR.r=null;return _v.apply(this,arguments)};
 const _k=omKey;omKey=function(e){if(e.key==='Escape'&&BLR.s&&!OM.open&&!MP.open&&!bm.open&&!BP.want){blrStop();return true}return _k.apply(this,arguments)};
 // ---------- what you see ----------
 const _p=spec;spec=function(){return tool==='belt'&&BLR.s?null:_p.apply(this,arguments)};
 const _a=portPreviewAll;portPreviewAll=function(T){_a.apply(this,arguments);if(tool!=='belt'||!BLR.s)return;if(BLR.s.b&&BLR.s.b.dead){blrStop();return}const s=BLR.s,r=blrNow();
  const one=(c,ok,arrow)=>{const g=mk(c.x_?'junc':'belt',c.x/2,c.y/2,c.d);g.lv=c.z;g.sl=c.sl;g.cv=c.i===c.d?0:(c.i+2)%4===(c.d+3)%4?-1:1;GH=ok?[.4,1,.5,.38]:[1,.3,.25,.38];bld3(g,T);GH=null;if(arrow)beltArrow(g.cx*S,g.cy*S,c.d,T,ok,c.z)};
  if(r&&r.c&&!r.same){r.c.forEach((c,i)=>one(c,true,i===r.c.length-1||i%5===2&&!c.x_))}
  else{const d=s.b?s.b.d:s.f>=0?s.f:buildDir();if(!s.b)one({x:s.x,y:s.y,z:s.z,sl:0,d,i:d},true,true);if(r&&r.t&&!r.same&&!r.t.b)one({x:r.t.x,y:r.t.y,z:r.t.z,sl:0,d:r.t.f>=0?r.t.f:d,i:r.t.f>=0?r.t.f:d},false,false)}};
 const _o=overlay;overlay=function(T){_o.apply(this,arguments);if(!started||P.dead>0||tool!=='belt'||!BLR.s||SCR.ph&&TG.on)return;const r=BLR.r,x=OH.on?OH.mx:VW/2,y=(OH.on?OH.my:VH/2)-(SCR.ph?52:40)*SCR.ui;if(!r||!r.t)return;
  if(r.same)rich([BLR.s.b?'End the line here':'One belt here'],x,y);else if(!r.c)rich([r.e.split(':')[0]],x,y,'#ff8a7a');else{const j=r.c.filter(c=>c.x_&&(laneIn(c.x,c.y,c.z)||{}).t==='belt').length;rich([r.c.length+' m'+(j?' · '+j+' junction'+(j>1?'s':''):'')+(r.t.port||r.t.b?' · connects':' · corner')],x,y,'#8dffa0')}};
 const _h=evHint;evHint=function(){_h.apply(this,arguments);if(tool==='belt'&&BLR.s)$('hint').innerHTML=(isTouch()?'Aim at the <b>end</b> and tap BUILD: ':'Click the <b>end</b>: ')+`a port, a belt or an HQ intake finishes the line, open ground makes a corner to go on from. ${isTouch()?'<b>Rotate</b>':KL('r')} takes the corner the other way round, ${isTouch()?'<b>Height</b> in the Belts row':KL('e')} sets how high it runs. ${isTouch()?'The Zapper':'Right-click'} cancels.`}}
