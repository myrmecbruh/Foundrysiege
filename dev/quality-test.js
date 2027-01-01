// automatic quality (AQ in js/10-camera.js), fed with made-up frame rates: node dev/quality-test.js . [port]
const {chromium}=require('playwright'),{spawn}=require('child_process');const dir=process.argv[2]||'.',port=+process.argv[3]||8795;let bad=0;const ok=(c,t,x)=>{console.log((c?'ok   ':'FAIL ')+t+(x===undefined?'':' '+JSON.stringify(x)));if(!c)bad++};
(async()=>{const s=spawn('python3',['-m','http.server',port,'-d',dir],{stdio:'ignore'});await new Promise(r=>setTimeout(r,800));const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:900,height:500}}),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.addInitScript(()=>{const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>window.__hold?0:r(c)});await p.goto(`http://localhost:${port}/?all`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof TXL!=='undefined'&&TXL.on,null,{timeout:100000,polling:200});
 const r=await p.evaluate(()=>{window.__hold=1;TXL.all=false;TXL.n=0;started=true;paused=false;$('ov').style.display='none';const o={},go=(f,n)=>{for(let i=0;i<n;i++)autoStep(typeof f==='function'?f():f)},w0=gc.width,reset=()=>{Object.assign(AQ,{t:1,up:-1e9,hold:0,wait:120,down:-1e9,rest:0});aqSet(0)};
  localStorage['fs-aq']=3;go(60,1);o.again=AQ.n;aqSet(0);go(60,50);o.fast=AQ.n;go(30,200);o.cap30=AQ.n;go(24,1);go(60,1);go(24,2);o.blip=AQ.n;
  // a machine that gets faster with each step
  reset();const sim=k=>()=>Math.round(k*(1+.25*AQ.n));go(sim(22),300);o.slow=[AQ.n,sim(22)()];o.w=gc.width/w0;o.lod=[LODK,FLOD[0],CL_LOD[0]];render(1,.02);o.gl=gl.getError();o.aa=BL.samples;
  // there is room again
  go(60,400);o.back=AQ.n;o.lod2=[LODK,FLOD[0],CL_LOD[0]];o.full=gc.width===w0;
  // on the edge: too slow at step 1, fast at step 2: it must not swing
  reset();let n=0,l=0;for(let i=0;i<1200;i++){autoStep([24,25,50,50,50,50][AQ.n]);if(AQ.n!==l){n++;l=AQ.n}}o.swings=n;
  // nothing helps
  reset();let m=0;for(let i=0;i<60;i++){autoStep(15);m=Math.max(m,AQ.n)}o.useless=[m,AQ.n];
  reset();go(10,60);aqSet(5);render(1,.02);o.gl5=[gl.getError(),BL.samples];OPT.auto=0;omApply();go(10,20);o.off=AQ.n;OPT.auto=1;return o});
 ok(r.again===2,'the next visit starts one step better than the last ended');ok(r.fast===0&&r.cap30===0&&r.blip===0,'fast, held at 30, or a hiccup: nothing changes');ok(r.slow[0]>0&&r.slow[1]>=29,'slow: steps down until 30 is held',r.slow);ok(r.w<1&&r.lod[0]<1&&r.lod[1]<13&&r.lod[2]<45,'and the picture is lighter',[r.w,r.lod]);ok(r.back===0&&r.full&&r.lod2.join()==='1,13,45','with room it goes all the way back');
 ok(r.swings<=16,'on the edge it does not swing: changes in ten minutes',r.swings);ok(r.useless[0]===5&&r.useless[1]===0,'nothing helps: the picture is left alone');ok(r.off===0,'can be switched off');ok(!r.gl&&!r.gl5[0]&&!errs.length,'no errors',errs.slice(0,3));
 await b.close();s.kill();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
