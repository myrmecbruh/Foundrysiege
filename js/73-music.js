// ---------- music (v1.76) ----------
// Three loops made in REAPER with Surge XT (sources outside the repo: foundry-siege-audio/music): calm while building, tense in the minute before a wave,
// raid while drones are about. Each plays from an <audio> element (streams, so phones need not hold minutes of decoded sound), on the Music group of the mixer.
// A file is the loop plus 2 s that repeat its start: the next pass starts at `len` on the second element and the two crossfade over those 2 s, so no seam or gap.
const MU={T:{calm:{f:'mu_calm_1.mp3',vol:.42,len:109.714},tense:{f:'mu_tense_1.mp3',vol:.55,len:68.571},raid:{f:'mu_raid_1.mp3',vol:.62,len:60}},X:2,on:null,hold:-99,ok:true};
// Firefox starts a fade from full volume unless the start value is set on the timeline first (see v1.59)
function muFade(p,v,tau){const t=SND.ctx.currentTime;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.setTargetAtTime(v,t,tau)}
function muRamp(p,a,b,d){const t=SND.ctx.currentTime;p.cancelScheduledValues(t);p.setValueAtTime(a,t);p.linearRampToValueAtTime(b,t+d)}
function muMake(k){const s=MU.T[k],c=SND.ctx;s.g=c.createGain();s.g.gain.value=0;s.g.connect(SND.bus.mu);s.el=[0,1].map(()=>{const a=new Audio('snd/'+s.f);a.preload='auto';a.crossOrigin='anonymous';
  const g=c.createGain();g.gain.value=0;c.createMediaElementSource(a).connect(g);g.connect(s.g);a.onerror=()=>{s.bad=true};return{a,g}});s.i=0;s.play=false;s.quiet=0}
// which music fits now: raid while drones are out or queued (and 8 s after the last one), tense when the wave is under a minute away
function muWant(){if(enemies.some(e=>!e.dead)||spawnQ.length)MU.hold=time;return time-MU.hold<8?'raid':waveT<60?'tense':'calm'}
function muStart(s){const e=s.el[s.i];e.a.currentTime=0;e.g.gain.cancelScheduledValues(SND.ctx.currentTime);e.g.gain.setValueAtTime(1,SND.ctx.currentTime);const p=e.a.play();if(p&&p.catch)p.catch(()=>{});s.play=true}
function muFrame(){const c=SND.ctx;if(!c||!MU.ok||!SND.bus.mu)return;try{
 if(!MU.T.calm.g)for(const k in MU.T)muMake(k);
 const w=started&&!over?muWant():null;
 if(w!==MU.on){MU.on=w;for(const k in MU.T){const s=MU.T[k],up=k===w;if(up&&!s.play)muStart(s);muFade(s.g.gain,up?s.vol:0,up?(k==='raid'?.4:1.1):(w==='raid'?.5:1.4))}}
 for(const k in MU.T){const s=MU.T[k];if(!s.play)continue;const e=s.el[s.i];
  // next pass: start the other element and crossfade over the repeated 2 s
  if(e.a.currentTime>=s.len&&!e.a.paused){const o=s.el[s.i^1];o.a.currentTime=0;const p=o.a.play();if(p&&p.catch)p.catch(()=>{});muRamp(o.g.gain,0,1,MU.X);muRamp(e.g.gain,1,0,MU.X);s.i^=1}
  // a faded-out track stops after its fade, and starts from the top next time
  if(k!==MU.on){s.quiet+=1;if(s.quiet>400&&s.g.gain.value<.002){for(const q of s.el)q.a.pause();s.play=false;s.quiet=0}}else s.quiet=0}
}catch(err){MU.ok=false;console.warn('music off:',err.message)}}
const _muSndFrame=sndFrame;sndFrame=function(){_muSndFrame();muFrame()};
