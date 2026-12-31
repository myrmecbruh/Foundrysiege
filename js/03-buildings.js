// ---------- buildings ----------
// belts, pipes, walls and structures go down as ghosts too, and finish by themselves once a drone (99-crew.js) has brought their parts (v2.74).
// The page address with ?built puts them down finished and paid, and leaves the drones out: for tests of other things
const CW_OFF=/[?&]built\b/.test(location.search),CW_SELF={belt:1,pipe:1,junc:1,split:1,bmot:1,wall:1,stfloor:1,stwall:1,stwall2:1,stwall3:1,stramp:1,stroof:1},cwGhost=t=>!CW_OFF&&!!CW_SELF[t];
function fpOf(t,d){const f=FP[t]||[1,1];return d%2===0?[f[1],f[0]]:[f[0],f[1]]}
function mk(t,x,y,d){const[fw,fh]=fpOf(t,d);const b={t,x,y,d,fw,fh,hp:DEF[t].hp,mhp:DEF[t].hp,cx:x+fw/2,cy:y+fh/2,work:false,cd:0,out:0,ot:null,prog:0,hit:0,anim:0,cv:0};
 if(t==='belt'||t==='split'||t==='bmot'){b.it=null;b.p=0;b.k=0}if(t==='junc')b.ln=[null,null];if(t==='smelter'){b.n=0;b.in=null}if(t==='asm'){b.r=0;b.inv={fe:0,cu:0}}if(t==='miner')b.ni=(y+1)*W+x+1;
 if(t==='gen'){b.coal=0;b.burn=0}if(t==='turret'){b.am=0;b.ang=-1.57;b.tc=0;b.tgt=null;b.pri='near'}if(BELTY[t]){b.lx=Math.round(x*2);b.ly=Math.round(y*2)}b.off=false;if(t==='smelter')b.sel='auto';if(t==='gen')b.mode='always';if(t==='split'){b.mode='even';b.filt='fe'}if(t==='uplink')b.n=0;return b}
const cellB=(x,y)=>grid.get(y*W+x);
// belts, routers and junctions live on their own 1 m lane grid, two lanes to a 2 m tile each way (see 35-lanes.js).
// grid.get() still holds one of a tile's lanes, so walking, enemies, plants and placement see the tile as taken.
const LW=W*2,LH=H*2;let LG=new TileMap();
const laneAt=(lx,ly)=>{const l=LG.get(ly*LW+lx);if(l)return l;const b=grid.get((ly>>1)*W+(lx>>1));return b&&!BELTY[b.t]?b:null};
// ---- heights (v2.22): a belt can run any whole number of metres above the ground. b.lv = height where items get on, b.sl = 1 or -1 on a ramp (one lane, one metre up or down).
// What touches the ground stands in LG as before, ramps that start or end there too. Belts wholly above it are in EVL: lane number -> list. Laying, ramps, supports: 97-elevated.js
let EVL=new Map(),IVH=0; // IVH = height an item is handed over at; -1 = any (machine to machine)
const evIn=b=>b.lv||0,evOut=b=>(b.lv||0)+(b.sl||0),evLow=b=>Math.min(evIn(b),evOut(b)),evHigh=b=>Math.max(evIn(b),evOut(b));
const evLst=(x,y)=>EVL.size&&EVL.get(y*LW+x)||[];
// what takes items (laneIn) or hands them on (laneOut) at height h in a lane
// stMach: the machine on an upper floor in this tile whose slots reach height h; stUp puts a new machine on the floor it is placed on (99-structures.js)
let stMach=(x,y,h)=>null,stUp=b=>{};
const laneEv=(f,x,y,h)=>{if(!h)return laneAt(x,y);const g=LG.get(y*LW+x);if(g&&g.t==='belt'&&f(g)===h)return g;const e=evLst(x,y).find(b=>f(b)===h)||stMach(x>>1,y>>1,h);if(e)return e;const b=grid.get((y>>1)*W+(x>>1));return b&&!BELTY[b.t]?b:null};
const laneIn=(x,y,h)=>laneEv(evIn,x,y,h),laneOut=(x,y,h)=>laneEv(evOut,x,y,h);
// height of a port's floor; a port with a lift (m.lift, 77-lift.js) meets its belt on the ground
const portH=(b,m)=>m.lift?0:(b.up||0)+m.vx[0][2];
function laneOn(b){if(evLow(b)>0){b.up=evLow(b);const i=b.ly*LW+b.lx;EVL.set(i,(EVL.get(i)||[]).concat(b));return}delete b.up;LG.set(b.ly*LW+b.lx,b);const i=Math.floor(b.y)*W+Math.floor(b.x);if(!grid.get(i))grid.set(i,b)}
function laneOff(b){const i=b.ly*LW+b.lx;if(evLow(b)>0){const L=(EVL.get(i)||[]).filter(q=>q!==b);if(L.length)EVL.set(i,L);else EVL.delete(i);return}LG.set(i,null);const tx=b.lx>>1,ty=b.ly>>1,g=ty*W+tx;if(grid.get(g)===b)grid.set(g,tileLanes(tx,ty)[0]||null)}
const OUTS={miner:1,smelter:1,asm:1},INS={smelter:[1],asm:[1,3],gen:[1]};
function inCells(b){const sl=INS[b.t];if(!sl)return[];return sl.map(i=>b.d===0?[b.x-1,b.y+i]:b.d===2?[b.x+b.fw,b.y+i]:b.d===1?[b.x+i,b.y-1]:[b.x+i,b.y+b.fh])}
function outCell(b){const d=b.d;return d===0?[b.x+b.fw,b.y+(b.fh>>1)]:d===2?[b.x-1,b.y+(b.fh>>1)]:d===1?[b.x+(b.fw>>1),b.y+b.fh]:[b.x+(b.fw>>1),b.y-1]}
const afford=c=>Object.keys(c).every(k=>inv[k]>=c[k]);
function drawIcon(c,k,cx,cy,s){c.save();c.translate(cx,cy);c.scale(s/32,s/32);c.lineJoin='round';const poly=(pts,f)=>{c.fillStyle=f;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill()};
 switch(k){case 'fe':case 'cu':{const f=k==='fe'?['#eef2f6','#a4aebb','#6b7684']:['#ffb878','#d0753a','#8a4419'];for(const o of[4,-4]){poly([[0,-9+o],[13,-3+o],[0,3+o],[-13,-3+o]],f[0]);poly([[-13,-3+o],[0,3+o],[0,7+o],[-13,1+o]],f[1]);poly([[0,3+o],[13,-3+o],[13,1+o],[0,7+o]],f[2])}break}
 case 'ic':c.fillStyle='#d9b24a';for(let i=-1;i<=1;i++){c.fillRect(i*6-1.5,-14,3,5);c.fillRect(i*6-1.5,9,3,5);c.fillRect(-14,i*6-1.5,5,3);c.fillRect(9,i*6-1.5,5,3)}c.fillStyle='#1f8a55';c.fillRect(-10,-10,20,20);c.fillStyle='#3ee08f';c.fillRect(-10,-10,20,3);c.fillStyle='#0c3a24';c.fillRect(-5,-4,10,10);break;
 case 'am':for(const o of[-5,5]){c.fillStyle='#d4a82a';c.fillRect(o-3.5,-2,7,13);c.fillStyle='#9a7616';c.fillRect(o-3.5,9,7,2);c.fillStyle='#b9c0ca';c.beginPath();c.moveTo(o-3.5,-2);c.quadraticCurveTo(o-3.5,-11,o,-13);c.quadraticCurveTo(o+3.5,-11,o+3.5,-2);c.fill()}break;
 case 'io':case 'co':case 'coal':{const f={io:['#93a3b8','#5d6b80','#d6dfeb'],co:['#c77a3e','#7e4520','#f0b070'],coal:['#2e2e2e','#121212','#707070']}[k];const L=[[-12,4],[-9,-6],[-1,-11],[9,-7],[12,3],[5,11],[-6,11]];poly(L,f[0]);poly([[12,3],[5,11],[-6,11],[-2,4],[6,1]],f[1]);c.fillStyle=f[2];c.fillRect(-6,-5,3,3);c.fillRect(2,-6,2,2);c.fillRect(-2,0,2,2);if(k==='co'){c.fillStyle='#5fae8a';c.fillRect(4,-2,3,3)}break}
 case 'pow':poly([[3,-14],[-8,2],[-1,2],[-4,14],[9,-3],[2,-3],[6,-14]],'#ffd23a');break;
 case 'rod':for(const o of[-5,1,7]){c.fillStyle='#6b7684';c.fillRect(-13,o-1,26,5);c.fillStyle='#c9d1dc';c.fillRect(-13,o-1,26,2)}break;
 case 'gear':{c.fillStyle='#aeb7c2';for(let i=0;i<8;i++){c.save();c.rotate(i*PI/4);c.fillRect(-3,-14,6,6);c.restore()}c.beginPath();c.arc(0,0,10,0,7);c.fill();c.fillStyle='#5f6976';c.beginPath();c.arc(0,0,4,0,7);c.fill();break}
 case 'wire':c.strokeStyle='#e0894a';c.lineWidth=3;for(let r=4;r<=12;r+=4){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}c.fillStyle='#8a4a1e';c.fillRect(-2,-2,4,4);break;
 case 'kit':c.strokeStyle='#9aa8ba';c.lineWidth=3.5;c.strokeRect(-11,-11,22,22);c.beginPath();c.moveTo(-11,-11);c.lineTo(11,11);c.moveTo(11,-11);c.lineTo(-11,11);c.stroke();break;
 case 'motor':c.fillStyle='#35597f';c.fillRect(-12,-8,18,16);c.fillStyle='#4f7fb0';c.fillRect(-12,-8,18,5);c.fillStyle='#c9d1dc';c.fillRect(6,-2,8,4);c.fillStyle='#e0894a';c.fillRect(-9,8,4,4);c.fillRect(-1,8,4,4);break;
 case 'arm':poly([[-13,-9],[13,-9],[13,9],[-13,9]],'#5c636d');poly([[-13,-9],[13,-9],[13,-5],[-13,-5]],'#8a929c');c.fillStyle='#c9d1dc';for(const x of[-9,9])for(const y of[-1,5])c.fillRect(x-1.5,y-1.5,3,3);break;
 case 'off':c.strokeStyle='#ff5a4a';c.lineWidth=3.5;c.lineCap='round';c.beginPath();c.arc(0,1,10,-1.1,4.25);c.stroke();c.beginPath();c.moveTo(0,-12);c.lineTo(0,-1);c.stroke();break}
 c.restore()}
const ICON={},ICV={};for(const k of['fe','cu','ic','am','io','co','coal','pow','off']){const cv=document.createElement('canvas');cv.width=cv.height=48;drawIcon(cv.getContext('2d'),k,24,24,44);ICV[k]=cv;ICON[k]=cv.toDataURL()}
const ic=k=>`<img class="ri" src="${ICON[k]}" alt="${IT[k]?IT[k].n:k}">`;
const costStr=c=>Object.entries(c).map(([k,v])=>`<span class="cst">${v}${ic(k)}</span>`).join('');
function onPlayer(x,y,fw,fh){const r=.4;return P.x+r>x*S&&P.x-r<(x+fw)*S&&P.z+r>y*S&&P.z-r<(y+fh)*S}
function wreckAt(t,x,y,d){const[fw,fh]=fpOf(t,d);let w0=null,bad=false;for(let j=y;j<y+fh;j++)for(let i=x;i<x+fw;i++){const w=wrecks.get(j*W+i);if(w){if(w0&&w0!==w)bad=true;w0=w}}
 if(!w0)return null;if(bad||w0.of!==t||w0.x!==x||w0.y!==y||w0.d!==d)return 'bad';return w0}
function costFor(t,x,y,d){const w=wreckAt(t,x,y,d),c=DEF[t].cost;if(w&&w!=='bad'){const h={};for(const k in c)h[k]=Math.ceil(c[k]/2);return h}return c}
function canPlace(t,x,y,d){const[fw,fh]=fpOf(t,d);
 for(let j=y;j<y+fh;j++)for(let i=x;i<x+fw;i++){const k=j*W+i,st=plErr(t,i,j);if(st)return st;if(rock.get(k))return rgFoot(i,j)?'Landmark in the way':'Rock in the way';const lw=rgLow(t,i,j);if(lw)return lw;if(grid.get(k))return 'Occupied';if(ore.get(k)&&!(t==='miner'||FR[t]))return 'Ore node in the way'}
 if(t==='miner'&&!ore.get(y*W+x))return 'Miners go on an ore node';
 if(wreckAt(t,x,y,d)==='bad')return 'Wreck in the way — salvage it first';
 for(const n of nests)if(n.x>=x-2&&n.x<x+fw+2&&n.y>=y-2&&n.y<y+fh+2)return 'Too close to a fabricator';
 if((DEF[t].tier||1)>tier)return 'Locked — reach tier '+DEF[t].tier;if(!WALK[t]&&onPlayer(x,y,fw,fh))return "You're standing there";const cc=costFor(t,x,y,d);if(!BIG[t]&&!cwGhost(t)&&!affordP(cc))return 'Need '+costStr(cc);return null}
function place(t,x,y,d,quiet){const e=canPlace(t,x,y,d);if(e){if(!quiet)toast(e,1);return null}const cc=costFor(t,x,y,d),w=wreckAt(t,x,y,d),gh=BIG[PRESET[t]?PRESET[t].fr:t]||cwGhost(t);if(!gh)payParts(cc,true);if(w)clearWreck(w);
 const ft=PRESET[t]?PRESET[t].fr:t,b=mk(ft,x,y,d);stUp(b);if(FR[ft])frameInit(b,PRESET[t]?t:null);if(gh){const fc=PRESET[t]?DEF[ft].cost:cc;b.ghost=1;b.wp=0;b.paid=0;b.cost=Object.assign({},fc);b.wt=1.5+Object.values(fc).reduce((a,v)=>a+v,0)*.12;b.hp=b.mhp*.15;b.work=false}bOn(b);blds.push(b);flowDirty=true;orderDirty=true;P.kick=.6;return b}
// a machine takes its tiles: on the ground in grid, on an upper floor in its own list
let bOn=b=>{for(let j=b.y;j<b.y+b.fh;j++)for(let i=b.x;i<b.x+b.fw;i++)grid.set(j*W+i,b)};
function destroy(b,silent){if(b.t==='hq'){b.hp=0;return lose()}for(let j=b.y;j<b.y+b.fh;j++)for(let i=b.x;i<b.x+b.fw;i++)if(grid.get(j*W+i)===b)grid.set(j*W+i,null);const k=blds.indexOf(b);if(k>=0)blds.splice(k,1);b.dead=true;flowDirty=true;orderDirty=true;if(sel===b)sel=null;
 if(!silent){burst(b.cx,b.cy,1+(b.sto?b.up:0),10+b.fw*b.fh*2,'blast',6);if(b.sto)return;const w={of:b.t,x:b.x,y:b.y,d:b.d,fw:b.fw,fh:b.fh,t0:time};for(let j=b.y;j<b.y+b.fh;j++)for(let i=b.x;i<b.x+b.fw;i++)wrecks.set(j*W+i,w)}}
function clearWreck(w){for(let j=w.y;j<w.y+w.fh;j++)for(let i=w.x;i<w.x+w.fw;i++)wrecks.delete(j*W+i)}
function salvage(x,y){const w=wrecks.get(y*W+x);if(!w)return;const c=DEF[w.of].cost;for(const k in c)inv[k]+=Math.floor(c[k]*.4);clearWreck(w);burst(w.x+w.fw/2,w.y+w.fh/2,.3,8,'rubble',3)}
// what rides on a belt, router or junction goes to whoever takes it apart; swaps empty the old piece first
function beltBack(b){if(!BELTY[b.t])return;for(const q of[b,...(b.ln||[])])if(q&&q.it){partsBack(q.it,1,b);q.it=null}}
function remove(b){if(!b||b.t==='hq')return;refundParts(b);beltBack(b);destroy(b,true);burst(b.cx,b.cy,.5,8,'scrap',3)}
function damage(b,d){if(b.ghost)d*=2;b.hp-=d;b.hit=.15;if(b.hp<=0)destroy(b)}
// sx,sy = the lane the item comes from
function accept(t,item,sx,sy){if(IVH>0&&t.t!=='belt'&&!FR[t.t]&&!(LGH[t.t]&&evIn(t)===IVH))return false;if(t.ghost)return ghostAccept(t,item);if(FR[t.t])return frameAccept(t,item,sx,sy);if(INS[t.t]&&!inCells(t).some(c=>c[0]===sx&&c[1]===sy))return false;switch(t.t){
 case 'belt':{if(t.it||evIn(t)!==Math.max(0,IVH)||(sx===t.lx+DX[t.d]&&sy===t.ly+DY[t.d]))return false;const behind=sx===t.lx-DX[t.d]&&sy===t.ly-DY[t.d],cs=t.cv?(t.cv<0?(t.d+3)%4:(t.d+1)%4):-1,onCurve=cs>=0&&sx===t.lx+DX[cs]&&sy===t.ly+DY[cs];if(t.sl&&!behind)return false;t.it=item;t.iv=IVC??Math.random();t.p=behind||onCurve?0:.5;return true}
 case 'junc':{const dx=t.lx-sx,dy=t.ly-sy,d=dx>0?0:dx<0?2:dy>0?1:3,a=d%2;if(t.ln[a])return false;t.ln[a]={it:item,d,p:0,iv:IVC??Math.random()};return true}
 case 'split':{if(t.it)return false;const dx=t.lx-sx,dy=t.ly-sy;t.td=dx>0?0:dx<0?2:dy>0?1:3;t.it=item;t.iv=IVC??Math.random();t.p=0;return true}
 case 'smelter':if((item!=='io'&&item!=='co')||(t.sel!=='auto'&&item!==t.sel)||t.n>=20||(t.n>0&&t.in!==item))return false;t.in=item;t.n++;return true;
 case 'asm':{const r=REC[t.r];if(!r.in[item]||(t.inv[item]||0)>=20)return false;t.inv[item]=(t.inv[item]||0)+1;return true}
 case 'gen':if(item!=='coal'||t.coal>=20)return false;t.coal++;return true;
 case 'turret':if(item!=='am'||t.am>=100)return false;t.am++;return true;
 case 'uplink':if(item!=='ic')return false;t.n++;return true;
 case 'hq':if(!hqTake(item,sx,sy))return false;inv[item]=(inv[item]||0)+1;if(HQO.o[item]>0)HQO.o[item]--;else deliv[item]=(deliv[item]||0)+1;return true}return false}
// iv: the item's own number, handed on so an ore chunk keeps its shape belt to belt (see item3)
// a router hands on: the belt that gets the item remembers where it came from, so it is drawn sliding out of the middle instead of appearing at the edge
function spGive(b,item,dir,iv){if(!give(b,item,dir,iv))return false;const t=laneIn(b.lx+DX[dir],b.ly+DY[dir],evOut(b));if(t&&t.t==='belt'&&t.it===item)t._rt=[b.cx,b.cy,(b.lv||0)+spH(b),t.iv];return true}
const spH=b=>b.ghost?.25:txOK('router')?.62:.5;
// where an item is drawn: into a router it slides from the edge it came over to the middle, out of one from the middle onto the belt [x, y, height]
function spPos(b){const td=b.td??b.d,u=(1-Math.min(1,b.p))*.25,q=Math.min(1,b.p*1.6);return[b.cx-DX[td]*u,b.cy-DY[td]*u,(b.lv||0)+.25+(spH(b)-.25)*q]}
function spOut(b,q,h){const r=b._rt;if(!r)return[q[0],q[1],h];if(r[3]!==b.iv||b.p>=.6){b._rt=null;return[q[0],q[1],h]}const u=b.p/.6;return[r[0]+(q[0]-r[0])*u,r[1]+(q[1]-r[1])*u,r[2]+(h-r[2])*u]}
let IVC=null;function give(b,item,dir,iv){if(!BELTY[b.t])return false;const h=evOut(b),t=laneIn(b.lx+DX[dir],b.ly+DY[dir],h);IVC=iv??null;IVH=h;const ok=!!t&&t!==b&&accept(t,item,b.lx,b.ly);IVC=null;IVH=0;return ok}
// the best target the barrels can see: walls, machines, rock and ore crystals block shots (sees() in 68-stilts.js). b.blk = something is in range but nothing is in view
function findTarget(b,R,pri,mh){const c=[];for(const e of enemies){const d=(e.x-b.cx)**2+(e.y-b.cy)**2;if(d<=R*R)c.push([pri==='tough'?e.hp:pri==='fly'?(EN[e.t].fly?1e6:0)-d:-d,e])}
 c.sort((p,q)=>q[0]-p[0]);const n=[];for(const t of nests){const d=(t.cx-b.cx)**2+(t.cy-b.cy)**2;if(d<R*R)n.push([-d,t])}n.sort((p,q)=>q[0]-p[0]);
 b.blk=false;for(const[,t]of c.concat(n)){if(sees(b,mh,t))return t;b.blk=true}return null}
function hurt(t,d){t.hp-=d;t.hit=.1;if(t.hp>0)return;if(t.nest){const k=nests.indexOf(t);if(k>=0){nests.splice(k,1);inv.kit+=2;inv.motor+=2;inv.gear+=6;inv.fe+=40;inv.cu+=40;toast('Fabricator destroyed! +2'+ic('kit')+' +2'+ic('motor')+' +6'+ic('gear')+' +40'+ic('fe')+' +40'+ic('cu'));groundDirty=true}}
 else if(!t.dead){t.dead=true;kills++}}
const tgtH=t=>t.nest?t.th||1.5:EH[t.t],tgtX=t=>t.nest?t.cx:t.x,tgtY=t=>t.nest?t.cy:t.y;
// mh = height of the barrels' hinge. The barrels tilt up and down to the target (b.pit), and shots leave from their tips
// how far a gun mount shoots, in tiles; a processor adds 10 m (98-upgrades.js)
function gunR(b){return TUR.gun.R+(b&&b.mods&&b.mods.some(m=>m.k==='gun'&&m.up&&!m.ghost&&!m.ko)?5:0)}
// since v3.45 the barrels take time to swing round and shots take time to fly: gun() turns towards where the target will be and lets a shot go (99-shots.js), which hurts whatever it meets. b.ang is where the barrels point now
function gun(b,R,ammo,dt,dmg,mh){b.tc-=dt;b.cd-=dt;if(b.tc<=0||(b.tgt&&(b.tgt.dead||b.tgt.hp<=0))){b.tc=.2;b.tgt=findTarget(b,R,b.pri,mh)}const t=b.tgt;if(!t||t.hp<=0){b.pit=0;return 0}
 const T=b.t||b.mods||b.pri?TUR.gun:TUR.hq,[tx,ty,hi]=gsLead(b,t,mh,T.v),to=Math.atan2(ty-b.cy,tx-b.cx),q=gsDA(to,b.ang||0),s=T.turn*dt;b.ang=Math.abs(q)<=s?to:(b.ang||0)+Math.sign(q)*s;
 const y0=mh+gY(b.cx*S,b.cy*S);b.pit=Math.atan2(hi-y0,Math.max(.1,Math.hypot(tx-b.cx,ty-b.cy)*S-.22));
 if(b.cd<=0&&ammo>0&&Math.abs(gsDA(to,b.ang))<.06&&(t.nest||Math.hypot(tx-t.x,ty-t.y)<.5||sees(b,mh,{t:t.t,x:tx,y:ty}))){b.cd=T.cd;b.tf=time;b.fl=[tx*S,hi,ty*S];b.fl.s=gsFire([b.cx*S,y0,b.cy*S],b.fl,T.v,dmg,t,b._amp);/* 75-flashes.js draws it leaving the barrels */return 1}return 0}
const OFFABLE={miner:1,smelter:1,asm:1,gen:1,turret:1,tesla:1,scrub:1};
function upd(b,dt){if(b.ghost){b.work=false;b.fpw=b.fsup=b.fpol=0;if(b.hit>0)b.hit-=dt;return}if(FR[b.t]){frameUpd(b,dt);return}if(b.off&&OFFABLE[b.t]){b.work=false;if(b.out>0&&b.ot&&give(b,b.ot,b.d))b.out--;if(b.hit>0)b.hit-=dt;return}
 switch(b.t){
 case 'belt':if(b.it){const was=b.p;b.p+=dt*BS*(b._fast||1);if(b.p>=1){const o=b._fast&&was<1?b.p-1:0;b.p=1;if(give(b,b.it,b.d,b.iv)){b.it=null;b.p=0;if(o){const n=laneIn(b.lx+DX[b.d],b.ly+DY[b.d],evOut(b));if(n&&n.t==='belt'&&n._fast&&!n.p)n.p=o}}}}break; // _fast: 98-upgrades.js; the odd bit of a step is carried on, or a fast line loses pace
 case 'junc':for(let a=0;a<2;a++){const l=b.ln[a];if(!l)continue;l.p+=dt*BS*1.5;if(l.p>=1){l.p=1;if(give(b,l.it,l.d,l.iv))b.ln[a]=null}}break;
 case 'split':if(b.it){const td=b.td??b.d;b.p+=dt*BS*1.5;if(b.p>=1){b.p=1;if(b.mode==='even'){for(let k=0;k<3;k++){const dir=(td+[0,1,3][(b.k+k)%3])%4;if(spGive(b,b.it,dir,b.iv)){b.it=null;b.p=0;b.k=(b.k+k+1)%3;break}}}
  else{const o=b.mode==='over'?[0,3,1]:b.it===b.filt?[0]:(b.k%2?[1,3]:[3,1]);for(const k of o)if(spGive(b,b.it,(td+k)%4,b.iv)){b.it=null;b.p=0;b.k++;break}}}}break;
 case 'miner':{const o=ore.get(b.ni);b.work=false;if(o&&o.a>0&&b.out<10){b.work=true;b.anim+=dt*pf*4;b.cd-=dt*pf;if(b.cd<=0){b.cd=1;b.out++;b.ot=o.t;o.a--;if(o.a<=0){ore.set(b.ni,null);groundDirty=true;toast(ic(o.t)+' node ran dry — expand!',1)}}}
  if(b.out>0&&give(b,b.ot,b.d))b.out--;break}
 case 'smelter':{b.work=false;if(b.n>0){const p=b.in==='io'?'fe':'cu';if(b.out<20&&(b.out===0||b.ot===p)){b.work=true;b.prog+=dt*pf/2;if(b.prog>=1){b.prog=0;b.n--;b.out++;b.ot=p}}}if(b.out>0&&give(b,b.ot,b.d))b.out--;break}
 case 'asm':{const r=REC[b.r];b.work=false;if(b.out+r.k<=40&&(b.out===0||b.ot===r.out)&&Object.keys(r.in).every(k=>b.inv[k]>=r.in[k])){b.work=true;b.anim+=dt*pf*1.5;b.prog+=dt*pf/r.tm;if(b.prog>=1){b.prog=0;for(const k in r.in)b.inv[k]-=r.in[k];b.out+=r.k;b.ot=r.out}}
  if(b.out>0&&give(b,b.ot,b.d))b.out--;break}
 case 'gen':if(b.burn>0)b.burn-=dt;if(b.burn<=0&&b.coal>0&&(b.mode!=='demand'||demand>supply)){b.coal--;b.burn=4}b.work=b.burn>0;break;
 case 'turret':b.am-=gun(b,TUR.gun.R,b.am,dt,TUR.gun.dmg,2.1);break;
 case 'hq':hqGuns(b,dt);break;
 case 'tesla':{b.work=true;b.cd-=dt*pf;if(b.cd<=0&&pf>.2){let first=null,bd=64;for(const e of enemies){const d=(e.x-b.cx)**2+(e.y-b.cy)**2;if(d<bd){bd=d;first=e}}
  if(first){b.cd=1.2;const pts=[[b.cx*S,5.6,b.cy*S]],hit=[first];let cur=first;pts.push([cur.x*S,EH[cur.t],cur.y*S]);
   while(hit.length<5){let nx=null,nd=16;for(const e of enemies){if(hit.includes(e))continue;const d=(e.x-cur.x)**2+(e.y-cur.y)**2;if(d<nd){nd=d;nx=e}}if(!nx)break;hit.push(nx);pts.push([nx.x*S,EH[nx.t],nx.y*S]);cur=nx}
   hit.forEach(e=>hurt(e,30,'arc'));}else b.cd=0}break}
 case 'scrub':b.work=pf>.3;b.anim+=dt*pf*6;break;
 case 'uplink':b.work=true;b.anim+=dt;if(b.n>=WIN)win();break}
 if(b.hit>0)b.hit-=dt}
// a burst of sparks, scraps and dust, by kind: 80-bursts.js
function burst(x,y,h,n,kind,spd){}

