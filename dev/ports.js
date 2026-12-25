// belts into every preset input port and out of every output port, all 4 rotations
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'src');
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':u.endsWith('.js')?'text/javascript':'text/html'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:320,height:200}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`);await pg.waitForTimeout(500);await pg.click('#go');await pg.waitForTimeout(300);
 const r=await pg.evaluate(()=>{paused=true;const out=[];tier=3;for(const k of PARTS.concat(['am','fe','cu','ic']))inv[k]=9000;
  const feed={turret:'am',smelter:'io',gen:'coal',press:'fe',asm:'fe',uplink:'ic'},prodOf={miner:'io',smelter:'fe',press:'rod',asm:'am'};
  const clear=()=>{for(const x of blds.slice())if(x!==hq)destroy(x,true);enemies.length=0;waveT=9999};
  for(const pk of Object.keys(PRESET))for(let rot=0;rot<4;rot++){clear();P.x=-50*S;P.z=-50*S;let f=null;
   if(pk==='miner'){let bd=1e9,bi=-1;for(const i of ore.m.keys())if(ore.get(i)&&!grid.get(i)){const d=Math.hypot(tX(i)-hq.cx,tY(i)-hq.cy);if(d<bd&&d>6){bd=d;bi=i}}f=place('miner',bi%W,bi/HW|0,rot,true)}
   else for(let a=0;a<600&&!f;a++){const rr=9+(a/30|0),x=hq.cx+Math.round(Math.cos(a*.9)*rr),y=hq.cy+Math.round(Math.sin(a*.9)*rr);f=place(pk,x,y,rot,true)}
   if(!f){out.push(pk+' r'+rot+' NOT PLACED');continue}
   f.ghost=0;f.paid=1;f.hp=f.mhp;for(const m of f.mods){m.ghost=0;m.paid=1;m.hp=modMax(m)}frameCalc(f);
   for(let i=0;i<30;i++)step(1/30);
   const res=[];
   for(const p of f.fx.ins){const[lx,ly]=portLane(f,p),bx=lx/2,by=ly/2;if(laneAt(lx,ly)){res.push('in blocked');continue}
    const bl=place('belt',bx,by,(p.face+2)%4,true);if(!bl){res.push('in: belt '+canPlace('belt',bx,by,(p.face+2)%4));continue}const it=feed[pk]||'fe';bl.it=it;bl.p=0;const n0=f.st[it]||0;let got=0;for(let i=0;i<90;i++){step(1/30);if(!bl.it){got=1;break}}
    res.push('in '+(got?'ok':'STUCK('+it+' st '+JSON.stringify(f.st)+')'));destroy(bl,true)}
   for(const p of f.fx.outs){const[lx,ly]=portLane(f,p),bx=lx/2,by=ly/2;if(laneAt(lx,ly)){res.push('out blocked');continue}
    const bl=place('belt',bx,by,p.face,true);if(!bl){res.push('out: belt '+canPlace('belt',bx,by,p.face));continue}const it=prodOf[pk]||'fe';f.st[it]=(f.st[it]||0)+3;let got=null;for(let i=0;i<60;i++){step(1/30);if(bl.it){got=bl.it;break}}
    res.push('out '+(got?'ok '+got:'NONE'));destroy(bl,true)}
   out.push(pk+' r'+rot+' npf '+f.npf+' '+(res.join(', ')||'no ports'))}
  return out});
 console.log(r.join('\n'));console.log(errs.join('\n')||'no errors');await b.close();srv.close()});
