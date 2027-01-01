// v1.99: fullscreen map, fog of war, Flip on H. usage: node dev/map-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'.'),out=process.argv[3],T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await b.newPage({viewport:{width:1280,height:700}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 let bad=0;const ok=(c,l)=>{console.log((c?'ok   ':'FAIL ')+l);if(!c)bad++};
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'commit'});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:120000});
 // drive frames by hand: stop the loop, draw only when asked
 await pg.evaluate(()=>{localStorage.setItem('fs-tut','skip');localStorage.removeItem('fs-bp');window.requestAnimationFrame=()=>0;document.exitPointerLock&&document.exitPointerLock()});
 await pg.evaluate(()=>{$('go').click();waveT=1e9;window.draw=()=>{doAim();hud();render(time,.016)}});
 const shot=async n=>{await pg.evaluate(()=>draw());if(out)await pg.screenshot({path:out+n+'.png'})};
 const E=f=>pg.evaluate(f),mapShot=async n=>{await E(()=>{draw();for(let i=0;i<400;i++){mapDraw();if(!MP.left)break}});if(out)await pg.screenshot({path:out+n+'.png'})};
 if(errs.length)console.log(errs.join('\n'));
 ok(await E(()=>!!MP.fog&&!!MP.marks&&!!MP.wisp),'pictures loaded');await E(()=>draw());
 // keys
 await pg.keyboard.press('m');ok(await E(()=>MP.open&&$('map').style.display==='block'&&!flipOn),'M opens the map, does not flip');
 await pg.keyboard.press('m');ok(await E(()=>!MP.open),'M closes it');await pg.keyboard.press('h');ok(await E(()=>flipOn),'H flips');await pg.keyboard.press('h');
 await pg.keyboard.press('m');await pg.keyboard.press('Escape');ok(await E(()=>!MP.open&&OM.open),'Esc closes it for the menu');await E(()=>omClose(0));await pg.click('#mm');ok(await E(()=>MP.open),'the minimap opens it');
 // fog
 ok(await E(()=>mpSeen(Math.floor(P.x/S),Math.floor(P.z/S))&&mpSeen(Math.floor(hq.cx),Math.floor(hq.cy))&&!mpSeen(Math.floor(P.x/S)+60,Math.floor(P.z/S))),'uncovered round you, covered further out');await mapShot('start');
 // the picture itself is covered where the fog is
 const w=await E(()=>{const n0=[...MP.seen.values()].reduce((s,a)=>s+a.reduce((p,v)=>p+v,0),0),x0=P.x,z0=P.z;for(let i=0;i<=44;i++){P.x=x0+i*20;P.z=z0+Math.sin(i/6)*90;draw()}window.X1=P.x/S;window.Z1=P.z/S;const n1=[...MP.seen.values()].reduce((s,a)=>s+a.reduce((p,v)=>p+v,0),0);P.x=x0;P.z=z0;draw();return[n0,n1,mpSeen(Math.floor(X1),Math.floor(Z1)),MP.lit.has(mpCell(X1,Z1))]});
 console.log(JSON.stringify(w));ok(w[1]>w[0]*3&&w[2],'walking uncovers and it stays uncovered');
 await mapShot('walked');ok(await E(()=>MP.lit.has(mpCell(P.x/S,P.z/S))&&!MP.lit.has(mpCell(X1,Z1))),'far places are out of sight');
 await E(()=>{MP.x=(P.x/S+X1)/2;MP.z=2.4});await mapShot('trail');await E(()=>{MP.z=.7});await mapShot('far');
 ok(await E(()=>[...MP.tile.keys()].length>20&&!chunks.has(chK(Math.floor(X1/CS),Math.floor(Z1/CS)))),'dropped chunks are still drawn');
 // drag and wheel
 const m0=await E(()=>[MP.x,MP.z]);await pg.mouse.move(600,350);await pg.mouse.down();await pg.mouse.move(700,350);await pg.mouse.up();ok(await E(()=>MP.x)<m0[0]-100,'drag moves');
 const under=()=>E(()=>MP.x+(300-VW/2)/MP.z);await pg.mouse.move(300,350);const u0=await under();await pg.mouse.wheel(0,-240);await pg.waitForTimeout(100);ok(await E(()=>MP.z)>m0[1]&&Math.abs(await under()-u0)<.01,'wheel zooms where the pointer is');
 // drones and fabricators only where uncovered; then a busy close view
 await E(()=>{MP.z=9;MP.x=hq.cx;MP.y=hq.cy;for(let i=0;i<14;i++)place('belt',(hq.cx|0)-9-i,(hq.cy|0)+10,0,true);place('smelter',(hq.cx|0)-12,(hq.cy|0)+6,0,true);const n=nests[0];if(n)mpShow(n.cx,n.cy,12)});await mapShot('close');
 if(out){await E(()=>{const n=nests[0];spawnQ=[];const base=t=>({t,x:hq.cx+12,y:hq.cy+(t==='fly'?-9:t==='brute'?0:9),hp:9,mhp:9});window._en=enemies;enemies=['crawl','fly','brute'].map(base);mapDraw()});await pg.screenshot({path:out+'drones.png'});await E(()=>{enemies=_en;if(nests[0]){MP.x=nests[0].cx;MP.y=nests[0].cy;MP.z=5}});await mapShot('nest')}
 // saving
 const s=await E(()=>{const a=JSON.stringify(SV_W.seen[0]()),n=MP.seen.size,sv=JSON.parse(JSON.stringify(svMake()));newGame();const c=MP.seen.size;loadGame(sv);const b=JSON.stringify(SV_W.seen[0]());const r=[a===b,n,c,a.length];delete sv.world.seen;loadGame(sv);hud();r.push(MP.seen.size,mpSeen(Math.floor(hq.cx),Math.floor(hq.cy)));return r});
 console.log(JSON.stringify(s));ok(s[0]&&s[1]>5&&s[2]===0,'the fog is saved');ok(s[4]>0&&s[4]<s[1]&&s[5],'an old save starts with the land round its buildings');
 // speed, once the land is drawn
 const ms=await E(()=>{MP.z=.7;for(let i=0;i<300;i++){mapDraw();if(!MP.left)break}const t=performance.now();for(let i=0;i<20;i++)mapDraw();return(performance.now()-t)/20});console.log('ms a frame',ms.toFixed(1));
 await E(()=>mapToggle(0));if(out){await pg.setViewportSize({width:390,height:780});await E(()=>{document.body.classList.add('touch');MP.z=0;draw();mapToggle(1)});await mapShot('phone')}
 console.log(errs.join('\n')||'no errors');console.log(bad||errs.length?'FAIL':'PASS');await b.close();srv.close()});
