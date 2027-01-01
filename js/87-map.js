// ---------- fullscreen map with fog of war (v1.99): M, or tap the minimap ----------
// Pictures: tx/map_fog.jpg (a seamless bank of fog) and tx/map_marks.png (HQ, fabricator, drones, you; seen from above), made in Blender and Photoshop (models/map).
// Fog: MP.seen holds, for every chunk somebody has been near, 12 x 12 cells of MPC x MPC tiles; 1 = uncovered. Players uncover MP.R tiles round them, finished buildings MP.RB.
//   It belongs to the world in a save (SV_W.seen), so players of one world will share it. Saves without it start with what stands near their buildings.
// What is uncovered but out of sight now is drawn darker and shows no drones. The land comes from the map's seed (chColour), so places left long ago can be drawn without loading them.
// MP.eyes: more places in sight, [x, y, tiles], set by the radars (99-radar.js). The player's drones see too: cwEyes in 99-crew.js.
// The game keeps running while the map is open. The minimap has no fog.
const MPC=4,MN=CS/MPC,MP={open:false,seen:new Map(),done:new WeakSet(),rev:0,R:48,RB:14,x:0,y:0,z:0,ZMIN:.5,ZMAX:16,tile:new Map(),seed:null,lit:new Set(),litK:'',mask:null,mk:'',relock:false,ptr:new Map(),fog:null,wisp:null,marks:null,left:false,eyes:[]};
const mpCell=(x,y)=>Math.floor(y/MPC)*65536*4+Math.floor(x/MPC);
function mpSeen(x,y){const a=MP.seen.get(chK(Math.floor(x/CS),Math.floor(y/CS)));return!!a&&!!a[Math.floor(mod(y,CS)/MPC)*MN+Math.floor(mod(x,CS)/MPC)]}
// every cell whose middle lies within r tiles of a place
function mpRound(x,y,r,f){for(let j=Math.floor((y-r)/MPC);j<=(y+r)/MPC;j++)for(let i=Math.floor((x-r)/MPC);i<=(x+r)/MPC;i++)if(Math.hypot((i+.5)*MPC-x,(j+.5)*MPC-y)<=r)f(i,j)}
function mpShow(x,y,r){mpRound(x,y,r,(i,j)=>{const cx=Math.floor(i/MN),cy=Math.floor(j/MN),k=chK(cx,cy);let a=MP.seen.get(k);if(!a)MP.seen.set(k,a=new Uint8Array(MN*MN));const q=(j-cy*MN)*MN+i-cx*MN;if(!a[q]){a[q]=1;MP.rev++}})}
const mpR=b=>b===hq?MP.R:MP.RB;
let mpAt='';
function mpTick(){if(!started||!grid)return;const F=chFocus(),k=F.map(p=>mpCell(p[0]/S,p[1]/S)).join();if(k!==mpAt||!MP.seen.size){mpAt=k;for(const p of F)mpShow(p[0]/S,p[1]/S,MP.R)}
 for(const b of blds)if(!b.ghost&&!MP.done.has(b)){MP.done.add(b);mpShow(b.cx,b.cy,mpR(b))}}
{const _h=hud;hud=function(){_h.apply(this,arguments);mpTick();if(MP.open&&over)mapToggle(0)}}
// ---- saving: [chunk x, chunk y, cells], without the cells when all of it is uncovered ----
const mpClear=()=>{MP.seen=new Map();MP.done=new WeakSet();MP.rev++;mpAt=''};
SV_W.seen=[()=>[...MP.seen].map(([k,a])=>{const cy=Math.round(k/65536),cx=k-cy*65536;return a.every(Boolean)?[cx,cy]:[cx,cy,svBits(a)]}),v=>{MP.seen=new Map();for(const[x,y,s]of v||[]){const a=new Uint8Array(MN*MN);if(s)svUnbits(s,a);else a.fill(1);MP.seen.set(chK(x,y),a)}MP.rev++}];
{const _n=newGame;newGame=function(){mpClear();return _n.apply(this,arguments)};const _a=svApply;svApply=function(){mpClear();return _a.apply(this,arguments)}}
// ---- the land of one chunk, a dot per tile ----
function mpTile(cx,cy){const c={cx,cy,nodes:[],tiles:[],rocks:[]};chColour(c);const cv=document.createElement('canvas');cv.width=cv.height=CS;const g=cv.getContext('2d'),x0=cx*CS,y0=cy*CS,home=rgHome(cx,cy),L=!home&&rgLand(cx,cy);g.drawImage(c.base,0,0,CS,CS);if(L&&L.dig)wtMap(g,L);
 for(let y=0;y<CS;y++)for(let x=0;x<CS;x++){const X=x0+x,Y=y0+y;if(!home&&!(L&&L.dig)&&rgPool(X,Y)){g.fillStyle='#2b6a6c';g.fillRect(x,y,1,1)}else if(isRock(X,Y)){g.fillStyle=(x+y)&1?'#00000085':'#00000070';g.fillRect(x,y,1,1)}}
 // plMap darkens the low land round the plateau: let that fade out past its edge
 if(PL.on&&!home&&cx*CS>-FM-2*CS&&cy*CS>-FM-2*CS&&cx*CS<HW+FM+CS&&cy*CS<HH+FM+CS)for(let y=0;y<CS;y++)for(let x=0;x<CS;x++){const o=Math.hypot(Math.max(-FM-x0-x,x0+x-HW-FM,0),Math.max(-FM-y0-y,y0+y-HH-FM,0)),a=.282*(1-plS(0,44,o));if(a>.004){g.fillStyle=`rgba(0,0,0,${a.toFixed(3)})`;g.fillRect(x,y,1,1)}}
 // cliffs outside the plateau map: a dark edge, ramps pale (the plateau has plMap)
 if(L&&!L.dig)for(let i=0;i<L.k.length;i++)if(L.k[i]===4){g.fillStyle='#0a3a4490';g.fillRect(i%CS,i/CS|0,1,1)}else if(L.k[i]===1||L.k[i]===2){g.fillStyle=L.k[i]===1?'#14100cb0':'#e8d8b058';g.fillRect(i%CS,i/CS|0,1,1)}
 for(const m of rgMarks(cx,cy))if(m.wall){const T=rgTiles(m);g.fillStyle='#0008';for(const[a,b]of T)g.fillRect(a-x0+.4,b-y0+.5,1.2,1.2);g.fillStyle='rgb('+(m.ru?[92,90,84]:RG_MAP[m.t]).map(v=>Math.min(255,v*1.45+18)|0)+')';for(const[a,b]of T)g.fillRect(a-x0,b-y0,1,1)}
 return cv}
// ore that is left at a chunk's nodes: [x, y, kind]
function mpOre(cx,cy){const c=chunks.get(chK(cx,cy)),o=[];for(const n of inHome(cx*CS,cy*CS)?homeN.filter(n=>Math.floor(n[0]/CS)===cx&&Math.floor(n[1]/CS)===cy):c?c.nodes:chNodes(cx,cy)){const i=n[1]*W+n[0],q=ore.get(i);if(q)o.push([n[0],n[1],q.t]);else if(!c&&n[2]&&(oreD.has(i)?oreD.get(i):1)>0)o.push([n[0],n[1],n[2]])}return o}
// ---- window ----
const mapEl=document.createElement('div');mapEl.id='map';mapEl.innerHTML='<canvas></canvas><div class="mpk"></div><div class="mpb"><button data-m="in" title="Zoom in">+</button><button data-m="out" title="Zoom out">−</button><button data-m="me">Find me</button><button data-m="x">Close <kbd>'+KH('m')+'</kbd></button></div>';document.body.appendChild(mapEl);
const mapCv=mapEl.firstChild,mapC=mapCv.getContext('2d'),mpF=document.createElement('canvas'),mpFc=mpF.getContext('2d');
function mapToggle(on){on=on===undefined?!MP.open:!!on;if(on===MP.open||(on&&(!started||over)))return;MP.open=on;mapEl.style.display=on?'block':'none';MP.ptr.clear();
 if(on){actUp();MP.relock=locked;try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}mpTick();MP.x=P.x/S;MP.y=P.z/S;if(!MP.z)MP.z=Math.max(2,Math.min(VW,VH)/110);mpKey();requestAnimationFrame(mpLoop)}
 else if(MP.relock&&!lockFail){try{const r=gc.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}}
function mpLoop(){if(!MP.open)return;try{mapDraw()}catch(e){console.error('map:',e);mapToggle(0);return}requestAnimationFrame(mpLoop)}
// the key in the corner
// the region minerals you have seen so far
function mpFound(){const f=new Set();for(const k of MP.seen.keys()){const cy=Math.round(k/65536),cx=k-cy*65536;for(const n of mpOre(cx,cy))if(DP_K[n[2]]&&!f.has(n[2])&&mpSeen(n[0],n[1]))f.add(n[2])}return RG_ORE.filter(k=>f.has(k))}
function mpKey(){const m=(i,t)=>`<span><i style="background-image:url(tx/map_marks.png);background-position:${i*20}% 0"></i>${t}</span>`,o=(k,t)=>`<span><b style="background:${k==='coal'?'#111':IT[k].c}"></b>${t}</span>`;mapEl.querySelector('.mpk').innerHTML=m(5,'You')+m(0,'HQ')+m(1,'Fabricator')+m(2,'Drone')+o('io','Iron')+o('co','Copper')+o('coal','Coal')+mpFound().map(k=>o(k,IT[k].n)).join('')+(isTouch()?'':'<em>Drag to move, wheel to zoom</em>')}
// ---- fog: one dot a cell, twice as coarse when far out. a = tight edge, b = wide edge for the wisps, d = out of sight ----
function mpBlur(a,w,h,r){const t=new Float32Array(a.length),o=new Float32Array(a.length),n=2*r+1,cl=(v,m)=>v<0?0:v>m?m:v;
 for(let y=0;y<h;y++){const q=y*w;let s=0;for(let i=-r;i<=r;i++)s+=a[q+cl(i,w-1)];for(let x=0;x<w;x++){t[q+x]=s/n;s+=a[q+cl(x+r+1,w-1)]-a[q+cl(x-r,w-1)]}}
 for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++)s+=t[cl(i,h-1)*w+x];for(let y=0;y<h;y++){o[y*w+x]=s/n;s+=t[cl(y+r+1,h-1)*w+x]-t[cl(y-r,h-1)*w+x]}}return o}
function mpMask(x0,y0,x1,y1){const st=MP.z<1?2:1,u=MPC*st,gx=Math.floor(x0/u/8)*8-8,gy=Math.floor(y0/u/8)*8-8,w=Math.ceil(x1/u/8)*8+8-gx,h=Math.ceil(y1/u/8)*8+8-gy;
 const lk=MP.rev+':'+blds.length+':'+chFocus().map(p=>mpCell(p[0]/S,p[1]/S))+':'+MP.eyes.join('|')+':'+cwEyes().join('|');if(lk!==MP.litK){MP.litK=lk;const L=MP.lit=new Set(),f=(i,j)=>L.add(j*65536*4+i);for(const p of chFocus())mpRound(p[0]/S,p[1]/S,MP.R,f);const got=new Set();for(const b of blds){if(b.ghost||b.dead)continue;const k=mpCell(b.cx,b.cy);if(b!==hq&&got.has(k))continue;got.add(k);mpRound(b.cx,b.cy,mpR(b),f)}for(const q of[...MP.eyes,...cwEyes()])mpRound(q[0],q[1],q[2],f)}
 const key=[gx,gy,w,h,st,lk].join();if(key===MP.mk)return MP.mask;MP.mk=key;const a=new Float32Array(w*h),d=new Float32Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=(gx+i)*st,Y=(gy+j)*st,cx=Math.floor(X/MN),cy=Math.floor(Y/MN),q=MP.seen.get(chK(cx,cy));if(q&&q[(Y-cy*MN)*MN+X-cx*MN]){if(!MP.lit.has(Y*65536*4+X))d[j*w+i]=1}else a[j*w+i]=1}
 const pic=(v,r,m)=>{v=mpBlur(v,w,h,r);const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h);for(let i=0;i<v.length;i++)im.data[i*4+3]=Math.min(1,v[i]*m)*255;g.putImageData(im,0,0);return c};
  // covered cells are covered fully (x 2.4), so nothing shows through past the edge
 return MP.mask={x:gx*u,y:gy*u,w:w*u,h:h*u,a:pic(a,1,2.4),b:pic(a,3,1),d:pic(d,1,1)}}
// a layer of drifting fog cut out by one of the masks
function mpFog(pic,mask,M,k,dx,dy,al,X,Y,z){const g=mpFc,w=mpF.width,h=mpF.height;g.globalCompositeOperation='copy';g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);g.drawImage(mask,X(M.x)*.5,Y(M.y)*.5,M.w*z*.5,M.h*z*.5);g.globalCompositeOperation='source-in';
 const n=k*.5,ox=mod((-MP.x*Math.min(z,6)*.5+dx),n),oy=mod((-MP.y*Math.min(z,6)*.5+dy),n);if(pic){const p=pic._p||(pic._p=g.createPattern(pic,'repeat')),s=n/pic.width;p.setTransform(new DOMMatrix([s,0,0,s,ox,oy]));g.fillStyle=p}else g.fillStyle='#0c1118';g.fillRect(0,0,w,h);mapC.globalAlpha=al;mapC.drawImage(mpF,0,0,VW,VH);mapC.globalAlpha=1}
function mpMark(i,x,y,s,a){if(!MP.marks)return;mapC.save();mapC.translate(x,y);if(a)mapC.rotate(a);mapC.drawImage(MP.marks,i*256,0,256,256,-s/2,-s/2,s,s);mapC.restore()}
function mapDraw(){const g=mapC,D=Math.min(2,window.devicePixelRatio||1),z=MP.z,w=Math.round(VW*D),h=Math.round(VH*D);if(mapCv.width!==w||mapCv.height!==h){mapCv.width=w;mapCv.height=h}const fw=Math.ceil(VW/2),fh=Math.ceil(VH/2);if(mpF.width!==fw||mpF.height!==fh){mpF.width=fw;mpF.height=fh}
 g.setTransform(D,0,0,D,0,0);g.fillStyle='#0c1118';g.fillRect(0,0,VW,VH);g.imageSmoothingEnabled=true;
 const X=x=>(x-MP.x)*z+VW/2,Y=y=>(y-MP.y)*z+VH/2,x0=MP.x-VW/2/z,x1=MP.x+VW/2/z,y0=MP.y-VH/2/z,y1=MP.y+VH/2/z,see=(x,y,m)=>x>x0-m&&x<x1+m&&y>y0-m&&y<y1+m,now=performance.now();
 // land, nearest to the middle first when something still has to be drawn
 const id=mapSeed+':'+RG.on+PL.on;if(MP.seed!==id||MP.tile.size>5000){MP.seed=id;MP.tile=new Map()}
 const V=[];for(let y=Math.floor(y0/CS);y<=y1/CS;y++)for(let x=Math.floor(x0/CS);x<=x1/CS;x++)if(MP.seen.has(chK(x,y)))V.push([x,y]);
 const no=V.filter(c=>!MP.tile.has(chK(c[0],c[1]))).sort((a,b)=>Math.hypot((a[0]+.5)*CS-MP.x,(a[1]+.5)*CS-MP.y)-Math.hypot((b[0]+.5)*CS-MP.x,(b[1]+.5)*CS-MP.y));for(const c of no){if(performance.now()-now>8)break;MP.tile.set(chK(c[0],c[1]),mpTile(c[0],c[1]))}MP.left=V.some(c=>!MP.tile.has(chK(c[0],c[1])));
 for(const[x,y]of V){const t=MP.tile.get(chK(x,y)),a=Math.round(X(x*CS)*D)/D,b=Math.round(Y(y*CS)*D)/D,e=Math.round(X((x+1)*CS)*D)/D,f=Math.round(Y((y+1)*CS)*D)/D;if(t)g.drawImage(t,a,b,e-a,f-b);else{g.fillStyle='#4a4436';g.fillRect(a,b,e-a,f-b)}}
 if(PL.on)g.drawImage(plMap(),X(-FM),Y(-FM),FW*z,FHH*z);
 // what stands on it
 const box=(b,c)=>{g.fillStyle=c;g.fillRect(X(b.x),Y(b.y),Math.max(1.5,b.fw*z),Math.max(1.5,b.fh*z))};
 for(const q of new Set(wrecks.values()))if(see(q.x,q.y,4))box(q,'#7a2a1a');
 for(const b of blds){if(b===hq||!see(b.x,b.y,8))continue;const c=b.t==='pipe'?'#5aa9d6':BELTY[b.t]?'#a3adbb':b.t==='wall'?'#d6d2ca':b.mods&&b.mods.some(m=>isTur(m)&&!m.ghost)?'#7fe07a':b.ghost?'#5fa8ff80':'#5fa8ff';box(b,c);if(z>=4&&!BELTY[b.t]){g.strokeStyle='#0009';g.lineWidth=1;g.strokeRect(X(b.x)+.5,Y(b.y)+.5,b.fw*z-1,b.fh*z-1)}}
 const r=Math.max(2,Math.min(9,z*1.1));for(const[x,y]of V)for(const n of mpOre(x,y)){if(!mpSeen(n[0],n[1]))continue;g.fillStyle=n[2]==='coal'?'#111':IT[n[2]].c;g.beginPath();g.arc(X(n[0]+.5),Y(n[1]+.5),r,0,7);g.fill();g.strokeStyle='#fffc';g.lineWidth=r>4?1.5:.75;g.stroke()}
 // fog
 const M=mpMask(x0,y0,x1,y1),t=now/1000;g.globalAlpha=.42;g.drawImage(M.d,X(M.x),Y(M.y),M.w*z,M.h*z);g.globalAlpha=1;
 if(MP.wisp)mpFog(MP.wisp,M.b,M,620,t*5,t*-2,.75,X,Y,z);mpFog(null,M.a,M,1,0,0,1,X,Y,z);if(MP.fog)mpFog(MP.fog,M.a,M,900,t*-3,t*1.5,.42,X,Y,z);if(MP.wisp)mpFog(MP.wisp,M.a,M,620,t*5,t*-2,.16,X,Y,z);
 // marks
 if(typeof ruMap==='function')ruMap(g,X,Y,see);
 const k=Math.max(.62,Math.min(1.3,.55+z/12));mpMark(0,X(hq.cx),Y(hq.cy),Math.max(34,(hq.fw+2.2)*z));
 for(const b of blds)if(b.fx&&b.fx.beacon&&!b.dead){g.strokeStyle=bcOf(b)[1];g.lineWidth=2;g.beginPath();g.arc(X(b.cx),Y(b.cy),Math.max(6,1.6*z),0,7);g.stroke()}
 const hot=hotNests(),on=Math.floor(now/350)%2;for(const n of nests){if(!mpSeen(n.cx,n.cy)||!see(n.cx,n.cy,9))continue;const s=Math.max(38*k,6*z);if(hot.has(n)){g.strokeStyle=on?'#ff3b2f':'#ffd23a';g.lineWidth=3;g.beginPath();g.arc(X(n.cx),Y(n.cy),s*(on?.56:.48),0,7);g.stroke()}mpMark(1,X(n.cx),Y(n.cy),s)}
 for(const e of enemies){if(!MP.lit.has(mpCell(e.x,e.y))||!see(e.x,e.y,5))continue;const i=EN[e.t].fly?3:enS(e.t)==='brute'?4:2,s=(i===4?46:i===3?36:32)*k;g.fillStyle='#ff3b2f70';g.beginPath();g.arc(X(e.x),Y(e.y),s*.36,0,7);g.fill();mpMark(i,X(e.x),Y(e.y),s)}
 const f=fwd();mpMark(5,X(P.x/S),Y(P.z/S),36,Math.atan2(f[2],f[0]))}
// ---- input ----
function mpZoom(f,sx,sy){const a=(sx-VW/2)/MP.z,b=(sy-VH/2)/MP.z,z=Math.max(MP.ZMIN,Math.min(MP.ZMAX,MP.z*f));MP.x+=a-(sx-VW/2)/z;MP.y+=b-(sy-VH/2)/z;MP.z=z}
mapCv.addEventListener('pointerdown',e=>{e.preventDefault();mapCv.setPointerCapture(e.pointerId);MP.ptr.set(e.pointerId,evP(e))});
mapCv.addEventListener('pointermove',e=>{const p=MP.ptr.get(e.pointerId);if(!p)return;const n=MP.ptr.size,[ex,ey]=evP(e);MP.x-=(ex-p[0])/n/MP.z;MP.y-=(ey-p[1])/n/MP.z;const q=n===2&&[...MP.ptr.values()].find(v=>v!==p),d0=q&&Math.hypot(p[0]-q[0],p[1]-q[1]);p[0]=ex;p[1]=ey;if(q&&d0>8)mpZoom(Math.hypot(p[0]-q[0],p[1]-q[1])/d0,(p[0]+q[0])/2,(p[1]+q[1])/2)});
for(const t of['pointerup','pointercancel'])mapCv.addEventListener(t,e=>MP.ptr.delete(e.pointerId));
mapEl.addEventListener('wheel',e=>{e.preventDefault();mpZoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaMode?e.deltaY*30:e.deltaY))*.0018),...evP(e))},{passive:false});
mapEl.addEventListener('contextmenu',e=>e.preventDefault());
mapEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const m=b.dataset.m;b.blur();if(m==='x')mapToggle(0);else if(m==='me'){MP.x=P.x/S;MP.y=P.z/S}else mpZoom(m==='in'?1.5:1/1.5,VW/2,VH/2)});
addEventListener('keydown',e=>{if(e.repeat||e.target&&e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(k==='m')mapToggle();else if(k==='escape'&&MP.open)mapToggle(0)});
{const m=$('mm');m.style.pointerEvents='auto';m.style.cursor='pointer';m.title='Map';m.addEventListener('click',()=>mapToggle(1))}
// ---- pictures ----
{const get=(n,f)=>txWait(txRetry(()=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('missing picture '+n));i.src='tx/'+n}),n).then(i=>{if(i)f(i)}));
 get('map_marks.png',i=>MP.marks=i);
 // the wisps: the same fog, see-through where it is dark
 get('map_fog.jpg',i=>{MP.fog=i;const n=512,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.drawImage(i,0,0,n,n);const im=g.getImageData(0,0,n,n),d=im.data;for(let q=0;q<d.length;q+=4)d[q+3]=Math.max(0,Math.min(255,(d[q+1]-22)*2.4));g.putImageData(im,0,0);MP.wisp=c})}
