// The tier 3 drones: each carries as many items as it has claws, the claws come out and go back in, the Golem's feet stay where they stand, big modules on its back (furnace, generator core, arc emitter), saved and loaded.
// usage: node dev/tier3-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:480,height:270}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(async()=>{const o={};try{window.__stop=1;document.getElementById('go').click();tier=3;const KS=Object.keys(T3);
  const run=(s,f)=>{for(let i=0;i<s*20;i++){waveT=999;enemies=enemies.filter(e=>e.keep);step(1/20);if(f&&f())return i/20}return s},reset=()=>{CW.L=[];enemies=[];CW.P.length=0};
  for(let j=-14;j<=14;j++)for(let i=4;i<=34;i++)rock.set(Math.floor(hq.cy+j)*W+Math.floor(hq.cx+i),0);P.x=(hq.cx-6)*S;P.z=(hq.cy+8)*S;
  const mk=(k,x,y,ms=[])=>{const d=cwNew((hq.cx+x)*S,(hq.cy+y)*S,k);d.l=0;d.mods=ms.map((m,i)=>({k:m,dk:i,vx:[[0,0,i]],face:-1,ghost:0,paid:1,wp:1,p:0}));frameCalc(d);return d};
  // a full load from the HQ to a ghost
  o.load={};const box=place('fr1',Math.floor(hq.cx)+14,Math.floor(hq.cy)-3,0,true);for(const k of KS){reset();inv={...inv,gear:40};const d=mk(k,8,2);Object.assign(box,{ghost:1,cost:{gear:CWT[k].cap},got:{},paid:0,wp:0});const w0=CW.L;CW.L=[];run(1);CW.L=w0;let most=0;run(40,()=>{if(d.ld)most=Math.max(most,d.ld.n);return box.paid||(box.got||{}).gear>=CWT[k].cap});o.load[k]=[most,(box.got||{}).gear||0,!!box.paid]}destroy(box,true);
  // which modules fit
  reset();const fit=k=>{const d=mk(k,9,9);return(BK_AT[k]||[]).map((_,i)=>Math.max(0,...MODS.filter(m=>!bkWhy(d,i,m)).map(m=>MOD[m].v.length)))};o.fit=Object.fromEntries(KS.map(k=>[k,fit(k)]));o.why=[bkWhy(mk('pig',9,12),0,'furnace'),bkWhy(mk('mule',9,13),0,'repair')];
  // furnace on a route
  reset();const st=place('fr1',Math.floor(hq.cx)+13,Math.floor(hq.cy)+4,0,true);Object.assign(st,{ghost:0,paid:1,hp:st.mhp});st.mods=[{k:'store',vx:[[0,0,0],[1,0,0],[0,1,0],[1,1,0]],face:-1,ghost:0,paid:1,wp:1,p:0}];frameCalc(st);inv.io=30;const g=mk('golem',7,3,['furnace']);g.ord={m:'route',a:hq,b:st,k:'io'};run(150,()=>st.st.fe>=8);o.furn=[st.st.fe||0,st.st.io||0];
  // generator core: coal from the HQ, charge outside power range
  reset();inv.coal=10;const n=mk('golem',7,3,['gencore']);run(30,()=>n.mods[0].held>=4);o.gen=[n.mods[0].held,inv.coal];n.x=(hq.cx+70)*S;n.ord={m:'go',x:n.x,z:n.z,l:0};n.e=.3;run(3);o.gen.push(n.mods[0].on,n.e>.3,n._in,bkSay(n,n.mods[0]));
  // arc emitter: fights, needs no rounds, leaves the charge alone while nobody is near
  reset();const a=mk('golem',28,-4,['arc']);a.ord={m:'go',x:a.x,z:a.z,l:0};run(2);o.arc=[cwT(a).mw];spawn('crawl',{cx:hq.cx+30,cy:hq.cy,nest:0});const e=enemies[enemies.length-1];e.keep=1;e.x=a.x/S+4;e.y=a.z/S;e.hp=e.mhp=300;const _u=updEnemy;updEnemy=()=>{};let mw=0;a.ord=null;run(8,()=>{mw=Math.max(mw,cwT(a).mw);return e.hp<=240});updEnemy=_u;o.arc.push(e.hp,a._s,a.mg,mw);
  // looks: claws and feet
  reset();await new Promise(r=>{const t=setInterval(()=>{if(txOK('tier3t')&&txOK('tier3u')&&txOK('imp')){clearInterval(t);r()}},100)});const pn=performance.now.bind(performance);let now=pn();performance.now=()=>now;const look=(d,n,f)=>{for(let i=0;i<n;i++){now+=1000/60;time+=1/60;if(f)f(1/60);CW_DR[d.k](d,3,.5);for(const q in TXR.q)TXR.q[q].n=0}};
  o.claw={};for(const k of KS){const d=mk(k,9,-8);look(d,5);const a0=[...d._cu];d.ld={k:'gear',n:1};d._ld=1;look(d,60);const a1=[...d._cu];d._ld=0;d._rch=0;look(d,60);o.claw[k]=[a0,a1,[...d._cu]].map(L=>L.join())}
  const w=mk('golem',9,-10);w.h=0;look(w,5);const hold=[];let down=0,slid=0,far=0;for(const v of[2,10])look(w,240,dt=>{const F=w._g6&&w._g6.F.map(q=>[q.x,q.z,q.s]);if(hold.F)hold.F.forEach((q,i)=>{if(!q[2]&&!F[i][2]){down++;if(Math.hypot(q[0]-F[i][0],q[1]-F[i][1])>.001)slid++}far=Math.max(far,Math.hypot(F[i][0]-w.x,F[i][1]-w.z))});hold.F=F;w.v=v;w.x+=v*dt});o.feet=[down,slid,far];w.v=0;look(w,120);o.rest=w._g6.F.map(q=>q.s).join();performance.now=pn;
  // saved
  reset();mk('golem',9,9,['arc']);mk('mule',9,11).ld={k:'gear',n:12};loadGame(JSON.parse(JSON.stringify(svMake())));o.save=[CW.L.map(d=>d.k).join(),CW.L[0].mods[0].k,CW.L[1].ld.n]}catch(e){o.err=e.stack}return o});
 if(r.err)console.log(r.err);else{
 for(const k in r.load)ck(k+': a claw for each item',r.load[k][0]>0&&(r.load[k][1]>0||r.load[k][2]),r.load[k]);ck('the Mule takes twelve at once',r.load.mule[0]===12,r.load.mule);
 ck('small, medium and large backs',JSON.stringify(r.fit)==='{"porter":[4],"ram":[4,1],"mule":[],"golem":[8],"pilot":[1],"overseer":[4]}',r.fit);ck('says who can carry it',/a Golem can/.test(r.why[0])&&/A Mule has no room/.test(r.why[1]),r.why);
 ck('furnace on a Golem smelts on its route',r.furn[0]>=8&&!r.furn[1],r.furn);ck('generator core charges its own drone outside power range',r.gen[0]===4&&r.gen[1]<=6&&r.gen[2]&&r.gen[3]&&!r.gen[4],r.gen);ck('arc emitter fights, and draws its power only then',r.arc[0]<3&&r.arc[1]===240&&r.arc[4]>20,r.arc);
 for(const k in r.claw){const n=r.claw[k][0].split(',').length,z=Array(n).fill(-1);ck(k+': claws in, out, holding',r.claw[k][0]===z.join()&&r.claw[k][1]===[1,1,...z].slice(0,n).join()&&r.claw[k][2]===[0,...z].slice(0,n).join(),r.claw[k])}
 ck('feet on the ground never slide',r.feet[0]>500&&!r.feet[1]&&r.feet[2]<1.7,r.feet);ck('stands still on six',r.rest==='0,0,0,0,0,0',r.rest);ck('saved',r.save[0]==='golem,mule'&&r.save[1]==='arc'&&r.save[2]===12,r.save)}
 if(errs.length)console.log(errs.join('\n'));console.log(fail||errs.length||r.err?'FAILED '+fail:'PASS');await b.close();srv.close();process.exit(fail||errs.length||r.err?1:0)});
