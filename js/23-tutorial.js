// ---------- onboarding: step-by-step prompts to the first working miner ----------
// Shown in the goal line. Steps only advance. Finished or skipped is remembered in localStorage 'fs-tut' (new key).
let TUT={on:false,i:0,seed:null,mined:0,belted:0,shown:-1};
// the first miner is built by hand: a 1×1×1 frame on an ore node, then a drill, a power hookup and an output port
const TUT_MODS=['drill','power','out'];
const TUT_NEED=()=>{const c={};for(const k in DEF.fr1.cost)c[k]=(c[k]||0)+DEF.fr1.cost[k];for(const m of TUT_MODS)for(const k in MOD[m].cost)c[k]=(c[k]||0)+MOD[m].cost[k];return c};
const onOre=b=>{for(let j=b.y;j<b.y+b.fh;j++)for(let i=b.x;i<b.x+b.fw;i++)if(ore[j*W+i])return true;return false};
const tutFrame=()=>{const c=blds.filter(b=>!b.dead&&FR[b.t]&&(b.preset==='miner'||!b.preset)&&onOre(b));return c.find(b=>!b.ghost)||c[0]};
const tutHas=(f,k)=>f&&f.mods.some(m=>m.k===k);
// what the miner still needs paid: whole cost before the frame is placed, else the unpaid frame plus modules not yet fitted or paid
function tutOwed(){const f=tutFrame();if(!f)return TUT_NEED();const c={};const add=o=>{for(const k in o)c[k]=(c[k]||0)+o[k]};
 if(f.ghost&&!f.paid){const g=f.got||{};for(const k in f.cost){const n=f.cost[k]-(g[k]||0);if(n>0)c[k]=(c[k]||0)+n}}
 for(const k of TUT_MODS){const m=f.mods.find(m=>m.k===k);if(!m||(m.ghost&&!m.paid))add(MOD[k].cost)}return c}
const tutBuilt=f=>f&&!f.ghost&&TUT_MODS.every(k=>f.mods.some(m=>m.k===k&&!m.ghost));
const tutHave=(c,src)=>Object.keys(c).every(k=>(src(k))>=c[k]);
const tK=(d,t)=>isTouch()?t:d;const tutKey=t=>{if(isTouch())return '';const i=['belt','fr1','module','bp','wall','split','junc'].indexOf(t);return i>=0?' ('+(i+1)+')':''};
const tutChk=ok=>ok?'<span style="color:#7dff9a">✓</span>':'<span style="color:#8a94a3">☐</span>';
const TUT_STEPS=[
 {t:'mine',hl:'gun',txt:()=>`Zap ore: ${tK('pick the Zapper (F) and hold fire','pick the Zapper and hold the yellow button')} on an ore crystal — 3 zaps = 1 ore, and the HQ furnace smelts it. <b>${Math.min(TUT.mined,5)}/5</b>`,done:()=>TUT.mined>=5||!!tutFrame()},
 {t:'craft',hl:'gun',txt:()=>{const c=TUT_NEED();return `Craft parts for a miner: walk into the HQ and ${tK('click its workbench with the Zapper','tap FIRE on its workbench')}, then press <b>Queue miner parts</b> on its Workbench. Need ${Object.keys(c).map(k=>ic(k)+Math.min((inv[k]||0)+(pack[k]||0),c[k])+'/'+c[k]).join(' ')}`},done:()=>!!tutFrame()||tutHave(TUT_NEED(),k=>(inv[k]||0)+(pack[k]||0))},
 {t:'take',hl:null,txt:()=>`Pack them: in the HQ panel press <b>Take miner parts</b>. Away from the HQ you build from your backpack.`,done:()=>tutBuilt(tutFrame())||tutHave(tutOwed(),k=>pack[k]||0)},
 {t:'frame',hl:'frame',txt:()=>`Place a frame: pick <b>Frame</b>${tK(' (2)','')} (1×1×1) and put it over an ore node — the crystals. It goes down as a see-through ghost.`,done:()=>!!tutFrame()},
 {t:'weldf',hl:'gun',txt:()=>`Weld the frame: hold the Zapper on the ghost until it turns solid.`,done:()=>{const f=tutFrame();return f&&!f.ghost}},
 {t:'fit',hl:'module',txt:()=>{const f=tutFrame();return `Fit modules: pick one (or the Module tool${tK(', 3','')}), aim into the frame and ${tK('click','tap the yellow button')}. ${TUT_MODS.map(k=>`<button class="tutmk" data-mk="${k}">${tutChk(tutHas(f,k))} ${MOD[k].n}</button>`).join(' ')} — the drill fills the bottom; R turns a port to face where its belt will go.`},done:()=>{const f=tutFrame();return f&&TUT_MODS.every(k=>tutHas(f,k))}},
 {t:'weldm',hl:'gun',txt:()=>{const f=tutFrame(),n=f?TUT_MODS.filter(k=>f.mods.some(m=>m.k===k&&!m.ghost)).length:0;return `Weld the modules: zap each one until it is solid. <b>${n}/3</b>`},done:()=>tutBuilt(tutFrame())},
 {t:'power',hl:null,txt:()=>`Power it: the frame must be within 34 m of the HQ — or chain Power poles (12 m apart) out to it.`,done:()=>{const f=tutFrame();return f&&f.npf>0}},
 {t:'belt',hl:'belt',txt:()=>`Belt${tutKey('belt')} from the yellow output port to one of the HQ's six lit intakes (arrows mark them while you hold the Conveyor) — ${tK('hold and sweep','hold the yellow button and sweep')} to lay a line. First ore in finishes the tutorial.`,done:()=>TUT.belted>0},
];
const tutBtns=()=>Object.assign({},tbs,{frame:frBtn,module:modBtn});
const tutClear=()=>{const B=tutBtns();for(const k in B)B[k].classList.remove('tut')};
function tutInit(){TUT={on:false,i:0,seed:hq,mined:0,belted:0,shown:-1};let s=null;try{s=localStorage.getItem('fs-tut')}catch(e){}TUT.on=!s;tutClear()}
function tutEnd(how){TUT.on=false;try{localStorage.setItem('fs-tut',how)}catch(e){}tutClear();
 if(how==='done')toast('First miner online! Save it as a blueprint (click it) to place copies. Next, before the wave: a frame with a gun mount on top, armour on the side drones come from, an input port and power — then zap it to load ammo',1)}
// count hand-mined ore and belt deliveries into the HQ
const _tutFire=fire;fire=function(){const h=mineHits;_tutFire.apply(this,arguments);if(h===2&&mineHits===0)TUT.mined++};
const _tutAccept=accept;accept=function(t,item,sx,sy){const r=_tutAccept(t,item,sx,sy);if(r&&t===hq){const s=laneAt(sx,sy);if(s&&s.t==='belt')TUT.belted++}return r};
// workbench helper: queue everything a cost still needs, ingredients first (from HQ stock + backpack)
function queueFor(c){const st={};for(const k in inv)st[k]=inv[k];for(const k in pack)st[k]=(st[k]||0)+pack[k];for(const k of wbQ)st[k]=(st[k]||0)+((WB[k]&&WB[k].k)||1);
 const q=[],short={};const need=(k,n,d)=>{const u=Math.min(st[k]||0,n);st[k]=(st[k]||0)-u;n-=u;if(n<=0)return;const r=WB[k];if(!r||d>6){short[k]=(short[k]||0)+n;return}
  const per=r.k||1,b=Math.ceil(n/per);for(let i=0;i<b;i++){for(const j in r.in)need(j,r.in[j],d+1);q.push(k);st[k]=(st[k]||0)+per}st[k]-=n};
 for(const k in c)need(k,c[k],0);const room=30-wbQ.length;wbQ.push(...q.slice(0,room));
 toast(q.length?'Queued '+Math.min(q.length,room)+' crafts'+(Object.keys(short).length?' — short of '+costStr(short)+', zap more ore':''):Object.keys(short).length?'Short of '+costStr(short)+' — zap more ore':'You already have them',1)}
const _tutHqPanel=hqPanel;hqPanel=function(){let h=_tutHqPanel();if(TUT.on&&TUT.i<=2)h=`<div class="row"><button data-a="tutq" class="tutb">Queue miner parts</button><button data-a="tutt" class="tutb">Take miner parts</button></div>`+h;return h};
const _tutHqAction=hqAction;hqAction=function(a,k){if(a==='tutq'){queueFor(tutOwed());lastInfo='';return}
 if(a==='tutt'){const c=tutOwed();let got=0;for(const i in c){const n=Math.max(0,Math.min(c[i]-(pack[i]||0),inv[i]||0)),m=packAdd(i,n);inv[i]-=m;got+=m}const miss={};for(const i in c)if((pack[i]||0)<c[i])miss[i]=c[i]-(pack[i]||0);toast(got?'Took '+got+' parts'+(Object.keys(miss).length?' — still missing '+costStr(miss):''):Object.keys(miss).length?'Not in HQ stock yet: '+costStr(miss):'Already packed',1);lastInfo='';return}
 if(a==='tkg'){// include unbuilt modules, not just ghost frames
  const need={};for(const b of blds){if(b.dead)continue;if(b.ghost&&!b.paid)for(const i in b.cost)need[i]=(need[i]||0)+b.cost[i]-((b.got&&b.got[i])||0);if(b.mods)for(const m of b.mods)if(m.ghost&&!m.paid)for(const i in MOD[m.k].cost)need[i]=(need[i]||0)+MOD[m.k].cost[i]}
  let got=0;for(const i in need){const n=Math.max(0,Math.min(need[i]-(pack[i]||0),inv[i]||0)),m=packAdd(i,n);inv[i]-=m;got+=m}toast(got?'Took '+got+' parts for your ghosts':'Nothing to take');lastInfo='';return}
 return _tutHqAction(a,k)};
const tutEl=(()=>{const e=document.createElement('div');e.id='tut';$('goal').after(e);return e})();
tutEl.addEventListener('click',e=>{const bt=e.target.closest('button[data-mk]');if(!bt)return;e.stopPropagation();modK=bt.dataset.mk;modRot=0;setTool('module')});
$('info').addEventListener('click',e=>{const bt=e.target.closest('button');if(bt&&(bt.dataset.a==='tutq'||bt.dataset.a==='tutt')){hqAction(bt.dataset.a);lastInfo='';renderInfo()}});
// push the panels under the HUD down while the tutorial line is showing
let tutDy=-1;function tutShift(){const h=$('hud').getBoundingClientRect().bottom,dy=TUT.on?Math.max(0,Math.round(h-80)):0;if(dy===tutDy)return;tutDy=dy;
 for(const[id,top]of[['info',84],['mm',84],['fps',216]]){const e=$(id);if(e)e.style.top=dy?`calc(${top+dy}px + env(safe-area-inset-top))`:''}}
const _tutHud=hud;hud=function(){_tutHud();if(TUT.seed!==hq)tutInit();
 if(TUT.on){while(TUT.i<TUT_STEPS.length&&TUT_STEPS[TUT.i].done())TUT.i++;if(TUT.i>=TUT_STEPS.length)tutEnd('done')}
 $('goal').style.display=TUT.on?'none':'';tutEl.style.display=TUT.on?'':'none';tutShift();if(!TUT.on){TUT.html='';return}
 const s=TUT_STEPS[TUT.i];if(TUT.shown!==TUT.i){TUT.shown=TUT.i;const B=tutBtns();for(const k in B)B[k].classList.toggle('tut',k===s.hl)}
 const html=`<span class="tutg"><b>Tutorial ${TUT.i+1}/${TUT_STEPS.length}</b> · ${s.txt()} <button id="tutX" title="Skip tutorial">Skip</button></span>`;
 if(html!==TUT.html){TUT.html=html;tutEl.innerHTML=html;$('tutX').onclick=e=>{e.stopPropagation();tutEnd('skip')}}};
// start card: "Show tutorial" toggle (re-enables after finishing or skipping)
(function(){const go=$('go');if(!go)return;const l=document.createElement('label');l.className='tutopt';let s=null;try{s=localStorage.getItem('fs-tut')}catch(e){}
 l.innerHTML=`<input type="checkbox" id="tutOn"${s?'':' checked'}> Show tutorial`;go.parentNode.insertBefore(l,go);
 $('tutOn').onchange=e=>{try{if(e.target.checked)localStorage.removeItem('fs-tut');else localStorage.setItem('fs-tut','skip')}catch(_){}TUT.seed=null}})();
