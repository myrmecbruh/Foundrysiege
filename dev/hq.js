// the Anvil, the HQ: walking through it, aiming, intakes, turrets, drones and doors. Usage: node dev/hq.js src
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'src'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:640,height:400}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`);await pg.waitForTimeout(500);await pg.click('#go');await pg.waitForTimeout(300);
 console.log(await pg.evaluate(()=>{paused=true;tier=3;const out=[],ok=(n,c,x)=>out.push((c?'ok   ':'FAIL ')+n+(x===undefined?'':' '+x)),ox=hq.cx*S,oz=hq.cy*S,k=keys;for(const i in k)k[i]=false;
  const put_=(x,z)=>{P.x=ox+x;P.z=oz+z;P.y=0;P.vy=0},walk=(yaw,s)=>{P.yaw=yaw;k.w=true;let top=0;for(let i=0;i<s*60;i++){movePlayer(1/60);top=Math.max(top,P.y)}k.w=false;return top},at=(x,y,z)=>{const e=eye(),d=[ox+x-e[0],y-e[1],oz+z-e[2]];P.yaw=Math.atan2(-d[0],-d[2]);P.pitch=Math.atan2(d[1],Math.hypot(d[0],d[2]));doAim()};
  // walking
  respawn();ok('spawn is free',!collide(P.x,P.z));put_(.9,11);let t=walk(0,3.2);ok('walks in one side and out of the other',P.z<oz-8,'z '+(P.z-oz).toFixed(1)+' highest step '+t.toFixed(2));
  put_(11,0);walk(Math.PI/2,2);ok('the end with the window is solid',P.x-ox>5.8,(P.x-ox).toFixed(2));put_(-11,0);walk(-Math.PI/2,2);ok('the other end is solid',P.x-ox<-4.5,(P.x-ox).toFixed(2));
  put_(0,0);walk(-Math.PI/2,1.5);ok('bench stops you',P.x-ox<2.07&&P.x-ox>1.2,(P.x-ox).toFixed(2));
  // free floor inside the bay, and no spot you can stand in but not leave
  {const N=60,fr=[];P.y=.16;for(let j=0;j<N;j++)for(let i=0;i<N;i++)fr.push(!hqBlock(ox-6+(i+.5)*.2,oz-6+(j+.5)*.2));const seen=new Set(),Q=[];for(let i=0;i<N;i++)for(const q of[i,(N-1)*N+i,i*N,i*N+N-1])if(fr[q]&&!seen.has(q)){seen.add(q);Q.push(q)}
   while(Q.length){const q=Q.pop(),i=q%N,j=q/N|0;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+c,n=y*N+x;if(x<0||y<0||x>=N||y>=N||!fr[n]||seen.has(n))continue;seen.add(n);Q.push(n)}}const stuck=fr.filter((f,i)=>f&&!seen.has(i)).length;ok('no pockets to get stuck in',stuck===0,stuck+' of '+fr.filter(Boolean).length+' free spots')}
  // aiming
  put_(0,0);P.y=.16;at(2.6,1,0);ok('bench can be inspected',aim.hit&&aim.b===hq,'at '+(aim.t||0).toFixed(1)+' m');at(0,1.6,30);ok('you can see out',!aim.hit||aim.t>6,aim.t);
  // belts
  for(const k_ of PARTS)inv[k_]=999;P.x=-50*S;let n=0;for(const l of hqLanes()){for(let i=0;i<4;i++)if(place('belt',(l[0]-DX[l[2]]*i)/2,(l[1]-DY[l[2]]*i)/2,l[2],true))n++}ok('belts fit at all six intakes',n===24,n);
  const bl=blds.filter(q=>q.t==='belt');for(const q of bl){q.it='cu';q.p=0}const c0=deliv.cu||0;for(let i=0;i<300;i++)step(1/30);ok('every item arrives',(deliv.cu||0)-c0===24,(deliv.cu||0)-c0);for(const q of bl)remove(q);
  let bad=0;for(let i=0;i<12;i++)for(const[x,y,sx,sy]of[[i,-1],[i,12],[-1,i],[12,i]])if(accept(hq,'fe',hq.x*2+x,hq.y*2+y))bad++;ok('only six lanes take items',bad===6,bad);
  put_(-3.5,13);setTool('belt');at(-3.5,.8,5.3);const c=curCell();ok('a belt aimed at the hood snaps to its lane',c&&hqPort(c[0]*2,c[1]*2)===0,JSON.stringify(c));
  tool='fr2';put_(0,14);at(0,3,0);const c2=curCell();ok('a frame aimed at the hull lands outside',c2&&c2[1]>=hq.y+6,JSON.stringify(c2)+' edge '+(hq.y+6));setTool('gun');
  // turrets: one slow target at every bearing, close and far
  put_(60,60);inv.am=9999;let miss=0,two=0;for(let a=0;a<24;a++)for(const r of[4,8,12]){enemies.length=0;const A=a/24*2*PI;enemies.push({t:'brute',x:hq.cx+Math.cos(A)*r,y:hq.cy+Math.sin(A)*r,hp:1e6,mhp:1e6,ac:0,ox:0,oy:0,ph:0,hd:0,hit:0});const e=enemies[0];for(const t of hq.tl||[]){t.tc=0;t.tgt=null;t.cd=0}for(let i=0;i<30;i++)hqGuns(hq,1/30);if(e.hp>=1e6)miss++;if((hq.tl||[]).every(t=>t.tgt===e))two++}ok('turrets reach all 72 spots',miss===0,miss+' missed, both guns on '+two);
  {const am=inv.am,hp=enemies[0].hp;enemies[0].x=hq.cx+6;for(let i=0;i<300;i++)hqGuns(hq,1/30);ok('damage a second as before (28)',Math.abs((hp-enemies[0].hp)/10-28)<2,((hp-enemies[0].hp)/10).toFixed(1)+', ammo '+((am-inv.am)/10).toFixed(1)+'/s')}
  // drones and you in the bay
  const run=(t,x,z)=>{enemies.length=0;put_(0,0);P.hp=100;P.dead=0;hq.hp=3000;enemies.push({t,x:hq.cx+x,y:hq.cy+z,hp:1e6,mhp:1e6,ac:0,ox:0,oy:0,ph:0,hd:0,hit:0});const e=enemies[0];let ins=false;for(let i=0;i<150;i++){updEnemy(e,1/30);if(Math.abs(e.x-hq.cx)*S<3.4&&Math.abs(e.y-hq.cy)*S<3.9)ins=true}return[ins,P.hp,Math.round(hq.hp)]};
  let r=run('crawl',0,4);ok('a Stalker follows you in through the open side',r[0]&&r[1]<100,r);r=run('crawl',4.5,0);ok('but not through the nose',!r[0]&&r[1]===100&&r[2]<3000,r);r=run('brute',0,4.5);ok('a Colossus stays outside and hits the hull',!r[0]&&r[2]<3000,r);
  // doors
  const doors=(x,z,f)=>{put_(x,z);P.dead=0;enemies.length=0;if(f)enemies.push({t:'crawl',x:hq.cx+7,y:hq.cy,hp:9,mhp:9});paused=false;for(let i=0;i<40;i++){HQD.last=performance.now()-100;hqDoors()}paused=true;return HQD.open.map(x=>+x.toFixed(2)).join()};
  ok('doors: peace',doors(0,40)==='1,1');ok('doors: drones near, you away',doors(0,60,1)==='0,0');ok('doors: drones near, you at the south side',doors(0,8,1)==='1,0');ok('doors: you inside',doors(0,0,1)==='1,1');enemies.length=0;P.hp=100;hq.hp=3000;respawn();return out.join('\n')}));
 console.log(errs.join('\n')||'no page errors');await b.close();srv.close()});
