// blueprints: save from a frame, place at 4 rotations, compare layouts, legality, weld+work, reload persistence, delete
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'src');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const ctx=await b.newContext({viewport:{width:1100,height:700}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join('|')));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 const url=`http://localhost:${srv.address().port}/?all&built`;pg.setDefaultTimeout(120000);await pg.goto(url);await pg.waitForTimeout(500);await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.reload();await pg.waitForTimeout(500);await pg.click('#go');await pg.waitForTimeout(500);
 const r=await pg.evaluate(()=>{paused=true;const out=[];tier=3;for(const k of PARTS.concat(['am','fe','cu','ic']))inv[k]=9000;P.x=-50*S;P.z=-50*S;
  const spot=(t,d)=>{for(let a=0;a<900;a++){const rr=9+(a/30|0),x=hq.cx+Math.round(Math.cos(a*.9)*rr),y=hq.cy+Math.round(Math.sin(a*.9)*rr);P.x=-50*S;const f=place(t,x,y,d,true);if(f)return f}return null};
  const build=f=>{f.ghost=0;f.paid=1;f.hp=f.mhp;for(const m of f.mods){m.ghost=0;m.paid=1;m.hp=modMax(m)}frameCalc(f)};
  // a custom layout: smelter preset at rotation 1, plus a storage bay and armour fitted, filters set
  const src=spot('smelter',1);build(src);
  const fit=(f,k)=>{const[nx,ny,nz]=fdim(f);for(const o of MOD[k].or)for(let x=0;x<nx;x++)for(let y=0;y<ny;y++)for(let z=0;z<nz;z++){const vx=o.map(v=>[v[0]+x,v[1]+y,v[2]+z]);let face=-1;if(MOD[k].rule==='port'){const fs=portFaces(f,vx[0]);face=fs.length?fs[0]:-1}if(k==='fan')face=fanFace(f,vx);if(!modFit(f,k,vx,face)){f.mods.push({k,vx,face,ghost:0,paid:1,wp:0,p:0,hp:0});f.mods[f.mods.length-1].hp=modMax(f.mods[f.mods.length-1]);frameCalc(f);return true}}return false};
  out.push('fit store '+fit(src,'store')+' armor '+fit(src,'armor'));src.fin='io';src.fout='fe';frameCalc(src);
  // save via the panel button
  sel=src;infoB=src;lastInfo='';renderInfo();const btn=[...document.querySelectorAll('#info button')].find(x=>x.textContent.trim()==='Blueprint');out.push('save button '+!!btn);btn&&btn.click();
  out.push('BPS '+BPS.length+' tool '+tool+' name '+(BPS[0]&&BPS[0].name)+' list visible '+(getComputedStyle(document.getElementById('bpl')).display));
  const key=tool,canonOf=f=>{const map=bpCanon(f);return JSON.stringify(f.mods.map(m=>[m.k,m.vx.map(v=>map.get(v.join())),m.face>=0&&m.face<4&&MOD[m.k].rule==='port'?['front','back','right','left'].find(d=>cdir(f,d)===m.face):null]).sort())};
  const ref=canonOf(src);
  for(let rot=0;rot<4;rot++){const f=spot(key,rot);if(!f){out.push('rot '+rot+' NOT PLACED');continue}
   const same=canonOf(f)===ref;let bad=[];for(const m of f.mods){const o=f.mods.filter(x=>x!==m),sv=f.mods;f.mods=o;const e=modFit(f,m.k,m.vx,m.face);f.mods=sv;if(e)bad.push(m.k+':'+e)}
   build(f);for(let i=0;i<30;i++)step(1/30);f.st={io:5};for(let i=0;i<30*12;i++)step(1/30);
   out.push(`rot ${rot}: preset ${f.preset} same layout ${same} illegal [${bad}] fin ${f.fin} fout ${f.fout} cap ${f.fx.cap} st ${JSON.stringify(f.st)} npf ${f.npf}`)}
  // a second blueprint from a turret, cycle with the button, rename, queue
  const tu=spot('turret',2);build(tu);bpAddFrom(tu);const k1=tool;document.querySelectorAll('.tb');bpBtn.click();const k2=tool;bpBtn.click();out.push('cycle '+k1+' -> '+k2+' -> '+tool);
  const inp=document.querySelector('#bpl input');inp.value='My Smelter';inp.dispatchEvent(new Event('change',{bubbles:true}));out.push('renamed '+BPS.map(x=>x.name).join(','));
  wbQ=[];document.querySelector('#bpl button[data-b=q]').click();out.push('queue '+wbQ.length);
  out.push('dup save -> '+(bpAddFrom(src)&&BPS.length));
  return out});
 console.log(r.join('\n'));
 await pg.screenshot({path:'/tmp/claude-0/s/237687466956/scratchpad/bp.png'});
 await pg.reload();await pg.waitForTimeout(500);await pg.click('#go');await pg.waitForTimeout(500);
 console.log(await pg.evaluate(()=>{const n=BPS.map(x=>x.name).join(',');P.x=-50*S;let f=null;for(let a=0;a<600&&!f;a++){const rr=9+(a/30|0);f=place('bp1',hq.cx+Math.round(Math.cos(a*.9)*rr),hq.cy+Math.round(Math.sin(a*.9)*rr),0,true)}const ok=!!f;bpDelete(1);sel=f;infoB=f;lastInfo='';renderInfo();return 'after reload: '+n+' place bp1 '+ok+' · after delete: '+BPS.map(x=>x.name).join(',')+' store '+localStorage.getItem('fs-bp').length+' panel ok '+(document.getElementById('info').textContent.length>0)}));
 console.log(errs.join('\n')||'no errors');await b.close();srv.close()});
