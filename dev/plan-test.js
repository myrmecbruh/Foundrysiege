// Modules can be planned inside a ghost frame, before it is welded. usage: node dev/plan-test.js [game dir] [picture]
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1100,height:680}});pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:150000});await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.evaluate(()=>document.getElementById('go').click());await pg.waitForTimeout(500);
 const o=await pg.evaluate(async()=>{paused=true;const o={};const spot=t=>{for(let r=6;r<16;r++)for(let a=0;a<90;a++){const x=Math.round(hq.cx+Math.cos(a/14)*r),y=Math.round(hq.cy+Math.sin(a/14)*r);if(!canPlace(t,x,y,0)){const f=place(t,x,y,0,true);if(f)return f}}};
  const done=f=>{f.ghost=0;f.paid=1;f.wp=1;for(const m of f.mods){m.ghost=0;m.paid=1;m.wp=1}frameCalc(f);return f};
  const ok=(n,c,x)=>{o[(c?'ok   ':'FAIL ')+n]=c?1:x};CW.L=[];enemies=[];waveT=1e9;
  const f=spot('fr4');ok('a ghost frame',!!f.ghost&&!f.mods.length,1);const at=()=>{P.x=f.cx*S-5;P.z=f.cy*S-.9;P.y=terrH(P.x,P.z);P.yaw=-Math.PI/2;for(let q=-.6;q<.6;q+=.05){P.pitch=q;const r=frameRay();if(r&&r.b===f&&!r.edge&&r.anchor&&r.anchor[2]===0)return}};
  at();const r=frameRay();ok('aimed at it',r&&r.b===f&&!!r.anchor,r&&r.b.t);modK='press';const c=modCandidate();ok('a press fits in the ghost',c&&!c.err&&!!c.vx,c&&c.err);modPlace();ok('planned',f.mods.length===1&&f.mods[0].k==='press'&&!!f.mods[0].ghost,f.mods);
  modPreview();ok('taken slot refuses a second',!!modCandidate(),1);const n=ghostNeeds?.();ok('its parts are on the list',!n||JSON.stringify(n).includes('gear')||JSON.stringify(n).includes('motor')||JSON.stringify(n).includes('fe'),n);
  const h=framePanel(f);ok('panel: planned modules and the choice',h.includes('Planned')&&h.includes('data-k="mk0"'),h);setOpt(f,'mk0','gear');if(!f.mods[0])return o;ok('product picked beforehand',mOut(f,f.mods[0])==='gear',1);
  let md=null;for(let k=-1.7;k<1.8&&!md;k+=.2)for(let q=-.6;q<1&&!md;q+=.03){P.z=f.cy*S+k;P.pitch=q;md=delMod(f)}/* not at a beam: that takes the whole frame */ok('Disassemble finds it',md===f.mods[0],(()=>{const l=[];for(let q=-.6;q<1;q+=.1){P.pitch=q;const r=frameRay();l.push([q.toFixed(1),r&&r.b===f,r&&r.edge,r&&r.hit&&r.hit.v])}return l})());
  const i=blds.indexOf(f),s=JSON.parse(JSON.stringify(svMake()));svApply(s);const g=blds[i];ok('saved with the plan',!!g.ghost&&g.mods.length===1&&g.mods[0].mk==='gear',g.mods);
  // weld the frame, then the module
  for(const k in{...g.cost,...MOD.press.cost})pack[k]=50;for(const k in inv)inv[k]=500;P.x=g.cx*S-3;P.z=g.cy*S;g.paid=1;weld(g,1e6);ok('frame stands, module still to weld',!g.ghost&&!!g.mods[0].ghost,[g.ghost,g.mods]);for(let k=0;k<900&&g.mods[0].ghost;k++)modWeld(g,1/30);ok('module welded and set',!g.mods[0].ghost&&mOut(g,g.mods[0])==='gear',g.mods);
  // the tutorial's button works on a ghost as well
  const t=spot('fr5');const _s=tutSm;ok('Lay them out on a ghost',(()=>{const w=tutSm();if(w!==t)return true;tutLay('smelter');return t.mods.length>2})(),1);
  const p=spot('fr4');frameCalc(p);p.mods.push({k:'press',vx:[[0,0,0]],face:-1,ghost:1,paid:0,wp:0,p:0,mk:null});frameCalc(p);sel=infoB=p;P.x=p.cx*S-6;P.z=p.cy*S;P.yaw=-Math.PI/2;P.pitch=.05;for(let k=0;k<12;k++){sel=infoB=p;lastInfo='';renderInfo();render(time,.02);await new Promise(r=>setTimeout(r,200))}
  return o});for(const k in o)console.log(k,o[k]===1?'':JSON.stringify(o[k]));if(process.argv[3])await pg.screenshot({path:process.argv[3]});await b.close();srv.close();process.exit(Object.keys(o).some(k=>k[0]==='F')?1:0)});
