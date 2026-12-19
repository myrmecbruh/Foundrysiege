const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=require('path').resolve(process.argv[2]||'src');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:400,height:300}});
 await pg.goto(`http://localhost:${srv.address().port}/`);await pg.waitForTimeout(500);await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.click('#go');await pg.waitForTimeout(500);
 console.log(await pg.evaluate(()=>{paused=true;tier=3;for(const k of PARTS)inv[k]=999;P.x=-50*S;let n=0;
  for(let a=0;a<900&&n<40;a++){const t=['smelter','press','gen','asm','tesla','scrub','turret','pole'][n%8];const f=place(t,hq.cx-20+(a%20)*3,hq.cy+6+(a/20|0)*4,a%4,true);if(f){n++;f.ghost=0;f.paid=1;for(const m of f.mods){m.ghost=0;m.paid=1;m.on=true}frameCalc(f)}}
  P.x=hq.cx*S;P.z=(hq.cy+20)*S;let cnt=0;const _p=put;put=function(){cnt++;return _p.apply(this,arguments)};
  const meas=()=>{cnt=0;const t0=performance.now();for(const b of blds)if(b.mods)frame3(b,1.23);return [cnt,+(performance.now()-t0).toFixed(2)]};
  for(let i=0;i<8;i++)meas();const withM=meas();const saved=Object.assign({},MODEL);for(const k in MODEL)delete MODEL[k];for(let i=0;i<8;i++)meas();const noM=meas();Object.assign(MODEL,saved);
  return `${n} frames: with models ${withM[0]} parts in ${withM[1]} ms; plain boxes ${noM[0]} parts in ${noM[1]} ms`}));
 await b.close();srv.close()});
