// sounds of liquids (99-water-sound.js): each kind is heard near it and not far away, wading and a splash, ground loops stop in liquid, cheap.
// usage: node dev/water-sound-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:[...(process.env.GPU?['--use-angle='+process.env.GPU]:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']),'--autoplay-policy=no-user-gesture-required']});
 const pg=await b.newPage({viewport:{width:900,height:520}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack||e.message));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(require('./nodraw.js'));await pg.addInitScript(()=>localStorage.setItem('fs-tut','skip'));
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{timeout:120000});await pg.evaluate(()=>window.dispatchEvent(new Event('pointerup')));
 await pg.waitForFunction(()=>typeof SND!=='undefined'&&SND.ready&&typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const found=await pg.evaluate(()=>{document.getElementById('go').click();paused=false;const f={};
  for(const seed of[13,7919330,-55123,424242,99]){mapSeed=seed;plMake(true);RG.on=true;chNdS=null;for(let y=-8;y<11;y++)for(let x=-8;x<11;x++){if(rgHome(x,y))continue;const L=rgLand(x,y);if(!L||!L.wet)continue;
    for(let j=4;j<CM;j+=3)for(let i=4;i<CM;i+=3){const X=x*CM+i,Z=y*CM+j,q=wsAt(X,Z);if(q&&!f[q[0]]&&L.lv-gY(X,Z)>.6)f[q[0]]=[seed,X,Z]}}}
  return f});
 ck('every kind of liquid is found somewhere',['w_lap','w_stream','w_lava','w_ferro'].every(k=>found[k]),Object.keys(found));
 const go=async(s,x,z)=>pg.evaluate(([s,x,z])=>{if(mapSeed!==s){mapSeed=s;plMake(true);RG.on=true;chNdS=null}P.x=x;P.z=z;P.vy=0;P.y=terrH(x,z);P.dead=0;P.hp=100;WSND.t=0},[s,x,z]);
 const loops=()=>pg.evaluate(()=>Object.entries(SND.loops).map(([k,v])=>k+'='+v.n));
 for(const k of['w_lap','w_stream','w_lava','w_ferro']){if(!found[k])continue;const[s,x,z]=found[k];await go(s,x+20,z);await pg.waitForTimeout(700);const L=await loops();ck(k+' heard 20 m from it',L.includes('lq'+k+'='+k),L.filter(l=>/^lq/.test(l)))}
 if(found.w_lap){const[s,x,z]=found.w_lap;await go(s,x+2000,z+2000);await pg.waitForTimeout(700);let L=await loops();ck('no liquid heard far from any',!L.some(l=>/^lq/.test(l)),L.filter(l=>/^lq/.test(l)));
  await pg.evaluate(()=>{SND.log=SND.log||[];SND.log.length=0});await go(s,x,z);await pg.waitForTimeout(400);
  const r=await pg.evaluate(()=>({log:(SND.log||[]).slice(),floor:acFloor(),liq:rgLiq(P.x,P.z),y:P.y}));ck('a splash on going in',r.log.includes('p_splash'),r);ck('no ground sound under the surface',r.floor===null,r);
  await pg.keyboard.down('KeyW');await pg.waitForTimeout(900);L=await loops();await pg.keyboard.up('KeyW');const k=await pg.evaluate(()=>WTW.k);ck('wading sound while moving through it',L.includes('wade=p_wade'),[k,L]);
  const ms=await pg.evaluate(()=>{const t=performance.now();for(let i=0;i<20;i++)wsScan();return(performance.now()-t)/20});ck('looking round is cheap (under 2 ms)',ms<2,ms)}
 ck('no errors',!errs.length,errs.slice(0,3));console.log(fail?'FAIL':'PASS');await b.close();srv.close();process.exit(fail?1:0)});
