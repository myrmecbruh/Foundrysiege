// scripted playtest using player actions (aim + zapper + tools), no inventory cheats
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=require('path').resolve(process.argv[2]||'src'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await b.newPage({viewport:{width:1100,height:700}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${srv.address().port}/`);await pg.waitForTimeout(500);await pg.click('#go');await pg.waitForTimeout(300);
 const r=await pg.evaluate(()=>{const L=[],log=s=>L.push(Math.round(time)+"s "+s);try{paused=true;
  const look=(x,y,z)=>{const e=eye();P.yaw=Math.atan2(e[0]-x,e[2]-z);P.pitch=Math.atan2(y-e[1],Math.hypot(x-e[0],z-e[2]));doAim()};
  const run=s=>{for(let i=0;i<s*30;i++){step(1/30);}};
  const ironN=nodes.filter(n=>ore[n[1]*W+n[0]]&&ore[n[1]*W+n[0]].t==='io').sort((a,c)=>Math.hypot(a[0]-hq.cx,a[1]-hq.cy)-Math.hypot(c[0]-hq.cx,c[1]-hq.cy))[0];
  const cuN=nodes.filter(n=>ore[n[1]*W+n[0]]&&ore[n[1]*W+n[0]].t==='co').sort((a,c)=>Math.hypot(a[0]-hq.cx,a[1]-hq.cy)-Math.hypot(c[0]-hq.cx,c[1]-hq.cy))[0];
  log('start inv '+JSON.stringify({fe:inv.fe,cu:inv.cu})+' iron node '+Math.round(Math.hypot(ironN[0]-hq.cx,ironN[1]-hq.cy))+' tiles from HQ, copper '+Math.round(Math.hypot(cuN[0]-hq.cx,cuN[1]-hq.cy)));
  const G=l=>{hud();const g=document.getElementById('goal').textContent;log(l+' | TUT '+(TUT.on?TUT.i+1:'off')+' | '+g.slice(0,160))};
  const panelClick=(sel_)=>{sel=hq;infoB=hq;lastInfo='';renderInfo();const b=[...document.querySelectorAll('#info button')].find(x=>x.textContent.includes(sel_));if(!b){log('NO BUTTON '+sel_+' in '+[...document.querySelectorAll('#info button')].map(x=>x.textContent).join('|'));return}b.click()};
  G('start');
  P.x=(ironN[0]+.5)*S;P.z=(ironN[1]+3.5)*S;P.y=terrH(P.x,P.z);look((ironN[0]+.5)*S,.8,(ironN[1]+.5)*S);setTool('gun');
  for(let i=0;i<18;i++){fire();run(.17)}G('after 18 zaps');
  P.x=hq.cx*S;P.z=(hq.cy+4)*S;panelClick('Queue miner parts');log('queue '+wbQ.join(','));G('queued');run(60);G('after 60s crafting');
  panelClick('Take miner parts');log('pack '+JSON.stringify(pack)+' inv kit '+inv.kit);G('took');
  // frame over the iron node with the Frame tool
  frBtn.click();log('tool '+tool+' frBtn glow was '+frBtn.className);P.x=(ironN[0]+.5)*S;P.z=(ironN[1]+4)*S;P.y=terrH(P.x,P.z);look((ironN[0]+.5)*S,0,(ironN[1]+.5)*S);const sp=spec();actDown();actUp();
  const f=tutFrame();G('frame placed '+!!f+' spec '+JSON.stringify(sp)+' node '+ironN);
  if(f){setTool('gun');look(f.cx*S,1,f.cy*S);let k=0;while(f.ghost&&k<300){fire();run(.17);k++}G('frame welded in '+(k*.17).toFixed(0)+'s');
   // fit with the tutorial chips + a legal spot (out port faces the HQ side when possible)
   for(const mk of ['drill','power','out']){const bt=document.querySelector('#tut button[data-mk="'+mk+'"]');if(!bt){log('NO CHIP '+mk);continue}bt.click();
    const[nx,ny,nz]=fdim(f);let done=false;const want=Math.abs(hq.cx-f.cx)>Math.abs(hq.cy-f.cy)?(hq.cx>f.cx?0:2):(hq.cy>f.cy?1:3);
    for(const pass of [0,1])for(const o of MOD[modK].or){if(done)break;for(let x=0;x<nx&&!done;x++)for(let y=0;y<ny&&!done;y++)for(let z=0;z<nz&&!done;z++){const vx=o.map(v=>[v[0]+x,v[1]+y,v[2]+z]);let faces=[-1];if(MOD[modK].rule==='port'){faces=portFaces(f,vx[0]);if(modK==='out'&&pass===0)faces=faces.filter(q=>q===want)}if(modK==='fan')faces=[fanFace(f,vx)];
      for(const face of faces){if(!modFit(f,modK,vx,face)){f.mods.push({k:modK,vx,face,ghost:1,paid:0,wp:0,p:0});frameCalc(f);done=true;break}}}}
    log('fit '+mk+' (modK '+modK+', tool '+tool+') '+done)}
   G('fitted');setTool('gun');look(f.cx*S,1,f.cy*S);k=0;while(frameNeedsWork(f)&&k<400){fire();run(.17);k++}G('modules welded in '+(k*.17).toFixed(0)+'s pack '+JSON.stringify(pack));run(2);G('power npf '+f.npf);
   const o=f.fx.outs[0];if(o){const[sx,sy]=portLane(f,o);const prev=new Map(),Q=[[sx,sy]];prev.set(sy*LW+sx,-1);let end=null;
    while(Q.length){const[x,y]=Q.shift();for(let d=0;d<4;d++){const nx=x+DX[d],ny=y+DY[d];if(nx<0||ny<0||nx>=LW||ny>=LH)continue;const kk=ny*LW+nx,g=(ny>>1)*W+(nx>>1);if(prev.has(kk))continue;if(grid[g]===hq&&hqPort(x,y)>=0){end=[x,y,d];Q.length=0;break}if(grid[g]||rock[g]||ore[g])continue;prev.set(kk,y*LW+x);Q.push([nx,ny])}}
    if(end){let cur=end[1]*LW+end[0];const path=[];while(cur!==-1){path.push([cur%LW,cur/LW|0]);cur=prev.get(cur)}path.reverse();for(let i=0;i<path.length;i++){const[x,y]=path[i],nxt=path[i+1],dd=nxt?[0,1,2,3].find(q=>x+DX[q]===nxt[0]&&y+DY[q]===nxt[1]):end[2];place('belt',x/2,y/2,dd,true)}}
    G('belts laid '+!!end);for(let s=0;s<12&&TUT.on;s++)run(5);G('after belt run');log('fs-tut='+localStorage.getItem('fs-tut')+' toasts: '+[...document.querySelectorAll('.toast')].map(t=>t.textContent).slice(-2).join(' / '))}}
  return L.join('\n')
}catch(e){return L.join('\n')+'\nEXC '+e.stack}});console.log(r);console.log(errs.join('\n')||'no errors');await b.close();srv.close()});
