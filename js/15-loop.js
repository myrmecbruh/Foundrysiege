const VER=((document.getElementById('ov')||document.body).textContent.match(/v\d+\.\d+/)||[''])[0]; // version shown next to the FPS counter, read from the start card
// ---------- loop ----------
let last=performance.now(),uiT=0;
// seconds a slow picture took beyond the longest step of the game (.05 s): the opening adds them, or it falls behind its sounds, and the Hammer's ends before it is down (v3.37)
let dtLag=0;
let fpsN=0,fpsT=0;function frame(now){fpsN++;fpsT+=now-last;if(fpsT>=500){const f=Math.round(fpsN*1000/fpsT),e=$('fps');e.textContent=f+' fps · '+VER+(AQ.n?' · auto −'+AQ.n:'');e.style.color=f<30?'#ff6b5a':f<50?'#ffc24a':'#9be08a';fpsN=0;fpsT=0;autoStep(f)}dtLag=Math.max(0,Math.min(.5,(now-last)/1000)-.05);const dt=Math.min(.05,(now-last)/1000);last=now;
 if(netFrame(dt)){}else if(started&&!over&&!paused){movePlayer(dt);for(let s=0;s<speed;s++)step(dt)}
 if(grid)doAim();
 if(acting&&started&&!over&&P.dead<=0){if(tool==='gun'){fireCd-=dt;if(fireCd<=0){fireCd=BAL.zapCd;fire()}}else if(G&&(DEF[tool]||tool==='del'))doPaint(false)}
 flashT-=dt;for(const q of pops)q.t-=dt;pops=pops.filter(q=>q.t>0);try{render(time+(paused?0:0),dt)}catch(err){console.error(err)}uiT-=dt;if(uiT<=0&&grid){uiT=.2;hud()}requestAnimationFrame(frame)}
function begin(sv){newGame();const back=sv&&sv.world?loadGame(sv):null;$('ov').style.display='none';started=true;paused=false;$('bP').textContent='II';setTool(tool);if(back)toast('Welcome back');else if(back===false)toast('The saved game could not be read, so this is a new one',1);else{const say=()=>toast((isTouch()?'':'Click to grab the mouse. ')+'Walk into the Anvil, your HQ, and '+(isTouch()?'tap':'click')+' its workbench to hand-craft parts, place a machine as a ghost, then weld it with the Zapper. First raid in ~10 min.');if(hamOpens())hamIntro(say);else say()}}
if(!initGL()){$('ov').innerHTML='<div class="card"><h1>WebGL 2 needed</h1><p>This browser could not start 3D graphics. Try a recent Chrome, Safari or Firefox.</p></div>'}
else{$('go').onclick=()=>begin();saveUI();ntStart();if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');drawRot();newGame();requestAnimationFrame(frame)}
