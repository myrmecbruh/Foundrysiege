// ---------- view modes (user, Dec 24: "Add 'View Modes'", factory overlays: power, belts, ore) (v2.07) ----------
// V (or the buttons beside the minimap) goes Normal > Power > Belts > Ore. The world turns grey and dark, and only what the view is about keeps a colour:
// Power: machines and cables by the state of their network. Belts: every belt by whether it moves, with its rate. Ore: deposits, what is left and how long it lasts.
// How the grey works: a shader that draws something the view is about writes alpha 0, and the last step of 17-bloom.js greys every pixel whose alpha is not 0.
// txPut: VMT = colour number (VM_C; 1 = its own colours) while such a thing is queued. put: VMP = true. Markers (hfx_*, rangem) always count.
const VMD={m:'',k:0,t:0,ore:[],oreT:0,html:''};
const VM_L=[['','Normal'],['power','Power'],['belts','Belts'],['ore','Ore']];
const VM_C={own:1,good:2,warn:3,bad:4,idle:5,src:6}; // the same order as in the shader of 32-textured.js
const VM_H={good:'#5dff86',warn:'#ffc24a',bad:'#ff7a6a',idle:'#8db4ff',src:'#ffe14d'};
const vmOn=()=>VMD.m&&started&&!over;
// the grey needs the offscreen picture of 17-bloom.js; without it things only get their labels
const vmMask=()=>vmOn()&&BL.ok!==false;
function viewSet(m){if(VMD.m===m)return;VMD.m=m;if(m==='ore'&&grid)VMD.ore=vmOres();VMD.html='';vmUI()}
function viewNext(){if(!started||over)return;viewSet(VM_L[(VM_L.findIndex(v=>v[0]===VMD.m)+1)%VM_L.length][0])}
addEventListener('keydown',e=>{if(e.repeat||e.target&&e.target.tagName==='INPUT')return;if(e.key.toLowerCase()==='v'&&!MP.open&&!bm.open)viewNext()});
{const _n=newGame;newGame=function(){viewSet('');return _n.apply(this,arguments)}}
// ---------- power ----------
const vmLive=b=>b.mods?b.mods.filter(m=>!m.ghost&&!m.ko):[];
// colour name and words for a machine, or null when power has nothing to do with it
function vmPower(b){if(b===hq)return['src',''];if(!b.mods||b.ghost||b.dead)return null;const L=vmLive(b),node=L.some(m=>m.k==='power'||m.k==='relay');
 if(!L.some(m=>m.k==='power')&&L.some(m=>MOD[m.k].pow||m.k==='gencore'))return['bad','No power hookup'];if(!node)return null;
 if(!(b.npf>0))return['bad','']; // 69-power-range.js writes why over it
 if(b.off)return['idle','Switched off'];if(b.fsup>0)return['src','+'+Math.round(b.fsup)+' MW'];const u=b.fpw>0?+b.fpw.toFixed(1)+' MW':'';
 return b.npf<.995?['warn',(u?u+' ':'')+'at '+Math.round(b.npf*100)+'%']:['good',u]}
// ---- why the machine you look at has no power, or does nothing (user, Dec 24: a player couldn't tell why frames side by side had none) ----
const vmN=k=>IT[k].n.toLowerCase(),vmAnd=(l,w)=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' '+w+' '+l[l.length-1];
const vmTouch=(a,b)=>a!==b&&a.x<=b.x+b.fw&&b.x<=a.x+a.fw&&a.y<=b.y+b.fh&&b.y<=a.y+a.fh&&!((a.x===b.x+b.fw||b.x===a.x+a.fw)&&(a.y===b.y+b.fh||b.y===a.y+a.fh)); // side by side, not just corner to corner
// what keeps module m from working although there is power; null = it works, or it has nothing to wait for
function vmIdle(b,m){if(m.on)return null;const n=MOD[m.k].n,st=b.st,full=stN(b)>=b.fx.cap,miss=r=>Object.keys(r).filter(i=>(st[i]||0)<r[i]).map(vmN),out=': storage is full. Belt its products away from an output port',need=r=>{const l=miss(r);return l.length?n+': waiting for '+vmAnd(l,'and'):null};
 switch(m.k){case 'drill':return!drillOre(b,m)?n+': the ore under it has run out':full?n+out:null;
  case 'furnace':if(FURN[b.fu])return need(FURN[b.fu].in)||n+out;return st.io||st.co?n+': its plates can\'t leave. Belt them away from an output port':n+': waiting for iron or copper ore';
  case 'press':return need(PRESS[b.pr].in)||n+out;case 'drawer':return need({cu:1})||n+out;case 'arm':return need(REC[b.ar||0].in)||n+out;
  case 'gencore':return m.fuel>0?null:n+': waiting for coal, resin fuel or an ember core';case 'gun':return st.am?null:n+': no ammo'}return null}
// [colour, headline, what to do about it]
function vmWhy(b){if(!b||!b.mods||b.dead)return null;if(b.ghost)return['idle','Not built yet','Hold the Zapper on it to weld the frame, then its modules.'];
 const L=vmLive(b),hk=b.mods.filter(m=>m.k==='power'),rl=L.some(m=>m.k==='relay'),up=hk.filter(m=>L.includes(m)),uses=b.mods.some(m=>MOD[m.k].pow||m.k==='gencore');
 const nb=blds.find(o=>o.mods&&!o.ghost&&!o.dead&&o.npf>0&&vmTouch(b,o)),side=nb?'Frames side by side do not share power by themselves. ':'';
 if(!up.length&&!rl&&!uses&&!hk.length)return b.mods.length?['idle','Needs no power','']:['idle','Empty frame','Fit modules into it with the Build menu ('+KL('b')+').'];
 if(!up.length&&(uses||!rl)){const g=hk[0];if(g)return g.ko?['bad','Its power hookup is knocked out','Hold the Zapper on it to repair it.']:['bad','Its power hookup is not welded yet','Hold the Zapper on it until it is solid.'];
  return['bad','No power hookup',side+'Every frame that uses power needs its own: fit a Power hookup on an outer face'+(nb?', close to the hookup next door (3 m at most).':'.')]}
 if(!(b.npf>0)){const g=Math.min(1e9,...pwNodes(b).map(n=>pwGap(n[0],n[1],n[2],pwSources(b))));if(g<=0)return['bad','Connecting…',''];
  const N=nb&&vmLive(nb).some(m=>m.k==='power'),t=rl?'Its relay must stand within '+RELAY_R+' m of a powered relay ('+RELAY_R*2+' m if either holds a power cell), or in the HQ\'s range.':N?'The hookups of two frames link only within 3 m of each other. Move this one closer to the hookup next door, or build a power relay within '+RELAY_R+' m of both.':'Build a power relay within '+RELAY_R+' m of it, and chain more until one is in the yellow range.';
  return['bad','No power: '+(rl||!N?pwFar(g):'hookup too far from the one next door'),(rl?'':side)+t]}
 if(b.off)return['idle','Switched off','Look at it and press '+KL('t')+', or open its panel, to switch it on.'];
 if(b.fx.sw&&!swOK(b))return['idle','Its switch keeps it off','Rule: '+{notfull:'output not full',spare:'spare power',wave:'during a wave'}[b.sw]+'. Click the machine to change it.'];
 const w=b.fx.work.map(m=>vmIdle(b,m)).filter(Boolean),ws=w.length?w.join('. ')+'.':'';
 if(b.npf<.995&&b.net)return['warn','Runs at '+Math.round(b.npf*100)+'%: not enough power','Its network needs '+Math.round(b.net.dem)+' MW and makes '+Math.round(b.net.sup)+'. Add a generator, or feed coal to the ones you have. '+ws];
 return ws?['warn','Has power, but is waiting',ws]:[b.fsup>0?'src':'good',b.fsup>0?'Makes power':'Has power','']}
const vmWh=document.createElement('div');vmWh.id='vmw';document.body.appendChild(vmWh);let vmWhH='';
// the deposit you aim at: the same spots the Zapper mines from
function dpAim(){if(!aim.hit||aim.b||aim.w||aim.rock||aim.t>40)return null;const n=nodeBy(...aim.cell),o=n&&ore.get(n[1]*W+n[0]);return o&&IT[o.t]?ic(o.t)+' '+IT[o.t].n:null}
function vmLook(){const up=started&&!over&&P.dead<=0&&!MP.open&&!bm.open&&!OM.open&&!BP.want,dp=up&&!pwPlanning()&&dpAim();
 const w=up&&vmOn()&&VMD.m==='power'&&aim.hit&&aim.b&&aim.b!==hq?vmWhy(aim.b):null,h=w?`<b style="color:${VM_H[w[0]]}">${w[1]}</b>${w[2]?`<p>${w[2]}</p>`:''}`:dp?`<b>${dp}</b>`:'';
 if(h!==vmWhH){vmWhH=h;vmWh.innerHTML=h;vmWh.style.display=h?'block':'none';if(started)uiPlace()}}
// ---------- belts ----------
// every lane keeps when it last handed an item on (_vl), its rate (_vr, items a minute, fading over VM_TAU seconds) and since when its item stands still (_vw); names with _ are not saved
const VM_TAU=12,VM_STOP=1.5;
function vmPass(b){const d=b._vl===undefined?1e9:Math.max(0,time-b._vl);b._vr=(b._vr||0)*Math.exp(-d/VM_TAU)+60/VM_TAU;b._vl=time}
const vmRate=b=>b._vr?b._vr*Math.exp(-Math.max(0,time-b._vl)/VM_TAU):0;
{const _u=upd;upd=function(b,dt){if(!BELTY[b.t]||b.ghost)return _u(b,dt);
  if(b.t==='junc'){const o=b.ln.map(l=>l&&[l,l.p]);_u(b,dt);let still=false;o.forEach((q,i)=>{if(!q)return;if(b.ln[i]!==q[0])vmPass(b);else if(q[0].p===q[1])still=true});b._vw=still?b._vw||time:0;return}
  const i=b.it,v=b.iv,p=b.p;_u(b,dt);if(!i){b._vw=0;return}if(b.it!==i||b.iv!==v){b._vw=0;vmPass(b)}else b._vw=b.p===p?b._vw||time:0}}
const vmBelt=b=>b._vw&&time-b._vw>VM_STOP?'bad':b.it||b.ln&&(b.ln[0]||b.ln[1])||vmRate(b)>4?'good':'idle';
// the last belt of a run carries its label: the next lane is no belt, or a belt that something else feeds too
function vmLast(b){if(b.t!=='belt')return false;const n=laneNb(b,b.d);return!n||n.t!=='belt'}
// ---------- ore ----------
// deposits standing close together count as one. Rate: what the drills over it dig a minute right now
function vmOres(){const L=[];for(const n of nodes){const o=ore.get(n[1]*W+n[0]);if(!o)continue;const x=(n[0]+.5)*S,z=(n[1]+.5)*S;if((x-P.x)**2+(z-P.z)**2>170*170)continue;
  let g=L.find(g=>g.t===o.t&&g.n.some(q=>Math.hypot(q[0]-x,q[1]-z)<8));if(!g)L.push(g={t:o.t,n:[],a:0,r:0});g.n.push([x,z]);g.a+=o.a}
 for(const b of blds){if(!b.mods||b.ghost||b.dead||!b.fx)continue;for(const m of b.fx.work)if(m.k==='drill'&&m.on){const o=drillOre(b,m);if(!o)continue;const x=b.cx*S,z=b.cy*S,g=L.find(g=>g.t===o.t&&g.n.some(q=>Math.hypot(q[0]-x,q[1]-z)<6));if(g)g.r+=30*m.mult*(b.npf||0)}}
 for(const g of L){g.x=g.n.reduce((a,q)=>a+q[0],0)/g.n.length;g.z=g.n.reduce((a,q)=>a+q[1],0)/g.n.length;g.R=2.6+Math.max(...g.n.map(q=>Math.hypot(q[0]-g.x,q[1]-g.z)))}return L}
const vmLasts=g=>{const m=g.a/g.r;return m<1?'under 1 min':m<120?Math.round(m)+' min':Math.round(m/60)+' h'};
const vmCol=t=>t==='coal'?[.75,.78,.84]:hx(IT[t].c); // coal itself is too dark to see
function vmDrill(b){const d=vmLive(b).filter(m=>m.k==='drill');return d.length?d.some(m=>m.on)?'good':'bad':null}
// ---------- colouring what is drawn ----------
let VMT=0,VMP=false;
{const _t=txPut;txPut=function(key,A,br,gl_,hit,ls,cl,off){_t(key,A,br,gl_,VMT&&!TXG?VMT:hit,ls,cl,off)};
 const _p=put;put=function(m,x,y,z,ry,rz,rx,sx,sy,sz,c,a,tr){_p(m,x,y,z,ry,rz,rx,sx,sy,sz,c,VMD.on&&!GH&&!tr&&(VMP||m.startsWith('hfx_')||m==='rangem'||VMD.m==='ore'&&m.startsWith('m_'))?(a||0)+2:a,tr)};
 const as=(c,f)=>{const o=VMT;VMT=c;try{f()}finally{VMT=o}};
 const _b=bld3;bld3=function(b,T){let c=0;if(VMD.on&&!GH&&!b.ghost){const v=VMD.m==='power'?(vmPower(b)||[])[0]:VMD.m==='belts'?BELTY[b.t]&&b.t!=='pipe'&&vmBelt(b):vmDrill(b);if(v)c=VM_C[v]}c?as(c,()=>_b(b,T)):_b(b,T)};
 const _i=item3;item3=function(){if(!VMD.on||VMD.m!=='belts')return _i.apply(this,arguments);VMP=true;try{as(VM_C.own,()=>_i.apply(this,arguments))}finally{VMP=false}};
 const _c=cbDraw;cbDraw=function(c){if(!VMD.on||VMD.m!=='power')return _c(c);const n=c.A.b||c.B.b,on=!c.t&&cbPow(c.A)&&cbPow(c.B);as(on?n&&n.npf<.995?VM_C.warn:VM_C.src:VM_C.bad,()=>_c(c))};
 // arrows along the belts and rings round the deposits: the Blender markers of 83-markers.js
 const _d=drawCables;drawCables=function(){_d();if(!VMD.on)return;
  if(VMD.m==='belts')for(const b of blds){if(b.t!=='belt'||b.cv||(b.lx+b.ly)%3||(b.cx*S-P.x)**2+(b.cy*S-P.z)**2>3600)continue;const s=vmBelt(b),o=s==='good'?((time*BS)%1-.5)*.5:0,x=b.cx*S,z=b.cy*S;
    put('hfx_arrow',x+DX[b.d]*o,(b.lv||b.sl?evIn(b)+(b.sl||0)*(.5+o)+.1:terrH(x,z))+.78,z+DY[b.d]*o,-b.d*PI/2,0,0,.95,.8,.8,hx(VM_H[s]),.6)}
  if(VMD.m==='ore')for(const g of VMD.ore)markRing(g.x,g.z,g.R,vmCol(g.t))};
 const _r=render;render=function(T,dt){const on=vmOn();VMD.on=vmMask();VMD.k=Math.max(0,Math.min(1,VMD.k+(on?1:-1)*(dt||0)/.22));if(on&&VMD.m==='ore'&&performance.now()-VMD.oreT>500){VMD.oreT=performance.now();VMD.ore=vmOres()}
  try{return _r(T,dt)}finally{VMD.on=false;VMT=0;VMP=false}}}
// ---------- labels ----------
function vmTags(L,max){L.sort((a,b)=>a.d-b.d);const put_=[];for(const l of L){if(put_.length>=max)break;const q=proj(l.x,l.y,l.z);if(!q||q[0]<0||q[0]>VW||q[1]<60||q[1]>VH-90||put_.some(p=>Math.abs(p[0]-q[0])<74*SCR.ui&&Math.abs(p[1]-q[1])<22*SCR.ui))continue;put_.push(q);rich(l.p,q[0],q[1],l.c)}}
{const _o=overlay;overlay=function(T){_o(T);if(!vmOn()||P.dead>0||MP.open)return;const L=[],D=(x,z)=>Math.hypot(x-P.x,z-P.z);
 if(VMD.m==='power')for(const b of blds){const d=D(b.cx*S,b.cy*S);if(d>50||b===hq)continue;const v=vmPower(b);if(v&&v[1])L.push({d,x:b.cx*S,z:b.cy*S,y:BH[b.t]+(b.up||0)+.7,p:[{i:'pow'},v[1]],c:VM_H[v[0]]})}
 if(VMD.m==='belts')for(const b of blds){if(!vmLast(b))continue;const d=D(b.cx*S,b.cy*S);if(d>45)continue;const s=vmBelt(b),r=Math.round(vmRate(b)),it=b.it||b._vi;if(b.it)b._vi=b.it;if(s==='idle')continue;L.push({d,x:b.cx*S,z:b.cy*S,y:1.7,p:[...(it?[{i:it}]:[]),s==='bad'?'Stopped':Math.min(120,r)+'/min'],c:VM_H[s]})}
 if(VMD.m==='ore')for(const g of VMD.ore){const d=D(g.x,g.z);L.push({d,x:g.x,z:g.z,y:5,p:[{i:g.t},g.a.toLocaleString('en')+(d>90?'':g.r>0?' · '+Math.round(g.r)+'/min · lasts '+vmLasts(g):'')],c:g.r>0?VM_H.good:'#e8ecf2'})}
 vmTags(L,16)}}
// ---------- buttons and legend ----------
const vmEl=document.createElement('div'),vmLg=document.createElement('div');vmEl.id='vmb';vmLg.id='vml';document.body.append(vmEl,vmLg);
vmEl.setAttribute('role','group');vmEl.setAttribute('aria-label','View');
vmEl.innerHTML=VM_L.map(([k,n])=>`<button data-v="${k}">${n}</button>`).join('')+'<button data-v="next" class="vn"></button>';
vmEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.blur();b.dataset.v==='next'?viewNext():viewSet(b.dataset.v)});
function vmUI(){for(const b of vmEl.children){const on=b.dataset.v===VMD.m;b.classList.toggle('on',on||b.dataset.v==='next'&&!!VMD.m);if(b.dataset.v!=='next')b.setAttribute('aria-pressed',on)}
 vmEl.title='View ('+KL('v')+')';vmEl.lastChild.textContent='View: '+VM_L.find(v=>v[0]===VMD.m)[1];vmLegend()}
const vmRow=(c,l,n)=>`<div><i style="background:${VM_H[c]}"></i>${l}<b>${n}</b></div>`;
function vmLegend(){const show=started&&!over;vmEl.style.display=show?'':'none';let h='';if(vmOn()){const c={good:0,warn:0,bad:0,idle:0,src:0};
  if(VMD.m==='power'){for(const b of blds){const v=b!==hq&&vmPower(b);if(v)c[v[0]]++}
   h='<h4>Power</h4>'+vmRow('src','Makes power',c.src)+vmRow('good','Powered',c.good)+(c.warn?vmRow('warn','Not enough power',c.warn):'')+vmRow('bad','No power',c.bad)+(c.idle?vmRow('idle','Switched off',c.idle):'');
   const N=pnets.filter(n=>n.sup>0||n.stored>0);N.sort((a,b)=>b.hq-a.hq);h+=N.slice(0,4).map((n,i)=>`<p>${n.hq?'HQ network':'Network '+(i+1)}: uses ${Math.round(n.dem)} of ${Math.round(n.sup)} MW${n.cap?', battery '+Math.round(n.stored)+'/'+n.cap+' MJ':''}</p>`).join('')}
  if(VMD.m==='belts'){for(const b of blds)if(BELTY[b.t]&&b.t!=='pipe'&&!b.ghost)c[vmBelt(b)]++;h='<h4>Belts</h4>'+vmRow('good','Moving',c.good+' m')+vmRow('bad','Stopped',c.bad+' m')+vmRow('idle','Empty',c.idle+' m')+'<p>Stopped means no room ahead. A full belt carries 120/min.</p>'}
  if(VMD.m==='ore'){const T={};for(const g of VMD.ore){const t=T[g.t]||(T[g.t]=[0,0]);t[0]+=g.a;t[1]+=g.r}
   h='<h4>Ore nearby</h4>'+(Object.keys(T).map(k=>`<div>${ic(k)}${IT[k].n}<b>${T[k][0].toLocaleString('en')}</b></div>`+(T[k][1]?`<p>digging ${Math.round(T[k][1])}/min</p>`:'')).join('')||'<p>None within 170 m.</p>')+vmRow('good','Drill digging','')+vmRow('bad','Drill standing still','')}}
 if(h!==VMD.html){VMD.html=h;vmLg.innerHTML=h;vmLg.style.display=h?'block':'none'}}
{const _h=hud;hud=function(){_h();vmLegend();vmLook()};const _k=keyLabels;keyLabels=function(){_k();vmUI()}}
vmUI();
