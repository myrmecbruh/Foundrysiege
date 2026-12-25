// the starting plateau (v1.88): cliffs and ramps for many seeds, raids only come up the ramps and stay small, walking, falling, aiming and building at both heights, old saves.
// usage: node dev/plateau-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1100,height:650}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+x+']':''))};
 await pg.addInitScript(()=>{window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:90000});await pg.evaluate(()=>localStorage.setItem('fs-snd','{"mute":true}'));await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;const o={};
  // ---- many seeds: the starting area is whole, every ramp is walkable, every fabricator can reach the HQ
  const keep=mapSeed,bad=[],R0=rock;rock=new TileMap();for(let y=0;y<HH;y++)for(let x=0;x<HW;x++)if(R0.get(y*W+x))rock.set(y*W+x,1); // this game's loaded stones out there belong to another seed
  let tm=0,tf=0;for(let n=0;n<60;n++){mapSeed=(n*7919317+13)|0;const a=performance.now();plMake(true);tm=Math.max(tm,performance.now()-a);for(let y=0;y<HH;y++)for(let x=0;x<W&&x<HW;x++)if(plK(x,y)){bad.push(n+' home '+x+','+y);y=1e9;break}
   const c=performance.now();buildFlow();tf=Math.max(tf,performance.now()-c);for(let i=0;i<PL.ramps.length*3;i++){const[x,y]=plNest(i);if(distAt(x,y)>1e8||gY((x+.5)*S,(y+.5)*S)!==-PL.H||plK(x-2,y-2)===1||plK(x+2,y+2)===1)bad.push(n+' fabricator '+i)}
   for(const q of PL.ramps)for(let u=PL.E-3;u<PL.E+PL.L+3;u+=.5){const[x,y]=plXY(q,u,0);if(plK(Math.floor(x),Math.floor(y))===1){bad.push(n+' ramp at '+u);break}}}
  o.tm=tm;o.tf=tf;mapSeed=keep;rock=R0;
  // ---- whole new games, stones and all
  for(let n=0;n<12;n++){newGame();for(const q of PL.ramps){[P.x,P.z]=plXY(q,PL.E+PL.L,0).map(v=>v*S);for(let i=0;i<40;i++)chTick()}buildFlow();for(let i=0;i<PL.ramps.length*3;i++)if(distAt(...plNest(i))>1e8)bad.push('new game '+n+' (seed '+mapSeed+') fabricator '+i)}
  o.bad=bad.slice(0,5);begin();paused=true;
  // ---- a raid from each fabricator: on foot only over ramps, everybody arrives
  begin();paused=true;P.x=hq.cx*S;P.z=hq.cy*S;inv.am=0;o.nests=nests.length;o.low=nests.every(n=>gY(n.cx*S,n.cy*S)===-PL.H);const seen=new Set();let cliff=0,arr=0;waveT=9999;buildFlow();
  for(const n of nests)for(const t of['crawl','brute','fly'])spawn(t,n);const E=enemies.slice();for(let i=0;i<30*140;i++){P.dead=1;hq.hp=hq.mhp;step(1/30);for(const e of E)if(e.t!=='fly'){const k=plK(Math.floor(e.x),Math.floor(e.y));if(k===1)cliff++;if(k===2)seen.add(e)}}
  arr=E.filter(e=>Math.hypot(e.x-hq.cx,e.y-hq.cy)<8).length;o.raid=[arr,E.length,seen.size,cliff];enemies=[];P.dead=0;hq.hp=hq.mhp;
  // ---- raid sizes stay small
  o.size=[];pollution=1e6;for(const w of[0,1,5,20,60]){waveN=w;spawnQ=[];plan=null;startWave();o.size.push(spawnQ.reduce((a,q)=>a+EN[q.t].cost,0))}spawnQ=[];o.gap=waveT;{const q=PL.ramps[0],[x,y]=plXY(q,PL.E+PL.L+10,-6),n0=blds.length;for(let i=0;i<5;i++){const f=mk('fr1',Math.floor(x),Math.floor(y),0);f.mods=[{k:'drill',vx:[],face:-1,p:0}];blds.push(f)}waveN=20;plan=null;startWave();o.more=spawnQ.reduce((a,q)=>a+EN[q.t].cost,0);blds.length=n0;spawnQ=[]}pollution=0;waveN=0;waveT=9999;o.fab=nests.length;
  // ---- walking: up the ramp yes, up the cliff no, over the edge you fall and keep your true height on the way
  const q=PL.ramps[0],go=(x,y,X,Y,n)=>{P.x=x*S;P.z=y*S;P.y=0;P.vy=0;P.ground=true;P.yaw=Math.atan2(-(X-x),-(Y-y));keys.w=1;const h=[];for(let i=0;i<n;i++){movePlayer(1/60);h.push(P.y+gY(P.x,P.z))}keys.w=0;return h};
  const far=PL.E+PL.L+3;let h=go(...plXY(q,far,0),...plXY(q,2,0),60*12);o.up=[h[0],h[h.length-1],Math.max(...h.slice(1).map((v,i)=>Math.abs(v-h[i])))];
  rock.m.clear();rockB.clear();h=go(...plXY(q,PL.E+12,20),...plXY(q,0,20),60*12);o.cliff=Math.max(...h);h=go(...plXY(q,2,20),...plXY(q,PL.E+12,20),60*9);o.fall=[h[0],h[h.length-1],Math.max(...h.slice(1).map((v,i)=>Math.abs(v-h[i])))];o.hp=P.hp;
  // ---- aiming: from the edge down onto the plain, and at the plain while standing on it
  const look=(x,y,X,Y,H)=>{P.x=x*S;P.z=y*S;P.y=0;const e=eye(),dx=X*S-e[0],dz=Y*S-e[2],dy=H-e[1];P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));doAim();return aim.hit?Math.hypot(aim.p[0]-X*S,aim.p[2]-Y*S):99};tool='wall';let[ex,ey]=plXY(q,0,20),edge=0;for(let u=0;u<20;u+=.25){const[x,y]=plXY(q,u,20);if(gY(x*S,y*S)>-.3){ex=x;ey=y;edge=u}}
  o.aimDown=look(ex,ey,...plXY(q,edge+10,20),-PL.H);o.aimLow=look(...plXY(q,far+3,8),...plXY(q,far+6,8),-PL.H);const g=groundCell();o.cell=g&&Math.hypot(g[0]+.5-plXY(q,far+6,8)[0],g[1]+.5-plXY(q,far+6,8)[1]);
  // ---- building
  tier=3;for(const k in WB)inv[k]=pack[k]=999;const at=u=>plXY(q,u,0).map(Math.floor),cl=(()=>{for(let u=5;u<25;u+=.5){const p=plXY(q,u,20).map(Math.floor);if(plK(...p)===1)return p}})();P.x=P.z=0;
  o.place=[canPlace('wall',...cl,0),canPlace('belt',...cl,0),canPlace('turret',...at(PL.E+8),0),canPlace('belt',...at(PL.E+8),0),canPlace('wall',...at(PL.E+8),0),canPlace('turret',...at(far+2),0)];
  // ---- guns: from the rim they see what stands below, from further back they don't
  const foe=(u,v)=>{const p=plXY(q,u,v);return{t:'crawl',x:p[0],y:p[1]}},gun=(u,v)=>{const p=plXY(q,u,v);return{cx:p[0],cy:p[1]}};o.see=[sees(gun(edge-.5,20),4,foe(edge+11,20)),sees(gun(edge-9,20),4,foe(edge+5,20)),sees(gun(far+6,8),4,foe(far+12,8))];
  // ---- a belt all the way up the ramp carries ore
  let bl=[];const[bx,by]=plXY(q,far,1),dn=q.s===0?0:q.s===1?2:q.s===2?1:3;for(let k=0;k<(PL.L+8)*2;k++){const b=place('belt',Math.floor(bx)+DX[dn]*k/2,Math.floor(by)+DY[dn]*k/2,dn,true);if(!b)break;bl.push(b)}bl[0].it='io';for(let i=0;i<30*40;i++)step(1/30);o.belt=[bl.length,gY(bl[0].cx*S,bl[0].cy*S),gY(bl[bl.length-1].cx*S,bl[bl.length-1].cy*S),!!bl[bl.length-1].it];
  // ---- saves
  const s=svMake(),str=x=>JSON.stringify([x.world,x.players]);localStorage.setItem('fs-save1',JSON.stringify(s));begin(svRead());paused=true;o.save=str(svMake())===str(s)&&PL.on;
  const old=JSON.parse(JSON.stringify(s));delete old.world.terrain.gen;delete old.world.terrain.flat;old.world.blds=[0];old.world.wrecks=[];old.world.nests=[[2,20],[141,60],[70,2],[30,93],[90,2]].map(([x,y])=>({nest:1,x,y,cx:x+.5,cy:y+.5,hp:900,mhp:1200}));
  localStorage.setItem('fs-save1',JSON.stringify(old));begin(svRead());paused=true;o.old=[PL.on,nests.length,nests.every(n=>gY(n.cx*S,n.cy*S)===-PL.H),nests[0].hp];
  old.world.blds=[0,{t:'wall',x:cl[0],y:cl[1],d:0}];localStorage.setItem('fs-save1',JSON.stringify(old));begin(svRead());paused=true;const s2=svMake();localStorage.setItem('fs-save1',JSON.stringify(s2));o.flat=[PL.on,nests[0].x,blds.length];begin(svRead());paused=true;o.flat.push(PL.on,blds.length,gY(-500,-500));for(let i=0;i<60;i++)step(1/30);render(time,.03);
  localStorage.removeItem('fs-save1');begin();paused=true;return o});
 const f=x=>JSON.stringify(x);
 ck('60 seeds: starting area whole, ramps open, fabricators reach the HQ',!r.bad.length,r.bad.join('; '));ck('made quickly',r.tm<400&&r.tf<250,`map ${r.tm.toFixed(0)} ms, way-finding ${r.tf.toFixed(0)} ms`);
 ck('fabricators stand below, one a ramp',r.nests===3&&r.low);ck('raids come up the ramps, never the cliffs',r.raid[0]===r.raid[1]&&r.raid[2]===r.nests*2&&!r.raid[3],f(r.raid));
 ck('raids stay small',r.size.every(v=>v>3.6&&v<=9)&&r.gap>=240&&r.fab<=3,r.size.join()+' points, '+r.gap+' s apart');
 ck('five machines below make them bigger',r.more>=11&&r.more<=14,r.more);
 ck('you can walk up a ramp',Math.abs(r.up[0]+12)<.01&&Math.abs(r.up[1])<.01&&r.up[2]<.1,f(r.up));ck('not up a cliff',r.cliff<-8,r.cliff);ck('over the edge you fall, unhurt',Math.abs(r.fall[0])<.01&&r.fall[1]<-11&&r.fall[2]<.6&&r.hp===100,f(r.fall));
 ck('aiming down and below',r.aimDown<.6&&r.aimLow<.3&&r.cell<1,f([r.aimDown,r.aimLow,r.cell]));ck('building rules',/steep/.test(r.place[0])&&/steep/.test(r.place[1])&&/ramp/.test(r.place[2])&&!r.place[3]&&!r.place[4]&&!r.place[5],f(r.place));
 ck('guns see over the rim only from the rim',r.see.join()==='true,false,true',r.see.join());ck('a belt up the ramp carries ore',r.belt[1]===-12&&r.belt[2]===0&&r.belt[3],f(r.belt));
 ck('saved and back',r.save);ck('an older save gets the plateau',r.old[0]&&r.old[1]===5&&r.old[2]&&r.old[3]===900,f(r.old));ck('unless something stands where the cliffs go',!r.flat[0]&&r.flat[1]===2&&!r.flat[3]&&r.flat[4]===2&&r.flat[5]===0,f(r.flat));
 if(shot)for(const[k,u,v,back,p]of[['top',8,0,0,-.2],['foot',42,6,1,.05],['cliff',30,24,1,.15]]){await pg.evaluate(([u,v,b,p])=>{const q=PL.ramps[0],[x,y]=plXY(q,u,v);P.x=x*S;P.z=y*S;P.y=0;P.yaw=[PI/2,-PI/2,0,PI][q.s]+(b?PI:0);P.pitch=p;tod0=.25;chTick();for(let i=0;i<80;i++){groundTick();floraTick()}render(time,.03);render(time,.03);minimap()},[u,v,back,p]);await pg.screenshot({path:shot+'_'+k+'.png'})}
 ck('no errors',!errs.length,errs.slice(0,3).join('\n'));await b.close();srv.close();console.log(fail?'FAIL':'PASS');process.exit(fail?1:0)});
