// burner, turbine, air separator, gas tanks, liquid metal (v2.19): heat for steel, power from water, oxygen and nitrogen, guns, healing armour, the HQ's liquid metal, saves, looks.
// usage: node dev/gases-test.js [game dir] [screenshot prefix]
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
  const M=(f,k)=>f.mods.find(m=>m.k===k),up=(u,v,z=0)=>[[u,v,z],[u,v,z+1]],flat=(v,z=0)=>[[0,v,z],[1,v,z]],run=(s,F,pw=1,each)=>{for(let i=0;i<s*20;i++){flStep(.05);if(each)each();for(const f of F){f.npf=pw;frameUpd(f,.05)}time+=.05}},cube=(v,z0=0)=>{const q=[];for(let z=0;z<2;z++)for(let j=0;j<2;j++)for(let i=0;i<2;i++)q.push([i,j+v,z+z0]);return q};
  const sm=(x,y,ex=[])=>{const f=frame('fr5',x,y,0,PRESET.smelter.m.concat(ex));setOpt(f,'fu','steel');return f},vol=(b,k,v)=>{const N=b._fk[k];if(!N)return -1;if(v!==undefined)N.vol=v;return Math.round(N.vol)},cool=f=>{for(const m of f.mods)if(m.T)m.T=0};
  // steel: no heat, no steel, and it says why; a burner in the frame makes it work; resin lasts twice as long
  const a=sm(X,Y);flBuild();a.st={fe:20,coal:0+9};run(9,[a]);o.cold=[a.st.steel||0,a.st.fe,vmIdle(a,M(a,'furnace')),/also takes 2 heat each/.test(framePanel(a))];
  a.mods.push({k:'burn',vx:flat(3,0).map(v=>canon(a,...v)),face:-1,p:0,hp:undefined});frameCalc(a);flBuild();a.st={fe:12,coal:6};run(12.5,[a]);cool(a);o.hot=[(12-a.st.fe)/2,M(a,'burn').on,frameTakes(a,'resin'),a.fx.prod.has('steel')];
  a.st={fe:20,coal:9};run(120,[a],1,()=>{a.st.fe=20;a.st.steel=0;a.st.coal=9;cool(a)});o.full=[vol(a,'heat')>=FL.frame-3,vmIdle(a,M(a,'burn'))];
  {const h=frame('fr1',X+3,Y,0,[['burn',flat(0)]]);flBuild();h.st={coal:1};run(20,[h]);const c=vol(h,'heat');vol(h,'heat',0);h.st={resin:1};run(30,[h]);o.burn=[c,Math.round(vol(h,'heat')+M(h,'burn').fuel)];h.off=0;remove(h)}
  // heat through pipes from another frame: burner, four pipes, furnace; and back out of a save
  {const b=frame('fr1',X+8,Y+7,0,[['burn',flat(0)],['pport',[[0,1,0]],'front']]),l=portLane(b,M(b,'pport'));const L=[];for(let i=0;i<4;i++)L.push([l[0]+i,l[1]]);for(const[x,y]of L)place('pipe',x/2,y/2,0,true);
   const tx=(L[3][0]+1)/2,t=frame('fr1',tx,Math.floor(l[1]/2),0,[['pport',[[l[1]%2,0,0]],'back']]);const pp=M(t,'pport');for(const c of[[0,0,0],[1,0,0]]){pp.vx=[canon(t,...c)];const q=portLane(t,pp);if(q[0]===L[3][0]&&q[1]===L[3][1])break}
   t.mods.push({k:'furnace',vx:[canon(t,0,1,0)],face:-1,p:0});t.fu='steel';frameCalc(t);flBuild();b.st={coal:6};run(20,[b]);o.line=[L.map(([x,y])=>flAt(x,y)&&flAt(x,y)._fl.k),t._fk.heat===b._fk.heat,Math.round(t.fv&&(flShare(),t.fv.heat)||0),/Heat/.test(pipePanel(flAt(...L[1])))];for(const[x,y]of L)if(flAt(x,y))remove(flAt(x,y));remove(b);remove(t);flBuild()}
  // oxygen doubles steel
  const spd=ox=>{vol(a,'heat',30);a.st={fe:12,coal:6};M(a,'furnace').p=0;cool(a);let n=0;run(20,[a],1,()=>{cool(a);vol(a,'heat',30);if(ox)vol(a,'oxy',30);else vol(a,'oxy',0);if(a.st.fe<12)n++;a.st={fe:12,coal:6}});return n};o.oxy=[spd(0),spd(1)];
  // turbine: 20 MW for 20 water a minute, only beside a running generator, one each
  const g=frame('fr3',X+5,Y,0,PRESET.gen.m);const gc=M(g,'gencore'),gx=gc.vx,top=Math.max(...gx.map(v=>v[1]));const free=[];for(let z=0;z<4;z++)for(let y=0;y<8;y++)for(let i=0;i<2;i++)free.push([i,y,z]);
  let tb=null;for(const c of free){const v=[c,[c[0]+1,c[1],c[2]]].map(q=>canon(g,...q));if(!modFit(g,'turb',v,-1)&&v.some(q=>gx.some(w=>Math.abs(q[0]-w[0])+Math.abs(q[1]-w[1])+Math.abs(q[2]-w[2])===1))){tb=v;break}}o.tbFit=!!tb;
  if(tb){g.mods.push({k:'turb',vx:tb,face:-1,p:0});frameCalc(g);flBuild();const T=M(g,'turb');g.st={coal:9};vol(g,'water',0);run(1,[g]);const s0=g.fsup;o.tdry=vmIdle(g,T);vol(g,'water',30);run(30,[g],1,()=>cool(g));o.turb=[s0,g.fsup,vol(g,'water'),T.on];g.off=0;gc.ko=1;frameCalc(g);run(.2,[g]);o.toff=[T.on,vmIdle(g,T)];gc.ko=0;frameCalc(g)}
  // separator: 30 oxygen and 120 nitrogen a minute, first port oxygen, second nitrogen
  const s=frame('fr2',X+9,Y,0,[['sep',cube(0)],['pport',[[0,3,0]],'left'],['pport',[[1,3,0]],'right']]);flBuild();vol(s,'oxy',0);vol(s,'nit',0);run(8,[s]);o.sep=[vol(s,'oxy'),vol(s,'nit'),s.fpw,M(s,'sep').on];run(60,[s]);o.sepFull=[M(s,'sep').on,/full/.test(vmIdle(s,M(s,'sep')))];run(1,[s],0);
  const P0=s.mods.filter(m=>m.k==='pport').map(m=>portLane(s,m));for(const[x,y]of P0){place('pipe',x/2,y/2,3,true)}s.fv={oxy:20,nit:20};FLN.list=[];flBuild();o.two=P0.map(([x,y])=>flAt(x,y)&&flAt(x,y)._fl.k);
  // gas tanks: filled with oxygen, emptied elsewhere; the two never mix
  const u=frame('fr2',X+12,Y,0,[['sep',cube(0)],['fill',up(1,2)]]);flBuild();u.st={tank:4,bot:2};run(60,[u]);o.tanks=[(u.st.tanko||0)+(u.st.tankn||0),u.st.tank||0,u.st.bot,u.fx.prod.has('tanko')];
  const e=frame('fr1',X+15,Y,0,[['drain',up(0,0)],['drain',up(0,1)]]);flBuild();e.st={tanko:1,tankn:1};run(5,[e],0);flBuild();o.unmix=[e.fv&&1,vol(e,'oxy'),vol(e,'nit'),e.st.tank||0];
  // guns: nitrogen fires faster, piercing rounds first, stronger and not learnt from
  const gn=frame('fr1',X+17,Y,0,[['in',[[0,0,0]],'back'],['gun',cube(1).filter(v=>v[2]<2)]]);flBuild();const foe=()=>{const e={t:Object.keys(EN)[0],x:gn.cx+3,y:gn.cy,hp:1e6,mhp:1e6,a:0,sp:0};return e};const _s=sees;let log=[];
  const shoot=(st,nit)=>{const t=foe();enemies=[t];const h0=hurt;log=[];hurt=function(q,d,src){log.push([d,src])};gn.st={...st};GS.L=[];gn.ang=0;gn.tgt=t;gn.tc=1e9;gn.cd=0;try{run(6,[gn],1,()=>{if(gn._fk.nit)gn._fk.nit.vol=nit?30:0;gsStep(.05)})}finally{hurt=h0}enemies=[];return[log.length,...(log[0]||[])]};
  shoot({am:200},0); // up out of the frame
  o.gun=[shoot({am:200},0),shoot({am:200},1),shoot({am:200,amp:200},0)];o.amLeft=[gn.st.am,gn.st.amp];gn.st={am:5};o.gunTakes=[frameTakes(gn,'amp'),frameUses(gn).has('amp')];enemies=[];
  // armour that heals itself, 4 HP a second, not once knocked out
  const ar=frame('fr1',X+19,Y,0,[['harm',flat(0)]]);const H=M(ar,'harm');modHp(H);const m0=H.hp;H.hp=100;run(5,[ar],0);const m1=H.hp;H.ko=1;run(5,[ar],0);o.arm=[m0,Math.round(m1),Math.round(H.hp)===Math.round(m1),isArm(H)];
  // the ember core and piercing rounds in an assembler
  const as=frame('fr4',X+3,Y+6,0,PRESET.asm.m);flBuild();const ri=n=>REC.findIndex(r=>r.out===n);setOpt(as,'ar',String(ri('amp')));mkAll(as,'ar',ri('amp'));flBuild();as.st={am:9};run(5,[as]);o.ampNo=[as.st.amp||0,vmIdle(as,M(as,'arm'))];vol(as,'lm',10);run(4.5,[as]);o.amp=[as.st.amp||0,vol(as,'lm')];mkAll(as,'ar',ri('core'));flBuild();o.core=[...as._K[1]].sort().join();
  // the HQ's liquid metal through a pipe that ends at its hull
  inv.lm=10;let hp=null;for(let i=-20;i<40&&!hp;i++){const lx=(hq.x*2)+i,ly=hq.y*2-1;if(grid.get(hq.y*W+Math.floor(lx/2))===hq&&!laneErr('pipe',Math.floor(lx/2),(ly-1)/2)){const q=[0,1,2].map(j=>place('pipe',lx/2,(ly-j)/2,3,true));if(q.every(Boolean)||flAt(lx,ly)&&flAt(lx,ly-2))hp=[lx,ly]}}
  flBuild();o.hqAt=hp&&flHq(flAt(...hp));if(hp){run(4,[]);const N=flAt(...hp)._fl;o.hq=[N.k,Math.round(N.vol),inv.lm]}
  // saved and loaded
  const q=svNewB(JSON.parse(JSON.stringify((flShare(),svRefs(),svB(s)))));o.save=[Object.keys(q.fv||{}).sort().join()];
  o.look=['tank','tanko','tankn','botl','amp'].map(k=>[ITK[k]&&txOK(ITK[k].slice(0,-1)),FAB_H[k]>.3,SCR_CELL.indexOf(k)>=29,!!ICON[k]].every(Boolean)).concat(GAS_K.map(k=>!!TXR.vao[k+'0']&&!!TXR.tex[k]));o.menu=BM_FAM.map(f=>f.k.join());
  window.__o={a,g,s,u,e,gn,ar,as};return o});
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 ck('field',r.field);ck('no heat, no steel, and it says so',r.cold[0]===0&&r.cold[1]===20&&/needs heat/.test(r.cold[2])&&r.cold[3],r.cold);ck('a burner in the frame: steel',r.hot[0]>=2&&r.hot[2]&&r.hot[3],r.hot);ck('burner stops when full',r.full[0]&&r.full[1]===null,r.full);ck('12 heat a coal, 24 a resin',eq(r.burn,[12,24]),r.burn);ck('a heat line feeds another machine',eq(r.line[0],['heat','heat','heat','heat'])&&r.line[1]&&r.line[2]>=5&&r.line[3],r.line);ck('oxygen doubles steel',r.oxy[0]>=4&&Math.abs(r.oxy[1]/r.oxy[0]-2)<=.3,r.oxy);
 ck('turbine fits and says it is dry',r.tbFit&&/no water/.test(r.tdry),r.tdry);ck('turbine: 20 MW more for 10 water in 30 s',r.turb&&Math.round(r.turb[1]-r.turb[0])===20&&Math.abs(r.turb[2]-10)<=1,r.turb);ck('stands still without its generator',r.toff&&!r.toff[0],r.toff);
 ck('separator: 4 oxygen, 16 nitrogen in 8 s for 30 MW',Math.abs(r.sep[0]-4)<=1&&Math.abs(r.sep[1]-16)<=1&&r.sep[2]===30,r.sep);ck('stops when full and says so',!r.sepFull[0]&&r.sepFull[1],r.sepFull);ck('two ports, two gases',eq(r.two,['oxy','nit']),r.two);ck('fills tanks, not bottles',r.tanks[0]===4&&r.tanks[1]===0&&r.tanks[2]===2&&r.tanks[3],r.tanks);ck('emptied without mixing',r.unmix[1]===10&&r.unmix[2]===10&&r.unmix[3]===2,r.unmix);
 ck('nitrogen: 1.5 times as fast',Math.abs(r.gun[1][0]/r.gun[0][0]-1.5)<.12,r.gun);ck('piercing rounds: 35% more, own kind',Math.abs(r.gun[2][1]/r.gun[0][1]-1.35)<.01&&r.gun[2][2]==='pierce'&&r.gun[0][2]==='gun'&&r.amLeft[0]===200&&r.amLeft[1]<200,[r.gun,r.amLeft]);ck('a gun takes them',eq(r.gunTakes,[true,true]),r.gunTakes);ck('healing armour',eq(r.arm,[300,120,true,true]),r.arm);
 ck('piercing rounds need liquid metal',r.ampNo[0]===0&&/liquid metal/.test(r.ampNo[1]),r.ampNo);ck('8 rounds for 1',eq(r.amp,[8,9]),r.amp);ck('the core takes heat and liquid metal',r.core==='heat,lm',r.core);ck('the HQ hands over liquid metal',r.hq&&r.hq[0]==='lm'&&r.hq[1]>=6&&r.hq[1]+r.hq[2]===10,[r.hqAt,r.hq]);ck('saved',r.save[0]==='nit,oxy',r.save);ck('models, heights, screens, icons',r.look.every(Boolean),r.look);ck('menu',/burn/.test(r.menu.join())&&/turb/.test(r.menu.join())&&/sep/.test(r.menu.join())&&/harm/.test(r.menu.join()),r.menu);
 const st=await pg.evaluate(()=>{const e=[];try{for(let i=0;i<300;i++)step(.05)}catch(x){e.push(x.stack)}return e});ck('15 s of the whole game',!st.length,st);
 if(shot){await pg.evaluate(()=>{timeOfDay=0;setTool('gun');hud()});
  const view=async(n,x,y,z,yaw,pitch)=>{await pg.evaluate(v=>{P.x=__f[0]*S+v[0];P.z=__f[1]*S+v[2];P.y=v[1];P.yaw=v[3];P.pitch=v[4];for(const b of blds)if(b.mods)b.npf=1;for(let i=0;i<3;i++)render(time+i/60,1/60)},[x,y,z,yaw,pitch]);await pg.screenshot({path:`${shot}${n}.png`})};
  await view(1,3,1,10,0,-.2);await view(2,12,1,10,0,-.2);await view(3,22,1,10,0,-.2);await view(4,32,1,10,0,-.2);
  // without the panels, by day, machines at work
  await pg.evaluate(()=>{for(const e of document.body.children)if(e.id!=='gc'&&e.tagName!=='CANVAS')e.style.visibility='hidden';tod0=.2-time/GRS.daylen;oc.canvas.style.display='none';const st=document.createElement('style');st.textContent='body>*:not(canvas),#mm,#ov,#pau{visibility:hidden!important}';document.head.append(st);for(const k of['a','g','s','u'])for(const m of __o[k].mods)if(!m.ghost)m.on=true});await view(5,9,.8,9,.25,-.12);await view(6,22,.6,7,-.1,-.15);await view(7,3,.8,7,-.1,-.05);await view(8,36,.8,7,0,-.15)}
 ck('no errors',!errs.length,errs.slice(0,3));console.log(fail?fail+' FAILED':'PASS');await b.close();srv.close();process.exit(fail?1:0)});
