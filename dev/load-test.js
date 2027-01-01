// what the game fetches before you can start, and that the rest arrives while you play (v2.22). Every other test uses /?all, which waits for everything.
// usage: node dev/load-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),zlib=require('zlib');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'},got=new Map();let hold=null;
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const go=()=>fs.readFile(path.join(dir,u),(e,d)=>{got.set(u,e?-1:/\.js$/.test(u)?zlib.gzipSync(d,{level:1}).length:d.length);if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)});hold&&/^\/(tx|js)\//.test(u)?hold.push([u,go]):go()}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1000,height:600}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+x+']':''))},sum=()=>[...got.values()].reduce((a,v)=>a+Math.max(0,v),0)/1e6;
 // everything asked for once the loading screen is gone is held back until we say so
 await pg.exposeFunction('__held',()=>{hold=[]});
 await pg.addInitScript(()=>{window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window));localStorage.setItem('fs-snd','{"mute":true}');let d;Object.defineProperty(window,'__ldDone',{configurable:true,get:()=>d&&(async()=>{window.__stop=1;await window.__held();d()}),set:v=>d=v})});
 await pg.goto(`http://localhost:${srv.address().port}/`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>typeof TXL!=='undefined'&&TXL.on,null,{timeout:120000,polling:200});
 const mb=sum();ck('fetched before you can start, MB (js as gzip)',mb<62,mb.toFixed(1));
 const E=f=>pg.evaluate(f);
 const a=await E(()=>{document.getElementById('go').click();flyStop();paused=true;tier=3;for(const k in WB)inv[k]=999;const need=['frame','belt','curve','port_in','port_out','drill','furnace','gun','hqhull','hqbay','zapper','fab'];
  let f=null;for(let a=0;a<200&&!f;a++)f=place('gen',Math.floor(hq.cx)-10+a%20,Math.floor(hq.cy)+7+(a/20|0),0,true);if(f){P.x=f.cx*S;P.z=(f.cy+5)*S}if(f){f.ghost=0;f.paid=1;f.mods.forEach(q=>{q.ghost=0;q.paid=1});frameCalc(f)}render(time,.03);render(time,.03);return{miss:need.filter(k=>!TXR.tex[k]),gen:!!f,n:TXL.n,run:Object.values(TXL.j).filter(j=>j.st).map(j=>j.name)}});
 ck('what stands there at the start is there',!a.miss.length&&a.gen,a.miss);ck('a machine you place is fetched at once',a.run.includes('gencore'),a.run);
 if(shot)await pg.screenshot({path:shot+'_start.png'});
 {const h=hold;hold=null;h.forEach(q=>q[1]())}await pg.waitForFunction(()=>!TXL.n,null,{timeout:90000,polling:200});
 const c=await E(()=>{render(time,.03);render(time,.03);return{no:Object.keys(TXM).filter(k=>!TXR.tex[k]).concat(['items','mats','bott','gas','fluid','lift','stilts','wall','cable','hqplug','scr2','scr3','bpack'].filter(k=>!TXR.tex[k])),min:Object.values(MINTX.t).flat().filter(t=>!gl.isTexture(t)).length,wr:!!TXR.vao.frameB&&!!TXR.vao.wallA,rg:typeof MESH.rgpA.vao}});
 ck('everything else has arrived',!c.no.length&&!c.min&&c.wr&&c.rg==='object',c.no);if(shot)await pg.screenshot({path:shot+'_later.png'});
 // files nobody asked for: only the pictures of regions and deposits, which wait until they are near, and the light mothership, which is for phones
 const un=['js','tx'].flatMap(d=>fs.readdirSync(path.join(dir,d)).map(f=>'/'+d+'/'+f)).filter(f=>!got.has(f)&&!/99-mothership-lite\.js$/.test(f)&&!/99-core-(\w-)?data\.js$/.test(f)&&!/\/tx\/(rg\w|dp_\w+|gr_\w+)_[cnm]\.webp$/.test(f));ck('no file lies there unused',!un.length,un);
 ck('nothing missing',![...got.values()].includes(-1),[...got].filter(q=>q[1]<0).map(q=>q[0]));ck('no errors',!errs.length,errs.slice(0,3).join('\n'));await b.close();srv.close();console.log(fail?'FAIL':'PASS');process.exit(fail?1:0)});
