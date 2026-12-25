const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'src');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:400,height:300}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`);await pg.waitForTimeout(500);await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.click('#go');await pg.waitForTimeout(500);
 console.log(await pg.evaluate(()=>{paused=true;const o=[],run=s=>{for(let i=0;i<s*30;i++)step(1/30)},T=()=>[...document.querySelectorAll('.toast')].map(t=>t.textContent).slice(-1)[0];
  // 1 frame kit with no rods: rods queued first, kit finishes
  wbQ=[];inv.rod=0;inv.kit=0;inv.fe=40;hqAction('craft','kit');o.push('kit queue: '+wbQ.join(',')+' | '+T());run(30);o.push('after 30 s kit '+inv.kit+' queue '+wbQ.length);
  // 2 motor from nothing: gears and wire first
  wbQ=[];inv.gear=0;inv.wire=0;inv.motor=0;inv.cu=10;hqAction('craft','motor');o.push('motor queue: '+wbQ.join(','));run(40);o.push('after 40 s motor '+inv.motor+' queue '+wbQ.length);
  // 3 two kits in a row reuse planning (second kit must queue its own rods)
  wbQ=[];inv.rod=0;hqAction('craft','kit');hqAction('craft','kit');o.push('2 kits queue: '+wbQ.join(','));
  // 4 blocked front item steps aside: motor with no copper, then rods
  wbQ=['motor','rod','rod'];wbP=-1;inv.cu=0;inv.wire=0;inv.gear=0;inv.fe=10;inv.rod=0;run(5);o.push('blocked motor: rods made '+inv.rod+', queue now '+wbQ.join(','));
  // 5 craft missing for ghosts still works (pack counts for top level)
  wbQ=[];pack={kit:1};inv.kit=0;queueFor({kit:2,motor:1});o.push('queueFor kit2 motor1 with 1 kit packed: '+wbQ.join(','));
  return o.join('\n')}));console.log(errs.join('|')||'no errors');await b.close();srv.close()});
