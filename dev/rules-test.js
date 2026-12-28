const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=require('path').resolve(process.argv[2]||'src');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1100,height:700}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,2).join('|')));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForTimeout(500);await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.evaluate(()=>{window.requestAnimationFrame=()=>0;document.getElementById('go').click()});await pg.waitForTimeout(500);
 const r=await pg.evaluate(()=>{paused=true;tier=3;waveT=9999;for(const k of PARTS)inv[k]=999;const out=[];P.x=-50*S;
  const mk=t=>{let f=null;for(let a=0;a<300&&!f;a++)f=place(t,hq.cx+10+(a%8)*3,hq.cy+6+(a/8|0)*3,0,true);f.ghost=0;f.paid=1;f.hp=f.mhp;return f};
  const sh=(k,dx,dy,dz,o)=>(o||MOD[k].v).map(v=>[v[0]+dx,v[1]+dy,v[2]+dz]);
  out.push('orientation counts '+['arm','arc','dish','furnace','press','drawer','repair','store','gencore'].map(k=>k+':'+MOD[k].or.length).join(' '));
  // arc gap kept clear; arm swing beside column
  let f=mk('fr2');out.push('arc fits '+(modFit(f,'arc',sh('arc',0,0,0),-1)||'ok'));f.mods.push({k:'arc',vx:sh('arc',0,0,0),face:-1,ghost:0,paid:1});
  out.push('module in arc gap: '+(modFit(f,'battery',[[0,0,1]],-1)||'ALLOWED'));
  f=mk('fr4');f.mods.push({k:'arm',vx:sh('arm',0,0,0),face:-1,ghost:0,paid:1});out.push('module in arm swing: '+(modFit(f,'relay',[[1,0,2]],-1)||'ALLOWED')+' | on top of column: '+(modFit(f,'relay',[[0,0,3]],-1)||'ok'));
  f=mk('fr1');out.push('arm in 1x1x1: '+(modFit(f,'arm',sh('arm',0,0,0),-1)||'ok'));
  // dish overhang supported by pedestal; furnace too tall for fr3
  f=mk('fr4');out.push('dish on pedestal: '+(modFit(f,'dish',sh('dish',0,0,0),-1)||'ok'));f=mk('fr3');out.push('furnace in 1x3x1: '+(modFit(f,'furnace',sh('furnace',0,0,0),-1)||'ok'));
  f=mk('fr5');out.push('furnace in tower: '+(modFit(f,'furnace',sh('furnace',0,0,0),-1)||'ok'));
  // floating module refused, overhang allowed
  f=mk('fr2');out.push('floating store: '+(modFit(f,'store',sh('store',0,0,1),-1)||'ALLOWED'));f.mods.push({k:'battery',vx:[[0,0,0]],face:-1,ghost:0,paid:1});out.push('store resting on one battery: '+(modFit(f,'store',sh('store',0,0,1),-1)||'ok'));
  // gun top rule; power outer
  f=mk('fr1');out.push('gun on bottom of 1x1x1: '+(modFit(f,'gun',sh('gun',0,0,0),-1)||'ALLOWED')+' | gun on top: '+(f.mods.push({k:'store',vx:sh('store',0,0,0),face:-1}),modFit(f,'gun',sh('gun',0,0,1),-1)||'ok'));
  f=mk('fr4');out.push('beacon inside (not outer): '+(modFit(f,'beacon',[[0,1,1]],-1)?'refused':'ALLOWED (1,1 is edge?)'));
  // rotation keys
  setTool('module');modK='press';modRot=0;const s0=JSON.stringify(MOD.press.or[0]);rotate();const s1=JSON.stringify(MOD.press.or[modRot]);flip();const s2=JSON.stringify(MOD.press.or[modRot]);
  out.push('press R changes '+(s0!==s1)+', M tips to height '+(Math.max(...JSON.parse(s2).map(v=>v[2]))+1));
  modK='furnace';modRot=0;flip();out.push('furnace tip: '+[...document.querySelectorAll('.toast')].map(t=>t.textContent).slice(-1)[0]);
  modK='in';modRot=0;modFi=0;rotate();out.push('port R cycles face index '+modFi);
  out.push('MC in/out same '+(JSON.stringify(MC.in)===JSON.stringify(MC.out)));
  // touch buttons call the wrappers
  setTool('module');modK='press';modRot=0;rotB.click();out.push('Rotate button turns module '+(modRot!==0));
  return out});
 console.log(r.join('\n'));console.log(errs.join('\n')||'no errors');await b.close();srv.close()});
