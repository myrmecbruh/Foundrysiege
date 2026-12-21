// Sound player + zapper sounds. Usage: node dev/sound-test.js [dir=.] [player|zapper]   (needs playwright; NODE_PATH works)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'.'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg'};let drop='';
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e||(drop&&u.includes(drop))){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:[...(process.env.GPU?['--use-angle='+process.env.GPU]:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']),'--autoplay-policy=no-user-gesture-required']});let bad=0;
 const show=l=>{for(const[n,c,x]of l){if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(x===undefined?'':'  '+x))}};
 const url=`http://localhost:${srv.address().port}/`,open=async(pg)=>{pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));await pg.goto(url,{timeout:120000});await pg.evaluate(()=>document.getElementById('go').click());await pg.waitForFunction(()=>typeof SND!=='undefined'&&SND.ready,null,{timeout:60000})};
 const cx=await b.newContext({viewport:{width:320,height:200}});
 const player=async()=>{const pg=await cx.newPage();await open(pg);show(await pg.evaluate(async()=>{const out=[],ok=(n,c,x)=>out.push([n,!!c,x]),wait=t=>new Promise(r=>setTimeout(r,t));
   let total=0,have=0;for(const n in SFX)for(let i=0;i<SFX[n].n;i++){total++;if(SND.buf[n][i])have++}ok('every file loads',have===total,have+'/'+total);
   ok('context runs',SND.ctx.state==='running',SND.ctx.state);sndFrame();
   const seq=[];for(let i=0;i<40;i++){snd('z_hit_hard');seq.push(SND.last.z_hit_hard)}ok('no take twice running',seq.every((v,i)=>!i||v!==seq[i-1]));ok('all takes used',new Set(seq).size===4);
   for(const k in SFX)SFX[k]._m=SFX[k].max,SFX[k].max=0;for(let i=0;i<60;i++)snd('z_hit_hard');const live=()=>SND.voices.filter(v=>!v.dead).length;ok('voice limit',live()<=SND.max,live());
   SFX.t_hi=Object.assign({},SFX.z_shot,{pri:4});SND.buf.t_hi=SND.buf.z_shot;ok('danger sound still gets in',snd('t_hi'));ok('still within limit',live()<=SND.max,live());
   SFX.t_lo=Object.assign({},SFX.z_shot,{pri:0});SND.buf.t_lo=SND.buf.z_shot;ok('belt sound gives way',snd('t_lo')===null);for(const k in SFX)SFX[k].max=SFX[k]._m;
   ok('unknown name is quiet',snd('nope')===null);ok('far away is skipped',snd('z_hit_hard',{at:[P.x+200,0,P.z]})===null);
   paused=true;sndFrame();await wait(400);ok('pause silences the world',SND.bus.game.gain.value<.01,SND.bus.game.gain.value.toFixed(3));ok('menus keep their level',SND.bus.u.gain.value>.9);ok('no world sound while paused',snd('z_shot')===null);paused=false;sndFrame();await wait(400);ok('unpause brings it back',SND.bus.game.gain.value>.95);
   for(const n of['z_weld','z_mine']){sndLoop('x',n,true);const f=SND.buf[n][0];const d=f.getChannelData(0),R=f.sampleRate,e=Math.round(f._le*R),q=Math.round(f._ls*R);let mx=0;for(let k=q;k<e-1;k++)mx=Math.max(mx,Math.abs(d[k+1]-d[k]));ok(n+' loop joins cleanly',f._fit>.7&&Math.abs(d[e-1]-d[q])<=mx,'match '+f._fit.toFixed(4)+', '+(f._le-f._ls).toFixed(2)+' s');sndLoop('x',n,false)}
   $('bV').click();ok('panel opens',$('sndp').style.display==='block');const s=$('sndp').querySelector('[data-k=z]');s.value=30;s.dispatchEvent(new Event('input',{bubbles:true}));$('snMute').click();await wait(300);ok('mute is silent',SND.bus.all.gain.value<.01);
   Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));await wait(300);ok('hidden page is suspended',SND.ctx.state==='suspended');
   Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'));await wait(300);ok('back again',SND.ctx.state==='running');return out}));
  await pg.reload();show(await pg.evaluate(()=>[['settings survive a reload',SND.vol.z===.3&&SND.mute===true,SND.vol.z+' '+SND.mute]]));
  await pg.evaluate(()=>localStorage.setItem('fs-snd','{"vol":{"z":"loud","all":7},"mute":0'));await pg.reload();show(await pg.evaluate(()=>[['broken settings fall back',SND.vol.z===1&&SND.vol.all===.8&&!SND.mute]]));
  drop='z_ore';await open(pg);show(await pg.evaluate(()=>[['missing files stay quiet',SND.miss===3&&snd('z_ore')===null&&!!snd('z_shot'),'missing '+SND.miss]]));drop='';show([['no page errors (player)',!pg.errs.length,pg.errs.join(' | ')]]);await pg.close()};
 const zapper=async()=>{const pg=await cx.newPage();await open(pg);show(await pg.evaluate(async()=>{const out=[],ok=(n,c,x)=>out.push([n,!!c,x]),wait=t=>new Promise(r=>setTimeout(r,t));
   const at=(x,y,z)=>{const e=eye(),d=[x-e[0],y-e[1],z-e[2]];P.yaw=Math.atan2(-d[0],-d[2]);P.pitch=Math.atan2(d[1],Math.hypot(d[0],d[2]));doAim()},take=f=>{SND.log.length=0;for(const v of SND.voices)sndStop(v);f();return SND.log.filter(n=>!/pose|cable|tap/.test(n)).join(' ')},is=(n,g,w)=>ok(n,g===w,g);
   waveT=1e9;setTool('gun');enemies.length=0;const fly=started;let cx=0,cz=0;for(let r=0,fd=0;r<4000&&!fd;r++){const x=4+Math.random()*(W-8)|0,y=4+Math.random()*(H-8)|0;let free=1;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const k=(y+j)*W+x+i;if(grid[k]||rock[k]||ore[k]||(x+i<0)||(y+j<0)||x+i>=W||y+j>=H)free=0}if(free){cx=(x+.5)*S;cz=(y+.5)*S;fd=1}}
   P.x=cx;P.z=cz;P.y=0;at(cx+3,0,cz);is('ground',take(fire),'z_shot z_hit_hard');P.pitch=1.2;doAim();is('sky',take(fire),'z_shot');
   const nk=nests.slice();nests.length=0;enemies.push({t:'crawl',x:(cx+5)/S,y:cz/S,hp:900,mhp:900,ac:0,ox:0,oy:0,ph:0,hd:0,hit:0});at(cx+5,EH.crawl,cz);is('drone',take(fire),'z_shot z_hit_drone');enemies.length=0;nests.push(...nk);
   const N=nests[0];if(N){const hp=N.hp;P.x=N.cx*S+7;P.z=N.cy*S;at(N.cx*S,.6,N.cy*S);N.hp=1e6;is('fabricator',take(fire),'z_shot z_hit_fab');N.hp=hp}
   for(const t of['io','co','coal']){const nd=nodes.find(n=>ore[n[1]*W+n[0]]&&ore[n[1]*W+n[0]].t===t&&!grid[n[1]*W+n[0]]);if(!nd){ok('found '+t,false);continue}let hit=0;const nx=(nd[0]+.5)*S,nz=(nd[1]+.5)*S;for(let a=0;a<6.28&&!hit;a+=.4){P.x=nx+Math.cos(a)*6;P.z=nz+Math.sin(a)*6;P.y=0;at(nx,.4,nz);if(aim.hit&&!aim.b&&Math.abs(nd[0]-aim.cell[0])<=1&&Math.abs(nd[1]-aim.cell[1])<=1)hit=1}
    const k=ore[nd[1]*W+nd[0]].t;mineHits=0;is(t+' three hits',take(()=>{fire();fire();fire()}),`z_chip_${k} z_chip_${k} z_chip_${k} z_ore`)}
   // real held trigger from here on
   const hold=async t=>{acting=true;fireCd=0;await wait(t)},lp=()=>Object.keys(SND.loops).join(' ');P.hp=100;enemies.length=0;
   await hold(500);ok('mining loop runs',lp()==='mine',lp());paused=true;await wait(250);ok('pause ends it',lp()==='',lp());paused=false;await wait(350);ok('and it comes back',lp()==='mine',lp());P.dead=3;await wait(250);ok('death ends it',lp()==='',lp());P.dead=0;acting=false;await wait(350);
   P.x=cx;P.z=cz;P.y=0;const f=place('fr1',Math.floor(cx/S)+3,Math.floor(cz/S),0,true);f.paid=1;f.wt=1e4;at(f.cx*S,.6,f.cy*S);SND.log.length=0;await hold(600);ok('weld loop runs',lp()==='weld',lp()+' '+(aim.b&&aim.b.t));ok('weld strike',SND.log.filter(n=>n==='z_weld_on').length===1);actUp();await wait(450);ok('weld ends',lp()===''&&SND.log.filter(n=>n==='z_weld_off').length===1,SND.log.join(' '));
   await hold(400);setTool('belt');await wait(300);ok('tool swap ends loops',lp()==='',lp());ok('tool swap folds the tool',SND.log.includes('z_pose_build'));
   ok('zapper model is on',ZP.ok&&TXR.on);return out}));show([['no page errors (zapper)',!pg.errs.length,pg.errs.join(' | ')]]);await pg.close()};
 for(const t of process.argv[3]?[process.argv[3]==='zapper'?zapper:player]:[player,zapper])try{await t()}catch(e){bad++;console.log('FAIL crashed:',e.message.slice(0,600))}
 await b.close();srv.close();console.log(bad?'FAIL '+bad:'PASS');process.exit(bad?1:0)});
