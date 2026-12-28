// lakes, ponds, valleys and streams (v2.29): the land, wading and swimming, building in shallows, pumps, older saves.
// usage: node dev/water-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:480,height:270}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack||e.message));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:120000});
 const r=await pg.evaluate(()=>{window.__stop=1;document.getElementById('go').click();paused=true;const o={bad:[],n:{v:0,l:0,p:0},kinds:{},sh:[0,0],side:[0,0],ms:0},bad=t=>{if(o.bad.length<8)o.bad.push(t)};
  for(const seed of[13,7919330,-55123]){mapSeed=seed;plMake(true);RG.on=true;chNdS=null;for(let y=-8;y<11;y++)for(let x=-8;x<11;x++){if(rgHome(x,y))continue;const t=performance.now(),L=rgLand(x,y);o.ms=Math.max(o.ms,performance.now()-t);if(!L||!L.dig)continue;o.n[L.dig]++;const at=seed+': '+x+','+y;
     for(let i=0;i<CS*CS;i++){const X=x*CS+i%CS,Y=y*CS+Math.floor(i/CS),k=L.k[i];if(k===5){o.sh[0]++;const h=gY(X*S+.2,Y*S+.2);for(const[a,c]of[[1.8,.2],[.2,1.8],[1,1]])if(Math.abs(gY(X*S+a,Y*S+c)-h)>1e-3)bad('shallows not flat '+at)}if(k===2)o.side[0]++;if(k===4&&!rgLiqKind(X,Y))o.side[1]++;const q=rgLiqKind(X,Y);if(q){o.kinds[q]=(o.kinds[q]||0)+1;if(isRock(X,Y)&&!rgFoot(X,Y))bad('stone in liquid '+at);if(q===6&&k!==4)bad('lava one can build in '+at)}}
     for(const n of chNodes(x,y))for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(rgLiqKind(n[0]+i,n[1]+j))bad('ore in liquid '+at);
     for(const m of rgMarks(x,y))if(m.wall)for(const[X,Y]of rgTiles(m)){const k=plK(X,Y);if(k===4||k===2)bad('landmark on a slope or in the deep '+at)}
     if(L.h.some(v=>v<-PL.H-14))bad('below the slab '+at)}}
  mapSeed=13;newGame();mapSeed=13;plMake(true);rock.m.clear();chReset(); // (the stones of newGame's own random map must go)
  chNdS=null;enemies=[];tier=3;for(const k of['fe','cu','arm','gear','rod','wire','ic','motor','steel'])inv[k]=9999;
  const find=f=>{for(let R=1;R<24;R++)for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){if(Math.max(Math.abs(x),Math.abs(y))!==R||rgHome(x,y))continue;const L=rgLand(x,y);if(L&&L.wet){const q=f(L,x,y);if(q)return q}}return null};
  const go=(x,z)=>{P.x=x;P.z=z;P.y=0;P.vy=0;chLast='';chTick()};
  // walk through a lake from shore to shore
  const lake=find((L,x,y)=>L.dig==='l'&&rgT(x,y)!==6&&(()=>{const q=wtLake(Math.floor(x/2),Math.floor(y/2));return q.is?null:q})());rockB.clear();go(lake.x-lake.r*1.25,lake.z);rockB.clear();P.yaw=-PI/2;keys.w=1;let deep=0,low=9,slow=9,ey=99,swam=0;
  for(let i=0;i<2600&&P.x<lake.x+lake.r*1.25;i++){const x0=P.x,z0=P.z;P.z=lake.z;movePlayer(1/60);rockB.clear();const d=rgLiq(P.x,P.z);if(d>1.5){swam++;slow=Math.min(slow,Math.hypot(P.x-x0,P.z-z0)*60)}deep=Math.max(deep,d);if(d>0)ey=Math.min(ey,P.y+gY(P.x,P.z)-rgLand(Math.floor(P.x/CM),Math.floor(P.z/CM)).lv)}keys.w=0;o.swim=[+deep.toFixed(1),swam,+slow.toFixed(1),+ey.toFixed(2),P.x>=lake.x+lake.r*1.2,+(gY(P.x,P.z)+PL.H).toFixed(2)];
  // building: a wall and a pump in the shallows, nothing in the deep, no pump in ferrofluid, nothing in lava
  const block=(want,K)=>find((L,x,y)=>{for(let j=2;j<CS-6;j++)for(let i=2;i<CS-6;i++){let ok=true;for(let a=0;a<4&&ok;a++)if(L.k[(j+(a>>1))*CS+i+(a&1)]!==K||rgLiqKind(x*CS+i+(a&1),y*CS+j+(a>>1))!==want||rgFoot(x*CS+i+(a&1),y*CS+j+(a>>1)))ok=false;if(ok)return[x*CS+i,y*CS+j]}return null});
  const at=(q,t)=>{if(!q)return'none found';go((q[0]+3)*S,(q[1]+3)*S);return canPlace(t,q[0],q[1],0)};
  const s1=block(1,5)||block(2,5)||block(3,5),s5=block(5,5),d1=block(3,4)||block(2,4),d6=block(6,4);o.build=[at(s1,'wall'),at(s1,'fr1'),at(d1,'wall'),at(d6,'wall')];
  const pump=q=>{if(!q)return'none found';go((q[0]+3)*S,(q[1]+3)*S);const f=place('fr2',q[0],q[1],0,true);if(!f)return'no frame: '+canPlace('fr2',q[0],q[1],0);f.ghost=0;const v=MOD.pump.or.find(v=>v.every(c=>c[2]===0)),e=modFit(f,'pump',v,-1);remove(f);return e};o.pump=[pump(s1),pump(s5)];
  // what it draws: water, ferrofluid that cools a furnace in the same frame's jacket line, heat on the bank of lava
  const bank=find((L,x,y)=>{if(rgT(x,y)!==6)return null;for(let j=4;j<CS-6;j++)for(let i=4;i<CS-6;i++){const X=x*CS+i,Y=y*CS+j;if([0,1,2,3].every(a=>wtPump(X+(a&1),Y+(a>>1))==='heat')){go((X+3)*S,(Y+3)*S);if(!canPlace('fr2',X,Y,0))return[X,Y]}}return null});
  const draw=(q,k)=>{if(!q)return'no place';go((q[0]+3)*S,(q[1]+3)*S);const f=place('fr2',q[0],q[1],0,true);if(!f)return canPlace('fr2',q[0],q[1],0);f.ghost=0;f.hp=f.mhp;const v=MOD.pump.or.find(v=>v.every(c=>c[2]===0)&&!modFit(f,'pump',v,-1));if(!v)return modFit(f,'pump',MOD.pump.or.find(v=>v.every(c=>c[2]===0)),-1);f.mods.push({k:'pump',vx:v,face:-1,p:0,paid:1});frameCalc(f);flBuild();f.npf=1;for(let i=0;i<40;i++){flStep(.05);f.npf=1;frameUpd(f,.05)}const N=f._fk[k];const o=[Object.keys(f._fk).join(),N?+N.vol.toFixed(1):0,/nowhere/.test(vmIdle(f,{...f.mods[0],on:false}))];remove(f);flBuild();return o};
  o.draw=[draw(s1,'water'),draw(s5,'ferro'),draw(bank,'heat')];
  // brine pools of the plain still work
  o.brine=0;for(let t=0;t<60000&&!o.brine;t++){const x=(hash(t)*2000-1000)|0,y=(hash(t+9e5)*2000-1000)|0;const L=rgLand(Math.floor(x/CS),Math.floor(y/CS));if(!(L&&L.wet)&&wtPump(x,y))o.brine=1}
  // a belt goes down a valley's side
  const val=find((L,x,y)=>L.dig==='v'?[x,y,L]:null);o.belt=0;for(let j=0;j<CS;j++){let st=0;for(let i=0;i<CS;i++){const k=val[2].k[j*CS+i],h=val[2].h[(2*j+1)*97+2*i+1]+PL.H;if(k===4)st=0;else if(h>-.05)st=1;else if(st&&h<-WT.deep+.05){o.belt++;st=0}}}
  // a save from before with a wall in a valley: the land there stays as it was
  const s=JSON.parse(JSON.stringify(svMake()));s.world.terrain.gen=11;s.world.terrain.spare=[];const w=mk('wall',val[0]*CS+20,val[1]*CS+20,0);w.fw=w.fh=1;s.world.blds.push(svB(w));loadGame(JSON.parse(JSON.stringify(s)));const L2=rgLand(val[0],val[1]);o.old=[svTerrain().gen,!(L2&&L2.dig==='v'),!!find(()=>1)];loadGame(JSON.parse(JSON.stringify(svMake())));const L3=rgLand(val[0],val[1]);o.old.push(!(L3&&L3.dig==='v'));
  // shore plants: of the liquid they stand by, near the shore, thick in places and bare in others
  o.shore={};o.off=0;for(let n=1;n<=6;n++){let c=0,ch=0;for(let R=1;R<14&&ch<2;R++)for(let y=-R;y<=R&&ch<2;y++)for(let x=-R;x<=R&&ch<2;x++){if(Math.max(Math.abs(x),Math.abs(y))!==R||rgHome(x,y)||rgT(x,y)!==n)continue;const L=rgLand(x,y);if(!L||!L.wet)continue;go((x+.5)*CM,(y+.5)*CM);const A=rgRun(floraGrow(chunks.get(chK(x,y))));ch++;FLORA.forEach((f,t)=>{if(!f.shore)return;for(let i=0;i<A[t].length;i+=4){const X=A[t][i],Z=A[t][i+1];c++;const e=L.e[Math.floor(Z-y*CM)*97+Math.floor(X-x*CM)];if(e<-3||e>1.1||rgLiq(X,Z)>1||rgLiqR(Math.floor(X)/S,Math.floor(Z)/S)!==f.shore)o.off++}})}o.shore[n]=c}
  // drawn without errors
  go(lake.x-lake.r,lake.z);render(time,1/60);o.gl=gl.getError();return o});
 ck('no ore, stones or slopes where they should not be, shallows are flat',!r.bad.length,r.bad);ck('valleys, lakes and ponds',r.n.v>40&&r.n.l>40&&r.n.p>30,r.n);ck('liquids of all six regions',Object.keys(r.kinds).length===6,r.kinds);ck('room in the shallows',r.sh[0]>2000,r.sh);ck('most valley sides take belts',r.side[0]>r.side[1]*2,r.side);ck('a chunk is made quickly',r.ms<90,r.ms);
 ck('across a lake: deep, swimming, slower, head above it, out on the other side',r.swim[0]>2&&r.swim[1]>60&&r.swim[2]<5&&r.swim[2]>3&&r.swim[3]>-1.3&&r.swim[4]&&r.swim[5]>-.1,r.swim);
 ck('walls and frames stand in the shallows, not in the deep or in lava',!r.build[0]&&!r.build[1]&&/too deep/.test(r.build[2])&&/lava/.test(r.build[3]),r.build);ck('pump: in shallow water and ferrofluid, still on brine pools',!r.pump[0]&&!r.pump[1]&&r.brine,r.pump);ck('it draws water, ferrofluid, and heat beside lava: 8 in 2 seconds',['water','ferro','heat'].every((k,i)=>r.draw[i][0]===k&&r.draw[i][1]===8&&r.draw[i][2]),r.draw);
 ck('belts get from the plain to the valley floor (rows of one chunk)',r.belt>0,r.belt);ck('older saves: water everywhere except where somebody built',r.old[0]===16&&r.old[1]&&r.old[2]&&r.old[3],r.old);
 ck('shore plants at all six liquids, none out of place',Object.values(r.shore).every(n=>n>5)&&!r.off,[r.shore,r.off]);
 ck('no errors',!errs.length&&!r.gl,[r.gl,...errs.slice(0,3)]);console.log(fail?'FAIL':'PASS');await b.close();srv.close();process.exit(fail?1:0)});
