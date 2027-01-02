// ---------- solar panel, wind turbine, storms (v3.75) ----------
// [gospel] (user, Dec 28 to Jan 2): free but unsteady, weak for their size, dependent on place. Solar: rises above the roof, opens like a flower by day, follows the sun; three petals that fold flat. Wind: an upright drum whose blades open when there is wind,
// half a fuel generator at its best, "reduced performance with blocking stuff near it horizontally, including modules within its own frame", and every region has its own wind. Storms: rare, a minute or two, full wind and no sun. Both raise Threat less than a generator (they make no smoke).
// Which region has which wind, all numbers, the shade and how storms look and sound are Claude's [slop].
// Nothing here is saved or sent: sun, wind and storms follow from the clock and the map's seed, so they are the same for everybody in a shared game; what stands in the way is looked up again every few seconds (WEA.of).
// Models: 99-sunw-data.js, pictures tx/sunw_*, made by models/solar_wind (README there says how the parts are put together). The rise and the unfolding use the clock of 99-popup.js (puP).
const WEA={solar:10,wind:20,shade:30,near:8,block:1200,odds:.5,ramp:15,low:.06,cut:.1,now:0,force:null,of:new WeakMap(),told:-1,dir:0,t:-1}; // MW at best; metres looked at for shade and for what breaks the wind; storms: one may come in every block of so many seconds; sun height and wind below which they close
Object.assign(MOD,{
 solar:{n:'Solar panel',v:[[0,0,0],[1,0,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],cost:{fe:4,cu:6,ic:2,gear:2},rule:'top',c:'#fdd343',d:'Top layer, under open sky. Rises and opens by day, folds away at night and in storms. Up to '+WEA.solar+' MW at noon, without fuel or cooling. Shade from cliffs and tall machines costs power. Batteries carry you through the night.'},
 wind:{n:'Wind turbine',v:CUBE,cost:{fe:6,gear:3,wire:6,motor:1},c:'#fdd343',d:'Needs no roof, fuel or cooling. Up to '+WEA.wind+' MW in a strong wind. Anything beside it within '+WEA.near+' m breaks the wind, also modules in its own frame. Every region has its own wind.'}});
MOD.wind.or=[CUBE.map(v=>v.slice())];{let v=MOD.solar.v.map(q=>q.slice());MOD.solar.or=[];for(let i=0;i<4;i++){MOD.solar.or.push(MODNORM(v));v=v.map(MODROT.rz)}}
TXV.solar=MOD.solar.v;TXV.wind=CUBE;WK_LOOP.wind='m_fan';
for(const k of['solar','wind']){WORK[k]=1;PW_GIVE[k]=1;SCR_BAD[k]=1;MODS.push(k);MC[k]=hx(MOD[k].c);BM_ICON.push(k);BM_FAM.find(f=>f.n==='Power').k.push(k);BM_SUB.Power.find(s=>s[0]==='Generators')[1].push(k)}
{const _f=modFit;modFit=function(b,k,vx,face){return _f(b,k,vx,face)||(k==='solar'&&drRoof((b.x+b.fw/2)*S,(b.y+b.fh/2)*S)?'Needs open sky above it':null)}}
// ---------- storms and wind ----------
const weaC=v=>v<0?0:v>1?1:v,weaS=v=>{v=weaC(v);return v*v*(3-2*v)};
const weaR=(n,k)=>{let h=Math.imul((mapSeed|0)^Math.imul(n+1,374761393)^Math.imul(k+1,668265263),1274126177);h=Math.imul(h^h>>>15,-2048144777);h^=h>>>13;h=Math.imul(h,-1028477387);return((h^h>>>16)>>>0)/4294967296};
// the storm of a block of time: [start, length] or null. None in the first block
function weaPlan(n){return n<1||weaR(n,1)>=WEA.odds?null:[n*WEA.block+40+weaR(n,2)*(WEA.block-200),60+60*weaR(n,3)]}
// how strong the storm is, 0 .. 1
function weaStorm(t){if(WEA.force!==null)return WEA.force;const p=weaPlan(Math.floor(t/WEA.block));return p?weaS(Math.min(t-p[0],p[0]+p[1]-t)/WEA.ramp):0}
// slow noise, 0 .. 1, a new value every p seconds
const weaN=(t,p,k)=>{const n=Math.floor(t/p),f=weaS(t/p-n),a=weaR(n,k);return a+(weaR(n+1,k)-a)*f};
// wind of each region, 0 .. 1: [home, Parasol Reef weak swells, Giants' Rest strong slow swells, Glass Surf sudden gusts, Brine Stairs stronger at night, Lodestone Thicket gusts, Ember Columns stronger at night]
const WEA_W=[(t,d)=>.25+.5*weaN(t,70,10),(t,d)=>.1+.3*weaN(t,80,11),(t,d)=>.45+.55*weaN(t,110,12),(t,d)=>.12+.88*weaS((weaN(t,13,13)-.55)*6),(t,d)=>.9-.65*d+.1*weaN(t,50,14),(t,d)=>.2+.7*weaS((weaN(t,24,15)-.4)*3),(t,d)=>.95-.7*d+.05*weaN(t,40,16)];
const WEA_SAY=['slow swells','weak swells','strong slow swells','sudden gusts','stronger at night','gusts','stronger at night'],WEA_SUN=[1,.35,1,1,1,.8,.85];
// shares of the regions at a tile: [home, 1 .. 6]
function weaReg(x,y){const w=rgW(x,y),o=[1];for(let n=1;n<=RG_N;n++){o[n]=w[n]||0;o[0]-=o[n]}o[0]=Math.max(0,o[0]);return o}
const weaMix=(w,f)=>w.reduce((a,v,i)=>v>0?a+v*f(i):a,0);
let weaSunT=-1,weaSunV=null;const weaSun=()=>{if(weaSunT!==time){weaSunT=time;weaSunV=skyState(time)}return weaSunV};
const weaWind=w=>{const s=weaStorm(time),d=weaC(weaSun().day),v=weaMix(w,i=>WEA_W[i](time,d));return v+(1-v)*s};
// ---------- what stands in the way ----------
// is something solid at x, z, true height y? me: the frame, m: the module that asks, occ: what fills the frame's slots
function weaSolid(x,yT,z,me,m,occ){const y=yT-gY(x,z);if(y<0)return true;const u=x-me.x*S,v=z-me.y*S,h=y-(me.up||0),D=fdim(me);if(u>=0&&v>=0&&u<D[0]&&v<D[1]&&h>=0&&h<D[2]){const o=occ.get([Math.floor(u),Math.floor(v),Math.floor(h)].join());return!!o&&o!==m&&!o.ghost}
 if(stShot(x,y,z,me))return true;const i=Math.floor(z/S)*W+Math.floor(x/S);if((rock.get(i)||nodeB.has(i))&&y<terrH(x,z))return true;const g=grid.get(i);if(!g||g===me||BELTY[g.t]||g.ghost)return false;if(g===hq)return y<BH.hq;
 if(FR[g.t]){const q=y-(g.up||0);if(q<0)return legAt(g,x,z);if(q>=fdim(g)[2])return false;const o=fOcc(g).get([Math.floor(x-g.x*S),Math.floor(z-g.y*S),Math.floor(q)].join());return!!o&&!o.ghost}return y<BH[g.t]}
// how far to the first thing that way, or 1e9
function weaRay(p,d,from,to,st,me,m,occ){for(let s=from;s<=to;s+=st)if(weaSolid(p[0]+d[0]*s,p[1]+d[1]*s,p[2]+d[2]*s,me,m,occ))return s;return 1e9}
const weaMid=(b,m)=>{let x=0,y=0,z=1e9,n=0;const c=i=>{const q=m.vx.map(v=>v[i]);return(Math.min(...q)+Math.max(...q)+1)/2};return[b.x*S+c(0),(b.up||0)+Math.min(...m.vx.map(v=>v[2])),b.y*S+c(1)]};
// 1 = free all round, 0 = walled in. Sixteen ways, at two heights; the nearer, the worse
function weaOpen(b,m,occ){const p=weaMid(b,m),y0=p[1]+gY(p[0],p[2]);let s=0;for(const h of[.6,1.5])for(let i=0;i<16;i++){const a=(i+.5)*PI/8,d=weaRay([p[0],y0+h,p[2]],[Math.cos(a),0,Math.sin(a)],1.05,WEA.near,.5,b,m,occ);if(d<1e9)s+=1-Math.max(0,d-1.5)/WEA.near}return 1-s/32}
// share of the open panel that lies in the shade when the sun stands at u
function weaShade(b,m,occ,u,n){const p=weaMid(b,m),y=p[1]+gY(p[0],p[2])+2.9;let s=0;for(let i=0;i<n;i++){const a=i*2*PI/3;if(weaRay([p[0]+(n>1?.6*Math.cos(a):0),y,p[2]+(n>1?.6*Math.sin(a):0)],u,.3,WEA.shade,.6,b,m,occ)<1e9)s++}return s/n}
const WEA_DAY=[.07,.15,.25,.35,.43].map(t=>{const a=t*PI*2;return nrm3([Math.cos(a)*.75,Math.sin(a)*.85,.35+.2*Math.sin(a*.5)])}); // the sun through the day, as in skyState (07-gl.js)
const weaHigh=u=>weaC(u[1]/.85);
// what is known about one: {w regions, open, sh shade now, dsh shade over the day}
function weaOf(b,m){let o=WEA.of.get(m);if(o&&o.vx===m.vx&&o.x===b.x&&o.y===b.y&&time>=o.t&&time<o.t+o.n)return o;const occ=fOcc(b);o={vx:m.vx,x:b.x,y:b.y,t:time,n:2+2*Math.random(),w:o&&o.x===b.x&&o.y===b.y?o.w:weaReg(b.cx,b.cy)};
 if(m.k==='wind')o.open=weaOpen(b,m,occ);else{const u=weaSun().sun;o.sh=u[1]>WEA.low?weaShade(b,m,occ,u,3):0;let g=0,a=0;for(const q of WEA_DAY){g+=weaHigh(q);a+=weaHigh(q)*weaShade(b,m,occ,q,1)}o.dsh=a/g;o.sky=weaMix(o.w,i=>WEA_SUN[i])}WEA.of.set(m,o);return o}
// 0 .. 1 of its best right now
const weaF=(b,m)=>{const o=weaOf(b,m);return m.k==='wind'?weaWind(o.w)*o.open:weaHigh(weaSun().sun)*(1-o.sh)*o.sky*(1-weaStorm(time))};
const weaUp=(b,m)=>!m.ghost&&!m.ko&&!b.ghost&&!b.off&&weaSun().sun[1]>WEA.low&&weaStorm(time)<.3; // the panel is open: 99-popup.js asks
{const _u=frameUpd;frameUpd=function(b,dt){_u.apply(this,arguments);for(const m of b.fx.work){if(m.k!=='solar'&&m.k!=='wind')continue;let f=b.off?0:weaF(b,m);if(m.k==='solar'){const p=puP(b,m);f*=p>.97?1:0}else if(f<WEA.cut*.5)f=0;
  m.mw=f*WEA[m.k]*m.mult*BOON.pow;m.on=m.mw>.05;if(m.on){b.fsup+=m.mw;b.work=true}}}}
// ---------- words ----------
const weaMW=v=>(v<9.95?Math.round(v*10)/10:Math.round(v))+' MW';
function weaWhy(b,m){const n=MOD[m.k].n+': ';if(m.k==='wind'){const o=weaOf(b,m);return n+(o.open<.3?'too much stands around it':'calm, its blades are closed')}return n+(weaStorm(time)>=.3?'folded, a storm is passing':weaSun().sun[1]<=WEA.low?'folded for the night':weaOf(b,m).sh>.9?'in the shade':'opening')}
const weaOnly=b=>!!b.fx&&b.fx.work.length>0&&b.fx.work.every(m=>m.k==='solar'||m.k==='wind');
{const _i=vmIdle;vmIdle=function(b,m){return m.k!=='solar'&&m.k!=='wind'?_i(b,m):m.on||b.off||!weaOnly(b)?null:weaWhy(b,m)};
 const _w=vmWhy;vmWhy=function(b){const w=_w(b);if(!w||b.ghost||b.off||!weaOnly(b)||b.fx.work.some(m=>m.on)||w[0]==='idle')return w;if(!(b.npf>0)&&pwMiss(b,pwSources(b))>0)return w;return['idle','Waiting for '+[...new Set(b.fx.work.map(m=>m.k==='solar'?'sun':'wind'))].join(' and '),[...new Set(b.fx.work.map(m=>weaWhy(b,m)))].join('. ')+'.']}}
// what it would give in this place
function weaTell(b,m){const o=weaOf(b,m),pc=v=>Math.round(v*100)+'%';if(m.k==='wind'){const r=o.w.indexOf(Math.max(...o.w));return`up to ${weaMW(WEA.wind*o.open)} here, now ${weaMW(weaF(b,m)*WEA.wind)} · ${o.open>.97?'free all round':pc(1-o.open)+' blocked'} · ${WEA_SAY[r]}`}
 return`${weaMW(WEA.solar*o.sky*(1-o.dsh))} at noon here, now ${weaMW(weaF(b,m)*WEA.solar)}${o.dsh>.02?' · '+pc(o.dsh)+' shade over the day':''}${o.sky<.9?' · weak light in this region':''}`}
{const _p=framePanel;framePanel=function(b){let h=_p(b);if(b.ghost||!b.fx)return h;for(const m of b.mods)if((m.k==='solar'||m.k==='wind')&&!m.ghost)h+=`<div class="lbl">${MOD[m.k].n}</div><div>${m.ko?'Knocked out':(m.on?'Makes '+weaMW(m.mw||0):weaWhy(b,m).split(': ')[1].replace(/^./,c=>c.toUpperCase()))+' · '+weaTell(b,m).replace(/, now [\d.]+ MW/,'')}</div>`;return h};
 let was=null,txt='',far=0,tt=-9;const _o=overlay;overlay=function(T){_o(T);if(!grid||!started||over||P.dead>0||tool!=='module'||modK!=='solar'&&modK!=='wind')return;const c=modAim;if(!c||!c.vx||c.err)return;
  const key=c.b.x+','+c.b.y+modK+c.vx.join();if(key!==was||time>tt+.5||time<tt){was=key;tt=time;const m={k:modK,vx:c.vx};txt=weaTell(c.b,m);far=pwMiss(c.b,pwSources(c.b),1)}
  rich([{i:'pow'},txt],VW/2,VH/2+50,'#ffd23a');if(far>0)rich([{i:'pow'},'Out of power range: '+pwFar(far)+', build a relay near it'],VW/2,VH/2+74,'#ff8a7a')}}
// ---------- the storm: toast, air, sky, wind you hear, blown dust ----------
{const _s=step;step=function(dt){_s(dt);if(over||!grid)return;const n=Math.floor(time/WEA.block),s=weaStorm(time);if(s>.02&&WEA.now<=.02&&WEA.told!==n){WEA.told=n;toast('A storm is coming: strong wind and no sun for a minute or two')}WEA.now=s};
 const _n=newGame;newGame=function(){WEA.told=-1;WEA.now=0;return _n.apply(this,arguments)};
 stormHz=()=>started&&grid?weaStorm(time)*48:0;
 const _k=skyState;skyState=function(T){const K=_k(T),s=started&&grid?weaStorm(time):0;if(s<.004)return K;K.LC=K.LC.map(v=>v*(1-.6*s));K.zen=K.zen.map((v,i)=>v*(1-.45*s)+[.05,.045,.04][i]*s*K.day);K.hor=K.hor.map(v=>v*(1-.35*s));return K};
 const _f=fgWorld;fgWorld=function(){_f();const s=weaStorm(time);sndLoop('storm','w_day',s>.02,{vol:3.2*Math.sqrt(s)*(hqBay()?.5:1),rate:.72,fade:1.5})};
 const _r=render;render=function(T,rdt){_r(T,rdt);const s=started&&!over&&!paused&&grid?weaStorm(time):0;if(s<.05||!zhReady()||zhR()>s*1.1*Math.min(3,rdt*60))return;const a=weaR(Math.floor(time/WEA.block),4)*2*PI,x=P.x-Math.cos(a)*9+zhV(26),z=P.z-Math.sin(a)*9+zhV(26),v=9+zhR()*6;
  zhSp('dust','b',[x,P.y+.3+zhR()*3,z],[Math.cos(a)*v,.3+zhV(.8),Math.sin(a)*v],.5+zhR()*.8,zhDim([.62,.56,.48]),.16+.12*s,1+zhR()*.8,false,1.6,.15)}}
// ---------- looks ----------
const SUWK={};try{if(gl&&TXR.P&&typeof SUWM!=='undefined'){setInit('sunw',SUWM,SUWB64,SUWK,'solar and wind');for(const[k,a,b]of[['solar','solar0','solarn'],['wind','wind0','windr']]){TXR.vao[k+'0']=TXR.vao[SUWK[a]];TXR.vao[k+'1']=TXR.vao[SUWK[b]];TXM[k]={m:[SUWM[a],SUWM[b]]};TXL.of[k]='sunw';Object.defineProperty(TXR.tex,k,{get:()=>TXR.tex.sunw,enumerable:false})}}}catch(e){console.error('solar and wind models off:',e)}
// every part that moves, put(key, matrix). p: how far out, 0 .. 1; tx, ty: the tilt towards the sun. Returns the neck, which the caller draws
const weaE=x=>{x=weaC(x);return x*x*x*(x*(6*x-15)+10)};
function weaSolar(A,p,tx,ty,put){const t=p*3.4,r=weaE(t/1.8),f=weaE((t-1.5)/1.9),zc=1.57+1.15*r,top=zc-.51,k=weaS((p-.6)/.4),O=[0,0,0];put(SUWK.solarm,txAdd(A,[1,.5,1.06+(top-1.06)*.5-.035]));const N=txAdd(A,[1,.5,top]);put(SUWK.solara,N);
 const H=txAdd(txSpin(txSpin(txAdd(A,[1,1,zc-.16]),1,O,ty*k),0,O,tx*k),[0,0,.16]);put(SUWK.solarh,H);for(let i=0;i<3;i++)put(SUWK.solarp,txAdd(txSpin(txAdd(txSpin(H,2,O,i*2*PI/3),[0,.4675,.032]),0,O,(1-f)*PI),[0,0,-.032]));return N}
function weaDrum(A,a,o,put){const O=[0,0,0],D=txAdd(txSpin(A,2,[1,1,0],a),[1,1,0]);for(let k=0;k<8;k++)put(SUWK[k%4?'windb':'windy'],txSpin(txAdd(txSpin(D,2,O,k*PI/4),[.65,0,0]),2,O,o*.9076));return D}
// the tilt that turns the panel to the sun, in the module's own space
function weaTilt(A,u){const l=[0,1,2].map(c=>{const n=Math.hypot(A[c*3],A[c*3+1],A[c*3+2])||1;return(A[c*3]*u[0]+A[c*3+1]*u[1]+A[c*3+2]*u[2])/n});return[Math.max(-.59,Math.min(.14,Math.asin(Math.max(-1,Math.min(1,-l[1]))))),Math.max(-.6,Math.min(.6,Math.atan2(l[0],Math.max(.01,l[2]))))]}
{let L=null;const _l=txLook;txLook=(b,m)=>{if(m.k!=='solar'&&m.k!=='wind')return _l(b,m);L=[m,b,m.ko?0:m.on?1:.06,m.on?2:0,m.hit>0||b.hit>0?.55:0];return[L[2],L[3]]};
 const _t=txTurn;txTurn=(m,A,T)=>{if(m.k!=='solar'&&m.k!=='wind')return _t(m,A,T);const q=!TXG&&L&&L[0]===m?L:null,b=q&&q[1],ls=m.ko?3:q?q[3]:0,put=(k,B)=>txPut(k,B,m.ko?.35:1,q?q[2]:.06,q?q[4]:0,ls),dt=paused||!q?0:Math.max(0,Math.min(.1,T-(m._t??T)));if(q)m._t=T;
  if(m.k==='wind'){const w=q&&!m.ko&&!b.off?weaWind(weaOf(b,m).w)*(.35+.65*weaOf(b,m).open):0,o=w>WEA.cut*.7;m._o=Math.max(0,Math.min(1,(m._o||0)+(o?dt:-dt)/1.6));m._w=(m._w||0)+((o?1+w*6.5:0)-(m._w||0))*Math.min(1,dt*.7);m._a=((m._a||0)-m._w*dt)%(2*PI);return weaDrum(A,m._a,weaS(m._o),put)}
  const p=q&&!m.ko?puP(b,m):0,g=p>.6?weaTilt(A,weaSun().sun):[0,0],e=Math.min(1,dt*1.3);m._tx=(m._tx||0)+(g[0]-(m._tx||0))*e;m._ty=(m._ty||0)+(g[1]-(m._ty||0))*e;return weaSolar(A,p,m._tx,m._ty,put)}}
