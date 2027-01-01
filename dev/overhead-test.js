// overhead build mode (v2.82): locked without its equipment, view, cursor aim, building, storeys, leaving, touch.
// usage: node dev/overhead-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let fail=0;
 await Promise.all([{n:'pc',w:1280,h:720},{n:'phone',w:844,h:390,t:1}].map(async s=>{
  const pg=await b.newPage({viewport:{width:s.w,height:s.h},hasTouch:!!s.t,isMobile:!!s.t});pg.setDefaultTimeout(180000);const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
  await pg.addInitScript(()=>{localStorage.clear();localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
  await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'commit'});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:180000});
  const r=await pg.evaluate(ph=>{window.__stop=1;$('go').click();const o=[],ok=(n,v,x)=>o.push([!!v,n,x]),key=k=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true})),W_=ohOK;
   if(ph)document.body.classList.add('touch');inv.fe=pack.fe=999;tier=3;
   const run=t=>{for(let i=0;i<t*30;i++){waveT=999;enemies.length=0;movePlayer(1/30);step(1/30)}};window.run_=run;
   for(let j=-16;j<=40;j++)for(let i=-24;i<=24;i++){const q=Math.floor(hq.cy+j)*W+Math.floor(hq.cx+i);rock.set(q,0);ore.set(q,null)};
   P.x=hq.cx*S;P.z=(hq.cy+12)*S;P.yaw=0;P.pitch=-.05;
   // locked: a worn piece decides
   window.eqHas=k=>window.__eq===k;const real=ohOK;ok('worn piece counts',(window.__eq='overhead',eqHas('overhead')));
   key('q');run(1);ok('up',OH.on&&OH.k===1&&eye()[1]-gY(P.x,P.z)>15,eye().map(Math.round));ok('looks down',P.pitch<-.9);ok('you stay',Math.abs(P.x-hq.cx*S)<.01);
   hud();ok('button lit',ohBt.classList.contains('on')&&ohSt.offsetHeight>0);
   // cursor ray agrees with the picture
   camMat();const at=(x,z)=>{const q=proj(x,.02,z);[OH.mx,OH.my]=q;return q};const X=P.x+6,Z=P.z-3;at(X,Z);doAim();ok('aims where the cursor is',aim.hit&&Math.hypot(aim.p[0]-X,aim.p[2]-Z)<.4,aim.p);
   // walking keys move the view, not you, and not too far
   const x0=OH.x;keys.d=1;run(.5);keys.d=0;ok('D moves the view',OH.x>x0+3&&Math.abs(P.x-hq.cx*S)<.01,[x0,OH.x]);keys.d=1;run(9);keys.d=0;ok('40 m at most',Math.abs(Math.hypot(OH.x-P.x,OH.z-P.z)-40)<.1);OH.x=P.x;OH.z=P.z-4;run(.1);
   const d0=OH.d;gc.dispatchEvent(new WheelEvent('wheel',{deltaY:-300,bubbles:true,cancelable:true}));ok('wheel zooms, keeps the tool',OH.d<d0&&tool==='gun',[d0,OH.d]);OH.d=34;run(.1);camMat();
   // building
   setTool('fr1');rotOff=0;at(P.x+9,P.z-1);doAim();const n=blds.length;actDown();actUp();const f=blds[blds.length-1];ok('a frame goes down under the cursor',blds.length===n+1&&f.t==='fr1'&&Math.hypot(f.cx*S-P.x-9,f.cy*S-P.z+1)<2.1,f&&[f.t,f.cx*S-P.x,f.cy*S-P.z]);
   setTool('module');modK='store';modRot=0;at(f.cx*S,f.cy*S);doAim();const c=frameRay();ok('aims into the frame',c&&c.b===f);
   setTool('belt');const m=blds.length;at(P.x-9.5,P.z-3.5);doAim();actDown();for(let i=1;i<=8;i++){at(P.x-9.5+i,P.z-3.5);doAim();doPaint(false)}actUp();const L=blds.slice(m).filter(q=>q.t==='belt');ok('a belt line by dragging',L.length>=8&&L.every(q=>q.d===0),L.length);
   setTool('del');at(L[3].cx*S,L[3].cy*S);doAim();actDown();actUp();ok('takes apart',L[3].dead);
   // turning the view turns what you place
   setTool('fr1');const b0=buildDir();P.yaw+=PI/2;ok('turning turns the piece',buildDir()!==b0);P.yaw-=PI/2;
   // storeys
   setTool('stfloor');key('pagedown');while(OH.l>1)ohLev(-1);run(1);ok('storey 1',OH.l===1,OH.l);camMat();const q=(()=>{const X=P.x+1,Z=P.z-14,p=proj(X,5,Z);[OH.mx,OH.my]=p;doAim();const s=spec();return s&&[s.l,place(tool,s.x,s.y,s.d,true)]})();ok('a floor on storey 1',q&&q[0]===1&&q[1]&&q[1].l===1,q&&q[0]);
   key('pagedown');ok('ground',OH.l===0);run(1);camMat();const F=STR.L[STR.L.length-1];at(F.cx*S,F.cy*S);setTool('gun');doAim();ok('aims through hidden floors',aim.hit&&!aim.st,aim.st&&aim.st.t);let seen=0;const _s=stPut;stPut=function(p){if(p.l>0)seen++;return _s.apply(this,arguments)};render(time,.03);ok('hidden floors are not drawn',!seen,seen);ok('nothing got lost',STR.L.includes(F)&&blds.includes(f));key('pageup');key('pageup');key('pageup');render(time,.03);ok('all shown again',OH.l===9&&seen>0,[OH.l,seen]);stPut=_s;
   // machine panel by a click, no shooting
   at(f.cx*S,f.cy*S);let z=0;const _z=zapFire;zapFire=function(){z++;return _z.apply(this,arguments)};setTool('gun');doAim();actDown();fire();actUp();zapFire=_z;ok('a click opens the machine',sel===f,sel&&sel.t);ok('no zapping from above',!z);sel=null;
   // back
   ohGo(0);run(1);ok('down again',!OH.on&&Math.abs(P.pitch+.05)<.01&&eye()[1]-gY(P.x,P.z)<2.5,[P.pitch]);
   ohGo(1);run(.6);const w=svMake();ok('a save works from above',!!w&&Math.abs(P.pitch-OH.p)<.01);P.hp=100;const _u=step;P.hp=90;ok('esc opens the menu',omKey({key:'Escape',target:document.body,preventDefault(){}})&&OM.open);omClose(0);paused=false;ohGo(0);run(1);
   ohGo(1);run(.6);mapToggle(1);ok('the map ends it',!OH.on&&MP.open);mapToggle(0);
   ohGo(1);run(.6);P.dead=2;run(.1);ok('death ends it',!OH.on);P.dead=0;P.hp=100;ohGo(1);newGame();ok('a new game ends it',!OH.on);return o},!!s.t);
  for(const[v,n,x]of r){if(!v)fail++;console.log((v?'ok   ':'FAIL ')+s.n+': '+n+(v||x===undefined?'':' ['+JSON.stringify(x)+']'))}
  // the real pointer: a mouse click places, right-drag turns, two fingers zoom
  const p=await pg.evaluate(ph=>{for(let j=-16;j<=40;j++)for(let i=-24;i<=24;i++){const q=Math.floor(hq.cy+j)*W+Math.floor(hq.cx+i);rock.set(q,0);ore.set(q,null)};P.x=hq.cx*S;P.z=(hq.cy+14)*S;P.yaw=0;P.pitch=-.05;inv.fe=pack.fe=999;ohGo(1);run_(1);hud();const e=(t,id,x,y,o)=>gc.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:x,clientY:y,bubbles:true,cancelable:true,pointerType:ph?'touch':'mouse',...o}));gc.setPointerCapture=()=>{};
    const o={d:OH.d,y:P.yaw,x:OH.x};if(ph){e('pointerdown',1,300,200);e('pointermove',1,250,200);o.x1=OH.x;e('pointerdown',2,500,200);e('pointermove',2,500,200);e('pointermove',2,600,200);o.d1=OH.d;e('pointerup',1,250,200);e('pointerup',2,600,200);o.left=OH.ptr.size}
    else{setTool('fr1');const n=blds.length;e('pointerdown',1,760,420,{button:0});e('pointerup',1,760,420,{button:0});o.n=blds.length-n;e('pointerdown',1,700,400,{button:2});e('pointermove',1,760,400,{button:-1});e('pointerup',1,760,400,{button:2});o.y1=P.yaw;o.t=tool;e('pointerdown',1,700,400,{button:2});e('pointerup',1,700,400,{button:2});o.t2=tool}return o},!!s.t);
  const ck=(n,v)=>{if(!v)fail++;console.log((v?'ok   ':'FAIL ')+s.n+': '+n+(v?'':' '+JSON.stringify(p)))};
  if(s.t){ck('a finger drags the land',p.x1>p.x+1);ck('two fingers zoom in',p.d1<p.d);ck('fingers let go',!p.left)}else{ck('a click places',p.n===1);ck('right-drag turns, keeps the tool',p.y1!==p.y&&p.t==='fr1');ck('right click puts the tool away',p.t2==='gun')}
  if(shot){await pg.evaluate(()=>{P.yaw=0;OH.d=36;const y=Math.floor(hq.cy+8);for(let i=0;i<3;i++){const f=place('fr1',Math.floor(hq.cx-6+i*4),y,0,true);if(f){f.ghost=0;f.paid=1;f.hp=f.mhp}}setTool('fr1');OH.mx=VW*.62;OH.my=VH*.55;run_(.6);window.draw=()=>{doAim();hud();render(time,.03)};for(let i=0;i<10;i++)draw()});await pg.screenshot({path:shot+s.n+'.png'})}
  if(errs.length){fail++;console.log(errs.slice(0,6).join('\n'))}await pg.close()}));
 // without the equipment there is no trace of it
 const pg=await b.newPage({viewport:{width:1280,height:720}});await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip')});await pg.goto(`http://localhost:${srv.address().port}/?built`,{waitUntil:'commit'});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:180000});
 const l=await pg.evaluate(()=>{window.requestAnimationFrame=()=>0;$('go').click();SHP.fly=null;hud();const had=ohOK();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'q',bubbles:true}));const o=[had,OH.on,+(ohBt.style.display!=='none'),KEY_ALL.has('q')];window.eqHas=k=>k==='overhead';hud();return[...o,ohOK(),ohBt.style.display!=='none',KEY_ALL.has('q')]});
 const good=!l[0]&&!l[1]&&!l[2]&&!l[3]&&l[4]&&l[5]&&l[6];if(!good)fail++;console.log((good?'ok   ':'FAIL ')+'hidden until the equipment is worn '+JSON.stringify(l));
 console.log(fail?'FAILED '+fail:'PASS');await b.close();srv.close();process.exit(fail?1:0)});
