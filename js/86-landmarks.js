// ---------- the giant things of each region (v1.91): parasols, shells and ribs, glass waves, brine terraces, spine stacks and arches, columns ----------
// Models and pictures: 86-region-data.js and tx/rg<region>_*, made by models/regions in Blender and Photoshop.
// rgMarks(cx,cy) says what stands in a chunk; like the rest of the land it comes from the map's seed alone. Each stands on level ground, clear of ore, ramps and cliffs, with its feet inside its own chunk.
// Where a foot stands the tiles count as stone (nothing is built there) and nobody walks through; under caps and arches there is room.
// a kind: m models, n how many tries a chunk, s size in metres (from, to; most are small), y how deep it is sunk (share of its size), f feet [x, z, radius] in sizes, tilt, free: metres to keep from the next one
const RG_KIND=[null,
 [{m:['rg1a','rg1b'],n:4,s:[24,44],f:[[0,0,.085]],free:9},{m:['rg1s','rg1b'],n:4,s:[7,14],f:[[0,0,.08]],free:4},{m:['rg1s'],n:16,s:[1.2,4.5],f:[[0,0,.07]],tilt:.12,free:1.2}],
 [{m:['rg2a','rg2b'],n:2,s:[20,40],f:[[0,0,.27],[.26,0,.2],[-.26,0,.2]],free:7},{m:['rib'],n:2,s:[9,16],f:[],free:4},{m:['rg2a','rg2b'],n:7,s:[1.2,5],f:[[0,0,.36]],tilt:.5,free:1.5}],
 [{m:['rg3a','rg3b','rg3c'],n:6,s:[8,15],f:[[-.3,0,.62],[-.3,.75,.45],[-.3,-.75,.45]],free:3},{m:['rg3a','rg3c'],n:9,s:[1.5,5],f:[[-.2,0,.8]],free:1.5}],
 [{m:['rg4a'],n:2,s:[11,18],f:[[0,0,.86]],free:4},{m:['rg4b'],n:3,s:[8,15],f:[[0,0,.86]],free:2},{m:['rg4c'],n:7,s:[2.5,6],f:[[0,0,.8]],free:1.5}],
 [{m:['rg5a','rg5b'],n:3,s:[12,21],f:[[0,0,.33]],free:5},{m:['rg5c'],n:2,s:[13,22],f:[[-.99,0,.09],[.99,0,.09]],free:2},{m:['rg5a','rg5b'],n:4,s:[3.5,7],f:[[0,0,.33]],free:2},{m:['rg5s'],n:26,s:[.8,2.4],f:[],free:.4}],
 [{m:['rg6a'],n:3,s:[10,18],f:[[0,0,.72]],free:3},{m:['rg6b'],n:3,s:[9,16],f:[[-.55,0,.36],[0,0,.38],[.55,0,.36]],free:2},{m:['rg6s'],n:9,s:[2.5,6.5],f:[[0,0,.5]],free:1}]];
const RG_WALL=2.4; // smaller ones than this don't stand in anybody's way
RG.mk=new Map();
function rgMarks(cx,cy){if(!RG.on||rgHome(cx,cy))return[];rgFresh();const key='m'+chK(cx,cy);let l=RG.land.get(key);if(l)return l;l=[];RG.land.set(key,l);
 const x0=cx*CS,y0=cy*CS,wl=[0,0,0,0,0,0,0];for(const[a,b]of[[.5,.5],[.15,.15],[.85,.15],[.15,.85],[.85,.85]])rgW(x0+a*CS,y0+b*CS).forEach((v,n)=>wl[n]=Math.max(wl[n],v));if(!wl.some(v=>v>.6))return l;
 const L=rgLand(cx,cy),N=chNodes(cx,cy),r=chRand(cx,cy,27),level=(x,z,R)=>{const e=R/S+1.2,X=x/S-x0,Y=z/S-y0;if(X-e<0||Y-e<0||X+e>CS||Y+e>CS)return false;if(N.some(n=>Math.hypot(n[0]+.5-x/S,n[1]+.5-z/S)<e+4))return false;if(L)for(let j=Math.floor(Y-e);j<=Y+e;j++)for(let i=Math.floor(X-e);i<=X+e;i++){const k=L.k[j*CS+i];if(k===1||k===2)return false}return true};
 for(let t=1;t<=RG_N;t++){if(wl[t]<=.6)continue;for(const K of RG_KIND[t])for(let n=0;n<K.n;n++){const u=r(),s=K.s[0]+(K.s[1]-K.s[0])*u*u,a=r()*2*PI,mi=Math.floor(r()*K.m.length),q1=r(),q2=r(),c=Math.cos(a),d=Math.sin(a);let put=null;
   for(let tr=0;tr<9&&!put;tr++){const x=(x0+2+r()*(CS-4))*S,z=(y0+2+r()*(CS-4))*S;if(rgW(x/S,z/S)[t]<.7)continue;let feet,parts;
    if(K.m[mi]==='rib'){ // a rib cage: pairs of ribs along a line, the middle ones largest
     const np=4+Math.floor(q1*4),gap=s*.34;feet=[];parts=[];for(let i=0;i<np;i++){const k=(i-(np-1)/2)/np*2,h=s*(1-.5*k*k)*(.9+.2*hash(i*7+cx*31+cy*17+n)),w=s*.42*(1-.35*k*k),o=(i-(np-1)/2)*gap;for(const e of[1,-1]){if(hash(i*13+e+cx*5+cy*91+n)<.12)continue;const X=x+c*e*-w+d*o,Z=z-d*e*-w+c*o;feet.push([X,Z,h*.06]);parts.push(['rg2'+(i%2?'h':'i'),X,Z,h,a+(e>0?PI:0)])}}}
    else{feet=K.f.map(f=>[x+(c*f[0]+d*f[1])*s,z+(-d*f[0]+c*f[1])*s,f[2]*s]);parts=[[K.m[mi],x,z,s,a]];if(!feet.length)feet=[[x,z,.2]]}
    if(!feet.every(f=>level(f[0],f[1],f[2])))continue;
    if(l.some(o=>o.feet.some(g=>feet.some(f=>Math.hypot(f[0]-g[0],f[1]-g[1])<f[2]+g[2]+Math.max(K.free,o.free)))))continue;
    put={t,s,feet,parts,free:K.free,wall:s>=RG_WALL&&(K.f.length>0||parts.length>1),tilt:K.tilt?[(q1-.5)*2*K.tilt,(q2-.5)*2*K.tilt]:[0,0]}}
   if(put)l.push(put)}}
 return l}
// ---- feet: tiles that count as stone, and circles nobody walks through ----
function rgFoot(x,y){if(!RG.on)return false;const X=(x+.5)*S,Z=(y+.5)*S;for(const m of rgMarks(Math.floor(x/CS),Math.floor(y/CS)))if(m.wall)for(const f of m.feet)if(Math.hypot(f[0]-X,f[1]-Z)<f[2]+.75)return true;return false}
// the salt mounds can be climbed: their top surface as a square of heights (RG_TN x RG_TN over -1..1, in sizes), read from the model itself
const RG_TN=128,RG_TOP={};
function rgTop(k){if(RG_TOP[k])return RG_TOP[k];const[o,nv,ni]=RGMIDX[k],a=Math.floor(o/3)*3,b=atob(RGMB64.slice(a/3*4,Math.ceil((o+nv*14+ni*2)/3)*4)),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);
 const d=new DataView(u.buffer),n=RG_TN,h=new Float32Array(n*n),v=i=>{const q=o-a+i*14;return[(d.getInt16(q,true)/16000+1)*n/2-.5,d.getInt16(q+2,true)/16000,(d.getInt16(q+4,true)/16000+1)*n/2-.5]};
 for(let t=0;t<ni;t+=3){const[A,B,C]=[0,1,2].map(j=>v(d.getUint16(o-a+nv*14+(t+j)*2,true))),D=(B[2]-C[2])*(A[0]-C[0])+(C[0]-B[0])*(A[2]-C[2]);if(Math.abs(D)<1e-9)continue;
  for(let z=Math.max(0,Math.ceil(Math.min(A[2],B[2],C[2])));z<=Math.min(n-1,Math.max(A[2],B[2],C[2]));z++)for(let x=Math.max(0,Math.ceil(Math.min(A[0],B[0],C[0])));x<=Math.min(n-1,Math.max(A[0],B[0],C[0]));x++){const p=((B[2]-C[2])*(x-C[0])+(C[0]-B[0])*(z-C[2]))/D,q=((C[2]-A[2])*(x-C[0])+(A[0]-C[0])*(z-C[2]))/D;if(p<-1e-6||q<-1e-6||p+q>1+1e-6)continue;const y=p*A[1]+q*B[1]+(1-p-q)*C[1];if(y>h[z*n+x])h[z*n+x]=y}}
 return RG_TOP[k]=h}
function rgTopAt(m,x,z){const p=m.parts[0],c=Math.cos(p[4]),d=Math.sin(p[4]),X=x-p[1],Z=z-p[2],n=RG_TN,u=((c*X-d*Z)/p[3]+1)*n/2-.5,v=((d*X+c*Z)/p[3]+1)*n/2-.5,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=n-1||j>=n-1)return 0;const h=rgTop(p[0]),a=j*n+i,f=u-i,g=v-j;return((h[a]*(1-f)+h[a+1]*f)*(1-g)+(h[a+n]*(1-f)+h[a+n+1]*f)*g)*p[3]}
{const _t=terrH;terrH=function(x,z){let h=_t(x,z);if(!RG.on)return h;const cx=Math.floor(x/CM),cy=Math.floor(z/CM);if(rgHome(cx,cy))return h;for(const m of rgMarks(cx,cy))if(m.wall)if(m.t===4){if(Math.abs(m.parts[0][1]-x)<m.s&&Math.abs(m.parts[0][2]-z)<m.s)h=Math.max(h,rgTopAt(m,x,z))}else for(const f of m.feet)if((f[0]-x)**2+(f[1]-z)**2<f[2]*f[2])return Math.max(h,m.s*.6);return h}}
{const _w=rgWarm;rgWarm=function(x,y){_w(x,y);rgMarks(x,y)}}
// ---- pictures: a region's are fetched when it first comes into view ----
const RGT={};
const RG_LOW={3:1,5:1}; // regions whose light models (name+'_l') have a sheet of their own, made by models/lod
function rgPics(t){const all=RG_LOW[t]?6:3;if(RGT[t])return RGT[t].ok===all;const g=RGT[t]={ok:0},an=gl.getExtension('EXT_texture_filter_anisotropic'),small=matchMedia('(pointer:coarse)').matches,T=[];
 (RG_LOW[t]?['c','n','m','l_c','l_n','l_m']:['c','n','m']).forEach((k,i)=>{txRetry(()=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(new Error('tx/rg'+t+'_'+k));im.src='tx/rg'+t+'_'+k+'.webp'}).then(im=>createImageBitmap(im,Object.assign({premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:'flipY'},small?{resizeWidth:1024,resizeHeight:1024}:{}))).then(b=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameteri(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0);T[i]=x;if(++g.ok===all){const d=MINTX.t.stone[3];MINTX.t['rg'+t]=[...T.slice(0,3),d];if(all>3)MINTX.t['rg'+t+'_l']=[...T.slice(3),d]}}),'region '+t)});return false}
// ---- drawing, at true heights ----
{const _m=mineralMeshes;mineralMeshes=function(){_m();minUnpack(RGMB64,RGMIDX)}}
// surface: sp sh highlight, mt how much sky it mirrors, d close-up picture [repeats a metre, depth], c overall tint
const RG_SURF=[null,{sp:.25,sh:22,mt:.12,d:[.35,.4],c:[.8,.92,.72]},{sp:.35,sh:34,mt:.3,d:[.4,.18],c:[.68,.64,.6]},{sp:.55,sh:90,mt:.6,d:[.3,.05],c:[.42,.45,.43]},{sp:.7,sh:60,mt:.55,d:[.4,.2],c:[.74,.69,.65]},{sp:.7,sh:40,mt:.5,d:[.8,.4],c:[1.1,1,1]},{sp:.2,sh:22,mt:.1,d:[.5,.5],c:[.9,.9,.95]}];
{const _o=matOf,z=[0,0,0];matOf=function(m){if(m[0]!=='r'||m[1]!=='g'||!RGMIDX[m])return _o(m);const q=RG_SURF[+m[2]];return{tx:'rg'+m[2]+(RG_LOW[m[2]]&&m.endsWith('_l')?'_l':''),dt:q.d,rb:1,rs:1,ma:0,mf:0,ms:1,pd:z,pc:z,pl:z,cv:0,sp:q.sp,sh:q.sh,mt:q.mt,ew:1,es:.35,ec:[.6,.58,.55]}}}
function rgLmDraw(){if(!RG.on)return;const a=Math.floor(P.x/CM),b=Math.floor(P.z/CM);LAYER='lm';let any=false;
 for(let y=b-CH_SEEN;y<=b+CH_SEEN;y++)for(let x=a-CH_SEEN;x<=a+CH_SEEN;x++){if(rgBehind((x+.5)*CM,(y+.5)*CM,100))continue;for(const m of rgMarks(x,y)){const d=Math.hypot(m.feet[0][0]-P.x,m.feet[0][1]-P.z);if(d>m.s*28||!rgPics(m.t))continue;any=true;const h=m.y??(m.y=gY(m.feet[0][0],m.feet[0][1])),l=d>m.s*2.6+32?'_l':'';GB=.15+Math.min(.8,m.s*.05);for(const q of m.parts)put(q[0]+l,q[1],h,q[2],q[4],m.tilt[0],m.tilt[1],q[3],q[3],q[3],RG_SURF[m.t].c,0)}}
 GB=0;if(any){LV=0;dlSet(U);flush('lm',false);LV=-999;dlSet(U)}LAYER=''}
