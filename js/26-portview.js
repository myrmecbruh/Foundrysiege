// ---------- port preview: show where belts connect to a frame's input / output ports ----------
// Drawn on the lane in front of each port: a pad, a post and arrows floating above the grass — blue into the frame (input), yellow out (output).
// Pad turns green when a belt there already points the right way, red when a belt points the wrong way.
// Shown on the placement preview, on unwelded ghost frames, and on every nearby frame while the Conveyor tool is held.
function portPreview(b,T){if(!b||!b.mods)return;const G0=GH;GH=null;const ph=(T*1.2)%1;
 for(const m of b.mods){if(m.k!=='in'&&m.k!=='out')continue;if(!(m.face>=0&&m.face<4))continue;const out=m.k==='out',[lx,ly]=portLane(b,m);
  if(lx<0||ly<0||lx>=LW||ly>=LH)continue;const occ=laneAt(lx,ly),dd=out?m.face:(m.face+2)%4;
  let col=out?C.yel:C.inport,a=.32;if(occ&&occ!==b){if(occ.t==='belt'){const good=out?occ.d!==(m.face+2)%4:occ.d===dd;col=good?[.35,1,.45]:[1,.3,.25];a=.45}else if(!FR[occ.t]&&occ!==hq){col=[1,.3,.25];a=.45}}
  const cx=lx+.5,cz=ly+.5,yaw=-dd*PI/2;put('boxc',cx,.05,cz,0,0,0,.88,.04,.88,col,a,true);
  const ay=1.5;for(let k=0;k<2;k++){const o=((k*.5+ph)%1-.5)*.9;put('chev',cx+DX[dd]*o,ay,cz+DY[dd]*o,yaw,0,0,.85,.1,.85,col,.95,true)}
  put('boxc',cx,ay/2,cz,0,0,0,.06,ay,.06,col,.5,true)}
 GH=G0}
function portPreviewAll(T){const pv=tool==='belt';for(const b of blds){if(b.dead||!b.mods||!(b.ghost||pv||b.mods.some(m=>m.ghost&&(m.k==='in'||m.k==='out'))))continue;if(Math.hypot(b.cx*S-P.x,b.cy*S-P.z)>60)continue;portPreview(b,T)}}
