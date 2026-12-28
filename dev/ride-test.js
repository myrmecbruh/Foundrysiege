// Drones' speed, brakes, corners and the motion of their bodies (js/99-ride.js, cwRoll in 99-crew.js). usage: node dev/ride-test.js [game dir]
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

  P.z=(hq.cy+8)*S;for(const b of blds)if(b!==hq)b.dead=1;blds=blds.filter(b=>b===hq);
  // a straight run of 60 m on open ground, and a stop
  let X0=0,Y0=0;find:for(let y=12;y<HH-12;y++)for(let x=12;x<HW-50;x++){let ok=Math.hypot(x-hq.cx,y-hq.cy)>12;for(let i=-2;i<44&&ok;i++)for(let j=-3;j<=13&&ok;j++)if(cwG(x+i,y+j)!==1||Math.abs(terrH((x+i)*S,(y+j)*S))>.01)ok=false;if(ok){X0=x;Y0=y;break find}}o.field=[X0,Y0];
  o.run={};for(const k in CWT){CW.L=[];const d=cwNew((X0+.5)*S,(Y0+.5)*S,k);d.h=0;const vm=CWT[k].v;for(let i=0;i<6;i++)step(1/60);const x0=d.x;d.ord={m:'go',x:(X0+36.5)*S,z:(Y0+.5)*S,l:0};let up=null,br=null,top=0,t=0,pv=0,amax=0,bmax=0,bt=0;for(;t<30&&d._gt!==d.ord;t+=1/60){d.e=1;step(1/60);if(up===null&&d.v>vm*.99)up=d.x-x0;if(up!==null&&br===null&&d.v<vm*.985)br=d.x;const a=(d.v-pv)*60;amax=Math.max(amax,a);bmax=Math.min(bmax,a);pv=d.v;top=Math.max(top,d.v)}
   const e=Math.hypot(d.x-(X0+36.5)*S,d.z-(Y0+.5)*S);
   // full speed, then told to do something else: it rolls out
   d.ord={m:'go',x:(X0+.5)*S,z:(Y0+.5)*S,l:0};for(let i=0;i<400&&d.v<vm*.99;i++)step(1/60);const x1=d.x;d.ord={m:'go',x:d.x,z:d.z,l:0};d._gt=d.ord;for(let i=0;i<300&&d.v>0;i++)step(1/60);
   // a zigzag between walls is left out here: corners by a goal round the corner
   o.run[k]={max:vm,top:+top.toFixed(1),up:up&&+up.toFixed(1),stop:br&&+((X0+36.5)*S-br).toFixed(1),t:+t.toFixed(1),miss:+e.toFixed(2),g:[+(amax/9.8).toFixed(1),+(-bmax/9.8).toFixed(1)],roll:+Math.abs(x1-d.x).toFixed(1)}}
  // round a wall: it slows down for the corners and touches nothing
  const wl=[];for(let i=-3;i<9;i++){const q=mk_w(X0+16,Y0+i);if(q)wl.push(q)}function mk_w(x,y){const b=place('wall',x,y,0,true);if(b){b.ghost=0;b.paid=b.wp=1;b.got=null}return b}o.corner={};for(const k in CWT){CW.L=[];const d=cwNew((X0+4.5)*S,(Y0+4.5)*S,k);d.h=0;d.ord={m:'go',x:(X0+28.5)*S,z:(Y0+4.5)*S,l:0};let bad=0,mn=99,t=0,w=1e9;for(;t<40&&d._gt!==d.ord;t+=1/60){d.e=1;step(1/60);if(!cwOn(0,...cwTile(d)))bad++;for(const q of wl)w=Math.min(w,cwGap(cwBox(q),d.x,d.z))}o.corner[k]=[+t.toFixed(1),bad,+w.toFixed(2)]}
  // big steps, as on a slow phone at three times the speed
  o.slow={};for(const k in CWT){CW.L=[];const d=cwNew((X0+4.5)*S,(Y0+4.5)*S,k);d.h=0;d.ord={m:'go',x:(X0+28.5)*S,z:(Y0+4.5)*S,l:0};let bad=0,t=0;for(;t<40&&d._gt!==d.ord;t+=.1){d.e=1;step(.1);if(!cwOn(0,...cwTile(d)))bad++}o.slow[k]=[+t.toFixed(1),bad]}
  // the body: tilts the right way, comes to rest, stays inside its limits
  o.ride={};{const N0=performance.now;let T=1e6;performance.now=()=>T;paused=false;for(const k in RIDE){if(!CWT[k])continue;const d={k,x:0,z:0,h:0,e:1,l:1,v:0,hp:9},A=[0,0,1,1,0,0,0,1,0,0,0,0],vm=CWT[k].v,R={};let v=0;const go=(s,a,f)=>{for(let i=0;i<s*60;i++){T+=1000/60;v=Math.max(0,Math.min(vm,v+a/60));d.x+=v/60;const B=A.slice();B[9]=d.x;const O=cwRide(d,B,5);f&&f(d._q,O)}};go(1,0);
    let a=0,b=0,y=0,s=0;go(24/vm*.8,vm*vm/24,q=>{a=Math.max(a,q.p);y=Math.min(y,q.y)});go(2,0);go(.55*12/vm,-vm*vm/12,q=>{b=Math.min(b,q.p)});go(.4,-vm*vm/12,q=>{b=Math.min(b,q.p);s=Math.max(s,q.p)});go(5,0);const q=d._q;o.ride[k]=[a,b,y,s,Math.abs(q.p)+Math.abs(q.r)+Math.abs(q.y)].map(v=>+v.toFixed(3))}
   performance.now=N0;paused=true}}catch(e){o.err=e.stack}return o});
 console.log(JSON.stringify(r));if(r.err)process.exit(1);
 for(const k in r.run){const q=r.run[k];ck(k+': '+q.max+' m/s, 12 m up, 6 m down',Math.abs(q.top-q.max)<.1&&Math.abs(q.up-12)<.9&&q.stop>5.3&&q.stop<7.5&&q.miss<.45&&Math.abs(q.roll-6)<1.2,q)}
 ck('round a wall without touching it',Object.values(r.corner).every(q=>q[0]<39&&!q[1]),r.corner);ck('also in big steps',Object.values(r.slow).every(q=>q[0]<39&&q[1]<2),r.slow);
 ck('bodies: nose up, nose down, squat, rock back, rest',Object.values(r.ride).every(q=>q[0]>.02&&q[1]<-.03&&q[2]<-.003&&q[4]<.01),r.ride);
 if(errs.length){fail++;console.log(errs.slice(0,5).join('\n'))}console.log(fail?'FAILED '+fail:'PASS');await b.close();srv.close();process.exit(fail?1:0)});
