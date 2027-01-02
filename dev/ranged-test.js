// Attacks from afar (99-ranged.js): spitting, lightning, and that both need eyes on the target or a spotter.
// usage: node dev/ranged-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=0;
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1200,height:675}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(/error|warning/.test(m.type())&&!/GL Driver|GPU stall/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>window.__hold?0:r(c)});if(!shot)await pg.addInitScript(require('./nodraw.js'));
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:180000});
 const pic=async n=>{if(!shot)return;const u=await pg.evaluate(()=>{render(time,.03);render(time,.03);return gl.canvas.toDataURL('image/jpeg',.9)});fs.writeFileSync(shot+n+'.jpg',Buffer.from(u.split(',')[1],'base64'))};
const r=await pg.evaluate(()=>{window.__hold=1;document.getElementById('go').click();zapDraw=()=>{};const o={},R=v=>+v.toFixed(2),run=(t,f)=>{for(let i=0;i<t*30;i++){waveT=1e6;hq.hp=hq.mhp;pf=1;if(f)f();step(1/30)}};evGrow=()=>{};findTarget=()=>null;{const _p=pwSources;pwSources=()=>[..._p(),{p:[hq.cx*S,hq.cy*S],r:1e4}]}/* in reach of power, as most drones are */
  const mk=(ch,a='')=>{const g=EV_OLD[0].slice(0,EV_N);for(const k in ch)g[EV_GN.indexOf(k)]=ch[k];return evNew(g,a)},T0=mk({}),TS=mk({spit:1}),TW=mk({spit:.35}),TV=mk({volt:1}),TP=mk({ping:1});const _eu=evUsed;evUsed=a=>{const u=_eu(a);for(const t of[T0,TS,TW,TV,TP])u.add(t);return u};
  o.cost=[T0,TS,TW,TV].map(t=>R(EN[t].cost));o.parts=[R(EN[TS].parts['spitting metal']),R(EN[TV].parts['lightning strike'])];o.fix=[16,19,20,21,23,25].map(n=>[evFix(Array(n).fill(.5)).length,n>16?evFix(Array(n+8).fill(.5)).length:34]);
  const foe=(t,x,y)=>{spawn(t,{cx:x,cy:y,nest:0});const e=enemies[enemies.length-1];e.x=x;e.y=y;e.fam=1;return e};
  // open ground, 34 m long, nothing of yours near
  let s=null;for(let r=30;r<90&&!s;r+=3)for(let k=0;k<32&&!s;k++){const x=hq.cx+Math.cos(k*PI/16)*r,y=hq.cy+Math.sin(k*PI/16)*r;let g=true;for(let i=-2;i<=20&&g;i++)for(let j=-3;j<=3;j++){const X=Math.floor(x+i),Y=Math.floor(y+j),c=Y*W+X;if(rock.get(c)||nodeB.has(c)||grid.get(c)||plK(X,Y)||Math.abs(gY(X*S,Y*S)-gY(x*S,y*S))>.4){g=false;break}}if(g)s=[x,y]}
  o.spot=!!s;const[X,Y]=s,hp0=1e6,me=(x,y)=>{P.x=x*S;P.z=y*S;P.y=0;P.dead=0;P.hp=hp0},clear=()=>{enemies=[];RA.G=[];PG.L=[];PG.M.clear();spawnQ=[];CW.L=[]};blds=blds.filter(b=>Math.hypot(b.cx-X,b.cy-Y)>40||b===hq);movePlayer=()=>{};
  const keep=(...L)=>{const p=L.map(e=>[e.x,e.y]);return()=>L.forEach((e,i)=>{e.x=p[i][0];e.y=p[i][1]})};
  o.reach=[R(raR({t:TS},'spit')*S),R(raR({t:TW},'spit')*S),R(raR({t:TV},'volt')*S)];
  // sees you at 20 m: stands still and hits you
  {clear();me(X+10,Y);const e=foe(TS,X,Y);run(9);o.stand=[R(Math.hypot(e.x-X,e.y-Y)),R(hp0-P.hp),R(e.did||0)]}
  // you step aside all the time: it misses most
  {clear();me(X+10,Y);const e=foe(TS,X,Y),k=keep(e);let n=0;run(12,()=>{k();n++;P.z=(Y+Math.sin(n/30*3.2)*1.9)*S});o.dodge=R(hp0-P.hp)}
  // 34 m away is beyond its own sight: blind alone, with a spotter it throws, and no more once the spotter is dead
  {clear();me(X+17,Y);const e=foe(TS,X,Y),k=keep(e);run(4,k);o.blind=[RA.G.length,hp0-P.hp,e._rs||0];const w=foe(T0,X+9,Y-1),k1=keep(e,w);run(5,k1);o.mute=[hp0-P.hp,e._rs||0];w.dead=true;const q=foe(TP,X+9,Y+1),k2=keep(e,q);let c=null,t0=null,tm=null;e.did=0;run(10,()=>{k2();if(c===null&&q._p0!=null)c=time;if(t0===null&&PG.L.length)t0=PG.L[0].t0;if(tm===null&&PG.M.has(P))tm=time});o.told=[R(hp0-P.hp),e._rs];o.ping=[R(t0-c),R(tm-t0),R(Math.hypot(8,1)*S/esR('ping speed'))];o.share=[R(e.did),R(q.did||0)];q.dead=true;run(5,k);const h=P.hp;run(6,k);o.dead=[R(h-P.hp),e._rs||0]}
  // the radar too needs a clear line; one that hunts you comes from afar when you are marked, and shares
  {clear();me(X+6,Y);const _s=sees;sees=()=>false;const q=foe(TP,X,Y),k=keep(q);run(5,k);o.pwall=PG.M.size;sees=_s}
  {clear();me(X+17,Y);const TH=mk({hunt:.4}),h=foe(TH,X,Y);const a=foeSee(h);const q=foe(TP,X+9,Y+1);pgMark(q,raP(P),8);const b=foeSee(h);h.did=0;hurtPlayer(10,h);o.led=[R(a),R(b),R(h.did),R(q.did||0)];q.dead=true;o.led.push(R(foeSee(h)))}
  // something in between: it can't see; lightning neither
  {clear();me(X+4,Y);const _s=sees;sees=()=>false;const e=foe(TS,X,Y),v=foe(TV,X,Y+1),k=keep(e,v);run(4,k);o.wall=hp0-P.hp;sees=_s}
  {clear();me(X+4,Y);const v=foe(TV,X,Y),k=keep(v);run(5,k);o.volt=[R(hp0-P.hp),R(v.did||0)];clear();me(X+8,Y);const w=foe(TV,X,Y),k2=keep(w),q=foe(T0,X+7,Y+3),k3=keep(w,q);run(4,()=>k3());o.voltFar=hp0-P.hp-(q.did?1e-9:0)}
  // a drone and a machine
  {clear();P.dead=1e9;const d=cwNew((X+8)*S,Y*S,'rover');d.l=0;d.e=1;CW.L=[d];const e=foe(TS,X,Y),k=keep(e),h=d.hp;run(6,()=>{k();if(d.hp>0){d.x=(X+8)*S;d.z=Y*S}});o.drone=[h,R(d.hp),R(e.did||0)]}
  {clear();P.dead=1e9;const b=put0(X+11,Y);const e=foe(TS,X,Y),k=keep(e),h=b.hp;run(6,k);o.mach=[h,R(b.hp),R(e.did||0)]}
  function put0(x,y){const b={t:'turret',x:Math.floor(x),y:Math.floor(y),fw:1,fh:1,cx:Math.floor(x)+.5,cy:Math.floor(y)+.5,hp:500,mhp:500,d:0,am:0,tc:0,cd:0,hit:0,lx:0,ly:0,off:true};blds.push(b);grid.set(b.y*W+b.x,b);return b}
  // the lead-up: nothing leaves before the sac is full, it faces its target by then, and the glob goes along the barrel
  {clear();me(X+10,Y);const e=foe(TS,X,Y);e.hd=2;e.sn=0;let c=null,g=null;run(6,()=>{if(c===null&&e._c0!=null)c=time;if(!g&&RA.G.length){const q=RA.G[0],u=raPts(TS).u;g=[R(q.t0-c),R(Math.atan2(q.v[1],Math.hypot(q.v[0],q.v[2]))-Math.atan2(u[1],u[0])),R(Math.cos(Math.atan2(q.v[2],q.v[0])-e.hd))]}});o.lead=g}
  // lightning: gone during its lead-up, and it strikes the air
  {clear();me(X+4,Y);const v=foe(TV,X,Y),k=keep(v);v.hd=2.5;let c=null,n=0,f=null;const b=raBolt;raBolt=function(...a){n++;if(f===null)f=R(time-c);return b.apply(this,a)};run(3,()=>{k();if(c===null&&v._c0!=null){c=time;me(X+30,Y)}});raBolt=b;o.fizz=[n,f,hp0-P.hp]}
  // nothing but misses: it walks on
  {clear();P.dead=1e9;const e=foe(TS,X,Y);e.rm=2;raLand({e,z:1},[X*S,gY(X*S,Y*S),(Y+2)*S]);o.sulk=R(e.ru-time)}
  {o.txt=Object.keys(evAmt(EN[TS].g)).concat(Object.keys(evAmt(EN[TV].g))).filter(k=>/spit|strike/.test(k))}
  {clear();P.dead=1e9;const L=[];for(let i=0;i<120;i++)L.push(foe(i%2?TS:TV,X+(i%12),Y+(i/12|0)*.5));P.dead=0;const k=keep(...L);me(X+14,Y);run(1,k);const t=performance.now();run(3,()=>{k();P.hp=hp0});o.ms=R((performance.now()-t)/90)}
  return o});
 console.log(JSON.stringify(r));
 ck('both cost Threat, more when stronger',r.cost[1]>r.cost[2]&&r.cost[2]>r.cost[0]&&r.cost[3]>r.cost[0],r.cost);ck('designs of every age get the new genes',r.fix.every(q=>q[0]===26&&q[1]===34),r.fix);ck('strong spitters outrange a gun turret, weak ones do not',r.reach[0]>30&&r.reach[1]<30,r.reach);
 ck('a glob waits for the lead-up, faces its target and leaves along the barrel',r.lead&&r.lead[0]>.9&&r.lead[0]<1.15&&Math.abs(r.lead[1])<.03&&r.lead[2]>.99,r.lead);ck('whoever leaves during the lead-up is not struck',r.fizz[0]===1&&r.fizz[1]>.7&&r.fizz[2]===0,r.fizz);
 ck('it stands and hits who stands still',r.stand[0]<1.2&&r.stand[1]>10&&r.stand[2]>0,r.stand);ck('moving about dodges most of it',r.dodge<r.stand[1]*1.2,r.dodge);
 ck('blind without a spotter',r.blind[1]===0&&!r.blind[2],r.blind);ck('one without a radar tells nothing',r.mute[0]===0&&!r.mute[1],r.mute);ck('the pulse leaves after its lead-up and marks you when it gets to you',Math.abs(r.ping[0]-.9)<.1&&Math.abs(r.ping[1]-r.ping[2])<.15,r.ping);ck('spotter and spitter share the credit',r.share[0]>0&&Math.abs(r.share[0]-r.share[1])<.02,r.share);ck('the radar needs a clear line',r.pwall===0,r.pwall);ck('a hunter is led to you and shares',r.led[1]>r.led[0]*2&&r.led[2]>0&&r.led[2]===r.led[3]&&r.led[4]===r.led[0],r.led);ck('a spotter tells it',r.told[0]>3&&r.told[1]===2,r.told);ck('kill the spotter and it is blind again',r.dead[0]===0&&!r.dead[1],r.dead);ck('nothing through a wall',r.wall===0,r.wall);
 ck('lightning hits near you',r.volt[0]>10&&r.volt[1]>0,r.volt);ck('lightning does not take a spotter\'s word',r.voltFar<=0,r.voltFar);ck('it hits drones',r.drone[1]<r.drone[0]&&r.drone[2]>0,r.drone);ck('it hits machines',r.mach[1]<r.mach[0]&&r.mach[2]>0,r.mach);ck('after nothing but misses it walks on',r.sulk>5,r.sulk);ck('named in levels',r.txt.length===2,r.txt);ck('120 of them are cheap',r.ms<12,r.ms);ck('no errors',!errs.length,errs.slice(0,3));
 console.log(fail?'FAIL':'PASS');await b.close();srv.close();process.exit(fail?1:0)});
