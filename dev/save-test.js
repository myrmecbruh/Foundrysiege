// saving and loading (v1.84): builds a factory, saves, reloads the page, continues, and checks that everything is back and runs on the same.
// usage: node dev/save-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1100,height:650}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+x+']':''))};
 const ready=()=>pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 await pg.addInitScript(()=>{window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.evaluate(()=>{localStorage.setItem('fs-snd','{"mute":true}')});await ready();
 ck('no Continue button without a save',await pg.evaluate(()=>!document.getElementById('cont')));
 // a factory with a bit of everything
 const a=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;tier=3;waveT=9999;for(const k in WB)if(!CWT[k])inv[k]=9999;inv.fe=inv.cu=99999;
  P.x=2;P.z=2;const free=(t,d)=>{for(let r=8;r<40;r++)for(let k=0;k<200;k++){const x=Math.round(hq.cx+(Math.random()-.5)*r*2),y=Math.round(hq.cy+(Math.random()-.5)*r*2);if(!canPlace(t,x,y,d))return place(t,x,y,d,true)}};
  const kinds=['miner','smelter','asm','turret','pole','tesla','gen','scrub','press','fr2'],bs=[];
  for(const n of nodes.slice(0,8)){const f=place('miner',n[0],n[1],0,true);if(f)bs.push(f)}
  for(let i=0;i<30;i++){const f=free(kinds[i%kinds.length],i%4);if(f)bs.push(f)}
  bs.forEach((f,i)=>{if(i%7===6)return;f.ghost=0;f.paid=1;f.hp=f.mhp;f.mods.forEach((m,j)=>{if(i%5===4&&!j)return;m.ghost=0;m.paid=1});frameCalc(f)});
  for(const f of bs)if(!f.ghost&&f.fx.outs.length){const p=f.fx.outs[0];let[x,y]=portLane(f,p);for(let k=0;k<14;k++){if(!place('belt',x/2,y/2,p.face,true))break;x+=DX[p.face];y+=DY[p.face]}}
  free('wall',0);const j=blds.filter(b=>b.t==='belt');toJunc(j[5],false);for(const f of bs)if(!f.ghost){stAdd(f,'io',9);stAdd(f,'am',5)}
  bpAddFrom(bs.find(f=>!f.ghost&&f.mods.length>3));TUT.i=4;TUT.mined=5;pack={fe:13,rod:7};wbQ=['gear','rod'];deliv.rod=12;pollution=9000;
  for(let i=0;i<600;i++)step(1/30);frameHit(bs[0],500);destroy(bs[2]);destroy(blds.find(b=>b.t==='belt'));waveN=2;startWave();for(let i=0;i<400;i++)step(1/30);inv.kit=77;P.x=50;P.z=30;P.yaw=1;
  const t0=performance.now(),ok=saveGame();const ms=performance.now()-t0,s=JSON.parse(localStorage.getItem('fs-save1'));
  return{ok,ms:Math.round(ms),kb:Math.round(JSON.stringify(s).length/1024),s:JSON.stringify([s.world,s.players]),n:blds.length,wr:new Set(wrecks.values()).size,en:enemies.length,q:spawnQ.length,bp:localStorage.getItem('fs-bp')}});
 ck('saved',a.ok,`${a.n} buildings, ${a.wr} wrecks, ${a.en}+${a.q} drones, ${a.kb} KB, ${a.ms} ms`);
 const sim=()=>pg.evaluate(()=>{let q=7;const R=Math.random;Math.random=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<900;i++)step(1/30);Math.random=R;const c={};for(const b of blds)for(const k in b.st||{})c[k]=(c[k]||0)+b.st[k];return JSON.stringify([inv,deliv,c,enemies.length,blds.length,Math.round(time)])});
 const live=await sim();
 await pg.evaluate(()=>{started=false});await pg.reload({waitUntil:'domcontentloaded',timeout:90000});await ready();const ui=await pg.evaluate(()=>document.getElementById('cont')&&document.getElementById('cont').textContent);ck('Continue button',!!ui,ui);if(shot)await pg.screenshot({path:shot+'_start.png'});
 const c=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();const asked=!started;document.getElementById('cont').click();paused=true;const s=svMake();return{asked,s:JSON.stringify([s.world,s.players]),tut:TUT.i,x:P.x,kit:inv.kit,bp:localStorage.getItem('fs-bp'),lanes:blds.filter(b=>BELTY[b.t]).every(b=>[LG.get(b.ly*LW+b.lx),...evLst(b.lx,b.ly)].includes(b)),grid:blds.filter(b=>!evLow(b)).every(b=>grid.get(Math.floor(b.y)*W+Math.floor(b.x)))}});
 ck('starting over asks first',c.asked);ck('everything is back',c.s===a.s,c.s===a.s?'':(()=>{let i=0;while(c.s[i]===a.s[i])i++;return a.s.slice(Math.max(0,i-90),i+60)+'  <>  '+c.s.slice(Math.max(0,i-90),i+60)})());ck('player, tutorial and stock',c.x===50&&c.tut===4&&c.kit===77,[c.x,c.tut,c.kit].join());ck('blueprints untouched',c.bp===a.bp);ck('belts and machines on the grid',c.lanes&&c.grid);
 const back=await sim();// a few shots may differ: which drone a turret had picked isn't saved, nor what a Rover was about to do
 const near=(a,b)=>typeof a==='number'?Math.abs(a-b)<=60:a&&typeof a==='object'?Object.keys({...a,...b}).every(k=>near(a[k]||0,b[k]||0)):a===b,same=near(JSON.parse(live),JSON.parse(back));ck('30 s later both games agree',same,same?'':live+' <> '+back);
 if(shot){await pg.evaluate(()=>{P.x=hq.cx*S;P.z=(hq.cy+16)*S;P.pitch=-.15;render(time,.016);render(time,.016)});await pg.screenshot({path:shot+'_game.png'})}
 const d=await pg.evaluate(()=>{const o=[];saveGame();const good=localStorage.getItem('fs-save1');const s=JSON.parse(good);s.world.terrain.w=5;localStorage.setItem('fs-save1',JSON.stringify(s));begin(svRead());o.push(started&&blds.length===1&&!!localStorage.getItem('fs-save1-bad'));
  localStorage.setItem('fs-save1','{broken');o.push(svRead()===null);const S0=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new DOMException('x','QuotaExceededError')};o.push(saveGame(1)===false);Storage.prototype.setItem=S0;
  localStorage.setItem('fs-save1',good);begin(svRead());lose();o.push(!document.getElementById('cont')&&!saveGame()&&!localStorage.getItem('fs-save1'));/* game over: its save is gone (v3.48) */document.getElementById('go').click();o.push(started&&!over&&blds.length===1);return o});
 ck('an unreadable save starts a new game and is kept',d[0]);ck('broken text is ignored',d[1]);ck('full storage is reported',d[2]);ck('losing deletes the save',d[3]);ck('and starts a new world',d[4]);
 const real=errs.filter(e=>!/GL Driver|load failed|save failed/.test(e));ck('no errors',!real.length,real.slice(0,3).join('\n'));await b.close();srv.close();console.log(fail?'FAIL':'PASS');process.exit(fail?1:0)});
