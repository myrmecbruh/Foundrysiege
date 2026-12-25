// the Conveyor lift as a part: tier lock, fitting, welding, ramps coming down, blueprints, taking apart. usage: node dev/liftpart-test.js [game dir] [picture prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),pic=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:pic?{width:1100,height:700}:{width:300,height:200}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.addInitScript(()=>localStorage.setItem('fs-tut','skip'));await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>TXR.pend===0&&!document.getElementById('load'),{timeout:100000});await pg.evaluate(()=>{window.requestAnimationFrame=()=>0;document.getElementById('go').click()});
 const r=await pg.evaluate(()=>{window.requestAnimationFrame=()=>0;const L=[],ok=(n,v)=>L.push((v?'ok   ':'FAIL ')+n);{let t=0;while(t<3000&&skyState(t).day<.95)t+=5;window.SKY0=skyState(t)}tier=3;for(const k in IT)inv[k]=9999;waveT=raidT=1e9;time+=.5;
  const run=s=>{for(let i=0;i<s*60;i++)step(1/60)};
  // open ground, 17 x 17 tiles
  let s=null;for(let r=10;r<44&&!s;r++)for(let x=-r;x<r&&!s;x++)for(const sg of[1,-1]){const X=hq.x+x|0,Y=hq.y+r*sg|0;let k=Y>9&&Y<HH-10&&X>9&&X<HW-10;for(let i=-8;i<=8&&k;i++)for(let j=-8;j<=8;j++){const c=(Y+j)*W+X+i;if(grid.get(c)||rock.get(c)||ore.get(c))k=false}if(k){s=[X,Y];break}}
  if(!s)return ['FAIL no open ground'];
  const fr=(t,x,y,mods)=>{const f=place(t,x,y,0,true);f.ghost=false;f.wp=f.paid=1;for(const[k,vx,face]of mods)f.mods.push({k,vx,face,ghost:0,paid:1,wp:1,p:0});frameCalc(f);return f};
  const belt=(lx,ly,d)=>place('belt',lx/2,ly/2,d,true),bay=[[0,0,2],[1,0,2],[0,1,2],[1,1,2]],lv=b=>evIn(b)+(b.sl>0?'/':b.sl<0?'\\':'-');
  const X=s[0]-6,Y=s[1]-4,A=fr('fr5',X,Y,[['store',bay],['out',[[1,0,3]],0]]),B=fr('fr5',X+4,Y,[['store',bay],['in',[[0,0,3]],2]]),op=A.mods[1],ip=B.mods[1];
  const row=[];for(let i=0;i<6;i++)row.push(belt(X*2+2+i,Y*2,0));step(1/60);
  // the player stands south-east of a slot and looks at it
  const look=(b,v)=>{const q=slotW(b,v);P.x=q[0]+(b===B?-2.2:2.2);P.z=q[2]-1.2;P.y=0;const e=eye();P.yaw=Math.atan2(e[0]-q[0],e[2]-q[2]);P.pitch=Math.atan2(q[1]-e[1],Math.hypot(e[0]-q[0],e[2]-q[2]))};
  modK='power';setTool('module');bmPick('lift');ok('picked from the build menu at tier 3',modK==='lift');
  modK='power';tier=1;bmPick('lift');ok('locked at tier 1',modK==='power'&&modFit(A,'lift',op.vx,0)==='Locked — reach tier 2');ok('the menu says so',(bmOpen(),bm.fam=2,bmDraw(),bmEl.querySelector('[data-k=lift]').textContent.includes('Tier 2')));bmClose();tier=2;bmPick('lift');ok('open at tier 2',modK==='lift');
  ok('without a lift the line has ramps: '+row.map(lv).join(' '),row.map(lv).join('')==='3\\2\\1\\0/1/2/');
  look(A,[1,0,3]);let c=modCandidate();ok('aiming at the port fits a lift'+(c&&c.err?' ('+c.err+')':''),!!c&&!c.err&&c.b===A&&c.vx[0].join()==='1,0,3');
  modPlace();const g=A.mods.find(m=>m.k==='lift');ok('a ghost waits on the port',!!g&&g.ghost===1&&A.mods.length===3&&frameNeedsWork(A));ok('the ramp works on until it is welded',!op.lift&&evIn(row[0])===3);
  ok('a port takes one lift ('+modFit(A,'lift',op.vx,0)+')',modFit(A,'lift',op.vx,0)==='This port has a lift already');render(time,.016);
  pack={};for(const k in MOD.lift.cost)pack[k]=MOD.lift.cost[k];P.x=(X-60)*S;const near=nearHQ();for(let i=0;i<90&&A.mods.some(m=>m.ghost);i++)modWeld(A,1/20);
  ok('welded: '+Object.entries(MOD.lift.cost).map(q=>q.join(' ')).join(', ')+' paid',op.lift===2&&A.mods.length===2&&!near&&Object.keys(MOD.lift.cost).every(k=>!pack[k]));
  step(1/60);ok('the belt comes down to it and climbs to the other port: '+row.map(lv).join(' '),row.map(lv).join('')==='0-0-0-0/1/2/');
  B.mods.push({k:'lift',vx:ip.vx.map(v=>v.slice()),face:ip.face,ghost:1,paid:1,wp:.99,p:0});modWeld(B,1);step(1/60);ok('two lifts, belt on the ground: '+row.map(lv).join(' '),ip.lift===2&&row.every(q=>!evIn(q)&&!q.sl));
  A.st={fe:20};const all=()=>stN(A)+stN(B)+row.filter(q=>q.it).length+[op,ip].reduce((a,m)=>a+(m.lf?m.lf.q.length:0),0);let kept=true;for(let i=0;i<60*24;i++){step(1/60);if(all()!==20)kept=false}
  ok('no item lost or doubled',kept);ok('all items arrived ('+stN(B)+' of 20)',stN(B)===20);
  A.st={fe:300};B.st={};B.fx.cap=1e4;run(10);const n0=stN(B);run(20);ok('full belt speed ('+(stN(B)-n0)*3+' a minute)',(stN(B)-n0)*3>=112);
  // a lift without a belt stays; ramps stay the default for a port without one
  {const D=fr('fr5',X,Y+4,[['store',bay],['out',[[1,0,3]],0]]);D.mods[1].lift=2;step(1/60);ok('a lift stays when there is no belt',D.mods[1].lift===2);const E=fr('fr5',X+4,Y+4,[['store',bay],['out',[[1,0,2]],0]]),r=[];for(let i=0;i<4;i++)r.push(belt((X+4)*2+2+i,(Y+4)*2,0));step(1/60);ok('a port without one gets its ramp: '+r.map(lv).join(' '),evIn(r[0])===2&&!E.mods[1].lift);
   const l0=fr('fr5',X,Y+7,[['store',bay],['out',[[1,0,0]],0]]);ok('not on a port at the ground ('+modFit(l0,'lift',[[1,0,0]],0)+')',/on the ground/.test(modFit(l0,'lift',[[1,0,0]],0)));
   ok('only on a port ('+modFit(D,'lift',[[0,0,2]],0)+')',/^Aim at/.test(modFit(D,'lift',[[0,0,2]],0)));
   // blueprint: the lift is a part of its own
   const d=bpFromFrame(D);ok('a blueprint lists the lift',d.m.length===3&&d.m[2][0]==='lift');const bp={id:77,name:'t',fr:d.fr,m:d.m,set:d.set};BPS.push(bp);bpRegister(bp);const N=place(bpKey(77),X+8,Y+7,1,true);N.ghost=false;N.wp=N.paid=1;for(const k in MOD.lift.cost)pack[k]=99;pack.fe=pack.gear=pack.rod=pack.cu=pack.motor=999;for(const m of N.mods)m.paid=1;prevFrame(bpKey(77),X,Y,0);render(time,.016);for(let i=0;i<300&&N.mods.some(m=>m.ghost);i++)modWeld(N,1/5);
   const q=N.mods.find(m=>m.k==='out');ok('and building it, turned, gives the port its lift',N.mods.length===2&&q.lift===2);
   // turning a frame keeps the lift
   flipBld(D);ok('mirrored with its lift',D.mods.find(m=>m.k==='out').lift===2)}
  // taking apart: lift first, then the port; everything comes back
  {setTool('del');look(A,[1,0,3]);const it=stN(A)+op.lf.q.length;pack={};const m=delMod(A);ok('Disassemble takes the lift first',!!m&&m.k==='lift');render(time,.016);modGrind(A,m);ok('its parts come back',Object.keys(MOD.lift.cost).every(k=>pack[k]===MOD.lift.cost[k]));ok('and what rode on it',stN(A)===it&&!op.lift&&A.mods.length===2);
   step(1/60);ok('then the belt makes a ramp again: '+row.map(lv).join(' '),evIn(row[0])===3);ok('then the port',delMod(A)===op)}
  {pack={};modGrind(B,ip);const c={...MOD.lift.cost};for(const k in MOD.in.cost)c[k]=(c[k]||0)+MOD.in.cost[k];ok('taking the port gives back port and lift',B.mods.length===1&&Object.keys(c).every(k=>pack[k]===c[k]))}
  const sky=window.SKY0;skyState=()=>sky;window.shot=(n)=>{const F=n==='ghost'||n==='menu';op.lift=F?0:2;A.mods=A.mods.filter(m=>m.k!=='lift');if(F){A.mods.push({k:'lift',vx:op.vx,face:0,ghost:1,paid:0,wp:0,p:0})}if(!B.mods.includes(ip))B.mods.push(ip);ip.lift=2;frameCalc(A);frameCalc(B);A.st={fe:60};B.st={};setTool('belt');run(5);P.x=X*S+6;P.z=Y*S-4.2;P.y=0;const e=eye(),t=[X*S+4.5,1.7,Y*S+.5];P.yaw=Math.atan2(e[0]-t[0],e[2]-t[2]);P.pitch=Math.atan2(t[1]-e[1],Math.hypot(e[0]-t[0],e[2]-t[2]));if(n==='menu'){modK='lift';setTool('module');bmOpen()}render(time,.016)};
  return L});
 if(pic)for(const n of['lift','ghost','menu']){await pg.evaluate(n=>shot(n),n);await pg.waitForTimeout(400);await pg.evaluate(()=>render(time,.016));await pg.screenshot({path:pic+n+'.jpg',type:'jpeg'})}
 // a loaded game keeps its lifts, fitted or waiting
 r.push(...await pg.evaluate(()=>{const n=()=>blds.reduce((a,b)=>{for(const m of b.mods||[]){if(m.lift===2)a[0]++;if(m.k==='lift')a[1]++}return a},[0,0]);const D=blds.find(b=>b.mods&&b.mods.some(m=>m.lift===2)),p=D.mods.find(m=>m.lift===2);D.mods.push({k:'lift',vx:p.vx,face:p.face,ghost:1,paid:0,wp:0,p:0});const a=n();loadGame(JSON.parse(JSON.stringify(svMake())));for(let i=0;i<60;i++)step(1/60);const b=n();return[(a[0]>0&&a.join()===b.join()?'ok   ':'FAIL ')+'a save keeps lifts ('+a+' / '+b+')']}));
 console.log(r.join('\n'));console.log(errs.join('\n')||'no errors');await b.close();srv.close();process.exit(errs.length||r.some(l=>l.startsWith('FAIL'))?1:0)});
