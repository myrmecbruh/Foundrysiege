// Puts the fab models into the game's data files: node fab_game.mjs <fab/out folder> <game folder>
// New file 69-fab-data.js; the storage bay replaces the old one inside 31-textured-data.js, its wrecks inside 59-wreck-data.js; the old bench leaves 37-hq-data.js.
import fs from 'fs';
const [O,G]=process.argv.slice(2),J=f=>JSON.parse(fs.readFileSync(`${O}/${f}`)),B=f=>fs.readFileSync(`${O}/${f}`),js=f=>`${G}/js/${f}`;
const load=(f,A,D)=>{const s=fs.readFileSync(js(f),'utf8'),m=s.match(new RegExp(`const ${A}=(\\{.*?\\}),${D}="([^"]*)"`,'s'));return{s,m,idx:JSON.parse(m[1]),bin:Buffer.from(m[2],'base64')}};
const save=(f,A,D,o,idx,bin)=>fs.writeFileSync(js(f),o.s.replace(o.m[0],()=>`const ${A}=${JSON.stringify(idx)},${D}="${bin.toString('base64')}"`));
// rebuild a blob from its [offset, corners] entries, some replaced
const pack=()=>{const L=[];let n=0;return{add(b){const o=n;L.push(b);n+=b.length;return[o,b.length/16]},get:()=>Buffer.concat(L)}},cut=(bin,[o,n])=>bin.subarray(o,o+n*16);
const st=J('store.json'),sb=B('store.bin');
{const o=load('31-textured-data.js','TXM','TXB64'),P=pack();for(const k in o.idx)o.idx[k].m=k==='store'?[P.add(cut(sb,st.store)),[0,0]]:o.idx[k].m.map(e=>e[1]?P.add(cut(o.bin,e)):[0,0]);save('31-textured-data.js','TXM','TXB64',o,o.idx,P.get())}
{const o=load('59-wreck-data.js','TXW','TXWB64'),P=pack();for(const k in o.idx)for(const v in o.idx[k])o.idx[k][v]=P.add(k==='store'?cut(sb,st['wreck'+v]):cut(o.bin,o.idx[k][v]));save('59-wreck-data.js','TXW','TXWB64',o,o.idx,P.get())}
// the bay: drop every loose piece that lies wholly inside the old bench's box, and its travelling head
{const o=load('37-hq-data.js','HQM','HQB64');if(o.idx.hqbay.length>1){const P=pack(),bay=cut(o.bin,o.idx.hqbay[0]),n=bay.length/16,at=i=>[0,2,4].map(q=>bay.readInt16LE(i*16+q)/4096),par=new Map(),key=i=>at(i).map(v=>v.toFixed(3)).join(),f=a=>{while(par.get(a)!==a){par.set(a,par.get(par.get(a)));a=par.get(a)}return a};
 for(let i=0;i<n;i++)if(!par.has(key(i)))par.set(key(i),key(i));for(let i=0;i<n;i+=3){const a=f(key(i));for(const q of[1,2])par.set(f(key(i+q)),a)}
 const box=new Map();for(let i=0;i<n;i++){const r=f(key(i)),p=at(i),b=box.get(r)||[9,9,9,-9,-9,-9];for(let c=0;c<3;c++){b[c]=Math.min(b[c],p[c]);b[c+3]=Math.max(b[c+3],p[c])}box.set(r,b)}
 const gone=new Set([...box].filter(([,b])=>b[0]>2.03&&b[3]<3.375&&b[1]>-1.9&&b[4]<1.9&&b[2]>.15&&b[5]<2.72).map(e=>e[0])),keep=[];let d=0;for(let i=0;i<n;i+=3)if(gone.has(f(key(i))))d++;else keep.push(bay.subarray(i*16,i*16+48));console.log('old bench triangles removed',d,'of',n/3);
 for(const k in o.idx)o.idx[k]=o.idx[k].map((e,i)=>k==='hqbay'?(i?null:P.add(Buffer.concat(keep))):P.add(cut(o.bin,e))).filter(Boolean);o.s=o.s.replace('hqbay = bay, tool head','hqbay = bay (the workbench is in 69-fab-data.js)');save('37-hq-data.js','HQM','HQB64',o,o.idx,P.get())}else console.log('bench already out')}
const face=Buffer.alloc(96);[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,-.5],[.5,.5],[-.5,.5]].forEach(([x,z],i)=>{const o=i*16;face.writeInt16LE(x*8192,o);face.writeInt16LE(z*8192,o+4);face.writeInt8(-127,o+9);face.writeUInt16LE((x+.5)*65535,o+12);face.writeUInt16LE((z+.5)*65535,o+14)});
fs.writeFileSync(js('69-fab-data.js'),`// workbench, arms and machine screens, made in Blender by models/fab: 16 bytes per corner, metres; and one flat screen face\nconst FABM=${JSON.stringify(J('fab.json'))},FABB64="${B('fab.bin').toString('base64')}";\nconst SCRM={"face":[0,6]},SCRB64="${face.toString('base64')}";\n`);
