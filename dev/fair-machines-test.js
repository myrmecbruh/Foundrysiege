// The Pig at the Assembler, 2 crafts of parts, mixed ores, presses and their bars, cables, what drones fetch (v3.27). usage: node dev/fair-machines-test.js [game dir]
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1100,height:680}});pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:150000});await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.click('#go');await pg.waitForTimeout(500);
 const o=await pg.evaluate(()=>{paused=true;const o={};const spot=t=>{for(let r=6;r<16;r++)for(let a=0;a<90;a++){const x=Math.round(hq.cx+Math.cos(a/14)*r),y=Math.round(hq.cy+Math.sin(a/14)*r);if(!canPlace(t,x,y,0)){const f=place(t,x,y,0,true);if(f)return f}}};
  const done=f=>{f.ghost=0;f.paid=1;f.wp=1;for(const m of f.mods){m.ghost=0;m.paid=1;m.wp=1}frameCalc(f);return f};
  const ok=(n,c,x)=>{o[(c?'ok   ':'FAIL ')+n]=c?1:x};const run=(f,s)=>{for(let i=0;i<s*30;i++){f.npf=1;frameUpd(f,1/30)}};
  const fr=(t,M)=>{const f=spot(t);f.mods=M.map(([k,vx,face])=>({k,vx,face:face??-1,ghost:0,paid:1,wp:1,p:0}));f.ghost=0;f.paid=1;frameCalc(f);return f};
  // Pig
  const pig=REC.findIndex(r=>r.out==='pig'),arm=MOD.arm.or[0],A=fr('fr4',[['arm',arm]]);setOpt(A,'ar',pig);ok('the Pig is in the list',pig>0&&REC[pig].in.ic===10&&A.fx.cap===80,[pig,A.fx.cap]);
  const fill=(f,k)=>{let n=0;while(n<200&&frameTakes(f,k)&&stAdd(f,k))n++;return n};ok('it takes two loads of each part',['ic','arm','wire'].every(k=>fill(A,k)===20),A.st);
  run(A,60);ok('a Pig comes out',A.st.pig>=1,[A.st,A.mods[0].on]);const n0=CW.L.length;for(let i=0;i<60;i++)step(1/30);ok('and drives off',CW.L.length>n0&&CW.L.some(d=>d.k==='pig'),CW.L.map(d=>d.k));destroy(A,true);
  // press: 2 crafts, two presses, bars
  const V=MOD.press.or.find(v=>v.every(c=>c[2]===0))||MOD.press.or[0],B=fr('fr3',[['press',V],['press',V.map(c=>[c[0],c[1]+3,c[2]])]]);setOpt(B,'pr','gear');ok('two presses take 8 plates',fill(B,'fe')===8,B.st);
  B.st={fe:2};run(B,1);ok('one pair of plates, one press at work',B.mods.filter(m=>m.p>0).length===1&&!B.mods[1].on,B.mods.map(m=>[m.p,m.on]));B.st={fe:1};B.mods[1].on=false;ok('a waiting bar shows half the plates',pgVal(B,B.mods[1])===.5,pgVal(B,B.mods[1]));destroy(B,true);
  // furnace fed from a belt that never runs dry
  const F=fr('fr3',[['furnace',MOD.furnace.or[0]]]);let fe=0,cu=0;for(let i=0;i<30*60;i++){while(frameTakes(F,'io')&&stAdd(F,'io'));while(frameTakes(F,'co')&&stAdd(F,'co'));F.npf=1;frameUpd(F,1/30);fe+=F.st.fe||0;cu+=F.st.cu||0;delete F.st.fe;delete F.st.cu}ok('mixed ores give both plates',fe>4&&Math.abs(fe-cu)<=1,[fe,cu]);destroy(F,true);
  // a relay in a frame that hangs on a cable
  const C=fr('fr2',[['press',MOD.press.or[0]]]);buildNets();cbTick();const n1=CB.off.length;C.mods.push({k:'relay',vx:[[1,3,1]],face:-1,ghost:0,paid:1,wp:1,p:0});frameCalc(C);cbTick();buildNets();cbTick();ok('no torn cable when a relay is added',CB.off.length===n1&&pnLinks.some(l=>l[1].b===C&&l[1].relay||l[0].b===C),[n1,CB.off.length]);
  // liquid metal
  const d=CW.L[0],put=(x,z)=>{LQ.L=[{x,y:z,n:3,at:0,f:0}]};enemies=[];cwScan();CW.gh=[];CW.P=[];const sv=[cwReach];const think=()=>{d.ld=null;d._j=null;d.e=1;for(let i=0;i<4;i++){cwAsk=0;cwThink(d);if(d._j)break}return d._j&&d._j.t};const R0=CW.R;put(C.cx+3,C.cy+3);CW.R=1;CW.pw=[{hq:1,p:[hq.cx*S,hq.cy*S]}];const a1=think();CW.pw=[];const a2=think();CW.R=R0;const a3=think();ok('fetches in the network or within 90 m',a1==='lm'&&a2!=='lm'&&a3==='lm',[a1,a2,a3]);
  return o});for(const k in o)console.log(k,o[k]===1?'':JSON.stringify(o[k]));await b.close();srv.close();process.exit(Object.keys(o).some(k=>k[0]==='F')?1:0)});
