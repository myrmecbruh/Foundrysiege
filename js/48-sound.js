// ---------- sound player (sound batch 1) ----------
// snd(name,{at,vol,rate}) plays one take; sndLoop(id,name,on,{at,vol,rate}) keeps a loop running while on is true. Files: snd/<name>_<take>.mp3.
// Everything fails quietly: no Web Audio, a missing file or a refused start only means silence.
// Optional per sound: ref = metres before it starts to fade (default 4), far = skipped beyond this many metres (default 90), in = heard clearly inside the closed HQ.
// f = use the files of another sound. A call may add o.eq = [[filter type, Hz, gain dB, Q], ..] and, for loops, o.am = {hz, d}: swells hz times a second by d 0..1 (53-sound-fight.js)
// SFX: n takes, bus (z zapper, m machines, e enemies, w world, u menus), pri 0 belts .. 4 danger, vol, pit = random pitch spread, max = same sound at once, loop
const SFX={
 z_shot:{n:4,bus:'z',pri:3,vol:.62,pit:.03,max:5},
 z_hit_drone:{n:4,bus:'z',pri:3,vol:.7,pit:.05,max:4},z_hit_fab:{n:3,bus:'z',pri:3,vol:.8,pit:.04,max:4},z_hit_hard:{n:4,bus:'z',pri:2,vol:.6,pit:.06,max:4},z_hit_soil:{n:3,bus:'z',pri:2,vol:.6,pit:.07,max:4},z_hit_rock:{n:3,bus:'z',pri:2,vol:.6,pit:.07,max:4},z_hit_plant:{n:3,bus:'z',pri:2,vol:.55,pit:.08,max:4},
 z_weld:{n:1,bus:'z',pri:3,vol:.5,loop:1},z_weld_on:{n:1,bus:'z',pri:3,vol:.55,pit:.03,max:2},z_weld_off:{n:1,bus:'z',pri:3,vol:.5,pit:.03,max:2},
 z_mine:{n:1,bus:'z',pri:3,vol:.5,loop:1},
 z_chip_io:{n:3,bus:'z',pri:2,vol:.6,pit:.07,max:3},z_chip_co:{n:3,bus:'z',pri:2,vol:.6,pit:.07,max:3},z_chip_coal:{n:3,bus:'z',pri:2,vol:.6,pit:.07,max:3},
 z_ore:{n:3,bus:'z',pri:3,vol:.6,pit:.03,max:2},
 z_pose_idle:{n:1,bus:'z',pri:2,vol:.3,pit:.03,max:1},z_pose_mine:{n:1,bus:'z',pri:2,vol:.4,pit:.03,max:1},z_pose_weld:{n:1,bus:'z',pri:2,vol:.4,pit:.03,max:1},
 z_pose_shoot:{n:1,bus:'z',pri:2,vol:.45,pit:.03,max:1},z_pose_build:{n:1,bus:'z',pri:2,vol:.38,pit:.03,max:1},z_pose_carry:{n:1,bus:'z',pri:2,vol:.42,pit:.03,max:1},
 z_tap:{n:4,bus:'z',pri:1,vol:.32,pit:.06,max:4},z_cable:{n:3,bus:'z',pri:1,vol:.28,pit:.06,max:1}};
const SND_BUS={z:'Zapper',m:'Machines',e:'Enemies',w:'World',u:'Menus',mu:'Music'},SND_DEF={all:.8,z:1,m:1,e:1,w:1,u:1,mu:.8};
const SND={ctx:null,vol:Object.assign({},SND_DEF),mute:false,bus:{},voices:[],loops:{},buf:{},last:{},log:[],max:matchMedia('(pointer:coarse)').matches?24:44,off:false,pz:false,pct:{},off1:new Set(),solo:new Set()};
// volume of one sound with the player's own setting from the mixer (54-sound-mixer.js): pct 0..200, off1 = muted, solo = only these are heard
function sndV(n){return SND.off1.has(n)||(SND.solo.size&&!SND.solo.has(n))?0:SFX[n].vol*((SND.pct[n]??100)/100)**2}
try{const s=JSON.parse(localStorage.getItem('fs-snd')||'{}');if(s&&s.vol)for(const k in SND_DEF)if(typeof s.vol[k]==='number'&&s.vol[k]>=0&&s.vol[k]<=1)SND.vol[k]=s.vol[k];SND.mute=!!(s&&s.mute)}catch(e){}
function sndSave(){try{localStorage.setItem('fs-snd',JSON.stringify({vol:SND.vol,mute:SND.mute}))}catch(e){}}
const sndTo=(p,v,t)=>{p.cancelScheduledValues(SND.ctx.currentTime);p.setTargetAtTime(v,SND.ctx.currentTime,t||.02)};
// heard loudness is not linear: a slider at half should sound about half as loud
const sndGain=v=>v*v;
function sndMix(){if(!SND.ctx)return;sndTo(SND.bus.all.gain,SND.mute?0:sndGain(SND.vol.all)*1.55);for(const k in SND_BUS)sndTo(SND.bus[k].gain,sndGain(SND.vol[k]));sndTo(SND.bus.mi.gain,sndGain(SND.vol.m))}
// the world outside sounds dull when you stand in the HQ with its doors shut: k 0 open air .. 1 shut
function sndMuffle(k){if(!SND.ctx||Math.abs(k-(SND.muf||0))<.02)return;SND.muf=k;SND.bus.hull.frequency.setTargetAtTime(20000*Math.pow(.026,k),SND.ctx.currentTime,.12);SND.bus.hull2.gain.setTargetAtTime(1-.35*k,SND.ctx.currentTime,.12)}
function sndInit(){if(SND.ctx||SND.off)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC){SND.off=true;return}
 try{const c=SND.ctx=new AC({latencyHint:'interactive'}),g=()=>c.createGain(),B=SND.bus;
  // buses -> game (goes quiet on pause) or straight on for menus -> master -> safety limiter
  B.all=g();B.game=g();const lim=c.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=3;lim.ratio.value=12;lim.attack.value=.002;lim.release.value=.12;
  B.all.connect(lim);lim.connect(c.destination);B.game.connect(B.all);for(const k in SND_BUS){B[k]=g();B[k].connect(k==='u'?B.all:B.game)}
  B.hull=c.createBiquadFilter();B.hull.type='lowpass';B.hull.frequency.value=20000;B.hull.Q.value=.4;B.hull2=g();B.hull.connect(B.hull2);B.hull2.connect(B.game);for(const k of['m','e','w']){B[k].disconnect();B[k].connect(B.hull)}B.mi=g();B.mi.connect(B.game);SND.muf=0;
  B.all.gain.value=0;sndMix();sndLoad()}catch(e){SND.ctx=null;SND.off=true;console.warn('sound off:',e.message)}}
// the press that starts the shift is also the one that switches sound on: that sound loads first and plays as soon as it is there
const sndFirst=n=>SFX[n].late?9:n==='u_start'?0:n[0]==='z'||n[0]==='u'?1:n[0]==='p'||n[0]==='c'?2:3;
// file -> sound. Phones keep them at half the rate, which takes half the memory (all of them: about 75 MB instead of 150)
let sndHalf=null;
function sndDec(d){if(sndHalf===null){sndHalf=false;if(SMALL)try{const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;sndHalf=new O(1,1,24000)}catch(e){}}
 const go=(c,b)=>new Promise((ok,no)=>{const p=c.decodeAudioData(b,ok,no);if(p&&p.catch)p.catch(no)});if(!sndHalf)return go(SND.ctx,d);const k=d.slice(0);return go(sndHalf,d).catch(()=>go(SND.ctx,k))}
// sounds that are needed soon, ahead of the rest (the opening); true once all of them are here or have failed
SND.now={};
function sndNow(names){let ok=true;for(const n of names){if(!SFX[n]||!SND.ctx)continue;if(SND.buf[n]&&SND.buf[n][0]||SND.now[n]===2)continue;ok=false;if(SND.now[n])continue;SND.now[n]=1;const b=SND.buf[n]=SND.buf[n]||[];
 fetch('snd/'+n+'_1.mp3').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(d=>sndDec(d)).then(x=>{b[0]=x;SND.now[n]=2}).catch(()=>{SND.miss=(SND.miss||0)+1;SND.now[n]=2})}return ok}
// the opening is over: its long sounds take about 60 MB
function sndDrop(names){for(const n of names){SND.buf[n]=[];delete SND.now[n]}}
async function sndLoad(){const q=[],t0=performance.now();for(const n in SFX)if(SFX[n].f)SND.buf[n]=SND.buf[SFX[n].f]=[];for(const n of Object.keys(SFX).sort((a,b)=>sndFirst(a)-sndFirst(b))){if(SFX[n].f)continue;SND.buf[n]=SND.buf[n]||[];if(SFX[n].late&&SMALL)continue; // the opening asks for its own (sndNow)
  for(let i=1;i<=SFX[n].n;i++)q.push([n,i])}
 const one=async()=>{while(q.length){const[n,i]=q.shift();if(SND.now[n])continue;try{const r=await fetch('snd/'+n+'_'+i+'.mp3');if(!r.ok)throw Error(r.status);
  const d=await r.arrayBuffer();SND.buf[n][i-1]=await sndDec(d)}catch(e){SND.miss=(SND.miss||0)+1}if(SND.want===n&&performance.now()-t0<1500){SND.want='';snd(n)}}};
 await Promise.all([one(),one(),one(),one()]);SND.ready=true}
// phones over their memory budget (00-memory.js): sounds not heard for a minute and a half go, and come back when they are next asked for
function sndIdle(over){if(!SND.ready)return;const on=new Set(SND.voices.map(v=>SND.buf[v.n])),L=[];for(const n in SFX){const a=SND.buf[n];if(SFX[n].f||!a||!a.some(x=>x)||on.has(a)||n[0]==='u')continue;if(a.u===undefined)a.u=MEM.t;if(MEM.t-a.u>90)L.push([n,a,a.reduce((s,x)=>s+(x?x.length*x.numberOfChannels*4:0),0)])}
 for(const[n,a,z]of L.sort((x,y)=>y[2]-x[2])){if(!over())return;a.length=0;a.gone=1;delete SND.now[n];MEM.snd-=z;MEM.log.snd++}}
function sndAgain(n){const m=SFX[n].f||n,a=SND.buf[m];if(!a||!a.gone)return;a.gone=0;a.u=MEM.t;for(let i=1;i<=SFX[m].n;i++)fetch('snd/'+m+'_'+i+'.mp3').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(sndDec).then(x=>{a[i-1]=x}).catch(()=>{if(!a.some(x=>x))a.gone=1})}
function sndPick(n){const a=SND.buf[n],ok=[];if(a)for(let i=0;i<a.length;i++)if(a[i])ok.push(i);if(!ok.length)return null;let i=ok[Math.random()*ok.length|0];if(ok.length>1)while(i===SND.last[n])i=ok[Math.random()*ok.length|0];SND.last[n]=i;return a[i]}
function sndStop(v,t){if(v.dead)return;v.dead=true;const n=SND.ctx.currentTime;try{v.g.gain.cancelScheduledValues(n);v.g.gain.setTargetAtTime(0,n,(t||.02)/3);v.s.stop(n+(t||.02)*2)}catch(e){}}
function sndDist(at){return at?Math.hypot(at[0]-P.x,at[1]-P.y-1.7,at[2]-P.z):0}
// makes room for a sound: over the limit, the least important (then the oldest) voice stops; nothing lower means the new sound is dropped
function sndRoom(n,d){const S_=SFX[n],L=SND.voices.filter(v=>!v.dead),same=L.filter(v=>v.n===n&&!v.loop);if(S_.max&&same.length>=S_.max)sndStop(same[0]);
 if(L.filter(v=>!v.dead).length<SND.max)return true;let w=null;for(const v of L)if(!v.dead&&!v.loop&&(!w||v.pri<w.pri))w=v;if(!w||w.pri>S_.pri)return false;sndStop(w);return true}
function sndMake(n,o,loop){const c=SND.ctx,S_=SFX[n],b=sndPick(n);if(!b){sndAgain(n);return null}SND.buf[n].u=MEM.t;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=(o.rate||1)*(1+(Math.random()*2-1)*(loop?0:S_.pit||0));
 let e=g,p=null;if(o.at){p=c.createPanner();p.panningModel='equalpower';p.distanceModel='inverse';p.refDistance=S_.ref||4;p.rolloffFactor=1.1;p.maxDistance=S_.far||90;if(p.positionX){p.positionX.value=o.at[0];p.positionY.value=o.at[1];p.positionZ.value=o.at[2]}else p.setPosition(o.at[0],o.at[1],o.at[2]);g.connect(p);e=p}
 if(o.test){const q=c.createGain();q.gain.value=sndGain(SND.vol[S_.bus]);e.connect(q);q.connect(SND.bus.all);e=q}else e.connect(SND.bus[S_.in?'mi':S_.bus]);let hd=s,osc=null,od=null;const ex=[];for(const[ty,hz,db,q]of o.eq||[]){const f=c.createBiquadFilter();f.type=ty;f.frequency.value=Math.max(30,Math.min(16000,hz));if(db)f.gain.value=db;if(q)f.Q.value=q;hd.connect(f);hd=f;ex.push(f)}
 if(o.am){const a=c.createGain();osc=c.createOscillator();od=c.createGain();osc.frequency.value=o.am.hz;a.gain.value=1-o.am.d*.5;od.gain.value=o.am.d*.5;osc.connect(od);od.connect(a.gain);hd.connect(a);hd=a;osc.start();ex.push(a,od)}hd.connect(g);const v={n,s,g,p,osc,od,pri:S_.pri,loop:!!loop,t:c.currentTime,ov:o.vol??1};
 if(loop){s.loop=true;if(b._ls===undefined)sndSeam(b);s.loopStart=b._ls;s.loopEnd=b._le;g.gain.value=0;g.gain.setValueAtTime(0,c.currentTime);g.gain.setTargetAtTime(sndV(n)*(o.vol??1),c.currentTime,o.fade||.025)}else g.gain.value=sndV(n)*(o.vol??1);
 s.onended=()=>{v.dead=true;v.end=true;try{if(osc)osc.stop();for(const x of ex)x.disconnect();g.disconnect();if(p)p.disconnect()}catch(e){}const i=SND.voices.indexOf(v);if(i>=0)SND.voices.splice(i,1)};s.start(0,loop?s.loopStart:0);SND.voices.push(v);return v}
// MP3 adds a little silence at the ends, so a loop file carries LAP extra seconds: its last LAP is the same sound as its first. The jump lands inside that overlap
const SND_LAP=.25;
function sndSeam(b){const d=b.getChannelData(0),r=b.sampleRate,W_=2048;let i0=0;while(i0<d.length&&Math.abs(d[i0])<1e-4)i0++;const a=i0+Math.round(SND_LAP*.4*r);
 // find the same moment near the end: best match of a short window
 let best=-1,bi=d.length-W_-1;const from=Math.max(a+r*.5|0,d.length-Math.round(SND_LAP*1.6*r)-W_),to=d.length-W_;for(let st=8,pass=0;pass<2;pass++){const lo=pass?Math.max(from,bi-16):from,hi=pass?Math.min(to,bi+16):to;if(pass)best=-1;for(let i=lo;i<hi;i+=1){let x=0,y=0,z=0;for(let k=0;k<W_;k+=pass?1:st){const p=d[a+k],q=d[i+k];x+=p*q;y+=p*p;z+=q*q}const c=x/Math.sqrt(y*z+1e-12);if(c>best){best=c;bi=i}}}
 // and blend the last 50 ms into what leads up to the start, so the jump itself is smooth in every channel
 const F=Math.round(.05*r);for(let c=0;c<b.numberOfChannels;c++){const q=b.getChannelData(c);for(let k=0;k<F;k++){const w=(k+1)/F;q[bi-F+k]=q[bi-F+k]*(1-w)+q[a-F+k]*w}}
 b._ls=a/r;b._le=bi/r;b._fit=best}
function snd(n,o){o=o||{};if(!SND.ctx||SND.off||!SFX[n])return null;if(SFX[n].bus!=='u'&&(paused||SND.ctx.state!=='running'))return null;const d=sndDist(o.at);if(d>(SFX[n].far||90))return null;
 try{if(!sndRoom(n,d))return null;const v=sndMake(n,o,false);if(v){SND.log.push(n);if(SND.log.length>200)SND.log.shift()}return v}catch(e){return null}}
function sndLoop(id,n,on,o){o=o||{};let v=SND.loops[id];if(!on||(v&&v.n!==n)){if(v){sndStop(v,Math.max(.06,(o.fade||0)*3));delete SND.loops[id]}if(!on)return null;v=null}
 if(!SND.ctx||SND.off)return null;try{if(!v||v.dead){if(!sndRoom(n,0))return null;v=sndMake(n,o,true);if(!v)return null;SND.loops[id]=v}
  else{if(o.vol!==undefined)v.g.gain.setTargetAtTime(sndV(n)*(v.ov=o.vol),SND.ctx.currentTime,v.q>SND.ctx.currentTime?.03:o.fade||.05);if(o.at&&v.p&&v.p.positionX){const t=SND.ctx.currentTime;v.p.positionX.setTargetAtTime(o.at[0],t,.12);v.p.positionY.setTargetAtTime(o.at[1],t,.12);v.p.positionZ.setTargetAtTime(o.at[2],t,.12)}
   if(o.am&&v.osc){v.osc.frequency.setTargetAtTime(o.am.hz,SND.ctx.currentTime,.15);v.od.gain.setTargetAtTime(o.am.d*.5,SND.ctx.currentTime,.15)}
   if(o.rate)v.s.playbackRate.setTargetAtTime(o.rate,SND.ctx.currentTime,.08)}return v}catch(e){return null}}
function sndFrame(){const c=SND.ctx;if(!c)return;const q=!!(paused||!started||over);if(q!==SND.pz){SND.pz=q;sndTo(SND.bus.game.gain,q?0:1,.04)}
 const L=c.listener,e=[P.x,P.y+1.7,P.z],f=fwd();if(L.positionX){L.positionX.value=e[0];L.positionY.value=e[1];L.positionZ.value=e[2];L.forwardX.value=f[0];L.forwardY.value=f[1];L.forwardZ.value=f[2]}else{L.setPosition(e[0],e[1],e[2]);L.setOrientation(f[0],f[1],f[2],0,1,0)}}
const _sndRender=render;render=function(T,rdt){_sndRender(T,rdt);try{sndFrame()}catch(e){}};
// browsers only allow sound after a click or tap: every press makes sure it runs, a hidden page is silent
function sndWake(){if(!SND.ctx)sndInit();const c=SND.ctx;if(c&&c.state!=='running'&&!document.hidden){const p=c.resume();if(p&&p.catch)p.catch(()=>{})}}
for(const ev of['pointerup','click','keydown'])addEventListener(ev,sndWake,true);
document.addEventListener('visibilitychange',()=>{const c=SND.ctx;if(!c)return;const p=document.hidden?c.suspend():c.resume();if(p&&p.catch)p.catch(()=>{})});
// ---------- volume panel ----------
function sndUI(){const rows=[['all','Master'],...Object.entries(SND_BUS)];$('sndp').innerHTML='<h4>Sound <button data-x="1" aria-label="Close">×</button></h4><label class="ck">Mute all<input type="checkbox" id="snMute"'+(SND.mute?' checked':'')+'></label>'+rows.map(([k,l])=>`<label>${l}<span id="sv_${k}">${Math.round(SND.vol[k]*100)}</span><input type="range" min="0" max="100" value="${Math.round(SND.vol[k]*100)}" data-k="${k}" aria-label="${l} volume"></label>`).join('')+'<div class="row"><button data-r="1">Reset</button></div>';sndIcon()}
function sndIcon(){const b=$('bV'),q=SND.mute||SND.vol.all===0;b.textContent=q?'🔇':'🔊';b.classList.toggle('on',q)}
function sndToggle(){const d=$('sndp'),on=d.style.display!=='block';d.style.display=on?'block':'none';if(on){sndUI();try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}}}
$('bV').onclick=sndToggle;
$('sndp').addEventListener('input',e=>{const k=e.target.dataset.k;if(e.target.id==='snMute')SND.mute=e.target.checked;else if(k){SND.vol[k]=+e.target.value/100;$('sv_'+k).textContent=e.target.value}else return;sndMix();sndSave();sndIcon()});
$('sndp').addEventListener('click',e=>{const d=e.target.dataset;if(d.x)sndToggle();else if(d.r){Object.assign(SND.vol,SND_DEF);SND.mute=false;sndMix();sndSave();sndUI()}});
sndIcon();
