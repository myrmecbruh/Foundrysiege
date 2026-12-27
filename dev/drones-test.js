// the player's collector drones (v2.26): bay rules, a whole trip, a full load, several heaps and drones, enemies near, roofs, no power, a lost bay, saves, panel.
// usage: node dev/drones-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1100,height:640}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;const o={};
  // a bay on an empty tile (dx, dy) from the HQ, welded and powered
  window.mkBay=(dx,dy)=>{let x=Math.floor(hq.cx+dx),y=Math.floor(hq.cy+dy);let f=null;while(!f)f=place('fr1',x++,y,0,true);f.ghost=0;f.paid=1;f.hp=f.mhp;
   f.mods.push({k:'power',vx:[[0,0,0]],face:2,ghost:0,paid:1,wp:1,p:0},{k:'bay',vx:SLAB.map(v=>[v[0],v[1],1]),face:-1,ghost:0,paid:1,wp:1,p:0});frameCalc(f);orderDirty=true;return f};
  const run=(s,f)=>{let i=0;for(;i<s*30;i++){waveT=999;enemies=enemies.filter(e=>e.keep);step(1/30);if(f&&f())break}return i/30},bay=f=>f.mods.find(m=>m.k==='bay');
  P.x=(hq.cx-30)*S;P.z=hq.cy*S;LQ.L=[];enemies=[];for(let j=-14;j<=14;j++)for(let i=8;i<=24;i++)rock.set(Math.floor(hq.cy+j)*W+Math.floor(hq.cx+i),0);
  tier=1;const t0=mkBay(10,0);const e0=mk('fr1',t0.x,t0.y+3,0);frameInit(e0);e0.ghost=0;LB.all=false;o.tier=modFit(e0,'bay',SLAB.map(v=>[v[0],v[1],1]),-1);LB.all=true;tier=2;o.low=modFit(e0,'bay',SLAB,-1);o.fit=modFit(e0,'bay',SLAB.map(v=>[v[0],v[1],1]),-1);
  const f=t0,m=bay(f);run(1);o.dock=[m.dr.s,m.on,f.fpw];o.charge=run(60,()=>m.dr.e>=1);run(.1);o.idle=vmIdle(f,m);
  const hx=hq.cx+16,hy=hq.cy+8;lqDrop(hx,hy,5,time);inv.lm=0;const seen=[];let ymin=1e9,clip=0;o.trip=run(90,()=>{const d=m.dr;if(seen[seen.length-1]!==d.s)seen.push(d.s);if(d.s==='go'||d.s==='give'){const t=grid.get(Math.floor(d.z/S)*W+Math.floor(d.x/S));if(t&&t!==f&&d.y<gY(d.x,d.z)+(BH[t.t]||0)-.1)clip++}return seen.length>1&&d.s==='dock'});o.seen=seen;o.clip=clip;o.got=[inv.lm,LQ.L.length,m.dr.n];
  // more than one load
  run(40,()=>m.dr.e>=1);lqDrop(hx,hy,15,time);lqDrop(hx+4,hy-3,2,time);o.big=run(200,()=>inv.lm>=22&&m.dr.s==='dock');o.big2=[inv.lm,LQ.L.length];
  // two drones never fly to the same heap; both work
  const f2=mkBay(10,6),m2=bay(f2);run(60,()=>m.dr.e>=1&&m2.dr&&m2.dr.e>=1);inv.lm=0;lqDrop(hx,hy,8,time);lqDrop(hx+5,hy-9,8,time);let same=0,both=0;run(120,()=>{if(m.dr._q&&m.dr._q===m2.dr._q)same++;if(m.dr.s!=='dock'&&m2.dr.s!=='dock')both++;return inv.lm>=16});o.two=[inv.lm,same,both>0];
  run(60,()=>m.dr.s==='dock'&&m2.dr.s==='dock'&&m.dr.e>=1&&m2.dr.e>=1);
  // enemies near: it waits, and turns round
  spawn('crawl',{cx:hx,cy:hy,nest:0});const e=enemies[enemies.length-1];e.keep=1;const _u=updEnemy;updEnemy=()=>{};e.x=hx+2;e.y=hy;lqDrop(hx,hy,3,time);run(5);o.foe=[m.dr.s,m2.dr.s,vmIdle(f,m)];e.keep=0;run(1.2);o.foe2=[m.dr.s,m2.dr.s].includes('go');spawn('crawl',{cx:hx,cy:hy,nest:0});const g=enemies[enemies.length-1];g.keep=1;g.x=hx+2;g.y=hy;run(1);o.turn=[m.dr.s,m2.dr.s];g.keep=0;updEnemy=_u;run(90,()=>!LQ.L.length&&m.dr.s==='dock'&&m2.dr.s==='dock');o.after=LQ.L.length;
  // out of reach
  lqDrop(f.cx+DR.R/S+6,f.cy,4,time);const q0=LQ.L[LQ.L.length-1];q0.x=f.cx+DR.R/S+6;run(3);o.far=[m.dr.s];LQ.L=[];
  // the player is quicker
  run(40,()=>m.dr.e>=1);lqDrop(hx,hy,4,time);run(1);P.x=LQ.L[0].x*S;P.z=LQ.L[0].y*S;pack={};run(2);o.quick=[pack.lm,m.dr.lm+m2.dr.lm];P.x=(hq.cx-30)*S;run(60,()=>m.dr.s==='dock'&&m2.dr.s==='dock');
  // no power: no charge, no start; then saved in the air, and the bay is lost with a load aboard
  run(60,()=>m.dr.e>=1);m.dr.e=.5;f.mods[0].ko=1;frameCalc(f);pnetT=0;run(3);o.nopow=+m.dr.e.toFixed(3);f.mods[0].ko=0;frameCalc(f);pnetT=0;run(40,()=>m.dr.e>=1);
  inv.lm=0;lqDrop(hx,hy,16,time);run(60,()=>m.dr.s==='give'&&m.dr.lm===8);const sv=JSON.stringify(svMake());o.panel=framePanel(f).includes('bringing it to the HQ');
  modGrind(f,m);run(.2);o.lost=[LQ.L.reduce((a,q)=>a+q.n,0)+m2.dr.lm+inv.lm,DR.L.length];
  svApply(JSON.parse(sv));run(.1);const a=DR.L.map(x=>x.m.dr.s+x.m.dr.lm).sort();run(120,()=>inv.lm>=16&&DR.L.every(x=>x.m.dr.s==='dock'));o.save=[DR.L.length,a,inv.lm,LQ.L.length];const c=svB(DR.L[0].b);o.sz=JSON.stringify(c).length;
  // over a landmark
  o.top=[];if(RG.on){out:for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++)for(const k of rgMarks(i,j)||[])if(k.wall&&!k.pit&&!rgHome(i,j)){const h=drTop(k.parts[0][1],k.parts[0][2])-gY(k.parts[0][1],k.parts[0][2]);if(h>3)o.top.push(+h.toFixed(1));if(o.top.length>4)break out}}
  o.ms=(()=>{const t=performance.now();for(let i=0;i<300;i++)drStep(1/60);return(performance.now()-t)/300})();return o});
 console.log(JSON.stringify(r));const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 ck('from the Lab, top layer only',/Bigger crew/.test(r.tier)&&/top/.test(r.low)&&r.fit===null,[r.tier,r.low,r.fit]);ck('charges at the bay',r.dock[0]==='dock'&&r.dock[1]&&r.dock[2]===6&&r.charge>5&&r.charge<20,[r.dock,r.charge]);ck('says why it waits',/no liquid metal/.test(r.idle),r.idle);
 ck('a whole trip',eq(r.seen,['dock','go','load','give','back','dock'])&&eq(r.got,[5,0,5]),[r.seen,r.got,r.trip]);ck('flies over machines and the HQ',r.clip===0,r.clip);ck('several loads',eq(r.big2,[22,0]),[r.big,r.big2]);ck('two drones share the work',r.two[0]===16&&r.two[1]===0&&r.two[2],r.two);
 ck('stays away from enemies',r.foe[0]==='dock'&&r.foe[1]==='dock'&&/too close/.test(r.foe[2])&&r.foe2&&!r.turn.includes('go')&&r.after===0,[r.foe,r.foe2,r.turn,r.after]);ck('out of reach stays',r.far[0]==='dock',r.far);ck('the player is quicker',eq(r.quick,[4,0]),r.quick);
 ck('no power, no charge',r.nopow===.5,r.nopow);ck('panel',r.panel);ck('a lost bay drops the load',r.lost[0]===16&&r.lost[1]===1,r.lost);ck('saved in the air and back',r.save[0]===2&&r.save[2]===16&&r.save[3]===0,[r.save,r.sz]);ck('sees landmarks',r.top.length>0,r.top);ck('fast',r.ms<1,r.ms);
 if(shot){const snap=async(n,fn)=>{await pg.evaluate(fn);await pg.evaluate(()=>{for(const c of[...document.querySelectorAll('.toast')])c.remove();uiT=0;window.__stop=0;requestAnimationFrame(frame)});await pg.waitForTimeout(3500);await pg.addStyleTag({content:'#bar,#hint,.toast,#tut,#goal{visibility:hidden}'});await pg.screenshot({path:shot+n+'.png'});await pg.evaluate(()=>window.__stop=1)};
  await snap('dock',()=>{enemies=[];LQ.L=[];tod0=.3-time/GRS.daylen;const f=DR.L[0].b;P.x=f.cx*S+2.2;P.z=f.cy*S+2.6;P.y=1.7;P.yaw=.7;P.pitch=-.5;for(let i=0;i<60;i++)step(1/30);paused=true});
  await snap('load',()=>{const{b:f,m}=DR.L[0];m.dr.e=1;lqDrop(f.cx+4,f.cy+4,8,time-9);const q=LQ.L[0];P.x=q.x*S+30;for(let i=0;i<1200&&m.dr.s!=='load';i++)step(1/30);for(let i=0;i<14;i++)step(1/30);paused=true;m.dr._pr=1;m.dr._fl=m.dr.lm/8;P.x=q.x*S+2.4;P.z=q.y*S+1.6;P.y=0;P.yaw=.98;P.pitch=-.28});
  await snap('air',()=>{const{b:f,m}=DR.L[0];P.x+=30;for(let i=0;i<1200&&m.dr.s!=='give';i++)step(1/30);for(let i=0;i<50;i++)step(1/30);const d=m.dr;paused=true;d._lx=d.vx*.028;d._lz=d.vz*.028;d._ti=.4;d._pr=1;d._fl=1;P.x=d.x+Math.sin(.5)*3;P.z=d.z+Math.cos(.5)*3;P.y=d.y-gY(P.x,P.z)-1.2;P.yaw=.5;P.pitch=-.05;window.__v=[d.vx,d.vz,d.h]})}
 ck('no errors',!errs.length,errs.slice(0,3));await b.close();srv.close();process.exit(fail?1:0)});
