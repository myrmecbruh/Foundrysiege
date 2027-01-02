// One order for each part: the HQ's bench, drones that make parts, storages and factories (js/30-workbench.js, wbO). usage: node dev/one-order-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+' '+JSON.stringify(x))};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:700,height:400}}),errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.addInitScript(()=>localStorage.setItem('fs-tut','skip'));await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:110000});await pg.click('#go');await pg.waitForTimeout(500);
 const o=await pg.evaluate(()=>{paused=true;if(typeof HAM!=='undefined'&&HAM.on)HAM.on=0;const o={};const n=k=>wbQ.filter(x=>x===k).length,go=()=>{wbAT=0;wbAuto(.1)};let g;
  const fresh=(cost,stock)=>{for(const b of blds)if(b.ghost)b.dead=1;blds=blds.filter(b=>!b.dead);CW.L=[];CW.P=[];CW.gh=[];CW.st=[];pack={};wbQ=[];wbP=-1;wbO={a:{},b:{},t:{}};wbAll=false;for(const k in inv)inv[k]=0;Object.assign(inv,stock);
   g=null;for(let i=0;i<900&&!g;i++){const x=Math.round(hq.cx)+9+i%30,y=Math.round(hq.cy)-15+(i/30|0);if(!canPlace('fr1',x,y,0))g=place('fr1',x,y,0,true)}g.ghost=1;g.paid=0;g.got={};g.cost=cost};
  // a drone starts on two of the three gears, then fails
  fresh({gear:3},{});go();o.q=n('gear');const d={id:99,k:'rover',e:1,x:0,z:0,mods:[],_j:{t:'haul',k:'gear',n:2,raw:'fe',rn:4,st:[]}};CW.L=[d];go();o.dr=n('gear');d.ld={k:'fe',n:4};go();o.raw=n('gear');d.ld={k:'gear',n:2};go();o.made=n('gear');CW.L=[];go();o.back=n('gear');go();o.back2=n('gear');
  // it delivers
  g.got={gear:2};go();o.got=n('gear');g.got={gear:3};go();o.all=wbQ.length;
  // a factory delivers a kit: its rods are not needed either
  fresh({kit:1},{});go();o.kit=wbQ.slice();inv.kit=1;go();o.fac=wbQ.length;
  // crafts picked by hand stay, and count for the ghost
  fresh({gear:2},{fe:9});hqAction('craft','gear');go();o.hand=n('gear');g.dead=1;go();o.gone=n('gear');o.sure=wbSure('gear');
  // the craft under way is finished, Clear stays cleared
  fresh({gear:2},{fe:9});go();partsStep(.1);o.on=wbP>=0;inv.gear=2;go();o.cur=n('gear');inv.gear=0;go();o.again=n('gear');hqAction('wbclr');go();o.clr=wbQ.length;
  // C twice
  craftMissing();const c=n('gear');craftMissing();o.c=[c,n('gear')];
  // what waits in a storage is brought, not made, if a drone can get to both
  fresh({gear:2},{});go();const fr=cwFree;cwFree=(b,k)=>b.st[k]||0;const s={st:{gear:1},_cw:{t:time,w:1}};CW.st=[{o:s,q:0,x:0,z:0}];CW.gh=[{o:g,w:{gear:2}}];CW.L=[{id:98,k:'rover',e:1,x:0,z:0,mods:[]}];go();o.far=n('gear');g._cw={t:time,w:1};go();o.store=n('gear');cwFree=fr;CW.st=[];CW.L=[];
  // orders that nobody can fill end: made once, even if the part keeps vanishing
  fresh({gear:2},{fe:900});let m=0;go();for(let i=0;i<4000;i++){const a=inv.gear;partsStep(.1);if(inv.gear>a){m+=inv.gear-a;inv.gear=0}}o.end=m;
  // a guest's order in co-op is one for ghosts too, one picked by hand is not
  fresh({gear:3},{});NT_DO['q+']({i:1},['gear','gear'],1);NT_DO['q+']({i:1},['rod']);g.got={gear:2};go();o.net=[n('gear'),n('rod')];
  // a saved game keeps whose order it is
  fresh({gear:2},{});go();hqAction('craft','rod');const sv=JSON.parse(JSON.stringify(svMake()));wbO={a:{},b:{},t:{}};svApply(sv);o.sv=[wbO.a.gear,n('gear'),n('rod')];blds=blds.filter(b=>!b.ghost);go();go();o.sv2=[n('gear'),n('rod')];return o}).catch(e=>({err:e.message}));
 if(o.err)console.log(o.err);
 ok('a drone starts on two gears: the bench drops two',o.q===3&&o.dr===1&&o.raw===1&&o.made===1,[o.q,o.dr,o.raw,o.made]);ok('the drone is lost: they come back once',o.back===3&&o.back2===3,[o.back,o.back2]);ok('delivered parts are dropped',o.got===1&&o.all===0,[o.got,o.all]);
 ok('a factory delivers: the craft and what it needed are dropped',o.kit&&o.kit.length===3&&o.fac===0,[o.kit,o.fac]);ok('crafts by hand count and stay',o.hand===2&&o.gone===1&&o.sure===1,[o.hand,o.gone,o.sure]);ok('the craft under way is finished',o.on&&o.cur===1&&o.again===2,[o.on,o.cur,o.again]);ok('Clear stays cleared',o.clr===0,o.clr);
 ok('C twice is one order',o.c&&o.c[0]===2&&o.c[1]===2,o.c);ok('a storage part is brought, not made',o.far===2&&o.store===1,[o.far,o.store]);ok('never more than was ordered',o.end===2,o.end);ok('kept in a saved game',o.sv&&o.sv.join()==='2,2,1'&&o.sv2.join()==='0,1',[o.sv,o.sv2]);
 ok('no errors',!errs.length,errs);await b.close();srv.close();console.log(bad?'FAILED '+bad:'PASS');process.exit(bad?1:0)});
