// ---------- grown bodies: genes -> skeleton -> one skin of liquid metal -> its own walk. Runs in the page or as a worker ----------
// No models here: the genes say how long the spine is, how many legs it stands on, whether it has wings, blades, plates or a tail. The metal is a
// smooth union of tapered limbs, meshed by surface nets, and every limb is a bone. Movement follows from the shape: legs step, no legs slither, wings beat.
// Result fits the enemies' own renderer (34-enemies.js): 20 bytes a corner, one row of bone matrices per frame of the loop. x forward, y up, z right; metres.
const GROW=(()=>{
const FLY=4.85; // how high above the ground a flyer is drawn
const V=(x,y,z)=>[x,y,z],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>mul(a,1/(len(a)||1)),mix=(a,b,t)=>a+(b-a)*t,mixV=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)],cl=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
// genes, all 0..1. Whole numbers come from rounding, so a leg pair can appear or vanish in one generation
// pack to heal are behaviour, not shape (85-evolve.js): they cost nothing here. spit and volt are weapons that reach far (99-ranged.js), ping a radar (99-ping.js)
const GENES=['size','long','bulk','front','arch','neck','tail','legs','legL','legW','splay','wing','jaw','arm','spike','plate','pack','wary','hunt','dodge','climb','flee','heal','spit','volt','ping'];
// ---- parts that can grow anywhere (g.x), any number of them, also on each other ----
// kind  a quarter each: a string of segments, a head on a neck, a leg, a limb with a blade     on  what it grows from: 0 the trunk, n the n-th part
// at    where along that    sym  below .3 one on the midline, above .93 one on one side, else a pair    up, back  which way it points    size, len
// A part smaller than PMIN is not grown (nor what sits on it), costs nothing and does nothing, but is still inherited and can come back.
const PKEY=['kind','on','at','sym','up','back','size','len'],PMIN=.15,PMAX=14,PBONES=120;
const live=g=>{const o=[],L=g.x||[];let nb=0;L.forEach((q,i)=>{const p=q.on>0?o.find(r=>r.i===q.on-1):null;if(q.size<PMIN||q.on>0&&!p||p&&p.k===2)return;const k=Math.min(3,q.kind*4|0),one=q.sym<.3,odd=q.sym>.93,n=(p?p.n:1)*(one||odd?1:2),c=n*[2+Math.round(q.len*2),6,2,3][k];
 if(nb+c>PBONES||n>8)return;nb+=c;o.push({...q,i,p,k,one,odd,n})});return o};
const FRAMES=24,DEATH=32;
const STRIDE=1.9; // metres walked per loop, in leg lengths
const plan=g=>{if(g.fab)return{z:g.fab,n:1,legs:0,fly:false,R:.3*g.fab,L:6*g.fab,leg:1,X:[],xl:0,walk:false,H:0};const X=live(g),xl=X.reduce((a,q)=>a+(q.k===2?q.n/2:0),0),z=.55+2.1*g.size*g.size,n=2+Math.round(g.long*4),legs=Math.round(g.legs*4),fly=g.wing>.45,R=z*(.15+.2*g.bulk),L=z*(.5+1.1*g.long),leg=z*(.5+1.1*g.legL);const walk=!fly&&(legs>0||xl>0);return{z,n,legs,fly,R,L,leg,X,xl,walk,H:fly?0:walk?leg*.62+R*.3:R*.85}};
// two bones from h to f, knee towards pole
function knee(h,f,a,b,pole){let d=sub(f,h),l=len(d);const m=(a+b)*.995;if(l>m){f=add(h,mul(d,m/l));d=sub(f,h);l=m}const u=mul(d,1/l),x=cl((a*a-b*b+l*l)/(2*l),-a,a),y=Math.sqrt(Math.max(0,a*a-x*x)),p=nrm(sub(pole,mul(u,dot(pole,u))));return[add(h,add(mul(u,x),mul(p,y))),f]}
// every limb at moment ph of its loop (null = at rest): a, b ends, ra, rb radii, bu bulge, n thin axis, f how thin, k how softly it flows into the rest, s nerve side
// ---- a fabricator [gospel, Jan 1]: "growing based on threat level, glow intensity based on charge, changing look based on their family lines" ----
// g.fab = how big (1 = as it always was). g.F = what its families carry, g.A = which family each spire shows: 99-fab-looks.js. Per family, 0..1: spike thorns, plate armour, wing blades that fan out, jaw pincers at the top, arm scythes, bulk how thick
function fabL(g,ph){const z=g.fab,o=[],mv=ph!==null,p=ph||0,sn=q=>mv?Math.sin(TAU*q):0,m=g.A.length,N=11,q_=(v,k=z)=>mul(v,k);o.feet=[];o.S=[];
 o.push({a:[-.05*z,.05*z,0],b:[.05*z,.05*z,0],ra:2.75*z,rb:2.75*z,bu:0,n:[0,1,0],f:7,k:.5*z,s:0,body:1,br:1},{a:[-.02*z,.45*z,0],b:[.02*z,.45*z,0],ra:1.05*z,rb:1.05*z,bu:0,n:[0,1,0],f:3.6,k:.3*z,s:8,body:1,br:1},
  {a:[-.01*z,(3.75+.12*sn(p))*z,0],b:[.01*z,(3.75+.12*sn(p))*z,0],ra:.62*z,rb:.62*z,bu:0,n:[0,1,0],f:1,k:.05*z,s:7});
 for(let i=0;i<m;i++){const f_=g.F[g.A[i]],th=(.8+.55*f_.bulk)*(f_.plate>.2?1.15+.25*f_.plate:1)*Math.sqrt(3/m),arc=(a,V,l,r0,r1,n,f,k,bu=0)=>{let q=a;const c=V.length;for(let j=0;j<c;j++){const b=add(q,mul(V[j],l/c));o.push({a:q,b,ra:mix(r0,r1,Math.pow(j/c,1.5)),rb:mix(r0,r1,Math.pow((j+1)/c,1.5)),bu,n,f,k:j?.025*z:k,s:0});q=b}},A=i/m*TAU+.5,O=[Math.cos(A),0,Math.sin(A)],Q=[-Math.sin(A),0,Math.cos(A)],hi=6.7*(i%2&&m>4?.8:1),pr=t=>{const f=[2.75,2.2,2.02,2.0,1.95,1.7,1.25,.6],u=t*7,j=Math.min(6,u|0),w=u-j,a=f[Math.max(0,j-1)],b=f[j],c=f[j+1],d=f[Math.min(7,j+2)];return b+.5*w*(c-a+w*(2*a-5*b+4*c-d+w*(3*(b-c)+d-a)))},at=t=>add(add(q_(O,pr(t)*z),[0,(.15+hi*t)*z,0]),q_(Q,sn(p+i/m)*.16*t*t*z)),rr=t=>z*th*(.58*Math.pow(1-t,.75)+.035),base=o.length;
  for(let j=0;j<N;j++){const t=j/N,u=(j+1)/N;o.push({a:at(t),b:at(u),ra:rr(t),rb:rr(u),bu:0,n:Q,f:1.15,k:j?rr(t)*.07+.01*z:.55*z,s:4,o:O,body:1,br:1})}
  if(f_.spike>.3){const c=3+Math.round(f_.spike*3);for(let j=0;j<c;j++){const t=mix(.12,.82,j/(c-1)),l=z*(.5+1.15*f_.spike)*(1-.45*t),a=add(at(t),q_(O,rr(t)*.5));o.push({a,b:add(a,add(q_(O,l*.85),[0,l*.55,0])),ra:z*(.1+.11*f_.spike)*(1-.4*t),rb:.02*z,bu:0,n:Q,f:1.3,k:.16*z,s:0})}}
  const V=(x,y,q=0)=>add(add(mul(O,x),[0,y,0]),mul(Q,q)),bend=(a0,a1,c,sd=0,sw=0)=>Array.from({length:c},(_,j)=>{const e=mix(a0,a1,j/(c-1))+sw*j/c;return V(Math.cos(e),Math.sin(e),sd)});
  if(f_.wing>.45)for(const[t,l,e]of[[.27,2.9,.25],[.5,2.7,.5],[.7,2.1,.8]])arc(at(t),bend(e-.2,e+1.25,8,0,sn(p-t)*.25),l*(.6+.6*f_.wing)*z,.46*z,.12*z,Q,2.1,.14*z);
  if(f_.jaw>.3)for(const s_ of[-1,1]){const l=z*(.9+2.1*f_.jaw),op=.12*sn(p*2+i/m);arc(at(.66),Array.from({length:6},(_,j)=>{const e=mix(1.35+op,-1.1,j/5);return nrm(add(add(mul(Q,s_*Math.sin(e)*1.25),mul(O,mix(.5,-1.15,j/5))),[0,.7,0]))}),l,.27*z,.05*z,Q,1.05,.2*z)}
  if(f_.arm>.3){const l=z*(1.1+1.1*f_.arm),sw=sn(p+i/m)*.1,a=at(.42),b=add(a,mul(V(Math.cos(.95+sw),Math.sin(.95+sw)),l));o.push({a,b,ra:.3*z*th,rb:.15*z,bu:0,n:Q,f:1.1,k:.3*z,s:0});arc(b,bend(.35,-1.75,9,0,sw),l*1.75,.38*z,.11*z,Q,2.1,.12*z)}
  if(f_.plate>.2&&!mv)for(const[t,r]of[[.13,.62],[.34,.55],[.54,.44],[.71,.33]].slice(0,1+Math.ceil(f_.plate*3))){const c=at(t),X=nrm(sub(at(t+.05),at(t-.05))),M=nrm(sub(O,mul(X,dot(O,X)))),h=rr(t),R=r*z,up=.085*z;o.S.push({c,X,Y:cross(M,X),m:M,r:R,lx:1.25,h,up,q2:(h+up*3+R*1.9)**2})}}
 return o}
function limbs(g,ph){if(g.fab)return fabL(g,ph);const P=plan(g),{z,n,R,L,leg,H,fly,legs,X}=P,step=legs||P.walk,o=[],feet=o.feet=[],mv=ph!==null,p=ph||0,sn=q=>mv?Math.sin(TAU*q):0;
 const bob=fly?sn(p)*.09*z:step?Math.abs(sn(p))*-.05*leg:0,wv=step||fly?.035:.16,sp=[];
 for(let i=0;i<=n;i++){const t=i/n,x=(t-.5)*L,w=(1-t)*.75+.25,up=Math.max(0,t-.6)/.4;sp.push([x,H+bob+g.arch*z*.38*Math.sin(Math.PI*t)+up*up*g.neck*z*.55-(fly?.0:0),sn(p-x/(L*1.15))*wv*z*(step||fly?w:1)])}
 const rad=t=>R*(.42+.75*Math.sin(Math.PI*cl(t*.8+.12,0,1))+.5*(g.front-.5)*(t-.4)*2);
 for(let i=0;i<n;i++)o.push({a:sp[i],b:sp[i+1],ra:Math.max(.05*z,rad(i/n)),rb:Math.max(.05*z,rad((i+1)/n)),bu:R*.1,n:[0,1,0],f:1.12,k:R*.55,s:1,body:1});
 const at=t=>{const q=cl(t,0,1)*n,i=Math.min(n-1,q|0);return mixV(sp[i],sp[i+1],q-i)},dir=t=>{const i=Math.min(n-1,cl(t,0,1)*n|0);return nrm(sub(sp[i+1],sp[i]))};
 // head, jaws
 const hd=sp[n],hf=nrm(add(dir(1),[0,-.55-.3*g.neck,0])),hl=z*(.2+.16*g.jaw+.08*g.bulk),rh=Math.max(.06*z,rad(1)*.92),nose=add(hd,mul(hf,hl));
 o.push({a:hd,b:nose,ra:rh,rb:rh*.3,bu:rh*.12,n:[0,1,0],f:1.3,k:rh*.5,s:1});
 if(g.jaw>.25)for(const s of[-1,1]){const j=z*.62*g.jaw,op=.16+(mv?.07*Math.sin(TAU*p*2):0),q0=add(hd,add(mul(hf,hl*.35),[0,-rh*.25,s*rh*.7])),q1=add(q0,[j*.62,-j*.12,s*j*(.34+op)]),q2=add(q1,[j*.62,-j*.1,-s*j*(.42-op*.4)]);
  o.push({a:q0,b:q1,ra:rh*.34+.02*z,rb:rh*.24+.018*z,bu:0,n:[0,1,0],f:1.5,k:rh*.3,s:0},{a:q1,b:q2,ra:rh*.24+.018*z,rb:.012*z,bu:0,n:[0,1,0],f:1.7,k:rh*.12,s:0})}
 // tail
 if(g.tail>.2){let a=sp[0],r=Math.max(.05*z,rad(0))*.95;const T=z*1.25*g.tail,c=3;for(let i=1;i<=c;i++){const t=i/c,b=[sp[0][0]-T*t*(1-.12*t),Math.max(r*.3,sp[0][1]+T*(.42*t*t-.12*t)*(step||fly?1:.25)),sp[0][2]+sn(p-.35-t*.35)*.17*T*t],q=mix(r,.016*z,Math.pow(t,.8));o.push({a,b,ra:i===1?r:mix(r,.016*z,Math.pow((i-1)/c,.8)),rb:q,bu:0,n:[0,0,1],f:1.25,k:r*.35,s:i<3?1:0});a=b}}
 // legs: opposite feet swing in turn; the stance foot slides back exactly as fast as the body goes on
 const duty=.5,st=leg*STRIDE*duty;
 if(!fly||legs)for(let i=0;i<legs;i++)for(const s of[-1,1]){const t=legs===1?.55:mix(.12,.88,i/(legs-1)),h0=at(t),rr=rad(t),hip=add(h0,[0,-rr*.05,s*rr*.62]),w=leg*(.32+.55*g.splay),fx=h0[0]+(t-.5)*leg*.75,lt=leg*.03;
  let fo;if(fly)fo=[hip[0]-leg*.45,hip[1]-leg*.5+sn(p+i*.2)*.04*leg,hip[2]+s*w*.3];else if(!mv)fo=[fx,lt,s*(rr*.62+w)];else{const u=(p+(i*.5+(s>0?.5:0)))%1;let x,y=lt;if(u<duty)x=st*(.5-u/duty);else{const v=(u-duty)/(1-duty),e=v*v*(3-2*v);x=st*(e-.5);y+=Math.sin(Math.PI*v)*leg*.24}fo=[fx+x,y,s*(rr*.62+w)]}
  const l1=leg*.56,l2=leg*.72,[k,f2]=knee(hip,fo,l1,l2,[(t-.5)*.5,1,s*(.35+.4*g.splay)]),tw=z*(.028+.075*g.legW),m=nrm(sub(k,hip)),sd=nrm(cross(m,[0,1,0]));
  o.push({a:hip,b:k,ra:tw*1.45,rb:tw*.72,bu:tw*.35,n:sd,f:1.25,k:tw*1.5,s:2,z:s,hl:i*4+s+1,hf:legs===1?.7:i/(legs-1),lo:0,hw:tw},{hl:i*4+s+1.5,hf:legs===1?.7:i/(legs-1),lo:1,hw:tw*.75,a:k,b:f2,ra:tw*.85,rb:Math.max(.011*z,tw*.13),bu:tw*.12,n:sd,f:1.35,k:tw*.5,s:0})}
 // wings: two swept blades a side, beating
 if(fly){const W=z*(.7+1.25*g.wing);for(const s of[-1,1])for(const[t,k,sw,off]of g.wing>.75?[[.72,1,.35,0],[.35,.72,.8,.18]]:[[.62,1,.45,0]]){const h0=at(t),rr=rad(t),fl=mv?Math.sin(TAU*(p-off)):.25,f2=mv?Math.sin(TAU*(p-off-.13)):.1,a=add(h0,[0,rr*.4,s*rr*.5]),A=.16+.5*fl,B=.02+.62*f2,l=W*k;
   const b=add(a,[-l*.1,Math.sin(A)*l*.42,s*Math.cos(A)*l*.42]),c=add(b,[-l*sw*.75,Math.sin(B)*l*.6,s*Math.cos(B)*l*.6]),c2=add(a,[-l*(.28+sw*.35),Math.sin(A)*l*.2,s*l*.24]),up=n_=>nrm(cross(n_,[1,0,0]));
   o.push({a,b,ra:z*.13*k,rb:z*.15*k,bu:0,n:up(sub(b,a)),f:4.2,k:z*.06,s:0},{a:b,b:c,ra:z*.15*k,rb:z*.014,bu:z*.02,n:up(sub(c,b)),f:4.6,k:z*.05,s:3,z:s},{a:mixV(a,b,.35),b:c2,ra:z*.13*k,rb:z*.014,bu:0,n:up(sub(b,a)),f:4.6,k:z*.06,s:0})}}
 // blade arms
 if(g.arm>.3)for(const s of[-1,1]){const h0=at(.93),rr=rad(.93),l=z*(.3+.75*g.arm),sw=mv?Math.sin(TAU*(p+(s>0?.5:0)))*.1:0,a=add(h0,[0,rr*.2,s*rr*.7]),b=add(a,[l*(.28+sw),l*.42,s*l*.3]),c=add(b,[l*(.62+sw),-l*.34,-s*l*.12]),t=z*(.03+.035*g.arm);
  o.push({a,b,ra:t*1.5,rb:t,bu:t*.2,n:[0,0,1],f:1.2,k:t*1.3,s:2,z:s},{a:b,b:c,ra:t*1.45,rb:z*.012,bu:t*.6,n:[0,0,1],f:3,k:t*.6,s:0})}
 // what it attacks with from afar (99-ranged.js) [gospel, Jan 2: "Both ranged attack options"]. o.mz = the mouth [place, way it points], o.vt = the two tips lightning leaves from
 if(g.spit>.3){const i0=o.length,G=g.spit,rr=rad(.42),q=at(.42),w=mv?Math.sin(TAU*p*2)*.03:0,r0=z*(.13+.12*G)*(1+w),a=add(q,[-r0*.35,rr*.75+r0*.45,0]),b=add(a,[r0*.95,r0*1.0,0]),L2=z*(.22+.34*G),u=nrm([.72,.7,0]),c=add(b,mul(u,L2)),rn=z*(.05+.04*G),sd=[0,0,1],vv=cross(sd,u);
  const m=add(b,mul(nrm([.45,.9,0]),L2*.45));o.push({a,b,ra:r0*.94,rb:r0*.86,bu:r0*.16,n:[0,0,1],f:1,k:r0*.55,s:1},{a:b,b:m,ra:r0*.66,rb:rn*1.25,bu:0,n:[0,0,1],f:1,k:r0*.6,s:1},{a:m,b:c,ra:rn*1.25,rb:rn*1.1,bu:0,n:[0,0,1],f:1,k:rn*.8,s:9,mr:rn});
  for(let i=0;i<6;i++){const e=i/6*TAU+.3,d=add(mul(vv,Math.cos(e)),mul(sd,Math.sin(e))),s0=add(c,mul(d,rn*.8)),l=rn*(2.0+.3*Math.cos(e)),h=add(s0,add(mul(u,l*.55),mul(d,l*(.22+w*2)))),nn=nrm(cross(u,d));o.push({a:s0,b:h,ra:rn*.6,rb:rn*.42,bu:0,n:nn,f:.999,k:rn*.5,s:10},{a:h,b:add(h,add(mul(u,l*.34),mul(d,l*(.5+w*3)))),ra:rn*.42,rb:rn*.09,bu:0,n:nn,f:.999,k:rn*.12,s:10})}
  o.mz=[add(c,mul(u,rn*1.6)),u,rn];o.og=[i0,o.length-1,a[0],a[1]-r0*.6,len(sub(o.mz[0],[a[0],a[1]-r0*.6,0]))]}
 if(g.volt>.3){const i0=o.length,G=g.volt,rr=rad(.86),q=at(.86),l=z*(.5+.75*G),t=z*(.045+.04*G);o.vt=[];o.hn=[];
  // each horn is one curve: out and up from the shoulder, over the head, the tips towards each other
  for(const s of[-1,1]){const w=mv?Math.sin(TAU*p+s)*.02*l:0,a0=add(q,[0,rr*.5,s*rr*.55]),B=[[0,0,0],[-.38,.55,.62],[.10,1.12,.42],[.86,.66,.07]].map(c=>add(a0,[c[0]*l,c[1]*l+(c[1]>1?w:0),s*(c[2]*l+(c[1]>.6?w:0))])),N=8,f=y=>{const e=1-y;return add(add(mul(B[0],e*e*e),mul(B[1],3*e*e*y)),add(mul(B[2],3*e*y*y),mul(B[3],y*y*y)))};let a=a0,r=t*1.45;const hn=[a0];o.hn.push(hn);
   for(let i=1;i<=N;i++){const b=f(i/N),rb=t*(1.45*Math.pow(1-i/N,.8)+.1);o.push({a,b,ra:r,rb,bu:0,n:[0,0,1],f:1.2,k:i===1?t*1.8:t*.25,s:i>2&&i<8?2:0,z:s});a=b;r=rb;hn.push(b)}o.vt.push(a)}o.ov=[i0,o.length-1,q[0],q[1],l]}
 // the radar (99-ping.js) [gospel, Jan 2: "a radar ping trait"]: a stalk, and on it a cradle of tines round a core that floats. Behind a sac it stands further back. o.op = first and last bone, middle of the core, length
 if(g.ping>.3){const i0=o.length,G=g.ping,t0=g.spit>.3?.1:.5,rr=rad(t0),q=at(t0),l=z*(.34+.46*G),sw=sn(p-.2)*.035*l,rc=z*(.10+.09*G),a0=add(q,[0,rr*.45,0]),f=y=>add(a0,[l*(-.55*y*(1-y)*1.6+sw*y*y/l*.5),l*y,sw*y*y]),rs=y=>z*(.020+.05*Math.pow(1-y,1.6));
  for(let i=0;i<4;i++)o.push({a:f(i/4),b:f((i+1)/4),ra:rs(i/4)*(1+.5*(i===0)),rb:rs((i+1)/4),bu:0,n:[0,0,1],f:1.1,k:i?z*.02:z*.09,s:i?2:0,z:1});
  const c=f(1),T=5;for(let i=0;i<T;i++){const e=i/T*TAU+.3,d=[Math.cos(e),0,Math.sin(e)],n=[-d[2],0,d[0]],w=[[0,-.02],[1.0,.34],[1.16,1.25],[.62,2.08]].map(([x,y])=>add(c,[d[0]*x*rc,y*rc,d[2]*x*rc])),r=[.24,.19,.15,.05].map(v=>v*rc);
   for(let j=0;j<3;j++)o.push({a:w[j],b:w[j+1],ra:r[j],rb:r[j+1],bu:0,n,f:1.15,k:rc*(j?.14:.3),s:j?10:0})}
  const m=add(c,[0,1.12*rc+sn(p*2)*.05*rc,0]);o.push({a:add(m,[-.02*rc,0,0]),b:add(m,[.02*rc,0,0]),ra:.57*rc,rb:.57*rc,bu:0,n:[0,1,0],f:1,k:rc*.04,s:11});o.pg=[c[0],c[1]+1.12*rc,0];o.op=[i0,o.length-1,c[0],c[1]+1.12*rc,l+rc]}
 // parts anywhere: each copy keeps its own line (pts, r), so the next part can grow from it
 const made=new Map(),low=(v,r)=>[v[0],fly?v[1]:Math.max(r,v[1]),v[2]],trunk={at,dir,r:rad,s:0};
 const line=(pts,r,s)=>{const m=pts.length-1,f=t=>{const q=cl(t,0,1)*m,i=Math.min(m-1,q|0);return[i,q-i]};return{at:t=>{const[i,u]=f(t);return mixV(pts[i],pts[i+1],u)},dir:t=>{const[i]=f(t);return nrm(sub(pts[i+1],pts[i]))},r,s}};
 for(const q of X){const mine=[];made.set(q.i,mine);for(const h of q.p?made.get(q.p.i):[trunk])for(const s of q.one?[h.s]:q.odd?[q.up>.5?1:-1]:[-1,1]){
  const t=.04+.92*q.at,h0=h.at(t),d=h.dir(t),rr=h.r(t),w=q.i*.37+(s>0?.5:0);let sd=cross(d,[0,1,0]);sd=len(sd)<.2?[0,0,1]:nrm(sd);const uv=nrm(cross(sd,d)),e=(q.up-.4)*2.6,b=(q.back-.5)*2.2,th=(q.up*1.5-.25)*Math.PI,
   v=q.one?add(mul(d,Math.cos(th)),mul(uv,Math.sin(th))):nrm(add(mul(add(mul(sd,s*Math.cos(e)),mul(uv,Math.sin(e))),Math.cos(b)),mul(d,Math.sin(b)))),a=add(h0,mul(v,rr*.55)),z1=s||1;
  if(q.k===0){const c=2+Math.round(q.len*2),l=z*(.3+.95*q.len)*(.6+.5*q.size)/c,r0=Math.min(rr*.95,R*(.35+.75*q.size)),pts=[a],rs=[r0*.8];let u=v;for(let i=1;i<=c;i++){const y=i/c;u=nrm(add(u,[0,.1,sn(p-y*.4+w)*.16*y]));pts.push(low(add(pts[i-1],mul(u,l)),r0*.4));rs.push(r0*(.72+.42*Math.sin(Math.PI*cl(y*.95,0,1))-.35*y))}
   for(let i=0;i<c;i++)o.push({a:pts[i],b:pts[i+1],ra:rs[i],rb:rs[i+1],bu:r0*.12,n:[0,1,0],f:1.12,k:r0*.55,s:1,body:1});mine.push(line(pts,y=>{const m=y*c,i=Math.min(c-1,m|0);return mix(rs[i],rs[i+1],m-i)},s))}
  else if(q.k===1){const r0=Math.min(rr*.8,z*(.05+.1*q.size)),l=z*(.16+.6*q.len),m=low(add(a,add(mul(v,l*.55),[0,0,sn(p+w)*.03*z])),r0),u=nrm(add(mul(v,.55),[.75,.25,0])),e1=low(add(m,add(mul(u,l*.5),[0,sn(p*2+w)*.02*z,sn(p+w-.1)*.05*z])),r0*1.2),f=nrm([1,-.32,v[2]*.3]),hl=z*(.16+.2*q.size),rh=r0*1.35,no=add(e1,mul(f,hl)),fs=nrm(cross(f,[0,1,0]));
   o.push({a,b:m,ra:r0*1.15,rb:r0*.8,bu:0,n:[0,1,0],f:1.1,k:r0*.8,s:1,body:1},{a:m,b:e1,ra:r0*.8,rb:rh*.95,bu:0,n:[0,1,0],f:1.1,k:r0*.6,s:1,body:1},{a:e1,b:no,ra:rh,rb:rh*.28,bu:rh*.12,n:[0,1,0],f:1.3,k:rh*.5,s:1});
   const j=z*(.12+.42*q.size),op=.05*Math.sin(TAU*p*2)*(mv?1:0);for(const c of[-1,1]){const q0=add(e1,add(mul(f,hl*.35),mul(fs,c*rh*.65))),q1=add(q0,add(mul(f,j),mul(fs,-c*j*(.12-op))));o.push({a:q0,b:q1,ra:rh*.3+.012*z,rb:.012*z,bu:j*.05,n:[0,1,0],f:1.5,k:rh*.25,s:0})}
   mine.push(line([a,m,e1],y=>r0*(1.1-.2*y),s))}
  else if(q.k===2){const reach=leg*(.75+.5*q.len),wd=reach*(.25+.5*q.up),tw=z*(.03+.06*q.size),lt=leg*.03,fx=a[0]+(q.back-.5)*reach*.9,fz=a[2]+(q.one?(q.back-.5)*.02*z:s*wd),far=Math.max(reach*1.28,fly?0:Math.hypot(a[1]-lt,wd)*1.12),ph0=q.i*.31+(s>0?.5:0);let fo;
   if(fly)fo=add(a,[-reach*.4,-reach*.5+sn(p+w)*.04*leg,(q.one?0:s)*wd*.4]);else{let x=0,y=lt;if(mv){const u=(((p+ph0)%1)+1)%1;if(u<duty)x=st*(.5-u/duty);else{const v=(u-duty)/(1-duty);x=st*(v*v*(3-2*v)-.5);y+=Math.sin(Math.PI*v)*leg*.24}}else feet.push([fx+st*.5,fz,ph0]);fo=[fx+x,y,fz]}
   const[kn,f2]=knee(a,fo,far*.46,far*.58,[(q.back-.5)*.6,1,(q.one?0:s)*.6+.01]),sd2=nrm(cross(nrm(sub(kn,a)),[.01,1,.02]));o.push({a,b:kn,ra:tw*1.4,rb:tw*.75,bu:tw*.3,n:sd2,f:1.25,k:tw*1.5,s:2,z:z1},{a:kn,b:f2,ra:tw*.85,rb:Math.max(.011*z,tw*.13),bu:tw*.1,n:sd2,f:1.35,k:tw*.5,s:0})}
  else{const l=z*(.25+.85*q.len),tw=z*(.022+.045*q.size),b1=low(add(a,add(mul(v,l*.42),[0,l*.08,0])),tw),b2=low(add(b1,add(mul(v,l*.2),[l*(.2+.07*sn(p+w)),l*.12,0])),tw),b3=low(add(b2,[l*(.42+.07*sn(p+w)),-l*.2,-v[2]*l*.12]),z*.012);
   o.push({a,b:b1,ra:tw*1.5,rb:tw,bu:tw*.2,n:[0,0,1],f:1.2,k:tw*1.3,s:2,z:z1},{a:b1,b:b2,ra:tw,rb:tw*1.1,bu:0,n:[0,0,1],f:1.4,k:tw,s:2,z:z1},{a:b2,b:b3,ra:tw*1.5,rb:z*.01,bu:tw*.5,n:[0,0,1],f:2.8,k:tw*.6,s:0});mine.push(line([a,b1,b2],y=>tw*1.1,s))}}}
 if(g.spike>.3){const c=2+Math.round(g.spike*3);for(let i=0;i<c;i++){const t=mix(.1,.92,i/(c-1)),q=at(t),rr=rad(t),l=z*(.12+.42*g.spike)*(.55+.45*Math.sin(Math.PI*t)),a=add(q,[0,rr*(.55+.3*g.plate),0]);o.push({a,b:add(a,[-l*.75,l*.8,0]),ra:z*(.03+.045*g.spike),rb:z*.01,bu:0,n:[0,0,1],f:1.9,k:z*.05,s:0,on:Math.min(n-1,t*n|0)})}}
 return o}
function dist(q,x,y,z){const ax=x-q.a[0],ay=y-q.a[1],az=z-q.a[2];let t=(ax*q.d[0]+ay*q.d[1]+az*q.d[2])*q.il;t=t<0?0:t>1?1:t;const X=ax-q.d[0]*t,Y=ay-q.d[1]*t,Z=az-q.d[2]*t,h=X*q.n[0]+Y*q.n[1]+Z*q.n[2];return Math.sqrt(X*X+Y*Y+Z*Z+h*h*(q.f*q.f-1))-(q.ra+(q.rb-q.ra)*t+q.bu*4*t*(1-t))}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
function prep(L){for(const q of L){q.d=sub(q.b,q.a);const l2=dot(q.d,q.d);q.il=1/(l2||1);let n=sub(q.n,mul(q.d,dot(q.n,q.d)*q.il));if(len(n)<1e-3)n=cross(q.d,[1,0,.3]);q.n=nrm(n);q.R=Math.max(q.ra,q.rb)+q.bu+q.k*1.5}return L}
// rest and posed frames of a limb
const frame=q=>{const x=nrm(q.d),y=q.n;return[x,y,cross(x,y)]};
const toHalf=(()=>{const f=new Float32Array(1),u=new Uint32Array(f.buffer);return v=>{f[0]=v;const x=u[0],s=x>>>16&32768,e=(x>>>23&255)-112;if(e<=0)return e<-10?s:s|((x&8388607|8388608)>>1-e)+4096>>13;return e>30?s|31743:s|(e<<10)+((x&8388607)+4096>>13)}})();
function mesh(R,cell,S=[]){let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const q of R)for(const p of[q.a,q.b])for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]-q.R);hi[i]=Math.max(hi[i],p[i]+q.R)}
 lo[2]=-Math.max(-lo[2],hi[2]);const nx=Math.ceil((hi[0]-lo[0])/cell)+3,ny=Math.ceil((hi[1]-lo[1])/cell)+3,nz=Math.ceil(-lo[2]*2/cell)+3,F=new Float32Array(nx*ny*nz).fill(9),X=i=>lo[0]+(i-1)*cell,Y=i=>lo[1]+(i-1)*cell,Z=i=>lo[2]+(i-1)*cell,id=(i,j,k)=>(k*ny+j)*nx+i;
 for(const q of R){const r=[0,1,2].map(i=>[Math.max(0,Math.floor((Math.min(q.a[i],q.b[i])-q.R-lo[i])/cell)+1),Math.min([nx,ny,nz][i]-1,Math.ceil((Math.max(q.a[i],q.b[i])+q.R-lo[i])/cell)+1)]);
  for(let k=r[2][0];k<=r[2][1];k++)for(let j=r[1][0];j<=r[1][1];j++){let m=id(r[0][0],j,k);for(let i=r[0][0];i<=r[0][1];i++,m++){const d=dist(q,X(i),Y(j),Z(k));if(d<q.k*1.5+cell*2)F[m]=F[m]>8?d:smin(F[m],d,q.k)}}}
 if(S.length)for(let k=0,m=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++,m++)if(F[m]>-cell*2&&F[m]<S[0].up*2+cell*2)F[m]-=relief(S,X(i),Y(j),Z(k));
 const vi=new Int32Array(nx*ny*nz).fill(-1),P=[],T=[];let vol=0;
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const m=id(i,j,k);let c=0;const v=[];for(let b=0;b<8;b++){const f=F[m+(b&1)+(b>>1&1)*nx+(b>>2)*nx*ny];v.push(f);if(f<0)c++}vol+=c/8;if(!c||c===8)continue;
  let x=0,y=0,z=0,n=0;for(let a=0;a<8;a++)for(const e of[1,2,4]){if(a&e)continue;const b=a|e,f=v[a],h=v[b];if(f<0===h<0)continue;const t=f/(f-h);x+=(a&1)+(e===1?t:0);y+=(a>>1&1)+(e===2?t:0);z+=(a>>2)+(e===4?t:0);n++}
  vi[m]=P.length/3;P.push(X(i)+x/n*cell,Y(j)+y/n*cell,Z(k)+z/n*cell)}
 const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?T.push(a,c,b,a,d,c):T.push(a,b,c,a,c,d)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const m=id(i,j,k),s=F[m]<0;if(s!==F[m+1]<0)quad(vi[m],vi[m-nx],vi[m-nx-nx*ny],vi[m-nx*ny],s);if(s!==F[m+nx]<0)quad(vi[m],vi[m-nx*ny],vi[m-1-nx*ny],vi[m-1],s);if(s!==F[m+nx*ny]<0)quad(vi[m],vi[m-1],vi[m-1-nx],vi[m-nx],s)}
 return{P,T,vol:vol*cell**3}}
// ---- ballistic armour [gospel, Jan 1]: "larger buckler-sized hexagonal plates that are a part of the mesh of the body and blend smoothly into rough dull textures from the normal Liquid Metal" ----
// No part of its own: the skin itself rises over a six-sided patch (relief), which runs round the limb it lies on, so it always fits. On a leg the metal first swells, to make room
// for a plate that size. The shader (34-enemies.js) turns the metal rough from the patch's edge inwards.
// Front of the trunk first, pairs over the shoulders with single ones between, then thighs and shins, front legs first; more of the trait reaches further back.
// A plate that would sit on something else that grew (wing, spike, blade, grown part) is left out.
const ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},hexO=(a,b)=>{b=Math.abs(b);return Math.max(b,b*.5+Math.abs(a)*.866)-.9}; // below 0 inside, corners along the limb; the same in 34-enemies.js
function plates(g,o,P){const{z,n,R}=P,G=g.plate,S=[],W=[];if(g.fab)return{S:o.S,W};if(G<=.2)return{S,W};
 const surf=(L,c,m,h,hi)=>{const F=p=>{let f=9;for(const q of L){const d=dist(q,...p);if(d<q.k*1.5+.1*z)f=f>8?d:smin(f,d,q.k)}return f};for(let i=0;i<60&&h<hi&&F(add(c,mul(m,h)))<0;i++)h+=.01*z;return h},O=prep(o.map(q=>({...q}))),O1=O.filter(q=>q.body),
  // c on the axis of the limb, m the way out, X along it; up = how far it rises
  put=(L,c,X,m,r,lx,rr,up)=>{m=nrm(m);X=nrm(sub(X,mul(m,dot(X,m))));const h=surf(L,c,m,rr*.5,rr*2);for(const q of o)if(!q.body&&q.hl===undefined&&q!==o[n]&&len(sub(q.a,add(c,mul(m,h))))<r*1.02)return;S.push({c,X,Y:cross(m,X),m,r,lx,h,up,q2:(h+up*3+r*lx*1.5)**2})};
 const T=o.slice(0,n),l=T.reduce((a,q)=>a+len(sub(q.b,q.a)),0),at=u=>{let d=u*l;for(let i=0;i<n;i++){const q=T[i],e=len(sub(q.b,q.a));if(d<=e||i===n-1)return[i,mixV(q.a,q.b,d/e),nrm(sub(q.b,q.a)),mix(q.ra,q.rb,cl(d/e,0,1))];d-=e}},
  r0=z*(.165+.06*G)*(.75+.5*g.bulk),step=r0*1.66/l,u0=.95-r0*.75/l,rows=Math.max(1,Math.round(mix(.3,1,G)/step));
 for(let i=0;i<rows;i++){const u=u0-i*step;if(u<.0)break;const[,c,d,rr]=at(u),sd=nrm(cross(d,[0,1,0])),up=nrm(cross(sd,d));for(const s of i%2===0?[-1,1]:[0]){const an=s*Math.min(1.1,r0*1.0/(rr*1.12));put(O1,c,d,add(mul(up,Math.cos(an)),mul(sd,Math.sin(an))),r0,1,rr,.048*z)}}
 o.forEach((q,i)=>{if(q.hl===undefined)return;const cov=G*1.9-.3-(1-q.hf)*1.0-q.lo*.25;if(cov<=0)return;const d=nrm(sub(q.b,q.a)),l2=len(sub(q.b,q.a)),t=q.lo?.32:.52,c=mixV(q.a,q.b,t),rr=mix(q.ra,q.rb,t),m=nrm([.75,q.lo?.15:.75,(q.z||1)*.75]),M=nrm(sub(m,mul(d,dot(m,d)))),r=Math.min(l2*.36,Math.max(rr*1.9,z*.125)*(q.lo?.88:1)),e=Math.max(rr,r*.62),b=add(c,mul(M,e*.25));
  const w={on:i,sw:1,a:sub(b,mul(d,r*.55)),b:add(b,mul(d,r*.55)),ra:e*.86,rb:e*.86,bu:e*.05,n:M,f:1.12,k:e*.9,s:0};W.push(w);put([O[i],prep([{...w}])[0]],c,mul(d,-1),M,r,1.2,rr,.028*z)});
 return{S,W}}
// where a point lies on a plate: along and across it (-1..1), measured round the limb
const onPlate=(q,x,y,z)=>{const w=[x-q.c[0],y-q.c[1],z-q.c[2]],a=dot(w,q.X)/(q.r*q.lx),Y=dot(w,q.Y),M=dot(w,q.m),f=Math.atan2(Y,M);return[a,f*q.h/q.r,f,Math.max(0,Math.hypot(Y,M)-q.h-q.up*2)*5/q.r]}; // the last: off the limb it lies on, onto one that only starts there
const relief=(S,x,y,z)=>{let h=0;for(const q of S){const X=x-q.c[0],Y=y-q.c[1],Z=z-q.c[2];if(X*X+Y*Y+Z*Z>q.q2)continue;const o=onPlate(q,x,y,z);if(Math.abs(o[2])>2)continue;const e=hexO(o[0],o[1])+o[3];h=Math.max(h,q.up*(ss(.07,-.07,e)+.3*ss(-.22,-.34,e)))}return h};
// the whole body: levels of detail, bones per frame, what its shape can do
function grow(g,q=1){const pl=plan(g),R0=limbs(g,null),{S:sh,W:sw}=plates(g,R0,pl),all_=ph=>{const o=limbs(g,ph);for(const q of sw)o.push({...q});return o};R0.push(...sw);const R=prep(R0),nb=R.length,span=Math.max(pl.L+(g.tail>.2?pl.z*g.tail:0),pl.walk?pl.leg*2.2:0,pl.fly?pl.z*(1.4+2*g.wing):0,pl.X.length?Math.max(...[0,1,2].map(i=>Math.max(...R.map(q=>Math.max(q.a[i],q.b[i])))-Math.min(...R.map(q=>Math.min(q.a[i],q.b[i])))))*.8:0);let cell=cl(span/72,.02*pl.z,Math.max(.07,.026*pl.z))/q*(sh.length?.84:1); // giants: the grid grows with them, or it would never finish

 let Q=R;const near=(x,y,z,D)=>{let f=9;for(let i=0;i<nb;i++){const d=D[i]=dist(Q[i],x,y,z);if(d<R[i].k*1.5+cell*2)f=f>8?d:smin(f,d,R[i].k)}return sh.length&&f<8?f-relief(sh,x,y,z):f},D=new Float32Array(nb),lods=[],parts=[],skin=[];
 // nothing may get thinner than the grid can hold, so each coarser level has thicker tips
 const thick=c=>R.map(o=>{const r={...o},m=c*.85;r.ra=Math.max(r.ra,m*(r.f>2?1.6:1));r.rb=Math.max(r.rb,m);r.f=Math.min(r.f,Math.max(1,Math.max(r.ra,r.rb)/(c*.75)));r.R=Math.max(r.ra,r.rb)+r.bu+r.k*1.5;return r}),KS=[1,1.7,3,5],mk=()=>{RL=KS.map(k=>thick(cell*k));return KS.map((k,i)=>mesh(RL[i],cell*k,sh))};let RL,off=0,vol=0,mx=0,low=1e9;
 let M=mk();while(M[0].P.length>18e4){cell*=1.25;M=mk()} // corners are counted in 16 bits
 vol=M[0].vol;for(let i=0;i<M[0].P.length;i+=3){low=Math.min(low,M[0].P[i+1]);for(let r=0;r<3;r++)mx=Math.max(mx,Math.abs(M[0].P[i+r]))}mx*=1.06;
 for(const m of M){Q=RL[lods.length];const nv=m.P.length/3,hx=sh.length?new Int16Array(nv*2):null,B=new ArrayBuffer(nv*20),I=new Int16Array(B),N=new Int8Array(B),U=new Uint8Array(B),e=cell*.5;
  for(let i=0;i<nv;i++){let x=m.P[i*3],y=m.P[i*3+1],z=m.P[i*3+2];let nx=0,ny=0,nz=0;for(let it=0;it<(g.fab?4:2);it++){const f=near(x,y,z,D);nx=near(x+e,y,z,D)-near(x-e,y,z,D);ny=near(x,y+e,z,D)-near(x,y-e,z,D);nz=near(x,y,z+e,D)-near(x,y,z-e,D);const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;if(it<(g.fab?3:1)&&Math.abs(f)<cell*2){const s=cl(f/(l/(2*e)),-cell,cell);x-=nx*s;y-=ny*s;z-=nz*s}}
   near(x,y,z,D);let b=0;for(let j=1;j<nb;j++)if(D[j]<D[b])b=j;if(R[b].br){const e=.15*pl.z;nx+=(near(x+e,y,z,D)-near(x-e,y,z,D))/e*2;ny+=(near(x,y+e,z,D)-near(x,y-e,z,D))/e*2;nz+=(near(x,y,z+e,D)-near(x,y,z-e,D))/e*2;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;near(x,y,z,D)}const w=[];for(let j=0;j<nb;j++){const c=R[j].on??j,v=Math.exp(-(D[j]-D[b])/(.35*R[j].k+.012*pl.z));if(v>.02){const o=w.find(q=>q[0]===c);o?o[1]+=v:w.push([c,v])}}w.sort((a,b)=>b[1]-a[1]);w.length=Math.min(4,w.length);const s=w.reduce((a,q)=>a+q[1],0);
   // where the glowing nerve runs: signed distance to it across the skin, in 1/8000 m
   const r=R[R[b].sw?R[b].on:b];let sv=4;if(r.s>3){const c=sub([x,y,z],mixV(r.a,r.b,cl(dot(sub([x,y,z],r.a),r.d)*r.il,0,1)));sv=r.s===4?(nx*r.o[0]+nz*r.o[2]>.1?dot(c,r.n):4):r.s===7?(c[1]*.8+c[0]*.5+.1*pl.z*Math.sin(Math.atan2(z,x)*3))*.45:ny>.5?Math.hypot(x,z)-.62*pl.z:4}else if(r.s===9){const rel=[x-r.a[0],y-r.a[1],z-r.a[2]],t=dot(rel,r.d)*r.il,c=sub(rel,mul(r.d,t));sv=t>.97?len(c)-r.mr*.5:4}else if(r.s===11)sv=(c=>(c[1]*.8+c[0]*.45)+.25*r.ra*Math.sin(Math.atan2(c[2],c[0])*3))(sub([x,y,z],r.a))*.6;else if(r.s===10)sv=dot(sub([x,y,z],r.a),r.n);else if(r.s){const rel=[x-r.a[0],y-r.a[1],z-r.a[2]],t=cl(dot(rel,r.d)*r.il,0,1),c=sub(rel,mul(r.d,t));if(r.s===1)sv=(c[1]-(.22+.1*Math.sin(x*9/pl.z))*(r.ra+(r.rb-r.ra)*t));else if(r.s===2)sv=nz*r.z>-.1?dot(c,r.n):4;else sv=ny>0?x-mix(r.a[0],r.b[0],t)-.02*pl.z:4}
   if(hx){let e1=1e9,e2=1e9,Q1=0,A=[0,0,9];for(let k=0;k<sh.length;k++){const q=sh[k],w=(x-q.c[0])**2+(y-q.c[1])**2+(z-q.c[2])**2,o=onPlate(q,x,y,z),e=w>q.q2||Math.abs(o[2])>2?9:hexO(o[0],o[1])+o[3];if(e<e1){e2=e1;e1=e;Q1=k;A=o}else if(e<e2)e2=e}
    N[i*20+11]=127*ss(.18,.07,e1)*ss(0,.08,e2-e1);hx[i*2]=(cl(A[0],-3,3)+8*(Q1%7))*512;hx[i*2+1]=(cl(A[1],-3,3)+8)*512}
   if(lods.length===1&&ny>.6&&R[b].body&&Math.min(R[b].ra,R[b].rb)>.62*pl.R)skin.push(i);
   I[i*10]=x/mx*32767;I[i*10+1]=y/mx*32767;I[i*10+2]=z/mx*32767;I[i*10+3]=cl(sv,-4,4)*8000;N[i*20+8]=nx*127;N[i*20+9]=ny*127;N[i*20+10]=nz*127;for(let k=0;k<4;k++){U[i*20+12+k]=w[k]?w[k][0]:0;U[i*20+16+k]=w[k]?w[k][1]/s*255:0}}
  const ix=new Uint16Array(m.T.length+(m.T.length&1));ix.set(m.T);lods.push({v:off,nv,i:off+B.byteLength,ni:m.T.length,h:hx?off+B.byteLength+ix.byteLength:0});parts.push(new Uint8Array(B),new Uint8Array(ix.buffer));off+=B.byteLength+ix.byteLength;if(hx){parts.push(new Uint8Array(hx.buffer));off+=hx.byteLength}}
 const bin=new Uint8Array(off);{let o=0;for(const p of parts){bin.set(p,o);o+=p.length}}
 const rest=R.map(frame),A=new Uint16Array(nb*12*FRAMES);for(let f=0;f<FRAMES;f++){const Q=prep(all_(f/FRAMES));for(let j=0;j<nb;j++){const F=frame(Q[j]),G=rest[j],o=(f*nb+j)*12;for(let r=0;r<3;r++){let t=Q[j].a[r];for(let c=0;c<3;c++){const v=F[0][r]*G[0][c]+F[1][r]*G[1][c]+F[2][r]*G[2][c];t-=v*R[j].a[c];A[o+r*4+c]=toHalf(v)}A[o+r*4+3]=toHalf(t)}}}
 // dying: the skeleton goes slack from the root outwards, lies down on the ground and then runs out flat
 const fb=!!g.fab,T=fb?5.4:2.3+.8*pl.z,m0=fb?3.1:(pl.fly?1.25:.8)+.25*pl.z,m1=T-.15,G=pl.fly?-FLY:0,B2=new Uint16Array(nb*12*DEATH),S=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},Q0=all_(null);
 for(let f=0;f<DEATH;f++){const t=f/(DEATH-1)*T,drop=pl.fly?Math.max(G,-4.9*t*t*1.1):0,tf=pl.fly?.95:0,m=S(m0,m1,t),fr=[],nw=new Map();
  for(let j=0;j<nb;j++){const q=Q0[j],r=R[j],hf=fb?.3*Math.max(0,q.a[1])/pl.z:0,k=fb?S(.15+hf,1.1+hf,t):S(tf+.05+(q.body?0:.1),tf+.5+.12*pl.z,t);let a=fb&&j<2?q.a:nw.get(q.a);
   if(!a){if(q.body&&!j)a=[q.a[0],mix(q.a[1],pl.fly?r.ra*.8:r.ra*.8,k)+drop,q.a[2]];else{let b=0,bd=1e9;for(let i=0;i<j;i++)if(Q0[i].body){const d=dist(R[i],...q.a);if(d<bd){bd=d;b=i}}const F=fr[b],w=sub(q.a,R[b].a),l=[0,1,2].map(i=>dot(w,rest[b][i]));a=add(F.a,add(mul(F.x[0],l[0]),add(mul(F.x[1],l[1]),mul(F.x[2],l[2]))));if(k>0)a[1]=q.s===7?mix(a[1],r.ra*.9,k*k):mix(a[1],Math.max(G+r.ra*.7,a[1]),k)}}
   const L=len(r.d),d=r.d.slice(),h=Math.hypot(d[0],d[2]);if(!q.body&&h<L*.7){const s=Math.sign(q.a[2])||0;d[2]+=s*L*.7*k;d[0]+=(q.a[0]>0?1:-1)*L*.3*k}if(q.o)for(const c of[0,2])d[c]+=q.o[c]*L*1.3*k;d[1]=mix(d[1],cl(G+r.rb*.7-a[1],-L,L),pl.fly?S(tf-.1,tf+.35,t):k);
   if(fb&&j<2){d[0]=r.d[0];d[1]=r.d[1];d[2]=r.d[2]}const u=nrm(d),n0=q.n,ny=nrm(sub(n0,mul(u,dot(n0,u)))),x=[u,ny,cross(u,ny)],b=add(a,mul(u,L));fr.push({a,x});nw.set(q.b,b);if(!nw.has(q.a))nw.set(q.a,a);
   const o=(f*nb+j)*12,H=rest[j];for(let r2=0;r2<3;r2++){const e=r2===1?1-.965*m:1+.3*m,c0=r2===1?G*(1-e):0;let tr=a[r2];for(let c=0;c<3;c++){const v=x[0][r2]*H[0][c]+x[1][r2]*H[1][c]+x[2][r2]*H[2][c];tr-=v*r.a[c];B2[o+r2*4+c]=toHalf(v*e)}B2[o+r2*4+3]=toHalf(tr*e+c0)}}}
 const all=new Uint16Array(A.length+B2.length);all.set(A);all.set(B2,A.length);
 const legs=pl.walk,feet=[];if(legs)for(let i=0;i<pl.legs;i++)for(const s of[-1,1]){const t=pl.legs===1?.55:mix(.12,.88,i/(pl.legs-1)),rr=pl.R*(.42+.75*Math.sin(Math.PI*cl(t*.8+.12,0,1)));feet.push([(t-.5)*pl.L+(t-.5)*pl.leg*.75+pl.leg*STRIDE*.25,s*(rr*.62+pl.leg*(.32+.55*g.splay)),i*.5+(s>0?.5:0)])}feet.push(...R0.feet);
 return{bin,bones:all,skin,h:{og:R0.og,ov:R0.ov,op:R0.op,z:pl.z,scale:mx,F:FRAMES,D:DEATH,nb,lods},anim:{F:DEATH,T,melt:[m0,m1],ground:G,hits:[[pl.fly?1:.42,0,0,.35*pl.z]]},feet,walk:legs?pl.leg*STRIDE:pl.fly?0:pl.L*1.7,loop:.55+.35*pl.z*.5,fly:pl.fly,vol,low,z:pl.z,nerve:.007+.006*pl.z}}
return{GENES,PKEY,PMIN,PMAX,plan,grow,limbs}})();
if(typeof document==='undefined'&&typeof self!=='undefined'&&self.postMessage)self.onmessage=e=>{const b=GROW.grow(e.data.g,e.data.q);self.postMessage({id:e.data.id,b},[b.bin.buffer,b.bones.buffer])};
if(typeof module!=='undefined')module.exports=GROW;
