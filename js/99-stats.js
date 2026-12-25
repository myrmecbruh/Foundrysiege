// ---------- expanding without end (roadmap phase 7) [gospel: one of the three endings; how it plays is Claude's choice, slop]: numbers of this world and milestones ----------
// Esc > Statistics. Each track (ST_TR) has steps; passing one says so once and is dated in the save. After its last listed step a track goes on by doubling, so it never ends.
// Counted from v2.47 on: fabricators destroyed, machines lost, liquid metal, farthest walk, best Threat of this world. All kept in END.st (saved with SV_W.ending).
const stNew=()=>({best:0,fab:0,lost:0,lm:0,far:0,ms:{},d:{}}),stNum=v=>Math.floor(v).toLocaleString('en'),stKm=m=>m<995?Math.round(m/10)*10+' m':+(m/1000).toFixed(m<9950?1:0)+' km';
const ST=()=>END.st||(END.st=stNew());
let stLand=()=>{if(ST.rev!==MP.rev){ST.rev=MP.rev;let n=0;for(const a of MP.seen.values())for(let i=0;i<a.length;i++)n+=a[i];ST.land=n*(MPC*S)**2/1e6}return ST.land||0}; // km² uncovered on the map
const ST_TR=[
 {k:'threat',n:'Threat survived',v:()=>ST().best,s:[10,25,50,100,250,500,1000,2500,5000],f:stNum,say:v=>'You survived a raid of Threat '+v},
 {k:'kills',n:'Enemies destroyed',v:()=>kills,s:[100,500,1000,2500,5000,10000],f:stNum,say:v=>v+' enemies destroyed'},
 {k:'land',n:'Land explored',v:()=>stLand(),s:[.1,.25,.5,1,2.5,5,10],f:v=>(v<9.95?+v.toFixed(2):Math.round(v))+' km²',say:v=>v+' of land explored'},
 {k:'far',n:'Farthest from the HQ',v:()=>ST().far,s:[500,1000,2000,3000,5000,10000],f:stKm,say:v=>v+' away from the HQ'}];
const stStep=(t,i)=>i<t.s.length?t.s[i]:t.s[t.s.length-1]*2**(i-t.s.length+1);
// quiet: a save from before takes its steps without a word
function stCheck(quiet){const s=ST();for(const t of ST_TR){const v=t.v();let i=s.ms[t.k]||0,n=i;while(v>=stStep(t,n))n++;if(n===i)continue;s.ms[t.k]=n;s.d[t.k]=time;if(!quiet){toast('Milestone: '+t.say(t.f(stStep(t,n-1)))+'. Next: '+t.f(stStep(t,n)));snd('w_new',{vol:.5})}}}
{const _s=step;let q=0;step=function(dt){_s(dt);if(over||!grid)return;const s=ST();if(P.dead<=0)s.far=Math.max(s.far,Math.hypot(P.x-hq.cx*S,P.z-hq.cy*S));if((q-=dt)<=0){q=1;stCheck()}};
 const _t=thCheck;thCheck=function(){const T=TH.raid;_t();if(T&&!TH.raid&&!over)ST().best=Math.max(ST().best,T)};
 const _h=hurt;hurt=function(t){const was=t.nest&&nests.includes(t);_h.apply(this,arguments);if(was&&!nests.includes(t)&&!t.core)ST().fab++};
 const _d=destroy;destroy=function(b,silent){const live=!b.dead&&!b.ghost;_d.apply(this,arguments);if(live&&b.dead&&!silent&&FR[b.t])ST().lost++};
 let on=0;const _l=lqDie;lqDie=function(){on=1;try{return _l.apply(this,arguments)}finally{on=0}};const _q=lqDrop;lqDrop=function(x,y,n){if(on)ST().lm+=n;return _q.apply(this,arguments)};
 const _n=newGame;newGame=function(){const r=_n.apply(this,arguments);END.st=stNew();return r};
 const _a=svApply;svApply=function(){const r=_a.apply(this,arguments);END.st=Object.assign(stNew(),END.st||{});END.st.far=Math.max(END.st.far,Math.hypot(P.x-hq.cx*S,P.z-hq.cy*S));stCheck(1);return r}}
// ---- the numbers, also on the card of an ending ----
const ST_WON=[['core','Enemy core destroyed'],['ship','Left with the dropship']];
endRows=()=>{const s=ST();return[['Time in this world',endTime(time)],...ST_WON.filter(([k])=>END.won[k]!==undefined).map(([k,n])=>[n,'after '+endTime(END.won[k])]),['Raids',stNum(waveN)],['Threat now',stNum(threat())],['Best Threat survived here',s.best?stNum(s.best):'none yet'],['Enemies destroyed',stNum(kills)],['Fabricators destroyed',stNum(s.fab)],['Liquid metal they left',stNum(s.lm)],['Machine frames standing',stNum(blds.filter(b=>b.mods&&!b.ghost&&!b.dead).length)],['Machine frames lost',stNum(s.lost)],['Land explored',ST_TR[2].f(stLand())],['Farthest from the HQ',stKm(s.far)]]};
const stTracks=()=>ST_TR.map(t=>{const v=t.v(),i=ST().ms[t.k]||0,a=i?stStep(t,i-1):0,b=stStep(t,i),p=Math.max(0,Math.min(100,(v-a)/(b-a)*100));
 return`<div class="stt"><div><b>${t.n}</b><span>${t.f(v)} of ${t.f(b)}</span></div><div class="stb" role="progressbar" aria-label="${t.n}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p)}"><i style="width:${p.toFixed(1)}%"></i></div><small>${i?i+' milestone'+(i>1?'s':'')+', the last after '+endTime(ST().d[t.k]||0):'No milestone yet'}</small></div>`}).join('');
// ---- the page in the pause menu ----
{const _d=omDraw;omDraw=function(){if(OM.view==='stats'){const skip=new Set(ST_TR.map(t=>t.n));skip.add('Best Threat survived here');
  omEl.innerHTML=`<div class="oc ocs"><h2>Statistics<button data-m="back" class="ox" aria-label="Back">×</button></h2><div class="ob" tabindex="0"><h4>Next milestones</h4>${stTracks()}<h4>This world</h4><table class="endt">${endRows().filter(r=>!skip.has(r[0])).map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table></div><div class="of"><button data-m="back" class="pri">Back</button></div></div>`;return}
  _d.apply(this,arguments);if(OM.view!=='menu')return;const o=omEl.querySelector('[data-m=opt]');if(!o)return;const b=document.createElement('button');b.dataset.m='stats';b.textContent='Statistics';o.before(b)};
 const _b=omBack;omBack=function(){if(OM.view!=='stats')return _b();OM.view='menu';omDraw();omEl.querySelector('[data-m=stats]').focus({preventScroll:true})};
 omEl.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.m==='stats'){OM.view='stats';omDraw();omEl.querySelector('.of button').focus({preventScroll:true})}})}
