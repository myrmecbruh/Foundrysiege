// ---------- radar ping (v3.79) [gospel, Jan 2: "A but they SHARE credit"; A = a trait paid with Threat: it sends out a pulse you can see, which marks targets for others] ----------
// One more gene (88-grow.js, ping), found by chance and paid with Threat like every trait. Numbers: the rules sheet, "Ping range" to "Ping lead-up" [slop]. The body carries a cradle with a floating core (limbs(), o.op).
// Looks of the pulse [gospel, Jan 2]: "Fainter, 3dimentional sonar ball, 3 quick pulses": PG.n balls of light, PG.gap seconds apart, grow from the core through the air; only the first one marks.
// What the pulse reaches in reach of the spotter's own eyes (raSees: nothing in between) is marked for a while. A mark lives no longer than its spotter.
// Who uses marks, if near enough to hear the spotter ("Spotters heard within"): spitters (raKnow in 99-ranged.js: the only word they take), and designs with a taste for you or for drones, which then come from further off.
// Shared credit: for a hit on a mark the one who strikes keeps half of what it earns and the spotter gets the other half, so both lines are bred on. Strikers who would have come anyway share nothing.
// On the enemy: pn = game time of its next pulse, _p0 = when the lead-up began, _pf = sent, _pm = the spotter that led it here. Marks and pulses are not saved.
const PG={M:new Map,L:[],n:3,gap:.24,rec:.9,max:10,told:-99},pgR=e=>(esR('ping range')+esR('ping range gained')*EN[e.t].ping)/S;
// the living spotter that has marked o and can be heard by e
function pgBy(e,o){const m=PG.M.get(o);return m&&time<m.til&&!m.by.dead&&Math.hypot(m.by.x-e.x,m.by.y-e.y)<=esR('spotters heard within')/S?m.by:null}
const pgNet=op=>{if(typeof NT!=='undefined'&&ntH()&&ntNear().length)NT.ops.push(op)};
// 0..1 the lead-up, 1..2 after it, null nothing
function pgPh(e){if(e._p0===undefined||e._p0===null)return null;const l=esR('ping lead-up'),t=time-e._p0;if(t<0)return null;if(t<l)return Math.max(.002,t/l);const k=Math.min(PG.n-1,Math.floor((t-l)/PG.gap)),q=(t-l-k*PG.gap)/PG.rec;/* the cradle snaps open again with every ball */if(q<1)return 1+Math.max(.002,q);return null}
function pgLoad(e){e._p0=time;e._pf=0;snd('e_fizz',{at:fgE(e),rate:2.1,vol:.35});if(e._n!==undefined)pgNet(['tp',e._n])}
function pgFire(e){e._pf=1;const q={e,x:e.x,y:e.y,t0:time,R:pgR(e),C:null};PG.L.push(q);if(PG.L.length>40)PG.L.shift();q.h=raAt(e,raPts(e.t).pg||[0,1,0])[1];q.b=0;return q}
// what the pulse may mark: what is worth most to them and near, as in raPick
function pgCan(e,R){const L=[],put=(T,w)=>{const d=Math.hypot(T.x-e.x,T.y-e.y);if(d<=R&&raMay(e,T.x,T.y))L.push([d/Math.sqrt(Math.max(.05,w)),d,T])};for(const p of allP())if(!(p.dead>0))put(raP(p),EVW.you*2);for(const d of CW.L)if(d.hp>0&&!d.dead)put(raD(d),EVW.drone);
 for(const b of blds)if(!b.dead&&!b.brk&&!b.ghost&&b.t!=='wall'&&Math.abs(b.cx-e.x)<=R+6&&Math.abs(b.cy-e.y)<=R+6)put(raB(e,b),evWorth(b));return L.sort((a,b)=>a[0]-b[0]).slice(0,PG.max).sort((a,b)=>a[1]-b[1])}
function pgMark(e,T,sec){const old=PG.M.get(T.o),on=old&&time<old.til&&!old.by.dead;PG.M.set(T.o,{by:e,til:time+sec,k:T.k,t0:on?old.t0:time});if(!on&&T.o===P)pgSay();
 pgNet(['tk',e._n,T.k,Math.round(T.x*S*20)/20,Math.round(T.y*S*20)/20,sec])}
function pgSay(){snd('e_fizz',{rate:1.3,vol:.5});if(time-PG.told<25&&time>=PG.told)return;PG.told=time;toast('<b>You are marked.</b> A spotter tells the others where you are: destroy it, or break its line of sight',1)}
// a co-op guest is told who marked what; it finds its own copy of it
function pgGot(i,k,x,z,sec){const e=NT.e.get(i),L=k==='p'?allP():k==='d'?CW.L:blds;let b=null,bs=k==='b'?8:4;for(const o of L){const X=k==='b'?o.cx*S:o.x,Z=k==='b'?o.cy*S:o.z,d=Math.hypot(X-x,Z-z)-(k==='b'?(o.fw||1)*S*.5:0);if(d<bs){bs=d;b=o}}if(b)pgMark(e||{dead:false,x:x/S,y:z/S},{o:b,k,x:0,y:0},Math.min(60,+sec||0))}
function pgTick(){const v=esR('ping speed')/S,guest=typeof NT!=='undefined'&&ntG();PG.L=PG.L.filter(q=>{const r=(time-q.t0)*v;if(r<0)return false;while(q.b<PG.n&&time-q.t0>=q.b*PG.gap){const at=[q.x*S,q.h,q.y*S];snd('e_fizz',{at,rate:.62+.1*q.b,vol:.55});dlFlash(at,7,DL_MAG,1.5,.2);q.b++}if(!guest&&!q.e.dead){q.C??=pgCan(q.e,q.R);while(q.C.length&&q.C[0][1]<=r){const T=q.C.shift()[2];if(raOn(T)&&raSees(q.e,raNow(q.e,T),q.R*1.1))pgMark(q.e,raNow(q.e,T),esR('ping mark lasts'))}}return r<q.R+(PG.n-1)*PG.gap*v});
 for(const[o,m]of PG.M)if(!(time<m.til)||m.by.dead||m.til-time>100||m.k!=='p'&&(o.dead||o.hp<=0))PG.M.delete(o)}
// half of what e has just earned goes to the one who marked it. before = what it had
function pgShare(e,sp,before){if(!sp||sp.dead||sp===e)return;const d=((e.did||0)-before)/2;if(d>0){e.did-=d;sp.did=(sp.did||0)+d}}
// the same for one that a mark led to you (k = 'p') or to a drone ('d')
function pgLed(e,k,was){if(Object.hasOwn(e,'_pm')&&e._pm&&e._pm[1]===k)pgShare(e,e._pm[0],was)}
{const _u=updEnemy;updEnemy=function(e,dt){const s=EN[e.t];
  if(s&&s.ping&&!e.dead&&!e.cw&&e.bk!==1&&!e.core){if(e._p0!==undefined&&e._p0!==null&&!e._pf){if(time-e._p0>=esR('ping lead-up'))pgFire(e)}
   else{if(e.pn===undefined)e.pn=time+Math.random()*2;if(time>=e.pn&&raPh(e)===null){if(pgCan(e,pgR(e)).length){e.pn=time+esR('ping pause')*(.9+.2*Math.random());pgLoad(e)}else e.pn=time+.7}}}
  return _u.apply(this,arguments)};
 // led to you by a mark: from then on it shares what it does to you
 const _h=hurtPlayer;hurtPlayer=function(d,e){const was=e?e.did||0:0,r=_h.apply(this,arguments);if(e)pgLed(e,'p',was);return r};
 const _p=huPick;huPick=function(e){const near=_p.apply(this,arguments);if(near)return near;const s=EN[e.t];let b=null,bs=1e9,sp=null;for(const[o,m]of PG.M){if(m.k!=='d'||!(o.hp>0)||o.dead||!s.fly&&(o.l||plCross(e.x,e.y,o.x/S,o.z/S)))continue;const y=pgBy(e,o);if(!y||y===e)continue;const d=Math.hypot(o.x-e.x*S,o.z-e.y*S);if(d<bs){bs=d;b=o;sp=y}}if(b)e._pm=[sp,'d'];return b};
 const _s=step;step=function(dt){_s(dt);if(over||!grid)return;pgTick()};
 const clr=()=>{PG.L=[];PG.M.clear();PG.told=-99},_n=newGame;newGame=function(){clr();return _n.apply(this,arguments)};const _a=svApply;svApply=function(){clr();return _a.apply(this,arguments)}}
// ---- looks: balls of thin light, brightest at their rim, with a faint line where they cut the land; the marks are ribbons lying on it ----
const PGD={ok:false};
function pgInit(){const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec4 c;uniform mat4 vp;out vec4 v;void main(){v=c;gl_Position=vp*vec4(p,1.);}`,FS=`#version 300 es
precision highp float;in vec4 v;out vec4 o;uniform float t;
// v: across (0 behind .. 1 the front, above 1 standing up from it), along, strength, kind
void main(){float a;if(v.w<.5){float f=v.x<1.?pow(v.x,5.)*.85+.16*v.x*(.5+.5*sin(v.x*34.+sin(v.y*5.)*1.5)):pow(2.-v.x,3.)*.75;a=f*(.72+.28*sin(v.y*23.+sin(v.y*7.-t*9.)*2.));}
 else{float d=smoothstep(.10,.16,abs(fract(v.y/2.0944+t*.14)-.5));a=(v.x<1.?pow(v.x,2.5):pow(2.-v.x,2.5))*(.25+.75*d)*(.8+.2*sin(t*7.));}
 a*=v.z;o=vec4((vec3(1.,.27,.92)+vec3(0.,.55,.07)*a*a)*a,1.);}`;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x},p=PGD.p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 PGD.vp=gl.getUniformLocation(p,'vp');PGD.t=gl.getUniformLocation(p,'t');PGD.vao=gl.createVertexArray();gl.bindVertexArray(PGD.vao);PGD.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,PGD.b);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);gl.bindVertexArray(null);
 const V2=`#version 300 es
precision highp float;layout(location=0)in vec3 p;uniform mat4 vp;uniform vec4 c;out vec3 n,w;void main(){n=p;w=c.xyz+p*c.w;gl_Position=vp*vec4(w,1.);}`,F2=`#version 300 es
precision highp float;in vec3 n,w;out vec4 o;uniform vec3 cam;uniform vec2 a;
void main(){vec3 m=normalize(n);float f=1.-abs(dot(m,normalize(cam-w))),b=pow(f,4.)*.27+pow(f,1.5)*.05+.010;b*=.86+.14*sin(m.y*26.+a.y*9.);b*=a.x*smoothstep(.3,2.2,distance(cam,w));o=vec4(mix(vec3(1.,.27,.92),vec3(1.,.72,.98),b)*b,1.);}`,q=PGD.q=gl.createProgram();
 gl.attachShader(q,sh(gl.VERTEX_SHADER,V2));gl.attachShader(q,sh(gl.FRAGMENT_SHADER,F2));gl.linkProgram(q);if(!gl.getProgramParameter(q,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(q));for(const k of['vp','c','cam','a'])PGD['q_'+k]=gl.getUniformLocation(q,k);
 const X=[],I=[],A=28,N=56;for(let i=0;i<=A;i++)for(let j=0;j<=N;j++){const u=i/A*PI,v=j/N*2*PI;X.push(Math.sin(u)*Math.cos(v),Math.cos(u),Math.sin(u)*Math.sin(v))}for(let i=0;i<A;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;I.push(a,b,a+1,a+1,b,b+1)}
 PGD.sv=gl.createVertexArray();gl.bindVertexArray(PGD.sv);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(X),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);PGD.sn=I.length;gl.bindVertexArray(null);PGD.ok=true}
// a ring of light: radius r, w wide inwards, h high
function pgRing(B,x,z,r,w,h,a,k,N,up=0){const row=[];for(let i=0;i<=N;i++){const f=i/N*2*PI,c=Math.cos(f),s=Math.sin(f),r0=Math.max(0,r-w),X=x+c*r,Z=z+s*r,X0=x+c*r0,Z0=z+s*r0,y=gY(X,Z)+.07+up;row.push([[X0,gY(X0,Z0)+.07+up,Z0,0,f,a,k],[X,y,Z,1,f,a,k],[X,y+h,Z,2,f,a,k]])}
 for(let i=0;i<N;i++)for(let j=0;j<2;j++){const p=row[i],q=row[i+1];B.push(...p[j],...p[j+1],...q[j+1],...p[j],...q[j+1],...q[j])}}
// the core of a pulse's spotter where it is drawn now, so the balls stay round it while it walks: world place
function pgCore(q){if(!q.e.dead&&EN[q.e.t]){const o=raPts(q.e.t).pg;if(o){const p=raAt(q.e,o,1);q.c=[p[0],p[1]+gY(p[0],p[2]),p[2]]}}return q.c||(q.c=[q.x*S,gY(q.x*S,q.y*S)+q.h,q.y*S])}
// [gospel, Jan 2]: "it's off center". Seen in perspective, a large ball away from the middle of the screen bulges outwards, so its outline is not round its own middle. This moves it just so far that the outline is
function pgMid(c,r){const o=eye(),f=fwd(),d=c.map((v,i)=>v-o[i]),D=Math.hypot(...d),cs=d.reduce((a,v,i)=>a+v*f[i],0)/D;if(cs<.2||cs>.99999)return c;const th=Math.acos(cs),T=Math.tan(th),al=Math.min(.75,Math.asin(Math.min(.999,r/D))),c2=Math.cos(2*al);let a=0,b=th;for(let i=0;i<18;i++){const m=(a+b)/2;Math.sin(2*m)/(Math.cos(2*m)+c2)<T?a=m:b=m}
 const sd=zhN(d.map((v,i)=>v/D-f[i]*cs));return o.map((v,i)=>v+D*(f[i]*Math.cos(a)+sd[i]*Math.sin(a)))}
function pgDraw(){if(!PG.L.length&&!PG.M.size)return;if(!PGD.ok){if(PGD.bad)return;try{pgInit()}catch(e){PGD.bad=1;console.error('ping off:',e.message);return}}
 const B=[],C=[],v=esR('ping speed')/S,far=(x,z)=>Math.hypot(x-P.x,z-P.z);let n=0;
 for(const q of PG.L)for(let k=0;k<PG.n;k++){const r=(time-q.t0-k*PG.gap)*v*S,f=r/(q.R*S);if(f<=0||f>1||n>15||far(q.x*S,q.y*S)>q.R*S+90)continue;n++;const a=Math.min(1,(1-f)*1.6)*(1-.22*k);const m=pgMid(pgCore(q),r),h=m[1]-gY(m[0],m[2]);C.push([...m,r,a]);if(r>Math.abs(h))pgRing(B,m[0],m[2],Math.sqrt(r*r-h*h),Math.min(r,.8),.12,.24*a,0,64)}
 n=0;for(const[o,m]of PG.M){if(!(time<m.til)||m.by.dead)continue;const b=m.k==='b',x=b?o.cx*S:o.x,z=b?o.cy*S:o.z;if(far(x,z)>70||n++>14)continue;const a=Math.min(1,(time-m.t0)*3,(m.til-time)*1.5),s=b?Math.hypot(o.fw||1,o.fh||1)*S*.5+.25:m.k==='p'?.85:1;pgRing(B,x,z,s*(1+1.6*Math.exp(-(time-m.t0)*5)),.32,.22,a*.5,1,b?36:24,b?0:m.k==='d'?STH*(o.l||0):Math.max(0,o.y||0))}
 if(!B.length&&!C.length)return;gl.useProgram(PGD.p);gl.uniformMatrix4fv(PGD.vp,false,VP);gl.uniform1f(PGD.t,time%628.318);gl.bindVertexArray(PGD.vao);gl.bindBuffer(gl.ARRAY_BUFFER,PGD.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(B),gl.STREAM_DRAW);const cf=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,B.length/7);
 if(C.length){gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);/* never burns out against the sky */gl.useProgram(PGD.q);gl.uniformMatrix4fv(PGD.q_vp,false,VP);gl.uniform3fv(PGD.q_cam,eye());gl.bindVertexArray(PGD.sv);for(const c of C){gl.uniform4f(PGD.q_c,c[0],c[1],c[2],c[3]);gl.uniform2f(PGD.q_a,c[4],time%628.318);gl.drawElements(gl.TRIANGLES,PGD.sn,gl.UNSIGNED_SHORT,0)}}
 if(cf)gl.enable(gl.CULL_FACE);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(null);gl.useProgram(prog)}
{const _fl=flush;flush=function(L,tr,scr=false){_fl(L,tr,scr);if(L===''&&tr&&!scr)try{pgDraw()}catch(e){if(!PGD.err)console.warn('ping:',PGD.err=e.message)}}
 // the body: the cradle closes round the core, which swells, and flies open as the pulse leaves (34-enemies.js, iE.y above 2.5)
 const _e=enemy3;enemy3=function(e,T){const s=EN[e.t],on=s&&s.ping&&!e.dead&&FOE.K[e.t]&&FOE.K[e.t].h.op&&raPh(e)===null;if(!on)return _e.apply(this,arguments);FOE.e[1]=3.0005+(pgPh(e)||0); // at rest the core just glows
  try{return _e.apply(this,arguments)}finally{FOE.e[1]=0}};
 // guests: the pulse leaves by itself when the lead-up is over. The core glows over the land, more as it gathers
 const _z=zhDraw;zhDraw=function(T){_z(T);const guest=typeof NT!=='undefined'&&ntG();if(guest)pgTick();let n=0;for(const e of enemies){const s=EN[e.t];if(e.dead||!s||!s.ping)continue;if(guest&&e._p0!=null&&!e._pf&&time-e._p0>=esR('ping lead-up'))pgFire(e);if(e.vx===undefined||!FOE.K[e.t]||n>6||Math.hypot(e.vx-P.x,e.vz-P.z)>60)continue;const o=raPts(e.t).pg;if(!o)continue;n++;const ph=pgPh(e);dlHold(raAt(e,o,1),2.5+(ph?3*Math.min(1,ph):0),DL_MAG,.45+(ph===null?0:ph<=1?1.6*ph*ph:1.8*Math.exp(-(ph-1)*5)))}}}
