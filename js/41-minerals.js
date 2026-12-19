// ---------- minerals from Blender (v1.26): iron, copper, coal, plain rocks ----------
// Data: 40-minerals-data.js, made by minerals/scripts/build_game.py. MINIDX[name]=[offset,vertices,corners]. A vertex is 10 bytes: position 3 x int16 (/16000), normal 3 x int8 (/127), crevice uint8.
// Then one uint16 per triangle corner: low 14 bits = vertex, bit 14 = the edge opposite this corner is sharp, bit 15 = the corner lies on a sharp edge (both feed the burnished edges in 07-gl.js).
// The crevice value goes into the mesh's u coordinate: the shader darkens crevices and lets the growth gather there. The growth itself is never baked: the Rocks sliders drive it live.
const ROCKV=12,MINLOD=45; // rocks have a light version, name+'_l', used beyond MINLOD metres
function mineralMeshes(){const raw=atob(MINB64),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);const dv=new DataView(u8.buffer);
 for(const nm in MINIDX){const[o,nv,nc]=MINIDX[nm],g=Gm();g.b=[];g.h=[];g.k=[];const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);let top=0;
  for(let c=0;c<nc;c+=3){const q=[0,1,2].map(j=>dv.getUint16(o+nv*10+(c+j)*2,true)),P3=q.map(x=>{const a=o+(x&16383)*10;return[0,2,4].map(k=>dv.getInt16(a+k,true)/16000)});
   const u=P3[1].map((x,i)=>x-P3[0][i]),w=P3[2].map((x,i)=>x-P3[0][i]),A=Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]);
   const alt=q.map((x,j)=>x&16384?A/(D(P3[(j+1)%3],P3[(j+2)%3])||1):0),kk=q.map((x,j)=>x&32768?(D(P3[(j+1)%3],P3[j])+D(P3[(j+2)%3],P3[j]))/2:0);
   q.forEach((x,j)=>{const a=o+(x&16383)*10;g.p.push(...P3[j]);top=Math.max(top,P3[j][1]);g.n.push(dv.getInt8(a+6)/127,dv.getInt8(a+7)/127,dv.getInt8(a+8)/127);g.u.push(dv.getUint8(a+9)/255,0);g.b.push(j===0?1:0,j===1?1:0,j===2?1:0);g.h.push(...alt);g.k.push(...kk)})}
  mesh(nm,g);MESH[nm].top=top}}
// look per mineral: rb/rs bumps, ma/mf/ms growth amount, facing and patch size, pd/pc/pl dark, middle and light tone of the growth, cv how much it gathers in crevices, sp/sh highlight, mt mirror strength, ew/es edge width and strength
function matOf(m){const kb=DBG.rb/1.1,ks=DBG.rs/1.1,ka=x=>Math.min(1,x*DBG.ma/.55),km=DBG.ms/.6,kf=DBG.mf+.05;
 if(m.startsWith('rock'))return{rb:DBG.rb,rs:DBG.rs,ma:DBG.ma,mf:DBG.mf,ms:DBG.ms,pd:[.11,.15,.07],pc:[.22,.3,.13],pl:[.42,.46,.25],cv:.6,sp:.03,sh:10,mt:0,ew:.35,es:.3};
 if(m.startsWith('m_coal'))return{rb:.15*kb,rs:1.4*ks,ma:ka(.5),mf:-.05+kf,ms:.9*km,pd:[.16,.16,.17],pc:[.36,.36,.36],pl:[.56,.56,.54],cv:.7,sp:.7,sh:60,mt:.6,ew:.12,es:.45};
 if(m.startsWith('m_io'))return{rb:.12*kb,rs:1.2*ks,ma:ka(.62),mf:kf,ms:.8*km,pd:[.16,.07,.03],pc:[.43,.19,.07],pl:[.66,.36,.14],cv:.95,sp:.35,sh:40,mt:.45,ew:.13,es:.45};
 if(m.startsWith('m_co'))return{rb:.1*kb,rs:1.2*ks,ma:ka(.62),mf:.1+kf,ms:1.1*km,pd:[.08,.25,.2],pc:[.17,.49,.41],pl:[.46,.74,.64],cv:1,sp:.28,sh:30,mt:.4,ew:.2,es:.5};return null}
