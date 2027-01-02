// ---------- playing together (v2.96) [gospel, Dec 27: co-op, one player hosts, friends join by link, up to four, one shared factory, one Threat number that does not grow with the number of players. How it works below is Claude's, slop] ----------
// The host's browser runs the world. Guests get the whole save when they join, then ten messages a second with what changed. The browsers talk to each other directly (WebRTC); PeerJS and its free
// matchmaker (js/peerjs.min.js, MIT, loaded only when somebody invites or joins) are only used to find each other.
// A guest runs its belts and machines too, to look at (ntSim), but there nothing gets hurt, built or lost: the host's word replaces it. Whatever changes on a guest OUTSIDE ntSim is that player's own doing: ntCatch() finds it by comparing with ntBase() and sends it.
// So new code works by itself as long as:
//   - it keeps its state in a building's or module's own fields (names with _ are never sent) or in a key of NT_W. A new list of its own needs a key there.
//   - what happens by itself happens inside step(), and what a player does happens outside it.
//   - whatever asks "is a player near" uses allP() or pNear(), not P. What only concerns you (your shield, your pack) uses P; if it runs in step() it must also be called in ntGuest().
// Kept apart for every player: place, health, backpack, equipment, blueprints, options. The host's save keeps them for its guests (players[1..], by the id in their localStorage 'fs-pid').
const NT={role:null,code:'',me:0,pl:new Map(),wait:[],b:new Map(),e:new Map(),n:new Map(),id:1,seq:0,mem:{},w:{},st:new Map(),ore:new Map(),inv:{},cur:0,ops:[],des:new Set(),hot:new Set(),un:[],q:[],rq:new Map(),took:new Map(),eq:{},c:new Map(),sim:0,fx:0,as:null,step:0,own:0,quiet:0,tk:0,say:'',last:0,max:4};
const NT_C=['#f2b33d','#6ab0ff','#8fd08a','#ff8fc0'],NT_PRE='fsg-',ntOn=()=>!!NT.role,ntG=()=>NT.role==='g',ntH=()=>NT.role==='h';
const ntLS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null},ntRnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(v=>'abcdefghjkmnpqrstuvwxyz23456789'[v%31]).join('');
const ntPid=()=>{let p=ntLS('fs-pid');if(!p){p=ntRnd(16);ntLS('fs-pid',p)}return p},ntClean=s=>String(s).replace(/[<>"&`\u0000-\u001f]/g,''),ntName=()=>ntClean(ntLS('fs-name')||'').trim().slice(0,16);
const ntNear=o=>[...NT.pl.values()].filter(p=>p.on);
allP=()=>ntH()?[P,...ntNear()]:[P];
// ---------- messages: text, in pieces of 15000 letters. What comes in is cleaned: nothing in it can become part of the page ----------
const ntRead=s=>JSON.parse(s,(k,v)=>k==='__proto__'||/[<>"&`]/.test(k)?undefined:typeof v==='string'?v.replace(/[<>"&`]/g,''):v);
function ntLink(c,got,gone){let buf='',dead=false;const end=()=>{if(dead)return;dead=true;gone()};c.on('data',d=>{if(dead||typeof d!=='string')return;buf+=d.slice(1);if(buf.length>(ntH()?2e6:4e7)){c.close();return end()}if(d[0]!=='.')return;const s=buf;buf='';let m;try{m=ntRead(s)}catch(e){return}try{got(m)}catch(e){console.warn('message:',m&&m.t,e.stack)}});c.on('close',end);c.on('error',end);
 const ice=setInterval(()=>{const s=c.peerConnection&&c.peerConnection.iceConnectionState;if(dead||s==='failed'||s==='closed'){clearInterval(ice);if(!dead){try{c.close()}catch(e){}end()}}},2000);
 return{send(m){if(dead||!c.open)return;const s=typeof m==='string'?m:JSON.stringify(m);for(let i=0;i<s.length||!i;i+=15000)c.send((i+15000<s.length?'+':'.')+s.slice(i,i+15000))},close(){try{c.close()}catch(e){}end()},full:()=>c.dataChannel&&c.dataChannel.bufferedAmount>4e6}}
function ntLoad(){return NT.lib=NT.lib||new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/peerjs.min.js';s.onload=ok;s.onerror=()=>{NT.lib=null;s.remove();no(new Error('peerjs'))};document.head.appendChild(s)})}
const ntPeer=id=>{const o=Object.assign({debug:0},window.FS_PEER);return id?new Peer(id,o):new Peer(o)};
// ---------- what a thing looks like in a message ----------
const NT_DYN=new Set(['work','cd','out','ot','prog','anim','it','p','k','iv','ln','burn','coal','ang','pit','blk','tc','npf','fpw','fsup','fpol','st','am','hp','acc','ac','on','e','mw','r','rs','fuel','held','dr','vol','fk','fv','batE','netSpare','hit','last','n','cv','td','mult','m0','bt','fout_']);
const ntRef={get:v=>v._n===undefined?undefined:{['$'+v._k]:v._n}},ntAt=(k,i)=>(NT[k]&&NT[k].get(i))||null,svAt0=svAt;
const ntWith=f=>{const r=svRef,a=svAt;svRef=ntRef;svAt=ntAt;try{return f()}finally{svRef=r;svAt=a}},ntEnc=v=>ntWith(()=>svEnc(v,1)),ntDec=v=>ntWith(()=>svDec(v)),ntJ=JSON.stringify;
const ntB=b=>b===hq?{}:ntWith(()=>svB(b)),ntVx=m=>m.k+ntJ(m.vx),ntSame=(a,b)=>a===b||ntJ(a)===ntJ(b);
const ntTag=(o,k,i)=>{o._n=i;o._k=k;return o};
// what changed from enc a to enc b: {f: fields, x: gone, m: {module index: {f, x}}}, or null. stat: leave out what a running machine changes by itself
function ntDiff(a,b,stat){const f={},x=[];let m=null,any=false;for(const k in b){if(stat&&NT_DYN.has(k)||ntSame(a[k],b[k]))continue;
  if(k==='mods'&&a.mods&&a.mods.length===b.mods.length&&b.mods.every((q,i)=>ntVx(q)===ntVx(a.mods[i]))){b.mods.forEach((q,i)=>{const d=ntDiff(a.mods[i],q,stat);if(d){(m=m||{})[i]=d;any=true}});continue}f[k]=b[k];any=true}
 for(const k in a)if(!(k in b)&&!(stat&&NT_DYN.has(k))){x.push(k);any=true}return any?{f,x,...(m?{m}:{})}:null}
// a field that a building's enc leaves out has the value a new one has (svB), or is gone ($x)
function ntGone(b,L){if(!L||!L.length)return;const n=mk(b.t,b.x,b.y,b.d);for(const k of L)if(!ntBad(k)&&k!=='$x'){if(k in n)b[k]=n[k];else delete b[k]}}
const ntLess=(b,f)=>{for(const k of f.$x||[])if(!ntBad(k))delete b[k];delete f.$x};
// takes a building off its tiles and puts it back
function ntOff(b){if(BELTY[b.t])return laneOff(b);for(let j=b.y;j<b.y+b.fh;j++)for(let i=b.x;i<b.x+b.fw;i++){if(grid.get(j*W+i)===b)grid.set(j*W+i,null);if(b.sto&&STR.U.get(stK(b.sto,i,j))===b)STR.U.delete(stK(b.sto,i,j))}}
const ntPut=b=>BELTY[b.t]?laneOn(b):bOn(b);
const NT_POS=['x','y','d','fw','fh','lv','sl','sto'],ntPos=b=>NT_POS.map(k=>b[k]||0).join();
const ntBad=k=>k[0]==='_'||SV_SKIP.has(k)||k==='t'||k==='fx';
// a new building's fields go onto the old one, which keeps its modules' own objects (their pictures hang on them)
function ntSet(b,d){const q=ntWith(()=>svNewB(d));if(!q)return;const was=b.mods||[],p=ntPos(b),move=NT_POS.some(k=>(q[k]||0)!==(b[k]||0));if(move)ntOff(b);
 if(q.mods)q.mods=q.mods.filter(m=>MOD[m.k]&&m.vx).map(m=>{const o=was.find(o=>ntVx(o)===ntVx(m));if(!o)return m;for(const k in o)if(!ntBad(k)&&!(k in m))delete o[k];return Object.assign(o,m)});
 for(const k in b)if(!ntBad(k)&&!(k in q)&&typeof b[k]!=='function'&&k!=='up'&&k!=='hole')delete b[k];for(const k in q)if(!ntBad(k))b[k]=q[k];if(move)ntPut(b);if(b.mods)frameCalc(b);flowDirty=orderDirty=true}
function ntPatch(b,d){const p=ntPos(b);let calc=false;const f=ntDec(d.f||{});if(f.mods||NT_POS.some(k=>k in f)||(d.x||[]).some(k=>NT_POS.includes(k))){return false}
 ntGone(b,d.x);ntLess(b,f);for(const k in f)if(!ntBad(k)){b[k]=f[k];if(!NT_DYN.has(k))calc=true}
 for(const i in d.m||{}){const m=b.mods&&b.mods[i],q=d.m[i];if(!m)return false;for(const k of q.x||[])if(!ntBad(k))delete m[k];const g=ntDec(q.f||{});for(const k in g)if(!ntBad(k)){m[k]=g[k];if(!NT_DYN.has(k)&&k!=='wp')calc=true}}
 if(calc){if(b.mods)frameCalc(b);if('ghost'in f||BELTY[b.t])flowDirty=orderDirty=true}return true}
function ntNew(d,id){const b=ntWith(()=>svNewB(d));if(!b)return null;svMods(b);ntTag(b,'b',id);ntPut(b);blds.push(b);flowDirty=orderDirty=true;return b}
const ntDrop=(b,loud)=>{NT.fx++;const k=[inv,kills,deliv];try{inv={...inv};if(b!==hq)destroy(b,!loud)}finally{[inv,kills,deliv]=k;NT.fx--}};
// structures: 'type,x,y,storey,way' -> the rest
const ntSk=p=>[p.t,p.x,p.y,p.l,p.d].join(),ntSv=p=>ntJ([Math.round(p.hp),p.v||0,p.ghost?p.got||{}:0]);
function ntStDiff(){const o=[],L=new Map();for(const p of STR.L){const k=ntSk(p),v=ntSv(p);L.set(k,v);if(NT.st.get(k)!==v)o.push([k,JSON.parse(v)])}for(const k of NT.st.keys())if(!L.has(k))o.unshift([k,0]);NT.st=L;return o}
function ntStSet(L){for(const[k,v]of L){let p=STR.L.find(p=>ntSk(p)===k);if(!v){if(p)stOff(p);NT.st.delete(k);continue}const[hp,w,g]=v,q=k.split(','),t=q[0];if(!STT[t])continue;const[x,y,l,d]=q.slice(1).map(Number);if(p){if(p.ghost&&!g){p.ghost=0;delete p.got;delete p.cost;delete p.wp;stDirty()}else if(g)p.got=g;p.hp=hp}else stOn({t,x,y,l,d,hp,v:w,...(g?{ghost:1,wp:0,got:g,cost:{...DEF[t].cost}}:{})});NT.st.set(k,ntJ(v))}}
// ---------- the world's own numbers and lists, sent whole when they change: [read, write on a guest] ----------
const ntTk=(k,x,z)=>k+Math.round(x*4)+','+Math.round(z*4),ntTook=k=>performance.now()-(NT.took.get(k)||-1e9)<2500;
const NT_W={deliv:[()=>deliv,v=>deliv=v],tier:[()=>tier,v=>tier=v],pollution:[()=>Math.round(pollution),v=>pollution=v],raid:[()=>TH.raid,v=>TH.raid=v],pent:[()=>suPent().map(Math.round),v=>SU.g=v],kills:[()=>kills,v=>kills=v],hqF:[()=>Math.round(hqF),v=>hqF=v],
 wbQ:[()=>wbQ,v=>{wbQ=v.filter(k=>WB[k])}],
 hour:[()=>Math.floor(grsHour()*2)/2,v=>{if(Math.abs(grsHour()-v-.25)>.6)grsSetHour(v)}],
 liquid:[()=>LQ.L.map(({x,y,n,at,h})=>({x,y,n,at,h})),v=>{const fl=LQ.L.filter(q=>q.f>0);LQ.L=fl.concat(v.filter(q=>!fl.some(o=>o.x===q.x&&o.y===q.y)&&!ntTook(ntTk('l',q.x,q.y))).map(q=>({...q,f:0})))}],
 heaps:[()=>CW.P.map(({x,z,l,it})=>({x,z,l,it})),v=>{CW.P=v.filter(h=>h.it&&!ntTook(ntTk('h',h.x,h.z)))}],
 cww:[()=>wkNet?wkNet.get():[],v=>{if(wkNet)wkNet.set(v)}],
 mines:[()=>GR.m.map(({x,z,t})=>({x:Math.round(x*100)/100,z:Math.round(z*100)/100,t:t>0?1:0})),v=>grMines(v)],
 decoys:[()=>GR.D.map(d=>({o:d.o,x:Math.round(d.x*20)/20,z:Math.round(d.z*20)/20,y:d.y,h:Math.round(d.h*20)/20,hp:Math.ceil(d.hp),t:Math.ceil(d.t)})),v=>grDecoys(v)],
 taps:[()=>GR.T.map(q=>({i:q.i,n:q.b._n,w:q.w})),v=>{GR.T=v.map(q=>({i:q.i,b:NT.b.get(q.n),w:q.w})).filter(q=>q.b)}],
 ruins:[()=>({got:RU.got,seen:RU.seen,n:RU.n,giv:RU.giv,art:RU.art,st:RU.st,thr:RU.thr}),v=>{const art=ntJ(RU.art);for(const k of['got','seen','giv'])Object.assign(RU[k],v[k]);for(const k in v.n)RU.n[k]=Math.max(RU.n[k]||0,v.n[k]);RU.thr=Math.max(RU.thr,v.thr||0);RU.st=v.st;RU.art=v.art||{};if(ntJ(RU.art)!==art)ruBoons()}],
 lab:[()=>({done:LB.done,cur:LB.cur&&{...LB.cur,p:Math.floor(LB.cur.p*100)/100},in:LB.in,out:LB.out,used:LB.used,keep:LB.keep,pod:LB.pod}),v=>{for(const k of['done','in','out','keep'])LB[k]=v[k]||{};LB.cur=v.cur&&LBP[v.cur.k]?v.cur:null;if(LB.cur)LB.cur.have=LB.cur.have||{};LB.used=v.used||0;LB.pod=v.pod?1:0;lbSync();lastInfo='';bm.h=''}],
 ending:[()=>END,v=>{const w=[END.dead,...END.w.map(h=>h>0)].join(),fit={...END.fit};for(const k in END)if(!(k in v))delete END[k];Object.assign(END,v);if(Object.keys(fit).length)END.fit={...fit,...v.fit};if([END.dead,...END.w.map(h=>h>0)].join()!==w){coreMake();if(!coreWells())CORE.open=0}else for(const q of CORE.p)q.hp=q.core===1?END.hp:END.w[q.i]}],
 fabs:[()=>{const o={};for(const n of[...new Set([...nests,...TR.p])])o[fbAt(n)]=[fbGenes(n),Math.round(fbCharge(n)*20)/20];return o},v=>{FB.net=new Map(Object.entries(v))}], // looks of the fabricators (99-fab-looks.js)
 terr:[()=>{const st={};for(const k in TR.st){const s=TR.st[k];if(s.dead||s.seen||s.hold||s.hp<1||nests.some(n=>n.terr===k))st[k]={p:s.p,hp:s.hp,thr:s.thr,hold:Math.round(s.hold||0),seen:s.seen,dead:s.dead}}return{t0:TR.t0,xt:TR.xt,st}},v=>{TR.t0=v.t0;TR.xt=v.xt||0;let fall=false;for(const k in v.st){const s=TR.st[k]=TR.st[k]||{hp:1,hold:0},was=s.dead;for(const i in v.st[k])if(v.st[k][i]!==null||i==='p')s[i]=v.st[k][i];if(s.dead&&!was)fall=true}if(fall)TR.t=0}]};
// ---------- the host: what is new since the last message ----------
const NT_CK=['id','k','l','hp','ld','ord','mods','mg','pri','pr','bc','rk','rw'];
// the modules on a drone's back, without what only counts on the host (acc)
const ntBk=d=>(d.mods||[]).map(({k,dk,vx,face,ghost,paid,got,wp,on,hp,ko,r})=>({k,dk,vx,face,ghost:ghost?1:0,paid:paid?1:0,wp:Math.round((wp||0)*1e4)/1e4,p:0,on:!!on,...(got?{got}:{}),...(hp!==undefined?{hp:Math.ceil(hp),ko:ko?1:0}:{}),...(r?{r:Math.round(r)}:{})}));
const ntCrew=d=>{const o={};for(const k of NT_CK)if(d[k]!==undefined)o[k]=k==='hp'?Math.ceil(d.hp):k==='mg'?Math.ceil(d[k]||0):k==='mods'?ntBk(d):d[k];o.s=d._s||'';o.in=d._in?1:0;return ntEnc(o)};
function ntReset(){for(const k of['b','e','n','st','ore','c','rq','took'])NT[k].clear();NT.des.clear();NT.hot.clear();NT.ops=[];NT.w={};NT.cur=0;NT.inv={};
 if(ntH()){NT.id=1;ntTag(hq,'b',0);NT.b.set(0,hq);for(const b of blds)if(b!==hq){ntTag(b,'b',NT.id++);NT.b.set(b._n,b);b._h=ntB(b)}for(const e of enemies)delete e._n;for(const n of nests)delete n._n}}
// all: look at every building, not only at as many as fit into a few milliseconds
function ntScan(all){const o=NT.ops;NT.ops=[];
 for(const[i,b]of NT.b)if(b.dead||b!==hq&&b._n!==i){NT.b.delete(i);o.push(['x',i,b._loud?1:0])}
 for(const b of blds)if(b._n===undefined||NT.b.get(b._n)!==b){if(b._n===undefined)ntTag(b,'b',NT.id++);NT.b.set(b._n,b);b._h=ntB(b);o.push(['b',b._n,b._h])}
 for(const[i,e]of NT.e)if(e.dead||!enemies.includes(e)){NT.e.delete(i);o.push(['ex',i,e.hp<=0?1:0])}
 for(const n of nests)if(n._n===undefined){ntTag(n,'n',NT.id++)}
 for(const e of enemies)if(e._n===undefined&&!e.dead){ntTag(e,'e',NT.id++);NT.e.set(e._n,e);if(EN[e.t].g&&!NT.des.has(e.t)){NT.des.add(e.t);o.push(['d',e.t,EN[e.t].g,EN[e.t].app])}o.push(['e',e._n,ntEnc({t:e.t,x:e.x,y:e.y,hp:e.hp,mhp:e.mhp,hd:e.hd,ph:e.ph,ac:0,ox:e.ox,oy:e.oy,gd:e.gd,tr:e.tr,fam:e.fam,sp:e.sp})])}
 const chk=(k,v)=>{const s=ntJ(v);if(NT.w[k]!==s){NT.w[k]=s;return true}return false},ns=nests.map(n=>[n._n,n.x,n.y,n.cx,n.cy,Math.round(n.hp),Math.round(n.mhp),n.terr||0]),pl=(plan||[]).filter(n=>nests.includes(n)).map(n=>n._n);
 if(chk('nests',[ns,pl])){NT.n.clear();for(const n of nests)NT.n.set(n._n,n);o.push(['n',ns,pl])}
 // buildings: a few milliseconds' worth each time, round and round; those somebody works on every time
 const t0=performance.now(),bf=[];let left=all?1e9:5000;const one=b=>{if(b===hq||b.dead||!b._h)return;const e=ntB(b),d=ntDiff(b._h,e);if(!d)return;
  if((b.t==='belt'||b.t==='split')&&!d.m&&![...Object.keys(d.f),...d.x].some(k=>!NT_DYN.has(k))){b._h=e;if(left>0){bf.push(b._n,b.it||0,Math.round((b.p||0)*50),Math.round((b.iv||0)*999));left-=18}return}
  const st=[...Object.keys(d.f),...d.x].some(k=>!NT_DYN.has(k))||Object.values(d.m||{}).some(m=>[...Object.keys(m.f),...m.x].some(k=>!NT_DYN.has(k)));if(!st&&left<=0)return;b._h=e;const m=['q',b._n,d];if(!all)left-=ntJ(m).length;o.push(m)};
 for(const b of[aim&&aim.b,sel,infoB,...NT.hot])if(b&&b._k==='b')one(b);NT.hot.clear();for(const p of ntNear()){const b=NT.b.get(p.sel);if(b)one(b)}
 for(let i=0;i<blds.length&&(all||performance.now()-t0<3.5);i++)one(blds[NT.cur=(NT.cur+1)%blds.length]);if(bf.length)o.push(['p',bf]);
 NT.tk++;if(all||NT.tk%2===0){const s=ntStDiff();if(s.length)o.push(['s',s]);
  const L=new Map();for(const d of CW.L){const e=ntCrew(d),s=ntJ(e);L.set(d.id,s);if(NT.c.get(d.id)!==s)o.push(['c',e,d.x,d.z,d.h])}for(const i of NT.c.keys())if(!L.has(i))o.push(['cx',i]);NT.c=L;
  const mv=[];for(const d of CW.L)if(all||d.v>.02||d._vx!==d.x||NT.tk%40===0){d._vx=d.x;mv.push(d.id,Math.round(d.x*50),Math.round(d.z*50),Math.round(d.h*100),Math.round(d.e*200))}if(mv.length)o.push(['cp',mv])}
 if(all||NT.tk%5===0)for(const k in NT_W){const v=ntEnc(NT_W[k][0]());if(chk(k,v))o.push(['w',k,v])}
 if(all||NT.tk%30===0){const L=[];for(const n of nodes){const i=n[1]*W+n[0],q=ore.get(i),a=q?q.a:0,w=NT.ore.get(i);if(w!==a){if(w!==undefined)L.push(n[0],n[1],a);NT.ore.set(i,a)}}if(L.length)o.push(['o',L])}
 return o}
function ntFoes(all){const f=[];for(const e of enemies){if(e.dead||e._n===undefined)continue;const s=Math.round(e.x*50)+','+Math.round(e.y*50)+','+Math.ceil(e.hp)+','+Math.round((e.up||0)*20);if(!all&&e._s===s)continue;e._s=s;f.push(e._n,Math.round(e.x*50),Math.round(e.y*50),Math.round((e.hd||0)*50),Math.ceil(e.hp),Math.round((e.up||0)*20))}return f}
// who plays: number, name, look (99-wander.js)
const ntWho=()=>[[0,ntName()||'Host',wdMine()],...ntNear().map(p=>[p.i,p.name,p.look])];
function ntTick(all){const v={};let iv=false;for(const k in inv)if(NT.inv[k]!==inv[k]){v[k]=NT.inv[k]=inv[k];iv=true}for(const k in NT.inv)if(!(k in inv)){v[k]=0;delete NT.inv[k];iv=true}
 const pp=[P,...ntNear()].map((p,i)=>[i?p.i:0,...[p.x,p.y,p.z,p.yaw||0,p.pitch||0].map(v=>Math.round(v*50)/50),p.dead>0?1:0]),ack={};for(const p of ntNear())ack[p.i]=p.ack;
 const m={t:'k',T:+time.toFixed(2),s:speed,z:paused?1:0,w:[waveN,+waveT.toFixed(1),warned?1:0],g:[pf,supply,demand],h:Math.round(hq.hp),hb:+hqBurn.toFixed(1),p:pp,e:ntFoes(all||NT.tk%30===0),a:ack,q:+wbP.toFixed(2),sq:spawnQ.length,o:ntScan(all)};if(iv)m.v=v;if(CORE.near||CORE.live)m.c=[CORE.near?1:0,+CORE.l.toFixed(1)];
 const s=ntJ(m);for(const p of ntNear())if(!p.new)p.link.send(s)}
const ntAll=(m,not)=>{const s=ntJ(m);for(const p of ntNear())if(p!==not)p.link.send(s)};
function ntWorld(p){const s=svMake();svRef=null;s.players=[p.mem||null];p.new=false;p.ack=0;
 p.link.send({t:'world',s,b:blds.map(b=>b._n),e:enemies.map(e=>e._n??-1),n:nests.map(n=>n._n),i:p.i,who:ntWho(),terr:OPT.terr?1:0,over:over?1:0,h:Math.round(hq.hp),des:evDesigns()})}
// ten times a second, from a worker's clock, which also runs while the window is hidden
function ntBeat(){const now=performance.now(),dt=Math.min(1,(now-NT.last)/1000);NT.last=now;
 if(ntH()){if(!started)return;if(NT.re){NT.re=false;ntReset();ntScan(true);NT.ops=[];for(const p of ntNear())p.new=true}
  if(document.hidden&&!over&&!paused){for(const k in keys)keys[k]=0;for(let t=dt;t>0;t-=.05){movePlayer(Math.min(.05,t));for(let s=0;s<speed;s++)step(Math.min(.05,t))}}
  if(!ntNear().length){NT.ops=[];return}for(const p of ntNear())if(p.link.full()&&now-p.seen>15000)p.link.close();
  const nw=ntNear().some(p=>p.new);ntTick(nw);for(const p of ntNear())if(p.new)ntWorld(p)}
 else if(ntG()&&NT.up){if(document.hidden)netFrame(Math.min(.1,dt));ntSendMe();if(now-NT.heard>12000&&NT.link)NT.link.close()}}
function ntClock(){if(NT.wk)return;NT.last=performance.now();try{NT.wk=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),100)'],{type:'text/javascript'})));NT.wk.onmessage=ntBeat}catch(e){NT.wk=setInterval(ntBeat,100)}}
// ---------- the host: what a guest did ----------
const ntN=v=>Number.isFinite(v)?v:0,ntK=k=>Object.prototype.hasOwnProperty.call(IT,k);
const ntGive=(k,n)=>{if(ntK(k))inv[k]=Math.max(0,(inv[k]||0)+Math.round(ntN(n)*1e6)/1e6)};
function ntFree(b){if(BELTY[b.t]){const h=evLow(b);return h>0?!evLst(b.lx,b.ly).some(q=>evLow(q)<h+1&&evHigh(q)+1>h):!LG.get(b.ly*LW+b.lx)}for(let j=b.y;j<b.y+b.fh;j++)for(let i=b.x;i<b.x+b.fw;i++)if(b.sto?STR.U.get(stK(b.sto,i,j)):grid.get(j*W+i))return false;return true}
const NT_DO={
 i(p,d){for(const k in d)ntGive(k,d[k])},
 'b+'(p,id,d){if(NT.b.has(id)||Math.floor(id/1e7)!==p.i)return;const b=ntWith(()=>svNewB(d));if(!b)return;if(!ntFree(b)){p.no.push(['x',id,0]);return}ntNew(d,id)},
 'b-'(p,id){const b=NT.b.get(id);if(b&&b!==hq&&!b.dead)destroy(b,true)},
 rq(p,id){const b=NT.b.get(id);if(b&&!b.dead&&b!==hq){const e=ntB(b);if(b._h){const d=ntDiff(b._h,e);if(d)NT.ops.push(['q',id,d]);b._h=e}p.no.push(['b',id,e])}else if(id)p.no.push(['x',id,0])},
 g(p,id,q){const b=NT.b.get(id);if(!b||b.dead||b===hq)return;const g=b.ghost,pos=ntPos(b),f=ntDec(q.f||{});let off=false;const num=(o,n,max)=>{for(const k in n)o[k]=Math.max(0,ntN(o[k])+ntN(n[k]));if(n.hp&&max)o.hp=Math.min(max,o.hp);if(n.wp)o.wp=Math.min(1,o.wp)},pay=(o,f,c)=>{if(f.paid&&o.paid)for(const k in c)ntGive(k,c[k]-(o.got&&o.got[k]||0))};
  if(NT_POS.some(k=>k in f)){ntOff(b);off=true}pay(b,f,b.cost);ntGone(b,q.x);ntLess(b,f);for(const k in f)if(!ntBad(k)&&k!=='mods')b[k]=f[k];num(b,q.n||{},b.mhp);for(const s of['st','got'])if(q[s]){b[s]=b[s]||{};num(b[s],q[s]);for(const k in b[s])if(!(b[s][k]>0))delete b[s][k]}if(off)ntPut(b);
  let calc=!!q.c;for(const[a,v,d]of q.m||[]){if(!b.mods)break;const i=b.mods.findIndex(m=>ntVx(m)===(a==='+'?ntVx(v):v)),m=b.mods[i];if(a==='+'){if(i<0&&MOD[v.k]&&Array.isArray(v.vx)){const oc=fOcc(b);if(!v.vx.some(c=>oc.has(c.join())))b.mods.push(ntDec(v))}calc=true}else if(a==='-'){if(m)b.mods.splice(i,1);calc=true}
   else if(m){const g=ntDec(d.f||{});pay(m,g,MOD[m.k].cost);for(const k in g)if(!ntBad(k)&&k!=='vx'&&k!=='k')m[k]=g[k];for(const k of d.x||[])if(!ntBad(k))delete m[k];num(m,d.n||{},modMax(m));if(d.got){m.got=m.got||{};num(m.got,d.got)}calc=true}}
  if(calc&&b.mods)frameCalc(b);if(g&&!b.ghost){b.hp=b.mhp;b.wp=1}if(off||g!==b.ghost||BELTY[b.t])flowDirty=orderDirty=true;NT.hot.add(b)},
 s(p,L){ntStSet(L);for(const[k]of L)NT.st.delete(k)}, // so that everybody hears of it
 'q+'(p,L,g){if(g)wbSync();for(const k of L)if(WB[k]){wbQ.push(k);if(g)wbMark([k]);if(EQ_L[k])NT.eq[k]=p.i}},qc(){wbQ=[];wbP=-1;wbO={a:{},b:{},t:{}}},
 c(p,id,o){const d=CW.L.find(d=>d.id===id);if(!d)return;const q=ntDec(o);if(q&&q.m==='route'&&(!q.a||!q.b||!ntK(q.k)))return;if(q&&q.m==='fol')q.who=p.i;cwSet(d,q)},
 cb(p,id,L){const d=CW.L.find(d=>d.id===id);if(!d)return;for(const[a,i,v]of L){if(a==='mg'){d.mg=Math.max(0,ntN(d.mg)+ntN(v));continue}if(a==='pr'){if(PRESS[v])d.pr=v;continue}if(a==='pri'){if(['near','tough','fly'].includes(v))d.pri=v;continue}if(a==='bc'){if(BC[v])d.bc=v;continue}
   const m=(d.mods||[]).find(m=>m.dk===i),n=v||{};if(a==='-'){if(m){if(BKW[m.k])d.mg=0;d.mods.splice(d.mods.indexOf(m),1)}continue}
   if(a==='+'){if(!m&&BK_AT[d.k]&&BK_AT[d.k][i]&&BKM[n.k]&&!bkWhy(d,i,n.k))(d.mods=d.mods||[]).push({k:n.k,dk:i,vx:[[0,0,i]],face:-1,ghost:1,paid:0,wp:0,p:0});continue}
   if(!m||m.k!==n.k)continue;if(n.paid){if(m.paid)for(const k in MOD[m.k].cost)ntGive(k,MOD[m.k].cost[k]);m.paid=1}if(n.got){m.got=m.got||{};for(const k in n.got)m.got[k]=Math.max(0,ntN(m.got[k])+ntN(n.got[k]))}m.wp=Math.min(1,Math.max(0,ntN(m.wp)+ntN(n.wp)));if(n.done)m.ghost=0}
  d._cap=d._cap||bkCap(d);frameCalc(d)},
 h(p,x,z,l,it){for(const k in it)if(ntK(k)&&it[k]>0)cwHeap(x,z,l,{[k]:it[k]})},
 'h-'(p,x,z,it){const h=CW.P.find(h=>Math.hypot(h.x-x,h.z-z)<.3);if(!h)return;for(const k in it){h.it[k]=(h.it[k]||0)-it[k];if(!(h.it[k]>0))delete h.it[k]}if(!Object.keys(h.it).length)CW.P.splice(CW.P.indexOf(h),1)},
 // equipment (99-gear.js): the harpoon drags an enemy or a heap, a Mine is laid, a Repair charge mends the HQ
 dr(p,i,x,y){const e=NT.e.get(i);if(e&&!e.dead&&EN[e.t].cost<2&&Math.hypot(ntN(x)-e.x,ntN(y)-e.y)<6){e.x=ntN(x);e.y=ntN(y)}},hm(p,x,z,u,v,l){const h=CW.P.find(h=>Math.hypot(h.x-x,h.z-z)<.3);if(h){h.x=ntN(u);h.z=ntN(v);h.l=ntN(l)}},
 mi(p,x,z){if(GR.m.length<20)GR.m.push({x:ntN(x),z:ntN(z),t:1.5})},pq(){hq.hp=Math.min(hq.mhp,hq.hp+hq.mhp*.15)},
 // the Decoy is put down; what a guest wears for the rack and the tap, and what is in its pack
 dc(p,x,z,y,h){GR.D=GR.D.filter(d=>d.o!==p.i);GR.D.push({o:p.i,x:ntN(x),z:ntN(z),y:ntN(y),h:ntN(h),hp:GR.DH,t:GR.DT})},
 eg(p,v){const pk={};for(const k in v.pk||{})if(ntK(k)&&v.pk[k]>0)pk[k]=Math.min(99,ntN(v.pk[k]));p.eg={r:v.r?1:0,t:v.t?1:0,q:v.q?1:0,pk,rm:ntN(v.rm)}},
 l(p,x,y,n){const q=LQ.L.find(q=>Math.hypot(q.x-x,q.y-y)<.3);if(q&&(q.n-=n)<=0)LQ.L=LQ.L.filter(o=>o!==q)},
 u(p,k,id,d,src){const t=k==='c'?CORE.p.find(q=>(q.i??-1)===id):k==='t'?TR.p.find(n=>n.terr===id):k==='n'?nests.find(n=>n._n===id):NT.e.get(id);if(t&&!t.dead&&d>0&&d<500)hurt(t,d,typeof src==='string'?src:undefined)},
 o(p,x,y,n){const i=y*W+x,o=ore.get(i);if(!o)return;o.a-=Math.max(0,ntN(n));if(o.a<=0){ore.set(i,null);groundDirty=true}},
 wr(p,x,y){const w=wrecks.get(y*W+x);if(w)clearWreck(w)},
 ru(p,v){for(const k of['got','seen','giv'])Object.assign(RU[k],v[k]);for(const k in v.n)RU.n[k]=(RU.n[k]||0)+ntN(v.n[k]);RU.thr+=ntN(v.thr);if(v.thr)thCalc()},
 lb(p,a,k,n){if(a==='go'&&LBP[k])lbStart(k);if(a==='stop')lbStop(null);if(a==='art'&&ART[k]&&n>0&&n<100)lbTake(k,Math.floor(n));if(a==='stock'&&ART[k]&&inv[k]>0){const q=Math.floor(inv[k]);inv[k]-=q;lbTake(k,q)}if(a==='out'&&ART[k])LB.out[k]=(LB.out[k]||0)+1;if(a==='pod')LB.pod=1},
 fit(p,k){if(!SHP.parts.some(q=>q[0]===k))return;(END.fit=END.fit||{})[k]=1;if(shpFit()===3&&!shpUpNow())hamRise()},
 ha(p,a){if(a==='sheng'&&shpUpNow()&&!shpOn())shpStart();if(a==='shoff'&&shpOn())shpStop();if(a==='shgo'&&shpOn()&&!END.eng)shpFly()}};
function ntHear(p,m){p.seen=performance.now();
 if(m.t==='p'){for(const[i,k]of['x','y','z','yaw','pitch','dead','hp'].entries())p[k]=ntN(m.v[i]);p.sel=m.s;p.ground=!!m.g;return}
 if(m.t==='look'){p.look=wdOk(m.k);ntAll({t:'who',who:ntWho()});return}
 if(m.t==='me'){if(m.v&&m.v.P){m.v.id=p.pid;m.v.name=p.name;p.mem=NT.mem[p.pid]=m.v}return}
 if(m.t==='o'&&!p.new){p.no=[];NT.quiet++;try{for(const[k,...a]of m.o)if(Object.prototype.hasOwnProperty.call(NT_DO,k))try{NT_DO[k](p,...a)}catch(e){console.warn('from',p.name,k,e.stack)}}finally{NT.quiet--}p.ack=m.s;if(p.no.length)p.link.send({t:'r',o:p.no})}}
// once: a browser may say twice that a connection is open, and then everything that guest did counted double (the lost gears of v2.96)
function ntJoined(c){let p=null;c.once('open',()=>{const link=ntLink(c,m=>{if(p)return ntHear(p,m);if(m.t!=='hi')return;const no=w=>{link.send({t:'no',w});setTimeout(()=>link.close(),1500)};
   if(m.v!==VER)return no('v'+'er:'+VER);const pid=ntClean(m.id).slice(0,24),old=ntNear().find(q=>q.pid===pid);if(old){old.on=false;old.link.close();NT.pl.delete(old.i)}if(!started)return no('wait');if(ntNear().length>=NT.max-1)return no('full');
   let i=1;while(NT.pl.has(i))i++;p={i,pid,link,on:true,new:true,name:ntClean(m.name||'').trim().slice(0,16)||'Player '+(i+1),look:wdOk(m.look),x:P.x,y:0,z:P.z,yaw:0,pitch:0,dead:0,hp:BAL.hp,ack:0,no:[],seen:performance.now(),mem:NT.mem[pid]||null};NT.pl.set(i,p);
   if(p.mem&&p.mem.P){p.x=ntN(p.mem.P.x);p.z=ntN(p.mem.P.z)}toast(ntEsc(p.name)+' has joined');ntAll({t:'who',who:ntWho(),say:p.name+' has joined'},p);ntMenu()},
  ()=>{if(!p||!p.on)return;p.on=false;NT.pl.delete(p.i);toast(ntEsc(p.name)+' has left');ntAll({t:'who',who:ntWho(),say:p.name+' has left'});ntMenu()})})}
const ntEsc=s=>ntClean(s);
// ---------- hosting ----------
function ntHost(){if(ntOn())return Promise.resolve();NT.code=ntLS('fs-room')||ntRnd(10);ntLS('fs-room',NT.code);NT.say='Opening your game…';ntMenu();
 return ntLoad().then(()=>{let n=0;const go=()=>{const q=NT.peer=ntPeer(NT_PRE+NT.code);q.on('open',()=>{NT.say='';if(!ntH()){NT.role='h';NT.re=true;ntClock()}ntMenu()});q.on('connection',ntJoined);
   q.on('disconnected',()=>{if(ntH()&&NT.peer===q&&!q.destroyed)setTimeout(()=>{try{if(q.disconnected&&!q.destroyed)q.reconnect()}catch(e){}},3000)});
   q.on('error',e=>{if(e.type==='unavailable-id'&&!ntH()){q.destroy();if(++n<4)setTimeout(go,2500);else{n=0;NT.code=ntRnd(10);ntLS('fs-room',NT.code);go()}return}if(!ntH()&&/network|server|socket|browser|ssl/.test(e.type)){q.destroy();NT.peer=null;NT.say=e.type==='browser-incompatible'?'This browser cannot connect players.':'The matchmaking service cannot be reached. Try again in a moment.';ntMenu()}})};go()},()=>{NT.say='Could not load the co-op code. Try again.';ntMenu()})}
function ntStop(){if(ntH()){ntAll({t:'bye'});const q=NT.peer;NT.role=null;for(const p of ntNear()){p.on=false}NT.pl.clear();setTimeout(()=>q.destroy(),500);NT.peer=null;ntMenu()}}
addEventListener('pagehide',()=>{if(ntH())ntAll({t:'bye'});else if(ntG()&&NT.up)try{ntSendMe(1)}catch(e){}});
const ntUrl=()=>location.origin+location.pathname+location.search+'#join='+NT.code;
// ---------- a guest ----------
function ntJoin(code){NT.role='g';document.body.classList.add('guest');NT.code=code;NT.t0=performance.now();ntClock();ntCard('Looking for the game…');return ntLoad().then(ntTry,()=>ntCard('Could not load the co-op code. Reload the page to try again.',1))}
function ntTry(){let done=false;const q=NT.peer=ntPeer(),again=w=>{if(done)return;done=true;try{q.destroy()}catch(e){}NT.up=false;NT.link=null;if(NT.end)return;if(performance.now()-NT.t0>60000)return ntCard(w||'The game cannot be reached. Is the host still playing? Some networks also block direct connections between players.',1);ntCard(NT.had?'Connection lost. Trying again…':'Looking for the game…');setTimeout(ntTry,3000)};
 const to=setTimeout(()=>{if(!NT.link)again()},15000);
 q.once('open',()=>{const c=q.connect(NT_PRE+NT.code,{reliable:true,serialization:'raw'});c.once('open',()=>{clearTimeout(to);NT.heard=performance.now();NT.link=ntLink(c,m=>{NT.heard=performance.now();
   if(m.t==='world'){NT.q=[];ntEnter(m)}else if(m.t==='no'){NT.end=true;ntCard(m.w==='full'?'This game is full: four can play together.':m.w==='wait'?'The host has not started playing yet. Reload the page in a moment.':'The host plays '+ntClean(m.w).slice(4)+', you have '+VER+'. Both reload the page, then try again.',1)}
   else if(m.t==='bye'){NT.end=true;NT.up=false;ntCard('The host has closed the game.',1)}else NT.q.push(m)},()=>{if(NT.up)NT.t0=performance.now();again()});NT.link.send({t:'hi',v:VER,id:ntPid(),name:ntName(),look:wdMine()})})});
 q.on('error',e=>{if(e.type==='peer-unavailable'||!NT.link)again(e.type==='browser-incompatible'?'This browser cannot connect players.':'')})}
function ntEnter(m){const s=m.s,back=!!NT.up||NT.had;let me=s.players[0];NT.sim++;NT.quiet++;try{OPT.terr=m.terr;newGame();if(!me||!me.P||!me.P.x){me=ntWith(svPlayer);me.P.x+=(m.i-2)*1.6;me.P.z+=1.2}me.tut={};if(back&&NT.had)Object.assign(me,{P:svEnc(P0||P),pack:NT.pk});s.players=[me];svAt=svAt0;svApply(s)}finally{NT.sim--;NT.quiet--;svRef=null}
 TUT.on=false;NT.me=m.i;NT.role='g';ntReset();
 if(m.b.length!==blds.length||m.n.length!==nests.length)throw new Error('worlds differ');blds.forEach((b,i)=>{ntTag(b,'b',m.b[i]);NT.b.set(m.b[i],b)});nests.forEach((n,i)=>{ntTag(n,'n',m.n[i]);NT.n.set(m.n[i],n)});if(m.e.length===enemies.length)enemies.forEach((e,i)=>{ntTag(e,'e',m.e[i]);NT.e.set(m.e[i],e);e._x=e.x;e._y=e.y});
 blds.forEach(b=>b._h=ntB(b));hq._n=0;hq.hp=m.h;NT.b.set(0,hq);NT.hinv={...inv};NT.un=[];NT.seq=0;ntStDiff();ntRoster(m.who);
 $('ov').style.display='none';started=true;over=false;paused=false;setTool('gun');sel=null;lastInfo='';NT.up=true;evGrow();const f=!NT.had;NT.had=true;if(m.over)lose();ntSeen();ntBase();if(f)toast('You are in '+ntEsc((NT.pl.get(0)||{}).name||'the host')+'\'s world. Everything you build and find belongs to all of you')}
let P0=null;
function ntRoster(L){const old=NT.pl;NT.pl=new Map();for(const[i,name,look]of L||[])if(i!==NT.me)NT.pl.set(i,Object.assign(old.get(i)||{i,x:0,y:0,z:0,yaw:0},{name:ntClean(name).slice(0,16),look:wdOk(look)}))}
function ntSeen(){NT.rs=ntClone(RU);NT.fit={...END.fit}}
const ntClone=r=>JSON.parse(ntJ({got:r.got,seen:r.seen,giv:r.giv,n:r.n,thr:r.thr}));
// a toast from the host: pictures come as names between two control letters
const ntSayOut=t=>String(t).replace(/<img class="ri" src="([^"]*)"[^>]*>/g,(a,s)=>{const k=Object.keys(ICON).find(k=>ICON[k]===s);return k?'{{'+k+'}}':''}).replace(/<[^>]*>/g,''),ntSayIn=t=>ntClean(t).slice(0,400).replace(/\{\{(\w+)\}\}/g,(a,k)=>ICON[k]?ic(k):'');
const NT_GOT={
 x(i,loud){const b=NT.b.get(i);NT.b.delete(i);NT.rq.delete(i);if(b&&!b.dead)ntDrop(b,loud)},
 b(i,d){const b=NT.b.get(i);if(b&&!b.dead){if(ntHot(b))return ntAsk(i);ntSet(b,d);b._h=d;return}const q=ntWith(()=>svNewB(d));if(!q)return;
  // something of ours that the host never took stands there
  const c=BELTY[q.t]?[LG.get(q.ly*LW+q.lx),...evLst(q.lx,q.ly)].filter(o=>o&&evLow(o)===evLow(q)):[...Array(q.fw*q.fh).keys()].map(k=>[q.x+k%q.fw,q.y+(k/q.fw|0)]).map(([x,y])=>q.sto?STR.U.get(stK(q.sto,x,y)):grid.get(y*W+x));for(const o of new Set(c))if(o&&o!==hq&&!o.dead){NT.b.delete(o._n);ntDrop(o)}
  const n=ntNew(d,i);if(n){n._h=d;NT.b.set(i,n)}},
 q(i,d){const b=NT.b.get(i);if(!b||b.dead)return;if(ntHot(b)||!ntPatch(b,d))ntAsk(i);else if(b._h)ntMerge(b._h,d)},
 p(L){for(let i=0;i<L.length;i+=4){const b=NT.b.get(L[i]);if(!b||b.dead)continue;const it=L[i+1]||null;if(b.it===it&&Math.abs(b.p-L[i+2]/50)<.6)continue;b.it=it&&ntK(it)?it:null;b.p=L[i+2]/50;b.iv=L[i+3]/999}},
 s:ntStSet,
 d(t,g,app){if(!EN[t]&&/^d\d+$/.test(t)&&Array.isArray(g)&&g.length>=16)evAdd(t,g,app)},
 e(i,d){if(!EN[d.t]||NT.e.has(i))return;const e=Object.assign(ntDec(d),{tg:null,hit:0});ntTag(e,'e',i);e._x=e.x;e._y=e.y;NT.e.set(i,e);enemies.push(e);evAsk(e.t)},
 ex(i,loud){const e=NT.e.get(i);NT.e.delete(i);if(!e)return;if(loud&&!e.dead){NT.fx++;const k=[inv,kills,LQ.L,ntJ(ST())];inv={...inv};LQ.L=[];try{hurt(e,1e9)}finally{[inv,kills,LQ.L]=k;END.st=JSON.parse(k[3]);NT.fx--}}e.dead=true;enemies=enemies.filter(q=>q!==e)},
 n(L,pl){const old=NT.n;NT.n=new Map();for(const[i,x,y,cx,cy,hp,mhp,terr]of L){const n=old.get(i)||(terr&&TR.p.find(n=>n.terr===terr))||{nest:1,hit:0,...(terr?{terr,g:4,ht:-1e9}:{})};Object.assign(n,{x,y,cx,cy,hp,mhp});ntTag(n,'n',i);NT.n.set(i,n)}for(const[i,n]of old)if(!NT.n.has(i)&&!(n.terr&&!(TR.st[n.terr]||{}).dead)){n.hp=0;try{efDie(n)}catch(e){}}nests=[...NT.n.values()];plan=pl.map(i=>NT.n.get(i)).filter(Boolean);if(!plan.length)plan=null;groundDirty=true},
 c(o,x,z,h){let d=CW.L.find(d=>d.id===o.id);const q=ntDec(o);if(!CWT[q.k])return;if(!d){d=cwDress({id:q.id,k:q.k,x,z,h,e:1,v:0,hp:q.hp});d._idle=1;d._x=x;d._z=z;d._h=h;CW.L.push(d)}const hot=performance.now()-(d._ct||-1e9)<800;d._pm=null;if(hot)d._pm={mods:q.mods,mg:q.mg,pri:q.pri,pr:q.pr,bc:q.bc};else ntCwSet(d,q);for(const k of NT_CK)if(!['id','k','mods','mg','pri','pr','bc'].includes(k)){if(q[k]===undefined)delete d[k];else d[k]=q[k]}d.ld=q.ld||null;d.ord=q.ord||null;d.l=q.l||0;d._s=ntClean(q.s||'');d._in=!!q.in;if(sel===d)lastInfo=''},
 cx(i){const d=CW.L.find(d=>d.id===i);if(!d)return;CW.L.splice(CW.L.indexOf(d),1);d.dead=true;burst(d.x/S,d.z/S,STH*d.l+.6,16,'blast',5)},
 cp(L){for(let i=0;i<L.length;i+=5){const d=CW.L.find(d=>d.id===L[i]);if(d){d._x=L[i+1]/50;d._z=L[i+2]/50;d._h=L[i+3]/100;d.e=L[i+4]/200}}},
 w(k,v){if(Object.prototype.hasOwnProperty.call(NT_W,k))NT_W[k][1](ntDec(v))},
 o(L){for(let i=0;i<L.length;i+=3){const j=L[i+1]*W+L[i],o=ore.get(j),a=L[i+2];if(o){if(a>0)o.a=a;else{ore.set(j,null);groundDirty=true}}else oreD.set(j,a)}},
 wr(x,y){const w=wrecks.get(y*W+x);if(w)clearWreck(w)},
 tc(i,k){const e=NT.e.get(i);if(e&&!e.dead)raLoad(e,k)},tg(o,v,z,g){raPut({o,v,z:ntN(z)||1,g:ntN(g)||10,t0:time})},tp(i){const e=NT.e.get(i);if(e&&!e.dead)pgLoad(e)},tk(i,k,x,z,sec){pgGot(i,k,x,z,sec)},/* 99-ping.js */tv(V,b,z){raBolt(V,b,ntN(z)||1)}, // 99-ranged.js: it gets ready, a glob on its way, a strike of lightning
 m(t,r){NT.say2=1;try{ntToast(ntSayIn(t),r)}finally{NT.say2=0}},
 lose(){lose()},win(){win()},end(k){if(END_TXT[k])endShow(k)},
 hp(d,i){if(i===NT.me)NT.hurt=(NT.hurt||0)+ntN(d)},eq(k,i){if(i===NT.me&&EQ_L[k])NT.eqGot=k},pk(k,n){if(ntK(k))grGot(k,ntN(n))}};
const ntHot=b=>performance.now()-(b._t||-1e9)<800,ntAsk=i=>{if(!NT.rq.has(i))NT.rq.set(i,performance.now()+900)};
function ntMerge(h,d){for(const k of d.x||[])delete h[k];Object.assign(h,d.f);for(const i in d.m||{})if(h.mods&&h.mods[i]){for(const k of d.m[i].x||[])delete h.mods[i][k];Object.assign(h.mods[i],d.m[i].f)}}
function ntTake(m){if(m.t==='who'){ntRoster(m.who);if(m.say)toast(ntEsc(m.say));ntMenu();return}for(const[k,...a]of m.o||[])if(Object.prototype.hasOwnProperty.call(NT_GOT,k))try{NT_GOT[k](...a)}catch(e){console.warn('from the host:',k,e.stack)}if(m.t!=='k')return;
 if(Math.abs(time-m.T)>.4)time=m.T;else time+=(m.T-time)*.1;if(speed!==m.s){speed=m.s;$('bS').textContent=speed+'x'}NT.z=!!m.z;[waveN,waveT]=m.w;warned=!!m.w[2];NT.g=m.g;hq.hp=m.h;hqBurn=m.hb;wbP=m.q;if(spawnQ.length!==m.sq)spawnQ=Array(m.sq).fill({t:'crawl',at:1e12,n:plan&&plan[0]});
 if(m.c){CORE.near=!!m.c[0];CORE.l=m.c[1]}else CORE.near=false;
 for(const[i,x,y,z,yaw,pitch,dead]of m.p){const p=NT.pl.get(i);if(p){if(!p.on){p.x=x;p.y=y;p.z=z}Object.assign(p,{on:true,_x:x,_y:y,_z:z,yaw,pitch,dead})}}
 for(let i=0;i<m.e.length;i+=6){const e=NT.e.get(m.e[i]);if(e){e._up=m.e[i+5]/20;e._x=m.e[i+1]/50;e._y=m.e[i+2]/50;e._hd=m.e[i+3]/50;if(m.e[i+4]<e.hp)e.hit=.1;e.hp=m.e[i+4]}}
 if(m.v)for(const k in m.v)if(ntK(k)||k in inv)NT.hinv[k]=m.v[k];const a=m.a[NT.me]||0,n=NT.un.length;NT.un=NT.un.filter(u=>u.s>a);if(m.v||n!==NT.un.length){inv={...NT.hinv};for(const u of NT.un)for(const k in u.d)inv[k]=(inv[k]||0)+u.d[k];for(const k in inv)if(inv[k]<0)inv[k]=0}}
// ---- what this player did since ntBase ----
const NT_NUM=['hp','wp'];
function ntEdit(b,a,c,stat){const d=ntDiff(a,c,stat);if(!d)return null;const o={},num=(f,x,y)=>{for(const k of NT_NUM)if(k in f&&typeof x[k]==='number'&&typeof y[k]==='number'&&!(k==='hp'&&f.ghost===0)){(f.$n=f.$n||{})[k]=y[k]-x[k];delete f[k]}},bag=(x,y)=>{const r={};for(const k of new Set([...Object.keys(x||{}),...Object.keys(y||{})])){const v=((y||{})[k]||0)-((x||{})[k]||0);if(v)r[k]=v}return Object.keys(r).length?r:undefined};
 const f=d.f;delete f.hit;num(f,a,c);if(f.$n){o.n=f.$n;delete f.$n}for(const s of['st','got']){if(s in f||d.x.includes(s)){o[s]=bag(a[s],c[s]);delete f[s];d.x=d.x.filter(k=>k!==s)}}
 const M=[],am=a.mods||[],cm=c.mods||[];if(f.mods||d.m){delete f.mods;for(const m of am)if(!cm.some(q=>ntVx(q)===ntVx(m)))M.push(['-',ntVx(m)]);for(const m of cm){const w=am.find(q=>ntVx(q)===ntVx(m));if(!w){M.push(['+',m]);continue}const e=ntDiff(w,m,stat);if(!e)continue;delete e.f.hit;num(e.f,w,m);if(e.f.$n){e.n=e.f.$n;delete e.f.$n}if('got'in e.f||e.x.includes('got')){e.got=bag(w.got,m.got);delete e.f.got;e.x=e.x.filter(k=>k!=='got')}M.push(['=',ntVx(m),e])}}
 if(Object.keys(f).length)o.f=f;if(d.x.length)o.x=d.x;if(M.length)o.m=M;return Object.keys(o).length?o:null}
const ntMine=()=>new Set([aim&&aim.b,sel,infoB,G&&G.t&&G.b].filter(b=>b&&b._k==='b'&&b!==hq&&!b.dead));
function ntBase1(b){if(b&&b._k==='b'&&b!==hq&&!b.dead&&b._bt!==NT.fr){b._bt=NT.fr;b._b=ntB(b)}}
// a drone's modules, ammo and target: the host's word, but not within a moment of your own work on them (_ct; _pm waits till then)
function ntCwSet(d,q){const was=d.mods||[];d.mods=(Array.isArray(q.mods)?q.mods:[]).filter(m=>BKM[m.k]&&Array.isArray(m.vx)).map(m=>{const o=was.find(o=>o.dk===m.dk&&o.k===m.k);if(!o)return m;if(!m.got)delete o.got;return Object.assign(o,m)});d.mg=q.mg||0;if(q.pri)d.pri=q.pri;if(q.pr)d.pr=q.pr;if(q.bc)d.bc=q.bc;if(BK_AT[d.k])d._cap=bkCap(d);if(sel===d)lastInfo=''}
const ntCwNow=d=>({m:ntBk(d).map(m=>({...m,got:{...m.got}})),mg:d.mg||0,pri:d.pri,pr:d.pr,bc:d.bc});
function ntCwEdit(d){const a=d._bw,b=ntCwNow(d),L=[];for(const m of a.m)if(!b.m.some(n=>n.dk===m.dk&&n.k===m.k))L.push(['-',m.dk]);
 for(const n of b.m){let m=a.m.find(m=>m.dk===n.dk&&m.k===n.k);if(!m){L.push(['+',n.dk,{k:n.k}]);m={ghost:1,paid:0,wp:0,got:{}}}const v={},g={};if(n.paid&&!m.paid)v.paid=1;if(n.wp!==m.wp)v.wp=n.wp-m.wp;for(const k in n.got){const c=n.got[k]-(m.got[k]||0);if(c)g[k]=c}if(Object.keys(g).length)v.got=g;if(!n.ghost&&m.ghost)v.done=1;if(Object.keys(v).length)L.push(['=',n.dk,{k:n.k,...v}])}
 if(b.mg!==a.mg&&!L.some(o=>o[0]==='-'))L.push(['mg',0,b.mg-a.mg]);if(b.pri!==a.pri)L.push(['pri',0,b.pri]);if(b.pr!==a.pr)L.push(['pr',0,b.pr]);if(b.bc!==a.bc)L.push(['bc',0,b.bc]);return L}
function ntBase(){NT.fr=(NT.fr||0)+1;NT.inv={...inv};for(const b of ntMine())ntBase1(b);NT.wq=wbQ.slice();NT.hp=new Map(CW.P.map(h=>[h,{...h.it}]));NT.lq=new Map(LQ.L.map(q=>[q,q.n]));NT.ore=new Map();const x=P.x/S,y=P.z/S;for(const n of nodes)if(Math.abs(n[0]-x)<14&&Math.abs(n[1]-y)<14){const o=ore.get(n[1]*W+n[0]);if(o)NT.ore.set(n,o.a)}NT.hot.clear();NT.od=orderDirty;for(const d of CW.L){if(d._pm&&performance.now()-d._ct>=800){ntCwSet(d,d._pm);d._pm=null}d._bw=ntCwNow(d)}}
function ntCatch(){const o=NT.ops;NT.ops=[];const now=performance.now();
 for(const[i,b]of NT.b)if(b.dead&&b!==hq){NT.b.delete(i);o.push(['b-',i])}
 for(const b of blds)if(b._n===undefined){ntTag(b,'b',NT.me*1e7+NT.id++);NT.b.set(b._n,b);b._h=ntB(b);b._t=now;ntAsk(b._n);o.push(['b+',b._n,b._h])}
 const E=new Set([...ntMine(),...NT.hot]);if(G&&G.mine)for(const b of G.mine)if(b&&b._k==='b')E.add(b);if(orderDirty&&!NT.od)for(const b of blds)if(BELTY[b.t]&&b._h&&b.d!==b._h.d)E.add(b);
 for(const b of E){if(b.dead||b===hq||b._t===now)continue;const c=ntB(b),e=b._bt===NT.fr?ntEdit(b,b._b,c):b._h?ntEdit(b,b._h,c,1):null;if(!e)continue;b._t=now;NT.rq.delete(b._n);ntAsk(b._n);b._h=c;o.push(['g',b._n,e])}
 if(STR.v!==NT.sv){NT.sv=STR.v;const s=ntStDiff();if(s.length)o.push(['s',s])}
 if(ntJ(wbQ)!==ntJ(NT.wq)){if(!wbQ.length)o.push(['qc']);else if(wbQ.length>NT.wq.length)o.push(['q+',wbQ.slice(NT.wq.length),wbO.g?1:0]);wbO.g=0}
 for(const h of CW.P){const w=NT.hp.get(h)||{},up={},dn={};for(const k of new Set([...Object.keys(w),...Object.keys(h.it)])){const v=(h.it[k]||0)-(w[k]||0);if(v>0)up[k]=v;if(v<0)dn[k]=-v}if(Object.keys(up).length)o.push(['h',h.x,h.z,h.l,up]);if(Object.keys(dn).length)o.push(['h-',h.x,h.z,dn])}
 for(const[h,it]of NT.hp)if(!CW.P.includes(h)){NT.took.set(ntTk('h',h.x,h.z),now);o.push(['h-',h.x,h.z,it])}
 for(const[q,n]of NT.lq){const m=LQ.L.includes(q)?q.n:0;if(m<n){if(!m)NT.took.set(ntTk('l',q.x,q.y),now);o.push(['l',q.x,q.y,n-m])}}
 for(const[n,a]of NT.ore){const q=ore.get(n[1]*W+n[0]),m=q?q.a:0;if(m<a)o.push(['o',n[0],n[1],a-m])}
 for(const d of CW.L)if(d._bw){const L=ntCwEdit(d);if(L.length){d._ct=now;o.push(['cb',d.id,L])}}
 {const r=NT.rs,v={got:{},seen:{},giv:{},n:{},thr:RU.thr-r.thr};let any=v.thr!==0;for(const k of['got','seen','giv'])for(const i in RU[k])if(!(i in r[k])){v[k][i]=RU[k][i];any=true}for(const i in RU.n)if(RU.n[i]!==(r.n[i]||0)){v.n[i]=RU.n[i]-(r.n[i]||0);any=true}if(any)o.push(['ru',v]);for(const k in END.fit||{})if(!NT.fit[k])o.push(['fit',k])}
 const dv={};for(const k of new Set([...Object.keys(inv),...Object.keys(NT.inv)])){const v=(inv[k]||0)-(NT.inv[k]||0);if(v)dv[k]=v}if(Object.keys(dv).length)o.unshift(['i',dv]);
 for(const[i,t]of NT.rq)if(now>t){NT.rq.delete(i);const b=NT.b.get(i);if(b&&ntHot(b))ntAsk(i);else o.push(['rq',i])}
 if(o.length&&NT.link){NT.seq++;if(Object.keys(dv).length)NT.un.push({s:NT.seq,d:dv});NT.link.send({t:'o',s:NT.seq,o})}}
// the picture between two messages: belts, machines, enemies and drones go on by themselves, and nothing they do counts
function ntSim(dt){time+=dt;waveT=Math.max(0,waveT-dt);lfScan();DRV.t-=dt;if(DRV.t<=0){DRV.t=.5;drvScan()}flowDirty=false;ordT-=dt;if(orderDirty||ordT<=0){buildOrder();ordT=1}flStep(dt);
 let sup=30+(hqBurn>0?75:0),dem=cwMW();const hn=powerStep(dt,sup,dem);[pf,supply,demand]=NT.g||[1,hn.sup,hn.dem];for(const b of order)if(!b.dead)upd(b,dt);
 const k=Math.min(1,dt*10);for(const e of enemies){if(e.hit>0)e.hit-=dt;const dx=(e._x??e.x)-e.x,dy=(e._y??e.y)-e.y,d=Math.hypot(dx,dy);if(d>6){e.x=e._x;e.y=e._y}else{e.x+=dx*k;e.y+=dy*k}if(e._up!==undefined)e.up=(e.up||0)+(e._up-(e.up||0))*k;if(d>.02)e.ph+=dt*10;if(e._hd!==undefined)e.hd+=Math.atan2(Math.sin(e._hd-e.hd),Math.cos(e._hd-e.hd))*k}
 for(const d of CW.L){if(d.hit>0)d.hit-=dt;const dx=(d._x??d.x)-d.x,dz=(d._z??d.z)-d.z;if(Math.hypot(dx,dz)>12){d.x=d._x;d.z=d._z}else{d.x+=dx*k;d.z+=dz*k}d.v=Math.hypot(dx,dz)*10*Math.min(1,.5);if(d._h!==undefined){const a=Math.atan2(Math.sin(d._h-d.h),Math.cos(d._h-d.h));d._tr=a*5;d.h+=a*k}}
 drStep(dt);if((CW.t-=dt)<=0){CW.t=.4;CW.pw=pwSources()}if((RD.k-=dt)<=0){RD.k=.25;rdScan()}
 for(const n of nests)if(n.hit>0)n.hit-=dt;for(const n of TR.p)if(n.hit>0&&!nests.includes(n))n.hit-=dt;const c=coreMain(),cd=coreOff(P.x/S,P.z/S);CORE.live=cd<150;if(cd<320)coreAsk(coreLook());CORE.open+=dt;for(const q of CORE.p)if(q.hit>0)q.hit-=dt}
// a frame on a guest. What is the player's own (moving, picking up, equipment, finding ruins) runs outside the sim, so that it counts
function ntGuest(dt){if(!NT.up)return;if(!NT.z&&!over){movePlayer(dt);lqStep(dt);if(!CW_OFF)cwPick();eqStep(dt);grOwn(dt);ruLook(dt);lbStep(dt)}
 if(NT.hurt){const d=NT.hurt;NT.hurt=0;hurtPlayer(d)}ntCatch();NT.sim++;try{const q=NT.q;NT.q=[];for(const m of q)ntTake(m);if(!over&&!NT.z){const k=[inv,deliv,wbQ,wbP];inv={...inv};deliv={...deliv};try{for(let i=0;i<speed;i++)ntSim(dt)}finally{[inv,deliv,wbQ,wbP]=k}}}finally{NT.sim--}
 if(NT.eqGot){const k=NT.eqGot;NT.eqGot=null;inv[k]=EQ_L[k].use?2:1;NT.eqOk=1;try{eqTake()}finally{NT.eqOk=0}inv[k]=0}
 if(!NT.z&&!over){if(!RG.wg&&!RG.wl.length)trWarm(1.5);if((TR.t-=dt)<=0){TR.t=.5;trList();trMarks()}}
 paused=NT.z;NT.sv=STR.v;ntStDiff();ntSeen();ntBase()}
netFrame=dt=>{if(!ntG()||!NT.had)return false;ntGuest(dt);return true};
function ntSendMe(end){if(!NT.link)return;NT.link.send({t:'p',v:[P.x,P.y,P.z,P.yaw,P.pitch,P.dead>0?1:0,Math.round(P.hp)].map(v=>Math.round(v*100)/100),s:sel&&sel._k==='b'?sel._n:aim&&aim.b?aim.b._n:undefined,g:P.ground?1:0});P0={...P};NT.pk={...pack};
 if(end||(NT.tk++)%20===0){const v={P:svEnc(P),pack:svEnc(pack),equip:{kn:{...EQ.kn},own:{...EQ.own},on:{...EQ.on},seek:EQ.seek,ft:EQ.ft,n:{...EQ.n}},gear:{tq:GR.tq,dc:GR.dc}},s=ntJ(v);if(s!==NT.ms){NT.ms=s;NT.link.send({t:'me',v})}}}
// ---------- the rest of the game, told who is who. This file is loaded last, so these come first ----------
const ntToast=toast;toast=function(t,r){if(NT.sim||NT.fx||NT.quiet)return;if(ntH()&&NT.step&&!NT.own&&!NT.as&&ntNear().length)NT.ops.push(['m',ntSayOut(t),r?1:0]);return ntToast(t,r)};
// runs f as if the player were p
function ntAs(p,f){if(!p||p===P)return f();const K=['x','y','z','yaw','dead','hp','ground'],w=K.map(k=>P[k]);NT.as=p;for(const k of K)P[k]=p[k];try{return f()}finally{NT.as=null;K.forEach((k,i)=>P[k]=w[i])}}
const ntClose=(x,y)=>{let b=P,bd=1e9;for(const p of allP()){const d=p.dead>0?1e8:Math.hypot(p.x/S-x,p.z/S-y);if(d<bd){bd=d;b=p}}return b};
const ntOwn=f=>function(){NT.own++;try{return f.apply(this,arguments)}finally{NT.own--}};
{const _s=step;step=function(dt){NT.step++;try{return _s(dt)}finally{NT.step--}};
 const _u=updEnemy;updEnemy=function(e,dt){return ntH()&&ntNear().length?ntAs(ntClose(e.x,e.y),()=>_u(e,dt)):_u(e,dt)};
 const _cl=coreLash;coreLash=function(c){return ntAs(ntClose(c.cx,c.cy),()=>_cl(c))};
 const _co=cwOrder;cwOrder=function(d,dt){const o=d.ord;if(o&&o.m==='fol'&&o.who){const p=NT.pl.get(o.who);if(!p||!p.on){cwSet(d,null);return}return ntAs(p,()=>_co(d,dt))}return _co(d,dt)};
 const _hp=hurtPlayer;hurtPlayer=function(d,e){if(NT.sim)return;if(NT.as){const p=NT.as;if(p.dead>0)return;if(e&&e.fam){const was=e.did||0;e.did=was+d*EVW.you;pgLed(e,'p',was)}NT.ops.push(['hp',Math.round(d*10)/10,p.i]);return}return _hp.apply(this,arguments)};
 const _h=hurt;hurt=function(t,d,src){if(!ntG()||NT.fx)return _h.apply(this,arguments);if(NT.sim||!t||t.dead)return;if(GR.f&&!GR.hit)GR.hit=t;t.hit=.1;NT.ops.push(['u',t.core?'c':t.terr?'t':t.nest?'n':'e',t.core?t.i??-1:t.terr||t._n,d,src])};
 const _d=damage;damage=function(){if(ntG())return;return _d.apply(this,arguments)};
 const _x=destroy;destroy=function(b,silent){if(ntG()&&NT.sim&&!NT.fx)return;if(!silent)b._loud=1;return _x.apply(this,arguments)};
 const _w=clearWreck;clearWreck=function(w){if(ntH()&&ntNear().length||ntG()&&!NT.sim&&!NT.fx)NT.ops.push(['wr',w.x,w.y]);return _w.apply(this,arguments)};
 const _f=frameCalc;frameCalc=function(b){if(ntOn()&&!NT.sim&&b._n)NT.hot.add(b);return _f.apply(this,arguments)};const _we=weld;weld=function(b){if(ntOn()&&b._n)NT.hot.add(b);return _we.apply(this,arguments)};
 const _a=doAim;doAim=function(){const r=_a.apply(this,arguments);if(ntG()&&NT.up){ntBase1(aim.b);ntBase1(infoB)}return r};
 const _l=lose;lose=function(){if(NT.sim&&!NT.q2&&ntG()&&!NT.told)return;if(ntH()&&!over)NT.ops.push(['lose']);return _l.apply(this,arguments)};NT_GOT.lose=()=>{if(!over){NT.told=1;try{lose()}finally{NT.told=0}}};
 const _v=win;win=function(){if(ntG()&&!NT.told)return;if(ntH()&&!over)NT.ops.push(['win']);return _v.apply(this,arguments)};NT_GOT.win=()=>{if(!over){NT.told=1;try{win()}finally{NT.told=0}}};
 const _e=endShow;endShow=function(k){if(ntH())NT.ops.push(['end',k]);return _e.apply(this,arguments)};
 const _sw=startWave;startWave=function(){if(ntG())return;return _sw.apply(this,arguments)};const _t=taunt;taunt=function(){if(!ntG())return _t();if(started&&!over)toast('Only the host can call a raid early')}/* [gospel, Jan 2]; the host listens to no such wish either */;
 const _cn=cwNew;cwNew=function(x,z,k){return ntG()?cwDress({id:0,k,x,z,l:0,h:0,hp:1}):_cn.apply(this,arguments)};
 const _cs=cwSet;cwSet=function(d,o){if(ntG()&&!NT.sim)NT.ops.push(['c',d.id,o?ntEnc(o):null]);return _cs.apply(this,arguments)};
 const _q=eqTake;eqTake=function(){if(ntG()&&!NT.eqOk)return;if(ntH())for(const k in NT.eq)if(inv[k]>0){const p=NT.pl.get(NT.eq[k]);delete NT.eq[k];if(p&&p.on){inv[k]=0;NT.ops.push(['eq',k,p.i])}}return _q.apply(this,arguments)};
 lbGuest=ntG;lbSend=(...a)=>{if(!ntG())return false;NT.ops.push(['lb',...a]);return true};lqStep=ntOwn(lqStep);cwPick=ntOwn(cwPick);eqStep=ntOwn(eqStep);ruLook=ntOwn(ruLook);trMarks=ntOwn(trMarks);
 const _ha=hqAction;hqAction=function(a){if(ntG()&&/^sh(eng|off|go)$/.test(a)){if(!nearHQ())toast('Get within '+HQ_REACH+' m of the HQ',1);else NT.ops.push(['ha',a]);return}return _ha.apply(this,arguments)};
 // saving is the host's; it keeps what its guests carry
 const _sv=saveGame;saveGame=function(say){if(ntG())return true;return _sv.apply(this,arguments)};const _m=svMake;svMake=function(){const r=_m.apply(this,arguments);for(const k in NT.mem)r.players.push(NT.mem[k]);return r};
 const _ap=svApply;svApply=function(s){if(!ntG()){NT.mem={};for(const p of(s.players||[]).slice(1))if(p&&p.id&&p.P)NT.mem[p.id]=p}const r=_ap.apply(this,arguments);NT.re=true;return r};const _n=newGame;newGame=function(){if(!ntG())NT.mem={};NT.re=true;return _n.apply(this,arguments)};
 // nobody stops the clock for the others by looking at the menu; the host's pause button does, for all
 const _o=omOpen;omOpen=function(){const was=paused;_o.apply(this,arguments);if(ntG()||ntNear().length)paused=OM.was=was};
 const _so=showOv;showOv=function(){_so.apply(this,arguments);if(!ntG())return;for(const i of['cont','opt'])if($(i))$(i).remove();const g=$('go');g.textContent='Leave';g.onclick=ntLeave;const p=document.createElement('p');p.textContent='When the host starts again, you are back in the game.';g.before(p)};
 const _os=optSave;optSave=function(){if(!ntG())return _os.apply(this,arguments);const t=OPT.terr;OPT.terr=NT.terr0;try{return _os.apply(this,arguments)}finally{OPT.terr=t}};
 // ---------- where the others are ----------
 const oth=()=>[...NT.pl.values()].filter(p=>p.on),_r=render;render=function(T,dt){const k=Math.min(1,(dt||0)*12);for(const p of oth()){if(ntH()){p._x=p.x;p._y=p.y;p._z=p.z}if(p.sx===undefined||Math.hypot(p._x-p.sx,p._z-p.sz)>25){p.sx=p._x;p.sy=p._y;p.sz=p._z}p.sx+=(p._x-p.sx)*k;p.sy+=(p._y-p.sy)*k;p.sz+=(p._z-p.sz)*k;if(ntG()){p.x=p.sx;p.y=p.sy;p.z=p.sz}}return _r.apply(this,arguments)};
 const _ov=overlay;overlay=function(T){_ov.apply(this,arguments);if(!grid||SHP.fly)return;for(const p of oth()){const q=p.sx!==undefined&&proj(p.sx,p.sy+wdTop(p),p.sz);if(!q)continue;const d=Math.hypot(p.sx-P.x,p.sz-P.z),u=SCR.ui,t=p.name+(p.dead?' (down)':d>15?'  '+Math.round(d)+' m':'');oc.font='bold '+fpx(13);oc.textAlign='center';const w=oc.measureText(t).width;oc.fillStyle='#000a';oc.fillRect(q[0]-w/2-7*u,q[1]-15*u,w+14*u,21*u);oc.fillStyle=NT_C[p.i%4];oc.fillRect(q[0]-w/2-7*u,q[1]+4*u,w+14*u,2*u);oc.fillText(t,q[0],q[1]);oc.textAlign='left'}};
 const _mm=minimap;minimap=function(){_mm();if(!grid)return;mc.setTransform(1,0,0,1,0,0);for(const p of oth()){const x=Math.max(6,Math.min(282,144+(p.x-P.x)/S*2)),y=Math.max(6,Math.min(186,96+(p.z-P.z)/S*2));mc.fillStyle=NT_C[p.i%4];mc.strokeStyle='#000';mc.lineWidth=1.5;mc.beginPath();mc.arc(x,y,5,0,7);mc.fill();mc.stroke()}};
 const _md=mapDraw;mapDraw=function(){_md();for(const p of oth()){const x=(p.x/S-MP.x)*MP.z+VW/2,y=(p.z/S-MP.y)*MP.z+VH/2;mapC.fillStyle=NT_C[p.i%4];mapC.strokeStyle='#000';mapC.lineWidth=2;mapC.beginPath();mapC.arc(x,y,7,0,7);mapC.fill();mapC.stroke();mapC.font='bold 13px system-ui';mapC.textAlign='center';mapC.lineWidth=3;mapC.strokeText(p.name,x,y-12);mapC.fillText(p.name,x,y-12);mapC.textAlign='left'}};
 const _rm=rdMarks;rdMarks=function(n){n=_rm(n);for(const p of oth())n=cpMark(n,p.x,p.z,false,hx(NT_C[p.i%4]),1.2);return n}}
NT.terr0=OPT.terr;
// ---------- the menu and the start card ----------
const ntLeave=()=>{NT.end=true;try{ntSendMe(1)}catch(e){}setTimeout(()=>{history.replaceState(null,'',location.pathname+location.search);location.reload()},150)};
function ntMenu(){if(OM.open&&OM.view==='menu')omDraw()}
{const _d=omDraw;omDraw=function(){_d.apply(this,arguments);if(OM.view!=='menu')return;const h=omEl.querySelector('h2');if(ntG()||ntNear().length)h.textContent='Menu';const save=omEl.querySelector('[data-m=save]'),quit=omEl.querySelector('[data-m=quit]');
  const box=document.createElement('div');box.className='ntb';const who=[[NT.me,(ntName()||(ntG()?'You':'Host'))+(ntName()?' (you)':'')],...[...NT.pl.values()].filter(p=>p.on).map(p=>[p.i,p.name])].map(([i,n])=>`<span><i style="background:${NT_C[i%4]}"></i>${ntEsc(n)}</span>`).join('');
  if(ntG()){save.remove();quit.textContent='Leave the game';quit.dataset.m='ntleave';box.innerHTML='<div class="ntw">'+who+'</div>'}
  else if(ntH())box.innerHTML=`<div class="ntw">${who}</div><label>Send this link to up to three friends. It works while you play.<input id="ntu" readonly value="${ntEsc(ntUrl())}"></label><div class="ntr"><button data-m="ntcopy" class="pri">Copy link</button><button data-m="ntstop">Stop sharing</button></div>`;
  else box.innerHTML=`<button data-m="nthost"${NT.say.endsWith('…')?' disabled':''}>Invite friends</button>${NT.say?`<small>${NT.say}</small>`:''}`;save.isConnected?save.before(box):quit.before(box)};
 omEl.addEventListener('click',e=>{const b=e.target.closest('button'),m=b&&b.dataset.m;if(m==='nthost')ntHost();else if(m==='ntstop')ntStop();else if(m==='ntleave')ntLeave();else if(m==='ntcopy'){const i=$('ntu');i.select();const ok=()=>{b.textContent='Copied'};if(navigator.clipboard)navigator.clipboard.writeText(i.value).then(ok,()=>{});else if(document.execCommand('copy'))ok()}})}
// a line about the connection on the card, with a way out when it is over
function ntCard(t,end){const o=$('ov');o.style.display='flex';o.innerHTML='<div class="card"><h1>Foundry Siege</h1><p id="ntt"></p><button id="go"></button></div>';$('ntt').textContent=t;$('go').textContent=end?'To the title':'Cancel';$('go').onclick=ntLeave;if(end)try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}}
const ntAsked=(/^#join=([a-z0-9]{6,20})$/.exec(location.hash)||[])[1];addEventListener('hashchange',()=>{if(/^#join=/.test(location.hash))location.reload()});
function ntStart(){if(!ntAsked||!$('go'))return;const c=document.querySelector('#ov .card'),go=$('go');if($('cont'))$('cont').remove();const n=document.createElement('label');n.className='ntn';n.textContent='Your name ';const i=document.createElement('input');i.id='ntname';i.maxLength=16;i.value=ntName();n.append(i);c.querySelector('h1+div').after(n);c.classList.add('ntj');go.classList.remove('alt');go.textContent='Join your friend\'s game';go.onclick=()=>{ntLS('fs-name',ntClean(i.value).trim());ntJoin(ntAsked)};
 const a=document.createElement('button');a.className='alt';a.textContent='Play my own game';a.onclick=ntLeave;go.after(a)}
