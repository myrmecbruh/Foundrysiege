// floors, walls, ramps, roofs; machines and belts on upper floors; saves, attacks. usage: node dev/structures-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),pic=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:pic?{width:1100,height:700}:{width:300,height:200}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack||e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.addInitScript(()=>localStorage.setItem('fs-tut','skip'));await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>TXR.pend===0&&!document.getElementById('load'),{timeout:100000});await pg.evaluate(()=>{window.requestAnimationFrame=()=>0;document.getElementById('go').click()});
 const r=await pg.evaluate(()=>{window.requestAnimationFrame=()=>0;Error.stackTraceLimit=60;const L=window.TL=[],ok=(n,v)=>L.push((v?'ok   ':'FAIL ')+n);{let t=0;while(t<3000&&skyState(t).day<.95)t+=5;window.SKY0=skyState(t)}tier=3;for(const k in IT)inv[k]=9999;waveT=raidT=1e9;time+=.5;
  const run=s=>{for(let i=0;i<s*60;i++)step(1/60)};
  // open ground, 17 x 17 tiles
  let s=null;for(let r=10;r<44&&!s;r++)for(let x=-r;x<r&&!s;x++)for(const sg of[1,-1]){const X=hq.x+x|0,Y=hq.y+r*sg|0;let k=Y>9&&Y<HH-10&&X>9&&X<HW-10;for(let i=-8;i<=8&&k;i++)for(let j=-8;j<=8;j++){const c=(Y+j)*W+X+i;if(grid.get(c)||rock.get(c)||ore.get(c))k=false}if(k){s=[X,Y];break}}
  if(!s)return ['FAIL no open ground'];
  const fr=(t,x,y,mods)=>{const f=place(t,x,y,0,true);f.ghost=false;f.wp=f.paid=1;for(const[k,vx,face]of mods)f.mods.push({k,vx,face,ghost:0,paid:1,wp:1,p:0});frameCalc(f);return f};
  const bay=[[0,0,2],[1,0,2],[0,1,2],[1,1,2]];
  s[0]&=~1;s[1]&=~1;const bx=s[0],by=s[1],pl=(t,x,y,d,l)=>{STR.pl=l;try{return place(t,x,y,d||0,true)}finally{STR.pl=null}},can=(t,x,y,l,d)=>{STR.pl=l;try{return canPlace(t,x,y,d||0)}finally{STR.pl=null}};
  const at=(x,y,z,yaw,pitch)=>{P.x=x;P.y=y;P.z=z;P.vy=0;P.yaw=yaw;P.pitch=pitch;P.ground=true},look=(tx,ty,tz)=>{const o=eye(),dx=tx-o[0],dy=ty+gY(P.x,P.z)-o[1],dz=tz-o[2];P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));doAim()};
  const tap=()=>{const n=STR.L.length+blds.length;actDown();actUp();return STR.L.length+blds.length-n};
  P.x=(bx-7)*S;P.z=(by-7)*S;
  // -------- pieces --------
  const fe0=inv.fe+(pack.fe||0);const F=[];for(const x of[0,2])for(const y of[0,2])F.push(pl('stfloor',bx+x,by+y,0,1));
  ok('four floors one storey up',F.every(Boolean)&&STR.F.size===16);ok('they cost iron plates',fe0-inv.fe-(pack.fe||0)===16);ok('no two on one spot ('+can('stfloor',bx,by,1)+')',!!can('stfloor',bx,by,1));
  ok('a frame of one layer fits below ('+can('fr1',bx,by,0)+')',can('fr1',bx,by,0)===null);const A=fr('fr5',bx,by,[['store',bay],['out',[[1,0,3]],1]]);ok('and one of two layers',!!A&&!A.sto&&!A.up);
  ok('nothing floats beside a floor ('+can('fr1',bx-3,by,1)+')',can('fr1',bx-3,by,1)==='No floor here');
  STR.pl=1;const B=fr('fr5',bx,by,[['store',bay],['in',[[1,0,3]],1]]);STR.pl=null;ok('a machine above the machine',B&&B.sto===1&&B.up===5&&grid.get(by*W+bx)===A&&stMach(bx,by,6)===B);
  ok('the spot upstairs is taken ('+can('fr1',bx,by,1)+')',can('fr1',bx,by,1)==='Occupied');
  // -------- walking --------
  const R=pl('stramp',bx-5,by+2,0,0);ok('a ramp up to the floor',!!R);keys.w=1;at((bx-6)*S,0,(by+3)*S,-Math.PI/2,0);let mx=0;for(let i=0;i<60*4&&P.x<(bx+3)*S;i++){movePlayer(1/60);mx=Math.max(mx,P.y)}ok('you walk up it to 5 m ('+P.y.toFixed(2)+')',Math.abs(P.y-5)<.05);
  P.yaw=Math.PI/2;let air=0;for(let i=0;i<60*4&&P.x>(bx-6.5)*S;i++){movePlayer(1/60);if(!P.ground)air++}ok('and down again, feet on it ('+P.y.toFixed(2)+', '+air+' in the air)',P.y<.1&&air<20);keys.w=0;
  at((bx+3)*S,0,(by+3)*S,0,0);P.vy=12;P.ground=false;let hy=0;for(let i=0;i<60;i++){movePlayer(1/60);hy=Math.max(hy,P.y)}ok('you can not jump through a floor (to '+hy.toFixed(2)+')',hy<2.8);
  const w1=pl('stwall',bx+4,by,1,0);keys.w=1;at((bx+3)*S,0,(by+1)*S,-Math.PI/2,0);for(let i=0;i<60;i++)movePlayer(1/60);ok('a wall stops you ('+(P.x/S-bx).toFixed(2)+')',!!w1&&P.x<(bx+4)*S);
  keys.w=0;at((bx+3)*S,5,(by+1)*S,0,0);for(let i=0;i<30;i++)movePlayer(1/60);ok('you stand on the floor above it',Math.abs(P.y-5)<.05);
  // -------- by hand --------
  at((bx+3)*S,5,(by+3)*S,0,0);setTool('stfloor');look((bx+5)*S,5,(by+3)*S);let sp=spec();ok('from a floor the next floor lines up ('+JSON.stringify(sp)+')',sp&&sp.l===1&&sp.x===bx+4&&sp.y===by+2);ok('and is laid',tap()===1&&!!stFlo(1,bx+4,by+2));
  setTool('stwall');look((bx+5.95)*S,5,(by+3)*S);sp=spec();ok('a wall takes the nearest edge ('+JSON.stringify(sp)+')',sp&&sp.d===1&&sp.x===bx+6&&sp.l===1);ok('and is built',tap()===1);
  setTool('stroof');look((bx+5.9)*S,7,(by+3)*S);sp=spec();ok('a roof goes on the wall ('+JSON.stringify(sp)+')',sp&&sp.l===1);if(sp)ok('and is built ('+canPlace('stroof',sp.x,sp.y,sp.d)+')',tap()===1);
  setTool('fr1');at((bx+3)*S,5,(by+3.6)*S,0,0);look((bx+2.5)*S,5,(by+1.5)*S);sp=spec();const nb=blds.length;ok('a frame by hand stands on the floor ('+JSON.stringify(sp)+' '+(sp&&canPlace('fr1',sp.x,sp.y,sp.d))+')',tap()===1&&blds[blds.length-1].sto===1);const C=blds[blds.length-1];
  if(C.sto){setTool('del');P.y=5;look(C.cx*S,5.6,C.cy*S);ok('the crosshair finds it',aim.b===C);remove(C);ok('taken apart, the spot is free',C.dead&&![...STR.U.values()].includes(C)&&grid.get(by*W+bx)===A)}
  // -------- belts upstairs --------
  setTool('belt');at((bx+3.5)*S,5,(by+3.8)*S,0,0);const ubelt=(lx,ly,d)=>evPlace(lx,ly,d,5,0);const L2=[ubelt(bx*2+2,by*2+4,0),ubelt(bx*2+3,by*2+4,0),ubelt(bx*2+4,by*2+4,0)];ok('belts lie on the floor',L2.every(b=>b&&evIn(b)===5));
  ok('no belt runs through a floor ('+evErr(bx*2+4,by*2+4,4,0)+')',!!evErr(bx*2+4,by*2+4,4,0));L2[0].it='fe';L2[0].p=0;run(3);ok('items travel on them',L2[2].it==='fe');
  look((bx+3.2)*S,5,(by+1.2)*S);const n1=blds.length;actDown();const bb=blds[blds.length-1];ok('a belt by hand starts on the floor',blds.length===n1+1&&bb.t==='belt'&&bb.lv===5);actUp();
  // from a machine upstairs into another
  STR.pl=1;const D=fr('fr5',bx+2,by,[['store',bay],['in',[[0,0,2]],3]]);STR.pl=null;ok('second machine upstairs',!!D);
  // -------- busy floors, saves --------
  const n=STR.L.length;ok('a floor with a machine on it stays ('+stBusy(F[0])+')',!stRemove(F[0])&&STR.L.length===n);
  const snap=()=>JSON.stringify([STR.L.map(p=>[p.t,p.x,p.y,p.l,p.d,p.hp]),blds.filter(b=>b.sto).map(b=>[b.t,b.x,b.y,b.sto,b.up,b.mods.length]),blds.filter(b=>b.lv).map(b=>[b.lx,b.ly,b.lv])]),a0=snap();loadGame(JSON.parse(JSON.stringify(svMake())));step(1/60);
  const a9=snap();if(a9!==a0)L.push(a0,a9,'U '+STR.U.size);ok('a save brings it all back',snap()===a0&&stMach(bx,by,6)&&stMach(bx,by,6).sto===1&&!grid.get(by*W+bx).sto);
  // -------- attacks --------
  const w=STR.E.get('0,v,'+(bx+4)+','+by);damage(w,1e5);ok('a wall can be broken',w.dead&&!STR.E.has('0,v,'+(bx+4)+','+by));const U=stMach(bx,by,6);destroy(U);ok('a machine upstairs can be destroyed, without a wreck below',!stMach(bx,by,6)&&!wrecks.get(by*W+bx)&&!grid.get(by*W+bx).dead);
  const N=STR.L.length;for(let i=0;i<60*5;i++)step(1/60);ok('the game runs on',STR.L.length===N);
  // a ring of walls round the player's corner of the map: drones on foot have to break in to reach the HQ
  STR.pl=0;const x0=hq.x-6,x1=hq.x+hq.fw+6,y0=hq.y-6,y1=hq.y+hq.fh+6;for(const b of [...blds])if(b!==hq)remove(b);for(const p of [...STR.L])stOff(p);let miss=0;for(let i=0;x0+i*2<x1;i++)for(const y of[y0,y0+Math.ceil((y1-y0)/2)*2])if(!pl('stwall',x0+i*2,y,0,0))miss++;for(let i=0;y0+i*2<y1;i++)for(const x of[x0,x0+Math.ceil((x1-x0)/2)*2])if(!pl('stwall',x,y0+i*2,1,0))miss++;STR.pl=null;
  const W0=STR.L.length;P.x=hq.cx*S;P.z=hq.cy*S;P.y=20;const g=Object.keys(EN).find(k=>!EN[k].fly);for(let i=0;i<4;i++){enemies.push({t:g,x:x0-4,y:hq.cy+i-2,hp:1e6,mhp:1e6,ac:0,ox:0,oy:0,ph:0,tg:null,hd:0,hit:0})}flowDirty=true;let bit=0;for(let i=0;i<60*40&&!bit;i++){step(1/60);if(STR.L.length<W0||STR.L.some(p=>p.hp<p.mhp))bit=1}
  ok('drones bite the walls in their way ('+W0+' walls, '+miss+' not placed)',bit||miss>2);const hp0=STR.L.reduce((a,p)=>a+p.hp,0);for(let i=0;i<60*20;i++)step(1/60);ok('and go on',STR.L.length<W0||STR.L.reduce((a,p)=>a+p.hp,0)<hp0);enemies.length=0;
  newGame();ok('a new game is empty',!STR.L.length&&!STR.U.size);return L}).catch(async e=>[...await pg.evaluate(()=>window.TL||[]),'FAIL '+e.stack.slice(0,1500)]);
 console.log(r.join('\n'));console.log(errs.join('\n')||'no errors');await b.close();srv.close();process.exit(errs.length||r.some(l=>l.startsWith('FAIL'))?1:0)});
