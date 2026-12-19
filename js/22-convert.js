// ---------- the last fixed buildings become frames: Tesla coil, Scrubber, Uplink ----------
Object.assign(MOD,{
 arc:{n:'Arc emitter',v:SLAB,cost:{motor:1,wire:10,ic:5},rule:'top',pow:20,tier:2,c:'#9a7fe0',d:'Top layer. Chain lightning: 30 damage to up to 5 drones, 16 m reach, every 1.2 s.'},
 filter:{n:'Air filter',v:CUBE,cost:{motor:2,fe:6,ic:3},pow:10,tier:2,c:'#4f9a7a',d:'Pulls 8 smog/s out of the air (half without a fan touching it).'},
 dish:{n:'Uplink dish',v:[0,1].flatMap(x=>[0,1,2,3].flatMap(y=>[0,1].map(z=>[x,y,z]))),cost:{kit:6,motor:10,ic:100,arm:30},rule:'dish',pow:50,tier:3,c:'#d8dde4',d:'Its top must be the frame\'s top layer. Sends circuits from storage, 120/min: 500 sent wins.'}});
WORK.arc=1;WORK.filter=1;WORK.dish=1;
for(const k of['arc','filter','dish']){MODS.push(k);MC[k]=hx(MOD[k].c);const rx=v=>[v[0],-v[2],v[1]],ry=v=>[v[2],v[1],-v[0]],rz=v=>[-v[1],v[0],v[2]],seqs=[[]];for(let i=0;i<6;i++){const n=seqs.length;for(let j=0;j<n;j++)for(const f of[rx,ry,rz])seqs.push(seqs[j].concat([f]))}
 const out=[],keys=new Set();for(const s of seqs){let vs=MOD[k].v.map(v=>s.reduce((a,f)=>f(a),v));const m=[0,1,2].map(i=>Math.min(...vs.map(v=>v[i])));vs=vs.map(v=>v.map((x,i)=>x-m[i]));vs.sort((a,b)=>a[2]-b[2]||a[1]-b[1]||a[0]-b[0]);const key=JSON.stringify(vs);if(!keys.has(key)){keys.add(key);out.push(vs)}if(out.length>=24)break}MOD[k].or=out}
const _modFit2=modFit;modFit=function(b,k,vx,face){const nz=fdim(b)[2];if(k==='dish'&&Math.max(...vx.map(v=>v[2]))!==nz-1)return 'Its top must be the frame\'s top layer';return _modFit2(b,k,vx,face)};
PRESET.tesla={fr:'fr1',m:[['power',[[0,0,0]],'back'],['armor',[[1,0,0],[1,1,0]]],['sw',[[0,1,0]]],['arc',[[0,0,1],[1,0,1],[0,1,1],[1,1,1]]]]};
PRESET.scrub={fr:'fr3',m:[['power',[[1,0,0]],'back'],['filter',[[0,1,0],[1,1,0],[0,2,0],[1,2,0],[0,1,1],[1,1,1],[0,2,1],[1,2,1]]],['fan',[[1,3,0],[1,4,0],[1,3,1],[1,4,1]]]]};
PRESET.uplink={fr:'fr4',m:[['in',[[0,0,0]],'back'],['power',[[1,0,0]],'back'],['store',[[0,1,0],[1,1,0],[0,2,0],[1,2,0]]],['armor',[[0,3,0],[1,3,0]]],['store',[[0,0,1],[1,0,1],[0,1,1],[1,1,1]]],['store',[[0,2,1],[1,2,1],[0,3,1],[1,3,1]]],['dish',[0,1].flatMap(u=>[0,1,2,3].flatMap(v=>[2,3].map(z=>[u,v,z])))]]};
for(const t of['tesla','scrub','uplink']){const p=PRESET[t];FP[t]=FP[p.fr];BH[t]=BH[p.fr];const c=Object.assign({},DEF[p.fr].cost);for(const[k]of p.m)for(const i in MOD[k].cost)c[i]=(c[i]||0)+MOD[k].cost[i];DEF[t].cost=c;delete DEF[t].pow;delete DEF[t].pol;DEF[t].d=`Preset: ${DEF[p.fr].n} frame with `+p.m.map(m=>MOD[m[0]].n.toLowerCase()).join(', ')+'. Place it, then weld the frame and each module with the Zapper.'}
for(const t in tbs){const e=tbs[t].querySelector('.k');if(DEF[t])e.innerHTML=costStr(DEF[t].cost)}
const _frameInit2=frameInit;frameInit=function(b,preset){_frameInit2(b,preset);b.n=0};
const _frameUpd2=frameUpd;frameUpd=function(b,dt){_frameUpd2(b,dt);const F=b.fx;if(b.off||!F.power||(F.sw&&!swOK(b)))return;const pw=b.npf??0;if(pw<=0)return;
 for(const m of F.work){
  if(m.k==='arc'){m.cd=(m.cd||0)-dt*pw;m.on=true;b.work=true;b.fpw+=20;if(m.cd>0)continue;let first=null,bd=64;for(const e of enemies){const d=(e.x-b.cx)**2+(e.y-b.cy)**2;if(d<bd){bd=d;first=e}}
   if(!first){m.cd=0;continue}m.cd=1.2;const top=slotW(b,m.vx[0]),pts=[[b.cx*S,top[1]+1.4,b.cy*S]],hit=[first];let cur=first;pts.push([cur.x*S,EH[cur.t],cur.y*S]);
   while(hit.length<5){let nx=null,nd=16;for(const e of enemies){if(hit.includes(e))continue;const d=(e.x-cur.x)**2+(e.y-cur.y)**2;if(d<nd){nd=d;nx=e}}if(!nx)break;hit.push(nx);pts.push([nx.x*S,EH[nx.t],nx.y*S]);cur=nx}
   hit.forEach(e=>hurt(e,30));for(let k=1;k<pts.length;k++)fx.push({k:'tr',a:pts[k-1],b:pts[k],t:.18,c:hx('#d9c2ff'),w:.14})}
  if(m.k==='filter'){m.on=true;b.work=true;b.fpw+=10;b.fpol-=8*m.mult*pw}
  if(m.k==='dish'){let on=false;if(b.st.ic){m.p+=dt*2*pw;on=true;while(m.p>=1&&b.st.ic){m.p--;stTake(b,'ic');b.n=(b.n||0)+1}if(b.n>=WIN)win()}m.on=on;if(on){b.work=true;b.fpw+=50}}}};
// circuits are the dish's input, not a product: let them fill storage
const _frameCalc2=frameCalc;frameCalc=function(b){_frameCalc2(b);if(b.mods.some(m=>m.k==='dish'&&!m.ghost&&!m.ko))b.fx.prod.delete('ic')};
const _frame3b=frame3;frame3=function(b,T){_frame3b(b,T);if(!b.mods)return;for(const m of b.mods){if(m.ghost||m.ko||MODEL[m.k])continue;
 const top=Math.max(...m.vx.map(v=>v[2])),c=m.vx.filter(v=>v[2]===top),cx=b.x*S+c.reduce((a,v)=>a+v[0],0)/c.length+.5,cz=b.y*S+c.reduce((a,v)=>a+v[1],0)/c.length+.5;
 if(m.k==='arc'){put('cyl',cx,top+1,cz,0,0,0,.5,1.2,.5,C.steel);for(let i=0;i<3;i++)put('cyl',cx,top+1.2+i*.35,cz,0,0,0,.9-i*.15,.08,.9-i*.15,[.8,.65,1],.4);put('sph',cx,top+2.3,cz,0,0,0,.55,.55,.55,[.85,.75,1],m.on?.6+.3*Math.sin(T*9):.2)}
 if(m.k==='dish'){const a=T*.15;put('cyl',cx,top+1,cz,0,0,0,.4,1.4,.4,C.steel);put('cyl',cx,top+2.2,cz,a,.5,0,3.6,.12,3.6,C.white);put('cone',cx,top+2.3,cz,a,.5,0,.4,1.2,.4,C.steel);put('sph',cx+Math.sin(a)*.5,top+3.2,cz,0,0,0,.25,.25,.25,[1,.8,.3],m.on?.9:.3)}
 if(m.k==='filter'&&m.on){for(let i=0;i<2;i++){const ph=(T*.6+i*.5)%1;put('sph',cx,top+1+ph*2.5,cz,0,0,0,.4+ph*.8,.4+ph*.8,.4+ph*.8,[.75,.9,.8],.15,true)}}}};
const _framePanel2=framePanel;framePanel=function(b){let h=_framePanel2(b);if(!b.ghost&&b.mods.some(m=>m.k==='dish'))h+=`<div class="lbl">Uplink</div><div>${ic('ic')} ${b.n||0}/${WIN} sent · belt circuits into its input port</div>`;return h};
// ---------- playtest fixes: ammo early on ----------
WB.am={in:{fe:1,cu:1},k:8,tm:4};
const amTarget=b=>Math.min(40,(b.st.am||0)+b.fx.cap-stN(b)),gunLow=b=>b.mods&&!b.ghost&&b.fx&&b.mods.some(m=>m.k==='gun'&&!m.ghost)&&(b.st.am||0)<amTarget(b)&&((pack.am||0)>0||(nearHQ()&&inv.am>0));
const _fnw=frameNeedsWork;frameNeedsWork=b=>_fnw(b)||gunLow(b);
const _modWeld3=modWeld;modWeld=function(b,dt){if(_modWeld3(b,dt))return true;if(gunLow(b)){let n=Math.max(0,Math.min(10,amTarget(b)-(b.st.am||0)));const a=Math.min(n,pack.am||0);if(a){pack.am-=a;if(!pack.am)delete pack.am}let m=n-a;if(m&&nearHQ()){m=Math.min(m,inv.am);inv.am-=m}else m=0;stAdd(b,'am',a+m);if(time>weldMsgT){weldMsgT=time+1;toast('Loading ammo: '+(b.st.am||0)+'/'+amTarget(b))}return true}return false};
