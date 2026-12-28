// ---------- ghost colours, the look of a frame without power, and what older games had: power hookups (v3.18) ----------
// User, Dec 28: "Remove power hookups from the game." Cables come by themselves now (buildNets in 21-gaps.js). Until then every frame carried a module 'power'.
// A built frame out of reach of the HQ and of every powered relay has an open plug with a blinking lamp on two corner posts; 69-power-range.js writes how far it is.
// ---- ghosts wear the colour of their family (user, Dec 24: "color-code ghosts") ----
// txPut's tint numbers: 1 frame, 2 fits, 3 doesn't fit, 4.. = the families of BM_FAM after Frames, in this order (colours: shader of 32-textured.js)
const GHF=['Power','Logistics','Environment','Research','Defence','Production','Control'],GHF_K={};
txFam=k=>GHF_K[k]??=k==='junc'||k==='split'||k==='pipe'||k==='bmot'?5:k==='wall'?8:4+Math.max(0,GHF.indexOf(BM_FAM[bmFamOf(k)]?.n));
// ---- no power: open plug ----
const AHD={t:-1,L:[],hq:null};
// looked at four times a second
function ahScan(){if(AHD.hq===hq&&time-AHD.t<.25&&time>=AHD.t)return AHD.L;AHD.hq=hq;AHD.t=time;AHD.L=[];let src=null;
 for(const b of blds){if(!b.mods||b.ghost||b.dead||b.npf>0||b.age0>time-1||(b.cx*S-P.x)**2+(b.cy*S-P.z)**2>3600)continue;if(!pwNodes(b).length&&!pwMust(b))continue;if(pwMiss(b,src??=pwSources())>0)AHD.L.push({b,at:ahPosts(b)})}return AHD.L}
// two corner posts for the plug: [x, z, into the frame, out of its side], ways as numbers of DX/DY
function ahPosts(b){const x0=b.x,x1=b.x+b.fw,y0=b.y,y1=b.y+b.fh;return[[x0,y0,0,3],[x1,y1,2,1]].filter(([x,y,u,w])=>!FR[cellB(x+(DX[u]+DX[w]-1)/2,y+(DY[u]+DY[w]-1)/2)?.t])}
const PLGK={};try{if(gl&&TXR.P)setInit('plug',PLGM,PLGB64,PLGK,'open power plug')}catch(e){console.error('plug model off:',e)}
const ahBlink=b=>(time*1.4+(b.x*7+b.y*3)*.13)%1<.5; // each frame in its own beat
const _ahCables=drawCables;drawCables=function(){_ahCables();if(!started||over)return;const L=ahScan();if(!L.length||!txOK('plug'))return;
 for(const{b,at}of L)if(!b.dead)for(const[x,y,u,w]of at)txPut(PLGK.plug,[DX[u],0,DY[u],DX[w],0,DY[w],0,1,0,x*S,1.52+(b.up||0),y*S],1,0,b.hit>0?.55:0,ahBlink(b)?3:0)};
// ---- games and blueprints from before v3.18 ----
// svMods (78-save.js) puts the hookups it takes out of a saved frame into PW_OLD: [frame, its hookups]. Their parts go to the HQ.
// Hookups also joined frames within 3 m of each other, and passed power on from one relay to the next. Where a machine would lose its power without that, the hookup it came through turns into a relay.
function pwAdopt(){const old=PW_OLD.splice(0).filter(q=>blds.includes(q[0]));if(!old.length)return;let n=0,made=0;const gives=b=>b.mods.some(m=>(PW_GIVE[m.k]||m.k==='battery')&&!m.ghost&&!m.ko);
 for(const[,h]of old)n+=h.filter(m=>!m.ghost||m.paid).length;inv.wire=(inv.wire||0)+2*n;inv.fe=(inv.fe||0)+n;
 const N=[{hq:1,p:[hq.cx*S,hq.cy*S]}];for(const b of blds)if(b.mods&&!b.ghost&&!b.dead)for(const[x,z,r]of pwNodes(b))N.push({b,r,p:[x,z]});
 for(const[b,h]of old)if(!b.ghost&&!b.dead)for(const m of h)if(!m.ghost&&!m.ko){const w=slotW(b,m.vx[0]);N.push({b,m,r:0,p:[w[0],w[2]]})}
 const near=(A,B)=>{if(A.b&&A.b===B.b)return true;const d=Math.hypot(A.p[0]-B.p[0],A.p[1]-B.p[1]);return A.hq||B.hq?d<=Math.max(HQ_R,(A.r||B.r||0)&&(A.r||B.r)+4):d<=Math.max(A.r,B.r,3.2)};
 // what had power: everything joined to the HQ or to something that gives some
 const had=new Set(N.filter(q=>q.hq||gives(q.b)));for(const q of had)for(const o of N)if(!had.has(o)&&near(q,o))had.add(o);
 for(let i=0;i<200;i++){buildNets();const has=new Set();for(const t of pnets)if(t.hq||[...t.frames].some(gives))for(const b of t.frames)has.add(b);
  const lost=[...had].filter(q=>q.b&&!has.has(q.b)&&(pwLeaf(q.b)||pwNodes(q.b).length));if(!lost.length)break;
  const via=[...had].find(q=>q.m&&!q.done&&(has.has(q.b)||pwGapB(q.b,[{hq:1,p:N[0].p}])<=0)&&lost.some(o=>near(q,o)));if(!via)break;via.done=1;made++;
  // on top of the frame if there is room, as close to where the hookup was as can be
  const b=via.b,[nx,ny,nz]=fdim(b),v0=via.m.vx[0];let best=v0,bs=1e9;for(let x=0;x<nx;x++)for(let y=0;y<ny;y++){const v=[x,y,nz-1],d=Math.hypot(x-v0[0],y-v0[1]);if(d<bs&&!modFit(b,'relay',[v],-1)){bs=d;best=v}}
  b.mods.push({k:'relay',vx:[best],face:-1,ghost:0,paid:1,wp:1,p:0});frameCalc(b)}
 pnetT=0;toast('Power hookups are gone: cables now come by themselves. '+n+' of them went back to the HQ as parts'+(made?', and '+made+' became relays to keep your machines running':''),1)}
{const _a=svApply;svApply=function(){PW_OLD.length=0;const r=_a.apply(this,arguments);pwAdopt();return r}}
