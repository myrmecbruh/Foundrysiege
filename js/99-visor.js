// ---------- the combat visor drops over your eyes in a fight ----------
// [gospel] (user, Jan 1): "combat visor drops on automatically when engaging enemies in combat, with visuals (glass dropping down over eyes, red lights on zapper)"; look A, the drop plate, picked on a card.
// It belongs to the Rangefinder [slop], which marks enemies and reads them out (99-gear.js). Nine pictures made in Blender (models/visor, frames.sh), 21:9, narrower screens see the middle. They load once you wear a Rangefinder.
// A fight [slop]: an enemy that is awake within VS.near metres, one under your Zapper's fire, or one that hurts you. VS.stay seconds after the last of it the visor goes up again.
const VS={near:16,stay:4,down:.34,up:.5,t:0,k:0,at:-1e9,im:null,cv:document.getElementById('vis'),last:-1,to:0};
VS.cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none';VS.cx=VS.cv.getContext('2d');
function vsLoad(){if(VS.im)return;VS.im=[];for(let i=1;i<10;i++){const m=new Image();m.src='tx/visor'+i+'.webp';VS.im.push(m)}}
const vsHas=()=>started&&!over&&!(P.dead>0)&&!OH.on&&!MP.open&&eqHas('range');
function vsFight(){const r=VS.near/S;for(const e of enemies)if(!e.dead&&!(e.gd&&!e.tr)&&e.bk!==1&&Math.abs(e.x-P.x/S)<r&&Math.hypot(e.x-P.x/S,e.y-P.z/S)<r)return true;return tool==='gun'&&ZS.firing&&!!enemyInFront()}
{const _h=hurtPlayer;hurtPlayer=function(d,e){const h=P.hp;const r=_h.apply(this,arguments);if(e&&P.hp<h)VS.at=performance.now();return r}}
function vsDraw(){const f=VS.k<=0?0:VS.k>=1?9:Math.max(1,Math.min(8,Math.round(VS.k*9))),c=VS.cv,g=gc.width/VW,w=Math.round(VW*g),h=Math.round(VH*g),key=f+','+w+','+h+(f?','+vsLip():'');if(key===VS.last)return;const m=f&&VS.im[f-1];if(f&&!(m.complete&&m.naturalWidth))return;VS.last=key;c.hidden=!f;if(!f)return;
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}VS.cx.clearRect(0,0,w,h);const y=vsLip()*g,s=y/(.955*m.naturalHeight),W_=Math.max(m.naturalWidth*s,w*1.02),H_=m.naturalHeight*s;VS.cx.drawImage(m,(w-W_)/2,0,W_,H_)}
// how far down the plate comes, in page pixels: its lip rests on the toolbar
function vsLip(){const b=$('bar'),t=b.offsetTop;return b.offsetHeight&&t>VH*.5?t:VH}
function vsStep(dt){const has=vsHas();if(has)vsLoad();else if(!VS.im)return;const n=performance.now();if((VS.t-=dt)<=0){VS.t=.15;if(has&&vsFight())VS.at=n}const to=has&&n-VS.at<VS.stay*1000?1:0;
 if(to!==VS.to){VS.to=to;VS.v=0;snd(to?'h_open':'h_shut',{rate:2.1,vol:.35})}
 if(to&&VS.k<1){VS.v=(VS.v||0)+dt;VS.k=Math.min(1,(VS.v/VS.down)**1.8);if(VS.k>=1)snd('d_plate',{vol:.5})}else if(!to&&VS.k>0)VS.k=Math.max(0,VS.k-dt/VS.up);
 ZP.red=VS.k;vsDraw()}
{const _o=overlay;let l=0;overlay=function(){_o.apply(this,arguments);const n=performance.now();try{vsStep(Math.min(.1,(n-l)/1000))}catch(e){if(!VS.err){VS.err=1;console.error('visor:',e)}}l=n}}
