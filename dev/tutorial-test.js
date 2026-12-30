// scripted playtest of the whole tutorial (v1.50): zap ore → first miner → blueprint copy on the other ore → smelter → assembler → ammo into the HQ.
// Uses player actions (aim + Zapper + tools + tutorial buttons), no inventory cheats. Waves are held off so drones don't wreck the run.
// RULE: the tutorial must reflect every change to the game. If this test breaks after a change, update js/23-tutorial.js too.
// usage: node dev/tutorial-test.js [game dir] [map seed]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'.'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.glb':'model/gltf-binary'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await b.newPage({viewport:{width:1100,height:700}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${srv.address().port}/?all`,{waitUntil:'domcontentloaded',timeout:180000});await pg.waitForTimeout(500);await pg.evaluate(()=>{localStorage.removeItem('fs-tut');localStorage.removeItem('fs-bp')});await pg.reload({waitUntil:'domcontentloaded',timeout:90000});await pg.waitForTimeout(800);
 await pg.evaluate(n=>{const R=Math.random;if(n)Math.random=()=>(n+.5)/1e9;try{document.getElementById('go').click()}finally{Math.random=R}},+process.argv[3]||0);await pg.waitForTimeout(300);
 const r=await pg.evaluate(()=>{const L=[],log=s=>L.push(Math.round(time)+'s '+s);let fail=0;log('map seed '+mapSeed);try{paused=true;waveT=1e9;
  const look=(x,y,z)=>{const e=eye();P.yaw=Math.atan2(e[0]-x,e[2]-z);P.pitch=Math.atan2(y-e[1],Math.hypot(x-e[0],z-e[2]));doAim()};
  const run=s=>{for(let i=0;i<s*30;i++)step(1/30)};
  const tick=()=>{hud();return TUT.on?TUT_STEPS[TUT.i].t:'off'};
  const G=l=>{const st=tick();log(l+' | step '+(TUT.on?(TUT.i+1)+' '+st:'off')+' | '+document.getElementById('tut').textContent.slice(0,150))};
  const expect=(want,l)=>{const st=tick();if(st!==want){fail++;log('FAIL '+l+': expected step '+want+', at '+st)}};
  const dist=(n)=>Math.hypot(n[0]-hq.cx,n[1]-hq.cy);
  const nodeOf=t=>nodes.filter(n=>ore.get(n[1]*W+n[0])&&ore.get(n[1]*W+n[0]).t===t).sort((a,c)=>dist(a)-dist(c))[0];
  const ironN=nodeOf('io'),cuN=nodeOf('co');log('iron node '+Math.round(dist(ironN))+' tiles from HQ, copper '+Math.round(dist(cuN)));
  const goHQ=()=>{P.x=hq.cx*S;P.z=(hq.cy+4)*S;P.y=terrH(P.x,P.z)};
  const goTo=f=>{let best=null;for(let a=0;a<16;a++){const x=f.cx+Math.cos(a*PI/8)*4,y=f.cy+Math.sin(a*PI/8)*4,g=(y|0)*W+(x|0);if(x<1||y<1||x>=HW-1||y>=HH-1||grid.get(g)||rock.get(g))continue;const d=Math.hypot(x-hq.cx,y-hq.cy);if(!best||d<best[2])best=[x,y,d]}
   P.x=best[0]*S;P.z=best[1]*S;P.y=terrH(P.x,P.z);look(f.cx*S,1+(f.up||0),f.cy*S)};
  // craft what the ghosts still need, wait for the Rovers to bring it, then weld f with the Zapper
  const wait=(L,l)=>{let w=0;while(w<1500&&L.some(o=>!o.dead&&(CW_SELF[o.t]?o.ghost:Object.keys(ghostOwed(o)).length))){if(w%20===0&&!wbQ.length)craftMissing();run(1);w++}if(w>=1500){fail++;log('FAIL Dwarves did not finish '+l+': '+L.map(o=>cwState(o)).join('|').slice(0,300)+' '+JSON.stringify(CW.L.map(d=>[d._s,d.e,d.x|0,d.z|0])))}else if(w>5)log(l+': Rovers took '+w+' s')};
  const build=(f,l)=>{setTool('gun');wait([f],l);for(let tries=0;tries<4&&frameNeedsWork(f);tries++){goTo(f);let k=0;while(frameNeedsWork(f)&&k<500){fire();run(.17);k++}}
   if(frameNeedsWork(f)){fail++;log('FAIL '+l+' not finished, owed '+JSON.stringify(ghostOwed(f)))}};
  // belt routing over lanes: from a start lane to a goal(x,y) that returns the last belt's direction (or -1)
  let RES=new Set(),TAIL=new Set();const JG=[];const free=(x,y)=>{if(RES.has(y*LW+x)||TAIL.has(y*LW+x))return false;if(x<0||y<0||x>=HW*2||y>=HH*2)return false;const g=(y>>1)*W+(x>>1);return !(grid.get(g)&&!BELTY[grid.get(g).t])&&!rock.get(g)&&!ore.get(g)&&!LG.get(y*LW+x)};
  const route=(s,goal,l)=>{TAIL=new Set();if(goal.tail&&goal.tail.concat([goal.at]).every(q=>free(...q)))TAIL=new Set(goal.tail.map(q=>q[1]*LW+q[0]));else goal=goal.plain||goal;try{return route_(s,goal,l)}finally{TAIL=new Set()}};
  const route_=(s,goal,l)=>{const prev=new Map(),Q=[s];prev.set(s[1]*LW+s[0],-1);let end=null;if(!free(s[0],s[1])){fail++;log('FAIL '+l+': start lane blocked');return false}
   while(Q.length&&!end){const[x,y]=Q.shift();const d=goal(x,y);if(d>=0){end=[x,y,d];break}for(let q=0;q<4;q++){const nx=x+DX[q],ny=y+DY[q],kk=ny*LW+nx;if(prev.has(kk))continue;if(free(nx,ny)){prev.set(kk,y*LW+x);Q.push([nx,ny]);continue}
     // over a belt that runs across: a junction
     const o=LG.get(kk),fx=nx+DX[q],fy=ny+DY[q],fk=fy*LW+fx;if(o&&o.t==='belt'&&o.d%2!==q%2&&!RES.has(kk)&&!o.cv&&!o.sl&&free(fx,fy)&&!prev.has(fk)){prev.set(fk,y*LW+x);Q.push([fx,fy])}}}
   if(!l)return !!end;if(!end){fail++;log('FAIL '+l+': no route');return false}let cur=end[1]*LW+end[0];const p=[];while(cur!==-1){p.push([cur%LW,cur/LW|0]);cur=prev.get(cur)}p.reverse();if(goal.tail){p.push(...goal.tail);TAIL=new Set()}
   setTool('belt');for(let i=0;i<p.length;i++){const[x,y]=p[i],n=p[i+1],dd=n?[0,1,2,3].find(q=>Math.sign(n[0]-x)===DX[q]&&Math.sign(n[1]-y)===DY[q]):end[2];if(n&&Math.abs(n[0]-x)+Math.abs(n[1]-y)===2){const j=toJunc(LG.get((y+DY[dd])*LW+x+DX[dd]),false);if(!j||!j.ghost){fail++;log('FAIL no junction ghost')}else JG.push(j)}let w=0;while(!place('belt',x/2,y/2,dd,true)&&w<600){const e_=canPlace('belt',x/2,y/2,dd);if(e_&&!e_.startsWith('Need')){fail++;log('FAIL '+l+': belt blocked at '+x+','+y+': '+canPlace('belt',x/2,y/2,dd));break}run(5);w+=5}if(w)log(l+': waited '+w+'s for plates for belts')}setTool('gun');evConnect();for(const[Lb,r]of EVB.far){log('no ramp: '+JSON.stringify(r)+' '+Lb.map(b=>'>v<^'[b.d]+(b.cv?'c':'')+evIn(b)+(LG.get(b.ly*LW+b.lx)===b?'':'!')).join(' '))}log(l+': '+p.length+' belts'+(JG.length?', '+JG.length+' junction ghosts':''));JG.length=0;wait(blds.filter(b=>b.ghost&&CW_SELF[b.t]),l);return true};
  const toHQ=(x,y)=>{const i=hqPort(x,y);if(i>=0)return hqLanes()[i][2];for(let d=0;d<4;d++){const nx=x+DX[d],ny=y+DY[d];if(grid.get((ny>>1)*W+(nx>>1))===hq&&hqPort(nx,ny)>=0)return d}return -1};
  const toPort=(f,p)=>{const[px,py]=portLane(f,p),d=(p.face+2)%4;plain=(x,y)=>x===px&&y===py?d:-1,h=portH(f,p);if(!h)return plain;
   // a raised input: the belt climbs 1 m per metre, so its last lanes run straight at the port
   const at=[px-DX[d]*h,py-DY[d]*h],g=(x,y)=>x===at[0]&&y===at[1]?d:-1;g.at=at;g.plain=plain;g.tail=Array.from({length:h},(_,i)=>[at[0]+DX[d]*(i+1),at[1]+DY[d]*(i+1)]);return g};
  const runKeys=f=>{const g=toPort(f,f.fx.ins[0]);return(g.tail?[g.at,...g.tail]:[portLane(f,f.fx.ins[0])]).map(q=>q[1]*LW+q[0])};
  const outLane=f=>portLane(f,f.fx.outs[0]);
  const clickChip=sel=>{const bt=document.querySelector('#tut '+sel);if(!bt){fail++;log('FAIL no tutorial button '+sel);return}bt.click()};
  const fitChips=(f,ks,want)=>{for(const mk of ks){clickChip('button[data-mk="'+mk+'"]');const[nx,ny,nz]=fdim(f);let done=false;
    for(const pass of[0,1])for(const o of MOD[modK].or){if(done)break;for(let x=0;x<nx&&!done;x++)for(let y=0;y<ny&&!done;y++)for(let z=0;z<nz&&!done;z++){const vx=o.map(v=>[v[0]+x,v[1]+y,v[2]+z]);let faces=[-1];if(MOD[modK].rule==='port'){faces=portFaces(f,vx[0]);if(modK==='out'&&pass===0)faces=faces.filter(q=>q===want)}if(modK==='fan')faces=[fanFace(f,vx)];
     for(const face of faces){if(!modFit(f,modK,vx,face)){f.mods.push({k:modK,vx,face,ghost:1,paid:0,wp:0,p:0});frameCalc(f);done=true;break}}}}
    if(!done){fail++;log('FAIL fit '+mk)}}};
  const panel=(b,txt)=>{sel=b;infoB=b;lastInfo='';renderInfo();const bt=[...document.querySelectorAll('#info button')].find(x=>x.textContent.includes(txt));if(!bt){fail++;log('FAIL no panel button '+txt);return}bt.click()};
  const clickImp=()=>{const bt=document.querySelector('#info button[data-a="craft"][data-k="imp"]');if(!bt){fail++;log('FAIL no Imp on the bench')}else bt.click()};
  const spot=(t,d,near,ok)=>{let best=null;for(let y=2;y<HH-3;y++)for(let x=2;x<HW-3;x++){if(canPlace(t,x,y,d))continue;const[fw,fh]=fpOf(t,d);let clear=true;for(let j=y-2;j<=y+fh+1&&clear;j++)for(let i=x-2;i<=x+fw+1&&clear;i++)if(grid.get(j*W+i)||ore.get(j*W+i)||rock.get(j*W+i))clear=false;if(!clear||!ok(x,y))continue;const s=Math.hypot(x-near[0],y-near[1]);if(!best||s<best[2])best=[x,y,s]}return best};
  // ---- 1-3 by hand
  expect('mine','start');
  P.x=(ironN[0]+.5)*S;P.z=(ironN[1]+3.5)*S;P.y=terrH(P.x,P.z);look((ironN[0]+.5)*S,.8,(ironN[1]+.5)*S);setTool('gun');for(let i=0;i<18;i++){fire();run(.17)}G('18 zaps');
  goHQ();panel(hq,'Queue miner parts');run(60);G('60 s crafting');expect('rover','after crafting');{const d=CW.L[0];P.x=d.x+3;P.z=d.z;P.y=terrH(P.x,P.z);look(d.x,.55,d.z);setTool('gun');actDown();actUp();if(sel!==d){fail++;log('FAIL clicking a Rover opens nothing')}hud();sel=null}G('met a Rover');expect('frame','met a Rover');
  // ---- 4-9 first miner (iron)
  frBtn.click();P.x=(ironN[0]+.5)*S;P.z=(ironN[1]+4)*S;P.y=terrH(P.x,P.z);look((ironN[0]+.5)*S,0,(ironN[1]+.5)*S);actDown();actUp();const m1=tutFrame();G('frame placed '+!!m1);
  build(m1,'miner frame');G('frame welded');
  const wantHQ=f=>Math.abs(hq.cx-f.cx)>Math.abs(hq.cy-f.cy)?(hq.cx>f.cx?0:2):(hq.cy>f.cy?1:3);
  fitChips(m1,TUT_MODS,wantHQ(m1));G('fitted');build(m1,'miner modules');run(2);G('welded, npf '+m1.npf);
  route(outLane(m1),toHQ,'iron belt to HQ');for(let s=0;s<90&&tick()==='belt';s++)run(2);G('iron in HQ');expect('bp','after first belt');
  // ---- 10-12 blueprint copy on copper, belted to the HQ
  panel(m1,'Blueprint');G('saved, tool '+tool);
  const bt=tool;let d2=wantHQ({cx:cuN[0]+.5,cy:cuN[1]+.5});const m2=place(bt,cuN[0],cuN[1],m1.d,true);if(!m2){fail++;log('FAIL blueprint copy not placed: '+canPlace(bt,cuN[0],cuN[1],m1.d))}
  else{build(m2,'copper miner');run(2);G('copper miner npf '+m2.npf);route(outLane(m2),toHQ,'copper belt to HQ');for(let s=0;s<90&&tick()==='belt2';s++)run(2)}expect('imp','after copper into HQ');
  goHQ();sel=infoB=hq;lastInfo='';renderInfo();clickImp();for(let s=0;s<60&&tick()==='imp';s++)run(1);G('Imp made, '+CW.L.map(d=>d.k)+', plates '+inv.fe+' '+inv.cu);expect('tuf','Imp made');
  // ---- a turret between the HQ and where the raid comes from
  const hot=nests[0],hd=Math.hypot(hot.cx-hq.cx,hot.cy-hq.cy),tp=spot('fr1',0,[hq.cx+(hot.cx-hq.cx)/hd*11,hq.cy+(hot.cy-hq.cy)/hd*11],(x,y)=>Math.hypot(x-hq.cx,y-hq.cy)<14);const tu=place('fr1',tp[0],tp[1],0,true);build(tu,'turret frame');expect('tufit','turret frame welded');
  clickChip('button[data-lay="turret"]');G('laid out '+tu.mods.map(m=>m.k).join(','));build(tu,'turret modules');run(2);if(tick()!=='smf')expect('tuload','turret built');G('turret npf '+tu.npf);goHQ();pack={};hqAction('take','am');goTo(tu);setTool('gun');for(let k=0;k<20;k++){fire();run(.17)}G('turret ammo '+tu.st.am);expect('smf','turret loaded');log('ready '+Math.round(600-time)+' s before the first raid at 10:00, warning says "'+raidGuard()+'"');if(time>570||raidGuard()){fail++;log('FAIL no loaded turret before the first raid')}
  // ---- 13-15 smelter: tower between the miners, front toward the HQ
  const mid=[(ironN[0]+cuN[0])/2,(ironN[1]+cuN[1])/2],dS=wantHQ({cx:mid[0],cy:mid[1]});
  const sp=spot('fr5',dS,mid,(x,y)=>Math.hypot(x-hq.cx,y-hq.cy)<14&&Math.hypot(x-hq.cx,y-hq.cy)>8);const sm=place('fr5',sp[0],sp[1],dS,true);G('smelter frame at '+sp+' d'+dS);build(sm,'smelter frame');expect('smfit','smelter welded');
  clickChip('button[data-lay="smelter"]');G('laid out '+sm.mods.map(m=>m.k).join(','));build(sm,'smelter modules');run(1);expect('smweld','furnace has nothing to make yet');G('smelter stands still '+mUnset(sm,sm.mods.find(m=>m.k==='furnace')));setOpt(sm,'mk'+sm.mods.findIndex(m=>m.k==='furnace'),'plate');run(2);G('smelter npf '+sm.npf);expect('sm2','smelter built');
  // second smelter: blueprint copy two tiles to the side
  panel(sm,'Blueprint');const sbp=tool,side=(dS+1)%4;let sm2=null;for(const k of[2,-2,3,-3,4,-4]){sm2=place(sbp,sm.x+DX[side]*k,sm.y+DY[side]*k,sm.d,true);if(sm2)break}
  if(!sm2){fail++;log('FAIL second smelter not placed')}else{build(sm2,'second smelter');run(2);G('second smelter npf '+sm2.npf)}expect('asf','two smelters');
  // ---- assembler in front of the two smelters
  const so=outLane(sm),so2=sm2?outLane(sm2):so,ap=spot('fr4',dS,[((so[0]+so2[0])>>2)+DX[dS]*3,((so[1]+so2[1])>>2)+DY[dS]*3],()=>true);const as=place('fr4',ap[0],ap[1],dS,true);G('assembler frame at '+ap);build(as,'assembler frame');expect('asfit','assembler welded');
  clickChip('button[data-lay="asm"]');G('laid out '+as.mods.map(m=>m.k).join(','));build(as,'assembler modules');run(1);expect('asweld','assembler has nothing to make yet');setOpt(as,'mk'+as.mods.findIndex(m=>m.k==='arm'),'0');run(2);G('assembler npf '+as.npf+' recipe '+mOut(as,as.mods.find(m=>m.k==='arm')));expect('smfeed','assembler built');
  // ---- switch over: remove the belts to the HQ; output belts first (plates into the assembler, ammo to the HQ), then the ore belts
  for(const b of blds.filter(b=>b.t==='belt'))remove(b);run(.5);log('HQ stock after removing belts '+JSON.stringify({fe:inv.fe,cu:inv.cu}));
  const key=l=>l[1]*LW+l[0],out2=p=>[portLane(as,p)[0]+DX[p.face],portLane(as,p)[1]+DY[p.face]],I=as.fx.ins;
  // which smelter feeds which input: try both pairings
  const SMR=[sm,sm2].filter(Boolean).flatMap(runKeys); // keep the way into both smelters open, and (below) the second one's output, or the first belt can run across it
  let paired=false;for(const[a1,a2]of[[0,1],[1,0]]){const keep=blds.length;RES=new Set([key(portLane(as,I[a2])),key(out2(I[a2])),key(outLane(as)),...(sm2?[key(so2)]:[]),...SMR]);const ok1=route(outLane(sm),toPort(as,I[a1]),'plates smelter 1 → assembler');RES=new Set([key(outLane(as)),...SMR]);const ok2=sm2&&route(outLane(sm2),toPort(as,I[a2]),'plates smelter 2 → assembler');RES=new Set();if(ok1&&ok2){paired=true;break}fail=Math.max(0,fail-(ok1?0:1)-(ok2?0:1));for(const b of blds.filter(b=>b.t==='belt'))remove(b)}
  if(!paired){fail++;log('FAIL plates belts')}RES=new Set(SMR);route(outLane(as),toHQ,'ammo belt to HQ');
  // iron to the nearer smelter, copper to the other
  const near=(m,a,c)=>Math.hypot(m.cx-a.cx,m.cy-a.cy)<=Math.hypot(m.cx-c.cx,m.cy-c.cy);const[si,sc]=sm2&&!near(m1,sm,sm2)?[sm2,sm]:[sm,sm2];
  RES=new Set(runKeys(sc));route(outLane(m1),toPort(si,si.fx.ins[0]),'iron belt to its smelter');RES=new Set();if(m2&&sc)route(outLane(m2),toPort(sc,sc.fx.ins[0]),'copper belt to its smelter');
  for(let s=0;s<60&&tick()==='smfeed';s++)run(3);G('plates made '+JSON.stringify(TUT.pl));
  for(let s=0;s<60&&tick()==='asfeed';s++)run(3);G('ammo made '+TUT.am+' asm st '+JSON.stringify(as.st)+' smelters '+JSON.stringify(sm.st)+' '+JSON.stringify(sm2&&sm2.st));if(tick()!=='off')expect('ammo','first ammo');
  // ---- 21 ammo into the HQ
  for(let s=0;s<60&&tick()==='ammo';s++)run(3);G('ammo delivered '+TUT.amIn+', HQ ammo '+inv.am);if(!TUT.amIn){const o=outLane(as),R=[];let c=laneIn(...o,portH(as,as.fx.outs[0]))||LG.get(o[1]*LW+o[0]);const D=c=>c.t+'>v<^'[c.d]+evIn(c)+(c.sl||0)+(c.it||'')+(c.ghost?'g':'');for(let k=0;c&&k<60;k++){R.push(D(c));const n=laneNb(c,c.d);if(!n)R.push('next '+[LG.get((c.ly+DY[c.d])*LW+c.lx+DX[c.d]),...evLst(c.lx+DX[c.d],c.ly+DY[c.d])].map(q=>q?D(q):'-')+' '+canPlace('belt',(c.lx+DX[c.d])/2,(c.ly+DY[c.d])/2,c.d));c=n}log('ammo line '+o+' port '+portH(as,as.fx.outs[0])+' face '+as.fx.outs[0].face+' up '+evLst(...o).map(D)+': '+R.join(' ')+' feeds '+[0,1,2,3].map(d=>{const n=laneNb(LG.get(o[1]*LW+o[0])||evLst(...o)[0],d);return n?D(n):'-'}))}
  // ---- a router ghost in the ammo belt, a branch to the turret
  expect('tufeed','ammo delivered');{const inP=tu.fx.ins[0],port=portLane(tu,inP);const run_=[];let c=laneIn(...outLane(as),portH(as,as.fx.outs[0]));let cd=c?c.d:0;while(c&&(c.t==='belt'||c.t==='junc')&&run_.length<200){/* straight on through junctions */if(c.t==='belt')cd=c.d;run_.push(c);c=laneNb(c,cd)}let ok=false;
   for(const q of run_.slice(1,-1)){if(q.t!=='belt'||q.sl||q.lv)continue;const sides=[1,3].map(k=>(q.d+k)%4).map(d=>[q.lx+DX[d],q.ly+DY[d]]).filter(l=>free(...l)&&route(l,toPort(tu,inP)));if(!sides.length)continue;const it0=!!q.it;setTool('split');const g=act(q.x,q.y,true);if(!g||!g.ghost||g.und===undefined){fail++;log('FAIL router is no ghost');break}
    const n0=TUT.amIn;run(20);if(!(TUT.amIn>n0)){fail++;log('FAIL the belt stopped at the router ghost')}wait([g],'router');if(g.ghost){fail++;log('FAIL router not welded')}
    ok=route(sides[0],toPort(tu,inP),'router to turret');break}
   if(!ok){{const R=11,o=[];for(let y=port[1]-R;y<=port[1]+R;y++){let l='';for(let x=port[0]-R-8;x<=port[0]+R+8;x++){const b=LG.get(y*LW+x),e=evLst(x,y)[0],g=grid.get((y>>1)*W+(x>>1));l+=x===port[0]&&y===port[1]?'P':b?(b.t==='belt'?(b.sl?'/':'>v<^'[b.d]):'+'):e?(e.sl?'/':'='):g?(g===hq?'H':'#'):rock.get((y>>1)*W+(x>>1))?'r':ore.get((y>>1)*W+(x>>1))?'o':'.'}o.push(l)}log('turret port P:\n'+o.join('\n'))}fail++;log('FAIL no branch to the turret')}}for(let s=0;s<60&&tick()==='tufeed';s++)run(3);G('turret fed');
  // ---- coal into the HQ, over relays if it is far; the last step's rods are given
  expect('coal','turret fed');{const cn=nodeOf('coal');log('coal '+Math.round(dist(cn))+' tiles from the HQ, '+supply+'/'+demand+' MW');const m3=place(bt,cn[0],cn[1],m1.d,true);if(!m3){fail++;log('FAIL coal miner: '+canPlace(bt,cn[0],cn[1],m1.d))}else{build(m3,'coal miner');run(2);log('coal miner npf '+m3.npf);if(!(m3.npf>0))log('needs relays');route(outLane(m3),toHQ,'coal belt to HQ');for(let s=0;s<90&&tick()==='coal';s++)run(2);log('after coal '+supply+'/'+demand+' MW')}}
  expect('goal','coal in the HQ');deliv.rod=10;G('rods');
  if(TUT.on){fail++;log('FAIL tutorial still on')}log('fs-tut='+localStorage.getItem('fs-tut')+' | last toast: '+[...document.querySelectorAll('.toast')].map(t=>t.textContent).slice(-1).join(''));
  log(fail?fail+' FAILURES on map '+mapSeed+' (maps are random: "no route" can be the script\'s own path finding)':'PASS: tutorial finished in '+Math.round(time)+' game seconds');return L.join('\n')
 }catch(e){return L.join('\n')+'\nEXC '+e.stack}});console.log(r);console.log(errs.join('\n')||'no errors');await b.close();srv.close();if(errs.length||!/PASS: /.test(r))process.exitCode=1});
