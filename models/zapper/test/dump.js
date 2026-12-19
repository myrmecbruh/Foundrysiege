for(let i=0;i<60&&(typeof ZP==="undefined"||!ZP.key);i++)await wait(250);
const F=[],snap=(J,tag)=>{const o=[];zapParts(J,0,0,(n,A,g,i)=>{if(/^(core|ring|noz3|lug|arm|p[01]|cy)/.test(n))o.push([n,i??-1,A.map(v=>+v.toFixed(4))])});F.push([tag,o])};
const cp=J=>({r:J.r,nz:J.nz,a:J.a.map(q=>q.slice())});
for(const b of['idle','mine','weld','shoot','build'])for(const r0 of[0,30,60]){const A=zHold(b,r0),B=zHold('hand',A.r);for(let k=0;k<=20;k++)snap(zapJoints(A,B,k/20,'hand'),[b,'hand',k]);const C=zHold(b,B.r);for(let k=0;k<=20;k++)snap(zapJoints(B,C,k/20,b),['hand',b,k])}
// 20 s of fidgeting at 20 steps a second, with a press every 3 s
ZP.pose='hand';ZP.B=zHold('hand',0);ZP.hs=1;ZP.act=null;let T=0;for(let i=0;i<900;i++){T+=.05;if(i%60===0)ZP.tap=T;const J=zapJoints(ZP.B,ZP.B,1,'hand');zapFidget(J,.05,T,T);snap(J,['fidget',ZP.act.k+(T-ZP.tap<.34?' press':''),+ZP.act.s.toFixed(2)]);if(i%45===0){const A=cp(J),C=zHold(['idle','weld','shoot','mine','build'][i/45%5|0],A.r);for(let k=0;k<=12;k++)snap(zapJoints(A,C,k/12,'x'),['leave',i/45%5|0,k]);ZP.pose='hand'}}
return JSON.stringify(F)
