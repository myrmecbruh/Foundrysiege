// v2.01: game menu, options, own keys. usage: node dev/options-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'.'),out=process.argv[3],T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await b.newPage({viewport:{width:1280,height:700}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 let bad=0;const ok=(c,l,x)=>{console.log((c?'ok   ':'FAIL ')+l+(c||x===undefined?'':' ['+JSON.stringify(x)+']'));if(!c)bad++},E=(f,a)=>pg.evaluate(f,a),K=k=>pg.keyboard.press(k);
 const load=async()=>{await pg.waitForFunction(()=>!document.getElementById('load')&&typeof OM!=='undefined',null,{timeout:120000});await E(()=>{window.requestAnimationFrame=()=>0;window.draw=()=>{doAim();hud();render(time,.016)}})};
 const shot=async n=>{await E(()=>draw());if(out)await pg.screenshot({path:out+n+'.png'})},set=(o,v)=>E(([o,v])=>{const e=omEl.querySelector(`[data-o="${o}"]`);if(e.type==='checkbox')e.click();else{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}},[o,v]);
 const tab=t=>pg.click(`#om [data-t=${t}]`),later=()=>pg.waitForTimeout(300);
 await pg.addInitScript(()=>{if(!localStorage.getItem('fs-tut'))localStorage.setItem('fs-tut','skip')});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'commit'});await load();
 // start card
 await shot('card');ok(await E(()=>{const c=document.querySelector('#ov .card');return c.scrollHeight<=c.clientHeight+1}),'the start card fits without scrolling',await E(()=>{const c=document.querySelector('#ov .card');return[c.scrollHeight,c.clientHeight]}));
 await pg.click('#opt');ok(await E(()=>OM.open&&OM.view==='opt'),'Options opens from the start card');await later();await K('Escape');ok(await E(()=>!OM.open&&!started),'Esc closes it again');
 await E(()=>{$('go').click();waveT=1e9});await K('Escape');ok(await E(()=>OM.open&&OM.view==='menu'&&paused),'Esc opens the menu and pauses');await later();await K('Escape');ok(await E(()=>!OM.open&&!paused),'Esc closes it, game goes on');
 await K('Escape');await K('Escape');ok(await E(()=>OM.open),'a double Esc press does not close it at once');await shot('menu');await later();await K('Escape');
 await pg.click('#bD');ok(await E(()=>OM.open),'the cog opens it');await pg.click('#om [data-m=go]');ok(await E(()=>!OM.open&&!paused),'Resume');
 await E(()=>document.exitPointerLock());await later();
 // panels first
 for(const[k,q]of[['b','bm.open'],['m','MP.open'],['Tab','!!BP.want']]){await K(k);const a=await E(q);await K('Escape');ok(a&&!await E(q)&&await E(()=>OM.open),'Esc closes '+q+' and opens the menu');await E(()=>omClose(0))}
 await E(()=>sel=hq);await K('Escape');ok(await E(()=>!sel&&OM.open),'Esc closes a machine panel and opens the menu');await E(()=>omClose(0));
 for(const k of['p','Pause']){await K(k);const a=await E(()=>paused);await K(k);ok(a&&!await E(()=>paused),k+' pauses and goes on')}
 await E(()=>gc.requestPointerLock());await later();if(await E(()=>locked)){await K('Alt');await later();ok(await E(()=>!locked&&!OM.open),'Alt frees the mouse without the menu');await K('Alt');await later();await later();ok(await E(()=>locked),'Alt takes it back');await E(()=>document.exitPointerLock());await later()}else console.log('no mouse lock here');
 // the browser takes Esc while the mouse is grabbed
 await E(()=>{gc.requestPointerLock()});await later();const lk=await E(()=>locked);if(lk){await E(()=>{OM.free=-1e9;Document.prototype.exitPointerLock.call(document)});await later();ok(await E(()=>OM.open),'losing the mouse to Esc opens the menu');await later();await K('Escape')}else console.log('skip pointer lock is not available here');
 // graphics
 await K('Escape');await pg.click('#om [data-m=opt]');await shot('gfx');const w0=await E(()=>gc.width);
 await set('res',50);ok(await E(()=>gc.width)===w0/2,'resolution');await set('fov',90);await set('bright',130);ok(await E(()=>OPT.fov===90&&/1\.3/.test(gc.style.filter)),'field of view, brightness');
 for(const q of['Low','Medium','High']){await pg.click(`#om [data-v=${q}]`);await E(()=>draw());ok(await E(q=>omQ()===q&&BL.samples===OM_Q[q].aa&&gl.getError()===0,q),'quality '+q)}
 await set('bloom');await pg.click('#om [data-s=aa][data-v="0"]');await E(()=>draw());ok(await E(()=>!VIS.bloom&&BL.samples===0&&omQ()===''&&gl.getError()===0),'no glow, no smoothing');
 await E(()=>{omEl.style.display='none'});await shot('fov90');await E(()=>{OPT.fov=60});await shot('fov60');ok(await E(()=>{const v=BP.v;BP.v=1;const f=fovT();BP.v=v;omEl.style.display='flex';return Math.abs(f-Math.tan(35*PI/180))<1e-9}),'the backpack is always seen at 70 degrees');
 await pg.click('#om [data-m=reset]');ok(await E(()=>omQ()==='High'&&OPT.fov===70&&OPT.bright===1),'reset graphics');
 // sound
 await tab('snd');await shot('snd');await set('v_mu',20);await set('mute');ok(await E(()=>SND.vol.mu===.2&&SND.mute&&JSON.parse(localStorage.getItem('fs-snd')).mute),'volumes and mute');await pg.click('#om [data-m=reset]');
 // controls
 await tab('ctl');await set('sens',200);await set('invert');const y=await E(()=>{const a=[P.yaw,P.pitch];look(10,10,.0024);return[P.yaw-a[0],P.pitch-a[1]]});ok(Math.abs(y[0]+.048)<1e-9&&Math.abs(y[1]-.048)<1e-9,'mouse speed and invert',y);
 const bind=async(k,p)=>{await pg.click(`#om [data-key="${k}"]`);await K(p)};
 await bind('w','z');await bind('m','c');await bind('shift','q');ok(await E(()=>OPT.keys.c===0&&KL('m')==='C'&&KL('w')==='Z'),'new keys, a taken key is given up',await E(()=>OPT.keys));await shot('ctl');
 await pg.click('#om [data-key="r"]');await K('Escape');ok(await E(()=>OM.open&&OM.wait===null&&OPT.keys.r===undefined),'Esc cancels');
 await later();await K('Escape');await later();ok(await E(()=>OM.view==='menu'),'Esc goes back to the menu');await K('Escape');
 await pg.keyboard.down('z');ok(await E(()=>keys.w===1&&!keys.z),'Z walks');await pg.keyboard.down('q');await pg.keyboard.down('a');await pg.keyboard.up('a');ok(await E(()=>!!keys.shift),'Q runs, also while other keys change');await pg.keyboard.up('q');await pg.keyboard.up('z');ok(await E(()=>!keys.w&&!keys.shift),'and stop');
 await pg.keyboard.down('w');ok(await E(()=>!keys.w),'W no longer walks');await pg.keyboard.up('w');await K('c');ok(await E(()=>MP.open),'C opens the map');ok(await E(()=>/Close C/.test(mapEl.textContent)),'texts follow');await K('c');ok(await E(()=>!MP.open),'C closes it');
 await K('b');await K('2');ok(await E(()=>bm.open&&bm.fam===1),'numbers still pick in the build menu');await K('b');
 // kept after a reload
 await K('Escape');await later();ok(await E(()=>{omEl.querySelector('[data-m=save]').click();return omEl.querySelector('[data-m=save]').textContent})==='Saved','Save game');
 const nav=pg.waitForNavigation({waitUntil:'commit'});await pg.click('#om [data-m=quit]');await nav;await load();ok(await E(()=>!started&&!!$('cont')&&KL('w')==='Z'&&OPT.sens===2&&$('ov').textContent.includes('Z A S D')),'quit to title keeps the game and the settings');await shot('card2');
 ok(await E(()=>{const c=document.querySelector('#ov .card');return c.scrollHeight<=c.clientHeight+1}),'the start card with Continue fits',await E(()=>{const c=document.querySelector('#ov .card');return[c.scrollHeight,c.clientHeight]}));
 await pg.click('#cont');await K('Escape');await pg.click('#om [data-m=opt]');await tab('ctl');await pg.click('#om [data-m=reset]');ok(await E(()=>KL('w')==='W'&&!Object.keys(OPT.keys).length),'reset controls');
 await tab('game');await set('tut');await E(()=>draw());ok(await E(()=>TUT.on&&$('tut').style.display!=='none'),'tutorial on');await shot('game');await set('fps');ok(await E(()=>$('fps').style.display==='none'),'frame rate off');
 await pg.setViewportSize({width:390,height:760});await E(()=>document.body.classList.add('touch'));await tab('ctl');await shot('phone1');await tab('gfx');await shot('phone2');await pg.setViewportSize({width:800,height:360});await shot('phone3');
 ok(!errs.length,'no errors',errs.slice(0,4));console.log(bad?bad+' FAILED':'all good');await b.close();srv.close();process.exit(bad?1:0)});
