// A phone held upright: the game lies on its side, and touches land where the finger is. usage: node dev/turn-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'.'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),cx=await b.newContext({viewport:{width:393,height:660},hasTouch:true,isMobile:true}),pg=await cx.newPage();pg.setDefaultTimeout(120000);
 let bad=0;const ok=(c,l)=>{console.log((c?'ok   ':'FAIL ')+l);if(!c)bad++};pg.on('pageerror',e=>ok(0,e.stack));
 // an iPhone can say its size is 0 at first and send no resize event later: the loading screen lies on its side all the same, and the size is found while loading
 {const p=await cx.newPage();await p.addInitScript(()=>{for(const k of['innerWidth','innerHeight']){const g=Object.getOwnPropertyDescriptor(window,k).get;Object.defineProperty(window,k,{get:()=>window.__sized?g.call(window):0})}});
  await p.goto(`http://localhost:${srv.address().port}/`,{waitUntil:'commit'});await p.waitForSelector('#load .lbar');const bar=()=>p.evaluate(()=>{const b=document.querySelector('#load .lbar').getBoundingClientRect();return[Math.round(b.width),Math.round(b.height)]});
  let q=await bar();ok(q[1]>q[0]*5,'loading screen lies on its side before the size is known '+q);await p.evaluate(()=>{window.__sized=1});await p.waitForFunction(()=>SCR.rot&&SCR.W===innerHeight,null,{timeout:20000}).then(()=>ok(1,'size found while loading, without a resize event'),()=>ok(0,'size found while loading, without a resize event'));await p.close()}
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'commit'});await pg.waitForFunction(()=>!document.getElementById('load'));
 await pg.evaluate(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=()=>0;OPT.res=.2;resize()});
 const cd=await cx.newCDPSession(pg),W=393,at=(x,y)=>({x:W-y,y:x}),touch=(t,p)=>cd.send('Input.dispatchTouchEvent',{type:t,touchPoints:p?[at(...p)]:[]}); // x, y as the player sees them, sideways
 ok(await pg.evaluate(()=>SCR.rot&&VW===660&&VH===393&&gc.width>gc.height),'upright phone: picture is 660 x 393');
 await pg.tap('#go');await pg.evaluate(()=>{waveT=1e9;hud()});ok(await pg.evaluate(()=>started),'Start shift taps');
 await touch('touchStart',[100,250]);await touch('touchMove',[100,210]);let r=await pg.evaluate(()=>{const t=[...touches.values()][0];return t&&[t.kind,t.sx,t.sy,t.x,t.y].map(v=>typeof v==='number'?Math.round(v):v).join()});ok(r==='joy,100,250,100,210','left thumb up = forward ('+r+')');await touch('touchEnd');
 await pg.evaluate(()=>{P.yaw=1;P.pitch=0});await touch('touchStart',[400,200]);await touch('touchMove',[440,200]);r=await pg.evaluate(()=>[P.yaw,P.pitch]);ok(r[0]<.9&&Math.abs(r[1])<.01,'drag right looks right '+r);await touch('touchEnd');
 const mid=s=>pg.evaluate(s=>{const e=document.querySelector(s);let x=e.offsetWidth/2,y=e.offsetHeight/2;for(let p=e;p&&p!==document.body;p=p.offsetParent){x+=p.offsetLeft;y+=p.offsetTop}return[x,y]},s);
 await touch('touchStart',await mid('#act'));ok(await pg.evaluate(()=>acting),'FIRE holds');await touch('touchEnd');ok(await pg.evaluate(()=>!acting),'FIRE lets go');
 // iPhone: the pointerup of a finger gets lost
 const multi=(t,...p)=>cd.send('Input.dispatchTouchEvent',{type:t,touchPoints:p.map(([id,x,y])=>({...at(x,y),id}))}),kinds=()=>pg.evaluate(()=>[...touches.values()].map(t=>t.kind).join());
 await pg.evaluate(()=>{window.lose=true;for(const t of['pointerup','pointercancel','lostpointercapture'])window.addEventListener(t,e=>{if(lose)e.stopImmediatePropagation()},true);
  // these listeners must come before the game's, so the game's window ones are muted through the flag as well
  const d=touches.delete.bind(touches);touches.delete=k=>{const s=new Error().stack;return lose&&!/touchSync/.test(s)?false:d(k)}});
 await multi('touchStart',[1,100,250]);await multi('touchMove',[1,60,250]);await multi('touchEnd');r=await kinds();ok(r==='','joystick lets go although its pointerup is lost ['+r+']');
 await multi('touchStart',[1,100,250]);await multi('touchStart',[1,100,250],[2,400,200]);r=await kinds();ok(r==='joy,look','two fingers ['+r+']');await multi('touchEnd',[1,100,250]);r=await kinds();ok(r==='look','only the lifted finger lets go ['+r+']');await multi('touchEnd');
 await multi('touchStart',[1,...await mid('#act')]);ok(await pg.evaluate(()=>acting),'FIRE holds');await multi('touchEnd');ok(await pg.evaluate(()=>!acting),'FIRE lets go although its pointerup is lost');
 // the parts list opened with one finger while another strafes
 await pg.evaluate(()=>{for(let i=5;i<30;i++)if(place('smelter',(hq.cx|0)+i-16,(hq.cy|0)+8,0,true))break;hud()});const pl=await mid('#needs [data-n=min]');
 await multi('touchStart',[1,250,280]);await multi('touchMove',[1,200,280]);await multi('touchStart',[1,200,280],[2,...pl]);await multi('touchEnd',[2,...pl]);await pg.evaluate(()=>hud());
 r=[await kinds(),await pg.evaluate(()=>needsMin)];ok(r[0]==='joy'&&!r[1],'opening the parts list while strafing keeps the joystick '+r);await multi('touchEnd');r=await kinds();ok(r==='','and it lets go after that ['+r+']');
 await multi('touchStart',[1,100,250]);await pg.evaluate(()=>dispatchEvent(new Event('blur')));r=await kinds();ok(r==='','leaving the page lets go');await multi('touchEnd');await pg.evaluate(()=>{lose=false});
 await pg.evaluate(()=>{mapToggle(1);MP.x0=MP.x});await touch('touchStart',[300,200]);await touch('touchMove',[340,200]);r=await pg.evaluate(()=>(MP.x-MP.x0)*MP.z);ok(Math.abs(r+40)<1,'map drags with the finger '+r);await touch('touchEnd');
 await pg.evaluate(()=>{mapToggle(0);omOpen('opt')});const o=await pg.evaluate(()=>{const e=document.querySelector('#om input[type=range]');e.scrollIntoView();const b=e.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height*.9,e.value]});await pg.touchscreen.tap(o[0],o[1]);r=await pg.evaluate(()=>+document.querySelector('#om input[type=range]').value);ok(r>+o[2],'slider follows a tap near its far end '+o[2]+' -> '+r);
 await pg.evaluate(()=>omClose());await pg.setViewportSize({width:750,height:340});await pg.waitForTimeout(100);ok(await pg.evaluate(()=>!SCR.rot&&VW===750&&VH===340&&getComputedStyle(document.body).transform==='none'),'turned sideways: no longer turned by us');
 console.log(bad?'FAIL':'PASS');await b.close();srv.close()});
