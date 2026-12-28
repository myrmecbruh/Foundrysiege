// the memory budget (js/00-memory.js) on an emulated phone: node dev/memory-test.js . [port]
const {chromium,devices}=require('playwright'),{spawn}=require('child_process');const dir=process.argv[2]||'.',port=+process.argv[3]||8790;let bad=0;const ok=(c,t)=>{console.log((c?'ok   ':'FAIL ')+t);if(!c)bad++};
(async()=>{const s=spawn('python3',['-m','http.server',port,'-d',dir],{stdio:'ignore'});await new Promise(r=>setTimeout(r,800));const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const errs=[],U=`http://localhost:${port}/`,open=async(cx,q)=>{const p=await cx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.addInitScript(()=>{Object.defineProperty(Navigator.prototype,'deviceMemory',{get:()=>undefined});/* as on an iPhone */const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>window.__hold?0:r(c)});await p.goto(U+q,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof TXL!=='undefined'&&TXL.on,null,{timeout:80000,polling:200});await p.evaluate(()=>{window.__hold=1});return p};
 const cx=await b.newContext({...devices['iPhone 13 landscape']});let p=await open(cx,'');
 ok(await p.evaluate(()=>MEM.on&&MEM.cap===850&&!MEM.hit),'a phone starts with 850 MB');
 // truth: ask the card for every picture we know of
 const u0=await p.evaluate(()=>MEM.used());console.log('     after loading: about',u0.toFixed(0),'MB');ok(u0>300&&u0<850,'the count is believable');
 const r=await p.evaluate(async()=>{const W=t=>new Promise(r=>setTimeout(r,t)),o={};started=true;MEM.t=100;
  const want=['store','lab','works'];for(const k of want)txOK(k);for(let i=0;i<60&&!want.every(k=>TXR.tex[TXL.of[k]||k]);i++)await W(200);o.came=want.every(k=>TXR.tex[k]);
  const a=MEM.used();MEM.t+=100;for(const s of MEM.sets.values()){const L=s.get();if(L&&s.id!=='lab'&&s.id!=='works')L.u=MEM.t}MEM.cap=a-10;MEM.room();o.freed=a-MEM.used();o.kept=!!TXR.tex.store;o.gone=want.filter(k=>!TXR.tex[k]).length;o.n=MEM.log.free;
  MEM.cap=2000;for(const k of want)txOK(k);for(let i=0;i<60&&!want.every(k=>TXR.tex[k]);i++)await W(200);o.back=want.every(k=>TXR.tex[k]);
  // everything in use: the pictures get smaller
  for(const s of MEM.sets.values()){const L=s.get();if(L)L.u=MEM.t}MEM.cap=1;const c=MEM.used(),px=t=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);const q=new Uint8Array(4),e=MEM.info.get(t),l=Math.log2(e.w)-4;gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,l);gl.readPixels(5,9,1,1,gl.RGBA,gl.UNSIGNED_BYTE,q);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);return[...q].join()};
  const T=TXR.tex.store,w=MEM.info.get(T[0]).w,v=px(T[0]);for(let i=0;i<80;i++)MEM.room();o.small=c-MEM.used();o.w=[w,MEM.info.get(TXR.tex.store[0]).w];o.same=v===px(TXR.tex.store[0]);o.half=MEM.log.half;o.gl=gl.getError();
  let big=0;for(const s of MEM.sets.values())for(const t of(s.get()||[]).slice(0,3))if((MEM.info.get(t)||{}).w>384)big++;o.big=big;
  render(1,.02);o.gl2=gl.getError();
  // sounds
  const B=(n,q)=>{SND.buf[n]=q};SND.ready=true;const n=Object.keys(SFX).find(k=>!SFX[k].f&&!SFX[k].late&&k[0]!=='u');SND.ctx=SND.ctx||new AudioContext();B(n,[SND.ctx.createBuffer(1,48000,24000)]);SND.buf[n].u=0;MEM.t=500;sndIdle(()=>true);o.quiet=!SND.buf[n].length;sndMake(n,{},false);for(let i=0;i<40&&!SND.buf[n][0];i++)await W(100);o.loud=!!SND.buf[n][0];
  MEM.cap=850;return o});console.log('    ',JSON.stringify(r));
 ok(r.came,'sets come when wanted');ok(r.n>0&&r.gone>0&&r.freed>=10,'over the budget, what is not in use goes');ok(r.kept,'what is in use stays');ok(r.back,'and comes back when wanted');
 ok(r.small>50&&r.big===0,'all in use: pictures get smaller');ok(r.same&&r.w[1]<r.w[0]&&r.w[1]>=256||r.w[0]===256,'and still show the same');ok(!r.gl&&!r.gl2,'no graphics errors');ok(r.quiet&&r.loud,'an idle sound goes and comes back');
 await p.screenshot({path:'/tmp/mem-small.png'});
 // a proper goodbye, then a sudden end
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof MEM!=='undefined');ok(await p.evaluate(()=>!MEM.hit&&MEM.cap===850),'an ordinary reload changes nothing');
 const st=await p.evaluate(()=>{MEM.gone=true;const o=JSON.parse(localStorage['fs-mem']);o.live=Date.now();o.used=700;return JSON.stringify(o)});await p.close();
 const boot=async v=>{const c=await b.newContext({...devices['iPhone 13 landscape']});await c.addInitScript(()=>Object.defineProperty(Navigator.prototype,'deviceMemory',{get:()=>undefined}));await c.addInitScript(v=>{if(!sessionStorage.x){sessionStorage.x=1;localStorage['fs-mem']=v}},v);const q=await c.newPage();await q.goto(U,{waitUntil:'commit'});await q.waitForFunction(()=>typeof MEM!=='undefined'&&!!MEM.learn);const o=await q.evaluate(()=>({hit:MEM.hit,cap:MEM.cap,n:MEM.n}));await c.close();return o};
 let o=await boot(st);ok(o.hit&&o.cap===595&&o.n===1,'closed by the browser at 700 MB: next budget 595 '+JSON.stringify(o));
 o=await boot(JSON.stringify({cap:595,n:1,bad:700,used:500,live:Date.now()-3e5}));ok(!o.hit&&o.cap===595,'opened again much later: budget kept');
 const pc=await(await b.newContext()).newPage();await pc.goto(U,{waitUntil:'commit'});await pc.waitForFunction(()=>typeof MEM!=='undefined'&&!!MEM.tick);ok(await pc.evaluate(()=>!MEM.on),'a PC has no budget');
 ok(!errs.length,'no errors '+errs.slice(0,4).join(' | ').slice(0,500));await b.close();s.kill();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
