// ---------- zapper bolts hit the ground and props (v1.63, real assets v1.70) ----------
// v1.64: every piece is a made asset. Debris meshes come from Blender (models/hit_fx/debris.py, packed in 63-hit-fx-data.js),
// the spark, flash, dust, spore and scorch pictures from Photoshop (tx/fx_*.png, sources models/hit_fx/*.psd).
// A shot that hits no drone now stops on whatever it meets first: soil, stone, ore, a plant, a machine or a wreck, with its own
// hit effect and sound. Plants are found here (they live only on the GPU, 16-grass.js) and the ground is caught even when the aim
// ray steps past it at a steep angle. Nothing is damaged: only the look and sound change.
// Plant sizes per kind, from the LOD 0 meshes of 55-flora-data.js: [height, radius] at scale 1.
const ZH_SZ={needle:[.35,.07],tube:[.35,.08],coil:[.19,.08],ribbon:[.47,.05],bulb:[.31,.16],coral:[.21,.1],tent:[.34,.11],scroll:[.32,.13],harp:[.36,.14],hoops:[.28,.12],plates:[.32,.12],bellows:[.32,.13],cage:[.25,.13],cells:[.27,.14],updrip:[.33,.14],knot:[.23,.11],hand:[.24,.13],maze:[.15,.15],sprout:[.27,.13],finger:[.2,.13],fan:[.28,.13],polyp:[.07,.13],ribs:[.2,.17],tooth:[.18,.12],cup:[.08,.13],marrow:[.33,.12],tide:[.25,.14],drop:[.24,.13],foam:[.07,.13],crest:[.12,.15],rose:[.1,.12],cube:[.07,.13],brine:[.18,.13],hair:[.19,.13],filing:[.16,.14],spiky:[.09,.12],hover:[.22,.12],fern:[.2,.15],plume:[.3,.14],hexa:[.08,.12],pod:[.13,.12],char:[.12,.13],reed:[.5,.14],lash:[.3,.16],spray:[.23,.13],shelf:[.3,.13],bristle:[.26,.14],wick:[.38,.13]};
const ZH={nt:{},surf:null,bits:[],sp:[],ok:false,tex:{},P:null,last:0};
// nearest plant along the ray within tMax: {t,k} or null
function zhPlant(o,f,tMax){if(!floraAll||!VIS.clut)return null;let best=null,bt=tMax;const R2=(tMax+2)**2,a=f[0]*f[0]+f[2]*f[2];if(a<1e-6)return null;
 for(let k=0;k<floraAll.length;k++){const A=floraAll[k],sz=ZH_SZ[FLORA[k].k]||[.3,.1];for(let i=0;i<A.length;i+=4){const dx=A[i]-o[0],dz=A[i+1]-o[2];if(dx*dx+dz*dz>R2)continue;
  const sc=A[i+3],r=sz[1]*sc,h=sz[0]*sc,b=dx*f[0]+dz*f[2],c=dx*dx+dz*dz-r*r,d=b*b-a*c;if(d<0)continue;const q=Math.sqrt(d);let t0=(b-q)/a,t1=(b+q)/a;
  // clip to the plant's height: y = o.y + f.y t between 0 and h
  if(Math.abs(f[1])>1e-6){const g=gY(A[i],A[i+1]);let y0=(g-o[1])/f[1],y1=(g+h-o[1])/f[1];if(y0>y1)[y0,y1]=[y1,y0];t0=Math.max(t0,y0);t1=Math.min(t1,y1)}else{const y=o[1]-gY(A[i],A[i+1]);if(y<0||y>h)continue}
  if(t0<=t1&&t0>.3&&t0<bt){bt=t0;best={t:t0,k,x:A[i],z:A[i+1]}}}}return best}
// what the bolt will stop on, decided before fire() runs so the bolt and the sound agree. May set a stand-in aim (restored after)
function zhPick(){const o=eye(),f=fwd();let t=aim.hit?aim.t:99,s=null,fake=null;
 if(aim.hit){if(aim.b)s='steel';else if(aim.w)s='wreck';else if(aim.rock)s='rock';else if(nodes.some(n=>Math.abs(n[0]-aim.cell[0])<=1&&Math.abs(n[1]-aim.cell[1])<=1&&ore.get(n[1]*W+n[0])))s='ore';else s='soil'}
 // a machine, wreck or ore node close enough to press, weld or mine keeps the real aim: plants and ground don't block those
 if(aim.hit&&aim.t<20&&(aim.b||s==='ore'))return{s,fake:null,plant:null};
 {const g=rayGround(o,f,40);if(g!==null&&g<40&&g<t-.05){t=g;s='soil';fake={hit:true,t:g,b:null,w:null,rock:false,cell:[-9,-9],p:[o[0]+f[0]*g,0,o[2]+f[2]*g]}}}
 const pl=zhPlant(o,f,Math.min(40,t));if(pl){t=pl.t;s='plant';fake={hit:true,t:pl.t,b:null,w:null,rock:false,cell:[-9,-9],plant:pl.k,p:[o[0]+f[0]*pl.t,o[1]+f[1]*pl.t-gY(o[0]+f[0]*pl.t,o[2]+f[2]*pl.t),o[2]+f[2]*pl.t]}}
 return{s:t<40?s:null,fake,plant:pl&&pl.k,pl}}
const zhR=()=>Math.random(),zhV=s=>(zhR()-.5)*s,zhN=v=>{const l=Math.hypot(...v)||1;return v.map(c=>c/l)};
// ---- assets: Blender debris meshes and Photoshop sprites ----
function zhMesh(b64,idx){const raw=atob(b64),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);const dv=new DataView(u8.buffer);
 for(const k in idx){const[o,nv]=idx[k],g=Gm();for(let i=0;i<nv;i++){const a=o+i*9,x=dv.getInt16(a,true)/16000,y=dv.getInt16(a+2,true)/16000,z=dv.getInt16(a+4,true)/16000;g.p.push(x,y,z);g.n.push(dv.getInt8(a+6)/127,dv.getInt8(a+7)/127,dv.getInt8(a+8)/127);g.u.push(x+.5,z+.5)}
  mesh('hfx_'+k,g)}}
function zhInit(){zhMesh(HFXB64,HFXIDX);zhMesh(FLSB64,FLSIDX);zhMesh(SCPB64,SCPIDX);
 const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;layout(location=2)in vec4 aC;layout(location=3)in vec3 aA;layout(location=4)in vec3 aB;uniform mat4 uVP;out vec2 vU;out vec4 vC;out vec3 vA,vB,vP;void main(){vU=aU;vC=aC;vA=aA;vB=aB;vP=aP;gl_Position=uVP*vec4(aP,1.);}`;
 const FS=`#version 300 es
precision highp float;in vec2 vU;in vec4 vC;in vec3 vA,vB,vP;uniform sampler2D uS,uN;uniform float uAdd,uLit;uniform vec3 uL,uLC,uE;out vec4 o;
void main(){vec4 t=texture(uS,vU);o=uAdd>.5?vec4(t.rgb*t.a*vC.rgb*vC.a,1.):vec4(t.rgb*vC.rgb,t.a*vC.a);if(uAdd>.5||uLit<.01)return;
 vec3 q=texture(uN,vU).rgb,V=normalize(uE-vP),L=normalize(uL),A=normalize(vA),B=normalize(vB),N=normalize(cross(A,B));if(dot(N,V)<0.)N=-N;q.xy=(q.xy*2.-1.)*1.7;vec3 n=normalize(A*q.x+B*q.y+N*sqrt(max(.05,1.-dot(q.xy,q.xy))));
 float w=uLit>1.5?1.:0.,f=w>.5?min((.35+max(dot(n,L),0.))/(.35+max(L.y,0.)),2.2):.35+1.05*(dot(n,L)*.5+.5); /* on the ground: against flat soil, puffs: wrapped round, bright side and shade side */
 o.rgb*=f;float sh=q.z*w*(pow(max(dot(n,normalize(L+V)),0.),22.)+.3*pow(1.-max(dot(n,V),0.),2.));o.rgb+=uLC*sh*.8;o.a=min(1.,o.a+sh*t.a*vC.a*.5);}`;
 const sh=(ty,src)=>{const x=gl.createShader(ty);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
 const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);ZH.P=P;ZH.u={vp:gl.getUniformLocation(P,'uVP'),s:gl.getUniformLocation(P,'uS'),add:gl.getUniformLocation(P,'uAdd')};for(const n of['uN','uLit','uL','uLC','uE'])ZH.u[n]=gl.getUniformLocation(P,n);
 ZH.vao=gl.createVertexArray();gl.bindVertexArray(ZH.vao);ZH.vb=gl.createBuffer();ZH.vn=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ZH.vb);for(const[l,n,o]of[[0,3,0],[1,2,12],[2,4,20]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,o)}gl.bindVertexArray(null);
 for(const n of['spark','flash','dust','spore','scorch','mz_jet','mz_star','mz_arc','mz_shot','beam_mine','beam_weld','bead','bolt0','bolt1','bolt2','arcv0','arcv1','arcv2','plume0','plume1','plume2','shock']){const t=gl.createTexture(),i=new Image();i.onload=()=>{gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,/^bea/.test(n)?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0);ZH.tex[n]=t};i.onerror=()=>console.warn('missing picture fx_'+n);i.src='tx/fx_'+n+'.png'}
 for(const n of['scorch','stain','dust','kick'])zhNorm(n);
 ZH.ok=true}
// v3.04: relief and shine of the pictures that catch light (tx/fx_*_n.jpg from models/surface_maps: red, green = normal, blue = shine)
function zhNorm(n){const i=new Image();i.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.BROWSER_DEFAULT_WEBGL);gl.generateMipmap(gl.TEXTURE_2D);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.activeTexture(gl.TEXTURE0);ZH.nt[n]=t};i.onerror=()=>console.warn('missing picture fx_'+n+'_n');i.src='tx/fx_'+n+'_n.jpg'}
// ---- spawning ----
// a debris piece: m mesh, p metres, v m/s, s size, c colour, g glow (hot metal cools from g to 0)
function zhBit(m,p,v,s,c,t,g){p=p.slice();if(SPT)p[1]-=gY(p[0],p[2]);ZH.bits.push({m,p,v,r:[zhR()*6.3,zhR()*6.3,zhR()*6.3],w:[zhV(20),zhV(20),zhV(20)],s,c,t,t0:t,g:g||0});if(ZH.bits.length>(SHP.fly?700:200))ZH.bits.shift()}
// a sprite: k picture, mode 'b' billboard, 'st' streak along its velocity, 'fl' flat on the ground; add = additive light
function zhSp(k,mode,p,v,s,c,a,t,add,grow,drag){ZH.sp.push({T:SPT,k,mode,p:p.slice(),v,s,c,a,t,t0:t,add,grow:grow||0,drag:drag||0,rot:zhR()*6.3});if(ZH.sp.length>520)ZH.sp.shift()}
function zhSparks(p,n,bk,spd){for(let i=0;i<n;i++){const w=spd*(.4+zhR());zhSp('spark','st',p,[bk[0]*w+zhV(spd),Math.abs(bk[1])*w*.7+zhR()*spd*.8,bk[2]*w+zhV(spd)],.08+zhR()*.05,zhR()<.5?[1,.92,.7]:[1,.75,.4],1,.25+zhR()*.35,true,0,1)}}
const zhDim=c=>{const d=.2+.8*((typeof EF!=='undefined'?EF.day:1)??1);return c.map(v=>v*d)}; // dust has no light of its own: darker at night, as in 72-enemy-fx.js
const ZH_SOIL=[.30,.24,.20],ZH_DUST=[.62,.55,.48],ZH_STONE=[.52,.5,.49];
function zhHit(s,p,plant){const f=fwd(),bk=zhN([-f[0]*.7,.7,-f[2]*.7]),up=[p[0]+bk[0]*.03,p[1]+bk[1]*.03,p[2]+bk[2]*.03];
 const metal=s==='steel'||s==='wreck',fc=s==='plant'?FLORA[plant].glowC:[1,.92,.75];
 zhSp('flash','b',up,[0,0,0],metal?.55:.7,fc,1,.16,true,2.2);
 if(s==='soil'){for(let i=0;i<6;i++)zhBit('hfx_soil'+(i%3),up,[bk[0]*2+zhV(3),2+zhR()*3,bk[2]*2+zhV(3)],.06+zhR()*.09,ZH_SOIL.map(c=>c*(.75+zhR()*.5)),1.4+zhR());
  for(let i=0;i<2;i++)zhSp('dust','b',up,[zhV(.5),.5+zhR()*.4,zhV(.5)],.5+zhR()*.3,zhDim(ZH_DUST),.55,1.1+zhR()*.5,false,1.8,1.5);zhSparks(up,4,bk,2.5);zhSp('scorch','fl',[p[0],.02,p[2]],[0,0,0],.55+zhR()*.3,[1,1,1],.9,8,false)}
 else if(s==='rock'||s==='ore'){let m='hfx_stone',col=ZH_STONE,n=3;if(s==='ore'){const nd=nodes.find(q=>Math.abs((q[0]+.5)*S-p[0])<=S*1.6&&Math.abs((q[1]+.5)*S-p[2])<=S*1.6&&ore.get(q[1]*W+q[0]));if(nd&&MESH[orePc(ore.get(nd[1]*W+nd[0]).t,0)]){m=orePc(ore.get(nd[1]*W+nd[0]).t,0).slice(0,-1);col=(DP_K[ore.get(nd[1]*W+nd[0]).t]||{}).c||ONE3;n=m.endsWith('r')?2:CHUNKS}}
  for(let i=0;i<7;i++)zhBit(m+(i%n),up,[bk[0]*3+zhV(4),1.5+zhR()*3.5,bk[2]*3+zhV(4)],.05+zhR()*.07,col,1.4+zhR());zhSparks(up,8,bk,3.5);zhSp('dust','b',up,[zhV(.3),.4,zhV(.3)],.4,zhDim([.6,.58,.56]),.45,.8,false,1.6,1.5);if(p[1]<.4)zhSp('scorch','fl',[p[0],.02,p[2]],[0,0,0],.4,[1,1,1],.8,8,false)}
 else if(s==='plant'){const F=FLORA[plant],cs=[F.c[1],F.c[3],F.c[4],F.c[5]];for(let i=0;i<7;i++)zhBit('hfx_shred'+(i%3),up,[bk[0]*1.5+zhV(2.5),1+zhR()*2.2,bk[2]*1.5+zhV(2.5)],.07+zhR()*.07,cs[i%4],1.3+zhR()*.6);
  for(let i=0;i<5;i++)zhSp('spore','b',up.map((c,j)=>c+zhV(.15)),[zhV(.6),.3+zhR()*.5,zhV(.6)],.06+zhR()*.06,F.glowC,1,1.2+zhR(),true,0,1.2);zhSparks(up,2,bk,2)}
 else{zhSparks(up,14,bk,4.5);for(let i=0;i<3;i++)zhBit('hfx_sliver'+(i%2),up,[bk[0]*3+zhV(4),1+zhR()*3,bk[2]*3+zhV(4)],.04+zhR()*.04,[.3,.28,.26],1+zhR()*.6,1);
  zhSp('dust','b',up,[0,.6,0],s==='wreck'?.6:.3,zhDim(s==='wreck'?[.18,.16,.15]:[.55,.55,.58]),s==='wreck'?.7:.35,s==='wreck'?1.8:.6,false,1.8,1)}}
// ---- update and draw: debris through put() during render (zhDraw), sprites after the see-through pass (flush hook below) ----
function zhDraw(T){if(!zhReady())return;const now=performance.now()/1000,dt=paused?0:Math.min(.05,now-(ZH.last||now));ZH.last=now;
 for(const b of ZH.bits){b.t-=dt;const p=b.p,v=b.v,rest=p[1]<=b.s*.35&&Math.abs(v[1])<.4;if(!rest){v[1]-=9.8*dt;for(let i=0;i<3;i++){p[i]+=v[i]*dt;b.r[i]+=b.w[i]*dt}if(p[1]<b.s*.35){p[1]=b.s*.35;v[1]*=-.3;v[0]*=.5;v[2]*=.5;for(let i=0;i<3;i++)b.w[i]*=.4}}
  const k=Math.min(1,b.t/.35),sc=b.s*k,hot=b.g?Math.max(0,1-(b.t0-b.t)/.7):0,c=b.g?b.c.map((x,i)=>x+([1,.55,.18][i]-x)*hot*Math.min(1,b.g)):b.c;
  if(sc>.002&&MESH[b.m])put(b.m,p[0],p[1],p[2],b.r[0],b.r[1],b.r[2],sc,sc,sc,c,hot*1.6*Math.min(1,b.g))}
 ZH.bits=ZH.bits.filter(b=>b.t>0);
 for(const q of ZH.sp){q.t-=dt;for(let i=0;i<3;i++)q.p[i]+=q.v[i]*dt;if(q.mode==='st'){q.v[1]-=6*dt;const fl=.02+(q.T?gY(q.p[0],q.p[2]):0);if(q.p[1]<fl){q.p[1]=fl;q.v[1]*=-.35;q.v[0]*=.6;q.v[2]*=.6}}if(q.drag){const d=Math.exp(-q.drag*dt);for(let i=0;i<3;i++)q.v[i]*=d}}
 ZH.sp=ZH.sp.filter(q=>q.t>0)}
// 'ab' sprites run from p to b, half width s0 at p and s at b; u0..u1 = part of a repeating picture. crk = [name, count]: lightning that jumps to another picture 25 times a second
function zhCrackle(q){const n=performance.now()/40|0;if(q.cn===n)return;q.cn=n;q.k=q.crk[0]+(zhR()*q.crk[1]|0);if(zhR()<.5){q.s=-q.s;if(q.s0!==undefined)q.s0=-q.s0}}
// light for one group of sprites: its normal picture on unit 8 and the two sides of every sprite; null puts it all back
function zhLit(g,t,e){if(!g){gl.uniform1f(ZH.u.uLit,0);gl.disableVertexAttribArray(3);gl.disableVertexAttribArray(4);gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,ZH.o8);gl.activeTexture(gl.TEXTURE9);return}
 const K=skyState(time);gl.activeTexture(gl.TEXTURE8);ZH.o8=gl.getParameter(gl.TEXTURE_BINDING_2D);gl.bindTexture(gl.TEXTURE_2D,t);gl.activeTexture(gl.TEXTURE9);gl.uniform1i(ZH.u.uN,8);gl.uniform1f(ZH.u.uLit,g.lit);gl.uniform3f(ZH.u.uL,K.L[0],Math.max(.05,K.L[1]),K.L[2]);gl.uniform3fv(ZH.u.uLC,K.LC);gl.uniform3fv(ZH.u.uE,e);
 gl.bindBuffer(gl.ARRAY_BUFFER,ZH.vn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.nb),gl.STREAM_DRAW);for(const[l,o]of[[3,0],[4,12]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,o)}gl.bindBuffer(gl.ARRAY_BUFFER,ZH.vb)}
function zhSprites(){if(!ZH.ok||!ZH.sp.length)return;const e=eye(),f=fwd(),R=zhN([-f[2],0,f[0]]),Up=[R[1]*f[2]-R[2]*f[1],R[2]*f[0]-R[0]*f[2],R[0]*f[1]-R[1]*f[0]];
 const groups={};for(const q of ZH.sp){if(q.crk)zhCrackle(q);if(!ZH.tex[q.k])continue;const a0=q.t/q.t0,life=1-a0,s=q.s*(1+q.grow*life),fade=q.k==='scorch'?Math.min(1,q.t/3):q.k==='mz_shot'?1:q.k==='flash'?a0*a0:q.mode==='ab'?.4+.6*a0:q.k==='dust'?a0*Math.min(1,life*8):a0;
  const up=v=>q.T||!PL.on?v:[v[0],v[1]+gY(v[0],v[2]),v[2]];let A,B,p=up(q.p),w0=1,u0=0,u1=1;if(q.mode==='ab'){A=up(q.b).map((x,i)=>(x-p[i])/2);p=p.map((x,i)=>x+A[i]);const to=zhN(p.map((c,i)=>e[i]-c)),sd=zhN([A[1]*to[2]-A[2]*to[1],A[2]*to[0]-A[0]*to[2],A[0]*to[1]-A[1]*to[0]]);B=sd.map(x=>x*s);p=p.map((x,i)=>x+to[i]*(q.near||0));w0=(q.s0??q.s)/q.s;u0=q.u0||0;u1=q.u1??1} // stretched from p to b
  else if(q.mode==='fl'){const c=Math.cos(q.rot)*s,n=Math.sin(q.rot)*s;A=[c,0,n];B=[-n,0,c];if(!q.T&&PL.on&&q.p[1]<.3){const d=Math.max(.3,s*.7),[x,,z]=q.p,gx=(gY(x+d,z)-gY(x-d,z))/2/d,gz=(gY(x,z+d)-gY(x,z-d))/2/d;for(const V of[A,B])V[1]=V[0]*gx+V[2]*gz}} // lies along the slope
  else if(q.mode==='jet'){const to=zhN(p.map((c,i)=>e[i]-c)),x=q.ax,sd=zhN([x[1]*to[2]-x[2]*to[1],x[2]*to[0]-x[0]*to[2],x[0]*to[1]-x[1]*to[0]]);A=x.map(v=>v*q.l*.5);B=sd.map(v=>v*s)} // a flame or bolt along its axis ax, length l
  else if(q.mode==='st'){const sp=Math.hypot(...q.v),ax=sp>.05?q.v.map(x=>x/sp):R,to=zhN(p.map((c,i)=>e[i]-c)),sd=zhN([ax[1]*to[2]-ax[2]*to[1],ax[2]*to[0]-ax[0]*to[2],ax[0]*to[1]-ax[1]*to[0]]),L=s*(1.5+Math.min(4,sp*.5));A=ax.map(x=>x*L);B=sd.map(x=>x*s*.35)}
  else{const c=Math.cos(q.rot),n=Math.sin(q.rot);A=R.map((x,i)=>(x*c+Up[i]*n)*s);B=R.map((x,i)=>(-x*n+Up[i]*c)*s)}
  const key=(q.add?'a':'n')+(q.k==='scorch'?0:1)+q.k,g=groups[key]||(groups[key]=[]),col=[...(q.k==='scorch'||q.k==='stain'?zhDim(q.c):q.c),q.a*fade],V=(su,sv_,u_,v)=>{const sv=su<0?sv_*w0:sv_,u=u_?u1:u0;g.push(p[0]+A[0]*su+B[0]*sv,p[1]+A[1]*su+B[1]*sv,p[2]+A[2]*su+B[2]*sv,u,v,...col)};
  V(-1,-1,0,1);V(1,-1,1,1);V(1,1,1,0);V(-1,-1,0,1);V(1,1,1,0);V(-1,1,0,0);if(!q.add&&ZH.nt[q.k]){g.lit=q.mode==='fl'?2:1;const n=g.nb||(g.nb=[]);for(let i=0;i<6;i++)n.push(...A,...B)}}
 gl.useProgram(ZH.P);gl.uniformMatrix4fv(ZH.u.vp,false,VP);gl.uniform1i(ZH.u.s,9);gl.bindVertexArray(ZH.vao);gl.bindBuffer(gl.ARRAY_BUFFER,ZH.vb);gl.enable(gl.BLEND);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.activeTexture(gl.TEXTURE9);
 const ord=k=>(k[0]==='a'?2:0)+(k[1]==='0'?0:1),cull=gl.isEnabled(gl.CULL_FACE);for(const key of Object.keys(groups).sort((x,y)=>ord(x)-ord(y))){const g=groups[key],add=key[0]==='a';gl.uniform1f(ZH.u.add,add?1:0);gl.blendFunc(add?gl.ONE:gl.SRC_ALPHA,add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);gl.bindTexture(gl.TEXTURE_2D,ZH.tex[key.slice(2)]);
  if(key[1]==='0'){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-2)}gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g),gl.STREAM_DRAW);if(g.lit)zhLit(g,ZH.nt[key.slice(2)],e);gl.drawArrays(gl.TRIANGLES,0,g.length/9);if(g.lit)zhLit(null);gl.disable(gl.POLYGON_OFFSET_FILL)}
 gl.activeTexture(gl.TEXTURE0);if(cull)gl.enable(gl.CULL_FACE);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(null);gl.useProgram(prog)}
{const _fl=flush;flush=function(L,tr,scr=false){_fl(L,tr,scr);if(L===''&&tr&&!scr)try{zhSprites()}catch(e){if(!ZH.err)console.warn('hit sprites:',ZH.err=e.message)}}}
// made on the first frame drawn, once the GL context, its shared instance buffer (IB) and the other meshes exist
function zhReady(){if(ZH.ok||ZH.bad)return ZH.ok;try{if(gl&&IB)zhInit()}catch(e){ZH.bad=1;console.error('hit effects off:',e)}return ZH.ok}
{const _f=fire;fire=function(){if(!started||P.dead>0)return _f.apply(this,arguments);let k=null;try{k=zhPick()}catch(e){}
 const real=aim;if(k&&k.fake)aim=k.fake;ZH.surf=k?k.s:null;let foe=null;const _h=hurt;hurt=function(t){foe=t;return _h.apply(this,arguments)};
 try{_f.apply(this,arguments)}finally{hurt=_h;if(k&&k.fake)aim=real}
 const kind=typeof ZS!=='undefined'?ZS.kind:'shoot',d=typeof ZS!=='undefined'?ZS.d:40,press=typeof ZS!=='undefined'&&ZS.press;
 if(!press&&!foe&&kind==='shoot'&&k&&k.s&&d<39.9){const o=eye(),f=fwd();zhHit(k.s,[o[0]+f[0]*d,o[1]+f[1]*d-gY(o[0]+f[0]*d,o[2]+f[2]*d),o[2]+f[2]*d],k.plant);if(k.s==='plant'&&k.pl)fmHit(k.pl)}ZH.surf=null}}
