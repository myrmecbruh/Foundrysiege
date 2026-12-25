// scripted playtest using player actions (aim + zapper + tools), no inventory cheats
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve('src'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await b.newPage({viewport:{width:1100,height:700}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`);await pg.waitForTimeout(500);await pg.click('#go');await pg.waitForTimeout(300);
 const r=await pg.evaluate(()=>{const L=[],log=s=>L.push(Math.round(time)+"s "+s);try{paused=true;
  const look=(x,y,z)=>{const e=eye();P.yaw=Math.atan2(e[0]-x,e[2]-z);P.pitch=Math.atan2(y-e[1],Math.hypot(x-e[0],z-e[2]));doAim()};
  const run=s=>{for(let i=0;i<s*30;i++){step(1/30);}};
  const ironN=nodes.filter(n=>ore.get(n[1]*W+n[0])&&ore.get(n[1]*W+n[0]).t==='io').sort((a,c)=>Math.hypot(a[0]-hq.cx,a[1]-hq.cy)-Math.hypot(c[0]-hq.cx,c[1]-hq.cy))[0];
  const cuN=nodes.filter(n=>ore.get(n[1]*W+n[0])&&ore.get(n[1]*W+n[0]).t==='co').sort((a,c)=>Math.hypot(a[0]-hq.cx,a[1]-hq.cy)-Math.hypot(c[0]-hq.cx,c[1]-hq.cy))[0];
  log('start inv '+JSON.stringify({fe:inv.fe,cu:inv.cu})+' iron node '+Math.round(Math.hypot(ironN[0]-hq.cx,ironN[1]-hq.cy))+' tiles from HQ, copper '+Math.round(Math.hypot(cuN[0]-hq.cx,cuN[1]-hq.cy)));
  // 1) hand-mine iron: stand 6 m away, zap 60 times
  P.x=(ironN[0]+.5)*S;P.z=(ironN[1]+3.5)*S;P.y=terrH(P.x,P.z);look((ironN[0]+.5)*S,.8,(ironN[1]+.5)*S);
  let io0=inv.io,fe0=inv.fe;for(let i=0;i<60;i++){fire();run(.17)}log('zapped iron 60x: ore +'+(inv.io-io0+inv.fe-fe0)+' (ore '+inv.io+', fe '+inv.fe+')');
  // 2) workbench: parts for a miner preset (kit, motor, 2 gears, plus drill: motor, 2 gears, 2 fe; power: 2 wire 1 fe; out: 2 fe)
  for(const k of['rod','rod','rod','rod','kit','gear','gear','wire','wire','motor','gear','gear','wire','wire','motor','gear','gear','gear','gear','wire'])hqAction('craft',k);
  run(70);log('crafted: '+JSON.stringify({kit:inv.kit,motor:inv.motor,gear:inv.gear,wire:inv.wire,fe:inv.fe,cu:inv.cu,queue:wbQ.length,waiting:JSON.stringify(wbMissing())}));
  P.x=hq.cx*S;P.z=(hq.cy+4)*S;hqAction('take','kit');hqAction('take','motor');hqAction('take','gear');hqAction('take','wire');hqAction('take','fe');log('backpack at HQ: '+JSON.stringify(pack));
  // 3) place the miner preset with the tool, aiming at the node
  setTool('miner');P.x=(ironN[0]+.5)*S;P.z=(ironN[1]+4)*S;look((ironN[0]+.5)*S,0,(ironN[1]+.5)*S);const sp=spec();actDown();actUp();
  const mi=blds.find(b=>b.preset==='miner');log('miner placed: '+!!mi+(sp?' spec '+JSON.stringify(sp):'')+' (toast: '+[...document.querySelectorAll('.toast')].map(t=>t.textContent).slice(-1)+')');
  if(mi){setTool('gun');look(mi.cx*S,1,mi.cy*S);log('aim on miner: hit '+aim.hit+' b '+(aim.b&&aim.b.t)+' t '+(aim.t&&aim.t.toFixed(1))+' cell '+JSON.stringify(aim.cell)+' miner at '+mi.x+','+mi.y);let k=0;while(frameNeedsWork(mi)&&k<400){fire();run(.17);k++}
   log('welded miner in '+(k*.17).toFixed(1)+'s, ghost '+mi.ghost+', mods '+mi.mods.map(m=>m.k+(m.ghost?'(g)':'')).join(',')+' near HQ: '+nearHQ()+' pack '+JSON.stringify(pack));
   const _sa=stAdd;stAdd=function(b,k,n){if(b===mi&&!window._st){window._st=new Error().stack.split('\n').slice(1,4).join(' / ');}return _sa(b,k,n)};for(let s=0;s<4;s++){run(1);log('t+'+s+' npf '+mi.npf+' st '+JSON.stringify(mi.st)+' net '+(mi.net&&mi.net.hq))}run(16);log('stAdd from: '+window._st+' pf '+pf);log('miner after 20 s: st '+JSON.stringify(mi.st)+' power npf '+mi.npf+' work '+mi.work)}
  // 4) belts from the miner's output to the HQ
  if(mi&&mi.fx.outs[0]){const o=mi.fx.outs[0];const v=o.vx[0],tx=mi.x+(v[0]>>1)+DX[o.face],ty=mi.y+(v[1]>>1)+DY[o.face];log('output port faces dir '+o.face+' → belt start '+tx+','+ty)}
  // 4b) belt the miner output to the HQ (BFS over free tiles), paid from backpack / HQ stock
  if(mi&&mi.fx.outs[0]){const[sx,sy]=portLane(mi,mi.fx.outs[0]);const prev=new Map(),Q=[[sx,sy]];prev.set(sy*LW+sx,-1);let end=null;
   while(Q.length){const[x,y]=Q.shift();for(let d=0;d<4;d++){const nx=x+DX[d],ny=y+DY[d];if(nx<0||ny<0||nx>=LW||ny>=LH)continue;const k=ny*LW+nx,g=(ny>>1)*W+(nx>>1);if(prev.has(k))continue;if(grid.get(g)===hq&&hqPort(x,y)>=0){end=[x,y,d];Q.length=0;break}if(grid.get(g)||rock.get(g)||ore.get(g))continue;prev.set(k,y*LW+x);Q.push([nx,ny])}}
   let placed=0,fail='';if(end){let cur=end[1]*LW+end[0],d=end[2];const path=[];while(cur!==-1){path.push([cur%LW,cur/LW|0]);cur=prev.get(cur)}path.reverse();for(let i=0;i<path.length;i++){const[x,y]=path[i],nxt=path[i+1],dd=nxt?[0,1,2,3].find(q=>x+DX[q]===nxt[0]&&y+DY[q]===nxt[1]):end[2];const bb=place('belt',x/2,y/2,dd,true);if(bb)placed++;else fail=canPlace('belt',x/2,y/2,dd)}}
   log('belt to HQ: '+placed+' lanes'+(fail?' (failed: '+fail+')':'')+' HQ stock fe '+inv.fe);
   const io0=inv.io+inv.fe;run(40);log('after 40 s: HQ ore+plates gained '+(inv.io+inv.fe-io0)+', miner st '+JSON.stringify(mi.st)+' npf '+mi.npf)}
  // 4c) a turret by the HQ, hand-loaded with workbench ammo
  for(const k of['rod','rod','rod','rod','kit','gear','gear','wire','wire','motor','gear','gear','arm','arm','arm','arm','am','am','am'])hqAction('craft',k);run(60);
  setTool('turret');P.x=hq.cx*S;P.z=(hq.cy+7)*S;look(hq.cx*S+10,0,(hq.cy+7)*S);actDown();actUp();const tu=blds.find(b=>b.preset==='turret');
  if(tu){setTool('gun');look(tu.cx*S,1,tu.cy*S);let k=0;while(frameNeedsWork(tu)&&k<600){fire();run(.17);k++}log('turret: ghost '+tu.ghost+' mods '+tu.mods.map(m=>m.k+(m.ghost?'(g)':'')).join(',')+' ammo '+(tu.st.am||0)+' npf '+tu.npf+' ('+(k*.17).toFixed(0)+' s of zapping); HQ wb queue '+wbQ.length+' missing '+JSON.stringify(wbMissing()))}else log('turret not placed: '+[...document.querySelectorAll('.toast')].map(t=>t.textContent).slice(-1));
  // 5) wave 1
  log('before wave: HQ ammo '+inv.am+' pack '+JSON.stringify(pack));waveT=1;for(let s=0;s<14;s++){run(5);log('  +'+(s*5+5)+'s HQ '+Math.round(hq.hp)+' am '+inv.am+' enemies '+enemies.map(e=>e.t[0]+Math.round(e.hp)+'@'+Math.round(Math.hypot(e.x-hq.cx,e.y-hq.cy))).join(' '))}log('wave '+waveN+': enemies '+enemies.length+' alive; miner hp '+(mi&&Math.round(mi.hp))+' mods '+(mi&&mi.mods.map(m=>m.k+(m.ko?'(KO)':'')).join(',')));
  run(60);log('after 60 s: enemies '+enemies.length+', HQ '+Math.round(hq.hp)+', miner '+(mi&&(mi.dead?'destroyed':Math.round(mi.hp)))+', wrecks '+wrecks.size);
  const bad=Object.entries(inv).filter(([k,v])=>!Number.isFinite(v)||v<0);log('inventory sanity: '+(bad.length?JSON.stringify(bad):'ok')+' · pack '+JSON.stringify(pack));
  }catch(e){L.push('SCRIPT ERROR '+e.message)}return L});
 console.log(r.join('\n'));console.log(errs.slice(0,5).join('\n')||'no errors');await b.close();srv.close();});
