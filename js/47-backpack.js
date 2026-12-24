// ---------- the backpack you can see (v1.44; v1.46: the zapper's claw fetches it and holds it by the bar on top): Tab or I, or tap the Pack chip ----------
// Meshes: 46-pack-data.js, pictures: tx/pack_*. Made in Blender with the zapper's kit (models/backpack: bp.py, bp_bake.py, bp_pack.py).
// Purely mechanical: it swings up into view, two armoured doors open on side hinges driven by pistons, then the 5x4 bay rack slides out.
// Each bay holds one stack (STACK items); the item pictures sit over the bays.
// Pack space: decimetres, x away from the player, y left, z up (same as Blender). Mirror of bp.py: keep the numbers in step.
const BP={ok:false,key:{},want:0,v:0,o:0,last:0,rest:null,
 HX:-1.25,HY:3,PA:[.3,2.3,2.6],PB:1.5,OPEN:118,BW:1.08,BH:1.05,COLS:5,ROWS:4,
 AT:[10.5,.5,-1.3,0,-16,-6],K:.1,el:null,cells:[]};
function bpInit(){const raw=atob(BPB64),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,u8,gl.STATIC_DRAW);
 Object.keys(BPM).forEach((k,i)=>{const[off,n]=BPM[k],a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);for(const[l,c,t,nr,o]of[[0,3,gl.SHORT,false,0],[1,1,gl.UNSIGNED_BYTE,false,6],[2,3,gl.BYTE,true,8],[3,2,gl.UNSIGNED_SHORT,true,12]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,nr,16,off+o)}
  gl.bindBuffer(gl.ARRAY_BUFFER,TXR.ib);for(let j=0;j<5;j++){gl.enableVertexAttribArray(4+j);gl.vertexAttribPointer(4+j,4,gl.FLOAT,false,80,j*16);gl.vertexAttribDivisor(4+j,1)}gl.bindVertexArray(null);
  BP.key[k]='bpack'+String.fromCharCode(97+i);TXR.vao[BP.key[k]]=[a,n]});
 const an=gl.getExtension('EXT_texture_filter_anisotropic'),small=matchMedia('(pointer:coarse)').matches;
 const load=s=>new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{const t=gl.createTexture();let src=i;if(small){const q=s==='m'?512:1024;src=document.createElement('canvas');src.width=src.height=q;src.getContext('2d').drawImage(i,0,0,q,q)}
  gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0);ok(t)};i.onerror=()=>no(new Error('missing picture pack_'+s));i.src='tx/pack_'+s+'.jpg'});
 txWait(txRetry(()=>Promise.all(['c','n','m'].map(load)),'backpack').then(t=>{TXR.tex.bpack=t;BP.ok=true}))}
// overlay with the item pictures, one cell per bay
function bpEl(){if(BP.el)return BP.el;const d=document.createElement('div');d.id='bpk';d.innerHTML='<div class="bpt"></div>'+Array.from({length:BP.COLS*BP.ROWS},()=>'<div class="bpc"><span></span><b></b></div>').join('');document.body.appendChild(d);BP.el=d;BP.cells=[...d.querySelectorAll('.bpc')];return d}
function bpToggle(on){BP.want=on===undefined?(BP.want?0:1):on?1:0;if(BP.want)bpEl()}
// stacks in bay order: each item fills whole stacks first, then its remainder
function bpStacks(){const s=[];for(const k of Object.keys(pack)){let n=pack[k];while(n>0){s.push([k,Math.min(STACK,n)]);n-=STACK}}return s.slice(0,BP.COLS*BP.ROWS)}
// pose: part name -> 3x4 matrix in pack space
function bpParts(o){const sm=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)},win=(t,a,b)=>sm((t-a)/(b-a)),ang=BP.OPEN*win(o,.12,.72),D=PI/180,out={body:zT(0,0,0),rack:zT(-.7*win(o,.6,1),0,0)};
 for(const[s,k]of[[1,'L'],[-1,'R']]){const q=-s*ang*D,ly=-BP.PB*s,A=[BP.PA[0],s*BP.PA[1],BP.PA[2]],B=[BP.HX-ly*Math.sin(q),s*BP.HY+ly*Math.cos(q),BP.PA[2]];
  out['door'+k]=zM(zT(BP.HX,s*BP.HY,0),zR(2,q/D));out['cy'+k]=zLook(A,[B[0]-A[0],B[1]-A[1],0],[0,0,1]);out['rd'+k]=zLook(B,[A[0]-B[0],A[1]-B[1],0],[0,0,1])}
 return out}
// ---------- carrying ----------
// The zapper fetches the pack from below the view, holds it by the black bar on top with its claw (the pliers shape: two pairs of plates),
// and keeps holding it while it is open. The pack hangs rigidly from the claw, so it sways with the tool.
// Claw grip (measured from zapParts with SH.carry): bar centre at tool (3.4,0,0), bar along tool y, jaws ~0.5 tool dm apart.
ZP.SH.carry=[0,14.2,22,0,-1.55,20];ZP.MZ.carry=4;ZP.AT.carry=[13.6,0,3.9,0,110,0];
BP.G=[3.4,0,0];BP.HZ=3.25;BP.HOLD=[13.6,.2,3.9,0,110,0];BP.OFF=[7,-6,-10,0,40,25];
// pack -> tool: bar on the grip, pack upright when the tool points 70 degrees down, face tipped 16 degrees up to the eye; pack dm are 1/.92 tool units
BP.TOFF=(()=>{const M=zM(zT(...BP.G),zM(zR(1,-126),zT(0,0,-BP.HZ*1.087)));for(let i=0;i<9;i++)M[i]*=1.087;return M})();
function bpStep(){const now=performance.now()/1000,dt=Math.min(.05,now-(BP.last||now));BP.last=now;if(P.dead>0)BP.want=0;
 // in: fetched and swung up in .5 s, doors start opening halfway (.8 s); out: doors close (.5 s), then it is put away (.5 s)
 if(BP.want){BP.v=Math.min(1,BP.v+dt/.5);if(BP.v>.5)BP.o=Math.min(1,BP.o+dt/.8)}else{BP.o=Math.max(0,BP.o-dt/.5);if(BP.o<=0)BP.v=Math.max(0,BP.v-dt/.5)}}
const bpLerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
// where the zapper is while carrying (eye space dm + its three angles): down out of view to fetch it (v<.35), then up to hold it in front of you
function bpPath(){const v=BP.v,W_=VW/VH,side=Math.max(.42,Math.min(1,W_/1.5)),H=BP.HOLD.slice();H[1]/=side;if(SCR.ph)for(let i=0;i<3;i++)H[i]*=.72; // nearer on a phone, so the bays can be read
 
 if(v<.35)return bpLerp(BP.rest,BP.OFF,zSm(v/.35));const u=zSm((v-.35)/.65),p=bpLerp(BP.OFF,H,u),b=Math.sin(PI*u);p[0]-=1.2*b;p[2]+=1*b;p[5]+=-12*b;return p}
// queue the pack's parts with pack->world matrix R; item pictures over the bays once the rack is out
function bpPut(R){const parts=bpParts(BP.o),el=BP.el,u=SCR.ui;for(const k in parts)txPut(BP.key[k],zM(R,parts[k]),.74,.6,0,0);
 if(el){const show=BP.o>.62;el.style.display=show?'block':'none';if(show){const st=bpStacks(),rx=parts.rack[9],al=Math.min(1,(BP.o-.62)/.3);el.style.opacity=al;
   const P0=zAp(R,[rx-1.05,0,0]),P1=zAp(R,[rx-1.05,BP.BW,0]),s0=projT(...P0),s1=projT(...P1),cw=s0&&s1?Math.hypot(s1[0]-s0[0],s1[1]-s0[1]):40;
   for(let i=0;i<BP.cells.length;i++){const c=i%BP.COLS,r=(i/BP.COLS)|0,y=2.7-BP.BW*(c+.5),z=2.1-BP.BH*(r+.5),q=projT(...zAp(R,[rx-.9,y,z])),d=BP.cells[i],it=st[i];
    if(!q){d.style.display='none';continue}d.style.display='flex';d.style.left=q[0]/u+'px';d.style.top=q[1]/u+'px';d.style.width=d.style.height=(cw*.92/u|0)+'px';
    const sig=it?it[0]+':'+it[1]:'';if(d._s!==sig){d._s=sig;d.firstChild.innerHTML=it?ic(it[0]):'';d.lastChild.textContent=it?it[1]:'';d.title=it?(IT[it[0]]?IT[it[0]].n:it[0])+' ×'+it[1]:'empty'}}
   const tq=projT(...zAp(R,[rx-1.05,0,-2.5]));const t=el.firstChild;if(tq){t.style.display='block';t.style.left=tq[0]/u+'px';t.style.top=Math.min(SCR.H-8,tq[1]/u+28)+'px';t.textContent='Backpack '+packUsed()+'/'+PACK_STACKS+' stacks'+(nearHQ()?' · at the HQ: swap in the HQ panel':'')}else t.style.display='none'}}}
// without the zapper model: the pack just sits in front of you
function bpAlone(){const a=BP.AT,W_=VW/VH,f=.5+.5*Math.min(1,W_/1.3);let M=zM(zT(a[0]*.1,a[1]*.1,a[2]*.1),zM(zR(2,a[5]),zM(zR(1,a[4]),zR(0,a[3]))));for(let i=0;i<9;i++)M[i]*=BP.K;for(let i=0;i<12;i++)M[i]*=f;
 const e=eye(),fw=fwd(),cy=Math.cos(P.yaw),sy=Math.sin(P.yaw),cp=Math.cos(P.pitch),sp=Math.sin(P.pitch);return zM([...fw,-cy,0,sy,sy*sp,cp,cy*sp,...e],M)}
{const _bpZ=zapDraw;zapDraw=function(T){const live=BP.ok&&TXR.on&&TXR.P&&started;if(live)bpStep();const on=live&&BP.v>0,zok=typeof ZP!=='undefined'&&ZP.ok;
 if(!on){BP.rest=null;if(BP.el)BP.el.style.display='none';return _bpZ(T)}
 if(!zok){bpPut(bpAlone());txDraw();return true}
 if(!BP.rest)BP.rest=(ZP.at||ZP.AT.idle).slice();
 // steer the zapper: its own pose blend would go straight from where it was, so pin the blend's start to our path
 const p=bpPath();ZP.AT.carry=p;if(ZP.pose==='carry')ZP.pf=p.slice();
 const r=_bpZ(T);if(ZP.pose==='carry'&&BP.v>.35&&ZP.R){bpPut(zM(ZP.R,BP.TOFF));txDraw()}else if(BP.el)BP.el.style.display='none';return r}}
{const _bpW=zapWant;zapWant=function(now){return BP.v>0&&BP.ok?'carry':_bpW(now)}}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!started||e.repeat)return;if(k==='tab'||k==='i'){e.preventDefault();bpToggle()}else if(k==='escape'&&BP.want)bpToggle(0)});
{const h=$('hPk');if(h){h.style.pointerEvents='auto';h.style.cursor='pointer';h.title='Backpack';h.addEventListener('click',e=>{e.stopPropagation();bpToggle()})}}
try{if(gl&&TXR.P)bpInit()}catch(e){console.error('backpack model off:',e)}
