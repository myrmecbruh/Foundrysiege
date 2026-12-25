// Leaving with the Hammer (js/99-ship.js): it waits in orbit, is called, comes down under attack, the flight, its card, saving. Finding and repairing it: dev/hammer-test.js
// usage: node dev/ship-test.js [game dir] [picture prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:800,height:450}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>window.__hold?0:r(c)});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:180000});
 const pic=async n=>{if(!shot)return;const u=await pg.evaluate(()=>{render(time,1e-4);return gl.canvas.toDataURL('image/jpeg',.9)});fs.writeFileSync(shot+n+'.jpg',Buffer.from(u.split(',')[1],'base64'))};
 const a=await pg.evaluate(()=>{window.__hold=1;document.getElementById('go').click();const o={own:!!IT.shcoil};for(const[k,n]of SHP.parts)if(!IT[k]){IT[k]={n,c:'#caa'};ICON[k]=ICON.motor}
  const said=[],_t=toast;toast=function(m){said.push(String(m));return _t.apply(this,arguments)};window.__said=said;const run=window.__run=s=>{for(let i=0;i<s*20;i++)step(1/20)};
  // ---- parts
  P.x=hq.cx*S;P.z=hq.cy*S;P.y=.2;hud();o.none=/fitted/.test($('goal').textContent)||/shp/.test(shpPanel());o.where=/follow the smoke/.test(hqPanel());pack.shnoz=1;inv.shnav=1;hud();o.goal=$('goal').textContent;o.panel=[/in your backpack/.test(hqPanel()),(hqPanel().match(/data-a="shtake"/g)||[]).length,/search crashed ships/.test(hqPanel())];
  hqAction('shtake','shnav');o.took=[pack.shnav,inv.shnav];hqAction('sheng');o.early=shpOn();END.fit={shnoz:1,shcoil:1,shnav:1};END.ham.up=1;pack.shnoz=pack.shnav=0;o.up=/waits in orbit/.test(hqPanel());o.start=/data-a="sheng"/.test(hqPanel());
  const px=P.x;P.x+=60;hqAction('sheng');o.far=shpOn();P.x=px;
  // ---- warming up: waves, no raid beside them, cancel
  hqAction('sheng');waveT=10;hurtPlayer=()=>{};run(40);o.wave=[END.engW,enemies.length+spawnQ.length,waveT>=70,waveN];hqAction('shgo');o.notyet=!SHP.fly;hqAction('shoff');o.off=shpOn();hqAction('sheng');run(3);
  const s=JSON.parse(JSON.stringify(svMake()));END=endNew();svApply(s);o.saved=[shpFit(),Math.round(END.eng)];
  // the HQ can fall while they warm up
  const d=damage;damage=function(b){if(b!==hq)return d.apply(this,arguments)};let most=0;for(let i=0;i<31&&END.eng>0;i++){run(10);most=Math.max(most,enemies.length);for(const e of enemies)if(Math.random()<.5)hurt(e,1e9,'gun')}damage=d;o.ready=[END.eng,END.engW,most];o.said=said.filter(m=>/Hammer/.test(m)).length;
  hud();o.goal2=$('goal').textContent;P.x+=14;o.out=/shgo" disabled/.test(hqPanel());hqAction('shgo');o.stay=!SHP.fly;P.x-=14;enemies=[];spawnQ=[];o.go=/shgo">/.test(hqPanel());return o});
 await pg.evaluate(()=>{P.yaw=.7;const c=[hq.cx*S,hq.cy*S];window.__p=[P.x,P.z];P.x=c[0]+15;P.z=c[1]+15;P.yaw=Math.atan2(15,15);P.pitch=0;for(let i=0;i<14;i++)render(time,.04)});const hov=await pg.evaluate(()=>[!!HAM.pose,HAM.pose&&HAM.pose.p[1]-gY(hq.cx*S,hq.cy*S)]);await pic('1_ready');
 const f=await pg.evaluate(()=>{[P.x,P.z]=__p;hqAction('shgo');const o={fly:!!SHP.fly,hp:hq.hp,t:time};for(let i=0;i<22;i++){step(1/30);render(time,.1)}damage(hq,500);o.safe=hq.hp===o.hp&&time===o.t;o.err=SHP.err;o.jets=ZH.sp.filter(q=>q.mode==='jet').length;return o});await pic('2_fire');
 await pg.evaluate(()=>{for(let i=0;i<36;i++)render(time,.1)});await pic('3_up');if(shot)await pg.screenshot({path:shot+'3_page.png'});await pg.evaluate(()=>{for(let i=0;i<30;i++)render(time,.1)});await pic('4_high');
 const e=await pg.evaluate(()=>{const o={up:SHP.off[1]};for(let i=0;i<200&&SHP.fly;i++)render(time,.1);o.card=document.querySelector('#ov h1').textContent;o.over=over;o.sv=svRead().world.ending;return o});if(shot)await pg.screenshot({path:shot+'5_card.png'});
 const g=await pg.evaluate(()=>{document.getElementById('go').click();const o={over,at:[P.x-__p[0],P.z-__p[1]],off:SHP.off.join(),cls:document.body.className,eng:shpOn(),fit:shpFit()};__run(2);render(time,.03);omOpen();document.querySelector('#om [data-m=stats]').click();o.row=/Left with the Hammer/.test(document.getElementById('om').textContent);omClose();newGame();o.fresh=[shpFit(),shpOn()];
  // losing the HQ while the engines run ends the game as always
  END.fit={shnoz:1,shcoil:1,shnav:1};hamSt().up=1;P.x=hq.cx*S;P.z=hq.cy*S;hqAction('sheng');damage(hq,1e9);o.lost=over;return o});
 console.log(JSON.stringify([a,f,e,g]));
 ck('nothing about parts before one is found, only where it went down',!a.none&&a.where);ck('the panel says where the parts are, and hands them out',a.panel.join()==='true,1,true'&&a.took.join()==='1,0'&&/Hammer/.test(a.goal),[a.goal,a.panel,a.took]);ck('it can be called once repaired, and with you near',!a.early&&a.up&&a.start&&!a.far);ck('it hovers over the Anvil',hov[0]&&Math.abs(hov[1]-9)<.5,hov);
 ck('the call draws waves in place of raids',a.wave[0]>=2&&a.wave[1]>0&&a.wave[2]&&a.wave[3]===0,a.wave);ck('no leaving before it is here, can be sent back up',a.notyet&&!a.off);ck('saved',a.saved[0]===3&&a.saved[1]>=296,a.saved);
 ck('here after five minutes',a.ready[0]===0&&a.ready[1]>=8,a.ready);ck('leaving only from the bay',a.out&&a.stay&&a.go,a.goal2);ck('it flies, nothing can hurt it',f.fly&&f.safe&&e.up>8,e.up);ck('the card',e.over&&/leave/.test(e.card)&&e.sv.won.ship>0&&e.sv.eng===null,e.card);
 ck('and on as if you had stayed',!g.over&&Math.hypot(...g.at)<.01&&g.off==='0,0,0'&&!/fly/.test(g.cls)&&!g.eng&&g.fit===3&&g.row,g);ck('fresh in a new game',g.fresh.join()==='0,false');ck('the HQ can still fall',g.lost);
 ck('no errors',!errs.length,errs.slice(0,4));await b.close();srv.close();process.exit(fail?1:0)});
