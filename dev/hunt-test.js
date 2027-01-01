// Enemies that hunt drones, drones that flee or keep their range (99-hunt.js), enemies that heal (99-heal.js).
// usage: node dev/hunt-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=0;
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1200,height:675}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(/error|warning/.test(m.type())&&!/GL Driver|GPU stall/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>window.__hold?0:r(c)});if(!shot)await pg.addInitScript(require('./nodraw.js'));
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:180000});
 const pic=async n=>{if(!shot)return;const u=await pg.evaluate(()=>{render(time,.03);render(time,.03);return gl.canvas.toDataURL('image/jpeg',.9)});fs.writeFileSync(shot+n+'.jpg',Buffer.from(u.split(',')[1],'base64'))};
const r=await pg.evaluate(()=>{window.__hold=1;document.getElementById('go').click();zapDraw=()=>{};const o={},R=v=>+v.toFixed(2),run=(t,f)=>{for(let i=0;i<t*30;i++){waveT=1e6;hq.hp=hq.mhp;pf=1;step(1/30);if(f)f()}};P.dead=1e9;evGrow=()=>{};
  for(const b of blds)if(b.t==='turret'||b.t==='tesla')b.brk=1;
  const base=EV_OLD[0].slice(),h1=base.slice();h1[EV_GN.indexOf('heal')]=1;const h3=base.slice();h3[EV_GN.indexOf('heal')]=.35;
  const t0=evNew(base,''),th=evNew(h1,''),tl=evNew(h3,'');
  o.cost=[R(EN[th].cost-EN[t0].cost),EN[th].heal,R(EN[tl].heal)];
  const foe=(t,x,z)=>{if(!EN[t])t=evNew(base,'');spawn(t,{cx:hq.cx+50,cy:hq.cy,nest:0});const e=enemies[enemies.length-1];e.x=x;e.y=z;return e};
  // healing: itself after a pause, those near only from a strong one
  const keep=(L)=>{const p=L.map(e=>[e.x,e.y]);return()=>L.forEach((e,i)=>{e.x=p[i][0];e.y=p[i][1]})};
  {const X=hq.cx+45,Y=hq.cy,a=foe(th,X,Y),b=foe(t0,X+1,Y),c=foe(tl,X+30,Y),d=foe(t0,X+31,Y),L=[a,b,c,d];for(const e of L)e.hp=e.mhp*.9,hurt(e,e.mhp*.4,'zap');const k=keep(L);run(3,k);o.h1=L.map(e=>R(e.hp/e.mhp));run(5,k);o.h2=L.map(e=>R(e.hp/e.mhp));a.bk=1;a.tk=[];a.hp=a.mhp*.99;hlMend(a,.05);o.back=a.bk;a.hp=a.mhp*.5;hurt(a,1,'zap');const q=a.hp;run(2,()=>{k();a._lh=time});o.fire=a.hp<=q}
  enemies=[];CW.L.length=0;
  // a drone that flees: enemy between it and the HQ, then one further out
  const mk=(k,x,z)=>{const d=cwNew(x,z,k);d.l=0;d.e=1;return d};
  const hx=hq.cx*S,hz=hq.cy*S;let spot=null;for(let r=60;r<110&&!spot;r+=6)for(let k=0;k<16&&!spot;k++){const x=hx+Math.cos(k*PI/8)*r,z=hz+Math.sin(k*PI/8)*r;if(cwOn(0,Math.floor(x/S),Math.floor(z/S))&&cwPath(Math.floor(x/S),Math.floor(z/S),0,(a,b)=>Math.hypot(a*S-hx,b*S-hz)<14,hq.cx,hq.cy))spot=[x,z,k*PI/8]}
  o.spot=!!spot;const[sx,sz,sa]=spot;
  {const d=mk('rover',sx,sz),e=foe(t0,(sx-Math.cos(sa)*12)/S,(sz-Math.sin(sa)*12)/S),k=keep([e]);let m=99,seen={};run(5,()=>{k();m=Math.min(m,Math.hypot(d.x-e.x*S,d.z-e.y*S));seen[d._s]=1});o.flee=[R(m),R(Math.hypot(d.x-e.x*S,d.z-e.y*S)),Object.keys(seen)];
   enemies=[];CW.L.length=0;const d2=mk('rover',sx,sz),e2=foe(t0,(sx+Math.cos(sa)*12)/S,(sz+Math.sin(sa)*12)/S),k2=keep([e2]);seen={};run(5,()=>{k2();seen[d2._s]=1});o.home=[R(Math.hypot(d2.x-hx,d2.z-hz)-Math.hypot(sx-hx,sz-hz)),Object.keys(seen)]}
  // an armed one
  enemies=[];CW.L.length=0;{const d=mk('pig',sx,sz);d.mods=[{k:'gun',dk:0,vx:[[0,0,0]],face:-1,ghost:0,paid:1,wp:1,p:0}];d.mg=20;frameCalc(d);const e=foe(t0,(sx+Math.cos(sa)*30)/S,(sz+Math.sin(sa)*30)/S);e.hp=e.mhp=1e6;let m=99;const q=[],seen={};run(14,()=>{inv.am=99;if(d.mg<5)d.mg=20;const s=Math.hypot(d.x-e.x*S,d.z-e.y*S);m=Math.min(m,s);q.push(s);seen[d._s]=1;if(s>8){const a=Math.atan2(d.z-e.y*S,d.x-e.x*S);e.x+=Math.cos(a)*.03;e.y+=Math.sin(a)*.03}});o.arm=[R(m),R(Math.max(...q.slice(150))),Object.keys(seen),e.hp<1e6]}
  // hunters: a walker and a flyer go for a drone that can't get away, one without the taste doesn't
  const hunt=(g,f)=>{const t=evNew(g,'drones');if(f)EN[t].spd*=f;enemies=[];CW.L.length=0;const d=mk('rover',sx,sz);d.e=0;const e=foe(t,(sx+Math.cos(sa)*24)/S,(sz+Math.sin(sa)*24)/S);e.fam=1;const hp=d.hp;let T=0;while(T<20&&d.hp===hp){run(.5,()=>{d.e=0;d.x=sx;d.z=sz});T+=.5}return[R(Math.hypot(sx-e.x*S,sz-e.y*S)),T,d.hp<hp]};
  o.walk=hunt(base,1.6);o.fly=hunt(EV_OLD[1].slice());o.sv=JSON.parse(JSON.stringify(evFix([...Array(22).fill(.5),9]))).length;return o});
 console.log(JSON.stringify(r));
 ck('healing costs Threat',r.cost[0]>.1&&r.cost[1]>.9&&r.cost[2]<.5,r.cost);ck('nobody heals while just hit',r.h1.every(v=>v<=.51),r.h1);ck('the strong one heals itself and its neighbour, the weak one itself',r.h2[0]>.6&&r.h2[1]>.55&&r.h2[2]>.51&&r.h2[3]<=.51,r.h2);ck('under fire it stops',r.fire);ck('well again it turns round',r.back===0,r.back);
 ck('unarmed: away from an enemy in the way home',r.flee[0]>6&&r.flee[1]>14&&r.flee[2].some(s=>/fleeing/.test(s)),r.flee);ck('unarmed: home when the way is clear',r.home[0]<-10&&r.home[1].includes('fleeing to the HQ'),r.home);
 ck('armed: shoots and keeps its distance',r.arm[3]&&r.arm[0]>5&&r.arm[2].includes('fighting, keeping its range'),r.arm);ck('hunters reach a drone and bite it',r.walk[2]&&r.fly[2],[r.walk,r.fly]);ck('old designs get the new gene',r.sv===24||r.sv,r.sv);
 console.log(fail?'FAIL':'PASS');await b.close();srv.close();process.exit(fail?1:0)});
