// ---------- minerals from Blender (v1.31): iron, copper, coal, chiselled stone, with painted surfaces ----------
// Data: 40-minerals-data.js and tx/min_*, made by models/minerals (bake_minerals.py in Blender, then paint_minerals.py). MINIDX[name]=[offset,vertices,corners].
// A vertex is 14 bytes: position 3 x int16 (/16000), normal 3 x int8 (/127), one spare byte, picture position 2 x uint16 (/65535). Then one uint16 vertex number per triangle corner.
// Pictures per mineral: _c colour, _n surface direction in the mineral's own space, _m red = open (dark = crevice), green = worn edge, blue = shine. _d (paint_detail.py) repeats over the surface up close: red = lighter or darker, green and blue = slope.
// The growth (moss, rust, patina, ash) is never painted in: the Rocks sliders drive it live in 07-gl.js.
const ROCKV=12,ROCKLOW=6,MINLOD=45; // shapes 0-5 are low, 6-11 tall; rocks have a light version, name+'_l', used beyond MINLOD metres
const MINTX={ok:0,t:{}};
function mineralMeshes(){const raw=atob(MINB64),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);const dv=new DataView(u8.buffer);
 for(const nm in MINIDX){const[o,nv,nc]=MINIDX[nm],g=Gm();let top=0;
  for(let c=0;c<nc;c++){const a=o+dv.getUint16(o+nv*14+c*2,true)*14,y=dv.getInt16(a+2,true)/16000;top=Math.max(top,y);g.p.push(dv.getInt16(a,true)/16000,y,dv.getInt16(a+4,true)/16000);g.n.push(dv.getInt8(a+6)/127,dv.getInt8(a+7)/127,dv.getInt8(a+8)/127);g.u.push(dv.getUint16(a+10,true)/65535,dv.getUint16(a+12,true)/65535)}
  mesh(nm,g);MESH[nm].top=top}
 const an=gl.getExtension('EXT_texture_filter_anisotropic'),small=matchMedia('(pointer:coarse)').matches,tiny={c:[110,108,112],n:[128,255,128],m:[255,0,80],d:[128,128,128]};
 for(const s of['stone','io','co','coal'])MINTX.t[s]=['c','n','m','d'].map(k=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([...tiny[k],255]));gl.activeTexture(gl.TEXTURE0);
  const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{let src=i;if(small&&k!=='d'){src=document.createElement('canvas');src.width=src.height=1024;src.getContext('2d').drawImage(i,0,0,1024,1024)}
   gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0);MINTX.ok++};
  i.onerror=()=>console.warn('missing picture min_'+s+'_'+k);i.src='tx/min_'+s+'_'+k+'.jpg';return t});
 gl.useProgram(prog);gl.uniform1i(U.uXC,10);gl.uniform1i(U.uXN,11);gl.uniform1i(U.uXM,12);gl.uniform1i(U.uXD,13)}
function minTex(s){MINTX.t[s].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE10+i);gl.bindTexture(gl.TEXTURE_2D,t)});gl.activeTexture(gl.TEXTURE0)}
// look per mineral: tx pictures, dt close-up picture: repeats per metre (also follows the relief size slider) and depth, rb/rs surface relief, ma/mf/ms growth amount, facing and patch size, pd/pc/pl dark, middle and light tone of the growth, cv how much it gathers in crevices, sp/sh highlight, mt mirror strength, ew/es worn edges: width and strength
function matOf(m){const kb=DBG.rb/1.1,ks=Math.max(.05,DBG.rs/1.1),ka=x=>Math.min(1,x*DBG.ma/.55),km=DBG.ms/.6,kf=DBG.mf+.05,ew=DBG.ew/.22,es=DBG.es/.7;
 if(m.startsWith('rock'))return{tx:'stone',dt:[1.25/ks,.9*kb],rb:kb,rs:DBG.rs,ma:DBG.ma,mf:DBG.mf,ms:DBG.ms,pd:[.11,.15,.07],pc:[.22,.3,.13],pl:[.42,.46,.25],cv:.6,sp:.05,sh:14,mt:0,ew,es:.85*es,ec:[.68,.68,.71]};
 if(m.startsWith('m_coal'))return{tx:'coal',dt:[1.5/ks,.7*kb],rb:kb,rs:1.4*ks,ma:ka(.5),mf:-.05+kf,ms:.9*km,pd:[.16,.16,.17],pc:[.36,.36,.36],pl:[.56,.56,.54],cv:.7,sp:.6,sh:60,mt:.6,ew,es:.4*es,ec:[.36,.37,.42]};
 if(m.startsWith('m_io'))return{tx:'io',dt:[1.6/ks,.8*kb],rb:kb,rs:1.2*ks,ma:ka(.62),mf:kf,ms:.8*km,pd:[.16,.07,.03],pc:[.43,.19,.07],pl:[.66,.36,.14],cv:.95,sp:.3,sh:34,mt:.35,ew,es:.4*es,ec:[.56,.60,.68]};
 if(m.startsWith('m_co'))return{tx:'co',dt:[1.5/ks,.7*kb],rb:kb,rs:1.2*ks,ma:ka(.62),mf:.1+kf,ms:1.1*km,pd:[.08,.25,.2],pc:[.17,.49,.41],pl:[.46,.74,.64],cv:1,sp:.2,sh:24,mt:.28,ew,es:.5*es,ec:[.80,.48,.31]};return null}
