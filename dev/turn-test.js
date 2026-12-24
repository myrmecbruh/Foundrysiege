// A phone held upright: the game lies on its side, and touches land where the finger is. usage: node dev/turn-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'.'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),cx=await b.newContext({viewport:{width:393,height:660},hasTouch:true,isMobile:true}),pg=await cx.newPage();pg.setDefaultTimeout(120000);
 let bad=0;const ok=(c,l)=>{console.log((c?'ok   ':'FAIL ')+l);if(!c)bad++};pg.on('pageerror',e=>ok(0,e.stack));
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'commit'});await pg.waitForFunction(()=>!document.getElementById('load'));
 await pg.evaluate(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=()=>0;OPT.res=.2;resize()});
 const cd=await cx.newCDPSession(pg),W=393,at=(x,y)=>({x:W-y,y:x}),touch=(t,p)=>cd.send('Input.dispatchTouchEvent',{type:t,touchPoints:p?[at(...p)]:[]}); // x, y as the player sees them, sideways
 ok(await pg.evaluate(()=>SCR.rot&&VW===660&&VH===393&&gc.width>gc.height),'upright phone: picture is 660 x 393');
 await pg.tap('#go');await pg.evaluate(()=>{waveT=1e9;hud()});ok(await pg.evaluate(()=>started),'Start shift taps');
 await touch('touchStart',[100,250]);await touch('touchMove',[100,210]);let r=await pg.evaluate(()=>{const t=[...touches.values()][0];return t&&[t.kind,t.sx,t.sy,t.x,t.y].map(v=>typeof v==='number'?Math.round(v):v).join()});ok(r==='joy,100,250,100,210','left thumb up = forward ('+r+')');await touch('touchEnd');
 await pg.evaluate(()=>{P.yaw=1;P.pitch=0});await touch('touchStart',[400,200]);await touch('touchMove',[440,200]);r=await pg.evaluate(()=>[P.yaw,P.pitch]);ok(r[0]<.9&&Math.abs(r[1])<.01,'drag right looks right '+r);await touch('touchEnd');
 const mid=s=>pg.evaluate(s=>{const e=document.querySelector(s);let x=e.offsetWidth/2,y=e.offsetHeight/2;for(let p=e;p&&p!==document.body;p=p.offsetParent){x+=p.offsetLeft;y+=p.offsetTop}return[x,y]},s);
 await touch('touchStart',await mid('#act'));ok(await pg.evaluate(()=>acting),'FIRE holds');await touch('touchEnd');ok(await pg.evaluate(()=>!acting),'FIRE lets go');
 await pg.evaluate(()=>{mapToggle(1);MP.x0=MP.x});await touch('touchStart',[300,200]);await touch('touchMove',[340,200]);r=await pg.evaluate(()=>(MP.x-MP.x0)*MP.z);ok(Math.abs(r+40)<1,'map drags with the finger '+r);await touch('touchEnd');
 await pg.evaluate(()=>{mapToggle(0);omOpen('opt')});const o=await pg.evaluate(()=>{const e=document.querySelector('#om input[type=range]');e.scrollIntoView();const b=e.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height*.9,e.value]});await pg.touchscreen.tap(o[0],o[1]);r=await pg.evaluate(()=>+document.querySelector('#om input[type=range]').value);ok(r>+o[2],'slider follows a tap near its far end '+o[2]+' -> '+r);
 await pg.evaluate(()=>omClose());await pg.setViewportSize({width:750,height:340});await pg.waitForTimeout(100);ok(await pg.evaluate(()=>!SCR.rot&&VW===750&&VH===340&&getComputedStyle(document.body).transform==='none'),'turned sideways: no longer turned by us');
 console.log(bad?'FAIL':'PASS');await b.close();srv.close()});
