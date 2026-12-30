// Beacon colours. usage: node dev/beacon-test.js [game dir] [picture]
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1100,height:680}});pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:150000});await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.click('#go');await pg.waitForTimeout(500);
 const o=await pg.evaluate(async()=>{paused=true;const o={};const spot=t=>{for(let r=6;r<16;r++)for(let a=0;a<90;a++){const x=Math.round(hq.cx+Math.cos(a/14)*r),y=Math.round(hq.cy+Math.sin(a/14)*r);if(!canPlace(t,x,y,0)){const f=place(t,x,y,0,true);if(f)return f}}};
  const done=f=>{f.ghost=0;f.paid=1;f.wp=1;for(const m of f.mods){m.ghost=0;m.paid=1;m.wp=1}frameCalc(f);return f};
  const ok=(n,c,x)=>{o[(c?'ok   ':'FAIL ')+n]=c?1:x};CW.L=[];enemies=[];const f=spot('fr1');f.ghost=0;f.paid=1;f.mods=[{k:'beacon',vx:[[0,0,1]],face:-1,ghost:0,paid:1,wp:1,p:0}];frameCalc(f);f.npf=1;
  ok('blue to start with',bcOf(f)===BC.blue,0);const h=framePanel(f);ok('six colours in the panel',(h.match(/data-k="bc"/g)||[]).length===6,h);setOpt(f,'bc','red');ok('red it is',bcOf(f)===BC.red,f.bc);
  const d=bpFromFrame(f);ok('in blueprints',d.set&&d.set.bc==='red',d.set);ok('saved',JSON.stringify(svMake()).includes('"bc":"red"'),0);
  const L=[f];for(const k of['white','yellow','orange','green','blue']){const q=spot('fr1');q.ghost=0;q.paid=1;q.mods=[{k:'beacon',vx:[[0,0,1]],face:-1,ghost:0,paid:1,wp:1,p:0}];frameCalc(q);q.bc=k;L.push(q)}
  const X=L.reduce((a,q)=>a+q.cx,0)/6*S,Z=L.reduce((a,q)=>a+q.cy,0)/6*S,vx=X-hq.cx*S,vz=Z-hq.cy*S,vl=Math.hypot(vx,vz);P.x=X+vx/vl*12;P.z=Z+vz/vl*12;const e=eye();P.yaw=Math.atan2(e[0]-X,e[2]-Z);P.pitch=-.12;grsSetHour(23);let lit=0;const _h=dlHold;dlHold=(p,r,c,k)=>{if(c===BC.red[3])lit++;_h(p,r,c,k)};
  for(let i=0;i<14;i++){for(const q of L)q.npf=1;render(time,.02);await new Promise(r=>setTimeout(r,250))}ok('casts red light',lit>0,lit);
  return o});for(const k in o)console.log(k,o[k]===1?'':JSON.stringify(o[k]));if(process.argv[3])await pg.screenshot({path:process.argv[3]});await b.close();srv.close();process.exit(Object.keys(o).some(k=>k[0]==='F')?1:0)});
