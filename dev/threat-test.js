// Threat (v1.93): starts at 6, one point is one Stalker, small on the plateau, grows below and further out, filters lower it, turrets are free, best is kept, thousands do not choke the game.
// usage: node dev/threat-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1000,height:560}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;const o={};
  frameUpd=()=>{}; // the machines here are stand-ins: they count, but do not run
  const M=(k,x)=>({k,vx:[],face:-1,p:0,...x}),q=PL.ramps[0],put=(d,mods)=>{const[x,y]=plXY(q,d,-6),f=mk('fr1',Math.floor(x),Math.floor(y),0);f.mods=mods;blds.push(f);return f};
  const n0=blds.length,clear=()=>{blds.length=n0},pts=()=>spawnQ.reduce((a,s)=>a+EN[s.t].cost,0);time=100;nests.length||addNest();
  o.start=thCalc();o.first=[];for(const w of[0,8]){waveN=w;spawnQ=[];startWave();o.first.push(pts(),spawnQ.length)}spawnQ=[];TH.raid=0;
  for(let i=0;i<60;i++)put(2,[M('furnace')]);o.home=thCalc();clear();
  put(2,[M('gun')]);put(80,[M('arc')]);put(80,[]);put(80,[M('drill',{ghost:1})]);o.free=thCalc();clear();
  const far=PL.E+PL.L;for(let i=0;i<20;i++)put(far+6,[M('furnace')]);o.near=thCalc();clear();for(let i=0;i<20;i++)put(far+200,[M('furnace')]);o.far=thCalc();put(far+6,[M('filter')]);o.idle=thCalc();blds[blds.length-1].mods[0].on=1;o.filter=thCalc();clear();
  // ---- survived: only when the last drone is gone; the smaller raid later does not lower it
  TH.best=0;waveN=0;spawnQ=[];enemies=[];waveT=999;for(let i=0;i<20;i++)put(far+6,[M('furnace')]);startWave();const T=TH.raid;step(1/30);o.early=TH.best;spawnQ=[];enemies=[];thCheck();o.best=[T,TH.best,+localStorage.getItem('fs-best')];clear();startWave();spawnQ=[];enemies=[];thCheck();o.keep=TH.best===T;
  // ---- taunt: each call brings one whole raid, the timer starts over, nothing while paused
  {spawnQ=[];enemies=[];TH.raid=0;waveN=0;waveT=500;plan=null;paused=true;$('bT').click();const p=waveN;paused=false;$('bT').click();const a=[waveN,pts()];dispatchEvent(new KeyboardEvent('keydown',{key:'n'}));o.taunt=[p,...a,waveN,pts(),waveT,document.activeElement===$('bT')];keys.n=0;paused=true;spawnQ=[];TH.raid=0}
  // ---- thousands
  for(let i=0;i<400;i++)put(far+200,[M('furnace')]);waveN=12;P.dead=1;startWave();o.big=[thCalc(),pts(),spawnQ.length];const t0=performance.now();let most=0,max=0;for(let i=0;i<30*40;i++){P.dead=1;hq.hp=hq.mhp;waveT=999;const a=performance.now();step(1/30);max=Math.max(max,performance.now()-a);most=Math.max(most,enemies.length)}o.run=[most,+((performance.now()-t0)/1200).toFixed(2),+max.toFixed(1)];hud();o.txt=$('thr').innerText;
  // ---- save and load keep the raid being fought; saves from before have none
  clear();spawnQ=[];enemies=[];P.dead=0;TH.raid=77;const sv=JSON.stringify(svMake());TH.raid=0;svApply(JSON.parse(sv));o.sv=[TH.raid];const old=JSON.parse(sv);delete old.world.raidThreat;old.world.raidT=50;old.world.raidNest=null;svApply(old);o.sv.push(TH.raid,thCalc());return o});
 console.log(JSON.stringify(r));
 ck('starts at 6',r.start===6,r.start);const near=(v,T,n)=>v>T*.6&&v<=T+n+1e-6;ck('a raid spends its Threat, no growth from raids alone',near(r.first[0],6,4)&&near(r.first[2],6,4),r.first);ck('a big factory on the plateau stays small',r.home===12,r.home);ck('turrets, empty frames and blueprints are free',r.free===6,r.free);
 ck('below counts, further out counts more',r.near>25&&r.far>r.near*1.8,[r.near,r.far]);ck('only a running filter lowers it',r.idle>=r.far&&r.filter<r.idle,[r.idle,r.filter]);ck('best only once the raid is beaten',r.early===0&&r.best[0]===r.best[1]&&r.best[1]===r.best[2]&&r.keep,[r.early,...r.best]);
 ck('thousands',r.big[0]>1000&&near(r.big[1],r.big[0],4)&&r.run[0]<=150,[...r.big,...r.run]);
 ck('taunt',r.taunt[0]===0&&r.taunt[1]===1&&near(r.taunt[2],6,4)&&r.taunt[3]===2&&near(r.taunt[4],12,4)&&r.taunt[5]===354&&!r.taunt[6],r.taunt);
 ck('saves',r.sv[0]===77&&r.sv[1]===0&&r.sv[2]===6,r.sv);
 if(shot){await pg.evaluate(()=>{window.__stop=0});await pg.evaluate(()=>document.body.classList.add('touch'));for(const[n,w,h]of[['desk',1280,720],['phone',390,780],['wide',844,390]]){await pg.setViewportSize({width:w,height:h});await pg.evaluate(()=>{thCalc();hud()});await pg.screenshot({path:shot+n+'.png'})}}
 ck('no errors',!errs.length,errs.slice(0,3));await b.close();srv.close();process.exit(fail?1:0)});
