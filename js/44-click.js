// ---------- no Inspect tool (v1.27): a quick click with the Zapper opens things ----------
// The HQ workbench and any ghost open crafting; your other machines open their controls. Holding still zaps (welds, mines, shoots).
const CLK={t0:0,b:null};
// what a click would open: the bench inside the HQ, or one of your buildings within reach
function clickTarget(){if(!aim.hit||aim.t>aimR(18)||!aim.b||aim.b.dead)return null;const b=aim.b;
 if(b===hq){const x=aim.p[0]-hq.cx*S,z=aim.p[2]-hq.cy*S;return x>1.6&&x<3.8&&Math.abs(z)<2.3&&aim.p[1]<3?hq:null}return b}
const isGhost=b=>!!b&&(b.ghost||(b.mods&&b.mods.some(m=>m.ghost)));
function enemyInFront(){const o=eye(),f=fwd();for(const e of enemies){const q=raySph(o,f,[e.x*S,EH[e.t],e.y*S],EN[e.t].hr);if(q>0&&q<aim.t)return true}return false}
function openPanel(b){sel=b;lastInfo='';
 // crafting needs the mouse: free it so the buttons can be clicked (a click on the world grabs it again)
 if((b===hq||isGhost(b))&&locked)try{document.exitPointerLock()}catch(e){}}
const _clkDown=actDown;actDown=function(){_clkDown();CLK.t0=performance.now();CLK.b=tool==='gun'?clickTarget():null;CLK.foe=tool==='gun'&&enemyInFront()};
const _clkUp=actUp;actUp=function(){const was=acting;_clkUp();if(!was||tool!=='gun'||performance.now()-CLK.t0>300||CLK.foe)return;const b=clickTarget();
 if(b&&b===CLK.b)openPanel(b);else if(!b&&!CLK.b&&!aim.b)sel=null};
// parts still owed by a ghost frame and its ghost modules
function ghostOwed(b){const need={};if(b.ghost&&!b.paid&&b.cost)for(const i in b.cost){const v=b.cost[i]-((b.got&&b.got[i])||0);if(v>0)need[i]=(need[i]||0)+v}
 if(b.mods)for(const m of b.mods)if(m.ghost){const c=modOwed(m);for(const i in c)need[i]=(need[i]||0)+c[i]}return need}
// a ghost's panel gets what it needs, one button to queue exactly that, and the full workbench
function clickExtra(b){if(b===hq||!isGhost(b))return'';const need=ghostOwed(b),ks=Object.keys(need),L=t=>`<div class="lbl">${t}</div>`;
 let h=L('Crafting for this ghost');
 h+=ks.length?`<div>${ks.map(k=>{const have=(pack[k]||0)+(nearHQ()?inv[k]||0:0);return`<span class="cst" style="color:${have>=need[k]?'#7fe08a':'#ffb26b'}">${ic(k)}${Math.min(have,need[k])}/${need[k]}</span>`}).join('')}</div><div class="row"><button data-a="craftg">Craft its parts</button></div>`:'<div>All parts are here: zap it to finish.</div>';
 return h+'<div data-hq>'+hqPanel()+'</div>'}
$('info').addEventListener('click',e=>{const bt=e.target.closest('button');if(!bt)return;const a=bt.dataset.a;
 if(a==='close'){sel=null;lastInfo='';renderInfo()}else if(a==='craftg'&&sel){const n=ghostOwed(sel);if(Object.keys(n).length)queueFor(n);lastInfo=''}});
// the panel closes when you walk away from what it shows
const _clkHud=hud;hud=function(){if(sel&&!sel.dead&&started){const d=sel===hq?16:Math.max(20,(sel.fw||1)*S);if(Math.hypot(P.x-sel.cx*S,P.z-sel.cy*S)>d+8&&!OH.on)sel=null}_clkHud()};
