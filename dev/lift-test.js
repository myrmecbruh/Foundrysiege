// conveyor lifts (since v2.23 only in saves from before it, where no ramp fits): every item gets on, rides one blade each, and comes off; a blocked lift waits; nothing is lost. usage: node dev/lift-test.js [game dir] [picture prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),pic=process.argv[3];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:pic?{width:900,height:900}:{width:300,height:200}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.addInitScript(()=>localStorage.setItem('fs-tut','skip'));await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>TXR.pend===0&&!document.getElementById('load'),{timeout:100000});await pg.click('#go');
 const r=await pg.evaluate(()=>{window.requestAnimationFrame=()=>0;evLifts=()=>{};const L=[],ok=(n,v)=>L.push((v?'ok   ':'FAIL ')+n);window.L_=L;{let t=0;while(t<3000&&skyState(t).day<.95)t+=5;window.SKY0=skyState(t)}tier=3;for(const k in IT)inv[k]=9999;waveT=raidT=1e9;time+=.5;
  window.run=s=>{for(let i=0;i<s*60;i++)step(1/60)};const run=window.run;
  // open ground, 11 x 11 tiles
  let s=null;for(let r=9;r<34&&!s;r++)for(let x=-r;x<r&&!s;x++)for(const sg of[1,-1]){const X=hq.x+x|0,Y=hq.y+r*sg|0;let k=Y>7&&Y<HH-8&&X>7&&X<HW-8;for(let i=-6;i<=6&&k;i++)for(let j=-6;j<=6;j++){const c=(Y+j)*W+X+i;if(grid.get(c)||rock.get(c)||ore.get(c))k=false}if(k){s=[X,Y];break}}
  const fr=(t,x,y,mods)=>{const f=place(t,x,y,0,true);f.ghost=false;f.wp=f.paid=1;for(const[k,vx,face]of mods)f.mods.push({k,vx,face,ghost:0,paid:1,wp:1,p:0,lift:vx[0][2]>0&&(k==='in'||k==='out')?1:0});frameCalc(f);return f};
  const belt=(lx,ly,d)=>place('belt',lx/2,ly/2,d,true),bay=[[0,0,2],[1,0,2],[0,1,2],[1,1,2]];
  // A: sends plates from 3 m up, east along a straight belt, up into B; second port turns off south through a corner; third drops onto a passing belt
  const X=s[0]-4,Y=s[1]-1,A=fr('fr5',X,Y,[['store',bay],['out',[[1,0,3]],0],['out',[[0,1,1]],1]]),Bf=fr('fr5',X+5,Y,[['store',bay],['in',[[0,0,3]],2],['in',[[1,1,2]],1]]);window.A=A;window.Bf=Bf;
  const lx0=X*2+2,ly0=Y*2;const row=[];for(let i=0;i<8;i++)row.push(belt(lx0+i,ly0,0));
  // corner: lane south of A's second port turns east, and the line ends in a turn up into B's south face
  const py=ly0+2;const c0=[];for(let i=0;i<11;i++)c0.push(belt(lx0-2+i,py,0));c0.push(belt(lx0-2+11,py,3));
  ok('belts laid',row.concat(c0).every(Boolean));A.st={fe:20,gear:20};render(time,.016);
  ok('turns are turns',!!curveOf(c0[0])&&!!curveOf(c0[11]));const all=()=>{let n=0;for(const f of[A,Bf]){n+=stN(f);for(const m of f.mods)if(m.lf)n+=m.lf.q.length}for(const q of row.concat(c0))if(q.it)n++;return n};
  let worst=9,clash=false,jump=0,off=0;const lp=new Map();let kept=true,rode=0;
  for(let i=0;i<60*22;i++){step(1/60);if(all()!==40)kept=false;for(const r of LFM.all){let pv=null;for(const q of r.L.q){const u=lfU(r,q);if(pv!==null)worst=Math.min(worst,pv-u);pv=u;const p=lfAt(r,u);if(p[2]>.3){rode++;const bl=((u-lfBase(r)-r.L.ph)%.25+.25)%.25;off=Math.max(off,Math.min(bl,.25-bl))}
     const o=lp.get(q);if(o)jump=Math.max(jump,Math.hypot(p[0]-o[0],p[1]-o[1],p[2]-o[2]));lp.set(q,p)}}}
  ok('no item lost or doubled on the way',kept);ok('all 40 items arrived ('+stN(Bf)+')',stN(Bf)===40);ok('items ride in the middle of a blade (worst '+(off*100).toFixed(1)+' cm off)',rode>100&&off<.005);ok('never two items on one blade (closest '+worst.toFixed(2)+')',worst>=.74);ok('items move smoothly (longest hop '+(jump*100).toFixed(1)+' cm a step)',jump<.12);
  // full speed: a saturated belt keeps its 120 a minute
  A.st={fe:200};Bf.st={};Bf.fx.cap=1e4;A.mods.find(m=>m.vx[0][2]===1&&m.k==='out').ko=1;frameCalc(A);Bf.fx.cap=1e4;run(6);const n0=stN(Bf);run(20);const rate=(stN(Bf)-n0)*3;ok('full belt speed ('+rate+' a minute)',rate>=112);
  // blocked: the lift waits with its items, and goes on when there is room
  Bf.fx.cap=stN(Bf);run(12);const li=Bf.mods.find(m=>m.k==='in'&&m.vx[0][2]===3).lf,n1=stN(Bf),q1=li.q.length,ph=li.ph;run(1);ok('a full machine stops the lift ('+q1+' items wait on it)',li.ph===ph&&stN(Bf)===n1);window.full=()=>{};Bf.fx.cap=1e4;run(8);ok('it goes on when there is room',stN(Bf)>n1+8);
  // blocked at the far end: the belt fills up, and items coming off the lift don't pile into the one in front
  {Bf.fx.cap=0;A.st={fe:60};run(25);const o=A.mods.find(m=>m.k==='out'&&!m.ko).lf,r=o.r,q=o.q[0],s=lfU(r,q)-r.p.end+r.p.q;ok('a full belt stops the lift with room between items ('+(row[0].p-s).toFixed(2)+' m)',!!row[0].it&&row[0].p-s>=.7);Bf.fx.cap=1e4;run(4)}
  const al=A.mods.find(m=>m.k==='out'&&!m.ko),m0=A.st.fe,k0=al.lf.q.length;modGrind(A,al);ok('taking the port apart puts its items back',A.st.fe===m0+k0);A.mods.push(al);A.mods.forEach(m=>m.ko=0);frameCalc(A);
  // onto a passing belt and from a router
  const C=fr('fr5',X+1,Y-4,[['store',bay],['out',[[0,1,3]],1]]),D=fr('fr5',X+4,Y-4,[['store',bay],['in',[[0,1,1]],1]]);window.C=C;const cy=(Y-4)*2+2,cx=(X+1)*2;for(let i=-2;i<6;i++)belt(cx+i,cy,0);place('split',(cx+6)/2,cy/2,0,true).ghost=0;C.st={am:12,rod:6};frameCalc(C);run(26);
  ok('drops onto a passing belt and climbs from a router ('+stN(D)+' of 18)',stN(D)===18);
  window.reload=()=>{A.st={fe:60,gear:60};C.st={am:30,rod:30};Bf.st={};D.st={}};reload();run(9);
  const sky=window.SKY0;skyState=()=>sky;if(typeof zapDraw==='function')zapDraw=()=>{};window.shot=(ex,ey,ez,tx,ty,tz)=>{P.x=ex;P.z=ez;P.y=0;const h=eye()[1];P.y=ey-h;P.yaw=Math.atan2(ex-tx,ez-tz);P.pitch=Math.atan2(ty-ey,Math.hypot(ex-tx,ez-tz));for(const e of document.body.children)if(e.tagName!=='CANVAS')e.style.visibility='hidden';render(time,.016);return gc.toDataURL('image/jpeg',.9)};window.O=[X*2,Y*2];return L});
 if(pic){const S={out:[6,2.2,-3.6,3,1.9,.4],foot:[4.2,1.3,-.6,2.6,.45,.5],up:[7.2,2.6,-2.2,9.5,2,.5],upfoot:[8,1.5,1.6,9.4,.5,.5],turn:[1.6,1.7,4.6,1,.7,2.3],turnup:[12.4,1.7,4.7,11.3,.8,2.4],drop:[1.6,2.2,-3,2.5,1.4,-5.6],router:[9.4,1.8,-3.2,8.5,.9,-5.6],top:[4.4,4.3,-.9,2.1,3.4,.5],all:[6,5,11,6,1,-1]};
  const only=process.argv[4];for(const k in S)if(!only||only.split(',').includes(k)){const d=await pg.evaluate(a=>shot(O[0]+a[0],a[1],O[1]+a[2],O[0]+a[3],a[4],O[1]+a[5]),S[k]);fs.writeFileSync(pic+k+'.jpg',Buffer.from(d.split(',')[1],'base64'))}}
 console.log(r.join('\n'));console.log(errs.join('\n')||'no errors');await b.close();srv.close();process.exit(errs.length||r.some(l=>l.startsWith('FAIL'))?1:0)});
