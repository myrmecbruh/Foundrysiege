// Relay, radar, armour and flamethrower on drones' backs (js/99-backs-frame.js). usage: node dev/backs-frame-test.js [game dir] [picture prefix]
// usage: node dev/backs-test.js [game dir] [screenshot prefix]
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
  o.why=['relay','radar','flame','armor','harm'].map(k=>[bkWhy(mk('rover',9,9,[]),0,k),bkWhy(mk('pig',9,9,[]),0,k)]);CW.L=[];
  // a relay passes the grid on, wherever the drone goes, as long as something with power is in reach
  const D=HQ_R/S,K=RELAY_R/S,a=mk('rover',D-1,0,['relay']),b=mk('journ',D+K-2,0,['relay']),c=mk('rover',D+2*K-3,0,[]);run(3);o.relay=[bkOn(a,a.mods[0]),bkOn(b,b.mods[0]),c._in];a.ord={m:'go',x:(hq.cx+D-4)*S,z:hq.cy*S,l:0};a.x=a.ord.x;run(3);o.away=[bkOn(a,a.mods[0]),bkOn(b,b.mods[0]),c._in];
  a.x=a.ord.x=(hq.cx+D-1)*S;const fx=Math.floor(hq.cx+D+2*K-4),f=place('fr1',fx,Math.floor(hq.cy)+1,0,true);f.mods=[{k:'drawer',vx:[[0,0,0],[1,0,0],[0,0,1]],face:-1,ghost:0,paid:1,wp:1,p:0}];f.ghost=0;f.paid=f.wp=1;frameCalc(f);run(3);o.frame=f.npf;o.cable=pnLinks.length;
  // radar: runs on the charge, uncovers the map and moves with it
  CW.L=[];const r=mk('pig',5,-14,['radar']);run(6);o.radar=[r.mods[0].on,RD.L.length,Math.hypot(RD.L[0][0]-r.x/S,RD.L[0][1]-r.z/S)<1,cwT(r).mw-CWT.pig.mw,r.mods[0].r>RD.r0];r.e=0;r.x=r.ord.x=(hq.cx+80)*S;run(1);o.blind=[r.mods[0].on,RD.L.length];
  // armour: takes the hits, breaks, is repaired with the Zapper; healing armour mends itself
  CW.L=[];const p=mk('pig',10,0,['armor']),h0=p.hp;cwHurt(p,150);o.arm=[p.hp===h0,p.mods[0].hp];cwHurt(p,60);cwHurt(p,10);o.broke=[p.mods[0].ko,h0-p.hp];
  setTool('gun');P.x=p.x+2.6;P.z=p.z+1.6;P.y=0;const look=d=>{d._y=undefined;const g=eye()[1],t=gY(d.x,d.z)+.65;P.yaw=Math.atan2(P.x-d.x,P.z-d.z);P.pitch=Math.atan2(t-g,Math.hypot(P.x-d.x,P.z-d.z));doAim()};window.lookF=look;for(let i=0;i<40&&bkWorn(p);i++){look(p);fire();run(.15)}o.fixed=[p.mods[0].ko,p.mods[0].hp];
  const q=mk('pig',10,6,['harm']);cwHurt(q,100);const m0=q.mods[0].hp;run(5);o.harm=[m0,q.mods[0].hp];
  // flamethrower: fetches resin, burns what comes near, runs dry
  CW.L=[];P.x=(hq.cx+2)*S;P.z=(hq.cy+40)*S;const g=mk('pig',26,0,['flame']);g.ord=null;inv.resin=30;run(40,()=>g.mg>=20);o.fuel=[g.mg,inv.resin];const _u=updEnemy;updEnemy=(e,dt)=>{};spawn('crawl',{cx:hq.cx+30,cy:hq.cy,nest:0});const e=enemies[enemies.length-1];e.keep=1;e.x=g.x/S+3;e.y=g.z/S;e.hp=e.mhp=1e5;let on=0;run(8,()=>{on+=g.mods[0].on?1:0});o.burn=[1e5-e.hp,on,g.mg,g._s];e.dead=true;enemies=[];updEnemy=_u;
  sel=infoB=g;lastInfo='';renderInfo();const h=$('info').innerHTML;o.panel=[/Flamethrower/.test(h),/\/20/.test(h),/Target/.test(h)];sel=null;
  const mg=g.mg;loadGame(JSON.parse(JSON.stringify(svMake())));const n=CW.L.find(d=>d.k==='pig');o.load=[n.mods[0].k,n.mg===mg];run(1)}catch(e){o.err=e.stack}return o});
 console.log(JSON.stringify(r));if(r.err)process.exit(1);
 ck('a relay fits on a Dwarf, the big ones only on a Pig',!r.why[0][0]&&r.why.every(w=>!w[1])&&r.why.slice(1).every(w=>/Too big/.test(w[0])),r.why);
 ck('relays pass power from drone to drone and charge others',r.relay.every(Boolean),r.relay);ck('the chain breaks when one drives off',r.away[0]&&!r.away[1]&&!r.away[2],r.away);ck('a frame far out gets its power from a drone',r.frame>0,[r.frame,r.cable]);
 ck('radar: sees, follows the drone, draws 12 MW',r.radar[0]&&r.radar[1]===1&&r.radar[2]&&r.radar[3]===12&&r.radar[4],r.radar);ck('blind without charge',!r.blind[0]&&!r.blind[1],r.blind);
 ck('armour takes 200, then breaks',r.arm[0]&&r.arm[1]===50&&r.broke[0]===1&&r.broke[1]===10,[r.arm,r.broke]);ck('the Zapper repairs it',!r.fixed[0]&&r.fixed[1]===200,r.fixed);ck('healing armour mends itself',r.harm[0]===200&&r.harm[1]>200,r.harm);
 ck('flamethrower fetches fuel',r.fuel[0]===20&&r.fuel[1]===10,r.fuel);ck('and burns enemies',r.burn[0]>200&&r.burn[1]>10&&r.burn[2]<20,r.burn);ck('panel, save',r.panel.every(Boolean)&&r.load[0]==='flame'&&r.load[1],[r.panel,r.load]);
 if(shot)for(const[k,m]of[['rover','relay'],['pig','radar'],['pig','armor'],['pig','flame'],['pig','harm']]){await pg.evaluate(([k,m])=>{enemies=[];CW.L=[];const d=cwNew((hq.cx+13)*S,(hq.cy+5)*S,k);d.h=.6;d.l=0;d.ord={m:'go',x:d.x,z:d.z,l:0};d.mods=[{k:m,dk:0,vx:[[0,0,0]],face:-1,ghost:0,paid:1,wp:1,p:0}];frameCalc(d);d.mg=20;run(1);P.x=d.x+1.9;P.z=d.z+1.5;lookF(d);window.__stop=0;requestAnimationFrame(frame)},[k,m]);await pg.waitForTimeout(2200);await pg.evaluate(()=>window.__stop=1);await pg.screenshot({path:shot+m+'.png'})}
 if(errs.length){fail++;console.log(errs.slice(0,5).join('\n'))}console.log(fail?'FAILED '+fail:'PASS');await b.close();srv.close();process.exit(fail?1:0)});
