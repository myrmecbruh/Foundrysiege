// ---------- the module pole: a mast on 1 x 1 m that carries one single-block module (v3.67) ----------
// [gospel] (user, Dec 30): "a new item that is a 1 meter by 1 meter standalone pole that you can place a single block module on. This would allow for long power lines without having to build dozens of power relay frames one at a time. Perhaps these could be dragged. to automatically place many in a row."
// [gospel] (user, Jan 1): "Pole a, but twice as tall, retain girth": look A, the slot 4 m up. Price, spacing and the choice of module while you place are Claude's [slop].
// In the code it is a frame one slot wide and five high (FR.mpole) whose top slot alone can be used, and it stands on a lane like a belt (BELTY, LG), so x, y, fw, fh are halves of a tile.
// BELTY and mods together mean a pole: code about moving items says BELTY[b.t]&&!b.mods, code about what stands in a lane just BELTY[b.t].
// Model: 99-pole-data.js and tx/pole_*, made by models/pole.
FR.mpole={L:.5,H:2.5};FP.mpole=[.5,.5];BH.mpole=5;WALK.mpole=1;/* others can stand on its tile; what bumps into the pole itself: penAt below */BELTY.mpole=1;BIG.mpole=1;OFFABLE.mpole=1;
DEF.mpole={n:'Module pole',cost:{rod:2,fe:1},hp:80,d:'Stands on one square metre and holds one single-block module, 4 m up. Hold and drag for a whole row, one every 24 m, as far as a relay reaches.'};
BM_FAM[0].k=[...BM_FAM[0].k,'mpole'];BM_ICON.push('mpole');
const PLK=['relay','beacon','battery','sw','repair',null],PL_SLOT=[0,0,4],PL_MAX=24; // what can go up with it, in the order of the key; most poles in one drag
// k: the module in hand. s: where the drag began {x, y lane, on: a relay that is there already, p: metres}. L: the row shown [[lane x, lane y, what is wrong]], e: why it ends early
const PLR={k:'relay',s:null,L:[],e:null,key:''},plIs=b=>!!b&&b.t==='mpole',plC=q=>[q[0]+.5,q[1]+.5];
// ---------- what fits ----------
function plErrAt(x,y){const e=laneErr('mpole',x/2,y/2);if(e)return e;if(evLst(x,y).some(b=>evLow(b)<BH.mpole))return 'Elevated belt in the way';if(onPlayer(x/2,y/2,.5,.5))return "You're standing there";return null}
{const _c=canPlace;canPlace=function(t,x,y,d){return t==='mpole'?plErrAt(Math.round(x*2),Math.round(y*2)):_c.apply(this,arguments)};
 // a ramp of the structures covers its tiles down to the ground
 const _s=stErr;stErr=function(t,x,y,d,l){const e=_s.apply(this,arguments);if(e||t!=='stramp'||l)return e;const[fw,fh]=fpOf(t,d);for(let j=y;j<y+fh;j++)for(let i=x;i<x+fw;i++)if(tileLanes(i,j).some(plIs))return 'A pole is in the way';return e};
 // half tiles must not look up ore (68-stilts.js) or a storey
 const _m=mk;mk=function(t){const b=_m.apply(this,arguments);if(t==='mpole'){delete b.up;delete b.hole;delete b.sto}return b};
 const _f=modFit;modFit=function(b,k,vx,face){if(!plIs(b))return _f.apply(this,arguments);if(MOD[k].v.length>1)return 'A pole holds a single-block module';if(MOD[k].rule==='port')return 'Ports go in frames: no belt reaches up here';return b.mods.length?'This pole is taken':_f(b,k,[PL_SLOT.slice()],face)};
 const _a=modCandidate;modCandidate=function(){const r=frameRay();if(!r||!plIs(r.b))return _a.apply(this,arguments);const vx=[PL_SLOT.slice()],e=modFit(r.b,modK,vx,-1);return e?{b:r.b,hit:r.hit,err:e,...(MOD[modK].v.length>1||r.b.mods.length?{}:{vx,face:-1})}:{b:r.b,vx,face:-1,hit:r.hit}};
 const _d=delMod;delMod=function(b){if(!plIs(b))return _d.apply(this,arguments);const r=frameRay();return r&&r.b===b&&r.hit?r.hit.m:null}}
// the pole itself stops you
{const _p=penAt;penAt=function(nx,nz){let d=_p.apply(this,arguments);if(P.y<BH.mpole-.05)for(let z=Math.floor(nz-.4);z<=Math.floor(nz+.4);z++)for(let x=Math.floor(nx-.4);x<=Math.floor(nx+.4);x++)if(plIs(LG.get(z*LW+x)))d=Math.max(d,boxPen(nx,nz,x+.12,x+.88,z+.12,z+.88,.4));return d}}
// ---------- a row ----------
const plMod=k=>({k,vx:[PL_SLOT.slice()],face:-1,ghost:1,paid:0,wp:0,p:0,...mkNew(k)});
function plPole(x,y,k){const b=mk('mpole',x/2,y/2,0);frameInit(b,null);if(k)b.mods.push(plMod(k));frameCalc(b);return b}
// the relay someone aims at, to go on from: a pole's or a frame's
function plFrom(){const b=aim.hit&&aim.b;if(!b||!b.mods)return null;const m=b.mods.find(m=>m.k==='relay'&&!m.ko);if(!m)return null;const w=slotW(b,m.vx[0]);return{on:b,x:Math.floor(w[0]),y:Math.floor(w[2]),p:[w[0],w[2]]}}
function plAim(first){if(!aim.hit&&first)return null;if(first&&(aim.fl||aim.st))return null;const c=first?curCell():groundCell();return c?[Math.round(c[0]*2),Math.round(c[1]*2)]:null}
// from s to lane t: each pole as far along as the relay's reach allows, stepping aside or back where something is in the way; the last one stands where you point
function plRow(s,t){const R=RELAY_R,L=[],taken=new Set(),free=(x,y)=>!taken.has(x+','+y)&&!plErrAt(x,y),e=plC(t);let p=s.p,why=null;if(!s.on)L.push([s.x,s.y,plErrAt(s.x,s.y)]);if(t[0]===s.x&&t[1]===s.y)return{L,e:null};
 const put=q=>{L.push([q[0],q[1],null]);taken.add(q[0]+','+q[1]);p=plC(q)};
 while(L.length<PL_MAX){const dx=e[0]-p[0],dz=e[1]-p[1],l=Math.hypot(dx,dz);if(l<=R+1e-6){const w=plErrAt(t[0],t[1]);L.push([t[0],t[1],w]);break}
  const u=dx/l,v=dz/l;let b=null,bs=-1e9;for(let i=-Math.ceil(R);i<=R;i++)for(let j=-Math.ceil(R);j<=R;j++){const x=Math.floor(p[0])+i,y=Math.floor(p[1])+j,a=x+.5-p[0],c=y+.5-p[1],d=Math.hypot(a,c),on=a*u+c*v,off=Math.abs(a*v-c*u);if(d>R+1e-6||on<2||off>6)continue;const q=on-off*.6;if(q>bs&&free(x,y)){bs=q;b=[x,y]}}
  if(!b){why='No room to go on from there';break}put(b)}
 return{L,e:why||(L.length>=PL_MAX?'That is the most in one go: '+PL_MAX+' poles':null)}}
// what would be built now; worked out anew only when something changed
function plNow(){let s=PLR.s,t;if(s)t=plAim(false)||PLR.t||[s.x,s.y];else{const c=plAim(true);if(!c)return PLR.L=[];if(plFrom())return PLR.L=[];s={x:c[0],y:c[1],p:plC(c)};t=c}
 PLR.t=t;const key=[s.x,s.y,t[0],t[1],!!s.on,blds.length,RELAY_R,Math.floor(P.x),Math.floor(P.z)].join();if(key!==PLR.key){PLR.key=key;const r=plRow(s,t);PLR.L=r.L;PLR.e=r.e}return PLR.L}
const plStop=()=>{PLR.s=null;PLR.t=null;PLR.key='';PLR.L=[];PLR.e=null};
function plBuild(){const L=plNow(),e=PLR.e;let n=0,bad=null;for(const[x,y,w]of L){const b=w?null:place('mpole',x/2,y/2,0,true);if(!b){bad=bad||w||'Something came in the way';continue}n++;if(PLR.k){b.mods.push(plMod(PLR.k));frameCalc(b)}}
 plStop();if(bad||e)toast(bad||e,1);else if(n>1)toast(n+' poles planned');return n}
{const _d=actDown;actDown=function(){if(tool!=='mpole'||!started||over||P.dead>0||CW.pick||!grid)return _d.apply(this,arguments);plStop();const on=plFrom();if(on){PLR.s=on;acting=true;return}
  const c=plAim(true);if(!c){toast(aim.hit&&(aim.fl||aim.st)?'Poles stand on the ground':'Aim at the ground',1);return}acting=true;PLR.s={x:c[0],y:c[1],p:plC(c)}};
 const _u=actUp;actUp=function(){if(tool==='mpole'&&PLR.s&&started&&!over){doAim();const s=PLR.s,t=plAim(false);if(s.on&&(!t||t[0]===s.x&&t[1]===s.y)){plStop();toast('Hold and drag away from this relay to carry the line on')}else plBuild()}else plStop();return _u.apply(this,arguments)};
 const _s=setTool;setTool=function(t){if(PLR.s)plStop();const r=_s.apply(this,arguments);if(t==='mpole')plHint();return r};
 const _o=bmOpen;bmOpen=function(){plStop();return _o.apply(this,arguments)};
 const _n=newGame;newGame=function(){plStop();return _n.apply(this,arguments)};const _v=svApply;svApply=function(){plStop();return _v.apply(this,arguments)};
 // the frame key keeps to frames
 const _b=bmPick;bmPick=function(k){const f=frShape;_b.apply(this,arguments);if(k==='mpole')frShape=f};
 const _p=spec;spec=function(){return tool==='mpole'?null:_p.apply(this,arguments)};
 // E, R and the Rotate button change the module that goes up with the pole
 const _r=rotate;rotate=function(){if(tool==='mpole'){plNext();return}return _r.apply(this,arguments)};
 addEventListener('keydown',e=>{if(!started||tool!=='mpole'||e.target&&e.target.tagName==='INPUT'||e.key.toLowerCase()!=='e'||bm.open)return;e.stopImmediatePropagation();e.preventDefault();plNext()},true)}
const plName=()=>PLR.k?MOD[PLR.k].n:'Nothing',plCost=()=>{const c={...DEF.mpole.cost};if(PLR.k)for(const k in MOD[PLR.k].cost)c[k]=(c[k]||0)+MOD[PLR.k].cost[k];return c};
function plNext(){let i=PLK.indexOf(PLR.k);do i=(i+1)%PLK.length;while(PLK[i]&&modLock(PLK[i]));PLR.k=PLK[i];plHint()}
function plHint(){$('hint').innerHTML=`Module pole with: <b>${plName()}</b> · ${costStr(plCost())} · ${isTouch()?'<b>Rotate</b>':KL('e')} takes another module. Hold and drag for a row; begin at a relay to carry its line on.`}
// turning, mirroring and blueprints are for frames
{const _f=flipBld;flipBld=function(b){if(!plIs(b))return _f.apply(this,arguments);toast('Nothing to flip on a pole',1);return false};const _r=rotBld;rotBld=function(b){if(!plIs(b))return _r.apply(this,arguments);return false};
 const _a=bpAddFrom;bpAddFrom=function(b){if(!plIs(b))return _a.apply(this,arguments);toast('Poles need no blueprint: '+(isTouch()?'Rotate':'E')+' picks their module while you place them',1);return null}}
// ---------- power, for the words and the blue outline of 69-power-range.js ----------
const plFut=()=>PLR.k==='relay'?plNow().filter(q=>!q[2]).map(q=>[...plC(q),RELAY_R]):[];
// metres missing between the row and the grid; null: this module asks for no power
function plGap(src){const L=plNow().filter(q=>!q[2]);if(!L.length||!PLR.k||PLR.k!=='relay'&&!pwNeeds({k:PLR.k}))return null;if(PLR.s&&PLR.s.on&&PLR.k==='relay')return PLR.s.on.npf>0?0:null;/* going on from a relay that is only planned: nothing to say yet */const rel=PLR.k==='relay';return Math.min(...L.map(q=>pwGap(...plC(q),rel,src)))}
// ---------- drawing ----------
const PLN={},plMx=(x,z)=>[1,0,0,0,0,1,0,1,0,x,2,z]; // the mesh has its zero 2 m up: a corner holds no more than 4 m either way
function plDrawB(b,T){if(!txOK('pole'))return;const ghost=GH?txTint(GH,GH[3]+.2):b.ghost?txTint([.45,.85,1],ghA(.25+.35*(b.wp||0),ghFull(b,b.cost))):0,x=b.cx*S,z=b.cy*S;TXG=ghost;
 try{txPut(PLN.pole,plMx(x,z),1,0,b.hit>0?.55:0,0);for(const m of b.mods){TXG=ghost<=-2?ghost:ghost?txTintF(m.k,-ghost%1):m.ghost?txTintF(m.k,ghA(.3+.5*(m.wp||0),ghFull(m,MOD[m.k].cost))):0;txMod(b,m,T)}}finally{TXG=0}}
{const _f=frame3;frame3=function(b,T){return plIs(b)?plDrawB(b,T):_f.apply(this,arguments)};
 // up here a relay has no frame to rise out of
 const _u=puP;puP=function(b,m){return plIs(b)?0:_u.apply(this,arguments)};const _d=puDraw;puDraw=function(b){return plIs(b)?false:_d.apply(this,arguments)};
 const _a=portPreviewAll;portPreviewAll=function(T){_a.apply(this,arguments);if(tool!=='mpole')return;for(const[x,y,w]of plNow()){GH=w?[1,.3,.25,.38]:[.4,1,.5,.38];try{bld3(plPole(x,y,PLR.k),T)}finally{GH=null}}};
 const _o=overlay;overlay=function(T){_o.apply(this,arguments);if(!started||over||P.dead>0||tool!=='mpole')return;const L=PLR.L,ok=L.filter(q=>!q[2]).length,x=OH.on?OH.mx:VW/2,y=(OH.on?OH.my:VH/2)-40*SCR.ui,bad=L.find(q=>q[2]);
  if(bad||PLR.e)rich([bad?bad[2]:PLR.e],x,y,'#ff8a7a');else if(ok>1||PLR.s&&PLR.s.on&&ok){const c=plCost();rich([ok+(ok>1?' poles':' pole'),...Object.entries(c).flatMap(([k,v])=>[' · '+v*ok,{i:k}])],x,y,'#e8f6ff')}};
 // shot down: it lies beside its foot, its module next to it
 const _w=wrBuild;wrBuild=function(w){const b=w.src;if(!plIs(b))return _w.apply(this,arguments);if(!txOK('pole'))return null;const sd=w.x*977+w.y*131,x=b.cx*S,z=b.cy*S,a=hash(sd)*6.283,M=wrRot([Math.cos(a),0,Math.sin(a)],1.5),P=[[PLN.pole,wrPose(plMx(x,z),M,[x,0,z],[0,.42,0]),1]];return{P,E:[[x,.4,z,.25]],small:.6}}}
try{if(gl&&TXR.P)setInit('pole',PLM,PLB64,PLN,'module pole')}catch(e){console.error('module pole off:',e)}
