// ---------- how the others look in co-op: twelve cloaked wanderers (v3.05) [gospel, Dec 27: "12 variations like C: cloaked wanderers. Players can choose their look", all twelve picked. Names, sway and numbers are Claude's, slop] ----------
// Models: models/mates (README there), in js/99-wander-<a..l>-data.js and tx/wander<a..l>_c/n/m/k.jpg. A look is fetched only when somebody in your game wears it. k says where the player's own colour (NT_C) goes.
// Everybody's choice travels in the hello and in the roster of 99-net.js (ntWho, ntRoster); it is kept in this browser as 'fs-look'.
// No steps, no legs, no face: they glide and sway [gospel: anatomy stays ambiguous].
const WDM={},WDB={},WD_N=['Lamplighter','Drover','Keeper','Ragpicker','Stormcoat','Warden','Tinker','Hermit','Parasol','Signaller','Thicket','Wound One'];
// where the Zapper's arm leaves the cloak, metres (the roots in models/mates/scripts/wanderers.py)
const WD_AT=[[.34,.14,.96],[.36,.14,.96],[.34,.14,.94],[.35,.14,.96],[.35,.14,.94],[.34,.14,.96],[.34,.14,.94],[.35,.12,.94],[.34,.14,.96],[.35,.14,.94],[.34,.15,.94],[.34,.14,.94]];
const WD={L:{},far:28};                // L: looks that were asked for, by letter: {p: promise, ok, top: height in metres, i, tex by player colour}
const wdOk=v=>Number.isInteger(v)&&v>=0&&v<12?v:0,wdLet=v=>'abcdefghijkl'[wdOk(v)];
const wdMine=()=>{const v=ntLS('fs-look');if(v!==null&&/^(\d|1[01])$/.test(v))return +v;let h=0;for(const c of ntPid())h=(h*31+c.charCodeAt(0))%9973;return h%12};
function wdSet(v){v=wdOk(v);if(v===wdMine()&&ntLS('fs-look')!==null)return;ntLS('fs-look',v);if(ntH())ntAll({t:'who',who:ntWho()});else if(ntG()&&NT.link)NT.link.send({t:'look',k:v})}
// ---- fetching ----
const wdImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('missing picture '+u));i.src=u});
const wdJs=q=>WDB[q]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/99-wander-'+q+'-data.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('missing model wander '+q))};document.head.appendChild(s)});
function wdMesh(q){const raw=atob(WDB[q]),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);const vb=gl.createBuffer(),o={};gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,u8,gl.STATIC_DRAW);
 for(const k in WDM[q]){const[off,n]=WDM[q][k],a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);for(const[l,c,t,nr,b]of[[0,3,gl.SHORT,false,0],[1,1,gl.UNSIGNED_BYTE,false,6],[2,3,gl.BYTE,true,8],[3,2,gl.UNSIGNED_SHORT,true,12]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,nr,16,off+b)}
  gl.bindBuffer(gl.ARRAY_BUFFER,TXR.ib);for(let j=0;j<5;j++){gl.enableVertexAttribArray(4+j);gl.vertexAttribPointer(4+j,4,gl.FLOAT,false,80,j*16);gl.vertexAttribDivisor(4+j,1)}gl.bindVertexArray(null);o[k]=[a,n]}
 const v=new DataView(u8.buffer),[off,n]=WDM[q].wbody;let top=0;for(let i=0;i<n;i++)top=Math.max(top,v.getInt16(off+i*16+4,true));o.top=top/8192;WDB[q]=1;return o}
// the colour picture with the player's colour laid over it where k is white
function wdTint(L,i){const col=hx(NT_C[i]).map(v=>v<=1?v*255:v),m=document.createElement('canvas'),k=L.k;m.width=k.width;m.height=k.height;const g=m.getContext('2d',{willReadFrequently:true});g.drawImage(k,0,0);const d=g.getImageData(0,0,m.width,m.height),a=d.data;for(let j=0;j<a.length;j+=4){const t=a[j]/255;for(let c=0;c<3;c++)a[j+c]=255+(col[c]-255)*t}g.putImageData(d,0,0);
 const s=document.createElement('canvas');s.width=s.height=TX_SMALL?1024:L.c.width;const o=s.getContext('2d');o.drawImage(L.c,0,0,s.width,s.height);o.globalCompositeOperation='multiply';o.drawImage(m,0,0,s.width,s.height);
 const t=gl.createTexture(),an=gl.getExtension('EXT_texture_filter_anisotropic');gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0);return t}
// the key of this look in this player's colour, or null while it is on its way
function wdKey(look,i){const q=wdLet(look);i%=4;const L=WD.L[q]||(WD.L[q]={}),key='mate'+q+i;if(!L.p)L.p=txRetry(async()=>{const u='tx/wander'+q+'_',cap=TX_SMALL?512:0;await wdJs(q);const[c,k,n,m]=await Promise.all([wdImg(u+'c.jpg'),wdImg(u+'k.jpg'),txPic(u+'n.jpg',TX_SMALL?1024:0),txPic(u+'m.jpg',cap)]);Object.assign(L,{c,k,n,m})},'wanderer '+q);
 if(!L.c)return null;if(!L.o)L.o=wdMesh(q);if(!TXR.tex[key]){TXR.tex[key]=[wdTint(L,i),L.n,L.m];for(const[s,p]of[['a','wbody'],['b','warm'],['c','wfar']])TXR.vao[key+s]=L.o[p]}return key}
// ---- drawing ----
const wdTop=p=>{const L=WD.L[wdLet(p.look)];return L&&L.o?L.o.top*(1-.35*(p._dn||0))+.25:1.9}; // how high the name stands
function wdDraw(dt){for(const p of NT.pl.values()){if(!p.on||p.sx===undefined)continue;const key=wdKey(p.look,p.i);if(!key)continue;const D=Math.hypot(p.sx-P.x,p.sz-P.z),e=Math.min(1,dt*6),to=(q,v,k=e)=>p[q]=(p[q]||0)+(v-(p[q]||0))*k;
  const vx=dt>0&&p._wx!==undefined?(p.sx-p._wx)/dt:0,vz=dt>0&&p._wx!==undefined?(p.sz-p._wz)/dt:0,fast=Math.hypot(vx,vz)>30;p._wx=p.sx;p._wz=p.sz;to('_vx',fast?0:vx);to('_vz',fast?0:vz);to('_dn',p.dead?1:0,Math.min(1,dt*4));if(D>190)continue;
  p._yw=p._yw===undefined?p.yaw:p._yw+Math.atan2(Math.sin(p.yaw-p._yw),Math.cos(p.yaw-p._yw))*Math.min(1,dt*12);to('_pt',p.pitch||0,Math.min(1,dt*12));
  const f=[-Math.sin(p._yw),0,-Math.cos(p._yw)],r=[-f[2],0,f[0]],v=Math.hypot(p._vx,p._vz),w=Math.min(1,v/5);p._ph=((p._ph||0)+dt*(1.1+v*.55))%(2*PI);
  // it leans the way it glides and sways; standing still it only breathes. On a slope it leans with the ground a little
  const gx=p.sy>.3?0:(gY(p.sx+.5,p.sz)-gY(p.sx-.5,p.sz))*.6,gz=p.sy>.3?0:(gY(p.sx,p.sz+.5)-gY(p.sx,p.sz-.5))*.6,s=Math.sin(p._ph),lf=(p._vx*f[0]+p._vz*f[2])*.016+Math.sin(p._ph*2)*(.004+.012*w)+p._dn*.5,lr=(p._vx*r[0]+p._vz*r[2])*.016+s*(.007+.035*w);
  const U=zhN([f[0]*lf+r[0]*lr-gx,1,f[2]*lf+r[2]*lr-gz]),R=zhN([r[0]-U[0]*(r[0]*U[0]+r[2]*U[2]),-U[1]*(r[0]*U[0]+r[2]*U[2]),r[2]-U[2]*(r[0]*U[0]+r[2]*U[2])]),F=[U[1]*R[2]-U[2]*R[1],U[2]*R[0]-U[0]*R[2],U[0]*R[1]-U[1]*R[0]],h=1-.3*p._dn;
  const A=[...R,...F,U[0]*h,U[1]*h,U[2]*h,p.sx,gY(p.sx,p.sz)+p.sy,p.sz],far=D>WD.far*LODK;
  if(far)txPut(key+'c',A,1,1,0,1);else{txPut(key+'a',A,1,1,0,1);txPut(key+'b',txSpin(txAdd(A,WD_AT[wdOk(p.look)]),0,[0,0,0],Math.max(-.6,Math.min(.6,p._pt))*(1-p._dn)-p._dn*.5),1,1,0,1)}
  if(p.sy<.3)mkShade('wander',p.sx,p.sz,Math.atan2(f[2],f[0]),1);if(D<40)dlHold([p.sx+f[0]*.9,gY(p.sx,p.sz)+p.sy+1.2,p.sz+f[2]*.9],2.6,hx(NT_C[p.i%4]).map(v=>v>1?v/255:v),.12)}}
MK_SH.wander=[1.6,.8];
{const _z=zhDraw;let last=0;zhDraw=function(T){_z(T);const now=performance.now()/1000,dt=Math.min(.1,now-last);last=now;if(ntOn()&&TXR.P)wdDraw(dt)}}
// ---- choosing: twelve portraits (tx/wander.webp, 6 by 2) in the Esc menu and on the card of a friend's link ----
const wdPic=v=>`<i class="wdi" style="background-position:${v%6*20}% ${v>5?100:0}%"></i>`;
const wdGrid=()=>{const me=wdMine();return`<div class="wdg" role="radiogroup" aria-label="Your look">${WD_N.map((n,v)=>`<button type="button" role="radio" aria-checked="${v===me}" class="${v===me?'on':''}" data-look="${v}">${wdPic(v)}<span>${n}</span></button>`).join('')}</div>`};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-look]');if(!b)return;wdSet(+b.dataset.look);for(const o of b.parentNode.children){const on=o===b;o.classList.toggle('on',on);o.setAttribute('aria-checked',on)}});
{const _d=omDraw;omDraw=function(){if(OM.view==='look'){omEl.innerHTML=`<div class="oc ocw"><h2>Your look<button data-m="back" class="ox" aria-label="Back">×</button></h2><div class="ob" tabindex="0"><p class="wdp">This is how your friends see you. The coloured parts take your own colour: <i style="background:${NT_C[NT.me%4]}"></i></p>${wdGrid()}</div><div class="of"><button data-m="back" class="pri">Done</button></div></div>`;return}
  _d.apply(this,arguments);if(OM.view!=='menu')return;const x=omEl.querySelector('.ntb');if(!x)return;const b=document.createElement('button');b.dataset.m='look';b.className='wdb';b.innerHTML=wdPic(wdMine())+'<span>Your look</span>';x.append(b)};
 const _b=omBack;omBack=function(){if(OM.view!=='look')return _b();OM.view='menu';omDraw();omEl.querySelector('[data-m=look]').focus({preventScroll:true})};
 omEl.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.m==='look'){OM.view='look';omDraw();omEl.querySelector('.wdg .on').focus({preventScroll:true})}});
 const _s=ntStart;ntStart=function(){_s();const n=document.querySelector('#ov .ntn');if(!n)return;const d=document.createElement('div');d.className='wdj';d.innerHTML='<div>Your look</div>'+wdGrid();n.after(d)}}
