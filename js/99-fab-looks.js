// ---------- fabricators show their danger (v3.75) ----------
// [gospel, Jan 1] "growing based on threat level, glow intensity based on charge, changing look based on their family lines"; look A, "Spires grow the parts" (card, Jan 2).
// Size: Threat, a little more for one that holds much land. Rows "Fabricator size", "Fabricator growth", "Largest fabricator" in the user's sheet balance/enemy_rules.csv (FB.s0, FB.up, FB.top).
// Glow: what it has put by and not spent (hoGet, 99-hoard.js) and what it saves for a giant: brighter and wider nerves, more light on the ground.
// Look: every family it breeds gets spires, the bigger families more of them. A spire carries what its family carries; more legs in the families = more spires (three to six).
// How: fbGenes(n) says what the families carry, in steps of a fifth so it does not change all the time; 88-grow.js (fabL) grows the body in a worker, one for all fabricators that look alike; until it is ready the old model stands in.
// What it last looked like stays with it while it sleeps: .lk on the nest, or on TR.st[..] out in the regions. Saved. A guest gets look and glow from the host (99-net.js, 'fabs').
const FB={s0:.8,up:.13,top:1.8,far:220,B:new Map(),of:new WeakMap(),big:new Map(),net:new Map(),heir:new WeakMap(),n:0,wk:null,busy:0,tidy:0};
const fbKeep=n=>n.terr?TR.st[n.terr]||{}:n,fbAt=n=>n.x+','+n.y;
// what one design carries: [thorns, plates, wings, jaws, arms, bulk, legs], grown-on parts included
function fbGene(g){const o=evO(g),p=GROW.plan(o),m=evSum(p),q=v=>Math.round(evC(v)*5)/5,ar=evT(o.arm,.3);
 return[q(evT(o.spike,.3)),q(evT(o.plate,.2)),p.fly?q(Math.max(.6,o.wing)):0,q(Math.max(evT(o.jaw,.25),Math.min(1,m.h*.6))),q(Math.max(ar,m.b>.3?Math.min(1,.35+m.b*.2):0)),q(o.bulk),Math.min(4,(p.fly?0:p.legs)+Math.round(m.l))]}
// its families: what it has ready for the next raid, or else what it remembers. [[how much of it, gene], ..], biggest first, at most six
function fbFams(v){const F=new Map();let L=(v.next||[]).filter(q=>!q.lab&&EN[q.t]&&EN[q.t].g).map(q=>[q.f||1,q.w||.01,EN[q.t].g]);if(!L.length)L=(v.obs||[]).filter(o=>o.g).map(o=>['o',Math.max(.01,o.W||0),o.g]);
 for(const[f,w,g]of L){const a=F.get(f);if(!a)F.set(f,[w,g,w]);else{a[0]+=w;if(w>a[2]){a[2]=w;a[1]=g}}} // a family looks like its most common design
 return[...F.values()].sort((a,b)=>b[0]-a[0]).slice(0,6).map(a=>[a[0],fbGene(a[1])])}
// [families, which one each spire shows]
function fbLook(L){const sum=L.reduce((a,f)=>a+f[0],0),legs=L.reduce((a,f)=>a+f[0]*f[1][6],0)/sum,m=Math.max(L.length,3+Math.round(Math.max(0,legs-1.5)*1.2)),A=[],got=L.map(()=>0);
 for(let i=0;i<Math.min(6,m);i++){let b=0,bs=-1;L.forEach((f,j)=>{const x=f[0]/(got[j]+1)+(got[j]?0:1e9);if(x>bs){bs=x;b=j}});got[b]++;A.push(b)}
 const k=Math.floor(A.length/2);return[L.map(f=>f[1].slice(0,6)),A.map((_,i)=>A[i%2?k+(i+1)/2-1+(A.length%2?1:0):i/2]??A[i])]}
function fbGenes(n){const s=fbKeep(n),v=n.ev||s.ev;if(v&&(v.next&&v.next.length||!s.lk&&v.obs&&v.obs.length)&&(n._fbv!==v.gen||!s.lk)){const L=fbFams(v);if(L.length){n._fbv=v.gen;s.lk=fbLook(L)}}return s.lk||fbHeir(n)}
// one that never woke looks like what it would breed: what its neighbours learned. Looked up twice a minute, not saved
function fbHeir(n){const now=performance.now();let h=FB.heir.get(n);if(!h||now>h[0]){const obs=n.terr||n.ev?evHeir(n):[],L=obs.length?fbFams({obs}):[];FB.heir.set(n,h=[now+3e4,L.length?fbLook(L):FB_0])}return h[1]}
const FB_0=[[[0,0,0,0,0,.4]],[0,0,0]];
// what it has put by, as brightness
const fbCharge=n=>{if(!trOn())return 1;const v=n.ev||fbKeep(n).ev;return Math.min(1.75,.3+.2*Math.log2(1+(hoGet(n)+(v&&v.pot||0))/2))};
const fbSize=n=>Math.min(FB.top,FB.s0*(1+FB.up*Math.max(0,Math.log2(Math.max(1,threat())/6)))*(n.terr&&TR.st[n.terr]?(trR(TR.st[n.terr])/TR.r0)**.2:1));
// ---- bodies ----
function fbBody(k,b){const q=FB.B.get(k);FB.busy=0;if(!q||q.k)return;const id='fab'+(++FB.n);foeGrown(id,b);Object.assign(FOE_SET[id],{loop:3,walk:0,lod:[16,40,95],r:b.h.scale*1.9,mid:3.4,reach:0,dip:0});FOE.K[id].nerve=.045;FOE.K[id].charge=1;
 const A=FXD_HEAD.anim.fabricator;FXD_HEAD.anim[id]={...b.anim,hits:A.hits};EF_SET[id]={...EF_SET.fabricator,puddle:'puddle_fabricator'};EF_STAIN[id]=EF_STAIN.fabricator;DL_FOE[id]=DL_FOE.nest;MK_SH[id]=MK_SH.fabricator;q.k=id}
function fbAsk(k,L){const q={at:time,L};FB.B.set(k,q)}
// one at a time, nearest need first come
function fbGrow(){if(FB.busy)return;for(const[k,q]of FB.B){if(q.k||q.bad)continue;const[F,A]=q.L,g={fab:1,A,F:F.map(f=>({spike:f[0],plate:f[1],wing:f[2],jaw:f[3],arm:f[4],bulk:f[5]}))};FB.busy=1;const here=()=>setTimeout(()=>{try{fbBody(k,GROW.grow(g))}catch(e){q.bad=1;FB.busy=0;console.warn('fabricator body:',e.message)}},30);
  if(FB.wk===null)try{FB.wk=new Worker('js/88-grow.js');FB.wk.onmessage=e=>fbBody(e.data.id,e.data.b);FB.wk.onerror=()=>{FB.wk=false;FB.busy=0}}catch(e){FB.wk=false}
  if(FB.wk)FB.wk.postMessage({id:k,g});else here();return}}
function fbTidy(){for(const[k,q]of FB.B){if(time-q.at<90&&time>=q.at||EF.dead.some(c=>c.k===q.k))continue;if(q.k){foeFree(q.k);for(const o of[EF_SET,EF_STAIN,DL_FOE,MK_SH,FXD_HEAD.anim])delete o[q.k]}FB.B.delete(k)}}
// ---- every frame, for each that is drawn ----
const fbSeen=n=>{const w=ntG()&&FB.net.get(fbAt(n));return w?{lk:w[0],g:w[1]}:{lk:fbGenes(n),g:ntG()?1:fbCharge(n)}};
fbOf=n=>{let o=FB.of.get(n);const now=performance.now();if(!o)FB.of.set(n,o={k:'fabricator',z:0,g:1,t:0,tz:1,tg:1,at:now});
 if(now>=o.t){o.t=now+500+Math.random()*200;if(!EN[n.t]&&n.nest&&Math.hypot(n.cx*S-P.x,n.cy*S-P.z)<FB.far){const w=fbSeen(n),k=JSON.stringify(w.lk);if(!FB.B.has(k))fbAsk(k,w.lk);const q=FB.B.get(k);q.at=time;if(q.k)o.k=q.k;o.tg=w.g;o.tz=fbSize(n);if(now>FB.tidy){FB.tidy=now+5000;fbTidy()}fbGrow()}if(!FOE.K[o.k])o.k='fabricator'}
 const f=o.z?1-Math.exp(-Math.min(.1,(now-o.at)/1000)*1.2):1;o.at=now;o.z=(o.z||1)+(o.tz-(o.z||1))*f;o.g+=(o.tg-o.g)*f;FB.big.set(Math.round(n.cx*S)+','+Math.round(n.cy*S),o.z);return o};
fbBig=(x,z)=>FB.big.get(Math.round(x)+','+Math.round(z))||1;
