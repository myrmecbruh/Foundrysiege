// ---------- port preview: show where belts connect to a frame's input / output ports ----------
// Drawn on the lane in front of each port: a sign with arrows riding along its sloping rail (portSign in 83-markers.js): blue, climbing into the frame (input), or yellow, sliding down out of it (output).
// Pad turns green when a belt there already points the right way, red when a belt points the wrong way.
// Shown on the placement preview, on unwelded ghost frames, and on every nearby frame while the Conveyor tool is held.
function portPreview(b,T){if(!b||!b.mods)return;const G0=GH;GH=null;
 for(const m of b.mods){if(m.k!=='in'&&m.k!=='out')continue;if(!(m.face>=0&&m.face<4))continue;const out=m.k==='out',[lx,ly]=portLane(b,m),h=portH(b,m);
  const occ=(out?laneIn:laneOut)(lx,ly,h),dd=out?m.face:(m.face+2)%4;
  let col=out?C.yel:C.inport;if(occ&&occ!==b){if(occ.t==='belt'){const good=out?occ.d!==(m.face+2)%4:occ.d===dd;col=good?[.35,1,.45]:[1,.3,.25]}else if(!FR[occ.t]&&occ!==hq){col=[1,.3,.25]}}
 portSign(lx+.5,ly+.5,dd,col,T,!!occ&&occ!==b,out,h)}
 GH=G0}
function portPreviewAll(T){const pv=tool==='belt'||VMD.m==='belts';for(const b of blds){if(b.dead||!b.mods||!(b.ghost||pv||b.mods.some(m=>m.ghost&&(m.k==='in'||m.k==='out'))))continue;if(Math.hypot(b.cx*S-P.x,b.cy*S-P.z)>60)continue;portPreview(b,T)}}
