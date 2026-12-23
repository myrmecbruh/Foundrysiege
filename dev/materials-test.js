// steel, region materials and their parts (v2.0): recipes, furnace setting, resin in generators, drilling, saves, blueprints, looks.
// usage: node dev/materials-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1100,height:640}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;tier=3;const o={},far=()=>{P.x=(hq.cx-9)*S;P.z=(hq.cy+16)*S};far();
  const mk=(t,n)=>{let f=null;for(let a=0;a<400&&!f;a++)f=place(t,hq.cx+7+(a%8)*2+n*0,hq.cy+5+(a/8|0)*3,0,true);f.ghost=0;f.paid=1;f.hp=f.mhp;for(const m of f.mods){m.ghost=0;m.paid=1}frameCalc(f);return f};
  const run=(f,s)=>{for(let i=0;i<s*30;i++){pf=1;f.npf=1;const _=time;frameUpd(f,1/30);time=_+1/30}};
  // furnace: plates by default, then steel, then resin
  const sm=mk('smelter',0),need=(b,st)=>{b.st={...st}};window.sm=sm;need(sm,{io:5});run(sm,8.2);o.plate=[sm.st.io,sm.st.fe];
  setOpt(sm,'fu','steel');need(sm,{fe:10,coal:4,io:2});const uses=[...frameUses(sm)].sort();run(sm,8.2);o.steel=[sm.st.fe,sm.st.coal,sm.st.steel,sm.st.io,uses];o.takes=[frameTakes(sm,'coal'),(()=>{need(sm,{fe:9});return[frameTakes(sm,'fe'),frameTakes(sm,'coal')]})()];
  need(sm,{fe:1,coal:1});run(sm,8);o.short=sm.st.steel||0;setOpt(sm,'fu','resin');need(sm,{sap:4});run(sm,8.2);o.resin=[sm.st.sap||0,sm.st.resin];o.panel=/Furnace makes/.test(framePanel(sm))&&/Resin fuel/.test(framePanel(sm));o.screen=scrGoods(sm)[0].k;o.bar=pgItem(sm,sm.mods.find(m=>m.k==='furnace'));
  // assembler: the five new recipes
  const as=mk('asm',1);o.rec={};REC.forEach((q,i)=>{if(!MADE.includes(q.out))return;setOpt(as,'ar',i);as.st={...q.in};run(as,q.tm*2.2);o.rec[q.out]=[as.st[q.out]||0,Object.keys(as.st).length]});o.old=REC.slice(0,8).map(q=>q.out).join();
  // generator: resin first, twice as long
  const ge=mk('gen',2),burn=st=>{ge.st={...st};const m=ge.mods.find(m=>m.k==='gencore');m.fuel=0;m.p=0;let s=0,po=0;for(let i=0;i<30*60;i++){ge.npf=1;frameUpd(ge,1/30);if(ge.fsup>0){s+=1/30;po=ge.fpol}}return[Math.round(s*10)/10,ge.fsup,po]};o.gen=[burn({coal:2}),burn({resin:2}),(()=>{ge.st={coal:1,resin:1};ge.mods.find(m=>m.k==='gencore').fuel=0;frameUpd(ge,1/30);return Object.keys(ge.st).join()})()];
  // a drill digs whatever deposit it stands on
  o.dig={};const nd=nodes.find(n=>{const q=ore.get(n[1]*W+n[0]);return q&&!grid.get(n[1]*W+n[0])});const save=ore.get(nd[1]*W+nd[0]);let mi=null;for(const k of RAWS){ore.set(nd[1]*W+nd[0],{t:k,a:3000});if(!mi){mi=place('miner',nd[0],nd[1],0,true);mi.ghost=0;for(const m of mi.mods){m.ghost=0;m.paid=1}}frameCalc(mi);mi.st={};run(mi,2.2);o.dig[k]=mi.st[k]||0}ore.set(nd[1]*W+nd[0],save);remove(mi);
  // HQ takes them; the stock list only shows what you have
  inv.steel=0;const h0=hqPanel();inv.steel=5;inv.sap=3;o.hq=[/Steel/.test(h0.split('Workbench')[0]),/alt="Steel"/.test(hqPanel()),/alt="Sap"/.test(hqPanel())];
  // save and load, blueprint settings
  setOpt(sm,'fu','steel');sm.st={steel:3};const at=[sm.x,sm.y],sv=JSON.stringify(svMake());svApply(JSON.parse(sv));const s2=cellB(...at);window.sm=s2;o.save=[s2.fu,s2.st.steel,inv.steel];o.bp=BP_SET.includes('fu');o.name=bpSuggest({m:s2.mods.map(m=>[m.k]),set:{fu:'steel'}},'');
  const old=JSON.parse(sv);for(const q of old.world.blds)if(q&&q.fu)delete q.fu;svApply(old);const s3=cellB(...at);s3.st={io:3};let e=0;try{frameCalc(s3);run(s3,8.2)}catch(x){e=x.message}o.oldsave=[s3.st.fe||0,e];window.sm=s3;setOpt(s3,'fu','steel');
  o.look=MATS.map(k=>[ITK[k]&&txOK(ITK[k].slice(0,-1)),FAB_H[k]>.5,SCR_CELL.includes(k)].every(Boolean));o.scr2=txOK('scr2');return o});
 console.log(JSON.stringify(r));const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 ck('plates as before',eq(r.plate,[3,2]),r.plate);ck('steel: 2 iron plates + 1 coal',eq(r.steel.slice(0,4),[6,2,2,2])&&eq(r.steel[4],['coal','fe']),r.steel);ck('one ingredient cannot lock out the other',eq(r.takes,[true,[false,true]]),r.takes);ck('nothing from too little',r.short===0);
 ck('resin: 2 sap',eq(r.resin,[0,2]),r.resin);ck('panel, screen and bar say so',r.panel&&r.screen==='resin'&&r.bar==='resin',[r.panel,r.screen,r.bar]);ck('five new assembler recipes',Object.keys(r.rec).length===5&&Object.values(r.rec).every(v=>eq(v,[1,1])),r.rec);ck('old recipes keep their places',r.old==='am,ic,rod,gear,wire,arm,kit,motor',r.old);
 ck('resin lasts twice as long as coal, same power, half the pollution',Math.abs(r.gen[1][0]-2*r.gen[0][0])<.3&&r.gen[0][2]>r.gen[1][2]&&r.gen[2]==='coal',r.gen);ck('drills dig all six',Object.values(r.dig).every(v=>v===1),r.dig);ck('HQ stock',eq(r.hq,[false,true,true]),r.hq);
 ck('saved and back',eq(r.save,['steel',3,5]),r.save);ck('older saves keep making plates',r.oldsave[0]===2&&!r.oldsave[1],r.oldsave);ck('blueprints keep the setting',r.bp&&/Steel/.test(r.name),r.name);ck('every item has a model, height and screen picture',r.look.every(Boolean)&&r.scr2,r.look);
 if(shot){await pg.evaluate(()=>{for(const c of[...document.querySelectorAll('.toast')])c.remove();enemies=[];sel=null;tod0=.2-time/480;const X=hq.cx-22|0,Y=hq.cy+12|0;for(let j=-6;j<9;j++)for(let i=-3;i<12;i++){const q=grid.get((Y+j)*W+X+i);if(q&&q!==hq)remove(q);rock.set((Y+j)*W+X+i,0)}
   for(let j=0;j<2;j++)for(let i=0;i<7;i++){const q=place('belt',X+i+j*.0,Y+j*2,0,true);if(q){q.it=MATS[j*6+i]||'core';q.p=.5}}
   const t=place('smelter',X+1,Y-3,1,true);if(t){t.ghost=0;for(const m of t.mods){m.ghost=0;m.paid=1}setOpt(t,'fu','steel');t.st={fe:9,coal:4,steel:3};t.npf=1;t.mods.find(m=>m.k==='furnace').p=.8}
   P.x=(X+3.4)*S;P.z=(Y+4.2)*S;P.y=0;P.yaw=0;P.pitch=-.55;paused=true;uiT=0;window.__stop=0;requestAnimationFrame(frame)});await pg.waitForTimeout(6000);await pg.screenshot({path:shot+'_belts.png'});
  await pg.evaluate(()=>{window.__stop=1;P.pitch=-.05;P.z-=1.5*S;for(const k of MATS)inv[k]=12;window.__stop=0;requestAnimationFrame(frame)});await pg.waitForTimeout(4000);await pg.evaluate(()=>{window.__stop=1;infoB=blds.find(b=>b.fu==='steel');lastInfo='';renderInfo()});await pg.waitForTimeout(1500);await pg.screenshot({path:shot+'_furnace.png'});
  await pg.evaluate(()=>{infoB=hq;lastInfo='';renderInfo()});await pg.waitForTimeout(1500);await pg.screenshot({path:shot+'_hq.png'})}
 ck('no errors',!errs.length,errs.slice(0,3));await b.close();srv.close();process.exit(fail?1:0)});
