// ---------- zapper bolts hit the ground and props (v1.63) ----------
// A shot that hits no drone now stops on whatever it meets first: soil, stone, ore, a plant, a machine or a wreck, with its own
// hit effect and sound. Plants are found here (they live only on the GPU, 16-grass.js) and the ground is caught even when the aim
// ray steps past it at a steep angle. Nothing is damaged: only the look and sound change.
// Plant sizes per kind, from the LOD 0 meshes of 55-flora-data.js: [height, radius] at scale 1.
const ZH_SZ={needle:[.35,.07],tube:[.35,.08],coil:[.19,.08],ribbon:[.47,.05],bulb:[.31,.16],coral:[.21,.1],tent:[.34,.11],scroll:[.32,.13],harp:[.36,.14],hoops:[.28,.12],plates:[.32,.12],bellows:[.32,.13],cage:[.25,.13],cells:[.27,.14],updrip:[.33,.14],knot:[.23,.11],hand:[.24,.13],maze:[.15,.15]};
const ZH={surf:null,marks:[],glow:[]};
// nearest plant along the ray within tMax: {t,k} or null
function zhPlant(o,f,tMax){if(!floraAll||!VIS.clut)return null;let best=null,bt=tMax;const R2=(tMax+2)**2,a=f[0]*f[0]+f[2]*f[2];if(a<1e-6)return null;
 for(let k=0;k<floraAll.length;k++){const A=floraAll[k],sz=ZH_SZ[FLORA[k].k]||[.3,.1];for(let i=0;i<A.length;i+=4){const dx=A[i]-o[0],dz=A[i+1]-o[2];if(dx*dx+dz*dz>R2)continue;
  const sc=A[i+3],r=sz[1]*sc,h=sz[0]*sc,b=dx*f[0]+dz*f[2],c=dx*dx+dz*dz-r*r,d=b*b-a*c;if(d<0)continue;const q=Math.sqrt(d);let t0=(b-q)/a,t1=(b+q)/a;
  // clip to the plant's height: y = o.y + f.y t between 0 and h
  if(Math.abs(f[1])>1e-6){let y0=(0-o[1])/f[1],y1=(h-o[1])/f[1];if(y0>y1)[y0,y1]=[y1,y0];t0=Math.max(t0,y0);t1=Math.min(t1,y1)}else if(o[1]<0||o[1]>h)continue;
  if(t0<=t1&&t0>.3&&t0<bt){bt=t0;best={t:t0,k}}}}return best}
// what the bolt will stop on, decided before fire() runs so the bolt and the sound agree. May set a stand-in aim (restored after)
function zhPick(){const o=eye(),f=fwd();let t=aim.hit?aim.t:99,s=null,fake=null;
 if(aim.hit){if(aim.b)s='steel';else if(aim.w)s='wreck';else if(aim.rock)s='rock';else if(nodes.some(n=>Math.abs(n[0]-aim.cell[0])<=1&&Math.abs(n[1]-aim.cell[1])<=1&&ore[n[1]*W+n[0]]))s='ore';else s='soil'}
 // a machine, wreck or ore node close enough to press, weld or mine keeps the real aim: plants and ground don't block those
 if(aim.hit&&aim.t<20&&(aim.b||s==='ore'))return{s,fake:null,plant:null};
 if(f[1]<-1e-4){const g=-o[1]/f[1];if(g<40&&g<t-.05){t=g;s='soil';fake={hit:true,t:g,b:null,w:null,rock:false,cell:[-9,-9],p:[o[0]+f[0]*g,0,o[2]+f[2]*g]}}}
 const pl=zhPlant(o,f,Math.min(40,t));if(pl){t=pl.t;s='plant';fake={hit:true,t:pl.t,b:null,w:null,rock:false,cell:[-9,-9],plant:pl.k,p:[o[0]+f[0]*pl.t,o[1]+f[1]*pl.t,o[2]+f[2]*pl.t]}}
 return{s:t<40?s:null,fake,plant:pl&&pl.k}}
const zhR=()=>Math.random(),zhV=(s)=>(zhR()-.5)*s;
// one bit of debris: p in metres, v in m/s, col [r,g,b]
function zhBit(p,v,col,s,t,grav){fx.push({k:'p',x:p[0]/S,y:p[2]/S,h:Math.max(.06,p[1]),vx:v[0]/S,vy:v[2]/S,vh:v[1],t,t0:t,c:col,s,g:grav?1:0})}
function zhPuff(p,col,s,t,up){fx.push({k:'p',x:p[0]/S,y:p[2]/S,h:Math.max(.1,p[1]),vx:zhV(.3)/S,vy:zhV(.3)/S,vh:up,t,t0:t,c:col,s,g:0,sm:1})}
function zhSparks(p,n,back,spd){for(let i=0;i<n;i++){const w=spd*(.5+zhR());zhBit(p,[back[0]*w+zhV(spd),Math.abs(back[1])*w*.6+zhR()*spd*.8,back[2]*w+zhV(spd)],zhR()<.5?[1,.92,.62]:[1,.7,.3],.035+zhR()*.03,.25+zhR()*.3,true)}}
function zhStar(p,n,len,col){for(let i=0;i<n;i++){const v=[zhV(2),zhV(2)+.4,zhV(2)],l=Math.hypot(...v)||1;fx.push({k:'tr',a:p,b:p.map((c,j)=>c+v[j]/l*len*(.5+zhR())),t:.05,c:col,w:.012})}}
const ZH_SOIL=[.26,.21,.18],ZH_STONE=[.42,.4,.39],ZH_DUST=[.5,.44,.38];
function zhHit(s,p,plant){const f=fwd(),back=[-f[0]*.7,.7,-f[2]*.7],n=Math.hypot(...back),bk=back.map(c=>c/n);
 ZH.glow.push({p:p.slice(),t:.35,t0:.35,s:s==='plant'?.12:s==='steel'||s==='wreck'?.16:.22,c:s==='plant'?FLORA[plant].glowC:[1,.9,.7]});if(ZH.glow.length>12)ZH.glow.shift();
 zhStar(p,s==='steel'||s==='wreck'?6:3,s==='steel'?.5:.3,[1,.95,.8]);
 if(s==='soil'){for(let i=0;i<6;i++)zhBit(p,[bk[0]*2+zhV(3),2+zhR()*3,bk[2]*2+zhV(3)],ZH_SOIL.map(c=>c*(.7+zhR()*.6)),.06+zhR()*.08,.6+zhR()*.4,true);zhPuff(p,ZH_DUST,.35,.9,.6);zhSparks(p,3,bk,2.5);zhMark(p,.45)}
 else if(s==='rock'||s==='ore'){let col=ZH_STONE;if(s==='ore'){const nd=nodes.find(n=>Math.abs(n[0]*S+S/2-p[0])<=S*1.6&&Math.abs(n[1]*S+S/2-p[2])<=S*1.6&&ore[n[1]*W+n[0]]);if(nd)col=hx(IT[ore[nd[1]*W+nd[0]].t].c)}
  for(let i=0;i<7;i++)zhBit(p,[bk[0]*3+zhV(4),1.5+zhR()*3.5,bk[2]*3+zhV(4)],col.map(c=>c*(.7+zhR()*.5)),.04+zhR()*.06,.5+zhR()*.4,true);zhSparks(p,6,bk,3.5);zhPuff(p,ZH_STONE,.25,.6,.4);if(p[1]<.4)zhMark(p,.3)}
 else if(s==='plant'){const F=FLORA[plant],cs=[F.c[1],F.c[3],F.c[4],F.glowC];for(let i=0;i<8;i++)zhBit(p,[bk[0]*1.5+zhV(2.5),1+zhR()*2,bk[2]*1.5+zhV(2.5)],cs[i%4],.03+zhR()*.05,.7+zhR()*.5,true);
  for(let i=0;i<3;i++)zhPuff(p.map((c,j)=>c+(j===1?.05:zhV(.2))),F.glowC,.12,1.2,.5);zhSparks(p,2,bk,2)}
 else{zhSparks(p,12,bk,4.5);if(s==='wreck')zhPuff(p,C.char,.4,1.6,1);else zhPuff(p,[.55,.55,.58],.15,.4,.5)}}
// scorch on the ground: a dark round mark that fades over 8 s
function zhMark(p,r){ZH.marks.push({x:p[0],z:p[2],r:r*(.8+zhR()*.4),a:zhR()*6.28,t:8});if(ZH.marks.length>40)ZH.marks.shift()}
// drawn inside render() (11-render.js), after the other effects
function zhDraw(T){const dt=paused?0:Math.min(.05,performance.now()/1000-(ZH.last||0));ZH.last=performance.now()/1000;
 for(const m of ZH.marks){m.t-=dt;const a=Math.min(1,m.t/3);put('sph',m.x,.015,m.z,m.a,0,0,m.r,.01,m.r*.8,[.05,.04,.035],.55*a,true);if(m.t>7.4)put('sph',m.x,.02,m.z,m.a,0,0,m.r*.45,.012,m.r*.36,[1,.55,.2],(m.t-7.4)/.6,true)}
 ZH.marks=ZH.marks.filter(m=>m.t>0);
 for(const g of ZH.glow){g.t-=dt;const a=g.t/g.t0,s=g.s*(1+(1-a)*1.5);put('sph',...g.p,0,0,0,s,s,s,g.c,a,true)}ZH.glow=ZH.glow.filter(g=>g.t>0)}
{const _f=fire;fire=function(){if(!started||P.dead>0)return _f.apply(this,arguments);let k=null;try{k=zhPick()}catch(e){}
 const real=aim;if(k&&k.fake)aim=k.fake;ZH.surf=k?k.s:null;let foe=null;const _h=hurt;hurt=function(t){foe=t;return _h.apply(this,arguments)};
 try{_f.apply(this,arguments)}finally{hurt=_h;if(k&&k.fake)aim=real}
 const kind=typeof ZS!=='undefined'?ZS.kind:'shoot',d=typeof ZS!=='undefined'?ZS.d:40,press=typeof ZS!=='undefined'&&ZS.press;
 if(!press&&!foe&&kind==='shoot'&&k&&k.s&&d<39.9){const o=eye(),f=fwd();zhHit(k.s,[o[0]+f[0]*d,o[1]+f[1]*d,o[2]+f[2]*d],k.plant)}ZH.surf=null}}
