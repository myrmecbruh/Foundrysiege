// node tools/bugs.js dir outprefix – close-up screenshots of the three bug types
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'src'),pre=process.argv[3]||'bugs';
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await b.newPage({viewport:{width:1100,height:620}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`);await pg.waitForTimeout(500);await pg.click('#go');await pg.waitForTimeout(500);
 for(const [n,yaw,pitch,dist,hy] of [['side',0,-.22,8,0],['front',1.2,-.25,8,0],['fly',0.6,.42,7,0],['top',0.5,-.9,5,3]]){
  await pg.evaluate(([yaw,pitch,dist,hy])=>{paused=true;P.x=hq.cx*S+46;P.z=hq.cy*S+10;for(const r of [0]){}tod0=.3-time/GRS.daylen;enemies.length=0;
   const bx=P.x/S,bz=P.z/S-dist/S;
   const mk=(t,dx,ph,ac)=>{spawn(t,{cx:bx+dx,cy:bz});const e=enemies[enemies.length-1];e.x=bx+dx;e.y=bz;e.hd=yaw;e.ph=ph;e.ac=ac;};
   mk('crawl',-1.6,1.2,.3);mk('brute',0,2.3,.5);mk('fly',1.6,.7,0);
   const f=enemies[2];P.y=hy;P.pitch=pitch;P.yaw=0;},[yaw,pitch,dist,hy]);
  await pg.waitForTimeout(1500);await pg.screenshot({path:`${pre}-${n}.png`});}
 await pg.evaluate(()=>{const n=nests[0];enemies.length=0;P.x=n.cx*S+16;P.z=n.cy*S+10;P.y=0;P.yaw=Math.atan2(P.x-n.cx*S,P.z-n.cy*S);P.pitch=.08});
 await pg.waitForTimeout(1500);await pg.screenshot({path:`${pre}-fab.png`});
 console.log(errs.join('\n')||'no errors');await b.close();srv.close();});
