// v3.67: module poles: one alone, a row by dragging, what fits on them, power down the line, collision, belts round them, save, loss
// usage: node dev/pole-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1280,height:720}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/404|Failed to load/.test(m.text()))errs.push(m.text())});
 await pg.addInitScript(()=>localStorage.setItem('fs-tut','skip'));
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0,null,{timeout:170000});
 const out=await pg.evaluate(()=>{window.requestAnimationFrame=()=>0;document.getElementById('go').click();const out=window.__o=[],ck=(l,ok,x)=>out.push((ok?'ok   ':'FAIL ')+l+(x===undefined?'':' ['+JSON.stringify(x)+']'));
  waveT=raidT=1e9;tier=3;TUT.on=false;inv={...inv,fe:500,rod:500,wire:500,io:500};for(const o of blds.slice())if(o!==hq)destroy(o,true);
  // the way out from the HQ with the most free lanes
  const H=[Math.round(hq.cx*2),Math.round(hq.cy*2)];let D=0,bn=-1;for(let d=0;d<4;d++){let n=0;for(let r=16;r<80;r++)for(let w=-3;w<4;w++)if(!plErrAt(H[0]+DX[d]*r+DY[d]*w,H[1]+DY[d]*r+DX[d]*w))n++;if(n>bn){bn=n;D=d}}
  const at=(r,w=0)=>[H[0]+DX[D]*r+DY[D]*w,H[1]+DY[D]*r+DX[D]*w];
  // a click or a drag without a mouse: aim is put where it should be
  const aimL=([x,y])=>{const g=grid.get((y>>1)*W+(x>>1)),l=LG.get(y*LW+x),b=l||(g&&!BELTY[g.t]?g:null);return{hit:true,t:5,b:b||null,st:null,fl:0,w:null,rock:false,cell:[x>>1,y>>1],prev:null,lane:[x/2,y/2],lprev:null,p:[x+.5,0,y+.5]}};
  let now=null;const _d=doAim,_g=groundCell;doAim=function(){return aim=aimL(now)};groundCell=()=>now&&[now[0]/2,now[1]/2];
  const go=(a,z)=>{now=a;doAim();actDown();if(z){now=z;doAim()}const L=plNow().slice();actUp();return L},poles=()=>blds.filter(plIs);
  const weld=b=>{b.ghost=0;b.wp=1;b.paid=1;b.hp=b.mhp;for(const m of b.mods){m.ghost=0;m.paid=1;m.wp=1}frameCalc(b)},tick=()=>{for(let i=0;i<3;i++){pnetT=0;step(.02)}},pop=()=>{for(const o of blds.slice())if(o!==hq)destroy(o,true);tick()};
  setTool('mpole');ck('one in hand, with a relay',tool==='mpole'&&PLR.k==='relay'&&/Power relay/.test($('hint').textContent));
  go(at(20));let p=poles()[0];ck('a click: one ghost with its relay',poles().length===1&&p.ghost&&p.mods.length===1&&p.mods[0].k==='relay'&&p.mods[0].ghost,p&&[p.fw,p.fh,p.hp]);ck('it takes one lane',laneAt(...at(20))===p&&!LG.get(at(21)[1]*LW+at(21)[0]));
  ck('nothing else there',plErrAt(...at(20))==='Occupied'&&!!laneErr('belt',at(20)[0]/2,at(20)[1]/2)&&!!canPlace('fr1',at(20)[0]>>1,at(20)[1]>>1,0));
  // welded with the Zapper's own code: pole first, then its relay
  {P.x=p.cx*S+3;P.z=p.cy*S;pack={fe:9,rod:9,wire:9};for(let i=0;i<200&&(p.ghost||p.mods[0].ghost);i++){if(p.ghost)weld_(p,.05);else modWeld(p,.05)}function weld_(b,dt){window.weld(b,dt)}tick();ck('welds, then its relay, for its price',!p.ghost&&!p.mods[0].ghost&&pack.rod===9-2-1&&pack.fe===9-1&&pack.wire===9-3,pack)}
  ck('linked to the HQ',p.npf>0&&pnLinks.length===1);{const e=cbEnd(pnLinks[0][1].b===p?pnLinks[0][1]:pnLinks[0][0]);ck('the cable ends on the relay, 5 m up',Math.abs(e[1]-gY(e[0],e[2])-5)<.01,e[1])}
  // a line from that relay outwards
  const L=go(at(20),at(74)),N=poles();ck('a drag from a relay goes on from it',N.length===L.length+1&&N.length===1+Math.ceil(54/RELAY_R),[N.length,L]);
  {const q=N.map(b=>[b.cx*S,b.cy*S]);let m=0;for(let i=1;i<q.length;i++)m=Math.max(m,Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));ck('never further apart than the reach',m<=RELAY_R+1e-6&&m>RELAY_R-3,m);const z=at(74);ck('the last stands where you point',N.at(-1).lx===z[0]&&N.at(-1).ly===z[1])}
  N.forEach(weld);tick();ck('power runs down the line',N.every(b=>b.npf>0),N.map(b=>b.npf));ck('one cable from pole to pole',pnLinks.length===N.length,pnLinks.length);
  // something in the way
  const mid=at(20+RELAY_R);pop();{const[x,y]=mid;place('wall',x>>1,y>>1,0,true);now=at(20);const l=go(at(20),at(56));ck('steps round what is in the way',l.length>=1+Math.ceil(36/RELAY_R)&&l.every(q=>!q[2])&&poles().length===l.length,l)}pop();
  ck('at a slant too',(()=>{const l=go(at(20,-3),at(50,3));const c=l.map(q=>plC(q));let m=0;for(let i=1;i<c.length;i++)m=Math.max(m,Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]));window.__l=[l,m];pop();return l.every(q=>!q[2])&&m<=RELAY_R+1e-6&&l.length<=5})(),window.__l);
  // modules
  go(at(20));p=poles()[0];const sl=[[0,0,4]];ck('taken is taken',modFit(p,'beacon',sl,-1)==='This pole is taken');p.mods=[];frameCalc(p);
  ck('all small modules fit, ports and big ones do not',['relay','beacon','battery','sw','repair'].every(k=>!modFit(p,k,sl,-1))&&['in','out','pport','gun','drill','furnace','lift'].every(k=>modFit(p,k,sl,-1)),['relay','beacon','battery','sw','repair'].map(k=>modFit(p,k,sl,-1)));
  doAim=_d;groundCell=_g;P.x=p.cx*S+3;P.z=p.cy*S;P.y=0;{const e=eye(),g=gY(p.cx*S,p.cy*S);P.yaw=Math.atan2(e[0]-p.cx*S,e[2]-p.cy*S);P.pitch=Math.atan2(1+g-e[1],3)}setTool('module');modK='beacon';modRot=0;doAim();ck('aiming anywhere at the pole fits it',aim.b===p&&modCandidate().vx&&!modCandidate().err,modCandidate()&&modCandidate().err);modPlace();ck('a beacon on top',p.mods.length===1&&p.mods[0].k==='beacon'&&p.mods[0].vx[0].join()==='0,0,4');
  modK='furnace';ck('a furnace says why not',/single-block/.test(modCandidate().err));
  weld(p);setTool('del');P.pitch=Math.atan2(4.5+gY(p.cx*S,p.cy*S)-eye()[1],3);doAim();ck('Disassemble at the top takes the module',aim.b===p&&delMod(p)===p.mods[0]);P.pitch=Math.atan2(1+gY(p.cx*S,p.cy*S)-eye()[1],3);doAim();ck('lower down the pole',aim.b===p&&delMod(p)===null);
  // it stops you, and nothing beside it does
  P.y=0;ck('you bump into it',collide(p.cx*S,p.cy*S+.6)&&!collide(p.cx*S,p.cy*S+1.1)&&!collide(p.cx*S+1.1,p.cy*S));
  {const i=Object.values(pack).reduce((a,v)=>a+v,0);pack={};remove(p);ck('taken apart: all of it back',pack.rod===2&&pack.fe===2&&pack.wire===1&&!LG.get(at(20)[1]*LW+at(20)[0])&&!grid.get((at(20)[1]>>1)*W+(at(20)[0]>>1)),pack)}
  // belts and poles in one tile
  doAim=function(){return aim=aimL(now)};groundCell=()=>now&&[now[0]/2,now[1]/2];setTool('mpole');go(at(20));p=poles()[0];weld(p);const nb=[p.lx^1,p.ly];place('belt',nb[0]/2,nb[1]/2,0,true);const bl=LG.get(nb[1]*LW+nb[0]);ck('a belt fits beside it in the same tile',!!bl&&bl.t==='belt');ck('a raised belt does not go through it',evErr(p.lx,p.ly,4,0)==='Occupied'&&!evErr(p.lx,p.ly,5,0),[evErr(p.lx,p.ly,1,0),evErr(p.lx,p.ly,5,0)]);
  remove(bl);ck('and can go again',grid.get((p.ly>>1)*W+(p.lx>>1))===p);ck('drones go round it',cwG(p.lx>>1,p.ly>>1)===0);
  // save and load
  go(at(30));{const n=poles().length,s=JSON.parse(JSON.stringify(svMake()));svApply(s);const q=poles();ck('saved and loaded',q.length===n&&q[0].mods[0].k==='relay'&&LG.get(q[0].ly*LW+q[0].lx)===q[0]&&q[1].ghost===1,q.length);p=q[0]}
  tick();ck('still linked',p.npf>0);{damage(p,1e4);if(!p.dead)damage(p,1e4);ck('can be shot down',p.dead&&!LG.get(p.ly*LW+p.lx));tick()}
  // the module in hand
  setTool('mpole');const K=[];for(let i=0;i<6;i++){K.push(PLR.k);rotate()}ck('R goes through the modules',K.join()==='relay,beacon,battery,sw,repair,'&&PLR.k==='relay',K);PLR.k=null;pop();go(at(24));ck('or none',poles()[0].mods.length===0);PLR.k='relay';bmPick('mpole');ck('from the build menu; the frame key keeps its frame',tool==='mpole'&&FRS.includes(frShape)&&BM_FAM[0].k.includes('mpole'));
  doAim=_d;groundCell=_g;window.__={at,poles,weld,tick,pop,go:(a,z)=>{const A=doAim,g=groundCell;doAim=function(){return aim=aimL(now)};groundCell=()=>now&&[now[0]/2,now[1]/2];try{return go(a,z)}finally{doAim=A;groundCell=g}}};return out}).catch(async e=>[...await pg.evaluate(()=>window.__o||[]),'FAIL '+e.stack]);
 console.log(out.join('\n'));
 if(shot){await pg.evaluate(()=>{const{at,go,weld,tick,pop,poles}=__;pop();setTool('mpole');PLR.k='relay';go(at(18),at(66));poles().forEach((b,i)=>{if(i<4)weld(b)});PLR.k='beacon';go(at(24,3));weld(poles().at(-1));PLR.k=null;go(at(24,-2));weld(poles().at(-1));PLR.k='relay';tick();for(let i=0;i<40;i++){step(1/30);cbTick()}
   window.__look=(f,t)=>{P.x=f[0]+.5;P.z=f[1]+.5;P.y=t[3]||0;const e=eye(),tx=t[0]+.5,tz=t[1]+.5;P.yaw=Math.atan2(e[0]-tx,e[2]-tz);P.pitch=Math.atan2(t[2]+gY(tx,tz)-e[1],Math.hypot(tx-e[0],tz-e[2]))}});
  for(let i=0;i<20;i++){await pg.evaluate(()=>render(time,.016));if(await pg.evaluate(()=>txOK('pole')&&txOK('relay')&&txOK('beacon')))break;await pg.waitForTimeout(500)}
  const snap=async(n,f)=>{await pg.evaluate(f);await pg.evaluate(()=>{doAim();hud();for(let i=0;i<3;i++)render(time,.016)});await pg.screenshot({path:shot+n+'.png'})};
  await snap('1_line',()=>{setTool('gun');__look(__.at(14,7),[...__.at(36,0),3])});await snap('2_close',()=>{__look(__.at(20,8),[...__.at(24,0),2.8])});
  await snap('3_plan',()=>{setTool('mpole');const f=__.at(60,5),t=__.at(66);__look(f,[...t,2]);doAim();PLR.s=plFrom()||{x:t[0],y:t[1],p:plC(t),on:blds.find(b=>plIs(b)&&b.lx===t[0]&&b.ly===t[1])};__look(f,[...__.at(72,1),0])});
  await snap('4_menu',()=>{PLR.s=null;bmOpen()});}
 console.log(errs.slice(0,5).join('\n')||'no errors');await b.close();srv.close();process.exit(errs.length||out.some(l=>l.startsWith('FAIL'))?1:0)});
