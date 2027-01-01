// the Droneworks: where it fits, what it takes, builds each kind and lets it out of the gate, waits when blocked or when there are enough drones, setting saved and in blueprints, panel.
// usage: node dev/works-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const T0=Date.now();const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:960,height:540}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.text().startsWith('# '))console.log(m.text(),((Date.now()-T0)/1000|0)+' s');if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
if(errs.length)console.log(errs.join('\n'));
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();tier=2;const o={};
  window.run=(s,f)=>{for(let i=0;i<s*20;i++){waveT=999;enemies=[];step(1/20);if(f&&f())return i/20}return s};
  window.O=[Math.floor(hq.cx+11),Math.floor(hq.cy-2)];for(let j=-9;j<=9;j++)for(let i=4;i<=26;i++)rock.set(Math.floor(hq.cy+j)*W+Math.floor(hq.cx+i),0);P.x=(hq.cx-6)*S;P.z=(hq.cy+8)*S;
  // every way it can stand in the 1x2x1 frame, for all four directions of the frame
  window.fits=f=>{const[nx,ny,nz]=fdim(f),L=[];for(const q of MOD.works.or)for(let x=0;x<nx;x++)for(let y=0;y<ny;y++)for(let z=0;z<nz;z++){const vx=q.map(v=>[v[0]+x,v[1]+y,v[2]+z]);if(!modFit(f,'works',vx,-1))L.push(vx)}return L};
  window.mkW=(d,i,kind)=>{const f=place('fr2',O[0],O[1],d,true);if(!f)return null;f.ghost=0;f.paid=1;f.hp=f.mhp;const vx=fits(f)[i||0],has=new Set(vx.map(v=>v.join()));let free=null;const[nx,ny]=fdim(f);for(let x=0;x<nx;x++)for(let y=0;y<ny;y++)if(!has.has([x,y,0].join()))for(const c of portFaces(f,[x,y,0]))if(!free&&!modFit(f,'in',[[x,y,0]],c))free=[[x,y,0],c];
   f.mods.push({k:'works',vx,face:-1,ghost:0,paid:1,wp:1,p:0});if(kind)f.dw=kind;frameCalc(f);orderDirty=true;return f};
  console.log('# fits');o.fit=[0,1,2,3].map(d=>{const f=place('fr2',O[0],O[1],d,true);if(!f)return'no place';f.ghost=0;const L=fits(f),n=[fdim(f),L.length,L.map(v=>{const g=wkGate(v);return[g.dx,g.dy]})];destroy(f,true);return n});
  {const f=place('fr2',O[0],O[1],0,true);f.ghost=0;const v=fits(f)[0];o.ups=modFit(f,'works',v.map(c=>[c[0],c[1],c[2]+1]),-1);destroy(f,true)}
  console.log('# builds');
  // parts it takes, by kind
  let f=mkW(0,0);window.F=f;run(1);o.dw=f.dw;o.cap=f.fx.cap;o.uses=['ic','arm','wire','fe'].map(k=>frameUses(f).has(k));o.wait=vmIdle(f,f.mods[0]);
  setOpt(f,'dw','golem');o.lock=[f.dw,(framePanel(f).match(/data-k="dw"/g)||[]).length,/From tier 3 on also: Porter/.test(framePanel(f))];tier=3;
  o.kinds={};for(const k of DWK.kinds){setOpt(f,'dw',k);const q=CWT[k].rec;f.st={...q.in};const n=CW.L.length;let mw=0;const t=run(60,()=>{mw=Math.max(mw,f.fpw);return CW.L.length>n}),d=CW.L[CW.L.length-1],e=wkExit(f,f.mods[0]);o.kinds[k]=[d.k===k,Math.abs(t-q.tm)<1.2,mw,Object.values(f.st).reduce((a,c)=>a+c,0),Math.hypot(d.x-(e.x+.5)*S,d.z-(e.y+.5)*S)<S];d.id0=1;
   if(k==='salam'){f.st={...q.in};const n2=CW.L.length;d.x=(e.x+.5)*S;d.z=(e.y+.5)*S;const keep=[d.x,d.z],_c=cwOne;cwOne=()=>{};run(8);o.block=[CW.L.length===n2,f.mods[0].wy,vmIdle(f,f.mods[0]),/front of the gate/.test(framePanel(f))];cwOne=_c;d.x+=6;run(1);o.unblock=CW.L.length===n2+1}
   if(CWT[k]&&DWK.tier[k])CW.L=CW.L.filter(q=>q!==d);/* or all of them together take more power than the HQ has */run(4);console.log('# '+k)}
  setOpt(f,'dw','pig');{const m=CW.max;CW.max=CW.L.length;f.st={...CWT.pig.rec.in};run(14);o.full=[f.mods[0].wy,f.st.ic];CW.max=m;run(.2);o.after=f.st.ic||0}
  console.log('# settings');
  // changing the kind starts afresh; saved; blueprint keeps it
  f.st={...CWT.pig.rec.in};run(3);const p=f.mods[0].p;setOpt(f,'dw','journ');o.reset=[p>.1,f.mods[0].p];run(.5);setOpt(f,'dw','nonsense');o.bad=f.dw;o.panel=[/Droneworks builds/.test(framePanel(f)),(framePanel(f).match(/data-k="dw"/g)||[]).length];
  const bp=bpFromFrame(f);o.bp=[bp.set.dw,bpSuggest(bp)];f.mods[0].p=.4;
  console.log('# saving');const sv=JSON.parse(JSON.stringify(svMake()));loadGame(sv);const g=blds.find(b=>b.mods&&b.mods.some(m=>m.k==='works'));o.load=[g.dw,g.mods.find(m=>m.k==='works').p>.3,CW.L.map(d=>d.k).filter(k=>DWK.kinds.includes(k)).length];window.F=g;return o});
 console.log(JSON.stringify(r));
 ck('fits a 1x2x1 frame whichever way it stands, both ways round',r.fit.every(q=>q[1]===2),r.fit);ck('not on the upper layer',!!r.ups,r.ups);ck('takes the parts of what it builds',r.dw==='salam'&&r.uses[0]&&r.uses[1]&&!r.uses[2],r.uses);ck('room for them',r.cap>=80,r.cap);ck('says what it waits for',/5 circuit.*1 /i.test(r.wait),r.wait);
 for(const k in r.kinds)ck('builds '+k+' in its time, uses the parts, lets it out at the gate',r.kinds[k][0]&&r.kinds[k][1]&&r.kinds[k][2]===15&&!r.kinds[k][3]&&r.kinds[k][4],r.kinds[k]);
 ck('waits while the gate is blocked',r.block[0]&&/gate/.test(r.block[1])&&r.block[3]&&r.unblock,[r.block,r.unblock]);ck('enough drones: waits, keeps the parts',/as many/.test(r.full[0])&&r.full[1]===10&&r.after===0,[r.full,r.after]);ck('another kind starts afresh',r.reset[0]&&r.reset[1]===0&&r.bad==='journ',[r.reset,r.bad]);ck('panel',r.panel[0]&&r.panel[1]===10,r.panel);ck('the tier 3 drones only from tier 3 on',r.lock[0]==='salam'&&r.lock[1]===3&&r.lock[2],r.lock);ck('blueprint',r.bp[0]==='journ'&&r.bp[1]==='Droneworks',r.bp);ck('saved',r.load[0]==='journ'&&r.load[1]&&r.load[2]===5,r.load);
 if(shot){const pic=async(n,dx,dz,up,kind,p,view)=>{await pg.evaluate(([dx,dz,up,kind,p,view])=>{const f=F,m=f.mods.find(m=>m.k==='works');f.dw=m._dw=kind;f.st={...CWT[kind].rec.in};m.p=p;m.on=true;m._w=1;f.npf=1;waveT=1e9;paused=false;const e=wkExit(f,m),r=[-e.dy,e.dx];const X=f.cx*S,Z=f.cy*S;P.x=X+e.dx*dx+r[0]*dz;P.z=Z+e.dy*dx+r[1]*dz;P.y=0;P.yaw=Math.atan2(P.x-X,P.z-Z);P.pitch=up;for(let i=0;i<14;i++)render(time,.03);sel=view?f:null;hud();uiPlace()},[dx,dz,up,kind,p,view]);await pg.screenshot({path:shot+n+'.png'})};
  await pic('front',5.2,2.4,-.08,'journ',.95);await pic('door',4.6,.3,-.1,'pig',.5);await pic('back',-5,-2.6,-.05,'salam',.7);await pic('panel',5,-2.6,-.06,'salam',.4,1)}
 if(errs.length)console.log(errs.join('\n'));console.log(fail||errs.length?'FAILED '+fail:'PASS');await b.close();srv.close();process.exit(fail||errs.length?1:0)});
