let GSTYLE=+(new URLSearchParams(location.search).get('ground')??GRD.on),splatTex=null;
// ---------- render ----------
function render(T,rdt){if(!gl)return;bloomBegin();camMat();dlPick(T,rdt);const th=threat(),k=Math.min(1,th/80);
 const SKY=skyState(time),fog=lerp3(SKY.hor,[SKY.hor[0]*.7+.08,SKY.hor[1]*.75+.1,SKY.hor[2]*.4+.02],k),fd=VIS.fog?.0055+Math.min(th,150)*.00012:0.;
 gl.viewport(0,0,gc.width,gc.height);gl.clearColor(fog[0],fog[1],fog[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 {const c=Math.cos(P.yaw),s_=Math.sin(P.yaw),cp=Math.cos(P.pitch),sp=Math.sin(P.pitch),t=Math.tan(35*PI/180);gl.useProgram(skyP);gl.depthMask(false);
  gl.uniform3f(skyU.uR,c,0,-s_);gl.uniform3f(skyU.uUp,s_*sp,cp,c*sp);gl.uniform3f(skyU.uF,-s_*cp,sp,-c*cp);gl.uniform2f(skyU.uTan,t*VW/VH,t);
  for(const kk of['sun','m1','m2','m3'])gl.uniform3fv(skyU[{sun:'uSun',m1:'uM1',m2:'uM2',m3:'uM3'}[kk]],SKY[kk]);gl.uniform3fv(skyU.uHor,SKY.hor);gl.uniform3fv(skyU.uZen,lerp3(SKY.zen,[.15,.2,.08],k*.5));gl.uniform3fv(skyU.uFogC,fog);
  gl.uniform1f(skyU.uT,time);gl.uniform1f(skyU.uDay,SKY.day);gl.uniform1f(skyU.uFogK,VIS.fog?.85:0);gl.uniform1f(skyU.uLandOK,landOK);gl.uniform1i(skyU.uLand,3);gl.bindVertexArray(skyVAO);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true)}
 let SG;gl.useProgram(prog);gl.uniformMatrix4fv(U.uVP,false,VP);const L=SKY.L;gl.uniform3f(U.uL,L[0],Math.max(.05,L[1]),L[2]);gl.uniform3fv(U.uLC,SKY.LC.map(x=>x*(1-k*.3)));
 gl.uniform3fv(U.uCam,eye());gl.uniform3fv(U.uFog,fog);{const amb=.35+.65*SKY.day;SG=[[Math.max(.12,SKY.zen[0]*1.4+.1*amb),Math.max(.14,SKY.zen[1]*1.3+.1*amb),Math.max(.2,SKY.zen[2]*1.2+.1*amb)],[.3*amb+.06,.27*amb+.06,.24*amb+.08]];gl.uniform3fv(U.uSky,SG[0]);gl.uniform3fv(U.uGnd,SG[1])}gl.uniform1f(U.uFD,fd);gl.uniform1f(U.uRB,DBG.rb);gl.uniform1f(U.uRS,DBG.rs);gl.uniform1f(U.uMA,DBG.ma);gl.uniform1f(U.uMS,DBG.ms);gl.uniform1f(U.uMF,DBG.mf);gl.uniform1f(U.uEW,DBG.ew);gl.uniform1f(U.uES,DBG.es);gl.uniform1f(U.uWA,DBG.wa);gl.uniform1f(U.uTm,T*BS/2);gl.uniform1f(U.uWire,VIS.wire);gl.uniform1f(U.uBump,VIS.bump);gl.uniform1f(U.uWL,DBG.wl);gl.uniform1f(U.uTr,0);dlSet(U);
 for(const key in BT)BT[key].n=0;LAYER='';GH=null;
 if(!grid){bloomEnd(T);return}
 groundTick();
const WHITE=[1,1,1],near=(x,z,r)=>(x-P.x)**2+(z-P.z)**2<(r||190)**2;
 put('box',P.x,-.6,P.z,0,0,0,1200,.55,1200,C.out,0);
 for(const r of rocksL)if(near(r[0],r[1]))put('rock'+r[5]+(near(r[0],r[1],MINLOD)?'':'_l'),r[0],0,r[1],r[4],r[7],r[6],r[2],r[3],r[2]*.9,r[8],0);
 for(const n of nodes){const o=ore.get(n[1]*W+n[0]);if(!o)continue;const i=nI(n),x=(n[0]+.5)*S,z=(n[1]+.5)*S;if(!near(x,z,170))continue;const mk_='m_'+o.t,under=1;for(let j=0;j<3;j++){const sc=(j?1.7:3.4)*(.85+hash(i*37+j)*.3)*under,a=j/3*6.28+hash(i+j)*2,rr=(j?1.6+hash(i*41+j)*.6:0)*under;put(mk_+((i+j)%3),x+Math.cos(a)*rr,0,z+Math.sin(a)*rr,hash(i*43+j)*6.283,(hash(i*47+j)-.5)*.2,(hash(i*53+j)-.5)*.2,sc,sc,sc,WHITE,0)}}
 drawCables();for(const b of blds){if(b.t==='belt')b.cv=curveOf(b);if(b!==hq&&!near(b.cx*S,b.cy*S))continue;if(b.ghost){GH=[.45,.85,1,.15+.2*b.wp];bld3(b,T);GH=null;continue}bld3(b,T);}
 for(const b of blds)if(b.t==='junc'&&near(b.cx*S,b.cy*S,80))for(const l of b.ln)if(l)item3(l.it,(b.cx+DX[l.d]*(l.p-.5)/2)*S,(b.cy+DY[l.d]*(l.p-.5)/2)*S,txOK('junc')?.3:.56,l.iv,[DX[l.d],DY[l.d]]);
 for(const b of blds)if((b.t==='belt'||b.t==='split')&&b.it&&near(b.cx*S,b.cy*S,80)){if(b.t==='belt'&&portItem(b))continue;const q=b.t==='belt'?beltPtV(b,b.p):[b.cx,b.cy];item3(b.it,q[0]*S,q[1]*S,b.t==='belt'?.25:txOK('router')?.62:.5,b.iv,itDir(b))}
 const RU=C.rust,CH=C.char;for(const w of new Set(wrecks.values())){const x=(w.x+w.fw/2)*S,z=(w.y+w.fh/2)*S;if(!near(x,z))continue;if(typeof wreck3==='function'&&wreck3(w,T,rdt))continue;at(x,z,0);const i=w.x*977+w.y,bw=w.fw>1||w.fh>1,A=w.fw*S-(bw?2*INSET:0),B=w.fh*S-(bw?2*INSET:0),mn=Math.min(A,B);
  if(BELTY[w.of]){pt('box',0,0,0,A*.9,.1,B*.6,CH);pt('box',.3,.08,.2,.5,.12,.3,RU,0,.6)}
  else{pt('box',0,0,0,A,.3,B,CH);const n=4+Math.min(14,w.fw*w.fh);for(let k=0;k<n;k++){const h=hash(i*41+k),g=hash(i*43+k),sz=.5+h*mn*.25;pt('box',(h-.5)*A*.8,.25,(g-.5)*B*.8,sz,.3+g*mn*.25,sz*.8,k%2?RU:CH,0,h*6,(g-.5)*.8,(h-.5)*.6)}pt('box',0,.5,0,.4,.4,.4,C.glow,.5+Math.sin(T*3+i)*.4)}
  if(!paused&&Math.random()<rdt*.6)fx.push({k:'p',x:w.x+w.fw/2,y:w.y+w.fh/2,h:1,vx:(Math.random()-.5)*.1,vy:(Math.random()-.5)*.1,vh:1.2,t:3,t0:3,c:C.char,s:.6,g:0,sm:1})}
 const hot3=hotNests(),blink=Math.floor(performance.now()/350)%2;for(const n of hot3){put('boxc',n.cx*S,30,n.cy*S,0,0,0,1.2,60,1.2,blink?[1,.2,.15]:[1,.8,.2],blink?.55:.3,true);put('ring',n.cx*S,.05,n.cy*S,T,0,0,7,.1,7,[1,.25,.2],blink?.7:.35,true)}
 for(const n of nests)fab3(n,T,rdt);
 for(const e of enemies)if(near(e.x*S,e.y*S))enemy3(e,T);
 for(const f of fx){if(f.k==='p'){const a=f.t/f.t0;if(f.sm){const s=f.s*(1+(1-a)*3);put('sph',f.x*S,f.h,f.y*S,0,0,0,s,s,s,f.c,a*.35,true)}else put('boxc',f.x*S,f.h,f.y*S,f.t*9,f.t*7,0,f.s,f.s,f.s,f.c,.8)}
  else{const a=f.a,b=f.b,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],h=Math.hypot(dx,dz),l=Math.hypot(h,dy);put('boxc',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.atan2(-dz,dx),Math.atan2(dy,h),0,l,f.w,f.w,f.c,1)}}
 if(typeof zhDraw==='function')zhDraw(T);
 if(started&&!over&&P.dead<=0){
  portPreviewAll(T);if(tool==='module')modPreview();
  if(DEF[tool]){const sp=spec();if(sp){const c=curCell()||[sp.x,sp.y],ex=BELTY[tool]?laneAt(c[0]*2,c[1]*2):cellB(c[0],c[1]),swap=(tool==='split'||tool==='junc')&&ex&&ex.t==='belt',bad=swap?null:canPlace(tool,sp.x,sp.y,sp.d),ok=!bad||(tool==='belt'&&ex&&ex.t==='belt')||(swap&&afford(DEF[tool].cost));
   GH=ok?[.4,1,.5,.38]:[1,.3,.25,.38];const g=PRESET[tool]?prevFrame(tool,sp.x,sp.y,sp.d):mk(tool,sp.x,sp.y,swap?ex.d:sp.d);if(tool==='turret')g.ang=sp.d*PI/2;bld3(g,T);GH=null;if(g.mods)portPreview(g,T);
   const gm=k=>g.mods&&g.mods.some(m=>m.k===k),R=gm('gun')?TUR.gun.R:gm('arc')?TUR.arc.R:0;if(R)put('ring',g.cx*S,.03,g.cy*S,0,0,0,R*S,.06,R*S,[1,.8,.3],.5,true)}}
  else if((tool==='del'||tool==='inspect')&&aim.hit){const b=aim.b||aim.w;if(b&&!(b===hq&&hqIn(2))){const md=tool==='del'&&aim.b?delMod(aim.b):null;if(md){const lo=[0,1,2].map(i=>Math.min(...md.vx.map(v=>v[i]))),hi=[0,1,2].map(i=>Math.max(...md.vx.map(v=>v[i])));put('boxc',b.x*S+(lo[0]+hi[0]+1)/2,(lo[2]+hi[2]+1)/2+(b.up||0),b.y*S+(lo[1]+hi[1]+1)/2,0,0,0,hi[0]-lo[0]+1.1,hi[2]-lo[2]+1.1,hi[1]-lo[1]+1.1,[1,.25,.2],.3,true)}else{const fw=b.fw||1,fh=b.fh||1;put('box',(b.x+fw/2)*S,-.01,(b.y+fh/2)*S,0,0,0,fw*S+.15,(aim.b?BH[aim.b.t]+(aim.b.up||0):.8)+.15,fh*S+.15,tool==='del'?[1,.25,.2]:[1,.8,.3],.25,true)}}}}
 const sb=sel&&!sel.dead?sel:(tool==='inspect'&&aim.hit&&aim.b?aim.b:null);const hasM=k=>sb&&sb.mods&&sb.mods.some(m=>m.k===k&&!m.ghost);if(sb&&(sb===hq||hasM('gun')||hasM('arc'))){const R=sb===hq?TUR.hq.R:hasM('arc')?TUR.arc.R:TUR.gun.R;put('ring',sb.cx*S,.03,sb.cy*S,0,0,0,R*S,.06,R*S,[1,.8,.3],.45,true)}
 gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1f(U.uTex,1);gl.uniform1f(U.uVM,0);gl.uniform1f(U.uPl,0);gl.uniform1f(U.uMoss,0);const gU=GSTYLE>.5?UG:U;if(gU===UG){gl.useProgram(progG);dlSet(UG);gl.uniformMatrix4fv(UG.uVP,false,VP);gl.uniform3f(UG.uL,L[0],Math.max(.05,L[1]),L[2]);gl.uniform3fv(UG.uLC,SKY.LC.map(x=>x*(1-k*.3)));for(const u of['uCam','uFog'])gl.uniform3fv(UG[u],u==='uCam'?eye():fog);gl.uniform3fv(UG.uSky,SG[0]);gl.uniform3fv(UG.uGnd,SG[1]);gl.uniform1f(UG.uFD,fd);gl.uniform1f(UG.uBump,VIS.bump);gl.uniform1f(UG.uWire,VIS.wire);gl.uniform1f(UG.uES,DBG.es);gl.uniform1f(UG.uEW,DBG.ew);gl.uniform1f(UG.uWA,DBG.wa);gl.uniform1f(UG.uWL,DBG.wl);gl.uniform1i(UG.uS,0);gl.uniform1i(UG.uSp,14);gl.uniform4f(UG.uG0,1.1/GRD.cell,GRD.bump/33,GRD.tint/100,Math.max(.01,GRD.soft/100));gl.uniform4f(UG.uG1,GRD.rock/50,GRD.flora/50,GRD.ore/50,GRD.nod/100);gl.uniform4f(UG.uG2,Math.max(.05,GRD.patch)/28.6,GRD.myc/100,GRD.bright/100,GRD.sat/100);gl.uniform4f(UG.uG3,GRD.solo,GRD.warm/100,GRD.spec/100,GRD.gloss/100);} /* flush() leaves these set from the last batch (the zapper beam is a viewmodel batch, so firing made the ground flat for a frame) */put('ground',(Math.floor(P.x/CM)+.5)*CM,0,(Math.floor(P.z/CM)+.5)*CM,0,0,0,1,1,1,[1,1,1],0);const gb=BT['ground'];gb.n=1;{const M=MESH.ground;gl.bindVertexArray(M.vao);gl.bindBuffer(gl.ARRAY_BUFFER,IB);gl.bufferData(gl.ARRAY_BUFFER,gb.arr.subarray(0,20),gl.DYNAMIC_DRAW);gl.drawArrays?gl.drawArraysInstanced(gl.TRIANGLES,0,M.count,1):0}
 gl.useProgram(prog);gl.uniform1f(U.uTex,0);flush('',false);
 drawGrass(SKY,fog,fd,T);
 gl.enable(gl.BLEND);gl.depthMask(false);gl.uniform1f(U.uTr,1);flush('',true);gl.disable(gl.BLEND);gl.depthMask(true);gl.uniform1f(U.uTr,0);
 // viewmodel
 if(started&&P.dead<=0){gl.clear(gl.DEPTH_BUFFER_BIT);LAYER='vm';if(typeof zapDraw==='function')zapDraw(T);flush('vm',false);LAYER=''} // the zapper; the old block gun is gone (v1.65)
 bloomEnd(T);overlay(T)}
let flashT=0;
function overlay(T){oc.setTransform(pr,0,0,pr,0,0);oc.clearRect(0,0,VW,VH);if(!grid)return;
 for(const b of blds)if(b.hp<b.mhp&&!b.dead){const d=Math.hypot(b.cx*S-P.x,b.cy*S-P.z);if(d>70)continue;const q=proj(b.cx*S,BH[b.t]+(b.up||0)+1,b.cy*S);if(q)bar2(q[0],q[1],Math.min(90,26+b.fw*12),b.hp/b.mhp)}
 for(const b of blds)if(b.mods&&!b.ghost&&!b.dead&&b.mods.some(m=>m.ghost)){const d=Math.hypot(b.cx*S-P.x,b.cy*S-P.z);if(d>40)continue;const q=proj(b.cx*S,BH[b.t]+(b.up||0)+1.6,b.cy*S),n=b.mods.filter(m=>m.ghost).length,m=modNext(b);if(q){oc.font='11px system-ui';oc.textAlign='center';oc.fillStyle='#e8f6ff';oc.fillText(n+' module'+(n>1?'s':'')+' to weld · '+MOD[m.k].n+' '+Math.round(m.wp*100)+'%',q[0],q[1]-8)}}
 for(const b of blds)if(b.ghost&&!b.dead){const d=Math.hypot(b.cx*S-P.x,b.cy*S-P.z);if(d>60)continue;const q=proj(b.cx*S,BH[b.t]+(b.up||0)+1.6,b.cy*S);if(q){oc.fillStyle='#000a';oc.fillRect(q[0]-40,q[1]-4,80,8);oc.fillStyle=b.paid?'#5fd0ff':'#ffc24a';oc.fillRect(q[0]-40,q[1]-4,80*b.wp,8);oc.font='11px system-ui';oc.textAlign='center';oc.fillStyle='#e8f6ff';oc.fillText(b.paid?'Welding '+Math.round(b.wp*100)+'%':'Ghost: weld with the Zapper',q[0],q[1]-8)}}
 for(const e of enemies)if(e.hp<e.mhp){const q=proj(e.x*S,EH[e.t]+EN[e.t].k,e.y*S);if(q&&Math.hypot(e.x*S-P.x,e.y*S-P.z)<70)bar2(q[0],q[1],30,e.hp/e.mhp)}
 for(const n of nests){const q=proj(n.cx*S,4.5,n.cy*S);if(q&&Math.hypot(n.cx*S-P.x,n.cy*S-P.z)<100)bar2(q[0],q[1],60,n.hp/n.mhp)}
 if(started&&P.dead<=0){const cx=VW/2,cy=VH/2,sp=DEF[tool]?spec():null,bad=sp?canPlace(tool,sp.x,sp.y,sp.d):null;oc.strokeStyle=bad?'#ff7060':'#ffffffd0';oc.lineWidth=2;oc.beginPath();oc.moveTo(cx-9,cy);oc.lineTo(cx-3,cy);oc.moveTo(cx+3,cy);oc.lineTo(cx+9,cy);oc.moveTo(cx,cy-9);oc.lineTo(cx,cy-3);oc.moveTo(cx,cy+3);oc.lineTo(cx,cy+9);oc.stroke();
  if(aim.hit&&aim.w&&!aim.b){const w=aim.w,c2=DEF[w.of].cost,hc={};for(const k in c2)hc[k]=Math.ceil(c2[k]/2);rich(['Wreck of '+DEF[w.of].n+' · rebuild ',...Object.entries(hc).flatMap(([k,v])=>[v+'',{i:k},' ']),'· Disassemble salvages'],cx,cy+28)}
  if(flashT>0){oc.strokeStyle='#fff';oc.beginPath();oc.moveTo(cx-12,cy-12);oc.lineTo(cx-6,cy-6);oc.moveTo(cx+12,cy-12);oc.lineTo(cx+6,cy-6);oc.moveTo(cx-12,cy+12);oc.lineTo(cx-6,cy+6);oc.moveTo(cx+12,cy+12);oc.lineTo(cx+6,cy+6);oc.stroke()}}
 oc.font='bold 14px system-ui';oc.textAlign='center';for(const q of pops){const v=proj(q.x,q.y+(1-q.t)*1.2,q.z);if(v){oc.globalAlpha=q.t;oc.fillStyle='#ffe6a0';oc.fillText('+1',v[0]-9,v[1]);oc.drawImage(ICV[q.i],v[0]+2,v[1]-14,18,18);oc.globalAlpha=1}}oc.textAlign='left';
 if(enemies.length){oc.strokeStyle=`rgba(255,60,50,${.25+Math.sin(T*5)*.15})`;oc.lineWidth=4;oc.strokeRect(2,2,VW-4,VH-4)}
 if(P.hurtFx>0){const g=oc.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.3,VW/2,VH/2,Math.max(VW,VH)*.7);g.addColorStop(0,'#ff000000');g.addColorStop(1,`rgba(200,0,0,${P.hurtFx*.5})`);oc.fillStyle=g;oc.fillRect(0,0,VW,VH)}
 if(P.dead>0){oc.fillStyle='#300a0ab0';oc.fillRect(0,0,VW,VH);oc.fillStyle='#ffd0c8';oc.font='bold 22px system-ui';oc.textAlign='center';oc.fillText('Respawning in '+Math.ceil(P.dead)+'…',VW/2,VH/2);oc.textAlign='left'}
 for(const t of touches.values())if(t.kind==='joy'){oc.fillStyle='#ffffff18';oc.strokeStyle='#ffffff50';oc.lineWidth=2;oc.beginPath();oc.arc(t.sx,t.sy,50,0,7);oc.fill();oc.stroke();const dx=t.x-t.sx,dy=t.y-t.sy,l=Math.min(50,Math.hypot(dx,dy))/(Math.hypot(dx,dy)||1);oc.fillStyle='#f2b33daa';oc.beginPath();oc.arc(t.sx+dx*l,t.sy+dy*l,22,0,7);oc.fill()}}
function rich(parts,x,y,col){oc.font='12px system-ui';oc.textAlign='left';let w=0;for(const q of parts)w+=typeof q==='string'?oc.measureText(q).width:16;let px=x-w/2;oc.fillStyle='#000a';oc.fillRect(px-6,y-12,w+12,20);for(const q of parts){if(typeof q==='string'){oc.fillStyle=col||'#ffd9a0';oc.fillText(q,px,y+2);px+=oc.measureText(q).width}else{oc.drawImage(ICV[q.i],px,y-9,15,15);px+=16}}}
function bar2(x,y,w,f){oc.fillStyle='#000b';oc.fillRect(x-w/2,y,w,5);oc.fillStyle=f>.5?'#5ad16b':f>.25?'#ffc24a':'#ff5a4a';oc.fillRect(x-w/2,y,w*f,5)}
const mm=$('mm'),mc=mm.getContext('2d');
// only the fabricator that launches next blinks (v1.73): the one sending drones right now, else whichever comes first, the next raid or the next wave
function hotNests(){const live=n=>n&&nests.includes(n);let q=null;for(const s of spawnQ)if(live(s.n)&&(!q||s.at<q.at))q=s;
 const n=q?q.n:live(raidNest)&&threat()>40&&raidT<waveT?raidNest:(plan||[]).find(live);return new Set(n?[n]:[])}
function minimap(){if(!grid)return;const k=2,ox=Math.round(144-P.x/S*k),oy=Math.round(96-P.z/S*k); // 2 pixels a tile, you in the middle; everything below draws in world coordinates
 mc.setTransform(1,0,0,1,0,0);mc.fillStyle='#3a362c';mc.fillRect(0,0,288,192);mc.setTransform(1,0,0,1,ox,oy);
 for(let y=Math.floor(-oy/k/CS);y*CS*k<192-oy;y++)for(let x=Math.floor(-ox/k/CS);x*CS*k<288-ox;x++){const c=chunks.get(chK(x,y));if(c&&c.cv)mc.drawImage(c.cv,x*CS*k,y*CS*k,CS*k,CS*k)}
 mc.fillStyle='#00000030';mc.fillRect(-ox,-oy,288,192);
 for(const b of blds){mc.fillStyle=b===hq?'#f2b33d':BELTY[b.t]?'#8b95a3':b.t==='wall'?'#c9c5bd':b.mods&&b.mods.some(m=>(m.k==='gun'||m.k==='arc')&&!m.ghost)?'#7fe07a':b.ghost?'#5fa8ff80':'#5fa8ff';mc.fillRect(b.x*k,b.y*k,b.fw*k,b.fh*k)}
 mc.fillStyle='#7a2a1a';for(const w of new Set(wrecks.values()))mc.fillRect(w.x*k,w.y*k,w.fw*k,w.fh*k);
 for(const n of nodes){const o=ore.get(n[1]*W+n[0]);if(!o)continue;mc.fillStyle=o.t==='coal'?'#000':IT[o.t].c;mc.beginPath();mc.arc((n[0]+.5)*k,(n[1]+.5)*k,3.5,0,7);mc.fill();mc.strokeStyle='#fffa';mc.lineWidth=1;mc.stroke()}
 mc.fillStyle='#c25cff';for(const n of nests){mc.beginPath();mc.arc(n.cx*k,n.cy*k,5,0,7);mc.fill()}
 const hot=hotNests(),on=Math.floor(performance.now()/350)%2;for(const n of hot){mc.strokeStyle=on?'#ff3b2f':'#ffd23a';mc.lineWidth=3;mc.beginPath();mc.arc(n.cx*k,n.cy*k,on?11:8,0,7);mc.stroke();if(on){mc.fillStyle='#ff3b2f';mc.beginPath();mc.arc(n.cx*k,n.cy*k,5,0,7);mc.fill()}}
 mc.fillStyle='#ff4a3a';for(const e of enemies)mc.fillRect(e.x*k-2,e.y*k-2,4,4);
 const px=P.x/S*k,pz=P.z/S*k,f=fwd(),a=Math.atan2(f[2],f[0]);mc.save();mc.translate(px,pz);mc.rotate(a);mc.fillStyle='#fff';mc.beginPath();mc.moveTo(9,0);mc.lineTo(-6,-6);mc.lineTo(-6,6);mc.fill();mc.restore()}

