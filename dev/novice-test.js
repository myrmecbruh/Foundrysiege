// v2.30: what a new player is told: empty turret, wrong frame shape, parts still in the HQ. usage: node dev/novice-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1280,height:720}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0,null,{timeout:90000});
 const out=await pg.evaluate(()=>{window.requestAnimationFrame=()=>0;const out=[],ck=(l,ok,x)=>out.push((ok?'ok   ':'FAIL ')+l+' ['+x+']'),said=[],_t=toast;toast=(m,r)=>{said.push(m);_t(m,r)};
  document.getElementById('go').click();enemies=[];waveT=9999;for(const k in inv)inv[k]=500;TUT.on=true;TUT.seed=hq;TUT.shown=-1;const X=hq.x+9,Y=hq.y+2;
  for(let y=-3;y<8;y++)for(let x=-3;x<12;x++){rock.set((Y+y)*W+X+x,0);ore.set((Y+y)*W+X+x,null)}
  const go=t=>{TUT.i=TUT_STEPS.findIndex(s=>s.t===t);return TUT_STEPS[TUT.i]};
  const wrong=place('fr2',X,Y,0,true);ck('turret step names the wrong shape',/That is a .*1×2×1.*needs a .*1×1×1/.test(go('tuf').txt()),go('tuf').txt().slice(-200));ck('smelter step too',/needs a .*1×1×2/.test(go('smf').txt()),1);ck('assembler step too',/needs a .*1×2×2/.test(go('asf').txt()),1);
  remove(wrong);ck('no hint without a wrong frame',!/this needs a/.test(go('tuf').txt()),1);
  const t=place('fr1',X+3,Y,0,true);t.ghost=0;t.paid=1;t.hp=t.mhp;tutLay('turret');for(const m of t.mods){m.ghost=0;m.paid=1;m.p=1}frameCalc(t);ck('laid out a turret',t.mods.length===4,t.mods.map(m=>m.k));
  t.st.am=5;ck('5 ammo is not yet loaded',!tutArmed(),t.st.am);t.st.am=10;ck('10 is, and it fits',tutArmed()&&t.fx.cap>=20,t.fx.cap);
  said.length=0;step(.05);t.st.am=0;step(.05);step(.05);ck('says once that it is empty',said.filter(m=>/out of ammo/.test(m)).length===1,said.join('|'));ck('and the raid warning counts it',/No loaded turret/.test(raidGuard()),raidGuard());
  const t2=place('fr1',X+6,Y,0,true);t2.ghost=0;t2.paid=1;t2.hp=t2.mhp;for(const m of t.mods)t2.mods.push({...m,vx:m.vx.map(v=>v.slice())});frameCalc(t2);t2.npf=1;t2.st.am=5;ck('one loaded, one empty',/1 turret is out of ammo/.test(raidGuard()),raidGuard());
  said.length=0;pack={};P.x=(X+3.5)*2;P.z=(Y+6)*2;P.y=0;const e=eye();P.yaw=Math.atan2(e[0]-t.cx*2,e[2]-t.cy*2);P.pitch=Math.atan2(1-e[1],Math.hypot(t.cx*2-e[0],t.cy*2-e[2]));inv.am=0;setTool('gun');doAim();fire();ck('zapping an empty turret without ammo says where to get it',said.some(m=>/pack has no ammo/.test(m)),said.join('|')+' aim '+(aim.b===t)+' '+aim.t);
  said.length=0;wbQ=[];pack={};inv.rod=5;queueFor({rod:2});ck('parts in the HQ: pack them',/still in the HQ/.test(said[0]),said[0]);pack={rod:2};queueFor({rod:2});ck('parts in the pack',/in your pack/.test(said[1]),said[1]);pack={};inv.rod=0;wbQ=['rod'];queueFor({rod:1});ck('parts being made',/on the workbench/.test(said[2]),said[2]);
  // a raised smelter input right behind a corner that starts the line: too short to climb, then with room
  {remove(t);remove(t2);const sm=place('fr5',X+4,Y+3,0,true);sm.ghost=0;sm.paid=1;sm.hp=sm.mhp;tutLay('smelter');for(const m of sm.mods){m.ghost=0;m.paid=1;m.p=1}frameCalc(sm);const m=sm.fx.ins[0],[px,py]=portLane(sm,m),d=(m.face+2)%4,h=portH(sm,m);
   const row=k=>{const L=[];for(let i=k-1;i>=0;i--)L.push(place('belt',(px-DX[d]*i)/2,(py-DY[d]*i)/2,d,true));evConnect();const v=[evOut(L[k-1])===h,/Belt too low/.test(framePanel(sm)),/Belt too low/.test(go('smfeed').txt())];for(const b of L)remove(b);evConnect();return v.join()};
   const a=row(1),b=row(4);ck('a belt too short to climb is named in the panel and the tutorial',h===2&&a==='false,true,true',a);ck('and not once it has room',b==='true,false,false',b)}
  {const h=hqLanes()[0],j=place('junc',h[0]/2,h[1]/2,0,true),n0=TUT.amIn;if(j)j.ghost=0;accept(hq,'am',h[0],h[1]);ck('ammo that reaches the HQ through a junction counts',!!j&&TUT.amIn===n0+1,TUT.amIn-n0);if(j)remove(j)}
  infoB=hq;lastInfo='';renderInfo();const s=[...document.querySelectorAll('#info .seg button,#info .mug button')].filter(q=>q.scrollHeight>q.clientHeight+3);ck('HQ panel buttons hold their text',!s.length,s.map(q=>q.innerText));return out});
 console.log(out.join('\n'));console.log(errs.join('\n')||'no errors');await b.close();process.exit(errs.length||out.some(l=>l.startsWith('FAIL'))?1:0)});
