// ---------- the Rock bit on the Zapper: what a worn Drill head looks like (v2.86) ----------
// Look B [gospel] (picked by the user, Dec 26); how it sits on the tool is [slop]. Meshes: 99-equipment-data.js, pictures tx/eqbit_*, made by models/equipment (bit.py). Tool space as in 43-zapper.js.
// It rides on a telescope out of the core's bore, in place of the nozzles: drawn in it sits between the four arms; to mine, the arms open, it runs out past them and they close on its neck. Then it turns, and its three cones roll. The other beams leave from the jet in its middle.
const BIT={ok:false,X0:.72,OUT:3.5,e:0,a:0,w:0,last:0,on:false,
 // G = size of the bit; IDLE, MINE = how the arms stand round it and while it works: in two pairs, the wide gap toward your eye
 // place and lean of a cone: along x, out from the axis, degrees
 C:[1.3795,.6355,62],ROLL:-1.35,
 MINE:[30,15,13,0,-1.55,27],IDLE:[45,20,19,0,-1.55,0],MZ:6,G:1.3,was:null};
try{if(gl&&TXR.P&&typeof EQM!=='undefined'){setInit('eqbit',EQM,EQB64,ZP.key,'Rock bit');BIT.ok=true}}catch(e){console.error('Rock bit off:',e)}
{const _z=zapParts,NZ=/^noz/;
 zapParts=function(J,spin,hot,dr){const on=BIT.ok&&eqHas('mine')&&txOK('eqbit'),now=performance.now()/1000,dt=paused?0:Math.max(0,Math.min(.05,now-BIT.last));BIT.last=now;
  if(on!==BIT.on){BIT.on=on;BIT.was=BIT.was||[ZP.SH.mine,ZP.MZ.mine,ZP.SH.idle];ZP.SH.mine=on?BIT.MINE:BIT.was[0];ZP.MZ.mine=on?BIT.MZ:BIT.was[1];ZP.SH.idle=on?BIT.IDLE:BIT.was[2];BIT.e=0;if(ZP.pose==='mine'||ZP.pose==='idle')zapGo(ZP.pose)}
  if(!on)return _z(J,spin,hot,dr);
  const out=ZP.pose==='mine'&&ZP.t>.3;BIT.e=Math.max(0,Math.min(1,BIT.e+(out?dt:-dt)/.24));
  BIT.a=(BIT.a+ZP.w*dt)%2160;ZP.spin=0; // the bit turns, the ring with the arms holds still
  const r=_z(J,0,hot,(n,A,g,i)=>{if(!NZ.test(n))dr(n,A,g,i)}),x=BIT.OUT*zSm(BIT.e),h=zM(zT(BIT.X0+x,0,0),zR(0,BIT.a));for(let i=0;i<9;i++)h[i]*=BIT.G;
  dr('bsh1',zT(BIT.X0-1.86+x*.5,0,0));dr('bsh2',zT(BIT.X0-1.84+x,0,0));dr('bhead',h,ZP.pose==='mine'?1:hot);
  for(let k=0;k<3;k++)dr('bcone',zM(h,zM(zR(0,k*120),zM(zT(BIT.C[0],0,BIT.C[1]),zM(zR(1,BIT.C[2]),zR(0,BIT.a*BIT.ROLL))))));
  return r}}
