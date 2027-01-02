// ---------- what a fabricator has not spent (v3.55) ----------
// [gospel, Dec 31] The Tide is stronger further out, as something that follows from the Threat rules, not from a rule about distance; every enemy is paid with real Threat.
// [gospel, Jan 1] Attacking a fabricator calls a wave: it spends all it has at once, and its neighbours spend some of theirs, which leaves them weaker.
// [slop] How: each fabricator puts by a small part of Threat as time goes by, HO.r of it every HO.per seconds. Raids (HO.raid), guards (HO.guard) and waves are paid from that.
//   Those near you raid and guard often, so they have little left; those beyond have all they ever put by, and the later you get there, the more. Clear or drain the near ones and the rich ones are next to raid.
// HO.c = what one that never spent anything has gained so far; .d on a fabricator (TR.st[..] out in the regions, the nest itself at the ramps) = what it has spent of HO.h0 + HO.c. So the sleeping ones cost no time.
// A guard that goes back into the metal because there is nobody left to fight is paid back. Fabricators at the ramps arrive with nothing.
// A wave leaves its fabricator over a few seconds: HO.q. Saved with the land (SV_W.terr.ho); what had not left yet when the game was saved is paid back.
const HO={h0:6,r:.03,per:300,raid:.25,guard:.3,help:1/3,near:150,most:3,every:60,c:0,q:[]};
const hoOf=n=>{if(n.terr)return TR.st[n.terr]||{};if(n.d===undefined)n.d=HO.h0+HO.c;return n};
const hoGet=n=>trOn()?Math.max(0,HO.h0+HO.c-(hoOf(n).d||0)):0;
const hoPay=(n,x)=>{const s=hoOf(n);s.d=(s.d||0)+x};
// what it adds to its share of a raid
function hoRaid(n){const x=hoGet(n)*HO.raid;if(x<EV.capMin)return 0;hoPay(n,x);return x}
// buys for at most B Threat from what n has, no more than room of them. The stand-in's family keeps what the fabricator itself has ready for a raid
function hoBuy(n,B,room){const s=hoOf(n),u=n.ev||s.ev,g={...n,ev:{id:n.ev&&n.ev.id||(n.fid=n.fid||1e6+Math.floor(Math.random()*1e6)),gen:0,obs:u&&u.obs?u.obs.slice():evHeir(n),mem:{gun:0,arc:0,zap:0},next:null,bank:0,said:null}},was=nests;nests=was.concat(g);
 try{const L=evBuy([g],B).slice(0,room).map(l=>l[0]);hoPay(n,L.reduce((a,t)=>a+EN[t].cost,0));return{g,L}}finally{nests=was}}
// one guard of g, for the land of `at`, paid by n
function hoOut(t,g,n,at,R){spawn(t,g);const e=enemies[enemies.length-1],a=Math.random()*2*PI,r=2.2+Math.random();e.x=n.cx+Math.cos(a)*r;e.y=n.cy+Math.sin(a)*r;Object.assign(e,{gd:2,tr:hoKey(at),fam:g.ev.id,hx:at.cx,hy:at.cy,hr:R,ho:hoKey(n)});if(n!==at)e.go=1;return e}
const hoKey=n=>n.terr||'@'+n.x+','+n.y;
const hoFind=k=>TR.st[k]?{terr:k}:nests.find(n=>!n.terr&&hoKey(n)===k);
function hoBack(e){const n=e.ho&&hoFind(e.ho);e.dead=true;if(n)hoPay(n,-EN[e.t].cost*Math.max(0,e.hp/e.mhp))}
// its neighbours out in the regions, nearest first
function hoNear(n){return Object.keys(TR.st).filter(k=>{const s=TR.st[k];return k!==n.terr&&s.p&&!s.dead}).map(k=>[Math.hypot(TR.st[k].p[0]+.5-n.cx,TR.st[k].p[1]+.5-n.cy),k]).filter(q=>q[0]<HO.near).sort((a,b)=>a[0]-b[0]).slice(0,HO.most).map(q=>nests.find(m=>m.terr===q[1])||TR.p.find(m=>m.terr===q[1])||trMake(q[1]))}
// under attack
function hoAlarm(n){if(time<(n.al||0))return;n.al=time+HO.every;const v=n.ev||hoOf(n).ev,R=Math.max(n.terr?trR(TR.st[n.terr]):TR.r0,Math.min(60,(P.dead>0?0:Math.hypot(P.x/S-n.cx,P.z/S-n.cy))+12));
 if(v&&v.goal){hoPay(n,-(v.pot||0));v.goal=null;v.pot=0;if(!suAll().length)SU.at=null} // no giant any more: all of it goes now
 const send=(m,B)=>{if(B<EV.capMin)return 0;const{g,L}=hoBuy(m,B,RAID.alive),T=Math.min(25,L.length*.5);L.forEach((t,i)=>HO.q.push({t,g,n:m,at:n,R,w:time+i*T/L.length}));return L.reduce((a,t)=>a+EN[t].cost,0)};
 try{const own=send(n,hoGet(n)),H=hoNear(n).map(m=>send(m,hoGet(m)*HO.help)).filter(x=>x>0),sum=H.reduce((a,x)=>a+x,0),f=x=>Math.max(1,Math.round(x)).toLocaleString('en');evGrow();
  if(own||sum)toast((own?'The fabricator spends the '+f(own)+' Threat it had left on a wave':'The fabricator has nothing left to spend')+(sum?(own?', and ':', but ')+(H.length>1?H.length+' neighbours send ':'a neighbour sends ')+f(sum)+' more':'')+'!',1)}catch(e){console.warn('wave at a fabricator:',e.message)}}
{const _h=hurt;hurt=function(t){const r=_h.apply(this,arguments);if(t.nest&&!t.core&&t.hp>0&&trOn()&&!(typeof NT!=='undefined'&&ntG()))hoAlarm(t);return r};
 const _s=step;step=function(dt){_s(dt);if(over||!grid||!trOn()||typeof NT!=='undefined'&&ntG())return;HO.c+=threat()*HO.r*dt/HO.per;
  if(HO.q.length)HO.q=HO.q.filter(q=>{if(q.w>time||enemies.length>=RAID.alive)return true;if(hoGone(q.n))return false;hoOut(q.t,q.g,q.n,q.at,q.R);return false})}}
{const _u=evUsed;evUsed=function(k){const u=_u.apply(this,arguments);if(!k)for(const q of HO.q)u.add(q.t);return u}} // designs still to come out of a fabricator are kept
const hoGone=n=>n.terr?!TR.st[n.terr]||TR.st[n.terr].dead:!nests.includes(n);
{const[a,b]=SV_W.terr;SV_W.terr=[()=>{const o=a(),q={};for(const l of HO.q)if(l.n.terr)q[l.n.terr]=(q[l.n.terr]||0)+EN[l.t].cost;o.ho={c:HO.c,q};return o},v=>{b(v);HO.q=[];
  // an older save: about what they would have put by until now
  if(v&&!v.ho){HO.c=.5*HO.r*TH.v*time/HO.per;return}HO.c=v&&v.ho.c||0;if(v&&v.ho)for(const k in v.ho.q)if(TR.st[k])TR.st[k].d=(TR.st[k].d||0)-v.ho.q[k]}];
 const _n=newGame;newGame=function(){HO.c=0;HO.q=[];return _n.apply(this,arguments)}}
