// pipes, water and machine temperature (v2.13): laying, joining, arches, leaks, welding, water machines, heat, saves, looks.
// usage: node dev/fluid-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1100,height:640}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;tier=3;inv.cu=inv.fe=9999;const o={};
  // an empty field of 30 x 16 tiles near the HQ
  let X=0,Y=0,found=false;for(let r=6;r<60&&!found;r++)for(let k=0;k<r*8&&!found;k++){const s=k/(r*8)*6.283,x=Math.round(hq.cx+Math.cos(s)*r),y=Math.round(hq.cy+Math.sin(s)*r);let ok=true;for(let j=0;j<13&&ok;j++)for(let i=0;i<22&&ok;i++)ok=!grid.get((y+j)*W+x+i)&&!laneErr('belt',x+i,y+j);if(ok){X=x;Y=y;found=true}}
  o.field=found;P.x=(X+11)*S;P.z=(Y+14)*S;const LX=X*2,LY=Y*2;window.__f=[X,Y];
  const pipes=(x,y,d,far,t='pipe')=>{setTool(t);const a=place(t,x/2,y/2,d,true)||laneAt(x,y);G={mine:new Set([a]),last:[x/2,y/2],o:[x,y],end:[x,y],n:0,d,d0:d};if(t==='pipe')flLay(far);return a};
  const run=(s,all)=>{for(let i=0;i<s*20;i++){flStep(.05);if(all)for(const f of all){pf=1;f.npf=1;frameUpd(f,.05)}time+=.05}};
  const frame=(t,x,y,d,mods)=>{const f=place(t,x,y,d,true);f.ghost=0;f.paid=1;f.hp=f.mhp;if(mods)for(const[k,c,cd]of mods)f.mods.push({k,vx:c.map(v=>canon(f,...v)),face:cd?cdir(f,cd):k==='fan'?fanFace(f,c.map(v=>canon(f,...v))):-1,p:0});for(const m of f.mods){m.ghost=0;m.paid=1}frameCalc(f);return f};
  // one line, one bend, one shared tank; cost
  const c0=inv.cu+(pack.cu||0),a=pipes(LX+2,LY+2,0,6);pipes(LX+8,LY+2,1,4);flBuild();o.cost=c0-inv.cu-(pack.cu||0);o.line=[FLN.list.length,FLN.list[0].b.length,FLN.list[0].cap];o.corner=flAt(LX+8,LY+2)._ln.map(l=>l?1:0).join('');
  FLN.list[0].vol=60;run(1.1);o.keep=Math.round(FLN.list[0].vol);
  // belts in the way: arch over two, then over too many
  for(let i=0;i<8;i++)for(const y of[8,9])place('belt',(LX+2+i)/2,(LY+y)/2,0,true);const p=pipes(LX+4,LY+6,1,5);flBuild();o.arch=[flAt(LX+4,LY+7).hop,flAt(LX+4,LY+10)&&flAt(LX+4,LY+10).hop,flAt(LX+4,LY+11)&&p._fl===flAt(LX+4,LY+11)._fl,laneAt(LX+4,LY+8).t];
  for(let j=0;j<4;j++)place('belt',(LX+14)/2,(LY+4+j)/2,0,true);pipes(LX+14,LY+2,1,8);o.tooMany=!flAt(LX+14,LY+8);
  // a belt drawn across a pipe lifts it
  pipes(LX+20,LY+2,1,8);flBuild();const u=flAt(LX+20,LY+2);u._fl.vol=60;flShare();setTool('belt');const bb=place('belt',(LX+18)/2,(LY+6)/2,0,true);G={mine:new Set([bb]),last:[(LX+18)/2,(LY+6)/2],o:[LX+18,LY+6],end:[LX+18,LY+6],n:0,d0:0,g0:null};
  const gc0=groundCell,px=P.x,pz=P.z;P.x=LX+20;P.z=LY+8;groundCell=()=>[(LX+23)/2,(LY+6)/2];doPaint(false);groundCell=gc0;P.x=px;P.z=pz;G=null;FLN.list=[];flBuild();o.duck=[laneAt(LX+20,LY+6).t,laneAt(LX+23,LY+6)&&laneAt(LX+23,LY+6).t,flAt(LX+20,LY+5).hop,flAt(LX+20,LY+7).hop,u._fl===flAt(LX+20,LY+10)._fl,Math.round(u._fl.vol)];
  // torn: leaks, enemies walk over it, the Zapper welds it
  const N=()=>a._fl;flBuild();N().vol=80;const br=flAt(LX+5,LY+2),b4=flAt(LX+4,LY+2);b4.brk=1;damage(br,999);o.torn=[br.brk,br.dead||false,enB(Math.floor(br.y)*W+Math.floor(br.x))===null,frameNeedsWork(br)];b4.brk=0;flBuild();const v0=80;run(10);o.leak=[Math.round(v0-N().vol),/torn pipe/.test(pipePanel(a))];let n=0;while(br.brk&&n<40){modWeld(br,.17);n++}flBuild();const v1=N().vol;run(5);o.weld=[br.brk,n,Math.abs(v1-N().vol)<.01];
  remove(br);flBuild();o.split=[a._fl!==flAt(LX+8,LY+4)._fl,!!br.dead];place('pipe',br.x,br.y,0,true);flBuild();o.rejoin=a._fl===flAt(LX+8,LY+4)._fl;
  // a condenser fills the pipe; a jacket keeps a furnace cool and makes it 1.5 times as fast
  const cube=(v)=>{const q=[];for(let z=0;z<2;z++)for(let j=0;j<2;j++)for(let i=0;i<2;i++)q.push([i,j+v,z]);return q},ring=(b,m)=>{const l=portLane(b,m);return l};
  const co=frame('fr2',X+2,Y+7,0,[['cond',cube(0)],['power',[[0,2,0]],'left'],['pport',[[1,3,0]],'front']]);const l=portLane(co,co.mods[2]);
  const fu=(x,y,cool)=>{const f=frame('fr3',x,y,0,[['pport',[[1,0,0]],'back'],['in',[[0,0,0]],'back'],['furnace',PRESET.smelter.m.find(m=>m[0]==='furnace')[1].map(v=>[v[0],v[1]-Math.min(...PRESET.smelter.m.find(m=>m[0]==='furnace')[1].map(q=>q[1]))+1,v[2]-Math.min(...PRESET.smelter.m.find(m=>m[0]==='furnace')[1].map(q=>q[2]))])],['power',[[0,4,0]],'left'],['out',[[0,5,0]],'front']].concat(cool?[[cool,[[0,3,0],[1,3,0],[0,3,1],[1,3,1]]]]:[]));return f};
  const f1=fu(X+8,Y+7,'jacket');const fl=portLane(f1,f1.mods[0]);pipes(l[0],l[1],0,fl[0]-l[0]);flBuild();o.join=[co._fl===f1._fl,l,fl,f1._fl&&f1._fl.b.length];
  const F=f=>f.mods.find(m=>m.k==='furnace'),feed=f=>{f.st={io:100}},made=(f,s,all)=>{const p=F(f).p;let k=0;for(let i=0;i<s;i++){f.st.io=10;run(1,all);k+=f.st.fe||0;f.st.fe=0}return k};
  const cost0=f1._fl.vol;co.npf=1;run(20,[co]);o.cond=[Math.round((f1._fl.vol-cost0)*10)/10,co.fpw];f1._fl.vol=100;feed(f1);o.wet=[made(f1,60,[f1]),+F(f1).T.toFixed(2),F(f1)._c];o.used=Math.round(100-f1._fl.vol);
  // the same line with ferrofluid: twice the speed; the machine's port takes either
  {const pp=FLN.list.find(N=>N===f1._fl).b.filter(b=>b.t==='pipe'),cm=co.mods[0];co.mods.shift();for(const b of pp){b.vol=9;b.fk='ferro'}co.fv={};f1.fv={};FLN.list=[];frameCalc(co);flBuild();const N=f1._fk.ferro;o.ferro=[!!N&&N.b.length>pp.length,N&&N.k];if(N){N.vol=N.cap;F(f1).p=0;const v=N.vol;feed(f1);o.ferro.push(made(f1,60,[f1]),F(f1)._c,Math.round(v-f1._fk.ferro.vol),/ferrofluid/.test(framePanel(f1)))}
   co.mods.unshift(cm);for(const b of pp){b.vol=0;b.fk=null}co.fv={};f1.fv={};FLN.list=[];frameCalc(co);flBuild();o.ferro.push(co._fk.water===f1._fk.water&&!!co._fk.water)}
  f1._fl.vol=0;run(.1,[f1]);o.dry=F(f1)._c;
  // no cooling: full speed, slower, damage, burnt out, cold again, repaired
  const f2=fu(X+13,Y+7,null);feed(f2);o.hot=[];const at=s=>{made(f2,s,[f2]);o.hot.push([+F(f2).T.toFixed(2),+F(f2).mult.toFixed(2),Math.round(F(f2).hp??-1)])};at(35);at(85);const pan=framePanel(f2),why=vmWhy(Object.assign(f2,{npf:1}));o.panel=[/not cooled/.test(pan),/Hot: runs|Too hot/.test(pan),why&&why[1]];at(60);let g=0;while(!F(f2).ko&&g<400){made(f2,1,[f2]);g++}o.out=[F(f2).ko,g,f2.work];made(f2,60,[f2]);o.cold=+F(f2).T.toFixed(2);for(let i=0;i<60&&F(f2).ko;i++)modWeld(f2,.17);o.fixed=[F(f2).ko,Math.round(F(f2).hp)];
  const f3=fu(X+18,Y+7,'fan');o.fanFace=f3.mods.find(m=>m.k==='fan').face;f3.mods.find(m=>m.k==='fan').face=0;feed(f3);o.fan=[made(f3,200,[f3]),+F(f3).T.toFixed(2),F(f3).mult];
  // the pump needs a pool; pipe ports the bottom layer
  o.pump=[modFit(frame('fr1',X+20,Y+11,0,[]),'pump',MOD.pump.or.find(v=>v.every(q=>q[2]===0)),-1),modFit(f3,'pport',[[5,0,1]],0)];
  {const _r=Object.getOwnPropertyNames(window).includes('rgPool');o.pool=0;const R0=RG.on;for(let t=0;t<40000&&!o.pool;t++){const x=(hash(t)*4000-2000)|0,y=(hash(t+9e5)*4000-2000)|0;if(rgPool(x,y)){o.pool=[x,y]}}}
  // the real mouse way: press, drag, let go
  {const c0=curCell,g0=groundCell,x=P.x,z=P.z;P.x=LX+30;P.z=LY+4;setTool('pipe');curCell=()=>[(LX+28)/2,(LY+2)/2];groundCell=()=>[(LX+28)/2,(LY+2)/2];paused=false;actDown();groundCell=()=>[(LX+34)/2,(LY+3)/2];doPaint(false);const e=lineEnd();actUp();paused=true;curCell=c0;groundCell=g0;P.x=x;P.z=z;o.drag=[[...Array(8)].filter((_,i)=>flAt(LX+28+i,LY+2)).length,e&&e[0]-LX]}
  // saved and loaded
  flBuild();f1._fl.vol=77;br.dead;const pb=flAt(LX+4,LY+6);damage(flAt(LX+20,LY+3),999);flBuild();const vols=FLN.list.map(n=>Math.round(n.vol)).sort().join();flShare();svRefs();const s=blds.filter(b=>b!==hq).map(svB).map(d=>JSON.parse(JSON.stringify(d)));const q=s.filter(d=>d.t==='pipe').map(svNewB);o.save=[q.length===blds.filter(b=>b.t==='pipe').length,q.some(b=>b.hop),q.some(b=>b.brk),Math.round(q.concat(s.filter(d=>FR[d.t]).map(svNewB)).reduce((a,b)=>a+(b.vol||0)+Object.values(b.fv||{}).reduce((x,y)=>x+y,0),0)),FLN.list.reduce((a,n)=>a+Math.round(n.vol),0)];
  o.menu=[BM_FAM.map(f=>f.k.filter(k=>FLM_K.includes(k)).length).join(''),!!tbs.pipe,HOTBAR.length];
  window.__o={co,f1,f2,f3};F(f2).T=1.05;f1._fl.vol=100;return o});
 ck('ferrofluid in the jacket: twice the speed, 10 a minute',r.ferro[0]&&r.ferro[1]==='ferro'&&r.ferro[2]>=28&&r.ferro[3]==='m'&&r.ferro[4]>=9&&r.ferro[4]<=11&&r.ferro[5]&&r.ferro[6],[r.ferro]);
 ck('found a field',r.field);ck('7 + 4 pipes cost 11 copper',r.cost===11,r.cost);ck('one network, one tank',r.line.join()==='1,11,110',r.line);ck('corner joins left and down',r.corner==='0110',r.corner);ck('the water stays',r.keep===60,r.keep);
 ck('a line arches over two belts',r.arch[0]&&r.arch[0][1]===3&&r.arch[1]&&r.arch[1][3]===3,r.arch);ck('and both ends share the tank, belts untouched',r.arch[2]===true&&r.arch[3]==='belt');ck('four belts are too many',r.tooMany);
 ck('a belt across a pipe lifts it, water kept',r.duck[0]==='belt'&&r.duck[1]==='belt'&&r.duck[2][1]===2&&r.duck[3][3]===2&&r.duck[4]&&r.duck[5]===60,r.duck);
 ck('no health left: torn, not gone; enemies step over it',r.torn[0]===1&&!r.torn[1]&&r.torn[2]&&r.torn[3],r.torn);ck('leaks 2 a second',Math.abs(r.leak[0]-20)<=1&&r.leak[1],r.leak);ck('welding stops the leak',!r.weld[0]&&r.weld[1]<12&&r.weld[2],r.weld);ck('taken out it splits the line, put back it joins',r.split[0]&&r.split[1]&&r.rejoin,[r.split,r.rejoin]);
 ck('machines join through pipe ports',r.join[0],r.join);ck('condenser: 10 water in 20 s for 20 MW',Math.abs(r.cond[0]-10)<.3&&r.cond[1]===20,r.cond);ck('jacket: 1.5 times the plates, cool',r.wet[0]>=21&&r.wet[0]<=23&&r.wet[1]<.36&&r.wet[2]==='w',r.wet);ck('and about 10 water a minute',Math.abs(r.used-10)<=1,r.used);ck('no water, no cooling',r.dry==='n',r.dry);
 ck('uncooled: full speed at first',r.hot[0][1]===1&&r.hot[0][0]<.6,r.hot);ck('then slower, then damage',r.hot[1][1]<.65&&r.hot[2][0]>1&&r.hot[2][2]>0,r.hot);ck('its panel and the Power view say so',r.panel[0]&&r.panel[1]&&/overheating/.test(r.panel[2]),r.panel);ck('burns out in the end',r.out[0]===1&&r.out[1]>60&&!r.out[2],r.out);ck('cools down and can be repaired',r.cold<.5&&!r.fixed[0],[r.cold,r.fixed]);ck('a fan keeps it safe at normal speed',r.fan[0]>=48&&r.fan[1]<=.5&&r.fan[2]===1,r.fan);
 ck('pump only on a pool, port on the bottom',/brine pool/.test(r.pump[0])&&/bottom layer/.test(r.pump[1]),r.pump);ck('pools exist',!!r.pool,r.pool);ck('saves pipes, arches, tears and water',r.save[0]&&r.save[1]&&r.save[2]&&Math.abs(r.save[3]-r.save[4])<=2,r.save);ck('build menu, toolbar, key 8',r.menu.join()==='00330000,true,10',r.menu);
 ck('press and drag lays 7 pipes in a line',r.drag.join()==='7,34',r.drag);
 // the whole game runs with it
 const s=await pg.evaluate(()=>{const e=[];try{for(let i=0;i<400;i++)step(.05)}catch(x){e.push(x.stack)}return e});ck('20 s of the whole game',!s.length,s);
 if(shot){await pg.evaluate(()=>{window.__o.f2.mods.find(m=>m.k==='furnace').T=1.05;const[X,Y]=__f;timeOfDay=0;setTool('gun');P.x=(X+5)*S;P.z=(Y+7)*S+8;P.y=6;P.yaw=0;P.pitch=-.5;hud()});
  const view=async(n,x,y,z,yaw,pitch)=>{await pg.evaluate(v=>{P.x=__f[0]*S+v[0];P.z=__f[1]*S+v[2];P.y=v[1];P.yaw=v[3];P.pitch=v[4];for(const b of blds)if(b.mods)b.npf=1;for(let i=0;i<3;i++)render(time+i/60,1/60)},[x,y,z,yaw,pitch]);await pg.screenshot({path:`${shot}${n}.png`})};
  await view(1,8,5,14,0,-.55);await view(2,17,3,12,.5,-.4);await view(3,14,4,23,.4,-.35);await view(4,30,4,23,.2,-.3)}
 ck('no errors',!errs.length,errs.slice(0,3));console.log(fail?fail+' FAILED':'PASS');await b.close();srv.close();process.exit(fail?1:0)});
