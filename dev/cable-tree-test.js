// v3.21: power cables as a tree (HQ and generators > relays > frames), no hookups; games and blueprints from before
// usage: node dev/cable-tree-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1280,height:720}}),errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');localStorage.setItem('fs-bp',JSON.stringify([{id:1,name:'Old press',fr:'fr2',m:[['power',[[1,0,0]],null],['press',[[0,1,0],[0,2,0],[0,3,0],[1,2,0]],null]],set:{}},{id:2,name:'Only a hookup',fr:'fr1',m:[['power',[[0,0,0]],null]],set:{}}]))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0,null,{timeout:170000});
 const out=await pg.evaluate(()=>{window.requestAnimationFrame=()=>0;document.getElementById('go').click();const out=window.__o=[],ck=(l,ok,x)=>out.push((ok?'ok   ':'FAIL ')+l+(x===undefined?'':' ['+JSON.stringify(x)+']'));
  waveT=raidT=1e9;tier=3;TUT.on=false;pack={};payParts=()=>null;affordP=()=>true;for(const o of blds.slice())if(o!==hq)destroy(o,true);
  ck('no hookup left',!MOD.power&&!MODS.includes('power')&&!Object.values(PRESET).some(p=>p.m.some(m=>m[0]==='power')));
  ck('old blueprints lose theirs',BPS.length===1&&BPS[0].m.length===1&&BPS[0].m[0][0]==='press',BPS.map(q=>q.m.map(m=>m[0])));
  // the direction with the longest open strip from the HQ outwards
  const H=[hq.cx,hq.cy],open=(x,y)=>!canPlace('fr1',x,y,0)&&!ore.get(y*W+x)&&!rock.get(y*W+x)&&!grid.get(y*W+x);let D=null,bn=-1;for(let k=0;k<4;k++)for(let o=-3;o<=3;o++){let n=0;for(let r=8;r<44;r++)for(let w=-1;w<=1;w++)if(open(...[Math.floor(H[0])+(DX[k]?DX[k]*r:o+w),Math.floor(H[1])+(DY[k]?DY[k]*r:o+w)]))n++;if(n>bn){bn=n;D=[k,o]}}
  const at=(r,w=0)=>[Math.floor(H[0])+(DX[D[0]]?DX[D[0]]*r:D[1]+w),Math.floor(H[1])+(DY[D[0]]?DY[D[0]]*r:D[1]+w)];
  const tick=()=>{for(let i=0;i<3;i++){pnetT=0;step(.02)}},put=(r,w,L,t='fr1')=>{const[x,y]=at(r,w),k=canPlace,p=plErr;let f;try{f=mk(t,x,y,0);frameInit(f,null)}finally{}f.ghost=0;f.paid=1;f.wp=1;f.hp=f.mhp;f.age0=0;for(const[m,v]of L)f.mods.push({k:m,vx:v,face:-1,ghost:0,paid:1,wp:1,p:0});frameCalc(f);blds.push(f);for(let j=0;j<f.fh;j++)for(let i=0;i<f.fw;i++)grid.set((f.y+j)*W+f.x+i,f);orderDirty=true;return f};
  const rl=[['relay',[[0,0,1]]]],dr=[['drawer',[[0,0,0],[1,0,0],[0,0,1]]]],pop=()=>{for(const o of blds.slice())if(o!==hq)destroy(o,true);tick()},up=f=>pnLinks.filter(([A,B])=>B.b===f||A.b===f),src=f=>{const q=up(f);return q.length===1?q[0].find(n=>n.b!==f):null};
  // near the HQ: straight from it. Tile = 2 m, HQ 34 m, relay 24 m
  let a=put(10,0,dr);tick();ck('a frame near the HQ hangs on it, and works',src(a)?.hq&&a.npf>0,up(a).length);
  {const[s,l]=up(a)[0],C=[[0,0],[1,0],[0,1],[1,1]].map(([i,j])=>[(a.x+i)*S,(a.y+j)*S]).sort((p,q)=>Math.hypot(p[0]-s.p[0],p[1]-s.p[1])-Math.hypot(q[0]-s.p[0],q[1]-s.p[1]))[0];const e=cbEnd(l);ck('on its closest upper corner',Math.hypot(e[0]-C[0],e[2]-C[1])<.2&&Math.abs(e[1]-gY(e[0],e[2])-BH[a.t]-(a.up||0))<.01,e)}
  {const l=up(a)[0],e=cbEnd(l[0],l[1]),q=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([i,j])=>[hq.cx*S+i*HQ_PLUG[0],hq.cy*S+j*HQ_PLUG[1]]),d=c=>Math.hypot(c[0]-l[1].p[0],c[1]-l[1].p[1]),n=q.slice().sort((u,v)=>d(u)-d(v))[0];
   ck('from the nearest corner of the Anvil',Math.abs(Math.hypot(e[0]-n[0],e[2]-n[1])-HQ_PLUG[3])<1e-6,e);ck('each side has its own corner',new Set([[1,1],[1,-1],[-1,1],[-1,-1]].map(([i,j])=>cbEnd({hq:1},{p:[hq.cx*S+i*20,hq.cy*S+j*20]}).map(v=>v.toFixed(1)).join())).size===4)}
  // the post of a corner stands up only while a cable hangs there
  {const wait=s=>{const n=performance.now;let t=n.call(performance);performance.now=()=>t;HPL.last=t;for(let i=0;i<s*20;i++){t+=50;cbTick();hplStep()}performance.now=n},l=up(a)[0],i=hqCorner(l[1].p[0],l[1].p[1]),top=()=>cbEnd(l[0],l[1])[1]-gY(hq.cx*S,hq.cy*S);HPL.hq=hq;HPL.t=[0,0,0,0];
   ck('a cable that connects starts at the roof',top()<6.4,top());wait(.9);const h=top();wait(2);ck('its post rises, the others stay in',HPL.t.every((t,k)=>t===(k===i?1:0))&&h>6.3&&h<top()&&Math.abs(top()-HQ_PLUG[2])<1e-6,[h,top(),HPL.t]);
   const L=pnLinks;pnLinks=[];wait(2);ck('without a cable it sinks back in',HPL.t.every(t=>t===0),HPL.t);pnLinks=L;HPL.hq=null;wait(.05);ck('a loaded game starts with it up',HPL.t[i]===1,HPL.t)}
  let p=put(12,0,[['store',SLAB]]),q=put(12,1,[]);tick();ck('no cable to what needs no power',!up(p).length&&!up(q).length&&!vmPower(p));
  let r=put(13,0,rl);tick();ck('a nearer relay takes it over',src(a)?.b===r&&up(r).some(l=>l[0].hq),[!!src(a)?.b]);cbTick();cbTick();
  const n0=CB.off.length;put(9,1,rl);tick();cbTick();ck('changing over drops no cable',CB.off.length===n0&&CB.on.size===pnLinks.length,[n0,CB.off.length]);pop();
  // a chain outwards with branches
  const R=[put(15,0,rl),put(24,0,rl),put(33,0,rl),put(33,1,rl)],F=[put(17,1,dr),put(26,1,dr),put(35,1,dr),put(39,0,dr),put(40,0,dr)],far=put(48,0,dr);tick();
  ck('the chain carries power out',[...R,...F].every(f=>f.npf>0),[...R,...F].map(f=>f.npf));ck('too far: none',!(far.npf>0)&&!up(far).length);ck('each frame has one cable, from the nearest relay',F.every(f=>{const s=src(f);if(!s||!s.b)return false;const d=n=>pwRect(f,...slotW(n,n.mods[0].vx[0]).filter((_,i)=>i!==1));return Math.abs(d(s.b)-Math.min(...R.map(d)))<1e-6}));
  ck('a tree: one cable less than there are ends',pnLinks.length===R.length+F.length,[pnLinks.length,R.length+F.length]);ck('frames are leaves',F.every(f=>up(f).length===1));
  AHD.t=-1;P.x=far.cx*S+3;P.z=far.cy*S+3;time+=5;ck('the far one shows an open plug',ahScan().some(o=>o.b===far)&&/out of reach/.test(pwDead(far)),pwDead(far));
  R[1].mods[0].ko=1;frameCalc(R[1]);tick();ck('a broken relay cuts off what hangs beyond it',R[0].npf>0&&!(F[3].npf>0));R[1].mods[0].ko=0;frameCalc(R[1]);tick();ck('and mending it brings it back',F[3].npf>0);
  destroy(R[1],true);tick();ck('so does losing it',!(F[3].npf>0));pop();
  // a generator out there: a source for the relays round it
  const g=put(32,0,[['gencore',MOD.gencore.v]],'fr1'),r2=put(35,0,rl),u=put(37,1,dr);g.fx.work[0].fuel=1e6;tick();ck('a generator feeds a relay, the relay a frame',g.npf>0&&r2.npf>0&&u.npf>0&&src(u)?.b===r2&&src(g)?.b===r2,[g.npf,r2.npf,u.npf]);const v=put(31,0,dr);tick();ck('without a relay in reach nothing is shared',up(v).every(l=>l.some(n=>n.b===r2)));pop();
  // no two sources of a ring, many relays: still a tree, and quick
  for(let i=0;i<60;i++)put(8+(i%20),(i/20|0)-1,rl);for(let i=0;i<150;i++)put(8+(i%30),2+(i/30|0),dr);const t0=performance.now();for(let i=0;i<20;i++)buildNets();const ms=(performance.now()-t0)/20;tick();ck('60 relays and 150 frames: a tree',pnLinks.length<=210&&pnLinks.length>150,[pnLinks.length,ms.toFixed(1)+' ms']);ck('worked out quickly',ms<25);pop();
  // a game from before v3.21: hookups that passed power on
  const hk=v=>({k:'power',vx:[v],face:0,ghost:0,paid:1,wp:1,p:0}),O=[put(15,0,dr),put(16,0,dr),put(17,0,dr),put(18,0,dr),put(19,0,dr),put(12,1,dr)];O.forEach(f=>f.mods.push(hk([1,1,1])));const far2=put(40,0,dr);far2.mods.push(hk([1,1,1]));
  const sv=JSON.parse(JSON.stringify(svMake()));const w0=inv.wire||0;
  svApply(sv);const at2=(r,w)=>{const[x,y]=at(r,w);return blds.find(b=>b.x===x&&b.y===y)},N=[at2(15,0),at2(16,0),at2(17,0),at2(18,0),at2(19,0),at2(12,1)];tick();
  ck('old game: hookups gone, parts back',!blds.some(b=>b.mods&&b.mods.some(m=>m.k==='power'))&&inv.wire===w0+14,[w0,inv.wire]);ck('its machines still run',N.every(f=>f&&f.npf>0),N.map(f=>f&&f.npf));
  const made=blds.filter(b=>b.mods&&b.mods.some(m=>m.k==='relay')).length;ck('with as few relays as it takes',made>=1&&made<=2,made);ck('what had no power gets none',!(at2(40,0).npf>0)&&!at2(40,0).mods.some(m=>m.k==='relay'));
  window.__={at,put,tick,rl,dr,pop};return out}).catch(async e=>[...await pg.evaluate(()=>window.__o||[]),'FAIL '+e.stack]);
 console.log(out.join('\n'));
 if(shot&&!out.some(l=>/Error/.test(l))){await pg.evaluate(()=>{const{put,pop,tick,rl,dr}=__;pop();const pr=(t,r,w)=>{const f=put(r,w,[],PRESET[t].fr);f.mods=[];const g=mk(PRESET[t].fr,f.x,f.y,0);frameInit(g,t);f.mods=g.mods;for(const m of f.mods){m.ghost=0;m.paid=m.wp=1}frameCalc(f);f.age0=time;return f};
   window.R1=put(13,0,rl);window.R2=put(18,1,rl);pr('smelter',10,3);pr('press',14,3);pr('turret',16,-2);pr('asm',19,4);pr('turret',21,-1);pr('miner',22,2);for(const r of[R1,R2])r.age0=time;tick();for(let i=0;i<90;i++){step(1/30);cbTick()}
   window.at=(x,z,h,tx,ty,tz)=>{P.x=x;P.z=z;P.y=h;const e=eye(),g=gY(tx,tz);P.yaw=Math.atan2(e[0]-tx,e[2]-tz);P.pitch=Math.atan2(ty+g-e[1],Math.hypot(tx-e[0],tz-e[2]))}});
  const snap=async(n,f)=>{await pg.evaluate(f);await pg.evaluate(()=>{setTool('gun');doAim();hud();for(let i=0;i<3;i++)render(time,.016)});await pg.screenshot({path:shot+n+'.png'})};
  await snap('1_tree',()=>{const m=[(R1.cx+R2.cx)/2*S,(R1.cy+R2.cy)/2*S],d=[hq.cx*S-m[0],hq.cy*S-m[1]],l=Math.hypot(...d);at(m[0]-d[0]/l*4-d[1]/l*17,m[1]-d[1]/l*4+d[0]/l*17,9,m[0]+d[0]/l*3,1,m[1]+d[1]/l*3)});
  await snap('2_corner',()=>{const f=blds.find(b=>b.mods&&b.mods.some(m=>m.k==='press')),e=cbEnd(pnLinks.find(l=>l[1].b===f)[1]),dx=e[0]-f.cx*S,dz=e[2]-f.cy*S;at(e[0]+Math.sign(dx)*2.6+1.2,e[2]+Math.sign(dz)*2.2,0,e[0],1.7,e[2])});
  await snap('3_hq',()=>{at(hq.cx*S+15,hq.cy*S+20,3,hq.cx*S,5,hq.cy*S)});
  const roof=t=>{const i=HPL.t.findIndex(v=>v===1),x=i>1?-1:1,z=i&1?-1:1;if(t!==undefined)HPL.t[i]=t;cbTick();at(hq.cx*S+x*9.2,hq.cy*S+z*6.2,6.4,hq.cx*S+x*5,6.4,hq.cy*S+z*2.6)};
  await pg.evaluate('window.roof='+roof);await pg.evaluate(()=>{const c=document.getElementById('bar');window.__st=hplStep;hplStep=()=>{}});
  await snap('5_up',()=>roof());await snap('6_rising',()=>roof(.5));await snap('7_down',()=>{for(const c of CB.on.values())if(c.A.hq||c.B.hq)c.p.forEach(q=>q[1]-=99);HPL.t=HPL.t.map(t=>t?1:0);roof(0)});await pg.evaluate(()=>{hplStep=__st;HPL.hq=null;CB.on.clear();CB.sig=null});
  await snap('4_view',()=>{const m=[R2.cx*S,R2.cy*S];at(m[0]+12,m[1]+14,8,m[0],0,m[1]);viewSet('power')})}
 console.log(errs.slice(0,5).join('\n')||'no errors');await b.close();srv.close();process.exit(errs.length||out.some(l=>l.startsWith('FAIL'))?1:0)});
