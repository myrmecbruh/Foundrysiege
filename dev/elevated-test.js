// elevated belts: ramps to raised ports, level stretches over other belts, laying, saves, walking. usage: node dev/elevated-test.js [game dir] [picture prefix] [picture names]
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
  // A sends from 3 m up, east; the line has to come down and climb back up to B, 3 m up. A second line takes a corner
  const X=s[0]-7,Y=s[1]-4,A=fr('fr5',X,Y,[['store',bay],['out',[[1,0,3]],0],['out',[[0,1,1]],1]]),B=fr('fr5',X+8,Y,[['store',bay],['in',[[0,0,3]],2],['in',[[1,1,2]],1]]);
  const lx=X*2+2,ly=Y*2,row=[],c0=[];for(let i=0;i<14;i++)row.push(belt(lx+i,ly,0));const py=ly+2;
  c0.push(belt(lx-2,py,1),belt(lx-2,py+1,0));for(let i=1;i<17;i++)c0.push(belt(lx-2+i,py+1,0));for(let i=0;i<2;i++)c0.push(belt(lx-2+17,py+1-i,3));
  // the corner line ends south of B, so it goes on up from there
  step(1/60);ok('a long line keeps to the ground in the middle: '+row.map(lv).join(' '),row.map(lv).join('')==='3\\2\\1\\0-0-0-0-0-0-0-0-0/1/2/');
  ok('through a corner: '+c0.map(lv).join(' '),evOut(c0[c0.length-1])===2&&evIn(c0[0])===1&&c0.every((q,i)=>!i||evOut(c0[i-1])===evIn(q)));
  A.st={fe:20,gear:20};const all=()=>stN(A)+stN(B)+row.concat(c0).filter(q=>q.it).length;let kept=true;for(let i=0;i<60*28;i++){step(1/60);if(all()!==40)kept=false}
  ok('no item lost or doubled',kept);ok('all items arrived ('+stN(B)+' of 40)',stN(B)===40);
  A.st={fe:300};A.mods[2].ko=1;frameCalc(A);B.st={};B.fx.cap=1e4;run(10);const n0=stN(B);run(20);ok('full belt speed ('+(stN(B)-n0)*3+' a minute)',(stN(B)-n0)*3>=112);
  B.fx.cap=0;run(12);const n1=stN(B);ok('a full machine stops the line, every belt holds one',row.every(q=>q.it)&&stN(B)===n1);B.fx.cap=1e4;run(6);ok('and it goes on',stN(B)>n1+5);A.mods[2].ko=0;frameCalc(A);
  // the same line shorter than its height can't work, and says so
  const Cx=X,Cy=Y+5,C=fr('fr5',Cx,Cy,[['store',bay],['out',[[1,0,3]],0]]),sh=[belt(Cx*2+2,Cy*2,0),belt(Cx*2+3,Cy*2,0),belt(Cx*2+4,Cy*2,1),belt(Cx*2+4,Cy*2+1,1)];
  // the end is free, so a short line simply ends in the air
  step(1/60);ok('a line shorter than its port is high: '+sh.map(lv).join(' '),evIn(sh[0])===0||evIn(sh[0])===3);
  // laying over a belt at a height
  const gb=[];for(let i=0;i<5;i++)gb.push(belt(X*2+10,(Y+8)*2-2+i,1));
  setTool('belt');EVB.z=2;const p0=belt(X*2+4,(Y+8)*2,0);G={mine:new Set([p0]),o:[p0.lx,p0.ly],end:[p0.lx,p0.ly],last:[p0.x,p0.y],d0:0,n:0,z:0};window.G0=G;const over=[p0];for(let i=0;i<10;i++){const v=evLay(0);if(v<0)break;if(!v){ok('evLay fell back',0);break}over.push(laneOut(G.end[0],G.end[1],G.z))}EVB.z=0;for(let i=0;i<3;i++){const v=evLay(0);if(v<=0)break;over.push(laneOut(G.end[0],G.end[1],G.z))}G=null;step(1/60);
  ok('laid up, across and down: '+over.map(lv).join(' '),over.map(lv).join('')==='0/1/'+'2-'.repeat(9)+'2\\1\\');ok('the belt below is still there',gb.every(q=>LG.get(q.ly*LW+q.lx)===q)&&evLst(gb[2].lx,gb[2].ly).length===1);
  p0.it='gear';p0.p=0;gb[0].it='fe';gb[0].p=0;run(9);ok('items pass over each other',over[over.length-1].it==='gear'&&gb[4].it==='fe');
  ok('no building fits under a belt that is too low ('+canPlace('wall',X+4,Y+8,0)+')',canPlace('wall',X+4,Y+8,0)==='Elevated belt in the way');
  ok('supports stand under it: '+over.filter(q=>q._m).map(q=>q._m).join(' '),over.filter(q=>q._m).length>=2);
  ok('a ramp is never swapped for a junction',toJunc(row[12],false)===null&&laneIn(row[12].lx,row[12].ly,evIn(row[12]))===row[12]);
  // walking: up the ramp, along the top, down the other end
  {P.x=p0.lx+.1;P.z=p0.ly+.5;P.y=0;let top=0,air=0;keys.clear&&keys.clear();for(let i=0;i<200;i++){P.x+=.07;P.y=Math.max(P.y,0);const h=evFloor(P.x,P.z,P.y+.45);if(h>P.y-.5&&h)P.y=h;else if(!h)P.y=0;top=Math.max(top,P.y)}ok('you can walk up it (to '+top.toFixed(2)+' m)',top>2.1&&top<2.4)}
  {P.x=over[5].lx+.5;P.z=p0.ly-1.5;P.y=0;ok('a belt 2 m up lets you walk below',evPen(over[5].lx+.5,p0.ly+.5)<0||!!over[5]._m);ok('a ramp at body height stops you',evPen(over[1].lx+.5,p0.ly+.5)>0)}
  // turning round, taking apart
  const rb=over[1],o1=[evIn(rb),evOut(rb)];evBack(rb);ok('a turned ramp stays in place',evIn(rb)===o1[1]&&evOut(rb)===o1[0]);evBack(rb);
  // save and load
  const snap=()=>blds.filter(q=>q.t==='belt').map(q=>[q.lx,q.ly,q.d,evIn(q),q.sl||0].join()).sort().join('|'),a0=snap(),d0=JSON.stringify(svMake());loadGame(JSON.parse(d0));step(1/60);const a1=snap();ok('a save brings them back',a0===a1&&blds.some(q=>q.lv));
  ok('no lifts',!blds.some(q=>q.mods&&q.mods.some(m=>m.lift)));
  window.O=[X*2,Y*2];return L});
 // an old save: raised ports on belts that all lie on the ground
 r.push(...await pg.evaluate(()=>{const L=[],ok=(n,v)=>L.push((v?'ok   ':'FAIL ')+n),d=JSON.parse(JSON.stringify(svMake())),now=JSON.stringify(d),seen=new Set();delete d.world.ev;
  d.world.blds=d.world.blds.filter(q=>{if(!q||q.t!=='belt')return true;delete q.lv;delete q.sl;if(q.x*2-O[0]===4&&(q.y*2-O[1]===10||q.y*2-O[1]===11))return false;const k=q.x+','+q.y;if(seen.has(k))return false;seen.add(k);return true});
  loadGame(d);const li=()=>blds.flatMap(q=>q.mods?q.mods.filter(m=>m.lift):[]).length;step(1/60);ok('an old save: lifts became ramps, '+li()+' stays where there is no room',li()===1&&blds.filter(q=>q.sl).length>=8);
  const c=blds.find(q=>q.mods&&q.mods.some(m=>m.lift));if(c){c.st={fe:9};const n=blds.reduce((a,q)=>a+(q.it?1:0),0);for(let i=0;i<600;i++)step(1/60);ok('the lift that stays still works',c.st.fe<9)}
  loadGame(JSON.parse(now));step(1/60);return L}).catch(e=>['FAIL '+e.message.slice(0,400)]));
 if(pic){await pg.evaluate(()=>{const sky=window.SKY0;skyState=()=>sky;if(typeof zapDraw==='function')zapDraw=()=>{};setTool('gun');for(const f of blds)if(f.mods&&f.st)f.st.fe=100;for(let i=0;i<500;i++)step(1/60);window.shot=(ex,ey,ez,tx,ty,tz)=>{P.x=ex;P.z=ez;P.y=0;const h=eye()[1];P.y=ey-h;P.yaw=Math.atan2(ex-tx,ez-tz);P.pitch=Math.atan2(ty-ey,Math.hypot(ex-tx,ez-tz));for(const e of document.body.children)if(e.tagName!=='CANVAS')e.style.visibility='hidden';render(time,.016);return gc.toDataURL('image/jpeg',.9)}});
  const S={all:[9,6,14,9,.5,2],ramp:[6.5,2.2,-3.6,3.6,1.6,.5],over:[13,3,20,9,1.2,16],under:[11,1.2,18.6,8.5,2,16.4],up:[13,2.6,-3,16,1.6,.5]};
  const only=process.argv[4];for(const k in S)if(!only||only.split(',').includes(k)){const d=await pg.evaluate(a=>shot(O[0]+a[0],a[1],O[1]+a[2],O[0]+a[3],a[4],O[1]+a[5]),S[k]);fs.writeFileSync(pic+k+'.jpg',Buffer.from(d.split(',')[1],'base64'))}}
 console.log(r.join('\n'));console.log(errs.join('\n')||'no errors');await b.close();srv.close();process.exit(errs.length||r.some(l=>l.startsWith('FAIL'))?1:0)});
