// ---------- bottles and power cells on belts (v2.14) [gospel: liquids in bottles and charged batteries ride belts, beside pipes and wires; amounts and recipes are Claude's] ----------
// Bottle (bot) -> filler, takes water from its frame's pipes -> bottle of water (botw) -> emptier, gives it to its frame's pipes -> bottle. Power cell (cell) -> charger -> charged cell (celc) -> socket -> power cell.
// Nothing is used up, so the empties have to travel back. m.held = the one a machine holds, m.p = how far it is; m.e = MJ left in a socket's cell.
const BOT={vol:10,rate:30,mj:120,mw:20}; // water in a bottle; bottles a minute a filler or emptier handles; MJ in a cell; MW of a charger and at most of a socket
const BOT_K={fill:['bot','botw'],drain:['botw','bot'],charg:['cell','celc'],sock:['celc','cell']}; // machine -> what it takes, what it gives back
Object.assign(MOD,{
 fill:{n:'Bottle filler',v:MOD.battery.v,cost:{gear:2,cu:4,fe:4},pow:4,c:'#6a9c12',d:'Puts 10 water from the pipes into each empty bottle that comes in, up to 30 bottles a minute. Belt the full ones to an emptier. The machine needs water: a pipe port, or a condenser or pump of its own.'},
 drain:{n:'Bottle emptier',v:MOD.battery.v,cost:{gear:2,cu:4,fe:4},c:'#6a9c12',d:'Empties bottles of water into its machine, for a water jacket or for the pipes at its port. Needs no power. The empty bottles leave through the output port: belt them back to the filler.'},
 charg:{n:'Cell charger',v:MOD.battery.v,cost:{wire:8,motor:1,fe:4},pow:BOT.mw,c:'#d9b23a',d:'Charges power cells: 120 MJ each, one in 6 seconds. Belt the charged ones to a socket, beyond the reach of your poles.'},
 sock:{n:'Cell socket',v:MOD.battery.v,cost:{wire:6,cu:4,fe:4},c:'#d9b23a',d:'Runs the machines on its power hookup from charged cells: up to 20 MW, and only what they need. The empty cells leave through the output port: belt them back to the charger.'}});
WK_LOOP.charg=WK_LOOP.sock='m_batt';for(const k in BOT_K){MOD[k].or=[[[0,0,0],[0,0,1]]];WORK[k]=1;MODS.push(k);MC[k]=hx(MOD[k].c);BM_ICON.push(k);TXV[k]=[[0,0,0],[0,0,1]];TXFRONT[k]=1}
FLM_K.push('fill','drain');BM_FAM.find(f=>f.n==='Logistics').k.push('fill','drain');BM_FAM.find(f=>f.n==='Power').k.push('charg','sock');
{const live=(b,f)=>{for(const m of b.mods)if(BOT_K[m.k]&&!m.ghost&&!m.ko)f(BOT_K[m.k])};
 const _c=frameCalc;frameCalc=function(b){_c(b);live(b,q=>b.fx.prod.add(q[1]))};
 const _u=frameUses;frameUses=function(b){const u=_u(b);live(b,q=>u.add(q[0]));return u};
 const _i=frameIns;frameIns=function(b){const s=new Set(_i(b));live(b,q=>s.add(q[0]));return[...s]};
 // taken apart, a machine gives back what it holds; a cell that has been drawn on comes back empty
 const _g=modGrind;modGrind=function(b,m){if(m.held){const q=BOT_K[m.k],k=m.k==='sock'?'cell':q[0];b.st[k]=(b.st[k]||0)+1;m.held=0}_g.apply(this,arguments)}}
// takes the next one, works on it (f gives how much of it got done), puts it back into the store
function btWork(b,m,f){const[a,z]=BOT_K[m.k];if(!m.held){if(!stTake(b,a))return false;m.held=1;m.p=0}const d=m.p<1?f():0;m.p+=d;if(m.p>.9999&&stAdd(b,z)){m.held=0;m.p=0}return d>0}
{const _u=frameUpd;frameUpd=function(b,dt){_u.apply(this,arguments);if(b.off)return;const F=b.fx,pw=F.power&&!(F.sw&&!swOK(b))?b.npf??0:0;
  for(const m of F.work){if(!BOT_K[m.k]||m.k==='sock')continue;const r=BOT.rate/60*m.mult*dt;
   if(m.k==='drain')m.on=btWork(b,m,()=>flGive(b,Math.min(r,1-m.p)*BOT.vol)/BOT.vol);
   else m.on=pw>0&&btWork(b,m,m.k==='fill'?()=>flTake(b,Math.min(r*pw,1-m.p)*BOT.vol)/BOT.vol:()=>Math.min(BOT.mw/BOT.mj*m.mult*pw*dt,1-m.p));
   if(m.on){b.work=true;b.fpw+=(MOD[m.k].pow||0)*(m.k==='charg'?m.mult:1)}}}}
// ---------- sockets feed their network: only what generators don't cover, before its batteries are touched ----------
{const _p=powerStep;powerStep=function(dt,sup,dem){
  for(const N of pnets){const L=[];let need=N.hq?dem-sup:0;for(const b of N.frames){if(b.dead||!b.fx)continue;need+=(b.fpw||0)-(b.fsup||0);if(!b.off)for(const m of b.fx.work)if(m.k==='sock'){if(!m.held&&(b.st.celc||0)>0&&stTake(b,'celc')){m.held=1;m.e=BOT.mj}L.push([b,m])}}
   const on=L.filter(q=>q[1].held&&q[1].e>0);
   // a trickle even when nobody draws: a network with nothing to draw on counts as dead, and its machines would never start
   for(let i=0;i<on.length;i++){const[b,m]=on[i],g=dt>0?Math.min(BOT.mw*m.mult,m.e/dt,Math.max(0,need)/(on.length-i)):0;need-=g;m.e-=g*dt;m.p=1-m.e/BOT.mj;m.mw=g;b.fsup=(b.fsup||0)+Math.max(g,.001)}
   for(const[b,m]of L){m.on=on.some(q=>q[1]===m)&&m.mw>0;if(m.held&&m.e<=1e-6&&stAdd(b,'cell')){m.held=0;m.p=0;m.mw=0}}}
  return _p.apply(this,arguments)}}
// ---------- looks: meshes 95-bottles-data.js, pictures tx/bott_* (models/bottles) ----------
try{if(gl&&TXR.P){const K={};setInit('bott',BTM,BTB64,K,'bottles and cells');for(const k of['bot','botw','celc'])ITK[k]=K[k];fabHeights({bot:BTM.bot,botw:BTM.botw,celc:BTM.celc},BTB64);
 for(const k in BOT_K){const a='m_'+k,b=a+'1';TXR.vao[k+'0']=TXR.vao[K[a]];if(BTM[b])TXR.vao[k+'1']=TXR.vao[K[b]];TXM[k]={m:[BTM[a],BTM[b]||[0,0]]};Object.defineProperty(TXR.tex,k,{get:()=>TXR.tex.bott,enumerable:false})}}}catch(e){console.error('bottle models off:',e)}
{const _l=txLook;txLook=(b,m)=>{if(!BOT_K[m.k])return _l(b,m);const pw=b.npf>0,s=m.k==='sock'?(m.held?.25+.75*m.e/BOT.mj:.04):m.k==='charg'?(m.held?.1+.9*m.p:.04):m.on?1:.3;return[s,m.on?2:m.k==='drain'||pw?1:0]};
 // the filling head and the contacts come down while they work; the emptier's valve wheel turns. m._dn follows softly
 const _t=txTurn;txTurn=(m,A,T)=>{if(m.k==='drain')return txSpin(A,1,[.5,0,.54],m.on?T*3:0);if(m.k!=='fill'&&m.k!=='charg')return _t(m,A,T);if(!paused)m._dn=(m._dn||0)+((m.on&&m.p<.92?1:0)-(m._dn||0))*.18;return txAdd(A,[0,0,m.k==='fill'?.15-.17*(m._dn||0):-.13*(m._dn||0)])}}
// ---------- panels, screens, the Power view ----------
{const _p=framePanel;framePanel=function(b){const h=_p(b);if(b.ghost||!b.fx)return h;const s=b.fx.work.filter(m=>m.k==='sock');
  return s.length?s.map(m=>`<div>Cell: ${m.held?Math.ceil(m.e)+' of '+BOT.mj+' MJ left'+(m.mw>.5?' · gives '+Math.round(m.mw)+' MW':''):'<span style="color:#ffc24a">none, waiting for a charged one</span>'}</div>`).join('')+h:h};
 const _g=scrGoods;scrGoods=function(b){const o=_g(b);for(const m of b.fx.work)if(m.k==='fill'||m.k==='charg')o.push({k:BOT_K[m.k][1],p:m.p||0,on:!!m.on});return o};
 const _i=vmIdle;vmIdle=function(b,m){const q=BOT_K[m.k];if(!q)return _i(b,m);if(m.on||m.k==='sock'&&m.held&&m.e>0)return null;const n=MOD[m.k].n;
  if(!m.held)return n+': waiting for '+{bot:'empty bottles',botw:'bottles of water',cell:'power cells',celc:'charged cells'}[q[0]];
  if(m.p>.99)return n+': storage is full. Belt its products away from an output port';
  return m.k==='fill'?n+': no water. '+(flLive(b,'pport','cond','pump').length?'Its pipes are empty':'Fit a pipe port and lay a pipe'):m.k==='drain'?n+': the water has nowhere to go, the pipes are full':null};
 const _w=vmWhy;vmWhy=function(b){const w=_w(b);if(!w||!b.fx||b.ghost)return w;const so=b.fx.work.filter(m=>m.k==='sock');
  if(so.length&&b.fx.power&&!(b.npf>0)&&!b.off)return['bad','No power: its socket has no charged cell','Belt in charged cells from a charger, or link the frame to a powered relay.'];
  if(w[1]==='Needs no power'){if(so.length)return['bad','No power hookup','A socket sends its power out through a power hookup: fit one on an outer face of this frame.'];const l=b.fx.work.map(m=>vmIdle(b,m)).filter(Boolean);if(l.length)return['warn','Needs no power, but is waiting',l.join('. ')+'.']}
  return w}}
