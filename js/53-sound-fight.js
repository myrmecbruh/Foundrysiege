// ---------- sounds of the fight and the world: drones, guns, damage, big moments, weather (sound batches 4 and 5) ----------
const FG={t:0,wave:0,nests:null,nn:0,on:false,warn:false,tier:1,tut:0,over:false,arc:null};
const fgE=e=>[e.x*S,eH(e)||1,e.y*S],fgN=n=>[n.cx*S,2,n.cy*S];
// ---------- voices [gospel, Dec 24: sounds tuned by traits; which trait does what is Claude's proposal] ----------
// Every design has its own voice, made once from its genes out of the recordings of the three first enemies: it is played faster or slower, filtered, swells with its gait and gets layers.
//   size, bulk: deep and loud or high and thin · arch: how open the throat sounds (looks only, so every family drifts to its own voice) · neck: a longer throat, lower call
//   armour plates: a metal ring · lightning spikes: bright and hissing, crackles when hurt · jaws: attacks bite lower · blade arms: a slash on top · legs: pulse of the gait and real steps · wings: beat · no legs: it drags
function fgVoice(t){const s=EN[t];if(s.vo)return s.vo;const o=s.g?evO(s.g):{},z=s.z||1,b=enS(t),z0={crawl:.78,brute:2.2,fly:.95}[b],c=(v,a,b)=>Math.max(a,Math.min(b,v));if(!s.g)return s.vo={b,rate:1,vol:1,eq:[],o,z,legs:1};
 const r=Math.sqrt(z/.78),plate=evT(o.plate,.2),spike=evT(o.spike,.3),eq=[['peaking',(380+1250*o.arch)/r*(1.15-.4*o.neck),9,2.2]];if(Math.abs(o.bulk-.4)>.08)eq.push(['lowshelf',240/r,14*(o.bulk-.4),0]);
 if(plate)eq.push(['peaking',(1500+900*o.front)/r,13*plate,8]);if(spike)eq.push(['highshelf',4200,9*spike,0]);
 return s.vo={b,o,z,eq,plate,spike,arm:evT(o.arm,.3),jaw:evT(o.jaw,.25),legs:s.fly?0:GROW.plan(o).legs,rate:c((z0/z)**.62*(1.12-.28*o.bulk),.55,1.7),vol:c((z/z0)**.75*(.8+.45*o.bulk),.45,1.5)}}
// one of its sounds: _a attacks, _h is hurt, _d dies, note = notices you
function fgSay(e,k){const v=fgVoice(e.t),at=fgE(e),bite=k==='_a',r=v.rate*(bite&&v.jaw?1.12-.3*v.jaw:1)*(k==='note'&&v.o.neck?1.1-.25*v.o.neck:1),eq=bite&&v.jaw?[...v.eq,['peaking',700/Math.sqrt(v.z),8*v.jaw,1.2]]:v.eq;
 snd(k==='note'?'e_note_'+v.b:'e_'+v.b+k,{at,rate:r,vol:v.vol,eq});if(bite&&v.arm&&v.b!=='fly')snd('e_slash',{at,rate:v.rate**.5*1.25,vol:.5+.7*v.arm,eq:[['highpass',900,0,.7]]});if(v.spike&&(k==='_d'||k==='_h'&&Math.random()<.6))snd('e_fizz',{at,rate:1.25-.2*v.z,vol:.4+.8*v.spike})}
// a foot comes down (72-enemy-fx.js): weight as a thud, the ground as what crunches under it. g = the ground there, null = something built
const FGS={t:0,n:0};
function fgStep(e,x,z,d,g){if(!started||paused||!SND.ctx)return;const n=acNow(),q=EF_SET[e.t].load,v=fgVoice(e.t);FGS.n=Math.max(0,FGS.n-(n-FGS.t)*14);FGS.t=n;if(d>13+21*q||FGS.n>5&&Math.random()<.7||FGS.n>9)return;FGS.n++;const at=[x,.1,z];
 if(q>.08)snd('e_st_thud',{at,rate:Math.max(.5,1.25-.7*q),vol:.12+1.1*q});
 snd('e_st_'+(g?g.snd:'steel'),{at,rate:Math.max(.55,1.35-.35*v.z+.1*(1-q)),vol:1+1.1*Math.sqrt(q)+(.15-.03*v.legs)})}
// ---------- guns ----------
{const _g=gun;gun=function(b){const was=b._st,r=_g.apply(this,arguments),isHq=!b.mods&&b.t!=='turret',at=[b.cx*S,isHq?7:3,b.cy*S];if(r>0)snd(isHq?'g_hq':'g_shot',{at});if(b.tgt&&b.tgt!==was){b._st=b.tgt;if(!isHq&&wkGap('turn',.5))snd('g_turn',{at})}else if(!b.tgt)b._st=null;return r};
 // lightning: an arc module that found a target starts its 1.2 s wait
 const _u=frameUpd;frameUpd=function(b,dt){const a=b.fx&&b.fx.work,arc=a&&a.length?a.find(m=>m.k==='arc'):null,c=arc?arc.cd||0:0;_u.apply(this,arguments);if(arc&&(arc.cd||0)>1.19&&c<1.1)snd('g_arc',{at:[b.cx*S,3,b.cy*S]})};
// ---------- drones ----------
 const _h=hurt;hurt=function(t,d){const was=t.dead,live=!t.nest||nests.includes(t);_h.apply(this,arguments);if(!live||was)return;
  if(t.nest){if(!nests.includes(t))snd('e_fabdie',{at:fgN(t)});else if(!ZS.firing&&wkGap('fab',.12))snd('e_fabhit',{at:fgN(t)});return}
  const n=acNow();if(t.dead)fgSay(t,'_d');else if(n-(t._ht||-9)>.35){t._ht=n;fgSay(t,'_h')}};
 const _s=spawn;spawn=function(t,n){_s.apply(this,arguments);if(started&&n&&n.cx!==undefined&&wkGap('spawn',.5))snd('e_make',{at:fgN(n)})};
// ---------- damage ----------
 const ko=b=>{let k=0;if(b.mods)for(const m of b.mods)if(m.ko)k++;return k};
 const _d=damage;damage=function(b,d,src){const k=ko(b),live=!b.dead;_d.apply(this,arguments);if(!live||!(d>0))return;const at=[b.cx*S,b.t==='hq'?2:1,b.cy*S];if(src)fgSay(src,'_a');
  if(b.t==='hq'){if(wkGap('hqhit',.25))snd('h_hit',{at})}else if(!b.dead){const p=b.t==='wall'||(b.mods&&b.mods.some(m=>isArm(m)&&m.hit===.2));if(wkGap('dmg',.07))snd(p?'d_plate':'d_mod',{at});if(ko(b)>k)snd('d_ko',{at})}};
 const _x=destroy;destroy=function(b,silent){const live=!b.dead,big=!!FR[b.t]&&wkBig(b);_x.apply(this,arguments);if(live&&!silent&&b.t!=='hq'&&started)snd(big?'d_boom_l':'d_boom_s',{at:acAt(b),vol:FR[b.t]?1:.55,rate:FR[b.t]?1:1.25})};
 const _p=hurtPlayer;hurtPlayer=function(d){const up=P.dead<=0;_p.apply(this,arguments);if(!up)return;if(P.dead<=0)snd('p_hit');let e=null,bd=9;for(const q of enemies){const k=Math.hypot(q.x*S-P.x,q.y*S-P.z);if(!q.dead&&k<bd){bd=k;e=q}}if(e)fgSay(e,'_a')}}
// the sound of moving: one loop per design, up to three designs at a time, each swelling in its own gait
function fgFoes(){const o={};for(const e of enemies){if(e.dead)continue;const p=fgE(e),d=Math.hypot(p[0]-P.x,p[2]-P.z);if(d<45){wkAdd(o,e.t,p,1);const q=o[e.t];q.go=(q.go||0)+(1-(e.vs||0))*(1/(d*d+9))}
  if(!e._no&&P.dead<=0&&d<Math.min(9,foeSee(e))*S){e._no=1;if(wkGap('no'+enS(e.t),2.5))fgSay(e,'note')}else if(e._no&&d>20)e._no=0}
 const L=Object.keys(o).sort((a,b)=>o[b].w*fgVoice(b).vol-o[a].w*fgVoice(a).vol).slice(0,SND.max>30?3:2);for(const id in SND.loops)if(/^e[nd]_/.test(id)&&!L.includes(id.slice(3)))sndLoop(id,SND.loops[id].n,false,{fade:.12});
 for(const t of L){const q=o[t],v=fgVoice(t),s=EN[t],K=FOE_SET[t],go=q.go/q.w,at=[q.x/q.w,q.y/q.w,q.z/q.w],many=Math.min(1.7,Math.sqrt(q.w/q.m)),hz=s.fly?K&&K.loop?1/K.loop:1.6:K&&K.walk?Math.min(9,s.spd*S/K.walk*(v.legs?2:1)):2; // a gait has two beats a loop
  sndLoop('en_'+t,'e_'+v.b,true,{at,vol:many*v.vol*(s.fly?1:.55+.45*go),rate:v.rate*(s.fly?1:.86+.14*go),eq:v.eq,am:{hz:Math.max(.3,hz*(s.fly?1:.25+.75*go)),d:s.fly?.7:(v.legs?.5:.35)*go},fade:.12});
  if(s.g&&!s.fly&&!v.legs)sndLoop('ed_'+t,'e_drag',go>.1,{at,vol:many*go*(.6+.5*v.z),rate:Math.max(.5,1.15-.25*v.z),fade:.12})}
 // the hum is only heard within 60 m of a Fabricator and swells to full at 30 m, so it warns that a base is close
 const f={},w={};let fd=60;for(const n of nests){const d=Math.hypot(n.cx*S-P.x,n.cy*S-P.z);if(d<60){fd=Math.min(fd,d);wkAdd(f,'e_fab',fgN(n),1)}}if(plan&&waveT<60)for(const n of hotNests())wkAdd(w,'e_warn',fgN(n),1);
 const nr=l=>l.e_fab||l.e_warn,close=l=>{const q=nr(l);return q&&Math.hypot(q.x/q.w-P.x,q.z/q.w-P.z)<190?l:{}};if(f.e_fab)f.e_fab.m=f.e_fab.w/Math.max(.02,Math.min(1,(60-fd)/30))**2;wkLoops('f',f,['e_fab'],1);wkLoops('f',close(w),['e_warn'],1)}
// ---------- big moments ----------
// heard from the side they come from, always at the same strength
const fgFrom=n=>{if(!n)return undefined;const x=n.cx*S-P.x,z=n.cy*S-P.z,l=Math.hypot(x,z)||1;return[P.x+x/l*24,P.y+5,P.z+z/l*24]};
const fgLater=(n,o,t)=>{const h=hq;setTimeout(()=>{if(hq===h&&started&&!over&&!paused)snd(n,o)},t)};
{const _w=startWave;startWave=function(){const src=(plan&&plan[0])||nests[0],n=nests.length,q=spawnQ.length;_w.apply(this,arguments);if(spawnQ.length===q)return; /* nothing came: 85-saving.js */snd('w_go',{at:fgFrom(src)});FG.on=true;FG.wT=time;if(nests.length>n)fgLater('w_new',{at:fgFrom(nests[nests.length-1])},2600)};}
function fgMoments(){if(FG.hq!==hq){FG.hq=hq;FG.on=false;FG.warn=!!warned;FG.tier=tier;FG.tut=TUT.i}
 if(warned&&!FG.warn&&waveT<60)snd('w_min',{at:fgFrom(plan&&plan[0])});FG.warn=warned;
 if(FG.on&&time-FG.wT>6&&!spawnQ.length&&!enemies.length){FG.on=false;snd('w_clear')}
 if(tier>FG.tier)snd('w_tier');FG.tier=tier;if(TUT.on&&TUT.i>FG.tut)snd('w_step');FG.tut=TUT.i}
// ---------- weather ----------
function fgWorld(){const day=Math.max(0,Math.min(1,skyState(time).day)),smog=Math.min(1,pollution/250/45),inn=hqBay()?.6:1;
 sndLoop('day','w_day',day>.04,{vol:Math.sqrt(day)*(1-.35*smog)*inn,fade:1.2});sndLoop('night','w_night',day<.96,{vol:Math.sqrt(1-day)*(1-.35*smog)*inn,fade:1.2});sndLoop('smog','w_smog',smog>.06,{vol:Math.sqrt(smog)*1.2*inn,fade:1.2})}
function fgQuiet(){for(const id in SND.loops)if(/^[ef]e_|^e[nd]_|^(day|night|smog|storm)$/.test(id))sndLoop(id,SND.loops[id].n,false)}
{const _w=win;win=function(){const o=over;_w.apply(this,arguments);if(!o&&over)snd('w_win')};const _l=lose;lose=function(){const o=over;_l.apply(this,arguments);if(!o&&over)snd('w_lose')}}
const _fgRender=render;render=function(T,rdt){_fgRender(T,rdt);if(!SND.ctx||!grid)return;try{if(!started||over){if(!FG.q){FG.q=1;fgQuiet()}return}FG.q=0;if(paused)return;const n=acNow();if(n-FG.t>=.1){FG.t=n;fgFoes();fgMoments();fgWorld()}}catch(e){FG.err=e.message}};
