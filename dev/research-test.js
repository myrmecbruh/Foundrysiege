// research and the Lab: locks, artifacts from ruins, handing one over, parts by belt, what packages give, tiers and free picks, stopping, saves, games from before it, the screen.
// usage: node dev/research-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const T0=Date.now();const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:960,height:540}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.text().startsWith('# '))console.log(m.text(),((Date.now()-T0)/1000|0)+' s');if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&lab`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});

 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();const o={};
  window.run=(s,f)=>{for(let i=0;i<s*10;i++){waveT=999;enemies=[];step(1/10);if(f&&f())return i/10}return s};
  window.O=[Math.floor(hq.cx+16),Math.floor(hq.cy-2)];for(let j=-9;j<=9;j++)for(let i=4;i<=26;i++)rock.set(Math.floor(hq.cy+j)*W+Math.floor(hq.cx+i),0);
  window.mkL=()=>{const f=place('fr4',O[0],O[1],1,true);f.ghost=0;f.paid=1;f.hp=f.mhp;const[nx,ny]=fdim(f);let vx=null;for(const q of MOD.lab.or)for(let x=0;x<nx&&!vx;x++)for(let y=0;y<ny&&!vx;y++){const v=q.map(c=>[c[0]+x,c[1]+y,c[2]]);if(!modFit(f,'lab',v,-1))vx=v}const has=new Set(vx.map(v=>v.join()));let fr=null;for(let x=0;x<nx;x++)for(let y=0;y<ny;y++)if(!has.has([x,y,0].join())&&portFaces(f,[x,y,0]).length)fr=[x,y,0];
   f.mods.push({k:'lab',vx,face:-1,ghost:0,paid:1,wp:1,p:0},{k:'power',vx:[fr],face:portFaces(f,fr)[0],ghost:0,paid:1,wp:1,p:0});frameCalc(f);orderDirty=true;return f};
  const away=()=>{P.x=(hq.cx-60)*S;P.z=hq.cy*S};window.near=f=>{P.x=f.cx*S+5;P.z=f.cy*S;P.y=0;P.dead=0};window.go=(f,k)=>{const ok=lbStart(k);f.st={...LB_C[LBP[k].r].in};run(500,()=>LB.done[k]);return ok&&!!LB.done[k]};
  // the user's shape: in the frame two long and two high only, eight ways
  o.fit=Object.keys(FR).map(t=>{const f=place(t,O[0],O[1],1,true);f.ghost=0;const[nx,ny,nz]=fdim(f);let n=0;for(const q of MOD.lab.or)for(let x=0;x<nx;x++)for(let y=0;y<ny;y++)for(let z=0;z<nz;z++)if(!modFit(f,'lab',q.map(c=>[c[0]+x,c[1]+y,c[2]+z]),-1))n++;destroy(f,true);return n});o.shape=[MOD.lab.v.length,new Set(MOD.lab.or.map(q=>JSON.stringify(MODNORM(q)))).size];
  // locks
  const L=()=>['lab','drill','flame','turb','sep','harm','radar','bay','works','battery'].filter(k=>!modLock(k)).join();tier=1;o.l1=L();tier=2;o.l2=L();tier=1;o.lockMsg=modLock('flame');o.up=upLock('drill');
  // ruins: first pod, second pod, ship, outposts
  const m=(k,i)=>({ru:k,key:i+',90',parts:[[k,900,900,8,0]]}),_r=ruAt;ruAt=()=>[900,0,900];o.loot=[];const got={};pack={};for(const[i,k]of['podA','podB','wrB','poA','poB','poC','wrA','poA','poB','wrC','poC','poA','poB','poC','poA'].entries()){const c=ruLoot(m(k,50+i)),a=Object.keys(c).find(k=>ART[k]);o.loot.push([k,a||'',Object.keys(c).filter(k=>RUI[k]).length]);if(a)got[a]=(got[a]||0)+1;ruOpen(m(k,50+i));pack={};CW.P=[]}
  o.got=got;o.want=Object.fromEntries(Object.keys(LB_T).map(t=>[t,LB_K.filter(k=>LBP[k].t===t).length]));o.nEq=EQ_K.length;o.nP=LB_K.length;o.noEq=Object.keys(EQ.kn).length;ruAt=_r;
  // a Lab: nothing before the artifact is there
  lbClear();tier=1;const f=window.F=mkL();run(1);o.panel0=[/No package picked/.test(framePanel(f)),lbWhy('survey'),lbWhy('sight'),vmIdle(f,f.mods[0])];away();pack={armap:1};run(1);o.far=[pack.armap,LB.in.armap||0];near(f);run(1);o.hand=[pack.armap||0,LB.in.armap,lbWhy('survey'),lbWhy('legs')];
  lbStart('survey');o.cur=[LB.cur.k,LB.in.armap,Object.keys(lbLacks()).join(),lbWhy('legs')];f.st={motor:12,ic:20,steel:5};run(2);o.part=[LB.cur.have.motor,LB.cur.have.ic,f.st.steel,LB.cur.p,f.mods[0].on];o.takes=[frameTakes(f,'motor'),f.fx.cap];f.st.motor=20;const t=run(300,()=>LB.done.survey);o.time=t;o.rest=f.st.motor;
  o.survey=[EQ.kn.eqspot,EQ.kn.eqprosp,EQ.kn.eqdrill||0,BOON.map,LB.cur];o.bench=(eqBench(),['eqspot','eqdrill'].map(k=>Object.keys(WB).includes(k)));
  // stopping gives all back
  pack={};LB.in.ardrill=LB.out.ardrill=1;lbStart('deep');f.st={motor:7};run(1);pack={};lbStop(f);o.stop=[LB.cur,LB.in.ardrill,LB.out.ardrill,pack.motor];go(f,'deep');o.deep=[upLock('drill'),!!upLock('press'),BOON.drill];
  // tiers and free picks
  o.t1=lbWhy('sight');LB.in.armap=1;o.t1b=lbWhy('sight');tier=2;LB.in.armap=0;o.free=[lbFree(),lbWhy('sight')];const rad=!!modLock('radar');go(f,'sight');o.used=[lbFree(),rad,modLock('radar')];tier=3;o.free3=lbFree();
  // an artifact with nothing left in its theme is a free pick
  lbClear();tier=1;for(const k of LB_K)if(LBP[k].t==='armap')LB.done[k]=1;pack={armap:1};near(f);run(1);o.dud=[lbFree(),LB.in.armap,lbWant().includes('armap')];
  // all of them, one after another
  lbClear();tier=3;for(const k of LB_K){LB.in[LBP[k].t]=1;LB.out[LBP[k].t]=1;if(!go(f,k)){o.stuck=[k,lbWhy(k)];break}}o.all=[LB_K.length,LB_K.filter(k=>LB.done[k]).length,lbWant().length,L(),Object.keys(EQ.kn).length];o.boon=Object.values(BOON).filter(v=>v!==1).length;o.loot2=Object.keys(ruLoot(m('poA',99))).join();
  // save half way
  lbClear();EQ.kn={};tier=1;LB.in.arpow=LB.out.arpow=1;lbStart('steam');f.st={motor:20,ic:20};run(30);const s=JSON.parse(JSON.stringify(svMake()));newGame();o.fresh=[LB.cur,Object.keys(LB.done).length,!!modLock('turb')];svApply(s);o.back=[LB.cur&&LB.cur.k,LB.cur&&+LB.cur.p.toFixed(2),!!modLock('turb')];
  // a game from before the Lab
  const old=JSON.parse(JSON.stringify(s));delete old.world.lab;old.world.tier=2;old.world.ruins={got:{'1,1':1,'2,2':1},seen:{'1,1':['podA',0,0],'2,2':['poA',0,0]},art:{argun:1},st:{k:'arrun',p:.5}};old.players[0].equip={kn:{eqspot:1,eqdrill:1},own:{},on:{}};old.players[0].pack={arpow:1};svApply(old);o.oldT=tier;
  o.old=[L(),upLock('drill'),Object.keys(LB.done).sort().join(),Object.keys(EQ.kn).sort().join(),LB.pod,LB.out.arpow,BOON.gun,BOON.run];const s2=JSON.parse(JSON.stringify(svMake()));svApply(s2);o.old2=L()===o.old[0]&&!upLock('drill');return o});
 ck('fits the 1x2x2 frame only',r.fit.join()==='0,0,0,4,0'&&r.shape.join()==='12,8',[r.fit,r.shape]);ck('locked at the start, tier 1 and 2',r.l1==='lab,drill'&&r.l2==='lab,drill,battery',[r.l1,r.l2]);ck('it says why',/Fire line/.test(r.lockMsg.t)&&/Deep drilling/.test(r.up),[r.lockMsg,r.up]);
 ck('first pod gives the Survey glass, later pods goods',r.loot[0][1]==='armap'&&!r.loot[1][1],r.loot.slice(0,2));ck('a ship gives its part and an artifact',r.loot[2][1]&&r.loot[2][2]===1,r.loot[2]);ck('an artifact for every package in the end, no more',Object.keys(r.want).every(t=>r.got[t]===r.want[t])&&r.nP>=12,r.got);ck('ruins teach no recipe themselves',r.noEq===0);
 ck('nothing without an artifact',r.panel0[0]&&/Needs an artifact/.test(r.panel0[1])&&/First: Field/.test(r.panel0[2]),r.panel0);ck('handed over near the Lab only',r.far.join()==='1,0'&&r.hand[0]===0&&r.hand[1]===1&&r.hand[2]===null&&/Needs an/.test(r.hand[3]),[r.far,r.hand]);
 ck('one at a time',r.cur[0]==='survey'&&r.cur[1]===0&&/One package/.test(r.cur[3]),r.cur);ck('takes its parts, waits for the rest',r.part.join()==='12,20,5,0,false',r.part);ck('room for parts',r.takes[0]&&r.takes[1]>=220,r.takes);ck('two minutes at full power',Math.abs(r.time-120)<2,r.time);ck('takes no more than it needs',r.rest===12,r.rest);
 ck('Field survey: two recipes and the map',r.survey.join()==='1,1,0,2,'&&r.bench.join()==='true,false',[r.survey,r.bench]);ck('stopping gives all back',r.stop[0]===null&&r.stop.slice(1).join()==='1,1,7',r.stop);ck('Deep drilling: heavy motors in drills only',r.deep[0]===null&&r.deep[1]&&r.deep[2]===1.25,r.deep);
 ck('second package needs tier 2',/tier 2/.test(r.t1)&&/tier 2/.test(r.t1b),[r.t1,r.t1b]);ck('a free pick a tier',r.free[0]===1&&r.free[1]===null&&r.used[0]===0&&r.used[1]&&r.used[2]===null&&r.free3===1,[r.free,r.used,r.free3]);ck('a spare artifact is a free pick',r.dud.join()==='1,0,false',r.dud);
 ck('all packages can be done',!r.stuck&&r.all[1]===r.nP&&r.all[2]===0&&r.all[4]===r.nEq&&r.boon===6,[r.stuck,r.all,r.boon]);ck('then outposts give goods',r.loot2==='proc,servo,ic',r.loot2);
 ck('a new game starts without',r.fresh[0]===null&&r.fresh[1]===0&&r.fresh[2],r.fresh);ck('saved half way',r.back[0]==='steam'&&r.back[1]>.2&&r.back[1]<.3&&r.back[2],r.back);
 ck('older games keep all they had',r.oldT===2&&r.old[0]==='lab,drill,flame,turb,sep,harm,radar,bay,works,battery'&&r.old[1]===null&&/eqdrill/.test(r.old[3])&&/eqspot/.test(r.old[3])&&r.old[4]===1&&r.old[5]===1&&r.old[6]===1.15&&r.old[7]===1.2&&r.old2,r.old);
 // the screen
 for(const[n,w,h]of[['wide',1280,720],['phone',844,390],['tall',390,844]]){await pg.setViewportSize({width:w,height:h});await pg.waitForTimeout(150);
  const q=await pg.evaluate(()=>{const f=window.F=blds.find(b=>b.mods&&b.mods.some(m=>m.k==='lab'));lbClear();tier=2;LB.done={survey:1,legs:1};LB.in={ardrill:1};LB.out={ardrill:1,argun:1};paused=true;sel=f;hud();lbShow(1);dispatchEvent(new Event('resize'));hud();const b=lbEl.getBoundingClientRect(),g=lbEl.querySelector('.lbg');return[b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,lbEl.querySelectorAll('[data-p]').length,LBU.k,g.clientHeight,g.scrollHeight,g.scrollWidth<=g.clientWidth]});
  ck('screen fits: '+n,q[0]&&q[1]===r.nP&&q[3]>110&&q[5],q);if(shot)await pg.screenshot({path:shot+n+'.png'});
  if(n==='wide'){await pg.click('[data-p=deep]');await pg.click('[data-go]');const c=await pg.evaluate(()=>[LB.cur&&LB.cur.k,!!lbEl.querySelector('[data-stop]')]);ck('picked with a click',c[0]==='deep'&&c[1],c);await pg.keyboard.press('Escape');ck('Escape closes it',await pg.evaluate(()=>!LBU.on&&!!sel&&!OM.open))}}
 ck('no errors',!errs.length,errs.slice(0,3));console.log(fail?'FAIL':'PASS');await b.close();srv.close();process.exit(fail?1:0)});
