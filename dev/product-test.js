// Each module picks its own product, and starts without one. usage: node dev/product-test.js [game dir] [picture]
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1100,height:680}});pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:150000});await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.evaluate(()=>document.getElementById('go').click());await pg.waitForTimeout(500);
 const o=await pg.evaluate(async()=>{paused=true;const o={};const spot=t=>{for(let r=6;r<16;r++)for(let a=0;a<90;a++){const x=Math.round(hq.cx+Math.cos(a/14)*r),y=Math.round(hq.cy+Math.sin(a/14)*r);if(!canPlace(t,x,y,0)){const f=place(t,x,y,0,true);if(f)return f}}};
  const done=f=>{f.ghost=0;f.paid=1;f.wp=1;for(const m of f.mods){m.ghost=0;m.paid=1;m.wp=1}frameCalc(f);return f};
  const ok=(n,c,x)=>{o[(c?'ok   ':'FAIL ')+n]=c?1:x};CW.L=[];enemies=[];waveT=1e9;
  const f=spot('fr4');f.ghost=0;f.paid=1;frameCalc(f);const add=(k,vx,mk)=>{const m={k,vx,face:-1,ghost:0,paid:1,wp:1,p:0,...(mk===undefined?mkNew(k):{mk})};f.mods.push(m);frameCalc(f);return m};
  const p1=add('press',[[0,0,0]]),p2=add('press',[[1,0,0]]),dr=add('drawer',[[0,1,0]]);const run=s=>{for(let i=0;i<s*30;i++){f.npf=1;frameUpd(f,1/30)}};
  ok('new ones have nothing to make',mUnset(f,p1)&&mUnset(f,p2)&&!mUnset(f,dr),1);ok('iron is not taken in',!frameTakes(f,'fe')&&frameTakes(f,'cu'),[frameTakes(f,'fe'),frameTakes(f,'cu')]);f.st={fe:12};run(5);ok('they stand still',f.st.fe===12&&!p1.on,f.st);
  const w=vmWhy(f);ok('the panel says why',w[1]==='Pick what it makes',w);ok('and so does the machine',vmIdle(f,p1).includes('pick'),1);
  setOpt(f,'mk0','rod');ok('one set, the other not',mOut(f,p1)==='rod'&&mUnset(f,p2),1);setOpt(f,'mk1','gear');f.st={fe:12};run(6);ok('rods and gears from one frame',f.st.rod>0&&f.st.gear>0,f.st);
  const h=framePanel(f);ok('panel names both',h.includes('Press 1 makes')&&h.includes('Press 2 makes'),1);ok('two crafts of both: 6 iron',frameCraft(f).fe===3,frameCraft(f));
  const d=bpFromFrame(f);ok('blueprint keeps each one',d.m[0][3]==='rod'&&d.m[1][3]==='gear',d.m);const bp=bpAddFrom(f),g=spot(bpKey(bp.id));ok('its copy too',g&&g.mods[0].mk==='rod'&&g.mods[1].mk==='gear',g&&g.mods);
  setOpt(g,'mk1','rod');ok('a change in the copy leaves the first alone',mOut(f,p2)==='gear',1);
  // an older frame, without a setting of its own
  f.mods=[];delete p1.mk;const old=add('furnace',[[0,0,0]],null);delete old.mk;f.fu='steel';frameCalc(f);ok('older furnaces keep what they make',mOut(f,old)==='steel',1);setOpt(f,'mk0','plate');ok('and can be changed',mPlates(f,old)&&f.fx.prod.has('fe'),1);f.mods[0].mk=null;frameCalc(f);const s=JSON.parse(JSON.stringify(svMake()));const i=blds.indexOf(f);svApply(s);ok('nothing picked is saved',blds[i].mods[0].mk===null,blds[i].mods);
  // a press feeding the arm beside it keeps what the arm needs
  const q=blds[i],b0=(k,vx,mk)=>q.mods.push({k,vx,face:-1,ghost:0,paid:1,wp:1,p:0,mk});q.mods=[];b0('press',[[0,0,0]],'gear');b0('arm',[[1,0,0]],REC.findIndex(r=>r.in.gear));frameCalc(q);ok('used here and made here',q.fx.prod.has('gear')&&frameUses(q).has('gear'),1);
  q.mods=[{k:'works',vx:[[0,0,0]],face:-1,ghost:0,paid:1,wp:1,p:0,mk:null}];frameCalc(q);ok('a Droneworks too',mUnset(q,q.mods[0])&&framePanel(q).includes('Nothing picked yet'),1);setOpt(q,'dw','salam');ok('until you choose',!mUnset(q,q.mods[0])&&Object.keys(wkRec(q).in).length>0,q.mods);
  q.mods=[{k:'furnace',vx:[[0,0,0],[1,0,0],[0,1,0],[1,1,0]],face:-1,ghost:0,paid:1,wp:1,p:0,mk:null}];frameCalc(q);P.x=q.cx*S-6;P.z=q.cy*S;P.yaw=-Math.PI/2;P.pitch=.05;sel=infoB=q;for(let k=0;k<12;k++){q.npf=1;sel=infoB=q;lastInfo='';renderInfo();render(time,.02);await new Promise(r=>setTimeout(r,200))}
  return o});for(const k in o)console.log(k,o[k]===1?'':JSON.stringify(o[k]));if(process.argv[3])await pg.screenshot({path:process.argv[3]});await b.close();srv.close();process.exit(Object.keys(o).some(k=>k[0]==='F')?1:0)});
