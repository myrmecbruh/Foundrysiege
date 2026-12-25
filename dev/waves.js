// long run: a scripted base (miners, smelter, turrets loaded) runs many waves headless; logs per-wave state, step time and growth
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'src'),WAVES=+(process.argv[3]||8);
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await b.newPage({viewport:{width:320,height:200}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`);await pg.waitForTimeout(500);await pg.click('#go');await pg.waitForTimeout(300);
 await pg.evaluate(()=>{paused=true;tier=3;for(const k of PARTS.concat(['am']))inv[k]=2000,pack[k]=50;
  // ring of 8 turrets + tesla around HQ, welded and loaded
  let n=0;for(let a=0;a<400&&n<12;a++){const r=6+(a/40|0),x=hq.cx+Math.round(Math.cos(a*.7)*r),y=hq.cy+Math.round(Math.sin(a*.7)*r);P.x=-50*S;P.z=-50*S;const t=place(n%4==3?'tesla':'turret',x,y,0,true);if(t){n++;P.x=t.cx*S;P.z=(t.cy+2)*S;for(let k=0;k<200&&(t.ghost||frameNeedsWork(t));k++){if(t.ghost)weld(t,.2);else modWeld(t,.2)}}}window._n=n+' '+JSON.stringify(inv)+' last:'+canPlace('turret',hq.cx+9,hq.cy+9,0)+' '+JSON.stringify(blds.filter(b=>b.ghost).map(b=>[b.need,b.got]))});
 await pg.evaluate(()=>{window._hd={};const _d=damage;damage=function(b,n,src){if(b===hq){const k=(src&&src.t)||'?';_hd[k]=(_hd[k]||0)+n}return _d.apply(this,arguments)}});const t0=Date.now();
 for(let w=0;w<WAVES;w++){
  const r=await pg.evaluate(()=>{for(const k of PARTS.concat(['am']))inv[k]=2000;tier=3;const s=performance.now();waveT=1;let k=0;while(!over&&k<30*150){step(1/30);k++;
     if(k%300===0)for(const t of blds)if((pack.am=50,pack.rod=50,pack.gear=50,pack.wire=50,1))if(t.mods&&!t.dead){P.x=t.cx*S;P.z=(t.cy+2)*S;if(t.ghost)weld(t,.5);else if(frameNeedsWork(t))modWeld(t,.5)}}
   return {wave:waveN,over,secs:Math.round(k/30),msPerStep:+((performance.now()-s)/Math.max(1,k)).toFixed(2),hq:Math.round(hq.hp),kills,defs:blds.filter(b=>b.mods&&!b.dead&&!b.ghost).length,ko:blds.reduce((a,b)=>a+(b.mods?b.mods.filter(m=>m.ko).length:0),0),blds:blds.length,live:blds.filter(b=>!b.dead).length,en:enemies.length,fx:fx.length,wrecks:wrecks.size,shots:(typeof shots!=='undefined'?shots.length:-1),bul:(typeof bullets!=='undefined'?bullets.length:-1),hqdmg:JSON.stringify(_hd),ammo:blds.filter(b=>b.st).map(b=>b.st.am||0).join('/'),types:JSON.stringify(enemies.reduce((a,e)=>(a[e.t]=(a[e.t]||0)+1,a),{})),nan:blds.some(b=>!Number.isFinite(b.hp))||enemies.some(e=>!Number.isFinite(e.x+e.y+e.hp))}});
  console.log(JSON.stringify(r));if(r.over)break;if(w===0)console.log(await pg.evaluate(()=>_n+' '+blds.map(b=>b.t+(b.ghost?'G':'')).join(',')))}
 await pg.evaluate(()=>{paused=false});await pg.waitForTimeout(1500);
 console.log('wall',Math.round((Date.now()-t0)/1000)+'s');console.log(errs.slice(0,6).join('\n')||'no console errors');await b.close();srv.close()});
