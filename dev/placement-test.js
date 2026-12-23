// v1.73 rules: whole drill over ore, weld any ghost you have parts for, one invasion blinker, power reach told to the player
// usage: node dev/placement-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1100,height:650}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${srv.address().port}/`,{waitUntil:"domcontentloaded",timeout:60000});await pg.evaluate(()=>localStorage.setItem('fs-tut','skip'));await pg.waitForFunction(()=>window.TXR===undefined?typeof TXR!=='undefined'&&TXR.pend===0:true,null,{timeout:90000});await pg.evaluate(()=>{document.getElementById('go').click();paused=true;window.requestAnimationFrame=()=>0});
 const r=await pg.evaluate(()=>{const out=[],ck=(l,ok,x)=>out.push((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+x+']':''));tier=3;waveT=9999;
  const at=(t,x,y,d)=>{const f=place(t,x,y,d||0,true);if(!f)return null;f.ghost=0;f.paid=1;f.hp=f.mhp;return f},add=(f,k,vx,g)=>{const m={k,vx,face:-1,ghost:g?1:0,paid:0,wp:0,p:0};f.mods.push(m);frameCalc(f);return m};
  const look=(x,y,z)=>{const e=eye();P.yaw=Math.atan2(e[0]-x,e[2]-z);P.pitch=Math.atan2(y-e[1],Math.hypot(x-e[0],z-e[2]));doAim()};
  // drill
  const n=nodes.find(n=>Math.hypot(n[0]-hq.cx,n[1]-hq.cy)*S<32&&!canPlace('fr2',n[0],n[1],0)&&!ore.get(n[1]*W+n[0]+1));P.x=(n[0]-3)*S;P.z=(n[1]-3)*S;const f=at('fr2',n[0],n[1],0),sl=o=>[[o,0,0],[o+1,0,0],[o,1,0],[o+1,1,0]];
  ck('drill on the node fits',!modFit(f,'drill',sl(0),-1));ck('drill half on it is refused',!!modFit(f,'drill',sl(1),-1),modFit(f,'drill',sl(1),-1));ck('drill beside it is refused',!!modFit(f,'drill',sl(2),-1));
  if(f.up!==undefined)ck('frame over ore is raised and the rule still holds',f.up>0,f.up);add(f,'drill',sl(0));add(f,'power',[[0,0,1]]);{const n0=ore.get(n[1]*W+n[0]).a;for(let i=0;i<900;i++)step(1/30);ck('the drill mines',ore.get(n[1]*W+n[0]).a<n0,n0-ore.get(n[1]*W+n[0]).a+' ore')}f.mods.pop();frameCalc(f);const bp=bpAddFrom(f),t=bpKey(bp.id);remove(f);
  ck('blueprint on the node fits',!canPlace(t,n[0],n[1],0));ck('blueprint one tile off is refused',!!canPlace(t,n[0]-1,n[1],0),canPlace(t,n[0]-1,n[1],0));
  for(let d=0;d<4;d++){setTool(t);const s0=curCell,a0=aim;aim={hit:true,t:5,cell:n};curCell=()=>[n[0],n[1]];rotOff=(d-facing()+4)%4;const s=spec();ck('blueprint turned '+d+' lines its drill up',!canPlace(t,s.x,s.y,s.d),canPlace(t,s.x,s.y,s.d)||'fits');rotOff=0;curCell=s0;aim=a0}
  setTool('gun');
  // weld in any order
  const free=(x0,y0)=>{for(let r=0;r<20;r++)for(let y=y0-r;y<=y0+r;y++)for(let x=x0-r;x<=x0+r;x++){let ok=true;for(let j=-3;j<5;j++)for(let i=-3;i<5;i++){const g=(y+j)*W+x+i;if(x+i<1||y+j<1||x+i>=HW-1||y+j>=HH-1||grid.get(g)||rock.get(g)||ore.get(g))ok=false}if(ok&&!canPlace('fr1',x,y,0))return[x,y]}};
  let q=free(hq.cx+25|0,hq.cy|0);P.x=(q[0]+.5)*S;P.z=(q[1]+3.5)*S;P.y=0;let g=at('fr1',q[0],q[1]);const A=add(g,'store',sl(0),1),B=add(g,'relay',[[0,1,1]],1),D=add(g,'beacon',[[1,1,1]],1);
  pack={wire:4,rod:1,fe:1};P.pitch=1;for(let i=0;i<40;i++)modWeld(g,.17);ck('ghosts with parts get welded past one without',A.ghost&&!B.ghost&&!D.ghost,[A,B,D].map(m=>m.k+(m.ghost?' ghost':' built')).join());
  A.ghost=1;B.ghost=1;D.ghost=1;B.paid=D.paid=0;pack={wire:4,rod:1,fe:9};look((q[0]+.75)*S,1.5,(q[1]+.75)*S);ck('the aimed ghost goes first',modNext(g)===D,modNext(g).k);
  // relay reach, as in the user's v1.69 screenshot: second pole 17 m from the first, 43 m from the HQ
  for(const x of blds.slice())if(x!==hq)destroy(x,true);const hx_=hq.cx*S,hz=hq.cy*S;let p1=null,p2=null;
  for(let a=0;a<64&&!p2;a++){const c=Math.cos(a*PI/32),s=Math.sin(a*PI/32),T1=[Math.round((hx_+c*27)/S),Math.round((hz+s*27)/S)],T2=[Math.round((hx_+c*44)/S),Math.round((hz+s*44)/S)],cl=q=>q[0]>2&&q[1]>2&&q[0]<HW-3&&q[1]<HH-3&&!canPlace('fr1',q[0],q[1],0);P.x=hx_;P.z=hz;if(cl(T1)&&cl(T2)){p1=at('fr1',...T1);p2=at('fr1',...T2)}}
  add(p1,'relay',[[0,0,1]]);add(p1,'beacon',[[1,1,1]]);const R2=add(p2,'relay',[[0,0,1]],1);add(p2,'beacon',[[1,1,1]]);buildNets();powerStep(.1,10,0);pack={wire:3,rod:1};P.x=hx_;for(let i=0;i<20;i++)modWeld(p2,.17);buildNets();powerStep(.1,10,0);
  ck('first pole powered, second not',p1.npf>0&&!(p2.npf>0));ck('second pole says how far off it is',/m out of reach/.test(pwDead(p2)),pwDead(p2)+', poles '+Math.hypot(p1.cx-p2.cx,p1.cy-p2.cy)*S+' m apart');ck('toast on welding it',/has no power/.test(document.getElementById('toasts').textContent),[...document.querySelectorAll('.toast')].map(t=>t.textContent).slice(-1)[0]);
  setTool('fr1');ck('range outline',pwOutline().length>80,pwOutline().length+' markers');
  // agree with the real network rule on many spots
  let bad=0;const src=pwSources();for(let i=0;i<4000;i++){const x=Math.random()*HW*S,z=Math.random()*HH*S,re=i%2,link=Math.hypot(x-hx_,z-hz)<=HQ_R||[p1].some(p=>{const w=slotW(p,[0,0,1]);return Math.hypot(w[0]-x,w[2]-z)<=RELAY_R});if((pwGap(x,z,!!re,src)<=0)!==link)bad++}ck('reach maths match the network',!bad);
  // blinkers
  waveN=6;plan=null;step(.01);ck('plan has several fabricators',plan.length>1,plan.length);ck('one blinker before the wave',hotNests().size===1);const pl=plan.slice();startWave();step(.01);const seen=[];let wrong=0;while(spawnQ.length){const h=[...hotNests()];if(h.length!==1)wrong++;const nx=spawnQ.slice().sort((a,b)=>a.at-b.at)[0];if(h[0]!==nx.n)wrong++;if(seen[seen.length-1]!==h[0])seen.push(h[0]);spawnQ.splice(spawnQ.indexOf(nx),1)}
  ck('during a wave the blinker is the one launching',!wrong&&seen.length===pl.length,seen.length+' in turn');raidNest=nests.find(n=>n!==plan[0]);pollution=250*50;raidT=10;waveT=100;ck('a sooner raid blinks instead',hotNests().has(raidNest)&&hotNests().size===1);waveT=5;ck('a sooner wave wins',hotNests().has(plan[0]));
  pollution=0;raidNest=null;waveT=9999;enemies=[];window.__p=[p1,p2];return out});
 console.log(r.join('\n'));
 if(shot){const snap=async(n,f)=>{await pg.evaluate(f);await pg.evaluate(()=>{render(time,.016);hud()});await pg.screenshot({path:shot+n+'.png'})};
  await snap('1',()=>{const[p1,p2]=__p,dx=p2.cx-p1.cx,dy=p2.cy-p1.cy,l=Math.hypot(dx,dy);P.x=(p2.cx+dx/l*3-dy/l*5)*S;P.z=(p2.cy+dy/l*3+dx/l*5)*S;P.y=0;setTool('fr1');const e=eye();P.yaw=Math.atan2(e[0]-(p1.cx+p2.cx)/2*S,e[2]-(p1.cy+p2.cy)/2*S);P.pitch=-.16;doAim()});
  await snap('2',()=>{time+=150;P.pitch=-.3;P.yaw+=.25;doAim()});await snap('3',()=>{setTool('gun');P.yaw-=.25;P.pitch=-.05;doAim()})}
 console.log(errs.join('\n')||'no errors');await b.close();srv.close();process.exit(errs.length||r.some(x=>x.startsWith('FAIL'))?1:0)});
