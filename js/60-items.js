// ---------- crafted belt items (v1.69) ----------
// Plates, rods, gears, wire, ammo, circuits, kits and motors as steel models instead of flat blocks. Meshes: 59-items-data.js, pictures: tx/items_*
// (one set for all ten), made in Blender by models/belt_items. Drawn with the shader of 32-textured.js; ores stay with 41-minerals.js.
// Mesh space: decimetres, x along the belt, z up, base at 0.
let ITS=0; // slope of the belt under the item being drawn
const ITK={}; // item -> drawing key
// one model set: meshes IT (name -> [byte offset, corners]) in base64 b64, pictures tx/<set>_c/n/m.jpg; K gets name -> drawing key. Also used by 62-wall.js
function setInit(set,IT,b64,K,what){const raw=atob(b64),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,u8,gl.STATIC_DRAW);
 Object.keys(IT).forEach((k,i)=>{const[off,n]=IT[k],a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);for(const[l,c,t,nr,o]of[[0,3,gl.SHORT,false,0],[1,1,gl.UNSIGNED_BYTE,false,6],[2,3,gl.BYTE,true,8],[3,2,gl.UNSIGNED_SHORT,true,12]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,nr,16,off+o)}
  gl.bindBuffer(gl.ARRAY_BUFFER,TXR.ib);for(let j=0;j<5;j++){gl.enableVertexAttribArray(4+j);gl.vertexAttribPointer(4+j,4,gl.FLOAT,false,80,j*16);gl.vertexAttribDivisor(4+j,1)}gl.bindVertexArray(null);
  K[k]=set+String.fromCharCode(97+i);TXR.vao[K[k]]=[a,n]});
 const an=gl.getExtension('EXT_texture_filter_anisotropic'),small=matchMedia('(pointer:coarse)').matches;
 const load=s=>new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{const t=gl.createTexture();let src=i;if(small){const q=s==='m'?512:1024;src=document.createElement('canvas');src.width=src.height=q;src.getContext('2d').drawImage(i,0,0,q,q)}
  gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0);ok(t)};i.onerror=()=>no(new Error('missing picture '+set+'_'+s));i.src='tx/'+set+'_'+s+'.jpg'});
 txWait(txRetry(()=>Promise.all(['c','n','m'].map(load)),what).then(t=>{if(t)TXR.tex[set]=t}))}
// which way a belt or router item is heading: along the belt, turning with it through a corner
function itDir(b){if(b.t!=='belt'||!b.cv)return[DX[b.d],DY[b.d]];const p=Math.min(b.p,.96),q=beltPtV(b,p),r=beltPtV(b,p+.03),x=r[0]-q[0],y=r[1]-q[1],l=Math.hypot(x,y);return l>1e-6?[x/l,y/l]:[DX[b.d],DY[b.d]]}
function itPut(it,x,z,y,iv,dir){const key=ITK[it];if(!key||!txOK(key.slice(0,-1)))return;
 // each one lies a little askew (its own number iv decides how much), as if dropped on the belt
 const a=Math.atan2(dir?dir[1]:0,dir?dir[0]:1)+((iv??.5)*7919%1-.5)*.3,k=.1,c=Math.cos(a)*k,s=Math.sin(a)*k;
 const t=dir?ITS:0;txPut(key,[c,t*(c*dir?.[0]+s*dir?.[1])||0,s,s,t*(s*dir?.[0]-c*dir?.[1])||0,-c,0,k,0,x,y+.005,z],1,it==='cell'?.1:1,0,0); // a power cell that isn't charged stays dark
 const q=TXR.q[key],o=(q.n-1)*20;q.a[o+15]=3;q.a[o+3]=DK?DK[0]:0;q.a[o+7]=DK?DK[1]:0} // 3 = belt item: the two spare numbers say where a port's dark starts
try{if(gl&&TXR.P)setInit('items',ITM,ITB64,ITK,'belt items')}catch(e){console.error('belt item models off:',e)}
