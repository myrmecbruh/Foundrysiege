// ---------- 3D models ----------
// ores ride as chunks broken off the minerals (41-minerals.js); iv = the item's own number (0-1), kept as it moves belt to belt, picks the chunk and its turn.
// They bump and rock with the distance travelled, so a stopped chunk sits still.
const ONE3=[1,1,1];function item3(it,x,z,y,iv,dir){const s=iv??.37,nm='m_'+it+'k'+((s*997|0)%CHUNKS),M=MESH[nm];if(!M){itPut(it,x,z,y,iv,dir);return} // crafted items: 60-items.js
 const sc=.36*(.9+.2*((s*7919)%1)),ph=(x+z)*4.2+s*50,bump=Math.max(0,Math.sin(ph*2.3))**8*.03;
 put(nm,x,y+M.lift*sc+bump+.005,z,s*6.283+.1*Math.sin(ph*.6),M.rest[0]+.1*Math.sin(ph*1.3+s*9)+bump*2,M.rest[1]+.1*Math.sin(ph*1.7+s*5),sc,sc,sc,ONE3,0)}
// belts, routers and junctions: 32-textured.js, HQ: 38-hq.js, wall: 62-wall.js
function bld3(b,T){if(FR[b.t])frame3(b,T);else if(b.t==='wall')wall3(b)}
// enemies and fabricators are drawn by 34-enemies.js (the Blender models); the old block models are gone (v1.65)
function enemy3(e,T){}
function fab3(n,T,rdt){}

