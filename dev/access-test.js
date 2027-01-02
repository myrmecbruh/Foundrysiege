// drone access port, new pump and water jacket shapes, older saves (v3.76). usage: node dev/access-test.js [game dir] [picture prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:640,height:400}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;WEA.force=0;const o={},said=[],_t=toast;toast=(m,r)=>{said.push(m);_t(m,r)};
  const run=(s,f)=>{for(let i=0;i<s*20;i++){waveT=999;enemies=[];step(1/20);if(f&&f())return i/20}return f?-1:s};
  P.x=(hq.cx-6)*S;P.z=(hq.cy+8)*S;for(let j=-16;j<=16;j++)for(let i=5;i<=30;i++)rock.set(Math.floor(hq.cy+j)*W+Math.floor(hq.cx+i),0);
  const fr=(t,dx,dy,mods)=>{let x=Math.floor(hq.cx+dx),y=Math.floor(hq.cy+dy),f=null;for(let n=0;n<60&&!f;n++)f=place(t,x+n%10,y+(n/10|0),0,true);f.ghost=0;f.paid=1;f.hp=f.mhp;for(const[k,vx]of mods||[])f.mods.push({k,vx,face:-1,ghost:0,paid:1,wp:1,p:0});frameCalc(f);orderDirty=true;return f};
  const A=fr('fr2',9,-4,[]),D=fdim(A),L=D[0]>D[1]?0:1,at=(u,v,z)=>L?[v,u,z]:[u,v,z]; // u along the frame
  const mid=[at(1,0,0),at(1,1,0)],end=[at(0,0,1),at(0,1,1)],side=[at(1,0,1),at(2,0,1)];o.fit=[modFit(A,'access',mid,-1),modFit(A,'access',end,-1),modFit(A,'access',side,-1)];
  A.mods.push({k:'store',vx:[at(0,0,0),at(1,0,0),at(0,1,0),at(1,1,0)],face:-1,ghost:0,paid:1,wp:1,p:0});A.st={steel:30};inv.steel=0;frameCalc(A);run(3);o.none=[CW.st.length,cwAny('steel'),/Access port/.test(framePanel(A))];
  const ac={k:'access',vx:side,face:-1,ghost:0,paid:1,wp:1,p:0};A.mods.push(ac);frameCalc(A);run(4);o.has=[CW.st.length,cwAny('steel')];window.AC=ac;window.A_=A;
  // a ghost that needs the steel: drones fetch it at the port, standing in front of it
  const G=fr('fr1',14,4,[]);G.mods.push({k:'store',vx:SLAB,face:-1,ghost:1,paid:0,wp:0,p:0});const c0=MOD.store.cost;MOD.store.cost={steel:2};const q=cwPort(A).f[0],far=[];let took=-1;
  for(let i=0;i<900;i++){const was=A.st.steel||0;run(.05);if((A.st.steel||0)<was)for(const d of CW.L)if(d.ld&&d.ld.k==='steel'&&!far.some(f=>f[0]===d.id))far.push([d.id,+((d.x-(q.nx>0?q.x1:q.x0))*q.nx+(d.z-(q.nz>0?q.z1:q.z0))*q.nz).toFixed(2)]);if(!Object.keys(cwOwed(G)).length){took=i*.05;break}}
  o.fetch=[took,far,A.st.steel];MOD.store.cost=c0;
  // a route to a machine without one waits and says so, then goes on
  const B=fr('fr1',16,-9,[['store',SLAB]]),d=CW.L[0];inv.cu=60;cwSet(d,{m:'route',a:hq,b:B,k:'cu'});run(14);o.route=[B.st.cu||0,d._s];B.mods.push({k:'access',vx:[[0,0,1],[1,0,1]],face:-1,ghost:0,paid:1,wp:1,p:0});frameCalc(B);o.route2=run(40,()=>(B.st.cu||0)>1);cwSet(d,null);
  // shapes
  o.or=[MOD.pump.or.length,MOD.jacket.or.length,MOD.pump.or.every(v=>v.length===3&&v.every(q=>!q[2])),MOD.jacket.or.every(v=>v.length===5)];
  // an older save: four-slot pump and jackets, storage without a port
  const C=fr('fr2',9,10,[]),E=fr('fr1',18,10,[]);C.mods.push({k:'pump',vx:[at(0,0,0),at(1,0,0),at(0,1,0),at(1,1,0)],face:-1,ghost:0,paid:1,wp:1,p:0},{k:'jacket',vx:[at(3,0,0),at(3,1,0),at(3,0,1),at(3,1,1)],face:-1,ghost:0,paid:1,wp:1,p:0});
  E.mods.push({k:'jacket',vx:[[0,0,0],[1,0,0],[0,0,1],[1,0,1]],face:-1,ghost:0,paid:1,wp:1,p:0},{k:'store',vx:[[0,1,0],[1,1,0]],face:-1,ghost:0,paid:1,wp:1,p:0},{k:'store',vx:[[0,1,1],[1,1,1]],face:-1,ghost:0,paid:1,wp:1,p:0});frameCalc(C);frameCalc(E);
  const pos=[C.x,C.y,E.x,E.y],s=JSON.parse(JSON.stringify(svMake()));delete s.world.acc;said.length=0;loadGame(s);const C2=blds.find(b=>b.x===pos[0]&&b.y===pos[1]),E2=blds.find(b=>b.x===pos[2]&&b.y===pos[3]);
  o.old=[C2.mods.map(m=>m.vx.length),E2.mods.map(m=>m.vx.length),C2.mods.every(m=>!!txR(C2,m)),E2.mods[0].vx.length===4&&!!txR(E2,E2.mods[0]),said.filter(t=>/Access port/.test(t))];
  {const all=C2.mods.flatMap(m=>m.vx.map(v=>v.join()));o.over=new Set(all).size===all.length}
  const s2=JSON.parse(JSON.stringify(svMake()));said.length=0;loadGame(s2);o.again=said.filter(t=>/Access port/.test(t)).length;window.C_=C2;window.run_=run;return o});
 console.log(JSON.stringify(r));
 ck('long side out of the frame',!!r.fit[0]&&!r.fit[1]&&!r.fit[2],r.fit);ck('a Storage bay alone is closed to drones',r.none[0]===0&&r.none[1]===0&&r.none[2],r.none);ck('with a port it is open',r.has[0]===1&&r.has[1]===30,r.has);
 ck('drones fetch there, in front of it',r.fetch[0]>0&&r.fetch[1].length>0&&r.fetch[1].every(f=>f[1]>0&&f[1]<3.2)&&r.fetch[2]===28,r.fetch);ck('a route waits for a port and says so',r.route[0]===0&&/Access port/.test(r.route[1]),r.route);ck('then delivers',r.route2>0,r.route2);
 ck('pump 4 turns, jacket 24',r.or[0]===4&&r.or[1]===24&&r.or[2]&&r.or[3],r.or);ck('old pump and jacket take their new shape where there is room',r.old[0].join()==='3,5'&&r.old[1][0]===4&&r.old[2]&&r.old[3]&&r.over,r.old);ck('told once about the ports',r.old[4].length===1&&r.again===0,[r.old[4],r.again]);
 if(shot){await pg.evaluate(()=>{const A=blds.find(b=>b.mods&&b.mods.some(m=>m.k==='access')&&b.t==='fr2');const q=cwPort(A).f[0];window.cam=(x,z,y,tx,tz,ty)=>{P.x=x;P.z=z;P.y=y;const e=eye(),dx=tx-e[0],dz=tz-e[2];P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(ty+gY(tx,tz)-e[1],Math.hypot(dx,dz))};window.shoot=()=>{CW.L=[];paused=false;for(let i=0;i<8;i++){run_(.05);render(time,.1)}paused=true;gl.finish();window.draw=()=>{doAim();render(time,.03)};draw()};
   const cx=(q.x0+q.x1)/2,cz=(q.z0+q.z1)/2;cam(cx+q.nx*3.6+q.nz*1.6,cz+q.nz*3.6+q.nx*1.6,.6,cx,cz,1);shoot()});await pg.screenshot({path:shot+'access.png'});
  await pg.evaluate(()=>{const C=C_;C.mods.splice(0);const D=fdim(C),L=D[0]>D[1]?0:1,at=(u,v,z)=>L?[v,u,z]:[u,v,z];C.mods.push({k:'pump',vx:[at(0,0,0),at(1,0,0),at(0,1,0)],face:-1,ghost:0,paid:1,wp:1,p:0},{k:'jacket',vx:[at(3,0,0),at(3,1,0),at(3,0,1),at(3,1,1),at(2,0,0)],face:-1,ghost:0,paid:1,wp:1,p:0});frameCalc(C);cam((C.x+C.fw/2)*S+(L?3.6:.8),(C.y+C.fh/2)*S+(L?.8:3.6),.8,C.cx*S,C.cy*S,.9);shoot()});await pg.screenshot({path:shot+'water.png'})}
 if(errs.length)console.log(errs.join('\n'));console.log(fail||errs.length?'FAILED '+fail:'PASS');await b.close();srv.close();process.exit(fail||errs.length?1:0)});
