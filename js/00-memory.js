// ---------- memory budget for phones (v3.15) ----------
// A phone's browser closes a page that takes too much memory and loads it anew, and no browser says where that limit is. So the game keeps count itself (MEM.used, megabytes)
// and stays under MEM.cap. Over it, once a second: pictures nobody has drawn for a while go first, then sounds not heard for a while, then the biggest pictures get half as wide.
// What went is fetched again by itself when it is next needed (txOK, rgPics, dpReady, sndAgain).
// The limit is learnt: a page that ended without saying goodbye while it was in view was most likely closed by the browser, so the next one gets a smaller budget (localStorage 'fs-mem').
// ?mem=600 in the address: a budget of 600 on any device, nothing is remembered.
const MEM=(()=>{const q=/[?&]mem=(\d+)/.exec(location.search),all=/[?&]all\b/.test(location.search),d=navigator.deviceMemory||0;
 return{on:!!q||!all&&matchMedia('(pointer:coarse)').matches,fix:q?+q[1]:0,start:!d?850:d<=2?600:d<=4?800:1000,cap:0,t:0,tex:0,buf:0,rb:0,snd:0,
  base:260, // the program, its data and the world: measured with dev/phone-memory.js, not counted live
  low:560,sets:new Map(),info:new WeakMap(),log:{free:0,snd:0,half:0},hit:false}})();
MEM.used=()=>MEM.base+(MEM.tex+MEM.buf+MEM.rb+MEM.snd)/1e6;
MEM.cap=MEM.fix||MEM.start;
// ---- what the last page learnt ----
{const K='fs-mem',rd=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}},wr=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}};
 if(MEM.on&&!MEM.fix){const o=rd();MEM.cap=Math.max(MEM.low,Math.min(MEM.start,+o.cap||MEM.start));MEM.n=+o.n||0;MEM.bad=+o.bad||0;
  // still marked as in view, moments ago: the browser closed it
  if(o.live&&Date.now()-o.live<12e4){MEM.hit=true;MEM.n++;const u=Math.min(MEM.cap,+o.used||MEM.cap);MEM.bad=Math.min(MEM.bad||1e9,u);MEM.cap=Math.max(MEM.low,Math.round(u*.85))}
  // one sudden end can have another cause (the phone switched off), so ten good minutes give a little back; after two it stays below what failed
  MEM.good=0;MEM.save=live=>wr({cap:MEM.cap,n:MEM.n,bad:MEM.bad,used:Math.round(MEM.used()),live:live?Date.now():0});
  MEM.learn=()=>{if(++MEM.good%600===0)MEM.cap=Math.max(MEM.cap,Math.round(Math.min(MEM.n>1?MEM.bad*.9:MEM.start,MEM.cap*1.05)))};
  MEM.save(!document.hidden);
  addEventListener('pagehide',()=>{MEM.gone=true;MEM.save(false)});addEventListener('pageshow',()=>{MEM.gone=false;MEM.save(!document.hidden)});
  document.addEventListener('visibilitychange',()=>MEM.save(!document.hidden&&!MEM.gone))}}
// ---- counting what goes to the graphics card ----
if(MEM.on&&window.WebGL2RenderingContext){const G=WebGL2RenderingContext.prototype,I=MEM.info,bpp=f=>({6409:1,6406:1,6403:1,33321:1,33323:2,33189:2,34842:8,34836:16})[f]||4;
 const face=t=>t>=34069&&t<=34074?34067:t,bound=(gl,t)=>gl.getParameter({3553:32873,34067:34068,35866:35869,32879:32874}[face(t)]);
 const put=(gl,t,l,w,h,d,f,mip)=>{const x=bound(gl,t);if(!x)return;let e=I.get(x);if(!e)I.set(x,e={n:0,w:0,h:0,L:{}});const k=t+'/'+l,n=w*h*d*bpp(f)*(mip?1.333:1);MEM.tex+=n-(e.L[k]||0);e.n+=n-(e.L[k]||0);e.L[k]=n;if(!l){e.w=w;e.h=h;e.f=f;e.d=d}if(mip)e.mip=true};
 const wrap=(n,f)=>{const o=G[n];G[n]=function(...a){const r=o.apply(this,a);try{f(this,a)}catch(e){}return r}};
 wrap('texImage2D',(g,a)=>a.length>=8?put(g,a[0],a[1],a[3],a[4],1,a[2]):a[5]&&put(g,a[0],a[1],a[5].width,a[5].height,1,a[2]));
 wrap('texImage3D',(g,a)=>put(g,a[0],a[1],a[3],a[4],a[5],a[2]));
 wrap('texStorage2D',(g,a)=>put(g,a[0],0,a[3],a[4],1,a[2],a[1]>1));wrap('texStorage3D',(g,a)=>put(g,a[0],0,a[3],a[4],a[5],a[2],a[1]>1));
 wrap('generateMipmap',(g,a)=>{const e=I.get(bound(g,a[0]));if(e&&!e.mip){e.mip=true;MEM.tex+=e.n*.333;e.n*=1.333;for(const k in e.L)e.L[k]*=1.333}});
 wrap('deleteTexture',(g,a)=>{const e=a[0]&&I.get(a[0]);if(e){MEM.tex-=e.n;I.delete(a[0])}});
 // meshes: only those sent once (STATIC_DRAW); the rest is small and changes every frame
 let A=null,E=null;const bb=G.bindBuffer,bd=G.bufferData,db=G.deleteBuffer;
 G.bindBuffer=function(t,b){if(t===34962)A=b;else if(t===34963)E=b;bb.call(this,t,b)};
 G.bufferData=function(t,s,u,...r){bd.call(this,t,s,u,...r);if(u!==35044)return;const x=t===34962?A:t===34963?E:null;if(!x)return;const n=typeof s==='number'?s:s?s.byteLength:0;MEM.buf+=n-(I.get(x)||0);I.set(x,n)};
 G.deleteBuffer=function(b){const n=b&&I.get(b);if(n){MEM.buf-=n;I.delete(b)}db.call(this,b)};
 const rs=(g,n)=>{const x=g.getParameter(g.RENDERBUFFER_BINDING);if(x){MEM.rb+=n-(I.get(x)||0);I.set(x,n)}};
 wrap('renderbufferStorage',(g,a)=>rs(g,a[2]*a[3]*bpp(a[1])));wrap('renderbufferStorageMultisample',(g,a)=>rs(g,Math.max(1,a[1])*a[3]*a[4]*bpp(a[2])));
 wrap('deleteRenderbuffer',(g,a)=>{const n=a[0]&&I.get(a[0]);if(n){MEM.rb-=n;I.delete(a[0])}})}
// ---- pictures that may go ----
// get: the list of textures while they are here (its .u is when it was last wanted, in seconds: MEM.t), free: throws them away so that they can be asked for again. keep: only ever made smaller
MEM.add=(id,get,free)=>{if(MEM.on)MEM.sets.set(id,{id,get,free})};
MEM.size=L=>L.reduce((a,t)=>a+((MEM.info.get(t)||{}).n||0),0);
MEM.drop=s=>{const L=s.get();MEM.log.free++;for(const t of L.slice(0,3))gl.deleteTexture(t);s.free()};
// half as wide and high, made from the picture's own smaller levels, so nothing is fetched
MEM.half=(L,i)=>{const o=L[i],e=MEM.info.get(o),w=e.w>>1,h=e.h>>1,T=gl.TEXTURE_2D,n=Math.floor(Math.log2(Math.max(w,h)))+1,unit=gl.getParameter(gl.ACTIVE_TEXTURE);gl.activeTexture(gl.TEXTURE0);
 const was=gl.getParameter(gl.TEXTURE_BINDING_2D),fw=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING),an=gl.getExtension('EXT_texture_filter_anisotropic'),P_=[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER];gl.bindTexture(T,o);const v=P_.map(p=>gl.getTexParameter(T,p));
 const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(T,t);gl.texStorage2D(T,n,gl.RGBA8,w,h);P_.forEach((p,k)=>gl.texParameteri(T,p,v[k]));if(an)gl.texParameteri(T,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f);let ok=true;for(let l=0;l<n&&ok;l++){gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T,o,l+1);ok=gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;if(ok)gl.copyTexSubImage2D(T,l,0,0,0,0,Math.max(1,w>>l),Math.max(1,h>>l))}
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fw);gl.deleteFramebuffer(f);if(ok){L[i]=t;gl.deleteTexture(o);MEM.log.half++}else{gl.deleteTexture(t);e.no=true}gl.bindTexture(T,was===o?null:was);gl.activeTexture(unit);return ok};
// makes room for `more` megabytes on top of what is there
MEM.room=(more=0)=>{if(!MEM.on||typeof gl==='undefined'||!gl)return;const over=()=>MEM.used()+more>MEM.cap;if(!over())return;const S=[...MEM.sets.values()].filter(s=>s.get()),fly=typeof SHP!=='undefined'&&SHP.fly;
 if(!fly)for(const s of S.filter(s=>s.free&&MEM.t-(s.get().u||0)>20).sort((a,b)=>(a.get().u||0)-(b.get().u||0))){if(!over())return;MEM.drop(s)}
 if(!fly&&typeof sndIdle==='function')sndIdle(over);
 for(let k=0;k<4&&over();k++){let b=null,bs=0;for(const s of S){const L=s.get();if(L)for(let i=0;i<3;i++){const e=L[i]&&MEM.info.get(L[i]);if(!e||!e.mip||e.no||e.w!==e.h||e.w&(e.w-1)&&e.w!==768)continue;const w=e.w*(i?1:.7)*(MEM.t-(L.u||0)>5?1.2:1);if(e.w>256&&w>bs){b=[L,i];bs=w}}}if(!b)return;MEM.half(...b)}};
MEM.tick=()=>{MEM.t++;if(typeof SND!=='undefined'){const seen=new Set();let n=0;for(const k in SND.buf){const a=SND.buf[k];if(!a||seen.has(a))continue;seen.add(a);for(const x of a)if(x)n+=x.length*x.numberOfChannels*4}MEM.snd=n}
 MEM.room();if(MEM.save&&!document.hidden&&!MEM.gone){MEM.learn();MEM.save(true)}
 if(MEM.hit&&typeof started!=='undefined'&&started&&typeof toast==='function'&&!(typeof SHP!=='undefined'&&SHP.fly)){MEM.hit=false;toast('The browser reloaded the game by itself. It uses less memory now, so some pictures may be less sharp.')}
 const m=document.getElementById('memv');if(m&&m.offsetParent)m.textContent='Memory: about '+MEM.used().toFixed(0)+' of '+MEM.cap+' MB'};
if(MEM.on)setInterval(()=>{try{MEM.tick()}catch(e){if(!MEM.err)console.error('memory budget:',MEM.err=e)}},1000);
