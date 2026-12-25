// bottles of water and charged cells (v2.14): filler, emptier, charger, socket, the way back of the empties, power networks, saves, looks.
// usage: node dev/bottles-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1100,height:640}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;tier=3;inv.cu=inv.fe=9999;const o={};
  // an empty field, well outside the HQ's power
  let X=0,Y=0,found=false;for(let r=26;r<90&&!found;r++)for(let k=0;k<r*6&&!found;k++){const s=k/(r*6)*6.283,x=Math.round(hq.cx+Math.cos(s)*r),y=Math.round(hq.cy+Math.sin(s)*r);let ok=true;for(let j=0;j<13&&ok;j++)for(let i=0;i<20&&ok;i++)ok=!grid.get((y+j)*W+x+i)&&!laneErr('belt',x+i,y+j)&&Math.hypot(x+i-hq.cx,y+j-hq.cy)>20;if(ok){X=x;Y=y;found=true}}
  o.field=found;P.x=(X+10)*S;P.z=(Y+14)*S;window.__f=[X,Y];enemies=[];waveT=9999;
  const frame=(t,x,y,d,mods)=>{const f=place(t,x,y,d,true);f.ghost=0;f.paid=1;f.hp=f.mhp;for(const[k,c,cd]of mods)f.mods.push({k,vx:c.map(v=>canon(f,...v)),face:cd?cdir(f,cd):k==='fan'?fanFace(f,c.map(v=>canon(f,...v))):-1,p:0});for(const m of f.mods){m.ghost=0;m.paid=1}frameCalc(f);return f};
  const M=(f,k)=>f.mods.find(m=>m.k===k),up=(u,v)=>[[u,v,0],[u,v,1]],run=(s,F,pw=1)=>{for(let i=0;i<s*20;i++){flStep(.05);for(const f of F){f.npf=pw;frameUpd(f,.05)}time+=.05}},cube=v=>{const q=[];for(let z=0;z<2;z++)for(let j=0;j<2;j++)for(let i=0;i<2;i++)q.push([i,j+v,z]);return q};
  o.fit=[modFit(frame('fr1',X+18,Y,0,[]),'fill',[[0,0,0],[0,0,1]],-1),MOD.fill.or.length];
  // filler: ten water a bottle, thirty a minute, waits without water or bottles
  const f=frame('fr2',X,Y,0,[['cond',cube(0)],['power',[[0,2,0]],'left'],['fill',up(1,2)]]);flBuild();f.st={bot:6};const wat=v=>{for(const N of FLN.list)if(N.b.includes(f))N.vol=0;f.fv={water:v};FLN.list=FLN.list.filter(N=>!N.b.includes(f));flBuild()};M(f,'cond').ko=1;frameCalc(f);wat(0);run(1,[f]);o.dry=[M(f,'fill').on,vmIdle(f,M(f,'fill'))];
  wat(20);run(4.3,[f]);o.fill=[f.st.bot||0,f.st.botw||0,Math.round(flVol(f,'water')||(f._fl?f._fl.vol:0)),M(f,'fill').held];run(2,[f]);o.need=framePanel(f).length>0&&[frameTakes(f,'bot'),frameUses(f).has('bot'),f.fx.prod.has('botw')];o.nopw=(()=>{wat(20);const n=f.st.botw;run(4,[f],0);return f.st.botw-n})();
  // emptier: gives it back, works without power, stops when the pipes are full
  const e=frame('fr1',X+3,Y,0,[['drain',up(0,0)],['jacket',[[0,1,0],[1,1,0],[0,1,1],[1,1,1]]]]);flBuild();e._fl.vol=0;e.st={botw:3};run(9,[e],0);o.drain=[e.st.bot||0,Math.round(e._fl.vol),M(e,'drain').held,vmIdle(e,M(e,'drain'))];e._fl.vol=0;run(2.2,[e],0);o.drain2=[e.st.bot,Math.round(e._fl.vol)];
  // taken apart it gives back what it holds
  e.st={botw:1};e._fl.vol=0;run(.5,[e],0);const h=M(e,'drain').held;modGrind(e,M(e,'drain'));o.back=[h,e.st.botw];
  // a loop of belts: full ones one way, empties the other, nothing lost; the far furnace stays cool with no pipe to it
  const lp=frame('fr3',X,Y+3,0,[['cond',cube(0)],['fill',up(0,2)],['in',[[0,5,0]],'front'],['out',[[1,5,0]],'front'],['power',[[0,3,0]],'left']]),FV=PRESET.smelter.m.find(m=>m[0]==='furnace')[1],mv=Math.min(...FV.map(v=>v[1])),mz=Math.min(...FV.map(v=>v[2])),fv=FV.map(v=>[v[0],v[1]-mv+2,v[2]-mz]);
  const fu=frame('fr3',X+8,Y+3,0,[['in',[[1,0,0]],'back'],['out',[[0,0,0]],'back'],['drain',up(0,1)],['furnace',fv],['jacket',[[0,4,0],[1,4,0],[0,4,1],[1,4,1]]],['power',[[0,5,0]],'left']]);
  const a=portLane(lp,M(lp,'out')),z=portLane(fu,M(fu,'in')),c=portLane(fu,M(fu,'out')),d=portLane(lp,M(lp,'in'));o.lanes=[a,z,c,d];for(let x=a[0];x<=z[0];x++)place('belt',x/2,a[1]/2,0,true);for(let x=c[0];x>=d[0];x--)place('belt',x/2,c[1]/2,2,true);fu.fout='bot';lp.st={bot:8};fu.st={io:2};
  buildNets=()=>{};pnets=[];flBuild();const F=M(fu,'furnace');let fe=0;const all=()=>{let n=0;for(const q of blds){n+=(q.st&&((q.st.bot||0)+(q.st.botw||0))||0);if(q.t==='belt'&&(q.it==='bot'||q.it==='botw'))n++}for(const q of[lp,fu])for(const m of q.mods)if(m.held)n++;return n};
  const n0=blds.filter(q=>q!==lp&&q!==fu).reduce((s,q)=>s+(q.st&&((q.st.bot||0)+(q.st.botw||0))||0),0);
  const _ps=powerStep;powerStep=function(dt){for(const q of[lp,fu])q.npf=1;return{sup:1,dem:0,pf:1}};for(let i=0;i<200*20;i++){fu.st.io=2;fe+=fu.st.fe||0;fu.st.fe=0;step(.05);enemies.length=0}powerStep=_ps;o.loop=[all()-n0,F._c,+F.T.toFixed(2),fe,Math.round(fu._fl.vol)];
  // charger: one cell in six seconds
  const g=frame('fr1',X+12,Y+8,0,[['charg',up(0,0)],['power',[[1,0,0]],'back']]);g.st={cell:3};run(12.2,[g]);o.charge=[g.st.celc||0,g.st.cell||0,g.fpw];
  // sockets run an outpost, only what it needs, and give the empties back
  const s1=frame('fr2',X+14,Y+8,0,[['sock',up(0,0)],['power',[[1,0,0]],'back'],['press',PRESET.press.m.find(m=>m[0]==='press')[1]]]);setOpt(s1,'pr','gear');const net=()=>{pnets=[{frames:new Set([s1]),hq:false,stored:0}]},go=(s,fd)=>{for(let i=0;i<s*20;i++){if(fd){s1.st.fe=8;if(s1.st.gear>5)s1.st.gear=5}powerStep(.05,0,0);frameUpd(s1,.05);time+=.05}};net();
  s1.st={fe:20};go(2);o.dead=[s1.npf,vmWhy(s1)[1]];s1.st={fe:4,celc:1};go(1);const mw=M(s1,'sock').mw;const e0=M(s1,'sock').e;go(10,1);const used=e0-M(s1,'sock').e;o.sock=[s1.npf,mw,Math.round(used),s1.st.gear>=4,/Cell: \d+ of 120/.test(framePanel(s1)),vmWhy(s1)[0]];
  s1.st.fe=0;go(1);const i0=M(s1,'sock').e;go(10);o.idle=[Math.round(i0-M(s1,'sock').e),s1.npf];go(15,1);o.empty=[s1.st.cell||0,M(s1,'sock').held||0,s1.npf];
  // generators first, batteries last
  s1.st={celc:1};go(.2);const m1=M(s1,'sock');s1.fpw=10;s1.fsup=30;powerStep(.05,0,0);o.first=m1.mw;s1.fpw=26;s1.fsup=10;powerStep(.05,0,0);o.gap=m1.mw;
  // saved and loaded: what is held and the charge left
  m1.e=77;const q=svNewB(JSON.parse(JSON.stringify((svRefs(),svB(s1)))));o.save=[M(q,'sock').held,Math.round(M(q,'sock').e)];
  o.look=['bot','botw','celc'].map(k=>[ITK[k]&&txOK(ITK[k].slice(0,-1)),FAB_H[k]>.5,SCR_CELL.indexOf(k)<29,!!ICON[k]].every(Boolean));o.menu=[BM_FAM.find(f=>f.n==='Logistics').k.join(),BM_FAM.find(f=>f.n==='Power').k.join()];
  lp.st.bot=6;window.__o={f,e,lp,fu,g,s1};return o});
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 ck('found a field',r.field);ck('fits, always upright',r.fit[0]===null&&r.fit[1]===1,r.fit);ck('no water, no filling, and it says so',!r.dry[0]&&/nothing in its pipes/.test(r.dry[1]),r.dry);ck('20 water fill two bottles in 4 s',r.fill[1]===2&&r.fill[2]===0&&r.fill[0]===4&&r.fill[3]===0,r.fill);ck('takes empties, sends full ones',eq(r.need,[true,true,true]),r.need);ck('no power, no filling',!r.nopw,r.nopw);
 ck('emptier: 20 water from two bottles, then the pipes are full',eq(r.drain.slice(0,3),[2,20,0])&&/are full/.test(r.drain[3]),r.drain);ck('goes on when there is room',eq(r.drain2,[3,10]),r.drain2);ck('taken apart it gives its bottle back',eq(r.back,[1,1]),r.back);
 ck('200 s on belts: all 8 bottles still there',r.loop[0]===8,[r.loop,r.lanes]);ck('and the far furnace is water cooled, 1.5 times as fast',r.loop[1]==='w'&&r.loop[2]<.45&&r.loop[3]>=60,r.loop);
 ck('charger: two cells in 12 s for 20 MW',eq(r.charge,[2,0,20])||eq(r.charge,[2,1,20]),r.charge);ck('no charged cell: no power, and it says so',r.dead[0]===0&&/no charged cell/.test(r.dead[1]),r.dead);ck('socket: full power, only the 6 MW the press needs',r.sock[0]===1&&r.sock[1]===6&&r.sock[2]===60&&r.sock[3]&&r.sock[4]&&r.sock[5]!=='bad',r.sock);
 ck('idle machines draw nothing, the network stays alive',eq(r.idle,[0,1]),r.idle);ck('an empty cell comes back',eq(r.empty,[1,0,0]),r.empty);ck('generators first, the socket fills the gap',r.first===0&&r.gap===16,[r.first,r.gap]);ck('saves what is held and its charge',eq(r.save,[1,77]),r.save);ck('models, heights, screens, icons',r.look.every(Boolean),r.look);ck('build menu',/fill,drain/.test(r.menu[0])&&/charg,sock/.test(r.menu[1]),r.menu);
 const s=await pg.evaluate(()=>{const e=[];try{for(let i=0;i<300;i++)step(.05)}catch(x){e.push(x.stack)}return e});ck('15 s of the whole game',!s.length,s);
 if(shot){await pg.evaluate(()=>{timeOfDay=0;setTool('gun');hud()});
  const view=async(n,x,y,z,yaw,pitch)=>{await pg.evaluate(v=>{P.x=__f[0]*S+v[0];P.z=__f[1]*S+v[2];P.y=v[1];P.yaw=v[3];P.pitch=v[4];for(const b of blds)if(b.mods)b.npf=1;for(let i=0;i<3;i++)render(time+i/60,1/60)},[x,y,z,yaw,pitch]);await pg.screenshot({path:`${shot}${n}.png`})};
  await view(1,11,3,15,0,-.4);await view(2,5,.5,12,-.3,-.3);await view(3,27,1.5,23,.1,-.3);await view(4,18,1,12,.2,-.3);
  // full bottles, empties and cells passing by, without the panels
  await pg.evaluate(()=>{const L=blds.filter(b=>b.t==='belt');L.forEach((b,i)=>{b.it=i%2?null:b.d===0?(i%4?'botw':'celc'):(i%4?'bot':'cell');b.p=.5});for(const e of document.body.children)if(e.id!=='gc'&&e.tagName!=='CANVAS')e.style.visibility='hidden';tod0=.2-time/GRS.daylen;oc.canvas.style.display='none';const st=document.createElement('style');st.textContent='body>*:not(canvas),#mm,#ov,#pau{visibility:hidden!important}';document.head.append(st)});await view(5,10.5,.6,11.6,.35,-.42)}
 ck('no errors',!errs.length,errs.slice(0,3));console.log(fail?fail+' FAILED':'PASS');await b.close();srv.close();process.exit(fail?1:0)});
