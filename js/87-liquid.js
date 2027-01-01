// ---------- liquid metal (v1.96) [gospel, Dec 23: destroyed drones drop a new material that only they give] ----------
// The body melts into its puddle as before, then what is left gathers into a heap that stays until somebody takes it. Walk near and it flows to you, into the backpack.
// How much: what the drone cost in Threat (a fraction becomes the chance of one more) and LQ.nest for a fabricator: Claude's proposal. What uses it: 96-gases.js.
// A heap: x, y in tiles, n = amount, at = game time it rises, h = heading, f = 0..1 on its way to the player. The list is saved with the world.
const LQ={nest:15,near:3.2,merge:1.6,fly:.4,max:300,L:[],told:0,said:-9};
IT.lm={n:'Liquid metal',c:'#8d86a0'};COL.lm=hx(IT.lm.c);ICON.lm='tx/lm.webp';
{const cv=ICV.lm=document.createElement('canvas');cv.width=cv.height=48;const i=new Image();i.onload=()=>cv.getContext('2d').drawImage(i,0,0,48,48);i.src=ICON.lm}
// the nearest tile to a place where a heap can lie and be reached
function lqSpot(x,y){const ok=(i,j)=>!grid.get(j*W+i)&&!rock.get(j*W+i)&&plK(i,j)!==1,X=Math.floor(x),Y=Math.floor(y);if(ok(X,Y))return[x,y];let b=null,bd=1e9;
 for(let r=1;r<=14&&!b;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))===r&&ok(X+i,Y+j)){const d=Math.hypot(X+i+.5-x,Y+j+.5-y);if(d<bd){bd=d;b=[X+i+.5,Y+j+.5]}}return b||[x,y]}
function lqDrop(x,y,n,at,h){[x,y]=lqSpot(x,y);let q=null,bd=LQ.L.length>=LQ.max?1e9:LQ.merge;for(const o of LQ.L){const d=Math.hypot(o.x-x,o.y-y);if(!o.f&&d<bd){bd=d;q=o}}if(q){q.n+=n;return}LQ.L.push({x,y,n,at,h:h||0,f:0})}
function lqDie(t){const n=t.nest?LQ.nest:Math.floor(EN[t.t].cost+Math.random());if(!n)return;const k=t.nest?'fabricator':FOE_KIND[t.t],h=t.nest?-t.x*.7:t.vh??t.hd??0,s=EF_STAIN[k]||[0,0],[x,z]=efAt((t.nest?t.cx:t.x)*S,(t.nest?t.cy:t.y)*S,h,s[0],s[1]);lqDrop(x/S,z/S,n,time+(FXD_HEAD.anim[k]?FXD_HEAD.anim[k].melt[1]:.8)-.4,h)}
{const _h=hurt;hurt=function(t){const was=t.dead||(t.nest&&!nests.includes(t));_h.apply(this,arguments);if(!was&&(t.nest?!nests.includes(t):t.dead&&t.t in EN))lqDie(t)}}
function lqStep(dt){if(P.dead>0)return;for(const q of LQ.L){if(q.at>time)continue;if(!q.f){if(Math.hypot(q.x*S-P.x,q.y*S-P.z)>LQ.near||P.y>3)continue;if(packRoom('lm')<1){if(time-LQ.said>8){LQ.said=time;toast('Backpack full: the liquid metal stays where it is',1)}continue}q.f=1e-3}
  q.f+=dt/LQ.fly;if(q.f<1)continue;const m=packAdd('lm',q.n);q.n-=m;q.f=0;if(m){snd('p_item',{rate:.8});if(!LQ.told){LQ.told=1;toast(ic('lm')+' Liquid metal. Only enemies leave it behind. Store it in the HQ (a Drone bay\'s drone, from the Lab\'s package Bigger crew, fetches it for you): a pipe that ends at its hull draws it out, for piercing rounds')}}}
 LQ.L=LQ.L.filter(q=>q.n>0)}
{const _s=step;step=function(dt){_s(dt);if(!over)lqStep(dt)};const _n=newGame;newGame=function(){LQ.L=[];LQ.told=0;return _n.apply(this,arguments)}}
SV_W.liquid=[()=>LQ.L.map(({x,y,n,at,h})=>({x,y,n,at,h})),v=>LQ.L=(v||[]).map(q=>({...q,f:0}))];
// ---- looks: the enemies' own mirror shader ----
// Threads draw themselves up out of the heap, snap into beads and rise (user, Jan 1: picked "Threads that snap"). A loop of whole Blender meshes, one a frame, so drops really pinch off; it loads late, and until then, and far away, the still heap lies there.
// LQD.v = the frames, D = metres from you within which heaps drip, W = how many different moments the heaps share (each moment in view is one draw call).
const LQD={ok:false,v:[],sec:4,D:45,W:8};
function lqdInit(){const h=LQD_HEAD,u=Uint8Array.from(atob(LQD_B64),c=>c.charCodeAt(0)),nv=h.f.reduce((a,f)=>a+f[0],0);let a=0,b=nv*6,c=nv*9;
 LQD.v=h.f.map(([n,m])=>{const o=new Uint8Array(n*20+m*2);for(let i=0;i<n;i++){const q=i*20;for(let k=0;k<6;k++)o[q+k]=u[a++];for(let k=0;k<3;k++)o[q+8+k]=u[b++];o[q+16]=255}o.set(u.subarray(c,c+=m*2),n*20);return foeVao(o,{v:0,nv:n,i:n*20,ni:m})});LQD.sec=h.sec;LQD.scale=h.scale;LQD.ok=true}
if(gl&&FOE.ok)txLateJs('js/87-drip-data.js',lqdInit);
function lqFrame(q,T){const n=LQD.v.length,o=Math.abs(Math.floor(q.x*7.3+q.y*3.1))%LQD.W/LQD.W,i=Math.floor(((T/LQD.sec+o)%1+1)%1*n),k='lqd'+i;if(!FOE.K[k]){const v=LQD.v[i];FOE.K[k]={h:{scale:LQD.scale,F:1},t:FOE.K.fabricator.t,L:[v,v,v,v]};FOE_SET[k]={lod:[1e9,1e9,1e9],r:LQD.scale*1.25}}return k}
const lqSize=n=>Math.min(1.2,.37*Math.cbrt(n));
function lqDraw(T){if(!FOE.ok)return;if(!FOE.K.lm){const u=Uint8Array.from(atob(LQ_B64),c=>c.charCodeAt(0)),v=foeVao(u,LQ_HEAD);FOE.K.lm={h:{scale:LQ_HEAD.scale,F:1},t:FOE.K.fabricator.t,L:[v,v,v,v]};FOE_SET.lm={lod:[1e9,1e9,1e9],r:1.4}}
 for(const q of LQ.L){if(q.at>T)continue;let x=q.x*S,z=q.y*S,y=.012;if(Math.hypot(x-P.x,z-P.z)>130)continue;const up=Math.min(1,(T-q.at)/1.4),e=up*up*(3-2*up),s=lqSize(q.n)*(.6+.4*e),dr=LQD.ok&&Math.hypot(x-P.x,z-P.z)<LQD.D*LODK,w=dr?0:Math.sin(T*1.7+q.x*3)*.05;let f=Math.max(.03,e*(1+w)),k=s*(1-w*.4);
  if(q.f>0){const a=q.f*q.f;x+=(P.x-x)*a;z+=(P.z-z)*a;y+=Math.sin(q.f*PI*.6)*.9;k*=1-.75*a;f=1+q.f}
  if(Math.hypot(x-P.x,z-P.z)<45)dlHold([x,y+.35+k*.5,z],2.2+2.2*s,DL_MAG,(1.3+.25*Math.sin(T*2.3+q.y))*e*(q._by&&q._by.dr&&q._by.dr.s==='load'?.4:1)); // a faint light (fainter under a drone, which it would flood), so it can be found at night
  foeAdd(dr?lqFrame(q,T):'lm',x,y,z,q.h+(q.f||0)*4,f,0,0,0,0,-k)}}
{const _z=zhDraw;zhDraw=function(T){_z(T);lqDraw(T)}}
