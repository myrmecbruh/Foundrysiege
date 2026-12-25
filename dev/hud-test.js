// v1.71: compass, progress bars, blueprint names, G / P keys, locked build branch. usage: node dev/hud-test.js [game dir] [screenshot prefix]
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
 ok(await pg.evaluate(()=>CP.ok),'compass picture loaded');
 // P pauses once per press
 await pg.keyboard.press('p');ok(await pg.evaluate(()=>paused),'P pauses');await shot('pause');await pg.keyboard.press('p');ok(await pg.evaluate(()=>!paused),'P resumes');
 // compass in day and night, level / down / up
 await pg.evaluate(()=>{P.yaw=.6;P.pitch=0});await shot('comp_level');await pg.evaluate(()=>{P.pitch=-.9});await shot('comp_down');await pg.evaluate(()=>{P.pitch=.5;P.yaw=0});await shot('comp_up');
 if(out){await pg.evaluate(()=>{localStorage.removeItem('fs-tut');TUT.seed=null;P.yaw=.1;P.pitch=0;document.querySelectorAll('.toast').forEach(t=>t.remove())});await shot('comp_tut');await pg.evaluate(()=>{localStorage.setItem('fs-tut','skip');TUT.seed=null})}
 // progress: a powered smelter next to the HQ with ore in it
 const r=await pg.evaluate(()=>{inv.kit=9;const at=(t,n)=>{for(let R=6;R<16;R++)for(let a=0;a<40;a++){const x=Math.round(hq.cx+Math.cos(a/40*6.283)*R),y=Math.round(hq.cy+Math.sin(a/40*6.283)*R);const p=place(t,x,y,0,true);if(p){p.ghost=0;p.paid=1;p.hp=p.mhp;for(const m of p.mods){m.ghost=0;m.paid=1;m.wp=1}frameCalc(p);return p}}};
  const sm=window.sm=at('smelter'),as=window.as=at('asm'),pr=(()=>{Object.assign(pack,{kit:9,motor:9,wire:9,fe:200});return at('press')})();sm.st={io:20};as.st={fe:10,wire:30};as.ar=1;frameCalc(as);as.mods.find(m=>m.k==='arm').p=.4;pr.pr='gear';wbQ=['kit','kit'];inv.rod=20;inv.fe=60;
  for(let i=0;i<60;i++)step(1/30);P.x=(sm.cx)*S+1;P.z=sm.cy*S+7;P.y=terrH(P.x,P.z);const e=eye();P.yaw=Math.atan2(e[0]-sm.cx*S,e[2]-sm.cy*S);P.pitch=-.12;sel=sm;setTool('gun');sel=sm;
  const sug=q=>bpSuggest(bpFromFrame(q));const names=[sug(sm),sug(as),sug(pr)];as.ar=0;names.push(sug(as));const b1=bpAddFrom(as);const n2=sug(as);bpRename(b1.id,'My line');const n3=BPS[0].name;bpRename(b1.id,'');
  draw();return{names,n1:b1.name,n2,n3,p:sm.mods.map(m=>m.p),l:pgList(sm).map(q=>q.k+q.m.on),bars:[...document.querySelectorAll('#info .pgb i')].map(i=>i.style.transform),aim:!!aim.b}});
 console.log(JSON.stringify(r));ok(r.names.join()==='Smelter,Circuit assembler,Parts press,Ammo assembler','suggested names');ok(r.n2==='Ammo assembler 2'&&r.n3==='My line'&&r.n1==='Ammo assembler','numbered when taken, cleared name goes back');
 ok(r.bars.length===1&&+r.bars[0].slice(7,-1)>.05,'panel bar filled '+r.bars);await shot('bars');
 // G
 await pg.evaluate(()=>{sel=null;P.x=hq.cx*S;P.z=(hq.cy+6)*S;pack={};inv.kit=5;for(let i=4;i<30;i++)if(place('fr1',(hq.cx|0)+i,(hq.cy|0)+7,0,true))break;draw()});await shot('needs');await pg.keyboard.press('g');ok(await pg.evaluate(()=>pack.kit===1),'G packs the ghost parts');
 await pg.evaluate(()=>{pack={};P.x+=60});await pg.keyboard.press('g');ok(await pg.evaluate(()=>!pack.kit),'G away from the HQ does nothing');
 if(out){await pg.evaluate(()=>{const q=[...hotNests()][0];if(q){const e=eye();P.yaw=Math.atan2(e[0]-q.cx*S,e[2]-q.cy*S);P.pitch=0}});await shot('hot');
  await pg.evaluate(()=>{P.x=as.cx*S+9;P.z=as.cy*S;const e=eye();P.yaw=Math.atan2(e[0]-as.cx*S,e[2]-as.cy*S);P.pitch=0;document.querySelectorAll('.toast').forEach(t=>t.remove())});await shot('over')}
 // branch lock
 await pg.evaluate(()=>{setTool('module');bmOpen();draw()});const hov=async i=>{await pg.hover(`#bm [data-f="${i}"]`);return pg.evaluate(()=>bm.fam)};
 ok(await hov(5)===5,'pointing previews a branch');await pg.click('#bm [data-f="6"]');ok(await hov(4)===6&&await hov(2)===6,'clicked branch stays');await shot('menu');await pg.click('#bm [data-f="1"]');ok(await pg.evaluate(()=>bm.fam)===1&&await hov(3)===1,'clicking another switches');
 await pg.keyboard.press('Backspace');ok(await hov(7)===7,'Backspace unlocks');
 console.log(errs.join('\n')||'no errors');console.log(bad||errs.length?'FAIL':'PASS');await b.close();srv.close()});
