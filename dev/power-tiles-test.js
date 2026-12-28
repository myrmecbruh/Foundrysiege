// v2.09: power range tile by tile while building. usage: node dev/power-tiles-test.js [game dir] [screenshot prefix]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'.'),out=process.argv[3],T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await b.newPage({viewport:{width:1000,height:560}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error'||/markers|bloom off|power tiles/.test(m.text()))errs.push(m.text())});
 let bad=0;const ok=(c,l,x)=>{console.log((c?'ok   ':'FAIL ')+l+(x===undefined?'':' ['+JSON.stringify(x)+']'));if(!c)bad++};
 await pg.goto(`http://localhost:${srv.address().port}/?all&built`,{waitUntil:'commit'});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:170000});
 await pg.evaluate(()=>{localStorage.setItem('fs-tut','skip');window.requestAnimationFrame=()=>0;$('go').click();waveT=1e9;tier=3;window.draw=()=>{doAim();hud();VMD.k=VMD.m?1:0;render(time,.3)}});
 const set=await pg.evaluate(()=>{pack={};affordP=()=>true;payParts=()=>null;const at=(x,y)=>{const f=place('fr1',x,y,0,true);if(!f)return null;f.ghost=0;f.paid=1;f.hp=f.mhp;f.mods=[];frameCalc(f);return f},add=(f,k,v)=>{f.mods.push({k,vx:[v],face:k==='power'?portFaces(f,v)[0]:-1,ghost:0,paid:1,wp:1,p:0});frameCalc(f)};P.x=P.z=-500;
  // a relay near the edge of the HQ's range, then a frame that needs power in the relay's range
  for(let k=0;k<64;k++){const c=Math.cos(k*PI/32),s=Math.sin(k*PI/32),q=r=>[Math.round(hq.cx+c*r/S),Math.round(hq.cy+s*r/S)],a=at(...q(31));if(!a)continue;const b=at(...q(40));if(!b){destroy(a,true);continue}add(a,'relay',[0,0,1]);add(b,'drawer',[0,0,0]);window.__={a,b,c,s};pnetT=0;step(.02);return{a:a.npf>0,b:b.npf>0}}return null});
 ok(set&&set.a&&set.b,'relay and frame stand and have power',set);
 // every tile must say what the network itself says: put a real frame there that needs power, or has a relay in each of its corners in turn, and ask buildNets
 const chk=(x,z,rel)=>pg.evaluate(([dx,rel])=>{const{b,c,s}=__;P.x=(b.cx+c*dx)*S;P.z=(b.cy+s*dx)*S;tool=rel?'module':'fr1';modK=rel?'relay':'drill';PT.t=-1e9;PT.sig='';ptScan();const n=[0,0,0];let bad=0,tot=0,ids=[...PT.tiles];
   for(let i=0;i<ids.length;i+=rel?9:5){const[k,st]=ids[i],[x,y]=k.split(',').map(Number),f=mk('fr1',x,y,0);frameInit(f,null);f.hp=1;let on=0;blds.push(f);for(const v of SLAB){f.mods=[{k:rel?'relay':'drawer',vx:[v],face:0,p:0}];frameCalc(f);buildNets();if(pnets.some(N=>N.hq&&N.frames.has(f)))on++}blds.pop();n[st]++;tot++;if(st!==(on===4?2:on?1:0))bad++}pnetT=0;step(.02);return{bad,tot,none_part_all:n}},[x,rel]);
 const c1=await chk(0,0,false);ok(!c1.bad&&c1.none_part_all[0]>0&&!c1.none_part_all[1]&&c1.none_part_all[2]>0,'tiles agree with the power network (frame)',c1);const c2=await chk(0,0,true);ok(!c2.bad&&c2.none_part_all[2]>c1.none_part_all[2]*.4,'tiles agree with the power network (relay)',c2);
 const go=(d,h,back)=>pg.evaluate(([d,h,back])=>{const{b,c,s}=__;P.x=(b.cx+c*(d-back)-s*4)*S;P.z=(b.cy+s*(d-back)+c*4)*S;P.y=h;const e=eye(),X=(b.cx+c*d)*S,Z=(b.cy+s*d)*S;P.yaw=Math.atan2(e[0]-X,e[2]-Z);P.pitch=Math.atan2(gY(X,Z)-e[1],Math.hypot(X-e[0],Z-e[2]))},[d,h,back]);
 const shot=async n=>{const r=await pg.evaluate(()=>{draw();return{n:PT.n,own:PT.fn,ok:PT.ok,gl:gl.getError()}});if(out)await pg.screenshot({path:out+n+'.png'});return r};
 await go(3,0,8);await pg.evaluate(()=>setTool('gun'));ok(await pg.evaluate(()=>!ptOn()),'nothing with the Zapper in hand');
 await pg.evaluate(()=>setTool('fr2'));const s1=await shot('1_frame');ok(s1.n>0&&s1.own>0&&s1.ok&&!s1.gl,'frame in hand: tiles and its own footprint',s1);
 await go(9,0,8);await pg.evaluate(()=>setTool('fr3'));await shot('2_frame_out');
 await go(0,14,12);await pg.evaluate(()=>setTool('fr1'));await shot('3_above');
 await pg.evaluate(()=>{setTool('module');modK='drill'});ok((await shot('4_module')).n>0,'module in hand');
 await pg.evaluate(()=>{setTool('gun');viewSet('power')});const s5=await shot('5_view');ok(s5.n>0&&!s5.own&&!s5.gl,'Power view shows them too',s5);
 await pg.evaluate(()=>{viewSet('')});ok(await pg.evaluate(()=>!ptOn()),'gone again');
 const ms=await pg.evaluate(()=>{const o=pwSources;const a=[];for(let i=0;i<150;i++)a.push({relay:true,p:[P.x+(i%15-7)*8,P.z+(i/15-5)*8]});pwSources=()=>o().concat(a);tool='fr1';PT.sig='';PT.t=-1e9;const t=performance.now();ptScan();const r=performance.now()-t;pwSources=o;tool='gun';return Math.round(r)});ok(ms<120,'time to work out the tiles with 150 relays, ms',ms);
 ok(!errs.length,'no errors',errs.slice(0,3));await b.close();srv.close();process.exit(bad?1:0)});
