// v2.40: the hookup ghost a frame brings when placed beside a powered one, moving it, ghost colours, the look of a frame without power
// usage: node dev/hookup-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1280,height:720}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0,null,{timeout:170000});
 const out=await pg.evaluate(()=>{window.requestAnimationFrame=()=>0;localStorage.setItem('fs-tut','skip');document.getElementById('go').click();const out=window.__o=[],ck=(l,ok,x)=>out.push((ok?'ok   ':'FAIL ')+l+(x===undefined?'':' ['+JSON.stringify(x)+']'));
  waveT=1e9;tier=3;TUT.on=false;pack={};payParts=()=>null;affordP=()=>true;
  // open ground out of the HQ's reach, with a powered relay pole near it
  let X,Y;const D0=Math.ceil(HQ_R/S)+8;find:for(let r=D0;r<D0+30;r++)for(let a=0;a<64;a++){const x=Math.round(hq.cx+Math.cos(a*PI/32)*r),y=Math.round(hq.cy+Math.sin(a*PI/32)*r);let ok=true;for(let j=-4;j<12&&ok;j++)for(let i=-4;i<12;i++){if(plErr('fr1',x+i,y+j)||canPlace('fr1',x+i,y+j,0)&&!/Need/.test(canPlace('fr1',x+i,y+j,0))||ore.get((y+j)*W+x+i)){ok=false;break}}if(ok){X=x;Y=y;break find}}
  ck('found open ground',X!==undefined,[X,Y]);const _hq=[hq.cx,hq.cy];P.x=(X-2)*S;P.z=(Y-2)*S;P.y=0;
  const build=f=>{f.ghost=0;f.paid=1;f.hp=f.mhp;for(const m of f.mods){m.ghost=0;m.paid=1}frameCalc(f)},tick=()=>{pnetT=0;step(.02);pnetT=0;step(.02)},hk=f=>f.mods.filter(m=>m.k==='power'),pop=()=>{for(const o of blds.slice())if(o!==hq)destroy(o,true)};
  // power source: a frame with a generator core that always runs
  const gen=(x,y,t='fr1',v=[0,0,1])=>{const f=place(t,x,y,0,true);f.mods.push({k:'power',vx:[v],face:-1,ghost:0,paid:1,wp:1,p:0});build(f);f.st.coal=20;f.mods.push({k:'gencore',vx:[],face:-1,ghost:0,paid:1,fuel:1e6,p:0});frameCalc(f);f.mods.pop();f.fx.work=[{k:'gencore',vx:[],fuel:1e6,mult:1,p:0}];tick();return f};
  let A=gen(X,Y);ck('source has power',A.npf>0,A.npf);
  ck('a frame placed by code gets none',!hk(place('fr1',X+1,Y,0,true)).length);remove(blds[blds.length-1]);
  ck('no hookup away from any frame',!hk(place('fr1',X+4,Y,0)).length);remove(blds[blds.length-1]);
  ck('nor corner to corner',!hk(place('fr1',X+1,Y+1,0)).length);remove(blds[blds.length-1]);
  const all=[];for(const[t,x,y,d]of[['fr1',X+1,Y,0],['fr1',X-1,Y,0],['fr1',X,Y+1,1],['fr3',X+1,Y,0],['fr3',X,Y+1,1],['fr2',X-2,Y,0],['fr4',X+1,Y,0],['fr5',X,Y-1,0]]){const f=place(t,x,y,d);if(!f){all.push([t,'not placed']);continue}const n=hk(f).length;build(f);tick();if(n!==1||!(f.npf>0))all.push([t,x-X,y-Y,n,f.npf]);destroy(f,true);tick()}
  ck('every shape on every side: one hookup, powered once welded',!all.length,all);
  // a row of ghosts
  let r=[1,2,3].map(i=>place('fr1',X+i,Y,0));ck('a row of ghosts passes it on',r.every(f=>hk(f).length===1));r.forEach(build);tick();ck('and all have power',r.every(f=>f.npf>0));pop();
  // neighbour's hookup too far: it gets one too, and loses it when the new frame goes
  A=gen(X,Y,'fr3',[0,0,1]);const far=A.fw>A.fh?[X+3,Y]:[X,Y+3];let N=place('fr1',far[0],far[1],0);ck('far hookup: the neighbour gets a ghost too',hk(N).length===1&&hk(A).length===2,[hk(N).length,hk(A).length]);
  remove(N);ck('which goes with the frame',hk(A).length===1);N=place('fr1',far[0],far[1],0);modGrind(N,hk(N)[0]);ck('or with its hookup',hk(A).length===1&&!hk(N).length);remove(N);N=place('fr1',far[0],far[1],0);build(N);for(const m of A.mods)m.ghost=0;frameCalc(A);A.fx.work=[{k:'gencore',vx:[],fuel:1e6,mult:1,p:0}];tick();ck('welded: power gets through',N.npf>0,N.npf);pop();
  // moving, taking off, stepping aside
  A=gen(X,Y);N=place('fr1',X+1,Y,0);const look=(v)=>{const w=slotW(N,v);P.x=(X+3.2)*S;P.z=(Y+2.2)*S;P.y=0;const e=eye(),g=gY(N.cx*S,N.cy*S);P.yaw=Math.atan2(e[0]-w[0],e[2]-w[2]);P.pitch=Math.atan2(w[1]+g-e[1],Math.hypot(w[0]-e[0],w[2]-e[2]));doAim()};
  setTool('module');modK='power';modRot=0;const v0=hk(N)[0].vx[0].join();look([1,1,0]);modPlace();ck('moved inside the unwelded frame',hk(N).length===1&&hk(N)[0].vx[0].join()!==v0,[v0,hk(N)[0].vx[0].join()]);
  modK='store';modRot=0;look([1,1,0]);const n0=N.mods.length;modPlace();ck('other modules still wait for the frame',N.mods.length===n0);
  N.ghost=0;N.paid=1;N.hp=N.mhp;hk(N)[0].vx=[[1,1,0]];modK='beacon';modRot=0;look([1,1,0]);modPlace();const bc=N.mods.find(m=>m.k==='beacon');ck('steps aside for another module',bc&&hk(N).length===1&&hk(N)[0].vx[0].join()!==bc.vx[0].join(),N.mods.map(m=>m.k+m.vx[0]));
  ck('still links',!ahPlan(N));hk(N)[0].paid=1;const v1=hk(N)[0].vx[0].join();modK='power';look([0,1,1]);modPlace();ck('once paid it stays, a second one is a second one',hk(N).length===2&&hk(N)[0].vx[0].join()===v1,hk(N).map(m=>m.vx[0]));
  remove(N);N=place('fr1',X+1,Y,0);const S0=JSON.stringify(N.mods);modGrind(N,hk(N)[0]);for(let i=0;i<40;i++)step(.05);ck('taken off, it stays off',!hk(N).length);
  // blueprints: one that has its hookup in reach needs nothing more
  remove(N);N=place('turret',X+1,Y,0);ck('a turret keeps its own hookup',hk(N).length===1,hk(N).length);pop();A=gen(X,Y,'fr3',[0,0,1]);N=place('fr1',far[0],far[1],0);N.ghost=0;N.paid=1;frameCalc(N);tutLay('turret');ck('Lay them out: one hookup, all modules, linked',hk(N).length===1&&N.mods.length===4&&!ahPlan(N),N.mods.map(m=>m.k));pop();A=gen(X,Y);N=place('fr1',X+1,Y,0);
  // words and plug
  remove(N);N=place('fr1',X+1,Y,0);N.ghost=0;N.paid=1;N.hp=N.mhp;frameCalc(N);N.age0=time-5;AHD.t=-1;const why=()=>{AHD.t=-1;const q=ahScan().find(q=>q.b===N);return q&&[q.w,q.at.length]};ck('says weld its hookup',why()?.[0]==='weld',why());modGrind(N,hk(N)[0]);ck('says add one',why()?.[0]==='add',why());ahAdd(N);hk(N)[0].ghost=0;frameCalc(N);tick();ck('nothing to say once it has power',!why()&&N.npf>0);
  hk(N)[0].ko=1;frameCalc(N);tick();ck('says repair',why()?.[0]==='ko');const Z=place('fr1',X+6,Y+6,0,true);Z.ghost=0;Z.age0=time-5;frameCalc(Z);AHD.t=-1;ck('a lone empty frame is left alone',!ahScan().some(q=>q.b===Z));
  const fam={power:4,junc:5,in:5,fan:6,dish:7,gun:8,furnace:9,sw:10,flame:8,bed:9,bay:5};ck('family colours',Object.keys(fam).every(k=>txFam(k)===fam[k]),Object.keys(fam).map(k=>k+txFam(k)));
  pop();A=gen(X,Y);window.__={X,Y,gen,build,tick,hk};return out}).catch(async e=>[...await pg.evaluate(()=>window.__o||[]),'FAIL '+e.stack]);
 console.log(out.join('\n'));
 if(shot&&!out.some(l=>/Error/.test(l))){const snap=async(n,f)=>{const e=await pg.evaluate(f);await pg.evaluate(()=>{doAim();hud();render(time,.016);render(time,.016)});await pg.screenshot({path:shot+n+'.png'});if(e)console.log(n,JSON.stringify(e))};
  await pg.evaluate(()=>{window.at=(x,z,h,tx,ty,tz)=>{P.x=x;P.z=z;P.y=h;const e=eye(),g=gY(tx,tz);P.yaw=Math.atan2(e[0]-tx,e[2]-tz);P.pitch=Math.atan2(ty+g-e[1],Math.hypot(tx-e[0],tz-e[2]))};time=Math.max(time,30)});
  await snap('1_preview',()=>{const{X,Y}=__;setTool('fr1');at((X+1.5)*S,(Y+4.2)*S,0,(X+1.5)*S,0,(Y+.6)*S)});
  await snap('2_dead',()=>{const{X,Y}=__,N=place('fr1',X+1,Y,0);N.ghost=0;N.paid=1;N.hp=N.mhp;N.age0=time-9;frameCalc(N);setTool('gun');AHD.t=-1;while(!ahBlink(N))time+=.05;at((X+1.6)*S,(Y+3)*S,0,(X+1.1)*S,1.2,(Y+1)*S);return ahScan().length});
  await snap('3_ghosts',()=>{const{X,Y}=__;const f=place('smelter',X+3,Y,0);const g=place('turret',X+5,Y,0),h=place('asm',X+7,Y,0);for(const q of[f,g,h])if(q){q.ghost=q===h?1:0;q.paid=1;q.hp=q.mhp;q.age0=time;frameCalc(q)}at((X+6)*S,(Y+6)*S,0,(X+5.5)*S,1.5,(Y+1)*S);return[!!f,!!g,!!h]})}
 console.log(errs.slice(0,5).join('\n')||'no errors');await b.close();srv.close();process.exit(errs.length||out.some(l=>l.startsWith('FAIL'))?1:0)});
