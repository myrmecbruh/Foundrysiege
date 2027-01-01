// ---------- drones that were shot down: tow the wreck home, repair it there ----------
// [gospel] (user, Dec 31): "What happens when drones die? I think i want them to be fixable wrecks like frames"; (card, Jan 1) "Tow it home first: another drone drags the wreck to the Anvil, where it is repaired for half its parts. Slower, but you never go out yourself."
// All the rest is [slop]: who goes (the nearest one without work, before hauling), half speed while towing, full health and half a charge after the repair, as long as building it takes, and that what it carried lies beside it. Its modules come back with it, knocked-out ones stay knocked out.
// CW.W: the wrecks. {wk 1, id, k, x, z, l, h, mods, mg, t0 when it fell, by = id of the drone that tows it, ax, az, ah where that began, hm 1 beside the HQ, pd 1 its parts are paid, p how far the repair is}. No new models: it is the drone itself, sooty (the shader's own damage, lampS 10 and up), tilted and burning (fire and smoke: 58-wrecks.js).
// The drone that tows holds d._tow; the wreck follows the crumbs (_tr) of its way, so it never cuts a corner. A guest works that out for itself (NT_W.cww in this file).
CW.W=[];
const WKD={v:.5,e:.5,max:40},wkM=d=>typeof LGT!=='undefined'&&LGT[d.k]||T3[d.k]||{by:.4},wkLen=d=>{const m=wkM(d);return m.by+(m.cart||0)};
const wkNeed=w=>{const r=CWT[w.k].rec,o={};if(r)for(const k in r.in)o[k]=Math.ceil(r.in[k]/2);return o},wkLack=w=>{const n=wkNeed(w),o={};for(const k in n)if((inv[k]||0)<n[k])o[k]=n[k]-(inv[k]||0);return o};
const wkMods=d=>JSON.parse(JSON.stringify(d.mods||[],(k,v)=>k[0]==='_'?undefined:v));
// a wreck counts as a drone without charge for the code that draws it
function wkNew(o){const w=cwDress({e:0,hp:0,v:0,ld:null,ord:null,hit:0,wk:1,mods:[],by:0,hm:0,pd:0,p:0,...o});return w}
cwWreck=function(d){CW.W.push(wkNew({id:d.id,k:d.k,x:d.x,z:d.z,l:d.l,h:d.h,mods:wkMods(d),mg:d.mg||0,pri:d.pri,pr:d.pr,bc:d.bc,t0:time}));if(CW.W.length>WKD.max)CW.W.shift();wfxBoom(d.x,cwH(d,d.x,d.z)+.5,d.z,.6);
 toast(cwNm(d)+' is a wreck. '+(CW.L.length?'Another drone tows it to the HQ for repair':'The HQ builds a new Imp to fetch it, it takes a moment'),1);return true};
function wkState(w){if(w.hm){if(w.pd)return'being repaired, '+Math.floor(w.p*100)+'%';const l=wkLack(w);return Object.keys(l).length?'its repair waits for '+Object.keys(l).map(k=>l[k]+' '+IT[k].n.toLowerCase()).join(', ')+' at the HQ':CW.L.length>=CW.max?'you have '+CW.max+' drones, as many as the HQ can guide':'about to be repaired'}
 return w.by?'on its way to the HQ for repair':!cwSafe(w.x,w.z)?'enemies are too near to fetch it':w._cw&&typeof w._cw.w==='string'?w._cw.w:'waits for a drone to tow it to the HQ'}
// ---------- towing ----------
const wkArm=d=>typeof bkArm==='function'&&bkArm(d)&&d.mg>0,wkFree=(o,w)=>!o.ord&&!o.rk&&!o.ld&&o.e>=.35&&!o._fl&&(!o._j||o._j.t==='park')&&(wkArm(o)||cwSafe(w.x,w.z));
function wkPick(d){let b=null,bs=1e9;for(const w of CW.W){if(w.hm||CW.L.some(o=>o!==d&&o._j&&o._j.w===w)||!(wkArm(d)||cwSafe(w.x,w.z)))continue;const s=Math.hypot(w.x-d.x,w.z-d.z);if(s>=bs||CW.L.some(o=>o!==d&&wkFree(o,w)&&Math.hypot(w.x-o.x,w.z-o.z)<s-1)||cwReach(w,cwPt(w))!==1)continue;bs=s;b=w}return b}
const wkLoose=d=>{const w=d._tow;d._tow=null;if(w){w.by=0;w._tr=null;w._sl=undefined}};
// the wreck follows d at the end of its hose
function wkPull(w,d){let T=w._tr;const e=T&&T[T.length-1];if(!e||Math.hypot(d.x-e[0],d.z-e[1])>3)T=w._tr=[[w.x,w.z,w.l],[d.x,d.z,d.l]];else if(Math.hypot(d.x-e[0],d.z-e[1])>.08)T.push([d.x,d.z,d.l]);
 const L0=wkLen(d)+wkLen(w)+.5;w._sl=Math.max(L0,Math.min(w._sl??9,Math.hypot(d.x-w.x,d.z-w.z)+.01)-.02)/* reeled in */;let left=w._sl,a=[d.x,d.z,d.l];for(let i=T.length-1;i>=0;i--){const b=T[i],l=Math.hypot(a[0]-b[0],a[1]-b[1]);if(l>=left){const t=left/l,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,m=Math.hypot(x-w.x,z-w.z),q=Math.atan2(d.z-z,d.x-x)-w.h;w.x=x;w.z=z;w.l=b[2];w.h+=Math.atan2(Math.sin(q),Math.cos(q))*Math.min(1,m*1.3);T.splice(0,i);return}left-=l;a=b}}
function wkTow(d,j,dt){const w=j.w,n=cwNm(w);if(!CW.W.includes(w)||w.hm||!(wkArm(d)||cwSafe(d.x,d.z)&&cwSafe(w.x,w.z))){cwEnd(d);return}
 if(!d._tow){d._s='driving to the wreck of '+n;if(Math.hypot(d.x-w.x,d.z-w.z)>2.4||Math.abs(STH*(d.l-w.l))>CW.lift){const g=cwGo(d,cwBy(cwPt(w),2),w.x,w.z,w);if(g===1){if(cwDrive(d,dt)){d._p=null;d._gk=null;d._ld=0}}else if(!g){w._cw={t:time,w:'No way there for a drone'};cwEnd(d)}return}
  d.v=0;d._rch=time+.2;if((d._ld=(d._ld||0)+dt)<.5)return;d._ld=0;cwStop(d);d._tow=w;w.by=d.id;w.ax=w.x;w.az=w.z;w.ah=w.h;w._tr=null;if(Math.hypot(d.x-P.x,d.z-P.z)<40)snd('p_item',{at:[w.x,STH*w.l+.5,w.z],rate:.7});return}
 d._s='towing '+n+' to the HQ';const by=cwBy(cwHQ(),2.6),g=cwGo(d,(x,y,l)=>by(x,y,l)&&!l&&cwG(x,y)===1&&!CW.W.some(o=>o.hm&&Math.hypot(o.x-(x+.5)*S,o.z-(y+.5)*S)<2),hq.cx*S,hq.cy*S,'tow');
 if(g===1&&!cwDrive(d,dt))return;if(!g){w._cw={t:time,w:'No way from there to the HQ for a drone'};cwEnd(d);d._w=2;return}w.hm=1;w.l=0;wkLoose(d);cwEnd(d)}
// ---------- repair ----------
function wkMend(w,dt){if(!w.pd){if(CW.L.length>=CW.max||Object.keys(wkLack(w)).length)return;const n=wkNeed(w);for(const k in n)inv[k]-=n[k];w.pd=1;w.p=0}
 w.p+=dt/Math.max(1,(CWT[w.k].rec||{}).tm||5);if(w.p<1)return;CW.W.splice(CW.W.indexOf(w),1);const d=cwDress({id:w.id,k:w.k,x:w.x,z:w.z,l:0,h:w.h,e:WKD.e,hp:1,ld:null,ord:null,mods:w.mods,mg:w.mg||0});for(const k of['pri','pr','bc'])if(w[k])d[k]=w[k];d.hp=d.mhp;d._cap=bkCap(d);d._idle=1;CW.L.push(d);toast(cwNm(d)+' is repaired');snd('c_frame',{at:[d.x,.6,d.z]})}
const wkPulls=()=>{for(const w of CW.W)if(w.by){const d=CW.L.find(d=>d.id===w.by);if(d){d._tow=w;wkPull(w,d)}}};
if(!CW_OFF){const _c=cwT;cwT=d=>{const c=_c(d);return d._tow?Object.assign(Object.create(c),{v:c.v*WKD.v}):c};
 const _t=cwThink;cwThink=function(d){if(CW.W.length&&!d.ld&&d.e>=.35){const w=wkPick(d);if(w){d._j={t:'tow',w};return}}_t(d)};
 const _j=cwJob;cwJob=function(d,j,dt){if(j.t==='tow')wkTow(d,j,dt);else _j(d,j,dt)};
 const _s=cwStep;cwStep=function(dt){_s(dt);if(!CW.W.length)return;for(const w of CW.W)if(w.by){const d=CW.L.find(d=>d.id===w.by);if(!d||!d._j||d._j.w!==w){if(d)d._tow=null;w.by=0;w._tr=null}}wkPulls();for(const w of CW.W.slice())if(w.hm)wkMend(w,dt)};
 const _n=cwStart;cwStart=function(){CW.W=[];return _n.apply(this,arguments)};
 const pack_=()=>CW.W.map(({id,k,x,z,l,h,mg,pri,pr,bc,t0,hm,pd,p,mods,by,ax,az,ah})=>({id,k,x,z,l,h,mg,pri,pr,bc,t0,hm,pd,p,mods:wkMods({mods}),by,ax,az,ah}));
 SV_W.cww=[()=>pack_().map(({by,ax,az,ah,...o})=>o),v=>{CW.W=(Array.isArray(v)?v:[]).filter(w=>w&&CWT[w.k]).map(w=>wkNew({...w,mods:(Array.isArray(w.mods)?w.mods:[]).filter(m=>m&&BKM[m.k])}))}];
// ---------- looks ----------
 // dark and hot while it lies there; the repair brings its paint back
 let CH=0,HT=0;const char=w=>1-(w.pd?w.p:0);
 const _r=cwRide;cwRide=function(d,A,D){if(!d.wk)return _r(d,A,D);const c=char(d),s=d.id*7.3+1,legs=wkM(d).feet||wkM(d).legs,B=wrPose(A,wrTurn(s,.13*c,.22*c),[A[9],A[10]+.2,A[11]],[0,-(legs?.16:.04)*c,0]);return B};
 // the claw that holds the wreck: of the mounts of body O the one that looks most its way. [which, where in the body's space]
 cwTowAt=function(d,O,mt,i0){const w=d._tow;if(!w||wkM(d).cart&&i0!==8)return null;const a=Math.atan2(d.z-w.z,d.x-w.x),l=wkLen(w)*.8,q=lgIn(O,[w.x+Math.cos(a)*l,gY(w.x,w.z)+cwH(w,w.x,w.z)+.5,w.z+Math.sin(a)*l]);let b=0,bs=-9;mt.forEach((m,i)=>{const s=m[1][0]*q[0]+m[1][1]*q[1]+.01*i;if(s>bs){bs=s;b=i}});return[b,q]};
 function wkDraw(w,T,rdt){const D=Math.hypot(w.x-P.x,w.z-P.z);if(D>190||!CW_DR[w.k])return;const c=char(w),I=(w.hm?.25:1)*wrHeat(w)*c,fl=.75+.25*Math.sin(T*9+w.id)*Math.sin(T*5.3+w.id),put=txPut;CH=1-.25*c;HT=(.01+.05*I*fl)*c;w._3t=0;w._g2=w._g6=null;w.v=w._tr2=0;w.hit=0;
  txPut=function(k,A,b,g,h,l,a,o){return put(k,A,b*CH,(g||0)*(1-c)+(.2+.7*I*fl)*c,HT,c>.03?10+.68*c:l,a,o)};try{const t=w._tr;w._tr=0;try{CW_DR[w.k](w,D,1)}finally{w._tr=t}}finally{txPut=put}
  if(D>150||paused)return;const y=cwH(w,w.x,w.z)+.55;if(w.pd){if(Math.random()<rdt*5)wfxSparks(w.x,y,w.z,8,3);return}// small flames and a thin column of smoke: a drone is no machine
  const e=w._e=w._e||{f:0,s:0};e.f+=rdt*9*I;while(e.f>1){e.f--;const h=wrR(.28,.5)*(.6+.6*I);wfxAdd(1,w.x+wrR(-.22,.22),y+h*.3,w.z+wrR(-.22,.22),wrR(-.08,.08),wrR(.25,.6),wrR(-.08,.08),wrR(.6,1),h,h*1.1,null)}
  e.s+=rdt*(1+2.5*I);while(e.s>1){e.s--;const g=wrR(.11,.2);wfxAdd(0,w.x+wrR(-.15,.15),y+.3,w.z+wrR(-.15,.15),wrR(-.1,.1)+.25,wrR(.9,1.5),wrR(-.1,.1)+.1,wrR(2.5,4.5),wrR(.22,.36),wrR(.9,1.5),[g,g*.96,g*.92])}if(Math.random()<rdt*.6*I)wfxSparks(w.x,y,w.z,6,3)}
 let last=0;const _d=cwDraw;cwDraw=function(T){const now=performance.now(),rdt=Math.min(.1,(now-last)/1000);last=now;if(typeof ntG==='function'&&ntG())wkPulls();for(const d of CW.L)if(d._tow&&(!CW.W.includes(d._tow)||d._tow.by!==d.id))d._tow=null;_d.apply(this,arguments);for(const w of CW.W)wkDraw(w,T,rdt)};
 const dot=(g,x,y,r)=>{g.fillStyle='#8a2f1c';g.strokeStyle='#ffb08a';g.lineWidth=1;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke()};
 const _m=minimap;minimap=function(){_m();if(grid)for(const w of CW.W)dot(mc,w.x/S*2,w.z/S*2,2)};
 const _g=mapDraw;mapDraw=function(){_g();const z=MP.z;for(const w of CW.W)dot(mapC,(w.x/S-MP.x)*z+VW/2,(w.z/S-MP.y)*z+VH/2,Math.max(4,Math.min(6,z)))};
 const _o=overlay;overlay=function(T){_o(T);if(!grid||!started||over||P.dead>0||!CW.W.length)return;const o=eye(),f=fwd();let b=null,bt=18;for(const w of CW.W){const y=gY(w.x,w.z)+cwH(w,w.x,w.z),t=raySph(o,f,[w.x,y+.45,w.z],.95);if(t>0&&t<bt&&(!aim.hit||t<aim.t+.8)){bt=t;b=[w,y]}}
  if(b){const q=projT(b[0].x,b[1]+1.35,b[0].z);if(q)rich(['Wreck of '+cwNm(b[0])+' · '+wkState(b[0])],q[0],q[1],'#ffb08a')}};
 // co-op: the list goes to the guests whole when it changes; while one is towed its place is where that began, the guest drags it along itself
 wkNet={get:()=>pack_().map(w=>{const r=v=>Math.round(v*50)/50,t=w.by;return{...w,x:r(t?w.ax:w.x),z:r(t?w.az:w.z),h:r(t?w.ah:w.h),l:t?0:w.l,p:Math.floor(w.p*10)/10,t0:Math.round(w.t0),ax:undefined,az:undefined,ah:undefined}}),
  set:v=>{CW.W=v.filter(w=>CWT[w.k]).map(q=>{const o=CW.W.find(w=>w.id===q.id&&w.k===q.k);if(!o)return wkNew(q);if(q.by&&o.by===q.by){delete q.x;delete q.z;delete q.h;delete q.l}else o._tr=null;q.mods=(q.mods||[]).map(m=>{const was=(o.mods||[]).find(n=>n.dk===m.dk&&n.k===m.k);return was?Object.assign(was,m):m});return Object.assign(o,q)})}}}
