// playtest v1.17: player actions (aim, tools, zapper) building a small factory with the new presets/shapes
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=require('path').resolve(process.argv[2]||'src');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1100,height:640}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join('|')));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`);await pg.waitForTimeout(500);await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.click('#go');await pg.waitForTimeout(500);
 const r=await pg.evaluate(()=>{const L=[],log=s=>L.push(Math.round(time)+'s '+s);try{paused=true;
  for(const k of PARTS.concat(['am']))inv[k]=(inv[k]||0)+200;tier=1;
  const look=(x,y,z)=>{const e=eye();P.yaw=Math.atan2(e[0]-x,e[2]-z);P.pitch=Math.atan2(y-e[1],Math.hypot(x-e[0],z-e[2]));doAim()};
  const run=s=>{for(let i=0;i<s*30;i++)step(1/30)};
  const stand=(x,z)=>{P.x=x;P.z=z;P.y=terrH(x,z)};
  const weldAll=(f,lim=600)=>{setTool('gun');for(const k of ['kit','motor','gear','wire','fe','cu','arm','rod','am','ic'])pack[k]=Math.max(pack[k]||0,50);let k=0;while(f&&!f.dead&&frameNeedsWork(f)&&k<lim){look(f.cx*S,1,f.cy*S);fire();run(.17);k++}return k};
  const toasts=()=>[...document.querySelectorAll('.toast')].map(t=>t.textContent).slice(-1)[0];
  const node=nodes.filter(n=>ore.get(n[1]*W+n[0])&&ore.get(n[1]*W+n[0]).t==='io').sort((a,c)=>Math.hypot(a[0]-hq.cx,a[1]-hq.cy)-Math.hypot(c[0]-hq.cx,c[1]-hq.cy))[0];
  log('iron node '+node+' dist '+Math.round(Math.hypot(node[0]-hq.cx,node[1]-hq.cy)));
  // 1 miner by aiming at the node
  setTool('miner');stand((node[0]+.5)*S,(node[1]+4)*S);look((node[0]+.5)*S,0,(node[1]+.5)*S);let sp=spec();actDown();actUp();
  const mi=blds.find(b=>b.preset==='miner');log('miner placed '+!!mi+' spec '+JSON.stringify(sp)+(mi?'':' toast '+toasts()));
  if(mi)log('miner welded after '+weldAll(mi)+' zaps, mods '+mi.mods.map(m=>m.k+(m.ghost?'(g)':'')).join(','));
  // 2 smelter tower 4 tiles from the miner, toward HQ
  const dx=Math.sign(hq.cx-node[0]),dy=Math.sign(hq.cy-node[1]);let sm=null;
  setTool('smelter');for(let k=4;k<12&&!sm;k++){const tx=node[0]+dx*k,ty=node[1]+dy*2;stand((tx+.5)*S+4,(ty+.5)*S+4);look((tx+.5)*S,0,(ty+.5)*S);const s2=spec();if(s2&&!canPlace('smelter',s2.x,s2.y,s2.d)){actDown();actUp();sm=blds.find(b=>b.preset==='smelter')}}
  log('smelter placed '+!!sm+(sm?' at '+sm.x+','+sm.y+' d'+sm.d:' '+toasts()));
  if(sm)log('smelter welded after '+weldAll(sm)+' zaps, mods '+sm.mods.map(m=>m.k+(m.ghost?'(g)':'')).join(','));
  // 3 belts: miner out -> smelter in, smelter out -> HQ (BFS over free tiles, then placed)
  const path=(sx,sy,goal)=>{const prev=new Map(),Q=[[sx,sy]];prev.set(sy*W+sx,-1);let end=null;while(Q.length){const[x,y]=Q.shift();for(let d=0;d<4;d++){const nx=x+DX[d],ny=y+DY[d];if(nx<0||ny<0||nx>=W||ny>=H)continue;const k=ny*W+nx;if(prev.has(k))continue;if(goal(nx,ny)){end=[x,y,d];Q.length=0;break}if(grid.get(k)||rock.get(k)||ore.get(k))continue;prev.set(k,y*W+x);Q.push([nx,ny])}}
   if(!end)return 0;let cur=end[1]*W+end[0];const p=[];while(cur!==-1){p.push([tX(cur),tY(cur)]);cur=prev.get(cur)}p.reverse();let n=0;for(let i=0;i<p.length;i++){const[x,y]=p[i],nx=p[i+1],dd=nx?[0,1,2,3].find(q=>x+DX[q]===nx[0]&&y+DY[q]===nx[1]):end[2];if(place('belt',x,y,dd,true))n++}return n};
  const portTile=(f,k)=>{const m=f.mods.find(m=>m.k===k);const v=m.vx[0];return[f.x+(v[0]>>1)+DX[m.face],f.y+(v[1]>>1)+DY[m.face],m]};
  if(mi&&sm){const[ox,oy]=portTile(mi,'out'),[ix,iy,im]=portTile(sm,'in');const n1=path(ox,oy,(x,y)=>x===ix&&y===iy)+ (place('belt',ix,iy,(im.face+2)%4,true)?1:0);
   const[sx,sy]=portTile(sm,'out');const n2=path(sx,sy,(x,y)=>grid.get(y*W+x)===hq);log('belts: miner->smelter '+n1+' tiles, smelter->HQ '+n2+' tiles');}
  const fe0=inv.fe,io0=inv.io||0;run(120);
  if(sm){const fur=sm.mods.find(m=>m.k==='furnace');log('after 120 s: smelter npf '+sm.npf+' st '+JSON.stringify(sm.st)+' furnace on '+fur.on+' fan mult '+fur.mult+' | HQ fe +'+(inv.fe-fe0)+' io +'+((inv.io||0)-io0)+' miner st '+JSON.stringify(mi.st))}
  // 4 hand-fit a frame: 1x2x1, press + L drawer by aiming with the Module tool, R and M
  let fr=null;setTool('fr2');for(let k=0;k<40&&!fr;k++){const tx=hq.cx+6+k%5*3,ty=hq.cy-6-(k/5|0)*3;stand((tx+.5)*S+5,(ty+.5)*S+5);look((tx+.5)*S,0,(ty+.5)*S);const s2=spec();if(s2&&!canPlace('fr2',s2.x,s2.y,s2.d)){actDown();actUp();fr=blds.find(b=>b.t==='fr2')}}
  log('frame placed '+!!fr);if(fr){weldAll(fr);log('frame welded '+!fr.ghost);
   const tryFit=(k,turns,tips,tx)=>{setTool('module');modK=k;modRot=0;setTool('module');for(let i=0;i<turns;i++)rotate();for(let i=0;i<tips;i++)flip();
    // aim from above-side into the frame at its lowest open slot
    const[nx,ny,nz]=fdim(fr);let ok=false,last='';for(let z=0;z<nz&&!ok;z++)for(let y=0;y<ny&&!ok;y++)for(let x=0;x<nx&&!ok;x++){const w=slotW(fr,[x,y,z]);stand(w[0]+2.6,w[2]+2.2);look(w[0],w[1],w[2]);const c=modCandidate();if(c&&c.vx&&!c.err){const n=fr.mods.length;actDown();actUp();ok=fr.mods.length>n}else if(c&&c.err)last=c.err}
    return ok?'fitted '+JSON.stringify(fr.mods[fr.mods.length-1].vx):'NOT fitted ('+last+')'};
   log('press: '+tryFit('press',0,0));log('drawer (R then M): '+tryFit('drawer',1,1));log('power: '+tryFit('power',0,0));log('in: '+tryFit('in',0,0));log('out: '+tryFit('out',1,0));
   log('module weld '+weldAll(fr)+' zaps; mods '+fr.mods.map(m=>m.k+(m.ghost?'(g)':'')).join(','))}
  // 5 turret + wave
  setTool('turret');let tu=null;for(let k=0;k<40&&!tu;k++){const tx=hq.cx-4-k%4*3,ty=hq.cy+6+(k/4|0)*3;stand((tx+.5)*S+4,(ty+.5)*S+4);look((tx+.5)*S,0,(ty+.5)*S);const s2=spec();if(s2&&!canPlace('turret',s2.x,s2.y,s2.d)){actDown();actUp();tu=blds.find(b=>b.preset==='turret')}}
  if(tu){weldAll(tu,900);log('turret '+tu.mods.map(m=>m.k+(m.ghost?'(g)':'')).join(',')+' ammo '+(tu.st.am||0))}
  waveT=1;const k0=kills;run(90);log('wave '+waveN+': kills '+(kills-k0)+' HQ '+Math.round(hq.hp)+' enemies left '+enemies.length+' wrecks '+wrecks.size);
  window._sm=sm;window._mi=mi;window._fr=fr;window._tu=tu;
 }catch(e){L.push('EXC '+e.stack)}return L.join('\n')});
 console.log(r);
 // look at the base like a player: day and night
 await pg.addStyleTag({content:'#info,#toasts{display:none!important}'});
 for(const [n,h] of [['pt-day',10],['pt-night',22]]){await pg.evaluate(h=>{grsSetHour(h);GRS.freeze=1;paused=false;const f=_sm;if(!f)return;P.x=f.cx*S+9;P.z=f.cy*S+7;P.y=terrH(P.x,P.z);const e=eye();P.yaw=Math.atan2(e[0]-f.cx*S,e[2]-f.cy*S);P.pitch=-.18;setTool('gun')},h);await pg.waitForTimeout(3000);await pg.screenshot({path:`/tmp/claude-0/s/237687466956/scratchpad/${n}.png`})}
 await pg.evaluate(()=>{const f=_fr;if(!f)return;P.x=f.cx*S+4;P.z=f.cy*S+4;P.y=terrH(P.x,P.z);const e=eye();P.yaw=Math.atan2(e[0]-f.cx*S,e[2]-f.cy*S);P.pitch=-.25;grsSetHour(10)});await pg.waitForTimeout(2500);await pg.screenshot({path:'/tmp/claude-0/s/237687466956/scratchpad/pt-frame.png'});
 console.log(errs.slice(0,5).join('\n')||'no errors');await b.close();srv.close()});
