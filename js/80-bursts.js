// ---------- bursts: what flies off when something is hit, built or taken apart (v1.86) ----------
// Replaces the old tumbling cubes. Metal scraps come from Blender (79-scrap-data.js, models/bursts), sparks, dust and flashes are the Photoshop pictures of 64-zap-hits.js.
// burst(x, y, h, n, kind, spd): x, y in tiles, h in metres, n = how much, spd = how fast it flies (m/s).
const BU_STEEL=[[.42,.43,.45],[.3,.31,.33],[.22,.22,.23],[.46,.44,.4]];
function buScraps(p,n,spd,sz,hot){for(let i=0;i<n;i++){const c=BU_STEEL[zhR()*4|0],k=hot?.45:1;zhBit('hfx_scrap'+(zhR()*7|0),p.map(v=>v+zhV(.4)),[zhV(spd*1.4),1+zhR()*spd,zhV(spd*1.4)],sz*(.6+zhR()*.9),c.map(v=>v*k),1.5+zhR()*1.3,hot&&zhR()<.6?.55:0)}}
function buDust(p,n,s,c,a){const d=.22+.78*(EF.day??1);for(let i=0;i<n;i++)zhSp('dust','b',p.map(v=>v+zhV(.5)),[zhV(1.2),.3+zhR()*.6,zhV(1.2)],s*(.7+zhR()*.6),c.map(v=>v*d),a,.9+zhR()*.8,false,1.9,1.6)}
burst=function(x,y,h,n,kind,spd){if(!zhReady())return;const p=[x*S,h,y*S];if(!wrNear(p[0],p[2],120))return;const up=[0,1,0];
 if(kind==='blast'){buScraps(p,Math.min(18,n*.6|0),spd,.3,1);buDust(p,3,1.1,[.2,.18,.17],.7)}                    // destroyed: hot torn metal (fire and smoke: 58-wrecks.js)
 else if(kind==='ko'){zhSparks(p,n,up,spd);buScraps(p,4,spd*.7,.2,1);zhSp('flash','b',p,[0,0,0],.8,[1,.85,.55],1,.16,true,2);dlFlash(p,7,[1,.7,.35],2,.2)}
 else if(kind==='hit'){zhSparks(p,n+2,up,spd);if(zhR()<.5)buScraps(p,1,spd*.7,.13,1)}
 else if(kind==='armor'){zhSparks(p,n+4,up,spd*1.2);zhSp('flash','b',p,[0,0,0],.35,[.9,.95,1],.8,.1,true,1.5)}
 else if(kind==='spark'){zhSparks(p,n+1,up,spd);if(zhR()<.4){zhSp('mz_star','b',p,[0,0,0],.3,[1,.86,.6],.9,.09,true,1);dlFlash(p,3.5,[1,.75,.4],1.2,.1)}}
 else if(kind==='scrap'){buScraps(p,n,spd*.8,.17);buDust(p,2,.6,[.55,.53,.5],.4);zhSparks(p,4,up,spd*.7)}
 else if(kind==='rubble'){buScraps(p,n,spd*.8,.22);buDust(p,4,.9,[.3,.27,.25],.6)}
 else if(kind==='built'){const c=[.62,.92,1];zhSp('mz_star','b',p,[0,0,0],.9+n*.03,c,1,.3,true,.9);for(let i=0;i<n;i++)zhSp('spark','st',p.map(v=>v+zhV(1)),[zhV(spd*1.4),zhR()*spd,zhV(spd*1.4)],.08+zhR()*.06,zhR()<.5?[1,1,1]:c,1,.4+zhR()*.4,true,0,1);dlFlash(p,8,c,1.8,.35)}
 else if(kind==='drill'){for(let i=0;i<n;i++)zhBit(zhR()<.5?'hfx_soil'+(zhR()*3|0):'hfx_stone'+(zhR()*3|0),p,[zhV(spd),1+zhR()*spd,zhV(spd)],.06+zhR()*.09,zhR()<.5?ZH_SOIL:ZH_STONE,1.2+zhR()*.6);if(zhR()<.6)buDust(p,1,.6,ZH_DUST,.42)}
 else if(kind.startsWith('ore:')){const m=orePc(kind.slice(4),0).slice(0,-1),own=MESH[m+'0'],f=fwd(),N=!own?3:m.endsWith('r')?2:CHUNKS;for(let i=0;i<n;i++)zhBit((own?m:'hfx_stone')+(zhR()*N|0),p.map((v,j)=>v-f[j]*.25),[-f[0]*2+zhV(spd),1+zhR()*spd,-f[2]*2+zhV(spd)],.06+zhR()*.07,own?(DP_K[kind.slice(4)]||{}).c||ONE3:ZH_STONE,1.1+zhR()*.6)} // chips of the ore being mined
 else if(kind==='mend'){const c=[1,.35,.9];for(let i=0;i<n;i++)zhSp('spark','st',p.map(v=>v+zhV(spd)),[zhV(.4),.8+zhR(),zhV(.4)],.06+zhR()*.05,c,1,.5+zhR()*.5,true,0,.5);dlFlash(p,3,c,.8,.4)} // the Tide heals (99-heal.js)
 else if(kind==='ember')for(let i=0;i<n;i++)zhSp('spark','st',p.map(v=>v+zhV(.3)),[zhV(1.2),3+zhR()*spd,zhV(1.2)],.06+zhR()*.05,[1,.7,.32],1,.6+zhR()*.6,true,0,.5)};
