// Every screen of the UI at phone and PC sizes: reports panels that overlap, leave the screen or have tiny text, and saves pictures.
// usage: node dev/ui-audit.js [game dir] [picture prefix] [only this size]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'.'),out=process.argv[3],only=process.argv[4],T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
// phones: Safari with its bars, upright and sideways; ins = the notch and home bar (left/right sideways), which Chromium does not have
const SIZES=[{n:'phone',w:844,h:340,t:1,ins:[0,47,21,47]},{n:'phone-upright',w:393,h:660,t:1},{n:'phone-small',w:667,h:320,t:1},{n:'pc-wide',w:3440,h:1290},{n:'pc',w:1920,h:950},{n:'laptop',w:1280,h:680}];
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;
 for(const s of SIZES){if(only&&s.n!==only)continue;
  const pg=await b.newPage({viewport:{width:s.w,height:s.h},hasTouch:!!s.t,isMobile:!!s.t});pg.setDefaultTimeout(180000);const errs=[];pg.on('pageerror',e=>errs.push(e.stack));
  // the notch: Chromium has none, so its env() values are swapped for numbers in the stylesheet
  if(s.ins)await pg.route('**/style.css',async r=>{const N=['top','right','bottom','left'];let c=fs.readFileSync(path.join(dir,'style.css'),'utf8');N.forEach((k,i)=>c=c.split(`env(safe-area-inset-${k},0px)`).join(s.ins[i]+'px'));r.fulfill({contentType:'text/css',body:c})});
  await pg.addInitScript(()=>{localStorage.clear()});
  await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'commit'});if(out){await pg.waitForSelector('#lchg');await pg.waitForTimeout(700);await pg.screenshot({path:out+s.n+'-0load.jpg',quality:80,type:'jpeg'})}
  await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:180000});
  const step=async(n,f)=>{try{await pg.evaluate(f)}catch(e){errs.push(n+': '+e.message)}
   const r=await pg.evaluate(()=>{const Q=['#hud .chip','#ctl button','.tutg','#goal','#mm','#thr','#fps','#vmb','#vml','#needs','#alr','#bpl','#info','#act','#hint','#bar','#hold','#thp','#ohb','#tray','#bm','.toast','#vmw','#sndp','#mix','#dbg','#om .oc','#ov .card','#map .mpb','#map .mpk'],L=[],R=[];
     const loc=e=>{const b=e.getBoundingClientRect(),u=SCR.ui;return SCR.rot?{left:b.top,right:b.bottom,top:SCR.pw-b.right,bottom:SCR.pw-b.left,width:b.height,height:b.width}:{left:b.left/u,right:b.right/u,top:b.top/u,bottom:b.bottom/u,width:b.width/u,height:b.height/u}};
     const vis=e=>{const c=getComputedStyle(e);return c.display!=='none'&&c.visibility!=='hidden'&&e.offsetWidth>0&&e.textContent.trim()+e.tagName!=='DIV'};
     const modal=[...document.querySelectorAll('#om,#ov,#map,#sndp,#mix')].find(e=>getComputedStyle(e).display!=='none');
     for(const q of Q)for(const e of document.querySelectorAll(q))if(vis(e)&&(!modal||modal.contains(e)||modal===e)){const b=loc(e);L.push([q+(e.id&&!q.startsWith('#'+e.id)?'#'+e.id:''),b,e])}
     for(let i=0;i<L.length;i++){const a=L[i][1];if(a.left<-1||a.top<-1||a.right>SCR.W+1||a.bottom>SCR.H+1)R.push('OFF '+L[i][0]+' '+[a.left,a.top,a.right,a.bottom].map(Math.round));
      for(let j=i+1;j<L.length;j++){const c=L[j][1],x=Math.min(a.right,c.right)-Math.max(a.left,c.left),y=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top);if(/#vmb|#thp/.test(L[i][0]+L[j][0]))continue; /* lists that open on a tap and close with the next lie over the rest */if(x>1&&y>1&&!L[i][2].contains(L[j][2])&&!L[j][2].contains(L[i][2]))R.push('OVER '+L[i][0]+' × '+L[j][0]+' '+Math.round(x)+'x'+Math.round(y))}}
     const F={};for(const[,,e]of L)for(const t of[e,...e.querySelectorAll('*')]){if(![...t.childNodes].some(n=>n.nodeType===3&&n.data.trim())||!vis(t))continue;const z=SCR.ui;const f=parseFloat(getComputedStyle(t).fontSize)*z;if(f<11){const k=(t.closest('[id]')||t).id+' '+t.tagName+'.'+t.className+' '+f;F[k]=t.textContent.trim().slice(0,18)}
       if(getComputedStyle(t).overflow!=='visible'&&t.scrollWidth>t.clientWidth+1&&!/auto|scroll/.test(getComputedStyle(t).overflowX))R.push('CUT '+(t.closest('[id]')||t).id+' "'+t.textContent.trim().slice(0,30)+'"')}
     for(const k in F)R.push('SMALL '+k+' "'+F[k]+'"');
     // buttons a thumb has to hit
     if(document.body.classList.contains('touch'))for(const[,,e]of L)for(const t of e.matches('button')?[e]:e.querySelectorAll('button')){const b=loc(t);if(b.width&&Math.min(b.width,b.height)<27)R.push('TAP '+(t.id||t.textContent.trim().slice(0,14))+' '+Math.round(b.width)+'x'+Math.round(b.height))}
     return[...new Set(R)]});
   for(const l of r)if(!l.startsWith('SMALL')&&!l.startsWith('TAP'))bad++;console.log('\n## '+s.n+' / '+n+(r.length?'\n  '+r.join('\n  '):'  ok'));if(out)await pg.screenshot({path:out+s.n+'-'+n+'.jpg',quality:80,type:'jpeg'})};
  await step('1start',()=>{window.requestAnimationFrame=()=>0;OPT.res=innerWidth>2000?.12:.3;resize();window.nt=()=>document.querySelectorAll('.toast').forEach(t=>t.remove())});
  await step('2tutorial',()=>{$('go').click();waveT=599;window.draw=()=>{for(let i=0;i<2;i++){doAim();hud();render(time,.016)}};draw()});
  await step('3hq',()=>{nt();sel=hq;wbQ=['kit','kit'];lastInfo='';draw()});
  await step('4play',()=>{localStorage.setItem('fs-tut','skip');TUT.seed=null;sel=null;wbQ=[];P.x=hq.cx*S;P.z=(hq.cy+12)*S;P.yaw=0;Object.assign(inv,{fe:12000,cu:12000,ic:1234});draw();toast('Destroyed: a longer message, as they come in the middle of a raid, so two lines of text');toast('Second message',1)});
  await step('5needs',()=>{nt();for(let i=5,n=0;i<34&&n<3;i++)for(const y of[8,-9]){const f=place(['smelter','asm','gen'][n%3],(hq.cx|0)+i-16,(hq.cy|0)+y,0,true);if(f)n++}draw()});
  await step('5b-alerts',()=>{nt();const t=ALR.t=time+1e6;time=t;window._al=[1,2,3,4].map(i=>({k:'t'+i,lv:1,red:i<3,ic:'io',x:0,y:0,h:'Iron ore: '+i+' min left',s:'The deposit to the north-west of the Anvil is nearly dug out. 118 ore left.'}));ALR.L=window._al;alTick=()=>{};draw()});
  await step('5c-alerts-open',()=>{ALR.min=false;draw()});await pg.evaluate(()=>{ALR.L=[];ALR.min=true});
  await step('6views',()=>{viewSet('power');draw()});
  await step('7panel',()=>{viewSet('');const f=blds.find(b=>b.preset==='asm')||blds.find(b=>b.mods);window._f=f;f.ghost=0;for(const m of f.mods){m.ghost=0;m.paid=1;m.wp=1}f.hp=f.mhp;frameCalc(f);P.x=f.cx*S;P.z=f.cy*S+7;sel=f;lastInfo='';draw()});
  await step('7b-panel-view',()=>{viewSet('ore');draw()});
  await step('7c-overhead',()=>{viewSet('');sel=null;nt();ohGo(1);OH.k=1;setTool('stfloor');ohLev(-1);draw()});
  await step('7d-overhead-view',()=>{viewSet('power');draw();draw()});
  await step('8build',()=>{viewSet('');ohEnd();nt();sel=null;setTool('module');bmOpen();bm.fam=2;bm.lock=true;bmDraw();draw()});
  await step('9module',()=>{bmClose();setTool('module');draw()});
  await step('9b-belts',()=>{setTool('gun');TG.G[0].b.click();draw()});
  await step('9b-frames',()=>{setTool('fr4');draw()});await step('9b-structure',()=>{setTool('stfloor');draw()});
  await step('9c-view',()=>{setTool('gun');$('bVw').click();draw()});await step('9d-threat',()=>{$('thr').click();draw()});
  for(const k of['Ports','Parts'])await step('9e-'+k,`muPop('');P.x=_f.cx*S;P.z=_f.cy*S+7;sel=_f;draw();$('info').querySelector('[data-mt=${k}]').click();draw()`);
  for(const k of['Craft','Stock','Hammer','Gear'])await step('9f-'+k,`P.x=hq.cx*S;P.z=(hq.cy+4)*S;sel=hq;draw();$('info').querySelector('[data-mt=${k}]').click();draw()`);
  await step('9g-ghost',()=>{const g=blds.find(b=>b.ghost&&b.mods);P.x=g.cx*S;P.z=g.cy*S+7;sel=g;draw()});await step('9h-off',()=>{sel=null;draw()});
  await step('10blueprints',()=>{bpAddFrom(_f);bpAddFrom(_f);bpBtn.click();draw()});
  await step('11sound',()=>{setTool('gun');$('bV').click();draw()});
  await step('12mixer',()=>{$('bV').click();mixToggle();draw()});
  await step('13map',()=>{mixToggle();mapToggle(1);mpTick();mapDraw()});
  await step('14menu',()=>{mapToggle(0);omOpen()});
  await step('15options',()=>{omClose();omOpen('opt')});
  await step('16controls',()=>{OM.tab='ctl';omDraw&&omDraw()});
  await step('17pack',()=>{omClose&&omClose();for(const k of Object.keys(IT).slice(0,14))pack[k]=9;bpToggle(1);const n=performance.now;let t=n.call(performance);performance.now=()=>t;for(let i=0;i<60;i++){t+=50;render(time,.05)}performance.now=n;hud()});
  await step('18raid',()=>{bpToggle(0);BP.v=BP.o=0;P.hp=30;waveN=12;enemies.push(...[]);draw()});
  await step('19continue',()=>{$('ov').style.display='flex';saveUI();const c=document.querySelector('#ov .card');if(c.scrollHeight>c.clientHeight+1)throw new Error('start card scrolls: '+c.scrollHeight+' in '+c.clientHeight)});
  await step('20tutorial-longest',()=>{$('ov').style.display='none';TUT.on=true;tutEl.style.display='';const L=TUT_STEPS.map((s,i)=>{tutEl.innerHTML='<span class="tutg"><b>Tutorial '+(i+1)+'/'+TUT_STEPS.length+' · '+s.c+'</b> · '+s.txt()+' <button id="tutX">Skip</button></span>';return[tutEl.offsetHeight,tutEl.innerHTML]});L.sort((a,b)=>b[0]-a[0]);tutEl.innerHTML=L[0][1];$('goal').style.display='none';sel=null;$('info').style.display='none';for(let i=0;i<3;i++)uiPlace()});
  if(errs.length){bad++;console.log(errs.join('\n'))}await pg.close()}
 console.log('\n'+(bad?bad+' problems':'PASS'));await b.close();srv.close()});
