// ---------- saving up for giants (v3.47) [gospel, Dec 31: a fabricator skips several raids and spends what it saved on one giant; no limit to size; the warning is "It's quiet. Too quiet." and a Threat bar overloading with pent-up Threat; everything is paid with real Threat, no scripted cheating] ----------
// How it goes is Claude's [slop]. After a raid it took part in, a fabricator may set itself a goal: a design worth SU.n[0] to SU.n[1] of its shares. From then on its share of each raid goes into the pot and it sends nothing.
//   When the pot covers the price, the giant comes, and what is left over buys ordinary ones. It is bred from the family's own designs like any other, only bigger, and judged like any other:
//   families whose giants brought little seldom save again. Destroy the fabricator and the pot is gone.
// Kept in its family n.ev: goal {g, a, t, c: price}, pot. One saves at a time. A sleeping one keeps both (TR.st[..].ev in 99-territory.js) and is woken for every raid until it is done.
// suRaid() takes the place of evBuy() in startWave(). Guards and the waves at the Hammer never save. A raid's Threat, and so your best, counts what really came: without what was held back, with the pot that was spent.
const SU={p:/[?&]built\b/.test(location.search)?0:.2,from:3,n:[2.2,4],held:0,out:0,g:null,at:null,plan:null,say:'It\u2019s quiet. Too quiet.'}; // p: chance to begin after a raid (none in the test world, ?built), from: not before this many raids
// all that save: [nest or null, family, key of a sleeping one]
function suAll(){const o=[];for(const n of nests)if(n.ev&&n.ev.goal)o.push([n,n.ev,n.terr]);if(typeof TR!=='undefined')for(const k in TR.st){const s=TR.st[k];if(!s.dead&&s.ev&&s.ev.goal&&!o.some(q=>q[2]===k))o.push([null,s.ev,k])}return o}
// [Threat saved, price of the goal]
function suPent(){if(typeof NT!=='undefined'&&ntG())return SU.g||[0,0];const L=suAll();return L.length?[L[0][1].pot||0,L[0][1].goal.c]:[0,0]}
// a bigger one of the family's kind that costs about c
function suGoal(v,c){const L=[...v.obs.map(o=>({g:o.g,a:o.a})),...EV_OLD.map(g=>({g,a:''}))].map(o=>({...o,...evGuess(o.g,o.a,v)}));let k=null;for(let i=0;i<30;i++){const q=evKid(L);if(q.g[11]>.45)continue;let a=.1,b=1;while(b<50&&evStats([b,...q.g.slice(1)],q.a).cost<c)b*=1.5;for(let j=0;j<20;j++){const m=(a+b)/2;if(evStats([m,...q.g.slice(1)],q.a).cost<c)a=m;else b=m}
  q.g[0]=Math.floor(a*100)/100;Object.assign(q,evGuess(q.g,q.a,v));if(!k||q.s>k.s)k=q}
 return k}
function suStart(n,sh){const v=n.ev,k=suGoal(v,sh*(SU.n[0]+(SU.n[1]-SU.n[0])*evR()));if(!k)return false;const top=Math.max(1e-6,...v.next.map(q=>q.s));if(evR()>=SU.p*Math.min(2,(k.s/top)**2))return false;const t=evNew(k.g,k.a);v.goal={g:EN[t].g,a:k.a,t,c:EN[t].cost};v.pot=0;return true}
function suRaid(src,T){const L=[],sh=T/src.length;SU.held=SU.out=0;for(const n of src){const v=evFam(n);
  if(v.goal){const q=v.goal;if(!EN[q.t])q.t=evNew(q.g,q.a);v.pot=(v.pot||0)+sh;if(v.pot<q.c-1e-9){SU.held+=sh;continue}
   L.push([q.t,n]);const left=v.pot-q.c;SU.out+=v.pot-sh;toast('The '+evSide(n)+' fabricator spends '+Math.round(q.c).toLocaleString('en')+' Threat it saved on one giant',1);v.goal=null;v.pot=0;v.out=1;SU.at=null;if(left>.3)L.push(...evBuy([n],left));continue}
  const x=hoRaid(n);SU.out+=x;L.push(...evBuy([n],sh+x));if(waveN>=SU.from&&!suAll().length)suStart(n,sh)}
 return L}
// the one that saves takes part in every raid
function suPlan(){if(!plan||!plan.length||plan===SU.plan)return;SU.plan=plan;const s=suAll()[0];if(!s||s[0]&&plan.includes(s[0]))return;const n=s[0]||(trOn()?trRise(s[2]):null);if(n&&!plan.includes(n))plan[plan.length-1]=n}
{let t=0;const _s=step;step=function(dt){_s(dt);if(over||!grid||(t-=dt)>0)return;t=.5;if(typeof NT!=='undefined'&&ntG())return;suPlan();const L=suAll(),was=SU.at;SU.at=L.length&&L[0][1].pot>0?[hq,L[0][1].pot]:null;if(was&&was[0]===hq&&!SU.at&&!L.length)toast('The '+Math.round(was[1]).toLocaleString('en')+' Threat that fabricator had saved is gone')}
 const _w=startWave;startWave=function(){suPlan();return _w.apply(this,arguments)}}
function suBar(){const[p,c]=suPent(),u=c?Math.min(1,p/c):0,k=Math.round(p)+','+u.toFixed(2);if(k===SU.k)return;SU.k=k;const e=$('thr');e.style.setProperty('--u',u.toFixed(2));e.classList.toggle('pent',p>0);$('thx').textContent=p>0?'+'+Math.round(p).toLocaleString('en'):'';e.title=p>0?'Threat a fabricator is saving up':''}
