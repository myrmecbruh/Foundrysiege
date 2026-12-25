// flamethrower (v2.27): fuel, cone, burning on, walls, enemies' armour, loading by hand, saves, look. usage: node dev/flame-test.js [game dir] [screenshot prefix] [day|night]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3],night=process.argv[4]==='night';
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:960,height:540}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&!/GPU stall|GL Driver|willReadFrequently/.test(m.text()))errs.push(m.text().slice(0,400))});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' '+JSON.stringify(x):''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>window.__hold?0:r(c);const p=performance.now.bind(performance);performance.now=()=>window.__now??p()});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load')&&ZH.ok&&ZH.tex.mz_jet&&ZH.tex.scorch&&EF.ok,null,{timeout:120000});
 const r=await pg.evaluate(night=>{window.__hold=1;document.getElementById('go').click();window.__now=performance.now();const o={};tier=3;P.hp=1e9;enemies=[];spawnQ=[];waveT=1e9;tod0=(night?.75:.2)-time/GRS.daylen;
  let s=null;for(let r=14;r<46&&!s;r++)for(let k=0;k<r*6&&!s;k++){const a=k/(r*6)*6.283,X=Math.round(hq.cx+Math.cos(a)*r),Y=Math.round(hq.cy+Math.sin(a)*r);let ok=true;for(let j=-6;j<=6&&ok;j++)for(let i=-3;i<=8&&ok;i++){const c=(Y+j)*W+X+i;ok=!grid.get(c)&&!rock.get(c)&&!ore.get(c)&&!nodeB.has(c)&&Math.abs(gY((X+i)*S,(Y+j)*S)-gY(X*S,Y*S))<.6&&Math.hypot(X+i-hq.cx,Y+j-hq.cy)>9}if(ok)s=[X,Y]}
  o.spot=s;if(!s)return o;const place_=(t,x,y,mods)=>{const f=place(t,x,y,0,true);f.ghost=0;f.paid=1;f.hp=f.mhp;for(const[k,c,cd]of mods)f.mods.push({k,vx:c.map(v=>canon(f,...v)),face:cd?cdir(f,cd):-1,p:0});for(const m of f.mods){m.ghost=0;m.paid=1}frameCalc(f);return f};
  const top=[[0,0,1],[1,0,1],[0,1,1],[1,1,1]],MODL=[['in',[[0,0,0]],'back'],['power',[[1,0,0]],'back'],['flame',top]];const f=window.__f=place_('fr1',s[0],s[1],MODL),m=window.__m=f.mods.find(q=>q.k==='flame');
  o.fit=modFit({...f,mods:[]},'flame',top.map(v=>canon(f,...v)),-1);const _ue=updEnemy;let walk=false;
  window.foe=(dx,dy,t='crawl')=>{spawn(t,{cx:f.cx+dx,cy:f.cy+dy});const e=enemies[enemies.length-1];e.x=f.cx+dx;e.y=f.cy+dy;e.hp=e.mhp=1e5;e.hd=Math.PI;return e};
  powerStep=(dt,sup)=>{for(const b of blds)b.npf=1;return{sup,dem:0}};moveTo=()=>{};bite=()=>{};
  window.tick=(n,dt=1/30)=>{for(let i=0;i<n;i++){__now+=dt*1000;step(dt)}};window.pic=()=>{render(time,.0333);return gl.canvas.toDataURL('image/jpeg',.92)};
  // no fuel: it says so and does nothing
  let a=foe(3,0);tick(60);o.dry=[a.hp===1e5,vmIdle(f,m),raidGuard()];
  // fuel: everything in the cone, nothing beside or beyond it
  enemies=[];a=foe(4,0);const c=foe(5.2,.6),d=foe(2,3.6),e=foe(7.4,0);f.pri='near';f.st.resin=10;const s0=fltS(m);tick(30);const h0=a.hp;tick(300);o.dps=(h0-a.hp)/10;o.cone=[c.hp<1e5,d.hp===1e5,e.hp===1e5];o.used=10-(f.st.resin||0)+-m.fuel/TUR.flame.fuel;o.fpw=f.fpw;o.guard=raidGuard();
  // goes on burning, then stops
  f.st={};m.fuel=0;tick(5);const h1=a.hp;tick(90);const h2=a.hp;tick(60);const h3=a.hp;tick(60);o.after=[h1-h2,a.hp===h3||h3-a.hp<8,a.burn<=0];
  // idle: no fuel spent without enemies
  enemies=[];f.st={resin:5};tick(120);o.idle=[f.st.resin+(m.fuel>0?1:0),m.on];
  // a wall in between blocks it, and flames that reach a neighbour do not go through one either
  enemies=[];const tall=place_('fr5',s[0]+2,s[1],[['store',[[0,0,0],[1,0,0],[0,1,0],[1,1,0]]],['store',top],['store',top.map(v=>[v[0],v[1],2])],['store',top.map(v=>[v[0],v[1],3])]]);a=foe(4.4,0);tick(60);o.wall=[a.hp===1e5,f.blk];tall.up=0;remove(tall);tick(30);o.clear=a.hp<1e5;
  // armour of the evolved kinds does not help against fire
  {enemies=[];const g=EN[a.t].g;const id=evNew((EV_OLD[0]||[]).map(()=>.9),'');const q={t:id,x:0,y:0,hp:1e5,mhp:1e5};const x=[];for(const k of['gun','arc','fire','burn']){const h=q.hp;hurt(q,100,k);x.push(Math.round(h-q.hp))}o.armour=x}
  // flyers and fabricators
  enemies=[];f.st={resin:20};const fl=foe(3,1,'fly');tick(40);o.fly=fl.hp<1e5;enemies=[];const n={nest:1,cx:f.cx+4,cy:f.cy,x:f.x+4,y:f.y,hp:900,mhp:900};nests.push(n);tick(40);o.nest=n.hp<900;nests.splice(nests.indexOf(n),1);
  // by hand, by belt, and in the lists
  f.st={};pack.resin=7;o.needs=frameNeedsWork(f);modWeld(f,.17);modWeld(f,.17);o.hand=[f.st.resin,pack.resin||0,frameNeedsWork(f)];o.takes=[frameTakes(f,'resin'),frameTakes(f,'am')];inv.resin=0;
  o.menu=BM_FAM.find(q=>q.n==='Defence').k;o.name=bpSuggest({fr:'fr1',m:f.mods.map(q=>[q.k,q.vx,null]),set:{}});o.threat=thOf(f);o.panel=/Fuel for/.test(framePanel(f))&&/Nearest/.test(framePanel(f));o.look=[!!TXR.tex.flame,[0,1,2].every(i=>!!TXR.vao['flame'+i])];
  m.fuel=1.5;const q=svNewB(JSON.parse(JSON.stringify((svRefs(),svB(f)))));o.save=[q.st.resin,q.mods.find(k=>k.k==='flame').fuel,Object.keys(q.mods.find(k=>k.k==='flame')).join()];
  o.err=[FLT.err,MF.err];return o},night);
 ck('a free spot',!!r.spot);ck('fits where a gun fits',r.fit===null,r.fit);ck('no fuel: no fire, and it says why',r.dry[0]&&/no resin fuel/.test(r.dry[1])&&/No loaded turret/.test(r.dry[2]),r.dry);
 ck('about 84 a second with the burning',Math.abs(r.dps-84)<9,r.dps);ck('hits all in the cone, none beside or beyond',r.cone.every(Boolean),r.cone);ck('a resin fuel lasts 2 s',Math.abs(r.used-5.5)<.8,r.used);ck('2 MW, and counts as a turret',r.fpw===2&&r.guard==='',[r.fpw,r.guard]);
 ck('burns on for 4 s, then stops',r.after[0]>=34&&r.after[0]<=56&&r.after[1]&&r.after[2],r.after);ck('no fuel spent while idle',r.idle[0]===5&&!r.idle[1],r.idle);ck('a tall machine blocks it',r.wall[0]&&r.wall[1],r.wall);ck('and lets it through once gone',r.clear);ck('armour weakens guns or lightning, not fire',r.armour[2]===100&&r.armour[3]===100&&(r.armour[0]<100||r.armour[1]<100),r.armour);
 ck('flyers and fabricators burn',r.fly&&r.nest,[r.fly,r.nest]);ck('the Zapper loads it',r.needs&&r.hand[0]===7&&r.hand[1]===0&&!r.hand[2],r.hand);ck('belts bring resin, not ammo... unless something uses it',r.takes[0],r.takes);ck('menu, name, Threat, panel',r.menu[1]==='flame'&&/Flame turret/i.test(r.name)&&r.threat===0&&r.panel,[r.menu,r.name,r.threat,r.panel]);ck('model and pictures',r.look.every(Boolean),r.look);ck('saved with its fuel',r.save[0]===7&&r.save[1]===1.5,r.save);
 const save=async(n,js)=>{const u=await pg.evaluate(js);fs.writeFileSync(`${shot}-${n}.jpg`,Buffer.from(u.split(',')[1],'base64'))};
 if(shot){await pg.evaluate(()=>{window.stand=(...a)=>window.camAt=a;window.pic=()=>{const[X,Y,Z,x,y,z]=camAt;P.x=X;P.y=Y;P.z=Z;lookTo(x,y,z);render(time,.0333);return gl.canvas.toDataURL('image/jpeg',.92)};window.lookTo=(x,y,z)=>{const e=eye();P.yaw=Math.atan2(e[0]-x,e[2]-z);P.pitch=Math.atan2(y+gY(x,z)-e[1],Math.hypot(x-e[0],z-e[2]));doAim()};enemies=[];nests.length&&0;WFX.a=[];setTool('gun');__f.st={resin:20};__m.fuel=2;stand(__f.cx*S+2.5,0,__f.cy*S+4.2,__f.cx*S+.3,2,__f.cy*S)});
  await save('idle',()=>{tick(3);for(let i=0;i<4;i++)pic();return pic()});
  await pg.evaluate(()=>{foe(4,.3);foe(4.8,-.5);foe(5.3,.6,'brute');stand(__f.cx*S+3,0,__f.cy*S+9,__f.cx*S+5.4,1.4,__f.cy*S)});
  await save('fire',()=>{for(let i=0;i<45;i++){tick(1);pic()}return pic()});
  await save('front',()=>{stand(__f.cx*S-3.6,.8,__f.cy*S+3.2,__f.cx*S+5,1.6,__f.cy*S);for(let i=0;i<6;i++){tick(1);pic()}return pic()});
  await save('after',()=>{__f.st={};__m.fuel=0;stand(__f.cx*S+6,0,__f.cy*S+7,__f.cx*S+10,1,__f.cy*S);for(let i=0;i<40;i++){tick(1);pic()}return pic()})}
 const er=await pg.evaluate(()=>[FLT.err,MF.err,WK.err,FG.err].filter(Boolean));ck('no errors',!errs.length&&!er.length,[...new Set(errs)].slice(0,4).concat(er));console.log(fail?fail+' FAILED':'PASS');await b.close();srv.close();process.exit(fail?1:0)});
