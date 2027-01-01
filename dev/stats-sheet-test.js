// the user's stats sheet: as it is nothing changes, edited numbers reach the running game, mistakes keep the built-in number and are named, and it survives Excel.
// usage: node dev/stats-sheet-test.js [game dir]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const dir=path.resolve(process.argv[2]||'.');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch();let fail=0;const ck=(l,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'FAIL ')+l+(x!==undefined?' ['+JSON.stringify(x)+']':''))};
 const pg=await b.newPage({viewport:{width:1000,height:560}}),errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.addInitScript(()=>localStorage.setItem('fs-tut','skip'));await pg.goto(`http://localhost:${srv.address().port}/?built`,{waitUntil:'domcontentloaded',timeout:120000});await pg.waitForFunction(()=>typeof GT!=='undefined'&&GT.on&&typeof TXR!=='undefined'&&TXR.pend===0&&!document.getElementById('load'),null,{timeout:150000});
 const text=fs.readFileSync(path.join(dir,'balance/game_stats.csv'),'utf8');
 const o=await pg.evaluate(text=>{const o={},real=[...GT.bad];o.first=real;o.miss=GT.L.filter(r=>!new Set(esRows(text).map(q=>q.slice(0,3).map(esKey).join('|'))).has(gtId(r))).map(gtId);
  // the same with built-in numbers everywhere, so the user's own edits don't matter here
  const q=s=>/[",]/.test(s=String(s))?'"'+s+'"':s,mk=(ed={})=>'Group,Thing,Stat,Value\n'+GT.L.map(r=>[r.g,r.th,r.st,ed[r.th+', '+r.st]??r.def].map(q).join(',')).join('\n');
  const snap=()=>JSON.stringify([MOD,DEF,TUR,BAL,CWT,WB,REC,PRESS,FURN,TIERS,GR,EQ_L,LB_C,BS,RELAY_R,HQ_R].map(x=>x));
  document.getElementById('go').click();paused=true;gtUse(mk());const base=snap();o.same=[GT.bad.length,GT.ch.size];
  gtUse(mk({'Gun mount, Damage':80,'Gun mount, Reach':50,'Gun mount, Cost':'2 motors + 1 Steel','Furnace, Plates':60,'You, Health':200,'Anvil, Health':6000,'Dwarf, Speed':20,'Conveyor, Speed':240,'Power relay, Reach':20,'Armour, Health':500,'Frame 1x1x1, Health':300}));
  place('fr1',hq.x+10,hq.y,0,true);const fr=blds[blds.length-1];
  o.ed=JSON.parse(JSON.stringify({bad:GT.bad,dmg:TUR.gun.dmg,R:TUR.gun.R,cost:MOD.gun.cost,preset:DEF.turret.cost,d:MOD.gun.d.slice(-70),sm:BAL.smelt,hp:P.hp,hq:[hq.hp,hq.mhp],v:CWT.rover.v,BS,RELAY_R,arm:modMax({k:'armor'}),fr:fr&&fr.mhp}));
  gtUse(mk({'Gun mount, Damage':'lots','Gun mount, Cost':'2 bananas','Rod, Makes':1.5,'Furnace, Plates':-4}).replace('Player,You,Jump','Player,You,Jmp'));o.bad=[...GT.bad];o.back=[TUR.gun.dmg,{...MOD.gun.cost},BAL.smelt];o.card=(document.getElementById('gsbad')||{}).textContent;
  gtUse('\uFEFF'+mk().replace(/"Recipe, /g,'"Recipe, ').split('\n').map(l=>l.replace(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/g,';').replace(/(\d)\.(\d)/g,'$1,$2')).join('\r\n'));o.excel=[GT.bad.slice(0,4),GT.ch.size];
  gtUse(null);o.none=snap()===base;gtUse(mk());o.again=snap()===base;gtUse(text);return o},text);
 ck('the sheet as it is has nothing to complain about',!o.first.length,o.first);ck('it has every row (else: node dev/stats-sheet.js .)',!o.miss.length,o.miss);ck('built-in numbers change nothing',o.same[0]===0&&o.same[1]===0,o.same);
 const e=o.ed;ck('edits reach the game',!e.bad.length&&e.dmg===80&&e.R===25&&JSON.stringify(e.cost)==='{"motor":2,"steel":1}'&&e.preset.motor===2&&e.preset.steel===1&&e.sm===60&&e.hp===200&&e.hq[0]===6000&&e.hq[1]===6000&&e.v===20&&e.BS===4&&e.RELAY_R===20&&e.arm===500&&e.fr===300,e);
 ck('the description says so',/Changed in your sheet: damage 80/.test(e.d),e.d);ck('mistakes keep the built-in number and are named',o.bad.length===6&&o.back[0]===50&&o.back[1].motor===1&&o.back[2]===15&&/lots/.test(o.card+o.bad.join()),o.bad);
 ck('saved by a European Excel',!o.excel[0].length&&o.excel[1]===0,o.excel);ck('no sheet: the built-in game, and back again',o.none&&o.again);ck('no errors',!errs.length,errs);await b.close();srv.close();process.exit(fail?1:0)});
