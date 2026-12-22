// ---------- module geometry helpers (the old block models were removed in v1.63; 32-textured.js draws modules) ----------
const ROT24=(()=>{const mul=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j])),X=[[1,0,0],[0,0,-1],[0,1,0]],Y=[[0,0,1],[0,1,0],[-1,0,0]],Z=[[0,-1,0],[1,0,0],[0,0,1]];
 const out=[[[1,0,0],[0,1,0],[0,0,1]]],seen=new Set([JSON.stringify(out[0])]);for(let i=0;i<out.length;i++)for(const g of[X,Y,Z]){const m=mul(g,out[i]),k=JSON.stringify(m);if(!seen.has(k)){seen.add(k);out.push(m)}}return out.concat(out.map(m=>m.map(r=>[-r[0],r[1],r[2]])))})(); // 24 turns + their mirror images (frames lay presets out mirrored)
const rv=(R,v)=>[0,1,2].map(i=>R[i][0]*v[0]+R[i][1]*v[1]+R[i][2]*v[2]);
const bbC=vs=>[0,1,2].map(i=>(Math.min(...vs.map(v=>v[i]))+Math.max(...vs.map(v=>v[i]))+1)/2);
// the outward side of a module sitting on an outer face (slot coords), preferring walls over the roof
function outN(b,m){const[nx,ny,nz]=fdim(b),c={};for(const v of m.vx){if(v[0]===0)c['-x']=(c['-x']||0)+1;if(v[0]===nx-1)c['+x']=(c['+x']||0)+1;if(v[1]===0)c['-y']=(c['-y']||0)+1;if(v[1]===ny-1)c['+y']=(c['+y']||0)+1;if(v[2]===nz-1)c['+z']=(c['+z']||0)+.5}
 const k=Object.keys(c).sort((a,b_)=>c[b_]-c[a])[0]||'+z';return{'-x':[-1,0,0],'+x':[1,0,0],'-y':[0,-1,0],'+y':[0,1,0],'+z':[0,0,1]}[k]}
// Module tool: if the current turn does not fit where you aim, try the other turns (same tip) before giving up
{const _mc=modCandidate,key=v=>JSON.stringify(MODNORM(v));modCandidate=function(){const c=_mc();if(tool!=='module'||!c||!c.err||!/fit inside the frame|Slots taken/.test(c.err))return c;
 const ors=MOD[modK].or,start=modRot;let s=ors[modRot%ors.length];for(let i=0;i<3;i++){s=s.map(MODROT.rz);const j=ors.findIndex(o=>key(o)===key(s));if(j<0||j===start%ors.length)continue;modRot=j;const c2=_mc();if(c2&&!c2.err)return c2}modRot=start;return c}}
