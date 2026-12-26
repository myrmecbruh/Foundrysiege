// ---------- the Hammer: the opening, and finding and repairing it [gospel: it sets the Anvil down, is swatted by a huge thing of liquid metal and crashes far away; finding it, guarded by the Tide's pillagers, is part of leaving] ----------
// Claude's own [slop]: distances, how strong the guards are, that the three parts are fitted at the wreck, the smoke that shows the way.
// Model: js/99-hammer-data.js (one side, a fifth of its size, z up; pictures tx/hammer_*), the arm: js/99-tide-data.js; both from models/hq (game.py, tide.py).
// The Hammer is drawn at true heights (32-textured.js knows the key 'hammer'), a pose is {p: [x, height, z] of the ground point of the Anvil it would hold, yaw, pitch, roll, k: lifting rockets 0..1, main: jets 0..1, dm: damage 0..1}.
// It lies HAM.R tiles out, on a block of land kept flat and free like the enemy core's. hamAt() = its middle in tiles. Saved: END.ham {seen, up: repaired, clr: when its guards were last beaten}, terrain.hk.
const HAM={R:400,k:0,key:'',at:null,pose:null,wreck:null,lift:null,see:110,sleep:75,share:.22,least:7,cap:45,back:900,fit:7,reach:9,p:0,g:null,smk:0,said:-9,ok:false,arm:false,err:0};
let HAM_MESH,HAM_ARM;
// lifting rockets and jets: [x, across, height], one side
const HAM_LIFT=[[8.7,8.46,1.5],[-9.6,8.6,3.6]],HAM_JET=[[-15.6,1.2,6.1,1]];
// ---- where it lies ----
function hamSpot(seed,k){const c=coreAt(),a=Math.atan2(c[1]-HH/2,c[0]-HW/2)+PI*(.45+1.1*hash(Math.abs(seed)%99991+911))+k*.7,B=2*CS;return[(Math.floor((HW/2+Math.cos(a)*HAM.R)/B)+.5)*B,(Math.floor((HH/2+Math.sin(a)*HAM.R)/B)+.5)*B]}
function hamAt(){const k=mapSeed+','+CORE.k+','+HAM.k;if(HAM.key!==k){HAM.key=k;HAM.at=hamSpot(mapSeed,HAM.k)}return HAM.at}
const hamBlk=(bx,by)=>{const c=hamAt();return c[0]===(bx*2+1)*CS&&c[1]===(by*2+1)*CS},hamCh=(cx,cy)=>hamBlk(Math.floor(cx/2),Math.floor(cy/2)),hamOff=(x,y)=>{const c=hamAt();return Math.hypot(x-c[0],y-c[1])};
{const _b=rgBlock;rgBlock=function(bx,by){return hamBlk(bx,by)?[]:_b(bx,by)};const _w=wtBlock;wtBlock=function(bx,by){return hamBlk(bx,by)?null:_w(bx,by)};
 const _p=rgPit;rgPit=function(cx,cy){return hamCh(cx,cy)?null:_p(cx,cy)};const _q=wtPond;wtPond=function(cx,cy){return hamCh(cx,cy)?null:_q(cx,cy)};
 const _n=chNodes;chNodes=function(cx,cy){const a=_n(cx,cy);return hamCh(cx,cy)?a.filter(q=>hamOff(q[0],q[1])>20):a};
 const _r=chRock;chRock=function(x,y){return hamOff(x,y)<17?false:_r(x,y)};
 const _m=rgMarksDo;rgMarksDo=function*(cx,cy,key){const l=yield*_m(cx,cy,key);if(!hamCh(cx,cy))return l;const g=l.filter(m=>m.feet.every(f=>hamOff(f[0]/S,f[1]/S)-f[2]/S>(m.wall?18:12))&&!(m.wall&&hamOff(m.feet[0][0]/S,m.feet[0][1]/S)<18+m.s/S&&[...rgTiles(m)].some(q=>hamOff(q[0],q[1])<18)));RG.land.set(key,g);return g};
 const _t=trSpot;trSpot=function(cx,cy){const p=_t(cx,cy);return p&&hamOff(...p)<55?null:p}}
// which way it went down, as seen from the HQ
const hamDir=()=>{const c=hamAt();return Math.atan2(c[1]-hq.cy,c[0]-hq.cx)},HAM_WIND=['east','south-east','south','south-west','west','north-west','north','north-east'],hamWind=()=>HAM_WIND[mod(Math.round(hamDir()/(PI/4)),8)];
const hamWhere=()=>{const c=hamAt();return hamSt().seen?'It lies '+endWay(...c)+' of here, where the Tide\'s arm knocked it down. Bring it the parts it lost.':'The Tide knocked it out of the sky. It went down to the <b>'+hamWind()+'</b>, about '+Math.round(Math.hypot(c[0]-hq.cx,c[1]-hq.cy)*S/100)*100+' m out: follow the smoke.'};
const hamGoal=()=>{const n=shpFit();return hamSt().seen?'The Hammer: '+n+' of 3 parts fitted, '+endWay(...hamAt()):'Find the Hammer: it crashed to the '+hamWind()};
{const _m=endMarks;endMarks=()=>{const L=_m();if(grid&&hamSt().seen&&!shpUpNow())L.push([...hamAt(),'#ffb13c','The Hammer']);return L}}
// ---- drawing it ----
// its three axes in the world: forward, across (the model's +y), up
function hamAxes(q){const cy=Math.cos(q.yaw),sy=Math.sin(q.yaw),cp=Math.cos(q.pitch),sp=Math.sin(q.pitch),cr=Math.cos(q.roll),sr=Math.sin(q.roll),F=[cy*cp,sp,sy*cp],U=[-cy*sp,cp,-sy*sp],R=[-sy,0,cy];return[F,R.map((v,i)=>v*cr+U[i]*sr),U.map((v,i)=>v*cr-R[i]*sr)]}
const hamP=(q,M,a)=>q.p.map((v,i)=>v+M[0][i]*a[0]+M[1][i]*a[1]+M[2][i]*a[2]);
function hamPut(q){if(!HAM.ok||!TXR.tex.hammer)return false;const[F,R,U]=q.M=hamAxes(q);for(const s of[1,-1])txPut('hammera',[...F.map(v=>v*5),...R.map(v=>v*5*s),...U.map(v=>v*5),...q.p],1,q.dm?q.heat||0:Math.max(.35,q.main||0),0,q.dm?12+q.dm:0);return true}
// flames of its rockets and jets, dust below while it is low
function hamJets(q,dt){const M=q.M||hamAxes(q),C=[1,.6,.26],E=[1,.92,.72],k=q.k||0,m=q.main||0,g=gY(q.p[0],q.p[2]),low=Math.max(0,1-(q.p[1]-g)/22);SPT=1;
 try{if(zhReady())for(const s of[1,-1]){if(k>.03)for(const[x,y,z]of HAM_LIFT)for(const[w,c]of[[.75,C],[.4,E]])mfJet('mz_jet',hamP(q,M,[x,y*s,z]),M[2].map(v=>-v),4.6*k*(.85+zhR()*.3),w*(.5+.5*k),c,.95,.05);
   if(m>.03)for(const[x,y,z,r]of HAM_JET)for(const[w,c]of[[1.05,C],[.55,E]])mfJet('mz_jet',hamP(q,M,[x,y*s,z]),M[0].map(v=>-v),7*r*m*(.85+zhR()*.3),w*r*(.5+.5*m),c,.95,.05)}
  if(k>.03)dlHold(hamP(q,M,[0,0,-1]),30,C,3.2*k*(.9+zhR()*.2));if(m>.1)dlHold(hamP(q,M,[-17,0,6]),24,C,4*m)}finally{SPT=0}
 q.n=(q.n||0)+dt*38*k*low;const b=Math.max(.2,Math.min(1,.18+.82*(EF.day??1)));while(q.n>1){q.n--;const a=Math.random()*6.283,v=wrR(4,12)*k*low,c=wrR(.26,.36)*b;wfxAdd(0,q.p[0]+wrR(-8,9)+Math.cos(a)*2,wrR(.3,.9),q.p[2]+wrR(-2.5,2.5)+Math.sin(a)*2,Math.cos(a)*v,wrR(.3,1.4),Math.sin(a)*v,wrR(1.6,2.8),wrR(.8,1.4),wrR(2.4,4.2),[c,c*.8,c*.64])}}
// puffs at a true height
const hamPuff=(k,p,v,t,a,b,c)=>wfxAdd(k,p[0],p[1]-gY(p[0],p[2]),p[2],...v,t,a,b,c);
// ---- the wreck: on its belly, nose dug in, one side low ----
const hamYaw=()=>hash(Math.abs(mapSeed)%9973+77)*2*PI;
function hamRest(){const c=hamAt(),x=c[0]*S,z=c[1]*S;return{p:[x,gY(x,z)-1.5,z],yaw:hamYaw(),pitch:-.075,roll:.16,dm:.42-.08*shpFit(),heat:0,k:0,main:0}}
// solid balls along it: [forward, across, radius] in metres
const HAM_SOLID=[[-12.4,0,3],[-9,0,5.2],[-5.5,0,6.2],[-2,0,6.6],[1.5,0,6.6],[5,0,6.4],[8.5,0,5.8],[11.6,0,4.6],[13.6,0,3.2],[8.7,8.6,1.9],[8.7,-8.6,1.9],[-9.6,8.7,1.9],[-9.6,-8.7,1.9]];
const hamThere=()=>!!grid&&RG.on&&!shpUpNow()&&!HAM.lift;
function hamPush(x,z,r){const c=hamAt(),u=Math.cos(hamYaw()),v=Math.sin(hamYaw());for(const[a,b,R]of HAM_SOLID){const X=c[0]*S+u*a-v*b,Z=c[1]*S+v*a+u*b,dx=x-X,dz=z-Z,l=Math.hypot(dx,dz),q=R+r;if(l<q){x=X+(l>.01?dx/l:1)*q;z=Z+(l>.01?dz/l:0)*q}}return[x,z]}
{const _m=movePlayer;movePlayer=function(dt){_m(dt);if(P.dead<=0&&hamThere()&&hamOff(P.x/S,P.z/S)<14)[P.x,P.z]=hamPush(P.x,P.z,.45)};
 const _p=canPlace;canPlace=function(t,x,y,d){if(!shpUpNow()&&RG.on&&hamOff(x+1,y+1)<11)return'Too close to the Hammer';return _p.apply(this,arguments)};
 const _d=drawFoes;drawFoes=function(){if(HAM.foe&&FOE.K.tide)foeAdd('tide',...HAM.foe);return _d.apply(this,arguments)};
 const _h=hqDraw;hqDraw=function(){_h.apply(this,arguments);if(HAM.pose)hamPut(HAM.pose);if(HAM.wreck)hamPut(HAM.wreck)}}
// ---- every frame outside a scene: the Hammer overhead, the wreck, its smoke ----
function hamTick(dt){HAM.foe=null;const H=HAM,c=hamAt(),x=c[0]*S,z=c[1]*S,d=Math.hypot(x-P.x,z-P.z);
 // overhead: called and close, or going away again
 const c0=[hq.cx*S,hq.cy*S],g=gY(...c0);let h=null;if(shpOn()&&END.eng<24){const u=END.eng/24;h=SHP.hover+230*u*u;H.gone=0}else if(!shpOn()&&H.pose&&H.pose.over){H.gone=(H.gone||0)+dt*(6+H.gone*.8);h=H.pose.p[1]-g+dt*(6+H.gone);if(h>240)h=null}
 if(h!==null){const b=.12*Math.sin(time*1.3),o=H.pose;H.pose={over:1,p:[c0[0],g+h+(shpOn()?b:0),c0[1]],yaw:0,pitch:.012*Math.sin(time*.9),roll:.014*Math.sin(time*1.1),k:.55,main:0,n:o&&o.n||0};if(d2(P,c0)<230)hamJets(H.pose,dt)}else if(!H.lift)H.pose=null;
 // repaired: off it goes
 if(H.lift){const L=H.lift,t=L.t+=dt,q=plS(.5,4,t),R=L.from,u=Math.max(0,t-2.5),a=u*u*(1.1+.12*u);H.pose={p:[R.p[0]+Math.cos(R.yaw)*.5*Math.max(0,t-7)**2.4,R.p[1]+3.4*q+a,R.p[2]+Math.sin(R.yaw)*.5*Math.max(0,t-7)**2.4],yaw:R.yaw,pitch:R.pitch*(1-q)+.25*plS(6.5,9,t),roll:R.roll*(1-q)+.03*Math.sin(t*2.6)*(1-q),k:Math.min(1,t/2),main:plS(6.5,8,t),n:H.pose&&H.pose.n||0};hamJets(H.pose,dt);if(t>15){H.lift=null;H.pose=null}}
 H.wreck=null;if(!hamThere())return;
 if(d<260){H.wreck=hamRest();H.wreck.heat=.25+.2*Math.sin(time*3)*Math.sin(time*7.1)}
 const day=.3+.7*(EF.day??1);
 if(d<240){// close by: smoke from the back and the jets it lost, fire at the root of a pod, sparks
  H.e=H.e||[[-9.5,4.6,7.4],[1,-1,10.6],[9,3,8]];const M=hamAxes(H.wreck),n=3-shpFit();H.smk+=dt*(1+n);while(H.smk>1){H.smk--;const p=hamP(H.wreck,M,H.e[Math.random()*3|0]),s=wrR(.09,.15);hamPuff(0,p,[wrR(-.2,.2)+.4,wrR(1.6,2.8),wrR(-.2,.2)+.2],wrR(6,10),wrR(.8,1.3),wrR(4,7.5),[s,s,s])}
  if(n>0&&d<150){H.f=(H.f||0)+dt*9;while(H.f>1){H.f--;const p=hamP(H.wreck,M,[-9.6,6.2,5.4]);wfxFire(p[0],p[1]-gY(p[0],p[2]),p[2],.8,.5)}}
  if(Math.random()<dt*.5*n){const p=hamP(H.wreck,M,[4,5.6,7.6]);wfxSparks(p[0],p[1]-gY(p[0],p[2]),p[2],8,4)}}
 else{// far off: a column low over the land, always drawn at the same distance
  H.far=(H.far||0)+dt*1.1;while(H.far>1){H.far--;const u=(x-P.x)/d,v=(z-P.z)/d,q=.2*day*wrR(.8,1.15),X=P.x+u*165+wrR(-2,2),Z=P.z+v*165+wrR(-2,2);wfxAdd(0,X,-gY(X,Z)+gY(P.x,P.z)+2,Z,1.1,wrR(3.6,4.6),.5,20,3,15,[q,q*.98,q*.96])}}}
const d2=(p,c)=>Math.hypot(p.x-c[0],p.z-c[1]);
// ---- its guards: pillagers of the Tide, there when you come near; beaten, they stay away for HAM.back seconds ----
const hamGd=()=>enemies.filter(e=>e.tr==='ham'&&!e.dead);
function hamGuards(){const c=hamAt(),B=Math.max(HAM.least,Math.min(HAM.cap,threat()*HAM.share)),g={nest:1,x:Math.floor(c[0]),y:Math.floor(c[1]),cx:c[0],cy:c[1],hp:1,mhp:1},was=nests;nests=was.concat(g);let n=0;
 try{const L=evBuy([g],B),v=evFam(g);for(const[t]of L.slice(0,TR.most+4)){spawn(t,g);const e=enemies[enemies.length-1],a=Math.random()*2*PI,r=8+Math.random()*4;e.x=c[0]+Math.cos(a)*r;e.y=c[1]+Math.sin(a)*r;Object.assign(e,{gd:2,tr:'ham',fam:v.id,hx:c[0],hy:c[1],hr:34});n++}}catch(e){console.warn('pillagers:',e.message)}finally{nests=was}evGrow();return n}
{const _e=updEnemy;updEnemy=function(e,dt){if(e.tr!=='ham')return _e(e,dt);e.aw=0;_e(e,dt);const q=hamPush(e.x*S,e.y*S,EN[e.t].r*S*.5);if(!EN[e.t].fly&&hamThere()){e.x=q[0]/S;e.y=q[1]/S}}} // they never give up and go: it is theirs
{const _s=step;step=function(dt){_s(dt);if(over||!grid||!RG.on||shpUpNow()||SHP.fly)return;if((HAM.nt=(HAM.nt||0)-dt)>0)return;HAM.nt=.5;const h=hamSt(),d=hamOff(P.x/S,P.z/S);
  if(!h.seen&&d<HAM.see){h.seen=1;toast('There is the Hammer! It is on your map now. The Tide\'s pillagers are picking it over'+(shpFit()<3?': drive them off, then fit the parts it lost':''),1);snd('w_new')}
  const L=hamGd();if(d<HAM.sleep&&P.dead<=0){if(HAM.g===null&&!(time-h.clr<HAM.back))HAM.g=hamGuards()?1:null;else if(HAM.g&&!L.length){HAM.g=null;h.clr=time;toast('The pillagers are gone, for now. '+(hamNeed()||'Hold the Zapper on the Hammer to fit the parts'));snd('w_clear')}}
  else if(d>HAM.sleep+30&&HAM.g){for(const e of L)e.dead=true;HAM.g=null}}}
// ---- repairing: hold the Zapper on it with a part in your backpack ----
const hamNext=()=>SHP.parts.find(([k])=>!(END.fit&&END.fit[k])&&pack[k]>0),hamMiss=()=>SHP.parts.filter(([k])=>!(END.fit&&END.fit[k]));
function hamNeed(){if(hamNext())return'';const L=hamMiss();return'It still lacks: '+L.map(([k,t])=>ic(k)+' '+t.toLowerCase()+(inv[k]>0?' (at the HQ)':'')).join(', ')+'. Crashed ships, 800 m and further out, have them'}
function hamAim(){if(!hamThere()||hamOff(P.x/S,P.z/S)>18)return 0;const o=eye(),f=fwd(),c=hamAt(),u=Math.cos(hamYaw()),v=Math.sin(hamYaw());let b=0;for(const[a,s,R]of HAM_SOLID){const x=c[0]*S+u*a-v*s,z=c[1]*S+v*a+u*s,w=[x-o[0],gY(x,z)+3.6-o[1],z-o[2]],q=w[0]*f[0]+w[1]*f[1]+w[2]*f[2],m=w[0]**2+w[1]**2+w[2]**2-q*q,r=R+.6;if(m>r*r||q<=0)continue;const t=Math.max(.6,q-Math.sqrt(r*r-m));if(t<HAM.reach&&(!b||t<b))b=t}return b}
const hamSay=(t,bad)=>{if(time<HAM.said+4&&time>=HAM.said)return;HAM.said=time;toast(t,bad)};
{const _f=fire;fire=function(){const t=started&&!over&&!SHP.fly&&!(P.dead>0)&&tool==='gun'?hamAim():0;if(!t||enemies.some(e=>{const q=raySph(eye(),fwd(),[e.x*S,EH[e.t],e.y*S],EN[e.t].hr);return q>0&&q<t}))return _f.apply(this,arguments);
  const L=hamGd().length;if(L){hamSay('The Tide still holds it: '+L+' pillager'+(L>1?'s':'')+' left',1);return _f.apply(this,arguments)}const N=hamNext();if(!N){hamSay(hamNeed(),1);return}
  zapFire('weld',t);P.kick=1;const e=eye(),d=fwd(),p=e.map((v,i)=>v+d[i]*t);HAM.p+=.17/HAM.fit;if(Math.random()<.5)burst(p[0]/S,p[2]/S,p[1]-gY(p[0],p[2]),2,'spark',3);if(HAM.p<1)return;HAM.p=0;const[k]=N;if(!--pack[k])delete pack[k];(END.fit=END.fit||{})[k]=1;snd('c_fit',{at:p});const n=shpFit();burst(p[0]/S,p[2]/S,2.5,16,'built',4);
  if(n<3)toast(IT[k].n+' fitted. '+(3-n)+' to go'+(hamNext()?'':'. '+hamNeed()));else hamRise()}}
function hamRise(){const R=hamRest();hamSt().up=1;R.dm=0;HAM.lift={t:0,from:R};HAM.wreck=null;snd('w_tier');const c=hamAt();snd('d_boom_s',{at:[c[0]*S,2,c[1]*S]});toast('The Hammer flies again! It goes up into orbit and waits there. Call it at the HQ when you are ready to leave',1)}
// ---- the opening ----
// 0 to 5.5 s it brings the Anvil down, lets go at 6.4, climbs and turns away; at HAM_HIT the arm strikes; it falls out of sight and burns on the horizon
// with a saved game its models come while you play: until they are here the opening waits (a minute at most, then there is none), it never plays without them
const HAM_LATE=['js/99-hammer-data.js','js/99-tide-data.js','hammer'],hamHere=()=>HAM.ok&&!!TXR.tex.hammer&&!!FOE.K.tide;
const HAM_HIT=11.8,HAM_LEN=18.5;
function hamIntro(say){const c=[hq.cx*S,hq.cy*S],g=gY(...c),D=hamDir(),dx=Math.cos(D),dz=Math.sin(D),cam=flyCam(27,a=>{const q=Math.cos(a-D);return Math.abs(q+.86)*22}),yaw0=cam[0]<c[0]?PI:0,nx=yaw0?-1:1;let turn=((D-yaw0)%(2*PI)+3*PI)%(2*PI)-PI; // it comes in with its face to us
 const side=turn>=0?1:-1,sx=-dz*side,sz=dx*side; // the arm sweeps across the view, away from us
 const at=t=>{const u=Math.max(0,t-7.8);return[1.55*Math.max(0,t-6.4)**2,5.6*u*u]},[hh,hd]=at(HAM_HIT),H=[c[0]+dx*hd,g+hh,c[1]+dz*hd];
 const n=Math.hypot(dx*.75+sx,dz*.75+sz),wx=(dx*.75+sx)/n,wz=(dz*.75+sz)/n,A=[H[0]-wx*14,H[2]-wz*14];
 let ended=false;
 const end=()=>{if(ended)return;ended=true;removeEventListener('keydown',skip,true);removeEventListener('pointerdown',skip,true);HAM.pose=null;HAM.foe=null;flyStop();HQD.open=[1,1];if(say)say();toast('The Tide has knocked the <b>Hammer</b> out of the sky. It went down to the <b>'+hamWind()+'</b>. The <b>Anvil</b> is all you have now',1)};
 const skip=e=>{const F=SHP.fly;if(!F||e.repeat)return;e.stopPropagation();e.preventDefault();if(F.wait()){F.off=1;F.t=F.len}else if(F.t<F.len-.65)F.t=F.len-.65};addEventListener('keydown',skip,true);addEventListener('pointerdown',skip,true);
 const t0=performance.now();HQD.open=[0,0];
 flyStart({len:HAM_LEN,cam,dark:1,intro:1,note:(isTouch()?'Tap':'Any key')+' to skip',done:end,wait(){const F=SHP.fly;if(F.off||hamHere())return false;for(const k of HAM_LATE)txWant(k);if(performance.now()-t0<60000)return true;F.off=1;F.t=F.len;return false},doors:t=>plS(7,8.4,t),run(F,dt){const w=F.wait(),s=(w?'Loading the opening. ':'')+F.note;if($('flyn').textContent!==s)$('flyn').textContent=s;const t=F.t,ev=(k,f)=>{if(!F[k]&&t<HAM_LEN-.7){F[k]=1;f()}};let look;F.shake=Math.max(0,F.shake-dt*1.6);HAM.foe=null;
  // the arm: its baked movement runs from .5 (at rest under the ground) so that .575 of it is the blow
  const T=9.5,f=(t-HAM_HIT)/T+.575;if(f>0&&f<1){HAM.foe=[A[0],Math.min(0,g-gY(...A))-1,A[1],Math.atan2(wz,wx),f,0,0,0,1.1];SPT=1;dlHold([A[0]+wx*6,g+22,A[1]+wz*6],70,DL_MAG,3.2*plS(0,.2,f)*(1-plS(.85,1,f)));SPT=0;if(f<.3||f>.8){F.d=(F.d||0)+dt*11;while(F.d>1){F.d--;const a=Math.random()*6.283,q=wrR(.2,.3);wfxAdd(0,A[0]+Math.cos(a)*11,1,A[1]+Math.sin(a)*11,Math.cos(a)*4,wrR(2,5),Math.sin(a)*4,wrR(2,3.4),2,wrR(5,8),[q,q*.8,q*.66])}F.shake=Math.max(F.shake,.35)}}
  if(f>0)ev('rise',()=>snd('e_fabdie',{at:[A[0],10,A[1]],rate:.5,vol:1.6}));
  if(t<HAM_HIT){const s=1-Math.min(1,t/5.5),q=plS(6.6,10.4,t),[u,v]=at(t),drop=62*s**2.3,back=-46*s*s*nx,P0=[c[0]+back+dx*v,g+drop+u,c[1]+dz*v];HAM.pose={p:P0,yaw:yaw0+turn*q,pitch:.13*Math.min(1,s*2)-.05*plS(8,9.5,t)+.16*plS(9.3,11,t),roll:.16*Math.sin(q*PI)*side,k:t<5.5?.55+.45*Math.sin(Math.min(1,t/5.5)*PI):t<6.3?.3:Math.max(.35,1-.5*plS(8,11,t)),main:plS(7.4,8.8,t),n:HAM.pose&&HAM.pose.n||0};SHP.off=t<5.5?[back,drop,0]:[0,0,0];
   if(t>=5.5)ev('down',()=>{snd('p_land',{at:[c[0],1,c[1]],vol:2});snd('d_plate',{at:[c[0],1,c[1]],vol:1.3});F.shake=1;for(let i=0;i<16;i++){const a=i/16*6.283,q=wrR(.28,.4);wfxAdd(0,c[0]+Math.cos(a)*5.5,.4,c[1]+Math.sin(a)*4.5,Math.cos(a)*5,.6,Math.sin(a)*5,wrR(2,3.4),1,wrR(3,4.5),[q,q*.8,q*.64])}});if(t>=6.3)ev('free',()=>snd('c_apart',{at:[c[0],6,c[1]]}));
   F.last=HAM.pose;look=[HAM.pose.p[0],HAM.pose.p[1]+4.5-2.5*plS(4,5.5,t)*(1-plS(6.4,7.6,t)),HAM.pose.p[2]]}
  else{const w=t-HAM_HIT,b=F.last,cx=b.p[0]+(wx*30*Math.min(1,w)+dx*62*w),cy=b.p[1]+6+15*w-8.5*w*w,cz=b.p[2]+(wz*30*Math.min(1,w)+dz*62*w),q={p:[0,0,0],yaw:b.yaw+2.6*w*side,pitch:b.pitch+1.1*w,roll:b.roll+3.4*w*side,k:Math.random()<.5?.7:.1,main:Math.random()<.4?.8:0,dm:.5,heat:1},M=hamAxes(q);q.p=[cx-M[2][0]*6,cy-M[2][1]*6,cz-M[2][2]*6];HAM.pose=w<3.4?q:null;
   ev('hit',()=>{F.shake=1.6;const p=[H[0],H[1]+6,H[2]];snd('d_boom_l',{at:p,vol:1.8});snd('d_boom_s',{at:p,vol:1.6,rate:.7});SPT=1;dlFlash(p,120,[1,.7,.4],9,.7);if(zhReady()){zhSp('flash','b',p,[0,0,0],9,[1,.86,.6],1,.35,true,1.6);for(let i=0;i<46;i++)zhSp('spark','st',p.slice(),[wx*22+zhV(26),zhV(20)+6,wz*22+zhV(26)],.5+zhR()*.5,[1,.8,.45],1,.7+zhR()*1.1,true,0,.4)}SPT=0;for(let i=0;i<22;i++)hamPuff(1,p.map(v=>v+wrR(-3,3)),[wx*9+wrR(-7,7),wrR(-3,8),wz*9+wrR(-7,7)],wrR(.6,1.2),2.4,5,null)});
   if(w<3.4){F.s=(F.s||0)+dt*20;while(F.s>1){F.s--;const s=wrR(.1,.17);hamPuff(0,[cx+wrR(-2,2),cy+wrR(-2,2),cz+wrR(-2,2)],[wrR(-1,1),wrR(0,1.5),wrR(-1,1)],wrR(2.6,4),wrR(1.4,2.2),wrR(3.4,5),[s,s,s]);if(Math.random()<.5)hamPuff(1,[cx,cy,cz].map(v=>v+wrR(-1.5,1.5)),[dx*20,wrR(-1,3),dz*20],wrR(.4,.8),1.6,2.6,null)}}
   const far=[c[0]+dx*225,0,c[1]+dz*225];if(w>3.5)ev('crash',()=>{F.shake=1.1;snd('d_boom_l',{rate:.62,vol:.9});for(let i=0;i<14;i++)wfxAdd(1,far[0]+wrR(-9,9),g-gY(far[0],far[2])+wrR(0,4),far[2]+wrR(-9,9),wrR(-3,3),wrR(4,12),wrR(-3,3),wrR(1,2),5,11,null);SPT=1;dlFlash([c[0]+dx*110,g+12,c[1]+dz*110],120,[1,.62,.3],5,1.2);SPT=0});if(w>3.5){F.c=(F.c||0)+dt*9;while(F.c>1){F.c--;const q=.16*(.4+.6*(EF.day??1));wfxAdd(0,far[0]+wrR(-3,3),g-gY(far[0],far[2])+3,far[2]+wrR(-3,3),1,wrR(8,13),.5,14,4,16,[q,q,q])}}
   const e=plS(3.2,4.2,w),y=Math.max(g+6,cy);look=[cx*(1-e)+far[0]*e,y*(1-e)+(g+16)*e,cz*(1-e)+far[2]*e]}
  if(!F.look)F.look=look;const m=1-Math.exp(-dt*7);F.look=F.look.map((v,i)=>v+(look[i]-v)*m);if(f>.1&&f<.9&&t<HAM_HIT+1.2)F.look[1]=Math.max(F.look[1]-dt*3,g+8);return F.look}})}
const hamFx=dt=>{HAM.wreck=null;if(HAM.pose)hamJets(HAM.pose,dt)};
// a new game opens with it (not the tests, /?all, unless /?intro)
const hamOpens=()=>!!gl&&!!TXR.P&&FOE.ok&&RG.on&&(/[?&]intro\b/.test(location.search)||!TXL.all);
// ---- loading: before the start when there is no saved game, else in the background ----
function hamInit(){const K={};setInit('hammer',{hull:HAM_MESH[0][0]},HAM_MESH[1],K,'Hammer');HAM_MESH=null;HAM.ok=true;txWant('hammer')}
function hamArmInit(){const[h,B]=HAM_ARM,bin=Uint8Array.from(atob(B),c=>c.charCodeAt(0)),w=h.nb*12*(h.F+h.D);foeGrown('tide',{h,bin,bones:new Uint16Array(bin.buffer,h.b,w),nerve:.012,walk:0,loop:1,z:1});Object.assign(FOE_SET.tide,{lod:[90,170,260],mid:45});HAM_ARM=null}
if(gl&&TXR.P){const now=!TXL.sv&&!TXL.all;if(now)TXL.first.add('hammer');const go=(src,f)=>{if(!now)return txLateJs(src,f);txWait(txRetry(()=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>{e.remove();no(new Error('missing '+src))};document.head.appendChild(e)}).then(f),src))};go('js/99-hammer-data.js',hamInit);if(FOE.ok)go('js/99-tide-data.js',hamArmInit)}
// ---- saving ----
{const _n=newGame;newGame=function(){HAM.k=0;HAM.g=null;HAM.p=0;HAM.lift=HAM.pose=HAM.wreck=null;return _n.apply(this,arguments)};
 const _t=svTerrain;svTerrain=function(){return{..._t(),hk:HAM.k}};const _s=svSetTerrain;svSetTerrain=function(t){HAM.k=t.hk||0;return _s(t)};
 // saves from before: it lies where nothing has been built. Whoever had fitted all three parts at the HQ has it in orbit already
 const _a=svApply;svApply=function(s){const w=s.world;HAM.g=null;HAM.p=0;HAM.lift=HAM.pose=HAM.wreck=null;if(w.terrain.hk===undefined){const B=[...w.blds,...w.wrecks.map(q=>q[0])].filter(Boolean),ck=CORE.k;CORE.k=w.terrain.ck||0;const ms=mapSeed;mapSeed=w.mapSeed;CORE.key='';let k=0;while(k<9){const c=hamSpot(w.mapSeed,k);if(!B.some(b=>Math.hypot(b.x-c[0],b.y-c[1])<70))break;k++}w.terrain.hk=k;CORE.k=ck;mapSeed=ms;CORE.key=''}
  const r=_a.apply(this,arguments);if(shpFit()===3)hamSt().up=1;return r}}
