// ---------- the regions' light and air (v1.91), see 01-regions.js ----------
// ---- light and air: sky, horizon and fog lean towards the region you stand in ----
const RG_SKY=[null,[[.1,.4,.5],[.3,.56,.53]],[[.2,.36,.6],[.62,.66,.72]],[[.26,.47,.56],[.66,.77,.76]],[[.45,.4,.58],[.85,.67,.6]],[[.22,.15,.45],[.55,.36,.52]],[[.2,.12,.14],[.44,.22,.15]]];
// the far mountains take on the region's colour
const RG_BACK=[null,[.8,1.15,.85],[1.12,1.02,.92],[.72,1.2,1.12],[1.35,1.02,.86],[1.35,.75,.72],[1.2,.62,.4]];
const rgAir={x:NaN,z:NaN,w:new Float32Array(RG_N+1),s:0};
function rgHere(){const A=rgAir,fly=typeof SHP!=='undefined'&&SHP.fly&&typeof hq!=='undefined'&&hq,X=fly?hq.cx*S:P.x,Z=fly?hq.cy*S:P.z; /* a scene keeps the air of the place where it began */if(!(Math.abs(X-A.x)+Math.abs(Z-A.z)<.5)||A.seed!==mapSeed||A.on!==RG.on){A.x=X;A.z=Z;A.seed=mapSeed;A.on=RG.on;A.w.set(rgW(X/S,Z/S));A.s=0;for(let n=1;n<=RG_N;n++)A.s+=A.w[n]}return A}
{const _sk=skyState;skyState=function(T){const K=_sk(T),A=rgHere();if(A.s<.004)return K;const z=[0,0,0],h=[0,0,0];for(let n=1;n<=RG_N;n++)if(A.w[n])for(let i=0;i<3;i++){z[i]+=RG_SKY[n][0][i]*A.w[n];h[i]+=RG_SKY[n][1][i]*A.w[n]}
 const lz=.05+.95*K.day,m=.8;K.zen=K.zen.map((v,i)=>v*(1-A.s*m)+z[i]*lz*m);K.hor=K.hor.map((v,i)=>v*(1-A.s*m)+h[i]*lz*m);return K}}
function rgBack(u){const A=rgHere(),c=[0,0,0];if(A.s>.004)for(let n=1;n<=RG_N;n++)for(let i=0;i<3;i++)c[i]+=RG_BACK[n][i]*A.w[n]/A.s;gl.uniform4f(u.uRg,c[0],c[1],c[2],A.s)}
