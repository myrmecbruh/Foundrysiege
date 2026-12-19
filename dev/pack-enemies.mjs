// node pack.mjs <folder with the .glb files> <output .js> : packs the four enemies (4 levels, baked bone frames) into one script file. Run from a folder with three installed.
import fs from'fs';import path from'path';import{pathToFileURL}from'url';
const base=path.join(process.cwd(),'node_modules/three'),im=f=>import(pathToFileURL(path.join(base,f)));globalThis.self=globalThis;
const T=await im('build/three.module.js'),{GLTFLoader}=await im('examples/jsm/loaders/GLTFLoader.js'),[,,dir,out]=process.argv;
const chunks=[];let off=0;const add=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),o=off;chunks.push(b);off+=b.length;const p=(4-off%4)%4;if(p){chunks.push(Buffer.alloc(p));off+=p}return o};
const H={};for(const n of['stalker','wraith','colossus','fabricator']){const b=fs.readFileSync(path.join(dir,n+'.glb')),g=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),''),an=g.animations[0],by=[[],[],[],[]];let sk;
 g.scene.traverse(o=>{if(!o.isSkinnedMesh)return;sk??=o.skeleton;const m=/LOD(\d)/.exec(o.name)||/LOD(\d)/.exec(o.parent.name);by[+m[1]].push(o)});
 let mx=0;for(const o of by[0]){const p=o.geometry.attributes.position.array;for(const v of p)mx=Math.max(mx,Math.abs(v))}mx*=1.05;const q=32767/mx,lods=[];
 for(const L of by){const nv=L.reduce((s,o)=>s+o.geometry.attributes.position.count,0),V=new ArrayBuffer(nv*20),i16=new Int16Array(V),i8=new Int8Array(V),u8=new Uint8Array(V),ix=[];let k=0;
  for(const o of L){const G=o.geometry.attributes,mat=/Metal/.test(o.material.name)?0:/Edge/.test(o.material.name)?1:2,n0=k;for(const i of o.geometry.index.array)ix.push(i+n0);
   for(let i=0;i<G.position.count;i++,k++){for(let c=0;c<3;c++){i16[k*10+c]=Math.round(G.position.getComponent(i,c)*q);i8[k*20+8+c]=Math.round(G.normal.getComponent(i,c)*127)}i16[k*10+3]=mat;
    let w=[0,1,2,3].map(c=>Math.round(G.skinWeight.getComponent(i,c)*255));w[w.indexOf(Math.max(...w))]+=255-w.reduce((a,b)=>a+b);for(let c=0;c<4;c++){u8[k*20+12+c]=G.skinIndex.getComponent(i,c);u8[k*20+16+c]=w[c]}}}
  lods.push({v:add(new Uint8Array(V)),nv,i:add(new Uint16Array(ix)),ni:ix.length})}
 const m=new T.AnimationMixer(g.scene);m.clipAction(an).play();const nb=sk.bones.length,F=Math.round((an.duration-an.tracks[0].times[0])*24),B=new Uint16Array(nb*F*12),M=new T.Matrix4(),t0=an.tracks[0].times[0];
 for(let f=0;f<F;f++){m.setTime(t0+f/24);g.scene.updateMatrixWorld(true);for(let i=0;i<nb;i++){const e=M.multiplyMatrices(sk.bones[i].matrixWorld,sk.boneInverses[i]).elements;for(let r=0;r<3;r++)for(let c=0;c<4;c++)B[((f*nb+i)*3+r)*4+c]=T.DataUtils.toHalfFloat(e[c*4+r])}}
 H[n]={scale:mx,nb,F,b:add(B),lods};console.log(n,'bones',nb,'frames',F,'t0',t0,lods.map(l=>l.ni/3).join('/'))}
const bin=Buffer.concat(chunks);fs.writeFileSync(out,'// ---------- enemy models, packed by pack.mjs: 4 levels each, bone frames baked ----------\nconst FOE_HEAD='+JSON.stringify(H)+';\nconst FOE_BIN="'+bin.toString('base64')+'";\n');console.log((bin.length/1024|0)+' KB binary');
