// Playtest fixes of v3.26: automatic build queue, hotkeys and wheel, minimap dots, items on belts. usage: node dev/playtest-fixes-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)))};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1100,height:680}}),errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:150000});await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.click('#go');await pg.waitForTimeout(800);
 const E=(f,a)=>pg.evaluate(f,a);
 const q=await E(()=>{paused=true;if(typeof HAM!=='undefined'&&HAM.on)HAM.on=0;const o={};wbAll=false;wbQ=[];wbP=-1;for(const k in inv)inv[k]=0;pack={};const go=()=>{wbAT=0;wbAuto(.1)},n=k=>wbQ.filter(x=>x===k).length;go();o.none=wbQ.length;
  const spot=t=>{for(let r=8;r<40;r++)for(let a=0;a<60;a++){const x=Math.round(hq.cx+Math.cos(a/9.5)*r),y=Math.round(hq.cy+Math.sin(a/9.5)*r);if(!canPlace(t,x,y,0)){const f=place(t,x,y,0,true);if(f)return f}}};
  const f=spot('fr1');go();o.kit=n('kit');o.len=wbQ.length;go();o.again=wbQ.length;f.mods.push({k:'drill',vx:[[0,0,0],[1,0,0],[0,1,0],[1,1,0]],face:-1,ghost:1,paid:0,wp:0,p:0});go();o.mod=wbQ.length;o.kit2=n('kit');
  wbQ=[];go();o.clear=wbQ.length;for(let i=0;i<9;i++)spot('fr1');go();o.many=wbQ.length;o.kits=n('kit');
  // a drone that already carries a kit
  wbQ=[];CW.L[0]&&(CW.L[0].ld={k:'kit',n:1});spot('fr1');go();o.carried=n('kit');if(CW.L[0])CW.L[0].ld=null;o.dr=CW.L.length;
  // loading: ghosts of the save queue nothing
  wbQ=[];svApply(JSON.parse(JSON.stringify(svMake?svMake():0)));wbQ=[];go();o.load=wbQ.length;return o}).catch(e=>({err:e.message}));
 console.log(JSON.stringify(q));ok('a ghost queues its kit once',q.none===0&&q.kit===1&&q.again===q.len,q);ok('a ghost module adds its parts only',q.mod>q.len&&q.kit2===1,q);ok('Clear stays cleared',q.clear===0,q);ok('no limit at 30',q.many>30&&q.kits===10,q);ok('what a drone carries is not made again',q.dr>0&&q.carried===10,q);ok('loading queues nothing',q.load===0,q);
 const bk=await E(()=>{const o={};pack={};const x=hq.cx+9,y=hq.cy+9;let c;for(let i=0;i<300&&!c;i++){const X=Math.round(hq.cx)+10+i%15,Y=Math.round(hq.cy)-10+(i/15|0);c=place('belt',X,Y,0,true)}c.ghost=0;c.paid=1;c.it='fe';const s=k=>(pack[k]||0)+(inv[k]||0)+CW.P.reduce((a,h)=>a+(h.it[k]||0),0),b0=s('cu');c.it='cu';
  const j=laneSwap(c,'junc',true);o.swap=[s('cu')-b0,j&&j.ln.filter(Boolean).length];remove(j);o.junc=s('cu')-b0;return o});ok('a swap keeps the item on the line',bk.swap[0]===0&&bk.swap[1]===1,bk);ok('taking it apart gives the item back',bk.junc===1,bk);
 const mm=await E(()=>{const d=CW.L[0],o=[];d.x=P.x+40;d.z=P.z+20;const real=mc.arc;let hit=null;mc.arc=function(x,y,r){if(r===2.3&&!hit){const m=mc.getTransform();hit=[m.a*x+m.e,m.d*y+m.f]}return real.apply(this,arguments)};minimap();delete mc.arc;return hit});ok('drone dot 20 right, 10... of the middle',mm&&Math.abs(mm[0]-184)<1.5&&Math.abs(mm[1]-116)<1.5,mm);
 await E(()=>{hud()});const bar=await E(()=>[...document.querySelectorAll('#bar .tb')].filter(b=>b.offsetWidth).map(b=>b.children[1].textContent+':'+(b.querySelector('.hk')||{}).textContent));console.log(bar.join(' | '));
 const keys=[];for(const k of '1346789'){await pg.keyboard.press(k);keys.push(await E(()=>tool))}ok('keys',/^belt,.*,fr\d,split,junc,pipe,bmot$/.test(keys.join()),keys);
 await E(()=>setTool('gun'));const wh=[];for(let i=0;i<9;i++){await E(()=>gc.dispatchEvent(new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true})));wh.push(await E(()=>tool))}ok('wheel follows the bar',/^belt,split,junc,pipe,bmot,module,(bp[^,]*,)?del,gun/.test(wh.join()),wh);
 ok('no errors',!errs.length,errs);await b.close();srv.close();process.exit(bad?1:0)});
