// ---------- minerals from Blender (v1.33): iron, copper, coal, chiselled stone, with painted surfaces ----------
// Data: 40-minerals-data.js and tx/min_*, made by models/minerals (bake_minerals.py in Blender, then paint_minerals.py). MINIDX[name]=[offset,vertices,corners].
// A vertex is 14 bytes: position 3 x int16 (/16000), normal 3 x int8 (/127), one spare byte, picture position 2 x uint16 (/65535). Then one uint16 vertex number per triangle corner.
// Pictures per mineral: _c colour, _n surface direction in the mineral's own space, _m red = open (dark = crevice), green = worn edge, blue = shine. _d (paint_detail.py) repeats over the surface up close: red = lighter or darker, green and blue = slope.
// The growth (moss, rust, patina, ash) is never painted in: the Rocks sliders drive it live in 07-gl.js.
const ROCKV=12,ROCKLOW=6,MINLOD=45; // shapes 0-5 are low, 6-11 tall; rocks have a light version, name+'_l', used beyond MINLOD metres
const MINTX={ok:0,t:{}},MINSRC={};
function minUnpack(b64,idx){const raw=atob(b64),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);const dv=new DataView(u8.buffer);
 for(const nm in idx){const[o,nv,nc]=idx[nm],g=Gm();let top=0;
  for(let c=0;c<nc;c++){const a=o+dv.getUint16(o+nv*14+c*2,true)*14,y=dv.getInt16(a+2,true)/16000;top=Math.max(top,y);g.p.push(dv.getInt16(a,true)/16000,y,dv.getInt16(a+4,true)/16000);g.n.push(dv.getInt8(a+6)/127,dv.getInt8(a+7)/127,dv.getInt8(a+8)/127);g.u.push(dv.getUint16(a+10,true)/65535,dv.getUint16(a+12,true)/65535)}
  if(nm.startsWith('m_'))MINSRC[nm]=g;mesh(nm,g);MESH[nm].top=top}}
// the same, but each shape is only unpacked when it is first drawn: for big sets of which you see a few at a time (v2.27)
function minLazy(b64,idx){for(const nm in idx)Object.defineProperty(MESH,nm,{configurable:true,enumerable:true,get(){delete MESH[nm];const[o,nv,nc]=idx[nm],a=Math.floor(o/3)*3;minUnpack(b64.slice(a/3*4,Math.ceil((o+nv*14+nc*2)/3)*4),{[nm]:[o-a,nv,nc]});return MESH[nm]}})}
// rocks of 7 dots or less (name+'_f'): the light version with its points drawn together on a coarse net. Too small on screen for the picture's seams to matter
function rockFar(nm){const k=MINIDX[nm+'_l'];if(!k)return;const raw=atob(MINB64.slice(Math.floor(k[0]/3)*4,Math.ceil((k[0]+k[1]*14+k[2]*2)/3)*4)),z=k[0]%3,b=i=>raw.charCodeAt(z+i),s=i=>{const v=b(i)|b(i+1)<<8;return v>32767?v-65536:v},c=i=>{const v=b(i);return v>127?v-256:v},N=.3,cell=new Map(),id=[],g=Gm();
 for(let i=0;i<k[1];i++){const a=i*14,p=[s(a)/16000,s(a+2)/16000,s(a+4)/16000],q=p.map(v=>Math.round(v/N)).join();let m=cell.get(q);if(!m)cell.set(q,m={p:[0,0,0],n:0});for(let j=0;j<3;j++)m.p[j]+=p[j];m.n++;id.push(m)}
 for(let t=0;t<k[2];t+=3){const v=[0,1,2].map(j=>{const o=k[1]*14+(t+j)*2;return b(o)|b(o+1)<<8}),m=v.map(i=>id[i]);if(m[0]===m[1]||m[1]===m[2]||m[0]===m[2])continue;v.forEach((i,j)=>{const a=i*14;g.p.push(...m[j].p.map(w=>w/m[j].n));g.n.push(c(a+6)/127,c(a+7)/127,c(a+8)/127);g.u.push((b(a+10)|b(a+11)<<8)/65535,(b(a+12)|b(a+13)<<8)/65535)})}mesh(nm+'_f',g)}
function mineralMeshes(){minUnpack(MINB64,MINIDX);for(let i=0;i<ROCKV;i++)rockFar('rock'+i);if(typeof CLIFFB64!=='undefined')minUnpack(CLIFFB64,CLIFFIDX);
 chunkMeshes();
 const an=gl.getExtension('EXT_texture_filter_anisotropic'),small=matchMedia('(pointer:coarse)').matches,tiny={c:[110,108,112],n:[128,255,128],m:[255,0,80],d:[128,128,128]};
 const later=[]; // colour is waited for; relief, shine and close-up follow a moment later (plain until then)
 for(const s of['stone','io','co','coal','cliff','stone_l','cliff_l'])MINTX.t[s]=['c','n','m','d'].map((k,i)=>{if(k==='d'&&s!=='stone'&&/^(stone|cliff)/.test(s))return MINTX.t.stone[3];const t=gl.createTexture();gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([...tiny[k],255]));gl.activeTexture(gl.TEXTURE0);
  const url=s.startsWith('cliff')&&k!=='d'?'tx/'+s+'_'+k+'.jpg':'tx/min_'+(s==='cliff'?'stone':s)+'_'+k+'.jpg',get=()=>txRetry(()=>txPic(url,small&&k!=='d'?k==='c'?1024:512:0,gl.TEXTURE10),url).then(p=>{if(p){MINTX.t[s][i]=p;if(s==='stone'&&k==='d')for(const o in MINTX.t)if(MINTX.t[o][3]===t)MINTX.t[o][3]=p;gl.deleteTexture(t);MINTX.ok++}});
  if(k==='c')later.push(()=>txWait(get()));else later.push(()=>txLate(url,get));return t});later.forEach(f=>f());for(const s in MINTX.t)MEM.add('min_'+s,()=>MINTX.t[s],null);
 gl.useProgram(prog);gl.uniform1i(U.uXC,10);gl.uniform1i(U.uXN,11);gl.uniform1i(U.uXM,12);gl.uniform1i(U.uXD,13)}
function minTex(s){let L=MINTX.t[s];if(L)L.u=MEM.t;else{if(s.startsWith('dp_'))dpReady(s.slice(3));else if(s.startsWith('rg'))rgPics(s.slice(2));L=MINTX.t.stone}L.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE10+i);gl.bindTexture(gl.TEXTURE_2D,t)});gl.activeTexture(gl.TEXTURE0)}
// look per mineral: tx pictures, dt close-up picture: repeats per metre (also follows the relief size slider) and depth, rb/rs surface relief, ma/mf/ms growth amount, facing and patch size, pd/pc/pl dark, middle and light tone of the growth, cv how much it gathers in crevices, sp/sh highlight, mt mirror strength, ew/es worn edges: width and strength
// the light versions of rocks and cliffs (models/lod) have a sheet of their own: stone_l, cliff_l
function matOf(m){const q=matNear(m);if(q&&(q.tx==='stone'||q.tx==='cliff')&&/_[lf]$/.test(m))q.tx+='_l';return q}
function matNear(m){const kb=DBG.rb/1.1,ks=Math.max(.05,DBG.rs/1.1),ka=x=>Math.min(1,x*DBG.ma/.55),km=DBG.ms/.6,kf=DBG.mf+.05,ew=DBG.ew/.22,es=DBG.es/.7;
 if(m.startsWith('rock'))return{tx:'stone',dt:[1.25/ks,.9*kb],rb:kb,rs:DBG.rs,ma:DBG.ma,mf:DBG.mf,ms:DBG.ms,pd:[.11,.15,.07],pc:[.22,.3,.13],pl:[.42,.46,.25],cv:.6,sp:.05,sh:14,mt:0,ew,es:.85*es,ec:[.68,.68,.71]};
 if(m.startsWith('cliff'))return{tx:'cliff',dt:[.8/ks,.9*kb],rb:kb,rs:DBG.rs,ma:DBG.ma*.55,mf:DBG.mf,ms:DBG.ms*1.6,pd:[.11,.15,.07],pc:[.22,.3,.13],pl:[.42,.46,.25],cv:.6,sp:.05,sh:14,mt:0,ew,es:.6*es,ec:[.62,.58,.56]};
 if(m.startsWith('m_coal'))return{tx:'coal',dt:[1.5/ks,.7*kb],rb:kb,rs:1.4*ks,ma:ka(.5),mf:-.05+kf,ms:.9*km,pd:[.16,.16,.17],pc:[.36,.36,.36],pl:[.56,.56,.54],cv:.7,sp:.6,sh:60,mt:.6,ew,es:.4*es,ec:[.36,.37,.42]};
 if(m.startsWith('m_io'))return{tx:'io',dt:[1.6/ks,.8*kb],rb:kb,rs:1.2*ks,ma:ka(.62),mf:kf,ms:.8*km,pd:[.16,.07,.03],pc:[.43,.19,.07],pl:[.66,.36,.14],cv:.95,sp:.3,sh:34,mt:.35,ew,es:.4*es,ec:[.56,.60,.68]};
 if(m.startsWith('m_co'))return{tx:'co',dt:[1.5/ks,.7*kb],rb:kb,rs:1.2*ks,ma:ka(.62),mf:.1+kf,ms:1.1*km,pd:[.08,.25,.2],pc:[.17,.49,.41],pl:[.46,.74,.64],cv:1,sp:.2,sh:24,mt:.28,ew,es:.5*es,ec:[.80,.48,.31]};return null}

// ---------- ore chunks on belts (v1.46): pieces broken off the mineral models ----------
// A chunk is a small faceted block (6-8 random cuts) around a point just under a mineral's surface. Each point of the block is pulled in along the line from
// its middle to where that line leaves the mineral, so the chunk keeps the mineral's own crystal faces and pictures; where the mineral reaches past the cut,
// the point stays on the flat cut: a fresh break. Breaks get picture position u+2, which the shader (07-gl.js) reads as: own flat face, no painted surface direction.
// Shrink-wrapping like this always gives a closed piece, even though the mineral models are open shells. Made once at load: m_iok0..3, m_cok0..3, m_coalk0..3.
const CHUNKS=4;
function chunkMeshes(){for(const s of['io','co','coal'])for(let k=0;k<CHUNKS;k++){const nm='m_'+s+'k'+k,src=MINSRC['m_'+s+(k%3)];if(!src)continue;const c=breakChunk(src,1+k*7919+s.length*104729);mesh(nm,c.g);MESH[nm].lift=c.lift;MESH[nm].rest=c.rest}}
function breakChunk(G,seed){let r=seed%2147483646+1;const rnd=()=>(r=r*16807%2147483647)/2147483647,P=G.p,N=G.n,U=G.u,nv=P.length/3;
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
 let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<nv;i++)for(let a=0;a<3;a++){mn[a]=Math.min(mn[a],P[i*3+a]);mx[a]=Math.max(mx[a],P[i*3+a])}const size=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]);
 const T=[];for(let t=0;t<nv;t+=3){const a=[P[t*3],P[t*3+1],P[t*3+2]],b=[P[t*3+3],P[t*3+4],P[t*3+5]],c=[P[t*3+6],P[t*3+7],P[t*3+8]];T.push({t,a,e1:sub(b,a),e2:sub(c,a)})}
 // where the line from o along unit d first leaves the mineral (or null), with its picture position and normal
 let TN=T;const hit=(o,d,L)=>{let best=null;for(const q of TN){const h=crs(d,q.e2),det=dot(q.e1,h);if(Math.abs(det)<1e-12)continue;const f=1/det,sv=sub(o,q.a),u=f*dot(sv,h);if(u<0||u>1)continue;const qv=crs(sv,q.e1),v=f*dot(d,qv);if(v<0||u+v>1)continue;const t=f*dot(q.e2,qv);if(t>1e-5&&t<L&&(!best||t<best.t))best={t,q,u,v}}
  if(!best)return null;const{q,u,v}=best,w=1-u-v,i=q.t;return{t:best.t,uv:[U[i*2]*w+U[i*2+2]*u+U[i*2+4]*v,U[i*2+1]*w+U[i*2+3]*u+U[i*2+5]*v],n:nrm([0,1,2].map(k=>N[i*3+k]*w+N[i*3+3+k]*u+N[i*3+6+k]*v))}};
 let best=null;
 for(let tries=0;tries<14;tries++){
  let i;do i=rnd()*nv|0;while(P[i*3+1]<mn[1]+(mx[1]-mn[1])*.25&&rnd()<.9);
  const R=size*(.07+rnd()*.05),c=[0,1,2].map(a=>P[i*3+a]-N[i*3+a]*R*.6),uv0=[U[i*2],U[i*2+1]];
  // cuts: the six sides of a randomly turned box, tilted, plus one or two corner cuts
  const ax=[nrm([rnd()-.5,rnd()-.5,rnd()-.5])];ax.push(nrm(crs(ax[0],nrm([rnd()-.5,rnd()-.5,rnd()-.5]))));ax.push(crs(ax[0],ax[1]));
  const pls=[];for(const a of ax)for(const sg of[1,-1])pls.push({d:nrm(a.map(v=>v*sg+(rnd()-.5)*.7)),o:R*(.55+rnd()*.5)});
  for(let k=0,K=1+(rnd()*2|0);k<K;k++)pls.push({d:nrm([rnd()-.5,rnd()-.5,rnd()-.5]),o:R*(.45+rnd()*.3)});
  const sd=(pl,p)=>dot(pl.d,sub(p,c))-pl.o,r2=(R*2.2+size*.05)**2;TN=T.filter(q=>{const m=[0,1,2].map(k=>q.a[k]+(q.e1[k]+q.e2[k])/3-c[k]);return dot(m,m)<r2}); // only triangles near the chunk can be hit
 
  const faces=[];for(const pl of pls){const t1=nrm(crs(pl.d,Math.abs(pl.d[0])<.9?[1,0,0]:[0,1,0])),t2=crs(pl.d,t1),o=c.map((v,k)=>v+pl.d[k]*pl.o);
   let pg=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([x,y])=>o.map((v,k)=>v+(t1[k]*x+t2[k]*y)*R*8));
   for(const q of pls){if(q===pl)continue;const out=[];for(let j=0;j<pg.length;j++){const A=pg[j],B=pg[(j+1)%pg.length],a=sd(q,A),b=sd(q,B);if(a<=0)out.push(A);if((a<=0)!==(b<=0)){const t=a/(a-b);out.push(A.map((v,k)=>v+(B[k]-v)*t))}}pg=out;if(pg.length<3)break}
   if(pg.length>=3)faces.push({pl,pg})}
  const fan=faces.reduce((s,f)=>s+f.pg.length,0),n=Math.max(3,Math.floor(Math.sqrt(900/fan))),cache=new Map();
  const res=p=>{const k=p.map(v=>v.toFixed(6)).join();let o=cache.get(k);if(o)return o;const dv=sub(p,c),L=Math.hypot(...dv),d=dv.map(v=>v/L),h=hit(c,d,L);
   o=h?{p:c.map((v,k)=>v+d[k]*h.t),uv:h.uv,n:h.n,s:1}:{p,uv:[uv0[0]+dot(dv,ax[1])/size*.6,uv0[1]+dot(dv,ax[2])/size*.6],s:0};cache.set(k,o);return o};
  const tris=[];let ns=0,nt=0;
  for(const f of faces){const g=f.pg,fc=[0,1,2].map(k=>g.reduce((s,v)=>s+v[k],0)/g.length);
   for(let j=0;j<g.length;j++){const A=g[j],B=g[(j+1)%g.length],at=(a,b)=>fc.map((v,k)=>v+(A[k]-v)*a/n+(B[k]-A[k])*b/n);
    for(let a=0;a<n;a++)for(let b=0;b<=a;b++){const tr=[[a,b],[a+1,b],[a+1,b+1]];if(b<a)tr.push(null,[a,b],[a+1,b+1],[a,b+1]);
     for(let z=0;z<tr.length;z+=4){const V=[tr[z],tr[z+1],tr[z+2]].map(([x,y])=>res(at(x,y)));tris.push({V,fn:f.pl.d});for(const v of V){ns+=v.s;nt++}}}}}
  const sf=ns/nt;let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const t of tris)for(const v of t.V)for(let k=0;k<3;k++){a[k]=Math.min(a[k],v.p[k]);b[k]=Math.max(b[k],v.p[k])}
  const ext=Math.max(b[0]-a[0],b[1]-a[1],b[2]-a[2]),flat=Math.min(b[0]-a[0],b[1]-a[1],b[2]-a[2]),sc=(sf>.3&&sf<.85?1:.2)*(1-Math.abs(sf-.55))*(flat/ext);
  if(!best||sc>best.sc)best={sc,tris,a,b,ext};if(sf>.35&&sf<.8&&flat/ext>.45)break}
 const g=Gm(),{tris,a,b,ext}=best,m=[0,1,2].map(k=>(a[k]+b[k])/2);
 for(const t of tris){const all=t.V.every(v=>!v.s);let V=t.V;const fn=crs(sub(V[1].p,V[0].p),sub(V[2].p,V[0].p));if(dot(fn,t.fn)<0)V=[V[0],V[2],V[1]];
  for(const v of V){g.p.push((v.p[0]-m[0])/ext,(v.p[1]-m[1])/ext,(v.p[2]-m[2])/ext);const n=v.s?v.n:t.fn;g.n.push(n[0],n[1],n[2]);g.u.push(v.uv[0]+(all?2:0),v.uv[1])}}
 // rest pose: lie on its flattest side (local x up: rz 90 degrees; local z up: rx 90 degrees); turned in put(), not baked in, so the painted surface directions stay right
 const h=[0,1,2].map(k=>(b[k]-a[k])/2/ext),lo=h.indexOf(Math.min(...h));return{g,lift:h[lo],rest:lo===0?[PI/2,0]:lo===2?[0,PI/2]:[0,0]}}
