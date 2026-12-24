// ---------- farming (v2.25) [gospel: farming; everything about how it works is Claude's] ----------
// The plants of this planet gather minerals. A grow bed (bed) grows one of three kinds, over and over, from a single seed, and hands over what the plant gathered: slow, but endless and without smoke.
// It drinks from its frame's pipes, grows by daylight, and at night under its lamps if the frame has power. Dry or dark it only stands still, nothing dies.
// Seeds come from wild plants (hit one a few times with the Zapper) and now and then from a harvest. m.cr = the seed that grows in a bed, m.p = how far it is (1 = ripe), m.n = harvests so far. All three are saved.
const FARM={day:.35,mw:4,every:4,keep:3,hits:3,see:60}; // daylight a plant needs, MW of the lamps, harvests to a new seed, seeds a machine holds back, hits for a wild plant, metres from which crops are drawn
// seed -> what it gives, how many a harvest, seconds to grow, water for that, plant of 16-grass.js it comes from, its look-alike at home that has no seeds, where to look instead, meshes
const CROP={sdp:{n:'Lantern pods',out:'sap',k:6,t:60,w:10,wild:'polyp',dry:'bulb',at:'The pale bubbles on the ground of Parasol Reef do',m:'pod'},sdm:{n:'Coil moss',out:'co',k:6,t:60,w:10,wild:'coil',m:'moss'},sdg:{n:'Glass needles',out:'quartz',k:4,t:60,w:10,wild:'tide',dry:'needle',at:'The glass blades on the ground of Glass Surf do',m:'glass'}};
MOD.bed={n:'Grow bed',v:SLAB,cost:{fe:8,cu:4,gear:2},rule:'top',c:'#b5560c',d:'Top layer. Grows sap, copper ore or quartz from one seed, forever and without smoke. Drinks 10 water a minute from the pipes of its frame. Grows by daylight; at night its lamps need a power hookup and 4 MW. Shoot wild plants with the Zapper to get seeds.'};
MOD.bed.or=[SLAB.map(v=>v.slice())];WORK.bed=1;TXV.bed=SLAB;TXFRONT.bed=1;MODS.push('bed');MC.bed=hx(MOD.bed.c);BM_ICON.push('bed');BM_FAM.find(f=>f.n==='Production').k.push('bed');FLU.bed={us:['water']};
const fmBeds=b=>b.mods?b.mods.filter(m=>m.k==='bed'&&!m.ghost&&!m.ko):[],fmSeeds=b=>Object.keys(CROP).reduce((s,k)=>s+(b.st[k]||0),0);
let fmDayT=-1,fmDayV=1;const fmDay=()=>{if(fmDayT!==time){fmDayT=time;fmDayV=skyState(time).day}return fmDayV>FARM.day};
// ---------- what goes in and out ----------
{const _c=frameCalc;frameCalc=function(b){_c(b);for(const m of fmBeds(b))if(m.cr)b.fx.prod.add(CROP[m.cr].out)};
 // seeds stay in the machine, unless its output ports are set to send them
 const _u=frameUses;frameUses=function(b){const u=_u(b);if(fmBeds(b).length)for(const k in CROP)if(b.fout!==k)u.add(k);return u};
 // a belt can bring a seed for each empty bed, no more
 const _t=frameTakes;frameTakes=function(b,k){if(CROP[k]&&!b.ghost&&b.fx){const L=fmBeds(b);if(L.length){const tr=lfTransit(b);let n=fmSeeds(b);if(tr)for(const i in CROP)n+=tr[i]||0;if(n>=L.filter(m=>!m.cr).length)return false}}return _t(b,k)}}
// ---------- planting ----------
const fmHave=(b,k)=>(b.st[k]||0)+(pack[k]||0)+(nearHQ()?inv[k]||0:0);
function fmPlant(b,m,k){if(!CROP[k]||!(fmHave(b,k)>0))return false;fmDig(b,m);if(!stTake(b,k)){if(pack[k]>0){if(!--pack[k])delete pack[k]}else inv[k]--}
 m.cr=k;m.p=0;m.n=0;frameCalc(b);return true}
// the seed comes back; what was growing is lost
function fmDig(b,m){if(!m.cr)return;if(!packAdd(m.cr,1))inv[m.cr]=(inv[m.cr]||0)+1;m.cr=null;m.p=0;m.n=0;frameCalc(b)}
{const _g=modGrind;modGrind=function(b,m){if(m.k==='bed')fmDig(b,m);return _g.apply(this,arguments)};
 // holding the Zapper on a machine with an empty bed plants the seed you carry most of, as it loads ammo into a gun
 const best=b=>{const o=b.mods&&!b.ghost&&b.fx&&fmBeds(b).some(m=>!m.cr)?Object.keys(CROP).filter(k=>pack[k]>0).sort((p,q)=>pack[q]-pack[p]):[];return o[0]||null};
 const _n=frameNeedsWork;frameNeedsWork=b=>_n(b)||!!best(b);
 const _w=modWeld;modWeld=function(b,dt){if(_w.apply(this,arguments))return true;const k=best(b);if(!k)return false;fmPlant(b,fmBeds(b).find(m=>!m.cr),k);toast(CROP[k].n+' planted');return true};
 const _s=setOpt;setOpt=function(b,k,v){if(k==='seeds'){for(const i in CROP)while(b.st[i]>0&&packAdd(i,1))stTake(b,i);return}
  if(!/^cr\d+$/.test(k))return _s(b,k,v);const m=fmBeds(b)[+k.slice(2)];if(!m||m.cr===v)return;if(!v)fmDig(b,m);else if(!fmPlant(b,m,v))toast('No '+IT[v].n.toLowerCase()+' here',1)}}
// ---------- growing ----------
{const _u=frameUpd;frameUpd=function(b,dt){
  // a seed in store plants itself, before an output port can send it away
  if(!b.off)for(const m of b.fx.work)if(m.k==='bed'&&!m.cr){const k=Object.keys(CROP).find(k=>b.st[k]>0);if(k){stTake(b,k);m.cr=k;m.p=0;m.n=0;frameCalc(b);break}}
  _u.apply(this,arguments);if(b.off)return;const F=b.fx,pw=F.power&&!(F.sw&&!swOK(b))?b.npf??0:0;
  for(const m of F.work){if(m.k!=='bed')continue;m.on=false;m._lit=false;if(!m.cr)continue;
   const C=CROP[m.cr];if(m.p>=1){if(!stAdd(b,C.out,C.k))continue;m.p=0;m.n=(m.n||0)+1;if(m.n%FARM.every===0&&(b.st[m.cr]||0)<FARM.keep)stAdd(b,m.cr)}
   const day=fmDay(),q=Math.min(1-m.p,dt/C.t*m.mult*(day?1:pw));if(!(q>0)||!flHas(b,'water'))continue;
   const g=flTake(b,q*C.w,'water')/C.w;if(!(g>0))continue;m.p+=g;if(m.p>.99999)m.p=1;m.on=true;b.work=true;if(!day){m._lit=true;b.fpw+=FARM.mw}}}}
// ---------- wild plants ----------
const FMW={x:0,z:0,n:0,t:-1e9,said:-1e9};
// takes plant kind k at x, z out of the world until the game is loaded again
function fmPick(k,x,z){const c0=Math.floor(x/CM),r0=Math.floor(z/CM);for(let v=r0-1;v<=r0+1;v++)for(let u=c0-1;u<=c0+1;u++){const c=chunks.get(chK(u,v)),A=c&&c.fl&&c.fl[k];if(!A)continue;
  for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-x)<.002&&Math.abs(A[i+1]-z)<.002&&A[i+3]>0){A[i+3]=0;floraAt=[1e9,1e9];return true}}return false}
// a Zapper bolt has hit a plant (64-zap-hits.js)
function fmHit(p){const w=FLORA[p.k].k,s=Object.keys(CROP).find(k=>CROP[k].wild===w||CROP[k].dry===w);if(!s)return;const C=CROP[s],say=t=>{if(time<FMW.said+12&&time>=FMW.said)return;FMW.said=time;toast(t)};
 if(C.dry===w){say('These plants carry no seeds. '+C.at);return}
 if(FMW.x!==p.x||FMW.z!==p.z||!(time-FMW.t<8&&time>=FMW.t)){FMW.x=p.x;FMW.z=p.z;FMW.n=0}FMW.t=time;if(++FMW.n<FARM.hits)return;
 if(packRoom(s)<1){say('Backpack full');return}if(!fmPick(p.k,p.x,p.z))return;packAdd(s,1);FMW.n=0;FMW.said=time;toast(IT[s].n+' found. Plant it in a grow bed')}
// ---------- looks: meshes 97-farm-data.js, pictures tx/farm_* (models/farm) ----------
const FMK={};try{if(gl&&TXR.P){setInit('farm',FMM,FMB64,FMK,'grow beds');const H={};for(const k in CROP){ITK[k]=FMK[k];H[k]=FMM[k]}fabHeights(H,FMB64);TXR.vao.bed0=TXR.vao[FMK.m_bed];TXL.of.bed='farm';TXM.bed={m:[FMM.m_bed,[0,0]]};Object.defineProperty(TXR.tex,'bed',{get:()=>TXR.tex.farm,enumerable:false})}}catch(e){console.error('farm models off:',e)}
{const _l=txLook;txLook=(b,m)=>m.k==='bed'?[m._lit?1:.04,m.on?2:m.cr?0:1]:_l(b,m);
 const _f=frame3;frame3=function(b,T){_f(b,T);if(!GH&&!b.ghost&&b.mods&&b.fx)for(const m of b.mods)if(m.k==='bed'&&m.cr&&!m.ghost)fmDraw(b,m,T)}}
// six plants a bed: the young shape grows, then the ripe one takes over and starts to glow
function fmDraw(b,m,T){if(!txOK('farm')||!txR(b,m)||(b.cx*S-P.x)**2+(b.cy*S-P.z)**2>FARM.see**2)return;const{R,cb,cw}=txR(b,m),C=CROP[m.cr],p=m.p||0,ripe=p>.8,s=ripe?.8+.2*(p-.8)/.2:.25+.7*p/.8,key=FMK['m_'+C.m+(ripe?1:0)],hit=b.hit>0?.55:0,x0=b.x*S,z0=b.y*S,y0=.05+(b.up||0);
 for(let i=0;i<6;i++){const c=[i&1?1.48:.52,.36+.64*(i>>1),.46],q=rv(R,c.map((v,j)=>v-cb[j])).map((v,j)=>v+cw[j]),r=hash(b.x*31+b.y*17+i*7+m.vx[0][0]),a=r*6.283,k=s*(.8+.16*hash(i*13+b.x)),w=Math.sin(T*1.3+r*6+b.x)*.03,x=Math.cos(a)*k,z=Math.sin(a)*k;
  txPut(key,[x,0,z,-z,0,x,w*k,k,w*.6*k,x0+q[0],y0+q[2]*.94,z0+q[1]],m.ko?.4:1,m.ko?0:ripe?.04+.16*(p-.8)/.2:0,hit,0)}}
// ---------- panels, screens, the Power view ----------
{const _p=framePanel;framePanel=function(b){const h=_p(b);if(b.ghost||!b.fx)return h;const L=fmBeds(b);if(!L.length)return h;
  return L.map((m,i)=>{const C=CROP[m.cr],o=Object.keys(CROP).filter(k=>k===m.cr||fmHave(b,k)>0).map(k=>[k,ic(k)+' '+CROP[k].n]);if(m.cr)o.push(['','Dig up']);
   return `<div class="lbl">Grow bed${L.length>1?' '+(i+1):''}${C?': '+Math.round(C.k*60/C.t*m.mult)+' '+IT[C.out].n.toLowerCase()+' a minute':''}</div>`+(o.length?seg('cr'+i,o,m.cr||'-').replace('class="seg"','class="seg" style="flex-wrap:wrap"'):'<div style="color:#ffc24a">No seeds. Shoot wild coil moss near ore with the Zapper</div>')}).join('')+(fmSeeds(b)?seg('seeds',[['1','Take '+fmSeeds(b)+' seed'+(fmSeeds(b)>1?'s':'')]],''):'')+h};
 const _i=vmIdle;vmIdle=function(b,m){if(m.k!=='bed')return _i(b,m);if(m.on)return null;const n=MOD.bed.n;return !m.cr?n+': needs a seed. Hold the Zapper on it with one in your backpack':m.p>=1?n+': storage is full. Belt its products away from an output port':!flHas(b,'water')?n+': no water. '+(flLive(b,'pport').length?'Its pipes are empty':'Fit a pipe port and lay a pipe'):!fmDay()&&!(b.npf>0&&b.fx.power)?n+': too dark. It grows again by day, or at night with a powered hookup':null};
 // without power a bed still works by day
 const _w=vmWhy;vmWhy=function(b){const w=_w(b);if(!w||w[0]!=='bad'||!b.fx||!b.fx.work.length||b.fx.work.some(m=>m.k!=='bed')||!b.fx.work.some(m=>m.on))return w;return['good','Grows by daylight','At night its lamps need power. '+w[1]+'.']};
 const _g=pgItem;pgItem=function(b,m){return m.k==='bed'&&!m.ghost&&!m.ko?m.cr?CROP[m.cr].out:null:_g(b,m)};
 const _s=scrGoods;scrGoods=function(b){const o=_s(b);for(const m of b.fx.work)if(m.k==='bed'&&m.cr)o.push({k:CROP[m.cr].out,p:m.p||0,on:!!m.on});return o}}
