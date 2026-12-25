// grow beds (v2.25): planting, water, day and night, harvests and new seeds, ports and belts, wild plants, saves, looks.
// usage: node dev/farm-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1100,height:640}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))},eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;tier=3;const o={};
  let X=0,Y=0,found=false;for(let r=26;r<90&&!found;r++)for(let k=0;k<r*6&&!found;k++){const s=k/(r*6)*6.283,x=Math.round(hq.cx+Math.cos(s)*r),y=Math.round(hq.cy+Math.sin(s)*r);let ok=true;for(let j=0;j<8&&ok;j++)for(let i=0;i<14&&ok;i++)ok=!grid.get((y+j)*W+x+i)&&!laneErr('belt',x+i,y+j)&&Math.hypot(x+i-hq.cx,y+j-hq.cy)>20;if(ok){X=x;Y=y;found=true}}
  o.field=found;P.x=(X+7)*S;P.z=(Y+9)*S;window.__f=[X,Y];enemies=[];waveT=9999;pack={};
  let day=1;const _k=skyState;skyState=function(){const s=_k.apply(this,arguments);return window.__day===undefined?s:{...s,day:window.__day}};const sun=d=>{window.__day=d;fmDayT=-1};
  const frame=(t,x,y,d,mods)=>{const f=place(t,x,y,d,true);f.ghost=0;f.paid=1;f.hp=f.mhp;for(const[k,c,cd]of mods)f.mods.push({k,vx:c.map(v=>canon(f,...v)),face:cd?cdir(f,cd):-1,p:0});for(const m of f.mods){m.ghost=0;m.paid=1}frameCalc(f);return f};
  const sl=(v,z)=>[[0,v,z],[1,v,z],[0,v+1,z],[1,v+1,z]],M=(f,k)=>f.mods.find(m=>m.k===k),wet=(f,v)=>{const N=f._fk&&f._fk.water;if(!N)return -1;if(v!==undefined)N.vol=v;return N.vol};
  const run=(s,f,pw=0,w=true)=>{for(let i=0;i<s*10;i++){flStep(.1);if(w)wet(f,15);f.npf=pw;frameUpd(f,.1);time+=.1}};
  const mk1=(x,y,ex=[],t='fr1')=>{const f=frame(t,x,y,0,[['bed',sl(0,FR[t].H*2-1)],['pport',[[0,0,0]],'back'],...ex]);flBuild();return f};
  // rule: top layer only
  const a=mk1(X,Y),m=M(a,'bed');{const e=place('fr1',X+2,Y,0,true);e.ghost=0;const lay=z=>sl(0,z).map(v=>canon(e,...v));o.fit=[modFit(e,'bed',lay(0),-1),modFit(e,'bed',lay(1),-1)];remove(e)}
  sun(1);run(2,a);o.empty=[m.on,vmIdle(a,m),/No seeds/.test(framePanel(a))];
  // planted from the backpack with the Zapper
  pack={sdm:2};o.zap=[frameNeedsWork(a),modWeld(a,.17),m.cr,pack.sdm,frameNeedsWork(a)];
  // dry: stands still; watered by day: 6 ore a minute for 10 water, no power, no smoke
  run(5,a,0,false);wet(a,0);const p0=m.p;run(3,a,0,false);o.dry=[m.p===p0,vmIdle(a,m)];
  m.p=0;m.n=0;a.st={};let used=0;{const _t=flTake;for(let i=0;i<601;i++){wet(a,15);a.npf=0;frameUpd(a,.1);used+=15-wet(a);time+=.1}}o.day=[a.st.co,Math.round(used),a.fpw,a.fpol,a.fx.prod.has('co')];
  // dark: nothing without power, 4 MW of lamps with it
  sun(0);const p1=m.p;run(3,a,0);const p2=m.p,why=vmIdle(a,m);o.dark=[p1===p2,why];const c=mk1(X+2,Y,[['power',[[1,0,0]],'back']]),mc=M(c,'bed');c.st={sdp:1};run(30,c,1);o.lamp=[mc.cr,+mc.p.toFixed(1),c.fpw,mc._lit,c.st.sdp||0];sun(1);
  // every 4th harvest leaves a seed, three at most; it waits in the machine, unless a port is set to send it
  a.st={};m.n=0;for(let i=0;i<20;i++){m.p=1;frameUpd(a,.01);delete a.st.co}o.seeds=[a.st.sdm,m.n,frameUses(a).has('sdm')];a.fout='sdm';o.send=frameUses(a).has('sdm');a.fout='any';
  // full storage: it waits, ripe
  a.st={co:18};m.p=1;run(2,a);o.full=[m.p,a.st.co,vmIdle(a,m)];a.st={};
  // an output port sends the harvest out on a belt, and keeps the seeds
  const d=mk1(X+4,Y,[['out',[[1,1,0]],'front']]),md=M(d,'bed'),l=portLane(d,M(d,'out'));for(let i=0;i<4;i++)place('belt',(l[0])/2+i*.5,l[1]/2,0,true);d.st={sdg:1};run(1,d);md.p=1;d.st.sdg=2;let out=0;const L=laneAt(l[0],l[1]),kinds=new Set();for(let i=0;i<80;i++){frameUpd(d,.1);time+=.1;if(L&&L.it){kinds.add(L.it);L.it=null;out++}}o.out=[md.cr,[...kinds],out,d.st.sdg];
  // a belt can bring a seed for an empty bed, not more
  const e=mk1(X+9,Y+3);o.take=[frameTakes(e,'sdp')];e.st={sdp:1};o.take.push(frameTakes(e,'sdp'));run(.2,e);o.take.push(M(e,'bed').cr,frameTakes(e,'sdp'));
  // panel: change the plant, dig up, take the seeds; taken apart it gives the seed back
  pack={sdg:1};setOpt(e,'cr0','sdg');o.swap=[M(e,'bed').cr,pack.sdg||0,pack.sdp];setOpt(e,'cr0','');o.dig=[M(e,'bed').cr,pack.sdg];e.st={sdm:2};setOpt(e,'seeds','1');o.took=[e.st.sdm||0,pack.sdm];setOpt(e,'cr0','sdp');pack={};modGrind(e,M(e,'bed'));o.back=pack.sdp;remove(e);
  o.panel=framePanel(a).replace(/<img[^>]*>/g,'').slice(0,400);
  // wild plants: three hits for a seed, then it is gone; pods only have seeds in their region
  const K=k=>FLORA.findIndex(f=>f.k===k),ch=[...chunks.values()][0];ch.fl=ch.fl||FLORA.map(()=>new Float32Array(0));const px=ch.cx*CM+5,pz=ch.cy*CM+5;ch.fl[K('coil')]=new Float32Array([px,pz,0,1]);for(const k of['bulb','polyp','tide'])ch.fl[K(k)]=new Float32Array([px,pz,0,1]);
  pack={};const hit=(k,n)=>{for(let i=0;i<n;i++)fmHit({k:K(k),x:Math.fround(px),z:Math.fround(pz)})};hit('coil',2);const h2=pack.sdm||0;hit('coil',1);o.wild=[h2,pack.sdm,ch.fl[K('coil')][3]];hit('bulb',5);const w0=pack.sdp||0;hit('polyp',3);hit('tide',3);o.reef=[w0,pack.sdp,pack.sdg,HAB[5].l.some(q=>q[0]===K('polyp')),HAB[7].l.some(q=>q[0]===K('tide')),HAB[4].l.some(q=>q[0]===K('coil'))];hit('tube',5);o.other=Object.keys(pack).sort();
  // the whole way: a bolt from the Zapper on a real plant finds it
  {const q=[...chunks.values()][0];floraAll=FLORA.map((f,k)=>f.k==='coil'?new Float32Array([P.x,P.z-3,0,2]):new Float32Array(0));const gy=gY(P.x,P.z-3)+.15,ey=eye();const p=zhPlant(ey,[0,(gy-ey[1])/Math.hypot(3,gy-ey[1]),-3/Math.hypot(3,gy-ey[1])],20);o.ray=p&&[FLORA[p.k].k,Math.abs(p.x-P.x)<.01]}
  // saved
  m.p=.5;m.n=3;const s=svNewB(JSON.parse(JSON.stringify((svRefs(),svB(a)))));svMods(s);const sm=M(s,'bed');o.save=[sm.cr,+sm.p.toFixed(2),sm.n,s.fx.prod.has('co')];
  o.bp=bpSuggest(bpFromFrame(a));o.look=['sdp','sdm','sdg'].map(k=>[ITK[k]&&txOK(ITK[k].slice(0,-1)),FAB_H[k]>.15,SCR_CELL.indexOf(k)>=34,!!ICON[k]].every(Boolean)).concat([!!TXR.vao.bed0,!!TXR.tex.bed,!!txR(a,m)]);o.menu=/bed/.test(BM_FAM.find(f=>f.n==='Production').k.join());
  window.__o={a,c,d};return o});
 ck('field',r.field);ck('only on the top layer',!!r.fit[0]&&r.fit[1]===null,r.fit);ck('empty: asks for a seed',!r.empty[0]&&/needs a seed/.test(r.empty[1])&&r.empty[2],r.empty);ck('the Zapper plants a seed',eq(r.zap,[true,true,'sdm',1,false]),r.zap);
 ck('dry: stands still and says so',r.dry[0]&&/no water/.test(r.dry[1]),r.dry);ck('a minute by day: 6 ore for 10 water, no power, no smoke',eq(r.day,[6,10,0,0,true]),r.day);ck('dark: stands still and says so',r.dark[0]&&/too dark/.test(r.dark[1]),r.dark);ck('lamps: same speed for 4 MW; a stored seed plants itself',eq(r.lamp,['sdp',.5,4,true,0]),r.lamp);
 ck('new seeds, three at most',eq(r.seeds,[3,20,true])&&r.send===false,[r.seeds,r.send]);ck('waits when storage is full',r.full[0]===1&&r.full[1]===18&&/storage is full/.test(r.full[2]),r.full);ck('harvest leaves by the port, seeds stay',eq(r.out,['sdg',['quartz'],4,2]),r.out);ck('belts bring one seed for an empty bed',eq(r.take,[true,false,'sdp',false]),r.take);
 ck('change the plant',eq(r.swap,['sdg',0,1]),r.swap);ck('dig up',eq(r.dig,[null,1]),r.dig);ck('take seeds',eq(r.took,[0,2]),r.took);ck('taken apart: the seed comes back',r.back===1,r.back);ck('panel',/6 copper ore a minute/.test(r.panel)&&/Dig up/.test(r.panel),r.panel);
 ck('wild coil moss: a seed at the third hit, plant gone',eq(r.wild,[0,1,0]),r.wild);ck('pods and needles: seeds only from the plants of their region',eq(r.reef,[0,1,1,true,true,true]),r.reef);ck('other plants have none',eq(r.other,['sdg','sdm','sdp']),r.other);ck('a bolt finds the plant',eq(r.ray,['coil',true]),r.ray);
 ck('saved',eq(r.save,['sdm',.5,3,true]),r.save);ck('blueprint name',r.bp==='Grow bed',r.bp);ck('models, heights, screens, icons',r.look.every(Boolean),r.look);ck('menu',r.menu);
 const st=await pg.evaluate(()=>{const e=[];try{for(let i=0;i<300;i++)step(.05);for(let i=0;i<3;i++)render(time+i/60,1/60)}catch(x){e.push(x.stack)}return e});ck('15 s of the whole game, and drawn',!st.length,st);
 if(shot){await pg.evaluate(()=>{setTool('gun');hud();const st=document.createElement('style');st.textContent='body>*:not(canvas),#mm,#ov,#pau{visibility:hidden!important}';document.head.append(st);oc.canvas.style.display='none'});
  const view=async(n,x,y,z,yaw,pitch,p,night)=>{await pg.evaluate(v=>{delete window.__day;fmDayT=-1;tod0=(v[6]?.7:.2)-time/GRS.daylen;P.x=__f[0]*S+v[0];P.z=__f[1]*S+v[2];P.y=v[1];P.yaw=v[3];P.pitch=v[4];const K=['sdm','sdp','sdg'];['a','c','d'].forEach((k,i)=>{const b=__o[k],m=b.mods.find(m=>m.k==='bed');m.cr=K[i];m.p=v[5];m.on=true;m._lit=!!v[6];b.npf=1});for(let i=0;i<3;i++)render(time+i/60,1/60)},[x,y,z,yaw,pitch,p,night]);await pg.screenshot({path:`${shot}${n}.png`})};
  await view(1,5,1.6,6,0,-.25,1);await view(2,5,1.6,6,0,-.25,.4);await view(3,5,1.6,6,0,-.25,1,1);await view(4,1,1.4,3.6,0,-.3,1)}
 ck('no errors',!errs.length,errs.slice(0,3));console.log(fail?fail+' FAILED':'PASS');await b.close();srv.close();process.exit(fail?1:0)});
