// Signs of v3.28: relay reach by the metre, ready ghosts, sizes, lamps, full pack, dropping, low plates. usage: node dev/signs-test.js [game dir] [picture]
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1100,height:680}});pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:150000});await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.click('#go');await pg.waitForTimeout(500);
 const o=await pg.evaluate(()=>{paused=true;const o={};const spot=t=>{for(let r=6;r<16;r++)for(let a=0;a<90;a++){const x=Math.round(hq.cx+Math.cos(a/14)*r),y=Math.round(hq.cy+Math.sin(a/14)*r);if(!canPlace(t,x,y,0)){const f=place(t,x,y,0,true);if(f)return f}}};
  const done=f=>{f.ghost=0;f.paid=1;f.wp=1;for(const m of f.mods){m.ghost=0;m.paid=1;m.wp=1}frameCalc(f);return f};
  const ok=(n,c,x)=>{o[(c?'ok   ':'FAIL ')+n]=c?1:x};CW.L=[];enemies=[];
  const src=[{hq:1,p:[hq.cx*S,hq.cy*S]}];let part=0,bad=0;for(let y=hq.cy-24|0;y<hq.cy+24;y++)for(let x=hq.cx-24|0;x<hq.cx+24;x++){const c=ptCells(x,y,true,src),t=ptTile(x,y,true,src),n=c.filter(v=>v===2).length;if(n&&n<4)part++;if((n===4?2:n?1:0)!==t)bad++;const v=[];ptQuads(v,x,y,c);if(v[5]!==c[0]||v[6*6+5]!==c[1])bad++}ok('relay reach by the metre',part>10&&!bad,[part,bad]);
  const f=spot('fr1');ok('a new ghost is not ready',!ghFull(f,f.cost),f.got);f.got={...f.cost};ok('with all its parts it is',ghFull(f,f.cost)&&ghA(.3,true)!==.3,0);
  ok('sizes',bmSize('relay')==='Small · 1 block'&&bmSize('gun').startsWith('Medium')&&bmSize('works').startsWith('Extra'),[bmSize('relay'),bmSize('gun'),bmSize('works')]);
  pack={};let i=0;for(const k of['fe','cu','rod','gear'])pack[k]=5;ok('pack is full',packUsed()===20,packUsed());CW.P=[];bpEl();bpDrop('fe',1);ok('dropping makes a heap',pack.fe===4&&CW.P.length===1&&CW.P[0].it.fe===1,[pack,CW.P]);const h=CW.P[0];cwPick();ok('it does not jump back into the pack',pack.fe===4,pack);
  pack.fe=5;const said=[];const _r=rich;rich=(p,x,y,c)=>{said.push(p.join(''))};h.x=P.x+fwd()[0]*4;h.z=P.z+fwd()[2]*4;P.pitch=-Math.atan2(1.4,4);render(time,.01);packWarn();const s1=said.some(t=>t.includes('Backpack full'));pack.fe=4;said.length=0;packWarn();ok('full pack: a warning at the item',s1&&!said.length,[s1,said]);rich=_r;
  pack={};inv.fe=inv.io=0;inv.cu=5;wbQ=['rod'];wbP=-1;ok('out of iron plates',lowPlates()&&lowPlates()[0]==='fe'&&lowTxt(lowPlates()).includes('iron ore'),lowPlates());inv.io=3;ok('ore on the way: quiet',!lowPlates(),lowPlates());inv.fe=9;wbQ=[];
  // draws without errors in each lamp state
  f.ghost=0;f.paid=1;f.mods=[{k:'relay',vx:[[0,0,1]],face:-1,ghost:0,paid:1,wp:1,p:0},{k:'battery',vx:[[1,0,1]],face:-1,ghost:1,got:{...MOD.battery.cost},paid:0,wp:0,p:0}];frameCalc(f);P.x=f.cx*S-6;P.z=f.cy*S;for(const n of[0,.5,1]){f.npf=n;render(time,.02)}tool='module';modK='relay';render(time,.02);tool='gun';
  return o});for(const k in o)console.log(k,o[k]===1?'':JSON.stringify(o[k]));await b.close();srv.close();process.exit(Object.keys(o).some(k=>k[0]==='F')?1:0)});
