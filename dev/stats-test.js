// The numbers of a world and its milestones (js/99-stats.js), the page in the pause menu, saving.
// usage: node dev/stats-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1200,height:675}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>window.__hold?0:r(c)});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:180000});
 const r=await pg.evaluate(()=>{window.__hold=1;document.getElementById('go').click();const o={},said=[],_t=toast;toast=function(m){said.push(String(m));return _t.apply(this,arguments)};hud();mpTick();for(let i=0;i<40;i++)step(1/30);o.start=JSON.stringify(ST().ms);
  // walking, killing, a fabricator, losing a machine
  P.x+=620;chTick();step(1/30);mpTick();o.far=Math.round(ST().far);kills=99;if(!nests.length)addNest();hurt(nests[0],1e9,'gun');o.fab=ST().fab;o.lm=ST().lm;
  const q=enemies.length;spawn(Object.keys(EN)[0],nests[0]||{x:hq.cx+80,y:hq.cy,cx:hq.cx+80,cy:hq.cy});hurt(enemies[q],1e9,'gun');enemies=[];
  const f=mk('fr1',Math.floor(hq.cx)+9,Math.floor(hq.cy)+9,0);f.ghost=false;f.mods=[];blds.push(f);destroy(f);o.lost=ST().lost;const g=mk('fr1',Math.floor(hq.cx)+9,Math.floor(hq.cy)+9,0);g.mods=[];blds.push(g);destroy(g,true);o.taken=ST().lost;
  // a raid survived
  spawnQ=[];enemies=[];TH.raid=57;for(let i=0;i<40;i++)step(1/30);o.best=ST().best;o.ms={...ST().ms};o.said=said.filter(m=>/^Milestone/.test(m));for(let i=0;i<90;i++)step(1/30);o.again=said.filter(m=>/^Milestone/.test(m)).length;
  o.endless=[stStep(ST_TR[0],8),stStep(ST_TR[0],9),stStep(ST_TR[0],10)];
  const s=JSON.parse(JSON.stringify(svMake()));END.st=stNew();svApply(s);o.saved=[ST().best,ST().fab,ST().ms.threat];
  const old=JSON.parse(JSON.stringify(s));delete old.world.ending.st;old.world.kills=1200;said.length=0;svApply(old);for(let i=0;i<40;i++)step(1/30);o.old=[ST().ms.kills,said.filter(m=>/^Milestone/.test(m)).length];
  svApply(s);omOpen();o.menu=[...document.querySelectorAll('#om button')].map(b=>b.textContent);document.querySelector('#om [data-m=stats]').click();o.page=[document.querySelectorAll('#om .stt').length,document.querySelectorAll('#om tr').length];o.nan=/NaN|undefined/.test(document.getElementById('om').textContent);return o});
 if(shot)await pg.screenshot({path:shot+'stats.png'});await pg.setViewportSize({width:844,height:390});const fit=await pg.evaluate(()=>{dispatchEvent(new Event('resize'));const c=document.querySelector('#om .oc').getBoundingClientRect(),b=document.querySelector('#om .of').getBoundingClientRect();return[c.top>=0&&c.bottom<=innerHeight,b.bottom<=innerHeight]});if(shot)await pg.screenshot({path:shot+'stats_phone.png'});
 const e=await pg.evaluate(()=>{const o={};omKey({key:'Escape',preventDefault(){},repeat:false});OM.t=0;if(OM.view==='stats')omKey({key:'Escape',preventDefault(){},repeat:false});o.back=[OM.open,OM.view];omClose(0);newGame();o.fresh=[ST().best,ST().fab,Object.keys(ST().ms).length];return o});console.log(JSON.stringify([r,fit,e]));
 ck('counts distance, fabricators, liquid metal, losses',r.far>=600&&r.fab===1&&r.lm>=15&&r.lost===1&&r.taken===1,[r.far,r.fab,r.lm,r.lost,r.taken]);ck('a raid survived counts, milestones said once',r.best===57&&r.ms.threat===3&&r.ms.far===1&&r.ms.kills===1&&r.again===r.said.length,r.said);
 ck('goes on after the last step',r.endless.join()==='5000,10000,20000');ck('saved',r.saved.join()==='57,1,3',r.saved);ck('an older save takes its steps quietly',r.old[0]===3&&r.old[1]===0,r.old);
 ck('page in the menu',r.menu.includes('Statistics')&&r.page[0]===4&&r.page[1]>6&&!r.nan,r.page);ck('fits a phone',fit.every(Boolean));ck('Esc goes back to the menu',e.back[0]&&e.back[1]==='menu',e.back);ck('fresh in a new game',e.fresh.join()==='0,0,0',e.fresh);
 ck('no errors',!errs.length,errs.slice(0,4));await b.close();srv.close();process.exit(fail?1:0)});
