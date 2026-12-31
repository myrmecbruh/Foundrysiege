// ---------- options: stored settings and the player's own keys (v2.01) ----------
// Loaded right after 00-core.js, so the key layer hears every key before the game does. The menu itself is 88-options.js.
// Saved in localStorage 'fs-opt'. Switches the Visuals debug tab also has stay in VIS ('fs-vis'), volumes in SND ('fs-snd').
const OPTDEF={res:1,aa:matchMedia('(pointer:coarse)').matches?2:4,fov:70,bright:1,sens:1,invert:0,terr:1,auto:1};
const OPT=Object.assign({},OPTDEF,{keys:{}});
try{const s=JSON.parse(localStorage.getItem('fs-opt')||'{}'),R={res:[.5,1.5],aa:[0,4],fov:[60,95],bright:[.6,1.6],sens:[.2,3],invert:[0,1],terr:[0,1],auto:[0,1]};for(const k in R)if(typeof s[k]==='number')OPT[k]=Math.max(R[k][0],Math.min(R[k][1],s[k]));
 if(s.keys&&typeof s.keys==='object')for(const k in s.keys){const v=s.keys[k];if(v===0||(v&&typeof v.c==='string'&&typeof v.k==='string'))OPT.keys[k]=v}}catch(e){}
function optSave(){try{localStorage.setItem('fs-opt',JSON.stringify(OPT))}catch(e){}}
// Every key the game listens to, by its standard key. New hotkeys need a line here and KL('x') wherever their letter is shown.
const KEYS=[['Move',[['w','Forward'],['s','Back'],['a','Left'],['d','Right'],[' ','Jump'],['shift','Run']]],
 ['Tools',[['f','Zapper'],['1','Conveyor'],['2','Module'],['3','Blueprint'],['4','Frame'],['5','Wall'],['6','Router'],['7','Junction'],['8','Pipe'],['9','Belt motor'],['0','Structures'],['x','Disassemble'],['b','Build menu'],['r','Rotate'],['h','Flip or tip'],['e','Next option or shape'],['t','Machine on / off']]],
 ['Base',[['c','Craft missing parts'],['g','Pack parts'],['tab','Backpack'],['m','Map'],['v','Next view'],['n','Taunt next raid'],['p','Pause'],['`','Debug panel']]]];
const KEY_N={' ':'Space',shift:'Shift',tab:'Tab',arrowup:'↑',arrowdown:'↓',arrowleft:'←',arrowright:'→',backspace:'Backspace',enter:'Enter',capslock:'Caps'};
const keyName=k=>KEY_N[k]||(k.length===1?k.toUpperCase():k[0].toUpperCase()+k.slice(1));
const KEY_ALL=new Set(KEYS.flatMap(g=>g[1].map(k=>k[0])));
// the key an action sits on now, for texts; KH: the same in HTML that follows a later change by itself
const KL=k=>{const o=OPT.keys[k];return o===undefined?keyName(k):o?keyName(o.k):'–'},KH=k=>`<span data-ak="${k}">${KL(k)}</span>`;
function keyLabels(){for(const e of document.querySelectorAll('[data-ak]'))e.textContent=KL(e.dataset.ak)}
// a pressed key becomes the standard key of its action: null = no action has it any more, undefined = leave it as it is
function keyTo(e){for(const k in OPT.keys)if(OPT.keys[k]&&OPT.keys[k].c===e.code)return k;const k=e.key.toLowerCase();return OPT.keys[k]===undefined?undefined:null}
const OM={open:false,view:'',tab:'gfx',wait:null,t:-1e9,free:-1e9,was:false,down:{}}; // the menu's state, used by 88-options.js
for(const ev of['keydown','keyup'])addEventListener(ev,e=>{if(!e.isTrusted||!e.key)return;if(typeof altKey==='function'&&altKey(e))return;const dn=ev==='keydown';
 if(OM.open||(dn&&e.key==='Escape')){if(dn&&typeof omKey==='function'&&omKey(e)){e.stopImmediatePropagation();return}if(OM.open){if(dn)e.stopImmediatePropagation();return}}
 const t=e.target;if(t&&(t.isContentEditable||(t.tagName==='INPUT'&&!/^(range|checkbox|button)$/.test(t.type))))return;
 if(dn&&(e.ctrlKey||e.metaKey||e.altKey))return;
 let k;if(dn){k=keyTo(e);if(typeof bm!=='undefined'&&bm.open&&/^[0-9]$/.test(e.key))k=undefined;OM.down[e.code]=k} // the build menu's numbers are not hotkeys
 else{k=OM.down[e.code];delete OM.down[e.code]}
 if(k===undefined)return;e.stopImmediatePropagation();e.preventDefault();if(k===null)return;
 t.dispatchEvent(new KeyboardEvent(ev,{key:k==='shift'?'Shift':k==='tab'?'Tab':k,code:e.code,shiftKey:k==='shift'&&dn,repeat:e.repeat,bubbles:true,cancelable:true}))},true);
