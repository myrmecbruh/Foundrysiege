// uses for heavy motor, processor, power cell and ember core (v2.44), relays (v2.52): speed, power, reach, storage, fuel, handing back, saves. Belt motor: dev/beltmotor-test.js. usage: node dev/upgrades-test.js [game dir] [screenshot]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1100,height:640}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' '+JSON.stringify(x):''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;tier=3;waveT=1e9;P.x=hq.cx*S+4;P.z=hq.cy*S+4;pack={};const o={};
  const mk=t=>{let f=null;for(let a=0;a<900&&!f;a++)f=place(t,hq.cx-14+(a%15)*2,hq.cy+6+(a/15|0)*2,0,true);f.ghost=0;f.paid=1;f.hp=f.mhp;for(const m of f.mods){m.ghost=0;m.paid=1}frameCalc(f);return f};
  const run=(f,s)=>{for(let i=0;i<s*30;i++){f.npf=1;pf=1;frameUpd(f,1/30)}},M=(f,k)=>f.mods.find(m=>m.k===k),fit=(f,k)=>setOpt(f,'upg',String(f.mods.indexOf(M(f,k))));
  const pr=mk('press'),make=()=>{pr.st={fe:8};M(pr,'press').p=0;run(pr,1);const w=pr.fpw;run(pr,7.4);return[pr.st.rod,w]};setOpt(pr,'pr','rod');inv.servo=0;fit(pr,'press');o.none=!!M(pr,'press').up;o.p1=make();inv.servo=1;fit(pr,'press');o.left=inv.servo;o.p2=make();o.panel=/take out/.test(framePanel(pr));
  const sv=JSON.stringify(svMake()),at=[pr.x,pr.y];fit(pr,'press');o.back=[pack.servo,M(pr,'press').up,M(pr,'press').mult];fit(pr,'press');modGrind(pr,M(pr,'press'));o.grind=pack.servo;
  const as=mk('asm');inv.proc=2;fit(as,'arm');o.arm=[M(as,'arm').mult,inv.proc];
  const tu=mk('turret'),r0=gunR(tu)*S;fit(tu,'gun');o.gun=[r0,gunR(tu)*S];
  const f=mk('fr1');f.mods.push({k:'battery',vx:[canon(f,0,0,0)],face:-1,p:0,paid:1});frameCalc(f);const b0=f.fx.bat;inv.cell=1;fit(f,'battery');o.bat=[b0,f.fx.bat];M(f,'battery').ko=1;frameCalc(f);o.batKo=f.fx.bat;
  const g=mk('gen'),G=M(g,'gencore');g.st={core:1,coal:9};G.fuel=0;frameUpd(g,1/30);const s1=g.fsup,q1=g.fpol;o.fuel=Math.round(G.fuel);o.gpanel=/Ember core: 9:59/.test(framePanel(g));G.fuel=0;frameUpd(g,1/30);o.gen=[s1,q1,g.fsup,g.fpol>0,g.st.coal,frameUses(g).has('core')];
  // relays: two far out, 8 m more than their reach apart; the first is powered by hand (it stands at the edge of the HQ's reach)
  {const ry=hq.cy|0,at=d=>{let q=null;for(let a=0;a<30&&!q;a++){const X=(hq.cx+d/S|0),Y=ry+a;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){rock.set((Y+j)*W+X+i,0);ore.set((Y+j)*W+X+i,null)}q=place('fr1',X,Y,0,true)}q.ghost=0;q.paid=1;q.hp=q.mhp;q.mods=[{k:'relay',vx:[canon(q,0,0,1)],face:-1,p:0,paid:1}];frameCalc(q);return q};
   const w=q=>{const p=slotW(q,q.mods[0].vx[0]);return[p[0],p[2]]},HX=hq.cx*S,HZ=hq.cy*S;const A=at(28),B=at(36+RELAY_R),a=w(A),b=w(B);const dHQ=Math.hypot(b[0]-HX,b[1]-HZ),dAB=Math.hypot(a[0]-b[0],a[1]-b[1]);
   const look=()=>{buildNets();for(const q of[A,B]){q.npf=0;const N=pnets.find(n=>n.frames.has(q));q.npf=N&&N.hq?1:0}return[A.npf,B.npf,pwGap(b[0],b[1],relR(B.mods[0]),pwSources(B))<=0]};
   o.rel=[dHQ,dAB,look()];inv.cell=1;setOpt(A,'upg','0');o.rel.push(look());setOpt(A,'upg','0');inv.cell=1;setOpt(B,'upg','0');o.rel.push(look());setOpt(B,'upg','0');o.rel.push(look());pack.cell=0}
  svApply(JSON.parse(sv));const p2=cellB(...at);o.save=[M(p2,'press').up,M(p2,'press').mult];sel=p2;inv.servo=inv.proc=inv.cell=1;return o});
 console.log(JSON.stringify(r));const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 ck('nothing fits without the part',!r.none);ck('heavy motor: twice the rods, twice the power',r.p2[0]===2*r.p1[0]&&r.p2[1]===2*r.p1[1],[r.p1,r.p2]);ck('part is paid, panel says so',r.left===0&&r.panel);ck('taken out: part back, old speed',eq(r.back,[1,0,1]),r.back);ck('disassembling gives it back',r.grind===1,r.grind);
 ck('processor: twice as fast assembler',eq(r.arm,[2,1]),r.arm);ck('processor: gun reaches 40 m',eq(r.gun,[30,40]),r.gun);ck('power cell: three times the storage',eq(r.bat,[1,3])&&r.batKo===0,[r.bat,r.batKo]);
 ck('ember core: 120 MW, 10 minutes, no smoke, then coal again',eq(r.gen.slice(0,3),[120,0,40])&&r.gen[3]&&r.gen[4]===8&&r.gen[5]&&r.fuel===600&&r.gpanel,[r.gen,r.fuel,r.gpanel]);ck('saved and back',eq(r.save,[1,2]),r.save);
 ck('relays 32 m apart do not link, with a power cell in either one they do',r.rel[1]>24&&r.rel[1]<48&&r.rel[0]>38&&eq(r.rel.slice(2),[[1,0,false],[1,1,true],[1,1,true],[1,0,false]]),r.rel);
 if(shot){await pg.evaluate(()=>{window.__stop=0;lastInfo='';sel=blds.find(b=>b.mods&&b.mods.some(m=>m.k==='press'))||sel;P.x=sel.cx*S;P.z=sel.cy*S+5;requestAnimationFrame(()=>{});ui&&0;$('info').innerHTML=framePanel(sel);$('info').style.display='block'});await pg.screenshot({path:shot})}
 console.log(errs.length?errs.join('\n'):'no errors');console.log(fail?fail+' FAILED':'all ok');await b.close();process.exit(fail||errs.length?1:0)});
