// ---------- 3D models ----------
// ores ride as chunks broken off the minerals (41-minerals.js); iv = the item's own number (0-1), kept as it moves belt to belt, picks the chunk and its turn.
// They bump and rock with the distance travelled, so a stopped chunk sits still.
const ONE3=[1,1,1];function item3(it,x,z,y,iv){const c=COL[it];if((it==='io'||it==='co'||it==='coal')&&MESH['m_'+it+'k0']){const s=iv??.37,nm='m_'+it+'k'+((s*997|0)%CHUNKS),M=MESH[nm],sc=.36*(.9+.2*((s*7919)%1)),ph=(x+z)*4.2+s*50,bump=Math.max(0,Math.sin(ph*2.3))**8*.03;
  put(nm,x,y+M.lift*sc+bump+.005,z,s*6.283+.1*Math.sin(ph*.6),M.rest[0]+.1*Math.sin(ph*1.3+s*9)+bump*2,M.rest[1]+.1*Math.sin(ph*1.7+s*5),sc,sc,sc,ONE3,0);return}
 if(it==='io'||it==='co'||it==='coal')put('sph',x,y+.14,z,0,0,0,.34,.28,.34,c,0);else if(it==='am')put('cyl',x,y,z,0,0,0,.2,.42,.2,c,.25);else if(it==='ic')put('box',x,y,z,0,0,0,.44,.08,.44,c,.4);else put('box',x,y,z,0,0,0,.44,.14,.44,c,.08)}
// only the wall is still drawn here; belts, routers and junctions: 32-textured.js, HQ: 38-hq.js
function bld3(b,T){if(FR[b.t]){frame3(b,T);return}if(b.t!=='wall')return;const hc=c=>b.hit>0?C.hit:c;at(b.cx*S,b.cy*S,-b.d*PI/2);
 pt('box',0,0,0,1.98,3,1.98,hc(C.concrete));pt('box',0,2.7,0,2.02,.3,2.02,C.dark);pt('box',0,.4,0,2.02,.2,2.02,C.yel,.2);}
// enemies and fabricators are drawn by 34-enemies.js (the Blender models); the old block models are gone (v1.65)
function enemy3(e,T){}
function fab3(n,T,rdt){}

