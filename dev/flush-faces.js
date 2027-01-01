// Finds faces of the frame models that lie in one plane and overlap (they flicker), and with "fix" sinks the brace under each splice plate 6 mm.
// usage: node dev/flush-faces.js [fix]. Run it again after a new bake of the frame or its roof tiles (v3.44).
const fs=require('fs'),SINK=.006,fix=process.argv[2]==='fix';let bad=0;
for(const[file,b64,list]of[['js/31-textured-data.js','TXB64','[["frame",TXM.frame.m[0]]]'],['js/99-popup-data.js','PUB64','PUM.map((m,i)=>PUT[m[0]]==="frame"?["roof tile "+i,[m[1],m[2]]]:0).filter(Boolean)']]){
 let src=fs.readFileSync(file,'utf8');const[B,L]=new Function(src+`;return[${b64},${list}]`)(),raw=Buffer.from(B,'base64');let ch=0;
 for(const[name,[o,n]]of L){
  const V=[];for(let i=0;i<n;i++)V.push([0,2,4].map(k=>raw.readInt16LE(o+i*16+k)/8192));
  const par=V.map((_,i)=>i),f=i=>par[i]===i?i:par[i]=f(par[i]),M={};V.forEach((v,i)=>{const k=v.join();if(M[k]!==undefined)par[f(i)]=f(M[k]);else M[k]=i;if(i%3)par[f(i)]=f(i-i%3)});
  const C={};V.forEach((v,i)=>(C[f(i)]=C[f(i)]||[]).push(i));
  // faces across one axis, by part
  const G=[];for(let t=0;t<n;t+=3){const T=[V[t],V[t+1],V[t+2]];for(let a=0;a<3;a++)if(Math.abs(T[0][a]-T[1][a])<.0006&&Math.abs(T[0][a]-T[2][a])<.0006){const[u,w]=[(a+1)%3,(a+2)%3],s=(T[1][u]-T[0][u])*(T[2][w]-T[0][w])-(T[1][w]-T[0][w])*(T[2][u]-T[0][u]);if(Math.abs(s)>4e-4)G.push({p:f(t),a,u,w,s:Math.sign(s),at:T[0][a],T,A:Math.abs(s)/2})}}
  const inn=(x,y,g)=>{for(let i=0;i<3;i++){const P=g.T[i],Q=g.T[(i+1)%3];if(((Q[g.u]-P[g.u])*(y-P[g.w])-(Q[g.w]-P[g.w])*(x-P[g.u]))*g.s<1e-5)return 0}return 1},sink=new Map();let area=0;
  for(const g of G)for(const h of G){if(g.p===h.p||g.a!==h.a||g.s!==h.s||Math.abs(g.at-h.at)>.0015)continue;let k=0;for(const w of[[1,1,1],[4,1,1],[1,4,1],[1,1,4]]){const S=w[0]+w[1]+w[2],c=j=>(g.T[0][j]*w[0]+g.T[1][j]*w[1]+g.T[2][j]*w[2])/S;k+=inn(c(g.u),c(g.w),h)}if(!k)continue;area+=g.A*k/4;
   const[pl,br]=C[g.p].length<C[h.p].length?[g,h]:[h,g];sink.set(br.p+'|'+br.a+'|'+(br.at>1?1:0),br)}
  console.log(area>.001?'BAD':'ok ',file,name,'overlap',area.toFixed(4),'m2, braces',sink.size);if(area>.001)bad++;
  if(fix)for(const br of sink.values())for(const i of C[br.p])if(Math.abs(V[i][br.a]-br.at)<.0015){const k=o+i*16+br.a*2;raw.writeInt16LE(raw.readInt16LE(k)+(br.at>1?-1:1)*Math.round(SINK*8192),k);ch++}}
 if(ch){src=src.replace(B,raw.toString('base64'));fs.writeFileSync(file,src);console.log('  corners moved:',ch)}}
process.exit(!fix&&bad?1:0);
