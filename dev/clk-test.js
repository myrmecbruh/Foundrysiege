const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'src');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1000,height:700}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`);await pg.waitForTimeout(500);await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.click('#go');await pg.waitForTimeout(500);
 await pg.evaluate(()=>{P.x=hq.cx*S;P.z=(hq.cy+5)*S;sel=hq;infoB=hq;lastInfo='';setTool('inspect');renderInfo();wbQ=[];inv.fe=200;paused=true});
 const res=[];
 for(let i=0;i<5;i++){const box=await pg.evaluate(()=>{const bt=[...document.querySelectorAll('#info button')].find(x=>x.dataset.a==='craft'&&x.dataset.k==='rod');const r=bt.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});
  const n0=await pg.evaluate(()=>wbQ.length);await pg.mouse.move(box.x,box.y);await pg.mouse.down();await pg.evaluate(()=>{lastInfo='';renderInfo()});await pg.waitForTimeout(80);await pg.mouse.up();await pg.waitForTimeout(100);res.push((await pg.evaluate(()=>wbQ.length))-n0)}
 // plain clicks with no redraw still count once
 const box=await pg.evaluate(()=>{const bt=[...document.querySelectorAll('#info button')].find(x=>x.dataset.a==='craft'&&x.dataset.k==='gear');const r=bt.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});const n0=await pg.evaluate(()=>wbQ.length);await pg.mouse.click(box.x,box.y);await pg.waitForTimeout(100);
 console.log('queued per click with a redraw mid-click: '+res.join(',')+' | plain click: '+((await pg.evaluate(()=>wbQ.length))-n0));console.log(errs.join('|')||'no errors');await b.close();srv.close()});
