// data consistency: presets fit & work, costs use known items, icons exist, recipes valid
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'src');
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':u.endsWith('.js')?'text/javascript':'text/html'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:320,height:200}});pg.on('pageerror',e=>console.log('PAGE',e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`);await pg.waitForTimeout(500);await pg.click('#go');await pg.waitForTimeout(300);
 const r=await pg.evaluate(()=>{paused=true;const out=[];const known=new Set(['fe','cu','ic','am','io','co','coal','pow'].concat(PARTS,Object.keys(IT)));
  const chk=(where,c)=>{for(const k in c||{}){if(!known.has(k))out.push(where+': unknown item '+k);if(!(c[k]>0))out.push(where+': bad amount '+k+'='+c[k])}};
  for(const k in MOD){const m=MOD[k];chk('MOD '+k,m.cost);if(!m.or||!m.or.length)out.push('MOD '+k+' no orientations');if(!m.n||!m.d)out.push('MOD '+k+' missing name/desc')}
  for(const k in DEF)chk('DEF '+k,DEF[k].cost);for(const k in WB)chk('WB '+k,WB[k].in);
  for(const r of REC){chk('REC '+r.n,r.in);if(!known.has(r.out))out.push('REC out '+r.out)}
  // canvas icon for every item
  for(const k of known){try{const c=document.createElement('canvas');c.width=c.height=32;drawIcon(c.getContext('2d'),k,32)}catch(e){out.push('icon '+k+': '+e.message)}}
  // every preset: place far from player, weld fully, check modules all valid & fx sane
  P.x=-50*S;P.z=-50*S;tier=3;for(const k of PARTS.concat(['am','fe','cu','ic']))inv[k]=5000,pack[k]=120;
  for(const pk0 in PRESET)for(let rot=0;rot<4;rot++){const pk=pk0;let b=null;for(let a=0;a<600&&!b;a++){const rr=8+(a/30|0),x=hq.cx+Math.round(Math.cos(a*.9)*rr),y=hq.cy+Math.round(Math.sin(a*.9)*rr);if(pk==='miner'){continue}P.x=-50*S;b=place(pk,x,y,rot,true)}
   if(pk==='miner'){for(let i=0;i<W*H&&!b;i++)if(ore[i]&&!grid[i]){P.x=-50*S;b=place('miner',i%W,i/W|0,rot,true)}}
   if(!b){out.push('preset '+pk+' could not be placed');continue}
   for(const k of PARTS.concat(['am','fe','cu','ic']))pack[k]=120;P.x=b.cx*S;P.z=(b.cy+3)*S;for(let k=0;k<400&&(b.ghost||frameNeedsWork(b));k++){if(b.ghost)weld(b,.25);else modWeld(b,.25)}
   if(b.ghost||b.mods.some(m=>m.ghost))out.push('preset '+pk+' rot '+rot+' not fully welded '+b.mods.filter(m=>m.ghost).map(m=>m.k));
   for(const m of b.mods){const o=b.mods.filter(x=>x!==m);const save=b.mods;b.mods=o;const bad=modFit(b,m.k,m.vx,m.face);b.mods=save;if(bad)out.push('preset '+pk+' rot '+rot+' module '+m.k+' illegal: '+bad)}
   frameCalc(b);const f=b.fx;for(const k in f)if(typeof f[k]==='number'&&!Number.isFinite(f[k]))out.push('preset '+pk+' fx.'+k+' NaN');
   if(rot===3)out.push('ok '+pk+' '+b.t+' mods '+b.mods.map(m=>m.k).join(',')+' cap '+f.cap+' pow '+f.power)}
  return out});
 console.log(r.join('\n'));await b.close();srv.close()});
