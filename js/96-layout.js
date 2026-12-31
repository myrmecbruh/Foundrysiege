// ---------- places of the panels ----------
// Stacks what is on screen so that nothing overlaps, whatever is open and however long the texts are. All in layout units (SCR.W x SCR.H, see lay() in index.html);
// offsetTop / offsetHeight are in them too, getBoundingClientRect is not (the body may be turned or enlarged).
// PC: right column = minimap, Threat, fps, then parts list or blueprints. Left = machine panel. Phone: the lists move to the left side, one at a time.
const LY={v:new Map()};
function lySet(e,k,v){if(!e)return;v=typeof v==='number'?Math.round(v)+'px':v;let o=LY.v.get(e);if(!o)LY.v.set(e,o={});if(o[k]!==v){o[k]=v;e.style[k]=v}}
const lyOn=e=>!!e&&e.offsetWidth>0;
function uiPlace(){const B=document.body.classList,ph=SCR.ph,H=SCR.H,W=SCR.W,hud_=$('hud'),mm=$('mm'),thr=$('thr'),fps=$('fps'),info=$('info'),hint=$('hint'),bar_=$('bar');
 if(!started)return;const bpl=bpList,exp=lyOn(needsEl)&&!needsMin;
 B.toggle('rp',lyOn($('sndp'))||lyOn($('mix')));B.toggle('ip',lyOn(info)||lyOn(bpl));B.toggle('lp',lyOn(info)||lyOn(bpl)||exp);B.toggle('pk',BP.v>0);muHold();
 const io=ph&&lyOn(info),cb=parseFloat(getComputedStyle(hud_).paddingTop),side=io&&hud_.clientWidth-150-info.offsetWidth>280;B.toggle('io',io);B.toggle('is',side); // an open machine on a phone takes the toolbar's place too, and the tutorial moves beside it if there is room
 for(const e of[$('goal'),tutEl])lySet(e,'marginLeft',side?info.offsetWidth+8:0);
 const tray=tgShow(); // the open tool row above the bar
 // the tutorial line may grow until the toolbar or the view's legend; longer texts scroll
 B.toggle('tt',TUT.on);if(ph){const v=Math.round(H-bar_.offsetHeight-tray-tutEl.offsetTop-(lyOn(vmLg)?vmLg.offsetHeight+17:46)-(lyOn(fps)?fps.offsetHeight:0))+'px';if(LY.th!==v){LY.th=v;hud_.style.setProperty('--th',v)}}
 const hold=lyOn(muH)?muH.offsetHeight+parseFloat(getComputedStyle(bar_).paddingBottom)+6:0; // the card of what you place stands in for the toolbar
 const hb=hud_.offsetHeight,bh=hold||bar_.offsetHeight+tray,left=hb+(ph?2:8),hintH=lyOn(hint)?hint.offsetHeight+6:0;
 lySet(hint,'bottom',bh+5);lySet($('act'),'bottom',bh+(ph?4:24));
 const it=side?cb:left;lySet(info,'top',it);{const h=ph?H-it-(bar_.offsetHeight-bar_.firstChild.offsetHeight-6):H-it-bh-hintH-6;lySet(info,'maxHeight',h);lySet(info,'height',info.querySelector('.itb')?Math.min(h,ph?h:560):'')} // with tabs always the same height, so the buttons stay where they are
 let y=ph?$('ctl').offsetTop+$('ctl').offsetHeight+5:hb+8;const c=y;
 lySet(mm,'top',y);y+=mm.offsetHeight+(ph?2:4);lySet(thr,'top',y);y+=thr.offsetHeight+6;
 lySet(vmEl,'top',c);lySet($('thp'),'top',thr.offsetTop);const y0=ph?Math.max(c,left):c;lySet(ohSt,'top',y0);let ly=y0+(lyOn(ohSt)?ohSt.offsetHeight+4:0); // clear of the goal and the tutorial
 if(ph){if(lyOn(fps)){lySet(fps,'top',ly);ly+=fps.offsetHeight+4}ly=Math.max(ly,left)}else if(lyOn(fps)){lySet(fps,'top',y);y+=fps.offsetHeight+6}
 if(ph)lySet(vmWh,'top',Math.max(H/2+9,Math.min(H/2+14,H-bh-5-(lyOn(hint)?hint.offsetHeight:0)-vmWh.offsetHeight-3))); // the label under the crosshair stays clear of the hint
 if(ph&&lyOn(alEl)){lySet(alEl,'top',ly);lySet(alEl,'maxHeight',Math.max(60,H-ly-bh-hintH-8));ly+=alEl.offsetHeight+4}
 lySet(vmLg,'top',ly);if(ph)lySet(hint,'right',lyOn(vmLg)?W-vmLg.offsetLeft+8:'');
 if(!ph&&lyOn(alEl)){lySet(alEl,'top',y);lySet(alEl,'maxHeight',Math.max(120,(H-y-bh)*(lyOn(needsEl)||lyOn(bpl)?.55:1)-8));y+=alEl.offsetHeight+6}
 const lt=ph?left:y,act=!ph&&lyOn($('act'))?$('act').offsetHeight+24:0;for(const e of[needsEl,bpl]){lySet(e,'top',lt);lySet(e,'maxHeight',H-lt-bh-act-(ph?hintH:0)-8)}
 // messages: the free strip between the left panels and the right ones, centred on the screen while that fits
 const L=[info,...(ph?[needsEl,bpl]:[])].filter(lyOn),x0=Math.max(8,...L.map(e=>e.offsetLeft+e.offsetWidth+8)),R=[mm,ohSt,vmLg,...(ph?[fps,alEl]:[])].filter(lyOn),x1=Math.min(W-8,...R.map(e=>e.offsetLeft-8)),t=$('toasts'),half=Math.min(W/2-x0,x1-W/2);
 const a=half>150?W/2-half:x0,b=half>150?W/2+half:x1;lySet(t,'left',a);lySet(t,'width',Math.max(120,b-a));
 // under the compass (its marks end at about .27 of the height), but clear of the crosshair
 const t0=ph?left+2:Math.max(left,c)+8;lySet(t,'top',VIS.comp&&CP.ok?Math.max(t0,Math.min(H*.27+CP.dy/SCR.ui,H*.5-(ph?64:100))):t0)}
{const _h=hud;hud=function(){_h();uiPlace()}}
addEventListener('resize',()=>{if(started)uiPlace()});
{const _t=toast;toast=function(m,r){_t(m,r);if(started)uiPlace()}}
// phones start with the parts list folded up
try{if(SCR.ph&&localStorage.getItem('fs-needs')===null)needsMin=true}catch(e){}
