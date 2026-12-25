// Music: the right loop for calm, the minute before a wave and a raid, smooth passes, the Music slider, and its level under the effects. Usage: node dev/music-test.js [dir=.]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),dir=path.resolve(process.argv[2]||'.'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg'};let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(c||x===undefined?'':'  ['+x+']'))};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}const h={'content-type':T[path.extname(u)]||'application/octet-stream','accept-ranges':'bytes'};
 const m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||'');if(m){const a=+m[1],z=m[2]?+m[2]:d.length-1;r.writeHead(206,{...h,'content-range':`bytes ${a}-${z}/${d.length}`,'content-length':z-a+1});r.end(d.subarray(a,z+1));return}r.writeHead(200,h);r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-angle='+(process.env.GPU||'swiftshader'),'--autoplay-policy=no-user-gesture-required']}),url=`http://localhost:${srv.address().port}/?all&built`;
 const pg=await b.newPage({viewport:{width:1000,height:640}}),errs=[];pg.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>pg.evaluate(f,a),wait=t=>pg.waitForTimeout(t);
 await pg.goto(url,{timeout:90000});await pg.waitForSelector('#load',{state:'detached',timeout:60000});await pg.click('#go');await pg.waitForFunction(()=>SND.ready,null,{timeout:40000});
 await E(()=>{tutEnd('skip');waveT=400;enemies.length=0;spawnQ.length=0;const a=SND.ctx.createAnalyser();a.fftSize=4096;SND.bus.mu.connect(a);const b2=SND.ctx.createAnalyser();b2.fftSize=4096;SND.bus.game.connect(b2);
  window.MT={lv:x=>{const d=new Float32Array(4096);x.getFloatTimeDomainData(d);let s=0;for(const v of d)s+=v*v;return 10*Math.log10(s/4096+1e-12)},a,b2}});
 const now=()=>E(()=>({on:MU.on,lv:MT.lv(MT.a),g:Object.fromEntries(Object.entries(MU.T).map(([k,s])=>[k,+(s.g?s.g.gain.value:0).toFixed(3)]))}));
 await wait(5000);let s=await now();ok('calm while building',s.on==='calm'&&s.g.calm>.3&&s.lv>-60,JSON.stringify(s));
 await E(()=>{waveT=50});await wait(5000);s=await now();ok('tense in the last minute',s.on==='tense'&&s.g.tense>.4&&s.g.calm<.05&&s.lv>-60,JSON.stringify(s));
 await E(()=>{const n=nests[0];for(let i=0;i<3;i++)spawn('crawl',n);waveT=300});await wait(2500);s=await now();ok('raid while drones are out',s.on==='raid'&&s.g.raid>.45&&s.lv>-60,JSON.stringify(s));
 await E(()=>{enemies.length=0});await wait(3000);s=await now();ok('raid holds a moment after the last drone',s.on==='raid',s.on);
 await E(()=>{MU.hold=-99});await wait(4500);s=await now();ok('back to calm',s.on==='calm'&&s.g.calm>.3&&s.g.raid<.05,JSON.stringify(s));
 // a pass ends: jump near the end and watch the level through the crossfade
 const lv=await E(async()=>{const s=MU.T.calm,e=s.el[s.i];e.a.currentTime=s.len-1.5;const L=[];for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,100));L.push(MT.lv(MT.a))}return{L,i:s.i,t:s.el[s.i].a.currentTime}});
 ok('the next pass takes over with no gap',lv.t<3&&Math.min(...lv.L)>Math.max(...lv.L)-14,lv.L.map(v=>v.toFixed(0)).join(' ')+' t '+lv.t.toFixed(2));
 const g=await E(async()=>{const a=MT.lv(MT.b2),m=MT.lv(MT.a);SND.vol.mu=0;sndMix();await new Promise(r=>setTimeout(r,600));const z=MT.lv(MT.a);SND.vol.mu=SND_DEF.mu;sndMix();return{a,m,z}});
 ok('Music slider silences it',g.z<g.m-30,JSON.stringify(g));ok('the mixer has a Music group',await E(()=>SND_BUS.mu==='Music'));
 await E(()=>{paused=true});await wait(800);ok('pause hushes it',(await E(()=>MT.lv(MT.b2)))<-70);await E(()=>{paused=false});
 ok('no page errors',!errs.length,errs.join(' | '));console.log(bad?'FAIL '+bad:'PASS');await b.close();srv.close();process.exit(bad?1:0)});
