// the user's enemy sheets: edited numbers reach the running game, typos keep the built-in number and say so on the welcome card.
// usage: node dev/sheet-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
let edit=s=>s;
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}if(u.endsWith('.csv'))d=edit(d.toString());r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 const run=async f=>{edit=f;const pg=await b.newPage({viewport:{width:1000,height:560}}),errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.addInitScript(()=>localStorage.setItem('fs-tut','skip'));await pg.goto(`http://localhost:${srv.address().port}/`,{waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>typeof ES!=='undefined'&&ES.on,null,{timeout:120000});
  const o=await pg.evaluate(()=>{const g=EV_OLD[0].slice();g[12]=1;return{jaw:ES.T.jaws.c,cost:evStats(g,'').parts.jaws,half:EV.half,p:SU.p,dg:DG.v,bad:ES.bad,card:(document.getElementById('esbad')||{}).textContent,en:Object.values(EN).filter(s=>s.g).every(s=>Math.abs(s.cost-evStats(s.g,s.app).cost)<1e-9)}});o.errs=errs;await pg.close();return o};
 const a=await run(s=>s);ck('the sheets as they are: nothing to complain about',!a.bad.length&&!a.card&&!a.errs.length,a.bad.concat(a.errs));
 const c=await run(s=>s.replace(/^Jaws,[^,]*/m,'Jaws,1.5').replace(/^Results fade by half,[^,]*/m,'Results fade by half,30').replace(/^Dodge speed,[^,]*/m,'Dodge speed,oops'));
 ck('an edit reaches the game',c.jaw===1.5&&c.half===1800&&c.en,c);ck('a typo keeps the built-in number and is named',c.dg===4&&/Dodge speed/i.test(c.card||''),c.card);
 await b.close();srv.close();process.exit(fail?1:0)});
