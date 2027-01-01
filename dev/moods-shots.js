// pictures of what enemies do (99-moods.js). usage: node dev/moods-shots.js [game dir] [out prefix] [names,comma]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.'),out=process.argv[3]||'/tmp/mood_',only=process.argv[4];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch(),pg=await b.newPage({viewport:only==='visor'?{width:1120,height:630}:{width:800,height:600}});pg.on('pageerror',e=>console.log(e.stack));pg.on('console',m=>{if(/error|warning/.test(m.type())&&!/GL Driver|GPU stall/.test(m.text()))console.log(m.text().slice(0,400))});
 await pg.addInitScript(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=(r=>f=>window.__stop?0:r(f))(window.requestAnimationFrame.bind(window))});
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:180000});
 await pg.evaluate(()=>{window.__stop=1;window.__zd=zapDraw;zapDraw=()=>false;document.getElementById('go').click();enemies=[];spawnQ=[];CW.L=[];saveGame=()=>{};updEnemy=()=>{};P.hp=1e9;
  let s=null;for(let r=14;r<40&&!s;r+=2)for(let k=0;k<24&&!s;k++){const x=Math.floor(hq.cx+Math.cos(k*PI/12)*r),y=Math.floor(hq.cy+Math.sin(k*PI/12)*r);let g=true;for(let i=-6;i<=6&&g;i++)for(let j=-6;j<=6;j++){const c=(y+j)*W+x+i;if(rock.get(c)||ore.get(c)||grid.get(c)||plK(x+i,y+j)){g=false;break}}if(g)s=[x,y]}
  window.__C=s;const mk=(ch,a='')=>{const q=EV_OLD[0].slice();q[0]=.5;for(const k in ch)q[EV_GN.indexOf(k)]=ch[k];return evNew(q,a)};
  window.__put=(t,x,y,hd)=>{spawn(t,nests[0]);const e=enemies[enemies.length-1];e.x=__C[0]+x;e.y=__C[1]+y;e.hd=hd;e.cw=0;e.fam=1;return e};
  const _eu=evUsed;evUsed=a=>{const u=_eu(a);for(const k in __TT||{})u.add(__TT[k]);return u};window.__TT={};window.__TT={plain:mk({}),heal:mk({heal:1}),flee:mk({flee:.8}),pack:mk({pack:1}),dodge:mk({dodge:.9}),arm:mk({plate:.9})};P.x=__C[0]*S;P.z=__C[1]*S+3.6;P.y=0;const e=eye();P.yaw=Math.atan2(e[0]-__C[0]*S,e[2]-__C[1]*S);P.pitch=-.28;zapDraw=()=>{}});
 await pg.evaluate(N=>{hurt=()=>{};damage=()=>{};gun=()=>0;findTarget=()=>null;hqGun=()=>0;for(const t of N)evBody(__TT[t],GROW.grow(evO(EN[__TT[t]].g)))},[...new Set((only||'plain,heal,mend,flee,pack,dodge,arm').split(',').flatMap(n=>n==='mend'?['plain','heal']:n==='visor'?['plain']:[n]))]);
 const shots={plain:[],heal:[],mend:[],flee:[],pack:[],dodge:[],arm:[],visor:[]};
 for(const n in shots){if(only&&!only.split(',').includes(n))continue;const u=await pg.evaluate(async n=>{enemies=[];window.__tk=null;const run=k=>{for(let i=0;i<k;i++){spawnQ=[];enemies=enemies.filter(e=>Object.values(__TT).includes(e.t)&&Math.hypot(e.x-__C[0],e.y-__C[1])<4);if(window.__tk)__tk();P.hp=1e9;waveT=1e9;step(k>8?.1:1/30);enemies=enemies.filter(e=>Object.values(__TT).includes(e.t));render(time,1/30)}};
   const hpUp=e=>{e.hp=Math.min(e.mhp*.9,e.hp+e.mhp*.002)};
   if(n==='visor'){zapDraw=window.__zd;ZP.red=1;for(const[x,y,h]of[[-.9,-2.2,1.1],[.5,-3.2,1.4],[1.9,-1.8,1.9]])__put(__TT.plain,x,y,h);tool='gun';fire=()=>{};P.pitch=-.12}if(n==='plain')__put(__TT.plain,0,0,1.2);if(n==='heal'){const e=__put(__TT.heal,0,0,1.2);e.hp=e.mhp*.5;__tk=()=>hpUp(e)}
   if(n==='mend'){const a=__put(__TT.heal,-.95,-.9,.3),b=__put(__TT.plain,1,-.6,2.6);b.hp=b.mhp*.5;__tk=()=>hpUp(b)}
   if(n==='flee'){const e=__put(__TT.flee,0,0,4.2);e.hp=e.mhp*.5;e.bk=1;e.tk=[]}
   if(n==='pack'){for(const[x,y]of[[-1.6,-.4],[0,.3],[1.5,-.5],[.3,-2]])__put(__TT.pack,x,y,1.3)}
   if(n==='dodge'){const e=__put(__TT.dodge,-.5,0,1.5);run(6);e.dgx=1;e.dgy=.1;let k=0;__tk=()=>{if(k++<5){e.dg=.2;e.x+=.18}else e.dg=0}}
   if(n==='arm'){const e=__put(__TT.arm,0,0,1.2);run(6);e.hp-=1;e.hit=.05;__tk=()=>{};}
   const N={plain:3,visor:8,heal:14,mend:14,flee:16,pack:4,dodge:5,arm:3}[n];run(N);if(n==='pack')for(let i=0;i<60&&Math.sin(time*3.2+1.7)<.96;i++)run(1);render(time,.001);return gl.canvas.toDataURL('image/jpeg',.9)},n);fs.writeFileSync(out+n+'.jpg',Buffer.from(u.split(',')[1],'base64'))}
 await b.close();srv.close()});
