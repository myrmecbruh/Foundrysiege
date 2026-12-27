// ---------- the Lab and its research ----------
// [gospel] (user, Dec 27): "Probably a mix of all 3. Bring stuff from ruins to lab, unlock themed packages of a few upgrades together" (the 3: a Lab fed by belts, tiers, ruins), and the plan with these packages was picked on a card ("Build it as planned"). What is in which package, costs, times and power are [slop].
// Each of the six artifacts (ART in 99-ruins.js) stands for a theme. Carried to a Lab it opens the next package of its theme; belts bring the parts; the package then unlocks modules, equipment recipes, parts that can be fitted into machines (UPG in 98-upgrades.js) and the artifact's own bonus (BOON).
// Package r of a theme needs tier r. Every tier after the first gives one free pick: a package without an artifact.
// LBP: t theme, r rank, mod modules, eq pieces of equipment, up modules whose UPG part it allows, bon the artifact's bonus. Things that aren't in the game yet may be named: they join when they are. A package with nothing in the game yet isn't shown to the player and gives no artifact.
// LB (all of it belongs to the world, shared by a team, saved in SV_W.lab): done packages; cur {k, free, have parts, p progress}; in = artifacts the Lab holds; out = artifacts found and not used yet, those in `in` included; used free picks; keep = what an older game could already use; pod = the first pod is found.
const LB={room:200,reach:9,done:{},cur:null,in:{},out:{},used:0,keep:{},pod:0,all:/[?&]all\b/.test(location.search)&&!/[?&]lab\b/.test(location.search),t:0}; // all: the tests' /?all has everything open, /?all&lab not
const LB_T={armap:'Scouting',arrun:'Movement',ardrill:'Digging and making',argun:'Defence',arpow:'Power',arweld:'Building and drones'};
const LB_C=[null,{in:{motor:20,ic:20},tm:120},{in:{motor:40,ic:60,steel:40},tm:240},{in:{proc:40,steel:40,cell:20},tm:360}];
const LBP={
 survey:{n:'Field survey',t:'armap',r:1,eq:['eqspot','eqprosp'],bon:1},
 sight:{n:'Long sight',t:'armap',r:2,mod:['radar'],eq:['eqrange','eqfault']},
 patrol:{n:'Far patrol',t:'armap',r:3,eq:['eqdecoy']},
 legs:{n:'Quick legs',t:'arrun',r:1,eq:['eqstride','eqwinch'],bon:1},
 air:{n:'Off the ground',t:'arrun',r:2,eq:['eqlift','eqglide','eqheat']},
 deep:{n:'Deep drilling',t:'ardrill',r:1,eq:['eqdrill'],up:['drill'],bon:1},
 shop:{n:'Fast workshop',t:'ardrill',r:2,mod:['sep'],up:['press','drawer','arm']},
 mining:{n:'Mining crew',t:'ardrill',r:3},
 fire:{n:'Fire line',t:'argun',r:1,mod:['flame'],eq:['eqshield','eqmineb'],bon:1},
 shell:{n:'Hard shell',t:'argun',r:2,mod:['harm'],eq:['eqarcs','eqharp'],up:['gun']},
 guard:{n:'Guard crew',t:'argun',r:3},
 steam:{n:'Full steam',t:'arpow',r:1,mod:['turb'],eq:['eqtap'],bon:1},
 stored:{n:'Stored power',t:'arpow',r:2,up:['battery','relay']},
 hands:{n:'Fast hands',t:'arweld',r:1,eq:['eqwelds','eqpatch'],bon:1},
 crew:{n:'Bigger crew',t:'arweld',r:2,mod:['works','bay'],eq:['eqrack','eqflareb']},
 full:{n:'Full crew',t:'arweld',r:3}};
// a piece of equipment no package names is learned with the first building package
for(const k of EQ_K)if(!Object.values(LBP).some(p=>p.eq&&p.eq.includes(k)))LBP.hands.eq.push(k);
const lbMods=p=>(p.mod||[]).filter(k=>MOD[k]),lbEq=p=>(p.eq||[]).filter(k=>EQ_K.includes(k)),lbUps=p=>(p.up||[]).filter(k=>UPG[k]);
const LB_K=Object.keys(LBP).filter(k=>{const p=LBP[k];return lbMods(p).length||lbEq(p).length||lbUps(p).length||p.bon});
const LB_M={},LB_U={};for(const k of LB_K){for(const m of lbMods(LBP[k]))LB_M[m]=k;for(const m of lbUps(LBP[k]))LB_U[m]=k}
for(const m in LB_M){delete MOD[m].tier;MOD[m].d+=` Opened by the research package ${LBP[LB_M[m]].n}.`}
// ---------- what is open ----------
const lbOpen=(k,what)=>LB.all||!k||!!LB.done[k]||!!LB.keep[what];
{const _l=modLock;modLock=k=>_l(k)||(lbOpen(LB_M[k],k)?null:{s:'Lab',t:'Locked. The Lab opens it: '+LBP[LB_M[k]].n})}
upLock=k=>lbOpen(LB_U[k],'up '+k)?null:'The Lab opens it: '+LBP[LB_U[k]].n;
const lbTier=()=>Math.min(3,tier),lbFree=()=>Math.max(0,lbTier()-1-LB.used);
const lbLeft=t=>LB_K.filter(k=>LBP[k].t===t&&!LB.done[k]&&!(LB.cur&&LB.cur.k===k));
const lbNext=t=>lbLeft(t)[0]||null; // LBP lists a theme's packages in order
// themes an artifact is still wanted for; those that can be used at this tier first
function lbWant(){const l=Object.keys(LB_T).filter(t=>lbLeft(t).length>(LB.out[t]||0)),now=l.filter(t=>LBP[lbLeft(t)[LB.out[t]||0]].r<=lbTier());return now.length?now:l}
// why this package can't be started, or null
function lbWhy(k){const p=LBP[k];if(LB.done[k])return'Done';if(LB.cur)return LB.cur.k===k?'In progress':'One package at a time';const n=lbNext(p.t);if(n!==k)return'First: '+LBP[n].n;if(p.r>tier)return'Needs tier '+p.r;
 return LB.in[p.t]>0||lbFree()>0?null:LB.out[p.t]>0?'Bring the '+ART[p.t].n.toLowerCase()+' to the Lab':'Needs an artifact: '+ART[p.t].n.toLowerCase()}
function lbStart(k){if(lbWhy(k))return false;const t=LBP[k].t,free=!(LB.in[t]>0);if(free)LB.used++;else{LB.in[t]--;LB.out[t]=Math.max(0,(LB.out[t]||0)-1)}LB.cur={k,free:free?1:0,have:{},p:0};LBU.h='';toast('Research: <b>'+LBP[k].n+'</b>. Belt '+costStr(LB_C[LBP[k].r].in)+' into the Lab');return true}
// the artifact and the parts come back; time already spent is lost
function lbStop(b){const c=LB.cur;if(!c)return;LB.cur=null;const t=LBP[c.k].t;if(c.free)LB.used--;else{LB.in[t]=(LB.in[t]||0)+1;LB.out[t]=(LB.out[t]||0)+1}for(const i in c.have)partsBack(i,c.have[i],b);LBU.h=''}
const lbLacks=()=>{const c=LB.cur,o={};if(c){const r=LB_C[LBP[c.k].r].in;for(const i in r)if((c.have[i]||0)<r[i])o[i]=r[i]-(c.have[i]||0)}return o};
// everything the done packages teach: also the pieces that joined a package after it was done, and each player's own recipes
function lbSync(){let n=0;for(const k of LB_K)if(LB.done[k]){for(const e of lbEq(LBP[k]))if(!EQ.kn[e]){EQ.kn[e]=1;n++}if(LBP[k].bon&&!RU.art[LBP[k].t]){RU.art[LBP[k].t]=1;ruBoons()}}if(n)eqBench()}
function lbFinish(k){LB.done[k]=1;if(LB.cur&&LB.cur.k===k)LB.cur=null;lbSync();
 // an artifact whose theme has nothing left becomes a free pick
 LBU.h='';lastInfo='';bm.h='';toast('<b>'+LBP[k].n+'</b> is done: '+lbGives(k).map(q=>q[1]).join(', '));snd('c_fix',{at:LB.at||acAt(hq)})}
// [picture, name, what it is] of all a package gives
function lbGives(k){const p=LBP[k],o=[];for(const m of lbMods(p))o.push([bmIc(m),MOD[m].n,'module: '+MOD[m].d.replace(/ Opened by the research.*/,'')]);for(const e of lbEq(p))o.push([ic(e),IT[e].n,'equipment, made at the HQ workbench: '+EQ_L[e].d()]);
 for(const m of lbUps(p))o.push([ic(UPG[m].i),IT[UPG[m].i].n+' for the '+MOD[m].n.toLowerCase(),UPG[m].t]);if(p.bon)o.push([ic(p.t),ART[p.t].d,'at once']);return o}
// ---------- the module ----------
// its shape is the user's (Module shape editor, Dec 27): a 2x2x2 block, a tower two high on one corner, an arm two long on the floor. It stands upright, in four directions and mirrored
{const V=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,2,0],[0,3,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1],[0,0,2],[0,0,3]];
 Object.assign(MOD,{lab:{n:'Lab',v:V,cost:{motor:2,ic:4,wire:10,arm:4},rule:'free',pow:12,c:'#611ba7',d:'Researches packages of new machines, equipment and upgrades. Carry an artifact from a ruin to it, pick a package, and belt in the parts it asks for. Needs a frame two long and two high.'}});
 MOD.lab.or=[V.slice(),MODNORM(V.map(v=>[-v[0],v[1],v[2]]))];for(let i=0;i<6;i++)MOD.lab.or.push(MODNORM(MOD.lab.or[i].map(v=>[-v[1],v[0],v[2]])));WORK.lab=1;TXV.lab=V;MODS.push('lab');MC.lab=hx(MOD.lab.c);BM_ICON.push('lab');BM_FAM.find(f=>f.n==='Research').k.unshift('lab');WK_LOOP.lab='m_hum';
 const has=b=>b.fx&&b.fx.work.some(m=>m.k==='lab'),ALL=[...new Set(LB_C.flatMap(c=>c?Object.keys(c.in):[]))];
 const _c=frameCalc;frameCalc=function(b){_c(b);for(const m of b.fx.work)if(m.k==='lab')b.fx.cap+=LB.room};
 // it keeps some of every part research uses, so a mixed belt runs on and the next package starts sooner
 const _u=frameUses;frameUses=function(b){const u=_u(b);if(has(b))ALL.forEach(i=>u.add(i));return u};
 const _n=frameIns;frameIns=function(b){const s=_n(b);if(has(b))for(const i of ALL)if(!s.includes(i))s.push(i);return s};
 const _f=frameUpd;frameUpd=function(b,dt){_f.apply(this,arguments);for(const m of b.fx.work){if(m.k!=='lab')continue;m.on=false;const c=LB.cur;if(!c||b.off)continue;const L=lbLacks();let lack=false;for(const i in L){const n=Math.min(L[i],Math.floor(b.st[i]||0));if(n>0&&stTake(b,i,n))c.have[i]=(c.have[i]||0)+n;if(n<L[i])lack=true}
  if(lack||!b.fx.power||b.fx.sw&&!swOK(b))continue;const pw=b.npf??0;if(!(pw>0))continue;m.on=true;b.work=true;b.fpw+=MOD.lab.pow*(m.mult||1);c.p+=dt*(m.mult||1)*pw/LB_C[LBP[c.k].r].tm;if(c.p>=1){LB.at=acAt(b);lbFinish(c.k)}}};
 const _w=vmIdle;vmIdle=function(b,m){if(m.k!=='lab'||m.on)return _w(b,m);const l=lbLacks();return'Lab: '+(!LB.cur?'nothing to research. Click it and pick a package':Object.keys(l).length?'waiting for '+vmAnd(Object.keys(l).map(i=>l[i]+' '+IT[i].n.toLowerCase()),'and'):'about to start')};
 const _s=setOpt;setOpt=function(b,k,v){if(k!=='lab')return _s(b,k,v);if(v==='open')lbShow(1);else if(v==='stop')lbStop(b);else if(LBP[v])lbStart(v)};
 const _p=framePanel;framePanel=function(b){const h=_p(b);if(b.ghost||!has(b))return h;const c=LB.cur,art=Object.keys(LB.in).filter(t=>LB.in[t]>0),f=lbFree();
  return'<div class="lbl">Research</div>'+(c?lbBar():`<div>${LB_K.every(k=>LB.done[k])?'Every package is done':'No package picked'}</div>`)+(art.length?`<div>Ready for a package: ${art.map(t=>ic(t)+' '+ART[t].n+(LB.in[t]>1?' ×'+LB.in[t]:'')).join(', ')}</div>`:'')+(f?`<div>${f} free pick${f>1?'s':''}: a package without an artifact</div>`:'')+`<div class="row"><button data-a="set" data-k="lab" data-v="open">Packages</button></div>`+h}}
const lbBar=()=>{const c=LB.cur,q=LB_C[LBP[c.k].r];return`<div><b>${LBP[c.k].n}</b> · ${c.p>0?Math.floor(c.p*100)+'%':'gathering parts'}</div><div class="hpb"><i style="width:${Math.round(c.p*100)}%;background:#a56be8"></i></div><div>${Object.keys(q.in).map(i=>`${ic(i)} ${c.have[i]||0}/${q.in[i]}`).join(' · ')}</div>`};
// ---------- handing over an artifact: stand near a built Lab with it, or with it in the HQ while both are in reach ----------
function lbHand(){let at=null;for(const b of blds)if(b.mods&&!b.ghost&&!b.dead&&b.fx&&b.fx.work.some(m=>m.k==='lab')&&Math.hypot(b.cx*S-P.x,b.cy*S-P.z)<LB.reach){at=b;break}if(!at||P.dead>0)return;
 for(const t in ART){const s=pack[t]>0?pack:nearHQ()&&inv[t]>0?inv:null;if(!s)continue;const n=s[t];if(s===pack)delete s[t];else s[t]=0;snd('c_fit',{at:acAt(at)});LBU.h='';
  LB.out[t]=Math.max(LB.out[t]||0,(LB.in[t]||0)+n);LB.in[t]=(LB.in[t]||0)+n;const k=lbNext(t);
  if(!k){LB.used-=n;LB.in[t]-=n;LB.out[t]=Math.max(0,LB.out[t]-n);toast(`The Lab knows all about the ${ic(t)} ${ART[t].n.toLowerCase()}. You get a free pick instead`);continue}
  toast(`The Lab has the ${ic(t)} ${ART[t].n.toLowerCase()}. ${LBP[k].r>tier?'Its next package, '+LBP[k].n+', needs tier '+LBP[k].r:'Click the Lab to research <b>'+LBP[k].n+'</b>'}`)}}
{const _s=step;step=function(dt){_s(dt);if(over||!grid)return;if((LB.t-=dt)<=0){LB.t=.5;lbHand();lbSync()}}}
// ---------- the screen with all packages: only while a machine with a Lab is selected ----------
const LBU={on:false,k:null,h:'',f:null},lbEl=document.createElement('div');lbEl.id='lab';lbEl.setAttribute('role','dialog');lbEl.setAttribute('aria-label','Research');document.body.appendChild(lbEl);
function lbShow(v){LBU.on=!!v;LBU.f=v?sel:null;LBU.h='';if(v&&!LB_K.includes(LBU.k))LBU.k=LB.cur?LB.cur.k:LB_K.find(k=>!lbWhy(k))||LB_K.find(k=>!LB.done[k])||LB_K[0];lbEl.style.display=v?'flex':'none';document.body.classList.toggle('lbo',!!v);if(v)lbDraw()}
function lbDraw(){if(!LBU.on)return;if(!sel||sel!==LBU.f||sel.dead||over){lbShow(0);return}const s=LBU.k,p=LBP[s],q=LB_C[p.r],why=lbWhy(s),cur=LB.cur&&LB.cur.k===s,f=lbFree();
 const card=k=>{const w=lbWhy(k),d=LB.done[k],c=LB.cur&&LB.cur.k===k;return`<button data-p="${k}" class="${k===s?'on ':''}${d?'dn':c?'cu':w?'no':'go'}"><b>${LBP[k].n}</b><span>${lbGives(k).map(g=>g[0]).join('')}</span><i>${d?'✓ Done':c?(LB.cur.p>0?Math.floor(LB.cur.p*100)+'%':'Gathering parts'):w&&LBP[k].r>tier?'Tier '+LBP[k].r:w?'Locked':'Ready'}</i></button>`};
 const h=`<div class="lbh"><b>Research</b><span>${f?`${f} free pick${f>1?'s':''}`:'Artifacts from ruins open packages. Each new tier gives a free pick'}</span><button data-x aria-label="Close" title="Close">×</button></div><div class="lbg">${Object.keys(LB_T).map(t=>`<div class="lbt"><div class="lbn">${ic(t)}<span><b>${LB_T[t]}</b>${LB.in[t]>0?ART[t].n+' ready':LB.out[t]>0?ART[t].n+' found':ART[t].n}</span></div>${LB_K.filter(k=>LBP[k].t===t).map(card).join('')}</div>`).join('')}</div>
<div class="lbd"><div><b>${p.n}</b>${lbGives(s).map(g=>`<p>${g[0]} <b>${g[1]}</b>: ${g[2]}</p>`).join('')}</div><div class="lbs">${LB.done[s]?'<span>✓ Done</span>':cur?lbBar()+'<button data-stop>Stop, parts back</button>':`<span>${costStr(q.in)} · ${q.tm/60} min</span>${why?`<span class="no">${why}</span>`:`<button data-go>Research${LB.in[p.t]>0?'':' with the free pick'}</button>`}`}</div></div>`;
 if(h!==LBU.h){LBU.h=h;const y=lbEl.querySelector('.lbg'),t=y?y.scrollTop:0;lbEl.innerHTML=h;lbEl.querySelector('.lbg').scrollTop=t}}
lbEl.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;b.blur();if('x'in b.dataset)return lbShow(0);if(b.dataset.p)LBU.k=b.dataset.p;else if('go'in b.dataset)lbStart(LBU.k);else if('stop'in b.dataset&&LBU.f)lbStop(LBU.f);lastInfo='';lbDraw()});
gc.addEventListener('pointerdown',()=>{if(LBU.on)lbShow(0)},true);
{const _k=omKey;omKey=function(e){if(e.key==='Escape'&&LBU.on){lbShow(0);return true}return _k(e)}}
{const _h=hud;hud=function(){_h();lbDraw()}}
// ---------- saving ----------
const lbClear=()=>{Object.assign(LB,{done:{},cur:null,in:{},out:{},used:0,keep:{},pod:0,t:0});if(LBU.on)lbShow(0)};
SV_W.lab=[()=>({done:LB.done,cur:LB.cur,in:LB.in,out:LB.out,used:LB.used,keep:LB.keep,pod:LB.pod}),v=>{if(!v)return;for(const k in v.done||{})if(LBP[k])LB.done[k]=1;if(v.cur&&LBP[v.cur.k])LB.cur=v.cur;for(const f of['in','out','keep'])if(v[f])LB[f]=v[f];LB.used=+v.used||0;LB.pod=v.pod?1:0}];
// a game from before the Lab keeps every module, recipe, fitted part and bonus it could use; what its artifacts taught counts as the first package of their theme
function lbOld(){const K=LB.keep;for(const m of['flame','harm','turb','sep'])K[m]=1;if(tier>1)for(const m of['radar','bay','works'])K[m]=1;for(const b of blds)if(b.mods)for(const m of b.mods)if(LB_M[m.k])K[m.k]=1;for(const m in LB_U)K['up '+m]=1;
 if(RU.st){RU.art[RU.st.k]=1;ruBoons()}for(const k of LB_K){const p=LBP[k];if(p.bon?RU.art[p.t]:lbMods(p).every(m=>K[m])&&lbEq(p).every(e=>EQ.kn[e]))LB.done[k]=1}
 for(const t in ART){const n=(pack[t]||0)+(inv[t]||0);if(n)LB.out[t]=n}LB.pod=Object.keys(RU.got).some(k=>RU.seen[k]&&ruPod(RU.seen[k][0]))?1:0;lbSync()}
{const _n=newGame;newGame=function(){lbClear();return _n.apply(this,arguments)};
 const _a=svApply;svApply=function(s){lbClear();const old=!(s&&s.world&&s.world.lab),r=_a.apply(this,arguments);if(old)lbOld();else lbSync();RU.st=null;return r}}
{const _p=hqPanel;hqPanel=function(){const h=_p(),l=LB_K.filter(k=>LB.done[k]);return l.length||LB.cur?h+'<div class="lbl">Research</div>'+(LB.cur?lbBar():'')+(l.length?`<div>Done: ${l.map(k=>LBP[k].n).join(', ')}</div>`:''):h}}
