// evolving enemies without classes: prices, buying, learning per point spent, smooth fading, bodies, saves, a real raid.
// usage: node dev/evolve-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1000,height:560}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:180000});
 const r=await pg.evaluate(async()=>{window.__stop=1;document.getElementById('go').click();paused=true;const o={},med=a=>a.sort((x,y)=>x-y)[a.length>>1],R2=v=>+v.toFixed(2);
  if(!nests.length)addNest();while(nests.length<2)addNest();const[A,B]=nests,fresh=()=>{for(const n of nests)delete n.ev;enemies=[];spawnQ=[]};
  const st=(g,a='')=>evStats(g,a);o.old=EV_OLD.map(g=>{const s=st(g);return[R2(s.cost),R2(s.hp),R2(s.spd),R2(s.dmg),R2(s.rate),R2(s.hr),R2(s.h),s.like,s.tall]});
  // every visible trait costs something, looks cost nothing
  const base=EV_OLD[0].slice();o.price=Object.fromEntries(EV_GN.map((k,i)=>{const lo=base.slice(),hi=base.slice();lo[i]=.1;hi[i]=.9;return[k,R2(st(hi).cost-st(lo).cost)]}));
  // ---- raids fought on paper: every enemy walks towards the HQ under steady fire from one weapon and bites once there
  const first=RAID.first,setT=T=>{RAID.first=T;RAID.home=0;TH.t=-9},home=RAID.home,raid=(n,src,T,dps)=>{const L=evBuy([n],T);for(const[t]of L)spawn(t,n);const F=enemies.slice();let fire=dps*L.length;for(let t=0;t<90&&enemies.length;t+=.5){let left=fire*.5;for(const e of enemies){if(e.dead)continue;const s=EN[e.t];e.w=(e.w||0)+s.spd*.5;e.near=Math.max(0,e.d0-e.w);if(e.near<=2)e.did=(e.did||0)+s.dmg/s.rate*.5;if(left>0&&e.near<14){const q=Math.min(left,20);left-=q;hurt(e,q,src)}}enemies=enemies.filter(e=>!e.dead)}
   for(const e of enemies)evScore(e,n.ev);const got=n.ev.obs.reduce((a,o)=>a+o.A,0);enemies=[];spawnQ=[];for(let i=0;i<240;i++)evFade(n.ev,1);n.ev.out=0;evPlan(n);return L};
  setT(30);waveN=3;
  const mean=(n,i)=>{const L=n.ev.next.filter(q=>!q.lab);return L.reduce((a,q)=>a+EN[q.t].g[i],0)/L.length},run=(src,k,N,f)=>{const m=[];for(let t=0;t<N;t++){fresh();for(let i=0;i<k;i++)raid(A,src,30,6);m.push(f(A))}return R2(med(m))};
  const PL=15,SP=14;
  // what counts how much
  {const f=place('belt',hq.x+12,hq.y+9,0,true),T=evNew(EV_OLD[0],''),e=()=>({t:T,fam:1,did:0}),bi=b=>{const q=e(),h=b.hp;b.hp=1e6;damage(b,10,q);b.hp=h;return q.did/10},d=e(),y=e();evDrone(d,{hp:5},10,15);hurtPlayer(10,y);P.hp=100;o.worth=[bi(hq),d.did/10,bi({t:'miner',hp:100,cx:hq.cx+20,cy:hq.cy,x:hq.x+20,y:hq.y}),bi(f),y.did/10].map(R2);destroy(f,true)}
  // whatever they find against a weapon, it takes more fire per Threat to bring them down after a while
  const tough=(n,src)=>{const L=n.ev.next.filter(q=>!q.lab),w=L.reduce((a,q)=>a+q.w,0);return L.reduce((a,q)=>a+q.w*EN[q.t].hp/EN[q.t][src]/EN[q.t].cost,0)/w};
  for(const src of['gun','arc']){const m=[];for(let t=0;t<7;t++){fresh();let a=0;for(let i=0;i<14;i++){raid(A,src,30,6);if(!i)a=tough(A,src)}m.push(tough(A,src)/a)}o[src]=R2(med(m))}
  // the memory of what killed them: plated ones took more fire from guns. That counts only for a family that guns kill, and nothing says that plates are the answer
  {const g=EV_OLD[0].slice(),h=g.slice();h[PL]=.9;const ob=(g,k,f)=>({t:null,g,a:'',W:10,A:4,K:{[k]:[10,f]}}),v=(k,x,y)=>({obs:[ob(g,k,x),ob(h,k,y)],mem:{}}),d=v=>R2(evGuess(h,'',v).s-evGuess(g,'',v).s);o.learn=[d(v('gun',300,600)),d(v('arc',300,300)),d(v('gun',600,300))]}
  // two kinds that both do well are both fed once there is Threat enough, one that does badly is not
  {const f=(a,b,T)=>{const c=[0,0];for(let i=0;i<15;i++){const z=EV_OLD[2].slice(),g=EV_OLD[0].slice(),v={obs:[{t:null,g,a:'',W:30,A:30*a},{t:null,g:z,a:'',W:30,A:30*b}],mem:{}},L=evPick(v,evRoom(T),T*.4,T).filter(q=>!q.lab);for(const q of L)c[evFar(q.g,q.a,g,'')<evFar(q.g,q.a,z,'')?0:1]+=q.w/15}return c.map(R2)};o.two=[f(1,.9,200),f(1,.1,200),f(1,.9,12)]}
  {const v={gen:5,fams:1,said:{lv:1,'armour plates':.1},obs:[]},g=EV_OLD[0].slice();g[PL]=.7;const said=[],_t=toast;toast=x=>said.push(x);v.next=[{t:evNew(g,''),s:1,w:1,f:1}];evTell({cx:hq.cx,cy:hq.cy-50,ev:v});toast=_t;o.tell=said}
  o.fams=[12,100,1000].map(T=>{fresh();setT(T);for(let i=0;i<4;i++)raid(A,'gun',T,6);return Math.max(...A.ev.next.map(q=>q.f||0))});setT(30);
  // does a point bring more after a while?
  {const g=[];for(let t=0;t<9;t++){fresh();let a=0,z=0;for(let i=0;i<14;i++){raid(A,'gun',30,6);const s=A.ev.obs;const f=s.reduce((q,x)=>q+x.A,0)/s.reduce((q,x)=>q+x.W,0);if(i<1)a=f;z=f}g.push(z/a)}o.better=R2(med(g))}
  // ---- kinds and cost of a raid
  o.buy=[6,12,40,300].map(T=>{fresh();setT(T);evPlan(A);const L=evBuy([A],T),c=L.reduce((a,[t])=>a+EN[t].cost,0);return[T,L.length,new Set(L.map(q=>q[0])).size,R2(c),R2(A.ev.bank)]});
  // ---- fading is smooth: many small steps equal one long one, and nothing jumps
  {const v={obs:[{W:8,A:4}],mem:{gun:0,arc:0,zap:0}},w=JSON.parse(JSON.stringify(v));v.obs[0].K={gun:[2,100]};w.obs[0].K={gun:[2,100]};for(let i=0;i<9000;i++)evFade(v,.1);evFade(w,900);o.fade=[R2(v.obs[0].W),R2(w.obs[0].W),R2(v.obs[0].K.gun[1])]}
  RAID.home=home;setT(first);fresh();
  // ---- armour in the real hurt()
  {const g=EV_OLD[0].slice();g[PL]=1;const p=evNew(g,'');g[PL]=0;g[SP]=1;const q=evNew(g,''),hit=(t,s)=>{spawn(t,A);const e=enemies.pop();e.hp=e.mhp=500;hurt(e,100,s);return R2(500-e.hp)};o.hit=[hit(p,'gun'),hit(p,'arc'),hit(p,'zap'),hit(q,'gun'),hit(q,'arc')]}
  {const q=place('belt',hq.x+9,hq.y+9,0,true),t=evNew(EV_OLD[0],'belts'),u=evNew(EV_OLD[0],'');o.app=[!!q,prefTarget({t,x:hq.x+12,y:hq.y+9})===q,prefTarget({t:u,x:hq.x+12,y:hq.y+9})===null]}
  // ---- a real raid through the game's own clock with bodies grown in time
  fresh();enemies=[];P.dead=1;waveN=3;RAID.first=12;for(let i=0;i<45;i++)step(1/30);const N=evUsed();for(let i=0;i<200&&[...N].some(t=>!FOE.K[t]);i++)await new Promise(r=>setTimeout(r,100));o.grown=[N.size,[...N].filter(t=>FOE.K[t]).length,!!EVD.wk];
  plan=[A];startWave();o.raid=[spawnQ.length,new Set(spawnQ.map(q=>q.t)).size];for(let i=0;i<40*30;i++){P.dead=1;hq.hp=hq.mhp;waveT=999;step(1/30)}const E=enemies.length;render(time,.03);for(const e of enemies.slice())hurt(e,1e6,'gun');render(time+.03,.03);for(let i=0;i<70;i++){P.dead=1;step(1/30)}o.real=[E,enemies.length,A.ev.obs.length,EF.dead.length,Object.keys(EN).length,Object.keys(FOE.K).length];
  // ---- saved and back
  startWave();for(let i=0;i<400;i++){P.dead=1;hq.hp=hq.mhp;step(1/30)}P.dead=0;const S1=svMake(),str=x=>JSON.stringify([x.world.nests,x.world.enemies,x.world.spawnQ,x.world.designs.map(d=>JSON.stringify(d)).sort()]);localStorage.setItem('fs-save1',JSON.stringify(S1));begin(svRead());paused=true;EF.dead=[];o.save=[str(svMake())===str(S1),S1.world.enemies.length,S1.world.designs.length,JSON.stringify(S1.world.nests.map(n=>n.ev)).length];
  // ---- a save from before: the three kinds with their old genes
  const old=JSON.parse(JSON.stringify(S1));delete old.world.designs;old.world.spawnQ=[];for(const n of old.world.nests)n.ev={id:1,gen:3,brood:[],pop:[],mem:{gun:0,arc:0,zap:0},pay:{},out:2,said:{shell:0,limb:0,app:''}};old.world.enemies.forEach((e,i)=>{e.t=['crawl','fly','brute'][i%3];e.g={shell:.5,limb:.2,app:'guns'}});localStorage.setItem('fs-save1',JSON.stringify(old));begin(svRead());paused=true;const n0=enemies.length;for(let i=0;i<60;i++)step(1/30);render(time,.03);for(const e of enemies.slice())hurt(e,1e6,'gun');startWave();for(let i=0;i<60;i++)step(1/30);o.oldsave=[n0,enemies.length+spawnQ.length];localStorage.removeItem('fs-save1');return o});
 const v=await pg.evaluate(()=>{const mk=g=>{const t=evNew(g,'');evBody(t,GROW.grow(evO(g)));return t},s=mk([.3,.2,.35,.5,.35,.3,.3,.75,.6,.35,.5,0,.5,0,0,0]),b=mk([.95,.9,.7,.75,.6,.15,0,.5,.45,.8,.35,0,.35,.6,0,.6]),l=mk([.5,.8,.5,.5,.2,.3,.7,0,.3,.2,.5,0,.7,0,.6,0]);
  return{old:enemies.concat(spawnQ).filter(e=>/^(crawl|fly|brute)$/.test(e.t)).length,vs:fgVoice(s),vb:fgVoice(b),vl:fgVoice(l),pr:[s,b,l].map(t=>EF_SET[t].pr),sounds:Object.values(EF_GR).every(g=>SFX['e_st_'+g.snd]),files:Object.keys(SFX).every(n=>!SFX[n].f||SFX[SFX[n].f]&&SFX[SFX[n].f].n>=SFX[n].n)}});
 console.log(JSON.stringify(r,null,0));
 ck('the old three get grown bodies',v.old===0,v.old);ck('voices follow the body',v.vb.eq.length>v.vs.eq.length&&v.vb.vol>v.vs.vol&&v.vs.legs&&!v.vl.legs&&v.vl.spike>0,v);ck('every ground has a step sound',v.sounds&&v.files,v);
 ck('the old three cost about what they did',r.old[0][0]>.75&&r.old[0][0]<1.25&&r.old[1][0]>2&&r.old[1][0]<3.5&&r.old[2][0]>3&&r.old[2][0]<5.5,r.old.map(q=>q[0]));
 ck('looks are free, the rest costs',['front','arch','splay'].every(k=>r.price[k]===0)&&['size','bulk','wing','jaw','arm','spike','plate','tail','legs'].every(k=>r.price[k]>0),r.price);
 ck('they get harder to bring down with guns and with arcs',r.gun>1.15&&r.arc>1.15,[r.gun,r.arc]);ck('learns from what killed them, and only from that',r.learn[0]>.2&&Math.abs(r.learn[1])<.15&&r.learn[2]<-.1,r.learn);ck('two good kinds are both fed, a bad one hardly',r.two[0][1]>.1&&r.two[1][1]<r.two[0][1]*.6,r.two);ck('the Anvil counts most, then drones, buildings, you',r.worth.join()==='4,2,1,0.5,0.4',r.worth);ck('tells the change as levels',/north fabricator: armour plates level \d → \d, jaws is new, level 4/.test(r.tell[0]),r.tell);ck('more families with more Threat',r.fams[0]<=4&&r.fams[1]>r.fams[0]&&r.fams[2]>r.fams[1]*1.5,r.fams);ck('a point brings more after 14 raids',r.better>1.15,r.better);
 ck('several designs a raid, never over budget',r.buy.every(q=>q[2]>=2&&q[3]<=q[0]+1e-6&&q[3]>q[0]*.7),r.buy);ck('results fade smoothly, half in 15 minutes',r.fade[0]===4&&r.fade[1]===4&&r.fade[2]===50,r.fade);
 ck('plates stop guns, spikes stop arcs',r.hit.join()==='40,100,100,100,35',r.hit);ck('an appetite for belts picks the belt',r.app.every(Boolean),r.app);ck('bodies are ready before the raid',r.grown[0]===r.grown[1]&&r.grown[2],r.grown);ck('a real raid is judged',r.real[1]===0&&r.real[2]>1&&r.real[3]>0,[r.raid,r.real]);ck('saved and back',r.save[0]&&r.save[2]>0,r.save);ck('older saves still play',r.oldsave[1]>0,r.oldsave);
 ck('no errors',!errs.length,errs.slice(0,3));await b.close();srv.close();console.log(fail?'FAIL':'PASS');process.exit(fail?1:0)});
