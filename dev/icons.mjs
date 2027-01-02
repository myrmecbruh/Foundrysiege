// draws every frame shape and module with the game's own shader into tx/icons.webp (8 per row, order of BM_ICON). Open the game with ?all, or late models are missing.
// A third argument, names with commas, draws only those and leaves the other cells empty, to paste over the sheet there is
import fs from 'node:fs';
export default async({ev,sl,rest})=>{await ev(`localStorage.setItem('fs-tut','skip');$('go').click()`);for(let i=0;i<60&&await ev('Object.keys(TXR.tex).length')<27;i++)await sl(300);
const u=await ev(`(()=>{paused=true;CAM.on=false;const N=640,O=160,list=BM_ICON,cols=8,rows=Math.ceil(list.length/cols),sh=document.createElement('canvas');sh.width=cols*O;sh.height=rows*O;const sc=sh.getContext('2d');sc.imageSmoothingQuality='high';
const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,null);const d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,N,N);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
const tmp=document.createElement('canvas');tmp.width=tmp.height=N;const tc=tmp.getContext('2d'),u=TXR.u;
const only=${JSON.stringify(rest[2]||'')};list.forEach((k,n)=>{if(only?!only.split(',').includes(k):k!=='mpole'&&!FR[k]&&k!=='pipe'&&k!=='lift'&&!TXV[k]){if(!only)console.warn('no picture for '+k);return}let dim,draws=[];if(k==='mpole'){dim=[1,1,4.25];draws.push([PLN.pole,plMx(.5,.5)])}
else if(FR[k]){const{L,H}=FR[k];dim=[2,L*2,H*2];for(let h=0;h<H;h++)for(let j=0;j<L;j++)for(const s of['0','1'])if(s==='0'||!h)draws.push(['frame'+s,[1,0,0,0,0,1,0,1,0,0,h*2,j*2]])}
else if(k==='pipe'){dim=[1.7,1,.5];draws.push([FLK.p_elbow,[1,0,0,0,0,1,0,1,0,.2,0,.5]],[FLK.p_str,[1,0,0,0,0,1,0,1,0,1.2,0,.5]])}
// the Conveyor lift: rails, blades and head as they stand at a port 2 m up, moved into the picture's corner
else if(k==='lift'){dim=[1,.75,2.45];const _p=txPut,_l=lfPiece,b={x:0,y:0,up:0,t:'fr5',fw:1,fh:1,mods:[]},m={k:'out',vx:[[0,1,2]],face:1,lift:2},l=portLane(b,m);txPut=(q,B)=>draws.push([q,B.slice()]);lfPiece=(q,B)=>{if(B[10]<1.9)draws.push([q,B.slice()])};TXG=1;try{lfDraw(b,m,0)}finally{txPut=_p;lfPiece=_l;TXG=0}
 for(const d of draws){d[1][9]-=l[0];d[1][11]-=l[1]-.1}}
else{const key=txName(k),v=TXV[k];dim=[0,1,2].map(i=>Math.max(...v.map(c=>c[i]))+1);for(const s of k==='lab'?['0','1','2','3']:['0','1'])if(TXR.vao[key+s])draws.push([key+s,[1,0,0,0,0,1,0,1,0,0,0,0]]);
 if(k==='works')draws[1][1]=wkRotor(draws[1][1]);
 // parts that are put together in code: solar panel open, turbine with its blades out, access port half open (99-sunwind.js, 99-access.js)
 const I=[1,0,0,0,0,1,0,1,0,0,0,0],add=(q,B)=>draws.push([q,B]);if(k==='solar'){dim[2]=3.1;draws[1][1]=weaSolar(I,1,-.3,.25,add)}if(k==='wind')draws[1][1]=weaDrum(I,.2,1,add);if(k==='access')draws[1][1]=accVisor(I,.6);if(k==='pump')draws[1][1]=accBeam(I,0,false);
 if(k==='drill'){draws.length=1;tcParts([1,0,0,0,0,1,0,1,0,1,TRC.IN,1],0,(q,B)=>draws.push([q,B]))}
 // the ones that rise out of their frame (99-popup.js) are shown out, the Drone bay with its drone on it
 if(PU.N[k]){draws=[];dim[2]+={radar:1.25,dish:.75,bay:.95}[k]||PU.up[k];const _p=txPut,_u=puP;txPut=(q,B)=>draws.push([q,B.slice()]);puP=()=>1;TXG=1;try{puDraw({x:0,y:0,cx:1,cy:1,up:0,t:'fr1',fw:1,fh:1,mods:[],st:{},npf:0},{k,vx:v,_a:${+(rest[1]||3.9)}},0,[1,0,0,0],true)}finally{txPut=_p;puP=_u;TXG=0}}}
// camera: from the front (far y) right, above; ortho
const c=[dim[0]/2,dim[2]/2,dim[1]/2],yaw=.62,pit=.5,F=[-Math.sin(yaw)*Math.cos(pit),-Math.sin(pit),-Math.cos(yaw)*Math.cos(pit)],R=[Math.cos(yaw),0,-Math.sin(yaw)],U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
let m=0;for(let i=0;i<8;i++){const p=[(i&1?1:-1)*dim[0]/2,(i&2?1:-1)*dim[2]/2,(i&4?1:-1)*dim[1]/2];m=Math.max(m,Math.abs(dt(p,R)),Math.abs(dt(p,U)))}m*=1.04;
const V=new Float32Array([R[0]/m,U[0]/m,F[0]/60,0,R[1]/m,U[1]/m,F[1]/60,0,R[2]/m,U[2]/m,F[2]/60,0,-dt(c,R)/m,-dt(c,U)/m,-dt(c,F)/60,1]);
gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,N,N);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(TXR.P);gl.uniformMatrix4fv(u.uVP,false,V);gl.uniform3f(u.uL,.25,.75,.62);gl.uniform3f(u.uLC,1.1,1.07,1.0);gl.uniform3f(u.uCam,c[0]-F[0]*30,c[1]-F[1]*30,c[2]-F[2]*30);gl.uniform3f(u.uFog,.5,.5,.5);gl.uniform3f(u.uSky,.75,.8,.9);gl.uniform3f(u.uGnd,.4,.38,.36);gl.uniform1f(u.uFD,0);gl.uniform1i(u.uC,7);gl.uniform1i(u.uNr,8);gl.uniform1i(u.uM,9);
for(const[key,A]of draws){const v=TXR.vao[key],tt=TXR.tex[key.slice(0,-1)];if(!v)continue;tt.forEach((x,i)=>{gl.activeTexture(gl.TEXTURE7+i);gl.bindTexture(gl.TEXTURE_2D,x)});TXR.q={};txPut(key,A,1.15,1,0,2);gl.bindVertexArray(v[0]);gl.bindBuffer(gl.ARRAY_BUFFER,TXR.ib);gl.bufferData(gl.ARRAY_BUFFER,TXR.q[key].a.subarray(0,20),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,v[1],1)}
const px=new Uint8Array(N*N*4);gl.readPixels(0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,px);const im=tc.createImageData(N,N);for(let y=0;y<N;y++)im.data.set(px.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4);tc.putImageData(im,0,0);sc.drawImage(tmp,(n%cols)*O,(n/cols|0)*O,O,O)});
TXR.q={};gl.bindVertexArray(null);return list.length+'|'+sh.toDataURL('image/webp',.9)})()`);
if(!String(u).includes('|data')){console.log(u);return}const[n,x]=u.split('|');fs.writeFileSync(rest[0],Buffer.from(x.split(',')[1],'base64'));console.log(n,fs.statSync(rest[0]).size)};
