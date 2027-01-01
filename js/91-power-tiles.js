// ---------- power range on the ground, tile by tile, while you build (user, Dec 24: "Any time you're building we should be able to see if frame is in power range, tile-by-tile") (v2.09) ----------
// Each tile asks: would a frame that touches it get a cable? Yellow = yes, red = no. With a relay in hand: would the relay link standing on it? Striped yellow = only on part of it.
// Same rules as buildNets, through pwGap and pwGapB (69-power-range.js). The tiles under the frame you are placing are brighter: green, amber or red.
// Shown with a frame, a blueprint or a module in hand, and the yellow ones in the Power view too. Drawn by a small shader of its own, laid over the land.
const PT={ok:null,sig:'',t:0,n:0,fn:0,R:21,tiles:new Map()}; // R in tiles
const ptBuild=()=>tool==='module'||!!FR[tool]||!!(PRESET[tool]&&FR[PRESET[tool].fr]);
const ptOn=()=>started&&!over&&P.dead<=0&&(ptBuild()||VMD.m==='power'&&vmMask());
// what you hold links as a relay does, or hangs on one as a frame does
const ptRelay=()=>tool==='module'?modK==='relay':PRESET[tool]?PRESET[tool].m.some(m=>m[0]==='relay'):false;
// 2 = the whole tile, 1 = part of it, 0 = none
function ptTile(x,y,rel,src){if(!rel)return pwGapB({x,y,fw:1,fh:1},src)<=0?2:0;let n=0;for(const[a,b]of SLAB)if(pwGap(x*S+a+.5,y*S+b+.5,rel,src)<=0)n++;return n===4?2:n?1:0}
// st: one state for the tile, or four, one for each square metre: a relay stands on one of them, so its reach is shown by the metre [gospel] (user, Dec 30)
function ptQuads(out,x,y,st){const q=typeof st!=='number';for(let j=0;j<2;j++)for(let i=0;i<2;i++)for(const[u,v]of[[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){const X=x*S+i+u,Z=y*S+j+v;out.push(X,gY(X,Z)+.035,Z,q?u:(i+u)/2,q?v:(j+v)/2,q?st[j*2+i]:st)}}
const ptCells=(x,y,rel,src,o=0)=>[0,1,2,3].map(i=>o+(pwGap(x*S+(i&1)+.5,y*S+(i>>1)+.5,rel,src)<=0?2:0));
function ptInit(){const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aT;uniform mat4 uVP;out vec3 vT;out vec3 vW;void main(){vT=aT;vW=aP;gl_Position=uVP*vec4(aP,1.);}`,FS=`#version 300 es
precision highp float;in vec3 vT;in vec3 vW;uniform vec3 uE,uA;uniform float uV;out vec4 o;
void main(){bool own=vT.z>9.5;float s=own?vT.z-10.:vT.z;vec2 q=min(vT.xy,1.-vT.xy)*2.;float d=min(q.x,q.y),w=max(fwidth(d),.004),line=1.-smoothstep(.022,.022+w*1.2,abs(d-.05)),in_=smoothstep(.05,.05+w*1.5,d);
 float st=smoothstep(.42,.5,abs(fract((vW.x+vW.z)*.75)-.5)*2.);
 vec3 c=s>2.5?vec3(.22,.62,1.):s>1.5?(own?vec3(.25,1.,.4):vec3(1.,.8,.2)):s>.5?vec3(1.,.66,.15):vec3(1.,.24,.16);float f=s>1.5?1.:s>.5?.25+.75*st:.7,a=max(in_*f*(own?.42:.14),line*(own?.95:.34));
 float D=distance(vW,uE);a*=1.-smoothstep(30.,41.,D);if(s<.5&&!own)a*=1.-smoothstep(5.,13.,distance(vW.xz,uA.xz));
 if(uV>.5){a*=1.7;c*=.45+.75*line;}if(a<.004)discard;o=vec4(c,min(a,1.));}`;
 const sh=(ty,s)=>{const x=gl.createShader(ty);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x},p=PT.p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 PT.u={};for(const n of['uVP','uE','uA','uV'])PT.u[n]=gl.getUniformLocation(p,n);
 const mk_=()=>{const vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const[l,o]of[[0,0],[1,12]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,o)}gl.bindVertexArray(null);return{vao,b}};PT.a=mk_();PT.f=mk_();PT.ok=true}
const ptFill=(m,v)=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);return v.length/6};
// the tiles round you: worked out again when you step onto another tile, or when what gives power or stands there changes (looked at five times a second)
function ptScan(){if(!PT.ok)ptInit();const now=performance.now(),rel=ptRelay(),px=Math.floor(P.x/S),py=Math.floor(P.z/S),fut=ptBuild()?pwFut:[],key=px+','+py+','+rel+fut.map(s=>s.p.map(v=>v.toFixed(1))+'f'+s.r).join(';');if(key===PT.key&&now-PT.t<200)return;PT.key=key;PT.t=now;
 const far=(PT.R+2)*S*1.42,src=pwSources().filter(s=>Math.hypot(s.p[0]-P.x,s.p[1]-P.z)<far+(s.hq?HQ_R:s.r||RELAY_R)),sig=key+'|'+mapSeed+'|'+blds.length+'|'+src.map(s=>s.p.map(v=>v.toFixed(1))+(s.relay?'r'+s.r:'')).join(';');if(sig===PT.sig)return;PT.sig=sig;PT.src=src;PT.nf=0;PT.tiles=new Map();const v=[];
 for(let y=py-PT.R;y<=py+PT.R;y++)for(let x=px-PT.R;x<=px+PT.R;x++){if((x-px)**2+(y-py)**2>PT.R*PT.R)continue;const i=y*W+x,b=grid.get(i);if(b&&!BELTY[b.t]||rock.get(i)||plErr('fr1',x,y))continue;const st=ptTile(x,y,rel,src);PT.tiles.set(x+','+y,st);/* blue: gets power from what you are placing */if(st<2&&fut.length&&pwGapB({x,y,fw:1,fh:1},fut)<=0){const m=rel?ptCells(x,y,rel,src):[0,0,0,0],n=[0,1,2,3].map(i=>m[i]||(fut.some(s=>Math.hypot(x*S+(i&1)+.5-s.p[0],y*S+(i>>1)+.5-s.p[1])<=s.r)?3:0));PT.nf=(PT.nf||0)+1;ptQuads(v,x,y,n);continue}
  ptQuads(v,x,y,rel&&st===1?ptCells(x,y,rel,src):rel?[st,st,st,st]:st)}
 PT.n=ptFill(PT.a,v)}
function ptDraw(){if(!ptOn()||PT.ok===false)return;ptScan();const own=[],sp=tool!=='module'&&ptBuild()?spec():null,view=VMD.on&&VMD.m==='power';
 if(sp){const[w,h]=fpOf(tool,sp.d),rel=ptRelay(),all=!rel&&pwGapB({x:sp.x,y:sp.y,fw:w,fh:h},PT.src)<=0;/* one tile in reach is enough for a frame */for(let y=sp.y;y<sp.y+h;y++)for(let x=sp.x;x<sp.x+w;x++)if(!plErr('fr1',x,y))ptQuads(own,x,y,rel?ptCells(x,y,rel,PT.src,10):10+(all?2:ptTile(x,y,rel,PT.src)))}
 PT.fn=own.length?ptFill(PT.f,own):0;const cull=gl.isEnabled(gl.CULL_FACE),at=ptBuild()?sp?[(sp.x+.5)*S,0,(sp.y+.5)*S]:aim.hit?aim.p:[P.x,0,P.z]:[1e6,0,1e6];
 gl.useProgram(PT.p);gl.uniformMatrix4fv(PT.u.uVP,false,VP);gl.uniform3fv(PT.u.uE,eye());gl.uniform3fv(PT.u.uA,at);gl.uniform1f(PT.u.uV,view?1:0);
 gl.enable(gl.BLEND);if(view)gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);else gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-2);
 for(const[m,n]of[[PT.a,PT.n],[PT.f,PT.fn]])if(n){gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,n)}
 gl.disable(gl.POLYGON_OFFSET_FILL);if(cull)gl.enable(gl.CULL_FACE);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(null);gl.useProgram(prog)}
// with the other see-through things, after all that is solid
{const _f=flush;flush=function(L,tr,scr=false){if(L===''&&tr&&!scr&&grid)try{ptDraw()}catch(e){if(PT.ok!==false)console.warn('power tiles off:',e);PT.ok=false}_f(L,tr,scr)}}
