// ---------- power connectors on the four roof corners of the Anvil (v3.64) ----------
// [gospel] (user, Dec 28 and Jan 1): "power connectors on each corner of Anvil"; the insulator post, "but only extends up when connected, otherwise retracts inside". [slop]: the two lids over it, the speed, the sound.
// Mesh 83-hqplug-data.js, pictures tx/hqplug_* (models/hqplug). Looks only: 82-cables.js picks the corner and the socket (HQ_PLUG, hqPlug), this raises the post where a cable hangs.
// HPL.t: how far each corner is, 0 = sunk and shut, 1 = up. Corners: 0 = +x +z, 1 = +x -z, 2 = -x +z, 3 = -x -z
const HPLK={},HPL={t:[0,0,0,0],hq:null,last:0,up:1.3,down:1.1,drop:1.26,hx:.335,hz:.22,lid:122*PI/180};
const hplE=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
// how far the post still is below its full height, metres
const hplSink=i=>HPL.drop*(1-hplE((HPL.t[i]-.25)/.75));
function hplStep(){const now=performance.now(),dt=paused?0:Math.min(.1,(now-HPL.last)/1000);HPL.last=now;const use=[0,0,0,0];for(const c of CB.on.values()){const o=c.A.hq?c.B:c.B.hq?c.A:null;if(o)use[hqCorner(o.p[0],o.p[1])]=1}
 if(HPL.hq!==hq){if(CB.hq!==hq)return;HPL.hq=hq;HPL.t=use.slice();return} // a loaded game starts with them as they belong
 for(let i=0;i<4;i++){const o=HPL.t[i],w=use[i];if(o===w)continue;HPL.t[i]=w?Math.min(1,o+dt/HPL.up):Math.max(0,o-dt/HPL.down);if(dt&&(w?o===0:o===1))snd(w?'h_open':'h_shut',{at:[hq.cx*S+(i>1?-1:1)*HQ_PLUG[0],6.3+gY(hq.cx*S,hq.cy*S),hq.cy*S+(i&1?-1:1)*HQ_PLUG[1]],vol:.3})}}
// the pieces of all four, in metres from the middle of the HQ: put(key, x, y and z column of the mesh, its place, lit)
function hplParts(T,put){for(let i=0;i<4;i++){const sx=i>1?-1:1,sz=i&1?-1:1,ox=sx*HQ_PLUG[0],oz=sz*HQ_PLUG[1],oy=6.02,X=[sx,0,0],Y=[0,0,sz],Z=[0,1,0],t=T[i],a=hplE(t/.4)*HPL.lid,c=Math.cos(a),s=Math.sin(a);
 put(HPLK.base,X,Y,Z,[ox,oy,oz],0);if(t>.25)put(HPLK.post,X,Y,Z,[ox,oy-HPL.drop*(1-hplE((t-.25)/.75)),oz],1);
 for(const k of[1,-1])put(HPLK.lid,[k*c*sx,-s,0],[0,0,k*sz],[k*s*sx,c,0],[ox+k*sx*HPL.hx,oy+HPL.hz,oz],0)}}
try{if(gl&&TXR.P)setInit('hqplug',HPLM,HPLB64,HPLK,'power connectors of the HQ')}catch(e){console.error('power connectors off:',e)}
{const _d=hqDraw;hqDraw=function(b){_d.apply(this,arguments);if(b!==hq||!HPLK.base)return;hplStep();if(!txOK('hqplug'))return;const ox=b.cx*S,oz=b.cy*S,hit=b.hit>0?.08:0;hplParts(HPL.t,(k,X,Y,Z,o,l)=>txPut(k,[...X,...Y,...Z,ox+o[0],o[1],oz+o[2]],1,l,hit,0))}}
