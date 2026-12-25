// ---------- burner, steam turbine, air separator, gas tanks, liquid metal (v2.19) [gospel: heat you send, only steel and hotter recipes need it; water piped to a generator drives a turbine; oxygen for steel, nitrogen for guns; piercing rounds, armour that heals itself, liquid metal in the ember core; amounts are Claude's] ----------
// What a line can carry and how it flows: 93-pipes.js. Bottles and tanks: 95-bottles.js. Recipes that take heat, oxygen or liquid metal: fl and bo in FURN (19-frames.js) and REC (18-parts.js), used up through flUse.
const GAS={burn:120,coal:12,oxy:30,nit:120,steam:20,mw:20,cold:12,rate:1.5,heal:4,pierce:.35}; // heat a minute, heat in a coal; oxygen and nitrogen a minute (about as in air: one to four); water a minute and MW of a turbine; nitrogen a minute of a firing gun, its rate then; health a second; extra damage of piercing rounds
const GAS_K=['burn','turb','sep','harm'],flat2=[[[0,0,0],[1,0,0]],[[0,0,0],[0,1,0]]];
Object.assign(MOD,{
 burn:{n:'Burner',v:flat2[0],cost:{fe:6,cu:6,arm:1},pol:1,c:'#b5560c',d:'Burns coal or resin fuel into heat, for the machines in its frame or for the pipes at its port. Steel and the ember core need heat. One burner is enough for four steel furnaces. Needs no power, and only burns what is asked for.'},
 turb:{n:'Steam turbine',v:flat2[0],cost:{motor:2,steel:4,gear:2},c:'#d9b23a',d:'Must touch a generator core. Turns 20 water a minute into steam with the heat of the generator: 20 MW more from the same coal. One turbine a generator. The generator still needs its fan or water jacket.'},
 sep:{n:'Air separator',v:CUBE,cost:{motor:2,steel:4,cu:8},pow:30,c:'#5f7f9a',d:'Splits air into 30 oxygen and 120 nitrogen a minute. With two pipe ports the first carries oxygen, the second nitrogen; click the machine to change that. Oxygen doubles the speed of steel. Nitrogen makes a gun fire 1.5 times as fast.'},
 harm:{n:'Healing armour',v:MOD.armor.v,cost:{lam:2,lm:4},rule:'outer',c:'#7c0c22',d:'300 HP shield of shell plate with liquid metal in its joints. It closes its own holes, 4 HP a second, as long as it still stands. Must sit on an outer face.'}});
MOD.burn.or=MOD.turb.or=flat2;MOD.sep.or=[CUBE.map(v=>v.slice())];MOD.harm.or=MOD.armor.or;WORK.burn=WORK.turb=WORK.sep=1;
Object.assign(TXV,{burn:flat2[0],turb:flat2[0],sep:CUBE,harm:TXV.armor});for(const k of GAS_K){MODS.push(k);MC[k]=hx(MOD[k].c);BM_ICON.push(k);TXFRONT[k]=1}
{const F=n=>BM_FAM.find(f=>f.n===n).k;F('Production').push('burn');F('Power').push('turb');F('Environment').push('sep');F('Defence').splice(F('Defence').indexOf('armor')+1,0,'harm')}
WK_LOOP.burn='m_furnace';WK_LOOP.turb='m_gen';WK_LOOP.sep='m_filter';
// ---------- who makes and uses what ----------
const flRec=(b,k)=>k==='furnace'?FURN[b.fu]:REC[b.ar||0],flOf=r=>({us:r?[...Object.keys(r.fl||{}),...Object.keys(r.bo||{})]:[]});
Object.assign(FLU,{burn:{mk:['heat']},turb:{us:['water']},sep:{mk:['oxy','nit']},gun:{us:['nit']},furnace:{f:b=>flOf(FURN[b.fu])},arm:{f:b=>flOf(REC[b.ar||0])}});
flUse=function(b,r,p){if(!r.fl&&!r.bo)return p;const lim=q=>{for(const k in r.fl||{}){const N=flNet(b,k);q=Math.min(q,N?N.vol/r.fl[k]:0)}return q};let g=lim(p);if(!(g>1e-9))return 0;
 for(const k in r.bo||{}){const N=flNet(b,k),x=N?Math.min(g,N.vol/r.bo[k],lim(2*g)-g):0;if(x>0){flTake(b,x*r.bo[k],k);g+=x}}for(const k in r.fl||{})flTake(b,g*r.fl[k],k);return g};
{const _u=frameUses;frameUses=function(b){const u=_u(b);for(const m of b.mods)if(!m.ghost&&!m.ko){if(m.k==='burn')u.add('coal').add('resin');if(m.k==='gun')u.add('amp')}return u};
 const _i=frameIns;frameIns=function(b){const s=_i(b);if(b.fx.work.some(m=>m.k==='burn')&&!s.includes('coal'))s.push('coal');return s};
 const _u2=frameUpd;frameUpd=function(b,dt){_u2.apply(this,arguments);if(b.off)return;const F=b.fx,pw=F.power&&!(F.sw&&!swOK(b))?b.npf??0:0;
  for(const m of b.mods){if(m.ghost||m.ko)continue;
   // m.fuel = heat left in the piece that burns; resin gives twice as much for the same smoke
   if(m.k==='burn'){const N=flNet(b,'heat');let g=N?Math.min(GAS.burn/60*m.mult*dt,N.cap-N.vol):0;if(g>1e-6&&!(m.fuel>1e-6)){m.rs=stTake(b,'resin');if(m.rs||stTake(b,'coal'))m.fuel=GAS.coal*(m.rs?2:1)}g=Math.min(g,m.fuel||0);m.on=g>1e-6;if(m.on){m.fuel-=flGive(b,g,'heat');b.work=true;b.fpol+=MOD.burn.pol*(m.rs?.5:1)}}
   else if(m.k==='turb'){const g=turbGen(b,m),s=g&&g.on?g.mult:0;let w=0;if(s&&F.power){const q=GAS.steam/60*s*dt;w=q>0?flTake(b,q)/q:0}m.on=w>.01;m.mw=GAS.mw*s*w;if(m.on){b.fsup+=m.mw;b.work=true}}
   else if(m.k==='sep'){let on=false;if(pw>0)for(const k of['oxy','nit']){const N=flNet(b,k);if(N&&N.vol<N.cap-.01){flGive(b,GAS[k]/60*m.mult*pw*dt,k);on=true}}m.on=on;if(on){b.work=true;b.fpw+=MOD.sep.pow}}
   else if(m.k==='harm'&&m.hp<modMax(m))m.hp=Math.min(modMax(m),m.hp+GAS.heal*dt)}}}
// the generator a turbine sits at; a second turbine at the same one gets nothing
function turbGen(b,m){return b.mods.find(g=>g.k==='gencore'&&!g.ghost&&!g.ko&&htTouch(g,m)&&b.mods.find(t=>t.k==='turb'&&!t.ghost&&!t.ko&&htTouch(g,t))===m)||null}
// ---------- guns: nitrogen, piercing rounds. Healing armour takes hits as armour does ----------
{const _g=gun;gun=function(b,R,ammo,dt,dmg,mh){if(!b.mods)return _g.apply(this,arguments);
  if(b.tgt&&!b.tgt.dead&&ammo>0&&flTake(b,GAS.cold/60*dt,'nit')>0){b.cd-=dt*(GAS.rate-1);b._cold=time}
  const h=hurt;if(b._amp)hurt=function(t,d,src){return h.call(this,t,d*(1+GAS.pierce),src==='gun'?'pierce':src)};try{return _g.apply(this,arguments)}finally{if(b._amp)hurt=h}};}
{const _m=modMax;modMax=m=>m.k==='harm'?300:_m(m)}
// ---------- looks: meshes 96-gases-data.js, pictures tx/gas_*, tx/scr3_* (models/gases) ----------
const GLK={}; // the turbine's glass panes: 96-glass-data.js, tx/glass_* (models/gases/scripts/turb_glass.py)
try{if(gl&&TXR.P){const K={},I=['tank','tanko','tankn','botl','amp'],H={};setInit('gas',GSM,GSB64,K,'gases');setInit('scr3',SCRM,SCRB64,SCK3,'screen pictures 3');for(const k of I){ITK[k]=K[k];H[k]=GSM[k]}fabHeights(H,GSB64);setInit('glass',GLM,GLB64,GLK,'glass');
 for(const k of GAS_K){const a='m_'+k,b=a+'1';TXR.vao[k+'0']=TXR.vao[K[a]];if(GSM[b])TXR.vao[k+'1']=TXR.vao[K[b]];TXM[k]={m:[GSM[a],GSM[b]||[0,0]]};TXL.of[k]='gas';Object.defineProperty(TXR.tex,k,{get:()=>TXR.tex.gas,enumerable:false})}}}catch(e){console.error('gas models off:',e)}
{const _l=txLook;txLook=(b,m)=>m.k==='burn'?[m.on?.85+.15*Math.sin(time*8+m.vx[0][0]):m.fuel>0?.25:.03,m.on?2:0]:m.k==='turb'?[m.on?1:.1,m.on?2:0]:m.k==='sep'?[m.on?1:.15,m.on?2:b.npf>0?1:0]:_l(b,m);
 const _t=txTurn;txTurn=(m,A,T)=>m.k==='turb'||m.k==='sep'?(m.k==='turb'&&GLK.turb&&txOK('glass')&&txGlass(GLK.turb,A,m.ko?.35:1),m._w=(m._w||0)+((m.on?1:0)-(m._w||0))*.03,m._a=paused?m._a||0:(m._a||0)+m._w*.35,m.k==='turb'?txSpin(A,0,[0,.5,.57],m._a):txSpin(A,1,[.5,0,.62],m._a)):_t(m,A,T)}
// ---------- panels and the Power view ----------
const flMiss=(b,m)=>{const r=flRec(b,m.k),k=r&&r.fl&&Object.keys(r.fl).find(k=>!flHas(b,k));return k?k==='heat'?'needs heat. Fit a burner in this frame, or pipe heat in from one or from a pump beside lava':'needs '+FLUID[k].n.toLowerCase()+' from its pipes. '+(k==='lm'?'Run a pipe from the hull of the HQ, or bring bottles to an emptier':''):null};
{const _i=vmIdle;vmIdle=function(b,m){if(m.on)return null;const n=MOD[m.k].n,s=b.st;
  if(m.k==='burn')return flNet(b,'heat')&&flNet(b,'heat').vol>=flNet(b,'heat').cap-.1?null:n+': waiting for coal or resin fuel';
  if(m.k==='turb'){const g=turbGen(b,m);return n+(!g?b.mods.some(q=>q.k==='gencore'&&!q.ko&&htTouch(q,m))?': that generator already has a turbine':': it must touch a generator core':!g.on?': its generator is not running':': no water')}
  if(m.k==='sep')return n+(b._fk&&b._fk.oxy?': its oxygen and nitrogen are full. Use some':': starting');
  if(m.k==='gun'&&s.amp)return null;
  if(m.k==='furnace'||m.k==='arm'){const r=flRec(b,m.k),f=flMiss(b,m);if(f&&r&&Object.keys(r.in).every(i=>(s[i]||0)>=r.in[i]))return n+': '+f}
  return _i(b,m)};
 const _p=framePanel;framePanel=function(b){let h=_p(b);if(b.ghost||!b.fx)return h;const o=[];for(const m of b.fx.work){const r=(m.k==='furnace'||m.k==='arm')&&flRec(b,m.k);if(r&&(r.fl||r.bo)){const l=Object.entries(r.fl||{}).map(([k,v])=>v+' '+FLUID[k].n.toLowerCase()),f=flMiss(b,m);o.push(`<div>${IT[r.out||b.fu].n} also takes ${l.join(' and ')} each${r.bo?`. Oxygen doubles its speed${flHas(b,'oxy')?' (running)':''}`:''}</div>`+(f?`<div style="color:#ffc24a">${MOD[m.k].n} ${f}</div>`:''))}
   if(m.k==='turb')o.push(`<div>Turbine: ${m.on?Math.round(m.mw)+' MW':'stands still'}</div>`);if(m.k==='gun')o.push(`<div>${b.st.amp?'Piercing rounds: '+Math.floor(b.st.amp)+'. ':''}${time-(b._cold??-9)<1?'Cooled by nitrogen, fires 1.5 times as fast':''}</div>`)}
  return o.join('')+h}}
// older saves: steel now needs heat
{const _a=svApply;svApply=function(){const r=_a.apply(this,arguments);if(blds.some(b=>b.mods&&b.fu==='steel'&&!b.ghost&&b.mods.some(m=>m.k==='furnace')&&!b.mods.some(m=>m.k==='burn')&&!(b.fv&&b.fv.heat>0)))setTimeout(()=>toast('Steel needs heat now: fit a burner in the furnace\'s frame, or pipe heat to it',1),4000);return r}}
