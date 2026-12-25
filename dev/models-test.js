const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=require('path').resolve(process.argv[2]||'src');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:400,height:300}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForTimeout(500);await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.click('#go');await pg.waitForTimeout(500);
 console.log(await pg.evaluate(()=>{paused=true;tier=3;for(const k of PARTS)inv[k]=999;const bad=new Set(),ok=new Set();
  for(const t of Object.keys(PRESET))for(let d=0;d<4;d++)for(const fl of[false,true]){P.x=-50*S;flipOn=fl;let f=null;for(let a=0;a<400&&!f;a++)f=place(t,hq.cx+10+(a%12)*3,hq.cy+8+(a/12|0)*3,d,true);flipOn=false;if(!f)continue;
   for(const m of f.mods){(txR(f,m)?ok:bad).add(m.k)}destroy(f,true)}
  // every orientation of every module
  const miss=[],FB=mk(Object.keys(FR).sort((a,b)=>fdim(mk(b,0,0,0)).reduce((x,y)=>x*y)-fdim(mk(a,0,0,0)).reduce((x,y)=>x*y))[0],0,0,0);for(const k of MODS)for(const o of MOD[k].or){const m={k,vx:o,face:-1};if(!txR(FB,m))miss.push(k)}
  return 'models matched: '+[...ok].join(',')+' | NOT matched in presets: '+[...bad].join(',')+' | orientations unmatched: '+[...new Set(miss)].join(',')+' | ROT '+ROT24.length}));
 console.log(errs.join('|')||'no errors');await b.close();srv.close()});
