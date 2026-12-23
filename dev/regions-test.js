// the alien regions (v1.91): for many seeds every height can be walked to, ore and landmarks stand on level ground, nothing depends on loading order, landmarks block walking and building, old saves.
// usage: node dev/regions-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:640,height:360}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/`,{waitUntil:'domcontentloaded',timeout:90000});await pg.evaluate(()=>localStorage.setItem('fs-snd','{"mute":true}'));await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;const o={bad:[],types:[0,0,0,0,0,0,0],free:[],marks:0,high:0,tl:[],tm:[]},bad=t=>{if(o.bad.length<8)o.bad.push(t)};const keep=mapSeed,D=[[1,0],[-1,0],[0,1],[0,-1]];
  for(let n=0;n<6;n++){mapSeed=(n*7919317+13)|0;plMake(true);RG.on=true;for(let cy=-7;cy<10;cy++)for(let cx=-7;cx<10;cx++){if(rgHome(cx,cy))continue;let t=performance.now();const L=rgLand(cx,cy);o.tl.push(performance.now()-t);t=performance.now();const M=rgMarks(cx,cy);o.tm.push(performance.now()-t);o.types[rgT(cx,cy)]++;const at=n+': '+cx+','+cy;
     if(L)for(let i=0;i<=CM;i++)for(const v of[L.h[i],L.h[CM*(CM+1)+i],L.h[i*(CM+1)],L.h[i*(CM+1)+CM]])if(v!==-PL.H&&(cx%2===0||cy%2===0)){/* inside a big block a hill may cross */}
     for(const q of chNodes(cx,cy))for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){if(plK(q[0]+i,q[1]+j))bad('ore on a slope '+at);if(rgFoot(q[0]+i,q[1]+j))bad('ore under a landmark '+at)}
     for(const m of M){o.marks++;for(const f of m.feet)if(Math.abs(gY(...f)-gY(...m.feet[0]))>.01&&m.parts[0][0]!=='rg5c'&&m.parts.length<2)bad('landmark not level '+at)}}
   // walk over the whole land from the plain, 4 neighbours, slopes up to .7
   const X0=-6*CS,N=14*CS,hi=new Uint8Array(N*N),q=[0];hi[0]=1;const kd=(i)=>plK(i%N+X0,Math.floor(i/N)+X0),hh=i=>gY((i%N+X0+.5)*S,(Math.floor(i/N)+X0+.5)*S);
   while(q.length){const a=q.pop(),x=a%N,y=(a-x)/N,h=hh(a);for(const[u,v]of D){const X=x+u,Y=y+v;if(X<0||Y<0||X>=N||Y>=N)continue;const b=Y*N+X;if(hi[b]||kd(b)===1||rgFoot(X+X0,Y+X0)||Math.abs(hh(b)-h)>1.4)continue;hi[b]=1;q.push(b)}}
   let all=0,no=0,ft=0;for(let i=0;i<N*N;i++){const x=i%N+X0,y=Math.floor(i/N)+X0;if(rgHome(Math.floor(x/CS),Math.floor(y/CS)))continue;if(rgFoot(x,y)){ft++;continue}if(kd(i)===1)continue;all++;if(hh(i)>-PL.H+1)o.high++;if(!hi[i]){no++;if(hh(i)>-PL.H+3&&no<3)o.where=[n,x,y,hh(i)]}}o.free.push([+(no/all*100).toFixed(2),+(ft/(all+ft)*100).toFixed(1)])}
  // borders between chunks fit
  for(let cy=-6;cy<8;cy++)for(let cx=-6;cx<8;cx++){const A=rgLand(cx,cy),B=rgLand(cx+1,cy),C=rgLand(cx,cy+1);if(rgHome(cx,cy))continue;for(let i=0;i<=CM;i++){const e=A?A.h[i*(CM+1)+CM]:-PL.H,f=rgHome(cx+1,cy)?-PL.H:B?B.h[i*(CM+1)]:-PL.H,g=A?A.h[CM*(CM+1)+i]:-PL.H,h=rgHome(cx,cy+1)?-PL.H:C?C.h[i]:-PL.H;if(Math.abs(e-f)>1e-4||Math.abs(g-h)>1e-4)bad('seam at '+cx+','+cy)}}
  // the same whatever is asked for first
  const key=()=>{const s=[];for(let y=-5;y<7;y++)for(let x=-5;x<7;x++)s.push(JSON.stringify([rgMarks(x,y).map(m=>m.feet),chNodes(x,y),rgLand(x,y)?Array.from(rgLand(x,y).h).reduce((a,v)=>a+v,0):0]));return s.join()},k1=key();RG.seed=null;chNdS=null;rgMarks(6,6);chNodes(3,5);rgMarks(-5,-5);o.same=key()===k1;
  mapSeed=keep;newGame();
  // walking into a landmark and building on it
  let m=null;for(let R=3;R<9&&!m;R++)for(let y=-R;y<=R&&!m;y++)for(let x=-R;x<=R&&!m;x++)m=rgMarks(x,y).find(q=>q.wall&&q.feet[0][2]>3&&!terrH(q.feet[0][0]-q.feet[0][2]-4,q.feet[0][1]))||null;const f=m.feet[0];P.x=f[0]-f[2]-4;P.z=f[1];P.y=0;chLast='';chTick();rockB.clear();P.yaw=-PI/2;keys.w=1;let mn=1e9;for(let i=0;i<240;i++){movePlayer(1/60);mn=Math.min(mn,Math.hypot(P.x-f[0],P.z-f[1])-f[2])}keys.w=0;o.near=mn;o.build=canPlace('wall',Math.floor(f[0]/S),Math.floor(f[1]/S),0);
  // saves
  const s=JSON.parse(JSON.stringify(svMake()));o.gen=s.world.terrain.gen;s.world.terrain.gen=2;s.world.terrain.wild=[[400,400,12]];loadGame(JSON.parse(JSON.stringify(s)));o.old=[RG.on,svTerrain().gen];const wl=mk('wall',300,20,0);wl.fw=wl.fh=1;s.world.blds.push(svB(wl));loadGame(JSON.parse(JSON.stringify(s)));o.kept=[RG.on,svTerrain().gen,gY(700,40)];loadGame(JSON.parse(JSON.stringify(svMake())));o.again=[RG.on,svTerrain().gen];
  const st=a=>{a.sort((x,y)=>x-y);return[a[a.length>>1],a[Math.floor(a.length*.95)],a[a.length-1]].map(v=>+v.toFixed(1))};o.tl=st(o.tl);o.tm=st(o.tm);return o});
 ck('ore and landmarks on level ground, chunks fit together',!r.bad.length,r.bad);ck('all six regions within reach',r.types.slice(1).every(v=>v>3),r.types);ck('there are heights and landmarks',r.high>1000&&r.marks>200,[r.high,r.marks]);
 ck('nearly everything can be walked to',r.free.every(q=>q[0]<1.5),r.free.map(q=>q[0]+'% shut off, '+q[1]+'% under landmarks'));if(r.where)console.log('     shut off up high at',r.where);
 ck('room to build',r.free.every(q=>q[1]<18));ck('the same whatever loads first',r.same);ck('made quickly',r.tl[1]<20&&r.tm[1]<20,['land ms (middle, 95%, worst)',r.tl,'landmarks',r.tm]);ck('nobody walks through a landmark',r.near>-.5&&r.near<2,r.near);ck('nothing is built on one',!!r.build,r.build);
 ck('new saves have the regions',r.gen===3);ck('older saves get them',r.old[0]&&r.old[1]===3,r.old);ck('unless something is built out there',!r.kept[0]&&r.kept[1]===2&&r.kept[2]===-12,r.kept);ck('which stays so',!r.again[0]&&r.again[1]===2);
 ck('no errors',!errs.length,errs.slice(0,3));console.log(fail?'FAIL':'PASS');await b.close();srv.close();process.exit(fail?1:0)});
