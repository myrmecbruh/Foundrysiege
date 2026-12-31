// ---------- alert tray under the minimap (v3.38) ----------
// [gospel] (user, Dec 30): "make absolutely sure the player knows when a node is running out. Perhaps we need a sort of notification tray". Mockup approved Dec 31: "Yes, as shown".
// "Collapse it until tapped" [gospel] (user, Dec 31): one line with the most urgent alert; it never opens by itself, a new alert only flashes it and sounds.
// An alert stays until it is closed or its cause is gone. All limits below are [slop].
const ALR={soon:30,now:5,idle:120,gun:20,cut:3,low:10,hit:15,show:3,L:[],off:new Map(),lv:new Map(),hits:new Map(),lost:[],t:-1,lowT:null,min:true,html:'',all:false,at:null};
const alEl=document.createElement('div');alEl.id='alr';document.body.appendChild(alEl);
const alWind=(x,y)=>Math.hypot(x-hq.cx,y-hq.cy)<6?'beside the Anvil':'to the '+HAM_WIND[mod(Math.round(Math.atan2(y-hq.cy,x-hq.cx)/(PI/4)),8)]+' of the Anvil';
const alN=b=>b===hq?'The Anvil':b.mods?muName(b):DEF[b.t].n,alMore=(n,w)=>n>1?` and ${n-1} more ${w}${n>2?'s':''}`:'';
// deposits with a drill on them. The time left counts with the drills at the speed their power allows, also while their storage is full, so that it does not jump
function alOre(out){const N=new Map();for(const b of blds){if(!b.mods||b.ghost||b.dead||b.off||!b.fx)continue;for(const m of b.fx.work){if(m.k!=='drill')continue;const v=m.vx.map(v=>[b.x+(v[0]>>1),b.y+(v[1]>>1)]).find(q=>{const n=nodeB.get(q[1]*W+q[0]);return n&&n[0]===q[0]&&n[1]===q[1]});if(!v)continue;
   const i=v[1]*W+v[0],o=ore.get(i),r=30*(m.mult||1)*(b.npf>0?b.npf:1)*BOON.drill;let g=N.get(i);if(!g)N.set(i,g={i,x:v[0],y:v[1],t:o&&o.t,a:o?o.a:0,r:0});if(o)b._ort=o.t;else g.t=b._ort;g.r+=r}}
 const seen=new Set();for(const g of N.values()){const k='ore'+g.i,n=g.a/g.r,was=ALR.lv.get(k)||0,lv=g.a<=0?3:Math.max(was,n<=ALR.now?2:n<=ALR.soon?1:0);seen.add(k);ALR.lv.set(k,lv);if(!lv)continue;const nm=g.t?IT[g.t].n:'Deposit',at=alWind(g.x,g.y);
  out.push({k,lv,red:lv>1,ic:g.t,x:g.x+.5,y:g.y+.5,n,h:lv===3?nm+': dug out':nm+': '+(n<1?'under 1':Math.ceil(n))+' min left',s:lv===3?`The deposit ${at} is empty. Move its drill to another one.`:lv===2?`The deposit ${at} is nearly dug out. ${Math.ceil(g.a)} ore left.`:`The deposit ${at} is running low. Look for the next one soon.`})}
 for(const k of ALR.lv.keys())if(!seen.has(k))ALR.lv.delete(k)}
// machines that worked and then waited two minutes for something to come in, and guns without ammo. A full machine is no alert: that is how a line rests
function alIdle(out){const G=new Map();for(const b of blds){if(!b.mods||b.ghost||b.dead||!b.fx)continue;if(b.work)b._aw=time;const gun=b.fx.work.find(m=>m.k==='gun'&&!m.on);if(!gun||b.st.am||b.st.amp)b._ag=undefined;else if(b._ag===undefined)b._ag=time;
  if(b.off||!(b.npf>0)&&!b.fx.work.some(m=>m.k==='gencore')||b.fx.sw&&!swOK(b))continue;const dry=b._ag!==undefined&&time-b._ag>ALR.gun,t=dry?time-b._ag:b._aw===undefined?0:time-b._aw;if(!dry&&t<ALR.idle)continue;
  const w=dry?MOD.gun.n+': no ammo':b.fx.work.filter(m=>m.k!=='drill'&&m.k!=='gun').map(m=>vmIdle(b,m)).find(s=>s&&s.includes('waiting for'));if(!w)continue;const n=alN(b),k='idle'+n+w;let g=G.get(k);if(!g)G.set(k,g={k,n,w,b,c:0,t:0,dry});g.c++;g.t=Math.max(g.t,t)}
 for(const g of G.values())out.push({k:g.k,lv:1,red:g.dry,ic:'gear',x:g.b.cx,y:g.b.cy,h:(g.c>1?g.c+' × ':'')+g.n+(g.dry?(g.c>1?' have':' has')+' no ammo':(g.c>1?' stand':' stands')+' still'),s:g.dry?`${g.c>1?'They stand':'It stands'} ${alWind(g.b.cx,g.b.cy)}. Belt ammo in, or load it by hand.`:`${g.w}, for ${Math.floor(g.t/60)} min.`})}
function alPower(out){const C=[];let low=null;for(const b of blds){if(!b.mods||b.ghost||b.dead)continue;if(b.npf>0){b._ap=1;b._ac=undefined;if(b.npf<.995&&b.net&&!b.off&&(!low||b.npf<low.npf))low=b}else if(b._ap&&!b.off){if(b._ac===undefined)b._ac=time;if(time-b._ac>ALR.cut)C.push(b)}}
 if(C.length)out.push({k:'cut',lv:C.length,red:true,ic:'cell',x:C[0].cx,y:C[0].cy,h:'Power cut',s:`${alN(C[0])}${alMore(C.length,'machine')} lost power ${alWind(C[0].cx,C[0].cy)}.`});
 if(!low)ALR.lowT=null;else{if(ALR.lowT===null)ALR.lowT=time;if(time-ALR.lowT>ALR.low)out.push({k:'low',lv:1,red:false,ic:'cell',x:low.cx,y:low.cy,h:'Not enough power',s:`Machines run at ${Math.round(low.npf*100)}%: they need ${Math.round(low.net.dem)} MW and get ${Math.round(low.net.sup)}. Add a generator.`})}}
function alRaid(out){for(const[b,t]of ALR.hits)if(b.dead||time-t>ALR.hit||t>time)ALR.hits.delete(b);const H=[...ALR.hits.keys()];if(H.length){const b=H.includes(hq)?hq:H[H.length-1];out.push({k:'hit',lv:b===hq?2:1,red:true,ic:'am',x:b.cx,y:b.cy,h:'Under attack',s:`${alN(b)}${alMore(H.length,'building')} ${H.length>1?'are':'is'} being hit${b===hq?'':', '+alWind(b.cx,b.cy)}.`})}
 ALR.lost=ALR.lost.filter(q=>{const b=grid.get(q.i);return!(b&&!b.ghost)});if(ALR.lost.length){const q=ALR.lost[ALR.lost.length-1];out.push({k:'lost',lv:ALR.lost.length,red:false,ic:'kit',x:q.x,y:q.y,h:'Destroyed by the Tide',s:`${q.n}${alMore(ALR.lost.length,'building')}, ${alWind(q.x,q.y)}.`})}}
{const _d=damage;damage=function(b,d){if(started&&!b.ghost&&!b.dead&&d>0&&enemies.length){ALR.hits.delete(b);ALR.hits.set(b,time)}return _d.apply(this,arguments)};
 const _x=destroy;destroy=function(b,silent){const live=!b.dead&&!b.ghost;_x.apply(this,arguments);if(live&&b.dead&&!silent&&enemies.length&&b!==hq&&!BELTY[b.t])ALR.lost.push({i:b.y*W+b.x,x:b.cx,y:b.cy,n:alN(b)})};
 const _n=newGame;newGame=function(){alReset();return _n.apply(this,arguments)};const _a=svApply;svApply=function(){alReset();return _a.apply(this,arguments)}}
function alReset(){ALR.L=[];ALR.off=new Map();ALR.lv=new Map();ALR.hits=new Map();ALR.lost=[];ALR.t=-1;ALR.lowT=null;ALR.html='';ALR.at=null;ALR.min=true;ALR.all=false}
function alTick(){const o=[];alOre(o);alRaid(o);alPower(o);alIdle(o);const K=new Set(o.map(q=>q.k));for(const k of ALR.off.keys())if(!K.has(k))ALR.off.delete(k);
 // closed ones come back only when it got worse
 const L=o.filter(q=>!(ALR.off.get(q.k)>=q.lv)).sort((a,b)=>b.red-a.red||(a.n??1e9)-(b.n??1e9)),had=new Map(ALR.L.map(q=>[q.k,q.lv])),nw=L.filter(q=>!had.has(q.k)||q.k.startsWith('ore')&&had.get(q.k)<q.lv);ALR.L=L;
 if(nw.length){snd(nw.some(q=>q.red)?'u_warn':'u_msg');ALR.fl=time}}
function alDraw(){const L=ALR.L,hide=!started||over||!L.length||SHP.fly;alEl.style.display=hide?'none':'block';if(hide){ALR.html='';return}
 const red=L.some(q=>q.red),max=ALR.all?L.length:ALR.show,h=`<div class="ah" data-al="min"><b>Alerts</b><i class="${red?'r':''}">${L.length}</i><span class="${ALR.min?'t':''}">${ALR.min?L[0].h:isTouch()?'':'Alt frees the mouse'}</span><button data-al="min" title="${ALR.min?'Show':'Hide'} the alerts">${ALR.min?'+':'–'}</button></div>`+(ALR.min?'':L.slice(0,max).map(q=>`<div class="ac${q.red?' r':''}">${ic(q.ic||'io')}<div><b>${q.h}</b><p>${q.s}</p><button data-al="map" data-k="${escN(q.k)}">Show on map</button></div><button class="ax" data-al="x" data-k="${escN(q.k)}" title="Close">✕</button></div>`).join('')+(L.length>ALR.show?`<button class="am" data-al="all">${ALR.all?'Show fewer':'+'+(L.length-ALR.show)+' more'}</button>`:''));
 if(h!==ALR.html){ALR.html=h;alEl.innerHTML=h}alEl.classList.toggle('new',ALR.fl!==undefined&&time-ALR.fl<4&&time>=ALR.fl)}
alEl.addEventListener('click',e=>{const b=e.target.closest('[data-al]');if(!b)return;e.stopPropagation();const a=b.dataset.al,q=ALR.L.find(q=>q.k===b.dataset.k);
 if(a==='min')ALR.min=!ALR.min;if(a==='all')ALR.all=!ALR.all;if(a==='x'&&q){ALR.off.set(q.k,q.lv);ALR.L=ALR.L.filter(p=>p!==q);if(q.k==='lost')ALR.lost=[]}
 if(a==='map'&&q){mapToggle(1);if(MP.open){MP.x=q.x;MP.y=q.y;MP.z=Math.max(MP.z,4);ALR.at=[q.x,q.y,q.red]}}alDraw();uiPlace()});
{const _h=hud;hud=function(){if(started&&!over&&grid&&(ALR.t<0||time-ALR.t>=1||time<ALR.t)){ALR.t=time;try{alTick()}catch(e){console.error('alerts:',e)}}alDraw();return _h.apply(this,arguments)};
 // the spot on the map: a ring that closes in on it, until the map shuts
 const _m=mapDraw;mapDraw=function(){_m();if(!ALR.at)return;const g=mapC,[x,y,r]=ALR.at,X=(x-MP.x)*MP.z+VW/2,Y=(y-MP.y)*MP.z+VH/2,u=performance.now()/1200%1;g.lineWidth=3;g.strokeStyle=r?'#ff5b4a':'#ffc24a';for(const[R,a]of[[18,1],[18+34*(1-u),u]]){g.globalAlpha=a;g.beginPath();g.arc(X,Y,R,0,7);g.stroke()}g.globalAlpha=1};
 const _t=mapToggle;mapToggle=function(){_t.apply(this,arguments);if(!MP.open)ALR.at=null}}
