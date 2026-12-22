// ---------- frames over ore stand on legs, drills reach down to the ore, guns tilt and need a clear view (v1.72) ----------
// Models: 67-stilts-data.js and tx/stilts_*, made in Blender by models/stilts. A raised frame has b.up (metres) and b.hole (its tiles over ore, "i,j"); slot numbers still start at 0.
const UPH=3,STK={};
const _stMk=mk;mk=function(){const b=_stMk.apply(this,arguments);if(FR[b.t]||PRESET[b.t]){const h=new Set();if(ore)for(let j=0;j<b.fh;j++)for(let i=0;i<b.fw;i++)if(ore[(b.y+j)*W+b.x+i])h.add(i+','+j);if(h.size){b.up=UPH;b.hole=h}}return b};
// one leg at each corner of every tile, shared where two tiles meet: [x, z, way in along x, way in along z]
function legsOf(b){if(b._legs)return b._legs;const L=[],x=b.x*S,z=b.y*S,w=b.fw*S,d=b.fh*S;for(let i=0;i<=b.fw;i++)for(let j=0;j<=b.fh;j++)L.push([x+i*S,z+j*S,i<b.fw?1:-1,j<b.fh?1:-1]);return b._legs=L}
function legAt(b,x,z){return legsOf(b).some(([a,c,s,t])=>{const p=(x-a)*s,q=(z-c)*t;return p>=0&&p<.42&&q>=0&&q<.42})}
const legA=([x,z,s,t])=>[s,0,0,0,0,t,0,1,0,x,0,z];
function stiltsDraw(b,hit){if(!txOK('stilts'))return;for(const l of legsOf(b))txPut(STK.leg,legA(l),1,0,hit,0)}
// a wreck's legs lie bent beside it
function stiltsWreck(b,P,sd){if(!txOK('stilts'))return;legsOf(b).forEach((l,n)=>{const s=sd+n*53+7;P.push([STK.leg,wrPose(legA(l),wrTurn(s,.9,1.4),[l[0],0,l[1]],[0,.15,0]),1])})}
// ---------- drill: the bit goes down on a shaft of three sections that slide out of each other ----------
// how far down the bit goes to bite into the crystal under it; kept once the ore is gone
function drillDepth(b,m){if(m.dep)return m.dep;let top=0;for(const v of m.vx){const x=b.x+(v[0]>>1),y=b.y+(v[1]>>1);if(ore[y*W+x])top=Math.max(top,terrH((x+.5)*S,(y+.5)*S))}return m.dep=Math.max(.8,b.up-top+.45)}
function drillPose(b,m,A,T,on,pw,L){const a=m.ko?0:T*(on?7:0),C=txSpin(A,2,[1,1,0],a);if(!b.up||TXG){txPut('drill2',C,...L);return C}
 const D=drillDepth(b,m),dt=Math.min(.1,Math.max(0,T-(m._t??T)));m._t=T;const to=on||(pw&&m.ext>.5&&stN(b)>=b.fx.cap)?D:0;m.ext=m.ext===undefined?0:m.ext+Math.max(-.9*dt,Math.min(.9*dt,to-m.ext));
 const e=m.ext-(on&&m.ext>=D-.01?.12+.12*Math.sin(T*1.6):0);if(e>.05&&txOK('stilts'))for(let k=1;k<4;k++)txPut(STK['t'+k],txAdd(C,[1,1,-e*k/4]),L[0],0,L[2],0);
 txPut('drill2',txAdd(C,[0,0,-e]),...L);return C}
// ---------- guns: barrels hinge on a drum at the front of each pod ----------
const gunH=(b,m)=>(b.up||0)+Math.max(...m.vx.map(v=>v[2]))+.6;
function gunTilt(B,b,L){const to=Math.max(-1.1,Math.min(1.4,b.pit||0));b.vp=(b.vp||0)+(to-(b.vp||0))*.2;const D=txSpin(B,0,[0,1.2,.57],b.vp);txPut('gun2',D,...L);if(txOK('stilts'))for(const x of[.3,1.7])txPut(STK.drum,txAdd(D,[x,1.2,.57]),L[0],0,L[2],0)}
// can barrels hinged at height mh on machine b see target t? Steps along the shot; the machine the gun stands on never blocks it
let nodeNear=null,nodeNearK='';
function sees(b,mh,t){const own=b.t?b:hq,x0=b.cx*S,z0=b.cy*S,dx=tgtX(t)*S-x0,dy=tgtH(t)-mh,dz=tgtY(t)*S-z0,l=Math.hypot(dx,dy,dz),end=l-(t.nest?2.6:1.1),K=mapSeed+':'+nodes.length;
 if(nodeNearK!==K){nodeNearK=K;nodeNear=new Uint8Array(W*H);for(const n of nodes)for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const x=n[0]+i,y=n[1]+j;if(x>=0&&y>=0&&x<W&&y<H)nodeNear[y*W+x]=1}}
 for(let s=.8;s<end;s+=.4){const x=x0+dx*s/l,y=mh+dy*s/l,z=z0+dz*s/l,tx=Math.floor(x/S),ty=Math.floor(z/S);if(tx<0||ty<0||tx>=W||ty>=H)return false;const i=ty*W+tx,g=grid[i];
  if((rock[i]||nodeNear[i])&&y<terrH(x,z))return false;
  if(!g||g===own||BELTY[g.t]||g.ghost)continue;
  if(g===hq){if(hqSolid(x,y,z))return false}
  else if(FR[g.t]){const h=y-(g.up||0);if(h<0){if(legAt(g,x,z))return false}else if(h<fdim(g)[2]){const m=fOcc(g).get([Math.floor(x-g.x*S),Math.floor(z-g.y*S),Math.floor(h)].join());if(m&&!m.ghost)return false}}
  else if(y<Math.min(2.8,BH[g.t]))return false}
 return true}
try{if(gl&&TXR.P)setInit('stilts',STM,STB64,STK,'stilts model')}catch(e){console.error('stilts model off:',e)}
