// solar panel, wind turbine, storms (v3.76). usage: node dev/sunwind-test.js [game dir] [picture prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:640,height:400}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;const o={};WEA.force=0;CW.L=[];
  const run=(s,d=1/10)=>{for(let i=0;i<s/d;i++){waveT=999;enemies=[];step(d)}},hour=h=>grsSetHour(h);
  P.x=(hq.cx-6)*S;P.z=(hq.cy+8)*S;for(let j=-16;j<=16;j++)for(let i=6;i<=30;i++)rock.set(Math.floor(hq.cy+j)*W+Math.floor(hq.cx+i),0);
  const fr=(t,dx,dy,mods)=>{let x=Math.floor(hq.cx+dx),y=Math.floor(hq.cy+dy),f=null;for(let n=0;n<60&&!f;n++)f=place(t,x+n%10,y+(n/10|0),0,true);f.ghost=0;f.paid=1;f.hp=f.mhp;for(const[k,vx]of mods||[])f.mods.push({k,vx,face:-1,ghost:0,paid:1,wp:1,p:0});frameCalc(f);orderDirty=true;return f},U=(v,x,y,z)=>v.map(q=>[q[0]+x,q[1]+y,q[2]+z]);
  // fits
  const sv=MOD.solar.or[0],e5=fr('fr5',9,-12);o.fit=[modFit(e5,'solar',sv,-1),modFit(e5,'solar',U(sv,0,0,2),-1),modFit(e5,'wind',CUBE,-1),MOD.solar.or.length,MOD.solar.or.every(v=>!!txR(e5,{k:'solar',vx:U(v,0,0,2),face:-1}))];destroy(e5,true);
  const A=fr('fr1',9,-8,[['solar',sv]]),a=A.mods[0];hour(12);run(6);o.noon=[a.on,a.mw,puP(A,a),A.npf>0,A.fsup];o.why=vmWhy(A);
  hour(7.2);run(4);o.morn=[a.on,a.mw];hour(0);run(5);o.night=[a.on,puP(A,a),vmWhy(A)];
  hour(12);run(5);WEA.force=1;run(5);o.storm=[a.on,puP(A,a),haze()>40];
  // wind: alone; beside another machine; a module in its own frame
  const B=fr('fr1',16,-8,[['wind',CUBE]]),q=B.mods[0];run(4);o.w1=[q.mw,weaOf(B,q).open];
  const C=fr('fr2',16,2,[['wind',CUBE]]),c=C.mods[0];run(4);const c0=c.mw;const long=C.fw>C.fh;C.mods.push({k:'store',vx:SLAB.map(v=>long?[v[0]+2,v[1],0]:[v[0],v[1]+2,0]),face:-1,ghost:0,paid:1,wp:1,p:0},{k:'store',vx:SLAB.map(v=>long?[v[0]+2,v[1],1]:[v[0],v[1]+2,1]),face:-1,ghost:0,paid:1,wp:1,p:0});frameCalc(C);run(5);o.w2=[c0,c.mw];
  WEA.force=0;const L=[];for(let i=0;i<200;i++){time+=3;const w=weaReg(B.cx,B.cy);L.push(weaWind(w))}o.sw=[Math.min(...L),Math.max(...L),L.reduce((x,y)=>x+y)/200];
  WEA.force=null;let n=0,bad=0;for(let i=0;i<200;i++){const p=weaPlan(i);if(p){n++;if(p[1]<60||p[1]>120||p[0]<i*1200||p[0]+p[1]>i*1200+1200)bad++}}o.plan=[n,bad,weaPlan(0)];WEA.force=0;
  // shade: a tall frame on the side of the sun
  hour(12);run(4);const s0=a.mw,u=weaSun().sun;const W2=[];for(const k of[1,2]){const dx=Math.sign(u[0])*k,dy=Math.sign(u[2])*k}o.sun=u.map(v=>+v.toFixed(2));const sh=mk('wall',0,0,0);const _b=BH.wall;BH.wall=12;for(let i=-1;i<=1;i++){const x=Math.floor(A.cx)+i,y=Math.floor(A.cy)+Math.round(u[2]>0?2:-2);if(!grid.get(y*W+x)){const w=mk('wall',x,y,0);bOn(w);blds.push(w);W2.push(w)}}run(5);o.shade=[s0,a.mw,weaOf(A,a).sh];BH.wall=_b;for(const w of W2)destroy(w,true);
  const J=JSON.stringify(svMake());o.nosave=!/"_ty"|"_o":/.test(J);o.panel=(framePanel(A).match(/Solar panel<\/div><div>[^<]*/)||[])[0]+' | '+(framePanel(B).match(/Wind turbine<\/div><div>[^<]*/)||[])[0];
  o.lab=LBP.steam.mod.join();window.T_={A,B,C,hour,run};return o});
 console.log(JSON.stringify(r,null,0));
 ck('solar: top layer, wind: anywhere',!!r.fit[0]&&!r.fit[1]&&!r.fit[2]&&r.fit[3]===4&&r.fit[4],r.fit);ck('noon: near its best, open, powers its net',r.noon[0]&&r.noon[1]>8&&r.noon[1]<=10&&r.noon[2]===1&&r.noon[3],r.noon);ck('morning: less',r.morn[0]&&r.morn[1]<r.noon[1]*.6,r.morn);
 ck('night: folded, says so',!r.night[0]&&r.night[1]===0&&/sun/.test(r.night[2][1]),r.night);ck('storm: folded, dusty',!r.storm[0]&&r.storm[1]===0&&r.storm[2],r.storm);ck('storm: full wind',r.w1[0]>18.5&&r.w1[0]<=20,r.w1);ck('a neighbour in its own frame costs wind',r.w2[1]<r.w2[0]*.9&&r.w2[1]>r.w2[0]*.5,r.w2);
 ck('home wind swells',r.sw[0]<.4&&r.sw[1]>.6&&r.sw[2]>.35&&r.sw[2]<.65,r.sw);ck('storms: about half the blocks, none in the first',r.plan[0]>75&&r.plan[0]<125&&!r.plan[1]&&!r.plan[2],r.plan);ck('shade costs sun',r.shade[1]<r.shade[0]*.75,r.shade);ck('nothing of the looks is saved',r.nosave);ck('panel',/Makes/.test(r.panel),r.panel);ck('Lab teaches them',r.lab==='solar,wind,turb',r.lab);
 if(shot){const only=process.argv[4];const pic=async(n,f)=>{await pg.evaluate(f);if(only&&!only.split(',').includes(n))return;await pg.evaluate(()=>{paused=false;for(const f of[T_.A,T_.B]){const m=f.mods[0];m._o=m.k==='wind'&&weaWind(weaOf(f,m).w)>.1?1:0;m._w=m._o*4}for(let i=0;i<14;i++){waveT=999;enemies=[];step(.1);render(time,.1)}paused=true;gl.finish();window.draw=()=>{doAim();hud();render(time,.03)};draw()});await pg.screenshot({path:shot+n+'.png'})};
  
  await pic('solar',()=>{WEA.force=0;const A=T_.A;T_.hour(10.5);T_.run(6);P.x=(A.cx-1.1)*S;P.z=(A.cy+2.2)*S;P.y=2.6;P.yaw=-.47;P.pitch=-.25});
  await pic('solar2',()=>{const A=T_.A;P.x=(A.cx-1.6)*S;P.z=(A.cy+2.6)*S;P.y=0;P.yaw=-.55;P.pitch=.1});
  await pic('night',()=>{T_.hour(19.5);T_.run(5)});
  await pic('wind',()=>{T_.hour(11);WEA.force=.9;const A=T_.B;P.x=(A.cx-1.6)*S;P.z=(A.cy+2.6)*S;P.y=0;P.yaw=-.55;P.pitch=-.05});
  await pic('calm',()=>{WEA.force=0;WEA_W[0]=()=>0})}
 if(errs.length)console.log(errs.join('\n'));console.log(fail||errs.length?'FAILED '+fail:'PASS');await b.close();srv.close();process.exit(fail||errs.length?1:0)});
