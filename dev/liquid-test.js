// liquid metal (v1.96): what drones leave, picking it up, a full pack, merging, reachable places, saves, looks.
// usage: node dev/liquid-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1000,height:560}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;const o={};
  const n0=blds.length,kill=(t,x,y)=>{enemies=[];spawn(t,{cx:x,cy:y,nest:0});const e=enemies[0];e.x=x;e.y=y;hurt(e,1e9,'gun');enemies=[]},run=s=>{for(let i=0;i<s*30;i++){waveT=999;step(1/30)}},far=()=>{P.x=hq.cx*S;P.z=(hq.cy-30)*S;P.y=0};
  P.hp=100;P.dead=0;far();LQ.L=[];pack={};const X=hq.cx+14,Y=hq.cy+6;o.drop=[];const fam=['crawl','fly','brute'].map(t=>{const e={t};enemies.push(e);evModern();enemies.length=0;evBody(e.t,GROW.grow(evO(EN[e.t].g)));EN[e.t].cost=EN[t].cost;return e.t});for(const[t,x]of[[fam[0],X],[fam[1],X+10],[fam[2],X-30]]){kill(t,x,Y);o.drop.push(LQ.L[LQ.L.length-1].n)}o.n=LQ.L.length;o.rise=LQ.L[0].at-time;run(6);o.keep=[LQ.L.length,pack.lm||0];
  const q=LQ.L[0];P.x=q.x*S+1;P.z=q.y*S;run(1);o.got=[LQ.L.length,pack.lm];far();
  pack={fe:1000};LQ.L=[];lqDrop(X,Y,5,time);P.x=LQ.L[0].x*S;P.z=LQ.L[0].y*S;run(1);o.full=[LQ.L.length,LQ.L[0].n,pack.lm||0];pack={fe:950,lm:47};run(1);o.part=[LQ.L.length&&LQ.L[0].n,pack.lm];far();
  pack={};LQ.L=[];for(let i=0;i<20;i++)lqDrop(X+i*.02,Y,1,time);o.merge=[LQ.L.length,LQ.L[0].n];for(let i=0;i<600;i++)lqDrop(hq.cx-60+i%30*4,hq.cy-40+(i/30|0)*4,1,time);o.cap=[LQ.L.length,LQ.L.reduce((a,q)=>a+q.n,0)];
  LQ.L=[];lqDrop(hq.cx,hq.cy,3,time);{const q=LQ.L[0];o.reach=!grid.get(Math.floor(q.y)*W+Math.floor(q.x))}
  {const n=nests[0]||(addNest(),nests[0]);LQ.L=[];hurt(n,1e9,'gun');o.nest=LQ.L.map(q=>q.n)}
  const sv=JSON.stringify(svMake());LQ.L=[];svApply(JSON.parse(sv));o.save=LQ.L.map(q=>q.n);const old=JSON.parse(sv);delete old.world.liquid;svApply(old);o.old=LQ.L.length;
  pack={lm:7};P.x=hq.cx*S;P.z=(hq.cy+4)*S;hqAction('stash');o.store=[inv.lm,pack.lm||0,/7/.test(hqPanel())];
  LQ.L=[];const at=(dx,dy)=>LQ.L.push({x:hq.cx+dx,y:hq.cy+dy,n:3,at:time-9,h:0,f:0}),seen=T=>{const r=[],_a=foeAdd;foeAdd=(...a)=>r.push(a[0]);try{lqDraw(T)}finally{foeAdd=_a}return r};P.x=hq.cx*S;P.z=hq.cy*S;at(9,9);at(13,9);at(50,9);
  const a=seen(time),b=seen(time+1),c=seen(time+LQD.sec);o.drip=[LQD.v.length,a[0]!==b[0]&&a[0]===c[0],a.map(k=>k.startsWith('lqd'))];LQD.ok=false;o.still=seen(time);LQD.ok=true;
  LQ.L=[];for(let i=0;i<60;i++)at(i%10-5,6+(i/10|0));o.calls=new Set(seen(time)).size;LQ.L=[];return o});
 console.log(JSON.stringify(r));const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 ck('drops what it cost',eq(r.drop,[1,3,4])&&r.n===3,r.drop);ck('rises after the body melts',r.rise>1.5&&r.rise<3,r.rise);ck('stays until taken',eq(r.keep,[3,0]),r.keep);ck('picked up by walking near',r.got[0]===2&&r.got[1]===1,r.got);
 ck('full pack leaves it',eq(r.full,[1,5,0]),r.full);ck('half full takes what fits',eq(r.part,[2,50]),r.part);ck('close ones merge',eq(r.merge,[1,20]),r.merge);ck('never more than the limit, nothing lost',r.cap[0]<=300&&r.cap[1]===620,r.cap);ck('never inside a building',r.reach);ck('fabricator',eq(r.nest,[15]),r.nest);
 ck('threads rise near you, in a loop, still heap far away',r.drip[0]>=72&&r.drip[1]&&''+r.drip[2]==='true,true,false',r.drip);ck('still heap until the loop has loaded',r.still.every(k=>k==='lm')&&r.still.length===3,r.still);ck('many heaps share few draw calls',r.calls<=8,r.calls);
 ck('saved and back',eq(r.save,[15])&&r.old===0,[r.save,r.old]);ck('stored in the HQ',r.store[0]>=7&&r.store[1]===0&&r.store[2],r.store);
 if(shot){for(const[n,ti]of[['day',.2],['night',.75]]){await pg.evaluate(ti=>{LQ.L=[];enemies=[];pack={lm:12};tod0=ti-time/GRS.daylen;for(const c of[...document.querySelectorAll('.toast')])c.remove();const x=hq.cx+13,y=hq.cy+4;for(const[a,b,n]of[[0,0,1],[2.4,.4,3],[4.6,-.6,15]])LQ.L.push({x:x+a,y:y+b,n,at:time-9,h:a,f:0});P.x=(x+2.4)*S;P.z=(y+4)*S;P.y=0;P.yaw=0;P.pitch=-.32;paused=true;uiT=0;window.__stop=0;requestAnimationFrame(frame)},ti);await pg.waitForTimeout(5000);await pg.screenshot({path:shot+n+'.png'});await pg.evaluate(()=>window.__stop=1)}}
 ck('no errors',!errs.length,errs.slice(0,3));await b.close();srv.close();process.exit(fail?1:0)});
