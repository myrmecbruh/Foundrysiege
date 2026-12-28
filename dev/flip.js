// rotate/flip: every preset mirrored at 4 rotations is legal; placed frames rotate (4× = identity) and flip (2× = identity); ports still work mirrored
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'src');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:900,height:600}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join('|')));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 pg.setDefaultTimeout(120000);await pg.goto(`http://localhost:${srv.address().port}/?all&built`);await pg.waitForTimeout(500);await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.click('#go');await pg.waitForTimeout(500);
 const r=await pg.evaluate(()=>{paused=true;const out=[];tier=3;waveT=9999;for(const k of PARTS.concat(['am','fe','cu','ic']))inv[k]=9000;
  const sig=f=>JSON.stringify(f.mods.map(m=>[m.k,m.vx,m.face]).sort());
  const clear=()=>{for(const x of blds.slice())if(x!==hq)destroy(x,true)};
  const spot=(t,d)=>{if(t==='miner'){let bd=1e9,bi=-1;for(const i of ore.m.keys())if(ore.get(i)&&!grid.get(i)){const dd=Math.hypot(tX(i)-hq.cx,tY(i)-hq.cy);if(dd<bd&&dd>6){bd=dd;bi=i}}P.x=-50*S;return place('miner',bi%W,bi/HW|0,d,true)}
   for(let a=0;a<900;a++){const rr=9+(a/30|0),x=hq.cx+Math.round(Math.cos(a*.9)*rr),y=hq.cy+Math.round(Math.sin(a*.9)*rr);P.x=-50*S;const f=place(t,x,y,d,true);if(f)return f}return null};
  const build=f=>{f.ghost=0;f.paid=1;f.hp=f.mhp;for(const m of f.mods){m.ghost=0;m.paid=1;m.hp=modMax(m)}frameCalc(f)};
  const feed={turret:'am',smelter:'io',gen:'coal',press:'fe',asm:'fe',uplink:'ic'},prodOf={miner:'io',smelter:'fe',press:'rod',asm:'am'};
  for(const pk of Object.keys(PRESET)){const res=[];
   for(let rot=0;rot<4;rot++){clear();flipOn=true;const f=spot(pk,rot);flipOn=false;if(!f){res.push('r'+rot+' NOT PLACED');continue}
    const e=layoutErr(f);if(e)res.push('r'+rot+' mirrored illegal '+e);
    // compare with an unmirrored copy: same module kinds, different (mirrored) positions for asymmetric presets
    build(f);for(let i=0;i<30;i++)step(1/30);
    for(const p of f.fx.ins){const[lx,ly]=portLane(f,p),bx=lx/2,by=ly/2;if(laneAt(lx,ly))continue;const bl=place('belt',bx,by,(p.face+2)%4,true);if(!bl){res.push('r'+rot+' in belt fail');continue}bl.it=feed[pk]||'fe';bl.p=0;let ok=0;for(let i=0;i<90;i++){step(1/30);if(!bl.it){ok=1;break}}if(!ok)res.push('r'+rot+' in STUCK');destroy(bl,true)}
    for(const p of f.fx.outs){const[lx,ly]=portLane(f,p),bx=lx/2,by=ly/2;if(laneAt(lx,ly))continue;const bl=place('belt',bx,by,p.face,true);if(!bl){res.push('r'+rot+' out belt fail');continue}const it=prodOf[pk]||'fe';f.st[it]=(f.st[it]||0)+3;let ok=0;for(let i=0;i<60;i++){step(1/30);if(bl.it){ok=1;break}}if(!ok)res.push('r'+rot+' out NONE');destroy(bl,true)}
    if(f.npf<=0)res.push('r'+rot+' unpowered');
    // placed: rotate 4x and flip 2x return to the start, each step legal
    const s0=sig(f),d0=f.d;let steps=0;for(let k=0;k<4;k++){const sd=f.d;rotBld(f);if(f.d!==sd)steps++;const e2=layoutErr(f);if(e2)res.push('r'+rot+' rotate '+k+' illegal '+e2)}
    const back=sig(f)===s0&&f.d===d0;if(!back)res.push('r'+rot+' rotate x4 not identity (d '+d0+'->'+f.d+')');
    const ok1=flipBld(f),mid=sig(f),ok2=flipBld(f);if(!(ok1&&ok2))res.push('r'+rot+' flip refused');if(sig(f)!==s0)res.push('r'+rot+' flip x2 not identity');
    if(rot===0)res.push('flip changes layout '+(mid!==s0)+', rotations '+steps)}
   out.push(pk+': '+res.join('; '))}
  // UI: button + key toggles, preview mirrored
  clear();setTool('smelter');const fb=[...document.querySelectorAll('#hold .tb')].find(x=>x.textContent.startsWith('Flip'));fb.click();const a=flipOn;fb.click();out.push('button toggles '+a+'->'+flipOn+' hint '+(a?'':'')+document.getElementById('hint').textContent.slice(-30));
  flipOn=true;const p1=sig(prevFrame('smelter',hq.cx+12,hq.cy,0));flipOn=false;const p2=sig(prevFrame('smelter',hq.cx+12,hq.cy,0));out.push('preview differs when flipped '+(p1!==p2));
  // panel buttons on a built frame
  const f=spot('press',0);build(f);sel=f;infoB=f;lastInfo='';renderInfo();const s0=sig(f);const bf=[...document.querySelectorAll('#info button')].find(x=>x.textContent.startsWith('Flip'));bf.click();const s1=sig(f);const br=[...document.querySelectorAll('#info button')].find(x=>x.textContent==='Rotate');br.click();out.push('panel flip '+(s1!==s0)+' rotate '+(sig(f)!==s1)+' d '+f.d);
  return out});
 console.log(r.join('\n'));console.log(errs.join('\n')||'no errors');await b.close();srv.close()});
