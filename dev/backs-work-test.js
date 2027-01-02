// Press, drawer, drill, storage and so on on drones' backs (js/99-backs-work.js), parts from storages. usage: node dev/backs-work-test.js [game dir] [picture prefix] [modules, comma]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'},T0=Date.now();
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:960,height:540}});const errs=[];pg.on('pageerror',e=>errs.push(e.message+' '+e.stack));pg.on('console',m=>{if(m.text().startsWith('# '))console.log(m.text(),((Date.now()-T0)/1000|0)+' s');if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 if(errs.length)console.log(errs.join('\n'));
const r=await pg.evaluate(()=>{const o={};try{window.__stop=1;document.getElementById('go').click();tier=3;for(let j=-30;j<=30;j++)for(let i=-60;i<=60;i++)if(Math.hypot(i,j)>4)rock.set(Math.floor(hq.cy+j)*W+Math.floor(hq.cx+i),0);
  window.run=(s,f)=>{for(let i=0;i<s*20;i++){waveT=999;enemies=enemies.filter(e=>e.keep);step(1/20);if(f&&f())return i/20}return s};CW.L=[];for(const k in inv)inv[k]=0;for(const k in pack)delete pack[k];P.x=(hq.cx+2)*S;P.z=(hq.cy+40)*S;setTool('gun');
  const mk=(k,x,y,m)=>{const d=cwNew((hq.cx+x)*S,(hq.cy+y)*S,k);d.l=0;d.mods=m.map((k,i)=>({k,dk:i,vx:[[0,0,i]],face:-1,ghost:0,paid:1,wp:1,p:0}));frameCalc(d);d.ord={m:'go',x:d.x,z:d.z,l:0};return d};
window.lookF=d=>{d._y=undefined;const g=eye()[1],t=gY(d.x,d.z)+.65;P.yaw=Math.atan2(P.x-d.x,P.z-d.z);P.pitch=Math.atan2(t-g,Math.hypot(P.x-d.x,P.z-d.z));doAim()};
  const reset=()=>{CW.L=[];for(const k in inv)inv[k]=0};const free=(k,x,y,m)=>{const d=mk(k,x,y,m);d.ord=null;return d};
  const fr=(t,x,y,M)=>{const f=place(t,Math.floor(hq.cx)+x,Math.floor(hq.cy)+y,0,true);f.mods=M.map(([k,vx,face])=>({k,vx,face:face??-1,ghost:0,paid:1,wp:1,p:0}));f.ghost=0;f.paid=f.wp=1;frameCalc(f);return f};
  o.why={};{const p=mk('pig',9,9,[]),r=mk('rover',9,9,[]);for(const k of MODS){o.why[k]=[bkWhy(r,0,k),bkWhy(p,0,k),MOD[k].v.length]}}
  // storage bay: four more
  reset();const s0=mk('pig',9,9,['store']);o.cap=[cwT(s0).cap,cwT(mk('pig',9,12,[])).cap];
  // own work from a storage; an output comes first
  reset();const SL=[[0,0,0],[1,0,0],[0,1,0],[1,1,0]],box=fr('fr1',8,-3,[['store',SL],['access',[[0,0,1],[1,0,1]]],['access',[[0,1,1],[1,1,1]]]]);box.st={fe:9};const gh=place('fr1',Math.floor(hq.cx)+14,Math.floor(hq.cy)-3,0,true);gh.ghost=1;gh.cost={fe:3};gh.paid=0;gh.wp=0;const w=free('pig',5,-6,[]);let src=0;run(60,()=>{if(w._j&&w._j.src===box)src=1;return gh.got&&gh.got.fe>=3});o.store=[src,gh.got,box.st.fe];
  const port=fr('fr1',8,4,[['store',SL.map(v=>[v[0],v[1],1])],['out',[[1,0,0]],0]]);port.st={cu:30};o.ports=[cwFree(port,'cu')];port._ot=time;o.ports.push(cwFree(port,'cu'));
  // press on its own work: a ghost wants gears, there is only iron. It is pressed on the way.
  // One order [gospel]: the HQ's bench and the press never make the same part, so 3 iron go and nothing is left over
  wbQ=[];wbP=-1;reset();gh.dead=1;blds=blds.filter(b=>b!==gh);const g2=place('fr1',Math.floor(hq.cx)+22,Math.floor(hq.cy)-6,0,true);g2.ghost=1;g2.cost={gear:1,rod:2};g2.paid=0;g2.wp=0;box.st={};inv.fe=6;const p1=free('pig',6,-6,['press']);let drove=0;run(90,()=>{if(p1.ld&&p1.ld.q&&p1.v>1)drove=1;return g2.got&&g2.got.gear>=1&&g2.got.rod>=2});o.press=[g2.got,inv.fe,drove];
  g2.dead=1;blds=blds.filter(b=>b!==g2);
  // drawer and charger on a route
  reset();inv.cu=4;const d1=free('pig',6,-6,['drawer']);d1.ord={m:'route',a:hq,b:box,k:'cu'};run(90,()=>box.st.wire>=4);o.draw=[{...box.st},inv.cu];reset();box.st={};inv.cell=2;const c1=free('pig',6,-6,['charg']);c1.ord={m:'route',a:hq,b:box,k:'cell'};run(120,()=>box.st.celc>=2);o.charg=[{...box.st},inv.cell];
  // socket: takes a charged cell along, uses it outside
  reset();inv.celc=1;const k1=free('pig',6,-6,['sock']);run(30,()=>k1.mods[0].held);const e0=[k1.mods[0].held,inv.celc];k1.e=.5;k1.x=(hq.cx+45)*S;k1.ord={m:'go',x:k1.x,z:k1.z,l:0};run(3);o.sock=[...e0,k1.e,k1.mods[0].e];
  // drill: on its own, and where it is sent
  reset();const near=nodes.filter(([x,y])=>cwIn((x+.5)*S,(y+.5)*S)).length;const q1=free('pig',6,-6,['drill']);let pk=0;run(120,()=>{if(q1.mods[0].on)pk++;return ['io','co','coal'].some(k=>inv[k]>=2)||Object.keys(inv).some(k=>inv[k]>=2)});o.drill=[near,pk,Object.fromEntries(Object.entries(inv).filter(e=>e[1]>0)),q1._s];
  const N=bkOres()[0];reset();const q2=free('pig',6,-6,['drill']);q2.ord={m:'go',x:(N.x+1.5)*S,z:(N.y+.5)*S,l:0};const pl={io:'fe',co:'cu'}[N.t],got=()=>(inv[N.t]||0)+(inv[pl]||0);run(120,()=>got()>=4);o.post=[N.t,got(),q2.ord&&q2.ord.m];
  // drone bay
  reset();const a1=mk('pig',8,-10,['bay']);LQ.L.length=0;lqDrop(hq.cx+16,hq.cy-10,6,time,0);run(90,()=>inv.lm>=6);run(30,()=>a1.mods[0].dr.s==='dock');const H=a1.mods[0].dr;o.bay=[inv.lm,H.s,Math.hypot(H.x-a1.x,H.z-a1.z)];
  a1.mods[0].dr._q={a:a1};a1.mods[0].dr._q.b=a1.mods[0].dr._q;reset();CW.L=[a1,mk('pig',12,-10,['press'])];CW.L[1].pr='rod';sel=infoB=CW.L[1];lastInfo='';renderInfo();o.panel=/data-a="bkpr"/.test($('info').innerHTML);sel=null;
  loadGame(JSON.parse(JSON.stringify(svMake())));o.load=[CW.L.length,CW.L.map(d=>d.mods[0]&&d.mods[0].k),CW.L[1]&&CW.L[1].pr];run(1);}catch(e){o.err=e.stack}return o});
 console.log(JSON.stringify(r));if(r.err)process.exit(1);
 ck('every module of up to 4 blocks fits on a Pig, ports do not',Object.entries(r.why).every(([k,w])=>['in','out','lift','access'].includes(k)?w[1]:w[2]<=4?!w[1]:w[1]),Object.entries(r.why).filter(([k,w])=>w[1]).map(([k,w])=>k+': '+w[1]));
 ck('storage bay: four more',r.cap[0]===r.cap[1]+4,r.cap);ck('brings parts from a storage',r.store[0]===1&&r.store[1]&&r.store[1].fe===3&&r.store[2]===6,r.store);ck('an output that moves things comes first',r.ports[0]>0&&r.ports[1]===0,r.ports);
 ck('press: makes what a ghost waits for, on the way',r.press[0]&&r.press[0].gear===1&&r.press[0].rod===2&&r.press[1]===3&&r.press[2]===1,r.press);ck('drawer on a route',r.draw[0].wire>=4,r.draw);ck('cell charger on a route',r.charg[0].celc===2,r.charg);
 ck('socket: charge outside power range',r.sock[0]===1&&r.sock[1]===0&&r.sock[2]>.6&&r.sock[3]<120,r.sock);ck('drill on its own',r.drill[1]>0&&Object.keys(r.drill[2]).length>0,r.drill);ck('drill where it is sent, stays',r.post[1]>=4&&r.post[2]==='go',r.post);
 ck('drone bay: collects and lands on its Pig',r.bay[0]===6&&r.bay[1]==='dock'&&r.bay[2]<1,r.bay);ck('panel, save',r.panel&&r.load[0]===2&&r.load[2]==='rod',[r.panel,r.load]);
 if(shot)for(const m of(process.argv[4]||'store,drill,press,drawer,charg,sock,bay').split(',')){await pg.evaluate(m=>{enemies=[];CW.L=[];const d=cwNew((hq.cx+13)*S,(hq.cy+5)*S,'pig');d.h=.6;d.l=0;d.ord={m:'go',x:d.x,z:d.z,l:0};d.mods=[{k:m,dk:0,vx:[[0,0,0]],face:-1,ghost:0,paid:1,wp:1,p:0}];frameCalc(d);if(m==='store')d.ld={k:'fe',n:6};run(1);P.x=d.x+1.9;P.z=d.z+1.5;P.y=m==='store'?1.2:0;lookF(d);window.__stop=0;requestAnimationFrame(frame)},m);await pg.waitForTimeout(2200);await pg.evaluate(()=>window.__stop=1);await pg.screenshot({path:shot+m+'.png'})}
 if(errs.length){fail++;console.log(errs.slice(0,5).join('\n'))}console.log(fail?'FAILED '+fail:'PASS');await b.close();srv.close();process.exit(fail?1:0)});
