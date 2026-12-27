// modules that rise out of the frame (v2.97): tucked away and up when they should, always over their frame, turrets hold their fire until they are up. usage: node dev/popup-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),shot=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1100,height:620}}),errs=[];
 pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&!/GPU stall|GL Driver|swiftshader/i.test(m.text()))errs.push(m.text())});
 let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' '+JSON.stringify(x):''))};
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>window.__hold?0:r(c);const p=performance.now.bind(performance);performance.now=()=>window.__now??p()});
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load')&&ZH.ok,null,{timeout:120000});
 const r=await pg.evaluate(()=>{
  window.__hold=1;document.getElementById('go').click();window.__now=performance.now();const o={};tier=3;P.hp=1e9;enemies=[];spawnQ=[];waveT=1e9;tod0=.2-time/GRS.daylen;
  const free=(X,Y,w,h)=>{for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){const c=(Y+j)*W+X+i;if(grid.get(c)||rock.get(c)||ore.get(c)||Math.abs(gY((X+i)*S,(Y+j)*S)-gY(X*S,Y*S))>.02)return false}return true};
  let s=null;for(let r=28;r<76&&!s;r++)/* out of reach of the HQ's own guns */for(let k=0;k<r*6&&!s;k++){const a=k/(r*6)*6.283,X=Math.round(hq.cx+Math.cos(a)*r),Y=Math.round(hq.cy+Math.sin(a)*r);if(free(X,Y,20,9))s=[X,Y]}
  o.spot=s;if(!s)return o;
  const put=(t,x,y,mods)=>{const f=place(t,x,y,0,true);f.ghost=0;f.paid=1;f.hp=f.mhp;for(const[k,c,cd]of mods)f.mods.push({k,vx:c.map(v=>canon(f,...v)),face:cd?cdir(f,cd):-1,p:0});for(const m of f.mods){m.ghost=0;m.paid=1}frameCalc(f);return f};
  const top=[[0,0,1],[1,0,1],[0,1,1],[1,1,1]],pw=['power',[[1,0,0]],'back'],sh=(k,dx,dy,dz)=>MOD[k].v.map(v=>[v[0]+dx,v[1]+dy,v[2]+dz]),F=window.F={};
  ['gun','flame','radar','bay','bed'].forEach((k,i)=>F[k]=put('fr1',s[0]+i*2,s[1]+1,[pw,[k,top]]));
  F.relay=put('fr1',s[0]+10,s[1]+1,[pw,['relay',[[1,1,1]]]]);F.arc=put('fr2',s[0]+1,s[1]+4,[pw,['arc',sh('arc',0,1,0)]]);F.dish=put('fr4',s[0]+5,s[1]+4,[pw,['dish',sh('dish',0,0,0)]]);F.mid=put('fr2',s[0]+9,s[1]+4,[pw,['gun',top.map(v=>[v[0],v[1]+1,1])]]);
  window.M=k=>F[k].mods.find(m=>puIs(m));window.PWR=1;powerStep=(dt,sup)=>{for(const b of blds)b.npf=PWR;return{sup,dem:0}};moveTo=()=>{};bite=()=>{};win=()=>{};updEnemy=()=>{};
  const foe=(b,dx,dy)=>{spawn('crawl',{cx:b.cx+dx,cy:b.cy+dy});const e=enemies[enemies.length-1];e.x=b.cx+dx;e.y=b.cy+dy;e.hp=e.mhp=1e6;return e};
  window.tick=(n,dt=1/30)=>{for(let i=0;i<n;i++){__now+=dt*1000;step(dt)}};window.pic=()=>{render(time,.0333);return gl.canvas.toDataURL('image/jpeg',.92)};
  const P_=()=>Object.fromEntries(Object.keys(F).map(k=>[k,+puP(F[k],M(k)).toFixed(2)])),each=f=>Object.fromEntries(Object.keys(F).map(k=>[k,f(k)]));
  // where every corner of every part is, for any pose: over the frame, and below its top while tucked
  const bytes=b=>new DataView(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer),V={},corners=(d,off,n)=>{const a=[];for(let j=0;j<n;j++)a.push([0,2,4].map(q=>d.getInt16(off+j*16+q,true)/8192));return a};
  {const d=bytes(PUB64);PUM.forEach(([t,off,n],i)=>{V[PU.V[i]]=corners(d,off,n)});const g=bytes(TXB64);for(const i of[1,2])V['gun'+i]=corners(g,...TXM.gun.m[i])}
  const draw=(f,put)=>{const o=txPut;for(const k in TXR.q)TXR.q[k].n=0;txPut=(...a)=>{put(...a);o(...a)};try{frame3(f,time)}finally{txPut=o}};
  const reach=k=>{const f=F[k],[nx,ny,nz]=fdim(f),x0=f.x*S,z0=f.y*S;let side=1e9,top=-1e9;draw(f,(key,A)=>{const v=V[key];if(!v||key.startsWith('puframe'))return;for(const p of v){const x=A[0]*p[0]+A[3]*p[1]+A[6]*p[2]+A[9]-x0,y=A[1]*p[0]+A[4]*p[1]+A[7]*p[2]+A[10],z=A[2]*p[0]+A[5]*p[1]+A[8]*p[2]+A[11]-z0;side=Math.min(side,x,z,nx-x,ny-z);top=Math.max(top,y-nz)}});return[+side.toFixed(3),+top.toFixed(3)]};
  // without power
  PWR=0;tick(150);o.dark=P_();o.rDark=each(reach);
  // power, nothing to do
  PWR=1;F.gun.st.am=50;F.mid.st.am=50;F.flame.st.resin=20;tick(120);o.idle=P_();
  // an enemy comes near, then into reach: up first, then fire
  {const E=foe(F.gun,9,0),h=E.hp;let n=0;while(E.hp===h&&n<200){tick(1);n++}o.first=[+(n/30).toFixed(2),puP(F.gun,M('gun'))]}
  enemies=[];const A1=foe(F.flame,3,-3),A2=foe(F.arc,-5,1),A3=foe(F.mid,8,3);F.dish.st.ic=30;M('bed').cr=Object.keys(CROP)[0];M('bay').dr.e=1;drPick=()=>({x:F.bay.cx+3,y:F.bay.cy-6,n:6,at:0});drTake=(b,m)=>{m.dr.s='give';m.dr.a=0;return true};
  {const u=frameUpd;frameUpd=function(b){u.apply(this,arguments);if(b===F.bed)M('bed').on=true}}o.far=null;o.low=1e9;for(let i=0;i<120;i++){tick(1);if(i%5===0)for(const k in F){const q=reach(k);o.low=Math.min(o.low,q[0]);if(q[0]<0)o.far=[k,q,P_()[k]]}}
  o.up=P_();o.rUp=each(reach);o.hit=[A1.hp<1e6,A2.hp<1e6,A3.hp<1e6];o.drone=M('bay').dr.s;
  // turrets turn all the way round, aim high and low
  o.turn={};for(const k of['gun','flame','mid']){const f=F[k],m=M(k);let lo=1e9;for(let a=0;a<6.28;a+=.4)for(const t of[-.7,0,.8]){f.ang=a;f.pit=t;if(k==='flame')Object.assign(fltS(m),{ang:a,pit:t,last:time});for(let i=0;i<30;i++)draw(f,()=>{});lo=Math.min(lo,reach(k)[0])}o.turn[k]=+lo.toFixed(3)}
  // and while they are still on their way up, whatever they aim at
  o.half={};{const _p=puP;let q=1;puP=(b,m)=>m.k==='gun'||m.k==='flame'?(puS(m).w=true,puS(m).p=q):_p(b,m);for(const k of['gun','flame','mid']){const f=F[k],m=M(k);let lo=1e9,at=0;for(q=.05;q<1;q+=.05)for(const a of[.8,2.4,3.9,5.5]){f.ang=a;if(k==='flame')Object.assign(fltS(m),{ang:a,last:time});for(let i=0;i<12;i++)draw(f,()=>{});const v=reach(k)[0];if(v<lo){lo=v;at=q}}o.half[k]=[+lo.toFixed(3),+at.toFixed(2)]}puP=_p}
  o.err=[FLT.err,MF.err];return o});
 if(!r.spot){console.log('no free spot');process.exit(2)}
 const all=(o,f)=>Object.entries(o).every(([k,v])=>f(v,k));
 ck('tucked away without power',all(r.dark,v=>v===0),r.dark);ck('  and nothing sticks out (side, above the top)',all(r.rDark,v=>v[0]>=0&&v[1]<=.01),r.rDark);
 ck('with power only radar and relay are up',all(r.idle,(v,k)=>v===(k==='radar'||k==='relay'?1:0)),r.idle);ck('the gun is up before it fires (seconds)',r.first[1]>.97&&r.first[0]<2,r.first);
 ck('all up when active',all(r.up,v=>v===1),r.up);ck('  over the frame all the way',!r.far&&r.low>=0,[r.low,r.far]);console.log('     side and height when up',JSON.stringify(r.rUp));
 ck('flame, arc and a gun in the middle of a long frame hit',r.hit.every(Boolean),r.hit);ck('the drone left',r.drone!=='dock',r.drone);ck('turrets stay over the frame in every direction',all(r.turn,v=>v>=0),r.turn);
 ck('  and on their way up',all(r.half,v=>v[0]>=0),r.half);
 if(shot){
  await pg.evaluate(()=>{window.aimCam=t=>{const e=eye();P.yaw=Math.atan2(e[0]-t[0],e[2]-t[2]);P.pitch=Math.atan2(t[1]-e[1],Math.hypot(t[0]-e[0],t[2]-e[2]))}});
  const cam=async(n,k,dx,dy,h)=>{const u=await pg.evaluate(([k,dx,dy,h])=>{const f=F[k];P.x=f.cx*S+dx;P.z=f.cy*S+dy;P.y=h;aimCam([f.cx*S,fdim(f)[2]*.8+gY(f.cx*S,f.cy*S),f.cy*S]);return pic()},[k,dx,dy,h]);fs.writeFileSync(`${shot}-${n}.jpg`,Buffer.from(u.split(',')[1],'base64'))};
  await pg.evaluate(()=>{enemies=[];for(const f of[F.gun,F.mid]){f.tgt=null;f.pit=0;f.ang=1}tick(3)});
  for(const[n,k,...a]of[['row','radar',1,-9,1],['row2','bed',2,-7,2.2],['long','dish',3,11,2],['arc','arc',-6,4,1.2]])await cam('up-'+n,k,...a);
  for(const k of['gun','flame','radar','bay','bed','relay','arc','dish','mid'])await cam('one-'+k,k,2.6,k==='arc'||k==='dish'||k==='mid'?5.2:-3.6,k==='dish'?3:1.6);
  await pg.evaluate(()=>{PWR=0;M('bay').dr.s='dock';tick(220)});for(const[n,k,...a]of[['row','radar',1,-9,1],['row2','bed',2,-7,2.2],['long','dish',3,11,2]])await cam('in-'+n,k,...a)}
 ck('no errors',!errs.length&&r.err.every(e=>!e),[errs.slice(0,4),r.err]);await b.close();srv.close();process.exit(fail?1:0)});
