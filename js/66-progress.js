// ---------- production progress bars (v1.71) ----------
// One bar for each module that makes something: over the machine you look at, and in its panel. The HQ workbench gets one in its panel and in the ghost list.
// what module m of frame b is making, or null if it makes nothing
function pgItem(b,m){if(m.ghost||m.ko)return null;switch(m.k){
 case 'drill':{const o=drillOre(b,m);return o?o.t:null}
 case 'furnace':if(FURN[b.fu])return b.fu;return(m.ck||(b.st.co&&!b.st.io?'co':'io'))==='co'?'cu':'fe'
 case 'press':return b.pr;case 'drawer':return 'wire';case 'arm':return REC[b.ar||0].out}return null}
function drillOre(b,m){for(const v of m.vx){const o=ore.get((b.y+(v[1]>>1))*W+b.x+(v[0]>>1));if(o)return o}return null}
const pgList=b=>b.mods&&!b.ghost&&b.fx?b.mods.map((m,i)=>({m,i,k:pgItem(b,m)})).filter(q=>q.k):[];
// the panels redraw only when their text changes, so a bar is an empty shell there and its fill is set every frame
// how full a bar is: the piece in work, or while it waits for parts how many of them are there
function pgVal(b,m){const r=!m.on&&pressIn(b,m);if(r){let a=0,t=0;for(const i in r){t+=r[i];a+=Math.min(r[i],b.st[i]||0)}if(a<t)return a/t}return m.p||0}
const pgBar=id=>`<span class="pgb" data-pg="${id}"><i></i></span>`;
function pgFill(){for(const e of document.querySelectorAll('.pgb')){const id=e.dataset.pg,m=id==='wb'?null:infoB&&infoB.mods&&infoB.mods[+id],p=id==='wb'?Math.max(0,wbP):m?pgVal(infoB,m):0;e.firstChild.style.transform=`scaleX(${Math.min(1,p).toFixed(3)})`;e.classList.toggle('off',!!m&&!m.on)}}
{const _pgF=framePanel;framePanel=function(b){const l=pgList(b);return(l.length?'<div class="lbl">Making</div>'+l.map(q=>`<div class="pgr">${ic(q.k)}${pgBar(q.i)}<span>${q.m.on?'':'waiting'}</span></div>`).join(''):'')+_pgF(b)}}
// over the machine under the crosshair
function pgOver(){const b=aim.hit&&aim.t<18?aim.b:null;if(!b||P.dead>0||b.dead)return;const l=pgList(b);if(!l.length)return;const q=proj(b.cx*S,BH[b.t]+(b.up||0)+.6,b.cy*S);if(!q)return;
 const w=96,n=l.length,x=Math.max(70,Math.min(VW-70,q[0])),y0=Math.max(150+n*20,Math.min(VH*.46,q[1]))-(b.mods.some(m=>m.ghost)?44:14);
 l.forEach((r,i)=>{const y=y0-(n-1-i)*20;oc.globalAlpha=r.m.on?1:.55;oc.fillStyle='#0d1014c8';oc.fillRect(x-w/2-22,y-9,w+28,18);oc.drawImage(ICV[r.k],x-w/2-19,y-7,14,14);oc.fillStyle='#000a';oc.fillRect(x-w/2,y-3,w,6);oc.fillStyle=r.m.on?'#f2b33d':'#8e96a3';oc.fillRect(x-w/2,y-3,w*Math.min(1,pgVal(b,r.m)),6)});oc.globalAlpha=1}
{const _pgO=overlay;overlay=function(T){_pgO(T);if(started&&!over&&grid){pgOver();pgFill()}
 if(paused&&started&&!over&&!OM.open){oc.font='600 '+fpx(20);oc.textAlign='center';const t=isTouch()?'Paused':'Paused · '+KL('p')+' to resume',w=oc.measureText(t).width;oc.fillStyle='#0d1014d8';oc.fillRect(VW/2-w/2-16,VH*.3-20,w+32,40);oc.fillStyle='#f2b33d';oc.fillText(t,VW/2,VH*.3+7);oc.textAlign='left'}}}
