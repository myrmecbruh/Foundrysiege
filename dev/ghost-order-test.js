// Ghosts are drawn from far to near. usage: node dev/ghost-order-test.js [game dir] [picture]
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1100,height:680}});pg.on('console',m=>{if(/error|warning/.test(m.type())&&!/GL Driver|GPU/.test(m.text()))console.log('LOG',m.text().slice(0,200))});pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:150000});await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.click('#go');await pg.waitForTimeout(500);
 const o=await pg.evaluate(async()=>{paused=true;const o={};const spot=t=>{for(let r=6;r<16;r++)for(let a=0;a<90;a++){const x=Math.round(hq.cx+Math.cos(a/14)*r),y=Math.round(hq.cy+Math.sin(a/14)*r);if(!canPlace(t,x,y,0)){const f=place(t,x,y,0,true);if(f)return f}}};
  const done=f=>{f.ghost=0;f.paid=1;f.wp=1;for(const m of f.mods){m.ghost=0;m.paid=1;m.wp=1}frameCalc(f);return f};
  const ok=(n,c,x)=>{o[(c?'ok   ':'FAIL ')+n]=c?1:x};CW.L=[];enemies=[];let y=0;const L=[];for(const t of['asm','press','gen','smelter']){const f=spot(t);if(f)L.push(f)}ok('four ghosts',L.length===4,L.length);
  const f=L[0],X=f.cx*S,Z=f.cy*S,vx=X-hq.cx*S,vz=Z-hq.cy*S,vl=Math.hypot(vx,vz);tool='gun';for(const k of[1,-1]){P.x=X+k*vx/vl*7;P.z=Z+k*vz/vl*7;const e=eye();P.yaw=Math.atan2(e[0]-X,e[2]-Z);P.pitch=-.05;for(let i=0;i<10;i++){render(time,.02);await new Promise(r=>setTimeout(r,250))}
   const g=TXR.ord||[];ok('ghosts were drawn, side '+k,g.length>6,g.length);let q=0;for(let i=1;i<g.length;i++)if(g[i]!==g[i-1])q++;ok('models take turns, side '+k,q>=new Set(g).size-1,q)}
  ok('no WebGL error',gl.getError()===0,1);
  return o});for(const k in o)console.log(k,o[k]===1?'':JSON.stringify(o[k]));if(process.argv[3])await pg.screenshot({path:process.argv[3]});await b.close();srv.close();process.exit(Object.keys(o).some(k=>k[0]==='F')?1:0)});
