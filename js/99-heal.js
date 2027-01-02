// ---------- healing (v3.62) [gospel, Jan 1: enemies can evolve healing, themselves and others] ----------
// The gene is called heal (88-grow.js), its price is the row Healing in the traits sheet, its speeds are the Healing rows in the rules sheet. All numbers [slop].
// Nothing may have hit it for a while, fire included, so steady fire beats it. Strong ones also mend those near them, whatever fabricator sent them, if those are left alone too.
// One that was on its way home (99-flee.js) and is well again turns round.
const HL={tick:.5,well:.85};
{const _h=hurt;hurt=function(t,d){if(t&&t.mhp&&d>0)t._lh=time;return _h.apply(this,arguments)}}
const hlCalm=e=>!e.dead&&e.hp>0&&e.hp<e.mhp&&!(time-e._lh<esR('healing wait'))&&!(e.burn>0);
function hlMend(e,s){e.hp=Math.min(e.mhp,e.hp+e.mhp*s*HL.tick);burst(e.x,e.y,eH(e),2,'mend',.4*(EN[e.t].k||1));if(e.bk===1&&e.hp>=e.mhp*HL.well){e.bk=0;e.fs=0}}
function hlStep(e,h){const s=esR('healing speed')/100*h;if(hlCalm(e))hlMend(e,s);if(h*100<esR('healing others from'))return;const R=esR('healing others reach')/S;
 for(const o of enemies)if(o!==e&&Math.abs(o.x-e.x)<R&&Math.hypot(o.x-e.x,o.y-e.y)<R&&EN[o.t]&&hlCalm(o))hlMend(o,s*esR('healing others speed')/100)}
{const _u=updEnemy;updEnemy=function(e,dt){const h=EN[e.t].heal;if(h&&!e.dead&&(e._hl=(e._hl??Math.random()*HL.tick)-dt)<=0){e._hl+=HL.tick;hlStep(e,h)}return _u.apply(this,arguments)}}
