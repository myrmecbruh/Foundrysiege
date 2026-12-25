// ---------- frames and their power hookups: ghost colours, a hookup that comes by itself, the look of a frame without power (v2.40) ----------
// User, Dec 24: a playtester didn't see that frames side by side share no power. The rule stays; the game now shows it:
// 1. A frame placed beside one that has power (or will, once its ghosts are welded) brings a hookup ghost that links the two. If one can't reach, the neighbour gets one too.
//    Until its parts are paid it can be moved (Module > Power hookup, click elsewhere in the frame), taken off (Disassemble), and it steps aside for any module put in its place.
//    m.auto = such a ghost, m.for = 'x,y' of the frame a neighbour's extra ghost was added for.
// 2. A built frame without power has an open plug with a blinking lamp on its corner posts, at the seam to the neighbour that has some, and a line over it that says what to do.
// ---- ghosts wear the colour of their family (user, Dec 24: "color-code ghosts") ----
// txPut's tint numbers: 1 frame, 2 fits, 3 doesn't fit, 4.. = the families of BM_FAM after Frames, in this order (colours: shader of 32-textured.js)
const GHF=['Power','Logistics','Environment','Research','Defence','Production','Control'],GHF_K={};
txFam=k=>GHF_K[k]??=k==='junc'||k==='split'||k==='pipe'||k==='bmot'?5:k==='wall'?8:4+Math.max(0,GHF.indexOf(BM_FAM[bmFamOf(k)]?.n));
// ---- which frames have power, or will have it when all is welded ----
function ahPow(b){const src=[{hq:1,p:[hq.cx*S,hq.cy*S]}],on=new Set(),wait=[],add=(o,n)=>{on.add(o);for(const q of n)src.push({relay:!!q[2],r:q[2],p:[q[0],q[1]]})};
 for(const o of blds){if(o===b||!o.mods||o.dead||Math.hypot(o.cx-b.cx,o.cy-b.cy)*S>70)continue;const n=pwNodes(o,1);if(!n.length)continue;if(!o.ghost&&o.npf>0)add(o,n);else wait.push([o,n])}
 for(let go=true;go;){go=false;for(let i=wait.length-1;i>=0;i--)if(wait[i][1].some(q=>pwGap(q[0],q[1],q[2],src)<=0)){add(...wait[i]);wait.splice(i,1);go=true}}return{src,on}}
const ahUses=b=>b.mods.some(m=>MOD[m.k].pow||m.k==='gencore'||m.k==='power'||m.k==='relay');
// free places for a hookup, as [slot, x, z]
function ahSlots(b){const[nx,ny,nz]=fdim(b),L=[];for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)if(!modFit(b,'power',[[x,y,z]],-1)){const w=slotW(b,[x,y,z]);L.push([[x,y,z],w[0],w[2]])}return L}
// outwards, and not into the machine next door
function ahFace(b,v){const f=portFaces(b,v);return f.find(d=>!cellB(b.x+(v[0]>>1)+DX[d],b.y+(v[1]>>1)+DY[d]))??-1}
const ahMod=(b,v,o)=>Object.assign({k:'power',vx:[v],face:ahFace(b,v),ghost:1,paid:0,wp:0,p:0,auto:1},o);
// what frame b needs to share the power next door: null, or {own: slot in b, nb, nv: neighbour and slot in it}
function ahPlan(b){if(b.mods.length&&!ahUses(b))return null;if(!blds.some(o=>o!==b&&o.mods&&!o.dead&&vmTouch(b,o)))return null;const{src,on}=ahPow(b),nbs=[...on].filter(o=>vmTouch(b,o));if(!nbs.length)return null;
 const have=pwNodes(b,1);if(have.some(q=>pwGap(q[0],q[1],q[2],src)<=0))return null;
 // the second layer first: drills and ports want the bottom one
 const near=nbs.flatMap(o=>pwNodes(o,1)),up=v=>Math.abs(v[2]-1)*.6,free=ahSlots(b);let best=null,bs=1e9;
 for(const[v,x,z]of free)if(pwGap(x,z,false,src)<=0){const s=Math.min(...near.map(q=>Math.hypot(q[0]-x,q[1]-z)))+up(v);if(s<bs-1e-6){bs=s;best={own:v}}}if(best)return best;
 const mine=have.length?have.map(q=>[null,q[0],q[1],q[2]]):free;
 for(const o of nbs)for(const[w,x,z]of ahSlots(o))for(const[v,X,Z,rel]of mine){const d=Math.hypot(X-x,Z-z);if(d>(rel||3.2))continue;const s=d+up(w)+(v?up(v):0);if(s<bs-1e-6){bs=s;best={own:v,nb:o,nv:w}}}return best}
function ahAdd(b){const p=ahPlan(b);if(!p)return null;if(p.own)b.mods.push(ahMod(b,p.own));if(p.nb){p.nb.mods.push(ahMod(p.nb,p.nv,{for:b.x+','+b.y}));frameCalc(p.nb)}frameCalc(b);return p}
let ahTold=0;const _ahPlace=place;place=function(t,x,y,d,quiet){const b=_ahPlace.apply(this,arguments);
 if(b&&!quiet&&b.mods&&b.ghost&&ahAdd(b)&&ahTold++<3)toast('Frames don\'t share power by touching, so a power hookup ghost came along (yellow). Move it with Module > Power hookup, or take it off, before you weld it',1);return b};
// ---- moving it, and stepping aside ----
const ahFree=b=>b&&b.mods?b.mods.find(m=>m.auto&&m.ghost&&!m.paid):null;
const _ahCand=modCandidate;modCandidate=function(){const r=frameRay(),b=r&&r.b,m=tool==='module'?ahFree(b):null;if(!m)return _ahCand();
 const sv=b.mods,g=b.ghost;b.mods=sv.filter(o=>o!==m);if(modK==='power')b.ghost=0;let c;try{c=_ahCand()}finally{b.mods=sv;b.ghost=g}if(c&&c.vx&&!c.err&&c.b===b)c.ah=m;return c};
const _ahPut=modPlace;modPlace=function(){const c=modCandidate(),m=c&&c.ah;if(!m)return _ahPut();const b=c.b;
 if(modK==='power'){m.vx=c.vx;m.face=c.face;frameCalc(b);P.kick=.5;snd('c_gmod');return}
 b.mods=b.mods.filter(o=>o!==m);_ahPut();if(!c.vx.some(v=>v.join()===m.vx[0].join())){b.mods.push(m);frameCalc(b);return}
 if(!ahAdd(b)&&!pwNodes(b,1).length)toast('No room left for this frame\'s power hookup: without one it gets no power',1)};
// "Lay them out for me" brings its own hookup
const _ahLay=tutLay;tutLay=function(w){const f=w==='smelter'?tutSm():w==='turret'?tutTur():tutAsm(),m=f&&!f.ghost&&ahFree(f);if(m)f.mods=f.mods.filter(o=>o!==m);_ahLay(w);if(f&&!f.ghost&&(m||f.mods.length)&&ahUses({mods:m?[m]:f.mods}))ahAdd(f)};
// a neighbour's extra ghost goes when the frame it was for goes, or loses its hookup
function ahTidy(b){if(!b||!FR[b.t]||!b.dead&&pwNodes(b,1).length)return;const k=b.x+','+b.y;for(const o of blds)if(o!==b&&o.mods&&o.mods.some(m=>m.for===k&&m.ghost&&!m.paid)){o.mods=o.mods.filter(m=>!(m.for===k&&m.ghost&&!m.paid));frameCalc(o)}}
{const _g=modGrind;modGrind=function(b,m){const r=_g.apply(this,arguments);if(m.k==='power'||m.k==='relay')ahTidy(b);return r};const _d=destroy;destroy=function(b){const r=_d.apply(this,arguments);ahTidy(b);return r}}
// ---- the preview of a frame in hand shows the hookup it will bring ----
const AHP={k:'',t:0,p:null};
function ahPrev(g){if(!FR[g.t])return null;const k=[tool,g.x,g.y,g.d,flipOn].join(),now=performance.now();if(k!==AHP.k||now-AHP.t>300){AHP.k=k;AHP.t=now;const b=g.mods?g:Object.assign({},g,{mods:[]});AHP.p=ahPlan(b);if(AHP.p){if(AHP.p.own)AHP.p.m=ahMod(b,AHP.p.own);if(AHP.p.nb)AHP.p.nm=ahMod(AHP.p.nb,AHP.p.nv)}}return AHP.p}
ahShow=(g,ok)=>{if(!ok)return g;const p=ahPrev(g);if(!p)return g;if(p.nm){const G=GH;GH=null;TXG=-(4+.75);txMod(p.nb,p.nm,0);TXG=0;GH=G}return p.m?Object.assign({},g,{mods:[...g.mods||[],p.m]}):g};
const _ahPwPlan=pwPlan;pwPlan=function(){if(tool!=='module'){const sp=spec();if(sp&&!canPlace(tool,sp.x,sp.y,sp.d)&&AHP.p&&performance.now()-AHP.t<400&&AHP.k===[tool,sp.x,sp.y,sp.d,flipOn].join())return[1,'Hookup links to the frame next door']}return _ahPwPlan()};
// ---- no power: open plug and words ----
// why a built frame has none: 'reach', 'weld', 'ko', 'add', or null when nothing is wrong. Looked at four times a second
const AHD={t:-1,L:[],hq:null};
function ahWhy(b,nb){if(!b.mods||b.ghost||b.dead||b.npf>0||b.age0>time-1)return null;const h=b.mods.filter(m=>m.k==='power'||m.k==='relay');
 if(h.some(m=>!m.ghost&&!m.ko)){const src=pwSources(b);return pwNodes(b).some(n=>pwGap(n[0],n[1],n[2],src)<=0)?null:'reach'}
 if(!vmLive(b).some(m=>MOD[m.k].pow||m.k==='gencore')&&!(nb&&(h.length||!b.mods.length)))return null;return h.some(m=>m.ko)?'ko':h.length?'weld':'add'}
function ahScan(){if(AHD.hq===hq&&time-AHD.t<.25&&time>=AHD.t)return AHD.L;AHD.hq=hq;AHD.t=time;AHD.L=[];
 for(const b of blds){if(!b.mods||b.ghost||b.dead||b.npf>0||(b.cx*S-P.x)**2+(b.cy*S-P.z)**2>3600)continue;const nb=blds.find(o=>o.mods&&!o.ghost&&!o.dead&&o.npf>0&&vmTouch(b,o)),w=ahWhy(b,nb);if(w)AHD.L.push({b,w,at:ahPosts(b,nb)})}return AHD.L}
// two corner posts for the plug, at the seam if there is one: [x, z, into the frame, out of its side], ways as numbers of DX/DY
function ahPosts(b,nb){const x0=b.x,x1=b.x+b.fw,y0=b.y,y1=b.y+b.fh;let L=[[x0,y0,0,3],[x1,y1,2,1]];
 if(nb)L=nb.x+nb.fw===x0?[[x0,y0,0,3],[x0,y1,0,1]]:nb.x===x1?[[x1,y0,2,3],[x1,y1,2,1]]:nb.y+nb.fh===y0?[[x0,y0,1,2],[x1,y0,1,0]]:[[x0,y1,3,2],[x1,y1,3,0]];
 return L.filter(([x,y,u,w])=>!FR[cellB(x+(DX[u]+DX[w]-1)/2,y+(DY[u]+DY[w]-1)/2)?.t])}
const PLGK={};try{if(gl&&TXR.P)setInit('plug',PLGM,PLGB64,PLGK,'open power plug')}catch(e){console.error('plug model off:',e)}
const ahBlink=b=>(time*1.4+(b.x*7+b.y*3)*.13)%1<.5; // each frame in its own beat
const _ahCables=drawCables;drawCables=function(){_ahCables();if(!started||over)return;const L=ahScan();if(!L.length||!txOK('plug'))return;
 for(const{b,at}of L)if(!b.dead)for(const[x,y,u,w]of at)txPut(PLGK.plug,[DX[u],0,DY[u],DX[w],0,DY[w],0,1,0,x*S,1.52+(b.up||0),y*S],1,0,b.hit>0?.55:0,ahBlink(b)?3:0)};
const AH_TXT={weld:'No power: weld its hookup',ko:'No power: repair its hookup',add:'No power: add a hookup'};
const _ahOver=overlay;overlay=function(T){_ahOver(T);if(!grid||!started||over||P.dead>0||vmOn()&&VMD.m==='power')return;
 for(const{b,w}of ahScan()){if(!AH_TXT[w]||Math.hypot(b.cx*S-P.x,b.cy*S-P.z)>22)continue;const q=proj(b.cx*S,BH[b.t]+(b.up||0)+.7,b.cy*S);if(q)rich([{i:'pow'},AH_TXT[w]],q[0],q[1],'#ff8a7a')}};
