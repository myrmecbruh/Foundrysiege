// What fabricators have not spent (99-hoard.js): gains, guards, raids, the wave on attack with its neighbours, refunds, saving.
// usage: node dev/hoard-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=0;
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1200,height:675}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(/error|warning/.test(m.type())&&!/GL Driver|GPU stall/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>window.__hold?0:r(c)});if(!shot)await pg.addInitScript(require('./nodraw.js'));
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:180000});
 const pic=async n=>{if(!shot)return;const u=await pg.evaluate(()=>{render(time,.03);render(time,.03);return gl.canvas.toDataURL('image/jpeg',.9)});fs.writeFileSync(shot+n+'.jpg',Buffer.from(u.split(',')[1],'base64'))};
 const r=await pg.evaluate(()=>{window.__hold=1;document.getElementById('go').click();zapDraw=()=>{};hurtPlayer=()=>{};const o={},R=v=>+v.toFixed(2),run=t=>{for(let i=0;i<t*30;i++){waveT=1e6;P.hp=100;step(1/30)}};run(.2);
  TH.v=100;const th=thCalc;thCalc=()=>{TH.t=time;TH.n=blds.length;TH.hq=hq;return TH.v=100};thCalc();const c=HO.c;run(10);o.gain=[R(HO.c-c),R(100*HO.r*10/HO.per)];
  // the site with the most neighbours near
  for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)trAt(x,y);const L=Object.keys(TR.st).filter(k=>TR.st[k].p).map(k=>[hoNear({terr:k,cx:TR.st[k].p[0]+.5,cy:TR.st[k].p[1]+.5}).length,k]).sort((a,b)=>b[0]-a[0]);const key=L[0][1],s=TR.st[key];o.nb=L[0][0];
  HO.c=60;P.x=(s.p[0]+12)*S;P.z=(s.p[1]+.5)*S;chTick();step(1/30);TR.t=0;step(1/30);const n=TR.p.find(q=>q.terr===key),nb=hoNear(n).map(m=>m.terr);
  // guards are paid
  enemies=[];n.g=0;const h0=hoGet(n);step(1/30);const G=enemies.filter(e=>e.gd===2),cost=E=>E.reduce((a,e)=>a+EN[e.t].cost,0);o.guard=[R(h0),G.length,R(h0-hoGet(n)),R(cost(G))];
  // nobody left to fight: paid back
  for(const e of G)e.aw=99;const X=P.x;P.dead=1e9;n.g=999;run(1);o.back=[enemies.length,R(hoGet(n)-h0)];P.dead=0;P.x=X;
  // attack
  enemies=[];n.g=999;const h1=hoGet(n),N1=nb.map(k=>hoGet({terr:k}));hurt(n,5,'zap');const q=HO.q.slice();o.wave=[R(h1),R(hoGet(n)),R(q.filter(l=>l.n===n).reduce((a,l)=>a+EN[l.t].cost,0)),q.length,nb.map((k,i)=>[R(N1[i]),R(hoGet({terr:k}))])];const sv=JSON.parse(JSON.stringify(svMake()));
  hurt(n,5,'zap');o.once=HO.q.length===q.length;n.hp=n.mhp;run(26);o.out=[enemies.length,HO.q.length];const far=enemies.filter(e=>e.go),d=e=>Math.hypot(e.x-e.hx,e.y-e.hy),d0=far.map(d);run(15);const md=a=>R(a.slice().sort((x,y)=>x-y)[a.length>>1]||0);o.march=[far.length,md(d0),md(far.map(d))];run(60);o.left=far.filter(e=>!e.dead).map(e=>[R(d(e)),R(e.bl||0),EN[e.t].v]).sort((a,b)=>b[0]-a[0]);o.there=far.filter(e=>e.dead||d(e)<25).length;
  // saved in the middle of it: what had not left is paid back
  HO.c=0;svApply(sv);o.sv=[R(HO.c),R(hoGet({terr:key}))];
  // raids: a rich one sends more than a poor one
  enemies=[];spawnQ=[];for(const e of suAll())e[1].goal=null;const m=trRise(key);TR.st[key].d=0;const a=suRaid([m],50).reduce((x,l)=>x+EN[l[0]].cost,0),ho=SU.out;TR.st[key].d=HO.h0+HO.c;const b=suRaid([m],50).reduce((x,l)=>x+EN[l[0]].cost,0);o.raid=[R(a),R(b),R(ho),SU.out];
  // ramps: nothing at first, help from nobody far away
  const rp=nests.find(x=>!x.terr);o.ramp=rp?R(hoGet(rp)):0;newGame();o.fresh=HO.c<.1;return o});
 console.log(JSON.stringify(r));const near=(a,b,e=.1)=>Math.abs(a-b)<=e;
 ck('puts by part of Threat',near(r.gain[0],r.gain[1],.02),r.gain);ck('guards are paid',r.guard[1]>0&&near(r.guard[2],r.guard[3]),r.guard);ck('paid back when they dissolve',r.back[0]===0&&near(r.back[1],0,1),r.back);
 ck('an attack spends all of it',r.wave[1]<1.3&&near(r.wave[0]-r.wave[1],r.wave[2]),r.wave);ck('neighbours spend a third',r.nb>0&&r.wave[4].every(q=>q[0]-q[1]>q[0]*.2&&q[0]-q[1]<=q[0]*.35),r.wave[4]);ck('once a minute at most',r.once);ck('the wave comes out',r.out[0]>5&&r.out[1]===0,r.out);
 ck('neighbours march there',r.march[0]>0&&r.march[2]<r.march[1]-20&&r.there>=r.march[0]*.8,[r.march,r.there,r.left.slice(0,8)]);ck('saved, what had not left is paid back',r.sv[0]>59&&r.sv[1]>r.wave[1]+5,r.sv);ck('a rich one raids harder',r.raid[0]>r.raid[1]+8&&near(r.raid[0]-r.raid[2],50,2)&&r.raid[3]===0,r.raid);ck('ramps start with nothing',r.ramp<2,r.ramp);ck('a new game starts over',r.fresh);ck('no errors',!errs.length,errs.slice(0,3));
 console.log(fail?'FAIL':'PASS');await b.close();srv.close();process.exit(fail?1:0)});
