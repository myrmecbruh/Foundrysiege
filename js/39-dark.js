// ---------- dark ports (v1.25) ----------
// The tunnel of every input and output fades to black over its first 42 cm: the port models in the shader of 32-textured.js, items in the
// shader of 07-gl.js (DK in 08-geom.js says where the mouth is). Items also keep moving until they are fully in the dark, and start there.
const PD={feed:[],last:0};
const PDEEP=.7; // metres behind the mouth where an item appears or vanishes
const pdMouth=(lx,ly,f)=>DX[f]?[-DX[f],lx+.5-DX[f]*.5]:[-2*DY[f],ly+.5-DY[f]*.5]; // lane in front of a port that faces f
const pdPort=(n,list,lx,ly,h=0)=>n&&!n.dead&&!n.ghost&&FR[n.t]&&n.fx?n.fx[list].find(m=>{if(m.lift||portH(n,m)!==h)return false;const l=portLane(n,m);return l[0]===lx&&l[1]===ly}):null; // an old lift draws its own items
// belt item next to a port; returns false if this belt touches none
function portItem(b){let o=null;for(const s of[2,1,3])if(!o&&(s===2||b.cv))o=pdPort(laneNb(b,(b.d+s)%4),'outs',b.lx,b.ly,evIn(b));
 const i=pdPort(laneNb(b,b.d),'ins',b.lx,b.ly,evOut(b));if(!o&&!i)return false;let x,z;
 if(!o){const q=beltPtV(b,b.p);x=q[0]*S;z=q[1]*S}
 else{const e=b.cv||!i?1:1.25,q=-PDEEP+b.p*(e+PDEEP);if(q>=0&&b.cv){const c=beltPt(b,q);x=c[0]*S;z=c[1]*S}else{x=b.lx+.5+DX[o.face]*(q-.5);z=b.ly+.5+DY[o.face]*(q-.5)}}
 DK=o&&(!i||b.p<.6)?pdMouth(b.lx,b.ly,o.face):pdMouth(b.lx,b.ly,i.face);item3(b.it,x,z,evY(b),b.iv,o&&(!b.cv||b.p<.4)?[DX[o.face],DY[o.face]]:itDir(b));DK=null;ITS=0;return true}
// an accepted item keeps gliding in for a moment (looks only, the frame already has it)
const _pdAccept=frameAccept;frameAccept=function(b,item,sx,sy){const r=_pdAccept(b,item,sx,sy);
 if(r&&PD.feed.length<80){const h=Math.max(0,IVH),m=pdPort(b,'ins',sx,sy,h),s=m&&laneOut(sx,sy,h);if(s&&BELTY[s.t])PD.feed.push({h,it:item,x:sx+.5-DX[m.face]*.5,z:sy+.5-DY[m.face]*.5,f:m.face,k:pdMouth(sx,sy,m.face),d:s.t==='belt'?.25:s.t==='split'?-.5:0})}return r};
const _pdCables=drawCables;drawCables=function(){_pdCables();const T=time,dt=paused?0:Math.max(0,Math.min(.1,T-PD.last));PD.last=T;if(!PD.feed.length)return;
 for(const f of PD.feed){f.d+=dt*BS*1.25;if((f.x-P.x)**2+(f.z-P.z)**2<6400){DK=f.k;item3(f.it,f.x-DX[f.f]*f.d,f.z-DY[f.f]*f.d,.25+f.h,undefined,[-DX[f.f],-DY[f.f]]);DK=null}}PD.feed=PD.feed.filter(f=>f.d<PDEEP)};
