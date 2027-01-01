// ---------- DO NOT TOUCH (v3.63) ----------
// [gospel] (user, Dec 30): "Add a DO NOT TOUCH button inside the Anvil, that adds 50 temporary threat for the next wave each time you press it", and "real art": a real button, made in Blender and Photoshop.
// [gospel] (user, Jan 1): "Put the button on the ceiling. Console B, cage A, no pedestal". It hangs from the middle roof beam, facing the south side, where you come in.
// [slop]: that its guard opens when you aim at it from close by, the sounds, and the words, which show only then (no letters on models).
// DNT.n waits here and nowhere else: it never counts in threat(), in what fabricators put by (99-hoard.js) or in the pot for a giant (85-saving.js), and it does not bring the next raid nearer. suRaid() spends it whole, beside the raid's own Threat.
const DNT={n:0,add:50,x:0,z:1.2,y:3.85,h:3.27,r:.42,far:4,open:0,down:0,last:0};
// metres to the button if you look at it from close by, else 0
function dntAim(){if(!started||over||!hq||P.dead>0||OH.on||tool!=='gun')return 0;const q=raySph(eye(),fwd(),[hq.cx*S+DNT.x,DNT.h,hq.cy*S+DNT.z],DNT.r);return q>0&&q<DNT.far&&(!aim.hit||q<aim.t+.7)?q:0}
function dntAdd(){DNT.n+=DNT.add;DNT.down=1;const f=v=>v.toLocaleString('en');toast('You touched it. The next raid gets '+f(DNT.n)+' Threat on top',1);snd('w_min',{at:[hq.cx*S+DNT.x,DNT.h,hq.cy*S+DNT.z]})}
function dntPress(){if(ntG()){NT.ops.push(['dt']);DNT.down=1;ui('u_warn')}else dntAdd()}
NT_DO.dt=function(){if(started&&!over)dntAdd()};
NT_W.dnt=[()=>DNT.n,v=>{DNT.n=ntN(v)}];SV_W.dnt=[()=>DNT.n,v=>{DNT.n=v>0?+v:0}];
{const _r=suRaid;suRaid=function(src,T){const L=_r.apply(this,arguments),x=DNT.n;if(x>0&&src.length){DNT.n=0;L.push(...evBuy(src,x));SU.out+=x}return L};
 const _n=newGame;newGame=function(){DNT.n=0;DNT.open=0;return _n.apply(this,arguments)};const _a=svApply;svApply=function(){DNT.n=0;return _a.apply(this,arguments)}; // an older save knows nothing of it
 // a quick click, like opening the workbench (44-click.js)
 const _u=actUp;actUp=function(){const was=acting;_u.apply(this,arguments);if(was&&!CLK.foe&&performance.now()-CLK.t0<=300&&DNT.open>.5&&dntAim())dntPress()};
 // what waits is shown beside the Threat number
 const lab=document.createElement('div');lab.id='dntl';lab.textContent='DO NOT TOUCH';document.body.appendChild(lab);const em=document.createElement('em');em.id='thn';$('thx').after(em);
 const _s=suBar;suBar=function(){_s.apply(this,arguments);const t=DNT.n?'+'+DNT.n.toLocaleString('en'):'';if(em.textContent!==t){em.textContent=t;em.title=t?'For the next raid only: somebody touched the button':'';$('thr').classList.toggle('dnt',!!t)}};
 const _h=hud;hud=function(){_h.apply(this,arguments);lab.classList.toggle('on',dntAim()>0)}}
// ---------- drawing ----------
// DNT_P (99-dnt-data.js): pieces [mesh, where its pivot sits (column vectors x, y, z and origin, decimetres: x right, y away from you, z down from the beam), axis, degrees it turns when open, dm it drops, 1 = the button]
function dntDraw(){const now=performance.now(),dt=paused?0:Math.min(.1,(now-DNT.last)/1000);DNT.last=now;const want=dntAim()?1:0,was=DNT.open;DNT.open=Math.max(0,Math.min(1,was+(want?dt/.35:-dt/.7)));DNT.down=Math.max(0,DNT.down-dt*4);
 if(!paused&&(want?was===0&&DNT.open>0:was===1&&DNT.open<1))snd(want?'h_open':'h_shut',{at:[hq.cx*S+DNT.x,DNT.h,hq.cy*S+DNT.z],vol:.35});
 if(typeof DNT_P==='undefined'||!txOK('dnt'))return;const t=DNT.open,e=t*t*(3-2*t),k=.1,B=[-k,0,0,0,0,-k,0,-k,0,hq.cx*S+DNT.x,DNT.y,hq.cy*S+DNT.z],glow=DNT.down>0?1:.35+.3*e+(DNT.n?.25*Math.sin(now/160):0),v=(M,x,y,z,w)=>[0,1,2].map(i=>M[i]*x+M[3+i]*y+M[6+i]*z+(w?M[9+i]:0));
 for(const[key,a,ax,deg,up,btn]of DNT_P){const M=[...v(B,a[0],a[1],a[2]),...v(B,a[3],a[4],a[5]),...v(B,a[6],a[7],a[8]),...v(B,a[9],a[10],a[11]+up*e,1)];let Q=deg?txSpin(M,ax,[0,0,0],deg*e*PI/180):M;if(btn&&DNT.down>0)Q=txAdd(Q,[0,0,-.55*Math.sin(DNT.down*PI)]);for(let i=0;i<9;i++)Q[i]*=2.5;txPut(key,Q,1,glow,hq.hit>0?.08:0,0);const q=TXR.q[key];if(q&&q.n)q.a[(q.n-1)*20+11]=.35}} // .35: the lamps of the bay, as in hqPut()
if(gl&&TXR.P)txLateJs('js/99-dnt-data.js',()=>setInit('dnt',DNT_M,DNT_B64,{},'DO NOT TOUCH button'));
{const _d=hqDraw;hqDraw=function(b){_d.apply(this,arguments);if(b===hq)dntDraw()}}
