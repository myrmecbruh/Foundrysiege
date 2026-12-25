// The endings: the enemy core (place, land, wells, guards, lashes, falling), its card, saving.
// usage: node dev/endings-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1200,height:675}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>window.__hold?0:r(c)});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:180000});
 const pic=async n=>{if(!shot)return;const u=await pg.evaluate(()=>{render(time,.03);render(time,.03);return gl.canvas.toDataURL('image/jpeg',.9)});fs.writeFileSync(shot+n+'.jpg',Buffer.from(u.split(',')[1],'base64'))};
 const r=await pg.evaluate(()=>{window.__hold=1;document.getElementById('go').click();const o={};
  // ---- where it is, over many maps
  const far=[],near=[];for(let s=1;s<300;s++){const c=coreSpot(s*7717,0);far.push(Math.hypot(c[0]-HW/2,c[1]-HH/2)*S)}o.far=[Math.min(...far),Math.max(...far)].map(Math.round);
  const c=coreAt();P.x=(c[0]+30)*S;P.z=(c[1]+34)*S;chTick();let bad=0;for(let y=-26;y<=26;y++)for(let x=-26;x<=26;x++)if(Math.hypot(x,y)<26){const X=Math.floor(c[0])+x,Y=Math.floor(c[1])+y;if(rock.get(Y*W+X)||ore.get(Y*W+X)||plK(X,Y)===1||plK(X,Y)===4||Math.abs(gY(X*S,Y*S)+PL.H)>.01)bad++}o.bad=bad;
  {const k0=mapSeed,b0=[];for(let s=1;s<=12;s++){mapSeed=s*99991;const q=coreAt();let n=0;for(let j=-1;j<1;j++)for(let i=-1;i<1;i++)for(const m of rgMarks(Math.floor(q[0]/CS)+i,Math.floor(q[1]/CS)+j))if(m.wall&&[...rgTiles(m)].some(t=>coreOff(t[0],t[1])<26))n++;b0.push(n)}mapSeed=k0;rgFresh();o.many=b0}o.parts=CORE.p.length;o.model=!!FOE.K['core_s'+coreLook()];{const k0=mapSeed,n={};for(let s=1;s<=300;s++){mapSeed=s*7717;const v=coreLook();n[v]=(n[v]||0)+1}mapSeed=k0;o.looks=n;o.set=[...'abc'].map(v=>{CORE.look=v;coreDraw();return['core_s','core_o','well'].every(k=>FOE.K[k+v])&&!CORE_SET[v]});CORE.look=0}step(1/30);o.known=END.known;o.marks=endMarks().length;
  tod0=.3-time/GRS.daylen;P.y=0;P.yaw=Math.atan2(P.x-c[0]*S,P.z-c[1]*S);P.pitch=.1;zapDraw=()=>{};return o});
 await pg.waitForTimeout(500);await pic('1_shut');
 const q=await pg.evaluate(()=>{const o={},c=coreMain(),run=s=>{for(let i=0;i<s*30;i++){step(1/30)}};
  // ---- shut: nothing hurts it; its wells can be hurt, and zapped by hand
  coreIn(()=>hurt(c,500,'gun'));o.shut=c.hp===CORE.hp;const w=CORE.p.find(q=>q.core===2);P.x=w.cx*S+12;P.z=w.cy*S;P.yaw=PI/2;P.pitch=.05;const h0=w.hp;doAim();fire();o.zap=h0-w.hp;
  // ---- a turret sees it
  const f=mk('fr1',Math.floor(w.cx)+8,Math.floor(w.cy),0);o.sees=coreIn(()=>{f.cx=w.cx+8;f.cy=w.cy;return findTarget(f,15,'near',2)})===w;
  // ---- it wakes and defends itself
  P.dead=0;P.hp=1e9;hurtPlayer=d=>{o.hurt=(o.hurt||0)+d};run(45);o.guards=enemies.filter(e=>e.gd).length;o.nestsClean=nests.every(n=>!n.core);
  // guards bite what is built there
  const wl=mk('wall',Math.floor(c.cx)+14,Math.floor(c.cy)+3,0);wl.hp=wl.mhp=400;blds.push(wl);grid.set(wl.y*W+wl.x,wl);const hp=wl.hp;P.dead=9e9;run(40);o.bite=[hp,wl.dead?0:Math.round(wl.hp)];if(!wl.dead)destroy(wl,true);P.dead=0;
  o.place=canPlace('wall',Math.floor(c.cx),Math.floor(c.cy),0);
  // ---- save and load, a well down
  const u=CORE.p.find(q=>q.core===2);hurt(u,1e6,'gun');o.left=coreWells();const s=JSON.parse(JSON.stringify(svMake()));END=endNew();coreMake();svApply(s);o.saved=[coreWells(),END.known,CORE.p.length];
  const old=JSON.parse(JSON.stringify(s));delete old.world.ending;delete old.world.terrain.ck;const cc=coreSpot(mapSeed,0);old.world.blds.push({t:'wall',x:Math.floor(cc[0])+3,y:Math.floor(cc[1]),d:0});svApply(old);o.old=[CORE.k,coreWells(),END.known];svApply(s);o.k=CORE.k;return o});
 const v=await pg.evaluate(()=>{const o={},c0=coreAt();P.x=(c0[0]+22)*S;P.z=(c0[1]+26)*S;P.yaw=Math.atan2(P.x-c0[0]*S,P.z-c0[1]*S);P.pitch=.12;P.hp=1e9;chTick();if(!nests.length)addNest();enemies=[];
  for(const w of CORE.p.filter(q=>q.core===2))hurt(w,1e6,'gun');o.wells=coreWells();for(let i=0;i<90;i++)step(1/30);return o});await pic('2_opening');
 await pg.evaluate(()=>{for(let i=0;i<150;i++)step(1/30)});await pic('3_open');
 const z=await pg.evaluate(()=>{const o={},c=coreMain();hurt(c,500,'gun');o.hp=c.hp;CORE.g=0;step(1/30);o.g=enemies.length;hurt(c,1e6,'gun');o.dead=[END.dead,nests.length,enemies.filter(e=>!e.dead).length,Math.round(waveT)];o.lm=LQ.L.length;for(let i=0;i<75;i++)step(1/30);return o});await pic('4_dying');
 const y=await pg.evaluate(()=>{const o={};for(let i=0;i<240&&!over;i++)step(1/30);o.over=over;o.card=document.querySelector('#ov h1').textContent;o.sv=svRead().world.ending;return o});if(shot)await pg.screenshot({path:shot+'5_card.png'});
 const e=await pg.evaluate(()=>{document.getElementById('go').click();const o={over,shown:$('ov').style.display};for(let i=0;i<60;i++)step(1/30);o.p=CORE.p.length;waveT=.01;step(1/30);o.next=[nests.length,spawnQ.length>0];const s=svMake();svApply(JSON.parse(JSON.stringify(s)));o.again=[END.dead,CORE.p.length];
  newGame();o.fresh=[END.dead,CORE.p.length];win();o.up=[END.known,over];hud();o.goal=$('goal').textContent;return o});
 console.log(JSON.stringify([r,q,v,z,y,e]));
 ck('about 1.2 km out',r.far[0]>1000&&r.far[1]<1400,r.far);ck('flat and clear round it',r.bad===0,r.bad);ck('no landmark reaches in, 12 maps',r.many.every(n=>!n),r.many);ck('core and three wells, model there',r.parts===4&&r.model);ck('three looks, spread over the maps',r.set.every(x=>x)&&[...'abc'].every(v=>r.looks[v]>60),r.looks);ck('known once you are near',r.known===1&&r.marks===1);
 ck('shut while wells stand',q.shut);ck('the Zapper and turrets reach a well',q.zap>0&&q.sees,q.zap);ck('sends guards and lashes out',q.guards>3&&q.hurt>0&&q.nestsClean,[q.guards,q.hurt]);ck('they attack what is built there',q.bite[1]<q.bite[0],q.bite);ck('no building on it',/core/.test(q.place),q.place);
 ck('saved',q.left===2&&q.saved.join()==='2,1,3'&&q.k===0,q.saved);ck('older saves: it goes where nothing is built',q.old[0]>0&&q.old[1]===3,q.old);
 ck('opens when the last well falls',v.wells===0&&z.hp===29500,z.hp);ck('its fall darkens everything',z.dead.join()==='1,0,0,1200'&&z.lm>0,z.dead);ck('the card, and on in the same world',y.over&&/dark/.test(y.card)&&y.sv.dead===1&&!e.over&&e.shown==='none',y.card);
 ck('new fabricators come later',e.next[0]>0&&e.next[1],e.next);ck('stays destroyed, fresh in a new game',e.again.join()==='1,0'&&e.fresh.join()==='0,4');ck('the Uplink finds it',e.up.join()==='1,false'&&/Enemy core/.test(e.goal),e.goal);
 ck('no errors',!errs.length,errs.slice(0,4));await b.close();srv.close();process.exit(fail?1:0)});
