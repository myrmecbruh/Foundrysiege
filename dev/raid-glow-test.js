// The red glow on the minimap's edge towards the next raid. usage: node dev/raid-glow-test.js [game dir] [picture]
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1100,height:680}});pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:150000});await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.click('#go');await pg.waitForTimeout(500);
 const o=await pg.evaluate(()=>{paused=true;const o={};const spot=t=>{for(let r=6;r<16;r++)for(let a=0;a<90;a++){const x=Math.round(hq.cx+Math.cos(a/14)*r),y=Math.round(hq.cy+Math.sin(a/14)*r);if(!canPlace(t,x,y,0)){const f=place(t,x,y,0,true);if(f)return f}}};
  const done=f=>{f.ghost=0;f.paid=1;f.wp=1;for(const m of f.mods){m.ghost=0;m.paid=1;m.wp=1}frameCalc(f);return f};
  const ok=(n,c,x)=>{o[(c?'ok   ':'FAIL ')+n]=c?1:x};CW.L=[];enemies=[];const hot=[...hotNests()];let n=hot[0]||nests[0];if(!hot[0])plan=[n];ok('a raid is planned',!!n,0);
  const red=()=>{minimap();const p=mc.getImageData(0,0,288,192).data,at=(x,y)=>{const i=(Math.max(2,Math.min(285,x|0))+Math.max(2,Math.min(189,y|0))*288)*4;return p[i]-p[i+1]};return at};const s0=[n.cx,n.cy];
  for(const[k,dx,dy,x,y]of[['east',200,0,285,96],['north',0,-200,144,2],['south-west',-150,100,2,189]]){n.cx=P.x/S+dx;n.cy=P.z/S+dy;const at=red();ok(k+': red there',at(x,y)>60,at(x,y));const q=at(288-x,192-y);ok(k+': not on the other side',q<60,q)}
  n.cx=P.x/S+20;n.cy=P.z/S;const at=red();ok('none once it is on the map',at(285,96)<60,at(285,96));[n.cx,n.cy]=s0;render(time,.02);
  return o});for(const k in o)console.log(k,o[k]===1?'':JSON.stringify(o[k]));await b.close();srv.close();process.exit(Object.keys(o).some(k=>k[0]==='F')?1:0)});
