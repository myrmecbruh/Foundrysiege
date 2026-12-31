// Tipping a module, future power range, slopes, the arm, routers. usage: node dev/batch-test.js [game dir] [picture]
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1100,height:680}});pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:150000});await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.evaluate(()=>document.getElementById('go').click());await pg.waitForTimeout(500);
 const o=await pg.evaluate(async()=>{paused=true;const o={};const spot=t=>{for(let r=6;r<16;r++)for(let a=0;a<90;a++){const x=Math.round(hq.cx+Math.cos(a/14)*r),y=Math.round(hq.cy+Math.sin(a/14)*r);if(!canPlace(t,x,y,0)){const f=place(t,x,y,0,true);if(f)return f}}};
  const done=f=>{f.ghost=0;f.paid=1;f.wp=1;for(const m of f.mods){m.ghost=0;m.paid=1;m.wp=1}frameCalc(f);return f};
  const ok=(n,c,x)=>{console.log(c?'ok':'BAD',n,JSON.stringify(x));o[(c?'ok   ':'FAIL ')+n]=c?1:x};CW.L=[];enemies=[];nests=[];waveT=1e9;const draw=async n=>{for(let k=0;k<n;k++){render(time,.02);await new Promise(r=>setTimeout(r,60))}};
  const hold=k=>{modK=k;modRot=0;setTool('module');uiPlace();return[flipB.style.display!=='none',flipB.children[1].textContent,/tips it over/.test($('hint').innerHTML)]};
  const d=hold('drill'),f=hold('furnace'),i=hold('in');ok('a drill can be tipped: button and hint',d[0]&&d[1]==='Tip'&&d[2],d);ok('a furnace stays upright: neither',!f[0]&&!f[2],f);ok('a port: neither',!i[0]&&!i[2],i);hold('drill');const r0=modRot;flipB.onclick();ok('the button tips it',modRot!==r0,[r0,modRot]);
//NEXT
  return o});for(const k in o)console.log(k,o[k]===1?'':JSON.stringify(o[k]));if(process.argv[3])await pg.screenshot({path:process.argv[3]});await b.close();srv.close();process.exit(Object.keys(o).some(k=>k[0]==='F')?1:0)});
