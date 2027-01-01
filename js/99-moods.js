// ---------- what an enemy is doing, seen on its body ----------
// [gospel] (user, Jan 1): "clear visuals to player on special abilities. (Combat visor can show stats) must follow style guide for Tide"; then, on the first pictures: "snapping drips like LM picks" for healing,
// "no visual needed, running away is enough" for retreating, "add thin faint connective static" for packs, rings "for energy armor", "ballistic armor is inert built-in plates" (those: 88-grow.js, and vPl in the shader). Dodging leaves the liquid behind in strands.
// The shader of 34-enemies.js reads FOE.e (iE there): x healing 0..1 or below 0 the rings on energy armour, zw the trail of a dodge. FOE.g: brightness of the nerves.
// Healing is read off its health going up, so a guest in co-op sees it too.
const MO={look:'b',far:60,trail:.9,sec:1.5,link:8,V:{},arcs:0,at:-1};
// ---- healing: threads stretch over, snap into beads and run into the body (99-mend-data.js). s from the ground, l from the healer ----
function moInit(){const u=Uint8Array.from(atob(MO_B64),c=>c.charCodeAt(0));let a=0;for(const k in MO_HEAD){const h=MO_HEAD[k],nv=h.f.reduce((s,f)=>s+f[0],0);let b=a+nv*6,c=a+nv*9;c+=c%2;
 h.f.forEach(([n,m],j)=>{const o=new Uint8Array(n*20+m*2);for(let i=0;i<n;i++){const q=i*20;for(let r=0;r<6;r++)o[q+r]=u[a++];for(let r=0;r<3;r++)o[q+8+r]=u[b++];o[q+16]=255}o.set(u.subarray(c,c+=m*2),n*20);const v=foeVao(o,{v:0,nv:n,i:n*20,ni:m}),K='mend'+k+j;FOE.K[K]={h:{scale:h.scale,F:1},t:FOE.K.fabricator.t,L:[v,v,v,v]};FOE_SET[K]={lod:[1e9,1e9,1e9],r:9}});a=c;MO.V[k]=h.f.length}MO.ok=true}
if(gl&&FOE.ok)txLateJs('js/99-mend-data.js',moInit);
// a, b: metres, height above the ground at a. u = where in its loop
function moThread(k,a,b,u,ro=0){if(!MO.V[k])return;const x=b[0]-a[0],y=b[1]-a[1]+gY(b[0],b[2])-gY(a[0],a[2]),z=b[2]-a[2],h=Math.hypot(x,z),L=Math.hypot(h,y);if(L<.15)return;foeAdd('mend'+k+Math.floor((u%1+1)%1*MO.V[k]),a[0],Math.max(.06,a[1]),a[2],Math.atan2(z,x),1,Math.atan2(y,h),ro,0,0,-L)}
function moHeal(e,T,D){if(!MO.ok||D>40)return;const z_=EN[e.t].z||1,fly=EN[e.t].fly,at=[e.vx,fly?EH.fly:(e.up||0)+.6*z_,e.vz],t=T/MO.sec+e.ph,q=e._mf&&!e._mf.dead?e._mf:null;
 if(q){const a=[q.vx??q.x*S,EN[q.t].fly?EH.fly:(q.up||0)+.65*(EN[q.t].z||1),q.vz??q.y*S];if(MO.look==='b')for(let i=0;i<6;i++)moThread('m',a,at,t*.9+i*.382,(i-2.5)*.55);else if(MO.look==='c')moThread('n',a,at,t*1.6);else for(let i=0;i<2;i++)moThread('l',a,at,t*.8+i*.5);return}
 if(fly)return moThread('s',[e.vx,.06,e.vz],at,t);
 if(MO.look!=='a'){const b=MO.look==='b',N=b?14:7,top=at[1]+.12*z_;for(let i=0;i<N;i++){const v=t*.85+i*.618,q=Math.floor(v),a=i*2.4+q*1.7,r=.42*z_*Math.sqrt((i*.618+q*.37)%1),x=e.vx+Math.cos(a)*r,z=e.vz+Math.sin(a)*r,h=(.75+.45*((i*.382+q*.21)%1))*z_;moThread(b?'t':'u',[x,top,z],[x+Math.cos(a)*.06*z_,top+h,z+Math.sin(a)*.06*z_],v)}return}
 for(let i=0;i<5;i++){const a=i*1.257+e.ph+Math.floor(t+i*.618)*2.4,r=(1.15+.3*Math.sin(i*5.1))*z_;moThread('s',[e.vx+Math.cos(a)*r,.06+(e.up||0),e.vz+Math.sin(a)*r],at,t+i*.618)}}
// who mends it: a strong healer near enough, unless it heals by itself
function moFrom(e){const s=EN[e.t];if(s.heal>0)return null;const R=esR('healing others reach')/S*1.2;let b=null,bd=R;for(const o of enemies){if(o===e||o.dead||!(EN[o.t].heal*100>=esR('healing others from')))continue;const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<bd){bd=d;b=o}}return b}
// ---- a pack: thin, faint static from each to the nearest mate that it isn't linked with already ----
function moPack(e,T,D){if(D>45||!ZH.tex.arc0||T===e._ps)return;if(MO.at!==T){MO.at=T;MO.arcs=0}if(T<(e._pn||0)&&e._pn-T<1)return;e._ps=T;e._pn=T+.05+Math.random()*.09;if(!(T<e._pf&&e._pf-T<2)){e._pf=T+.5+Math.random()*.3;let b=null,bd=MO.link/S;for(const o of enemies){if(o===e||o.dead||!(EN[o.t].pack>0)||o.fam!==e.fam||o._pm===e&&!o.dead||o.vx===undefined)continue;const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<bd){bd=d;b=o}}e._pm=b}
 const o=e._pm;if(!o||o.dead||MO.arcs++>12)return;const p=q=>[q.vx,(EN[q.t].fly?EH.fly:(q.up||0)+.7*(EN[q.t].z||1))+(PL.on?0:0),q.vz],a=p(e),b=p(o),m=a.map((v,i)=>(v+b[i])/2+(i===1?.15:0)+zhV(.35));
 for(const[u,v]of[[a,m],[m,b]]){zhSp('arc'+(zhR()*4|0),'ab',u,[0,0,0],.17*(zhR()<.5?-1:1),[1,.5,.95],.30,.09+zhR()*.05,true);ZH.sp[ZH.sp.length-1].b=v}}
// ---- energy armour: rings where lightning or the Zapper came in ----
{const _h=hurt;hurt=function(t,d,k){if(k==='arc'&&t&&!t.nest&&EN[t.t]&&EN[t.t].arc<.95)t._ma=1;return _h.apply(this,arguments)}}
{const _e=enemy3;enemy3=function(e,T){const s=EN[e.t],E=FOE.e;if(!FOE.ok||!s||e.dead)return _e.apply(this,arguments);const D=Math.hypot(e.x*S-P.x,e.y*S-P.z);if(D>MO.far)return _e.apply(this,arguments);
 const dt=Math.max(0,Math.min(.1,T-(e._mT??T)));e._mT=T;const ease=(a,b,r)=>a+(b-a)*(1-Math.exp(-dt*r));
 if(e.hp>(e._mh??e.hp)+1e-6){if(!(T-e._mt<1))e._mf=moFrom(e);e._mt=T}else if(e.hp<e._mh-1e-6)e._mt=-9;e._mh=e.hp;
 e._mk=ease(e._mk||0,T-e._mt<.8?1:0,5);e._ma=Math.max(0,(e._ma||0)-dt*2.2);
 // the trail grows while it darts and catches up after
 const q=e.dg>0?1:0,l=MO.trail*(s.z||1);e._mx=ease(e._mx||0,q*(e.dgx||0)*l,q?16:9);e._mz=ease(e._mz||0,q*(e.dgy||0)*l,q?16:9);
 E[0]=e._ma>.02?-e._ma*Math.min(1,1.6*(1-s.arc)):e._mk>.02?e._mk:0;E[2]=Math.abs(e._mx)>.01?e._mx:0;E[3]=Math.abs(e._mz)>.01?e._mz:0;FOE.g=1+.6*q;
 try{return _e.apply(this,arguments)}finally{E[0]=E[2]=E[3]=0;FOE.g=1;if(e.vx!==undefined){if(e._mk>.05)moHeal(e,T,D);if(s.pack>0&&e.bk!==1)moPack(e,T,D)}}}}
