// The nested menus (v2.74): tool rows above the bar, groups in the build menu. usage: node dev/menu-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'.'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;
 for(const s of[{n:'pc',w:1280,h:680},{n:'phone',w:844,h:340,t:1}]){
  const pg=await b.newPage({viewport:{width:s.w,height:s.h},hasTouch:!!s.t,isMobile:!!s.t});pg.setDefaultTimeout(180000);const errs=[];pg.on('pageerror',e=>errs.push(e.stack));
  await pg.addInitScript(()=>{localStorage.clear();localStorage.setItem('fs-tut','skip')});await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'commit'});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:180000});
  const r=await pg.evaluate(ph=>{window.requestAnimationFrame=()=>0;$('go').click();const o=[],ok=(n,v,x)=>o.push([!!v,n,x]),key=k=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true})),up=()=>{uiPlace();return TG.on&&TG.on.n};
   if(ph)document.body.classList.add('touch');hud();setTool('gun');
   ok('no row with the Zapper',!up());ok('few buttons',[...bar.children].filter(e=>e.offsetWidth).length<=9,[...bar.children].filter(e=>e.offsetWidth).length);
   // every group: opens, every tool in it can be taken, its button says which
   for(const g of TG.G)for(const k of g.k){setTool('gun');g.b.click();ok(g.n+' opens',up()===g.n);tbs[k].click();ok(k+' taken',tool===k,tool);ok(k+' lit',g.b.classList.contains('on')&&tbs[k].classList.contains('on'));ok(k+': row '+(ph?'closes':'stays'),ph&&k!==g.k[0]?true:!!up()===(ph?!!TG.open:true));if(g.b!==frBtn)ok(k+' named',g.b.querySelector('.k').textContent===tbs[k].children[1].textContent)}
   if(ph){setTool('gun');TG.G[0].b.click();tbs.junc.click();ok('row closes once a tool is taken',!up());ok('the fire button is back',getComputedStyle($('act')).visibility==='visible')}
   setTool('gun');TG.G[0].b.click();tbs.belt.click();if(ph)TG.G[0].b.click();tbs.belt.click();ok('Conveyor again stays a plain belt',EVB.z===-1&&tool==='belt'&&(!ph||!up()));
   setTool('gun');TG.G[0].b.click();evBtn.click();ok('Height raises it, the row stays',tool==='belt'&&EVB.z===1&&up()==='Belts');ok('the bar shows the height',/↑ 1 m/.test(TG.G[0].b.textContent),TG.G[0].b.textContent);tbs.belt.click();ok('Conveyor puts it back',EVB.z===-1&&!/↑/.test(TG.G[0].b.textContent));
   {getSelection().selectAllChildren($('hud'));document.dispatchEvent(new Event('selectionchange'));ok('no text can be selected',getSelection().isCollapsed)}
   // hotkeys still pick nested tools at once
   for(const[k,t]of[['1','belt'],['5','wall'],['6','split'],['7','junc'],['8','pipe'],['9','bmot']]){key(k);ok('key '+k,tool===t,tool)}
   key('2');const a=tool;key('2');ok('2 takes the next shape',FR[a]&&FR[tool]&&a!==tool,tool);tbs.fr5.click();ok('the Frame button names the shape',/1×1×2/.test(frBtn.textContent),frBtn.textContent);key('0');const c=tool;key('0');ok('0 takes the next piece',STT[c]&&STT[tool]&&c!==tool,tool);
   // build menu
   tier=3;const all=BM_FAM.flatMap(f=>bmSubs(f).flatMap(g=>g[1]));ok('every module once',MODS.every(k=>all.filter(q=>q===k).length===1));
   for(let i=0;i<BM_FAM.length;i++)bmSubs(BM_FAM[i]).forEach((g,j,G)=>g[1].forEach((k,m)=>{setTool('gun');key('b');key(''+(i+1));if(BM_FAM[i].k.length>1){if(G.length>1)key(''+(j+1));key(''+(m+1))}ok('keys to '+k,!bm.open&&bmCur()===k,bmCur())}));
   for(let i=0;i<BM_FAM.length;i++)bmSubs(BM_FAM[i]).forEach((g,j,G)=>g[1].forEach(k=>{bmOpen();bmEl.querySelector(`[data-f="${i}"]`).click();if(G.length>1)bmEl.querySelector(`[data-s="${j}"]`).click();const e=bmEl.querySelector('.bmr'),q=bmEl.querySelector('.bmg');ok(k+' fits',e.scrollHeight<=e.clientHeight+1&&(ph||q.scrollHeight<=q.clientHeight+1));bmEl.querySelector(`[data-k="${k}"]`).click();ok('clicks to '+k,!bm.open&&bmCur()===k)}));
   modK='turb';setTool('module');bmOpen();ok('opens on the group of the piece in hand',bmEl.querySelector('[data-k=turb]')&&BM_FAM[bm.fam].n==='Power');key('2');key('3');key('backspace');ok('back one level',bm.step===1);key('backspace');ok('back to the families',bm.step===0);bmClose();
   BM_FAM[1].k.push('sw');ok('an unlisted module goes under More',bmSubs(BM_FAM[1]).at(-1).join()==='More,sw');BM_FAM[1].k.pop();
   return o},!!s.t);
  for(const[v,n,x]of r)if(!v){bad++;console.log('FAIL '+s.n+' '+n,x??'')}if(errs.length){bad++;console.log(errs.join('\n'))}console.log(s.n,r.length+' checks');await pg.close()}
 console.log(bad?bad+' problems':'PASS');await b.close();srv.close()});
