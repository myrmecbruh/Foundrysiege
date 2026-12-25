// ---------- zapper sounds (sound batch 1) ----------
// Only listens: wraps the zapper's own functions and never changes what they do.
const ZS={kind:'',t:-9,foe:null,ore:null,n:0,poseT:-9,cabT:-9,tool:'',tap:-1,as:0,act:null,weld:false,clk:0};
const zsNow=()=>performance.now()/1000;
// what fire() used the zapper for, told by its own call to zapFire(kind, distance). A finger press on a machine is a tap, not a shot
const _zsZap=zapFire;zapFire=function(kind,dist){const f0=ZP.ft;ZP.ft=null;const r=_zsZap(kind,dist),press=ZP.ft===null;if(press)ZP.ft=f0;if(r&&press){if(typeof CLK!=='undefined'&&CLK.t0!==ZS.clk){ZS.clk=CLK.t0;snd('z_tap',{vol:1.6})}ZS.press=true}else{ZS.kind=kind;ZS.d=dist;ZS.t=zsNow()}return r};
const _zsHurt=hurt;hurt=function(t,d){if(ZS.firing)ZS.foe=t;return _zsHurt.apply(this,arguments)};
const _zsFire=fire;fire=function(){ZS.firing=true;ZS.foe=null;ZS.press=false;ZS.d=40;const h0=mineHits;let nd=null;if(aim.hit&&!aim.b)nd=nodes.find(n=>Math.abs(n[0]-aim.cell[0])<=1&&Math.abs(n[1]-aim.cell[1])<=1&&ore.get(n[1]*W+n[0]));
 const o=nd?ore.get(nd[1]*W+nd[0]).t:null,p=aim.hit?aim.p.slice():null;try{_zsFire.apply(this,arguments)}finally{ZS.firing=false}
 if(ZS.press)return;const f=fwd(),e=eye(),at=[e[0]+f[0]*ZS.d,e[1]+f[1]*ZS.d,e[2]+f[2]*ZS.d];at[1]-=gY(at[0],at[2]);
 if(ZS.kind==='shoot'){snd('z_shot');if(ZS.foe)snd(ZS.foe.nest?'z_hit_fab':'z_hit_drone',{at});else if(ZS.d<39.9){const q=typeof ZH!=='undefined'&&ZH.surf,n=q==='soil'?'z_hit_soil':q==='rock'||q==='ore'?'z_hit_rock':q==='plant'?'z_hit_plant':'z_hit_hard';snd(SFX[n]?n:'z_hit_hard',{at})}}
 else if(ZS.kind==='mine'&&o){if(SFX['z_chip_'+o])snd('z_chip_'+o,{at:p});if(h0===2&&mineHits===0)snd('z_ore')}};
const _zsGo=zapGo;zapGo=function(p){_zsGo(p);const n=zsNow(),k=p==='hand'?'idle':p;if(started&&n-ZS.poseT>.22&&SFX['z_pose_'+k]){ZS.poseT=n;snd('z_pose_'+k)}};
const zsCable=v=>{const n=zsNow();if(n-ZS.cabT<.9)return;ZS.cabT=n;snd('z_cable',{vol:v})};
const _zsTool=setTool;setTool=function(t){const was=tool;_zsTool(t);if(started&&was!==tool)zsCable(1)};
// beams: a loop runs while the last zap is fresh. A zap comes every .17 s, so .45 s without one means the aim slipped off; shorter, and a stutter chops the weld sound
function zsFrame(){const live=started&&!over&&!paused&&P.dead<=0&&tool==='gun'&&acting,on=live&&zsNow()-ZS.t<.45,w=on&&ZS.kind==='weld',m=on&&ZS.kind==='mine';
 if(w!==ZS.weld){ZS.weld=w;snd(w?'z_weld_on':'z_weld_off')}sndLoop('weld','z_weld',w);sndLoop('mine','z_mine',m);
 if(ZP.lag!==undefined&&Math.abs(ZP.lag)>.55&&P.dead<=0)zsCable(Math.min(1.3,.5+Math.abs(ZP.lag)));
 // the waiting hand: one quiet tick as each finger comes down (same timing as zTap in 43-zapper.js)
 const a=ZP.act;if(a!==ZS.act){ZS.act=a;ZS.as=a?a.s:0}else if(a&&ZP.pose==='hand'&&a.s>ZS.as){for(let i=0;i<a.n;i++)for(let k=0;k<3;k++){const h=i*.5+k*.11+.12;if(ZS.as<h&&a.s>=h)snd('z_tap',{vol:.55+.15*k})}ZS.as=a.s}}
const _zsRender=render;render=function(T,rdt){_zsRender(T,rdt);try{zsFrame()}catch(e){}};
