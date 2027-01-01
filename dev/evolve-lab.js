// What fabricators breed against one weapon, raid by raid, on paper (the same raids as evolve-test.js). Prints means over several runs.
// usage: node dev/evolve-lab.js [game dir] [weapon] [raids] [runs] [Threat] [code to run first]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1000,height:560}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'&&!/GL Driver/.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:180000});
 const A_=process.argv;await pg.evaluate(a=>{window.__a=a},[A_[3]||'gun',+A_[4]||24,+A_[5]||4,+A_[6]||30,A_[7]]);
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
  if(window.__a[0]==='body'){const t0=performance.now();let b=0;for(let i=0;i<12;i++){const g=evKid(EV_OLD.map(g=>({g,a:'',s:1})),true).g,r=GROW.grow(evO(g));const w=x=>{if(ArrayBuffer.isView(x))b+=x.byteLength;else if(x&&typeof x==='object')Object.values(x).forEach(w)};w(r)}return{rows:[],ms:[(performance.now()-t0)/12,b/12/1e6]}}
  const[src,N,M,T,code]=window.__a;if(code)(0,eval)(code);setT(T);waveN=3;const sum=Array.from({length:N},()=>[]);let ms=0;
  for(let m=0;m<M;m++){fresh();for(let i=0;i<N;i++){const t0=performance.now();raid(A,src,T,6);ms=Math.max(ms,performance.now()-t0);const L=A.ev.next.filter(q=>!q.lab),w=L.reduce((a,q)=>a+q.w,0),g=k=>L.reduce((a,q)=>a+q.w*EN[q.t].g[EV_GN.indexOf(k)],0)/w,c=L.reduce((a,q)=>a+q.w*EN[q.t].hp/EN[q.t][src==='arc'?'arc':'gun']/EN[q.t].cost,0)/w,W=A.ev.obs.reduce((a,o)=>a+o.W,0),G=A.ev.obs.reduce((a,o)=>a+o.A,0);
   sum[i].push([c,G/W,g('size'),g('bulk'),g('plate'),g('spike'),g('dodge'),L.length,Math.max(...L.map(q=>q.f)),A.ev.next.length])}}
  o.rows=sum.map((r,i)=>[i+1,...r[0].map((_,k)=>R2(r.reduce((a,q)=>a+q[k],0)/r.length))]);o.ms=Math.round(ms);return o});
 console.log('raid fire-per-Threat result size bulk plate spike dodge designs families all');for(const q of r.rows)if(q[0]<3||q[0]%4===0)console.log(q.join('\t'));console.log('slowest raid and plan',r.ms,'ms',errs.slice(0,2));await b.close();srv.close();process.exit(0)});
