// The Hammer (js/99-hammer.js): the opening, where it crashed, its guards, repairing it, saving, older saves.
// usage: node dev/hammer-test.js [game dir] [picture prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:800,height:450}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>window.__hold?0:r(c)});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built&intro`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:180000});
 const pic=async n=>{if(!shot)return;const u=await pg.evaluate(()=>{render(time,1e-4);return gl.canvas.toDataURL('image/jpeg',.9)});fs.writeFileSync(shot+n+'.jpg',Buffer.from(u.split(',')[1],'base64'))};
 // ---- the opening
 const a=await pg.evaluate(()=>{window.__hold=1;const said=window.__said=[],_t=toast;toast=function(m){said.push(String(m));return _t.apply(this,arguments)};document.getElementById('go').click();const o={on:!!SHP.fly,cls:document.body.className,t:time,at:[P.x,P.z],up:SHP.off[1]};for(let i=0;i<8;i++){render(time,.1);step(.05)}o.dark=+$('flyf').style.opacity;o.high=SHP.off[1];o.still=time===o.t;return o});
 const run=n=>pg.evaluate(n=>{for(let i=0;i<n;i++)render(time,.1);return[SHP.fly&&SHP.fly.t,SHP.off[1],HAM.pose?HAM.pose.p:null,!!HAM.foe]},n);
 const b1=await run(52);await pic('down');const b2=await run(46);await pic('swat');const b3=await run(24);await pic('fall');const b4=await run(75);
 const c=await pg.evaluate(()=>{const o={over:!SHP.fly,cls:document.body.className,at:[P.x,P.z],said:__said.length,way:__said.some(m=>/Hammer/.test(m)&&m.includes(hamWind())),open:HQD.open.join(),off:SHP.off.join()};
  // skipped by a key
  newGame();hamIntro();for(let i=0;i<10;i++)render(time,.1);dispatchEvent(new KeyboardEvent('keydown',{key:'x'}));for(let i=0;i<10;i++)render(time,.1);o.skip=!SHP.fly;return o});
 // ---- its thruster boxes steer: [box front right, front left, rear right, rear left], + = pushes it forward
 const st=await pg.evaluate(()=>{const y=gY(hq.cx*S,hq.cy*S)+30,go=(f,n=45)=>{HAM.st=null;for(let i=0;i<n;i++){const t=i/30,q=Object.assign({p:[hq.cx*S,y,hq.cy*S],yaw:0,pitch:0,roll:0,k:.7,main:0},f(t));q.p=q.p.slice();hamSteer(q,1/30)}return{tl:HAM.st.tl.map(v=>+v.toFixed(2)),th:HAM.st.th.map(v=>+v.toFixed(2))}},X=hq.cx*S,Z=hq.cy*S;
  const o={still:go(()=>({})),fwd:go(t=>({p:[X+3*t*t,y,Z]})),brake:go(t=>({p:[X+20*t-3*t*t,y,Z]})),up:go(t=>({p:[X,y+2.5*t*t,Z]})),turn:go(t=>({yaw:.5*t*t})),wrap:go(t=>({yaw:t<.7?PI-.001:-PI+.001})),roll:go(t=>({roll:.5*t*t})),slow:HAM.st.tl.every(v=>Math.abs(v)<=1)};
  HAM.st=null;ZH.sp=[];WFX.a=[];const q={p:[X,gY(X,Z)+2,Z],yaw:0,pitch:0,roll:0,k:1,main:1};for(let i=0;i<30;i++)hamJets(q,1/30);o.flames=ZH.sp.filter(p=>p.ham).length;o.dust=WFX.a.filter(p=>p.d).length;o.keys=['hammera','hammerb','hammerc'].every(k=>TXR.vao[k]);o.pics=['plume0','plume1','plume2'].every(k=>ZH.tex[k]);ZH.sp=[];WFX.a=[];HAM.st=null;return o});
 // ---- where it lies, on many maps
 const d=await pg.evaluate(()=>{const o={bad:[]},ms=mapSeed;for(let i=0;i<40;i++){mapSeed=1000+i*7919;const h=hamAt(),c=coreAt(),r=Math.hypot(h[0]-HW/2,h[1]-HH/2)*S;if(r<660||r>960||Math.hypot(h[0]-c[0],h[1]-c[1])<200)o.bad.push([mapSeed,r|0])}mapSeed=ms;
  const run=s=>{for(let i=0;i<s*20;i++)step(1/20)};hurtPlayer=()=>{};const h=hamAt(),X=h[0]*S,Z=h[1]*S;P.x=X+260;P.z=Z;run(2);o.seen0=END.ham.seen;P.x=X+44;P.z=Z;run(2);o.seen=[END.ham.seen,endMarks().some(m=>m[3]==='The Hammer'),hamGd().length];
  let hi=-99,lo=99,rk=0;for(let j=-14;j<=14;j++)for(let i=-14;i<=14;i++){if(Math.hypot(i,j)>14)continue;const g=gY(X+i*S,Z+j*S);hi=Math.max(hi,g);lo=Math.min(lo,g);if(rock.get(Math.floor(h[1]+j)*W+Math.floor(h[0]+i))||ore.get(Math.floor(h[1]+j)*W+Math.floor(h[0]+i))||rgFoot(Math.floor(h[0]+i),Math.floor(h[1]+j)))rk++}o.land=[+(hi-lo).toFixed(2),rk];o.no=canPlace('fr1',Math.floor(h[0]),Math.floor(h[1]),0);
  // you can't walk into it
  const u=Math.cos(hamYaw()),v=Math.sin(hamYaw());P.x=X-v*20;P.z=Z+u*20;P.yaw=Math.atan2(-v,u)*1;P.yaw=Math.atan2(-(X-P.x),-(Z-P.z));keys.w=true;const w0=HAM_SOLID;for(let i=0;i<300;i++)movePlayer(1/60);keys.w=false;o.wall=Math.hypot(P.x-X,P.z-Z);return o});
 await pg.evaluate(()=>{const h=hamAt();P.x=h[0]*S+30;P.z=h[1]*S+18;P.yaw=Math.atan2(30,18);P.pitch=.04;for(let i=0;i<40;i++)render(time,.1)});await pic('wreck');
 // ---- guards, then parts
 const e=await pg.evaluate(()=>{const o={},run=s=>{for(let i=0;i<s*20;i++)step(1/20)},h=hamAt(),X=h[0]*S,Z=h[1]*S,u=Math.cos(hamYaw()),v=Math.sin(hamYaw()),stand=()=>{P.x=X-v*9;P.z=Z+u*9;P.y=0;P.yaw=Math.atan2(-(X-P.x),-(Z-P.z));P.pitch=.12;doAim()};
  tool='gun';pack.shnoz=1;run(1);const L=hamGd();o.n=L.length;o.in=L.filter(e=>Math.hypot(e.x-h[0],e.y-h[1])<40).length;stand();o.aim=hamAim();__said.length=0;for(const e of L){e.x=h[0]+u*14;e.y=h[1]+v*14}for(let i=0;i<60;i++)fire();o.held=shpFit()===0&&__said.some(m=>/still holds it/.test(m));
  for(const e of hamGd())hurt(e,1e9,'gun');run(2);o.gone=[hamGd().length,END.ham.clr>=0,__said.some(m=>/pillagers are gone/.test(m))];
  HAM.said=-9;stand();for(let i=0;i<60;i++)fire();o.one=[shpFit(),pack.shnoz||0];run(8);__said.length=0;for(let i=0;i<20;i++)fire();o.lack=__said.find(m=>/still lacks/.test(m));
  P.x=X+300;run(2);P.x=X+30;run(3);o.back=hamGd().length;HAM.g=null;END.ham.clr=time-2000;run(2);o.again=hamGd().length;for(const e of hamGd())e.dead=true;run(1);
  const s=JSON.parse(JSON.stringify(svMake()));svApply(s);o.saved=[shpFit(),END.ham.seen,s.world.terrain.hk];
  pack.shcoil=1;pack.shnav=1;stand();for(let i=0;i<140&&shpFit()<3;i++){stand();fire()}o.all=[shpFit(),END.ham.up,!!HAM.lift];return o});
 await pg.evaluate(()=>{for(let i=0;i<50;i++)render(time,.1)});await pic('rise');
 const f=await pg.evaluate(()=>{const o={h:HAM.pose&&HAM.pose.p[1]-gY(HAM.pose.p[0],HAM.pose.p[2])};for(let i=0;i<130;i++)render(time,.1);o.gone=!HAM.pose&&!HAM.lift&&!HAM.wreck;o.mark=endMarks().some(m=>m[3]==='The Hammer');
  // a save from before: something stands where it would lie, and all three parts were fitted at the HQ
  const s=JSON.parse(JSON.stringify(svMake()));delete s.world.terrain.hk;delete s.world.ending.ham;const at=hamSpot(mapSeed,0),B=s.world.blds[0];s.world.blds.push({...B,x:at[0]|0,y:at[1]|0});try{svApply(s)}catch(e){o.err=e.message}o.old=[HAM.k>0,END.ham&&END.ham.up,shpFit()];newGame();o.fresh=[HAM.k,shpFit(),shpUpNow()];return o});
 console.log(JSON.stringify([a,b1,b2,b3,b4,c,d,e,f]));
 const all=(L,f)=>L.every(f);
 ck('hovering, its thrusters point down',all(st.still.tl,v=>Math.abs(v)<.15),st.still);ck('speeding up they push forward, braking back',all(st.fwd.tl,v=>v>.4)&&all(st.brake.tl,v=>v<-.4),[st.fwd.tl,st.brake.tl]);
 ck('climbing they push harder',st.up.th.every((v,i)=>v>st.still.th[i]*1.15),[st.still.th,st.up.th]);ck('turning right the left ones push forward and the right ones back',st.turn.tl[1]>.3&&st.turn.tl[3]>.3&&st.turn.tl[0]<-.3&&st.turn.tl[2]<-.3,st.turn.tl);
 ck('passing half a turn is no jump',all(st.wrap.tl,v=>Math.abs(v)<.15),st.wrap.tl);ck('rolling up its right side the right ones push harder',st.roll.th[0]>st.roll.th[1]+.1&&st.roll.th[2]>st.roll.th[3]+.1,st.roll.th);
 ck('one set of flames, dust blown along the ground, parts and pictures there',st.flames>20&&st.flames<70&&st.dust>40&&st.keys&&st.pics,[st.flames,st.dust,st.keys,st.pics]);
 ck('a new game opens with the Hammer bringing the Anvil down, the world waits',a.on&&/fly/.test(a.cls)&&a.high>20&&a.still,a);ck('the Anvil stands, the Hammer over it',b1[1]===0&&b1[2]&&b1[2][1]<3,b1);ck('it climbs away and the arm is there',b2[2]&&b2[2][1]>20&&b2[3],b2);ck('knocked down',b3[0]>11.8,b3);
 ck('then you are where you started, and told where it fell',c.over&&!/fly/.test(c.cls)&&Math.hypot(c.at[0]-a.at[0],c.at[1]-a.at[1])<.01&&c.way&&c.off==='0,0,0',c);ck('any key skips it',c.skip);
 ck('660 to 960 m out on 40 maps, far from the core',!d.bad.length,d.bad);ck('seen when near, marked, guarded',!d.seen0&&d.seen[0]===1&&d.seen[1]&&d.seen[2]>0,d.seen);ck('flat, clear land, nothing can be built on it',d.land[0]<1.5&&d.land[1]===0&&/Hammer/.test(d.no),[d.land,d.no]);ck('solid',d.wall>4.5&&d.wall<9,d.wall);
 ck('its guards stay round it, and hold it',e.n>0&&e.in===e.n&&e.aim>0&&e.held,[e.n,e.in,e.aim]);ck('beaten, they are gone',e.gone.join()==='0,true,true',e.gone);ck('a part goes in from the backpack, the rest is asked for',e.one.join()==='1,0'&&!!e.lack,[e.one,e.lack]);ck('they stay away for a while, then come back',e.back===0&&e.again>0,[e.back,e.again]);ck('saved',e.saved.join()==='1,1,0',e.saved);
 ck('with three it flies again',e.all.join()==='3,1,true'&&f.h>5&&f.gone&&!f.mark,[e.all,f]);ck('older saves: it lies where nothing stands, and is in orbit if it was repaired',f.old.join()==='true,1,3',f);ck('fresh in a new game',f.fresh.join()==='0,0,false');
 ck('no errors',!errs.length,errs.slice(0,4));await b.close();srv.close();process.exit(fail?1:0)});
