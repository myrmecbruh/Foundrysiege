// ---------- sounds of the fight and the world: drones, guns, damage, big moments, weather (sound batches 4 and 5) ----------
const FG={t:0,wave:0,nests:null,nn:0,on:false,warn:false,tier:1,tut:0,over:false,arc:null};
const fgE=e=>[e.x*S,EH[e.t]||1,e.y*S],fgN=n=>[n.cx*S,2,n.cy*S];
// ---------- guns ----------
{const _g=gun;gun=function(b){const was=b._st,r=_g.apply(this,arguments),isHq=!b.mods&&b.t!=='turret',at=[b.cx*S,isHq?7:3,b.cy*S];if(r>0)snd(isHq?'g_hq':'g_shot',{at});if(b.tgt&&b.tgt!==was){b._st=b.tgt;if(!isHq&&wkGap('turn',.5))snd('g_turn',{at})}else if(!b.tgt)b._st=null;return r};
 // lightning: an arc module that found a target starts its 1.2 s wait
 const _u=frameUpd;frameUpd=function(b,dt){const a=b.fx&&b.fx.work,arc=a&&a.length?a.find(m=>m.k==='arc'):null,c=arc?arc.cd||0:0;_u.apply(this,arguments);if(arc&&(arc.cd||0)>1.19&&c<1.1)snd('g_arc',{at:[b.cx*S,3,b.cy*S]})};
// ---------- drones ----------
 const _h=hurt;hurt=function(t,d){const was=t.dead,live=!t.nest||nests.includes(t);_h.apply(this,arguments);if(!live||was)return;
  if(t.nest){if(!nests.includes(t))snd('e_fabdie',{at:fgN(t)});else if(!ZS.firing&&wkGap('fab',.12))snd('e_fabhit',{at:fgN(t)});return}
  const n=acNow();if(t.dead)snd('e_'+t.t+'_d',{at:fgE(t)});else if(n-(t._ht||-9)>.35){t._ht=n;snd('e_'+t.t+'_h',{at:fgE(t)})}};
 const _s=spawn;spawn=function(t,n){_s.apply(this,arguments);if(started&&n&&n.cx!==undefined&&wkGap('spawn',.5))snd('e_make',{at:fgN(n)})};
// ---------- damage ----------
 const ko=b=>{let k=0;if(b.mods)for(const m of b.mods)if(m.ko)k++;return k};
 const _d=damage;damage=function(b,d,src){const k=ko(b),live=!b.dead;_d.apply(this,arguments);if(!live||!(d>0))return;const at=[b.cx*S,b.t==='hq'?2:1,b.cy*S];if(src)snd('e_'+src.t+'_a',{at:fgE(src)});
  if(b.t==='hq'){if(wkGap('hqhit',.25))snd('h_hit',{at})}else if(!b.dead){const p=b.t==='wall'||(b.mods&&b.mods.some(m=>m.k==='armor'&&m.hit===.2));if(wkGap('dmg',.07))snd(p?'d_plate':'d_mod',{at});if(ko(b)>k)snd('d_ko',{at})}};
 const _x=destroy;destroy=function(b,silent){const live=!b.dead,big=!!FR[b.t]&&wkBig(b);_x.apply(this,arguments);if(live&&!silent&&b.t!=='hq'&&started)snd(big?'d_boom_l':'d_boom_s',{at:acAt(b),vol:FR[b.t]?1:.55,rate:FR[b.t]?1:1.25})};
 const _p=hurtPlayer;hurtPlayer=function(d){const up=P.dead<=0;_p.apply(this,arguments);if(!up)return;if(P.dead<=0)snd('p_hit');let e=null,bd=9;for(const q of enemies){const k=Math.hypot(q.x*S-P.x,q.y*S-P.z);if(!q.dead&&k<bd){bd=k;e=q}}if(e)snd('e_'+e.t+'_a',{at:fgE(e)})}}
const FG_KIND={crawl:'e_crawl',brute:'e_brute',fly:'e_fly'};
function fgFoes(){const o={};for(const e of enemies){if(e.dead)continue;const p=fgE(e),d=Math.hypot(p[0]-P.x,p[2]-P.z);if(d<45)wkAdd(o,FG_KIND[e.t],p,.96+.08*((e.ph0??(e.ph0=Math.random()))));
  if(!e._no&&P.dead<=0&&d<(e.t==='fly'?3:5)*S){e._no=1;if(wkGap('no'+e.t,2.5))snd('e_note_'+e.t,{at:p})}else if(e._no&&d>20)e._no=0}
 wkLoops('e',o,['e_crawl','e_brute','e_fly'],3);
 // the hum is only heard within 60 m of a Fabricator and swells to full at 30 m, so it warns that a base is close
 const f={},w={};let fd=60;for(const n of nests){const d=Math.hypot(n.cx*S-P.x,n.cy*S-P.z);if(d<60){fd=Math.min(fd,d);wkAdd(f,'e_fab',fgN(n),1)}}if(plan&&waveT<60)for(const n of plan)if(nests.includes(n))wkAdd(w,'e_warn',fgN(n),1);
 const nr=l=>l.e_fab||l.e_warn,close=l=>{const q=nr(l);return q&&Math.hypot(q.x/q.w-P.x,q.z/q.w-P.z)<190?l:{}};if(f.e_fab)f.e_fab.m=f.e_fab.w/Math.max(.02,Math.min(1,(60-fd)/30))**2;wkLoops('f',f,['e_fab'],1);wkLoops('f',close(w),['e_warn'],1)}
// ---------- big moments ----------
// heard from the side they come from, always at the same strength
const fgFrom=n=>{if(!n)return undefined;const x=n.cx*S-P.x,z=n.cy*S-P.z,l=Math.hypot(x,z)||1;return[P.x+x/l*24,P.y+5,P.z+z/l*24]};
const fgLater=(n,o,t)=>{const h=hq;setTimeout(()=>{if(hq===h&&started&&!over&&!paused)snd(n,o)},t)};
{const _w=startWave;startWave=function(){const src=(plan&&plan[0])||nests[0],n=nests.length;_w.apply(this,arguments);snd('w_go',{at:fgFrom(src)});FG.on=true;FG.wT=time;if(nests.length>n)fgLater('w_new',{at:fgFrom(nests[nests.length-1])},2600)};
 const _t=toast;toast=function(m){_t.apply(this,arguments);if(started&&/drew a raid/.test(m)){const e=enemies[enemies.length-1];snd('w_raid',{at:e?fgFrom({cx:e.x,cy:e.y}):undefined})}}}
function fgMoments(){if(FG.hq!==hq){FG.hq=hq;FG.on=false;FG.warn=!!warned;FG.tier=tier;FG.tut=TUT.i}
 if(warned&&!FG.warn&&waveT<60)snd('w_min',{at:fgFrom(plan&&plan[0])});FG.warn=warned;
 if(FG.on&&time-FG.wT>6&&!spawnQ.length&&!enemies.length){FG.on=false;snd('w_clear')}
 if(tier>FG.tier)snd('w_tier');FG.tier=tier;if(TUT.on&&TUT.i>FG.tut)snd('w_step');FG.tut=TUT.i}
// ---------- weather ----------
function fgWorld(){const day=Math.max(0,Math.min(1,skyState(time).day)),smog=Math.min(1,threat()/45),inn=hqBay()?.6:1;
 sndLoop('day','w_day',day>.04,{vol:Math.sqrt(day)*(1-.35*smog)*inn,fade:1.2});sndLoop('night','w_night',day<.96,{vol:Math.sqrt(1-day)*(1-.35*smog)*inn,fade:1.2});sndLoop('smog','w_smog',smog>.06,{vol:Math.sqrt(smog)*1.2*inn,fade:1.2})}
function fgQuiet(){for(const id in SND.loops)if(/^[ef]e_|^(day|night|smog)$/.test(id))sndLoop(id,SND.loops[id].n,false)}
{const _w=win;win=function(){const o=over;_w.apply(this,arguments);if(!o&&over)snd('w_win')};const _l=lose;lose=function(){const o=over;_l.apply(this,arguments);if(!o&&over)snd('w_lose')}}
const _fgRender=render;render=function(T,rdt){_fgRender(T,rdt);if(!SND.ctx||!grid)return;try{if(!started||over){if(!FG.q){FG.q=1;fgQuiet()}return}FG.q=0;if(paused)return;const n=acNow();if(n-FG.t>=.1){FG.t=n;fgFoes();fgMoments();fgWorld()}}catch(e){FG.err=e.message}};
