// ---------- the alien regions (v1.91, roadmap phase 3) ----------
// Past the starting plateau the endless world is split into regions of about 300 m, each with its own land, ground, light, plants and giant landmarks.
//   1 Parasol Reef   2 Giants' Rest   3 Glass Surf   4 Brine Stairs   5 Lodestone Thicket   6 Ember Columns
// Everything here is pure: it comes from the map's seed and a place, whatever has been loaded before.
//   rgW(x,y): how much of each region lies at a tile place (6 numbers, all 0 at home), rgT(cx,cy): the region a chunk counts as.
//   rgLand(cx,cy): the land of one chunk outside the plateau map, or null when it is all flat: h = 97 x 97 heights a metre apart, k = 48 x 48 tile kinds (as plK).
//   Table mountains are one or two tiers high, always with ramps, and never touch each other: each keeps inside its own chunk or block of 2 x 2 chunks, so nobody can get shut in.
// RG.dep: the regions have deposits of their own (v2.03+); RG.keep: chunks somebody had already built in when they came, which stay as they were.
// RG.spare: tiles [x, y, w, h] built on before v2.04, where no landmark may reach (their shape was only guessed at until then).
// RG.solo: chunks that keep their single deposits because somebody had built there before the clusters (v2.73), RG.built: those tiles, for landmarks that would now grow elsewhere.
// Saves from before v1.91 with something built out there keep the old flat land (RG.on = false), see svApply.
const RG_ORE=[null,'sap','shell','quartz','salt','lode','ember']; // what each region is dug for (89-deposits.js)
const RG={on:false,dep:true,keep:new Set(),spare:[],solo:new Set(),built:[],C:150,T:7,home:[HW/2,HH/2],cell:new Map(),land:new Map(),seed:null}; // C: tiles between region middles, T: metres a tier
const rgNs=(x,y,s)=>{x/=s;y/=s;const a=Math.floor(x),b=Math.floor(y);x-=a;y-=b;x=x*x*(3-2*x);y=y*y*(3-2*y);const h=a*7919+b*104729,p=hash(h),q=hash(h+7919),r=hash(h+104729),t=hash(h+112648);return(p*(1-x)+q*x)*(1-y)+(r*(1-x)+t*x)*y}; // vnoise without the small functions, about twice as fast
const RG_N=6,RG_RING1=[1,2,3,1,2,3,1,2],RG_FAR=[6,4,6,5,1,6,2,3];
const rgHome=(cx,cy)=>cx>=-FM/CS&&cy>=-FM/CS&&cx<(HW+FM)/CS&&cy<(HH+FM)/CS; // chunks of the plateau map
function rgFresh(){if(RG.seed===mapSeed&&RG.cell.size<3000&&RG.land.size<4000)return;RG.seed=mapSeed;RG.cell=new Map();RG.land=new Map();RG.gl=new Map();RG.lx=NaN}
// one region: its middle and kind. The three near kinds lie round the plateau, then brine and lodestone, embers further out
function rgCell(i,j){const k=chK(i,j);let c=RG.cell.get(k);if(c)return c;const r=chRand(i,j,21),q=Math.max(Math.abs(i),Math.abs(j)),x=RG.home[0]+(i+(r()-.5)*.3)*RG.C,y=RG.home[1]+(j+(r()-.5)*.3)*RG.C;let t=0;
 if(q){const a=(Math.atan2(j,i)/(2*PI)+1)*8*q,n=Math.round(a)%(8*q),o=Math.abs(mapSeed)%(8*q);t=q===1?RG_RING1[(n+o)%8]:q===2?((n+o)%8===5?1+Math.floor(r()*3):4+(n+o)%2):RG_FAR[Math.floor(r()*8)]}
 c=[x,y,t];RG.cell.set(k,c);return c}
const rgBuf=new Float32Array(RG_N+1);
const rgHy=(a,b)=>Math.sqrt(a*a+b*b); // Math.hypot is many times slower
function rgW(x,y){const w=rgBuf;w.fill(0);if(!RG.on)return w;rgFresh();
 const out=Math.hypot(Math.max(-FM-x,x-HW-FM,0),Math.max(-FM-y,y-HH-FM,0));if(out<=0)return w;const f=plS(0,26,out),o=Math.abs(mapSeed)%7919;
 const X=x+30*(rgNs(x+o,y+500,38)-.5)+7*(rgNs(x+o,y+900,9)-.5),Y=y+30*(rgNs(x+o+700,y,38)-.5)+7*(rgNs(x+o+300,y,9)-.5),i=Math.round((X-RG.home[0])/RG.C),j=Math.round((Y-RG.home[1])/RG.C),d=[];let lo=1e9;
 for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const c=rgCell(i+a,j+b);if(!c[2])continue;const l=rgHy(X-c[0],Y-c[1]);d.push(l,c[2]);lo=Math.min(lo,l)}
 let s=0;for(let n=0;n<d.length;n+=2){const v=1-(d[n]-lo)/14;if(v>0){w[d[n+1]]+=v;s+=v}}
 for(let n=1;n<=RG_N;n++)w[n]*=f/s;return w}
// the main region at a place, 0 = none
function rgMain(x,y){const w=rgW(x,y);let b=0,m=.5;for(let n=1;n<=RG_N;n++)if(w[n]>=m){m=w[n];b=n}return b}
const rgT=(cx,cy)=>rgMain((cx+.5)*CS,(cy+.5)*CS);
// how the table mountains of each region look. big: chance of one large one in a block of 2 x 2 chunks, p: else, chance of a small one in each chunk, two: chance of a second tier,
// wd: width of the cliff, ro: roughness of the outline, pw: 2 = round, more = squarer, hex: six-sided steps this wide
const RG_LAND=[null,{big:.3,p:.4,two:.3,wd:1.5,ro:5,pw:2},{big:.35,p:.25,two:.15,wd:2.1,ro:4,pw:2},{big:.35,p:.4,two:.35,wd:1.2,ro:7,pw:2.4},{big:.6,p:.6,two:.85,wd:1.3,ro:3,pw:2.8},{big:.45,p:.5,two:.5,wd:1.6,ro:7,pw:2.2},{big:.5,p:.6,two:.7,wd:.7,ro:4,pw:2.4,hex:1.7}];
const RG_LR=12,RG_HR=3.6; // a ramp's length and half its width
// the table mountains of one block (2 x 2 chunks, first chunk bx*2, by*2). Each stays inside its own box of whole chunks. A tier: middle x, y, half sizes a, b, ramps [direction 0-3 = +x -x +y -y, place across it, where its top edge is]
function rgBlock(bx,by){const key='b'+chK(bx,by);let l=RG.land.get(key);if(l)return l;l=[];RG.land.set(key,l);const r=chRand(bx,by,25);
 const add=(x0,y0,n)=>{const R=n/2,X=x0+R,Y=y0+R,t=rgMain(X,Y);if(!t)return;const q=RG_LAND[t];if(n>CS){if(r()>=q.big)return 0}else if(r()>=q.p)return;const two=r()<q.two,big=n>CS,ax=r()<.5?0:1,sg=r()<.5?-1:1;let A,B;
  if(big){A=25+r()*8;B=25+r()*8}else if(two){A=14.5+r()*2;B=17+r()*1.5}else{A=8+r()*6;B=9+r()*8}
  const lim=R-1.8-RG_LR,box=[x0,y0,x0+n,y0+n],m={box,t,q,tiers:[]};
  // A lies along axis ax, which the ramps down to the land follow; B along the other
  const ca=big?(r()-.5)*2*(R-A-13.5>0?R-A-13.5:0):-sg*(A-Math.min(A,lim-1)+(two?0:r()*Math.max(0,2*lim-2*A+2)*.5)),cb=(r()-.5)*2*Math.max(0,R-4.5-B)*.8;
  const mk=(a,b,ra,rb,base)=>({x:X+(ax?b:a),y:Y+(ax?a:b),a:ax?rb:ra,b:ax?ra:rb,base,ramps:[]}),pw=q.pw;
  const T1=mk(ca,cb,A,B,0),edge=(T,d,c)=>{const f=d<2,k=f?(c-T.y)/T.b:(c-T.x)/T.a,e=(f?T.a:T.b)*Math.pow(Math.max(.05,1-Math.pow(Math.abs(k),pw)),1/pw)-1;return(f?T.x:T.y)+(d&1?-e:e)};
  const ramp=(T,d,c)=>T.ramps.push([d,c,edge(T,d,c)]),D=ax*2;
  const s2=r()<.5?-1:1; // the second tier stands to this side along B, its ramp points back
  const mb=ax?X+cb:Y+cb;
  if(big){ramp(T1,D,mb+(r()-.5)*B);ramp(T1,D+1,mb+(r()-.5)*B)}
  else ramp(T1,D+(sg<0?1:0),two?mb-s2*10.5:mb+(r()-.5)*B*.8);
  m.tiers.push(T1);
  if(two){const T2=big?mk(ca+(r()-.5)*6,cb+s2*(B*.3),A*(.4+r()*.16),B*(.36+r()*.12),1):mk(ca-sg*1.2,cb+s2*8.2,A-4.8,7.4,1);ramp(T2,(1-ax)*2+(s2>0?1:0),(ax?T2.y:T2.x)+(big?(r()-.5)*T2[ax?'b':'a']*.7:0));m.tiers.push(T2)}
  l.push(m);return 1};
 if(wtBlock(bx,by))return l; // a valley or a lake instead (97-water.js)
 const x0=bx*2*CS,y0=by*2*CS;let home=false;for(let j=0;j<2;j++)for(let i=0;i<2;i++)if(rgHome(bx*2+i,by*2+j))home=true;
 if(home||!add(x0,y0,2*CS))for(let j=0;j<2;j++)for(let i=0;i<2;i++)if(!rgHome(bx*2+i,by*2+j))add(x0+i*CS,y0+j*CS,CS);return l}
// Work that is done ahead of time comes as generators, so that it can be spread over frames (rgTick); rgRun does one in one go, for whoever can't wait (v2.27)
const rgRun=g=>{for(;;){const s=g.next();if(s.done)return s.value}};
const rgLand=(cx,cy)=>{if(!RG.on||rgHome(cx,cy))return null;if(cx===RG.lx&&cy===RG.ly&&RG.seed===mapSeed)return RG.ll;rgFresh();const L=RG.land.get(chK(cx,cy));if(L!==undefined){RG.lx=cx;RG.ly=cy;return RG.ll=L}return rgRun(rgLandG(cx,cy))};
function*rgLandG(cx,cy){if(!RG.on||rgHome(cx,cy))return null;if(cx===RG.lx&&cy===RG.ly&&RG.seed===mapSeed)return RG.ll;rgFresh();const key=chK(cx,cy);let L=RG.land.get(key);if(L===undefined){L=null;const x=cx*CS,y=cy*CS,bx=Math.floor(cx/2),by=Math.floor(cy/2),M=rgBlock(bx,by).find(m=>x>=m.box[0]&&x<m.box[2]&&y>=m.box[1]&&y<m.box[3]);if(M)L=yield*rgMakeG(cx,cy,M);else{const p=wtBlock(bx,by)?null:rgPit(cx,cy);L=p?yield*rgSinkG(cx,cy,p):yield*wtDigG(cx,cy)}RG.land.set(key,L)}RG.lx=cx;RG.ly=cy;return RG.ll=L}
// where brine stands (below .4) and where the ground cracks glow (above .6), at a tile place
const rgWet=(x,y)=>{const o=Math.abs(mapSeed)%7919;return rgNs(x+o+1300,y+o,15)*.7+rgNs(x+o,y+o+1700,5.5)*.3},rgHot=(x,y)=>{const o=Math.abs(mapSeed)%7919;return rgNs(x+o+2300,y+o,17)*.7+rgNs(x+o,y+o+2700,7)*.3};
let rgPool=(x,y)=>RG.on&&!rgHome(Math.floor(x/CS),Math.floor(y/CS))&&rgW(x,y)[4]>.3&&rgWet(x,y)<.42;
function*rgMakeG(cx,cy,M){const q=M.q,H=PL.H,T=RG.T,n=2*CS+1,o=Math.abs(mapSeed)%7919,h=new Float32Array(n*n).fill(-H),core=new Uint8Array(n*n),hx=q.hex,pw=q.pw,[X0,Y0,X1,Y1]=M.box,LR=RG_LR,HR=RG_HR,big=X1-X0>CS,lim=big?13:7;let any=0;
 for(let j=0,i=0;j<n;j++,j%8||(yield))for(let m=0;m<n;m++,i++){const x=cx*CS+m/2,y=cy*CS+j/2,bd=Math.min(x-X0,y-Y0,X1-x,Y1-y);if(bd<1.5)continue;let g=0,N,wd,ex=x,ey=y;
  for(const t of M.tiers){if(t.base&&g<T-.05)break;let f=0;const r0=(Math.pow(Math.pow(Math.abs(x-t.x)/t.a,pw)+Math.pow(Math.abs(y-t.y)/t.b,pw),1/pw)-1)*Math.min(t.a,t.b);let near=0;
   for(const r of t.ramps){const d=r[0],ra=d===0?x-r[2]:d===1?r[2]-x:d===2?y-r[2]:r[2]-y,rb=Math.abs((d<2?y:x)-r[1]);if(ra>-8&&ra<LR+1&&rb<9)near=1}
   if(!near&&r0>lim)continue;if(!near&&r0<-lim){g+=T;continue}
   if(N===undefined){if(hx){const a=Math.round(y/(1.5*hx)),b=Math.round(x/(1.732*hx)-(a&1)/2);let best=1e9;for(let c=-1;c<=1;c++)for(let e=-1;e<=1;e++){const A=a+c,X=(b+e+(A&1)/2)*1.732*hx,Y=A*1.5*hx,l=(X-x)*(X-x)+(Y-y)*(Y-y);if(l<best){best=l;ex=X;ey=Y}}}
    N=q.ro*(rgNs(ex+o,ey+o,9)-.5)+(hx?0:2*(rgNs(x+o+90,y,2.8)-.5))+(big?13*(rgNs(ex+o+300,ey+o,17)-.5):0);wd=q.wd*(.8+.5*rgNs(x+o,y+o+60,4))}
   let d=(Math.pow(Math.pow(Math.abs(ex-t.x)/t.a,pw)+Math.pow(Math.abs(ey-t.y)/t.b,pw),1/pw)-1)*Math.min(t.a,t.b)+N*(t.base?.6:1);
   for(const r of t.ramps){const k=r[0],ra=k===0?ex-r[2]:k===1?r[2]-ex:k===2?ey-r[2]:r[2]-ey,rb=Math.abs((k<2?ey:ex)-r[1]),c=(1-plS(5,8.5,rb))*plS(-6,-2,ra);if(c>0)d+=(ra-d)*c}
   if(!t.base)d=Math.max(d,3.6-bd);f=d<=0?1:1-plS(0,wd,d);if(d>0&&d<wd+1.8&&!hx)f=Math.max(f,.22*rgNs(x+o+7,y+o,3.1)*(1-plS(wd*.6,wd+1.8,d)));
   for(const r of t.ramps){const k=r[0],s=(k===0?x-r[2]:k===1?r[2]-x:k===2?y-r[2]:r[2]-y)/LR,rb=Math.abs((k<2?y:x)-r[1]);if(s>=-.1&&s<=1&&rb<HR+1.4){f=Math.max(f,Math.min(1,.75*(1-s)+.25*(1-plS(0,1,s)))*(1-plS(HR,HR+1.4,rb)));if(s>=0&&rb<=HR)core[i]=1}}
   g+=T*f}
  if(g>.01){any=1;h[i]=Math.abs(g-T)<.01?T-H:Math.abs(g-2*T)<.01?2*T-H:g-H}}
 if(!any)return null;yield;
 const k=new Uint8Array(CS*CS),flat=v=>v===-H||v===T-H||v===2*T-H;
 for(let y=0;y<CS;y++)for(let x=0;x<CS;x++){const a=2*y*n+2*x;let lo=99,hi=-99,st=0,c=1;for(let j=0;j<3;j++)for(let i=0;i<3;i++){const p=a+j*n+i,v=h[p];if(v<lo)lo=v;if(v>hi)hi=v;if(i)st=Math.max(st,Math.abs(v-h[p-1]));if(j)st=Math.max(st,Math.abs(v-h[p-n]));if(!core[p]&&!flat(v))c=0}
  k[y*CS+x]=hi-lo<1e-4?0:c&&st<.6?2:1}
 // clear of stone and ore next to cliffs and ramps
 const near=k.slice();for(let y=0;y<CS;y++)for(let x=0;x<CS;x++){if(k[y*CS+x])continue;let c=0;for(let b=-2;b<=2&&!c;b++)for(let a=-2;a<=2;a++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<CS&&Y<CS&&near[Y*CS+X]){c=near[Y*CS+X]===2||Math.max(Math.abs(a),Math.abs(b))<2;if(c)break}}if(c)k[y*CS+x]=3}
 return{h,k,t:M.t,cx,cy}}
// heights and tiles outside the plateau map
function rgY(x,z){const cx=Math.floor(x/CM),cy=Math.floor(z/CM),L=rgLand(cx,cy);if(!L)return-PL.H;x-=cx*CM;z-=cy*CM;const n=CM+1,i=Math.min(CM-1,Math.floor(x)),j=Math.min(CM-1,Math.floor(z)),u=x-i,v=z-j,h=L.h,a=j*n+i,b=a+n;return(h[a]*(1-u)+h[a+1]*u)*(1-v)+(h[b]*(1-u)+h[b+1]*u)*v}
function rgK(x,y){const cx=Math.floor(x/CS),cy=Math.floor(y/CS),L=rgLand(cx,cy);return L?L.k[(y-cy*CS)*CS+x-cx*CS]:0}

// ---- on the graphics card ----
// RG.tex: ground heights (red) and metres inside the shore of a body of liquid (green, 97-water.js) of the CH_N x CH_N chunks round you, a metre apart, wrapping like the splat map (06-ground2d.js), for LIFT_GLSL. The plateau's heights are in it too.
// RG.t1, RG.t2: how much of each region is where, RG_WT texels a chunk (regions 1-4 in t1, 5-6 in t2; t2 also has rgWet and rgHot), for the ground shader.
const RG_WT=24,RG_NM=CH_N*CM;Object.assign(RG,{tex:null,t1:null,t2:null,slot:[],mesh:new Map(),pc:[0,0],warm:''});
function rgTick(){if(!PL.on)return;const G=gl,a=Math.floor(P.x/CM),b=Math.floor(P.z/CM);RG.pc=[(a+.5)*CM,(b+.5)*CM];
 if(!RG.tex){const mk=(u,n,i,f,t,fl,wr)=>{const x=G.createTexture();G.activeTexture(G.TEXTURE0+u);G.bindTexture(G.TEXTURE_2D,x);G.texImage2D(G.TEXTURE_2D,0,i,n,n,0,f,t,null);for(const p of[G.TEXTURE_MIN_FILTER,G.TEXTURE_MAG_FILTER])G.texParameteri(G.TEXTURE_2D,p,fl);for(const p of[G.TEXTURE_WRAP_S,G.TEXTURE_WRAP_T])G.texParameteri(G.TEXTURE_2D,p,G.REPEAT);return x};
  RG.tex=mk(4,RG_NM,G.RG32F,G.RG,G.FLOAT,G.NEAREST);RG.t1=mk(6,CH_N*RG_WT,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,G.LINEAR);RG.t2=mk(6,CH_N*RG_WT,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,G.LINEAR);G.activeTexture(G.TEXTURE0);RG.slot=[]}
 // what is out of date, nearest first: everything at once on a new map, later two chunks a frame
 const id=mapSeed+(RG.on?'r':'-');let L=[];for(let y=b-CH_SEEN;y<=b+CH_SEEN;y++)for(let x=a-CH_SEEN;x<=a+CH_SEEN;x++){const q=RG.slot[mod(y,CH_N)*CH_N+mod(x,CH_N)];if(!q||q[0]!==x||q[1]!==y||q[2]!==id||q[3]!==PL.h)L.push([x,y,(x-a)**2+(y-b)**2])}
 if(L.length){L.sort((p,q)=>p[2]-q[2]);const fresh=!RG.slot.length||RG.slot.some(q=>q&&(q[2]!==id||q[3]!==PL.h));if(!fresh)L.length=Math.min(2,L.length);for(const[x,y]of L)rgUp(x,y,id);G.activeTexture(G.TEXTURE0)}
 else{ // time to spare: work out the land just beyond the loaded ring, so crossing into another chunk stays smooth
  const k=a+','+b+id;if(RG.warm!==k){const o=RG.at||[a,b],u=a-o[0],v=b-o[1];RG.at=[a,b];RG.warm=k;RG.wl=[];RG.wg=null;const R=CH_LAND+1;for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++)if(Math.max(Math.abs(x),Math.abs(y))===R)RG.wl.push([a+x,b+y,x*u+y*v]);RG.wl.sort((p,q)=>p[2]-q[2]); // the way you are going comes first
   if(RG.land.size>1000)for(const q of RG.land.keys()){const f=typeof q==='string'?q[0]:'',c=f?+q.slice(1):q,m=f&&'bwsk'.includes(f)?2:1,y=Math.round(c/65536),x=c-y*65536;if(Math.max(Math.abs(x*m-a),Math.abs(y*m-b))>CH_LAND+3)RG.land.delete(q)}} // forget what is far behind, never everything at once
  const t=performance.now();while((RG.wg||RG.wl.length)&&performance.now()-t<2){if(!RG.wg)RG.wg=rgWarm(...RG.wl.pop());if(RG.wg.next().done)RG.wg=null}}
 for(const[k,m]of RG.mesh)if(m.id!==id||Math.abs(m.cx-a)>CH_SEEN||Math.abs(m.cy-b)>CH_SEEN){G.deleteVertexArray(m.vao);G.deleteBuffer(m.vb);G.deleteBuffer(m.ib);RG.mesh.delete(k)}}
function*rgWarm(cx,cy){if(!RG.land.has(chK(cx,cy)))yield*rgLandG(cx,cy);yield;
 if(RG.on&&!chNd.has(chK(cx,cy)))for(let y=cy-mod(cy,2),b=0;b<2;b++)for(let x=cx-mod(cx,2),a=0;a<2;a++){if(!RG.land.has(chK(x+a,y+b)))yield*rgLandG(x+a,y+b);yield}
 if(RG.on&&RG.dep){const bx=Math.floor(cx/2),by=Math.floor(cy/2),b='b'+chK(bx,by),o=mapSeed;if(chNdS===o&&!chNd.has(b)){const q=yield*clBlockG(bx,by);if(mapSeed===o&&chNdS===o)chNd.set(b,q)}} // clusters of ore are chosen for four chunks at a time
 chNodes(cx,cy)}
const rgUb=new Float32Array(CM*CM),rgUc=new Float32Array(CM*CM*2),rgU1=new Uint8Array(RG_WT*RG_WT*4),rgU2=new Uint8Array(RG_WT*RG_WT*4);
function rgUp(cx,cy,id){const G=gl,x=mod(cx,CH_N),y=mod(cy,CH_N),home=rgHome(cx,cy),L=home?null:rgLand(cx,cy);
 if(home){const x0=(cx*CS+FM)*2,y0=(cy*CS+FM)*2;for(let j=0;j<CM;j++)rgUb.set(PL.h.subarray((y0+j)*PL.nx+x0,(y0+j)*PL.nx+x0+CM),j*CM)}else if(L)for(let j=0;j<CM;j++)rgUb.set(L.h.subarray(j*(CM+1),j*(CM+1)+CM),j*CM);else rgUb.fill(-PL.H);
 for(let j=0,i=0;j<CM;j++)for(let k=0;k<CM;k++,i++){rgUc[2*i]=rgUb[i];rgUc[2*i+1]=L&&L.wet?L.e[j*(CM+1)+k]:-9}
 G.activeTexture(G.TEXTURE4);G.bindTexture(G.TEXTURE_2D,RG.tex);G.texSubImage2D(G.TEXTURE_2D,0,x*CM,y*CM,CM,CM,G.RG,G.FLOAT,rgUc);
 for(let j=0,i=0;j<RG_WT;j++)for(let k=0;k<RG_WT;k++,i+=4){if(home||!RG.on){rgU1[i]=rgU1[i+1]=rgU1[i+2]=rgU1[i+3]=rgU2[i]=rgU2[i+1]=0;continue}const w=rgW((cx+(k+.5)/RG_WT)*CS,(cy+(j+.5)/RG_WT)*CS);for(let n=0;n<4;n++)rgU1[i+n]=w[n+1]*255;rgU2[i]=w[5]*255;rgU2[i+1]=w[6]*255;const X=(cx+(k+.5)/RG_WT)*CS,Y=(cy+(j+.5)/RG_WT)*CS;rgU2[i+2]=rgWet(X,Y)*255;rgU2[i+3]=rgHot(X,Y)*255}
 G.activeTexture(G.TEXTURE6);for(const[t,d]of[[RG.t2,rgU2],[RG.t1,rgU1]]){G.bindTexture(G.TEXTURE_2D,t);G.texSubImage2D(G.TEXTURE_2D,0,x*RG_WT,y*RG_WT,RG_WT,RG_WT,G.RGBA,G.UNSIGNED_BYTE,d)}
 RG.slot[y*CH_N+x]=[cx,cy,id,PL.h];if(L)rgMesh(L,id)}
// the raised land of one chunk in true metres. What lies at the bottom is left to the big flat square of 11-render.js
function rgMesh(L,id){const key=chK(L.cx,L.cy);if(RG.mesh.has(key)&&RG.mesh.get(key).id===id)return;const h=L.h,nx=CM+1,ny=nx,H=PL.H,X=L.cx*CM,Z=L.cy*CM,ids=new Int32Array(nx*ny).fill(-1),v=[],ix=[];let top=-H;
 const at=(i,j)=>{const a=j*nx+i;if(ids[a]<0){ids[a]=v.length/6;const n=[(h[a-(i>0?1:0)]-h[a+(i<nx-1?1:0)])/2,1,(h[a-(j>0?nx:0)]-h[a+(j<ny-1?nx:0)])/2],l=Math.hypot(...n);top=Math.max(top,h[a]);v.push(i+X,h[a],j+Z,n[0]/l,n[1]/l,n[2]/l)}return ids[a]};
 const quad=(i,j,s)=>{const a=at(i,j),b=at(i+s,j),c=at(i+s,j+s),d=at(i,j+s);if(s===1&&Math.abs(h[j*nx+i]-h[(j+1)*nx+i+1])>Math.abs(h[j*nx+i+1]-h[(j+1)*nx+i]))ix.push(a,d,b,b,d,c);else ix.push(a,c,b,a,d,c)};
 for(let y=0;y<CS;y++)for(let x=0;x<CS;x++){const i=2*x,j=2*y,k=L.k[y*CS+x];if(k===0||k===3||k===5){if(Math.abs(h[j*nx+i]+H)>.01)quad(i,j,2);continue}for(let b=0;b<2;b++)for(let a=0;a<2;a++){const q=(j+b)*nx+i+a;if(Math.max(h[q],h[q+1],h[q+nx],h[q+nx+1])>-H||Math.min(h[q],h[q+1],h[q+nx],h[q+nx+1])<-H)quad(i+a,j+b,1)}}
 const G=gl,m={id,cx:L.cx,cy:L.cy,vao:G.createVertexArray(),vb:G.createBuffer(),ib:G.createBuffer(),n:ix.length};G.bindVertexArray(m.vao);G.bindBuffer(G.ARRAY_BUFFER,m.vb);G.bufferData(G.ARRAY_BUFFER,new Float32Array(v),G.STATIC_DRAW);for(const l of[0,1]){G.enableVertexAttribArray(l);G.vertexAttribPointer(l,3,G.FLOAT,false,24,l*12)}G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,m.ib);G.bufferData(G.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),G.STATIC_DRAW);G.bindVertexArray(null);RG.mesh.set(key,m)}
// is a ball behind you?
const rgBehind=(x,z,r)=>{const f=fwd();return(x-P.x)*f[0]+(z-P.z)*f[2]<-r};
function rgDraw(){for(const m of RG.mesh.values()){if(!camSees((m.cx+.5)*CM,-PL.H,(m.cy+.5)*CM,CM*.6))continue;gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}gl.bindVertexArray(null)}
// the program in use gets the region pictures; unit 2 belongs to the bloom (17-bloom.js), which binds its own again every frame
function rgSet(u){if(u._r1===undefined){const p=gl.getParameter(gl.CURRENT_PROGRAM);u._r1=1;gl.uniform1i(gl.getUniformLocation(p,'uR1'),6);gl.uniform1i(gl.getUniformLocation(p,'uR2'),2);u._ro=gl.getUniformLocation(p,'uRO')}gl.uniform1f(u._ro,RG.on&&PL.on?1:0);if(RG.t1){gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,RG.t1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,RG.t2);gl.activeTexture(gl.TEXTURE0)}}
// the ground of each region: a tint over the fine detail of the ordinary ground, plus its own large pattern. b colour, gh relief, sp shine, em glow; sl 1 on cliffs, d distance
const RG_GLSL=`uniform sampler2D uR1,uR2;uniform float uRO;
/* broken slabs: x distance to the nearest edge in cells, y the slab's own number, zw the way from that edge into the slab */
vec4 rgH(vec2 p){vec2 i=floor(p),f=p-i,mr=vec2(0.),mg=mr;float m=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+h2(i+g)-f;float q=dot(r,r);if(q<m){m=q;mr=r;mg=g;}}
 float e=9.;vec2 n=vec2(0.);for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y),r=g+h2(i+g)-f,k=r-mr;float l=dot(k,k);if(l>1e-4){k/=sqrt(l);float q=dot(.5*(mr+r),k);if(q<e){e=q;n=-k;}}}return vec4(e,h3(vec3(i+mg,5.)),n);}
/* how far magma has seeped to this spot, 0 to 1, and what it looks like in a crack: m metres to the crack's middle, l that level. a = how much of the spot it covers */
float gMag=0.;
vec4 rgSeep(vec2 p,float m,float l,float aa){float wd=l*l*.02+l*.013-.003,f=smoothstep(wd+aa,wd-aa,m)*smoothstep(.03,.2,l),n=vn(vec3(p*5.,23.))*.6+vn(vec3(p*13.,24.))*.4,q=clamp(1.-m/max(wd,.001),0.,1.),t=clamp(l*1.15-.4+q*.4-n*.4,0.,1.);
 return vec4(mix(vec3(.3,.045,.006),vec3(1.5,.75,.2),t*t),f);}
void rgG(vec3 w,float sl,float ny,float d,inout vec3 N,inout vec3 b,inout float gh,inout vec2 sp,inout vec3 em){vec2 p=w.xz;vec4 A=textureLod(uR1,p/${RG_NM.toFixed(1)},0.),B=textureLod(uR2,p/${RG_NM.toFixed(1)},0.);float t=A.x+A.y+A.z+A.w+B.x+B.y;if(t<.004)return;
 float lm=clamp(dot(b,vec3(.33))/.2,.45,1.7),lg=vn(vec3(p*.12,3.))*.7+.15,md=vn(vec3(p*.6,6.))*.6+vn(vec3(p*1.7,6.))*.4,ly=sl>0.?vn(vec3(w.y*1.6+fb(w*.3)*2.4,(abs(w.x)+abs(w.z))*.03,2.)):.5,h0=gh,dt=mix(lm,1.,sl*.6),fr=1.-smoothstep(60.,160.,d);vec3 c=vec3(0.);float g=0.;vec2 s=vec2(0.);
 vec3 cr=A.x+A.y+B.x>.004?vor(p*.23+vec2(md,lg)*1.3):vec3(1.);float ck=(1.-smoothstep(.0,.045,cr.y))*fr*(1.-sl);
 if(A.x>.004){vec3 k=mix(vec3(.1,.13,.05),vec3(.2,.205,.09),smoothstep(.3,.7,lg*.6+md*.4));k=mix(k,vec3(.115,.095,.05),smoothstep(.55,.75,vn(vec3(p*.17,8.)))*.6);k=mix(k*dt,mix(vec3(.085,.085,.05),vec3(.2,.185,.11),ly),sl);k*=1.-.72*ck;c+=k*A.x;g+=(h0-ck*.5)*A.x;s+=sp*A.x;}
 if(A.y>.004){vec3 k=mix(vec3(.185,.16,.13),vec3(.27,.24,.2),smoothstep(.3,.7,lg*.5+md*.5))*dt;k=mix(k,mix(vec3(.15,.125,.105),vec3(.29,.25,.21),ly),sl);k*=1.-.7*ck;c+=k*A.y;g+=(h0-ck*.5)*A.y;s+=sp*A.y;}
 if(A.z>.004){float rp=sin(dot(p,vec2(1.9,.8))+md*7.)*.5+.5;vec3 k=mix(vec3(.25,.275,.25),vec3(.35,.365,.335),rp*.5+lg*.5)*mix(1.,dt,.45);k=mix(k,mix(vec3(.09,.2,.18),vec3(.25,.37,.34),ly),sl);float gt_=smoothstep(.93,.99,vn(vec3(p*7.,4.)))*(1.-smoothstep(12.,40.,d));k+=gt_*vec3(.04,.12,.1);c+=k*A.z;g+=(mix(h0,rp,.6)-.1*sl)*A.z;s+=vec2(.18+.5*gt_+.35*sl,30.)*A.z;}
 if(A.w>.004){float f=B.z+.05*(md-.5)+.4*smoothstep(.001,.02,1.-ny),tr=f*26.,q=fract(tr),pool=smoothstep(.402,.392,f)*(1.-sl),rim=smoothstep(.386,.398,f)*(1.-smoothstep(.405,.425,f))*(1.-sl);float st=smoothstep(0.,.12,q)*(1.-smoothstep(.75,1.,q));
  vec3 k=mix(vec3(.27,.175,.12),vec3(.38,.29,.215),st*.6+md*.4)*mix(1.,dt,.5);k=mix(k,mix(vec3(.25,.155,.105),vec3(.42,.335,.26),ly),sl);k=mix(k,vec3(.45,.4,.345),rim*.8);float dp=smoothstep(.4,.27,f);vec3 wa=mix(vec3(.2,.31,.28),vec3(.05,.185,.2),dp);wa=mix(wa,vec3(.27,.17,.13),smoothstep(.62,.8,vn(vec3(p*.12,30.)))*.5);k=mix(k,wa,pool);c+=k*A.w;N=normalize(mix(N,vec3(.05*sin(p.x*2.1+md*8.),1.,.05*sin(p.y*2.4+md*7.)),pool*A.w));g+=mix(h0*.5+st*.35+rim*.8,.2+.02*sin(p.x*3.+md*9.),pool)*A.w;s+=mix(vec2(.08,14.),vec2(.7,90.),pool)*A.w;}
 if(B.x>.004){vec3 k=mix(vec3(.165,.06,.03),vec3(.265,.11,.055),smoothstep(.3,.7,lg*.5+md*.5))*dt;k=mix(k,mix(vec3(.13,.045,.028),vec3(.28,.115,.062),ly),sl);k*=1.-.75*ck;c+=k*B.x;g+=(h0-ck*.5)*B.x;s+=sp*B.x;}
 if(B.y>.004){ /* Ember Columns: slabs of crust with sunken cracks. You look into a crack at an angle: the ray goes down to the floor, or ends on the far wall */
  const float K=.4,D=.2;vec2 wp=(vec2(vn(vec3(p*.16,2.)),vn(vec3(p*.16,7.)))-.5)*5.+(vec2(vn(vec3(p*1.1,3.)),vn(vec3(p*1.1,8.)))-.5)*.75+(vec2(vn(vec3(p*4.3,3.)),vn(vec3(p*4.3,8.)))-.5)*.19;vec4 x=rgH((p+wp)*K);
  float hot=smoothstep(.47,.66,B.w+.16*(vn(vec3(p*.33,12.))-.5)),wv=vn(vec3(p*.55,15.)),wd=mix(.008,.05,wv)+hot*mix(.022,.1,wv*wv),aa=length(fwidth(p))*K*.5+.002,op=smoothstep(wd+aa,wd-aa,x.x)*(1.-sl),nr=1.-smoothstep(30.,60.,d),lipw=.05+.13*x.y;
  float lp=1.-smoothstep(0.,lipw,x.x-wd),up=smoothstep(0.,.05,x.x-wd)*(1.-smoothstep(.05,.2,x.x-wd));
  vec3 k=mix(vec3(.036,.032,.035),vec3(.085,.074,.072),x.y*.7+.3*lg)*mix(1.,dt,.75)*(.75+.5*md);k=mix(k,vec3(.105,.07,.05),smoothstep(.5,.75,lg)*.35);k*=1.-.45*lp;k=mix(k,k*vec3(1.5,.8,.6),hot*(1.-smoothstep(.0,.3,x.x-wd)));k=mix(k,vec3(.09,.07,.065)*(.6+.6*vn(vec3((w.x+w.z)*1.7,w.y*.2,1.))),sl);
  float ha=(1.-smoothstep(0.,.16,x.x-wd))*(1.-op)*hot*(1.-sl);em+=vec3(.42,.12,.02)*ha*ha*(.5+.9*md)*B.y;
  if(op>0.){vec3 V=normalize(uCam-w);vec2 q=p;float fl=1.,dn=.8;if(nr>0.){vec2 st=-V.xz/max(V.y,.12)*D;float sl_=length(st);if(sl_>.9)st*=.9/sl_;vec4 y=rgH((p+st+wp)*K);float wf=wd*.8;fl=mix(1.,1.-smoothstep(wf-.006,wf+.012,y.x),nr);dn=mix(.8,clamp((wd-x.x)/max(y.x-x.x,.001),0.,1.),nr);q=p+st;}
   float cr=vn(vec3(q*2.6,20.))*.6+vn(vec3(q*8.,21.))*.4,ml=smoothstep(.62,.40,cr);vec3 fc=mix(vec3(.55,.13,.015),vec3(1.85,1.18,.46),ml*ml),wc=vec3(1.5,.5,.09)*(.22+.78*dn*dn)*(.55+.7*vn(vec3(q*7.,4.)));
   em+=mix(wc,fc,fl)*op*hot*(.35+.65*smoothstep(.0,.05,wd))*B.y;k=mix(k,mix(k*.45*(1.-.7*dn),vec3(.012,.01,.01),fl),op);}
  float s0=clamp((x.x-wd)/lipw,0.,1.);vec2 gr=x.zw*(1.-s0)*(1.-s0)*.75*(1.-op)+(vec2(h3(vec3(x.y*91.,1.,2.)),h3(vec3(x.y*57.,3.,2.)))-.5)*.2-x.zw*up*.16;N=normalize(mix(N,normalize(vec3(N.x*.7-gr.x,1.,N.z*.7-gr.y)),B.y*(1.-sl)));
  // magma seeps from a vein into the cracks round it: those the ground has already, elsewhere fine ones in the slab
  float ds=max(x.x-wd,0.)/K;gMag=hot*(1.-sl)*(1.-op)*B.y*(1.-smoothstep(.0,max(.25,.3+.8*wv+.7*(md-.5)),ds));
  {vec3 v=vor((p+wp*.4)*.95+vec2(md,lg)*.7);float md_=v.y*.52,a2=aa/K,ow=1.-clamp(gCk.z+gCk.w,0.,1.),fd=1.-smoothstep(35.,70.,d),cl=(1.-smoothstep(.0,.03+a2,md_-.008))*ow*fd*(1.-op)*(1.-sl);k*=1.-.75*cl;
   if(gMag>.02){vec4 z=rgSeep(p,md_,gMag,a2),y=rgSeep(p,gCk.x,gMag,a2),u=rgSeep(p,gCk.y,gMag,a2);float fo=z.a*ow*fd,f0=y.a*gCk.z,f1=u.a*gCk.w,f=clamp(fo+f0+f1,0.,1.);vec3 e=z.rgb*fo+y.rgb*f0+u.rgb*f1;em+=e*(.4+.6*fd);k*=1.-.9*f;
    float hm=min(min(mix(9.,md_,step(.5,ow)),mix(9.,gCk.x,step(.3,gCk.z))),mix(9.,gCk.y,step(.3,gCk.w)));em+=vec3(.22,.05,.007)*gMag*gMag*(1.-f)*exp(-hm*16.)*fd;N=normalize(mix(N,vec3(0.,1.,0.),f*.85));}}
  c+=k*B.y;g+=(mix(.62-.4*lp+x.y*.22+.12*md,.0,op))*B.y;s+=vec2(.2*(1.-op)*(1.-.5*lp),24.)*B.y;}
 b=mix(b,c/t,t);gh=mix(gh,g/t,t);sp=mix(sp,s/t,t);}
`;
// the shore of lakes, ponds and streams (97-water.js). gSho = metres inside the shore; the soil turns to fine silt there, wet and dark at the edge; round lava it is scorched instead
const WT_GLSL=`float gSho(vec2 p){vec2 q=abs(p-uLc);if(max(q.x,q.y)>${(CH_N*CM/2-1).toFixed(1)})return -9.;vec2 f=fract(p);q=floor(p);ivec2 i=ivec2(mod(q,${RG_NM.toFixed(1)})),j=ivec2(mod(q+1.,${RG_NM.toFixed(1)}));
 return mix(mix(texelFetch(uHt,i,0).g,texelFetch(uHt,ivec2(j.x,i.y),0).g,f.x),mix(texelFetch(uHt,ivec2(i.x,j.y),0).g,texelFetch(uHt,j,0).g,f.x),f.y);}
void shoreG(vec2 p,float e,float sl,inout vec3 b,inout vec2 sp,inout vec3 em,inout float gh){vec4 A=textureLod(uR1,p/${RG_NM.toFixed(1)},0.);vec2 B=textureLod(uR2,p/${RG_NM.toFixed(1)},0.).xy;float s=max(A.x+A.y+A.z+A.w+B.x+B.y,.004);
 float n=vn(vec3(p*.45,41.))*.6+vn(vec3(p*1.9,42.))*.4,fine=vn(vec3(p*11.,43.)),d=e+(n-.5)*2.6,silt=smoothstep(-3.2,-.4,d)*(1.-sl*.6),wet=smoothstep(-1.1,-.15,e+(n-.5)*.9),rp=sin(e*7.+n*9.)*.5+.5;
 vec3 k=(vec3(.17,.165,.085)*A.x+vec3(.36,.335,.29)*A.y+vec3(.33,.345,.31)*A.z+vec3(.46,.40,.35)*A.w+vec3(.10,.055,.04)*B.x+vec3(.05,.043,.042)*B.y)/s;k*=.82+.22*fine+.12*rp;
 b=mix(b,k,silt*.88);b*=1.-.45*wet;gh=mix(gh,.35+.12*rp+.1*fine,silt*.8);sp=mix(sp,vec2(.45,46.),wet*.8);float lv=B.y/s;em*=1.-silt*(1.-lv);
 em+=vec3(.55,.13,.02)*lv*smoothstep(-2.6,.2,e)*smoothstep(.35,.7,n)*.8;}
`;
// ---- stones and the map picture ----
const RG_STONE=[[1,1,1],[.78,.86,.6],[1.12,1.02,.92],[1.05,1.35,1.28],[1.5,1.22,1.02],[1.3,.72,.55],[.5,.44,.44]];
const RG_MAP=[null,[88,104,52],[140,126,106],[160,176,164],[196,150,116],[140,62,34],[52,46,48]];
const rgMix=(w,T,b)=>{let s=0;const c=[0,0,0];for(let n=1;n<=RG_N;n++)if(w[n]){s+=w[n];for(let i=0;i<3;i++)c[i]+=T[n][i]*w[n]}return c.map((v,i)=>v+b[i]*(1-s))};
