// random-action fuzzer: places/welds/fits/grinds/rotates at random, runs the sim, checks invariants after every action
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'src'),N=+(process.argv[3]||1500),SEED=+(process.argv[4]||1);
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await b.newPage({viewport:{width:900,height:600}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`);await pg.waitForTimeout(500);await pg.click('#go');await pg.waitForTimeout(300);
 const r=await pg.evaluate(([N,SEED])=>{let s=SEED*9973;const R=()=>{s=(s*16807)%2147483647;return s/2147483647},pick=a=>a[R()*a.length|0];paused=true;tier=3;
  for(const k of PARTS.concat(['am','ic']))inv[k]=100000;const issues=new Map(),bad=(k,m)=>{if(!issues.has(k))issues.set(k,m)};
  const tools=['belt','wall','split','junc','miner','smelter','asm','gen','turret','press','pole','tesla','scrub','uplink','fr1','fr2','fr3','fr4','fr5'];
  const check=act=>{
   for(const[k,v]of Object.entries(inv))if(!Number.isFinite(v)||v<0)bad('inv '+k,act+' → '+v);
   for(const[k,v]of Object.entries(pack))if(!Number.isFinite(v)||v<=0)bad('pack '+k,act+' → '+v);
   for(const bb of blds){if(!Number.isFinite(bb.hp))bad('hp NaN '+bb.t,act);
    if(BELTY[bb.t]){if(LG.get(bb.ly*LW+bb.lx)!==bb)bad('lane mismatch '+bb.t,act);const g=grid.get((bb.ly>>1)*W+(bb.lx>>1));if(!g||!BELTY[g.t])bad('lane tile not held',act)}else for(let j=bb.y;j<bb.y+bb.fh;j++)for(let i=bb.x;i<bb.x+bb.fw;i++)if(grid.get(j*W+i)!==bb)bad('grid mismatch '+bb.t,act);
    if(bb.mods){const[nx,ny,nz]=fdim(bb),seen=new Set();for(const m of bb.mods)for(const v of m.vx){const k=v.join();if(seen.has(k))bad('overlapping modules '+bb.t,act+' '+m.k);seen.add(k);if(v[0]<0||v[1]<0||v[2]<0||v[0]>=nx||v[1]>=ny||v[2]>=nz)bad('module out of frame',act+' '+m.k)}
     if(bb.fx){const n=stN(bb);if(n>bb.fx.cap+0.001)bad('storage over cap',act+' '+n+'/'+bb.fx.cap);for(const[k,v]of Object.entries(bb.st))if(!(v>0))bad('storage bad '+k,act+' '+v)}}}
   for(let i=0;i<W*H;i++){const g=grid.get(i);if(g&&g.dead)bad('dead building in grid',act+' '+g.t)}
   if(!Number.isFinite(pf)||!Number.isFinite(supply))bad('power NaN',act)};
  const log=[];for(let it=0;it<N;it++){const a=R();let act='';try{
   if(a<.35){const t=pick(tools.concat(BPS.map(b=>'bp'+b.id))),x=R()*HW|0,y=R()*HH|0,d=R()*4|0;P.x=(x+.5)*S;P.z=(y+4)*S;act='place '+t;let bb;if(BELTY[t])for(let q=0;q<12;q++)bb=place(pick(['belt','belt',t]),Math.min(W-.5,x+(R()*4|0)/2),Math.min(H-.5,y+(R()*4|0)/2),R()*4|0,true);else bb=place(t,x,y,d,true);if(bb)act+=' ok'}
   else if(a<.55){const bb=pick(blds.filter(x=>x!==hq)||[]);if(bb){P.x=bb.cx*S;P.z=(bb.cy+3)*S;act='weld '+bb.t;for(let k=0;k<40;k++){if(bb.dead)break;if(bb.ghost)weld(bb,.17);else if(bb.mods)modWeld(bb,.17)}}}
   else if(a<.65){const fr=pick(blds.filter(x=>x.mods&&!x.ghost));if(fr){act='fit';const[nx,ny,nz]=fdim(fr);modK=pick(MODS);modRot=R()*30|0;const o=MOD[modK].or[modRot%MOD[modK].or.length],an=[R()*nx|0,R()*ny|0,R()*nz|0];
     for(const av of o){const vx=o.map(v=>[v[0]-av[0]+an[0],v[1]-av[1]+an[1],v[2]-av[2]+an[2]]);let face=-1;if(MOD[modK].rule==='port'){const fs=portFaces(fr,vx[0]);face=fs.length?pick(fs):-1}if(modK==='fan')face=fanFace(fr,vx);if(!modFit(fr,modK,vx,face)){fr.mods.push({k:modK,vx,face,ghost:1,paid:0,wp:0,p:0});frameCalc(fr);act+=' '+modK;break}}}}
   else if(a<.72){const bb=pick(blds.filter(x=>x!==hq));if(bb){act='grind '+bb.t;if(bb.mods&&bb.mods.length&&R()<.5){modGrind(bb,pick(bb.mods));act+=' module'}else remove(bb)}}
   else if(a<.76){const bb=pick(blds.filter(x=>x!==hq));if(bb){act='rotate '+bb.t;rotBld(bb)}}
   else if(a<.8){const bb=pick(blds.filter(x=>x!==hq));if(bb){act='damage '+bb.t;const src=pick([{x:bb.cx+3,y:bb.cy,t:'crawl'},{x:bb.cx,y:bb.cy-3,t:'brute'},{x:bb.cx,y:bb.cy,t:'fly'},null]);damage(bb,R()*300,src)}}
   else if(a<.83){const w=pick([...wrecks.values()]);if(w){act='salvage';salvage(w.x,w.y)}}
   else if(a<.86){act='belt items';for(const bb of blds)if(bb.t==='belt'&&!bb.it)bb.it=pick(['io','co','fe','cu','coal','ic','am','rod','gear']),bb.p=0}
   else if(a<.875&&typeof bpAddFrom!=='undefined'){const bb=pick(blds.filter(x=>x.mods&&x.mods.length&&!x.dead));if(R()<.25&&BPS.length){act='bp delete';bpDelete(pick(BPS).id)}else if(bb){act='bp save '+bb.t;bpAddFrom(bb)}}
   else if(a<.88){act='set options';const bb=pick(blds.filter(x=>x.mods));if(bb){bb.pr=pick(['rod','gear','arm']);bb.ar=R()*REC.length|0;bb.sw=pick(['always','notfull','spare','wave']);bb.fin=pick(['any','fe','io']);bb.fout=pick(['any','cu','am']);frameCalc(bb)}}
   else if(a<.9){act='spawn';const n=pick(nests);if(n)for(let k=0;k<3;k++)spawn(pick(['crawl','brute','fly']),n)}
   else {act='run';for(let k=0;k<30*(1+R()*5|0);k++)step(1/30)}
   check(act)}catch(e){bad('EXCEPTION '+e.message,act+' @'+(e.stack||'').split('\n')[1])}if(over){log.push('game over at '+it);break}}
  return {issues:[...issues.entries()],blds:blds.length,enemies:enemies.length,fx:fx.length,time:Math.round(time)}},[N,SEED]);
 // render a few frames with everything on the map
 await pg.evaluate(()=>{paused=false});await pg.waitForTimeout(2500);
 console.log(JSON.stringify(r,null,1));console.log(errs.slice(0,6).join('\n')||'no console errors');await b.close();srv.close();});
