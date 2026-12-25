// v1.27: no Inspect tool; a quick Zapper click on the HQ bench or a ghost opens crafting. Usage: node dev/click-test.js .
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'.'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:640,height:400}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{timeout:120000});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:90000});await pg.evaluate(()=>{window.requestAnimationFrame=()=>0;$('go').click()});await pg.waitForTimeout(300); // no draw loop: too slow without a graphics card
 console.log(await pg.evaluate(()=>{paused=true;tier=3;const out=[],ok=(n,c,x)=>out.push((c?'ok   ':'FAIL ')+n+(x===undefined?'':' '+x)),ox=hq.cx*S,oz=hq.cy*S;
  const at=(x,y,z)=>{const e=eye(),d=[x-e[0],y-e[1],z-e[2]];P.yaw=Math.atan2(-d[0],-d[2]);P.pitch=Math.atan2(d[1],Math.hypot(d[0],d[2]));doAim()},tap=()=>{actDown();actUp()};
  ok('no Inspect tool',!TOOLS.includes('inspect')&&!tbs.inspect);setTool('gun');
  P.x=ox;P.z=oz;P.y=.16;at(ox+2.6,1,oz);tap();ok('click on bench opens HQ panel',sel===hq);hud();ok('panel shows workbench',$('info').innerHTML.includes('Workbench'));
  $('info').querySelector('[data-a=close]').click();ok('close button',sel===null);
  P.x=ox;P.z=oz;at(ox-2,0,oz-1);tap();ok('click elsewhere in HQ does not open',sel===null);
  P.x=ox;P.z=oz;at(ox+2.6,1,oz);actDown();CLK.t0-=1000;actUp();ok('a long hold does not open',sel===null);
  const x=hq.x+8,y=hq.y;setTool('fr4');const f=place('fr4',x,y,0,true);setTool('gun');ok('ghost placed',f&&f.ghost);
  P.x=(f.cx)*S;P.z=(f.cy+5)*S;P.y=0;at(f.cx*S,.5,f.cy*S);tap();ok('click on ghost opens it',sel===f,aim.b&&aim.b.t);hud();
  ok('ghost panel has crafting',$('info').innerHTML.includes('Craft its parts')&&$('info').innerHTML.includes('Workbench'));
  const q0=wbQ.length;for(const k of PARTS)inv[k]=0;inv.fe=200;inv.cu=200;$('info').querySelector('[data-a=craftg]').click();ok('Craft its parts queues',wbQ.length>q0,wbQ.length);
  P.x=(f.cx+40)*S;hud();ok('walking away closes it',sel===null);
  return out.join('\n')}));console.log(errs.length?'ERRORS\n'+errs.join('\n'):'no page errors');await b.close();srv.close()});
