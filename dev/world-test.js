// the endless world (v1.85): land is the same however you get to it, chunks come and go, far factories work and are saved, old saves load, walking stays smooth.
// usage: node dev/world-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1100,height:650}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+x+']':''))};
 await pg.addInitScript(()=>{window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:90000});await pg.evaluate(()=>localStorage.setItem('fs-snd','{"mute":true}'));await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;const o={};
  const land=(cx,cy)=>{const c=chunks.get(chK(cx,cy));return c?JSON.stringify([c.tiles,c.rocks,c.nodes,c.nodes.map(n=>ore.get(n[1]*W+n[0]))]):null};
  const go=(x,y)=>{P.x=x*S;P.z=y*S;chTick()},home0=land(0,0)+land(2,1);window.__land=land;window.__go=go;
  o.idx=[[-1,-1],[-500,300],[143,95],[90000,-70000]].every(([x,y])=>{const i=y*W+x;return tX(i)===x&&tY(i)===y&&lX(2*y*LW+2*x+1)===2*x+1&&lY(2*y*LW+2*x+1)===2*y});
  // reach the same place from two sides
  go(1000,-800);const A=land(20,-17);for(let k=0;k<20;k++)go(1000-k*60,-800+k*90);o.dropped=land(20,-17)===null;go(4000,-3000);go(1100,-900);o.same=A&&land(20,-17)===A;
  o.home=land(0,0)+land(2,1)===home0;o.count=chunks.size;o.rock=[...chunks.values()].filter(c=>!c.home).reduce((a,c)=>a+c.tiles.filter(i=>!rgFoot(tX(i),tY(i))).length,0)/[...chunks.values()].filter(c=>!c.home).length;o.rockHome=[...chunks.values()].filter(c=>c.home).reduce((a,c)=>a+c.tiles.length,0)/6;
  // nothing sticks to a dropped chunk
  o.clean=[...rock.m.keys()].every(i=>chHere(tX(i),tY(i)))&&nodes.every(n=>chHere(n[0],n[1]));
  // mine a node a bit, leave, return
  const n=chAt(1100,-900)&&nodes.find(n=>Math.abs(n[0]-1100)<90&&Math.abs(n[1]+900)<90),i=n[1]*W+n[0];ore.get(i).a-=700;const left=ore.get(i).a;go(3000,3000);const gone=!ore.get(i);go(1100,-900);o.ore=gone&&ore.get(i).a===left;
  // a drill, a belt and a wall out there, west and north of the start (negative places)
  tier=3;for(const k in WB)inv[k]=999;inv.fe=inv.cu=9999;go(-400,-300);const m=nodes.filter(n=>Math.hypot(n[0]+400,n[1]+300)<100&&n[2]!=='coal').map(n=>[n,canPlace('miner',n[0],n[1],0)]).find(q=>!q[1])[0];go(m[0]+6,m[1]+3);
  const f=place('miner',m[0],m[1],0,true);f.ghost=0;f.paid=1;f.hp=f.mhp;f.mods.forEach(q=>{q.ghost=0;q.paid=1});frameCalc(f);const p=f.fx.outs[0];let[x,y]=portLane(f,p);let nb=0;for(let k=0;k<6;k++){if(!place('belt',x/2,y/2,p.face,true))break;nb++;x+=DX[p.face];y+=DY[p.face]}
  let wl=0;for(let k=3;k<9&&!wl;k++)if(place('wall',m[0]-k,m[1]-k,0,true))wl=1;o.built=[!!f,nb,wl].join();o.far=[m[0],m[1]];go(4000,4000);o.kept=chHere(m[0],m[1]);stAdd(f,'io',5);for(let k=0;k<900;k++)step(1/30);
  o.runs=blds.filter(b=>b.t==='belt'&&b.it).length>=3; // what the drill holds went out onto the belts
  go(m[0]+6,m[1]+3);const s=svMake();o.kb=Math.round(JSON.stringify(s).length/1024);o.s=JSON.stringify([s.world,s.players]);saveGame();begin(svRead());paused=true;const s2=svMake();o.back=JSON.stringify([s2.world,s2.players])===o.s;delete o.s;o.oreBack=(go(1100,-900),ore.get(i)&&ore.get(i).a===left);
  // a save from v1.84: only the starting area, no wild part
  const old=JSON.parse(JSON.stringify(s));delete old.world.terrain.gen;delete old.world.terrain.wild;old.world.blds=[0];old.world.wrecks=[];old.players[0].P.x=100;old.players[0].P.z=90;const nr=old.world.terrain.rock;localStorage.setItem('fs-save1',JSON.stringify(old));begin(svRead());paused=true;const s3=svMake();o.old=started&&blds.length===1&&s3.world.terrain.rock===nr&&P.x===100;
  return o});
 ck('tile numbers work both ways',r.idx);ck('chunks are dropped behind you',r.dropped,r.count+' loaded');ck('the same land from any side',r.same);ck('the starting area never changes',r.home);ck('as stony as the start, on average',r.rock>r.rockHome*.5&&r.rock<r.rockHome*2,r.rock.toFixed(0)+' vs '+r.rockHome.toFixed(0)+' tiles a chunk');ck('dropped land leaves nothing behind',r.clean);ck('mined ore stays mined',r.ore);
 ck('building far out',/^true,[1-6],1$/.test(r.built),r.built+' at '+r.far);ck('its land stays loaded and it keeps working',r.kept&&r.runs);ck('saved and back',r.back&&r.oreBack,r.kb+' KB');ck('a v1.84 save loads',r.old);
 // drawing: walk 600 m and time the frames; plTick is part of every real frame and works out the land ahead (rgWarm)
 const w=await pg.evaluate(()=>{const t=[];let up=0;__go(170,48);for(let i=0;i<8;i++)render(time,.03);const c0=chCount;for(let i=0;i<300;i++){P.x+=2;const a=performance.now();chTick();groundTick();plTick();floraTick();t.push(performance.now()-a);if(i%60===59)render(time,.03)}t.sort((a,b)=>a-b);return{med:t[150],p95:t[285],max:t[299],n:chCount-c0,todo:gvTodo.length,fl:floraN}});
 const v=await pg.evaluate(()=>{for(let q;q=RG_TODO.pop();)rgGrid(q[0],rgPose(...q)); // in the game these are done while the start card is up
  const t=[];for(let i=0;i<1500;i++){P.x+=.2;const a=performance.now();chTick();const b=performance.now();groundTick();const c=performance.now();plTick();const d=performance.now();floraTick();const e=performance.now();t.push(e-a);if(e-a>16)(t.big||=[]).push([i,b-a,c-b,d-c,e-d].map(Math.round).join('/'))}const big=t.big;t.sort((a,b)=>a-b);return{p99:t[1485],max:t[1499],slow:t.filter(x=>x>16).length,big}});
 ck('running never stutters (12 m/s at 60 frames a second)',v.slow<=5&&v.max<60,`99% ${v.p99.toFixed(1)} ms, worst ${v.max.toFixed(1)}, over 16 ms: ${v.slow} of 1500 (frame/land/ground/regions/plants: ${v.big||'-'})`);
 ck('walking loads land smoothly',w.max<120&&w.todo<8,`${w.n} chunks, ms a frame: median ${w.med.toFixed(1)}, 95% ${w.p95.toFixed(1)}, worst ${w.max.toFixed(1)}`);ck('plants grow out there',w.fl>500,w.fl);
 if(shot)for(const[k,x,y,a,p]of[['far',-400,-300,.6,-.12],['edge',143,60,-1.57,-.15],['home',72,60,0,-.12],['down',300,40,2,-.6]]){await pg.evaluate(([x,y,a,p])=>{__go(x,y);P.y=0;P.yaw=a;P.pitch=p;for(let i=0;i<60;i++){groundTick();floraTick()}render(time,.03);render(time,.03);minimap()},[x,y,a,p]);await pg.screenshot({path:shot+'_'+k+'.png'})}
 ck('no errors',!errs.length,errs.slice(0,3).join('\n'));await b.close();srv.close();console.log(fail?'FAIL':'PASS');process.exit(fail?1:0)});
