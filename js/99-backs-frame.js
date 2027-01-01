// ---------- modules that need a frame's own code, on a drone's back ----------
// [gospel] (user, Dec 28): "All modules should be allowed if they have space", and a module on a drone is the same object as in a frame. So the relay, radar and flamethrower run through the frames' code (buildNets, rdScan, frameUpd) with a stand-in frame that sits where the drone is.
// Two stand-ins per drone: 'net' holds its relays and has power when the grid reaches it, 'work' holds radar and flamethrower and runs on the drone's charge. Armour takes the hits before the drone does, as in a frame.
// No cable is drawn to a drone's relay (Claude's). The other modules wait for the user's word on how they work on a drone.
const BKF={net:{relay:1},work:{radar:1,flame:1,arc:1}};
function bkBody(d,s='work'){d._bf=d._bf||{};let b=d._bf[s];
 if(!b)b=d._bf[s]={dr:d,t:'fr1',d:0,fw:1,fh:1,st:{},pr:'rod',fin:'any',mods:[],npf:0,hp:1e9,mhp:1e9,get cx(){return d.x/S},get cy(){return d.z/S},get x(){return d.x/S-.5},get y(){return d.z/S-.5},get up(){return STH*d.l-.4},get dead(){return d.hp<=0||!CW.L.includes(d)},get pri(){return d.pri||'near'},set pri(v){}};
 const L=(d.mods||[]).filter(m=>BKF[s][m.k]&&!m.ghost&&!m.ko);if(!b.fx||L.length!==b.mods.length||L.some((m,i)=>b.mods[i]!==m)){b.mods=L;if(s==='net')b.fx={power:true,bat:0,work:[]};else{frameCalc(b);b.fx.power=true}}return b}
bkFrames=s=>{const o=[];if(CW.L)for(const d of CW.L)if(d.mods&&d.mods.some(m=>BKF[s][m.k]&&!m.ghost&&!m.ko))o.push(bkBody(d,s));return o};
if(!CW_OFF){
 const _o=cwOne;cwOne=function(d,dt){_o(d,dt);const L=d.mods;if(!L||!L.length)return;
  for(const m of L)if(m.k==='harm'&&!m.ghost&&!m.ko&&m.hp<modMax(m))m.hp=Math.min(modMax(m),m.hp+GAS.heal*dt);
  if(!L.some(m=>BKF.work[m.k]&&!m.ghost))return;const b=bkBody(d);b.npf=d.e>0&&d.hp>0?1:0;b.st=d.mg>0&&bkAmmo(d)==='resin'?{resin:d.mg}:{};
  frameUpd(b,dt);if(b.mods.some(m=>m.k==='flame'))d.mg=b.st.resin||0;
  for(const m of b.mods)if(m.k==='arc'&&m.on&&!puUp(b,m))m.on=false; // it draws its 20 MW only with enemies near, or it would empty its drone in seconds
  for(const m of b.mods)if(m.k==='radar'&&m.on&&!d.l&&drRoof(d.x,d.z))m.on=false}; // no open sky above it
 cwHurt=function(d,a){d.hit=.15;const m=(d.mods||[]).find(m=>isArm(m)&&!m.ghost&&!m.ko);if(!m){d.hp-=a;return}
  modHp(m);m.hp-=a;if(m.hp<=0){m.hp=0;m.ko=1;frameCalc(d);burst(d.x/S,d.z/S,STH*d.l+.8,12,'ko',5);toast(cwNm(d)+' has lost its armour: hold the Zapper on it to repair it',1)}}}
// ---------- its panel: is it at work, and a word about it ----------
let bkOn=(d,m)=>{if(m.ko)return false;if(m.k==='relay')return bkBody(d,'net').npf>0;return!!m.on||m.k==='battery'||m.k==='beacon'||isArm(m)};
let bkSay=(d,m)=>{if(m.k==='relay')return bkOn(d,m)?' passes power on, '+relR(m)+' m around':' <span style="color:#ffc24a">no power in reach</span>';if(isArm(m))return' '+Math.ceil(modHp(m).hp)+'/'+modMax(m)+(m.ko?' <span style="color:#ffc24a">broken: hold the Zapper on it</span>':'');if(m.k==='radar')return m.on?' sees '+Math.round((m.r||RD.r0)*S/10)*10+' m':' blind';return''};
