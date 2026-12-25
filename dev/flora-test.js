// Ground plants: first load, frame rate and pictures. Usage: node dev/flora-test.js [dir=.] [outdir] [shots]   (needs playwright; real GPU: GPU=d3d11)
// Fresh browser profile every run, so the shader compile is timed as for a first-time visitor. Frame rate is measured unlocked, at fixed spots of a fixed map.
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'.'),out=process.argv[3],shots=process.argv[4],T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const prof=fs.mkdtempSync(path.join(os.tmpdir(),'fsflora-')),gpu=process.env.GPU||'d3d11';
 const c=await chromium.launchPersistentContext(prof,{headless:!process.env.HEAD,viewport:{width:1920,height:1080},args:['--use-angle='+gpu,'--enable-gpu','--ignore-gpu-blocklist','--disable-gpu-vsync','--disable-frame-rate-limit','--mute-audio']});
 const errs=[];try{const pg=c.pages()[0]||await c.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.text().slice(0,300))});
  const t0=Date.now();await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{timeout:180000});await pg.waitForFunction(()=>!document.getElementById('load')||document.getElementById('load').classList.contains('out'),null,{timeout:180000});const load=Date.now()-t0;
  await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));
  const info=await pg.evaluate(()=>{const e=gl.getExtension('WEBGL_debug_renderer_info');return[e&&gl.getParameter(e.UNMASKED_RENDERER_WEBGL)]});
  await pg.evaluate(()=>document.getElementById('go').click());await pg.waitForTimeout(1500);await pg.evaluate(()=>{try{tutEnd('skip')}catch(e){}const r=Math.random;Math.random=()=>0.4242;newGame();Math.random=r;waveT=1e9;raidT=1e9;for(const id of['hud','o2'])0});
  const spots=await pg.evaluate(()=>{const cl=[...chunks.values()].filter(c=>c.home).flatMap(c=>floraClusters(c)),o=[];if(typeof HAB!=='undefined'){for(let h=0;h<HAB.length;h++){let best=null,bn=-1;for(const c of cl)if(c.h===h&&c.x>20&&c.z>20&&c.x<HW*S-20&&c.z<HH*S-20){const n=cl.filter(d=>d.h===h&&Math.hypot(d.x-c.x,d.z-c.z)<9).length;if(n>bn){bn=n;best=c}}if(best)o.push([HAB[h].n,best.x,best.z])}}else o.push(['a',70,60],['b',200,60],['c',100,150],['d',220,140],['e',60,110]);o.push(['by the ship',hq.cx*S+10,(hq.y+hq.fh+8)*S]);return o});
  if(process.env.HOUR)await pg.evaluate(h=>{GRS.freeze=1;todFrozen=(h-6)/24},+process.env.HOUR);
  if(process.env.CLOSE){ // one close-up of every kind, standing still: is the foot blending into the soil?
   const {kinds}=await pg.evaluate(()=>{paused=false;zapDraw=()=>true;for(const f of FLORA)f.amp=0;for(const i of['ui','bar'])0;return{kinds:FLORA.map(f=>f.k)}});
   for(let i=0;i<kinds.length;i++){await pg.evaluate(async i=>{const A=floraAll[i];let b=0,bs=-1;for(let j=0;j<A.length;j+=4){if(A[j]<30||A[j+1]<30||A[j]>HW*S-30||A[j+1]>HH*S-30)continue;let n=0;for(let k=0;k<A.length;k+=4)if(Math.hypot(A[k]-A[j],A[k+1]-A[j+1])<1)n++;const s=A[j+3]+n*.12;if(s>bs){bs=s;b=j}}P.x=A[b];P.z=A[b+1]+1.5;P.y=-.75;P.yaw=0;P.pitch=-.42;const y=P.y;const t=setInterval(()=>{P.y=y;P.vy=0},1);await new Promise(r=>setTimeout(r,450));window._ci&&clearInterval(window._ci);window._ci=t},i);
    await pg.screenshot({path:path.join(out,shots+'_'+kinds[i]+'.png'),clip:{x:480,y:240,width:960,height:680}})}
  }
  const res=[];for(const[n,x,z]of process.env.SPOTS?JSON.parse(process.env.SPOTS):spots){const m=await pg.evaluate(async([x,z])=>{P.x=x;P.z=z+4;P.y=0;P.yaw=0;P.pitch=-.22;await new Promise(r=>setTimeout(r,700));
    const px=new Uint8Array(4);let k=0;const a=performance.now();await new Promise(r=>{const f=()=>{k++;gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);performance.now()-a>2500?r():requestAnimationFrame(f)};requestAnimationFrame(f)});
    let tri=0;for(const f of FLORA)if(f.lod)for(const L of f.lod)tri+=L.inst*L.n/3;else tri+=(f.inst||0)*(f.n||f.count||f.vn||0)/3;return{ms:+((performance.now()-a)/k).toFixed(2),plants:floraN,tri:Math.round(tri)}},[x,z]);res.push([n,x|0,z|0,m]);
   if(shots&&out)await pg.screenshot({path:path.join(out,(shots+'_'+n).replace(/ /g,'_')+'.png')})}
  if(process.env.EVAL)console.log('EVAL',JSON.stringify(await pg.evaluate(process.env.EVAL)));
  if(process.env.LIST)console.log('SPOTS='+JSON.stringify(spots));console.log(JSON.stringify({load,gpu:info[0],hour:process.env.HOUR}));for(const r of res)console.log(r[0].padEnd(16),r[1],r[2],JSON.stringify(r[3]));
 }finally{console.log('errors:',errs.length?[...new Set(errs)].slice(0,8):'none');await c.close();srv.close();fs.rmSync(prof,{recursive:true,force:true,maxRetries:5})}});
