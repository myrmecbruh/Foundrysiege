// ---------- the drill's tricone bit: three cones roll over the rock while the bit turns, on a shaft of three sections that slide out of each other ----------
// [gospel] (user, Dec 28 and Jan 1): real tricone heads, "Drill head C with round studs like B". Meshes 68-tricone-data.js and tx/tricone_*, made in Blender by models/tricone.
// IN = height of the bit's foot in the module while it is drawn in, H = its height, J OFF NOSE Z0 = how a cone sits (as in tricone.py), ROLL = turns of a cone for one turn of the bit (minus: at the foot it stands still on the rock), FAR = metres from where cones lose their studs.
const TCK={},TRC={H:.7127,IN:.07,J:35*Math.PI/180,OFF:.022,NOSE:.062,Z0:.06176,ROLL:-1.5,FAR:24,SPIN:7};
// A*B for the 12 numbers of a placement: three axes, then the place
function tcMul(A,B){const R=new Array(12);for(let c=0;c<4;c++)for(let r=0;r<3;r++)R[c*3+r]=A[r]*B[c*3]+A[3+r]*B[c*3+1]+A[6+r]*B[c*3+2]+(c===3?A[9+r]:0);return R}
const tcRz=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,-s,c,0,0,0,1,0,0,0]};
TRC.C=[0,1,2].map(i=>{const s=Math.sin(TRC.J),c=Math.cos(TRC.J);return tcMul(tcRz(i*Math.PI*2/3),[s,0,-c,0,1,0,c,0,s,TRC.NOSE,TRC.OFF,TRC.Z0])});
// C = where the bit stands, already turned by a: put(key, placement) for its body and cones
function tcParts(C,a,put){put(TCK.b,C);const far=Math.hypot(C[9]-P.x,C[11]-P.z)>TRC.FAR,r=tcRz(a*TRC.ROLL);for(let i=0;i<3;i++)put(far?TCK.far:TCK['c'+i],tcMul(C,tcMul(TRC.C[i],r)))}
// how far down the bit goes to bite into the crystal under it; kept once the ore is gone
function drillDepth(b,m){if(m.dep)return m.dep;let top=0;for(const v of m.vx){const x=b.x+(v[0]>>1),y=b.y+(v[1]>>1);if(ore.get(y*W+x))top=Math.max(top,terrH((x+.5)*S,(y+.5)*S))}return m.dep=Math.max(.8,b.up-top+.45)}
function drillPose(b,m,A,T,on,pw,L){if(!txOK('tricone'))return null;const a=m.ko||!on?0:T*TRC.SPIN/* clockwise from above, like a real one */,C=txSpin(A,2,[1,1,0],a),put=(q,B)=>txPut(q,B,...L);if(!b.up||TXG){tcParts(txAdd(C,[1,1,TRC.IN]),a,put);return null}
 const D=drillDepth(b,m),dt=Math.min(.1,Math.max(0,T-(m._t??T)));m._t=T;const to=on||(pw&&m.ext>.5&&stN(b)>=b.fx.cap)?D:0;m.ext=m.ext===undefined?0:m.ext+Math.max(-.9*dt,Math.min(.9*dt,to-m.ext));
 const e=m.ext-(on&&m.ext>=D-.01?.06+.06*Math.sin(T*1.6):0);
 // section k hangs from inside the one above it and ends inside the next one, the last one in the bit's stub
 if(e>.05&&txOK('stilts'))for(let k=1;k<4;k++){const hi=.92-e*(k-1)/3,lo=TRC.IN+TRC.H-.12-e*k/3,B=txAdd(C,[1,1,lo]),s=(hi-lo)/.75;for(let i=6;i<9;i++)B[i]*=s;txPut(STK['t'+k],B,L[0],0,L[2],0)}
 tcParts(txAdd(C,[1,1,TRC.IN-e]),a,put);return null}
try{if(gl&&TXR.P)setInit('tricone',TRCM,TRCB64,TCK,'drill bit')}catch(e){console.error('drill bit off:',e)}
