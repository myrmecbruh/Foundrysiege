// belt motor as its own piece (v2.65): placing it on a belt, the highlight, the ghost that keeps the belt running, welding, speed, lights, saving, taking it off. usage: node dev/beltmotor-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1100,height:640}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' '+JSON.stringify(x):''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;tier=3;waveT=1e9;pack={};const o={},says=[];const _t=toast;toast=function(m){says.push(String(m));return _t.apply(this,arguments)};const said=()=>says.splice(0).join(' | ');
  const X0=(hq.cx+14|0)*2,Y=(hq.cy+24|0)*2;for(let y=-3;y<8;y++)for(let x=-2;x<27;x++){const i=(Y/2+y)*W+X0/2+x,q=grid.get(i);if(q)destroy(q,true);rock.set(i,0);ore.set(i,null)}
  const L=[];const lay=(i,j,d)=>{const q=place('belt',(X0+i)/2,(Y+j)/2,d,true);if(q){q.ghost=0;q.paid=1;L.push(q)}return q};for(let i=0;i<46;i++)lay(i,0,0);orderDirty=flowDirty=true;o.n=L.length;
  const side=place('belt',(X0+10)/2,(Y+6)/2,0,true);side.ghost=0;side.paid=1;const bend=place('belt',(X0+11)/2,(Y+6)/2,1,true);bend.ghost=0;bend.paid=1;orderDirty=flowDirty=true;
  const e=L[45],rate=(a,z,s)=>{for(const q of L){q.it=null;q.p=0}let n=0;for(let i=0;i<s*60;i++){if(!L[a].it){L[a].it='fe';L[a].p=0;L[a].iv=0}step(1/60);if(L[z].it&&L[z].p>=1){L[z].it=null;L[z].p=0;if(i>=s*30)n++}}return n*120/s};
  P.x=L[22].cx*S;P.z=L[22].cy*S+3;const lb=(x,y)=>laneAt(X0+x,Y+y);pack.servo=0;inv.servo=0;o.b0=rate(5,40,40);
  setTool('bmot');says.length=0;const go=(b,f=true)=>(aim.hit=null)||act(b.lx/2,b.ly/2,f,0);
  go(bend);o.bend=[said(),lb(11,6).t];pack.servo=1;go({lx:X0+4,ly:Y+8});o.bare=[said(),pack.servo];
  // the highlight: what would be driven
  {const h=aim.hit,cc=curCell;aim.hit=aim.hit||[0,0,0];curCell=()=>[L[22].lx/2,L[22].ly/2];portPreviewAll(0);o.lit=[drvLit.size,drvLit.has(L[2]),drvLit.has(L[1]),drvLit.has(L[42]),drvLit.has(L[43])];curCell=()=>[bend.lx/2,bend.ly/2];portPreviewAll(0);o.litBend=drvLit.size;curCell=cc;aim.hit=h}
  go(L[22]);const g=lb(22,0);o.ghost=[g.t,!!g.ghost,g.und,said()];L[22]=g;o.fastGhost=blds.filter(q=>q._fast===2).length;
  {let n=0;for(const q of L){q.it=null;q.p=0}for(let i=0;i<1800;i++){if(!L[5].it){L[5].it='fe';L[5].p=0;L[5].iv=0}step(1/60);if(L[40].it&&L[40].p>=1){L[40].it=null;L[40].p=0;n++}}o.through=n}
  go(g);o.again=said();portPreviewAll(0);o.litGhost=drvLit.size;
  o.paid0=pack.servo|0;for(let i=0;i<600&&L[22].ghost;i++){weld(L[22],1/60);step(1/60)}const m=lb(22,0);o.same=m===L[22];o.done=[m.t,m.drv,!!m.ghost,m.d,m.und===undefined,pack.servo|0];step(.6);step(1/60);
  o.fast=L.filter(q=>q._fast===2).length;o.ends=[L[1]._fast|0,L[2]._fast,L[42]._fast,L[43]._fast|0];o.b1=rate(5,40,40);go(m);o.twice=[said(),lb(22,0).t];
  const txt=JSON.stringify(svMake());o.bs=[/"drv":1/.test(txt),/_fast/.test(txt)];o.panel=[drvPanel(m).includes('41 m'),drvPanel(L[30]).includes('Driven'),/Fit a part/.test(drvPanel(L[30])+drvPanel(L[44]))];
  setTool('del');go(m);o.off=[pack.servo,m.drv,lb(22,0).t];step(.6);step(1/60);o.off.push(L[21]._fast|0);
  svApply(JSON.parse(txt));step(.6);step(1/60);o.save=[blds.filter(b=>b.drv).length,blds.filter(b=>b._fast===2).length];
  // an old save or a removed ghost: the belt comes back
  setTool('bmot');pack.servo=1;const b5=lb(44,0);go(b5);const g5=lb(44,0);o.g5=g5.t;setTool('del');go(g5);{const q=lb(44,0);o.g5b=[q&&q.t,q&&!!q.ghost,pack.servo]};
  window.T0={x:lb(22,0).cx*S,z:lb(22,0).cy*S};return o});
 console.log(JSON.stringify(r));const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 ck('46 belts laid, 120 a minute',r.n===46&&r.b0>=105&&r.b0<=122,r.b0);ck('refused on a bend, nothing built on bare ground',/straight/.test(r.bend[0])&&r.bend[1]==='belt'&&/Aim at a belt/.test(r.bare[0])&&r.bare[1]===1,[r.bend,r.bare]);
 ck('the belts it will drive light up, 20 m each way',eq(r.lit,[41,true,false,true,false])&&r.litBend===0,[r.lit,r.litBend]);ck('goes down as a ghost and says how much it will drive',r.ghost[0]==='bmot'&&r.ghost[1]&&/41 m/.test(r.ghost[3]),r.ghost);
 ck('belt keeps running under the ghost, not faster yet, lit until welded',r.through>10&&r.fastGhost===0&&r.litGhost===41,[r.through,r.fastGhost,r.litGhost]);ck('a second one on the ghost is refused',/Weld/.test(r.again),r.again);
 ck('welded: a belt with a motor, heavy motor paid',r.same&&eq(r.done,['belt',1,false,0,true,0])&&r.paid0>=0,r.done);ck('drives 20 m each way, twice as fast',r.fast===41&&eq(r.ends,[0,2,2,0])&&r.b1>=1.9*r.b0&&r.b1<=244,[r.fast,r.ends,r.b1]);
 ck('no second motor on it',/already/.test(r.twice[0])&&r.twice[1]==='belt',r.twice);ck('panel names it, no part button on belts',eq(r.panel,[true,true,false]),r.panel);ck('motor saved, the speed is not',eq(r.bs,[true,false])&&eq(r.save,[1,41]),[r.bs,r.save]);
 ck('disassemble tool takes the motor off, belt stays',eq(r.off,[1,0,'belt',0]),r.off);ck('taking a ghost off leaves the belt',r.g5==='bmot'&&eq(r.g5b,['belt',false,1]),[r.g5,r.g5b]);
 if(shot){const pic=async(n,f)=>{const u=await pg.evaluate(f=>{eval(f);paused=false;tod=.3;for(let i=0;i<150;i++)step(1/60);eval(f.slice(f.lastIndexOf('P.x=T0')));doAim();for(const b of blds)if(b.t==='belt'&&!b.it&&b.lx%3===0){b.it='fe';b.p=.5;b.iv=b.lx%7}for(let i=0;i<6;i++){doAim();render(time,i<2?1:.016)}return gl.canvas.toDataURL('image/jpeg',.9)},f);fs.writeFileSync(shot+'_'+n+'.jpg',Buffer.from(u.split(',')[1],'base64'))},at=(x,z,h)=>`P.x=T0.x+${x};P.z=T0.z+${z};{const dx=T0.x+(${h}[0])-P.x,dz=T0.z+(${h}[1])-P.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(${h}[2]-1.7-gY(P.x,P.z)+gY(T0.x,T0.z),Math.hypot(dx,dz))};P.vy=0;`;
  await pic('near',"setTool('gun');"+at(2.2,2.8,'[0,0,.6]'));await pic('line',"setTool('gun');"+at(-9,4,'[2,0,.4]'));await pic('end',"setTool('gun');"+at(16,4,'[21,0,.4]'));
  await pic('bend',"setTool('gun');{const X=Math.round(T0.x-.5)-2,Y=Math.round(T0.z-.5)+4;for(let i=0;i<9;i++){EVP=i>6?[i-7,i>7?0:1]:null;const q=place('belt',(X+Math.min(i,3)+0)/2,(Y+Math.max(0,i-3))/2,i<3?0:1,true);EVP=null;if(q){q.ghost=0;q.paid=1;if(i==1)q.drv=1}}orderDirty=flowDirty=true;for(let i=0;i<40;i++)step(1/60)};"+at(5,9.5,'[0,5.5,.5]'));
  await pic('place',"{const m=laneAt(Math.round(T0.x),Math.round(T0.z));for(const b of blds)if(b.drv)drvBack(b);drvScan();pack.servo=2;setTool('bmot')};"+at(-3,4,'[0,0,.3]'));await pic('ghost',"for(const b of blds)if(b.t==='belt'&&Math.hypot(b.cx*S-T0.x,b.cy*S-T0.z)<.1)act(b.lx/2,b.ly/2,true,0);setTool('gun');"+at(-3,4,'[0,0,.5]'))}
 console.log(errs.length?errs.join('\n'):'no errors');console.log(fail?fail+' FAILED':'all ok');await b.close();process.exit(fail||errs.length?1:0)});
