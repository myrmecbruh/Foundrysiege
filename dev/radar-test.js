// the radar (v2.75): where it fits, reach grows and uncovers the map, enemies in sight on map and compass, no power = blind, fabricators found, saving, panel.
// usage: node dev/radar-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1100,height:640}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;const o={};if(!TXM.radar){o.stand=1;for(const i of[0,1])TXR.vao['radar'+i]=TXR.vao['bay'+i];TXM.radar=TXM.bay;Object.defineProperty(TXR.tex,'radar',{get:()=>TXR.tex.drone,enumerable:false})}
  const run=s=>{for(let i=0;i<s*20;i++){waveT=999;enemies=enemies.filter(e=>e.keep);step(1/20)}},up=SLAB.map(v=>[v[0],v[1],1]);
  P.x=(hq.cx-6)*S;P.z=(hq.cy+8)*S;for(let j=-14;j<=14;j++)for(let i=8;i<=24;i++)rock.set(Math.floor(hq.cy+j)*W+Math.floor(hq.cx+i),0);
  let x=Math.floor(hq.cx+10),y=Math.floor(hq.cy),f=null;while(!f)f=place('fr1',x++,y,0,true);f.ghost=0;f.paid=1;f.hp=f.mhp;
  tier=2;o.low=modFit(f,'radar',SLAB,-1);o.fit=modFit(f,'radar',up,-1);
  f.mods.push({k:'power',vx:[[0,0,0]],face:2,ghost:0,paid:1,wp:1,p:0},{k:'radar',vx:up,face:-1,ghost:0,paid:1,wp:1,p:0});frameCalc(f);orderDirty=true;const m=f.mods[1];window.F=f;window.M_=m;
  mpTick();const spot=[f.cx+100,f.cy];o.seen0=mpSeen(...spot);run(2);o.on=[m.on,f.fpw,RD.L.length];const r1=m.r;run(30);o.grow=[r1,m.r];o.mid=mpSeen(...spot);
  // an enemy out of sight of you, inside the radar's reach, and one outside
  const _u=updEnemy;updEnemy=()=>{};const put=(X,Y)=>{spawn('crawl',{cx:X,cy:Y,nest:0});const e=enemies[enemies.length-1];e.x=X;e.y=Y;e.keep=1;return e};window.foePut=put;
  const a=put(...spot);run(.5);o.c0=rdMarks(0);run(95);o.full=m.r;o.seen=mpSeen(...spot);o.edge=[mpSeen(f.cx+146,f.cy),mpSeen(f.cx+156,f.cy)];o.c1=rdMarks(0);const b2=put(f.cx,f.cy-70),c=put(f.cx+170,f.cy);o.c2=rdMarks(0);
  const c2=[];for(let i=0;i<80;i++)c2.push(put(f.cx+Math.cos(i)*90,f.cy+Math.sin(i)*90));o.many=rdMarks(0);o.cap=rdMarks(CP.MAX-1);for(const e of c2)e.keep=0;run(.1);
  // in sight on the map
  mapToggle(1);mapDraw();o.lit=[MP.lit.has(mpCell(a.x,a.y)),MP.lit.has(mpCell(c.x,c.y))];mapToggle(0);o.panel=framePanel(f).match(/Sees[^<]*/)?.[0];
  // fabricators whose place lies in reach
  trBlocks(f.cx,f.cy,300,(X,Y)=>{trAt(X,Y)});run(2);const L=[];trBlocks(f.cx,f.cy,RD.R,(X,Y)=>{const s=trAt(X,Y);if(s.p)L.push([Math.hypot(s.p[0]-f.cx,s.p[1]-f.cy)<m._r,!!s.seen])});o.fabs=L;
  RD.R=420;m.r=300;run(12);const L2=[];trBlocks(f.cx,f.cy,300,(X,Y)=>{const s=trAt(X,Y);if(s.p&&Math.hypot(s.p[0]+.5-f.cx,s.p[1]+.5-f.cy)<=296)L2.push(!!s.seen)});o.wide=[Math.round(m.r),L2.length,L2.filter(Boolean).length];RD.R=150;m.r=150;run(.5);
  // saved
  const sv=JSON.parse(JSON.stringify(svMake()));o.save=JSON.stringify(sv).includes('"r":150');
  // switched off: blind
  f.off=true;run(.6);o.off=[m.on,RD.L.length,rdMarks(0),mpSeen(...spot),vmIdle(f,m)];o.offP=/Blind/.test(framePanel(f));f.off=false;run(.6);o.back=[m.on,m.r];updEnemy=_u;
  const n=RD.L.length;loadGame(sv);const g=blds.find(b=>b.mods&&b.mods.some(q=>q.k==='radar'));o.load=[n,RD.L.length,g.mods.find(q=>q.k==='radar').r];run(1);o.load2=RD.L.length;newGame();o.fresh=RD.L.length;return o});
 console.log(JSON.stringify(r));
 ck('needs the top layer',!!r.low&&!r.fit,[r.low,r.fit]);ck('runs on power',r.on[0]&&r.on[1]>=12&&r.on[2]===1,r.on);ck('reach grows',r.grow[1]>r.grow[0]+25,r.grow);ck('far land covered, then uncovered',!r.seen0&&!r.mid&&r.seen);
 ck('full reach in two minutes, no further',Math.abs(r.full-150)<.01&&r.edge[0]&&!r.edge[1],[r.full,...r.edge]);ck('compass: only enemies in reach',r.c0===0&&r.c1===1&&r.c2===2,[r.c0,r.c1,r.c2]);ck('a crowd stays readable',r.many<=25&&r.many>15&&r.cap===40,[r.many,r.cap]);
 ck('map: in sight inside, not outside',r.lit[0]&&!r.lit[1],r.lit);ck('panel',/300 m · 2 enemies/.test(r.panel||''),r.panel);ck('fabricators in reach are on the map, others not',r.fabs.every(q=>q[0]===q[1])&&r.wide[1]>0&&r.wide[1]===r.wide[2],[r.fabs,r.wide]);
 ck('no power: blind, the map stays uncovered',!r.off[0]&&!r.off[1]&&!r.off[2]&&r.off[3]&&r.offP,r.off);ck('picks up where it was',r.back[0]&&r.back[1]===150,r.back);ck('saved',r.save&&r.load[2]===150&&r.load2===1&&r.fresh===0,[r.save,r.load,r.load2,r.fresh]);
 // pictures: compass, map
 if(shot){await pg.evaluate(()=>{waveT=1e9;let x=Math.floor(hq.cx+10),f=null;for(let j=-9;j<=9;j++)for(let i=6;i<=24;i++)rock.set(Math.floor(hq.cy+j)*W+Math.floor(hq.cx+i),0);while(!f)f=place('fr1',x++,Math.floor(hq.cy),0,true);f.ghost=0;f.paid=1;f.hp=f.mhp;f.mods.push({k:'power',vx:[[0,0,0]],face:2,ghost:0,paid:1,wp:1,p:0},{k:'radar',vx:SLAB.map(v=>[v[0],v[1],1]),face:-1,ghost:0,paid:1,wp:1,p:0,r:150});frameCalc(f);orderDirty=true;for(let i=0;i<20;i++){waveT=999;step(1/20)}
   for(const[a,b]of[[70,-20],[74,-14],[40,-60],[-30,-70]])foePut(f.cx+a,f.cy+b);step(.05);P.x=(f.cx-1.5)*S;P.z=(f.cy+5.5)*S;P.y=0;P.yaw=-.45;P.pitch=.02;rdScan();paused=true;window.draw=()=>{doAim();hud();render(time,.03)};for(let i=0;i<8;i++)draw()});
  await pg.screenshot({path:shot+'compass.png'});await pg.evaluate(()=>{const f=blds.find(b=>b.mods&&b.mods.some(m=>m.k==='radar'));P.x=(f.cx-2.6)*S;P.z=(f.cy+2.6)*S;P.yaw=-PI/4;P.pitch=.1;for(let i=0;i<6;i++)draw()});await pg.screenshot({path:shot+'close.png'});await pg.evaluate(()=>{mapToggle(1);MP.z=1.6;for(let i=0;i<400;i++){mapDraw();if(!MP.left)break}});await pg.screenshot({path:shot+'map.png'})}
 if(errs.length)console.log(errs.join('\n'));console.log(fail||errs.length?'FAILED '+fail:'PASS');await b.close();srv.close();process.exit(fail||errs.length?1:0)});
