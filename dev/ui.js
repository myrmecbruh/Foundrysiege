// UI sweep: every tool + keys + every visible button/panel button, with live rendering. Reports errors.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const dir=path.resolve(process.argv[2]||'src'),vw=+(process.argv[3]||1280),vh=+(process.argv[4]||720),touch=process.argv[5]==='touch';
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await b.newPage({viewport:{width:vw,height:vh},hasTouch:touch,isMobile:touch});const errs=[];
 pg.on('pageerror',e=>errs.push('PAGE '+(e.stack||e.message).split('\n').slice(0,3).join(' | ')));pg.on('console',m=>{if(m.type()==='error'&&!m.text().includes('GL Driver'))errs.push('CON '+m.text())});
 await pg.goto(`http://localhost:${srv.address().port}/`);await pg.waitForTimeout(600);await pg.click('#go');await pg.waitForTimeout(400);
 const mark=async l=>{process.stdout.write(l.slice(0,12)+"; ");const n=errs.length;await pg.waitForTimeout(120);if(errs.length>n){console.log("\nERR @"+l+": "+errs.slice(n).join(" || "));errs.splice(n,0,"@ "+l)}};
 await pg.evaluate(()=>{for(const k of PARTS.concat(['am','ic']))inv[k]=999;tier=3});
 const ONLY=process.env.ONLY;const tools=await pg.evaluate(()=>TOOLS.slice());
 // every tool, aimed at several spots, with R/E/T and action press
 if(!ONLY)for(const t of tools.concat(['module','del','inspect','gun'])){
  for(const yaw of [0,3.1]){await pg.evaluate(([t,yaw])=>{setTool(t);P.yaw=yaw;P.pitch=-.5},[t,yaw]);
   for(const k of ['r','e','t'])await pg.keyboard.press(k);
   await pg.evaluate(()=>{try{actDown();actUp()}catch(e){throw e}});await mark('tool '+t+' yaw '+yaw)}}
 // module tool with each module, aimed at a fitted frame
 await pg.evaluate(()=>{const x=hq.x+6,y=hq.y;const f=place('fr4',x,y,0,true);if(f){f.ghost=0;f.hp=f.mhp||f.hp}window._f=f;P.x=(x+1)*S;P.z=(y+5)*S;P.yaw=Math.PI;P.pitch=-.3});
 if(!ONLY)for(const m of await pg.evaluate(()=>MODS.slice())){await pg.evaluate(m=>{setTool('module');modK=m;for(let i=0;i<5;i++){rotate();actDown();actUp()}},m);await mark('module '+m)}
 // keys 0-9 - =  q x f p `
 for(const k of '1234567890-=qxfp'.split(''))await pg.keyboard.press(k),await mark('key '+k);
 await pg.keyboard.press('p');
 // click every button in toolbar
 const btns=await pg.$$('#bar button, #bar [data-t], #bar > *');for(let i=0;i<btns.length;i++){await btns[i].click({force:true}).catch(()=>{});await mark('bar '+i)}
 for(const id of ['bD','bS','bP','bP'])await pg.click('#'+id,{force:true}).catch(()=>{}),await mark('btn '+id);
 // debug panel, each tab, every input/button
 await pg.keyboard.press('`');for(const tab of ['tabG','tabV','tabR']){await pg.click('#'+tab,{force:true}).catch(()=>{});await mark(tab);
  const ins=await pg.$$('#dbg input[type=range]');for(const el of ins){await el.evaluate(e=>{e.value=e.min;e.dispatchEvent(new Event('input',{bubbles:true}));e.value=e.max;e.dispatchEvent(new Event('input',{bubbles:true}))})}await mark(tab+' sliders max');
  const cs=await pg.$$('#dbg input[type=color], #dbg select, #dbg input[type=checkbox]');for(const el of cs)await el.evaluate(e=>{if(e.type==='checkbox')e.click();else{e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}});await mark(tab+' others')}
 await pg.click('#dbReset',{force:true}).catch(()=>{});await mark('dbReset');await pg.keyboard.press('`');
 // panels: select HQ, each building type, click every panel button
 const kinds=await pg.evaluate(()=>{const out=[];for(const t of ['miner','smelter','asm','gen','turret','press','pole','tesla','scrub','uplink','fr1','fr2','fr3','belt','split','wall']){let ok=0;for(let d=4;d<30&&!ok;d++)for(let a=0;a<12&&!ok;a++){const x=hq.x+Math.round(Math.cos(a)*d),y=hq.y+Math.round(Math.sin(a)*d);for(let yy=y-3;yy<y+3&&!ok;yy++)for(let xx=x-3;xx<x+3&&!ok;xx++){const b=place(t,xx,yy,0,true);if(b){b.ghost=0;ok=1;out.push(t)}}}}return out});
 for(const t of ['hq'].concat(kinds)){await pg.evaluate(t=>{const b=t==='hq'?hq:blds.filter(b=>b.t===t).pop();sel=b;infoB=b;lastInfo='';setTool('inspect')},t);await pg.waitForTimeout(150);
  await pg.evaluate(()=>{for(let pass=0;pass<2;pass++){const pb=[...document.querySelectorAll('#info button')];for(const el of pb){el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));el.click()}}});await mark('panel '+t)}
 await pg.evaluate(()=>{for(let i=0;i<90*3;i++)step(1/30)});await pg.waitForTimeout(2000);await mark('run');
 await pg.screenshot({path:process.argv[6]||'/tmp/claude-0/s/237687466956/scratchpad/ui.png'});
 console.log('tools',tools.length,'kinds',kinds.join(','));console.log(errs.length?errs.slice(0,25).join('\n'):'no errors');await b.close();srv.close()});
