(()=>{const base=()=>{const q={};for(const k of GROW.GENES)q[k]=0;return Object.assign(q,{bulk:.35,x:[]})};
const fam={spike:{spike:.9},plate:{plate:.9,jaw:.8,bulk:.7},wing:{wing:.9},arm:{arm:.8,legs:.75}};const out=[];
const reg=(n,g,nv)=>{const b=GROW.grow(g);foeGrown(n,b);FOE_SET[n].lod=[1e3,1e3,1e3];FOE_SET[n].mid=3;if(nv)FOE.K[n].nerve=nv};
let cur;const d=drawFoes;drawFoes=(...a)=>{cur();d(...a)};const X=__C[0]*S,Z=__C[1]*S;
__look(11,1.2,.1);for(const k in fam){reg('f_'+k,Object.assign(base(),fam[k],{fab:1}),.045);cur=()=>foeAdd('f_'+k,X,0,Z,.35,.2,0,0,0,1);out.push(__pic())}
const old=ch=>{const q=evO(EV_OLD[0]);q.x=[];return Object.assign(q,ch)};
const cr={spike:old({spike:.95,size:.85}),plate:old({plate:.95,jaw:.9,bulk:.7,size:.82}),wing:old({wing:.95,legs:0,size:.75,tail:.7}),arm:old({arm:.9,legs:.8,size:.82})};
reg('f_hang',Object.assign(base(),{fab:1,hang:1}),.045);
for(const k in cr){reg('c_'+k,cr[k]);cur=()=>{foeAdd('f_hang',X,0,Z,.35,.2,0,0,0,1);foeAdd('c_'+k,X,k==='wing'?2.9:1.5,Z,-.9,.2,.55,0,0,1)};out.push(__pic())}
__look(15,1.2,.1);
[[.72,.018,.3,{spike:.35}],[1,.045,.9,{spike:.65}],[1.4,.1,1.5,{spike:1,bulk:.5}]].forEach(([z,nv,gl_,g],i)=>{reg('g'+i,Object.assign(base(),g,{fab:z}),nv);cur=()=>foeAdd('g'+i,X,0,Z,.35,.2,0,0,0,gl_);out.push(__pic())});
return out})()
