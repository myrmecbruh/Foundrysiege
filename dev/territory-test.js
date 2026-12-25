// Fabricator territory: where they stand, their land, guards, growth, clearing, saves, the switch.
// usage: node dev/territory-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1200,height:675}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(/error|warning/.test(m.type())&&!/GL Driver|GPU stall/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>window.__hold?0:r(c)});if(!shot)await pg.addInitScript(require('./nodraw.js'));
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:180000});
 const pic=async n=>{if(!shot)return;const u=await pg.evaluate(()=>{render(time,.03);render(time,.03);return gl.canvas.toDataURL('image/jpeg',.9)});fs.writeFileSync(shot+n+'.jpg',Buffer.from(u.split(',')[1],'base64'))};
 const r=await pg.evaluate(()=>{window.__hold=1;document.getElementById('go').click();const o={};zapDraw=()=>{};
  // ---- where they stand, twice the same
  const t0=performance.now(),L=[];for(let y=-3;y<=4;y++)for(let x=-3;x<=4;x++){const p=trFind(x,y);if(p)L.push([x,y,p])}o.ms=Math.round(performance.now()-t0);o.n=L.length;o.same=L.slice(0,12).every(([x,y,p])=>String(trFind(x,y))===String(p));
  o.near=Math.min(...L.map(([,,p])=>Math.hypot(Math.max(-FM-p[0],0,p[0]-HW-FM),Math.max(-FM-p[1],0,p[1]-HH-FM))));o.core=Math.min(...L.map(([,,p])=>coreOff(p[0],p[1])));
  // ---- at home nothing changes
  P.hp=100;for(let i=0;i<150;i++)step(1/30);o.home=[enemies.length,nests.length];
  L.sort((a,b)=>Math.hypot(a[2][0]-72,a[2][1]-48)-Math.hypot(b[2][0]-72,b[2][1]-48));// the nearest one with a side where nothing stands in the way
  pick:for(const l of L)for(let k=0;k<24;k++){const c=Math.cos(k*PI/12),d=Math.sin(k*PI/12);let ok=1;for(let r=4;r<32&&ok;r+=.5)for(const w of[-1,0,1]){const x=Math.floor(l[2][0]+.5+c*r-d*w),y=Math.floor(l[2][1]+.5+d*r+c*w);if(isRock(x,y)||rgFoot(x,y)||rgLiq((x+.5)*S,(y+.5)*S)>0||chNodes(Math.floor(x/CS),Math.floor(y/CS)).some(n=>Math.abs(n[0]-x)<3&&Math.abs(n[1]-y)<3)){ok=0;break}}if(ok){window.site=l;window.go=r=>{P.x=(l[2][0]+.5+c*r)*S;P.z=(l[2][1]+.5+d*r)*S;P.y=0;P.yaw=Math.atan2(c,d)};window.spot=r=>[Math.floor(l[2][0]+.5+c*r),Math.floor(l[2][1]+.5+d*r)];break pick}}
  o.dist=Math.round(Math.hypot(site[2][0]-72,site[2][1]-48)*S);
  const p=site[2];go(20);P.pitch=.02;chTick();step(1/30);TR.t=0;step(1/30);trWarm(1e5);TR.t=0;step(1/30);const n=TR.p.find(n=>n.x===p[0]&&n.y===p[1]);o.live=!!n;o.r0=trR(TR.st[n.terr]);tod0=.3-time/GRS.daylen;return o});
 await pg.waitForTimeout(300);await pg.evaluate(()=>{go(23);for(let i=0;i<40;i++)render(time,.03)});await pic('1_edge');
 const q=await pg.evaluate(()=>{const o={},p=site[2],n=TR.p.find(n=>n.x===p[0]&&n.y===p[1]),s=TR.st[n.terr],run=t=>{for(let i=0;i<t*30;i++){waveT=1e6;step(1/30)}};
  // ---- outside: no guards. Inside: they come, and leave when you do
  go(30);run(8);o.out=enemies.length;go(12);let hurt0=0;hurtPlayer=d=>{hurt0+=d};run(20);o.in=[enemies.filter(e=>e.gd===2).length,hurt0];go(60);run(32);o.gone=enemies.length;
  // ---- machines on its land are attacked even when nobody is there
  const wl=mk('wall',...spot(9),0);wl.hp=wl.mhp=300;blds.push(wl);grid.set(wl.y*W+wl.x,wl);const X=P.x,Z=P.z;P.x=hq.cx*S;P.z=(hq.cy+9)*S;chTick();run(60);o.bite=wl.dead?0:Math.round(wl.hp);if(!wl.dead)destroy(wl,true);run(30);P.x=X;P.z=Z;chTick();run(1);
  o.err=canPlace('wall',p[0]+1,p[1],0);o.free=canPlace('wall',...spot(8),0);
  // ---- growth, held up by a hit; full size in the end
  const r1=trR(s);time+=3600;const r2=trR(s);hurt(TR.p.find(q=>q.terr===n.terr),100,'gun');run(10);o.grow=[r1,r2,trR(s),TR.p.find(q=>q.terr===n.terr).hp/TR.p.find(q=>q.terr===n.terr).mhp];time+=1e5;o.max=trR(s);time-=1e5;
  // ---- save and load
  const sv=JSON.parse(JSON.stringify(svMake()));o.size=JSON.stringify(sv.world.terr).length;svApply(sv);TR.t=0;run(.1);trWarm(1e5);TR.t=0;run(.1);const m=TR.p.find(q=>q.terr===n.terr);o.sv=[!!m,m&&+(m.hp/m.mhp).toFixed(3),nests.every(q=>!q.terr||plan&&plan.includes(q))];
  // ---- old save with something built on the land: that one is not there
  const old=JSON.parse(JSON.stringify(sv));delete old.world.terr;old.world.blds.push({t:'wall',x:p[0]+5,y:p[1],d:0});svApply(old);TR.t=0;run(.1);trWarm(1e5);TR.t=0;run(.1);o.old=[TR.p.some(q=>q.terr===n.terr),trR(trAt(...site))===TR.r0||trR(trAt(site[0],site[1]))];svApply(sv);trWarm(1e5);
  // ---- a ramp's fabricator killed while wild ones are about stays dead
  TR.t=0;run(.1);const k=nests.length,h0=thCalc();trIn(()=>hurt(nests.find(n=>!n.terr),1e9,'gun'));o.ramp=[k,nests.length,thCalc()-h0];
  // ---- the switch
  omSet('terr',false);TR.t=0;run(.1);o.off=TR.p.length;omSet('terr',true);run(.1);trWarm(1e5);TR.t=0;run(.1);o.on=TR.p.length;
  go(15);P.pitch=.05;chTick();TR.t=0;run(6);tod0=.3-time/GRS.daylen;return o});
 await pic('2_guards');
 const v=await pg.evaluate(()=>{const o={},p=site[2],n=TR.p.find(n=>n.x===p[0]&&n.y===p[1]);
  enemies=[];n.g=99;P.y=0;go(14);P.pitch=0;const h=n.hp;for(let i=0;i<10;i++){doAim();fire()}o.zap=h-n.hp;
  minimap();mapToggle(1);MP.x=p[0]-30;MP.y=p[1];MP.z=3;for(let i=0;i<40;i++)mapDraw();o.key=/Its land/.test(mapEl.textContent);return o});
 if(shot)await pg.screenshot({path:shot+'3_map.png'});
 const z=await pg.evaluate(()=>{mapToggle(0);const o={},p=site[2],n=TR.p.find(n=>n.x===p[0]&&n.y===p[1]),k0=inv.kit,f0=ST().fab,l0=LQ.L.length,T0=thCalc();hurt(n,1e9,'gun');TR.t=0;step(1/30);o.kit=inv.kit-k0;o.thr=thCalc()-T0;o.fab=ST().fab-f0;o.lm=LQ.L.length-l0;o.gone=!TR.p.includes(n);o.place=canPlace('wall',p[0]+1,p[1],0);o.seen=trSeen().some(s=>s.p===TR.st[n.terr].p);
  const s=JSON.parse(JSON.stringify(svMake()));svApply(s);TR.t=0;step(1/30);o.stays=!TR.p.some(q=>q.terr===n.terr);o.thr2=thCalc()-T0;END.dead=1;trList();o.core=TR.p.length;newGame();o.fresh=Object.keys(TR.st).length;o.thr0=thCalc();return o});
 // ---- raids: at home from the ramps, with an outpost from its neighbours too; a sleeper wakes, marches in, and goes back to sleep
 const w=await pg.evaluate(()=>{const o={};waveN=0;enemies=[];spawnQ=[];P.x=hq.cx*S;P.z=(hq.cy+9)*S;chTick();trList();const t0=performance.now();trWarm(1e6);o.ms=Math.round(performance.now()-t0);trList();o.sites=Object.values(TR.st).filter(s=>s.p).length;
  const pick=()=>{plan=null;trPlan();const p=plan;plan=null;trRest();return p};{const a=()=>trSeen().length,b=a();trReveal(hq.cx+400,hq.cy,120);trList();const q=TR.q.length;trWarm(1e6);trReveal(hq.cx+400,hq.cy,120);o.rev=[q,a()-b]}let w0=0;for(let i=0;i<30;i++)w0+=pick().filter(n=>n.terr).length;o.home=w0;o.asleep=nests.length;
  const key=Object.keys(TR.st).filter(k=>TR.st[k].p).sort((a,b)=>Math.hypot(TR.st[a].p[0]-hq.cx,TR.st[a].p[1]-hq.cy)-Math.hypot(TR.st[b].p[0]-hq.cx,TR.st[b].p[1]-hq.cy))[0],p=TR.st[key].p,wl=mk('wall',p[0]+22,p[1],0);wl.hp=wl.mhp=200;blds.push(wl);grid.set(wl.y*W+wl.x,wl);let c=0;for(let i=0;i<40;i++)if(pick().some(n=>n.terr===key))c++;o.out=c;waveN=9;o.k=pick().length;waveN=0;
  let n;for(let i=0;i<400&&!n;i++){plan=null;trRest();trPlan();n=plan.find(q=>q.terr===key)}o.n0=nests.length;for(let i=0;i<60;i++){waveT=1e6;step(1/30)}o.ready=!!(n.ev&&n.ev.next);
  const s=JSON.parse(JSON.stringify(svMake()));svApply(s);step(1/30);n=nests.find(q=>q.terr===key);o.saved=!!n&&plan.includes(n)&&TR.p.includes(n);const W2=blds.find(b=>b.t==='wall'&&b.x===p[0]+22&&b.y===p[1]);
  startWave();o.q=spawnQ.length;P.dead=1e9;let near=1e9;for(let i=0;i<200*30&&near>45;i++){waveT=1e6;P.dead=1e9;step(1/30);for(const e of enemies)if(e.fam===n.ev.id&&!EN[e.t].fly)near=Math.min(near,Math.hypot(e.x-hq.cx,e.y-hq.cy))}o.near=Math.round(near);o.wall=!W2||W2.dead;P.dead=0;o.fam=enemies.length;
  spawnQ=[];for(const e of enemies)hurt(e,1e9,'gun');for(let i=0;i<120;i++){waveT=1e6;step(1/30)}plan=null;trRest();o.rest=[nests.some(q=>q.terr===key),!!(TR.st[key].ev&&TR.st[key].ev.obs.length)];return o});
 console.log(JSON.stringify([r,q,v,z,w]));
 ck('a radar can reveal them',w.rev[0]>0&&w.rev[1]>0,w.rev);ck('they stand all over',w.sites>=15,[w.sites,w.ms+' ms']);ck('at home only the ramps send raids',w.home===0&&w.asleep===3,[w.home,w.asleep]);ck('near an outpost its neighbours wake too, not always',w.out>3&&w.out<40&&w.k===4,[w.out,w.k]);ck('awake: designs ready, saved',w.ready&&w.saved,[w.ready,w.saved]);
 ck('they take the outpost on the way and reach the ramps',w.wall&&w.near<70,[w.q,w.wall,w.near]);ck('asleep again, with what they learnt',!w.rest[0]&&w.rest[1],w.rest);
 ck('some stand out there, always the same places',r.n>=8&&r.same,[r.n,r.ms+' ms']);ck('land never reaches the plateau map or the core',r.near>=33&&r.core>=100,[r.near,r.core]);ck('home stays as it was',r.home[0]===0,r.home);ck('appears near you',r.live,[r.dist,r.r0]);
 ck('guards only on its land, gone when you leave',q.out===0&&q.in[0]>0&&q.in[1]>0&&q.gone===0,[q.out,q.in,q.gone]);ck('they attack machines there',q.bite<300,q.bite);ck('no building on the fabricator, building on the land works',/fabricator/.test(q.err)&&!/fabricator|Occupied|Rock/.test(q.free||''),q.err);
 ck('grows slowly, not while under fire, to a limit',q.grow[1]-q.grow[0]>6&&q.grow[1]-q.grow[2]<.01&&q.grow[2]<=q.grow[1]+.01&&q.max===30,[...q.grow,q.max]);ck('saved',q.sv[0]&&q.sv[1]<1&&q.sv[2],[...q.sv,q.size]);ck('older saves: not where you built',!q.old[0],q.old);
 ck('ramp fabricators still fall, +3 Threat',q.ramp[1]===q.ramp[0]-1&&q.ramp[2]===3,q.ramp);ck('switch',q.off===0&&q.on>0,[q.off,q.on]);ck('the Zapper reaches it',v.zap>0,v.zap);ck('map key',v.key);
 ck('destroyed: parts, metal, free land, for good',z.kit>=3&&z.fab===1&&z.lm>0&&z.gone&&!/fabricator|Occupied|Rock/.test(z.place||'')&&!z.seen&&z.stays,[z.kit,z.lm]);ck('raises Threat for good, not in a new game',z.thr>=3&&z.thr<=6&&z.thr2===z.thr&&z.thr0===6,[z.thr,z.thr2,z.thr0]);ck('gone with the core, fresh in a new game',z.core===0&&z.fresh===0,[z.core,z.fresh]);
 ck('no errors',!errs.length,errs.slice(0,4));await b.close();srv.close();process.exit(fail?1:0)});
