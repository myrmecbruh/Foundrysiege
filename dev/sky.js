// node tools/sky.js dir outprefix  – screenshots of the sky: dusk toward sun, night toward giant, day
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'src'),pre=process.argv[3]||'sky';
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await b.newPage({viewport:{width:1100,height:560}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`);await pg.waitForTimeout(500);await pg.click('#go');await pg.waitForTimeout(500);
 const shots=[['dusk',0.002,'sun',.12],['night',0.75,'m1',.22],['day',0.25,'m1',.2],['dusk2',0.49,'sun',.1],['dayplanet',0.25,'m1',.2]];
 for(const [n,tod,look,pitch] of shots){
  await pg.evaluate(([tod,look,pitch])=>{paused=true;tod0=tod-time/GRS.daylen;const S=skyState(time);const v=S[look];P.yaw=Math.atan2(-v[0],-v[2]);P.pitch=look==="m1"?Math.asin(v[1])-.05:pitch;P.y=12;},[tod,look,pitch]);
  await pg.waitForTimeout(1500);await pg.screenshot({path:`${pre}-${n}.png`});}
 console.log(errs.join('\n')||'no errors');await b.close();srv.close();});
