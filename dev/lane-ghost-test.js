// v2.21: junctions and routers go down as ghosts, the belt under them keeps running; also the assembler that filled up with inputs, deposit names, morning start.
// usage: node dev/lane-ghost-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1100,height:650}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.addInitScript(()=>localStorage.setItem('fs-grass','{"look":"alien","daylen":480}'));
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:60000});await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0,null,{timeout:90000});await pg.evaluate(()=>{document.getElementById('go').click();paused=true;window.requestAnimationFrame=()=>0});
 const r=await pg.evaluate(()=>{const out=[],ck=(l,ok,x)=>out.push((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+x+']':''));
  ck('a new game starts in the morning',Math.abs(grsHour()-7.5)<.1,grsHour().toFixed(2));ck('a day is 12 minutes, also with the old setting stored',GRS.daylen===720,GRS.daylen);{const h=grsHour();tod0+=.3;const s=JSON.parse(JSON.stringify(svMake()));tod0-=.3;svApply(s);ck('a save keeps its hour',Math.abs(grsHour()-(h+7.2))<.01,grsHour());delete s.world.hour;svApply(s);ck('an old save goes on in the morning',Math.abs(grsHour()-7.5)<.01)}
  waveT=1e9;const said=[],_t=toast;toast=(m,r)=>{said.push(m);_t(m,r)};const X=hq.x+14,Y=hq.y+4,X0=X*2,Y0=Y*2;for(let y=-6;y<16;y++)for(let x=-6;x<22;x++){const i=(Y+y)*W+X+x;rock.set(i,0);ore.set(i,null)}{const k=nodes.filter(n=>n[0]<X-6||n[0]>X+22||n[1]<Y-6||n[1]>Y+16);nodes.splice(0,nodes.length,...k)}nests.length=0;
  const look=(lx,ly)=>{const e=eye(),x=lx+.5,z=ly+.5;P.yaw=Math.atan2(e[0]-x,e[2]-z);P.pitch=Math.atan2(gY(x,z)-e[1],Math.hypot(x-e[0],z-e[2]));doAim()},run=s=>{for(let i=0;i<s*30;i++)step(1/30)};
  P.x=X0+5;P.z=Y0+9;P.y=0;inv.fe=200;inv.gear=0;pack={};
  // a running north-south belt, crossed by a drag without a single gear
  for(let i=-3;i<5;i++)place('belt',(X0+4)/2,(Y0+i)/2,1,true);const src=laneAt(X0+4,Y0-3),end=laneAt(X0+4,Y0+4);src.it='io';src.p=0;run(.5);
  setTool('belt');look(X0,Y0);rotOff=(4-facing())%4;actDown();for(const i of[2,5,8]){look(X0+i,Y0);doPaint(false)}actUp();const j=laneAt(X0+4,Y0);
  ck('dragging across leaves a junction ghost, without a gear',j.t==='junc'&&j.ghost===1&&!!laneAt(X0+8,Y0),j.t+' '+j.ghost);ck('it says to weld it',said.some(m=>/junction ghost/.test(m)));ck('its parts are on the list',ghostNeeds().need.gear===1);
  run(6);ck('the crossed belt keeps running',end.it==='io',end.it);const w=laneAt(X0,Y0);w.it='co';w.p=0;run(8);ck('the crossing belt waits at the ghost',laneAt(X0+3,Y0).it==='co'&&!laneAt(X0+5,Y0).it);
  ck('saved and loaded as a ghost',(()=>{const s=svNewB(JSON.parse(JSON.stringify((svRefs(),svB(j)))));return s.ghost===1&&s.und===1})());
  pack={gear:5,fe:9};setTool('gun');P.x=X0+4.5;P.z=Y0+4;look(X0+4,Y0);ck('the Zapper aims at it',aim.b===j);for(let i=0;i<12&&j.ghost;i++){fire();run(.17)}ck('the Zapper builds it and takes one gear',!j.ghost&&inv.gear+(pack.gear||0)===4,inv.gear);run(8);ck('now both ways cross',laneAt(X0+8,Y0).it==='co'&&end.it==='io');
  // a router on a running belt
  for(let i=0;i<8;i++)place('belt',(X0+i)/2,(Y0+7)/2,0,true);laneAt(X0,Y0+7).it='am';run(.2);P.z=Y0+12;setTool('split');look(X0+3,Y0+7);const q=laneAt(X0+3,Y0+7);q.it='cu';q.p=.2;actDown();actUp();const s=laneAt(X0+3,Y0+7);ck('a router goes down as a ghost and keeps what lay there',s.t==='split'&&s.ghost===1&&s.it==='cu',s.t+' '+s.it);run(8);ck('items pass under it',laneAt(X0+7,Y0+7).it==='cu'&&laneAt(X0+6,Y0+7).it==='am',[laneAt(X0+7,Y0+7).it,laneAt(X0+6,Y0+7).it]);
  look(X0+3,Y0+10);actDown();actUp();const s2=laneAt(X0+3,Y0+10);ck('a router on open ground is a ghost too',s2&&s2.ghost===1&&s2.und===undefined);remove(s2);ck('taking an unwelded ghost away gives nothing',inv.gear+(pack.gear||0)===4);
  // the assembler full of plates
  const a=place('asm',X+11,Y+2,0,true);a.ghost=0;for(const m of a.mods){m.ghost=0;m.paid=1}frameCalc(a);powerStep=((p)=>(dt,s,d)=>{const r=p(dt,s,d);a.npf=1;return r})(powerStep);a.st={fe:7,cu:8};run(12);ck('an assembler full of plates still makes ammo',a.st.am>=8&&stN(a)<=22,JSON.stringify(a.st));a.st={fe:5,cu:7,am:8};run(8);ck('and stops when ammo has no room',a.st.am===8,JSON.stringify(a.st));
  a.st={};run(1);
  // names
  setTool('gun');const n=nodes.find(n=>ore.get(n[1]*W+n[0]));P.x=(n[0]+.5)*S;P.z=(n[1]+3)*S;P.y=0;look(n[0]*2+.5,n[1]*2+.5);hud();ck('a deposit shows its name',vmWh.style.display==='block'&&vmWh.textContent.trim()===IT[ore.get(n[1]*W+n[0]).t].n,vmWh.textContent);
  return out});
 console.log(r.join('\n'));
 if(shot){await pg.evaluate(()=>{for(const c of document.querySelectorAll('.toast'))c.remove();render(time,.03);hud()});await pg.screenshot({timeout:120000,path:shot+'name.png'});
  await pg.evaluate(()=>{const X0=(hq.x+14)*2,Y0=(hq.y+4)*2;for(let i=-3;i<9;i++)if(!laneAt(X0+i,Y0+3))place('belt',(X0+i)/2,(Y0+3)/2,0,true);const c=laneAt(X0+4,Y0+3);if(c)toJunc(c,true);for(const b of blds)if(b.t==='belt'&&!b.it){b.it='io';b.p=.5}P.x=X0+4.5;P.z=Y0+7;P.y=0;P.yaw=0;P.pitch=-.5;paused=false;for(const e of document.querySelectorAll('.toast'))e.remove();for(let i=0;i<60;i++)step(1/30);doAim();for(let i=0;i<4;i++)render(time,2);hud()});await pg.screenshot({timeout:120000,path:shot+'ghosts.png'})}
 console.log(errs.join('\n')||'no errors');await b.close();srv.close();process.exit(errs.length||r.some(l=>l.startsWith('FAIL'))?1:0)});
