// Tipping a module, future power range, slopes, the arm, routers. usage: node dev/batch-test.js [game dir] [picture]
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1100,height:680}});pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:90000});await pg.waitForFunction(()=>!document.getElementById('load'),null,{timeout:150000});await pg.evaluate(p=>{localStorage.setItem('fs-tut','skip');window.PIC=p},process.argv[4]||0);await pg.evaluate(()=>document.getElementById('go').click());await pg.waitForTimeout(500);
 const o=await pg.evaluate(async()=>{paused=true;const o={};const spot=t=>{for(let r=6;r<16;r++)for(let a=0;a<90;a++){const x=Math.round(hq.cx+Math.cos(a/14)*r),y=Math.round(hq.cy+Math.sin(a/14)*r);if(!canPlace(t,x,y,0)){const f=place(t,x,y,0,true);if(f)return f}}};
  const done=f=>{f.ghost=0;f.paid=1;f.wp=1;for(const m of f.mods){m.ghost=0;m.paid=1;m.wp=1}frameCalc(f);return f};
  const ok=(n,c,x)=>{console.log(c?'ok':'BAD',n,JSON.stringify(x));o[(c?'ok   ':'FAIL ')+n]=c?1:x};CW.L=[];enemies=[];nests=[];waveT=1e9;const draw=async n=>{for(let k=0;k<n;k++){render(time,.02);await new Promise(r=>setTimeout(r,60))}};
  const hold=k=>{modK=k;modRot=0;setTool('module');uiPlace();return[flipB.style.display!=='none',flipB.children[1].textContent,/tips it over/.test($('hint').innerHTML)]};
  const d=hold('drill'),f=hold('furnace'),i=hold('in');ok('a drill can be tipped: button and hint',d[0]&&d[1]==='Tip'&&d[2],d);ok('a furnace stays upright: neither',!f[0]&&!f[2],f);ok('a port: neither',!i[0]&&!i[2],i);hold('drill');const PIC=+(window.PIC||0);const r0=modRot;flipB.onclick();ok('the button tips it',modRot!==r0,[r0,modRot]);
  // a blueprint with a relay: its future range, in blue
  if(PIC===2||!PIC){P.x=hq.cx*S+22;P.z=hq.cy*S;P.yaw=-Math.PI/2;P.pitch=-.22;setTool('pole');OPT.res=.6;await draw(3);const s=spec();ok('future range of a pole in reach',pwFut.length===1&&PT.nf>10&&PT.ok,[pwFut.length,PT.nf,s&&s.x]);if(!PIC){P.x=hq.cx*S+90;await draw(2);ok('none where it would not link',!pwFut.length,pwFut.length);P.x=hq.cx*S+22}}
  // liquid metal on a ramp
  if(PIC===3){let b=null;for(let x=-90;x<90&&!b;x+=1)for(let z=-90;z<90&&!b;z+=1){const X=hq.cx*S+x*2,Z=hq.cy*S+z*2,g=(gY(X+1.5,Z)-gY(X-1.5,Z))/3,h=(gY(X,Z+1.5)-gY(X,Z-1.5))/3,G=Math.hypot(g,h);if(G>.3&&G<.8&&plK(Math.floor(X/S),Math.floor(Z/S))!==1)b=[X,Z,g/G,h/G,G]}
   ok('a slope',!!b,b);setTool('gun');const[x,z,g,h]=b;LQ.L=[{x:x/S,y:z/S,n:30,at:-9,h:0,f:0}];P.x=x-h*5;P.z=z+g*5;P.y=0;const e=eye(),dx=x-e[0],dz=z-e[2];P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(gY(x,z)-e[1],Math.hypot(dx,dz));efSp('stain','fl',[x,.016,z],[0,0,0],1.6,[1,1,1],.8,1e3,false);await draw(2);for(const q of ZH.sp)q.t=q.t0;await draw(2)}
  // the arm: all the way off screen, also with the backpack held out
  if(!PIC||PIC===4){setTool('gun');P.pitch=0;await draw(2);const a=ZP.end;paused=false;bpToggle();for(let k=0;k<60&&!(ZP.pose==='carry'&&ZP.t>=1&&BP.o>=1);k++)await draw(1);ok('the arm reaches the end of its curve, off screen',a===1&&ZP.end===1&&ZP.pose==='carry',[a,ZP.end,ZP.pose,BP.want,BP.v]);await draw(2)}
  // a router: in from the edge, out from the middle
  if(!PIC||PIC===5){BP.want=false;BP.v=BP.o=0;let X=hq.cx+8,Y=0,r=null,p=null,n=null;for(let y=hq.cy-9;y<hq.cy+9&&!n;y+=1){const at=(t,i)=>{const b=place(t,X+i*.5,y,0,true);return b};Y=y;p=at('belt',0);r=p&&at('split',.5*2);n=r&&at('belt',1*2)}
   const c={t:'split',cx:5,cy:5,d:0,td:0,p:0,lv:0,b:0},a=spPos(c);c.p=1;const m=spPos(c);ok('into the router from its edge to the middle',a[0]===4.75&&m[0]===5&&m[2]>a[2],[a,m]);
   const t={_rt:[5,5,.62,.3],iv:.3,p:0},u=spOut(t,[5.25,5],.25);t.p=.3;const v=spOut(t,[5.4,5],.25);t.p=.6;const w=spOut(t,[5.55,5],.25);ok('out of the middle onto the belt',u[0]===5&&v[0]>5&&v[0]<5.4&&w[0]===5.55&&!t._rt,[u,v,w])}
  // right-click, and the heat mining leaves on ore
  if(!PIC||PIC===6||PIC===7){const rc=el=>!el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true})),I=document.createElement('input');document.body.append(I);ok('no browser menu on the game or its panels, only in a text field',rc(gc)&&rc(document.body)&&rc($('hint'))&&!rc(I));I.remove()}
  if(!PIC||PIC===6){OPT.res=PIC?.8:.4;const nd=nodes.filter(n=>ore.get(n[1]*W+n[0])).sort((a,b)=>Math.hypot(a[0]-hq.cx,a[1]-hq.cy)-Math.hypot(b[0]-hq.cx,b[1]-hq.cy))[0];setTool('gun');P.x=nd[0]*S+1;P.z=nd[1]*S+5;P.y=0;P.yaw=0;P.pitch=-.35;enemies=[];waveT=1e9;paused=false;MF.ht=[];
   for(let k=0;k<14&&!(MF.ht[0]&&MF.ht[0].h>.09);k++){P.x=nd[0]*S+1;P.z=nd[1]*S+5;P.yaw=.05*Math.sin(k/9);P.pitch=-.35;doAim();if(k>3){fire();ZP.ft=performance.now()/1000}await draw(1)}const h=MF.ht.map(q=>+q.h.toFixed(2)),m=Math.max(0,...h);ZP.ft=-9;await draw(2);const h2=Math.max(0,...MF.ht.map(q=>q.h));ok('ore under the beam gets hot, then cools',m>.06&&h2<m&&h2>0,[ZP.kind,h,h2])
   if(PIC){for(const q of MF.ht)q.h=1;const q=MF.ht[0];if(q)for(let i=1;i<5;i++)MF.ht.push({p:[q.p[0]-i*.2,q.p[1],q.p[2]],h:1-i*.2,rot:i});OPT.res=1;await draw(1);paused=true}}
  if(PIC===7){const f=done(spot('fr4'));P.x=f.cx*S+3.4;P.z=f.cy*S+3.4;P.y=0;P.yaw=Math.atan2(3.4,3.4);P.pitch=-.05;OPT.res=1;await draw(4)}
//NEXT
  return o});for(const k in o)console.log(k,o[k]===1?'':JSON.stringify(o[k]));if(process.argv[3])await pg.screenshot({path:process.argv[3]});await b.close();srv.close();process.exit(Object.keys(o).some(k=>k[0]==='F')?1:0)});
