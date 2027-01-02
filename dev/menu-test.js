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
   ok('no row with the Zapper',!up());ok('few buttons',[...bar.children].filter(e=>e.offsetWidth).length===6,[...bar.children].filter(e=>e.offsetWidth).length);
   // every group: opens, every tool in it can be taken, its button says which
   for(const g of TG.G)for(const k of g.k){setTool('gun');g.b.click();ok(g.n+' opens',up()===g.n);tbs[k].click();ok(k+' taken',tool===k,tool);ok(k+' lit',g.b.classList.contains('on')&&tbs[k].classList.contains('on'));ok(k+': row '+(ph?'closes':'stays'),ph&&k!==g.k[0]?true:!!up()===(ph?!!TG.open:true));ok(k+' named',g.b.querySelector('.k').textContent===tbs[k].children[1].textContent)}
   if(ph){setTool('gun');TG.G[0].b.click();tbs.junc.click();ok('row closes once a tool is taken',!up());ok('the fire button is back',getComputedStyle($('act')).visibility==='visible')}
   setTool('gun');TG.G[0].b.click();tbs.belt.click();if(ph)TG.G[0].b.click();tbs.belt.click();ok('Conveyor again stays a plain belt',EVB.z===-1&&tool==='belt'&&(!ph||!up()));
   setTool('gun');TG.G[0].b.click();evBtn.click();ok('Height raises it, the row stays',tool==='belt'&&EVB.z===1&&up()==='Belts');ok('the bar shows the height',/↑ 1 m/.test(TG.G[0].b.textContent),TG.G[0].b.textContent);tbs.belt.click();ok('Conveyor puts it back',EVB.z===-1&&!/↑/.test(TG.G[0].b.textContent));
   {getSelection().selectAllChildren($('hud'));document.dispatchEvent(new Event('selectionchange'));ok('no text can be selected',getSelection().isCollapsed)}
   // hotkeys still pick nested tools at once
   for(const[k,t]of[['1','belt'],['5','wall'],['6','split'],['7','junc'],['8','pipe'],['9','bmot']]){key(k);ok('key '+k,tool===t,tool)}
   key('4');const a=tool;key('4');ok('4 takes the next shape',FR[a]&&FR[tool]&&a!==tool,tool);up();ok('a card stands in for the toolbar',muH.offsetHeight>0&&getComputedStyle(bar).visibility==='hidden');ok('it names the frame',muH.querySelector('b').textContent===DEF[tool].n,muH.textContent);
   {const r=rotOff;rotB.click();ok('Rotate on it',rotOff===(r+1)%4&&rotB.offsetHeight>0);muH.querySelector('.hc').click();ok('Change opens the menu',bm.open);bmClose();muH.querySelector('.hd').click();up();ok('Done puts the Zapper back',tool==='gun'&&!muH.offsetHeight)}
   key('0');const c=tool;key('0');ok('0 takes the next piece',STT[c]&&STT[tool]&&c!==tool,tool);
   // build menu
   tier=3;const all=BM_FAM.flatMap(f=>bmSubs(f).flatMap(g=>g[1]));ok('every module once',MODS.every(k=>all.filter(q=>q===k).length===1));
   for(let i=0;i<BM_FAM.length;i++)bmSubs(BM_FAM[i]).forEach((g,j,G)=>g[1].forEach((k,m)=>{setTool('gun');key('b');key(''+(i+1));if(BM_FAM[i].k.length>1){if(G.length>1)key(''+(j+1));key(''+(m+1))}ok('keys to '+k,!bm.open&&bmCur()===k,bmCur())}));
   for(let i=0;i<BM_FAM.length;i++)bmSubs(BM_FAM[i]).forEach((g,j,G)=>g[1].forEach(k=>{bmOpen();bmEl.querySelector(`[data-f="${i}"]`).click();const e=bmEl.querySelector('.bmr'),b=bmEl.querySelector(`[data-k="${k}"]`),tap=()=>{b.dispatchEvent(new PointerEvent('pointerdown',{pointerType:ph?'touch':'mouse',bubbles:true}));b.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}))};ok(k+' fits across',e.scrollWidth<=e.clientWidth+1&&bmEl.querySelector('.bmf').scrollHeight<=bmEl.querySelector('.bmf').clientHeight+1);tap();
    if(ph){ok('a tap only shows '+k,bm.open&&bmEl.querySelector('.bmd').textContent.includes(bmPart(k).d.slice(0,20)));bmEl.querySelector('[data-go]').click()}ok('clicks to '+k,!bm.open&&bmCur()===k)}));
   modK='turb';setTool('module');bmOpen();ok('opens on the group of the piece in hand',bmEl.querySelector('[data-k=turb]')&&BM_FAM[bm.fam].n==='Power');key('2');key('3');key('backspace');ok('back one level',bm.step===1);key('backspace');ok('back to the families',bm.step===0);bmClose();
   BM_FAM[1].k.push('sw');ok('an unlisted module goes under More',bmSubs(BM_FAM[1]).at(-1).join()==='More,sw');BM_FAM[1].k.pop();
   tier=1;bmOpen();bmFam(BM_FAM.findIndex(f=>f.n==='Power'));bm.pick='battery';bmDraw();ok('a locked piece says why and has no Place',/tier/i.test(bmEl.querySelector('.bml').textContent)&&!bmEl.querySelector('[data-go]'));bmClose();tier=3;setTool('gun');
   // lists that open on a tap
   const see=e=>e.offsetHeight>0;$('bVw').click();ok('View opens its list',see(vmEl));vmEl.querySelector('[data-v=power]').click();ok('a view is taken and the list closes',VMD.m==='power'&&!see(vmEl));viewSet('');$('thr').click();ok('Threat opens Taunt',see($('bT')));$('bVw').click();ok('one list at a time',!see($('bT'))&&see(vmEl));
   omKey(new KeyboardEvent('keydown',{key:'Escape'}));ok('Esc closes the list and opens the menu',!see(vmEl)&&OM.open);omClose(0);
   hud();ok('health only when hurt',!see($('hYou')));P.hp=50;hud();ok('hurt: it shows',see($('hYou')));P.hp=100;speed=2;hud();ok('speed is told',/2x/.test($('hPz').textContent));speed=1;
   // panels
   const T=()=>[...$('info').querySelectorAll('.itb button')].map(b=>b.textContent).join(),tab=k=>{$('info').querySelector(`[data-mt=${k}]`).click();hud()},act=a=>[...$('info').querySelectorAll(`[data-a=${a}]`)].some(see);
   P.x=hq.cx*S;P.z=(hq.cy+4)*S;inv.fe=50;sel=hq;hud();ok('HQ tabs',T()==='Craft,Stock,Ports,Hammer,Gear',T());ok('Craft first',act('craft')&&!act('take'));$('info').querySelector('[data-a=craft][data-k=rod]').click();ok('queued',wbQ.length===1&&act('wbclr'));tab('Stock');ok('Stock',act('take')&&act('stash')&&!act('craft'));const p0=pack.fe||0;$('info').querySelector('[data-a=take][data-k=fe]').click();ok('takes 10',(pack.fe||0)===p0+10,pack.fe);
   const f=place('asm',hq.cx|0,(hq.cy|0)+9,0,true);P.x=f.cx*S;P.z=f.cy*S+6;sel=f;hud();ok('ghost tabs',T()==='Build,Craft,Stock',T());ok('its parts',act('craftg')&&act('del'));f.ghost=0;f.paid=1;f.hp=f.mhp;for(const m of f.mods){m.ghost=0;m.paid=1;m.wp=1}frameCalc(f);hud();ok('machine tabs',T()==='Make,Ports,Parts',T());for(const k of['Make','Ports','Parts']){tab(k);ok(k+': buttons below',['rot','flip','bpsave','del'].every(act))}
   ok('named by what it does',/assembler/i.test($('info').querySelector('.it b').textContent));ok('fits',$('info').scrollHeight<=$('info').clientHeight+1&&$('info').offsetTop+$('info').offsetHeight<=SCR.H);$('info').querySelector('.io').click();hud();ok('Off',f.off===true&&/Switched off/.test($('info').textContent));$('info').querySelector('.io').click();ok('On',!f.off);
   {const d=[...$('info').querySelectorAll('.ibd')].find(see),y=d;f.st.fe=3;hud();ok('the list stays in place while it changes',y.isConnected)}sel=null;hud();
   omOpen();ok('menu order',[...omEl.querySelectorAll('.om1>button')].map(b=>b.dataset.m).join()==='go,opt,stats,nthost,look,save,quit',[...omEl.querySelectorAll('.om1>button')].map(b=>b.dataset.m).join());omEl.querySelector('[data-sp="3"]').click();ok('speed',speed===3);omEl.querySelector('[data-sp="1"]').click();ok('it fits',omEl.firstChild.scrollHeight<=omEl.firstChild.clientHeight+1);omClose(1);
   return o},!!s.t);
  for(const[v,n,x]of r)if(!v){bad++;console.log('FAIL '+s.n+' '+n,x??'')}if(errs.length){bad++;console.log(errs.join('\n'))}console.log(s.n,r.length+' checks');await pg.close()}
 console.log(bad?bad+' problems':'PASS');await b.close();srv.close()});
