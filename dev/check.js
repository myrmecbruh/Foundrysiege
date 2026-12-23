// Usage: node tools/check.js [dir=src] [out=shot.png] [seconds=4]
// Syntax-checks every script, loads the page in headless Chromium, starts a shift,
// runs for a few seconds, reports console/page errors and saves a screenshot.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),{execSync}=require('child_process');
const dir=path.resolve(process.argv[2]||'src'),out=process.argv[3]||'shot.png',secs=+(process.argv[4]||4);
let bad=0;
for(const f of fs.readdirSync(path.join(dir,'js')).filter(f=>f.endsWith('.js'))){
  try{execSync(`node --check "${path.join(dir,'js',f)}"`,{stdio:'pipe'})}catch(e){bad++;console.log('SYNTAX',f,String(e.stderr).split('\n').slice(0,4).join('\n'))}
}
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const srv=http.createServer((q,r)=>{const p=path.join(dir,decodeURIComponent(q.url.split('?')[0])==='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const pg=await b.newPage({viewport:{width:1280,height:720}});
  const errs=[];pg.on('pageerror',e=>errs.push('pageerror: '+e.message));pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.type()+': '+m.text())});
  await pg.goto(`http://localhost:${srv.address().port}/`,{waitUntil:"domcontentloaded",timeout:120000});await pg.waitForTimeout(800);
  await pg.click('#go').catch(e=>errs.push('no start button: '+e.message));
  await pg.waitForTimeout(secs*1000);
  const st=await pg.evaluate(()=>{try{return{started,time:+time.toFixed(2),blds:blds.length,inv:JSON.stringify(inv)}}catch(e){return String(e)}});
  await pg.screenshot({path:out});await b.close();srv.close();
  console.log('state',st);errs.forEach(e=>console.log(e));
  console.log(bad||errs.some(e=>e.startsWith('pageerror')||(e.startsWith('error')&&!e.includes('GL Driver')))?'FAIL':'OK',`(${errs.length} console messages)`);process.exit(bad?1:0);
});
