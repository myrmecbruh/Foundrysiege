const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'src');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1100,height:680}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join('|')));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:120000});await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.click('#go');await pg.waitForTimeout(600);
 const out=[];const ev=f=>pg.evaluate(f);
 out.push('visible bar: '+await ev(()=>[...document.querySelectorAll('#bar .tb')].filter(b=>b.style.display!=='none').map(b=>b.querySelector('div').textContent).join(', ')));
 out.push('panel before ghosts: '+await ev(()=>getComputedStyle(needsEl).display));
 // a ghost frame far from the HQ with ghost modules
 await ev(()=>{P.x=-50*S;let f=null;for(let a=0;a<200&&!f;a++)f=place('fr1',hq.cx+14+(a%6),hq.cy+10+(a/6|0),0,true);f.ghost=0;f.paid=1;frameCalc(f);f.mods.push({k:'drill',vx:[[0,0,0],[1,0,0],[0,1,0],[1,1,0]],face:-1,ghost:1,paid:0,wp:0,p:0},{k:'power',vx:[[0,0,1]],face:-1,ghost:1,paid:0,wp:0,p:0});frameCalc(f);
  let g=null;for(let a=0;a<200&&!g;a++)g=place('fr2',hq.cx+20+(a%6),hq.cy+10+(a/6|0),0,true);window._f=f;P.x=(f.cx+6)*S;P.z=(f.cy+6)*S;pack={};hud()});
 await pg.waitForTimeout(400);out.push('panel: '+await ev(()=>getComputedStyle(needsEl).display+' | '+needsEl.innerText.replace(/\s+/g,' ')));
 // craft missing (C key) from far away
 await pg.keyboard.press('c');await pg.waitForTimeout(200);out.push('after C: queue '+await ev(()=>wbQ.join(',')));
 await ev(()=>{for(let i=0;i<30*90;i++)step(1/30);hud()});out.push('after 90 s: queue '+await ev(()=>wbQ.length+' HQ kit '+inv.kit+' motor '+inv.motor+' gear '+inv.gear+' wire '+inv.wire));
 // walk to the HQ: auto-pack
 await ev(()=>{P.x=hq.cx*S;P.z=(hq.cy+5)*S;hud()});out.push('arrive HQ: pack '+await ev(()=>JSON.stringify(pack))+' toast '+await ev(()=>[...document.querySelectorAll('.toast')].map(t=>t.textContent).slice(-1)[0]));
 await ev(()=>{P.x=(_f.cx+6)*S;P.z=(_f.cy+6)*S;hud()});out.push('back at ghosts: '+await ev(()=>needsEl.innerText.replace(/\s+/g,' ')));
 // hotkeys and wheel
 const keys=[];for(const k of '1234567'){await pg.keyboard.press(k);keys.push(await ev(()=>tool))}out.push('keys 1-7: '+keys.join(','));
 await pg.keyboard.press('8');out.push('key 8 tool '+await ev(()=>tool));
 const wh=[];await ev(()=>setTool('gun'));for(let i=0;i<10;i++){await pg.mouse.move(550,340);await pg.mouse.wheel(0,100);await pg.waitForTimeout(60);wh.push(await ev(()=>tool))}out.push('wheel: '+wh.join(','));
 await ev(()=>{needsEl.querySelector('button[data-n=min]').click()});out.push('minimised: '+await ev(()=>needsEl.innerText.replace(/\s+/g,' ')+' saved '+localStorage.getItem('fs-needs')));
 await ev(()=>{needsEl.querySelector('button[data-n=min]').click()});
 await pg.screenshot({path:'/tmp/claude-0/s/237687466956/scratchpad/needs.png'});
 console.log(out.join('\n'));console.log(errs.join('\n')||'no errors');await b.close();srv.close()});
