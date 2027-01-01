// turrets turn, their shots fly and aim ahead, dodgers slip away (v3.45, v3.46), and raids stay about as hard as with the old aimbots. usage: node dev/shots-test.js [game dir] [rounds] [picture.jpg]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),N=+process.argv[3]||6,pic=process.argv[4];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:960,height:540}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text())||/^shot:|muzzle flash/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:180000});
 const tune=process.env.TUNE;if(tune)await pg.evaluate(s=>eval(s),tune);
 const r=await pg.evaluate(N=>{window.__stop=1;document.getElementById('go').click();const o={},R2=v=>+v.toFixed(2);GRS.freeze=0;tier=3;enemies=[];spawnQ=[];for(const k in IT)inv[k]=9999;P.dead=1e9;saveGame=()=>{};
  powerStep=(dt,sup)=>{for(const b of blds)b.npf=1;return{sup,dem:0}};if(!nests.length)addNest();
  const fin=f=>{f.ghost=false;f.wp=f.paid=1;for(const m of f.mods){m.ghost=0;m.paid=m.wp=1}frameCalc(f);return f},free=(X,Y,n)=>{for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const c=(Y+j)*W+X+i;if(grid.get(c)||rock.get(c)||ore.get(c)||plK(X+i,Y+j))return false}return true};
  let s=null;for(let q=8;q<40&&!s;q++)for(let x=-q;x<=q&&!s;x++)for(const y of[q,-q])if(free(Math.floor(hq.cx)+x,Math.floor(hq.cy)+y,7)){s=[Math.floor(hq.cx)+x,Math.floor(hq.cy)+y];break}
  const g=window.__g=fin(place('turret',s[0],s[1],0));const st=(n,f)=>{for(let i=0;i<n;i++){waveT=1e9;P.dead=1e9;hq.hp=hq.mhp;g.st.am=99;step(1/30);if(f&&f(i))return i}return n};
  const mk=(ch,a='')=>{const q=EV_OLD[0].slice();for(const k in ch)q[EV_GN.indexOf(k)]=ch[k];return evNew(q,a)},put=(t,x,y)=>{spawn(t,nests[0]);const e=enemies[enemies.length-1];e.x=x;e.y=y;e.d0=20;return e};window.__mk=mk;window.__put=put;
  const t0=mk({}),real=updEnemy,still=()=>{updEnemy=()=>{}};
  // ---- it turns, then fires, and the shot needs time
  still();inv.am=0;const e=put(t0,g.cx+5,g.cy);e.hp=e.mhp=1e6;st(60);st(12);g.tgt=null;e.x=g.cx-5;let a0=g.ang,h0=e.hp;st(9);o.turn=[R2(Math.abs(gsDA(g.ang,a0))),e.hp===h0];st(60);o.on=e.hp<h0;h0=e.hp;st(300);o.dps=R2((h0-e.hp)/10);
  e.x=g.cx+14;st(40);GS.L=[];g.cd=0;h0=e.hp;st(30,()=>GS.L.length);o.fly=[e.hp===h0,st(60,()=>e.hp<h0)/30];
  // ---- it leads: something running straight across is hit nearly every time
  e.x=g.cx+9;e.y=g.cy-9;st(30);updEnemy=(q,dt)=>{q.y+=2.6*dt};h0=e.hp;const a=g.tf;let n=0,l=g.tf;for(let i=0;i<180;i++){st(1);if(g.tf!==l){l=g.tf;n++}}o.lead=[n,Math.round((h0-e.hp)/TUR.gun.dmg)];enemies=[];GS.L=[];
  updEnemy=real;inv.am=9999;
  // ---- raids: the new guns against the old ones, same enemies. What gets through: how near they came, how long they lived, what they broke
  const gunNew=gun,old=function(b,R,ammo,dt,dmg,mh){b.tc-=dt;b.cd-=dt;if(b.tc<=0||(b.tgt&&(b.tgt.dead||b.tgt.hp<=0))){b.tc=.2;b.tgt=findTarget(b,R,b.pri,mh)}const t=b.tgt;if(!t||t.hp<=0)return 0;b.ang=Math.atan2(tgtY(t)-b.cy,tgtX(t)-b.cx);if(b.cd<=0&&ammo>0){b.cd=TUR.gun.cd;hurt(t,b.mods?45:14,'gun');return 1}return 0};
  let seed=1;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const fight=(gs,ts,k)=>{gun=gs;seed=100+k;enemies=[];GS.L=[];spawnQ=[];const rn=Math.random;Math.random=R;for(let i=0;i<10;i++){const w=R()*6.283,d=17+R()*4;put(ts[i%ts.length],g.cx+Math.cos(w)*d,g.cy+Math.sin(w)*d);const e=enemies[enemies.length-1];if(!EN[e.t].fly&&solid(Math.floor(e.x),Math.floor(e.y))){enemies.pop();i--}}
   let life=0,brk=0;const m=new Map(blds.map(b=>[b,b.hp])),dm=damage;damage=function(b,d){brk+=d};const T=st(30*60,()=>{life+=enemies.filter(e=>!e.dead).length/30;return!enemies.some(e=>!e.dead)})/30;damage=dm;Math.random=rn;gun=gunNew;return[life,brk,T]};
  const avg=(gs,ts)=>{const q=[0,0,0];for(let k=0;k<N;k++)fight(gs,ts,k).forEach((v,i)=>q[i]+=v/N);return q.map(v=>Math.round(v))};
  const mixes={small:[t0],mix:[t0,evNew(EV_OLD[1],''),evNew(EV_OLD[2],'')],tough:[evNew(EV_OLD[2],'')]};o.raids={};for(const k in mixes)o.raids[k]=[avg(old,mixes[k]),avg(gunNew,mixes[k])];
  if(EV_GN.includes('dodge')){o.dodge=[.4,.65,.9].map(v=>{const t=mk({dodge:v});return[R2(EN[t].cost/EN[t0].cost),avg(gunNew,[t])]});o.none=avg(gunNew,[t0])}
  // ---- dodging: far away most shots miss, close by most hit; lightning never makes it dart; designs from before keep their free parts
  {const gd=gun,t=mk({dodge:.9}),share=(t,d)=>{enemies=[];GS.L=[];inv.am=0;const e=put(t,g.cx+d,g.cy);e.hp=e.mhp=1e6;let n=0,l=g.tf;const h0=e.hp;updEnemy=(q,dt)=>{if(q.dg>0)real(q,dt);else{const k=q.x-g.cx,m=q.y-g.cy,r=Math.hypot(k,m);q.x+=(-m/r*1.6-(r-d)*k/r)*dt;q.y+=(k/r*1.6-(r-d)*m/r)*dt}};for(let i=0;i<450;i++){st(1);if(g.tf!==l){l=g.tf;n++}}updEnemy=real;inv.am=9999;return R2((h0-e.hp)/TUR.gun.dmg/n)};
   o.share=[share(t0,12),share(t,12),share(t,3)];enemies=[];const e=put(t,g.cx+5,g.cy);e.hp=e.mhp=1e6;hurt(e,1,'arc');const a=!(e.dg>0);hurt(e,1,'zap');o.start=[a,e.dg>0,e.dgn>time];
   const w=EV_OLD[0].slice(0,19).concat([.6,0,.5,.5,.5,.5,.5,.5]),f=evFix(w);o.fix=[f.length,evX(f).length,f[19],evX(f)[0][0],evFix(f).length,evFix(w.slice(0,16)).length]}
  enemies=[];GS.L=[];return o},N);
 console.log(JSON.stringify(r));
 ck('a turret needs time to turn round',r.turn[0]>.2&&r.turn[0]<2.5&&r.turn[1]&&r.on,r.turn);ck('and then does its full damage to what stands still',Math.abs(r.dps/(r.dmgS||112)-1)<.3,r.dps);ck('a shot takes time to fly 28 m',r.fly[0]&&r.fly[1]>.25&&r.fly[1]<.7,r.fly);ck('it aims ahead of what runs straight',r.lead[1]>=r.lead[0]*.85&&r.lead[0]>5,r.lead);
 for(const k in r.raids){const[a,b]=r.raids[k];ck('raids stay about as hard: '+k,b[0]/a[0]>.75&&b[0]/a[0]<1.3,[a,b,+(b[0]/a[0]).toFixed(2)])}
 if(pic){const u=await pg.evaluate(()=>{P.dead=0;P.hp=1e9;const g=__g;P.x=g.cx*S-3;P.z=g.cy*S+9;P.y=0;updEnemy=()=>{};const t=__mk({});for(const[x,y]of[[6,-1],[7,1],[8,0]]){const e=__put(t,g.cx+x,g.cy+y);e.hp=e.mhp=1e6}const e=eye(),x=g.cx*S+5,z=g.cy*S;P.yaw=Math.atan2(e[0]-x,e[2]-z);P.pitch=Math.atan2(1.2-e[1],Math.hypot(x-e[0],z-e[2]));g.st.am=99;for(let i=0;i<60;i++)step(1/30);render(time,.03);let i=0;do{step(1/60);render(time,.017)}while(!(GS.L.some(q=>q.sp&&q.s>3))&&++i<60);render(time,.001);window.__sp=[i,GS.L.length,ZH.sp.filter(q=>q.k==='mz_shot').length];return gl.canvas.toDataURL('image/jpeg',.9)});fs.writeFileSync(pic,Buffer.from(u.split(',')[1],'base64'));ck('a glowing streak flies with the shot',await pg.evaluate(()=>__sp[2]>0),await pg.evaluate(()=>__sp))}
 ck('far away a dodger slips most shots, close by it does not',r.share[0]>.8&&r.share[1]<r.share[0]*.75&&r.share[2]>r.share[1]+.1,r.share);ck('lightning is not dodged, a Zapper hit makes it dart',r.start.every(Boolean),r.start);ck('older designs keep their parts',r.fix[0]===r.fix[4]&&r.fix.slice(1,4).join()==='1,0,0.6',r.fix);ck('dodging costs Threat and helps',r.dodge.every(q=>q[0]>1.1&&q[1][0]>r.none[0]*1.15),[r.dodge,r.none]);
 if(r.dodge)console.log('dodge: [cost, [seconds lived, damage, length]] for .4 .65 .9',JSON.stringify(r.dodge),'none',JSON.stringify(r.none));
 ck('no errors',!errs.length,errs.slice(0,3));await b.close();srv.close();console.log(fail?'FAIL':'PASS');process.exit(fail?1:0)});
