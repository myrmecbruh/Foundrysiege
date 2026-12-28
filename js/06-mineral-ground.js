// ---------- mineral ground and soft feet (v2.00) ----------
// 1. MG: the ground round each deposit has its own stones and soil. Pictures: tx/gr_<ore>_c.webp (colour, height in alpha) and _n.webp (direction, shine),
//    made by models/ground (Blender, then Photoshop). They repeat every MG_M metres; the shader never shows the same spot twice next to each other (mgTap).
//    A new ore needs its two pictures, a place in MG_K and one in MG_DUST. The first MG_B lie all over the world and have a colour of their own in the ore map (mgSplat);
//    the others are white there, and the shader takes the one that belongs to the region it is in: so MG_K goes on in the order of the regions. Their pictures are fetched when first needed (mgWant).
// 2. GC: a picture of the ground from above round the player, so that whatever stands on it can take on the ground's own colour, relief and shine at its foot
//    and no seam shows. Drawn by the ground shader itself in small squares, only when they are new or changed. near = sharp, far = coarse for big things further off.
//    To blend something: set GB = metres of its foot to blend before put(), and 0 again after.
const MG_K=['io','co','coal','sap','shell','quartz','salt','lode','ember'],MG_B=3,MG_M=3,MG_DUST=[[.255,.135,.085],[.235,.205,.14],[.125,.115,.10],[.12,.09,.05],[.27,.245,.215],[.36,.345,.30],[.42,.33,.275],[.12,.095,.095],[.085,.07,.062]];
const MG={c:null,n:null,ok:0,rev:0,want:{},sp:null,cv:document.createElement('canvas'),raw:document.createElement('canvas')};
// a light copy (name+'_l') of a bank of soil, which is a net of 27 x 27 points: every other point is left out
function mgLight(nm){const o=HEAPIDX[nm],raw=atob(HEAPB64),q=i=>{const b=k=>raw.charCodeAt(o[0]+i*14+k),s=k=>{const v=b(k)|b(k+1)<<8;return v>32767?v-65536:v},c=k=>{const v=b(k);return v>127?v-256:v};return{p:[s(0)/16000,s(2)/16000,s(4)/16000],n:[c(6)/127,c(7)/127,c(8)/127]}},g=Gm(),V=(j,i)=>{const v=q(j*27+i);g.p.push(...v.p);g.n.push(...v.n);g.u.push(0,0)};
 for(let j=0;j<26;j+=2)for(let i=0;i<26;i+=2){V(j,i);V(j+2,i);V(j+2,i+2);V(j,i);V(j+2,i+2);V(j,i+2)}mesh(nm+'_l',g)}
let GB=0,GBH=0; // GBH: how high the soil is banked up there
function mgInit(){minUnpack(HEAPB64,HEAPIDX);for(let k=0;k<4;k++)mgLight('heap'+k);const G=gl,N=MG_K.length,small=matchMedia('(pointer:coarse)').matches,R=MG.R=small?512:1024,an=G.getExtension('EXT_texture_filter_anisotropic'),lv=Math.log2(R)+1;
 [MG.c,MG.n]=[0,1].map(i=>{const t=G.createTexture();G.activeTexture(G.TEXTURE10+i);G.bindTexture(G.TEXTURE_2D_ARRAY,t);G.texStorage3D(G.TEXTURE_2D_ARRAY,lv,G.RGBA8,R,R,N);G.texParameteri(G.TEXTURE_2D_ARRAY,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);if(an)G.texParameteri(G.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,8);return t});G.activeTexture(G.TEXTURE0);
 for(let l=MG_B;l<N;l++){const px=new Uint8Array(R*R*4),d=MG_DUST[l].map(v=>v*255);for(const i of[0,1]){const q=i?[128,128,40,255]:[...d,100];for(let a=0;a<px.length;a++)px[a]=q[a&3];G.activeTexture(G.TEXTURE10+i);G.bindTexture(G.TEXTURE_2D_ARRAY,i?MG.n:MG.c);G.texSubImage3D(G.TEXTURE_2D_ARRAY,0,0,0,l,R,R,1,G.RGBA,G.UNSIGNED_BYTE,px)}}G.activeTexture(G.TEXTURE0); // plain dust until their pictures are here
 MG_K.slice(0,MG_B).forEach((k,l)=>mgGet(k,l).forEach(p=>txWait(p)))}
function mgWant(k){const l=MG_K.indexOf(k);if(l<MG_B||MG.want[k]||MG.ok<2*MG_B)return;MG.want[k]=1;Promise.all(mgGet(k,l)).then(()=>{MG.rev++})}
function mgGet(k,l){const G=gl,R=MG.R;return['c','n'].map((s,i)=>txRetry(()=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>ok(m);m.onerror=()=>no(new Error('tx/gr_'+k+'_'+s));m.src='tx/gr_'+k+'_'+s+'.webp'}).then(m=>createImageBitmap(m,Object.assign({premultiplyAlpha:'none',colorSpaceConversion:'none'},m.width!==R?{resizeWidth:R,resizeHeight:R}:{}))).then(b=>{
  G.activeTexture(G.TEXTURE10+i);G.bindTexture(G.TEXTURE_2D_ARRAY,i?MG.n:MG.c);G.texSubImage3D(G.TEXTURE_2D_ARRAY,0,0,0,l,R,R,1,G.RGBA,G.UNSIGNED_BYTE,b);if(b.close)b.close();if(++MG.ok>=MG_B*2)for(const j of l<MG_B?[0,1]:[i]){G.activeTexture(G.TEXTURE10+j);G.bindTexture(G.TEXTURE_2D_ARRAY,j?MG.n:MG.c);G.generateMipmap(G.TEXTURE_2D_ARRAY)}G.activeTexture(G.TEXTURE0)}),'mineral ground '+k))}
// where which ore lies: one square per chunk like the splat map (06-ground2d.js), one colour per ore
function mgSplat(ch){const K=SPK,w=(CS+2*SPM)*K,c=MG.raw.getContext('2d'),g=MG.cv.getContext('2d');if(MG.raw.width!==w){MG.raw.width=MG.raw.height=w;MG.cv.width=MG.cv.height=CS*K}
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.fillStyle='#000';c.fillRect(0,0,w,w);c.globalCompositeOperation='lighter';c.translate((SPM-ch.cx*CS)*K,(SPM-ch.cy*CS)*K);const R=GRD.minM/S;
 chAround(ch,q=>{for(const n of q.nodes){const o=ore.get(n[1]*W+n[0]),i=o?MG_K.indexOf(o.t):-1;if(i<0||!chNear(ch,n[0],n[1],SPM+R))continue;const px=(n[0]+.5)*K,py=(n[1]+.5)*K,r=R*K,gr=c.createRadialGradient(px,py,0,px,py,r),col='#'+(['ff0000','00ff00','0000ff'][i]||'ffffff');gr.addColorStop(0,col+'ff');gr.addColorStop(.35,col+'e0');gr.addColorStop(1,col+'00');c.fillStyle=gr;c.fillRect(px-r,py-r,2*r,2*r)}});
 g.clearRect(0,0,CS*K,CS*K);g.drawImage(MG.raw,-SPM*K,-SPM*K);return MG.cv}
const MG_GLSL=()=>`const vec3 mgD[${MG_K.length}]=vec3[${MG_K.length}](${MG_DUST.map(d=>`vec3(${d})`).join()});uniform mediump sampler2DArray uMgC,uMgN;uniform sampler2D uMgS;uniform float uMgA;const float mgR=1./${(CH_N*CM).toFixed(2)};
/* the picture at p, moved to another spot of itself every metre or so, by slow noise */
void mgTap(vec2 p,float l,out vec4 c,out vec4 n){float k=vn(vec3(p*.33,4.))*9.,i=floor(k),f=k-i;vec2 u=p/${MG_M.toFixed(1)},dx=dFdx(u),dy=dFdy(u),a=u+h2(vec2(i,3.)),b=u+h2(vec2(i+1.,3.));vec4 c0=textureGrad(uMgC,vec3(a,l),dx,dy),c1=textureGrad(uMgC,vec3(b,l),dx,dy);
 float t=smoothstep(-.12,.12,(c1.a+f)-(c0.a+1.-f));c=mix(c0,c1,t);n=mix(textureGrad(uMgN,vec3(a,l),dx,dy),textureGrad(uMgN,vec3(b,l),dx,dy),t);}
/* weight falls with distance from the ore; stones that stand out reach furthest, so the edge is loose gravel on the ordinary soil */
void mgG(vec2 p,float flatK,inout vec3 b,inout float gh,inout vec2 sp,inout vec3 N,inout vec3 em){if(uMgA<=0.||flatK<=0.)return;/* nothing near: out, before the costly noise */{vec2 q=p*mgR;const float r=1.5*mgR;vec3 a=textureLod(uMgS,q+vec2(r,r),0.).rgb+textureLod(uMgS,q+vec2(-r,r),0.).rgb+textureLod(uMgS,q+vec2(r,-r),0.).rgb+textureLod(uMgS,q+vec2(-r,-r),0.).rgb;if(a.r+a.g+a.b<.004)return;}vec2 wp=p+(vec2(fb(vec3(p*.5,51.)),fb(vec3(p*.5,57.)))-.5)*3.;vec3 S=textureLod(uMgS,wp*mgR,0.).rgb*uMgA;float m=max(S.r,max(S.g,S.b));if(m<.01)return;
 int l=S.r>=m?0:S.g>=m?1:2;if(min(S.r,min(S.g,S.b))>m*.5){vec4 A=textureLod(uR1,p*mgR,0.);vec2 B=textureLod(uR2,p*mgR,0.).xy;float t=max(max(max(A.x,A.y),max(A.z,A.w)),max(B.x,B.y));l=A.x>=t?3:A.y>=t?4:A.z>=t?5:A.w>=t?6:B.x>=t?7:8;}vec3 du=mgD[l];vec4 c,n;mgTap(p,float(l),c,n);
 float e=m*2.1+(fb(vec3(p*1.3,61.))-.5)*.5,k=smoothstep(.0,.22,e+c.a*1.1-1.12)*flatK,h=smoothstep(.0,.9,e)*flatK;
 b=mix(b,du*clamp(dot(b,vec3(.33))/.2,.5,1.5),h*.6*(1.-k));b=mix(b,c.rgb*uG2.z,k);gh=mix(gh,c.a,k);sp=mix(sp,vec2(n.b*.9,mix(10.,70.,n.b)),k);em*=1.-k;
 /* magma from the heat veins of Ember Columns runs in the low places between the stones (gMag, rgSeep: 01-regions.js) */
 if(gMag>.02){vec4 z=rgSeep(p,max(c.a-.13,0.)*.1,gMag,.004);em+=z.rgb*z.a*k;b*=1.-.9*z.a*k;sp.x*=1.-z.a*k;}
 vec2 q=(n.rg*2.-1.)*min(1.4,uG0.y*.36);N=normalize(mix(N,normalize(vec3(q.x,1.,q.y)),k));}
`;
// ---- the ground from above ----
const GC={T:null,key:''},GC_L=matchMedia('(pointer:coarse)').matches?[{c:2,n:16,px:128,y:4,m:3},{c:12,n:16,px:64,y:40,m:2},{c:48,n:16,px:32,y:150,m:2}]:[{c:3,n:16,px:128,y:4,m:16},{c:12,n:16,px:64,y:40,m:6}]; // y: from how high it is looked at, m: squares a frame while playing. Phones draw the ground itself from these: 06-lean-ground.js
function gcInit(){const G=gl;GC.T=GC_L.map(L=>{const R=L.n*L.px,t=(GL_ON?[0,1,2]:[0,1]).map(()=>{const x=G.createTexture();G.activeTexture(G.TEXTURE8);G.bindTexture(G.TEXTURE_2D,x);G.texImage2D(G.TEXTURE_2D,0,G.RGBA8,R,R,0,G.RGBA,G.UNSIGNED_BYTE,null);for(const p of[G.TEXTURE_MIN_FILTER,G.TEXTURE_MAG_FILTER])G.texParameteri(G.TEXTURE_2D,p,G.LINEAR);return x}),f=G.createFramebuffer();
  G.bindFramebuffer(G.FRAMEBUFFER,f);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT1,G.TEXTURE_2D,t[0],0);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT2,G.TEXTURE_2D,t[1],0);if(t[2])G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT3,G.TEXTURE_2D,t[2],0);G.drawBuffers([G.NONE,G.COLOR_ATTACHMENT1,G.COLOR_ATTACHMENT2].concat(t[2]?[G.COLOR_ATTACHMENT3]:[]));G.clearColor(0,0,0,0);G.clear(G.COLOR_BUFFER_BIT);return{t,f,slot:[],R}});G.activeTexture(G.TEXTURE0)}
// called right after the ground was drawn, with its program and settings still in place. Draws the squares that are new or out of date, nearest first
// (a few per picture: all at once is five million costly pixels, and while the game loads they would be drawn over and over)
function gcTick(){const G=gl;if(TXR.pend)return;if(!GC.T)gcInit();const base=[JSON.stringify(GRD),mapSeed,RG.on,PL.on,VIS.bump,MG.rev].join();let on=false;
 GC_L.forEach((L,li)=>{const T=GC.T[li],a=Math.floor(P.x/L.c),b=Math.floor(P.z/L.c),h=L.n/2,todo=[];
  for(let y=b-h+1;y<b+h;y++)for(let x=a-h+1;x<a+h;x++){const i=mod(y,L.n)*L.n+mod(x,L.n),cx=Math.floor((x+.5)*L.c/CM),cy=Math.floor((y+.5)*L.c/CM),g=gvSlots[mod(cy,CH_N)*CH_N+mod(cx,CH_N)],r=RG.slot[mod(cy,CH_N)*CH_N+mod(cx,CH_N)],k=base+x+'|'+y+'|'+(g?g[2]:0)+(li<2?'w'+wrVer(x*L.c,y*L.c):'')+(r&&r[0]===cx&&r[1]===cy?'r':'');if(T.slot[i]!==k)todo.push([x,y,i,k,Math.max(Math.abs(x-a),Math.abs(y-b))])}
  if(!todo.length){T.full=true;return}if(todo.length>120)T.full=false;todo.sort((p,q)=>p[4]-q[4]);todo.length=Math.min(todo.length,todo.length<60?Math.min(L.m,li?2:6):T.full?L.m:li?6:16);
  if(!on){on=true;G.disable(G.DEPTH_TEST);G.enable(G.SCISSOR_TEST)}G.bindFramebuffer(G.FRAMEBUFFER,T.f);
  for(const[x,y,i,k]of todo){const X=(x+.5)*L.c,Z=(y+.5)*L.c,s=2/L.c,vx=mod(x,L.n)*L.px,vy=mod(y,L.n)*L.px,cx=Math.floor(X/CM),cy=Math.floor(Z/CM);T.slot[i]=k;G.viewport(vx,vy,L.px,L.px);G.scissor(vx,vy,L.px,L.px);
   LV=0;dlSet(UG);G.uniformMatrix4fv(UG.uVP,false,[s,0,0,0, 0,0,.001,0, 0,s,0,0, -X*s,-Z*s,0,1]);G.uniform3f(UG.uCam,X,L.y,Z);
   G.bindVertexArray(MESH.ground.vao);G.drawArraysInstanced(G.TRIANGLES,0,MESH.ground.count,1);
   let up=0;for(let v=Math.floor((Z-L.c/2)/S);v<=(Z+L.c/2)/S&&!up;v++)for(let u=Math.floor((X-L.c/2)/S);u<=(X+L.c/2)/S;u++)if(plK(u,v)===1||plK(u,v)===2||plK(u,v)===4){up=1;break}
   if(up){const home=rgHome(cx,cy),m=home?{vao:PL.vao,n:PL.n}:RG.mesh.get(chK(cx,cy));if(m&&m.n){const A=(l,a,b,c,d)=>G.vertexAttrib4f(l,a,b,c,d);A(2,0,0,0,0);A(3,1,0,0,0);A(4,0,1,0,0);A(5,0,0,1,0);A(6,0,0,0,1);A(7,1,1,1,0);for(const l of[8,9,10])A(l,0,0,0,0);G.bindVertexArray(m.vao);G.drawElements(G.TRIANGLES,m.n,G.UNSIGNED_INT,0)}}}});
 if(on){G.bindVertexArray(null);G.disable(G.SCISSOR_TEST);G.enable(G.DEPTH_TEST);G.bindFramebuffer(G.FRAMEBUFFER,BL.on?BL.ms.f:null);G.viewport(0,0,gc.width,gc.height)}}
// binds the pictures for the program in use; u = its table of uniform places
function gcSet(u){if(u._gc===undefined){const p=gl.getParameter(gl.CURRENT_PROGRAM);u._gc=gl.getUniformLocation(p,'uGcP');[['uGcC',8],['uGcN',9],['uGcF',5]].forEach(([n,i])=>gl.uniform1i(gl.getUniformLocation(p,n),i))}
 const on=GC.T&&GSTYLE>.5&&GRD.feet>0;gl.uniform4f(u._gc,P.x,P.z,on?GRD.feet/100:0,0);if(!on)return;for(const[i,t]of[[8,GC.T[0].t[0]],[9,GC.T[0].t[1]],[5,GC.T[1].t[0]]]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)}gl.activeTexture(gl.TEXTURE0)}
// c = colour and height, n = direction x, z, shine and gloss; false where the ground isn't known
const GC_GLSL=`uniform sampler2D uGcC,uGcN,uGcF;uniform vec4 uGcP;
bool gcAt(vec2 p,out vec4 c,out vec4 n){vec2 q=abs(p-uGcP.xy);float d=max(q.x,q.y),f=smoothstep(${(GC_L[0].c*5.67).toFixed(1)},${(GC_L[0].c*6.83).toFixed(1)},d);c=vec4(0.);n=vec4(.5,.5,.03,.1);if(uGcP.z<=0.||d>83.)return false;if(f>0.)c=textureLod(uGcF,p/${(GC_L[1].c*GC_L[1].n).toFixed(1)},0.)*f;if(f<1.){vec2 u=p/${(GC_L[0].c*GC_L[0].n).toFixed(1)};c+=textureLod(uGcC,u,0.)*(1.-f);n=mix(textureLod(uGcN,u,0.),n,f);}return c.a>.2;}
`;
// ---- loose pieces of the ore half sunk in the soil round a deposit, thinning out, and small stones at the foot of boulders ----
function mgRubble(n,o,x,z,i){const d=Math.hypot(x-P.x,z-P.z);if(d>46||GRD.rub<=0||rgBehind(x,z,8))return;const N=Math.round(24*GRD.rub/100);
 for(let j=0;j<N;j++){const u=hash(i*71+j*3+1),a=hash(i*73+j*5+2)*2*PI,r=1.9+u*u*4.2,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,tx=Math.floor(X/S),tz=Math.floor(Z/S);if(grid.get(tz*W+tx)||plK(tx,tz)===1)continue;
  const nm=orePc(o.t,j),M=MESH[nm];if(!M)continue;const s=(.14+.30*Math.pow(hash(i*79+j*7),2.2))*(1-u*.35)*Math.min(1,(46-d)/8);GB=.05+s*.16;put(nm,X,s*M.lift*(.05+.4*hash(i*83+j)),Z,hash(i*89+j)*6.28,M.rest[0]+(hash(i*97+j)-.5)*.5,M.rest[1]+(hash(i*101+j)-.5)*.5,s,s,s,DP_K[o.t]?DP_K[o.t].c:WHITE1,0)}GB=0}
const WHITE1=[1,1,1];
// the j-th loose piece of an ore
const orePc=(t,j)=>MESH['m_'+t+'k0']?'m_'+t+'k'+j%CHUNKS:'m_'+t+'r'+j%2;
// soil banked up round something with a foot of R metres and size s; left out where anything is built. Returns how high it stands at that foot
function mgHeap(x,z,R,s){const d=Math.hypot(x-P.x,z-P.z);if(d>70||GRD.heap<=0||GSTYLE<.5)return 0;const r=R*1.55+.25;for(let v=Math.floor((z-r)/S);v<=(z+r)/S;v++)for(let u=Math.floor((x-r)/S);u<=(x+r)/S;u++)if(grid.get(v*W+u)||plK(u,v)===1||plK(u,v)===2||plK(u,v)===4)return 0;
 const i=Math.round(x*13+z*7),h=Math.min(.5,.10+s*.085)*GRD.heap/100*Math.min(1,(70-d)/20),q=GB;GB=50;if(!rgBehind(x,z,r+1))put('heap'+(i&3)+(d<18*LODK?'':'_l'),x,0,z,hash(i)*6.28,0,0,r,h,r,WHITE1,0);GB=q;return h*.4}
// the heaps are drawn by the ground shader, just before the ground (what they cover isn't worked out twice), so they are the same ground, only higher
function mgHeaps(u=UG){LV=PL.on?-999:0;dlSet(u);for(let j=0;j<8;j++){const k='heap'+(j&3)+(j>3?'_l':''),b=BT[k];if(!b||!b.n)continue;const M=MESH[k];gl.bindVertexArray(M.vao);gl.bindBuffer(gl.ARRAY_BUFFER,IB);gl.bufferData(gl.ARRAY_BUFFER,b.arr.subarray(0,b.n*20),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,M.count,b.n)}}
// small stones at the foot of a boulder
function mgStones(r){const d=Math.hypot(r[0]-P.x,r[1]-P.z);if(d>38||r[2]<.7||GRD.rub<=0||rgBehind(r[0],r[1],r[2]*2+2))return;const i=Math.round(r[0]*13+r[1]*7),N=Math.min(12,Math.round((3+r[2]*2.2)*GRD.rub/100));
 for(let j=0;j<N;j++){const u=hash(i*71+j*3+1),a=hash(i*73+j*5+2)*2*PI,R=r[2]*(.42+u*u*.75),X=r[0]+Math.cos(a)*R,Z=r[1]+Math.sin(a)*R,tx=Math.floor(X/S),tz=Math.floor(Z/S);if(grid.get(tz*W+tx)||plK(tx,tz)===1)continue;
  const s=r[2]*(.05+.13*Math.pow(hash(i*79+j*7),2))*Math.min(1,(38-d)/8);GB=.04+s*.2;put('rock'+(hash(i*83+j)*ROCKLOW|0)+'_l',X,-s*.12,Z,hash(i*89+j)*6.28,(hash(i*97+j)-.5)*.6,(hash(i*101+j)-.5)*.6,s,s,s,r[8],0)}GB=0}
