// ---------- toolbar groups (v2.74): one button for each group, its tools in a row above the bar ----------
// The row holds the tools' own buttons, so what a button does, its cost, lock and hotkey stay where they were made. Hotkeys pick a nested tool directly.
// A new tool goes into a group by its key in TG.G. On a phone the row shows after a tap on the group until a tool is taken; elsewhere also as long as a tool of the group is in hand.
// Shapes of the frame, one button each
{const pic=()=>FRS.forEach(k=>tbPic(tbs[k],bmImg,BM_ICON.indexOf(k),BM_COLS));
 for(const k of FRS){const b=tbs[k]=mkTool(DEF[k].n.replace('Frame ',''),()=>{frShape=k;setTool(k)});b.querySelector('.k').innerHTML=costStr(DEF[k].cost)}
 if(bmImg.complete)pic();bmImg.addEventListener('load',pic);
 HOTBAR[1]=()=>{if(FR[tool])frShape=FRS[(FRS.indexOf(frShape)+1)%FRS.length];setTool(frShape)}}
const TG={open:null,on:null,row:document.createElement('div'),G:[
 {n:'Belts',hk:'1',k:['belt','split','junc','bmot','pipe']},
 {n:'Frame',b:frBtn,k:FRS},
 {n:'Structure',hk:'0',k:[...STL,'wall']}]};
TG.row.id='tray';document.body.appendChild(TG.row);
const tgOf=t=>TG.G.find(g=>g.k.includes(t))||null,tgCur=g=>g===tgOf(tool)?tool:g.b===frBtn?frShape:g.last;
for(const g of TG.G){g.last=g.k[0];
 if(!g.b){g.b=mkTool(g.n,null);const h=document.createElement('div');h.className='hk';h.innerHTML=KH(g.hk);g.b.appendChild(h);bar.insertBefore(g.b,g.n==='Belts'?frBtn:tbs.del)}
 g.b.classList.add('grp');g.b.setAttribute('aria-haspopup','true');
 g.row=document.createElement('div');g.row.className='trw';g.row.setAttribute('role','group');g.row.setAttribute('aria-label',g.n);for(const k of g.k){g.row.appendChild(tbs[k]);if(k==='belt')g.row.appendChild(evBtn)}TG.row.appendChild(g.row);
 g.b.onclick=()=>{if(tgOf(tool)===g){TG.open=TG.open===g?null:g;tgShow()}else{setTool(tgCur(g));TG.open=g;tgShow()}}}
// a group's button shows the tool it gives: its picture and name (the Frame button keeps its own)
function tgFace(){for(const g of TG.G){const c=tgOf(tool)===g;g.b.classList.toggle('on',c);if(c)g.last=tool;if(g.b===frBtn)continue;
 const s=tbs[g.last],v=g.b.querySelector('canvas'),w=s.querySelector('canvas');v.width=w.width;v.height=w.height;v.getContext('2d').drawImage(w,0,0);g.b.querySelector('.k').textContent=g.last==='belt'&&EVB.z>=0?EVB.z?'↑ '+EVB.z+' m up':'↓ ground':s.children[1].textContent}}
// which row is up; uiPlace() calls it and puts the panels above it. Returns the height it takes
function tgShow(){const g=!started||over||bm.open||BP.v>0||document.body.classList.contains('io')?null:TG.open||(SCR.ph?null:tgOf(tool));
 if(g!==TG.on){TG.on=g;document.body.classList.toggle('tr',!!g);for(const q of TG.G){q.row.style.display=q===g?'':'none';q.b.classList.toggle('up',q===g);q.b.setAttribute('aria-expanded',q===g)}TG.row.style.display=g?'block':'none'}
 if(!g)return 0;const w=TG.row.offsetWidth,m=g.b.offsetLeft-bar.scrollLeft+g.b.offsetWidth/2;lySet(TG.row,'bottom',bar.offsetHeight);lySet(TG.row,'left',Math.max(6,Math.min(SCR.W-w-6,m-w/2)));return TG.row.offsetHeight}
{const _s=setTool;setTool=function(t){const was=tool;_s(t);if(tgOf(t)!==TG.open||SCR.ph&&t!==was)TG.open=null;tgFace();if(started)uiPlace()};
 gc.addEventListener('pointerdown',()=>{TG.open=null},true);
 for(const i of[tbImg,stImg,bmImg])i.addEventListener('load',tgFace);
 // the tutorial points at a tool in a group: its group's button lights up too
 const _h=hud;hud=function(){_h();for(const g of TG.G)if(g.b!==frBtn)g.b.classList.toggle('tut',TUT.on&&g.k.some(k=>tbs[k].classList.contains('tut')))}}
tgFace();tgShow();
