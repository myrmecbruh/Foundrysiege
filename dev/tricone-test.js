// the drill's tricone bit: runs out to the ore, its cones roll without slipping, draws in ghosts, knocked-out drills and wrecks. usage: node dev/tricone-test.js [game dir] [picture prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),out=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:800,height:600}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.addInitScript(()=>localStorage.setItem('fs-tut','skip'));await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{timeout:120000});await pg.waitForFunction(()=>TXR.pend===0&&!document.getElementById('load'),null,{timeout:100000});await pg.click('#go');
 const r=await pg.evaluate(()=>{window.requestAnimationFrame=()=>0;const L=[],ok=(n,v)=>L.push((v?'ok   ':'FAIL ')+n);for(const k in IT)inv[k]=9999;waveT=raidT=1e9;AQ.on=0;
  window.tcShot=(dx,dz,h,y)=>{const F=window.tcF;P.x=F.cx*S+dx;P.z=F.cy*S+dz;P.y=h;const e=eye();P.yaw=Math.atan2(e[0]-F.cx*S,e[2]-F.cy*S);P.pitch=Math.atan2(y+gY(F.cx*S,F.cy*S)-e[1],Math.hypot(e[0]-F.cx*S,e[2]-F.cy*S));render(window.tcT+=.03,.03)};
  const fin=f=>{f.ghost=false;f.wp=f.paid=1;for(const m of f.mods){m.ghost=0;m.paid=m.wp=1}frameCalc(f)},seen=f=>{const _p=txPut,G=[];txPut=(k,A,...r)=>{G.push([k,A.slice(),r]);_p(k,A,...r)};try{f()}finally{txPut=_p}return G};
  ok('pictures are there',txOK('tricone')&&txOK('stilts'));const n=nodes[0],F=window.tcF=place('miner',n[0],n[1],0);window.tcT=10;const m=F.mods.find(m=>m.k==='drill');
  let G=seen(()=>frame3(F,10)).filter(g=>g[0].startsWith('tricone'));ok('a ghost shows the bit ('+G.length+')',G.length===4);fin(F);P.x=F.cx*S-6;P.z=F.cy*S;
  const L0=[1,0,2,0],A=[1,0,0,0,0,1,0,1,0,F.x*S,3,F.y*S];let t=10;m.dep=0;for(let i=0;i<200;i++)drillPose(F,m,A,t+=.03,true,true,L0);ok('runs out to the ore ('+m.ext.toFixed(2)+' of '+m.dep.toFixed(2)+' m)',m.ext===m.dep&&m.dep>.8);
  const at=(A,v)=>[0,1,2].map(i=>A[9+i]+A[i]*v[0]+A[3+i]*v[1]+A[6+i]*v[2]);
  // the lowest point of a cone's widest part must hardly move over the rock, compared with the leg beside it
  const pose=t=>{const G=seen(()=>drillPose(F,m,A,t,true,true,L0));return G.find(g=>g[0]===TCK.c0)[1]},a0=pose(t),a1=pose(t+1e-4);let low=null;for(let i=0;i<360;i++){const v=[.24*Math.cos(i/57.3),.24*Math.sin(i/57.3),.33],p=at(a0,v);if(!low||p[1]<low.p[1])low={v,p}}
  const q=at(a1,low.v),sp=Math.hypot(q[0]-low.p[0],q[2]-low.p[2])/1e-4,R=Math.hypot(low.p[0]-A[9]-1,low.p[2]-A[11]-1);ok('cones roll: foot '+sp.toFixed(2)+' m/s, leg '+(R*TRC.SPIN).toFixed(2)+' m/s',sp<R*TRC.SPIN*.35);
  const G2=seen(()=>drillPose(F,m,A,t,true,true,L0)),b=G2.find(g=>g[0]===TCK.b)[1],sh=G2.filter(g=>[STK.t1,STK.t2,STK.t3].includes(g[0])).map(g=>{const a=g[1][10],h=a+.75*g[1][7];return[a,h]});
  ok('shaft has no gaps',sh.length===3&&sh[0][1]>3.8&&sh[0][1]<4&&sh[1][1]>sh[0][0]&&sh[2][1]>sh[1][0]&&b[10]+TRC.H>sh[2][0]);
  m.ko=true;G=seen(()=>frame3(F,t)).filter(g=>g[0].startsWith('tricone'));ok('a knocked-out drill keeps its bit ('+G.length+')',G.length===4);m.ko=false;
  P.x=F.cx*S-40;G=seen(()=>frame3(F,t)).filter(g=>g[0]===TCK.far);ok('far away: cones without studs',G.length===3);return L});
 const shot=async(n,f)=>{if(!out)return;await pg.evaluate(f);const u=await pg.evaluate(()=>{const c=document.querySelector('canvas');render(window.tcT,.001);return c.toDataURL('image/jpeg',.9)});fs.writeFileSync(out+n+'.jpg',Buffer.from(u.split(',')[1],'base64'))};
 await shot('_a',()=>{const m=tcF.mods.find(m=>m.k==='drill');tcF.npf=1;m.on=true;tcShot(-3.4,1.2,0,1.5)});await shot('_b',()=>{const m=tcF.mods.find(m=>m.k==='drill');m.ext=0;m.on=false;tcShot(-2.5,2.9,0,3.2)});
 const w=await pg.evaluate(()=>{const F=tcF;destroy(F);const w=[...wrecks.values()].find(w=>w.x===F.x&&w.y===F.y);P.x=F.cx*S-5;P.z=F.cy*S;render(tcT+=.1,.016);return !!(w&&w.vis&&w.vis.P.some(p=>p[0]===TCK.b))});r.push((w?'ok   ':'FAIL ')+'a wreck has the bit in it');await shot('_w',()=>tcShot(-3.6,1.5,0,1));
 console.log(r.join('\n'));console.log(errs.join('\n')||'no errors');await b.close();srv.close();process.exit(errs.length||r.some(l=>l.startsWith('FAIL'))?1:0)});
