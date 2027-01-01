// Retreating (99-flee.js): who turns back, the way home, Threat returned, the report, saving.
// usage: node dev/flee-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=0;
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1200,height:675}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(/error|warning/.test(m.type())&&!/GL Driver|GPU stall/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>window.__hold?0:r(c)});if(!shot)await pg.addInitScript(require('./nodraw.js'));
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:180000});
 const pic=async n=>{if(!shot)return;const u=await pg.evaluate(()=>{render(time,.03);render(time,.03);return gl.canvas.toDataURL('image/jpeg',.9)});fs.writeFileSync(shot+n+'.jpg',Buffer.from(u.split(',')[1],'base64'))};
const r=await pg.evaluate(()=>{window.__hold=1;document.getElementById('go').click();zapDraw=()=>{};const o={},R=v=>+v.toFixed(2),run=t=>{for(let i=0;i<t*30;i++){waveT=1e6;P.hp=100;hq.hp=hq.mhp;step(1/30)}};P.dead=1e9;const cwd=()=>P.dead=1e9;
  const g=EV_OLD[0].slice();g[EV_GN.indexOf('flee')]=.8;const t=evNew(g,''),c=EN[t].cost,n=nests.find(n=>!n.terr),u=evNew(EV_OLD[0],''),fl=EV_OLD[1].slice();fl[EV_GN.indexOf('flee')]=.8;const w=evNew(fl,'');evFam(n).next=[{t,s:1,w:.5,f:1},{t:u,s:1,w:.5,f:1},{t:w,s:1,w:.5,f:1}];
  o.trait=[R(c-EN[u].cost),EN[t].flee,evFix([...Array(21).fill(.5),9]).length];
  spawn(t,n);spawn(u,n);spawn(w,n);const[a,b,f]=enemies,d0=a.d0;evGrow=()=>{};run(25);const D=e=>Math.hypot(e.x-n.cx,e.y-n.cy);o.out=[R(D(a)),R(D(b)),R(D(f)),a.tk.length/2];
  const h=hoGet(n),obs=JSON.stringify(n.ev.obs).length;for(const e of[a,b,f]){e.hp=e.mhp*.5;hurt(e,e.mhp*.1,'zap')}o.fl=[a.bk,b.bk,f.bk];run(2);o.turn=[a.bk,b.bk,f.bk,R(D(a))];
  const sv=JSON.parse(JSON.stringify(svMake()));o.sv=svDec(sv.world.enemies).some(e=>e.bk===1&&e.tk.length>4)||sv.world.enemies.map(e=>[e.bk,(e.tk||[]).length,typeof e.fs]);let T=0;while(T<60&&!(a.dead&&f.dead)){run(1);T++}o.home=[a.dead,f.dead,b.bk,T,a.hp>0];o.paid=[R(hoGet(n)-h),R(c+EN[w].cost)];const q=n.ev.obs.find(o=>o.t===t);o.rep=[q&&R(q.W/c),q&&R(q.A),q&&q.K&&q.K.zap.map(R)];
  // no home left: it fights on
  enemies=[];spawn(t,n);const e=enemies[0];run(10);e.fam=999;hurt(e,e.mhp*.7,'zap');run(.2);o.lost=e.bk;return o});
 console.log(JSON.stringify(r));ck('costs Threat',r.trait[0]>.1&&r.trait[1]>.7,r.trait);ck('only those with the trait turn back',r.turn.slice(0,3).join()==='1,,1'||r.turn[0]===1&&!r.turn[1]&&r.turn[2]===1,r.turn);ck('they get home',r.home[0]&&r.home[1]&&r.home[4],[r.out,r.home]);ck('their Threat comes back',Math.abs(r.paid[0]-r.paid[1])<.3,r.paid);ck('and they report twice as much, with the fire they took',r.rep[0]>1.8&&r.rep[1]>0&&r.rep[2][0]===0&&r.rep[2][1]>0,r.rep);ck("saved on the way",r.sv===true,r.sv);ck('without a home they fight on',r.lost===2,r.lost);ck('no errors',!errs.length,errs.slice(0,3));
 console.log(fail?'FAIL':'PASS');await b.close();srv.close();process.exit(fail?1:0)});
