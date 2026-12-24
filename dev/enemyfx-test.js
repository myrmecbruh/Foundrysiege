// node dev/enemyfx-test.js . <out prefix> <crawl|fly|brute|nest|walk|prints> : kills one enemy (or lets a group walk) in the real game and saves a strip of stills.
// The clock is stepped by hand, so it is quick without a graphics card: only the stills are drawn.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),out=process.argv[3]||'/tmp/efx',kind=process.argv[4]||'crawl';
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:760,height:430}}),errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&!/GPU stall|GL Driver/.test(m.text()))errs.push(m.text().slice(0,300))});
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');const p=performance.now.bind(performance);window.__now=null;performance.now=()=>window.__now??p();const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>window.__hold?(window.__cb=c,0):r(c)});
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:"domcontentloaded",timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.done&&typeof ZH!=='undefined'&&ZH.ok&&EF.ok&&!TXR.pend&&ZH.tex.dust&&ZH.tex.spark,null,{timeout:90000});
 await pg.evaluate(()=>{document.getElementById('go').click();window.__hold=true;window.__now=performance.now()});await pg.waitForTimeout(400);
 const info=await pg.evaluate(k=>{tod0=.25-time/GRS.daylen;P.hp=1e9;enemies=[];spawnQ=[];waveT=1e6;const far=new Set();let best=null,bs=-1;for(let i=0;i<4000;i++){const x=10+Math.random()*(HW-20)|0,y=10+Math.random()*(HH-20)|0;let ok=true;for(let a=-7;a<=7&&ok;a++)for(let c=-7;c<=7;c++){const q=(y+a)*W+x+c;if(grid.get(q)||rock.get(q)||ore.get(q)){ok=false;break}}if(ok){best=[x,y];break}}
   const[x,y]=best||[HW>>1,H>>1];window.__c=[x,y];const D={crawl:3.4,fly:7.5,brute:8.5,nest:15,walk:8,prints:4.5}[k];P.x=x*S-D*.55;P.z=y*S+D*.85;P.y=k==='nest'?4:/walk|prints/.test(k)?1.2:k==='brute'?1.2:.4;P.yaw=0;
   window.__look=(tx,ty,tz)=>{const e=eye(),d=[tx-e[0],ty-e[1],tz-e[2]],l=Math.hypot(...d);P.yaw=Math.atan2(-d[0],-d[2]);P.pitch=Math.asin(d[1]/l)};
   if(k==='nest'){const n={nest:true,cx:x,cy:y,x:x-1,y:y-1,hp:1,mhp:100};Object.assign(n,{...nests[0],cx:x,cy:y,x:x-1,y:y-1,hp:1});nests.push(n);window.__t=n}
   else if(/walk|prints/.test(k)){for(const[t,dx,dy]of[['brute',-3.5,-1],['crawl',-4,1],['crawl',-4.5,2],['fly',-4,-4]]){spawn(t,{cx:x+dx,cy:y+dy});const e=enemies[enemies.length-1];e.x=x+dx;e.y=y+dy;e.hd=0}}
   else{spawn(k,{cx:x,cy:y});const e=enemies[0];e.x=x;e.y=y;e.hd=.3;e.hp=1;window.__t=e}
   updEnemy=(e,dt)=>{if(/walk|prints/.test(k))moveTo(e,e.x+5,e.y,dt)};
   window.__sim=n=>{for(let i=0;i<n;i++){__now+=33.3;time+=.0333;for(const e of enemies){updEnemy(e,.0333);enemy3(e,time)}for(const n of nests)if(Math.hypot(n.cx*S-P.x,n.cy*S-P.z)<150)fab3(n,time,.03);zhDraw(time);for(const q in FOE.list)FOE.list[q].length=0;if(typeof wfxStep==='function')wfxStep(.033)}};
   return{x,y}},kind);
 const draw=async(n,look)=>{const u=await pg.evaluate(([l])=>{__look(...l);const s=paused;render(time,.001);return cv3()},[look]).catch(e=>errs.push('draw '+e.message));if(u)fs.writeFileSync(`${out}-${kind}-${n}.jpg`,Buffer.from(u.split(',')[1],'base64'))};
 await pg.evaluate(()=>{zapDraw=()=>{};window.cv3=()=>{const c=gl.canvas;return c.toDataURL('image/jpeg',.9)}});
 const c=await pg.evaluate(()=>[__c[0]*S,__c[1]*S]),H={crawl:.4,fly:2.2,brute:1.3,nest:2.6,walk:.6,prints:0}[kind],ts={crawl:[-1,.1,.45,.8,1.4,2,5,13],fly:[-1,.3,.8,1.17,1.35,1.9,2.6,5],brute:[-1,.6,1.2,1.7,2.6,3.4,7,24],nest:[-1,1.2,1.9,2.7,3.4,4.5,5.6,9],walk:[1,2,3.2],prints:[2.6]}[kind];
 await pg.evaluate(()=>__sim(6));let t=0;const w0=Date.now();
 for(let i=0;i<ts.length;i++){if(/walk|prints/.test(kind)){await pg.evaluate(n=>__sim(n),Math.round((ts[i]-t)*30));t=ts[i]}else if(ts[i]>=0){if(!t&&!i||i===1)await pg.evaluate(()=>{hurt(__t,1e6);enemies=enemies.filter(e=>!e.dead)});await pg.evaluate(n=>__sim(n),Math.max(1,Math.round((ts[i]-t)*30)));t=ts[i]}
  await draw(i,[c[0]+(kind==='fly'?1.5:/walk|prints/.test(kind)?-1:0),H*(ts[i]>1.5&&!/walk|prints/.test(kind)?.6:1),c[1]])}
 console.log(kind,JSON.stringify(info),'drawn in',Date.now()-w0,'ms, prints',await pg.evaluate(()=>EF.n+' sprites '+EF.sp.length+' glErr '+gl.getError()));console.log([...new Set(errs)].join('\n')||'no errors');await b.close();srv.close()});
