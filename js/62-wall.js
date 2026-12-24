// ---------- the wall (v1.69) ----------
// Sloped steel wall clad in big overlapping plates, red defence panels in the trim (user's mix of options A and C). Meshes: 61-wall-data.js, pictures: tx/wall_*,
// made in Blender by models/wall. A tile's shape follows the walls next to it, so runs, corners and crossings close up. Looks only: size, health and cost are unchanged.
const WLK={},WLT=[]; // shape -> drawing key; neighbour pattern (bit d = a wall in direction d) -> every [shape, quarter turns] that fits it
{const base={post:0,end:1,corner:3,run:5,run2:5,tee:7,cross:15},R=[[1,0],[0,-1],[-1,0],[0,1]]; // model +x, +y, -x, -y in map directions at no turn
 for(const k in base)for(let r=0;r<4;r++){let m=0;for(let j=0;j<4;j++)if(base[k]>>j&1)for(let d=0;d<4;d++){const[x,y]=R[j],[c,s]=[[1,0],[0,1],[-1,0],[0,-1]][r];if(DX[d]===x*c-y*s&&DY[d]===x*s+y*c)m|=1<<d}(WLT[m]=WLT[m]||[]).push([k,r])}}
const wlAt=(x,y)=>{const n=grid.get(y*W+x);return!!n&&n.t==='wall'};
// the shape and turn that fit the walls standing next to b now
function wlFit(b){let m=0;for(let d=0;d<4;d++)if(wlAt(Math.floor(b.cx)+DX[d],Math.floor(b.cy)+DY[d]))m|=1<<d;const o=WLT[m],[k,r]=o[mod(Math.floor(b.cx)*7+Math.floor(b.cy)*13,o.length)];return[k,r]}
function wall3(b){if(!txOK('wall'))return;const[k,r]=wlFit(b),c=[1,0,-1,0][r],s=[0,1,0,-1][r];
 TXG=GH?txTint(GH,GH[3]+.2):b.ghost?txTint([.45,.85,1],.25+.35*(b.wp||0)):0;txPut(WLK[k],[c,0,s,s,0,-c,0,1,0,b.cx*S,0,b.cy*S],1,0,b.hit>0?.55:0,0);TXG=0}
try{if(gl&&TXR.P)setInit('wall',WLM,WLB64,WLK,'wall')}catch(e){console.error('wall model off:',e)}

// ---- destroyed wall (v1.86): torn-apart tiles, 78-wall-wreck-data.js, drawn by wreck3 in 58-wrecks.js with the wall's own pictures ----
// key 'wall' + capital letter, so txDraw finds the wall's pictures. A tile keeps the shape it had when it fell (b.wlf).
const WWK={};
function wallWreck(w){const b=w.src;if(!txOK('wall'))return null;let[k,r]=b.wlf||['post',0];if(k==='run2')k='run';const v=hash(w.x*31+w.y*17)<.5&&WWK[k+'B']?'B':'A',c=[1,0,-1,0][r],s=[0,1,0,-1][r],x=b.cx*S,z=b.cy*S;
 return{P:[[WWK[k+v],[c,0,s,s,0,-c,0,1,0,x,0,z],3]],E:[[x,.45,z,.3]],small:.3}}
{const _d=destroy;destroy=function(b){if(b.t==='wall'&&!b.dead)b.wlf=wlFit(b);return _d.apply(this,arguments)}}
try{if(gl&&TXR.P)txLateJs('js/78-wall-wreck-data.js',()=>{const raw=atob(WWB64),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,u8,gl.STATIC_DRAW);
 Object.keys(WWM).forEach((k,i)=>{WWK[k]='wall'+String.fromCharCode(65+i);TXR.vao[WWK[k]]=[txVao(vb,WWM[k][0]),WWM[k][1]]})})}catch(e){console.error('wall wreck model off:',e)}
